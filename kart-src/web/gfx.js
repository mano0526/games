// 描画の 土台：共有の光・大気・材質・後処理。数字は どれも 線形（リニア）の 明るさ
import * as T from 'three';
export const Q={px:1,ms:4,sh:2048,grass:1,mb:1,bloom:1,lv:2};// 画質
export const setQ=l=>{Q.lv=l;Object.assign(Q,[{px:.6,ms:0,sh:1024,grass:0,mb:0,bloom:1},{px:.8,ms:2,sh:1024,grass:.5,mb:1,bloom:1},{px:1,ms:4,sh:2048,grass:1,mb:1,bloom:1},{px:1.5,ms:4,sh:3072,grass:1.4,mb:1,bloom:1}][l]);};
const V3=(a,b,c)=>new T.Vector3(a,b,c);
export const U={uT:{value:0},uSun:{value:V3(0,1,0)},uSunC:{value:V3(4,4,3)},uZen:{value:V3(.2,.4,.9)},uHor:{value:V3(.7,.9,1)},uFog:{value:new T.Vector4(.0011,.012,0,1)},uSky:{value:null},uSkR:{value:0},uClA:{value:1},uCS:{value:.45},
  uLM:{value:null},uAK:{value:1.32},uFil:{value:V3(0,0,0)},uNF:{value:0},uMe:{value:new T.Vector4(0,0,0,0)},uSM:{value:null},uCT:{value:null},uHT:{value:null},uO:{value:new T.Vector4(0,0,1,1)},uH:{value:new T.Vector4(0,1,0,1)},uRng:{value:2},uNz:{value:null},uWi:{value:1},uCam:{value:V3(0,0,0)},uNt:{value:0},uWl:{value:-1e6},uSea:{value:-1e6},uUw:{value:0},uUwC:{value:V3(.02,.20,.26)}};
