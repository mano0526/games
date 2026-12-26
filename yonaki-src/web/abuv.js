// あぶりの バーナーの 形と 火
import {T} from './gfx.js';import * as GL from './glsl.js';const V=(x,y,z)=>new T.Vector3(x,y,z);
export const TORCH=V(.572,.876,-.135);
const FL=/*glsl*/`layout(location=0) out vec4 o0;in vec2 vUv;in vec3 vP;uniform float uH;
float h1(float n){return fract(sin(n)*43758.5453);}
void main(){if(fragZ()>sceneZ()+.004)discard;float y=vUv.y,x=(vUv.x-.5)*2.;float fl=.93+.05*sin(uT*61.)+.04*sin(uT*97.+y*9.);y/=fl;if(y>1.)discard;x+=.05*y*sin(uT*47.-y*13.);
 float w=mix(.16,.50,smoothstep(0.,.45,y))*(1.-smoothstep(.45,1.,y)*.72);float b=smoothstep(w,w*.25,abs(x))*smoothstep(1.,.55,y);
 float cw=.15*(1.-y/.34),co=y<.34?smoothstep(cw,cw*.4,abs(x)):0.;
 vec3 k=mix(vec3(.06,.20,1.35),vec3(.26,.36,1.15),smoothstep(.4,.9,y));k=mix(k,vec3(2.4,.85,.22),smoothstep(.62,.95,y)*.85);
 o0=vec4((k*b*.85+vec3(.65,1.15,2.3)*co)*uH,0.);}`;
