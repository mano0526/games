// 乗り物の 動き：時刻だけで 決まる（どの端末でも 同じ）
import {T,cl} from './gfx.js';
const M4=T.Matrix4,V3=T.Vector3,Qn=T.Quaternion;
export class Rides{
 constructor(A){this.A=A;const W=A.W,J=W.J.meta;if(J.wheel)this.wheel=new Wheel(A,J.wheel);if(J.coaster)this.coaster=new Coaster(A,J.coaster)}
 tick(t,dt){this.wheel&&this.wheel.tick(t,dt);this.coaster&&this.coaster.tick(t,dt)}
}
class Wheel{
 constructor(A,o){this.A=A;this.o=o;this.rim=A.W.mk('rim');this.g=[];const w=A.W;for(let i=0;i<o.n;i++){const h=w.mk('gondola',{tint:o.cols[i%7]});this.g.push(h)}this.a=0}
 tick(t){const o=this.o,W=this.A.W;const a=this.a=t/o.T*Math.PI*2;const m=new M4().makeRotationX(-a);m.setPosition(...o.c);W.set(this.rim,m);for(let i=0;i<o.n;i++)W.set(this.g[i],this.mat(i,t))}
 mat(i,t){const o=this.o,a=t/o.T*Math.PI*2+i/o.n*Math.PI*2;const sw=Math.sin(t*.9+i*1.7)*.012;const m=new M4().makeRotationX(sw);m.setPosition(o.c[0],o.c[1]+Math.sin(a)*o.r,o.c[2]+Math.cos(a)*o.r);return m}
}
// コースター：時刻表 st（出発からの .05秒ごとの 進んだ長さ）
export class Coaster{
 constructor(A,o){this.A=A;this.o=o;this.N=o.C.length/3;const w=A.W;this.tr=[0].map(()=>({t0:-1e9,car:Array.from({length:o.n},(_,i)=>w.mk(i?'car':'car0',{tint:'#c8402f'})),bar:Array.from({length:o.n*4},()=>w.mk('bar',{sh:0}))}));this.dur=(o.st.length-1)*.05}
 at(a,s,out){const N=this.N,L=this.o.L;s=((s%L)+L)%L;const f=s/this.o.ds,i=Math.floor(f)%N,j=(i+1)%N,k=f-Math.floor(f);return out.set(a[i*3]*(1-k)+a[j*3]*k,a[i*3+1]*(1-k)+a[j*3+1]*k,a[i*3+2]*(1-k)+a[j*3+2]*k)}
 s(e){const st=this.o.st;if(e<=0)return st[0];const f=e/.05,i=Math.floor(f);if(i>=st.length-1)return st[0];return st[i]+(st[i+1]-st[i])*(f-i)}
 v(e){return Math.max(0,(this.s(e+.05)-this.s(e-.05))/.1)}
 frame(s,m){const o=this.o,p=this.at(o.C,s,new V3),t=this.at(o.T,s,new V3).normalize(),u=this.at(o.U,s,new V3);const r=new V3().crossVectors(u,t).normalize();u.crossVectors(t,r);return (m||new M4).makeBasis(r,u,t).setPosition(p)}
 car(i,k,e){return this.frame(this.s(e)+(2-k)*this.o.pitch)}
 tick(t){const W=this.A.W,o=this.o;for(const q of this.tr){const e=t-q.t0,on=e>0&&e<this.dur;const op=on?cl(Math.min(e/1.2-0,(this.dur-e)/1.),0,1):0;for(let k=0;k<o.n;k++){const m=this.car(0,k,on?e:0);W.set(q.car[k],m);for(let j=0;j<4;j++){const p=o.seat[j],b=new M4().makeRotationX(-.0+(1-op)*1.25);b.setPosition(p[0],.62,p[2]+.52);W.set(q.bar[k*4+j],new M4().multiplyMatrices(m,b))}}}}
}
