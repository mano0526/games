// 商店街の 見た目：開いた店の シャッター・中の 部屋（描いた絵を 箱に 投影）・店先の 物・提灯。決まりは machi.js
import {T,G} from './gfx.js';import {HD} from './geo.js';import {V,cl,ss} from './kitchen.js';import {ST,list,done,fest} from './machi.js';
// i＝シェーダーの 番号（0〜4 向かい、5〜8 ならび） x＝まん中 c＝灯りの色 s＝看板の 番号 d＝奥行き p＝店先の物 [名, 左右, 前へ, 向き]
const W='s_sashw',A='s_sash';
export const SH={denk:{i:0,x:-9,c:[.82,.92,1.05],s:3,w:A,p:[['s_st_denk',-1.62,.72,.15]]},niku:{i:1,x:-4.4,c:[1.15,.90,.74],s:0,w:A,p:[['s_nobo',1.72,.62,-.25]]},snack:{i:2,x:.2,c:[1,.40,.52],s:4,w:W,p:[['s_st_snack',.95,.62,-.2]]},toko:{i:3,x:4.8,c:[1.05,.94,.82],s:2,w:A,p:[['s_st_toko',1.55,.75,-.15],['s_poleo',-2.12,.16,0,1.05]]},juku:{i:4,x:9.4,c:[1.05,.95,.80],s:6,w:W,p:[['s_st_juku',-1.5,.75,.2]]},
 luna:{i:5,x:-9.85,c:[1,.66,.38],s:1,w:W,p:[['s_st_luna',1.45,.70,.2]]},futon:{i:6,x:-5.25,c:[1.05,.80,.55],s:5,w:W,p:[['s_st_futon',-1.55,.72,-.2]]},yaku:{i:7,x:5.25,c:[.88,1.05,.94],s:7,w:A,p:[['s_st_yaku',1.5,.72,-.2]]},hana:{i:8,x:9.85,c:[1.08,.88,.68],s:-1,w:W,p:[['s_buck',-1.2,.72,.1],['s_buck',1.25,.66,2.6],['s_hsign',0,0,0]]}};
