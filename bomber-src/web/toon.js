// アニメ調の 塗り：2段の影＋やわらかい境目、ふちの光、髪の つや。線は 裏返した 形で 描く。
import * as T from 'three';
export const NB=22;
// 舞台と 共有する 光（gfx.js が 書きかえる）
function noSh(){const d=new T.DepthTexture(1,1,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.needsUpdate=true;return d}
export const TU={uSun:{value:new T.Vector3(-.4,.8,.35).normalize()},uSunC:{value:new T.Color(1.05,1.0,.93)},uShC:{value:new T.Color(.62,.60,.80)},uRimC:{value:new T.Color(1,.95,.85)},uFire:{value:null},uFireOn:{value:0},uSh:{value:noSh()},uShM:{value:new T.Matrix4()},uShOn:{value:0},uPx:{value:1/720},uZb:{value:0},uT:{value:0}};
export const SHADOW_GLSL=`uniform highp sampler2DShadow uSh;uniform mat4 uShM;uniform float uShOn;
float sunSh(vec3 w,float b){if(uShOn<.5)return 1.;vec4 p=uShM*vec4(w,1.);p.xyz=p.xyz*.5+.5;if(any(lessThan(p.xy,vec2(0.)))||any(greaterThan(p.xy,vec2(1.))))return 1.;p.z-=b;vec2 px=1./vec2(textureSize(uSh,0));float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*2.2;s+=texture(uSh,vec3(p.xy+o*px,p.z));}return s*.25;}`;
export const FIRE_GLSL=`uniform sampler2D uFire;uniform float uFireOn;
vec3 fireAt(vec3 w){if(uFireOn<.5)return vec3(0.);vec2 u=(w.xz+vec2(9.5,8.5))/vec2(19.,17.);vec3 q=texture2D(uFire,u).rgb;return q*q*6.*exp(-max(w.y-.2,0.)*.9);}`;
const SK=`attribute vec4 si,sw;
#ifdef STAT
mat4 skm(){return mat4(1.);}
#else
uniform mat4 uB[${NB}];mat4 skm(){return uB[int(si.x)]*sw.x+uB[int(si.y)]*sw.y+uB[int(si.z)]*sw.z+uB[int(si.w)]*sw.w;}
#endif
`;
const ZB=`uniform float uZb;vec4 zb(vec4 c,vec3 w){if(uZb>0.){vec4 q=projectionMatrix*viewMatrix*vec4(w+normalize(cameraPosition-w)*uZb,1.);c.z=q.z/q.w*c.w;}return c;}
`;
const V=`${SK}${ZB}attribute vec4 cl;attribute vec4 xx;varying vec3 vN,vW,vC,vO;varying vec4 vX;varying vec3 vV;
void main(){mat4 m=skm();vec4 p=m*vec4(position,1.);vN=normalize(mat3(m)*normal);vec4 w=modelMatrix*p;vN=normalize(mat3(modelMatrix)*vN);vW=w.xyz;vC=cl.rgb;vX=vec4(xx.x,xx.y,(xx.z-128.)/127.,xx.w/255.);vO=position;vV=cameraPosition-w.xyz;gl_Position=zb(projectionMatrix*viewMatrix*w,w.xyz);}`;
const F=`precision highp float;varying vec3 vN,vW,vC,vO;varying vec4 vX;varying vec3 vV;uniform vec3 uSun,uSunC,uShC,uRimC;uniform float uT,uFlash,uGhost;uniform vec3 uFlashC;uniform vec3 uHead,uUp;layout(location=1) out highp vec4 oV;
${SHADOW_GLSL}
${FIRE_GLSL}
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}
 vec3 n=normalize(vN),v=normalize(vV);vec3 c=lin(vC);int m=int(vX.x+.5);
 float nl=dot(n,uSun);float sh=sunSh(vW+n*.03,.0012);
 float soft=m==0?.10:.055;float k=smoothstep(-soft,soft,nl-.06+vX.z);k=min(k,mix(1.,smoothstep(.25,.75,sh),.85));
 vec3 tint=m==0?vec3(1.02,.74,.72):(m==1?vec3(.72,.62,.80):uShC);
 vec3 dk=c*tint;dk=mix(dk,dk*dk*1.25,.18);
 vec3 o=mix(dk,c*uSunC,k);
 // 下からの 照り返し
 o+=c*vec3(.10,.12,.06)*max(-n.y,0.)*(1.-k);
 if(m==1){// 髪の つや（輪）
  vec3 h=normalize(vO-uHead);float y=dot(n,normalize(uUp+v*.55));float r=smoothstep(.80,.86,y)*(1.-smoothstep(.90,.95,y));r*=.55+.45*sin(atan(h.x,h.z)*26.);r=smoothstep(.25,.6,r);o+=(c*.55+.10)*r*k*.75;}
 if(m==3||vX.w>.01){vec3 hh=normalize(uSun+v);float s=pow(max(dot(n,hh),0.),m==3?48.:18.);s=m==3?smoothstep(.35,.5,s):smoothstep(.45,.75,s)*.6;o+=vec3(1.,.97,.9)*s*vX.w*mix(.35,1.,k);
  if(m==3){float e=n.y*.5+.5;o=mix(o,o*mix(vec3(.75,.78,.95),vec3(1.25,1.22,1.12),smoothstep(.35,.62,e)),.6*min(1.,vX.w+.3));}}
 if(m==5)o=c*(1.5+.2*sin(uT*3.));
 // ふちの光
 float fr=1.-max(dot(n,v),0.);float rim=smoothstep(.62,.74,fr)*smoothstep(-.35,.35,dot(n,normalize(uSun*vec3(1.,.25,1.)+vec3(0.,.35,0.))));o+=uRimC*(c*.55+.10)*rim*(m==0?.28:.62);
 vec3 f=fireAt(vW);o+=c*f*.55*(.45+.55*max(0.,n.y*.6+.4));
 o=mix(o,uFlashC,uFlash);
 gl_FragColor=vec4(o,1.);oV=vec4(0.);
#include <colorspace_fragment>
}`;
// 線：太さは 画面の 点で そろえる
const VL=`${SK}${ZB}attribute vec4 cl;attribute vec4 xx;varying vec3 vC;varying vec3 vW;uniform float uPx,uLw;
void main(){mat4 m=skm();vec4 p=m*vec4(position,1.);vec3 n=normalize(mat3(m)*normal);vec4 w=modelMatrix*p;n=normalize(mat3(modelMatrix)*n);vW=w.xyz;vec4 c=zb(projectionMatrix*viewMatrix*w,w.xyz);vec3 vn=mat3(viewMatrix)*n;vec2 d=normalize(vec2(projectionMatrix[0][0]*vn.x,projectionMatrix[1][1]*vn.y)+1e-5);float a=projectionMatrix[1][1]/projectionMatrix[0][0];float L=clamp(length(vn.xy)*1.6,0.,1.);c.xy+=vec2(d.x/a*0.+normalize(vn.xy+1e-5).x/a,normalize(vn.xy+1e-5).y)*uPx*2.*uLw*(xx.y/100.)*L*c.w;c.z+=.0002*c.w;vC=cl.rgb;if(xx.y<1.)c=vec4(2.,2.,2.,0.);gl_Position=c;}`;
const FL=`precision highp float;varying vec3 vC,vW;uniform float uFlash,uGhost;uniform vec3 uFlashC;layout(location=1) out highp vec4 oV;
${FIRE_GLSL}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}vec3 c=vC*vC;float l=max(c.r,max(c.g,c.b));c=mix(vec3(.030,.012,.020),c*.16,.6);vec3 o=c;o+=c*fireAt(vW);gl_FragColor=vec4(mix(o,uFlashC*.6,uFlash*.7),1.);oV=vec4(0.);
#include <colorspace_fragment>
}`;
// 顔の絵：面に 貼る
const VF=`${SK}${ZB}varying vec2 vU;varying vec3 vN,vW,vV;void main(){mat4 m=uB[3];vec4 p=m*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(m)*normal);vec4 w=modelMatrix*p;vW=w.xyz;vV=cameraPosition-w.xyz;vU=uv;gl_Position=zb(projectionMatrix*viewMatrix*w,w.xyz);gl_Position.z-=.0006*gl_Position.w;}`;
const FF=`precision highp float;varying vec2 vU;varying vec3 vN,vW,vV;uniform sampler2D uF;uniform vec3 uSun,uSunC;uniform float uFlash,uGhost;uniform vec3 uFlashC;layout(location=1) out highp vec4 oV;
${SHADOW_GLSL}
${FIRE_GLSL}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}vec4 t=texture2D(uF,vU);if(t.a<.01)discard;vec3 n=normalize(vN);float k=smoothstep(-.1,.1,dot(n,uSun)-.06)*mix(1.,smoothstep(.25,.75,sunSh(vW+n*.03,.0012)),.85);vec3 c=t.rgb;c=c*c*(c*.305306+.682171)+c*.012523;vec3 o=c*mix(vec3(.86,.80,.90),uSunC,k);o+=c*fireAt(vW)*.4;gl_FragColor=vec4(mix(o,uFlashC,uFlash),t.a);oV=vec4(0.);
#include <colorspace_fragment>
}`;
function mk(v,f,u,o){return new T.ShaderMaterial(Object.assign({vertexShader:v,fragmentShader:f.replace('layout(location=1) out highp vec4 oV;',''  ).replace(/oV=vec4\([^)]*\);/g,''),uniforms:u},o))}
const VS=`${SK}void main(){gl_Position=projectionMatrix*viewMatrix*(modelMatrix*(skm()*vec4(position,1.)));}`;const FS='void main(){gl_FragColor=vec4(1.);}';
export function shMat(u,d){return new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:u,defines:d||{},side:T.DoubleSide,colorWrite:false})}
export function toonMats(){const o={uB:{value:Array.from({length:NB},()=>new T.Matrix4())},uFlash:{value:0},uFlashC:{value:new T.Color(1,1,1)},uGhost:{value:0},uHead:{value:new T.Vector3(0,.775,0)},uUp:{value:new T.Vector3(0,1,0)},uLw:{value:1.35},uZb:{value:0},uF:{value:null}};const u=Object.assign({},TU,o);return{u,body:mk(V,F,u,{}),line:mk(VL,FL,u,{side:T.BackSide}),face:mk(VF,FF,u,{transparent:true,depthWrite:false,premultipliedAlpha:false})}}
export function charGeo(g){const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(g.p.a,3));b.setAttribute('normal',new T.BufferAttribute(g.n.a,3,true));b.setAttribute('cl',new T.BufferAttribute(g.c.a,3,true));b.setAttribute('si',new T.BufferAttribute(g.i.a,4));b.setAttribute('sw',new T.BufferAttribute(g.w.a,4,true));b.setAttribute('xx',new T.BufferAttribute(g.x.a,4));b.setIndex(new T.BufferAttribute(g.f.a,1));return b}
export function faceGeo(g){const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(g.p.a,3));b.setAttribute('normal',new T.BufferAttribute(g.n.a,3,true));b.setAttribute('uv',new T.BufferAttribute(g.u.a,2));b.setIndex(new T.BufferAttribute(g.f.a,1));return b}

// 骨の ない 物（爆弾・アイテム）
export function propMats(){const o={uFlash:{value:0},uFlashC:{value:new T.Color(1,1,1)},uGhost:{value:0},uHead:{value:new T.Vector3()},uUp:{value:new T.Vector3(0,1,0)},uLw:{value:1.35}};const u=Object.assign({},TU,o),d={STAT:1};return{u,body:mk(V,F,u,{defines:d}),line:mk(VL,FL,u,{side:T.BackSide,defines:d})}}
