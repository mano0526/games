// 乗り物の 動き：時刻だけで 決まる（どの端末でも 同じ）。コースターだけ「いつ 出たか」を みんなで 持つ
import {T,cl,ss} from './gfx.js';import {SIT} from './pose.js';
const M4=T.Matrix4,V3=T.Vector3;const mv=(x,y,z,ry=0)=>new M4().makeRotationY(ry).setPosition(x,y,z);
export class Rides{
 constructor(A){this.A=A;const J=A.W.J.meta;this.L={};if(J.wheel)this.L.wheel=this.wheel=new Wheel(A,J.wheel);if(J.coaster)this.L.coaster=this.coaster=new Coaster(A,J.coaster);this.seats=J.seats||[]}
 tick(t,dt){this.t=t;for(const k in this.L)this.L[k].tick(t,dt)}
 seatOf(mode,seat,av){if(mode==='bench'){const s=this.seats[seat>>2];if(!s)return null;const k=(seat&3)-1;const x=s[0]+Math.cos(s[2])*k*.5,z=s[1]-Math.sin(s[2])*k*.5;return{m:mv(x,0,z,s[2]).multiply(mv(0,0,.0)),y:.47,pos:new V3(x,0,z),P:SIT(av.p.t,.47)}}return this.L[mode]?.seatOf(seat,av)}
}
class Wheel{
 constructor(A,o){this.A=A;this.o=o;this.rim=A.W.mk('rim');this.g=[];const w=A.W;for(let i=0;i<o.n;i++){const h=w.mk('gondola',{tint:o.cols[i%7]});this.g.push(h)}}
 tick(t){const o=this.o,W=this.A.W;this.t=t;const a=(t/o.T%1)*Math.PI*2;const m=new M4().makeRotationX(-a);m.setPosition(...o.c);W.set(this.rim,m);for(let i=0;i<o.n;i++)W.set(this.g[i],this.mat(i,t))}
 ang(i,t){return((t/this.o.T+i/this.o.n)%1+1)%1}
 mat(i,t){const o=this.o,a=this.ang(i,t)*Math.PI*2;const sw=Math.sin(t*.9+i*1.7)*.012;const m=new M4().makeRotationX(sw);m.setPosition(o.c[0],o.c[1]+Math.sin(a)*o.r,o.c[2]+Math.cos(a)*o.r);return m}
 // 近い あき席
 free(s,used){for(const k of[0,2,1,3]){const n=(s&~3)+k;if(!used(n))return n}}
 // 下から 何割 進んだか（0〜1）
 prog(i,t){return(this.ang(i,t)+.25)%1}
 low(t){let b=0,d=9;for(let i=0;i<this.o.n;i++){const q=this.prog(i,t),e=Math.min(q,1-q);if(e<d){d=e;b=i}}return b}
 seatOf(s){const i=s>>2,k=s&3;const z=k<2?.60:-.60,x=k%2?-.40:.40;const m=this.mat(i,this.t).multiply(mv(x,-2.815,z,k<2?Math.PI:0));return{m,y:.47,pos:new V3().setFromMatrixPosition(m),G:[0,0]}}
}
// コースター：時刻表 st（出発からの .05秒ごとの 進んだ長さ）
export class Coaster{
 constructor(A,o){this.A=A;this.o=o;this.N=o.C.length/3;const w=A.W;this.t0=-1e9;this.cars=Array.from({length:o.n},(_,i)=>w.mk(i?'car':'car0',{tint:'#b93a2c'}));this.bar=Array.from({length:o.n*4},()=>w.mk('bar',{sh:0}));this.dur=(o.st.length-1)*.05;this.ng=o.G.length/this.N;
  // つかまれ！の 所：横や たての 力が 強い所を 出発からの 秒で
  this.Z=[];let on=0;for(let e=8;e<this.dur-6;e+=.1){const g=this.g(e+1.),k=g[1]>2.5||Math.abs(g[0])>.75;if(k&&!on&&(!this.Z.length||e-this.Z[this.Z.length-1][1]>5)){this.Z.push([e,e+1.9]);on=1}else if(!k)on=0}this.op=1}
 at(a,s,out){const N=this.N,L=this.o.L;s=((s%L)+L)%L;const f=s/this.o.ds,i=Math.floor(f)%N,j=(i+1)%N,k=f-Math.floor(f);return out.set(a[i*3]*(1-k)+a[j*3]*k,a[i*3+1]*(1-k)+a[j*3+1]*k,a[i*3+2]*(1-k)+a[j*3+2]*k)}
 s(e){const st=this.o.st;if(e<=0)return st[0];const f=e/.05,i=Math.floor(f);if(i>=st.length-1)return st[0];return st[i]+(st[i+1]-st[i])*(f-i)}
 v(e){if(e<=.05||e>=this.dur-.1)return 0;return Math.max(0,(this.s(e+.05)-this.s(e-.05))/.1)}
 g(e){const s=this.s(e),n=this.ng,i=Math.floor((((s%this.o.L)+this.o.L)%this.o.L)/this.o.ds)%this.N;return n>=2?[this.o.G[i*n],this.o.G[i*n+2]]:[0,this.o.G[i]]}
 frame(s,m){const o=this.o,p=this.at(o.C,s,new V3),t=this.at(o.T,s,new V3).normalize(),u=this.at(o.U,s,new V3);const r=new V3().crossVectors(u,t).normalize();u.crossVectors(t,r);return (m||new M4).makeBasis(r,u,t).setPosition(p)}
 car(k,e){return this.frame(this.s(e)+(2-k)*this.o.pitch)}
 free(s,used){for(let d=1;d<20;d++)for(const n of[s^1,s+d,s-d])if(n>=0&&n<this.o.n*4&&!used(n))return n}
 get e(){return this.t-this.t0}
 get on(){return this.e>0&&this.e<this.dur}
 // いつ 出発させるか（これから 7秒後）
 go(t0){if(t0>this.t0+this.dur-1)this.t0=t0}
 tick(t){this.t=t;const W=this.A.W,o=this.o,e=this.e,on=this.on;const pre=e<0?cl((e+2.2)/1.2):0;const op=on?cl((e-this.dur+1.6)/1.2):1-pre;this.op=op;for(let k=0;k<o.n;k++){const m=this.car(k,on?e:0);if(on){const v=this.v(e);m.multiply(new M4().makeTranslation(Math.sin(t*37+k)*.0016*v*.1,Math.sin(t*53+k*2)*.0022*v*.1,0))}W.set(this.cars[k],m);this.cm=this.cm||[];this.cm[k]=m;for(let j=0;j<4;j++){const p=o.seat[j],b=new M4().makeRotationX(op*1.25);b.setPosition(p[0],.62,p[2]+.52);W.set(this.bar[k*4+j],new M4().multiplyMatrices(m,b))}}}
 seatOf(s,av){const k=s>>2,p=this.o.seat[s&3];const m=this.cm[k].clone().multiply(mv(p[0],p[1]-.44,p[2]));const g=this.on?this.g(this.e):[0,1];const P=SIT(av.p.t,.44);P.HL=[.10,1.10,.27];P.HR=[-.10,1.10,.27];P.g=[.85,.85];P.FL[2]=P.FR[2]=.30;P.FL[1]=P.FR[1]=.10;return{m,y:.44,P,pos:new V3().setFromMatrixPosition(m),G:[g[0],g[1]-1]}}
}
