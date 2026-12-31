// ダーツ（遊び方 6つ）。決まりと 相手の 考えだけ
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
// 遊び方（o.md）。0 だけ 点の 足し算、ほかは 下の hit で きまる
export const MD=[['カウントアップ','点の 合計を きそう'],['ゼロワン','持ち点を 先に ちょうど 0に する'],['クリケット','15〜20と まん中を 3回ずつ 当てて 開く'],['ひと回り','1から 20まで 順番に 当てる'],['ハーフ','きめられた 所に 1本も 入らないと 点が 半分'],['陣取り','当てた 数字が 自分の 陣地に なる']];
export const CR=[20,19,18,17,16,15,25],ST=[170,301,501];
// ハーフの めあて：数 か 'D'（どこかの ダブル）・'T'（どこかの トリプル）
const HL=[20,16,'D',19,18,'T',17,15,'D',20,'T'];export const hname=q=>q==='D'?'ダブル（どこでも）':q==='T'?'トリプル（どこでも）':q===25?'まん中':q+'';
export const tots=(v,p)=>v.md===1?`のこり ${p.tot}`:v.md===2?`${p.tot}点・開いた ${p.mk.filter(m=>m>2).length}/7`:v.md===3?p.tot>20?'まわりきった':`つぎは ${p.tot===20?'まん中':p.tot+1}`:v.md===5?`陣地 ${p.tot}`:`合計 ${p.tot}点`;
export const ptx=(md,t)=>md===2?`${t}こ`:md===3?`${t}つ 進んだ`:md===5?`＋${t}`:`${t}点`;
export class Darts{
 constructor(seats,o={}){this.o={ante:10,hands:6,...o};this.md=MD[this.o.md]?this.o.md|0:0;const lg=this.md>0&&this.md<4&&this.md!==0;this.rnd=rng(o.seed??1);this.k='dt';this.hands=Math.min(12,Math.max(1,this.o.hands|0))*(lg?2:1);this.st=ST[this.o.st]||301;this.P=seats.map(s=>({...s,start:s.chips,L:[],T:[],tot:this.md===1?this.st:0,mk:[0,0,0,0,0,0,0],n:0,go:false,gu:0,net:0}));this.F=NUM.reduce((f,n)=>(f[n]=[-1,0],f),{25:[-1,0]});this.first=this.rnd.int(this.P.length)-1;this.hand=0;this.u=Math.max(1,Math.round(this.o.ante*(lg?2.5:5)));this.pot=0;this.bank=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false;this.won=0}
 emit(...a){this.ev.push(a)}
 take(p,v){v=Math.min(p.chips,v);p.chips-=v;p.net-=v;return v}
 // この巡の めあて（ハーフだけ）
 get tg(){return this.md!==4?null:this.hand>=this.hands?25:HL[(Math.max(1,this.hand)-1)%HL.length]}
 step(){if(this.over)return;const N=this.P.length;switch(this.ph){
  case 'wait':{if(this.hand>=this.hands||this.won)return this.fin();this.hand++;this.first=(this.first+1)%N;this.res=null;const L=this.P.map(p=>{p.n=0;p.L=[];p.go=false;p.net=0;const v=this.take(p,this.u);this.pot+=v;return v});this.emit('dhand',this.hand,this.first,L);this.turn=this.first;this.left=N;this.go();return}
  case 'next':this.turn=(this.turn+1)%N;this.go();return;
  case 'pay':return this.pay();case 'end':this.ph='wait';return;case 'fin':this.over=true;this.ph='over';this.emit('over')}}
 go(){const p=this.P[this.turn];p.b0=p.tot;p.rs=0;p.bust=0;this.ph='aim';this.emit('dturn',this.turn)}
 waiting(){return this.ph==='aim'?[this.turn]:[]}
 canGo(i){return this.o.last!==0&&(!this.md||this.md===4)&&this.ph==='aim'&&i===this.turn&&this.P[i].n===2&&!this.P[i].gu}
 nor(){return Math.sqrt(-2*Math.log(1-this.rnd()))*Math.cos(6.283185307*this.rnd())}
 land(i){return Object.entries(this.F).reduce((s,[n,f])=>s+(f[0]===i?+n:0),0)}
 // 1本の 効きめ → [文, 強さ 2 すごい・1 よい・0 ふつう・−1 だめ]
 hit(p,i,h,s){const md=this.md;if(md===1){const r=p.tot-h.s,db=this.o.out===1;if(r===0&&(!db||h.m===2)){p.tot=0;p.rs+=h.s;this.won=1;p.end=1;return ['上がり！',2]}if(r<0||db&&r<2){const w=r===0?'ダブルで 上がる きまり':'こえた';p.tot=p.b0;p.rs=0;p.bust=1;return [`${w}。この巡は なし`,-1]}p.tot=r;p.rs+=h.s;return [`のこり ${r}`,h.s>=40?1:0]}
  if(md===2){const k=CR.indexOf(h.n);if(k<0||!h.m)return [h.m?`${h.n}は 関係なし`:'はずれ',-1];const m0=p.mk[k],nw=Math.min(3,m0+h.m),ov=m0+h.m-nw,cl=this.P.every((q,j)=>j===i||q.mk[k]>2),pt=ov&&!cl?ov*h.n:0;p.mk[k]=nw;p.tot+=pt;p.rs+=nw-m0+(pt?ov:0);const op=m0<3&&nw>2;if(p.mk.every(m=>m>2)&&this.P.every(q=>q.tot<=p.tot))this.won=1;return [op?`${h.n===25?'まん中':h.n}が 開いた！${pt?`　＋${pt}`:''}`:pt?`＋${pt}点`:nw===m0?'もう 点に ならない':`${h.n===25?'まん中':h.n}　あと ${3-nw}`,op||pt>=40?2:nw>m0||pt?1:-1]}
  if(md===3){const t=p.tot>=20?25:p.tot+1;if(h.n!==t||!h.m)return [h.m?`いまは ${t===25?'まん中':t}`:'はずれ',-1];const g=t===25?1:Math.min(h.m,20-p.tot);p.tot+=g;p.rs+=g;if(p.tot>20){this.won=1;return ['まわりきった！',2]}return [g>1?`${g}つ 進んだ！`:`つぎは ${p.tot===20?'まん中':p.tot+1}`,g>1?2:1]}
  if(md===4){const q=this.tg,ok=q==='D'?h.m===2:q==='T'?h.m===3:h.n===q&&h.m>0;if(!ok)return ['めあてでは ない',-1];p.ok=1;p.tot+=s;p.rs+=s;return [`＋${s}`,s>=40?2:1]}
  if(md===5){if(!h.m)return ['はずれ',-1];const f=this.F[h.n],nm=h.n===25?'まん中':h.n;let t,k;if(f[0]===i){if(f[1]>2)return [`${nm}は もう かたい`,0];f[1]=Math.min(3,f[1]+h.m);t=`${nm}を かためた`;k=0}else if(f[0]<0){this.F[h.n]=[i,h.m];t=`${nm}を とった`;k=1}else{f[1]-=h.m;if(f[1]<=0){const o=f[0];this.F[h.n]=[i,1];t=`${this.P[o].name}から ${nm}を うばった！`;k=2}else{t=`${nm}を けずった（あと ${f[1]}）`;k=0}}this.P.forEach((q,j)=>q.tot=this.land(j));p.rs=Math.max(0,p.tot-p.b0);return [t,k]}}
 act(i,a){const p=this.P[i];if(!p||!a||typeof a!=='object')return 'わからない 操作';if(i!==this.turn||this.ph!=='aim')return 'あなたの番では ない';
  if(a.t==='go'){if(!this.canGo(i))return '勝負の1本は 1試合に 1回、3本目だけ';p.go=true;p.gu=1;this.emit('dgo',i);return ''}
  if(a.t!=='throw'||!Number.isFinite(a.x)||!Number.isFinite(a.y))return 'わからない 操作';
  const lim=v=>Math.max(-420,Math.min(420,v)),x=Math.round((lim(a.x)+this.nor()*JIT)*10)/10,y=Math.round((lim(a.y)+this.nor()*JIT)*10)/10,h=where(x,y),g=p.go,s=g?(h.m>1||h.n===25?h.s*2:0):h.s;if(!p.n)p.ok=0;p.n++;p.L.push([x,y,s]);let e=0;if(this.md)e=this.hit(p,i,h,s);else{p.tot+=s;p.rs+=s}this.emit('dart',i,p.n,x,y,s,g?1:0,e);const fast=p.end||p.bust||this.md===3&&p.tot>20;if(p.n<3&&!fast)return '';let t=p.rs,hf=0;if(this.md===4&&!p.ok&&p.tot>0){hf=p.tot-(p.tot>>1);p.tot>>=1}p.T.push(t);this.emit('dsum',i,t,p.tot,hf);this.ph=--this.left?'next':'pay';return ''}
 pay(){const S=this.P.map(p=>p.T.at(-1)),m=Math.max(...S),W=S.map((v,i)=>i).filter(i=>S[i]===m),e=Math.floor(Math.floor(this.pot/2)/W.length);this.bank+=this.pot-e*W.length;this.pot=0;for(const i of W){this.P[i].chips+=e;this.P[i].net+=e}this.turn=-1;this.res={win:W,each:e,x:[],net:this.P.map(p=>p.net),pts:m,tx:ptx(this.md,m)};this.emit('ypay',this.res);this.ph='end'}
 // さいごの 順位の 点（大きいほど 上）
 key(p){return this.md===1?-p.tot:this.md===2?p.tot*100+p.mk.reduce((a,b)=>a+b,0)+(p.mk.every(m=>m>2)?50:0):p.tot}
 fin(){const T=this.P.map(p=>p.tot),K=this.P.map(p=>this.key(p)),m=Math.max(...K),W=K.map((v,i)=>i).filter(i=>K[i]===m);const g=W.map((i,k)=>{const v=Math.floor(this.bank/W.length)+(k<this.bank%W.length?1:0);this.P[i].chips+=v;this.P[i].net=v;return v});this.P.forEach((p,i)=>{if(!W.includes(i))p.net=0});this.bank=0;this.res={win:W,g,T,tx:this.P.map(p=>tots(this,p)),net:this.P.map(p=>p.net)};this.emit('final',this.res);this.ph='fin'}
 view(i){return {k:'dt',md:this.md,st:this.st,out:this.o.out|0,tg:this.tg,F:this.md===5?JSON.parse(JSON.stringify(this.F)):null,ph:this.ph,hand:this.hand,hands:this.hands,first:this.first,turn:this.turn,over:this.over,u:this.u,ante:this.o.ante,pot:this.pot,bank:this.bank,last:this.md&&this.md!==4?0:this.o.last,go:this.canGo(i),wait:this.waiting(),P:this.P.map(p=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:0,out:false,fold:false,n:p.n,go:p.go,gu:p.gu,L:p.L.slice(),T:p.T.slice(),tot:p.tot,mk:p.mk.slice(),rs:p.rs|0}))}}
}
// 相手の 腕：ぶれ（mm）が ちがう。ぶれに 合う いちばん よい ねらい所を、1度だけ 計算しておく
export const SG_=[36,17,9.5];const BEST={};
export function best(sg){if(BEST[sg])return BEST[sg];const R=rng(77),n=700,P=Array.from({length:n},()=>{const a=Math.sqrt(-2*Math.log(1-R())),b=6.283185307*R();return [a*Math.cos(b)*sg,a*Math.sin(b)*sg]});const C=[[0,0]];for(const q of[20,19,18,17,16,14,11,8,7])for(const r of[60,85,105,135,164])C.push(spot(q,3).map(v=>v*r/105));const ev=(c,g)=>{let s=0;for(const [a,b]of P){const h=where(c[0]+a,c[1]+b);s+=g?(h.m>1||h.n===25?h.s*2:0):h.s}return s/n};const top=g=>C.map(c=>[ev(c,g),c]).sort((a,b)=>b[0]-a[0]);const N=top(0),G=top(1);return BEST[sg]={n:N.slice(0,3),g:G.slice(0,2)}}
// ねらい所ごとの「どこに 当たるか」の 割合（腕ごとに 1度だけ 数える）
const DS={};const dist=sg=>DS[sg]??=(()=>{const R=rng(91),P=Array.from({length:260},()=>{const a=Math.sqrt(-2*Math.log(1-R())),b=6.283185307*R(),q=Math.hypot(sg,JIT);return [a*Math.cos(b)*q,a*Math.sin(b)*q]}),C=[[0,0]];for(const n of NUM)for(const m of[1,2,3])C.push(spot(n,m));return C.map(c=>{const H=new Map();for(const [a,b]of P){const h=where(c[0]+a,c[1]+b),k=h.n*4+h.m;H.set(k,(H.get(k)||0)+1/P.length)}return {c,H:[...H].map(([k,w])=>[k>>2,k&3,w])}})})();
// 遊び方ごとの 1本の 値うち
function worth(g,i){const p=g.P[i],md=g.md;if(md===1){const r=p.tot,db=g.o.out===1;return (n,m)=>{const s=n*m,q=r-s;if(q===0&&(!db||m===2))return 400;if(q<0||db&&q<2)return -(p.b0-r)-25;let b=0;if(db){if(q<=40&&q%2===0)b=22;else if(q===50)b=10;else if(q<41)b=-6}else if(q<=20||q===25||q===50)b=16;return Math.min(s,60)+b}}
 if(md===2)return (n,m)=>{const k=CR.indexOf(n);if(k<0||!m)return 0;const nd=3-p.mk[k],a=Math.min(m,nd),op=g.P.some((q,j)=>j!==i&&q.mk[k]<3),lead=Math.max(...g.P.filter((q,j)=>j!==i).map(q=>q.tot));return a*(14+n*.5+(nd-a===0?6:0))+(op?(m-a)*n*(p.tot<=lead?1.1:.7):0)};
 if(md===3){const t=p.tot>=20?25:p.tot+1;return (n,m)=>n===t&&m?t===25?3:Math.min(m,20-p.tot):0}
 if(md===4){const q=g.tg,b=p.ok?0:p.tot/2;return (n,m)=>(q==='D'?m===2:q==='T'?m===3:n===q&&m>0)?n*m+b:0}
 return (n,m)=>{if(!m)return 0;const f=g.F[n];if(f[0]<0)return n+m;if(f[0]===i)return f[1]>2?0:n*.18*Math.min(m,3-f[1]);return f[1]-m<=0?n*2+4:n*.35*m}}