// 大気・空・雲の影
export const ATM=`uniform vec3 uFil;uniform float uNF;uniform float uAK,uT,uSkR,uClA,uCS,uNt;uniform vec3 uSun,uSunC,uZen,uHor;uniform vec4 uFog;uniform float uSea,uUw;uniform vec3 uUwC;uniform sampler2D uSky,uNz;
vec3 skyG(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,h),.62));float m=max(dot(d,uSun),0.);c+=uSunC*(.018*pow(m,6.)+.03*pow(m,48.))*(1.-uNt);return d.y<0.?mix(c,uHor*.62,smoothstep(0.,-.35,d.y)):c;}
vec4 cloudS(vec3 d){float e=max(d.y,0.);float v=pow(asin(clamp(e-.012,0.,1.))/1.5707963,1./1.35);float u=atan(d.x,d.z)/6.2831853+uSkR+uT*.00022;return texture2D(uSky,vec2(u,v));}
vec3 skyC(vec3 d){vec3 c=skyG(d);if(d.y>0.){vec4 k=cloudS(d);float a=k.a*uClA*smoothstep(0.,.05,d.y);vec3 q=uSunC*k.r*.30+mix(uHor,uZen,.35)*k.g*.62;q=mix(q,c,.55*exp(-d.y*7.));c=mix(c,q,a);}return c;}
vec3 fogIt(vec3 c,vec3 w,vec3 cam){vec3 v=w-cam;float L=length(v);if(uUw>.5){vec3 dn=v/max(L,1e-3);c*=exp(-L*vec3(.040,.010,.008));return mix(uUwC*mix(.55,1.25,smoothstep(-.4,.7,dn.y))+uSunC*.05*pow(max(dot(dn,uSun),0.),5.),c,exp(-L*.017));}vec3 d=v/max(L,1e-3);float b=uFog.y;float hd=b*v.y;float k=uFog.x*exp(-b*max(cam.y-uFog.z,0.))*L*(abs(hd)>1e-3?(1.-exp(-hd))/hd:1.);float f=(1.-exp(-k))*uFog.w;vec3 fc=skyG(normalize(vec3(d.x,max(d.y,.0)+.03,d.z)))*.92;return mix(c,fc,f);}
float caus(vec3 w){vec2 p=w.xz+uSun.xz/max(uSun.y,.2)*(uSea-w.y);float a=texture2D(uNz,p*.060+uT*.012).r+texture2D(uNz,p*.047-uT*.010+.3).g;float b=texture2D(uNz,p*.13+uT*.02).b+texture2D(uNz,p*.11-uT*.017+.6).a;return .45+1.9*pow(1.-min(1.,abs(a-1.)*5.),3.)+.9*pow(1.-min(1.,abs(b-1.)*4.),2.);}
float cloudSh(vec3 w){if(w.y<uSea-.1)return mix(1.,caus(w),smoothstep(.1,1.5,uSea-w.y))*exp((w.y-uSea)*.05);vec2 p=(w.xz-uSun.xz/max(uSun.y,.2)*w.y)/330.+uT*vec2(.0052,.0031);float n=texture2D(uNz,p*.31).r*.62+texture2D(uNz,p*.83).g*.38;return 1.-uCS*smoothstep(.50,.64,n);}
`;
// カメラと 自分の車の 間に 入った 物（柱・木・看板）を 網目に ぬく。uMe＝車の まん中と 入／切
export const HIDE=`if(uMe.w>.5&&camD<9.){vec3 a_=uMe.xyz-cameraPosition,b_=vWP-cameraPosition;float t_=dot(a_,b_)/dot(a_,a_);if(t_>0.&&t_<.93){float r_=length(b_-a_*t_);float h_=1.-smoothstep(mix(.35,.95,t_),mix(.75,1.6,t_),r_);h_*=1.-smoothstep(.8,.93,t_);if(fract(dot(floor(gl_FragCoord.xy),vec2(.7548,.5698)))<h_*uMe.w*1.02)discard;}}`;
export const LAND=`uniform sampler2D uLM,uSM,uHT,uCT;uniform vec4 uO,uH;uniform float uRng,uWl;
vec2 luv(vec2 p){return (p-uO.xy)*uO.zw;}
vec3 lmap(vec2 p){vec3 s=texture2D(uLM,luv(p)).rgb;return s*s*uRng;}
float hAt(vec2 p){vec2 t=(p-uO.xy)*uH.zw+.5/vec2(textureSize(uHT,0));return texture2D(uHT,t).r*uH.y+uH.x;}
`;
// 全材質に 霞と 雲の影、焼いた光を 通す
const C=T.ShaderChunk;
C.lights_fragment_begin=C.lights_fragment_begin.replace(/(directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;\s*#endif)/,`$1
#ifdef SUNK
directLight.color*=sunK;
#endif
`);
if(!C.lights_fragment_begin.includes('SUNK'))console.error('光の 差しこみに 失敗');
export function patch(m,o={}){// o: vp 頂点の宣言, v 位置を書きかえる（transformed, objectNormal）, fp 宣言, c 色を決める（diffuseColor, rgh, mtl, N変更）, e 仕上げ, bake 焼いた光の式（vec3 amb; float sunB）, u 追加の値
  m.defines=Object.assign({SUNK:1},m.defines,o.d);const key=JSON.stringify([o.k,Object.keys(m.defines).join(),o.vp,o.v,o.fp,o.c,o.bake,o.e]);m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vWP;varying vec3 vWN;${o.vp||''}`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vec3 transformed=vec3(position);
${o.v||''}`).replace('#include <begin_vertex>','').replace('#include <worldpos_vertex>',`vec4 worldPosition=modelMatrix*vec4(transformed,1.);
vWP=worldPosition.xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);${o.v2||''}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWP;varying vec3 vWN;uniform vec4 uMe;
${ATM}${LAND}${o.fp||''}`).replace('#include <map_fragment>',`
vec3 wN=normalize(vWN);if(!gl_FrontFacing&&${o.ds?1:0}==1)wN=-wN;float rgh=roughness,mtl=metalness;vec3 emi=vec3(0.);float camD=length(vWP-cameraPosition);
${o.c||''}`).replace('#include <color_fragment>','').replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mtl;')
    .replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(wN,0.)).xyz);vec3 nonPerturbedNormal=normal;').replace('#include <normal_fragment_maps>','').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=emi;')
    .replace('#include <lights_fragment_begin>',`vec3 amb=vec3(.4);float sunB=1.;
${o.bake||''}
float sunK=cloudSh(vWP);
#if NUM_DIR_LIGHT_SHADOWS > 0
{vec3 sc=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;vec2 q=abs(sc.xy-.5);float inn=(1.-smoothstep(.42,.49,max(q.x,q.y)))*step(0.,sc.z)*step(sc.z,1.);sunK*=mix(sunB,1.,inn);}
#else
sunK*=sunB;
#endif
#include <lights_fragment_begin>`).replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
irradiance+=(max(amb*uAK,mix(amb,uFil,.8))+uHor*.055)*3.14159265;
#ifndef USE_ENVMAP
{vec3 rv=reflect(-normalize(cameraPosition-vWP),wN);vec3 sk=mix(skyG(rv),mix(uHor,uZen,.4),rgh*rgh);radiance+=sk*clamp(dot(amb,vec3(.5)),0.,1.)*smoothstep(-.3,.25,rv.y);}
#endif
`).replace('#include <opaque_fragment>',`${o.e||''}
gl_FragColor=vec4(fogIt(outgoingLight,vWP,cameraPosition),${o.a||'1.'});`).replace('#include <fog_fragment>','');
    m.userData.sh=s;};
  if(o.v){m.userData.dep=dep(o);}return m;}
function dep(o){const d=new T.MeshDepthMaterial({side:T.DoubleSide});d.customProgramCacheKey=()=>'d'+o.vp+o.v+o.dc;d.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vWP;${o.vp||''}`).replace('#include <begin_vertex>',`vec3 transformed=vec3(position);vec3 objectNormal=normal;${o.v}vWP=transformed;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWP;${o.fp||''}`).replace('#include <map_fragment>',o.dc||'');};return d;}
// ---- 絵の読みこみ
const TL=new T.TextureLoader(),TC={};export let BASE='kart/';export const setBase=b=>BASE=b;
export function tex(n,srgb=true,wrap=true){if(TC[n])return TC[n];let t;t=TC[n]=TL.load(BASE+'t/'+n+'.webp',()=>{},undefined,()=>console.error('絵が ない',n));t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;}
export const texP=(n,srgb,wrap)=>new Promise((ok,ng)=>{if(TC[n]&&TC[n].image)return ok(TC[n]);const t=TL.load(BASE+n+(n.includes('.')?'':'.webp'),ok,undefined,()=>ng(new Error('絵が ない '+n)));t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;TC[n]=t;});
export function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;}
// むらの絵（256・4つの細かさ）
function noiseTex(){const n=256,d=new Uint8Array(n*n*4);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const lay=(f)=>{const g=new Float32Array(f*f).map(r);return(x,y)=>{x=x/n*f;y=y/n*f;const i=x|0,j=y|0;let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=(i+1)%f,b=(j+1)%f;return(g[j*f+i]*(1-u)+g[j*f+a]*u)*(1-v)+(g[b*f+i]*(1-u)+g[b*f+a]*u)*v;};};
  for(let c=0;c<4;c++){const L=[4,8,16,32,64].map(f=>lay(f*(c==3?2:1)));for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=.5;for(const l of L){v+=l(x,y)*a;a*=.5;}d[(y*n+x)*4+c]=Math.max(0,Math.min(255,((v/.97-.5)*1.5+.5)*255));}}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
