// オンラインの 合わせ方：部屋主の 計算が 正しい。ほかの人は 手元で 先に 動かし、とどいた 正しい 状態から 自分の 操作で やり直す（通信も 画面も 知らない）
import {K,HZ} from './sim.js';
const PF='x y z vx vy vz yaw nx ny nz lx ly lz wx wz mt pk hy ten mxi mzi sp lvy ax ay az wnx wnz sx sy sz tx ty tz sy_ stam wax way waz'.split(' ');
const PI_='on gr gm mat coy buf air jh hold cd lm stun brace pull lb fall dn wnd bg run hm pk3 pk2 sn dgl hw wd gm0 njump tk gp cl hu w0'.split(' ');
const ST=['air','hang','climb','mant','hook'];const r3=v=>Math.round((v||0)*1000),ok=v=>typeof v==='number'&&Number.isFinite(v);
export const QI=I=>({x:Math.round((I?.x||0)*50)/50,z:Math.round((I?.z||0)*50)/50,b:(I?.b||0)&255});
const eI=I=>[Math.round((I?.x||0)*50),Math.round((I?.z||0)*50),(I?.b||0)&255];const dI=(a,i)=>{const x=a[i],z=a[i+1],b=a[i+2];if(!ok(x)||!ok(z)||!ok(b))return null;const c=v=>Math.max(-50,Math.min(50,v))/50;return {x:c(x),z:c(z),b:b&255}};
// ---- 状態を 短い 数の ならびに
export function pack(s,In){const M=[];s.ms.forEach((m,j)=>{const k=s.W.M[j].k;if(k==='crumb'){if(m.s||m.on)M.push(j,m.s,m.on?1:0,0,0)}else if(k==='gate'){if(m.a||m.lk||m.on2)M.push(j,m.s,m.on2?1:0,r3(m.a),m.lk|0)}else if(k==='see'||k==='bal'){if(m.a||m.w||m.l)M.push(j,r3(m.a),r3(m.w),r3(m.l),0)}});
 return [s.t,s.P.map(p=>[ST.indexOf(p.st),...PF.map(k=>r3(p[k])),...PI_.map(k=>(p[k]??0)|0),p.ll?p.ll.map(r3):0,p.ho?p.ho.map(r3):0]),s.C.map(c=>{const o=[];for(let i=0;i<K.cn*3;i++)o.push(r3(c.x[i]),Math.round(c.v[i]*100));return o}),s.rl.map(r3),s.sg.slice(),M,s.got.map(v=>v?1:0),[s.falls,r3(s.best),s.done,s.car,r3(s.cy||0),s.tm,s.go?1:0,s.fr||0],s.pl||0,(In||[]).flatMap(eI)]}
// 変な 値が 来たら 使わない
export function good(a,n){const f=x=>Array.isArray(x)?x.every(f):ok(x)||x===null;return Array.isArray(a)&&a.length===10&&ok(a[0])&&Array.isArray(a[1])&&a[1].length===n&&a[1].every(p=>Array.isArray(p)&&p.length===PF.length+PI_.length+3&&ST[p[0]])&&Array.isArray(a[2])&&a[2].every(c=>Array.isArray(c)&&c.length===K.cn*6)&&Array.isArray(a[3])&&Array.isArray(a[4])&&Array.isArray(a[5])&&a[5].length%5===0&&Array.isArray(a[6])&&Array.isArray(a[7])&&a[7].length===8&&Array.isArray(a[9])&&f(a)}
export function unpack(s,a){s.t=a[0];a[1].forEach((q,i)=>{const p=s.P[i];p.st=ST[q[0]];let k=1;for(const f of PF)p[f]=q[k++]/1000;for(const f of PI_)p[f]=q[k++];p.ll=q[k]?q[k].map(v=>v/1000):undefined;p.ho=q[k+1]?q[k+1].map(v=>v/1000):null;p.near=null;p.nn=0;p.px=p.x;p.py=p.y;p.pz=p.z});
 a[2].forEach((q,k)=>{const c=s.C[k];if(!c)return;for(let i=0;i<K.cn*3;i++){c.x[i]=q[i*2]/1000;c.v[i]=q[i*2+1]/100}});s.rl=a[3].map(v=>v/1000);s.sg=a[4].slice();for(const m of s.ms){m.a=m.w=m.s=m.on=m.l=0;m.lk=0;m.on2=0}
 const M=a[5];for(let i=0;i<M.length;i+=5){const m=s.ms[M[i]],k=s.W.M[M[i]]?.k;if(!m)continue;if(k==='crumb')m.s=M[i+1];else if(k==='gate'){m.s=M[i+1];m.on2=M[i+2];m.a=M[i+3]/1000;m.lk=M[i+4]}else{m.a=M[i+1]/1000;m.w=M[i+2]/1000}}
 s.mw=null;const q=s.quiet;s.quiet=1;s.movers(0);s.quiet=q;for(let i=0;i<M.length;i+=5){const m=s.ms[M[i]],k=s.W.M[M[i]]?.k;if(!m)continue;if(k==='crumb')m.on=M[i+2];else if(k!=='gate')m.l=M[i+3]/1000}
 s.got=a[6].slice();const g=a[7];s.falls=g[0];s.best=g[1]/1000;s.done=g[2];s.car=g[3];s.cy=g[4]/1000;s.tm=g[5];s.go=g[6];s.fr=g[7];s.pl=a[8]?a[8].slice():undefined}
