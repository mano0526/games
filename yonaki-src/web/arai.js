// 洗い場：よごれた丼の 山・泡・蛇口の水・洗った丼の 水切りかご。だれが 洗っても（自分・友だち・アルバイト）同じ所を 見れば 分かる
import {T} from './gfx.js';import * as G from './glsl.js';import {KB} from './geo.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const Z=-1.95-KB;export const WASH=V(-1.655,.955,Z+.02);                             // 洗う 場所
const SP=V(-1.63,1.125,Z-.07),FL=.614,PILE=[V(-1.80,.628,Z+.055),V(-1.815,.628,Z-.145)],RK=[V(-1.405,.872,Z-.115),V(-1.405,.872,Z+.105)],TOPN=5;
const pile=i=>{const k=i%2,j=i>>1;return PILE[k].clone().add(V(Math.sin(i*2.3)*.006,j*.031,Math.cos(i*1.7)*.006))},rack=i=>{const k=i%2,j=i>>1;return RK[k].clone().add(V(Math.sin(i*3.1)*.003,.066+j*.030,Math.cos(i*2.1)*.003))};
const WAT=/*glsl*/`layout(location=0) out vec4 o0;in vec3 vP,vN,vL;in vec2 vUv;`+G.COMMON+/*glsl*/`uniform float uA;void main(){float n=fbm(vec2(vUv.x*9.,vP.y*26.+uT*15.));float e=pow(abs(sin(vUv.x*6.2832+n*2.)),3.);float a=uA*(.16+.42*e*n+.12*n);o0=vec4(vec3(.80,.86,.90)*a*.9,a);}`;
function merge(L){let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Uint8Array(n*4).fill(255),I=new Uint32Array(m);let a=0,b=0;for(const g of L){P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);U.set(g.attributes.uv.array,a*2);for(let i=0;i<g.index.count;i++)I[b+i]=g.index.array[i]+a;a+=g.attributes.position.count;b+=g.index.count}const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(P,3));h.setAttribute('normal',new T.BufferAttribute(N,3));h.setAttribute('uv',new T.BufferAttribute(U,2));h.setAttribute('color',new T.BufferAttribute(C,4,true));h.setIndex(new T.BufferAttribute(I,1));h.computeBoundingSphere();return h}
const idx=g=>{if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return g};
const rod=(a,b,r)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length(),7,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
export class Arai{
 constructor(g,kit,B){Object.assign(this,{g,kit,B});this.D=[];this.C=[];this.fl=[];this.on=0;this.wt=0;this.fo=0;this.last=null;const mt=n=>g.mat('i_'+n,'dy','item');
  // 水切りかご：流しの 右半分に わたす
  const L=[],x0=-1.527,x1=-1.283,z0=Z-.262,z1=Z+.252,y=.868;for(const q of[y,y+.05]){L.push(rod(V(x0,q,z0),V(x1,q,z0),.0026),rod(V(x0,q,z1),V(x1,q,z1),.0026),rod(V(x0,q,z0),V(x0,q,z1),.0026),rod(V(x1,q,z0),V(x1,q,z1),.0026))}for(const x of[x0,x1])for(const z of[z0,(z0+z1)/2,z1])L.push(rod(V(x,y-.022,z),V(x,y+.05,z),.0026));for(let i=1;i<12;i++)L.push(rod(V(x0,y,z0+(z1-z0)*i/12),V(x1,y,z0+(z1-z0)*i/12),.0016));
  this.rk=new T.Mesh(merge(L),mt('f_chrome'));this.rk.userData.cast=true;g.dy.add(this.rk);
  // 泡：流しの底に うく 山と、丼に つく分
  const foam=(n,s,rx,rz,h,R0)=>{const r=rnd(s),B=[];for(let i=0;i<n;i++){const a=r()*6.283,q=Math.sqrt(r());B.push([Math.cos(a)*q,Math.sin(a)*q,R0*(.4+r()*r()*.9),(1-q*q)*h*r()])}const N=56,gm=new T.PlaneGeometry(2,2,N,N);gm.rotateX(-Math.PI/2);const p=gm.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const m=Math.max(Math.abs(x),Math.abs(z)),l=Math.hypot(x,z);if(l>1e-5){const k=m/l;x*=k;z*=k}const X=x*rx,Z_=z*rz;let y=0;/* 丸い粒を なめらかに つないだ 高さ */for(const b of B){const dx=X-b[0]*rx,dz=Z_-b[1]*rz,d=dx*dx+dz*dz,R=b[2];if(d<R*R*2.2)y=Math.max(y,b[3]+R*(Math.sqrt(Math.max(0,1-d/(R*R*2.2))))*1.1)}p.setXYZ(i,X,y*(1-Math.pow(m,6))-.004,Z_)}gm.computeVertexNormals();gm.setAttribute('color',new T.BufferAttribute(new Uint8Array(p.count*4).fill(255),4,true));const m=new T.Mesh(gm,mt('foam'));m.visible=false;g.dy.add(m);return m};
  this.f0=foam(420,7,.30,.262,.05,.022);this.f0.position.set(-1.63,FL+.012,Z+.02);this.f1=foam(70,21,.070,.070,.028,.013);
  this.sg=new T.Mesh(idx(new T.BoxGeometry(.074,.026,.05)),mt('yl'));{const n=this.sg.geometry.attributes.position.count;this.sg.geometry.setAttribute('color',new T.BufferAttribute(new Uint8Array(n*4).fill(255),4,true))}this.sg.position.set(-1.50,.905,Z+.215);this.sg.userData.cast=true;g.dy.add(this.sg);
  const wg=new T.CylinderGeometry(.0085,.0065,1,12,1,true);wg.translate(0,-.5,0);this.w=new T.Mesh(wg,g.shader({},{uA:{value:0}},{fs:WAT,side:T.DoubleSide,m:{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}}));this.w.position.copy(SP);this.w.visible=false;g.tr.add(this.w)}
 mk(i,d){const v=new this.B(this.g,['shoyu','miso','shio','tonkotsu'][i%4],{seed:i*2.1});v.empty(d?.05:0);if(!d){v.lv=0;v.noodle(null)}return v}
 // 自分が 洗っている 間、毎コマ よばれる（u：1つの丼の どこまで 進んだか 0〜1）
 me(u){this.u=u;this.hold=.12}
 // だれかが 1つ 洗い終えた
 done(){const g=this.g;this.wt=Math.max(this.wt,.55);const v=this.cur||this.mk(this.n_=(this.n_||0)+1,0);v.lv=0;v.noodle?.(null);const a=this.cur?v.o.position.clone():WASH.clone();this.cur=null;this.fl.push({v,a,t:0,q:v.o.quaternion.clone()});if(this.fl.length>6){this.fl.shift().v.dispose()}}
 tick(dt,S){const g=this.g,pf=this.kit.pf,s=S.s;const D=S.dirty,cN=Math.max(0,Math.min(TOPN*2,S.clean()));
  if(this.last!==null&&D<this.last&&D>=0&&this.last-D<4)for(let i=0;i<this.last-D;i++)this.done();this.last=D;
  this.hold=(this.hold||0)-dt;const me=this.hold>0;const nd=Math.max(0,Math.min(12,D-(me?1:0)));
  while(this.D.length<nd)this.D.push(this.mk(this.D.length+(this.k_=(this.k_||0)+1),1));while(this.D.length>nd)this.D.pop().dispose();this.D.forEach((v,i)=>{v.o.position.copy(pile(i));v.o.rotation.set(Math.sin(i*4.1)*.05,i*1.9,Math.cos(i*2.7)*.05);v.o.visible=true;v.tick(dt)});
  const rN=Math.max(0,cN-this.fl.length);while(this.C.length<rN)this.C.push(this.mk(this.C.length*3+1,0));while(this.C.length>rN)this.C.pop().dispose();this.C.forEach((v,i)=>{v.o.position.copy(rack(i));v.o.rotation.set(Math.PI,i*1.3,0);v.o.visible=true;v.tick(dt)});
  // 手の中の 1つ：持ち上げる → 泡で こする → 蛇口で すすぐ
  if(me&&D>0){const u=this.u,v=this.cur??=this.mk(this.n_=(this.n_||0)+1,1);const up=ss(0,.16,u),rs=ss(.62,.76,u);const p=pile(Math.max(0,nd)).lerp(WASH,up).lerp(V(SP.x+.005,.93,SP.z+.035),rs);v.o.position.copy(p);v.o.rotation.set(.50*up-.16*rs,0,.10*up);v.o.rotateY(u*7);v.lv=.04*(1-ss(.2,.6,u));v.o.visible=true;v.tick(dt);this.wt=Math.max(this.wt,u>.58?.12:0);
   const f=ss(.14,.4,u)*(1-ss(.70,.88,u));this.f1.visible=f>.03;this.f1.position.copy(p).add(V(0,.030,.004));this.f1.scale.setScalar(.35+f);this.f1.rotation.set(.45,g.time*3,0);if(u<.62&&Math.random()<dt*26)pf.drop(p.clone().add(V((Math.random()-.5)*.1,.06,(Math.random()-.5)*.08)),V((Math.random()-.5)*.5,.5+Math.random()*.5,.2+Math.random()*.3),[.92,.95,.97],.0026)}else{if(this.cur){this.cur.dispose();this.cur=null}this.f1.visible=false}
  // 泡は 洗いはじめると ふえ、水だけが のこると へる
  const w=me||this.wt>0;this.fo+=((w?1:D>0?.45:0)-this.fo)*Math.min(1,dt*(w?2.2:.35));this.f0.visible=this.fo>.04;this.f0.scale.set(.5+.5*this.fo,this.fo*1.25,.5+.5*this.fo);
  // 蛇口
  this.wt-=dt;this.wo=(this.wo||0)+((this.wt>0?1:0)-(this.wo||0))*Math.min(1,dt*16);this.w.visible=this.wo>.03;if(this.w.visible){const to=me&&this.cur?this.cur.o.position.y+.03:FL+.03;this.w.scale.set(1,SP.y-to,1);this.w.material.uniforms.uA.value=this.wo;for(let i=0;i<2;i++)if(Math.random()<dt*55)pf.drop(V(SP.x+(Math.random()-.5)*.03,to+.01,SP.z+(Math.random()-.5)*.03),V((Math.random()-.5)*.8,.25+Math.random()*.5,(Math.random()-.5)*.8),[.78,.85,.9],.0022)}
  // 洗えた丼は かごへ とんで ふせる
  for(let i=this.fl.length;i--;){const q=this.fl[i];q.t+=dt/.34;const k=ss(0,1,q.t),b=rack(Math.min(TOPN*2-1,this.C.length+i));q.v.o.position.lerpVectors(q.a,b,k);q.v.o.position.y+=Math.sin(k*3.1416)*.10;q.v.o.quaternion.copy(q.q).slerp(new T.Quaternion().setFromEuler(new T.Euler(Math.PI,1.3*i,0)),k);q.v.o.visible=true;q.v.tick(dt);if(q.t>=1){q.v.dispose();this.fl.splice(i,1);this.kit.ondry&&this.kit.ondry(b,D)}}}
}