// ---- 本体
export class Gfx{
  constructor(cv){const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__keep});r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.info.autoReset=false;r.autoClear=false;U.uNz.value=noiseTex();
    this.scene=new T.Scene();const s=this.sun=new T.DirectionalLight(0xffffff,1);s.castShadow=true;s.shadow.mapSize.set(Q.sh,Q.sh);s.shadow.bias=-.0006;s.shadow.normalBias=.05;s.shadow.radius=1.6;this.scene.add(s,s.target);
    this.dome=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 vD;${ATM}uniform sampler2D uX;void main(){vec3 d=normalize(vD);vec3 c=skyC(d);float m=dot(d,uSun);float k=1.-cloudS(d).a*uClA;c+=uSunC*(smoothstep(.99955,.9998,m)*14.+pow(max(m,0.),900.)*1.2)*k*(1.-uNt)*step(0.,d.y);
      if(uNt>.01&&d.y>0.){vec2 q=vec2(atan(d.x,d.z)*40.,d.y*46.);vec2 i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);float st=step(.86,h)*smoothstep(.09*h,.0,length(f-(fract(h*vec2(71.,33.))-.5)*.7));c+=st*vec3(.9,.95,1.1)*uNt*(.6+.4*sin(uT*2.+h*90.))*k*1.4;}
      gl_FragColor=vec4(c,1.);}`}));this.dome.frustumCulled=false;this.dome.renderOrder=50;this.scene.add(this.dome);
    this.fs=new T.Mesh(new T.PlaneGeometry(2,2));this.fs.frustumCulled=false;this.fc=new T.Camera();this.fsS=new T.Scene();this.fsS.add(this.fs);
    const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
    this.mD=M({t:{value:null},p:{value:new T.Vector2()},k:{value:0}},`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);vec3 s=min(texture2D(t,v+o*p).rgb,vec3(30.));float g=k>.5?1./(1.+max(s.r,max(s.g,s.b))):1.;if(k>.5){float l=max(s.r,max(s.g,s.b));s*=smoothstep(.75,1.8,l);}c+=s*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`);
    this.mU=M({t:{value:null},p:{value:new T.Vector2()},k:{value:1}},`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb)*2.;c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`);this.mU.blending=T.AdditiveBlending;this.mU.transparent=true;
    this.mB=M({t:{value:null},z:{value:null},iv:{value:new T.Matrix4()},pv:{value:new T.Matrix4()},k:{value:.5},rc:{value:new T.Vector4(0,0,1,1)}},`uniform sampler2D t,z;uniform mat4 iv,pv;uniform float k;uniform vec4 rc;void main(){vec4 a=texture2D(t,v);vec2 q=(v-rc.xy)/rc.zw;float d=texture2D(z,v).r;vec4 w=iv*vec4(vec3(q,d)*2.-1.,1.);vec4 p=pv*vec4(w.xyz/w.w,1.);vec2 m=(q-(p.xy/p.w*.5+.5))*k;float l=length(m);m*=min(1.,.028/max(l,1e-5));if(a.a<.5||l<.0008){gl_FragColor=a;return;}m*=rc.zw;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5;vec3 c=a.rgb;float n=1.;for(int i=1;i<7;i++){vec2 u=v-m*(float(i)+j)/6.;if(u.x<rc.x||u.y<rc.y||u.x>rc.x+rc.z||u.y>rc.y+rc.w)continue;vec4 s=texture2D(t,u);c+=s.rgb*s.a;n+=s.a;}gl_FragColor=vec4(c/n,1.);}`);
    this.mF=M({t:{value:null},b:{value:null},uEx:{value:1},uGr:{value:new T.Vector4(1.08,1.12,.0,.16)},uLi:{value:V3(0,0,0)},uGa:{value:V3(1,1,1)},uFl:{value:new T.Vector4(1,1,1,0)},uS:{value:0},uB:{value:.09},uSz:{value:new T.Vector2()},uSh:{value:.25}},`uniform sampler2D t,b;uniform float uEx,uS,uB,uSh;uniform vec4 uGr,uFl;uniform vec3 uLi,uGa;uniform vec2 uSz;
