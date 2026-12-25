// 藁の山：高さの表（どかした分は 必ず どこかに積もる）＋ 表面の面 ＋ 藁のたば（1たば=本物の形の藁 数十本）
import * as T from 'three';
export const N=144,SIZE=6.6,CX=0,CZ=-.8,CELL=SIZE/(N-1);
const PAL=[[205,172,104],[222,194,132],[186,148,82],[168,128,70],[196,176,120],[150,140,84],[126,92,52]].map(c=>c.map(v=>Math.pow(v/255,2.2))),PP=[.27,.47,.67,.79,.89,.95,1];
export function rngOf(s){s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function clumpGeo(R,n,rad,seg,sides,thick=.045,lenK=1){
  const nv=n*(seg+1)*sides,P=new Float32Array(nv*3),NN=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3),I=[];let o=0;
  const g=()=>{let u=0;for(let i=0;i<4;i++)u+=R();return(u-2)*.87*1.0};
  const main=R()*6.28;
  for(let s=0;s<n;s++){
    const a=R()<.55?main+g()*.5:R()*6.283,L=(.09+R()*.2)*lenK,leaf=R()<.22,r=(leaf?.0030+R()*.0016:.0015+R()*.0011),fl=leaf?.16:.85,rr=Math.sqrt(R())*rad,pa=R()*6.283,py=R()*thick,til=g()*.22+(R()<.10?.45*R():0);
    const dx=Math.cos(a)*Math.cos(til),dz=Math.sin(a)*Math.cos(til),dy=Math.sin(til),ax=-Math.sin(a),az=Math.cos(a),bx=dy*az*-1,by=dx*az-dz*ax,bz=dy*ax;
    const px=Math.cos(pa)*rr,pz=Math.sin(pa)*rr,b1=g()*.13,b2=g()*.08-(.05),kk=R()*.8-.4,ka=R()<.3?g()*.3:0,rot=R()*6.283;let q=R(),ci=0;while(PP[ci]<q)ci++;const br=.78+R()*.4,vo=R(),uo=R();
    const base=o;
    for(let i=0;i<=seg;i++){const t=i/seg-.5,ca=(b1*(t*t-.08)+ka*Math.max(t-kk,0))*L,cb=b2*(t*t-.08)*L*1.3;const cx=px+dx*t*L+ax*ca+bx*cb,cy=py+dy*t*L+by*cb,cz=pz+dz*t*L+az*ca+bz*cb,tp=1-.25*Math.abs(t)*2;
      for(let j=0;j<sides;j++){const an=j/sides*6.283,u0=Math.cos(an),v0=Math.sin(an)*fl,u=u0*Math.cos(rot)-v0*Math.sin(rot),v=u0*Math.sin(rot)+v0*Math.cos(rot),nu0=Math.cos(an)*fl,nv0=Math.sin(an),nu=nu0*Math.cos(rot)-nv0*Math.sin(rot),nv1=nu0*Math.sin(rot)+nv0*Math.cos(rot);
        P[o*3]=cx+(ax*u+bx*v)*r*tp;P[o*3+1]=cy+by*v*r*tp;P[o*3+2]=cz+(az*u+bz*v)*r*tp;let nx=ax*nu+bx*nv1,ny=by*nv1,nz=az*nu+bz*nv1;const l=Math.hypot(nx,ny,nz)||1;NN[o*3]=nx/l;NN[o*3+1]=ny/l;NN[o*3+2]=nz/l;
        U[o*2]=j/sides+uo;U[o*2+1]=vo+t*L*3.2;const d=(.50+.55*Math.min(1,Math.max(0,cy/thick)))*br;for(let k=0;k<3;k++)C[o*3+k]=PAL[ci][k]*d;o++}
      if(i<seg)for(let j=0;j<sides;j++){const j2=(j+1)%sides,p=base+i*sides;I.push(p+j,p+sides+j,p+sides+j2,p+j,p+sides+j2,p+j2)}}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(NN,3));G.setAttribute('uv',new T.BufferAttribute(U,2));G.setAttribute('color',new T.BufferAttribute(C,3));G.setIndex(I);return G}
