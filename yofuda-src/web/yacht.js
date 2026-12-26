// ヨット。決まりだけ。サイコロ5つを 3回まで 振り、12の役の どれかに 書く。
// 賭け：1巡ごとに 場代 → 半分は その巡で いちばん 高い点の人、のこりは さいごの 合計1位へ。
// 1投目の あと「強気」＝場代を もう1回分 出す。その巡で 1人だけの 1番なら、負けた 全員から もう1回分ずつ もらう
import {rng} from './rng.js';
export const CAT=['1の目','2の目','3の目','4の目','5の目','6の目','チョイス','フォーダイス','フルハウス','S ストレート','B ストレート','ヨット'];
export const HOW=['1の 合計','2の 合計','3の 合計','4の 合計','5の 合計','6の 合計','全部の 合計','同じ目4つ → 全部の 合計','3つ＋2つ → 全部の 合計','4つ つづき → 15点','5つ つづき → 30点','同じ目5つ → 50点'];
export function score(c,d){const n=[0,0,0,0,0,0,0];let s=0;for(const x of d){n[x]++;s+=x}const m=Math.max(...n);if(c<6)return n[c+1]*(c+1);if(c===6)return s;if(c===7)return m>=4?s:0;if(c===8)return m===5||n.includes(3)&&n.includes(2)?s:0;let r=0,b=0;for(let i=1;i<7;i++){r=n[i]?r+1:0;b=Math.max(b,r)}return c===9?(b>=4?15:0):c===10?(b>=5?30:0):m===5?50:0}
export const total=(sh,hands)=>{const a=sh.reduce((s,v)=>s+(v??0),0),u=sh.slice(0,6).reduce((s,v)=>s+(v??0),0);return a+(hands>=12&&u>=63?35:0)};
export class Yacht{
 constructor(seats,o={},toss){this.o={ante:10,hands:6,...o};this.rnd=rng(o.seed??1);this.toss=toss;this.k='yacht';this.P=seats.map(s=>({...s,start:s.chips,sh:Array(12).fill(null),n:0,d:null,got:null,mode:'',net:0}));this.first=this.rnd.int(this.P.length)-1;this.hand=0;this.hands=Math.min(12,Math.max(1,this.o.hands|0));this.u=this.o.ante*5;this.pot=0;this.bank=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false}
 emit(...a){this.ev.push(a)}
 take(p,v){v=Math.min(p.chips,v);p.chips-=v;p.net-=v;return v}
 step(){if(this.over)return;const N=this.P.length;switch(this.ph){
  case 'wait':{if(this.hand>=this.hands)return this.fin();this.hand++;this.first=(this.first+1)%N;this.res=null;const L=this.P.map(p=>{p.n=0;p.d=null;p.got=null;p.mode='';p.net=0;const v=this.take(p,this.u);this.pot+=v;return v});this.emit('yhand',this.hand,this.first,L);this.turn=this.first;this.left=N;this.go();return}
  case 'next':{this.turn=(this.turn+1)%N;this.go();return}
  case 'pay':return this.pay();case 'end':this.ph='wait';return;case 'fin':this.over=true;this.ph='over';this.emit('over')}}
 go(){this.ph='roll';this.emit('yturn',this.turn)}
 waiting(){return this.ph==='roll'||this.ph==='pick'?[this.turn]:[]}
 canPush(i){const p=this.P[i];return this.o.push!==0&&this.ph==='pick'&&p.n===1&&!p.mode&&p.chips>=this.u}
 act(i,a){const p=this.P[i];if(!p||!a||typeof a!=='object')return 'わからない 操作';if(i!==this.turn||!this.waiting().length)return 'あなたの番では ない';
  if(a.t==='roll'){if(p.n>=3)return 'もう 3回 振った';let K=[];if(p.n){if(!Array.isArray(a.keep))return 'のこす さいを えらぶ番';K=[...new Set(a.keep)].filter(x=>Number.isInteger(x)&&x>=0&&x<5);if(K.length>4)return '振る さいが ない'}const ix=[0,1,2,3,4].filter(x=>!K.includes(x)),s=this.rnd.int(4294967295),r=this.toss(s,ix.length).d;p.d=p.d?p.d.slice():[0,0,0,0,0];ix.forEach((x,k)=>p.d[x]=r[k]);p.n++;this.ph='pick';this.emit('roll5',i,p.n,s,ix,p.d.slice());return ''}
  if(this.ph!=='pick')return 'サイコロを 振る番';
  if(a.t==='push'){if(!this.canPush(i))return p.chips<this.u?'チップが たりない':'強気は 1投目の あとだけ';p.mode='push';const v=this.take(p,this.u);this.pot+=v;this.emit('ypush',i,v);return ''}
  if(a.t==='put'){const c=a.c;if(!Number.isInteger(c)||c<0||c>11||p.sh[c]!==null)return 'そこには 書けない';p.sh[c]=p.got=score(c,p.d);this.emit('put',i,c,p.got,total(p.sh,this.hands));this.ph=--this.left?'next':'pay';return ''}
  return 'わからない 操作'}
 pay(){const m=Math.max(...this.P.map(p=>p.got)),W=this.P.map((p,i)=>i).filter(i=>this.P[i].got===m);const half=Math.floor(this.pot/2),e=Math.floor(half/W.length),x=[];this.bank+=this.pot-e*W.length;this.pot=0;for(const i of W){this.P[i].chips+=e;this.P[i].net+=e}
  if(W.length===1&&this.P[W[0]].mode==='push')this.P.forEach((p,i)=>{if(i===W[0])return;const v=this.take(p,this.u);this.P[W[0]].chips+=v;this.P[W[0]].net+=v;if(v)x.push([i,v])});
  this.turn=-1;this.res={win:W,each:e,x,net:this.P.map(p=>p.net),pts:m};this.emit('ypay',this.res);this.ph='end'}
 fin(){const T=this.P.map(p=>total(p.sh,this.hands)),m=Math.max(...T),W=T.map((v,i)=>i).filter(i=>T[i]===m);let r=this.bank;const g=W.map((i,k)=>{const v=k===W.length-1?r:Math.floor(this.bank/W.length);r-=v;this.P[i].chips+=v;this.P[i].net=v;return v});this.P.forEach((p,i)=>{if(!W.includes(i))p.net=0});this.bank=0;this.res={win:W,g,T,net:this.P.map(p=>p.net)};this.emit('final',this.res);this.ph='fin'}
 view(i){return {k:'yacht',ph:this.ph,hand:this.hand,hands:this.hands,first:this.first,turn:this.turn,over:this.over,u:this.u,ante:this.o.ante,pot:this.pot,bank:this.bank,push:i===this.turn&&this.canPush(i),wait:this.waiting(),P:this.P.map(p=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:0,out:false,fold:false,mode:p.mode,n:p.n,d:p.d,got:p.got,sh:p.sh.slice(),tot:total(p.sh,this.hands)}))}}
}
// ---- 相手の 考え：出目の 組は 252とおり、のこし方は 462とおり。強い相手は 2投先まで 全部 計算する
const ST=[],KEY={},KP=[];const rec=(n,a,m,o)=>{if(a.length===n){o(a);return}for(let v=m;v<7;v++)rec(n,[...a,v],v,o)};rec(5,[],1,a=>{KEY[a.join('')]=ST.length;ST.push(a)});for(let n=0;n<6;n++)rec(n,[],1,a=>KP.push(a));const fac=[1,1,2,6,24,120];let TR=null;
function table(){if(TR)return TR;const out=[[],[],[],[],[],[]];for(let n=0;n<6;n++)rec(n,[],1,a=>{const c=[0,0,0,0,0,0,0];a.forEach(v=>c[v]++);out[n].push([a,fac[n]/c.reduce((s,v)=>s*fac[v],1)/6**n])});const T=KP.map(k=>out[5-k.length].map(([a,p])=>[KEY[[...k,...a].sort().join('')],p]));const id={};KP.forEach((k,i)=>id[k.join('')]=i);const sub=ST.map(s=>{const o=new Map();for(let m=0;m<32;m++){const k=s.filter((_,j)=>m>>j&1);o.set(id[k.join('')],k)}return [...o.keys()]});return TR={T,sub}}
const PAR=[2,5,8,12,15,19,22,12,17,9,12,12];
export function yachtPlan(sh,left,lt=.35){const {T,sub}=table();const open=[];sh.forEach((v,c)=>v===null&&open.push(c));const w=open.length<=1?0:lt;const best=ST.map(s=>{let b=-99,bc=open[0],r=0;for(const c of open){const q=score(c,s),v=q-PAR[c]*w;if(v>b){b=v;bc=c;r=q}}return [b,bc,r]});let V=best.map(b=>b[0]),R=best.map(b=>b[2]),keep=null;for(let t=0;t<left;t++){const E=T.map(L=>{let e=0,r=0;for(const [i,p]of L){e+=V[i]*p;r+=R[i]*p}return [e,r]});keep=ST.map((s,i)=>{let b=-99,k=0;for(const q of sub[i])if(E[q][0]>b+1e-9){b=E[q][0];k=q}return [b,k,E[k][1]]});V=keep.map(k=>k[0]);R=keep.map(k=>k[2])}return {best,keep,V,R}}
export function yachtAI(g,i,R){const p=g.P[i],lv=p.lv??1;if(g.ph==='roll')return {t:'roll'};const s=p.d.slice().sort((a,b)=>a-b),id=KEY[s.join('')],long=g.hands>=12?.8:.35;const left=3-p.n,see=lv===2?left:Math.min(1,left);const pl=yachtPlan(p.sh,see,lv===0?0:long);
 if(g.canPush(i)){const top=Math.max(0,...g.P.map(q=>q.got??0)),e=yachtPlan(p.sh,left,long).R[id]+(R()-.5)*[22,8,1][lv],need=[27,28.5,28][lv];if(e>need&&e>top+3||lv===0&&R()<.10)return {t:'push'}}
 if(left){let k=KP[pl.keep[id][1]];if(R()<[.30,.06,0][lv]){const c=[0,0,0,0,0,0,0];s.forEach(v=>c[v]++);const m=c.lastIndexOf(Math.max(...c));k=s.filter(v=>v===m)}if(k.length<5&&!(pl.best[id][2]>=30)){const u=k.slice(),K=[];p.d.forEach((v,x)=>{const j=u.indexOf(v);if(j>=0){u.splice(j,1);K.push(x)}});return {t:'roll',keep:K}}}
 let c=pl.best[id][1];if(lv===0&&R()<.25){let b=-1;p.sh.forEach((v,q)=>{if(v===null&&score(q,p.d)>b){b=score(q,p.d);c=q}})}return {t:'put',c}}
