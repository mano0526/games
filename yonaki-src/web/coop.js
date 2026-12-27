// 協力：部屋主の 店を みんなで 動かす。画面も 通信路も 知らない（node で 試せる）
// 部屋主＝Host（計算する）、参加者＝Client（先に 動かして見せ、部屋主の 答えに あわせる）
import {setOwn,Sim,WHO,SEAT,turn} from './sim.js';
const BID={bowl:1,rice:0,beer:0,gyup:0};const r3=v=>Math.round(v*1000)/1000,r2=v=>Math.round(v*100)/100;
export const COPV=20;                                           // 通信の版
const D=b=>b&&b.id;
// ---- 店の ようすを 小さな 塊に 分ける：[ゆっくり変わる中身, 時間で動く値]
export function pack(S){const o={},s=S.s;const {pots,stock,hist,art,...sv}=s;
 o.sv=[sv];o.ar=[art||{}];o.st=[stock];o.p=[pots.map(p=>[p.heat,r2(p.bone)]),pots.map(p=>[r3(p.w),r2(p.q),r3(p.sc)])];
 o.h=[S.holes.map(h=>h?1:0),S.holes.map(h=>h?r2(h.t):0)];const V=S.svc;
 o.m=[[S.phase,V?[V.k,V.len,V.n,V.closed,V.h0,V.h1,V.yb===undefined?-99:r2(V.yb)]:0,S.dirty,S.done?1:0,S.sm??3,S.combo,S.ek,S.easy],[V?r2(V.t):0,r2(S.hour)]];
 o.s=[S.seats.map(x=>[x.money,r2(x.mess),x.dish?[D(x.dish.b),r2(x.dish.left),D(x.dish.sb)||0]:0])];o.k=[S.crew];o.hd=[Object.fromEntries(Object.entries(S.hand).map(([k,h])=>[k,[h.d||0,h.ty||[]]]))];
 o.gy=[S.pan?1:0,S.pan?r2(S.pan.t):0];o.fi=[S.fire?S.fire.at:0,S.fire?[r2(S.fire.v),r2(S.fire.t),S.fire.wet>0?1:0]:0];o.d=[S.day];o.sp=[S.spots];o.az=[[S.az.n,S.az.kz,S.az.t>0?1:0,S.az.nk,S.az.mm||0],[r2(S.az.t)]];
 const bw=(b,at)=>{o['b'+b.id]=[[b.type,r3(b.amt),r3(b.soup),r2(b.q),b.tops,b.cid,b.nd?[r3(b.nd.wet),b.nd.f]:0,at,b.w||0,b.hw||0,b.ab?r2(b.ab):0],[r3(b.temp),b.nd?r2(b.nd.t):0]]};
 S.bowls.forEach((b,i)=>b&&bw(b,['b',i]));S.pass.forEach((b,i)=>b&&bw(b,['p',i]));for(const k in S.hand)if(S.hand[k].b)bw(S.hand[k].b,['h',k]);S.seats.forEach((x,i)=>{if(x.dish){bw(x.dish.b,['d',i]);x.dish.sb&&bw(x.dish.sb,['e',i])}});
 for(const c of S.cs){if(c.bowl)bw(c.bowl,['c',c.id]);if(c.side)bw(c.side,['g',c.id]);const r=c.res;o['c'+c.id]=[[c.who,c.st,c.seat?S.seats.indexOf(c.seat):-1,c.o,r3(c.pat),c.sp,c.path.map(p=>p.map(r2)),c.sit?1:0,c.kaeo?1:0,c.kae||0,c.eatT||0,c.payT||0,r?{s:r3(r.s),perfect:r.perfect}:0,c.sdg||0,c.hp||0,c.dk||0,c.mt||0,c.dq||0,c.gp||0,c.gn||0,c.yk||0,c.oc||0,c.kq||0],[r2(c.x),r2(c.z),r2(c.t),r2(c.wait),r3(c.ate||0),r2(c.h)]]}
 return o}
