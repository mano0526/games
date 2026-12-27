// 当たり・見通し・道さがし（画面なしでも動く）
export const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
// 地図ごとの きまり：b 動ける範囲・sea 水面(x0,z0,x1,z1,高さ)・nh 歩ける高さの上限・sp 出る場所・zone 陣地
export const HARB={map:'port',vm:8.6/* のぼれる 高さの 上限。これより 上は クレーンなど */,b:[-37.8,37.6,-16.6,27.2],nb:[-37.5,37.5,-16.5,27],bx:[-38.5,39,-17.3,27.5],sea:[-520,14.9,520,520,-1.55],pz:[.35,2,5.4,8.6],grid:[-38,32,-27,19,2.5],nh:8,q:0,sb:[-39,39,-17.4,27.4],top:9.5,rain:1,wet:.72,fog:.0115,shed:[-22,-5.9,-90,-4.3,-9,8.2],shed2:[-1,27.2,18.9,26.1,.9,4.6],shed3:[6.4,24.4,-17,-8.2,1.,7.3],lift:[[-1.1,27.3,18.95,26.05,.9,4.6,1.7,.016],[6.4,24.4,-16.95,-8.25,1.,7.3,1.55,.014]],env:[[4,3.4,-2.5],[-13.5,2.2,-10.4]],sp:[[[-37.5,-32,-7,13,0]],[[32,37.5,-9,13.5,0]]],sp1:[[[-27,-22.5,-8,13,0]],[[21.5,27,-6,13,0]]],spm:[[-14,-7,8,13.5,0],[2,14,-4,1,0]],zone:[['A',-13,0,-9,3.6],['B',0,0,8.5,3.4],['C',12.5,0,-3.2,3.4]],site:[['A',4.6,0,-6],['B',10,0,5.5]],flag0:1};
export class Phys{
 constructor(col,ramp,C){this.C=C||HARB;this.B=col.map((c,i)=>{const [x,y,z,hx,hy,hz,a,k]=c;return {i,x,y,z,hx,hy,hz,c:Math.cos(a),s:Math.sin(a),k,lo:y-hy,hi:y+hy,r:Math.hypot(hx,hz),on:1}});this.L=ramp.filter(r=>r[7]).map(r=>{const [ax,ay,az,bx,by,bz]=r,l=Math.hypot(bx-ax,bz-az);return {ax,ay,az,bx,by,bz,dx:(bx-ax)/l,dz:(bz-az)/l}});/* はしご：下の足もと a → 上の足もと b */this.R=ramp.filter(r=>!r[7]).map(r=>{const [ax,ay,az,bx,by,bz,w]=r;const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);return {ax,ay,az,by,dx:dx/l,dz:dz/l,l,w:w/2}});
  // 階段と 坂の 中身：段の下を こまかい箱で うめる。これが 無いと 横や うらから 体が 通りぬける（k 8＝石の坂・下まで つまっている／k 3＝鉄の階段・板の 厚みだけ）
  for(const r of ramp){if(r[7])continue;const [ax,ay,az,bx,by,bz,w]=r,l=Math.hypot(bx-ax,bz-az),up=by-ay;if(up/l<.1)continue;const n=Math.ceil(l/.28),a=Math.atan2(-(bz-az),bx-ax);for(let i=0;i<n;i++){const hi=ay+up*i/n-.03,lo=r[8]?Math.max(ay-.1,hi-.26):ay-.4;if(hi<ay+.08)continue;const u=(i+.5)/n;this.B.push({i:this.B.length,x:ax+(bx-ax)*u,y:(hi+lo)/2,z:az+(bz-az)*u,hx:l/n/2,hy:(hi-lo)/2,hz:w/2,c:Math.cos(a),s:Math.sin(a),k:r[8]?3:8,lo,hi,r:Math.hypot(l/n/2,w/2),on:1,st_:1})}}
  this.G=new Map();const s=2;for(const b of this.B)for(let i=Math.floor((b.x-b.r-.5)/s);i<=Math.floor((b.x+b.r+.5)/s);i++)for(let j=Math.floor((b.z-b.r-.5)/s);j<=Math.floor((b.z+b.r+.5)/s);j++){const k=i*1000+j;let l=this.G.get(k);if(!l)this.G.set(k,l=[]);l.push(b)}
  /* 見通し用の 写し（あとから 足した 物は 入らない） */this.Q=new Map([...this.G].map(([k,l])=>[k,l.slice()]));this.n0=this.B.length;this.qs=new Int32Array(this.n0);this.qn=0;
  /* 動く 大きな箱（電車）：いつもは 消えていて、通る間だけ 弾と 見通しを さえぎる */const q=this.C.train;this.tb=null;if(q)this.B.push(this.tb={i:-1,x:0,y:q.h/2+.2,z:0,hx:q.L/2,hy:q.h/2-.2,hz:q.w,c:1,s:0,k:9,lo:.4,hi:q.h,r:Math.hypot(q.L/2,q.w),on:0})}
 // 電車に 当たるまでの 距離（なければ 0）
 trHit(o,d,mx,b=this.tb){if(!b||!b.on)return 0;let a=0,c=mx,ax=0;for(let i=0;i<3;i++){const p=o[i]-[b.x,b.y,b.z][i],h=[b.hx,b.hy,b.hz][i],v=d[i];if(Math.abs(v)<1e-9){if(Math.abs(p)>h)return 0;continue}let m=(-h-p)/v,n=(h-p)/v;if(m>n)[m,n]=[n,m];if(m>a){a=m;ax=i}c=Math.min(c,n);if(a>c)return 0}if(a<=0)return 0;const n=[0,0,0];n[ax]=-Math.sign(d[ax]);return {d:a,n}}
 // 人数で せまくした時の しきり：前の分を のぞいて 入れかえる。A＝外へは どの高さでも 出られない
 fence(L,A){const rm=l=>{for(let i=l.length;i--;)if(l[i].fc)l.splice(i,1)};if(this.F&&this.F.length){rm(this.B);for(const l of this.G.values())rm(l)}this.F=L;this.A=A;for(const b of L){this.B.push(b);for(let i=Math.floor((b.x-b.hx-.5)/2);i<=Math.floor((b.x+b.hx+.5)/2);i++)for(let j=Math.floor((b.z-b.hz-.5)/2);j<=Math.floor((b.z+b.hz+.5)/2);j++){const k=i*1000+j;let l=this.G.get(k);if(!l)this.G.set(k,l=[]);l.push(b)}}}
 // わざで 立てた 壁：足す・のぞく（b.wl＝持ち主の 記録。弾は fHit、体は near、見通しは ray1 で 止まる）
 wall(b){b.i=-2;b.on=1;b.k=9;b.lo=b.y-b.hy;b.hi=b.y+b.hy;b.r=Math.hypot(b.hx,b.hz);(this.W||(this.W=[])).push(b);this.B.push(b);for(let i=Math.floor((b.x-b.r-.5)/2);i<=Math.floor((b.x+b.r+.5)/2);i++)for(let j=Math.floor((b.z-b.r-.5)/2);j<=Math.floor((b.z+b.r+.5)/2);j++){const k=i*1000+j;let l=this.G.get(k);if(!l)this.G.set(k,l=[]);l.push(b)}}
 unwall(b){const rm=l=>{const i=l.indexOf(b);if(i>=0)l.splice(i,1)};rm(this.W);rm(this.B);for(const l of this.G.values())rm(l)}
 wHit(o,d,mx){let h=0;for(const b of this.W||[]){const [ox,oz]=this.loc(b,o[0],o[2]),dx=d[0]*b.c-d[2]*b.s,dz=d[0]*b.s+d[2]*b.c,q=this.trHit([ox,o[1],oz],[dx,d[1],dz],mx,{x:0,y:b.y,z:0,hx:b.hx,hy:b.hy,hz:b.hz,on:1});if(q){h={d:q.d,b,n:[q.n[0]*b.c+q.n[2]*b.s,q.n[1],-q.n[0]*b.s+q.n[2]*b.c]};mx=q.d}}return h}
 fHit(o,d,mx){let h=this.W&&this.W.length?this.wHit(o,d,mx):0;if(h)mx=h.d;for(const b of this.F||[]){const q=this.trHit(o,d,mx,b);if(q){h=q;h.b=b;mx=q.d}}return h}
 near(x,z){return this.G.get(Math.floor(x/2)*1000+Math.floor(z/2))||[]}
 loc(b,x,z){const dx=x-b.x,dz=z-b.z;return [dx*b.c-dz*b.s,dx*b.s+dz*b.c]} // 世界 → 箱の向き
 rampY(x,z,m=0){let h=-9;for(const r of this.R){const dx=x-r.ax,dz=z-r.az;const t=dx*r.dx+dz*r.dz,s=Math.abs(-dx*r.dz+dz*r.dx);if(s<r.w+m&&t>-.05&&t<r.l+.25)h=Math.max(h,r.ay+(r.by-r.ay)*cl(t/r.l))}return h}
 ramps(x,z){const o=[];for(const r of this.R){const dx=x-r.ax,dz=z-r.az;const t=dx*r.dx+dz*r.dz,s=Math.abs(-dx*r.dz+dz*r.dx);if(s<r.w&&t>-.05&&t<r.l+.25)o.push(r.ay+(r.by-r.ay)*cl(t/r.l))}return o}
 inSea(x,z){const s=this.C.sea,i=this.C.inl;/* inl＝入り江（岸の 中へ 入りこむ 海） */return x>s[0]&&z>s[1]&&x<s[2]&&z<s[3]||!!i&&x>i[0]&&z>i[1]&&x<i[2]&&z<i[3]}
 ground(x,z,y,r=.22,st=.45){let h=this.inSea(x,z)?-9:0;for(const b of this.near(x,z)){if(!b.on||b.hi>y+st||b.hi<=h)continue;const [u,w]=this.loc(b,x,z);if(Math.abs(u)<b.hx+r&&Math.abs(w)<b.hz+r)h=b.hi}for(const q of this.ramps(x,z))if(q<=y+st+.1&&q>h)h=q;return h}
 // 動かす：o={x,y,z}, r=半径, h=身長。押し戻して 当たった物を返す
 push(o,r,h,st=.45){let hit=null;for(let it=0;it<3;it++){let any=0;for(const b of this.near(o.x,o.z)){if(!b.on||b.hi<=o.y+st||b.lo>=o.y+h-.12)continue;/* 頭が すこし 触れただけの 天井は 横へ 押さない（前は これで 壁の むこうへ 抜けた） */const [u,w]=this.loc(b,o.x,o.z);const cu=cl(u,-b.hx,b.hx),cw=cl(w,-b.hz,b.hz);let du=u-cu,dw=w-cw;let d=Math.hypot(du,dw);if(d>=r)continue;let nu,nw,p;if(d>1e-5){nu=du/d;nw=dw/d;p=r-d}else{const a=b.hx-Math.abs(u),c=b.hz-Math.abs(w);if(a<c){nu=Math.sign(u)||1;nw=0;p=a+r}else{nu=0;nw=Math.sign(w)||1;p=c+r}}
    // すれちがう階段の下など：足場の上にいる時は 押さない
    const nx=nu*b.c+nw*b.s,nz=-nu*b.s+nw*b.c;o.x+=nx*p;o.z+=nz*p;any=1;hit={b,nx,nz}}if(!any)break}
  this.edge(o,r);return hit}
 // 動ける 範囲と しきりの 内がわへ もどす
 edge(o,r){const L=this.C.b,A=this.A;o.x=cl(o.x,L[0],L[1]);o.z=cl(o.z,L[2],L[3]);if(A){const q=r+.02;o.x=cl(o.x,A[0]+q,A[1]-q);o.z=cl(o.z,A[2]+q,A[3]-q)}}
 head(x,z,y,h,r=.2){let t=1e9;for(const b of this.near(x,z)){if(!b.on||b.lo<y+h*.6||b.k===1)continue;const [u,w]=this.loc(b,x,z);if(Math.abs(u)<b.hx+r&&Math.abs(w)<b.hz+r)t=Math.min(t,b.lo)}return t}
 // はしごに つかまれるか：(vx,vz)＝行きたい向き
 ladAt(x,z,y,vx,vz){const A=this.A,inn=(x,z)=>!A||x>A[0]+.3&&x<A[1]-.3&&z>A[2]+.3&&z<A[3]-.3;for(const l of this.L){if(A&&!(inn(l.ax,l.az)&&inn(l.bx,l.bz)))continue;const u=vx*l.dx+vz*l.dz;if(y>l.by-.5){/* 上から おりる */if(y<l.by+.4&&u<-.5&&Math.hypot(x-(l.bx+l.ax)/2,z-(l.bz+l.az)/2)<.62&&(x-l.bx)*l.dx+(z-l.bz)*l.dz>-1.1)return l}else if(y>l.ay-.4&&u>.5&&Math.hypot(x-l.ax,z-l.az)<.5)return l}return null}
 // のぼる・のりこえる 途中に 窓・壁・手すりが ないか（人も COMも これを 使う）
 over(x0,z0,x1,z1,top,y0){/* 頭の上に 床が あれば のぼれない */if(y0!==undefined&&this.head(x0,z0,y0,.5,.2)<top+1.15)return 0;for(const h of[.5,.8,1.1])if(this.ray(x0,top+h,z0,x1,top+h,z1,0)<1)return 0;return 1}
 // 見通し：さえぎられる所までの わりあい（1＝通る）
 // 返すのは 距離ではなく、a→b の 何割で 当たったか（0〜1。1＝当たらない）
 // 通り道の ます（2m）に かかる 箱だけ 調べる。ぜんぶ 調べていた時と 同じ 答え（確かめは test/ray.mjs）
 ray(ax,ay,az,bx,by,bz,sight=1){const dx=bx-ax,dy=by-ay,dz=bz-az,L=dx*dx+dz*dz,B=this.B,qs=this.qs,n=++this.qn;let t=1;
  const i0=Math.floor(Math.min(ax,bx)/2),i1=Math.floor(Math.max(ax,bx)/2);for(let i=i0;i<=i1;i++){let z0=az,z1=bz;if(i0!==i1){let u=(i*2-ax)/dx,v=(i*2+2-ax)/dx;if(u>v)[u,v]=[v,u];u=cl(u);v=cl(v);z0=az+dz*u;z1=az+dz*v}if(z0>z1)[z0,z1]=[z1,z0];
   for(let j=Math.floor((z0-.01)/2),j1=Math.floor((z1+.01)/2);j<=j1;j++){const l=this.Q.get(i*1000+j);if(l)for(const b of l){if(qs[b.i]===n)continue;qs[b.i]=n;t=this.ray1(b,ax,ay,az,dx,dy,dz,L,t,sight)}}}
  for(let i=this.n0;i<B.length;i++)t=this.ray1(B[i],ax,ay,az,dx,dy,dz,L,t,sight);return t}
 ray1(b,ax,ay,az,dx,dy,dz,L,t,sight){if(!b.on||(sight&&(b.k===1||b.k===2||b.k===3)))return t;
   // 大まかに
   const px=b.x-ax,pz=b.z-az;const q=L>1e-9?cl((px*dx+pz*dz)/L):0;const ex=px-dx*q,ez=pz-dz*q;if(ex*ex+ez*ez>b.r*b.r)return t;
   const ox=-px*b.c+pz*b.s,oz=-px*b.s-pz*b.c,ux=dx*b.c-dz*b.s,uz=dx*b.s+dz*b.c,oy=ay-b.y;let a=0,c=t;let ok=1;for(const [o,d,h] of[[ox,ux,b.hx],[oy,dy,b.hy],[oz,uz,b.hz]]){if(Math.abs(d)<1e-9){if(Math.abs(o)>h){ok=0;break}continue}let m=(-h-o)/d,n=(h-o)/d;if(m>n)[m,n]=[n,m];a=Math.max(a,m);c=Math.min(c,n);if(a>c){ok=0;break}}if(ok&&a<t)t=a;return t}
 los(a,b){return this.ray(a[0],a[1],a[2],b[0],b[1],b[2])>=.999}
}
// 歩ける所の 網
export class Nav{
 constructor(ph,s=.5){this.ph=ph;this.s=s;const N=this.N=[];const at=new Map();const [X0,X1,Z0,Z1]=ph.C.nb||[-23.5,23.5,-16.2,14.2];this.lim=ph.C.nb?36000:9000;this.X0=X0;this.Z0=Z0;this.nx=Math.round((X1-X0)/s)+1;this.nz=Math.round((Z1-Z0)/s)+1;const R=.34;
  const free=(x,z,y)=>{for(const b of ph.near(x,z)){if(b.hi<=y+.45||b.lo>=y+1.75)continue;const [u,w]=ph.loc(b,x,z);const du=Math.max(0,Math.abs(u)-b.hx),dw=Math.max(0,Math.abs(w)-b.hz);if(du*du+dw*dw<R*R)return 0}return 1};this.free=free;
  for(let i=0;i<this.nx;i++)for(let j=0;j<this.nz;j++){const x=X0+i*s,z=Z0+j*s;const H=new Set(ph.inSea(x,z)?[]:[0]);for(const b of ph.near(x,z)){if(b.k===1||b.k===3||b.k===8)continue;const [u,w]=ph.loc(b,x,z);if(Math.abs(u)<b.hx+.05&&Math.abs(w)<b.hz+.05&&b.hi<ph.C.nh)H.add(+b.hi.toFixed(3))}for(const y of ph.ramps(x,z))H.add(y);const l=[];for(const y of[...H].sort((a,b)=>a-b)){if(!free(x,z,y))continue;if(y>0&&Math.abs(ph.ground(x,z,y+.02,.05,.1)-y)>.1)continue;if(ph.head(x,z,y,1.75,.15)<y+1.7)continue;const n={i:N.length,x,y,z,e:[],c:0,dang:0};N.push(n);l.push(n)}at.set(i*1000+j,l)}
  this.at=at;for(let i=0;i<this.nx;i++)for(let j=0;j<this.nz;j++)for(const a of at.get(i*1000+j))for(const [di,dj] of[[1,0],[0,1],[1,1],[1,-1]]){const l=at.get((i+di)*1000+j+dj);if(!l)continue;for(const b of l){const dh=Math.abs(a.y-b.y);if(dh>.5)continue;const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,my=Math.max(a.y,b.y);if(!free(mx,mz,Math.max(my-.12,Math.min(a.y,b.y))))continue;const d=Math.hypot(a.x-b.x,a.z-b.z,dh);a.e.push([b.i,d]);b.e.push([a.i,d])}}
  // はしご：下と 上に 点を足して つなぐ
  for(const l of ph.L){const p=[[l.ax,l.ay,l.az],[l.bx,l.by,l.bz]].map(([x,y,z])=>{const n={i:N.length,x,y,z,e:[],c:0,dang:0,lad:1};for(const q of N)if(!q.lad&&Math.abs(q.y-y)<.3&&Math.hypot(q.x-x,q.z-z)<.8&&free((q.x+x)/2,(q.z+z)/2,y)){const d=Math.hypot(q.x-x,q.z-z);n.e.push([q.i,d]);q.e.push([n.i,d])}N.push(n);return n});const d=(l.by-l.ay)*2.2;p[0].e.push([p[1].i,d]);p[1].e.push([p[0].i,d])}
  // つながっている 一番大きな まとまり
  const seen=new Int32Array(N.length).fill(-1);let best=0,bi=0,c=0;for(const n of N){if(seen[n.i]>=0)continue;const q=[n.i];seen[n.i]=c;let k=0;while(q.length){const m=q.pop();k++;for(const [e] of N[m].e)if(seen[e]<0){seen[e]=c;q.push(e)}}if(k>best){best=k;bi=c}c++}for(const n of N)n.ok=seen[n.i]===bi||!!ph.C.still&&n.y<.1;this.main=best;this.climbs();
  // かくれられる所：8方向で 低い物（しゃがむと かくれる）・高い物
  for(const n of N){if(!n.ok)continue;n.lo=0;n.hi=0;for(let k=0;k<12;k++){const a=k*Math.PI/6,dx=Math.cos(a)*1.15,dz=Math.sin(a)*1.15;if(ph.ray(n.x,n.y+.7,n.z,n.x+dx,n.y+.7,n.z+dz)<1){n.lo|=1<<k;if(ph.ray(n.x,n.y+1.55,n.z,n.x+dx,n.y+1.55,n.z+dz)<1)n.hi|=1<<k}}}this.cov=N.filter(n=>n.ok&&n.lo);
  const M=N.length;this.g=new Float32Array(M);this.f=new Int32Array(M);this.st=new Int32Array(M);this.sn=0}
 // よじのぼり（2m まで）と とびおり（2.7m まで）の 近道。どちらも もともと 行ける所どうしだけ＝おりられない所に 取り残されない
 climbs(){this.mv=new Set;let up=0,dn=0;if(this.ph.C.still)return;const ph=this.ph,N=this.N,E=[];for(const a of N){if(!a.ok||a.lad)continue;const i=Math.round((a.x-this.X0)/this.s),j=Math.round((a.z-this.Z0)/this.s);for(const [di,dj] of[[2,0],[-2,0],[0,2],[0,-2]]){const l=this.at.get((i+di)*1000+j+dj);if(!l)continue;for(const b of l){if(!b.ok||b.lad)continue;const dh=b.y-a.y,dx=di/2,dz=dj/2;if(Math.abs(dh)>.55&&Math.abs(dh)<1.2&&a.e.some(q=>N[q[0]].e.some(r=>r[0]===b.i)))continue;/* 坂や 階段の 上下は 歩けばよい */
  if(dh>.55&&dh<=1.98){if(N[a.i].e.some(q=>q[0]===b.i))continue;let top=0;for(const r of[.45,.7,.9]){const h=ph.ground(a.x+dx*r,a.z+dz*r,a.y,.05,2.05);if(h>a.y+.5){top=h;break}}if(Math.abs(top-b.y)>.06)continue;const x1=a.x+dx*.85,z1=a.z+dz*.85;if(ph.head(x1,z1,top,1.7,.25)<top+1.7||ph.head(a.x,a.z,a.y,1.75,.15)<top+1.2)continue;const o={x:x1,y:top,z:z1};ph.push(o,.3,1.2);if(Math.hypot(o.x-x1,o.z-z1)>.2)continue;if(!ph.over(a.x,a.z,b.x,b.z,top,Math.min(a.y,b.y)===a.y?a.y:undefined))continue;E.push([a,b,1.6+dh*1.7]);up++}
  else if(dh<-.55&&dh>=-2.7){const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(!this.free(mx,mz,a.y)||!this.free(b.x,b.z,a.y)||ph.head(b.x,b.z,b.y,1.75,.15)<a.y+1.6||Math.abs(ph.ground(b.x,b.z,a.y,.3)-b.y)>.1||ph.ground(mx,mz,a.y,.05)>a.y+.1||[.2,.6,1.1].some(h=>ph.ray(a.x,a.y+h,a.z,b.x,a.y+h,b.z,0)<1))continue;E.push([a,b,1.4-dh*.5]);dn++}}}}
  for(const [a,b,d] of E){a.e.push([b.i,d]);if(b.y>a.y)this.mv.add(a.i*65536+b.i)}this.nUp=up;this.nDn=dn}
 node(x,y,z){const i=Math.round((x-this.X0)/this.s),j=Math.round((z-this.Z0)/this.s);let b=null,bd=1e9;for(let r=0;r<5;r++){for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){if(Math.max(Math.abs(a),Math.abs(c))!==r)continue;const l=this.at.get((i+a)*1000+j+c);if(!l)continue;for(const n of l){if(!n.ok||n.out)continue;const d=Math.hypot(n.x-x,n.z-z)+Math.abs(n.y-y)*2.5;if(d<bd){bd=d;b=n}}}if(b&&r>0&&bd<1.5)break}return b}
 // A*。dang＝あぶなさ（回りこみ用に 通りたくない所を 重くする）
 path(a,b,dang){if(!a||!b)return null;const N=this.N,g=this.g,f=this.f,st=this.st,s=++this.sn*2;const H=[];const pu=(k,v)=>{let i=H.length;H.push([k,v]);while(i){const p=(i-1)>>1;if(H[p][0]<=k)break;H[i]=H[p];i=p}H[i]=[k,v]};const po=()=>{const t=H[0],l=H.pop();if(H.length){let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=l[0])break;H[i]=H[c];i=c}H[i]=l}return t[1]};
  const h=n=>Math.hypot(n.x-b.x,n.z-b.z)+Math.abs(n.y-b.y);g[a.i]=0;f[a.i]=-1;st[a.i]=s;pu(h(a),a.i);const wn=this.wn&&this.wn.size?this.wn:null;let it=0;while(H.length&&it++<this.lim){const c=po();if(st[c]===s+1)continue;st[c]=s+1;if(c===b.i){const o=[];for(let k=c;k>=0;k=f[k])o.push(N[k]);return this.pull(o.reverse())}for(const [e,d] of N[c].e){if(st[e]===s+1||N[e].out&&!N[c].out||wn&&wn.has(e))continue;const w=g[c]+d*(1+(dang?dang(N[e]):0));if(st[e]!==s||w<g[e]){st[e]=s;g[e]=w;f[e]=c;pu(w+h(N[e]),e)}}}return null}
 // まっすぐ行ける所は まとめる
 clear(a,b){if(Math.abs(a.y-b.y)>.05)return 0;const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.2);for(let i=1;i<n;i++){const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n);if(!this.free(x,z,a.y)||Math.abs(this.ph.ground(x,z,a.y,.05)-a.y)>.06)return 0}return 1}
 pull(p){const o=[p[0]];let i=0;while(i<p.length-1){let j=Math.min(p.length-1,i+14);while(j>i+1&&!this.clear(p[i],p[j]))j--;o.push(p[j]);i=j}return o}
}