export class Torch{
 constructor(g){this.g=g;const o=this.o=new T.Group();const M=(n,tint,ro,me=0)=>{g.J.mat[n]??={tint,ro:[1,ro],me,dirt:.12,dc:[.06,.04,.025],wear:.25,wc:me?[.6,.58,.55]:[.5,.46,.42]};return g.mat(n,'dy','item')};
  const red=M('i_ab_r',[.42,.035,.022],.30),wh=M('i_ab_w',[.72,.68,.58],.36),bk=M('i_ab_k',[.022,.021,.021],.46),st=M('i_ab_s',[.62,.60,.57],.24,1),br=M('i_ab_b',[.60,.40,.16],.28,1);
  const add=(G,m,p,r)=>{const n=G.attributes.position.count,c=new Uint8Array(n*4).fill(255);G.setAttribute('color',new T.BufferAttribute(c,4,true));const q=new T.Mesh(G,m);if(p)q.position.set(...p);if(r)q.rotation.set(...r);q.userData.cast=true;q.onBeforeRender=(a,b,c_,d,mt)=>{if(mt.uniforms.uSoup){mt.uniforms.uSoup.value.w=0;mt.uniformsNeedUpdate=true}};o.add(q);return q},L=(P,s=40)=>new T.LatheGeometry(P.map(q=>new T.Vector2(...q)),s);
  // 缶：底の まき締め → 胴（赤・白い帯・赤）→ 肩 → 口金
  add(L([[0,.004],[.026,.004],[.031,.0005],[.0338,.001],[.0342,.004],[.0332,.0065]]),st);
  add(L([[.0332,.0065],[.0332,.036]]),red);add(L([[.03325,.036],[.03325,.066]]),wh);add(L([[.0332,.066],[.0332,.092]]),red);add(L([[.03328,.048],[.0334,.0485],[.0334,.0535],[.03328,.054]]),red);
  add(L([[.0332,.092],[.0342,.093],[.0342,.0955],[.0325,.098],[.026,.105],[.018,.1095],[.0135,.111],[.0135,.118]]),st);
  // 頭：黒い 樹脂の 胴・つまみ・引き金
  const box=(w,h,d,r)=>{const S=new T.Shape(),x=w/2,y=h/2;S.moveTo(-x+r,-y);S.lineTo(x-r,-y);S.quadraticCurveTo(x,-y,x,-y+r);S.lineTo(x,y-r);S.quadraticCurveTo(x,y,x-r,y);S.lineTo(-x+r,y);S.quadraticCurveTo(-x,y,-x,y-r);S.lineTo(-x,-y+r);S.quadraticCurveTo(-x,-y,-x+r,-y);const G=new T.ExtrudeGeometry(S,{depth:d-.004,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:3,curveSegments:6});G.translate(0,0,-d/2+.002);return G};
  add(L([[.0205,.112],[.0215,.114],[.0215,.128],[.0195,.131],[0,.131]]),bk);add(box(.030,.034,.052,.008),bk,[0,.144,.006]);add(box(.012,.020,.006,.0025),bk,[0,.128,.034],[.35,0,0]);
  add(L([[0,0],[.0095,0],[.0105,.002],[.0105,.012],[.0085,.0145],[0,.0145]],18),br,[0,.146,-.020],[-Math.PI/2,0,0]);
  // 火口：まっすぐ 前へ
  add(L([[.0062,0],[.0062,.045],[.0098,.050],[.0110,.054],[.0110,.086],[.0096,.0875],[.0096,.060],[0,.058]],28),st,[0,.148,.030],[Math.PI/2,0,0]);add(L([[.0113,0],[.0118,.001],[.0118,.006],[.0113,.007]],28),br,[0,.148,.082],[Math.PI/2,0,0]);
  this.tip=V(0,.148,.118);o.position.copy(TORCH);o.rotation.y=this.ry=2.35;g.dy.add(o);
  this.f=new T.Mesh(new T.PlaneGeometry(1,1).translate(0,.5,0),g.shader({},{...g.D,uH:{value:0}},{vs:GL.VS,fs:GL.COMMON+GL.DTEST+FL,side:T.DoubleSide,m:{transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}}));this.f.matrixAutoUpdate=false;this.f.visible=false;this.f.frustumCulled=false;this.f.renderOrder=6;g.tr.add(this.f);this.h=0;this.on=0;this.use=0}
 mouth(){this.o.updateMatrixWorld();return this.tip.clone().applyMatrix4(this.o.matrixWorld)}
 // 手に 持つ：火口を 肉へ むける（k＝0 置き場 → 1 かまえ）
 hold(tg,k,t=0){this.use=1;const a=.62,R=new T.Euler(a,1.12,0,'YXZ'),q1=new T.Quaternion().setFromEuler(R),dir=V(0,0,1).applyQuaternion(q1),p1=tg.clone().addScaledVector(dir,-.075).sub(this.tip.clone().applyQuaternion(q1));p1.x+=Math.sin(t*2.6)*.012;p1.z+=Math.cos(t*2.1)*.008;const q0=new T.Quaternion().setFromAxisAngle(V(0,1,0),this.ry);this.o.position.lerpVectors(TORCH,p1,k);this.o.position.y+=Math.sin(k*Math.PI)*.10;this.o.quaternion.slerpQuaternions(q0,q1,k)}
 grip(){this.o.updateMatrixWorld();return V(0,.062,0).applyMatrix4(this.o.matrixWorld)}
 put(){this.use=0;this.o.position.copy(TORCH);this.o.quaternion.setFromAxisAngle(V(0,1,0),this.ry)}
 tick(dt,up){this.o.visible=!!up;this.h+=((this.on?1:0)-this.h)*Math.min(1,dt*(this.on?16:22));const F=this.g.U.uFi.value;if(this.h<.02){this.f.visible=false;if(this.lit){this.lit=0;F.w=0}return}
  const m=this.mouth(),d=V(0,0,1).applyQuaternion(this.o.quaternion),c=this.g.cam.position.clone().sub(m),s=V(0,0,0).crossVectors(d,c).normalize(),n=V(0,0,0).crossVectors(s,d),l=.115*this.h,w=.052;this.f.matrix.makeBasis(s.multiplyScalar(w),d.clone().multiplyScalar(l),n).setPosition(m);this.f.matrixWorldNeedsUpdate=true;this.f.visible=true;this.f.material.uniforms.uH.value=this.h;
  if(!this.fire){this.lit=1;const e=m.addScaledVector(d,.07);F.set(e.x,e.y+.03,e.z,.010*this.h*(.9+.1*Math.sin(this.g.time*53)))}}
}
