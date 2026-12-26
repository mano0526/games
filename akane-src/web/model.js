// 機体などの 読みこみと 部品の動き
import {T,V3,R,U,BASE,track,tex,json,clamp,lerp,damp} from './core.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const GL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export const AX=new T.Matrix4().set(0,1,0,0, 0,0,1,0, 1,0,0,0, 0,0,0,1); // 作った向き → ゲームの向き
export async function pbr(n,o={}){const [c,a,m]=await Promise.all(['c','o','n'].map(k=>tex(`mdl/${n}_${k}.webp`,{anisotropy:16})));c.colorSpace=T.SRGBColorSpace;c.needsUpdate=true;const q=new T.MeshStandardMaterial({map:c,aoMap:a,roughnessMap:a,metalnessMap:a,normalMap:m,roughness:1,metalness:1,...o});q.normalScale.set(1,-1);return q}
export function glassMat(o={}){return new T.MeshPhysicalMaterial({color:0x120d05,roughness:.035,metalness:0,transparent:true,opacity:.30,envMapIntensity:1.6,specularIntensity:1,ior:1.6,side:T.FrontSide,...o})}
export async function glb(n){return (await track(GL.loadAsync(`${BASE}mdl/${n}.glb`))).scene}
export class Jet{ // 型（1回だけ読む）
 static async load(n){const [s,m,j]=await Promise.all([glb(n),pbr(n),json(`mdl/${n}.json`)]);const t=new Jet;t.n=n;t.src=s;t.mat=m;t.j=j;const com=new T.Matrix4().makeTranslation(-j.com[0],-j.com[1],-j.com[2]);t.M=AX.clone().multiply(com);t.pt=a=>new V3(...a).applyMatrix4(t.M);t.nozP=j.noz.map(t.pt);t.tipP=j.tip.map(t.pt);t.gunP=t.pt(j.gun);t.eyeP=t.pt(j.eye);return t}
 inst(o={}){return new JetI(this,o)}}
const _q=new T.Quaternion(),ax=new V3();
class JetI{constructor(t,o){this.t=t;const g=this.g=new T.Group(),s=t.src.clone(true);const w=new T.Group();w.matrixAutoUpdate=false;w.matrix.copy(t.M);w.add(s);g.add(w);this.parts={};this.msl=[];const mat=o.mat||t.mat;s.traverse(q=>{if(!q.isMesh)return;q.castShadow=!!o.shadow;q.receiveShadow=!!o.shadow;if(q.name.startsWith('glass')){q.material=o.glass||(t.glass??=glassMat());q.renderOrder=5;q.castShadow=false;this.glass=q}else q.material=mat;this.parts[q.name]=q;if(q.name.startsWith('msl'))this.msl.push(q)});
  this.msl.sort((a,b)=>a.name<b.name?1:-1);this.c={p:0,r:0,y:0,ab:0};
  // 排気の炎
  this.fl=t.nozP.map(p=>{const m=new T.Mesh(flameGeo(),flameMat());m.position.copy(p);m.scale.setScalar(t.j.nr/.42);m.renderOrder=12;m.frustumCulled=false;g.add(m);return m});this.fv=0;this.sd=Math.random()*9}
 pose(p,r,y,ab,dt){const c=this.c,k=damp(9,dt);c.p+=(p-c.p)*k;c.r+=(r-c.r)*k;c.y+=(y-c.y)*k;c.ab+=(ab-c.ab)*damp(5,dt);const P=this.parts,H=this.t.j.hinge;
  // 作った座標：y が 右、z が 上。後縁を 上げる＝ y軸まわりに −
  const set=(n,a,x,yy,z)=>{const m=P[n];if(m)m.quaternion.setFromAxisAngle(ax.set(x,yy,z).normalize(),a)};
  const f=H.flapL,B=(this.brk||0)*.40;set('flapL',-(c.r*.38)-(-c.p*.10),f[0],f[1],f[2]);set('flapR',(c.r*.38)-(-c.p*.10),-f[0],f[1],-f[2]);
  set('stabL',-(c.p*.32+c.r*.12),0,1,0);set('stabR',-(c.p*.32-c.r*.12),0,1,0);set('canL',c.p*.3,0,1,0);set('canR',c.p*.3,0,1,0);const u=H.rudL;set('rudL',c.y*.4+B,u[0],u[1],u[2]);set('rudR',c.y*.4-B,u[0],-u[1],u[2]);
  const a=c.ab;for(const m of this.fl){m.visible=a>.02;m.material.uniforms.uA.value=a;m.material.uniforms.uT.value=U.uTime.value+this.sd;m.scale.z=(m.scale.x)*(.55+a*1.5)}}}
let fg;function flameGeo(){if(fg)return fg;const P=[],I=[],Uv=[];const n=20,m=24;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n,a=j/m*Math.PI*2,r=.37*Math.pow(1-t*.96,.72)*(1+.10*Math.sin(t*3.14));P.push(Math.cos(a)*r,Math.sin(a)*r,t*4.6-.25);Uv.push(j/m,t)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;I.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}
 // 奥の 光る円
 const b=P.length/3;P.push(0,0,-.9);Uv.push(.5,-1);for(let j=0;j<=m;j++){const a=j/m*Math.PI*2;P.push(Math.cos(a)*.44,Math.sin(a)*.44,-.9);Uv.push(j/m,-2)}for(let j=0;j<m;j++)I.push(b,b+1+j,b+2+j);
 fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(P,3));fg.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));fg.setIndex(I);fg.computeVertexNormals();return fg}
function flameMat(){return new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{uA:{value:0},uT:{value:0}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,side:T.DoubleSide,vertexShader:'out vec2 u,q;out float f;uniform float uT,uA;void main(){u=uv;q=position.xy/.44;vec3 P=position;if(uv.y<-.5)P.z*=.82/(.55+uA*.9);vec4 p=modelViewMatrix*vec4(P*(1.+.03*sin(uT*90.+position.z*4.)),1.);vec3 n=normalize(normalMatrix*vec3(position.xy,0.05));f=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
 fragmentShader:`precision highp float;in vec2 u,q;in float f;uniform float uA,uT;out vec4 o;void main(){if(u.y<-.5){float r=length(q),a=atan(q.y,q.x);float w=.75+.25*sin(a*3.+uT*23.+r*9.)*sin(uT*41.+r*14.);float ring=exp(-pow((r-.42)/.055,2.))+exp(-pow((r-.76)/.05,2.));float sp=pow(.5+.5*cos(a*12.),14.)*smoothstep(.12,.3,r);float hot=smoothstep(.45,1.,uA);float base=pow(max(0.,1.-r*r),1.3);vec3 c=vec3(1.,.36,.11)*(base*.35+ring*.5+sp*.28)*(.10+uA*1.6)*w+hot*mix(vec3(1.,.50,.22),vec3(1.,.80,.62),base)*(base*7.+ring*3.)*w;o=vec4(c*smoothstep(1.,.86,r),0.);return;}float t=u.y;float d=pow(.5+.5*cos(t*34.-1.),5.)*exp(-t*3.2);float e=smoothstep(0.,.06,t+.05)*pow(1.-t,1.5)*pow(f,1.6);vec3 c=mix(vec3(.55,.62,1.),vec3(1.,.45,.16),smoothstep(.05,.6,t))*(.55+.12*sin(uT*70.+t*20.));o=vec4((c*e*.55+vec3(1.,.74,.5)*d*1.9*e)*uA*uA*1.25,0.);}`})}
