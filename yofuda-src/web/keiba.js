// ミニチュア競馬。決まりと 相手の 考えだけ。相手は 店（増えへりは this.house）
// 流れ：賭ける → 1周目 → いちど 止まる（いまの 倍率で 買い足せる）→ 2周目 → 払いもどし
// 賭ける所：w0〜w5 1着／p0〜p5 2着まで／q01〜q45 1着と2着の 組（順は 自由）
// 倍率は 賭けた 時の まま かわらない。早く 賭けるほど 大きいが、見えている物が 少ない
import {rng} from './rng.js';import {fee} from './lead.js';import {STYLE} from './ai.js';
export const N=6,NAMES=['ゼンマイゴウ','ツキミザケ','カラクリオー','アトヒトイキ','ネボケマナコ','オマケツキ','イイワケムヨウ','ヒキワケ','コマワリ','ドロボウネコ','シブチン','タヌキネイリ','ヨミチ','サイフノヒモ','アサガエリ','ヒルアンドン','オチョウシモノ','ナナコロビ','イチカバチカ','ドンブリカンジョウ'];
export const LEG=['先に 出る','ふつう','あとから 来る'];
export const PAIR=[];for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)PAIR.push([a,b]);
export const KEYS=[...Array(N).keys()].map(i=>'w'+i).concat([...Array(N).keys()].map(i=>'p'+i),PAIR.map(([a,b])=>`q${a}${b}`));
export const kname=k=>k[0]==='w'?`${+k[1]+1}番が 1着`:k[0]==='p'?`${+k[1]+1}番が 2着まで`:`${+k[1]+1}番と ${+k[2]+1}番`;
export const hit=(k,o)=>k[0]==='w'?o[0]===+k[1]:k[0]==='p'?o[0]===+k[1]||o[1]===+k[1]:(o[0]===+k[1]&&o[1]===+k[2])||(o[1]===+k[1]&&o[0]===+k[2]);
export const kcap=(od,min)=>od?Math.max(1,Math.round(400/od))*min:0;
const S1=.62,S2=.95,DEEP=9000;
export class Keiba{
 constructor(seats,o={}){this.o={min:10,hands:6,...o};this.rnd=rng(o.seed??1);this.k='kb';this.P=seats.map(s=>({...s,start:s.chips,bet:0,B:{},B1:{},done:false,out:s.chips<=0}));this.hand=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false;this.house=0;this.hist=[];this.H=[];this.od=null;this.A=null;this.F=null}
 emit(...a){this.ev.push(a)}
 lo(i){return Math.min(this.P[i].chips,Math.max(this.o.min,Math.min(40*this.o.min,fee(this,i,this.o.min))))}
 nor(){return Math.sqrt(-2*Math.log(1-this.rnd()))*Math.cos(6.283185307*this.rnd())}
 // 12時の 位置：たくさん 走らせてみて、倍率を きめる（もどる 平均 約97%）
 odds(A){const c={};for(const k of KEYS)c[k]=0;const f=[0,0,0,0,0,0];for(let t=0;t<DEEP;t++){let a=-1,b=-1;for(let i=0;i<N;i++){const h=this.H[i];f[i]=(A?A[i]:h.a+S1*this.nor())+h.b+S2*this.nor();if(a<0||f[i]>f[a]){b=a;a=i}else if(b<0||f[i]>f[b])b=i}c['w'+a]++;c['p'+a]++;c['p'+b]++;c['q'+Math.min(a,b)+Math.max(a,b)]++}const o={};for(const k of KEYS){const v=Math.floor(.985*DEEP/(c[k]+1)*10)/10;o[k]=v<1.1||v>150?0:v}return o}
 step(){if(this.over)return;switch(this.ph){
  case 'wait':{if(this.hand>=this.o.hands||this.P.filter(p=>p.chips>0).length<(this.P.length>1?2:1)){this.over=true;this.ph='over';this.emit('over');return}this.hand++;const nm=NAMES.slice(),used=new Set();this.H=Array.from({length:N},()=>{let q;do q=this.rnd.int(nm.length);while(used.has(q));used.add(q);const s=this.nor()*.55,l=this.rnd.int(3);return {n:q,l,a:s*.5+(1-l)*.55,b:s*.5-(1-l)*.55}});this.A=this.F=this.ord=null;this.od=this.od1=this.odds(null);for(const p of this.P){p.out=p.chips<=0;p.bet=0;p.B={};p.B1={};p.b1=0;p.done=p.out}this.res=null;this.ph='bet';this.emit('khand',this.hand);return}
  case 'run1':{this.A=this.H.map(h=>h.a+S1*this.nor());this.emit('krun',1,this.A.map(r4),this.rnd.int(1e9));this.od=this.odds(this.A);if(this.o.mid===0){this.ph='run2';return}for(const p of this.P){p.B1={...p.B};p.b1=p.bet;p.done=p.out||p.chips-p.bet<this.o.min}this.ph='bet2';this.emit('khalf');if(!this.waiting().length)this.ph='run2';return}
  case 'run2':{this.F=this.A.map((a,i)=>a+this.H[i].b+S2*this.nor());this.ord=this.F.map((v,i)=>i).sort((x,y)=>this.F[y]-this.F[x]);this.emit('krun',2,this.F.map(r4),this.rnd.int(1e9),this.ord);this.ph='pay';return}
  case 'pay':return this.pay();case 'end':this.ph='wait'}}
 waiting(){return this.ph==='bet'||this.ph==='bet2'?this.P.map((p,i)=>p.done?-1:i).filter(i=>i>=0):[]}
 act(i,a){const p=this.P[i],B2=this.ph==='bet2',on=this.ph==='bet'||B2;if(a?.t==='undo'){if(!on||!p?.done||p.out||B2&&p.chips-p.b1<this.o.min)return 'もう 締めた';p.done=false;this.emit('rundo',i);return ''}const tmp=a?.t==='tmp';if(!on||!p||p.done)return tmp?'':'いまは 賭けられない';if(!a||a.t!=='put'&&!tmp||!a.b||typeof a.b!=='object'||Array.isArray(a.b))return 'わからない 操作';const B={};let s=0;for(const k of Object.keys(a.b).slice(0,40)){const v=a.b[k],b0=B2&&Object.hasOwn(p.B1,k)?p.B1[k]:0;if(!KEYS.includes(k)||!Number.isInteger(v)||v<=0)return '賭ける数が おかしい';if(v-b0>kcap(this.od[k],this.o.min))return kname(k)+'の 上限を こえた';B[k]=v;s+=v}if(B2)for(const k in p.B1)if((B[k]||0)<p.B1[k])return '1周目の 賭けは もどせない';if(s>p.chips)return 'チップが 足りない';if(!tmp&&!B2&&s<this.lo(i))return `はじめに ${this.lo(i)}枚 いじょう 賭ける`;p.B=B;p.bet=s;if(tmp){this.emit('rtmp',i,B);return ''}p.done=true;this.emit('rput',i,B,s);if(!this.waiting().length){this.ph=B2?'run2':'run1';this.emit('close')}return ''}
 // 1枚あたり いくら もどるか：1周目の 分は はじめの 倍率
 back(p,o){let w=0;for(const k in p.B)if(hit(k,o)){const b1=Math.min(p.B1[k]||0,p.B[k]);w+=this.o.mid===0?p.B[k]*this.od1[k]:b1*this.od1[k]+(p.B[k]-b1)*this.od[k]}return Math.floor(w+1e-6)}
 pay(){const o=this.ord,W=this.P.map(p=>this.back(p,o)),net=this.P.map((p,i)=>W[i]-p.bet);this.P.forEach((p,i)=>{p.chips+=net[i];this.house-=net[i]});this.hist.unshift(o[0]);this.hist.length=Math.min(8,this.hist.length);const q='q'+Math.min(o[0],o[1])+Math.max(o[0],o[1]);this.res={ord:o,W,net,hit:this.P.map(p=>Object.keys(p.B).filter(k=>hit(k,o))),win:['w'+o[0],'p'+o[0],'p'+o[1],q]};this.emit('pay',this.res);this.ph='end'}
 view(i){return {k:'kb',ph:this.ph,hand:this.hand,hands:this.o.hands,turn:-1,over:this.over,min:this.o.min,lo:i>=0?this.lo(i):this.o.min,mid:this.o.mid,H:this.H.map(h=>({n:h.n,l:h.l})),od:this.od,od1:this.od1,hist:this.hist.slice(),res:this.ph==='end'?this.res:null,wait:this.waiting(),P:this.P.map(p=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:p.bet,B:p.B,B1:p.B1,b1:p.b1||0,done:p.done,out:p.out}))}}
}
const r4=v=>Math.round(v*1e4)/1e4;
// 強さの ちがい：弱い＝大きい倍率に ばらまく／普通＝人気の 馬／強い＝1周目は 小さく、見てから 大きく。順位も 見る
export function keibaAI(g,i,R){const p=g.P[i],S=STYLE[p.ch]||STYLE.towa,lv=p.lv??1,min=g.o.min,B2=g.ph==='bet2',od=g.od,left=g.o.hands-g.hand,B={...p.B1};let s=Object.values(B).reduce((a,b)=>a+b,0),bank=p.chips-s;const add=(k,v)=>{const room=kcap(od[k],min)-((B[k]||0)-(p.B1[k]||0));v=Math.min(Math.max(1,Math.round(v/min))*min,room,Math.floor(bank/min)*min);if(v<=0||!od[k])return;B[k]=(B[k]||0)+v;bank-=v};
 const by=t=>KEYS.filter(k=>k[0]===t&&od[k]).sort((a,b)=>od[a]-od[b]),W=by('w'),Q=by('q'),L=by('p'),pick=a=>a[R()*a.length|0],top=Math.max(0,...g.P.filter((q,j)=>j!==i).map(q=>q.chips)),lead=p.chips-top;
 if(p.chips<min)return {t:'put',b:B2?B:{[W[0]||'w0']:p.chips}};
 if(lv===0){if(!B2||R()<.4){const n=1+(R()*3|0);for(let k=0;k<n;k++)add(R()<.45?pick(Q):pick(KEYS.filter(k=>od[k])),p.chips*(.02+.05*R()))}}
 else if(B2){if(lv===2&&left===0&&lead<0){const need=-lead+min;const c=[...W,...Q,...L].filter(k=>bank*(od[k]-1)>=need&&kcap(od[k],min)*(od[k]-1)>=need).sort((a,b)=>od[a]-od[b])[0];if(c)add(c,need/(od[c]-1));else add(Q[0]||W[0],bank*.6)}else if(R()<[0,.45,.7][lv]*(lead>0&&left<2?.4:1)){add(R()<.6?W[0]:Q[0],p.chips*(.03+.08*S.ag*R()));if(R()<S.bl)add(pick(Q),p.chips*.02)}}
 else{const c=lv===2&&lead>0&&left<2?.4:1;add(R()<.5?W[R()*2|0]:L[R()*3|0],p.chips*(.04+.08*S.ag*R())*c);if(R()<.3+S.ag*.4)add(Q[R()*5|0],p.chips*.03*c)}
 if(!B2)for(const k of W.concat(L))if(p.chips-bank<g.lo(i))add(k,g.lo(i)-(p.chips-bank)+min-1);if(!B2&&!Object.keys(B).length)add(W[0],min);if(!B2&&!Object.keys(B).length)B[KEYS.find(k=>od[k])]=min;return {t:'put',b:B}}
