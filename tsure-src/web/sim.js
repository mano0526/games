// 決まりだけ（画面を 知らない。node で 試せる）。1こま 1/60秒、その中を SUB 回に 分けて とく
import {Soup,TS,near,R,capTri,rayT,rotV,invV,sc} from './phys.js';
export const HZ=60,SUB=4,G=22;
export const K={rad:.30,h0:.30,h1:1.28,hip:.86,m:60,walk:2.3,run:5.3,jump:7.9,cut:.45,airA:15,gndA:46,tr:22.5,brace:3.4,coy:7,buf:8,stam:100,cn:12,cm:.9,len:5.4,reel:.34,reach:2.12,climb:1.9};
// 材質：0 岩 1 石積み 2 木 3 つた（のぼれる） 4 氷 5 雪 6 草 7 鉄 8 大理石 9 布
export const MAT=['rock','stone','wood','vine','ice','snow','grass','iron','marble','cloth'];
const FR=[1,1,.95,1,.045,.8,1,.95,.95,1];
export const B={jump:1,grab:2,pull:4,run:8,call:16,home:32};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,len=Math.sqrt;
// ---------------------------------------------------------------- 場所：動かない 形・動く物・しかけ
export class World{
 constructor(L){this.L=L;this.S=new Soup(4096);this.M=[];this.top=L.top||100;this.shelf=L.shelf||[];this.wind=L.wind||[];this.hook=L.hook||[];this.item=L.item||[];
  for(const t of L.tris||[])this.S.add(t[0],t[1],t[2],t[3]|0);
  for(const p of L.piece||[])this.put(this.S,p,p.p||[0,0,0],p.q||[0,0,0,1],p.s);
  for(const m of L.mover||[]){const s=new Soup(64,3);for(const p of m.piece||[m])this.put(s,p,p.o||[0,0,0],p.oq||[0,0,0,1],p.s);let r=0;for(let i=0;i<s.n*TS;i+=TS)for(let k=0;k<9;k+=3)r=Math.max(r,len(s.d[i+k]**2+s.d[i+k+1]**2+s.d[i+k+2]**2));this.M.push({...m,soup:s,r,all:[...Array(s.n).keys()].map(i=>i*TS)})}}
 put(S,p,o,q,s){const k=this.L.kit[p.m];if(!k)throw Error('ない 形 '+p.m);const v=k.v,sx=Array.isArray(s)?s[0]:s||1,sy=Array.isArray(s)?s[1]:s||1,sz=Array.isArray(s)?s[2]:s||1,W=[],t=[0,0,0];const fl=sx*sy*sz<0;for(let i=0;i<v.length;i+=3){rotV(q,v[i]*sx,v[i+1]*sy,v[i+2]*sz,t);W.push([t[0]+o[0],t[1]+o[1],t[2]+o[2]])}const f=k.f,mt=k.fm;for(let i=0;i<f.length;i+=3)S.add(W[f[i]],W[f[i+(fl?2:1)]],W[f[i+(fl?1:2)]],p.mt??(mt?mt[i/3]:k.mt||0))}
}
// ---------------------------------------------------------------- 1人の 体
const body=i=>({i,x:0,y:0,z:0,vx:0,vy:0,vz:0,px:0,py:0,pz:0,yaw:0,on:1,st:'air',gr:0,nx:0,ny:1,nz:0,gm:-1,mat:0,coy:0,buf:0,air:0,jh:0,stam:K.stam,hold:0,cd:0,lx:0,ly:0,lz:0,wx:0,wz:0,lm:-1,mt:0,pk:0,hy:0,stun:0,ten:0,brace:0,pull:0,lb:0,fall:0,mxi:0,mzi:0,sp:0,dn:0,wnd:0,bg:0});
export class Sim{
 constructor(W,o={}){this.W=W;this.o={n:2,chain:1,len:K.len,solo:0,...o};this.t=0;this.ev=[];this.P=[];this.C=[];this.falls=0;this.best=0;this.done=0;this.got=[];this.car=0;this.tm=0;this.rl=[];
  this.ms=W.M.map(m=>({x:0,y:0,z:0,q:[0,0,0,1],vx:0,vy:0,vz:0,av:0,a:0,w:0,s:0,on:0,l:0}));for(let i=0;i<this.o.n;i++)this.P.push(body(i));this.movers(0);this.spawn(0)}
 emit(k,i,o){if(this.quiet)return;this.ev.push({k,i,...o})}
 get chained(){return this.o.chain&&this.P.length>1}
 spawn(si){const s=this.W.shelf[si]||{p:[0,1,0],d:[1,0]};const n=this.P.length;this.P.forEach((p,i)=>{const k=(i-(n-1)/2)*1.15;p.x=s.p[0]+s.d[0]*k;p.z=s.p[2]+s.d[1]*k;p.y=s.p[1]+.05;p.vx=p.vy=p.vz=0;p.st='air';p.pk=p.y;p.hy=p.y;p.stam=K.stam;p.stun=0;p.dn=0;p.gm=-1;p.yaw=s.yaw??0;p.lm=-1;p.fall=0});this.links()}
 links(){this.C=[];this.rl=[];this.sg=[0,0,0,0];if(!this.chained)return;for(let k=0;k<this.P.length-1;k++)this.C.push(this.mk(k)),this.rl.push(1)}
 mk(k){const a=this.P[k],b=this.P[k+1],n=K.cn,c={x:new Float64Array(n*3),v:new Float64Array(n*3),g:new Uint8Array(n)};for(let i=0;i<n;i++){const t=(i+1)/(n+1),s=(1-(2*t-1)**2)*.75;c.x[i*3]=a.x+(b.x-a.x)*t;c.x[i*3+1]=a.y+K.hip+(b.y-a.y)*t-s;c.x[i*3+2]=a.z+(b.z-a.z)*t}return c}
 // ---- 動く物：時刻だけで きまる物と、のった人で かわる物
 movers(dt){const T=this.t/HZ;this.W.M.forEach((m,j)=>{const s=this.ms[j],ox=s.x,oy=s.y,oz=s.z,p=m.p;let x=p[0],y=p[1],z=p[2],q=m.q||ID;s.av=0;
   if(m.k==='rot'){const a=T/m.T+(m.ph||0);const [sn,cs]=sc(a/2);const X=m.ax||UP;q=mulQ([X[0]*sn,X[1]*sn,X[2]*sn,cs],q);s.av=6.283185307179586/m.T}
   else if(m.k==='osc'){const a=sc(T/m.T+(m.ph||0))[0]*m.amp/6.283185307179586;const [sn,cs]=sc(a/2);const X=m.ax||UP;q=mulQ([X[0]*sn,X[1]*sn,X[2]*sn,cs],q);s.av=sc(T/m.T+(m.ph||0))[1]*m.amp*6.283185307179586/m.T}
   else if(m.k==='mv'){let u=T/m.T+(m.ph||0);u-=Math.floor(u);const h=m.hold||.12;let v=u<.5?cl((u*2-h)/(1-2*h)):1-cl(((u-.5)*2-h)/(1-2*h));v=v*v*(3-2*v);x+=m.to[0]*v;y+=m.to[1]*v;z+=m.to[2]*v}
   else if(m.k==='crumb'){if(dt){if(s.s===0){if(s.on)s.s=1}else{s.s++;const a=(m.dl||46)+Math.max(0,this.P.length-2)*46;if(s.s===a)this.emit('crumb',-1,{j,x,y,z});if(s.s>a+(m.back||260)){s.s=0;this.emit('crumb1',-1,{j,x,y,z})}}}const a=(m.dl||46)+Math.max(0,this.P.length-2)*46;if(s.s>a){const f=(s.s-a)/HZ;y-=Math.min(60,11*f*f)}else if(s.s){const w=sc(s.s*.21)[0]*.022;x+=w;z-=w*.7}}
   else if(m.k==='see'){// シーソー：のった 重さの かたより
     if(dt){let tq=-s.a*(m.sp??5);for(const P of this.P)if(P.gm===j&&P.gr){const d=(P.x-p[0])*m.d[0]+(P.z-p[2])*m.d[1];tq+=d*(1+cl(P.ten,0,1)*.6)*(m.kk??2.6)}s.w+=(tq-s.w*2.2)*dt;s.a+=s.w*dt;const mx=m.mx||.42;if(s.a>mx){s.a=mx;if(s.w>.7)this.emit('thud',-1,{x,y,z});s.w=0}if(s.a<-mx){s.a=-mx;if(s.w<-.7)this.emit('thud',-1,{x,y,z});s.w=0}}const [sn,cs]=sc(s.a/6.283185307179586/2);/* d の 方が 下がる */q=mulQ([m.d[1]*sn,0,-m.d[0]*sn,cs],q);s.av=s.w}
   else if(m.k==='bal'){// つるべ：2つで 1組。重い方が 下がる
     if(dt&&m.a){const o=this.ms[m.to];const w=(s.l-o.l);const tg=cl(w,-3,3);s.w+=(tg*3.4-s.w*2.6-(s.l+o.l?0:s.a*1.2))*dt;s.a+=s.w*dt;const mx=m.mx;if(s.a>mx){s.a=mx;if(s.w>.8)this.emit('thud',-1,{x,y,z});s.w=0}if(s.a<-mx){s.a=-mx;if(s.w<-.8)this.emit('thud',-1,{x,y,z});s.w=0}o.a=-s.a}y-=s.a}
   else if(m.k==='gate'){// 踏み板 ぜんぶ（1人の時は どれか1つ）が 押されている間 うごく
     if(dt){const need=this.o.solo?1:Math.min(m.need||2,this.P.length);let c=0;for(const n of m.by)if(this.pl?.[n])c++;if(c>=need)s.lk=((m.lock||0)+Math.max(0,this.P.length-2)*2)*HZ;else if(s.on)s.lk=Math.max(s.lk,24);else if(s.lk>0)s.lk--;const op=c>=need||s.lk>0;if(op&&!s.on2)this.emit('gate',-1,{x,y,z,on:1});if(!op&&s.on2)this.emit('gate',-1,{x,y,z,on:0});s.on2=op?1:0;s.s=op?s.s+1:0;s.a=cl(s.a+(op?1:-1)*dt/(op?m.T:(m.T2||m.T)))}const v=s.a*s.a*(3-2*s.a);x+=m.to[0]*v;y+=m.to[1]*v;z+=m.to[2]*v;if(m.ax){const [sn,cs]=sc(m.ang*v/6.283185307179586/2);q=mulQ([m.ax[0]*sn,m.ax[1]*sn,m.ax[2]*sn,cs],q)}}
   s.ox=ox;s.oy=oy;s.oz=oz;s.oq=dt?s.q:q;s.x=x;s.y=y;s.z=z;s.q=q;if(dt){s.vx=(x-ox)/dt;s.vy=(y-oy)/dt;s.vz=(z-oz)/dt}else s.vx=s.vy=s.vz=0;s.on=0;s.l=0})}
 // 動く物の 上の 点の 速さ
 mvel(j,x,y,z,o){const s=this.ms[j];invV(s.q,x-s.x,y-s.y,z-s.z,A_);rotV(s.oq,A_[0],A_[1],A_[2],A_);o[0]=(x-A_[0]-s.ox)*HZ;o[1]=(y-A_[1]-s.oy)*HZ;o[2]=(z-A_[2]-s.oz)*HZ;return o}
 // 線（動く物も）：割合。N に 法線・材質、N[4] に 動く物の番号
 ray(ax,ay,az,bx,by,bz,N){let b=this.W.S.ray(ax,ay,az,bx,by,bz,N);if(N)N[4]=-1;const M=this.W.M;for(let j=0;j<M.length;j++){const m=M[j],s=this.ms[j];if(m.ghost)continue;const r=m.r+.1,dx=bx-ax,dy=by-ay,dz=bz-az,L2=dx*dx+dy*dy+dz*dz;const t=cl(((s.x-ax)*dx+(s.y-ay)*dy+(s.z-az)*dz)/(L2||1));if((ax+dx*t-s.x)**2+(ay+dy*t-s.y)**2+(az+dz*t-s.z)**2>r*r)continue;const a=invV(s.q,ax-s.x,ay-s.y,az-s.z,[0,0,0]),e=invV(s.q,bx-s.x,by-s.y,bz-s.z,[0,0,0]);const D=m.soup.d;for(const o of m.all){const u=rayT(D,o,a[0],a[1],a[2],e[0]-a[0],e[1]-a[1],e[2]-a[2]);if(u<b){b=u;if(N){let nx=D[o+9],ny=D[o+10],nz=D[o+11];if(nx*(e[0]-a[0])+ny*(e[1]-a[1])+nz*(e[2]-a[2])>0){nx=-nx;ny=-ny;nz=-nz}rotV(s.q,nx,ny,nz,N);N[3]=D[o+12];N[4]=j}}}}return b}
 // 近くの 三角形を 世界の 座標で あつめる
 gather(x0,y0,z0,x1,y1,z1){const o=[],S=this.W.S;const L=S.q(x0,y0,z0,x1,y1,z1,[]);const F=[];for(const k of L)F.push([S.d,k,-1]);const M=this.W.M,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2,rr=len((x1-x0)**2+(y1-y0)**2+(z1-z0)**2)/2;for(let j=0;j<M.length;j++){const m=M[j],s=this.ms[j];if(m.ghost)continue;const r=m.r+rr;if((s.x-cx)**2+(s.y-cy)**2+(s.z-cz)**2>r*r)continue;const D=m.soup.d;const w=this.mw?.[j]&&this.mw[j].t===this.t?this.mw[j].d:this.cook(j);for(const k of m.all){if((w[k]<x0&&w[k+3]<x0&&w[k+6]<x0)||(w[k]>x1&&w[k+3]>x1&&w[k+6]>x1)||(w[k+1]<y0&&w[k+4]<y0&&w[k+7]<y0)||(w[k+1]>y1&&w[k+4]>y1&&w[k+7]>y1)||(w[k+2]<z0&&w[k+5]<z0&&w[k+8]<z0)||(w[k+2]>z1&&w[k+5]>z1&&w[k+8]>z1))continue;F.push([w,k,j])}}return F}
 cook(j){this.mw??=[];const m=this.W.M[j],s=this.ms[j],D=m.soup.d,w=this.mw[j]?.d||new Float64Array(m.soup.n*TS);for(const k of m.all){for(let a=0;a<9;a+=3){rotV(s.q,D[k+a],D[k+a+1],D[k+a+2],A_);w[k+a]=A_[0]+s.x;w[k+a+1]=A_[1]+s.y;w[k+a+2]=A_[2]+s.z}rotV(s.q,D[k+9],D[k+10],D[k+11],A_);w[k+9]=A_[0];w[k+10]=A_[1];w[k+11]=A_[2];w[k+12]=D[k+12]}this.mw[j]={d:w,t:this.t};return w}
 // ---------------------------------------------------------------- 1こま
 step(In){if(!this.quiet)this.ev=this.ev.length>300?[]:this.ev;this.t++;const dt=1/HZ;if(!this.done&&this.go)this.tm++;if(this.car){this.carry();return}
  // 踏み板
  const pl=this.W.L.plate||[];if(pl.length){const old=this.pl;this.pl=pl.map(q=>{for(const p of this.P)if(p.gr&&Math.abs(p.y-q.p[1])<.35&&(p.x-q.p[0])**2+(p.z-q.p[2])**2<q.r*q.r)return 1;return 0});if(old)this.pl.forEach((v,i)=>v!==old[i]&&this.emit('plate',-1,{x:pl[i].p[0],y:pl[i].p[1],z:pl[i].p[2],on:v,j:i}))}
  this.movers(dt);
  for(const p of this.P){const I=In[p.i]||NOIN;if(!p.on)continue;this.intent(p,I,dt)}
  this.reel(dt);
  // 近くの 形
  const n=this.P.length;for(const p of this.P){const e=.5+len(p.vx**2+p.vy**2+p.vz**2)*dt*1.5;p.near=this.gather(p.x-e,p.y-e,p.z-e,p.x+e,p.y+1.6+e,p.z+e);p.ng=0;p.wc=0}
  for(const c of this.C){c.near=[];const x=c.x,v=c.v;for(let i=0;i<K.cn;i+=3){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,c0=1e9,c1=-1e9;for(let k=i;k<Math.min(K.cn,i+3);k++){const o=k*3,e=.16+len(v[o]**2+v[o+1]**2+v[o+2]**2)*dt*1.3;a0=Math.min(a0,x[o]-e);a1=Math.max(a1,x[o]+e);b0=Math.min(b0,x[o+1]-e);b1=Math.max(b1,x[o+1]+e);c0=Math.min(c0,x[o+2]-e);c1=Math.max(c1,x[o+2]+e)}c.near.push(this.gather(a0,b0,c0,a1,b1,c1))}c.g.fill(0)}
  const h=dt/SUB;for(let s=0;s<SUB;s++)this.sub(h,s);
  for(const p of this.P)this.after(p,dt);this.pairs();this.snag();
  this.goals()}
 // ---- 鎖が 何かに からまって、すぐ そばの 2人が 動けない時は ほどける
// 岩に はさまった 人を、上の 仲間の そばへ
 pullUp(l,u,k){const c=this.C[k];l.x=u.x;l.z=u.z;l.y=u.y+.02;l.vx=l.vy=l.vz=0;l.st='air';l.gr=0;l.pk=l.hy=l.y;l.cd=20;l.wd=0;for(let i=0;i<K.cn;i++){const o=i*3;c.x[o]=u.x+.1;c.x[o+1]=u.y+.7;c.x[o+2]=u.z;c.v[o]=c.v[o+1]=c.v[o+2]=0;if(c.p){c.p[o]=c.x[o];c.p[o+1]=c.x[o+1];c.p[o+2]=c.x[o+2]}}this.emit('free',l.i,{x:l.x,y:l.y+.8,z:l.z,far:1})}
 snag(){for(const p of this.P){if(!p.gr&&p.st==='air'&&p.air>40){let h=0;for(const k of[p.i-1,p.i]){const q=this.P[k===p.i?p.i+1:p.i-1];if(k>=0&&k<this.C.length&&q&&q.pk2===k&&q.gr&&q.y>p.y+.5){h=1;/* 引きつづけても ふちで 引っかかる時は、さいごに 引き上げる */if((p.hw=(p.hw||0)+1)>420){p.hw=0;this.pullUp(p,q,k);h=2}break}}if(h===2)continue}else p.hw=0;if(p.gr||p.st!=='air'||p.ten<.8||p.ax==null||(p.x-p.ax)**2+(p.y-p.ay)**2+(p.z-p.az)**2>.4){p.ax=p.x;p.ay=p.y;p.az=p.z;p.wd=0;continue}if(++p.wd>330)for(const k of[p.i-1,p.i]){const q=this.P[k===p.i?p.i+1:p.i-1];if(k>=0&&k<this.C.length&&q&&q.gr&&q.y>p.y+.5){this.pullUp(p,q,k);break}}}
  for(let k=0;k<this.C.length;k++){const a=this.P[k],b=this.P[k+1],c=this.C[k];
  // 鎖より ずっと 遠い＝岩を はさんで 引っかかった：上の人の そばへ 引きよせる（めったに ない）
  {const D=len((a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2);if(D>this.o.len*1.45){this.fr=(this.fr||0)+1;if(this.fr>150){const u=a.y>b.y?a:b,l=u===a?b:a;if(u.gr){this.fr=0;this.pullUp(l,u,k);continue}}}else if(this.fr>0&&k===0)this.fr=Math.max(0,this.fr-1)}
  const d=len((a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2);const t=Math.max(a.ten,b.ten);let n=this.sg[k];if(t>.45&&d<this.o.len*this.rl[k]*.55&&a.gr&&b.gr)n++;else n=Math.max(0,n-2);if(n>70&&this.ray(a.x,a.y+.9,a.z,b.x,b.y+.9,b.z)>1){n=0;for(let i=0;i<K.cn;i++){const u=(i+1)/(K.cn+1),o=i*3;c.x[o]=a.x+(b.x-a.x)*u;c.x[o+1]=a.y+K.hip+(b.y-a.y)*u-.12*4*u*(1-u);c.x[o+2]=a.z+(b.z-a.z)*u;c.v[o]=c.v[o+1]=c.v[o+2]=0;if(c.p){c.p[o]=c.x[o];c.p[o+1]=c.x[o+1];c.p[o+2]=c.x[o+2]}}this.emit('free',a.i,{x:(a.x+b.x)/2,y:(a.y+b.y)/2+.8,z:(a.z+b.z)/2})}this.sg[k]=n}}
// ---- 入力 → やりたい事
 intent(p,I,dt){let mx=I.x||0,mz=I.z||0;const l=len(mx*mx+mz*mz);if(l>1){mx/=l;mz/=l}const b=I.b|0,dn=b&~p.lb;p.lb=b;p.mxi=mx;p.mzi=mz;if(p.cd>0)p.cd--;if(p.stun>0){p.stun--;mx=mz=0;p.mxi=p.mzi=0;if(p.stun===0&&p.dn){p.dn=0;this.emit('up',p.i)}}
  const ok=!p.stun;if(dn&B.jump&&ok)p.buf=K.buf;else if(p.buf>0)p.buf--;if(p.coy>0)p.coy--;p.bg=b&B.grab&&ok?1:0;p.pull=(b&B.pull&&ok)?1:0;p.brace=p.bg&&p.gr?1:0;p.run=(b&B.run)?1:0;if(dn&B.call)this.emit('call',p.i);p.hm=b&B.home?(p.hm||0)+1:0;if(p.hm===80)this.fly(p);
  const ml=len(mx*mx+mz*mz);if(ml>.1&&p.st!=='hang'&&p.st!=='climb'&&p.st!=='mant'){const c=turn(p.yaw,mx/ml,mz/ml,p.gr?.24:.11);p.yaw=c}
  if(p.st==='hang'||p.st==='climb'||p.st==='hook'){this.held(p,b,dn,mx,mz,dt);return}
  if(p.st==='mant'){this.mantle(p);return}
  // とぶ
  if(p.buf>0&&(p.gr||p.coy>0)&&!p.stun){p.buf=0;p.coy=0;const v=this.gv(p,V_);p.vy=Math.max(p.vy,0)*.2+Math.max(0,v[1])*.8+K.jump*(p.dn2?1:1);p.sn=0;p.gr=0;p.gm0=p.gm;p.gm=-1;p.st='air';p.jh=1;p.air=1;p.njump=6;this.emit('jump',p.i,{x:p.x,y:p.y,z:p.z,mat:p.mat})}
  if(p.jh&&!(b&B.jump)&&p.vy>2){p.vy*=1-.16;}if(p.vy<=0)p.jh=0;if(p.njump>0)p.njump--;
  if(this.C.length){if(this.haul(p))return;this.out(p,1/HZ)}
  // つかまる
  if(!p.gr&&ok&&p.cd===0){if(p.bg&&this.tryHook(p))return;if(this.tryLedge(p,p.bg))return}if(p.bg&&ok&&p.cd===0&&this.tryClimb(p))return}
 // 引き上げ：たぐりきった 仲間は、ふちの 上へ 引っぱり上げる（張り出した 岩の 下で つかえない）
 haul(p){if(p.gr||p.st!=='air'||p.air<16||p.ten<.12)return 0;for(const k of[p.i-1,p.i]){if(k<0||k>=this.C.length||this.rl[k]>.52&&p.ten<2)continue;const q=this.P[k===p.i?p.i+1:p.i-1];if(q.pk2!==k||!(q.gr||q.st==='hang'))continue;const dy=q.y-p.y,dx=q.x-p.x,dz=q.z-p.z,d=len(dx*dx+dz*dz);if(q.gr&&dy>.5&&dy<2.5&&d<2.1){const ux=d>.05?dx/d:1,uz=d>.05?dz/d:0;for(const r of[.35,.55,.75,.95,1.2,1.5]){const x=p.x+ux*r,z=p.z+uz*r;const t=this.ray(x,q.y+1.2,z,x,q.y-.7,z,N_);if(t>1||N_[1]<.62||this.ray(x,q.y+1.25-1.9*t,z,x,q.y+2.6-1.9*t,z)<=1)continue;p.wx=-ux;p.wz=-uz;p.lx=x-ux*.36;p.ly=q.y+1.2-1.9*t;p.lz=z-uz*.36;p.lm=-1;p.st='mant';p.mt=0;p.sx=p.x;p.sy=p.y;p.sz=p.z;p.yaw=yawOf(ux,uz);this.emit('haul',p.i,{by:q.i});this.mantle(p);return 1}}}return 0}
 gv(p,o){if(p.gm>=0)return this.mvel(p.gm,p.x,p.y,p.z,o);if(p.gm===-2&&this.P[p.gp]){const q=this.P[p.gp];o[0]=q.vx;o[1]=q.vy;o[2]=q.vz;return o}o[0]=o[1]=o[2]=0;return o}
 tryHook(p){for(let j=0;j<this.W.hook.length;j++){const h=this.W.hook[j];if((h.p[0]-p.x)**2+(h.p[1]-p.y-1.45)**2+(h.p[2]-p.z)**2<1.15&&!this.P.some(q=>q!==p&&q.st==='hook'&&q.lm===j)){p.st='hook';p.lm=j;p.lx=h.p[0];p.ly=h.p[1];p.lz=h.p[2];p.hold=0;this.emit('hook',p.i,{x:p.lx,y:p.ly,z:p.lz});return 1}}return 0}
 // ふち：前の少し先を 上から 見おろす
 tryLedge(p,g){if(p.vy>(g?5:1.5)||p.stam<4)return 0;const f=dir(p.yaw),ml=len(p.mxi**2+p.mzi**2);let dx=f[0],dz=f[1];if(ml>.3){dx=p.mxi/ml;dz=p.mzi/ml}else if(!g)return 0;const lo=g?.75:.95,hi=g?K.reach+.1:1.75;
  for(const r of g?[.42,.62,.85]:[.42,.58]){const x=p.x+dx*r,z=p.z+dz*r;const t=this.ray(x,p.y+hi+.02,z,x,p.y+lo,z,N_);if(t>1||N_[1]<(g?.55:.72))continue;const y=p.y+hi+.02-(hi+.02-lo)*t,mj=N_[4],mt=N_[3];if(mt===4&&!g)continue;
   // 上が あいているか
   if(this.ray(x,y+.1,z,x,y+1.45,z)<=1)continue;if(this.ray(p.x,p.y+1.2,p.z,p.x,y+.35,p.z)<=1)continue;if(this.ray(p.x,y+.3,p.z,x,y+.3,z)<=1)continue;
   // 壁の むき
   let wx=-dx,wz=-dz;const u=this.ray(p.x,y-.18,p.z,p.x+dx*1.1,y-.18,p.z+dz*1.1,N_);let gx=x-dx*(r-.3>0?.0:0),gz=z;if(u<=1&&Math.abs(N_[1])<.75){const q=len(N_[0]**2+N_[2]**2);if(q>.3){wx=N_[0]/q;wz=N_[2]/q}gx=p.x+dx*1.1*u;gz=p.z+dz*1.1*u}
   p.st='hang';p.lx=gx;p.ly=y;p.lz=gz;p.wx=wx;p.wz=wz;p.lm=mj;p.hold=0;p.mat=mt;if(mj>=0){const s=this.ms[mj];const a=invV(s.q,gx-s.x,y-s.y,gz-s.z,[0,0,0]),b=invV(s.q,wx,0,wz,[0,0,0]);p.ll=[...a,...b]}p.yaw=yawOf(-wx,-wz);p.vx=p.vy=p.vz=0;this.emit('ledge',p.i,{x:gx,y,z:gz});return 1}return 0}
 // 引き上げられている人が 床の うらに 頭を ぶつけている：いちばん 近い あいた 方へ ふれて、ふちの 外へ 出る
 out(p,dt){if(p.gr||p.st!=='air'||p.air<40||(p.ten<.12&&!(p.hu>0)))return;if(p.hu>0)p.hu--;const N=[0,0,0,0,0];for(const k of[p.i-1,p.i]){if(k<0||k>=this.C.length)continue;const q=this.P[k===p.i?p.i+1:p.i-1];if(q.pk2!==k||!(q.gr||q.st==='hang')||q.y<p.y+1)continue;
   if((this.t+p.i*3)%12===0){const y=Math.min(q.y+1.2,p.y+4.6);p.ho=null;if(this.ray(p.x,p.y+1.2,p.z,p.x,y,p.z,N)<=1){let b=9;for(let a=0;a<12;a++){const f=dir(a/12*6.283185307179586);for(const d of[.4,.7,1.0,1.4,1.9]){if(d>=b)break;const x=p.x+f[0]*d,z=p.z+f[1]*d;if(this.ray(p.x,p.y+.9,p.z,x+f[0]*.3,p.y+.9,z+f[1]*.3,N)<=1)break;if(this.ray(x,p.y+.9,z,x,y,z,N)<=1||this.ray(x-f[0]*.3,p.y+.9,z-f[1]*.3,x-f[0]*.3,y,z-f[1]*.3,N)<=1)continue;b=d;p.ho=[f[0],f[1]];break}}}if(p.ho)p.hu=14}
   if(p.ho&&p.hu>0){const v=p.vx*p.ho[0]+p.vz*p.ho[1];if(v<1.6){p.vx+=p.ho[0]*dt*26;p.vz+=p.ho[1]*dt*26}}return}}
 tryClimb(p){const f=dir(p.yaw);for(const hy of[1.1,.5]){const t=this.ray(p.x,p.y+hy,p.z,p.x+f[0]*.75,p.y+hy,p.z+f[1]*.75,N_);if(t<=1&&N_[3]===3&&N_[1]<.7&&p.stam>4){const q=len(N_[0]**2+N_[2]**2)||1;p.wx=N_[0]/q;p.wz=N_[2]/q;p.st='climb';p.gr=0;p.hold=0;p.lm=-1;p.lx=p.x+f[0]*.75*t;p.lz=p.z+f[1]*.75*t;p.ly=p.y;p.yaw=yawOf(-p.wx,-p.wz);this.emit('ledge',p.i,{x:p.x,y:p.y+1,z:p.z});return 1}}return 0}
 held(p,b,dn,mx,mz,dt){p.hold++;const drop=(why)=>{p.st='air';p.cd=22;p.lm=-1;p.coy=0;if(why)this.emit('slip',p.i)};
  if(p.st==='hang'&&p.lm>=0){const s=this.ms[p.lm],a=rotV(s.q,p.ll[0],p.ll[1],p.ll[2],[0,0,0]),c=rotV(s.q,p.ll[3],p.ll[4],p.ll[5],[0,0,0]);p.lx=a[0]+s.x;p.ly=a[1]+s.y;p.lz=a[2]+s.z;const q=len(c[0]**2+c[2]**2)||1;p.wx=c[0]/q;p.wz=c[2]/q;p.yaw=yawOf(-p.wx,-p.wz)}
  // 力：ぶらさがった 仲間の 重さで 早く へる
  p.stam-=(p.st==='hook'?5:p.st==='climb'?(len(mx*mx+mz*mz)>.2?9:5):7)*dt*(1+p.ten*2.2);if(p.stam<=0){p.stam=0;return drop(1)}
  const to=-(mx*p.wx+mz*p.wz); // 壁へ 向かう 量
  if(p.st==='hang'){if(dn&B.jump||(to>.5&&p.hold>10)){// 上へ
     const x=p.lx-p.wx*.38,z=p.lz-p.wz*.38;if(this.ray(x,p.ly+.4,z,x,p.ly+1.4,z)>1){p.st='mant';p.mt=0;p.buf=0;p.sx=p.x;p.sy=p.y;p.sz=p.z;this.emit('mant',p.i);this.mantle(p);return}}
   if(to<-.6&&p.hold>8||(dn&B.pull&&0)){if(dn&B.jump||p.hold>16)return drop(0)}
   // 横へ つたう
   const sd=mx*-p.wz+mz*p.wx;if(Math.abs(sd)>.4&&Math.abs(to)<.75&&p.hold>6){const s=cl(sd,-1,1)*1.1*dt,x=p.lx-p.wz*s,z=p.lz+p.wx*s,qx=x-p.wx*.2,qz=z-p.wz*.2;const t=this.ray(qx,p.ly+.4,qz,qx,p.ly-.35,qz,N_);if(t<=1&&N_[1]>.7&&N_[4]===p.lm){p.ly=p.ly+.4-.75*t;const w=this.ray(x+p.wx*.6,p.ly-.18,z+p.wz*.6,x-p.wx*.5,p.ly-.18,z-p.wz*.5,N_);if(w<=1&&Math.abs(N_[1])<.75){const g=x+p.wx*.6-p.wx*1.1*w,k=z+p.wz*.6-p.wz*1.1*w;p.lx=g;p.lz=k;const q=len(N_[0]**2+N_[2]**2)||1;if(N_[0]*p.wx+N_[2]*p.wz>.4){p.wx=N_[0]/q;p.wz=N_[2]/q;p.yaw=yawOf(-p.wx,-p.wz)}}else{p.lx=x;p.lz=z}if(p.lm>=0){const s=this.ms[p.lm];p.ll=[...invV(s.q,p.lx-s.x,p.ly-s.y,p.lz-s.z,[0,0,0]),...invV(s.q,p.wx,0,p.wz,[0,0,0])]}}}}
  else if(p.st==='climb'){if(!(b&B.grab)){return drop(0)}if(dn&B.jump){p.st='air';p.cd=16;p.vy=K.jump*.8;p.vx=p.wx*2.2+mx*2;p.vz=p.wz*2.2+mz*2;this.emit('jump',p.i,{x:p.x,y:p.y,z:p.z,mat:3});return}
   const up=cl(to,-1,1)*K.climb*dt,sd=cl(mx*-p.wz+mz*p.wx,-1,1)*K.climb*.8*dt;let y=p.ly+up,x=p.x-p.wz*sd,z=p.z+p.wx*sd;const t=this.ray(x+p.wx*.2,y+1.1,z+p.wz*.2,x-p.wx*.75,y+1.1,z-p.wz*.75,N_);
   if(t<=1&&N_[3]===3){const q=len(N_[0]**2+N_[2]**2)||1;p.wx+=(N_[0]/q-p.wx)*.2;p.wz+=(N_[2]/q-p.wz)*.2;const u=len(p.wx**2+p.wz**2)||1;p.wx/=u;p.wz/=u;p.yaw=yawOf(-p.wx,-p.wz);p.ly=y;p.lx=x+p.wx*.2-p.wx*.95*t;p.lz=z+p.wz*.2-p.wz*.95*t;p.cl=len(up*up+sd*sd)>1e-4?p.cl+1||1:0;if(up<0&&this.ray(p.x,p.y+.3,p.z,p.x,p.y-.08,p.z)<=1)return drop(0)}
   else if(up>0){p.st='air';p.cd=0;if(this.tryLedge(p,1)){p.st='mant';p.mt=0;p.sx=p.x;p.sy=p.y;p.sz=p.z;this.emit('mant',p.i);this.mantle(p)}else{p.st='climb'}}}
  else if(p.st==='hook'){if(!(b&B.grab))return drop(0);if(dn&B.jump){p.st='air';p.cd=20;p.lm=-1;p.vy=K.jump*.86;p.vx+=mx*3;p.vz+=mz*3;this.emit('jump',p.i,{x:p.x,y:p.y,z:p.z,mat:7})}}}
 mantle(p){p.mt+=1/20;const u=cl(p.mt),h=p.lm>=0?this.ms[p.lm]:0;if(h){const a=rotV(h.q,p.ll[0],p.ll[1],p.ll[2],[0,0,0]);p.lx=a[0]+h.x;p.ly=a[1]+h.y;p.lz=a[2]+h.z}const a=cl(u*1.45),b=cl((u-.45)/.55);p.tx=p.sx+(p.lx-p.wx*.36-p.sx)*b*b*(3-2*b);p.tz=p.sz+(p.lz-p.wz*.36-p.sz)*b*b*(3-2*b);p.ty=p.sy+(p.ly+.03-p.sy)*(1-(1-a)*(1-a));if(u>=1){p.st='air';p.cd=8;p.lm=-1;p.vx=-p.wx*1.2;p.vz=-p.wz*1.2;p.vy=0;p.x=p.tx;p.z=p.tz;p.y=p.ty}}
 // ---- 鎖を たぐる：引く人の となりで、いちばん 助けが いる方（ぶら下がっている・遠い）
 reel(dt){for(const p of this.P){p.pk3=p.pull?(p.pk2>=0?p.pk2:p.pk3??-1):-1;p.pk2=-1}for(const p of this.P){if(!p.pull||!this.C.length)continue;let b=-1,s=-1e9;for(const k of[p.i-1,p.i]){if(k<0||k>=this.C.length)continue;const q=this.P[k===p.i?p.i+1:p.i-1];const f=dir(p.yaw),d=len((q.x-p.x)**2+(q.y-p.y)**2+(q.z-p.z)**2)||1;const v=(q.gr?0:3)+(p.y-q.y)*.5+d*.3+((q.x-p.x)*f[0]+(q.z-p.z)*f[1])/d*.6+(k===p.pk3?1.6:0);if(v>s){s=v;b=k}}p.pk2=b}
  for(let k=0;k<this.C.length;k++){const a=this.P[k],b=this.P[k+1];let n=0;for(const p of[a,b])if(p.pk2===k&&(p.gr||p.st==='hang'||p.st==='hook'))n+=p.brace?1.15:1;let r=this.rl[k];const lo=cl(Math.max(a.ten,b.ten),0,1.6);if(n){if(Math.max(a.ten,b.ten)>3.2)r+=dt*.5;else r-=dt*.50*n/(1+lo*.55);if((this.t&15)===0)this.emit('reel',a.pk2===k?a.i:b.i)}else r+=dt*(a.pull&&a.gr||b.pull&&b.gr?.08:.75);this.rl[k]=cl(r,K.reel,1)}}
 // ---------------------------------------------------------------- 細かい 1歩
 sub(h,si){const P=this.P,C=this.C;
  for(const p of P){if(!p.on)continue;p.px=p.x;p.py=p.y;p.pz=p.z;
   if(p.st==='mant'){p.w=.02/K.m;p.vx=(p.tx-p.x)/h*.3;p.vy=(p.ty-p.y)/h*.3;p.vz=(p.tz-p.z)/h*.3;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;continue}
   if(p.st==='hang'||p.st==='climb'){p.w=.07/K.m;const x=p.lx+p.wx*.36,z=p.lz+p.wz*.36,y=p.st==='hang'?p.ly-1.46:p.ly;p.vx=(x-p.x)/h*.12;p.vy=(y-p.y)/h*.12;p.vz=(z-p.z)/h*.12;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;continue}
   p.w=1/K.m;if(p.st==='hook'){p.vx+=p.mxi*5*h;p.vz+=p.mzi*5*h;p.vy-=G*h;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;// 手の 長さの 棒
     const dx=p.x-p.lx,dy=p.y+1.3-p.ly,dz=p.z-p.lz,l=len(dx*dx+dy*dy+dz*dz)||1,k=(l-.42)/l;if(l>.42){p.x-=dx*k;p.y-=dy*k;p.z-=dz*k}p.w=.25/K.m;continue}
   const v=this.gv(p,V_),sp=(p.run?K.run:K.walk+(K.run-K.walk)*0)*(p.brace?.42:p.pull&&p.gr?.55:1);const tx=p.mxi*sp,tz=p.mzi*sp;
   if(p.gr){const fr=FR[p.mat]??1,ice=p.mat===4;let a=(ice?K.gndA*.13:K.gndA)*h;let ux=tx-(p.vx-v[0]),uz=tz-(p.vz-v[2]);const ul=len(ux*ux+uz*uz);
     // 踏んばれる 力：立っているだけだと 仲間1人の 重さで 少しずつ すべる
     const lim=(ice?(p.brace?6.5:3.2):K.tr*fr*(p.brace?K.brace:(p.mxi||p.mzi)?1:1.35))*h;a=p.brace&&!ice?lim:Math.min(a,lim*(ice?1:1.0+1.3*(1-cl(p.ten*1.4))));const k=ul>a?a/ul:1;p.vx+=ux*k;p.vz+=uz*k;
     if(ice&&p.ny<.995){p.vy-=G*h}else{// 坂では すべらない：重さは 面に まっすぐ
       const g=G*h;p.vx-=p.nx*g;p.vy-=p.ny*g;p.vz-=p.nz*g}}
   else{const ml=len(tx*tx+tz*tz);let ux=tx-p.vx,uz=tz-p.vz;if(ml>.2||!p.ten){const ul=len(ux*ux+uz*uz),a=(ml>.2?K.airA:4.5)*h;/* 仲間に ふられて いる時の 勢いは 殺さない */const over=p.vx*p.vx+p.vz*p.vz>sp*sp*1.1&&(p.vx*tx+p.vz*tz)>0;const k=ul>a?a/ul:1;if(!over){p.vx+=ux*k;p.vz+=uz*k}}p.vy-=G*(p.vy<0?1.08:1)*h}
   if(p.wnd){p.vx+=p.wax*h;p.vy+=p.way*h;p.vz+=p.waz*h}
   if(p.vy<-24)p.vy=-24;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h}
  for(const c of C){const x=c.x,v=c.v;c.o=c.o||new Float64Array(x.length);c.o.set(x);for(let i=0;i<K.cn;i++){const o=i*3,d=c.g[i]?.985:.9985;v[o]*=d;v[o+1]=v[o+1]*d-G*h;v[o+2]*=d;if(this.cw){v[o]+=this.cw[0]*h;v[o+1]+=this.cw[1]*h;v[o+2]+=this.cw[2]*h}x[o]+=v[o]*h;x[o+1]+=v[o+1]*h;x[o+2]+=v[o+2]*h}}
  if(C.length)this.solve(h);
  this.hit(h)
  for(const p of P){if(!p.on)continue;p.vx=(p.x-p.px)/h;p.vy=(p.y-p.py)/h;p.vz=(p.z-p.pz)/h}
  for(const c of C){const x=c.x,v=c.v,o=c.o;for(let i=0;i<K.cn*3;i++){v[i]=(x[i]-o[i])/h;if(v[i]>30)v[i]=30;else if(v[i]<-30)v[i]=-30}}}
 // 鎖ぜんぶを 1度に とく（となりどうしだけ つながる 三重対角）。重さの 差が 大きくても のびない
 solve(h){const P=this.P,C=this.C,n=K.cn,m=C.length*(n+1);const X=S_.X,W=S_.W,d=S_.d,e=S_.e,r=S_.r,nx=S_.nx;let q=0;for(let k=0;k<=C.length;k++){const p=P[k];X[q*3]=p.x;X[q*3+1]=p.y+K.hip;X[q*3+2]=p.z;W[q++]=p.w;if(k<C.length){const x=C[k].x;for(let i=0;i<n;i++){X[q*3]=x[i*3];X[q*3+1]=x[i*3+1];X[q*3+2]=x[i*3+2];W[q++]=1/K.cm}}}
  for(let it=0;it<2;it++){for(let j=0;j<m;j++){const a=j*3,dx=X[a+3]-X[a],dy=X[a+4]-X[a+1],dz=X[a+5]-X[a+2],l=len(dx*dx+dy*dy+dz*dz)||1e-6,L=this.o.len/(n+1)*this.rl[(j/(n+1))|0];nx[a]=dx/l;nx[a+1]=dy/l;nx[a+2]=dz/l;const c=l-L;r[j]=c;d[j]=W[j]+W[j+1]+(c<0?(W[j]+W[j+1])*40:1e-7)}
   for(let j=0;j<m-1;j++)e[j]=-W[j+1]*(nx[j*3]*nx[j*3+3]+nx[j*3+1]*nx[j*3+4]+nx[j*3+2]*nx[j*3+5]);
   for(let j=1;j<m;j++){const w=e[j-1]/d[j-1];d[j]-=w*e[j-1];r[j]-=w*r[j-1]}for(let j=m-1;j>=0;j--){if(j<m-1)r[j]-=e[j]*r[j+1];r[j]/=d[j]}
   for(let j=0;j<m;j++){const a=j*3,l=r[j],w0=W[j]*l,w1=W[j+1]*l;X[a]+=nx[a]*w0;X[a+1]+=nx[a+1]*w0;X[a+2]+=nx[a+2]*w0;X[a+3]-=nx[a]*w1;X[a+4]-=nx[a+1]*w1;X[a+5]-=nx[a+2]*w1}
   // 張り（人の 重さ いくつ分か）
   if(it===0)for(let k=0;k<=C.length;k++){const f=1/(h*h)/(K.m*G);let t=0;if(k>0)t=Math.max(t,r[k*(n+1)-1]*f);if(k<C.length)t=Math.max(t,r[k*(n+1)]*f);const p=P[k];p.tn=(p.tn||0)+(Math.max(0,t)-(p.tn||0))*.1}}
  q=0;for(let k=0;k<=C.length;k++){const p=P[k];/* 1歩で 人を 動かせる 量には 上限（ぐしゃっと 重なった 鎖に はね飛ばされない） */let dx=X[q*3]-p.x,dy=X[q*3+1]-K.hip-p.y,dz=X[q*3+2]-p.z;const l=len(dx*dx+dy*dy+dz*dz),mx=.0075;if(l>mx){const u=mx/l;dx*=u;dy*=u;dz*=u}/* 鎖は 力を 生まない：引かれて 出る 速さは、となりの 人の 速さか たぐる 速さまで */if(l>1e-7){const ux=(X[q*3]-p.x)/l,uy=(X[q*3+1]-K.hip-p.y)/l,uz=(X[q*3+2]-p.z)/l,v0=((p.x-p.px)*ux+(p.y-p.py)*uy+(p.z-p.pz)*uz)/h,g=dx*ux+dy*uy+dz*uz;let al=Math.max(v0,2.6);for(const n of[P[k-1],P[k+1]])if(n)al=Math.max(al,len(n.vx*n.vx+n.vy*n.vy+n.vz*n.vz)*.95);const ov=v0+g/h-al;if(ov>0){const u=Math.max(0,1-ov*h/g);dx*=u;dy*=u;dz*=u}}p.x+=dx;p.y+=dy;p.z+=dz;q++;if(k<C.length){const x=C[k].x;for(let i=0;i<n*3;i++)x[i]=X[q*3+i];q+=n}}}
 hit(h){for(const p of this.P){if(!p.on||p.st==='mant'||p.st==='climb')continue;for(const [D,k,j] of p.near){const y0=p.y+K.h0,y1=p.y+K.h1;const dd=capTri(D,k,p.x,y0,y1,p.z);if(dd>=K.rad*K.rad)continue;let l=len(dd),nx,ny,nz;const ax=p.x-R[0],ay=R[3]-R[1],az=p.z-R[2];// 裏から めりこんだら 面の 表へ
     const sd=ax*D[k+9]+ay*D[k+10]+az*D[k+11];if(l<1e-5){nx=D[k+9];ny=D[k+10];nz=D[k+11];l=0}else if(sd<0&&l<.2&&-sd>l*.7){nx=D[k+9];ny=D[k+10];nz=D[k+11];l=-l}else{nx=ax/l;ny=ay/l;nz=az/l}
     const pen=K.rad-l;if(pen>.45)continue;p.x+=nx*pen;p.y+=ny*pen;p.z+=nz*pen;/* 深い めりこみを 直した分は 速さに しない */const ex=pen-Math.max(.004,-(p.vx*nx+p.vy*ny+p.vz*nz)*h);if(ex>0){p.px+=nx*ex;p.py+=ny*ex;p.pz+=nz*ex}if(ny>.62||(ny>.35&&D[k+10]>.62)){if(!(p.njump>0)){const g=D[k+10]>.62&&ny>.5?1:0;p.ng=1;if(g||!p.nn||p.nn<ny){p.nn=ny;p.nx=ny>.62?nx:D[k+9];p.ny=ny>.62?ny:D[k+10];p.nz=ny>.62?nz:D[k+11];p.mat=D[k+12];p.gmn=j}}}else if(ny>-.3&&R[1]<p.y+.45){p.wc=1;p.wnx=nx;p.wnz=nz}}}
  const cr=.045;for(const c of this.C){const x=c.x,o=c.o;for(let i=0;i<K.cn;i++){const a=i*3;for(const [D,k,j] of c.near[(i/3)|0]){// ひとつ前の 場所から つきぬけたか
      const nx=D[k+9],ny=D[k+10],nz=D[k+11];const d0=(o[a]-D[k])*nx+(o[a+1]-D[k+1])*ny+(o[a+2]-D[k+2])*nz,d1=(x[a]-D[k])*nx+(x[a+1]-D[k+1])*ny+(x[a+2]-D[k+2])*nz;if(d1>cr||d1<-.5||d0<-.12)continue;near(D,k,x[a],x[a+1],x[a+2]);const qx=x[a]-R[0],qy=x[a+1]-R[1],qz=x[a+2]-R[2],q2=qx*qx+qy*qy+qz*qz;if(q2>(d1*d1)+.0016)continue;const s=cr-d1;x[a]+=nx*s;x[a+1]+=ny*s;x[a+2]+=nz*s;c.g[i]=1;
      // すべりを へらす（床の上で とまる）
      const f=ny>.5?.22:.06;let tx=x[a]-o[a],ty=x[a+1]-o[a+1],tz=x[a+2]-o[a+2];if(j>=0){this.mvel(j,x[a],x[a+1],x[a+2],V2_);tx-=V2_[0]*h;ty-=V2_[1]*h;tz-=V2_[2]*h}const tn=tx*nx+ty*ny+tz*nz;x[a]-=(tx-nx*tn)*f;x[a+1]-=(ty-ny*tn)*f;x[a+2]-=(tz-nz*tn)*f}}}}
 // ---- こまの おわり：地面・段・力・知らせ
 after(p,dt){if(!p.on)return;if(p.sy_)p.sy_*=.8;p.near=null;p.ten=p.tn||0;if(!this.chained)p.ten=0;const was=p.gr;
  if(p.ng&&p.st==='air'){if(!was){const f=p.pk-p.y,v=p.lvy||0;this.emit('land',p.i,{f,v:-v,x:p.x,y:p.y,z:p.z,mat:p.mat});if(f>4.2){this.falls++;p.fall++;this.emit('fell',p.i,{f});if(f>6.5&&!p.stun){p.stun=52;p.dn=1}}else if(f>2.9)p.stun=Math.max(p.stun,9)}p.gr=1;p.gm=p.gmn;p.coy=K.coy;p.air=0;p.pk=p.y;p.hy=p.y;p.nn=0}
  else if(p.st==='air'){if(was&&p.vy<3&&!(p.njump>0)){// 小さな でこぼこ：床に すいつく
     if(p.sn>0){/* 段を 上がった 直後は、下の 床へ 吸いつかない */p.sn--;p.vy=Math.max(p.vy,-.2);p.pk=p.y;p.coy=K.coy}else{const t=this.ray(p.x,p.y+.3,p.z,p.x,p.y-.26,p.z,N_);if(t<=1&&N_[1]>.62&&p.ten<.5){p.y=p.y+.3-.56*t;p.gr=1;p.nx=N_[0];p.ny=N_[1];p.nz=N_[2];p.mat=N_[3];p.gm=N_[4];p.vy=Math.min(p.vy,0);p.pk=p.y;p.coy=K.coy}else{p.gr=0;p.gm=-1}}}else{p.gr=0;p.gm=-1;p.sn=0}
     if(!p.gr){p.air++;if(p.y>p.pk)p.pk=p.y;p.lvy=p.vy}}
  else{p.gr=0;p.gm=-1;p.air=0;p.pk=p.y}
  if(p.gr&&p.gm>=0){const s=this.ms[p.gm];s.on=1;s.l+=1+cl(p.ten,0,2)*(p.brace?1:1)}
  // 低い 段は 足を 上げて こえる
  if(p.gr&&p.wc&&(p.mxi||p.mzi)){const l=len(p.mxi**2+p.mzi**2)||1,dx=p.mxi/l,dz=p.mzi/l;if(-(p.wnx*dx+p.wnz*dz)>.25){const x=p.x+dx*.40,z=p.z+dz*.40,t=this.ray(x,p.y+.62,z,x,p.y+.02,z,N_);if(t<=1&&N_[1]>.62){const y=p.y+.62-.6*t;if(y-p.y>.03&&y-p.y<.44&&this.ray(p.x,p.y+1.3,p.z,p.x,y+1.6,p.z)>1){const u=y-p.y+.004;p.y+=u;p.py+=u;p.x+=dx*.06;p.z+=dz*.06;p.px+=dx*.06;p.pz+=dz*.06;p.vy=Math.max(p.vy,0);p.sn=12;p.sy_=(p.sy_||0)-u}}}}
  if(p.gr)p.stam=Math.min(K.stam,p.stam+(p.ten>.4?14:42)*dt);
  p.sp=len(p.vx**2+p.vz**2);
  if(p.y>this.best)this.best=p.y;
  // 引っぱられた・ぶら下がった
  if(!p.gr&&p.st==='air'&&p.ten>.55){p.dgl=(p.dgl||0)+1;if(p.dgl===14)this.emit('dangle',p.i)}else p.dgl=0;
  if(p.ten>.9&&!(p.tk>0)){p.tk=70;this.emit('yank',p.i,{t:p.ten})}else if(p.tk>0&&p.ten<.5)p.tk--;
  // 風
  p.wnd=0;for(const w of this.W.wind){if(p.x<w.a[0]||p.x>w.b[0]||p.y<w.a[1]||p.y>w.b[1]||p.z<w.a[2]||p.z>w.b[2])continue;const f=windF(w,this.t/HZ);if(f<=0)continue;let k=f*(w.up?1:p.gr?(p.brace?.12:.62):.8);if(!w.up){const t=this.ray(p.x,p.y+.7,p.z,p.x-w.d[0]*2.6,p.y+.7,p.z-w.d[2]*2.6);if(t<=1)k*=.08}else if(p.vy>w.f*.42)k=0;p.wnd=1;p.wax=w.d[0]*w.f*k;p.way=w.d[1]*w.f*k;p.waz=w.d[2]*w.f*k}
 }
 // ---- 人どうし：頭に のれる
 // 地に 足が ついているか（鎖で 引き上げている 仲間の 頭に 乗って、どこまでも 上がらないように）
 firm(p,n=0){if(p.st==='hang'||p.st==='climb'||p.st==='mant')return true;if(!p.gr||n>3)return false;return p.gm!==-2||!!this.P[p.gp]&&this.firm(this.P[p.gp],n+1)}
 pairs(){const P=this.P;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.x-a.x,dz=b.z-a.z,d=len(dx*dx+dz*dz);if(d>.62)continue;const u=a.y>b.y?a:b,l=u===a?b:a,dy=u.y-l.y;if(dy>1.62)continue;if(dy>1.12&&d<.46&&this.firm(l)&&u.st==='air'&&!(u.njump>0)&&u.vy-l.vy<1){if(!u.gr){if(u.vy<-2)this.emit('step',u.i,{on:l.i});u.pk=u.y}u.y+=(l.y+1.58-u.y)*.6;u.vy=Math.max(u.vy,l.vy);u.gr=1;u.gm=-2;u.gp=l.i;u.mat=0;u.nx=u.nz=0;u.ny=1;u.coy=K.coy;u.air=0;u.pk=u.y;continue}
   if(d<.56&&dy<1.2){const k=(.56-d)*.5,nx=d>1e-4?dx/d:1,nz=d>1e-4?dz/d:0;const fa=a.st==='air'?1:0,fb=b.st==='air'?1:0,s=fa+fb||1;a.x-=nx*k*2*fa/s;a.z-=nz*k*2*fa/s;b.x+=nx*k*2*fb/s;b.z+=nz*k*2*fb/s}}
  // 鎖に かかる 風
  this.cw=null;const p=P.find(p=>p.wnd);if(p)this.cw=[p.wax*.5,p.way*.3,p.waz*.5]}
 goals(){const P=this.P;for(let j=0;j<this.W.item.length;j++){if(this.got[j])continue;const it=this.W.item[j];for(const p of P)if((p.x-it.p[0])**2+(p.y+.8-it.p[1])**2+(p.z-it.p[2])**2<1.1){this.got[j]=1;this.emit('item',p.i,{j,x:it.p[0],y:it.p[1],z:it.p[2]});break}}
  if(!this.go&&P.some(p=>p.gr&&p.sp>.5))this.go=1;
  if(!this.done&&P.every(p=>!p.on||p.gr&&p.y>this.W.top-.4)){this.done=1;this.emit('top',-1,{})}
  // 下の 雲まで 落ちた：風が 1つ下の 大きな 棚へ はこぶ（最初へは もどさない）
  if(P.some(p=>!p.gr)&&P.every(p=>!p.on||(p.st==='air'&&!p.gr))){const lo=Math.max(...P.map(p=>p.pk)),y=Math.max(...P.map(p=>p.y));if(lo-y>(this.W.L.net||24)||y<-9){this.car=1;this.cy=lo;this.emit('carry',-1,{y:lo})}}
  // 鎖なしで 1人だけ 落ちた：その人だけ はこぶ
  if(!this.C.length&&!this.car&&P.length>1)for(const p of P)if(p.on&&!p.gr&&p.st==='air'&&(p.pk-p.y>(this.W.L.net||24)+10||p.y<-11))this.lift(p,p.pk)}
 lift(p,y){let b=0;this.W.shelf.forEach((s,i)=>{if(s.p[1]<=y+.6&&s.p[1]>=this.W.shelf[b].p[1])b=i});const s=this.W.shelf[b],k=(p.i-(this.P.length-1)/2)*1.15,f=p.fall;p.x=s.p[0]+s.d[0]*k;p.z=s.p[2]+s.d[1]*k;p.y=p.pk=p.hy=s.p[1]+.05;p.vx=p.vy=p.vz=0;p.st='air';p.stam=K.stam;p.gm=p.lm=-1;p.yaw=s.yaw??0;p.fall=f+1;p.stun=30;p.dn=1;this.falls++;this.emit('carried1',p.i,{b})}
 fly(p){if(this.car||this.done)return;if(p&&!this.C.length&&this.P.length>1){this.lift(p,p.hy);return}this.car=1;this.cy=Math.max(...this.P.map(p=>p.hy));this.emit('carry',-1,{y:this.cy,by:1})}
 carry(){this.car++;if(this.car<44)for(const p of this.P){p.vy=Math.max(p.vy-G/HZ,-16);p.y+=p.vy/HZ}if(this.car<44)for(const c of this.C)for(let i=0;i<K.cn;i++)c.x[i*3+1]+=this.P[0].vy/HZ;if(this.car===44){let b=0;this.W.shelf.forEach((s,i)=>{if(s.p[1]<=this.cy+.6&&s.p[1]>=this.W.shelf[b].p[1])b=i});this.falls++;const f=this.P.map(p=>p.fall+1);this.spawn(b);this.P.forEach((p,i)=>{p.fall=f[i];p.stun=30;p.dn=1});this.emit('carried',-1,{b})}if(this.car>=60)this.car=0}
 // ---------------------------------------------------------------- 控え（オンラインの 直しに 使う）
 snap(){return {t:this.t,P:this.P.map(p=>({...p,near:null,ll:p.ll&&p.ll.slice()})),C:this.C.map(c=>({x:c.x.slice(),v:c.v.slice(),g:c.g.slice()})),rl:this.rl.slice(),sg:this.sg.slice(),fr:this.fr||0,ms:this.ms.map(s=>({...s,q:s.q.slice(),oq:s.oq&&s.oq.slice()})),pl:this.pl&&this.pl.slice(),got:this.got.slice(),falls:this.falls,best:this.best,done:this.done,car:this.car,cy:this.cy,tm:this.tm,go:this.go,cw:this.cw}}
 load(s){this.t=s.t;this.P=s.P.map(p=>({...p,ll:p.ll&&p.ll.slice()}));this.C=s.C.map(c=>({x:c.x.slice(),v:c.v.slice(),g:c.g.slice()}));this.rl=s.rl.slice();this.sg=s.sg.slice();this.fr=s.fr||0;this.ms=s.ms.map(m=>({...m,q:m.q.slice()}));this.pl=s.pl&&s.pl.slice();this.got=s.got.slice();this.falls=s.falls;this.best=s.best;this.done=s.done;this.car=s.car;this.cy=s.cy;this.tm=s.tm;this.go=s.go;this.cw=s.cw;this.mw=null}
}
// 風の 強さ 0〜1（時刻だけで きまる）。w.T＝1まわり、w.on＝ふいている 割合。はじめの 0.8秒は だんだん
export function windF(w,t){if(w.up)return 1;let u=t/w.T+(w.ph||0);u=(u-Math.floor(u))*w.T;const on=w.on*w.T;if(u>on)return 0;return Math.min(1,u/.8,(on-u)/.5)}
export function windNext(w,t){let u=t/w.T+(w.ph||0);u=(u-Math.floor(u))*w.T;return w.T-u}
const NOIN={x:0,z:0,b:0},UP=[0,1,0],ID=[0,0,0,1],A_=[0,0,0],V_=[0,0,0],V2_=[0,0,0],N_=[0,0,0,0,-1];
const S_={X:new Float64Array(400),W:new Float64Array(130),d:new Float64Array(130),e:new Float64Array(130),r:new Float64Array(130),nx:new Float64Array(400)};
export const mulQ=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
// 向き：yaw は「1周＝1」、0＝+z
export const dir=y=>{const [s,c]=sc(y);return [s,c]};
export function yawOf(x,z){// 1周＝1 の atan2（四則だけ）
 const a=Math.abs(x),b=Math.abs(z);if(a+b<1e-9)return 0;const s=Math.min(a,b)/Math.max(a,b),q=s*s;let r=((-.0464964749*q+.15931422)*q-.327622764)*q*s+s;r/=6.283185307179586;if(a>b)r=.25-r;if(z<0)r=.5-r;if(x<0)r=-r;return r}
export function turn(y,x,z,k){let d=yawOf(x,z)-y;d-=Math.floor(d+.5);if(d>.47)d=.47;y+=d*k;return y-Math.floor(y+.5)}