vec3 tm(vec3 x){x=max(x,0.);float a=2.35,b2=.06,c=2.2,d=.55,e=.13;return clamp((x*(a*x+b2))/(x*(c*x+d)+e),0.,1.);}
void main(){vec3 c=texture2D(t,v).rgb;if(uSh>0.){vec3 n=(texture2D(t,v+vec2(uSz.x,0.)).rgb+texture2D(t,v-vec2(uSz.x,0.)).rgb+texture2D(t,v+vec2(0.,uSz.y)).rgb+texture2D(t,v-vec2(0.,uSz.y)).rgb)*.25;vec3 dl=clamp(c-n,-.25,.25);c=max(c+dl*uSh,0.);}c+=texture2D(b,v).rgb*uB;c*=uEx;vec2 q=v-.5;c*=1.-uGr.w*smoothstep(.25,.95,dot(q,q)*2.2);
  float mx=max(c.r,max(c.g,c.b));vec3 h=tm(vec3(mx))*c/max(mx,1e-4);c=mix(tm(c),h,.35);
  c=pow(c,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uGr.y);c=(c-.5)*uGr.x+.5;c=c*uGa+uLi*(1.-c);c=mix(c,uFl.rgb,uFl.a);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
    this.pv=[];this.size();}
  size(w,h){const cv=this.r.domElement;w=w||cv.clientWidth||1280;h=h||cv.clientHeight||720;const pr=Math.min(2,window.devicePixelRatio||1)*(this.dyn||1)*Q.px;const W=Math.max(64,Math.round(Math.min(w*pr,2560))),Hh=Math.max(64,Math.round(W*h/w));if(this.W===W&&this.H===Hh&&this.ms===Q.ms)return;this.W=W;this.H=Hh;this.ms=Q.ms;this.r.setPixelRatio(1);this.r.setSize(W,Hh,false);
    for(const x of this.rts||[])x.dispose();const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};this.A=new T.WebGLRenderTarget(W,Hh,{type:T.HalfFloatType,samples:Q.ms,depthTexture:new T.DepthTexture(W,Hh,T.UnsignedIntType)});this.B=new T.WebGLRenderTarget(W,Hh,o);this.bl=[];for(let i=0,a=W>>1,b=Hh>>1;i<6;i++,a=Math.max(2,a>>1),b=Math.max(2,b>>1))this.bl.push(new T.WebGLRenderTarget(a,b,o));this.rts=[this.A,this.B,...this.bl];
    if(this.sun.shadow.map&&this.sun.shadow.mapSize.x!==Q.sh){this.sun.shadow.map.dispose();this.sun.shadow.map=null;}this.sun.shadow.mapSize.set(Q.sh,Q.sh);}
  light(L){// 場所ごとの 光
    const s=V3(...L.sun).normalize();U.uSun.value.copy(s);U.uSunC.value.set(...L.sunc);U.uZen.value.set(...L.zen);U.uHor.value.set(...L.hor);this.sun.color.setRGB(...L.sunc);U.uFog.value.set(L.fog||.0011,L.fogh||.010,L.fogy||0,1);U.uSkR.value=-Math.atan2(s.x,s.z)/6.2831853;U.uClA.value=L.cl==null?1:L.cl;U.uCS.value=L.cs==null?.45:L.cs;U.uNt.value=L.nt||0;U.uSky.value=tex('sky_'+(L.skyT||'day'),false);U.uSky.value.wrapT=T.ClampToEdgeWrapping;
    const F=this.mF.uniforms;F.uEx.value=L.ex||1;F.uGr.value.set(L.con||1.06,L.sat||1.12,0,L.vig==null?.22:L.vig);F.uLi.value.set(...(L.lift||[0,.004,.012]));F.uGa.value.set(...(L.gain||[1.01,1,.985]));F.uB.value=L.bl==null?.075:L.bl;this.envDone=false;}
  env(pos){// 映りこみ： 空と 地面を 1回だけ 撮る
    const p=this.pm||(this.pm=new T.PMREMGenerator(this.r));const sc=new T.Scene();const g=U.uLM.value?[.14,.17,.08]:[.2,.2,.2];const m=new T.ShaderMaterial({uniforms:Object.assign({g:{value:V3(...(this.gr||g))}},U),side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vD;${ATM}uniform vec3 g;void main(){vec3 d=normalize(vD);vec3 c=skyC(vec3(d.x,abs(d.y),d.z));c=mix(c,g*1.6,smoothstep(.03,-.02,d.y)*.96);float tr=smoothstep(.20,.12,d.y+.05*sin(atan(d.x,d.z)*9.)+.03*sin(atan(d.x,d.z)*23.))*smoothstep(-.03,.0,d.y);c=mix(c,g*.8,tr*.8);c+=uSunC*smoothstep(.985,.995,dot(d,uSun))*5.;gl_FragColor=vec4(min(c,vec3(20.)),1.);}`});
    const s=new T.Mesh(new T.SphereGeometry(5,64,48),m);sc.add(s);if(this.envRT)this.envRT.dispose();this.envRT=p.fromScene(sc,0,.1,20);this.envT=this.envRT.texture;m.dispose();return this.envT;}
  pass(m,rt){this.fs.material=m;this.r.setRenderTarget(rt);this.r.render(this.fsS,this.fc);}
  shadowAt(x,y,z,fx,fz,R=46){const s=this.sun,d=U.uSun.value,c=s.shadow.camera;const cx=x+fx*R*.62,cz=z+fz*R*.62,tx=R*2/Q.sh;// ますに そろえて ちらつきを なくす
    const m=this._m||(this._m=new T.Matrix4()),v=this._v||(this._v=V3(0,0,0));m.lookAt(d,V3(0,0,0),V3(0,1,0));const im=this._im||(this._im=new T.Matrix4());im.copy(m).invert();v.set(cx,y,cz).applyMatrix4(im);v.x=Math.round(v.x/tx)*tx;v.y=Math.round(v.y/tx)*tx;v.applyMatrix4(m);
    s.target.position.copy(v);s.position.copy(v).addScaledVector(d,120);s.target.updateMatrixWorld();s.updateMatrixWorld();if(c.right!==R){c.left=-R;c.right=R;c.top=R;c.bottom=-R;c.near=5;c.far=230;c.updateProjectionMatrix();}}
  // views: [{cam,rc:[x,y,w,h] 0〜1,sh:[x,y,z,fx,fz],pre()}]
  frame(views,dt){const r=this.r;r.info.reset();r.setRenderTarget(this.A);r.setScissorTest(false);r.setViewport(0,0,this.W,this.H);r.clear();
    views.forEach((w,i)=>{const[c,rc]=[w.cam,w.rc];c.updateMatrixWorld();U.uCam.value.copy(c.position);U.uUw.value=c.position.y<U.uSea.value-.02?1:0;if(w.pre)w.pre(c);if(w.sh){this.shadowAt(...w.sh);r.shadowMap.needsUpdate=true;}
      r.setRenderTarget(this.A);const px=Math.round(rc[0]*this.W),py=Math.round(rc[1]*this.H),pw=Math.round(rc[2]*this.W),ph=Math.round(rc[3]*this.H);this.A.viewport.set(px,py,pw,ph);this.A.scissor.set(px,py,pw,ph);this.A.scissorTest=true;r.setRenderTarget(this.A);r.render(this.scene,c);});
    this.A.viewport.set(0,0,this.W,this.H);this.A.scissor.set(0,0,this.W,this.H);this.A.scissorTest=false;
    let src=this.A;if(Q.mb&&dt>0){const b=this.B;views.forEach((w,i)=>{const c=w.cam,u=this.mB.uniforms;const pv=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);u.t.value=this.A.texture;u.z.value=this.A.depthTexture;u.iv.value.copy(pv).invert();u.pv.value.copy(this.pv[i]&&!w.cut?this.pv[i]:pv);this.pv[i]=pv;u.k.value=Math.min(1.2,.42/60/Math.max(dt,1/240));u.rc.value.set(...w.rc);const px=Math.round(w.rc[0]*this.W),py=Math.round(w.rc[1]*this.H),pw=Math.round(w.rc[2]*this.W),ph=Math.round(w.rc[3]*this.H);b.viewport.set(0,0,this.W,this.H);b.scissor.set(px,py,pw,ph);b.scissorTest=true;this.pass(this.mB,b);});b.scissorTest=false;src=b;}
    const B=this.bl;let s=src;for(let i=0;i<B.length;i++){const u=this.mD.uniforms;u.t.value=s.texture;u.p.value.set(.5/(s.width/2),.5/(s.height/2)).multiplyScalar(.5);u.k.value=i?0:1;this.pass(this.mD,B[i]);s=B[i];}
    for(let i=B.length-1;i>0;i--){const u=this.mU.uniforms;u.t.value=B[i].texture;u.p.value.set(1/B[i].width,1/B[i].height);u.k.value=.85;this.pass(this.mU,B[i-1]);}
    const F=this.mF.uniforms;F.t.value=src.texture;F.b.value=B[0].texture;F.uSz.value.set(1/this.W,1/this.H);r.setRenderTarget(null);r.setViewport(0,0,this.W,this.H);this.pass(this.mF,null);}
}
export{T};
