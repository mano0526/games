// 絵。舞台は 先に 描いた 1枚の絵（色・太陽の光・高さ）、動く物は その場で 描いて、光と影を まぜる
import * as T from 'three';
import {Quad,Parts,noise3} from './gl.js';import {TU,SHADOW_GLSL,FIRE_GLSL,charGeo,propMats,shMat} from './toon.js';import {Rig} from './rig.js';import {loadBin} from './bin.js';
import {W,H,TICK,FUSE,FLAME,KSTEP,SD_STEP,SD_TK,T_HARD,T_SOFT,T_PRESS,T_BURN,DX,DY,IT,SPIRAL,CHARS,PCOL,BELT_TK,clamp,lerp} from './data.js';
export const A='bomber/',AV='?v=4';// AV＝素材を 作り直したら 上げる（古い 控えが 残らないように）
// 素材の 置き場
export const Q={L:2,sc:1};// 画質 0〜3
const now=()=>performance.now();
const LV=[{mx:900,ms:0,vol:.4,st:9,bl:4,sh:1024},{mx:1080,ms:4,vol:.5,st:12,bl:5,sh:1536},{mx:1440,ms:4,vol:.5,st:16,bl:6,sh:2048},{mx:2160,ms:4,vol:.5,st:18,bl:6,sh:2048}];
const hex=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
// 舞台ごとの 調子：al こわせるブロックの明るさ・ex 明るさ・cl 雲の影・toon キャラの 光と影の色・dust/chip くだけた時の 色
const LOOK={1:{},2:{dust:[.72,.56,.36],chip:[.70,.45,.22],toon:[[1.05,1.0,.92],[.66,.60,.76]]},3:{cl:.12,dust:[.42,.42,.46],chip:[.62,.52,.38],toon:[[.80,.90,1.10],[.36,.42,.72]]},4:{ex:1.62,walls:[[4,3],[10,3],[4,9],[10,9]],cl:.15,dust:[.80,.84,.92],chip:[.60,.38,.20],toon:[[1.04,1.0,.94],[.62,.70,.95]]},5:{cl:0,dust:[.60,.46,.36],chip:[.72,.50,.28],toon:[[1.05,.92,.80],[.52,.44,.72]]},6:{ex:1.75,cl:0,dust:[.52,.46,.40],chip:[.68,.46,.24],toon:[[1.03,.98,.90],[.56,.56,.72]]}};
// ---- 共有する 値 ----
const U={uP:{value:new T.Vector3()},uF:{value:new T.Vector3()},uR:{value:new T.Vector3()},uUp:{value:new T.Vector3()},uTn:{value:new T.Vector2()},uS:{value:new T.Vector4(1,1,0,0)},uPZ:{value:new T.Vector2()},uT:{value:0},uEx:{value:1.45},uSunE:{value:new T.Vector3()},uAmb:{value:new T.Vector3()},uOcc:{value:null},uMk:{value:null},uDg:{value:null},uKd:{value:null},uNs:{value:null},uFl:{value:null},uCl:{value:.4}};
const CELL=`vec2 cellUV(vec2 w){return (w+vec2(7.5,6.5))/vec2(15.,13.);}`;
const RAY=`uniform vec3 uP,uF,uR,uUp;uniform vec2 uTn;uniform vec4 uS;uniform vec2 uPZ;
vec2 plateNdc(vec2 u){return (u*2.-1.-uS.zw)/uS.xy;}
vec3 rayOf(vec2 n){return uF+n.x*uTn.x*uR+n.y*uTn.y*uUp;}
float zToD(float l){return (uPZ.x+uPZ.y/l)*.5+.5;}
float dToZ(float d){return uPZ.y/((d*2.-1.)-uPZ.x);}`;
const PLATE=`precision highp float;varying vec2 vU;uniform sampler2D tF,tS,tB,tH,uOcc,uMk,uDg,uKd;uniform highp sampler3D uNs;uniform float uT,uEx,uCl,uDim;uniform vec3 uTint;uniform vec2 uIce;
${RAY}
${SHADOW_GLSL}
${FIRE_GLSL}
${CELL}
vec3 dec(vec3 v){return pow(v,vec3(2.4))*2.5;}
void main(){vec2 n=plateNdc(vU);vec2 q=n*.5+.5;vec2 oo=max(-q,q-1.);float ou=max(max(oo.x,oo.y),0.);vec2 qm=1.-abs(1.-mod(q,2.));vec2 qc=clamp(qm,vec2(.002),vec2(.998));float h=texture2D(tH,qc).r*3.12-.4;vec3 d=rayOf(n);float l=(h-uP.y)/d.y;vec3 w=uP+d*l;
 vec3 F=dec(texture2D(tF,qc).rgb),S=F*texture2D(tS,qc).rgb,B=dec(texture2D(tB,qc).rgb);
 float sh=sunSh(w+vec3(0.,.07,0.),.0022);
 float cl=texture(uNs,vec3(w.xz*.028+uT*vec2(.0045,.002),.3)).r;cl=1.-uCl*smoothstep(.50,.72,cl);
 vec3 amb=F-S;
 // こわせる ブロックが 落とす やわらかい 影（すみ）
 float ao=1.;vec2 cu=(w.xz+vec2(7.5,6.5));vec2 ci=floor(cu);if(h<.5&&abs(w.x)<7.&&abs(w.z)<6.){for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=ci+vec2(float(i),float(j));if(texture2D(uOcc,(k+.5)/vec2(15.,13.)).r>.5){vec2 e=max(abs(cu-(k+.5))-.47,0.);float r=length(vec3(e,h*.6));ao*=1.-.62*exp(-r*5.5);}}}
 vec3 c=(amb*ao+S*sh*cl*mix(1.,ao,.35))*uEx*uTint;
 // こげ
 vec3 wf=uP+d*(-uP.y/d.y);wf=mix(wf,w,step(.2,h));cu=wf.xz+vec2(7.5,6.5);ci=floor(cu);vec2 uv=cellUV(wf.xz);vec4 mk=texture2D(uMk,uv);float ns=texture(uNs,vec3(w.xz*.45,.1)).g,ns2=texture(uNs,vec3(w.xz*1.7,.6)).r;float fl=smoothstep(.30,.05,h);float sc=smoothstep(.25,.85,mk.r*1.35-(1.-ns)*.75)*fl;c*=mix(vec3(1.),vec3(.16,.13,.12)+.10*ns2,sc*.86);
 c+=vec3(3.2,.75,.10)*pow(ns2,5.)*smoothstep(.15,.9,mk.g)*sc*1.5;
 // 仕掛け：ベルト（流れる ゴムと 矢印）・ワープの輪
 vec4 kd=texture2D(uKd,(ci+.5)/vec2(15.,13.));vec2 pc=fract(cu)-.5;vec3 gl=vec3(0.);
 if(kd.r>.1&&h<.03){float k=floor(kd.r*4.+.5);vec2 dv=k<1.5?vec2(0.,-1.):k<2.5?vec2(1.,0.):k<3.5?vec2(0.,1.):vec2(-1.,0.);vec2 pv=vec2(-dv.y,dv.x);float w=dot(pc,pv),s=dot(cu,dv)-uT*1.923;vec3 E=c/max(B,vec3(.022));float rb=abs(fract(s*6.)-.5)*2.;vec3 al=vec3(.030,.032,.037)*(.65+.9*smoothstep(.15,.55,rb));float a=fract(s)-.5+abs(w)*.75-.12;float ch=smoothstep(.085,.065,abs(a))*smoothstep(.33,.31,abs(w));al=mix(al,vec3(.80,.40,.035)*(.75+.35*ns2),ch*.92);float en=smoothstep(.455,.44,abs(w));c=mix(c,E*al,en);}
 if(kd.b>.5&&h<.25){float r=length(pc),an=atan(pc.y,pc.x);float sp=.5+.5*sin(an*3.+r*22.-uT*5.);float rg=exp(-pow((r-.385)*26.,2.))+.55*exp(-pow((r-.30)*34.,2.))*step(.0,sin(an*12.+uT*2.));float co=smoothstep(.36,.0,r);c=mix(c,c*vec3(.20,.24,.40),smoothstep(.40,.30,r)*.85);gl+=vec3(.10,.62,1.9)*(rg*1.3+co*sp*.75)+vec3(.55,.8,1.6)*pow(co,6.)*(.7+.3*sin(uT*4.));}
 c+=gl;
 // 火の光
 vec3 f=fireAt(w);c+=(B+.035)*f*1.15*mix(1.,ao,.5);
 // 火が とどく 所の 予告
 vec4 dg=texture2D(uDg,(ci+.5)/vec2(15.,13.));if(dg.r>.004&&h<.2){vec2 e=abs(fract(cu)-.5);float m=max(e.x,e.y);float r=length(max(e-.34,0.));float ed=smoothstep(.050,.075,r)*smoothstep(.125,.100,r),inn=smoothstep(.12,.09,r);vec3 dc=mix(vec3(1.,.50,.12),vec3(1.,.16,.07),dg.g);float st=.5+.5*sin((w.x+w.z)*16.-uT*5.);
  c=mix(c,c*vec3(1.05,.62,.42)+dc*.10,inn*dg.r*.75);c+=dc*(ed*1.15+inn*.22*dg.g*st)*dg.r;}
 c=mix(c,vec3(.011,.0085,.026),smoothstep(-.03,.045,ou))*uDim;
 gl_FragColor=vec4(c,1.);gl_FragDepth=zToD(l);}`;