export function dartsAI(g,i,R){const p=g.P[i],lv=p.lv??1,sg=SG_[lv],B=best(sg),nr=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.283185307*R());
 if(g.canGo(i)&&g.md!==4){const now=p.L.reduce((s,d)=>s+d[2],0),need=Math.max(0,...g.P.filter((q,j)=>j!==i&&q.n===3).map(q=>q.L.reduce((s,d)=>s+d[2],0)))-now,last=g.hand===g.hands,gap=Math.max(...g.P.filter((q,j)=>j!==i).map(q=>q.tot))-p.tot-now;if(last||need>45||R()<[.30,.12,.10][lv]||gap>90&&R()<.3)return {t:'go'}}
 if(g.md&&!p.go){const w=worth(g,i),D=dist(sg).map(d=>[d.H.reduce((s,[n,m,q])=>s+w(n,m)*q,0),d.c]).sort((a,b)=>b[0]-a[0]),c=D[lv===2||R()<[.55,.85][lv]?0:1+(R()*4|0)][1];return {t:'throw',x:c[0]+nr()*sg,y:c[1]+nr()*sg}}
 const L=p.go?B.g:B.n,c=lv===0&&!p.go&&R()<.4?spot([20,1,5,12,18][R()*5|0],1):L[lv===2||R()<.6?0:R()*L.length|0][1];return {t:'throw',x:c[0]+nr()*sg,y:c[1]+nr()*sg}}
