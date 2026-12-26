// ルーレット（0が 1つの 37目）。決まりと 相手の 考えだけ。相手は 店（増えへりは this.house）
// 賭ける所：n0〜n36 数字／s0〜s11 横3つ／d0〜d2 12こ組／c0〜c2 縦の列／red blk evn odd low hgh
// 月の目：締めた後に 1つ 光る。玉が そこへ 入ったら 配当が 2倍 → もどる 平均は 36/37×38/37＝約 99.9%
import {rng} from './rng.js';import {fee} from './lead.js';import {STYLE} from './ai.js';
export const WH=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
export const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
export const SPOT={};{const all=[...Array(36).keys()].map(i=>i+1);for(let n=0;n<37;n++)SPOT['n'+n]={m:36,L:new Set([n]),n:String(n),cap:10};for(let k=0;k<12;k++)SPOT['s'+k]={m:12,L:new Set([k*3+1,k*3+2,k*3+3]),n:`${k*3+1}〜${k*3+3}`,cap:30};for(let k=0;k<3;k++){SPOT['d'+k]={m:3,L:new Set(all.filter(v=>v>k*12&&v<=k*12+12)),n:`${k*12+1}〜${k*12+12}`,cap:100};SPOT['c'+k]={m:3,L:new Set(all.filter(v=>v%3===(k+1)%3)),n:['下','中','上'][k]+'の列',cap:100}}
 const E=(k,n,f)=>SPOT[k]={m:2,L:new Set(all.filter(f)),n,cap:1e9};E('low','1〜18',v=>v<19);E('evn','偶数',v=>v%2===0);E('red','赤',v=>RED.has(v));E('blk','黒',v=>!RED.has(v));E('odd','奇数',v=>v%2===1);E('hgh','19〜36',v=>v>18)}