// できごとの 中の「客・どんぶり・席」を 番号に
const enc=(S,e)=>{const q={};for(const k in e){const v=e[k];if(k==='c')q.c={c$:v.id,who:v.who};else if(k==='b')q.b={b$:v.id,type:v.type,i:v.i};else if(k==='st')q.st=S.seats.indexOf(v);else if(k==='r')q.r={s:v.s,perfect:v.perfect,P:v.P,nf:v.nf,sf:v.sf,miss:v.miss,ext:v.ext};else q[k]=v}return q};
const LOCAL={spawn:1,despawn:1,door:1};                        // 参加者が 自分で 作る できごと
export class Host{
 constructor(S,send){this.S=S;this.send=send;this.P=new Map();this.last=new Map();this.t=0;this.n=0;this.evq=[]}
 join(pid,o){const U=new Set(Object.values(this.S.crew).map(c=>c.col|0));let col=o.col|0;for(let i=0;i<6&&U.has(col);i++)col=(col+1)%6;/* 色が 同じだと 名札も 伝票の 印も 見分けられない → あいている 色に */this.S.crew[pid]={n:o.n,npc:0,col,who:o.who};this.P.set(pid,{seq:0,bad:[],all:1,k:60,name:o.n})}
 leave(pid){if(!this.P.has(pid))return;this.P.delete(pid);this.S.leaveCrew(pid)}
 // 新しい 日：全員に 全部 送り直す
 reset(S){for(const [k,p]of this.P){const c=this.S.crew[k];if(c)S.crew[k]=c;p.all=1}this.S=S;this.last.clear();this.evq=[];this.n++}
 msg(pid,m){const p=this.P.get(pid);if(!p||m[0]!=='o'||!Array.isArray(m[1]))return;for(const [q,n,a]of m[1].slice(0,60)){if(!(q>p.seq))continue;p.seq=q;p.dirty=1;if(p.k<=0){p.bad.push([q,'fast']);continue}p.k--;let r;try{r=typeof n==='string'&&Array.isArray(a)?this.S.op(pid,n,a):'bad'}catch(e){r='bad'}if(typeof r==='string'||r===null||r===false)p.bad.push([q,n,typeof r==='string'?r:'gone'])}}
 // できごとは 画面が 読む前に うつしておく
 grab(){for(const e of this.S.ev)if(!LOCAL[e.k])this.evq.push(enc(this.S,e))}
 tick(dt){for(const p of this.P.values())p.k=Math.min(60,p.k+dt*40);if((this.t+=dt)<.1)return;this.t=Math.min(this.t-.1,.1);if(!this.P.size){this.evq=[];return}const o=pack(this.S),now=this.clock=(this.clock||0)+.1,up={},all={};let j=0;
  for(const k in o){const s=JSON.stringify(o[k][0]);all[k]=o[k];const l=this.last.get(k);j++;if(!l||l.s!==s||o[k].length>1&&now-l.t>1.0+(j%5)*.08){up[k]=o[k];this.last.set(k,{s,t:now})}}
  const del=[];for(const k of this.last.keys())if(!(k in o)){del.push(k);this.last.delete(k)}const ev=this.evq;this.evq=[];const has=Object.keys(up).length||del.length||ev.length;
  for(const [pid,p]of this.P){if(p.all){this.send(pid,['S',{v:COPV,n:this.n,all:1,u:all,a:p.seq,b:p.bad}]);p.all=0}else if(has||p.dirty)this.send(pid,['S',{n:this.n,u:up,x:del.length?del:undefined,e:ev.length?ev:undefined,a:p.seq,b:p.bad.length?p.bad:undefined}]);else continue;p.dirty=0;p.bad=[]}}
}
const SAME={amt:1,pour:1,foam:1};                                      // 何度も 送る物は さいごの1つだけ
export class Client{
 constructor(S,me,send){this.S=S;this.me=me;this.send=send;this.raw=new Map();this.O={b:new Map(),c:new Map()};this.pend=[];this.seq=0;this.out=0;this.ev=[];this.t=0;this.el=0;this.n=-1;this.mine=null;S.reg=this.O.b;this.bid=0}
 newId(){return this.me.slice(0,4)+(++this.bid)}
 // 自分の 手：すぐ 動かして、部屋主へ
 do(n,a){const S=this.S,l=S.ev.length;const r=S.op(this.me,n,a);S.ev.length=l;if(typeof r==='string'||r===null||r===false)return r;const key=SAME[n]?n+a[0]:0;const q=key&&this.pend.find(p=>p.key===key&&!p.sent);if(q){q.a=a}else this.pend.push({q:++this.seq,n,a,key,sent:0});if(!key)this.flush();return r}
 flush(){const L=this.pend.filter(p=>!p.sent);if(!L.length)return;for(const p of L)p.sent=1;this.send(['o',L.map(p=>[p.q,p.n,p.a])]);this.el=0}
 msg(m){if(m[0]!=='S')return;const o=m[1];if(o.all){if(o.v!==COPV){this.S.ev.push({k:'ver'});return}this.raw.clear();if(o.n!==this.n&&this.n>=0)this.S.ev.push({k:'newday'});this.n=o.n;this.ready=1}else if(o.n!==this.n)return;const now=this.t;for(const k in o.u)this.raw.set(k,{d:o.u[k],t:now});for(const k of o.x||[])this.raw.delete(k);this.pend=this.pend.filter(p=>p.q>o.a);for(const b of o.b||[])this.S.ev.push({k:'deny',op:b[1],why:b[2]});this.sync(new Set(Object.keys(o.u)));for(const e of o.e||[]){const x=this.dec(e);if(x)this.S.ev.push(x)}}
 dec(e){const q={...e};if(e.c){q.c=this.O.c.get(e.c.c$);if(!q.c)return null}if(e.b)q.b=this.O.b.get(e.b.b$)||{id:e.b.b$,type:e.b.type,i:e.b.i,tops:{}};if('st'in e)q.st=this.S.seats[e.st];return q}
 sync(up){const S=this.S,R=k=>this.raw.get(k),age=k=>Math.max(0,this.t-R(k).t),s=S.s;const all=[...this.raw.keys()];if(!R('m')||!R('sv'))return;
  const sv=R('sv').d[0];for(const k in s)if(!(k in sv)&&!['pots','stock','hist','art'].includes(k))delete s[k];Object.assign(s,JSON.parse(JSON.stringify(sv)));s.stock={...R('st').d[0]};s.hist??=[];setOwn(s);if(R('ar'))s.art=R('ar').d[0];
  {const [a,b]=R('p').d;s.pots=a.map((h,i)=>({heat:h[0],bone:h[1],w:b[i][0],q:b[i][1],sc:b[i][2]}))}{const [a,b]=R('h').d,g=age('h');S.holes=a.map((h,i)=>h?{t:b[i]+g,want:null}:null)}
  {const [a,b]=R('m').d,g=age('m');S.phase=a[0];S.svc=a[1]?{k:a[1][0],len:a[1][1],n:a[1][2],closed:a[1][3],h0:a[1][4],h1:a[1][5],yb:a[1][6],t:b[0]+g,list:[]}:null;S.dirty=a[2];S.done=a[3];S.sm=a[4];S.combo=a[5];S.easy=a[7];S.hour=b[1]}
  if(R('az')){const [a,b]=R('az').d;S.az={n:a[0],kz:a[1],nk:a[3],mm:a[4]||0,t:a[2]?Math.max(.01,b[0]-age('az')):0}}
  S.crew=R('k').d[0];S.day=JSON.parse(JSON.stringify(R('d').d[0]));{const L=R('sp').d[0],o=new Map(S.spots.map(x=>[x.id,x]));S.spots=L.map(x=>Object.assign(o.get(x.id)||{},x))}
  S.bowls=[null,null,null,null,null];S.pass=[null,null,null];S.hand={};{const g=R('gy').d;S.pan=g[0]?{t:g[1]+age('gy')}:null}{const [a,b]=R('fi').d;S.fire=a?{at:a,v:b[0],t:b[1],wet:b[2]*.2}:null}const hd=R('hd').d[0];for(const k in hd)S.hand[k]=hd[k][0]?{d:hd[k][0],ty:[...hd[k][1]]}:{};
  // 客
  const live=new Set();for(const k of all)if(k[0]==='c'){const id=+k.slice(1),[a,b]=R(k).d,g=age(k);let c=this.O.c.get(id);const nw=!c;if(nw){c={id,f:WHO(a[0]),who:a[0],x:b[0],z:b[1],h:b[5],v:0,mood:1};this.O.c.set(id,c)}live.add(id);const u=up.has(k);c.st=a[1];c.seat=a[2]<0?null:S.seats[a[2]];c.o=a[3];c.pat=a[4];c.sp=a[5];c.sit=a[7];c.kaeo=a[8];c.kae=a[9];c.eatT=a[10];c.payT=a[11];if(a[12])c.res=Object.assign(c.res||{},a[12]);else c.res=null;c.sdg=a[13]||null;c.hp=a[14];c.dk=a[15];c.mt=a[16];c.dq=a[17];c.gp=a[18];c.gn=a[19];c.yk=a[20];c.oc=a[21];c.kq=a[22];c.t=b[2]+g;c.wait=b[3]+(c.st==='ask'||c.st==='wait'?g:0);c.ate=c.st==='eat'?Math.max(b[4],Math.min(1,c.t/c.eatT)):b[4];c.mood=1-c.wait/c.pat;c.bowl=null;c.side=null;if(u){c.path=a[6].map(p=>[...p]);if(Math.hypot(c.x-b[0],c.z-b[1])>.9||!c.path.length){c.x=b[0];c.z=b[1]}}if(!S.cs.includes(c)){S.cs.push(c);S.ev.push({k:'spawn',c})}}
  for(const c of [...S.cs])if(!live.has(c.id)){S.cs.splice(S.cs.indexOf(c),1);S.ev.push({k:'despawn',c});const o=this.O.c,id=c.id;setTimeout(()=>o.delete(id),4000)}
  R('s').d[0].forEach((q,i)=>{const x=S.seats[i];x.money=q[0];x.mess=q[1];x.c=null;x.dish=null});for(const c of S.cs)if(c.seat&&c.st!=='leave'&&c.st!=='gone')c.seat.c=c;
  const bl=new Set();for(const k of all)if(k[0]==='b'){const id=k.slice(1),[a,b]=R(k).d,g=age(k);let o=this.O.b.get(id);if(!o)this.O.b.set(id,o={id});bl.add(id);const my=this.mine===id&&{amt:o.amt,soup:o.soup,q:o.q};Object.assign(o,{type:a[0],amt:a[1],soup:a[2],q:a[3],tops:{...a[4]},cid:a[5],w:a[8],hw:a[9],ab:a[10],nd:a[6]?{wet:a[6][0],f:a[6][1],t:b[1]+g*.3}:null,temp:a[2]>0?Math.max(.2,b[0]-g*.0085*(a[9]?.45:1)*(s.up.bw2?1:1.35)):1,n:0});if(my)Object.assign(o,{amt:Math.max(o.amt,my.amt),soup:Math.max(o.soup,my.soup),q:o.soup>my.soup?o.q:my.q});
   const [w,at]=a[7];if(w==='b'){S.bowls[at]=o;o.i=at}else if(w==='p')S.pass[at]=o;else if(w==='h')(S.hand[at]??={}).b=o;else if(w==='d')S.seats[at].dish={sb:null,...S.seats[at].dish,b:o,left:R('s').d[0][at][2]?.[1]??.1};else if(w==='e'){(S.seats[at].dish??={left:.1}).sb=o}else if(w==='g'){const c=this.O.c.get(at);if(c)c.side=o}else{const c=this.O.c.get(at);if(c)c.bowl=o}}
  for(const k in S.hand)if(!S.hand[k].b&&!S.hand[k].d)delete S.hand[k];
  // まだ 答えの 来ていない 自分の手を もう一度
  const l=S.ev.length;for(const p of this.pend){if(p.n in BID&&bl.has(p.a[BID[p.n]]))continue;const r=S.op(this.me,p.n,p.a)}S.ev.length=l;S.ev=S.ev.filter(Boolean)}
 step(dt){this.t+=dt;this.el+=dt;if(this.el>.12)this.flush();const S=this.S;if(!this.ready)return;if(S.az.t>0)S.az.t=Math.max(.01,S.az.t-dt);if(S.pan)S.pan.t+=dt;for(const h of S.holes)if(h)h.t+=dt;for(const b of S.allB()){if(b.soup>0)b.temp=Math.max(.2,b.temp-dt*.0085*(b.hw?.45:1)*(S.s.up.bw2?1:1.35));if(b.nd)b.nd.t+=dt*.3}if(S.svc){S.svc.t+=dt;S.hour=S.svc.h0+(S.svc.h1-S.svc.h0)*Math.min(1,S.svc.t/S.svc.len)}
  let near=0;for(const c of S.cs){c.t+=dt;c.v=0;const w=c.st==='ask'||c.st==='wait';if(w){c.wait+=dt;c.mood=Math.max(.01,1-c.wait/c.pat)}if(c.path&&c.path.length&&!c.sit)S.walk(c,dt);else if(c.sit&&c.seat){const q=SEAT(c.seat.i);c.h=turn(c.h,q.h,dt*6);c.x+=(q.x-c.x)*Math.min(1,dt*8);c.z+=(q.z-c.z)*Math.min(1,dt*8)}else if(c.st==='ticket')c.h=turn(c.h,Math.PI/2,dt*7);else if(c.st==='line')c.h=turn(c.h,Math.PI,dt*5);if(c.st==='eat')c.ate=Math.max(c.ate||0,Math.min(1,c.t/c.eatT));if(Math.abs(c.x-1.62)<.8&&Math.abs(c.z-4.5)<1&&c.st!=='line')near=1}
  const d0=S.door;S.door=Math.max(0,Math.min(1,S.door+(near?1:-1)*dt*2.6));if(near&&d0===0)S.ev.push({k:'door',o:1});if(!near&&d0===1)S.ev.push({k:'door',o:0})}
}