// ---- 部屋主：とどいた 操作を その こまで 使う。来ていなければ 前と 同じ
export class HostSync{
 constructor(p,send){this.p=p;this.send=send;this.q=p.who.map(()=>new Map());this.top=p.who.map(()=>0);this.last=p.who.map(()=>({x:0,z:0,b:0}));this.rate=1;this.n=0;this.every=p.who.map(()=>3);this.miss=0}
 got(i,m){const t=m[1];if(!Number.isInteger(t)||m.length>50||!this.q[i])return;const c=(m.length-2)/3|0,T=this.p.s.t;for(let k=0;k<c;k++){const u=t-k;if(u<=T||u>T+90)continue;const I=dI(m,2+k*3);if(I&&!this.q[i].has(u))this.q[i].set(u,I)}if(t>this.top[i]&&t<T+200)this.top[i]=t}
 step(I){const s=this.p.s,T=s.t+1;this.p.who.forEach((w,i)=>{if(w.ctl!=='net')return;const Q=this.q[i],v=Q.get(T);if(v)this.last[i]=v;else this.miss++;for(const k of Q.keys())if(k<=T)Q.delete(k);I[i]=this.last[i]});this.p.step1(I);this.n++;let a=null;this.p.who.forEach((w,i)=>{if(w.ctl==='net'&&(this.n+i)%this.every[i]===0){a??=pack(s,I);this.send(w.id,['s',this.top[i]-s.t,a])}})}
}
// ---- ほかの人：先に 動かして、あとで 合わせる
export class PeerSync{
 constructor(p,send){this.p=p;this.send=send;this.h=new Map();this.oi=p.who.map(()=>({x:0,z:0,b:0}));this.rate=1;this.lt=-1;this.skip=0;this.extra=6;this.want=5;this.ld=5;this.jit=2;this.seen=new Map();this.off=p.who.map(()=>[0,0,0]);this.gone=0;this.fixN=0;this.err=0;this.n=0}
 mark(E,t,re){return E.filter(e=>{if(e.k==='top'||e.k==='item')return false;const k=e.k+'|'+e.i+'|'+(e.j??''),l=this.seen.get(k);if(re&&l!=null&&Math.abs(l-t)<18)return false;this.seen.set(k,t);return true})}
 one(mine){const p=this.p,s=p.s,I=this.oi.map((v,i)=>i===p.me?mine:v),n0=p.ev.length;p.step1(I);const E=p.ev.splice(n0);p.ev.push(...this.mark(E,s.t,0))}
 step(I){const p=this.p,s=p.s;if(this.skip>0){this.skip--;return}const mine=QI(I[p.me]);let n=1;if(this.extra>0){const k=Math.min(4,this.extra);this.extra-=k;n+=k}while(n--){this.h.set(s.t+1,mine);this.one(mine)}for(const k of this.h.keys())if(k<s.t-120)this.h.delete(k);if((this.n++&1)===0){const o=['i',s.t];for(let k=0;k<12;k++)o.push(...eI(this.h.get(s.t-k)));this.send(o)}}
 // m＝['s', 先行, 状態]
 got(m){const p=this.p,s=p.s,a=m[2];if(!good(a,s.P.length)||a[0]<=this.lt)return;this.lt=a[0];const cur=s.t,T=a[0];const ld=+m[1]||0;this.jit=Math.max(this.jit*.995,Math.min(14,Math.abs(ld-this.ld)*1.3));this.ld+=(ld-this.ld)*.12;this.want=3+this.jit;const d=this.want-ld;if(this.lt>0&&ld>-200&&!this.extra&&!this.skip&&(this.cool=(this.cool||0)-1)<0){if(d>12){this.extra=Math.min(60,Math.ceil(d));this.cool=14}else if(d<-24){this.skip=Math.min(60,Math.floor(-d));this.cool=14}}this.rate=1+Math.max(-.04,Math.min(.04,(this.want-this.ld)*.008));
  for(let i=0;i<s.P.length;i++)this.oi[i]=dI(a[9],i*3)||this.oi[i];const old=s.P.map(q=>[q.x,q.y,q.z]),got0=s.got.slice(),done0=s.done;unpack(s,a);
  if(T<cur){const n0=p.ev.length;for(let t=Math.max(T+1,cur-70);t<=cur;t++){if(t===cur){const E0=p.ev.length;p.step1(this.oi.map((v,i)=>i===p.me?this.h.get(t)||{x:0,z:0,b:0}:v));const E=p.ev.splice(E0);p.ev.push(...this.mark(E,t,1))}else{s.step(this.oi.map((v,i)=>i===p.me?this.h.get(t)||{x:0,z:0,b:0}:v));p.ev.push(...this.mark(s.ev,t,1));s.ev=[]}}s.t=cur}else{this.extra=Math.max(this.extra,Math.min(60,Math.ceil(this.want)));p.pre=null}
  let e=0;s.P.forEach((q,i)=>{const o=this.off[i],x=old[i][0]-q.x,y=old[i][1]-q.y,z=old[i][2]-q.z,d=Math.hypot(x,y,z);e=Math.max(e,d);if(d<3){o[0]+=x;o[1]+=y;o[2]+=z;const l=Math.hypot(...o);if(l>1.4){const k=1.4/l;o[0]*=k;o[1]*=k;o[2]*=k}}else o[0]=o[1]=o[2]=0});this.err=Math.max(this.err*.98,e);this.fixN++;
  s.got.forEach((v,j)=>{if(v&&!got0[j]){const q=s.W.item[j].p;let b=0,l=1e9;s.P.forEach((r,i)=>{const d=Math.hypot(r.x-q[0],r.y-q[1],r.z-q[2]);if(d<l){l=d;b=i}});p.ev.push({k:'item',i:b,j,x:q[0],y:q[1],z:q[2]})}});if(a[7][2]&&!this.dn){this.dn=1;p.ev.push({k:'top',i:-1})}}
 ease(dt){const k=Math.exp(-dt*9);for(const o of this.off){o[0]*=k;o[1]*=k;o[2]*=k}}
}
