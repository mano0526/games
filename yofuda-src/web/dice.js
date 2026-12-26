// 丼と 3つの サイコロの 物理。長さは m。四則と 平方根だけで 計算する＝同じ たねなら どの端末でも 同じ 転がり方・同じ 目
// 目は くじで 決めず、止まった時に 上を向いた 面を 読む
import {rng} from './rng.js';
export const S=.0092,ROUND=.0016,RB=.098,DEP=.066; // さいの 半分の 大きさ・角の 丸み・丼の 口の 半径・深さ
// 内がわの 高さ（底は 平ら、ふちへ 立ち上がる）と かたむき
const A=DEP*.38/(RB*RB),B=DEP*.62/(RB*RB*RB*RB);export const inner=r=>(A+B*r*r)*r*r;const slope=r=>(2*A+4*B*r*r)*r;
export const BASE=.017; // 底の 厚み＋高台（卓から 丼の 内底まで）
// 面：[軸, 向き] → 目。向かい合う 面の 和は 7
export const FACES=[[0,1,3],[0,-1,4],[1,1,1],[1,-1,6],[2,1,2],[2,-1,5]];
const PT=[];for(const x of[-1,0,1])for(const y of[-1,0,1])for(const z of[-1,0,1])if(x||y||z)PT.push([x*(S-ROUND),y*(S-ROUND),z*(S-ROUND),ROUND+((x===0)+(y===0)+(z===0)>=1?0:0)]);
// 24とおりの 置き方：計算の 順番の くせが 目に 出ないよう、どの面が どの目かを 毎回 くじで 回す（形は 立方体なので 転がり方は 変わらない）
const H2=Math.sqrt(.5),mul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const sym=(f,k)=>mul([[1,0,0,0],[0,1,0,0],[H2,H2,0,0],[H2,-H2,0,0],[H2,0,0,H2],[H2,0,0,-H2]][f],[[1,0,0,0],[H2,0,H2,0],[0,0,1,0],[H2,0,-H2,0]][k]);
// N＝さいの 数（チンチロは 3。ヨットは 1〜5）
export function toss(seed,rec,N=3){const R=rng(seed),D=[],fr=[],hits=[];const u=()=>R()*2-1,sw=R()<.5?-1:1;
 for(let i=0;i<N;i++){let q=[u(),u(),u(),u()];const l=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3])||1;q=q.map(v=>v/l);D.push({p:[(N===3?i-1:(i%3)-(i<3?Math.min(N,3)-1:N-4)/2)*.022+sw*.030+u()*.004,.092+R()*.015+i*.012,.080+u()*.008+(i>2?.024:0)],q,v:[-sw*(.33+R()*.10)+u()*.06,-.24+u()*.12,-.40+u()*.07],w:[u()*40-14,u()*40,u()*40],m:null,g:sym(R.int(6),R.int(4))})}
 const H=1/480,n0=480*6,IV=1/(S*S*4/6);let still=0,t=0,last=Array(N).fill(0);
 const rot=(d)=>{const [w,x,y,z]=d.q;d.m=[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y),2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x),2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]};
 // 1点の ぶつかり：a が n の向きへ 押される。b があれば 反対へ
 const hit=(a,b,rx,ry,rz,sx,sy,sz,nx,ny,nz,pen,e,mu,kind)=>{const va=[a.v[0]+a.w[1]*rz-a.w[2]*ry,a.v[1]+a.w[2]*rx-a.w[0]*rz,a.v[2]+a.w[0]*ry-a.w[1]*rx];if(b){va[0]-=b.v[0]+b.w[1]*sz-b.w[2]*sy;va[1]-=b.v[1]+b.w[2]*sx-b.w[0]*sz;va[2]-=b.v[2]+b.w[0]*sy-b.w[1]*sx}
  const vn=va[0]*nx+va[1]*ny+va[2]*nz;const cr=(x,y,z,X,Y,Z)=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X];const k=(x,y,z,X,Y,Z)=>{const c=cr(x,y,z,X,Y,Z);return 1+(c[0]*c[0]+c[1]*c[1]+c[2]*c[2])*IV};const push=(jx,jy,jz)=>{a.v[0]+=jx;a.v[1]+=jy;a.v[2]+=jz;let c=cr(rx,ry,rz,jx,jy,jz);a.w[0]+=c[0]*IV;a.w[1]+=c[1]*IV;a.w[2]+=c[2]*IV;if(b){b.v[0]-=jx;b.v[1]-=jy;b.v[2]-=jz;c=cr(sx,sy,sz,jx,jy,jz);b.w[0]-=c[0]*IV;b.w[1]-=c[1]*IV;b.w[2]-=c[2]*IV}};
  const bias=Math.max(0,pen-.0002)*40;if(vn>bias)return;const K=k(rx,ry,rz,nx,ny,nz)+(b?k(sx,sy,sz,nx,ny,nz):0),j=(-(vn<-.12?1+e:1)*vn+bias)/K;if(j<=0)return;push(nx*j,ny*j,nz*j);let tx=va[0]-vn*nx,ty=va[1]-vn*ny,tz=va[2]-vn*nz;const tl=Math.sqrt(tx*tx+ty*ty+tz*tz);if(tl>1e-5){tx/=tl;ty/=tl;tz/=tl;const jt=Math.min(mu*j,tl/(k(rx,ry,rz,tx,ty,tz)+(b?k(sx,sy,sz,tx,ty,tz):0)));push(-tx*jt,-ty*jt,-tz*jt)}
  if(rec&&-vn>.10){const i=D.indexOf(a);if(t-last[i]>.022||-vn>1){last[i]=t;hits.push([t,Math.min(1,-vn/1.5),kind,a.p[0]])}}};
 let n=0;for(;n<n0;n++){t=n*H;for(const d of D){d.v[1]-=9.81*H;rot(d)}
  for(const d of D){const m=d.m;for(const [x,y,z,r]of PT){const rx=m[0]*x+m[1]*y+m[2]*z,ry=m[3]*x+m[4]*y+m[5]*z,rz=m[6]*x+m[7]*y+m[8]*z,px=d.p[0]+rx,py=d.p[1]+ry,pz=d.p[2]+rz,q=Math.sqrt(px*px+pz*pz);
    if(q<RB){const f=slope(q),l=Math.sqrt(1+f*f),dist=(py-inner(q))/l;if(dist<r&&dist>-.02){const ix=q>1e-6?-f*px/q/l:0,iz=q>1e-6?-f*pz/q/l:0;hit(d,null,rx-ix*r,ry-r/l,rz-iz*r,0,0,0,ix,1/l,iz,r-dist,.50,.05,0)}}
    // ふち（輪）
    if(q>RB-.012&&py<DEP+.012&&py>DEP-.03){const dx=q-RB-.0015,dy=py-DEP,l=Math.sqrt(dx*dx+dy*dy);if(l<r+.0028&&l>1e-6){const c=dx/l/q;hit(d,null,rx,ry,rz,0,0,0,c*px,dy/l,c*pz,r+.0028-l,.4,.2,1)}}
    if(py<-BASE+r&&q>RB*.5)hit(d,null,rx,ry-r,rz,0,0,0,0,1,0,-BASE+r-py,.3,.45,2);
    else if(q>=RB&&py<DEP-.004&&d.p[0]*d.p[0]+d.p[2]*d.p[2]>RB*RB*.8){const o=.05+(py+BASE)*.62;if(q<o+r){hit(d,null,rx,ry,rz,0,0,0,px/q,0,pz/q,Math.min(.004,o+r-q),.3,.2,1)}}}}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(i===j)continue;const a=D[i],b=D[j],dx=a.p[0]-b.p[0],dy=a.p[1]-b.p[1],dz=a.p[2]-b.p[2];if(dx*dx+dy*dy+dz*dz>S*S*12.2)continue;const m=a.m,M=b.m;for(const [x,y,z]of PT){const k=1+ROUND/(S-ROUND)*.72,rx=(m[0]*x+m[1]*y+m[2]*z)*k,ry=(m[3]*x+m[4]*y+m[5]*z)*k,rz=(m[6]*x+m[7]*y+m[8]*z)*k,X=dx+rx,Y=dy+ry,Z=dz+rz,l0=M[0]*X+M[3]*Y+M[6]*Z,l1=M[1]*X+M[4]*Y+M[7]*Z,l2=M[2]*X+M[5]*Y+M[8]*Z,a0=S-Math.abs(l0),a1=S-Math.abs(l1),a2=S-Math.abs(l2);if(a0<=0||a1<=0||a2<=0)continue;const e=a0<a1&&a0<a2?0:a1<a2?1:2,s=[l0,l1,l2][e]>0?1:-1;hit(a,b,rx,ry,rz,X,Y,Z,M[e]*s,M[e+3]*s,M[e+6]*s,Math.min(a0,a1,a2),.4,.18,3)}}
  let mv=0;for(const d of D){for(let k=0;k<3;k++){d.v[k]*=.9998;d.w[k]*=.9990;d.p[k]+=d.v[k]*H}const wl=Math.sqrt(d.w[0]*d.w[0]+d.w[1]*d.w[1]+d.w[2]*d.w[2]);if(wl>160)for(let k=0;k<3;k++)d.w[k]*=160/wl;const [w,x,y,z]=d.q,[a,b,c]=d.w,h=H/2;let q=[w-h*(a*x+b*y+c*z),x+h*(a*w+b*z-c*y),y+h*(b*w+c*x-a*z),z+h*(c*w+a*y-b*x)];const l=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3]);d.q=[q[0]/l,q[1]/l,q[2]/l,q[3]/l];mv=Math.max(mv,d.v[0]*d.v[0]+d.v[1]*d.v[1]+d.v[2]*d.v[2]+wl*wl*S*S);if(n>1300){for(let k=0;k<3;k++){d.w[k]*=.985;d.v[k]*=.985}}if(wl<2){for(let k=0;k<3;k++){d.w[k]*=.993;d.v[k]*=.990}}}
  if(rec&&n%4===0)for(const d of D){const q=mul(d.q,d.g);fr.push(d.p[0],d.p[1],d.p[2],q[1],q[2],q[3],q[0])};
  // 止まったか：ななめに 寄りかかった さいは 少し つつく
  if(mv<.0009)still++;else still=0;if(still>60){let bad=0;for(const d of D){rot(d);if(top(d)[1]<.80){bad=1;d.v[1]+=.42;d.v[0]-=d.p[0]*5;d.v[2]-=d.p[2]*5;d.w[0]+=u()*16;d.w[2]+=u()*16}}if(!bad)break;still=0}}
 for(const d of D)rot(d);const out=D.some(d=>d.p[0]*d.p[0]+d.p[2]*d.p[2]>RB*RB);return {d:D.map(d=>top(d)[0]),out,t:(n+1)*H,fr,hits,hz:120}}
function top(d){const [w,x,y,z]=mul(d.q,d.g),M=[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)];let b=-2,f=0;for(const [a,s,v]of FACES){const y=M[a]*s;if(y>b){b=y;f=v}}return [f,b]}
