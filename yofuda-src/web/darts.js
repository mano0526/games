// ダーツ（カウントアップ）。決まりと 相手の 考えだけ
// 1巡に 3本ずつ。1巡ごとに 場代 → 半分は その巡の 1番、のこりは さいごの 合計1位（ヨットと 同じ）
// 勝負の1本：1試合に 1回・3本目だけ。ダブル・トリプル・まん中に 入れば 点が 2倍、外したら その1本は 0点
import {rng} from './rng.js';
export const NUM=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
// 盤の 寸法（mm）。絵に 合わせて 測った
export const RB={i:5.6,o:15.5,t0:100,t1:110,d0:160,d1:169.2,rim:225};
// 盤の まん中から x右・y上（mm）→ {n 数, m 倍, s 点}
export function where(x,y){const r=Math.hypot(x,y);if(r<=RB.i)return {n:25,m:2,s:50};if(r<=RB.o)return {n:25,m:1,s:25};if(r>RB.d1)return {n:0,m:0,s:0};const a=(Math.atan2(x,y)/(Math.PI*2)*20+20.5)%20|0,n=NUM[a],m=r>=RB.t0&&r<=RB.t1?3:r>=RB.d0?2:1;return {n,m,s:n*m}}
export const wname=h=>h.s===50?'まん中 50':h.n===25?'まん中の輪 25':!h.m?'はずれ':`${h.m===3?'トリプル ':h.m===2?'ダブル ':''}${h.n}`;
export const spot=(n,m)=>{if(n===25)return [0,0];const a=NUM.indexOf(n)*Math.PI/10,r=m===3?105:m===2?164.6:135;return [Math.sin(a)*r,Math.cos(a)*r]};
export const JIT=5; // 人の 1本の 運の ぶれ（mm）
export class Darts{
 constructor(seats,o={}){this.o={ante:10,hands:6,...o};this.rnd=rng(o.seed??1);this.k='dt';this.P=seats.map(s=>({...s,start:s.chips,L:[],T:[],tot:0,n:0,go:false,gu:0,net:0}));this.first=this.rnd.int(this.P.length)-1;this.hand=0;this.hands=Math.min(12,Math.max(1,this.o.hands|0));this.u=this.o.ante*5;this.pot=0;this.bank=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false}
 emit(...a){this.ev.push(a)}
 take(p,v){v=Math.min(p.chips,v);p.chips-=v;p.net-=v;return v}
 step(){if(this.over)return;const N=this.P.length;switch(this.ph){
  case 'wait':{if(this.hand>=this.hands)return this.fin();this.hand++;this.first=(this.first+1)%N;this.res=null;const L=this.P.map(p=>{p.n=0;p.L=[];p.go=false;p.net=0;const v=this.take(p,this.u);this.pot+=v;return v});this.emit('dhand',this.hand,this.first,L);this.turn=this.first;this.left=N;this.go();return}
  case 'next':this.turn=(this.turn+1)%N;this.go();return;
  case 'pay':return this.pay();case 'end':this.ph='wait';return;case 'fin':this.over=true;this.ph='over';this.emit('over')}}
 go(){this.ph='aim';this.emit('dturn',this.turn)}
 waiting(){return this.ph==='aim'?[this.turn]:[]}
 canGo(i){return this.o.last!==0&&this.ph==='aim'&&i===this.turn&&this.P[i].n===2&&!this.P[i].gu}
 nor(){return Math.sqrt(-2*Math.log(1-this.rnd()))*Math.cos(6.283185307*this.rnd())}
 act(i,a){const p=this.P[i];if(!p||!a||typeof a!=='object')return 'わからない 操作';if(i!==this.turn||this.ph!=='aim')return 'あなたの番では ない';
  if(a.t==='go'){if(!this.canGo(i))return '勝負の1本は 1試合に 1回、3本目だけ';p.go=true;p.gu=1;this.emit('dgo',i);return ''}
  if(a.t!=='throw'||!Number.isFinite(a.x)||!Number.isFinite(a.y))return 'わからない 操作';
  const lim=v=>Math.max(-420,Math.min(420,v)),x=Math.round((lim(a.x)+this.nor()*JIT)*10)/10,y=Math.round((lim(a.y)+this.nor()*JIT)*10)/10,h=where(x,y),g=p.go,s=g?(h.m>1||h.n===25?h.s*2:0):h.s;p.n++;p.L.push([x,y,s]);this.emit('dart',i,p.n,x,y,s,g?1:0);if(p.n<3)return '';const t=p.L.reduce((q,d)=>q+d[2],0);p.T.push(t);p.tot+=t;this.emit('dsum',i,t,p.tot);this.ph=--this.left?'next':'pay';return ''}
 pay(){const S=this.P.map(p=>p.T.at(-1)),m=Math.max(...S),W=S.map((v,i)=>i).filter(i=>S[i]===m),e=Math.floor(Math.floor(this.pot/2)/W.length);this.bank+=this.pot-e*W.length;this.pot=0;for(const i of W){this.P[i].chips+=e;this.P[i].net+=e}this.turn=-1;this.res={win:W,each:e,x:[],net:this.P.map(p=>p.net),pts:m};this.emit('ypay',this.res);this.ph='end'}
 fin(){const T=this.P.map(p=>p.tot),m=Math.max(...T),W=T.map((v,i)=>i).filter(i=>T[i]===m);let r=this.bank;const g=W.map((i,k)=>{const v=k===W.length-1?r:Math.floor(this.bank/W.length);r-=v;this.P[i].chips+=v;this.P[i].net=v;return v});this.P.forEach((p,i)=>{if(!W.includes(i))p.net=0});this.bank=0;this.res={win:W,g,T,net:this.P.map(p=>p.net)};this.emit('final',this.res);this.ph='fin'}
 view(i){return {k:'dt',ph:this.ph,hand:this.hand,hands:this.hands,first:this.first,turn:this.turn,over:this.over,u:this.u,ante:this.o.ante,pot:this.pot,bank:this.bank,last:this.o.last,go:this.canGo(i),wait:this.waiting(),P:this.P.map(p=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:0,out:false,fold:false,n:p.n,go:p.go,gu:p.gu,L:p.L.slice(),T:p.T.slice(),tot:p.tot}))}}
}
// 相手の 腕：ぶれ（mm）が ちがう。ぶれに 合う いちばん よい ねらい所を、1度だけ 計算しておく
export const SG_=[36,17,9.5];const BEST={};
export function best(sg){if(BEST[sg])return BEST[sg];const R=rng(77),n=700,P=Array.from({length:n},()=>{const a=Math.sqrt(-2*Math.log(1-R())),b=6.283185307*R();return [a*Math.cos(b)*sg,a*Math.sin(b)*sg]});const C=[[0,0]];for(const q of[20,19,18,17,16,14,11,8,7])for(const r of[60,85,105,135,164])C.push(spot(q,3).map(v=>v*r/105));const ev=(c,g)=>{let s=0;for(const [a,b]of P){const h=where(c[0]+a,c[1]+b);s+=g?(h.m>1||h.n===25?h.s*2:0):h.s}return s/n};const top=g=>C.map(c=>[ev(c,g),c]).sort((a,b)=>b[0]-a[0]);const N=top(0),G=top(1);return BEST[sg]={n:N.slice(0,3),g:G.slice(0,2)}}
export function dartsAI(g,i,R){const p=g.P[i],lv=p.lv??1,sg=SG_[lv],B=best(sg),nr=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.283185307*R());
 if(g.canGo(i)){const now=p.L.reduce((s,d)=>s+d[2],0),need=Math.max(0,...g.P.filter((q,j)=>j!==i&&q.n===3).map(q=>q.L.reduce((s,d)=>s+d[2],0)))-now,last=g.hand===g.hands,gap=Math.max(...g.P.filter((q,j)=>j!==i).map(q=>q.tot))-p.tot-now;if(last||need>45||R()<[.30,.12,.10][lv]||gap>90&&R()<.3)return {t:'go'}}
 const L=p.go?B.g:B.n,c=lv===0&&!p.go&&R()<.4?spot([20,1,5,12,18][R()*5|0],1):L[lv===2||R()<.6?0:R()*L.length|0][1];return {t:'throw',x:c[0]+nr()*sg,y:c[1]+nr()*sg}}
