// 土台：描画器・全体で共有する値・シェーダーの共通部品
import * as T from 'three';
export {T};
export const V3=T.Vector3,Q4=T.Quaternion,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},damp=(k,dt)=>1-Math.exp(-k*dt),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const BASE=new URL('./',import.meta.url).href;
export const R={}; // renderer など
export const U={ // 全シェーダー共通
 uSun:{value:new V3(0,.1,-1)},uSunCol:{value:new V3(1,1,1)},uAmb:{value:new V3()},uGnd:{value:new V3()},uCam:{value:new V3()},uTime:{value:0},
 tSky:{value:null},tW:{value:null},tB:{value:null},tD:{value:null},uFog:{value:new T.Vector4(2e-5,900,0,1)},
 uCl:{value:new T.Vector4(1500,2600,.5,.04)},uCl2:{value:new T.Vector4(0,0,.35,1)},uCirrus:{value:.4},uFrame:{value:0}};
export const HF=T.HalfFloatType;
export function rt(w,h,o={}){return new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:HF,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,...o})}
export const COMMON=/*glsl*/`
precision highp float;precision highp sampler3D;
uniform vec3 uSun,uSunCol,uAmb,uGnd,uCam;uniform float uTime,uFrame,uCirrus;uniform sampler2D tSky,tW;uniform sampler3D tB,tD;uniform vec4 uFog,uCl,uCl2;
const float PI=3.14159265;
float sat(float x){return clamp(x,0.,1.);}
float remap(float v,float a,float b,float c,float d){return c+(v-a)/(b-a)*(d-c);}
vec3 skyLut(vec3 d){float u=atan(d.x,-d.z)/(2.*PI)+.5;float e=asin(clamp(d.y,-1.,1.))/(PI*.5);float v=.5+.5*sign(e)*sqrt(abs(e));return textureLod(tSky,vec2(u,v),0.).rgb;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float cloudCoverL(vec2 xz,float l){vec3 w=textureLod(tW,xz/48000.+.37,max(0.,l-2.)).rgb;vec2 q=xz/13000.+w.gb*.12;float a=textureLod(tW,q,l).r;return sat((w.g*.45+a*.75-.6)*2.3+uCl.z);}
float cloudCover(vec2 xz){return cloudCoverL(xz,0.);}
float cloudShadow(vec3 p){vec3 s=uSun;float t=max(0.,(uCl.x+(uCl.y-uCl.x)*.35-p.y))/max(s.y,.06);t=min(t,26000.);vec2 q=p.xz+s.xz*t+uCl2.xy;float c=cloudCoverL(q,5.);return mix(1.,.12,smoothstep(.40,.95,c)*uCl2.w*step(p.y,uCl.y));}
float fogTau(vec3 o,vec3 d,float t){float H=uFog.y;float a=(o.y-uFog.z)/H,b=d.y*t/H;float k=abs(b)>1e-4?(1.-exp(-b))/b:1.;return uFog.x*t*exp(-a)*k;}
`;
export const FSV='out vec2 vUv;void main(){vUv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(vUv*2.-1.,0.,1.);}';
const fsGeo=new T.BufferGeometry();fsGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));
const fsCam=new T.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new T.Scene(),fsMesh=new T.Mesh(fsGeo);fsMesh.frustumCulled=false;fsScene.add(fsMesh);fsScene.matrixWorldAutoUpdate=false;
export function pass(frag,uniforms={},o={}){return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:FSV,fragmentShader:'precision highp float;\nin vec2 vUv;\n'+frag,uniforms,depthTest:false,depthWrite:false,...o})}
export function blit(m,target,layer=0){fsMesh.material=m;R.r.setRenderTarget(target,layer);R.r.render(fsScene,fsCam)}
const TL=new T.TextureLoader();
export const load={n:0,d:0,on(){}};
export function track(p){load.n++;return p.finally(()=>{load.d++;load.on(load.d/load.n)})}
export function tex(u,o={}){return track(TL.loadAsync(BASE+u).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.flipY=false;Object.assign(t,o);t.needsUpdate=true;return t}))}
export async function gz(u){const r=await track(fetch(BASE+u));if(!r.ok)throw new Error(u+' '+r.status);const b=new Uint8Array(await r.arrayBuffer());if(b[0]!==31)return b;return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
export const json=u=>track(fetch(BASE+u).then(r=>r.json()));
export function init(canvas){
 const r=R.r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',reversedDepthBuffer:true,stencil:false});
 r.autoClear=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.info.autoReset=false;
 R.rev=r.capabilities.reversedDepthBuffer;return r}
// 奥行きの絵 → 距離（カメラの前方向）
export const DEPTH=/*glsl*/`uniform sampler2D tDepth;uniform vec4 uDz;float viewDist(vec2 uv){float d=textureLod(tDepth,uv,0.).r;float n=uDz.z>.5?d:d*2.-1.;float q=uDz.x+n;return q<=uDz.w?1e9:uDz.y/q;}`;
export const uDz={value:new T.Vector4()};
export function setDz(cam){const e=cam.projectionMatrix.elements;uDz.value.set(e[10],e[14],R.rev?1:0,e[14]/(cam.far*.97))}