const LX=[...Array(13)].map((_,i)=>-11.4+i*1.9);
export class Street{
 constructor(g,au){Object.assign(this,{g,au});this.o={};this.k={};if(!/nofar/.test(location.search))this.far()}
 // 1軒ぶんを 組み立てる
 build(k){const g=this.g,q=SH[k],far=q.i<5,s=far?-1:1,z=(far?8.23:3.39)+HD,R=g.J.rm?.[k]||{d:2.5,px:[]},B=[];const O=new T.Group();
  const P=[],N=[],I=[],quad=(a,b,c,d,n)=>{const i=P.length/3;for(const v of[a,b,c,d]){P.push(q.x+v[0]*s,v[1],z-v[2]*s);N.push(n[0]*s,n[1],-n[2]*s)}I.push(i,i+1,i+2,i,i+2,i+3)};
  const D=R.d,w=2.25,h=2.42,b=-.055;quad([-w,b,D],[w,b,D],[w,h+.18,D],[-w,h+.18,D],[0,0,-1]);quad([-w,b,-.02],[w,b,-.02],[w,b,D],[-w,b,D],[0,1,0]);quad([-w,h+.18,0],[w,h+.18,0],[w,h+.18,D],[-w,h+.18,D],[0,-1,0]);for(const e of[-1,1])quad([e*w,b,0],[e*w,b,D],[e*w,h+.18,D],[e*w,h+.18,0],[-e,0,0]);
  for(const [x0,y0,z0,x1,y1,z1] of R.px){quad([x0,z0+b,y0],[x1,z0+b,y0],[x1,z1,y0],[x0,z1,y0],[0,0,-1]);quad([x0,z1,y0],[x1,z1,y0],[x1,z1,y1],[x0,z1,y1],[0,1,0]);for(const [x,e]of[[x0,-1],[x1,1]])quad([x,z0+b,y0],[x,z0+b,y1],[x,z1,y1],[x,z1,y0],[e,0,0])}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('normal',new T.Float32BufferAttribute(N,3));ge.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));ge.setIndex(I);
  const m=g.shader({},{tR:{value:g.tex('rm_'+k,{rep:0,sm:1,srgb:0})},uC:{value:new T.Vector3(q.x,z,s)},uG:{value:0}},{fs:G.FS_RM,side:T.DoubleSide});const M=new T.Mesh(ge,m);O.add(M);
  const put=(n,x,f,r,y=-.012)=>{const e=g.item(n);e.position.set(q.x+x*s,y,z+(f+.03)*s);e.rotation.y=(far?Math.PI:0)+r;O.add(e);return e};
  put(q.w,0,-.06,0,0);for(const [n,x,f,r,y] of q.p)put(n,x,f,r,n==='s_hsign'?0:y);
  if(k==='toko'){this.pole=put('s_polei',-2.12,.16,0,1.05)}
  const X=[];O.updateMatrixWorld(true);O.traverse(o=>o.userData.tr&&X.push(o));for(const o of X){o.removeFromParent();o.matrixAutoUpdate=false;o.matrix.copy(o.matrixWorld);o.renderOrder=2;g.tr.add(o)}g.dy.add(O);return this.o[k]={O,X,m,q,v:0}}
 // 通りの つづき：つきあたりの 壁に、おなじ 通りを 見通した 絵を はる
 far(){const g=this.g;for(const s of[1,-1]){const x=s*13.06,P=[x,-.06,2.2+HD,x,-.06,9.4+HD,x,6.6,9.4+HD,x,6.6,2.2+HD],n=new Float32Array(12);for(let i=0;i<4;i++)n[i*3]=-s;const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('normal',new T.BufferAttribute(n,3));ge.setAttribute('uv',new T.Float32BufferAttribute(s>0?[-.25,1,1.25,1,1.25,-.1,-.25,-.1]:[1.25,1,-.25,1,-.25,-.1,1.25,-.1],2));ge.setIndex([0,1,2,0,2,3]);const m=g.shader({},{tA:{value:g.tex('far0',{rep:0,sm:1})},tB:{value:g.tex('far1',{rep:0,sm:1})}},{fs:G.FS_FAR,side:T.DoubleSide});const q=new T.Mesh(ge,m);g.st.add(q)}}
 lan(){const g=this.g,O=new T.Group();for(const [z,y,f] of[[5.9+HD,4.05,0],[4.7+HD,4.35,1]]){const R=new T.Group();const w=g.item('s_wire');w.position.set(0,y,z);R.add(w);for(const [i,x] of LX.entries()){const e=g.item('s_chou');e.position.set(x+(f?.95:0),y,z);e.rotation.y=i*1.7;R.add(e)}R.userData.f=f;O.add(R)}g.dy.add(O);return this.o.chou={O,v:0}}
 // いまの 店の ようすに 合わせる
 sync(s,day){const L=list(s);for(const k in this.o)if(!L.includes(k)){this.g.dy.remove(this.o[k].O);for(const x of this.o[k].X||[])this.g.tr.remove(x);delete this.o[k];if(k==='toko')this.pole=null}for(const k of L)if(!this.o[k]){if(k==='chou')this.lan();else if(SH[k])this.build(k);if(!(this.cut&&this.cut.k===k))this.o[k].v=1}
  if(this.o.chou)for(const r of this.o.chou.O.children)if(r.userData.f)r.visible=fest(s);const b=!L.includes('snack');if(b!==this.bx){this.bx=b;for(const n in this.g.part)for(const o of this.g.part[n]){if(!/trashbag|cardboard/.test(o.userData.m))continue;o.geometry.boundingBox||o.geometry.computeBoundingBox();const c=o.geometry.boundingBox.getCenter(V()).applyMatrix4(o.matrix);if(c.z>7.4+HD&&Math.abs(c.x)<1.2)o.visible=b}}}
 tick(dt,s,cam){const n=list(s).length+(fest(s)?100:0)+(this.g.U.uDay.value?1000:0);if(n!==this.n){this.n=n;this.sync(s)}const U=this.g.U,dk=U.uDay.value?.30:1;let any=0;const Q=U.uMs.value,t=this.g.time;for(const q of Q)q.set(0,0,0,0);
  for(const k in this.o){const o=this.o[k];if(k==='chou'){const v=o.v*(U.uDay.value?.12:1);any=1;Q[9].set(1.5*v,.70*v,.32*v,1);if(fest(s))Q[9].multiplyScalar(1.7);for(const r of o.O.children)for(const [i,e]of r.children.entries())if(i)e.rotation.z=Math.sin(t*1.1+i*1.9)*.035;continue}
   any=1;const q=o.q,e=o.v,f=o.lt??1,a=e*f*LS*dk;Q[q.i].set(q.c[0]*a,q.c[1]*a,q.c[2]*a,Math.max(e,.001));o.m.uniforms.uG.value=RG*(.04+.96*f)*(U.uDay.value?.8:1)}
  U.uMo.value=any;for(const key in this.g.M){const m=/^sign(\d)\|/.exec(key);if(m){const k=Object.keys(SH).find(k=>SH[k].s===+m[1]),o=this.o[k];this.g.M[key].uniforms.uSg.value=o?o.v*(o.lt??1)*(U.uDay.value?.1:.55):0}}
  if(this.pole)this.pole.rotation.y-=dt*1.5;const c=this.cut;if(c)this.show(dt,c)}
 // 開く 場面：がらがらと 上がり、灯りが またたいて つく
 open(k,G,hud){if(k==='chou'){this.cut={k,t:0,d:6.2,hud,G};G.cut={p:V(-6.8,1.62,5.1+HD),l:V(1.5,3.15,6.1+HD),t:0,d:6.2,k:'machi'}}else{const q=SH[k],far=q.i<5;this.cut={k,t:0,d:7,hud,G};const x=q.x+({denk:2.4,niku:-2.6,snack:1.2,toko:2.6,juku:-2.4,luna:-2.3,futon:1,yaku:-1,hana:2.4})[k];G.cut=far?{p:V(x,1.62,4.15+HD),l:V(q.x,1.50,8.3+HD),t:0,d:7,k:'machi'}:{p:V(x,1.62,7.55+HD),l:V(q.x,1.50,3.3+HD),t:0,d:7,k:'machi'}}this.n=-1}
 show(dt,c){const o=this.o[c.k];if(!o)return;c.t+=dt;const t=c.t;if(!c.G.cut){o.v=1;o.lt=1;this.cut=null;c.hud.lit(0);return}
  if(c.k==='chou'){o.v=t<.9?0:t<1.05?.8:t<1.2?.15:t<1.5?.9:1;if(t>.9&&!c.a){c.a=1;this.au.play('swd')}if(t>1.5&&!c.b){c.b=1;c.hud.lit(c.k);this.au.play('big')}return}
  o.v=ss(.7,3.1,t);o.lt=t<2.2?.0:t<2.3?.7:t<2.45?.1:t<2.55?.8:t<2.7?.3:1;if(t>.7&&t<3.05){c.q=(c.q||0)+dt;if(c.q>.085){c.q=0;this.au.play('shut',V(o.q.x,1.2,(o.q.i<5?8.2:3.4)+HD))}}if(t>2.2&&!c.a){c.a=1;this.au.play('swd')}if(t>3.2&&!c.b){c.b=1;c.hud.lit(c.k);this.au.play('big')}}
}
const LS=1.,RG=1.6;