export const cap=(k,min)=>SPOT[k].cap*min;
export const col=n=>n===0?'緑':RED.has(n)?'赤':'黒';
export const back=(B,n,moon)=>{let w=0;for(const k in B)if(SPOT[k].L.has(n))w+=B[k]*SPOT[k].m;return w*(n===moon?2:1)};
export class Roul{
 constructor(seats,o={}){this.o={min:10,hands:8,...o};this.rnd=rng(o.seed??1);this.k='roul';this.P=seats.map(s=>({...s,start:s.chips,bet:0,B:{},done:false,out:s.chips<=0}));this.hand=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false;this.hist=[];this.house=0;this.num=this.moon=-1}
 emit(...a){this.ev.push(a)}
 live(){return this.P.filter(p=>!p.out)}
 lo(i){return Math.min(this.P[i].chips,Math.max(this.o.min,fee(this,i,this.o.min)))}
 step(){if(this.over)return;switch(this.ph){case 'wait':{if(this.hand>=this.o.hands||this.P.filter(p=>p.chips>0).length<(this.P.length>1?2:1)){this.over=true;this.ph='over';this.emit('over');return}this.hand++;for(const p of this.P){p.out=p.chips<=0;p.bet=0;p.B={};p.done=p.out}this.res=null;this.num=this.moon=-1;this.ph='bet';this.emit('rhand',this.hand);return}
  case 'spin':this.moon=this.o.moon===0?-1:this.rnd.int(37);this.num=this.rnd.int(37);this.hist.unshift(this.num);this.hist.length=Math.min(12,this.hist.length);this.emit('spin',this.num,this.moon,this.rnd.int(1e9));this.ph='pay';return;case 'pay':return this.pay();case 'end':this.ph='wait'}}
 waiting(){return this.ph==='bet'?this.P.map((p,i)=>p.done?-1:i).filter(i=>i>=0):[]}
 act(i,a){const p=this.P[i];if(a?.t==='undo'){if(this.ph!=='bet'||!p?.done||p.out)return 'もう 締めた';p.done=false;this.emit('rundo',i);return ''}const tmp=a?.t==='tmp';if(tmp&&(this.ph!=='bet'||!p||p.done))return '';if(this.ph!=='bet'||!p||p.done)return 'いまは 賭けられない';if(!a||a.t!=='put'&&!tmp||!a.b||typeof a.b!=='object'||Array.isArray(a.b))return 'わからない 操作';const B={};let s=0;for(const k of Object.keys(a.b).slice(0,70)){const v=a.b[k];if(!Object.hasOwn(SPOT,k)||!Number.isInteger(v)||v<=0)return '賭ける数が おかしい';if(v>cap(k,this.o.min))return SPOT[k].n+'の 上限を こえた';B[k]=v;s+=v}if(s>p.chips)return 'チップが 足りない';if(!tmp&&s<this.lo(i))return `はじめに ${this.lo(i)}枚 いじょう 賭ける`;p.B=B;p.bet=s;if(tmp){this.emit('rtmp',i,B);return ''}p.done=true;this.emit('rput',i,B,s);if(!this.waiting().length){this.ph='spin';this.emit('close')}return ''}
 pay(){const n=this.num,W=this.P.map(p=>back(p.B,n,this.moon)),net=this.P.map((p,i)=>W[i]-p.bet);this.P.forEach((p,i)=>{p.chips+=net[i];this.house-=net[i]});this.res={n,moon:this.moon,W,net,hit:this.P.map(p=>Object.keys(p.B).filter(k=>SPOT[k].L.has(n)))};this.emit('pay',this.res);this.ph='end'}
 view(i){return {k:'roul',ph:this.ph,hand:this.hand,hands:this.o.hands,turn:-1,over:this.over,min:this.o.min,lo:i>=0?this.lo(i):this.o.min,num:this.num,moon:this.moon,mo:this.o.moon,hist:this.hist.slice(),res:this.ph==='end'?this.res:null,wait:this.waiting(),P:this.P.map(p=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:p.bet,B:p.B,done:p.done,out:p.out}))}}
}
// 運の 遊びなので、強さの ちがいは「順位に 合わせた 賭け方」だけ：勝っていれば 手がたく、負けていて 終わりが 近ければ 大きい 配当へ
export function roulAI(g,i,R){const p=g.P[i],S=STYLE[p.ch]||STYLE.towa,lv=p.lv??1,min=g.o.min,U=v=>Math.max(1,Math.round(v/min))*min,left=g.o.hands-g.hand,oth=g.P.filter((q,j)=>j!==i).map(q=>q.chips),top=Math.max(0,...oth),B={};let bank=p.chips;const add=(k,v)=>{v=Math.min(U(v),cap(k,min),Math.floor(bank/min)*min);if(v<=0)return;const o=B[k]||0;v=Math.min(v,cap(k,min)-o);if(v<=0)return;B[k]=o+v;bank-=v};
 const pick=a=>a[R()*a.length|0],even=['red','blk','evn','odd','low','hgh'],doz=['d0','d1','d2','c0','c1','c2'];
 if(p.chips<min)return {t:'put',b:{[pick(even)]:p.chips}};
 if(lv===0){const n=1+(R()*4|0);for(let k=0;k<n;k++)add(R()<.55?'n'+(R()*37|0):pick([...even,...doz]),p.chips*(.02+.06*R()))}
 else{const lead=p.chips-top,sm=lv===2;if(sm&&lead>0&&left<4)add(pick(even),left===0?Math.min(lead*.45,p.chips*.2):p.chips*.04);
  else if(sm&&left<2&&lead<0){const need=-lead+min;if(left===0){const q=need<=p.chips*.9?[pick(even),need]:need<=p.chips*1.9?[pick(doz),need/2]:null;if(q)add(...q);else{const s=R()*12|0;add('s'+s,Math.min(p.chips,need/10));add(pick(doz),bank*.8)}}else add(pick(doz),Math.min(p.chips*.4,need/2))}
  else{const r=R();add(r<.55?pick(even):pick(doz),p.chips*(.05+.10*S.ag*R()));if(R()<.35+S.ag*.4){const n=1+(R()*3|0);for(let k=0;k<n;k++)add('n'+(R()*37|0),p.chips*.012)}if(R()<S.bl*2)add('s'+(R()*12|0),p.chips*.03)}}
 if(p.chips-bank<g.lo(i))add(pick(even),g.lo(i)-(p.chips-bank)+min-1);if(!Object.keys(B).length)add(pick(even),min);return {t:'put',b:B}}