// ---- ブロック ----
const BV=`attribute vec2 u;attribute float pi;varying vec2 vU;varying vec3 vW;varying vec4 vR;varying float vG;
#ifdef BRK
uniform vec4 uA[NP],uB4[NP];uniform vec3 uC[NP];uniform vec3 uO;uniform float uRot;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
varying vec4 vQ;
#else
attribute vec4 io;attribute vec2 iz;
#endif
void main(){vU=u;
#ifdef BRK
 int k=int(pi+.5);vec3 c=uC[k];vec3 p=(position-c)*uA[k].w;vQ=uB4[k];p=qr(uB4[k],p);float cs=cos(uRot),sn=sin(uRot);vR=vec4(cs,sn,1.,0.);vec3 q=uA[k].xyz+p;vG=uA[k].w;vec4 w=vec4(uO+q,1.);
#else
 float cs=cos(io.z),sn=sin(io.z);vec3 p=position;p.xz*=1.+iz.x*.12;p.y*=1.-iz.x*.22;p=vec3(cs*p.x+sn*p.z,p.y,-sn*p.x+cs*p.z);vR=vec4(cs,sn,0.,0.);vG=1.;vec4 w=vec4(p+vec3(io.x,io.w,io.y),1.);
#endif
 vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const BF=`precision highp float;varying vec2 vU;varying vec3 vW;varying vec4 vR;varying float vG;uniform sampler2D tA,tN,tO;uniform vec3 uSun,uSunE,uAmb;uniform float uEx,uT,uHot,uAl;uniform highp sampler3D uNs;uniform float uCl;
