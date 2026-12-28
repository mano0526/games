// 荷車の 見た目（mode 'push'）：木の 台・鉄の わく・4つの 車輪・木箱と ドラム缶・角の 灯り。地面には 道の 点線と、両はしの ゴールの 線
// 灯りの 色＝いま 押している 組（だれも いない・取り合いは 黄色）。遠くからでも ようすが 分かる
import * as T from 'three';import {gunMat} from './rig.js';import {pack,Mb} from './gear.js';import {CT} from './push.js';
const M4=()=>new T.Matrix4(),at=(x,y,z,rx=0,ry=0,rz=0)=>M4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z),PI=Math.PI;
export class CartView{
 constructor(g){this.g=g;this.o=null;this.wh=[];this.L=[]}
 rm(){if(!this.o)return;this.o.removeFromParent();this.sh.removeFromParent();for(const m of this.L){m.removeFromParent();m.geometry.dispose()}this.L=[];this.o=null;this.c=null}
 mk(c,fx){fx.clearWay(c.P,1.25);const g=this.g,o=this.o=new T.Group(),sh=this.sh=new T.Group();this.c=c;this.wh=[];const F={o:[0,0],t:[1,0],n:[0,1]};
  const put=(geo,mat,par=o,sp=sh)=>{g.bs(geo);const m=new T.Mesh(geo,mat);m.frustumCulled=false;par.add(m);const q=new T.Mesh(geo,g.dpm);q.frustumCulled=false;sp.add(q);return m};
  const wd=new Mb,pt=new Mb;const w0=[.50,.40,.29],r=i=>{const x=Math.sin(i*78.233)*43758.5453;return x-Math.floor(x)};
  // 台：わくと 板
  const gr=[.17,.27,.23];pt.box(F,-.60,-.52,.30,.41,-.84,.84,gr);pt.box(F,.52,.60,.30,.41,-.84,.84,gr);for(const v of[-.84,-.30,.24,.76])pt.box(F,-.52,.52,.31,.40,v,v+.08,gr);
  for(let i=0;i<8;i++){const t=.8+r(i)*.35;wd.box(F,-.60,.60,.415,.452+r(i+9)*.004,-.84+i*.21+.004,-.84+i*.21+.205,w0.map(v=>v*t),.006,.8,r(i+3)*5)}
  // 木箱：角の わくと はすかいの 板
  const crate=(u0,u1,y,h,v0,v1,k)=>{const c=w0.map(v=>v*(1.05+r(k)*.3)),d=c.map(v=>v*.78);wd.box(F,u0+.02,u1-.02,y,y+h,v0+.02,v1-.02,c,.004,.9,r(k+2)*6);for(const u of[u0,u1-.07])for(const v of[v0,v1-.07])wd.box(F,u,u+.07,y,y+h+.004,v,v+.07,d,.006,.9,r(k+4)*6);for(const yy of[y+.01,y+h-.07]){wd.box(F,u0+.07,u1-.07,yy,yy+.06,v0,v0+.02,d,.005,.9);wd.box(F,u0+.07,u1-.07,yy,yy+.06,v1-.02,v1,d,.005,.9);wd.box(F,u0,u0+.02,yy,yy+.06,v0+.07,v1-.07,d,.005,.9);wd.box(F,u1-.02,u1,yy,yy+.06,v0+.07,v1-.07,d,.005,.9)}};
  crate(-.56,.10,.456,.56,-.80,-.10,1);crate(-.50,-.06,1.02,.22,-.70,-.26,5);crate(-.10,.56,.456,.40,.16,.80,8);
  // 帯鉄の 箱
  pt.box(F,.16,.56,.456,.80,-.78,-.32,[.30,.33,.20],.014);pt.box(F,.14,.58,.60,.645,-.80,-.30,[.16,.17,.12],.006);
  put(wd.geo(),g.wmat('plank','pv',true));put(pt.geo(),g.wmat('paint','pv',true));
  // 鉄の 部品：押し手・車軸・ドラム缶・灯りの 柱
  const S=[],B=[];for(const v of[-1,1]){for(const u of[-.5,.5])S.push([new T.CylinderGeometry(.019,.019,.72,12),at(u,.74,v*.86)]);S.push([new T.CylinderGeometry(.022,.022,1.06,12),at(0,1.10,v*.86,0,0,PI/2)]);B.push([new T.CylinderGeometry(.028,.028,.5,12),at(0,1.10,v*.86,0,0,PI/2)]);S.push([new T.CylinderGeometry(.024,.024,1.22,12),at(0,.21,v*.52,0,0,PI/2)]);for(const u of[-.46,.46])B.push([new T.BoxGeometry(.07,.14,.10),at(u,.26,v*.52)])}
  for(const [x,z] of[[-.34,.12],[-.34,.56]]){B.push([new T.CylinderGeometry(.185,.185,.56,28),at(x,.735,z)]);for(const y of[.47,.64,.82,1.0])S.push([new T.TorusGeometry(.187,.011,8,30),at(x,y,z,PI/2)])}
  for(const [x,z] of[[-.57,-.81],[.57,-.81],[-.57,.81],[.57,.81]])S.push([new T.CylinderGeometry(.013,.013,.62,10),at(x,.76,z)]);
  put(pack(S),gunMat(g,'ar','steel',false));put(pack(B),gunMat(g,'ar','blk',false));
  // 車輪（回る）
  const ty=pack([[new T.TorusGeometry(.165,.042,12,30),at(0,0,0,0,PI/2)],[new T.CylinderGeometry(.045,.045,.13,16),at(0,0,0,0,0,PI/2)]]),sp=pack([0,1,2,3,4,5].map(i=>[new T.BoxGeometry(.03,.31,.028),at(0,0,0,i*PI/6)]));
  for(const x of[-.56,.56])for(const z of[-.52,.52]){const w=new T.Group(),s=new T.Group();w.position.set(x,.207,z);s.position.copy(w.position);put(ty,gunMat(g,'ar','blk',false),w,s);put(sp,gunMat(g,'ar','steel',false),w,s);o.add(w);sh.add(s);this.wh.push(w,s)}
  // 角の 灯り：色を かえるので 材質は 1つだけ 写す
  const lp=pack([[-.57,-.81],[.57,-.81],[-.57,.81],[.57,.81]].map(([x,z])=>[new T.CylinderGeometry(.036,.042,.085,14),at(x,1.11,z)])),sm=gunMat(g,'ar','dot',false),su=sm.uniforms;sm.uniforms={};const dm=sm.clone();sm.uniforms=su;dm.uniforms={};for(const k in su){const s=su[k];dm.uniforms[k]=s.value&&s.value.isVector3&&k==='uCo'?{value:s.value.clone()}:s}this.dm=dm;put(lp,dm);
  // 地面：道の 点線と、両はしの ゴール（しま もよう）
  const ln=new Mb,wt=[.80,.79,.74],flat=(s,l,w,col,u=0)=>{const q=c.at(s),k=Math.hypot(q.dx,q.dz)||1,E={o:[q.x,q.z],t:[q.dz/k,-q.dx/k],n:[q.dx/k,q.dz/k]};ln.box(E,u-w/2,u+w/2,q.y+.004,q.y+.016,-l/2,l/2,col,.003,.7,s)};
  for(let s=-c.L+1;s<=c.L-1;s+=1.1)flat(s,.52,.11,wt);this.go=[];
  for(const e of[-1,1]){const col=(e*c.f>0)?[.66,.13,.07]:[.10,.30,.52];for(let i=-4;i<=4;i++)flat(e*(c.L-.05),.42,.32,i&1?wt:col,i*.33)}
  {const e=ln.geo();g.bs(e);const m=g.add(e,g.wmat('paint','pv',true),g.st,null);this.L.push(m)}
  g.st.add(o);g.shD.add(sh);g.bakeLights&&(g.re=1)}
 step(c,dt,t,fx,col){if(!c){this.rm();return}if(this.c!==c||this.f!==c.f){this.rm();this.f=c.f;this.mk(c,fx)}const q=c.q,y=Math.atan2(q.dx,q.dz),mv=c.s-(this.s0??c.s);this.s0=c.s;this.r=(this.r||0)+(Math.abs(mv)<1?mv:0)/.207;for(const o of[this.o,this.sh]){o.position.set(q.x,q.y+(c.v?Math.sin(t*23)*.0022:0),q.z);o.rotation.set(0,y,0)}for(const w of this.wh)w.rotation.x=this.r;
  const k=c.con?.55+.45*Math.sign(Math.sin(t*14)):1,C=c.con||c.pu<0?[1,.62,.16]:col(c.pu),u=this.dm.uniforms,n=u.uCo;n.value.set(C[0],C[1],C[2]).multiplyScalar(k);
  if(dt>0)fx.light(new T.Vector3(q.x,q.y+1.35,q.z),new T.Vector3(C[0],C[1],C[2]).multiplyScalar(.5*k),3.6,.09);
  if(c.v&&dt>0&&Math.random()<dt*7)fx.add(3,new T.Vector3(q.x+(Math.random()-.5),q.y+.05,q.z+(Math.random()-.5)),new T.Vector3((Math.random()-.5)*.4,.2,(Math.random()-.5)*.4),{l:.7,s0:.06,st:0,s1:.3,a:.16,dr:3,c:[.42,.39,.34]})}
}