export class Hay{
  constructor(scene,matBase,matStraw,q){this.scene=scene;this.h=new Float32Array(N*N);this.ht=new Float32Array(N*N);this.ao=new Float32Array(N*N).fill(1);this.act=[];this.h0=new Float32Array(N*N);this.strata=0;
    const g=this.geo=new T.BufferGeometry(),P=new Float32Array(N*N*3),U=new Float32Array(N*N*2),I=[];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;P[k*3]=CX-SIZE/2+i*CELL;P[k*3+2]=CZ-SIZE/2+j*CELL;U[k*2]=P[k*3]/1.2;U[k*2+1]=-P[k*3+2]/1.2;if(i<N-1&&j<N-1)I.push(k,k+N,k+N+1,k,k+N+1,k+1)}
    g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*N*3),3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('dep',new T.BufferAttribute(new Float32Array(N*N),1));g.setAttribute('hao',new T.BufferAttribute(new Float32Array(N*N).fill(1),1));g.setIndex(I);
    this.mesh=new T.Mesh(g,matBase);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;scene.add(this.mesh);
    const R=rngOf(4242),V=6,seg=q>1?4:q>0?3:2,sides=q>1?5:4,per=q>1?38:q>0?28:20;this.V=V;
    // 同じ藁を 3とおりの こまかさで：手元用・遠く用・影だけ用（本数と位置は 同じ）
    const mk=(sg,sd)=>{const a=[];for(let i=0;i<V;i++)a.push(clumpGeo(rngOf(4242+i*77),per,.12,sg,sd));return a};this.geos=mk(seg,sides);this.gFar=mk(q>0?2:1,3);this.gSh=q>0?mk(2,2):null;
    // たばの置き場：間かくをそろえた ばらまき
    this.cl=[];const step=q>1?.088:q>0?.10:.125;const M=Math.floor(SIZE/step);for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=CX-SIZE/2+(i+.5+(R()-.5)*.95)*step,z=CZ-SIZE/2+(j+.5+(R()-.5)*.95)*step,d=Math.hypot(x-CX,z-CZ);if(d<3.15)this.cl.push({x,z,yaw:R()*6.283,s:.78+R()*.5,v:(R()*V)|0,t:.80+R()*.36,k:R(),g:1})}
    const cnt=new Array(V).fill(0);this.cl.forEach((c,i)=>{c.i=i;cnt[c.v]++});this.mx=new Float32Array(this.cl.length*16);this.cc=new Float32Array(this.cl.length*3);this.dirty=true;this.lc=new Float32Array(32);
    const im=(g,n,sh)=>{const m=new T.InstancedMesh(g,matStraw,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);m.instanceColor.setUsage(T.DynamicDrawUsage);m.castShadow=sh;m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);return m};
    this.im=this.geos.map((g,v)=>im(g,cnt[v],false));this.ifar=this.gFar.map((g,v)=>im(g,cnt[v],false));
    this.ish=this.gSh?this.gSh.map((g,v)=>{const n=g.index.count,m=im(g,cnt[v],true);g.setDrawRange(0,0);m.onBeforeShadow=()=>g.setDrawRange(0,n);m.onAfterShadow=()=>g.setDrawRange(0,0);return m}):[];
    // 手元だけの こまかい藁：狙っている所の まわり80cmに、輪のように使い回して しく
    this.nW=q>1?36:q>0?30:0;this.nS=.056;this.nm=[];this.nc=[];this.nf=null;if(this.nW){for(let v=0;v<3;v++){const n=Math.ceil(this.nW*this.nW/3)+1,m=new T.InstancedMesh(clumpGeo(R,q>1?26:20,.07,2,q>1?4:3,.022,.62),matStraw,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);for(let i=0;i<n;i++)m.setMatrixAt(i,Z0);m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);this.nm.push(m)}}
    // とんでいる たば
    this.FN=q>0?180:120;this.fly=[];this.fm=[];for(let v=0;v<V;v++){const m=new T.InstancedMesh(this.geos[v],matStraw,this.FN/V);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(this.FN/V*3).fill(1),3);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;for(let i=0;i<this.FN/V;i++){m.setMatrixAt(i,Z0);this.fly.push({v,i,on:false,p:new T.Vector3,vel:new T.Vector3,q:new T.Quaternion,w:new T.Vector3,s:1,t:0})}scene.add(m);this.fm.push(m)}}
  H(x,z,a=this.ht){const u=(x-CX+SIZE/2)/CELL,v=(z-CZ+SIZE/2)/CELL;if(u<0||v<0||u>=N-1||v>=N-1)return 0;const i=u|0,j=v|0,fx=u-i,fy=v-j,k=j*N+i;return(a[k]*(1-fx)+a[k+1]*fx)*(1-fy)+(a[k+N]*(1-fx)+a[k+N+1]*fx)*fy}
  build(seed,scale,hgt){const R=rngOf(seed),b=[];for(let i=0;i<7;i++)b.push([R()*6.28,R()*1.5,.35+R()*.5,(R()-.5)*.30]);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-SIZE/2+i*CELL,z=-SIZE/2+j*CELL,an=Math.atan2(z,x),rr=2.15*scale*(1+.07*Math.sin(an*2+b[0][0])+.05*Math.sin(an*3+b[1][0])+.03*Math.sin(an*7+b[2][0])),d=Math.hypot(x,z)/rr;let h=d<1?hgt*Math.pow(1-Math.pow(d,1.9),.95):0;for(const q of b){const dx=x-Math.cos(q[0])*q[1]*scale,dz=z-Math.sin(q[0])*q[1]*scale;h+=q[3]*Math.exp(-(dx*dx+dz*dz)/(q[2]*q[2]))*Math.max(0,1-d*d)}h+=(Math.sin(x*9+b[3][0])*Math.sin(z*8+b[4][0])*.018+Math.sin(x*21+1)*Math.sin(z*19)*.007)*Math.max(0,1-d);this.ht[j*N+i]=Math.max(0,h)}
    this.h.set(this.ht);this.h0.set(this.ht);this.act=[];for(const c of this.cl)c.g=1;for(const f of this.fly){f.on=false;this.fm[f.v].setMatrixAt(f.i,Z0)}this.fm.forEach(m=>m.instanceMatrix.needsUpdate=true);this.refresh(0,0,N-1,N-1)}
  dep(x,z){return Math.max(this.dm||0,this.H(x,z,this.h0)-this.H(x,z,this.h))}
  dB(x,z){return this.strata?1-Math.min(1,this.dep(x,z)*.5):1}
  region(x,z,r){const i=(x-CX+SIZE/2)/CELL,j=(z-CZ+SIZE/2)/CELL,q=r/CELL;return[Math.max(0,Math.floor(i-q)),Math.max(0,Math.floor(j-q)),Math.min(N-1,Math.ceil(i+q)),Math.min(N-1,Math.ceil(j+q))]}
  touch(r){const ar=q=>(q[2]-q[0]+1)*(q[3]-q[1]+1);// 近い所だけ まとめる（はなれた所を つなぐと その間まで 計算してしまう）
    for(const o of this.act){const a=o.r,u=[Math.min(a[0],r[0]),Math.min(a[1],r[1]),Math.max(a[2],r[2]),Math.max(a[3],r[3])];if(ar(u)<=(ar(a)+ar(r))*.9||ar(u)<=ar(a)*1.05){o.r=u;o.at=.7;return}}
    this.act.push({r:[...r],at:.7})}
  dig(x,z,r,d){let vol=0;const g=this.region(x,z,r*1.3),h0=this.H(x,z);for(let j=g[1];j<=g[3];j++)for(let i=g[0];i<=g[2];i++){const dx=CX-SIZE/2+i*CELL-x,dz=CZ-SIZE/2+j*CELL-z,q=Math.hypot(dx,dz)/r;if(q>1.25)continue;const w=q<.55?1:Math.max(0,1-(q-.55)/.7),k=j*N+i,t=Math.min(this.ht[k],d*w*w*(3-2*w));this.ht[k]-=t;vol+=t}this.touch(this.region(x,z,r*1.3+.4));return vol*CELL*CELL}
  put(x,z,r,vol){x=Math.max(CX-SIZE/2+.5,Math.min(CX+SIZE/2-.5,x));z=Math.max(CZ-SIZE/2+.5,Math.min(CZ+SIZE/2-.5,z));const g=this.region(x,z,r*2);let s=0;const w=[];for(let j=g[1];j<=g[3];j++)for(let i=g[0];i<=g[2];i++){const dx=CX-SIZE/2+i*CELL-x,dz=CZ-SIZE/2+j*CELL-z,e=Math.exp(-(dx*dx+dz*dz)/(r*r*.5));w.push(e);s+=e}let n=0;const a=vol/(CELL*CELL)/s;for(let j=g[1];j<=g[3];j++)for(let i=g[0];i<=g[2];i++)this.ht[j*N+i]+=a*w[n++];this.touch(this.region(x,z,r*2+.35))}
  slump(x,z,r,it=10){const g=this.region(x,z,r),lim=CELL*1.15,H=this.ht;for(let n=0;n<it;n++)for(let j=Math.max(1,g[1]);j<Math.min(N-1,g[3]);j++)for(let i=Math.max(1,g[0]);i<Math.min(N-1,g[2]);i++){const k=j*N+i;for(const o of[1,-1,N,-N]){const d=H[k]-H[k+o];if(d>lim){const m=(d-lim)*.24;H[k]-=m;H[k+o]+=m}}}this.touch(g)}
  // 見た目を 表から作りなおす（変わった所だけ）
  refresh(i0,j0,i1,j1,ao=true){const h=this.h,P=this.geo.attributes.position.array,NM=this.geo.attributes.normal.array,A=this.geo.attributes.hao.array,DP=this.geo.attributes.dep.array;
    const at=(i,j)=>h[Math.max(0,Math.min(N-1,j))*N+Math.max(0,Math.min(N-1,i))];
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i;P[k*3+1]=h[k]>.004?h[k]:-.03;DP[k]=this.strata?Math.max(this.dm||0,this.h0[k]-h[k]):0;const dx=(at(i-1,j)-at(i+1,j))/(2*CELL),dz=(at(i,j-1)-at(i,j+1))/(2*CELL),l=Math.hypot(dx,1,dz);NM[k*3]=dx/l;NM[k*3+1]=1/l;NM[k*3+2]=dz/l;if(!ao)continue;
      let o=0;for(const[q,w]of[[2,.34],[5,.38],[9,.30]]){let s=0;for(const[a,b]of D8)s+=Math.max(0,Math.min(1.2,(at(i+Math.round(a*q),j+Math.round(b*q))-h[k])/(q*CELL)));o+=w*s/8}const v=Math.max(.26,1-1.12*o);A[k]=this.ao[k]=v}
    for(const n of ao?['position','normal','dep','hao']:['position','normal','dep'])this.geo.attributes[n].needsUpdate=true;
    const x0=CX-SIZE/2+i0*CELL-.05,x1=CX-SIZE/2+i1*CELL+.05,z0=CZ-SIZE/2+j0*CELL-.05,z1=CZ-SIZE/2+j1*CELL+.05;for(const c of this.cl)if(c.x>=x0&&c.x<=x1&&c.z>=z0&&c.z<=z1)this.place(c);this.dirty=true}
  // 画面に入る たばだけを、近ければ こまかい形・遠ければ 軽い形で 描く。影用は 全部
  lod(cam){const e=cam.matrixWorld.elements,pe=cam.projectionMatrix.elements,L=this.lc;let mv=this.dirty;for(let i=0;i<16&&!mv;i++)if(Math.abs(L[i]-e[i])>2e-4)mv=true;if(L[16]!==pe[0]||L[17]!==pe[5])mv=true;if(!mv)return;
    for(let i=0;i<16;i++)L[i]=e[i];L[16]=pe[0];L[17]=pe[5];M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(M4);
    const V=this.V,nn=new Int32Array(V),nf=new Int32Array(V),ns=new Int32Array(V),X=this.mx,C=this.cc,sh=this.dirty&&this.ish.length,cx=e[12],cy=e[13],cz=e[14];
    const put=(m,n,o,k)=>{const A=m.instanceMatrix.array,B=m.instanceColor.array;n*=16;for(let i=0;i<16;i++)A[n+i]=X[o+i];n=n/16*3;B[n]=C[k];B[n+1]=C[k+1];B[n+2]=C[k+2]};
    for(let i=0;i<this.cl.length;i++){const o=i*16;if(X[o+5]===0&&X[o]===0&&X[o+1]===0)continue;const v=this.cl[i].v;if(sh)put(this.ish[v],ns[v]++,o,i*3);SP.center.set(X[o+12],X[o+13],X[o+14]);SP.radius=.36;if(!FR.intersectsSphere(SP))continue;
      const d=Math.hypot(X[o+12]-cx,X[o+13]-cy,X[o+14]-cz);if(d<NEAR)put(this.im[v],nn[v]++,o,i*3);else put(this.ifar[v],nf[v]++,o,i*3)}
    const up=(m,n)=>{m.count=n;for(const[a,k]of[[m.instanceMatrix,16],[m.instanceColor,3]]){a.clearUpdateRanges();if(n){a.addUpdateRange(0,n*k);a.needsUpdate=true}}};
    for(let v=0;v<V;v++){up(this.im[v],nn[v]);up(this.ifar[v],nf[v]);if(sh)up(this.ish[v],ns[v])}this.dirty=false}
  place(c){const e=.05,h=this.H(c.x,c.z,this.h),nx=(this.H(c.x-e,c.z,this.h)-this.H(c.x+e,c.z,this.h))/(2*e),nz=(this.H(c.x,c.z-e,this.h)-this.H(c.x,c.z+e,this.h))/(2*e);let s=c.s*c.g,y=h-.022,fl=0,amb=1;if(h<.03){const d=Math.hypot(c.x-CX,c.z-CZ),keep=c.k<(h>.004?.9:.42*Math.exp(-Math.max(0,d-1.6)*1.3));if(!keep)s=0;y=.002+h*.4;fl=1-ss3(.0,.03,h);y-=.007*fl;amb=1-fl*.52*Math.min(1,Math.max(0,(d-1.9)/.9));s*=1+.18*fl}
    for(const k of this.clear||[]){const d=capD(c.x,c.z,k);if(d<.27){const w=Math.min(1,(1-d/.27)*1.9);s*=1-.3*w;y-=.062*w}}v1.set(nx,1,nz).normalize();q1.setFromUnitVectors(UP,v1);q2.setFromAxisAngle(UP,c.yaw);q1.multiply(q2);const sq=h<.03?.45:1;m1.compose(v2.set(c.x,y,c.z),q1,v3.set(s,s*sq,s));m1.toArray(this.mx,c.i*16);if(s<=0)this.mx.fill(0,c.i*16,c.i*16+12);const g=this.H(c.x,c.z,this.ao)*amb;c1.setRGB(g*c.t,g,this.dB(c.x,c.z));c1.toArray(this.cc,c.i*3)}
  nearAt(x,z,force){if(!this.nW)return;const S=this.nS,W=this.nW,gi=Math.round(x/S),gj=Math.round(z/S);if(!force&&this.nf&&this.nf[0]===gi&&this.nf[1]===gj)return;this.nf=[gi,gj,x,z];const R0=(W/2-1)*S,h=this.h;
    for(let b=0;b<W;b++)for(let a=0;a<W;a++){const i=gi-W/2+a,j=gj-W/2+b,si=((i%W)+W)%W,sj=((j%W)+W)%W,k=sj*W+si,v=k%3,id=(k/3)|0;let r=Math.imul(i*374761393+j*668265263,1274126177);r=(r^r>>>13)>>>0;const f1=(r&1023)/1023,f2=(r>>>10&1023)/1023,f3=(r>>>20&1023)/1023,px=(i+f1-.5)*S,pz=(j+f2-.5)*S,d=Math.hypot(px-gi*S,pz-gj*S);
      const y=this.H(px,pz,h);let s=(.75+f3*.5)*Math.min(1,Math.max(0,(R0-d)/.2)),low=.012;if(y<.03)s=0;for(const c of this.clear||[]){const q=capD(px,pz,c);if(q<.11)s=0;else if(q<.20){const w=(.20-q)/.09;s*=1-.35*w;low+=.018*w}}
      if(s<=0){this.nm[v].setMatrixAt(id,Z0);continue}const e=.05;v1.set((this.H(px-e,pz,h)-this.H(px+e,pz,h))/(2*e),1,(this.H(px,pz-e,h)-this.H(px,pz+e,h))/(2*e)).normalize();q1.setFromUnitVectors(UP,v1);q2.setFromAxisAngle(UP,(f1*7+f3*3)*6.283);q1.multiply(q2);m1.compose(v2.set(px,y-low,pz),q1,v3.set(s,s,s));this.nm[v].setMatrixAt(id,m1);const o=this.H(px,pz,this.ao);c1.setRGB(o*(.74+f2*.34),o,this.dB(px,pz));this.nm[v].setColorAt(id,c1)}
    for(const m of this.nm){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
  // 手に取った たばを 飛ばす
  throwFrom(x,z,r,tx,tz,n,pow=1){const L=this.cl.filter(c=>c.g>.5&&Math.hypot(c.x-x,c.z-z)<r).sort(()=>Math.random()-.5).slice(0,n);let out=0;for(const c of L){const f=this.fly.find(f=>!f.on&&f.v===c.v)||this.fly.find(f=>!f.on);if(!f)break;const h=this.H(c.x,c.z,this.h);f.on=true;f.t=0;f.s=c.s*(.7+Math.random()*.4);f.p.set(c.x,h+.03,c.z);const T0=.38+Math.random()*.24,ex=tx+(Math.random()-.5)*.6,ez=tz+(Math.random()-.5)*.6,ey=this.H(ex,ez)+.02;f.vel.set((ex-c.x)/T0,(ey-f.p.y)/T0+4.9*T0,(ez-c.z)/T0).multiplyScalar(pow);f.q.setFromAxisAngle(UP,c.yaw);f.w.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(11);c.g=0;c.yaw=Math.random()*6.283;out++;this.fm[f.v].setColorAt(f.i,c1.setRGB(c.t,1,1));this.fm[f.v].instanceColor.needsUpdate=true}return out}
  // 藁の下を 何かが 走る：見た目の高さにだけ ふくらみを足す（量の表 ht は さわらない）
  bump(on){const L=this.bl;let r=null;const mg=q=>{r=r?[Math.min(r[0],q[0]),Math.min(r[1],q[1]),Math.max(r[2],q[2]),Math.max(r[3],q[3])]:q};if(!on){if(L)for(const[k,v]of L.a)this.h[k]-=v;return}if(L)mg(L.r);this.bl=null;const b=this.bp;if(b){const g=this.region(b.x,b.z,.50),a=[];for(let j=g[1];j<=g[3];j++)for(let i=g[0];i<=g[2];i++){const dx=CX-SIZE/2+i*CELL-b.x,dz=CZ-SIZE/2+j*CELL-b.z,f=dx*Math.sin(b.a)+dz*Math.cos(b.a),s=dx*Math.cos(b.a)-dz*Math.sin(b.a),e=f>0?.016:.085,v=b.k*Math.exp(-f*f/e-s*s/.016),k=j*N+i;if(v>.002&&this.ht[k]>.03){this.h[k]+=v;a.push([k,v])}}this.bl={a,r:g};mg(g)}if(r)this.refresh(...r,false)}
  update(dt){let ch=!!(this.bp||this.bl);const bp=ch;if(bp)this.bump(false);
    if(this.act.length){const k=1-Math.exp(-dt*13);ch=true;for(const c of this.cl)if(c.g<1)c.g=Math.min(1,c.g+dt*4);
      for(const o of this.act){const a=o.r;o.at-=dt;for(let j=a[1];j<=a[3];j++)for(let i=a[0];i<=a[2];i++){const q=j*N+i;this.h[q]+=(this.ht[q]-this.h[q])*(o.at<=0?1:k)}this.refresh(...a,o.at<=0||(o.n=(o.n||0)+1)%3===1)}this.act=this.act.filter(o=>o.at>0)}if(bp)this.bump(true);
    let fl=false;for(const f of this.fly)if(f.on){fl=true;f.t+=dt;f.vel.y-=9.8*dt;f.vel.multiplyScalar(1-.25*dt);f.p.addScaledVector(f.vel,dt);const l=f.w.length();q1.setFromAxisAngle(v1.copy(f.w).divideScalar(l||1),l*dt);f.q.premultiply(q1);const h=this.H(f.p.x,f.p.z,this.h);let s=f.s;if(f.p.y<h+.02&&f.vel.y<0){f.p.y=h+.02;f.vel.multiplyScalar(.2);f.w.multiplyScalar(.2);f.land=(f.land||0)+dt;s*=Math.max(0,1-f.land*2.5);if(f.land>.4){f.on=false;f.land=0;s=0}}m1.compose(f.p,f.q,v3.set(s,s,s));this.fm[f.v].setMatrixAt(f.i,m1);this.fm[f.v].instanceMatrix.needsUpdate=true}
    return ch||fl}
  ray(o,d,max){let p=0;for(let t=.1;t<max;t+=.02){const y=o.y+d.y*t,h=this.H(o.x+d.x*t,o.z+d.z*t,this.h);if(y<h+.004&&h>.01){let a=p,b=t;for(let i=0;i<7;i++){const m=(a+b)/2;if(o.y+d.y*m<this.H(o.x+d.x*m,o.z+d.z*m,this.h)+.004)b=m;else a=m}return b}p=t}return-1}
}
// 見えた物から 目の方へ のびる 細長い きょり（この中の藁を ねかせる）
function capD(x,z,k){const a=x-k.x,b=z-k.z,t=Math.max(0,Math.min(.30,a*(k.dx||0)+b*(k.dz||0)));return Math.hypot(a-(k.dx||0)*t,b-(k.dz||0)*t)}
const ss3=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const NEAR=1.15,M4=new T.Matrix4,FR=new T.Frustum,SP=new T.Sphere;
const D8=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]],UP=new T.Vector3(0,1,0),v1=new T.Vector3,v2=new T.Vector3,v3=new T.Vector3,q1=new T.Quaternion,q2=new T.Quaternion,m1=new T.Matrix4,c1=new T.Color,Z0=new T.Matrix4().makeScale(0,0,0);