#ifdef BRK
varying vec4 vQ;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
${SHADOW_GLSL}
${FIRE_GLSL}
void main(){vec3 a=pow(texture2D(tA,vU).rgb,vec3(2.2))*uAl;vec3 n=normalize(texture2D(tN,vU).rgb*2.-1.);float ao=texture2D(tO,vU).r;
#ifdef BRK
 n=qr(vQ,n);
#else
 n=vec3(vR.x*n.x+vR.y*n.z,n.y,-vR.y*n.x+vR.x*n.z);
#endif
 float cl=texture(uNs,vec3(vW.xz*.028+uT*vec2(.0045,.002),.3)).r;cl=1.-uCl*smoothstep(.50,.72,cl);
 float nl=max(dot(n,uSun),0.);float sh=sunSh(vW+n*.05,.0016);
 float dn=mix(.42,1.,smoothstep(0.,.85,vW.y+max(n.y,0.)*.5));
 vec3 c=a*(uSunE/uSun.y*nl*sh*cl+uAmb*(.62+.38*n.y)*mix(.30,1.,ao)*dn+vec3(.03,.045,.012)*max(-n.y+.4,0.)*dn)*uEx;
 c+=a*fireAt(vW)*(.5+.5*max(n.y+.5,0.))*1.1;
 float hn=texture(uNs,vW*1.3).g;c=mix(c,c*vec3(.30,.24,.22),uHot*.75);c+=vec3(3.0,.62,.08)*pow(hn,5.)*uHot*uHot*2.;
 gl_FragColor=vec4(c,1.);}`;
const BSF='void main(){gl_FragColor=vec4(1.);}';
// ---- 床の しるし：足もとの 影・輪 ----
const DV=`attribute vec4 io;attribute vec4 ic;varying vec2 vU;varying vec4 vC;varying float vK;void main(){vU=position.xz;vC=ic;vK=floor(io.w);float s=io.z;vec4 w=vec4(io.x+position.x*s,.03,io.y+position.z*s,1.);vec4 v=viewMatrix*w;v.z+=.10;gl_Position=projectionMatrix*v;}`;
const DF=`varying vec2 vU;varying vec4 vC;varying float vK;uniform float uT;void main(){float r=length(vU);if(vK<.5){float a=smoothstep(1.,.15,r)*vC.a;gl_FragColor=vec4(0.,0.,0.,a);}
 else if(vK<1.5){float a=(smoothstep(.72,.80,r)*smoothstep(.98,.90,r)+.22*smoothstep(1.,0.,r))*vC.a;gl_FragColor=vec4(vC.rgb*a,a*.25);}
 else if(vK<2.5){float an=atan(vU.y,vU.x);float a=smoothstep(.70,.76,r)*smoothstep(.95,.89,r)*smoothstep(-.1,.1,sin(an*4.+uT*2.4)+.55);a=max(a,.16*smoothstep(.95,.3,r))*vC.a;gl_FragColor=vec4(vC.rgb*a,a*.65);}
 else{float a=smoothstep(1.,.0,r);a=a*a*vC.a;gl_FragColor=vec4(vC.rgb*a,0.);}}`;
// ---- 炎と 煙（中を すすみながら 足していく） ----
const VOL=`precision highp float;varying vec2 vU;uniform sampler2D tD,uFl;uniform highp sampler3D uNs;uniform float uT,uFr;uniform vec3 uSunE,uAmb;uniform float uEx;
${RAY}
${CELL}
void main(){vec2 n=plateNdc(vU);vec3 d=rayOf(n);float zs=dToZ(texture2D(tD,vU).r);float y0=2.0;float l0=(y0-uP.y)/d.y,l1=min((.0-uP.y)/d.y,zs);
 vec4 o=vec4(0.);if(l1<=l0){gl_FragColor=o;return;}
 vec2 w0=(uP+d*l0).xz,w1=(uP+d*l1).xz;vec2 lo=min(w0,w1),hi=max(w0,w1);
 float any=0.;for(int i=0;i<4;i++){vec4 m=textureLod(uFl,cellUV(mix(w0,w1,(float(i)+.5)/4.)),2.);any+=m.r+m.b;}if(any<.004){gl_FragColor=o;return;}
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uFr*.618);float dl=(l1-l0)/float(NS);float ly=dl*-d.y;
 float T=1.;vec3 C=vec3(0.);
 for(int i=0;i<NS;i++){float l=l0+(float(i)+j)*dl;vec3 p=uP+d*l;
  float n1=texture(uNs,p*vec3(.55,.42,.55)+vec3(0.,-uT*.62,uT*.05)).r;float n2=texture(uNs,p*vec3(1.35,1.0,1.35)+vec3(uT*.08,-uT*1.35,0.)).g;
  vec2 wb=(vec2(n1,n2)-.5)*.42*(.25+p.y);vec4 m=texture2D(uFl,cellUV(p.xz+wb));
  float nn=n1*.6+n2*.4;
  float hf=.42+.62*m.r;float df=m.r*1.55-p.y/hf*.72-(1.-nn)*1.05+.10;float fd=clamp(df*3.2,0.,1.)*step(.02,m.r);
  float tm=clamp(df*.82+m.g*.27-.09+(n2-.5)*.95,0.,1.);
  vec3 fc=mix(vec3(.38,.030,.010),vec3(1.35,.17,.015),smoothstep(.02,.26,tm));fc=mix(fc,vec3(2.2,.56,.04),smoothstep(.24,.52,tm));fc=mix(fc,vec3(2.7,1.12,.17),smoothstep(.50,.78,tm));fc=mix(fc,vec3(3.8,3.1,2.1),smoothstep(.80,1.,tm));
  float a=1.-exp(-fd*ly*7.);C+=T*a*fc*.80;T*=1.-a*.92;
  float sy=smoothstep(0.,.5,p.y)*smoothstep(2.,.9,p.y);vec2 w2=(vec2(n1,n2)-.5)*(.5+p.y*.9);float mb=texture2D(uFl,cellUV(p.xz+w2)).b;float ds=clamp((mb*1.5-(1.-nn)*1.35)*2.2,0.,1.)*sy;
  if(ds>.002){float a2=1.-exp(-ds*ly*2.6);float up=texture(uNs,(p+vec3(-.10,.16,-.06))*vec3(.55,.42,.55)+vec3(0.,-uT*.62,uT*.05)).r;float li=clamp(.55+(n1-up)*3.2,.15,1.25);vec3 sc=vec3(.40,.36,.34)*(uSunE*1.15*li+uAmb*.85)*uEx+vec3(1.5,.42,.08)*m.r*.7;C+=T*a2*sc;T*=1.-a2;}
  if(T<.02)break;}
 gl_FragColor=vec4(C,1.-T);}`;
// ---- しあげ ----
const DOWN=`varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vU).rgb*4.;c+=texture2D(t,vU+px*vec2(-1.,-1.)).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb+texture2D(t,vU+px*vec2(1.,1.)).rgb;c*=.125;if(k>.5){float l=max(c.r,max(c.g,c.b));c=min(c,vec3(8.))*smoothstep(1.1,2.4,l);}gl_FragColor=vec4(c,1.);}`;
const UPS=`varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,vU+px*vec2(-1.,0.)).rgb*2.+texture2D(t,vU+px*vec2(1.,0.)).rgb*2.+texture2D(t,vU+px*vec2(0.,1.)).rgb*2.+texture2D(t,vU+px*vec2(0.,-1.)).rgb*2.;c+=texture2D(t,vU+px).rgb+texture2D(t,vU-px).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/12.*k,1.);}`;
const POST=`precision highp float;varying vec2 vU;uniform sampler2D tC,tV,tB;uniform vec4 uW[6];uniform float uAsp,uVol,uFlash,uVig,uSat,uSlow,uT;uniform vec2 uMv,uPx;uniform vec3 uFad;
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
vec3 get(vec2 u){vec3 c=texture2D(tC,u).rgb;if(uVol>.5){vec4 v=texture2D(tV,u);c=c*(1.-v.a)+v.rgb;}return c;}
void main(){vec2 u=vU,of=vec2(0.);float hl=0.;for(int i=0;i<6;i++){if(uW[i].w<=0.)continue;vec2 d=(vU-uW[i].xy)*vec2(uAsp,1.);float r=length(d);float b=r-uW[i].z;float g=exp(-b*b*900.);of-=d/max(r,.001)*g*uW[i].w*vec2(1./uAsp,1.);hl+=g*uW[i].w;}
 u+=of;vec3 c;if(dot(uMv,uMv)>1e-7){c=vec3(0.);for(int i=0;i<6;i++)c+=get(u+uMv*(float(i)/5.-.5));c/=6.;}else c=get(u);
 if(hl>.0005){c.r=mix(c.r,get(u+of*.5).r,.8);c.b=mix(c.b,get(u-of*.4).b,.8);c+=hl*2.2*vec3(1.,.8,.55)*.3;}
 vec3 bl=texture2D(tB,vU).rgb;c+=bl*.50;
 // 色：影は すこし 青く、明るい所は あたたかく
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c*=mix(vec3(.95,.99,1.07),vec3(1.03,1.005,.965),smoothstep(.02,.55,l));
 vec2 v=(vU-.5)*vec2(min(uAsp,1.9)/1.6,1.);c*=1.-uVig*smoothstep(.30,1.05,length(v)*1.35);
 c*=1.+uFlash*vec3(1.1,.95,.7);
 // 明るすぎる所だけ まるめる（キャラの色は そのまま）
 vec3 x=max(c-.70,0.);c=min(c,.70)+.30*(1.-exp(-x/.30*.85));float pk=max(l-1.4,0.);c=mix(c,vec3(1.),1.-exp(-pk*.25));
 c=mix(c,uFad,uSlow);c=enc(c);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`;
export class Gfx{
 constructor(cv){this.cv=cv;const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,depth:false});r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=false;r.info.autoReset=false;
  this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(15,2.2,30,75);this.cam.matrixAutoUpdate=false;this.P0=new T.Matrix4();this.in={l:0,r:0,t:0,b:0};this.shk=0;this.zoom={k:0,x:0,y:0,to:0};this.wv=[];this.rigs=new Map();this.bombs=new Map();this.items=new Map();this.brk=[];this.booms=[];this.dead={};this.flash=0;this.fr=0;this.mode='game';this.dim=1;this.vis={};
  this.fl=new Uint8Array(120*104*4);this.tFl=new T.DataTexture(this.fl,120,104);this.tFl.minFilter=T.LinearMipmapLinearFilter;this.tFl.magFilter=T.LinearFilter;this.tFl.generateMipmaps=true;U.uFl.value=this.tFl;
  const dt=(w,h,f)=>{const a=new Uint8Array(w*h*4),t=new T.DataTexture(a,w,h);t.minFilter=t.magFilter=f;t.needsUpdate=true;return[a,t]};[this.occ,this.tOcc]=dt(W,H,T.NearestFilter);[this.mk,this.tMk]=dt(W,H,T.LinearFilter);[this.dg,this.tDg]=dt(W,H,T.NearestFilter);[this.fg,this.tFg]=dt(57,51,T.LinearFilter);U.uOcc.value=this.tOcc;U.uMk.value=this.tMk;U.uDg.value=this.tDg;[this.kd,this.tKd]=dt(W,H,T.NearestFilter);U.uKd.value=this.tKd;TU.uFire.value=this.tFg;TU.uFireOn.value=1;this.sm=new Float32Array(W*H);this.em=new Float32Array(W*H);
  U.uNs.value=noise3(32);U.uT=TU.uT;
  this.scT=new Quad(DOWN,{t:{value:null},px:{value:new T.Vector2()},k:{value:0}});this.scU=new Quad(UPS,{t:{value:null},px:{value:new T.Vector2()},k:{value:1}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor});
  this.post=new Quad(POST,{tC:{value:null},tV:{value:null},tB:{value:null},uW:{value:Array.from({length:6},()=>new T.Vector4())},uAsp:{value:1},uVol:{value:0},uFlash:{value:0},uVig:{value:.42},uSat:{value:1.10},uSlow:{value:0},uFad:{value:new T.Color(0,0,0)},uT:U.uT,uMv:{value:new T.Vector2()},uPx:{value:new T.Vector2()}});
  this.plate=new Quad(PLATE,Object.assign({tF:{value:null},tS:{value:null},tB:{value:null},tH:{value:null},uDim:{value:1},uTint:{value:new T.Vector3(1,1,1)},uIce:{value:new T.Vector2()},uFire:TU.uFire,uFireOn:TU.uFireOn,uSh:TU.uSh,uShM:TU.uShM,uShOn:TU.uShOn},U),{depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth});
  this.parts=new Parts(1500);this.scene.add(this.parts.mesh);this.decals();this.shadow();this.setQ(Q.L)}
 setQ(l){Q.L=l;const q=LV[l];if(this.vol)this.vol.m.dispose();this.vol=new Quad(VOL,Object.assign({tD:{value:null},uFr:{value:0}},U),{defines:{NS:q.st}});this.shadow();this.size()}
 shadow(){const n=LV[Q.L].sh;if(this.srt){if(this.srt.width===n)return;this.srt.dispose()}const d=new T.DepthTexture(n,n,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;this.srt=new T.WebGLRenderTarget(n,n,{depthTexture:d,minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.scam=new T.OrthographicCamera(-9.4,9.4,8.6,-8.6,1,40);this.scam.layers.set(1);TU.uSh.value=d;TU.uShOn.value=1;this.r.setRenderTarget(this.srt);this.r.clear(false,true,false);this.r.setRenderTarget(null);this.setSun()}
 setSun(){const s=TU.uSun.value;this.scam.position.copy(s).multiplyScalar(20);this.scam.up.set(0,0,-1);this.scam.lookAt(0,0,0);this.scam.updateMatrixWorld();this.scam.updateProjectionMatrix();TU.uShM.value.multiplyMatrices(this.scam.projectionMatrix,this.scam.matrixWorldInverse)}
 async load(on){const t=async(k,u)=>{this[k]=await loadBin(A+u+AV)};await Promise.all([t('chars','chars.bin.gz'),t('props','props.bin.gz')]);this.pg={};for(const k in this.props)if(k!=='_')this.pg[k]=charGeo(this.props[k]);this.hardSh()}
 tex(u,o){return new Promise((ok,ng)=>new T.TextureLoader().load(A+u+AV,t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=4;Object.assign(t,o);t.needsUpdate=true;ok(t)},undefined,()=>ng(Error('読めない '+u))))}
 // 舞台を 読む（1度 読んだら とっておく）
 async stage(k){this.want=k;if(!this.ST)this.ST={};let s=this.ST[k];if(!s){const n='s'+k,big=Q.L>=2&&!(navigator.deviceMemory<4);const nm={generateMipmaps:false,minFilter:T.LinearFilter};const c=await(await fetch(A+n+'.json'+AV)).json();const sz=c.sizes||[c.w];const w=sz.find(v=>v<=(Q.L>=2?9999:Q.L?2560:1600))||sz[sz.length-1];const x=w===sz[0]?'':'_'+w;
   const[F,S,B,D,a,b,o,g,pa,pb,po,pg]=await Promise.all([this.tex(n+'_f'+x+'.webp',nm),this.tex(n+'_s'+x+'.webp',nm),this.tex(n+'_b'+x+'.webp',nm),this.tex(n+'_d'+x+'.webp',{generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),this.tex('soft'+k+'_a.webp'),this.tex('soft'+k+'_n.webp'),this.tex('soft'+k+'_o.webp'),loadBin(A+'soft'+k+'.bin'+AV),this.tex('press_a.webp'),this.tex('press_n.webp'),this.tex('press_o.webp'),loadBin(A+'press.bin'+AV)]);
   s=this.ST[k]={c,F,S,B,D,soft:this.blocks(g,a,b,o,120),press:this.P||(this.P=this.blocks(pg,pa,pb,po,100))};s.press.mu.uAl.value=2.3}
  if(this.want!==k)return;if(this.cur){this.cur.soft.vis(0)}this.cur=s;s.soft.vis(1);const c=Object.assign({},s.c,LOOK[k]);s.c=c;s.soft.mu.uAl.value=c.al||1.35;this.hardSh(c.walls);const p=this.plate.m.uniforms;p.tF.value=s.F;p.tS.value=s.S;p.tB.value=s.B;p.tH.value=s.D;TU.uSun.value.set(...c.sun).normalize();U.uSunE.value.set(...c.sunE);U.uAmb.value.set(...c.ambE);U.uEx.value=c.ex||1.45;U.uCl.value=c.cl??.4;{const q=c.toon||[[1.03,1.0,.93],[.60,.60,.80]];TU.uSunC.value.setRGB(...q[0]);TU.uShC.value.setRGB(...q[1])}
  const P=new T.Vector3(...c.pos),G=new T.Vector3(...c.tgt),cam=this.cam;cam.position.copy(P);cam.up.set(0,1,0);cam.updateMatrix();cam.updateMatrixWorld(true);cam.lookAt(G);cam.updateMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();const f=G.clone().sub(P).normalize(),r=new T.Vector3().crossVectors(f,cam.up).normalize(),u=new T.Vector3().crossVectors(r,f);const t=Math.tan(c.fov*Math.PI/360);U.uP.value.copy(P);U.uF.value.copy(f);U.uR.value.copy(r);U.uUp.value.copy(u);U.uTn.value.set(t*c.aspect,t);const n=cam.near,q=cam.far;U.uPZ.value.set((q+n)/(q-n),-2*q*n/(q-n));this.P0.set(1/(t*c.aspect),0,0,0,0,1/t,0,0,0,0,-(q+n)/(q-n),-2*q*n/(q-n),0,0,-1,0);
  // 盤の わく（絵の中の 位置）
  const b=[9,9,-9,-9];const v=new T.Vector3();for(const x of[-7.75,7.75])for(const z of[-6.75,6.75])for(const y of[0,1.35]){v.set(x,y,z).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(this.P0);b[0]=Math.min(b[0],v.x);b[1]=Math.min(b[1],v.y);b[2]=Math.max(b[2],v.x);b[3]=Math.max(b[3],v.y)}this.bb=b;this.asp=c.aspect;this.setSun();this.size()}
 blocks(b,a,n,o,max){const G=[];const R=[];const mu=Object.assign({tA:{value:a},tN:{value:n},tO:{value:o},uSun:TU.uSun,uFire:TU.uFire,uFireOn:TU.uFireOn,uSh:TU.uSh,uShM:TU.uShM,uShOn:TU.uShOn,uHot:{value:0},uAl:{value:1}},U);const mat=new T.ShaderMaterial({vertexShader:BV,fragmentShader:BF,uniforms:mu});const sm=new T.ShaderMaterial({vertexShader:BV,fragmentShader:BSF,colorWrite:false,side:T.DoubleSide});const nv=b._.nv,NP=b.v0.c.a.length/3;for(let v=0;v<nv;v++){const s=b['v'+v],g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(s.p.a,3));
    // 4しゅるいの 絵は 1枚に ならんでいる
    const k=b._.k,u=new Float32Array(s.u.a.length);for(let i=0;i<u.length;i+=2){u[i]=(s.u.a[i]+v%k)/k;u[i+1]=(s.u.a[i+1]+(v/k|0))/k}g.setAttribute('u',new T.BufferAttribute(u,2));g.setAttribute('pi',new T.BufferAttribute(new Float32Array(s.i.a),1));g.setIndex(new T.BufferAttribute(s.f.a,1));const io=new T.InstancedBufferAttribute(new Float32Array(max*4),4),iz=new T.InstancedBufferAttribute(new Float32Array(max*2),2);io.setUsage(T.DynamicDrawUsage);iz.setUsage(T.DynamicDrawUsage);g.setAttribute('io',io);g.setAttribute('iz',iz);g.instanceCount=0;const m=new T.Mesh(g,mat),q=new T.Mesh(g,sm);m.frustumCulled=q.frustumCulled=false;q.layers.set(1);this.scene.add(m,q);G.push(g);R.push(m,q)}
  const self={G,nv,NP,mu,b,R0:()=>mat,n:G.map(()=>0),begin(){this.n.fill(0)},put(v,x,z,r,y,sq){const g=G[v%nv],i=this.n[v%nv]++;const a=g.attributes.io.array;a[i*4]=x;a[i*4+1]=z;a[i*4+2]=r;a[i*4+3]=y||0;g.attributes.iz.array[i*2]=sq||0},end(){G.forEach((g,i)=>{g.instanceCount=this.n[i];g.attributes.io.needsUpdate=g.attributes.iz.needsUpdate=true})},vis(k){R.forEach(m=>m.visible=!!k)}};return self}
 // 動かない ブロックの かげ（キャラや 物に 落とす分。絵の中の 影は もう 描いてある）
 hardSh(ex=[]){if(this.hm){this.hm.removeFromParent();this.hm.dispose();this.hm=null}const g=new T.BoxGeometry(.76,.56,.76);const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({colorWrite:false}),W*H);let n=0;const M=new T.Matrix4();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x===0||y===0||x===W-1||y===H-1||x%2===0&&y%2===0||ex.some(e=>e[0]===x&&e[1]===y))m.setMatrixAt(n++,M.makeTranslation(x-7,.28,y-6));m.count=n;m.layers.set(1);m.frustumCulled=false;this.scene.add(m);this.hm=m}
 decals(){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,-1,0,1,1,0,1,1,0,-1]),3));g.setIndex([0,1,2,0,2,3]);const N=160;const a=new T.InstancedBufferAttribute(new Float32Array(N*4),4),c=new T.InstancedBufferAttribute(new Float32Array(N*4),4);g.setAttribute('io',a);g.setAttribute('ic',c);const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:DV,fragmentShader:DF,uniforms:{uT:U.uT},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=-5;this.scene.add(m);this.dc={g,a:a.array,c:c.array,n:0,N}}
 dec(x,z,s,k,c,al){const d=this.dc;if(d.n>=d.N)return;const i=d.n++*4;d.a[i]=x;d.a[i+1]=z;d.a[i+2]=s;d.a[i+3]=k;d.c[i]=c?c[0]:0;d.c[i+1]=c?c[1]:0;d.c[i+2]=c?c[2]:0;d.c[i+3]=al}
 size(){const q=LV[Q.L],cw=this.cv.clientWidth||innerWidth,ch=this.cv.clientHeight||innerHeight;const dp=Math.min(devicePixelRatio||1,q.mx/Math.min(cw,ch))*Q.sc;const w=this.w=Math.max(2,Math.round(cw*dp)),h=this.h=Math.max(2,Math.round(ch*dp));this.dp=dp;this.r.setPixelRatio(1);this.r.setSize(w,h,false);for(const k of['rt','vt'])if(this[k])this[k].dispose();if(this.bl)this.bl.forEach(t=>t.dispose());const d=new T.DepthTexture(w,h,T.UnsignedIntType);this.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:q.ms,depthTexture:d,minFilter:T.LinearFilter,magFilter:T.LinearFilter});const vw=Math.max(2,Math.round(w*q.vol)),vh=Math.max(2,Math.round(h*q.vol));this.vt=new T.WebGLRenderTarget(vw,vh,{type:T.HalfFloatType,depthBuffer:false});this.bl=[];let a=w>>1,b=h>>1;for(let i=0;i<q.bl;i++){this.bl.push(new T.WebGLRenderTarget(Math.max(a,2),Math.max(b,2),{type:T.HalfFloatType,depthBuffer:false}));a>>=1;b>>=1}TU.uPx.value=1/h;this.lay()}
 // 盤が HUD の 内がわに いっぱいに 入るように
 lay(){if(!this.bb)return;const{w,h,dp,bb}=this,i=this.in;const x0=i.l*dp,x1=w-i.r*dp,y0=i.t*dp,y1=h-i.b*dp;const A_=this.asp;let k=Math.min((x1-x0)/((bb[2]-bb[0])*A_),(y1-y0)/(bb[3]-bb[1]));if(w>h*1.05||i.cv)k=Math.max(k,h*.503);const cx=(x0+x1)/2,cy=(y0+y1)/2;const sx=A_*k*2/w,sy=k*2/h;let ox=cx/w*2-1-(bb[0]+bb[2])/2*sx,oy=1-cy/h*2-(bb[1]+bb[3])/2*sy;if(sy>=1)oy=clamp(oy,1.004-sy,sy-1.004);if(sx>=1)ox=clamp(ox,1.004-sx,sx-1.004);this.L0=[sx,sy,ox,oy];this.lw=clamp(k/420,.55,2.6)}
 view(dt){const L=this.L0;if(!L)return;const z=this.zoom;z.k+=(z.to-z.k)*Math.min(1,dt*4.5);const v=this.V3||(this.V3=new T.Vector3());let[sx,sy,ox,oy]=L;if(z.k>.002){v.set(z.x,.5,z.y).applyMatrix4(this.cam.matrixWorldInverse).applyMatrix4(this.P0);const m=1+z.k*(z.m||.9);const nx=v.x*sx*m,ny=v.y*sy*m;ox=lerp(ox,-nx,Math.min(1,z.k));oy=lerp(oy,-ny+(z.oy||0),Math.min(1,z.k));sx*=m;sy*=m}
  this.shk=Math.max(0,this.shk-dt*1.9);const s=this.shk*this.shk*(this.noShake?0:1),t=now()/1000;const px=(Math.sin(t*71)+Math.sin(t*43+1))*.0075*s,py=(Math.sin(t*63+2)+Math.sin(t*37))*.010*s;ox+=px;oy+=py;const o=U.uS.value;const mv=this.post.m.uniforms.uMv.value;if(this.fr>2&&!this.cut)mv.set((ox-o.z)*.25,(oy-o.w)*.25).clampLength(0,.02);else mv.set(0,0);this.cut=0;o.set(sx,sy,ox,oy);const p=this.P0.elements,m=this.cam.projectionMatrix.elements;for(let i=0;i<16;i+=4){m[i]=p[i]*sx+p[i+3]*ox;m[i+1]=p[i+1]*sy+p[i+3]*oy;m[i+2]=p[i+2];m[i+3]=p[i+3]}this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert()}
 // 世界 → 画面（CSSの px）
 scr(x,y,z){const v=(this.V4||(this.V4=new T.Vector3())).set(x,y,z).applyMatrix4(this.cam.matrixWorldInverse).applyMatrix4(this.cam.projectionMatrix);return[(v.x*.5+.5)*this.w/this.dp,(.5-v.y*.5)*this.h/this.dp]}
 wave(x,z,k){if(this.wv.length>5)this.wv.shift();this.wv.push({x,z,t:0,k})}
 draw(dt){const r=this.r,q=LV[Q.L];if(!this.cur)return;this.fr++;TU.uT.value+=dt;r.info.reset();this.dc.g.instanceCount=this.dc.n;this.dc.g.attributes.io.needsUpdate=this.dc.g.attributes.ic.needsUpdate=true;this.dc.n=0;this.view(dt);this.parts.update(dt);
  r.setRenderTarget(this.srt);r.clear(false,true,false);r.render(this.scene,this.scam);
  r.setRenderTarget(this.rt);r.clear(true,true,false);this.plate.m.uniforms.uDim.value=1;this.plate.draw(r,this.rt);r.render(this.scene,this.cam);
  const V=this.booms.length>0;if(V){const u=this.vol.m.uniforms;u.tD.value=this.rt.depthTexture;u.uFr.value=this.fr%64;this.vol.draw(r,this.vt)}
  // メニューや 結果の 時は 盤ぜんたいを 暗く（ブロックや 人も いっしょに）
  if(this.dim<1){const D=this.dq||(this.dq=new Quad('uniform float k;void main(){gl_FragColor=vec4(.010,.008,.022,k);}',{k:{value:0}},{transparent:true,blending:T.NormalBlending}));D.m.uniforms.k.value=(1-this.dim)*.92;D.draw(r,this.rt)}
  if(this.front)this.front(r,dt);
  let s=this.rt.texture,sw=this.w,sh=this.h;const D=this.scT,E=this.scU;this.bl.forEach((t,i)=>{D.m.uniforms.t.value=s;D.m.uniforms.px.value.set(1/sw,1/sh);D.m.uniforms.k.value=i?0:1;D.draw(r,t);if(i===0&&V){this.volB(r,t)}s=t.texture;sw=t.width;sh=t.height});for(let i=this.bl.length-1;i>0;i--){const a=this.bl[i];E.m.uniforms.t.value=a.texture;E.m.uniforms.px.value.set(1/a.width,1/a.height);E.m.uniforms.k.value=.82;E.draw(r,this.bl[i-1])}
  const u=this.post.m.uniforms;u.tC.value=this.rt.texture;u.tV.value=this.vt.texture;u.tB.value=this.bl[0].texture;u.uAsp.value=this.w/this.h;u.uVol.value=V?1:0;this.flash=Math.max(0,this.flash-dt*3.2);u.uFlash.value=this.flash*this.flash*(this.noFlash?.1:.5);for(let i=0;i<6;i++){const w=this.wv[i],o=u.uW.value[i];if(!w){o.w=0;continue}w.t+=dt;const k=w.t/.42;if(k>=1){this.wv.splice(i,1);i--;continue}const p=this.scr(w.x,.3,w.z);const px=this.L0[1]*.077;o.set(p[0]*this.dp/this.w,1-p[1]*this.dp/this.h,(1-(1-k)*(1-k))*w.k*px*.55,.012*(1-k)*(1-k))}
  this.post.draw(r,null)}
 volB(r,t){const D=this.vB||(this.vB=new Quad('varying vec2 vU;uniform sampler2D t;void main(){vec4 v=texture2D(t,vU);float l=max(v.r,max(v.g,v.b));gl_FragColor=vec4(min(v.rgb,vec3(6.))*smoothstep(.9,2.2,l)*.75,0.);}',{t:{value:null}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}));D.m.uniforms.t.value=this.vt.texture;D.draw(r,t)}
}
export {U,LV,hex,now};
