// 鎖の 絵：12こ＋両はしの 点を なめらかに つなぎ、輪を 1つずつ 90度 ひねって ならべる
import {T} from './gfx.js';import {K} from './sim.js';
const PIT=.079,SZ=.76;
export class ChainV{
 constructor(g,n){this.g=g;this.max=n*74;const P=g.pool('lk');P.L=[];for(let i=0;i<this.max;i++)g.add('lk',[0,-99,0],[0,0,0,1],1,{cv:0});if(P.S)for(const s of P.S)s.m.forEach(m=>(s.sh?g.ss:g.sc).remove(m));g.mkPool(P);this.E=P.L}
 // end(i,k,o)＝人 i の 鎖の つけね（k 0＝前の人がわ、1＝つぎの人がわ）
 update(S,end){let n=0;const v=[0,0,0],X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),pv=new T.Vector3();S.C.forEach((c,k)=>{const a=S.P[k],b=S.P[k+1],N=K.cn+2,Q=new Float64Array(N*3);const e0=end?end(k,1):[a.x,a.y+K.hip,a.z],e1=end?end(k+1,0):[b.x,b.y+K.hip,b.z];Q.set(e0,0);Q.set(c.x,3);Q.set(e1,(N-1)*3);
   const at=(t,o)=>{const i=Math.min(N-2,Math.floor(t)),f=t-i;for(let d=0;d<3;d++){const p1=Q[i*3+d],p2=Q[i*3+3+d],p0=i?Q[i*3-3+d]:2*p1-p2,p3=i<N-2?Q[i*3+6+d]:2*p2-p1;o[d]=p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0)))}return o};
   // 長さを はかって 等間かくに
   const M=(N-1)*6,L=[0],pt=[at(0,[0,0,0])];for(let i=1;i<=M;i++){const p=at(i/6-1e-9,[0,0,0]);pt.push(p);const q=pt[i-1];L.push(L[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]))}const tot=L[M],m=Math.min(73,Math.max(3,Math.round(tot/PIT)));let j=0;const pos=s=>{while(j<M-1&&L[j+1]<s)j++;while(j>0&&L[j]>s)j--;const f=(s-L[j])/((L[j+1]-L[j])||1);const p=pt[j],q=pt[j+1];return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f]};
   pv.set(0,0,0);for(let i=0;i<m&&n<this.max;i++){const s=(i+.5)*tot/m,h=tot/m*.5,p=pos(s),u=pos(Math.max(0,s-h)),w=pos(Math.min(tot,s+h));X.set(w[0]-u[0],w[1]-u[1],w[2]-u[2]);const l=X.length()||1;X.divideScalar(l);if(!pv.lengthSq())pv.set(Math.abs(X.y)>.9?1:0,Math.abs(X.y)>.9?0:1,0);Y.copy(pv).addScaledVector(X,-pv.dot(X)).normalize();if(!Y.lengthSq())Y.set(1,0,0);pv.copy(Y);Z.crossVectors(X,Y);const e=this.E[n++];const sx=SZ*Math.min(1.25,Math.max(.8,tot/m/PIT));if(i&1)e.M.makeBasis(X,Z,Y.negate());else e.M.makeBasis(X,Y,Z);const E=e.M.elements;E[0]*=sx;E[1]*=sx;E[2]*=sx;for(let k=4;k<11;k++)E[k]*=SZ;E[12]=p[0];E[13]=p[1];E[14]=p[2];e.x.set(...p);e.on=1;e.I[0]=1}});for(;n<this.max;n++)this.E[n].on=0}
}
