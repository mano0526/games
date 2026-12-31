// 材質：実物スキャンの絵＋焼いた光＋ぬれ・さび・インク を まとめて計算する
import * as T from 'three'; import { NOISE } from './util.js';
export const U = { uT: { value: 0 }, uWater: { value: .4 }, uWet: { value: .6 }, uInk: { value: null }, uLM: { value: null }, uSun: { value: new T.Vector3() }, uSunC: { value: new T.Color() }, uGust: { value: 0 }, uAmb: { value: 1 }, uFill: { value: .1 }, uFA: { value: new T.Color() }, uF0: { value: new T.Color() }, uF1: { value: new T.Color() }, uGlr: { value: new T.Color() }, uTone: { value: new T.Vector3(1, .42, 1) }, uLH: { value: 0 }, uFlash: { value: new T.Vector4() }, uFlashC: { value: new T.Color(0, 0, 0) }, uStorm: { value: 0 }, uNight: { value: 0 }, uSnow: { value: 0 }, uRim: { value: .8 }, uShel: { value: new T.Vector4() }, uLp: { value: Array.from({ length: 5 }, () => new T.Vector4()) }, uNear: { value: 0 }, uBm: { value: new T.Vector4() }, uBmK: { value: 0 }, uNr: { value: 1 }, uMe: { value: new T.Vector4(0, 0, -5, 0) }, uFd: { value: [0, 1, 2].map(() => new T.Vector4()) }, uMw: { value: new T.Vector2() }, uRu: { value: null }, uSD: { value: null },
  uInkA: { value: new T.Color(.012, .30, .50) }, uInkB: { value: new T.Color(.085, .37, .016) }, uHb: { value: new T.Color(.11, .24, .02) }, uGlowA: { value: new T.Color(.02, .55, .85) } };
const VP = /* glsl */`
varying vec3 vW; varying vec3 vWN; varying vec3 vOP; varying vec2 vUA;
#ifdef TINT
attribute vec4 tint; varying vec3 vTint;
#endif
#ifdef LIT
attribute vec4 lit; varying vec3 vLit;
#endif
#ifdef STAGE
attribute vec2 uv2; varying vec2 vU2;
#endif
#ifdef XATT
attribute vec4 x; varying vec4 vX;
#endif
#ifdef INST
attribute vec4 iA; attribute vec4 iB; varying vec4 vIA; varying vec4 vIB;
#endif
uniform float uT;`;
const FP = /* glsl */`
varying vec3 vW; varying vec3 vWN; varying vec3 vOP; varying vec2 vUA; uniform float uFill,uT,uWater,uWet,uAmb,uLH,uNight,uSnow,uRim; uniform vec4 uShel; uniform vec4 uLp[5]; uniform vec4 uBm; uniform float uBmK; uniform vec3 uInkA,uInkB,uGlowA,uMul,uSun,uSunC; uniform sampler2D uC,uN,uM,uInk,uLM; uniform vec4 uFlash; uniform vec3 uFlashC; uniform vec4 uP; uniform float uNear,uNr; uniform vec4 uMe; uniform vec4 uFd[3]; uniform vec2 uMw; uniform sampler2D uRu,uSD;
#ifdef TINT
varying vec3 vTint;
#endif
#ifdef LIT
varying vec3 vLit;
#endif
#ifdef STAGE
varying vec2 vU2;
#endif
#ifdef XATT
varying vec4 vX;
#endif
#ifdef INST
varying vec4 vIA; varying vec4 vIB;
#endif
${NOISE}
mat3 tfr(vec3 p,vec3 n,vec2 uv){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 q1=cross(b,n),q0=cross(n,a);vec3 t=q1*c.x+q0*d.x,s=q1*c.y+q0*d.y;float m=max(dot(t,t),dot(s,s));float k=m==0.?0.:inversesqrt(m);return mat3(t*k,s*k,n);}
vec3 bumpN(vec3 n,float h,float s){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*s;return normalize(abs(d)*n-g);}
vec3 gTD=vec3(0.); float gR,gMt,gAO=1.,gCav=1.; vec3 gEm=vec3(0.),gLM=vec3(0.),gNm=vec3(0,0,1); float gH=0.,gHs=0.,gSkin=0.;`;
const LIGHT = /* glsl */`
#if defined( RE_IndirectDiffuse )
#if defined(STAGE)||(defined(LIT)&&!defined(DYN))
 { float fl=dot(gLM,vec3(.3,.6,.1)); gLM+=vec3(.86,1.,1.22)*uFill*(1.-smoothstep(0.,uFill*3.,fl)); } // 坂の下・箱の中が 真っ黒に ならないように（焼いた光の 下限）
 irradiance += gLM*3.14159*uAmb*mix(vec3(1.),vec3(.62,.85,1.35),uNight);
#else
 irradiance += getIBLIrradiance( geometryNormal )*gAO*uAmb*mix(vec3(1.),vec3(.62,.85,1.35),uNight);
#endif
 if(uNight>.02) for(int i=0;i<5;i++){ vec3 fd=uLp[i].xyz-vW; float fr=dot(fd,fd); irradiance += vec3(1.,.60,.27)*uLp[i].w*uNight/(1.+fr*.075+fr*fr*.0007)*max(0.,dot(normalize(fd),normalize(vWN))*.72+.28); }
 if(uBmK>0.){ vec3 fd=uBm.xyz-vW; float d=length(fd.xz), a=atan(-fd.x,-fd.z)-uBm.w; a=abs(a-6.28319*floor(a/6.28319+.5)); irradiance += vec3(1.,.86,.60)*uBmK*smoothstep(.21,.11,a)*smoothstep(3.,8.,d)/(1.+d*.035)*max(0.,dot(normalize(fd),normalize(vWN))*.72+.28); }
 { vec3 fd=uFlash.xyz-vW; float fr=dot(fd,fd); vec3 fq=uFlashC*uFlash.w/(1.+fr*.6); fq/=1.+max(fq.r,max(fq.g,fq.b))*.13; /* すぐ そばの 爆発で 大物が のっぺり 白く とばないように 頭を おさえる */ irradiance += fq*max(0.,dot(normalize(fd),normalize(vWN))*.5+.5); }
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
 { vec3 r=getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
#if defined(STAGE)||(defined(LIT)&&!defined(DYN))
 float so=clamp(dot(gLM,vec3(.35,.45,.2))*2.6,0.,1.);
#else
 float so=gAO*.85;
#endif
 radiance += r*mix(so*so,so,.5+.5*material.roughness)*gCav; }
#endif`;
// 塗れる面・飾り・小物・道具 の色の決め方
// カメラに 近い 体と道具：消さずに うすく のこす（すぐ目の前だけ 消す）
const GHOST = 'float gd=length(vViewPosition), gk=(smoothstep(1.7,1.1,gd)*.6+smoothstep(.75,.5,gd)*.45)*uNr; /* 照準の そばを ふさいだ 仲間（uFd＝場所 x z と こさ、uMw＝自分） */ for(int i=0;i<3;i++){ float fd=distance(vW.xz,uFd[i].xy); if(uFd[i].z>.01&&fd<1.3&&fd<distance(vW.xz,uMw)) gk=max(gk,uFd[i].z); } vec2 gq=mod(floor(gl_FragCoord.xy),4.); float gx=mod(gq.x*2.+gq.y*3.,4.)*4.+mod(gq.x+gq.y*2.,4.); if((gx+.5)/16.<gk) discard;';
// 炉：自分と 重なる所だけ 丸く うすくする（まるごと 消すと 入れる先が わからない）。uMe＝目から見た 自分の 場所と 強さ
export const HOLE = 'vec3 hP=-vViewPosition, hd=normalize(hP), hq=uMe.xyz-hd*dot(uMe.xyz,hd); hq.y*=.62; float hk=uMe.w*.86*smoothstep(.86,.44,length(hq))*step(length(hP),length(uMe.xyz)-.25); vec2 hb=mod(floor(gl_FragCoord.xy),4.); float hx=mod(hb.x*2.+hb.y*3.,4.)*4.+mod(hb.x+hb.y*2.,4.); if((hx+.5)/16.<hk) discard;';
// 番傘：ひらいた 傘が 照準の 先を かくすので、まん中だけ 丸く 透かす（見た目だけ。うけ止める 広さは 同じ）
const KASA = 'float kd=length(vViewPosition), kr=length(vViewPosition.xy/max(.05,vViewPosition.z)), kk=smoothstep(.150,.085,kr)*.94*uNr*step(kd,5.2); vec2 kq=mod(floor(gl_FragCoord.xy),4.); float kx=mod(kq.x*2.+kq.y*3.,4.)*4.+mod(kq.x+kq.y*2.,4.); if((kx+.5)/16.<kk) discard;';
const SURF = /* glsl */`
#if defined(KASA)
 ${KASA}
#endif
#if defined(HOLED)
 ${HOLE}
#elif defined(GEAR)
 ${GHOST}
#elif defined(LIT)
 { float cd=length(vViewPosition); if(cd<uNear){ float k=smoothstep(uNear,uNear*.88,cd)*1.02; vec2 bq=mod(floor(gl_FragCoord.xy),4.); float bx=mod(bq.x*2.+bq.y*3.,4.)*4.+mod(bq.x+bq.y*2.,4.); if((bx+.5)/16.<k) discard; } }
#endif
 vec3 wn=normalize(vWN); vec2 ua=vUA; vec3 alb; vec3 nr; float big=vn(vW*.42+3.);
#if defined(TEX)&&defined(TRI)
 { // 岩：3つの向きから 貼って まぜる（どの向きの 面でも 絵が のびない）。遠くでは 大きい絵も まぜて くり返しを かくす
  vec3 tw=pow(abs(wn),vec3(5.)); tw/=tw.x+tw.y+tw.z; vec3 q=vW*.21; q.xz+=.35*vec2(vn(vW*.13),vn(vW*.13+5.)); vec3 a0=texture2D(uN,q.zy).rgb,a1=texture2D(uN,q.xz).rgb,a2=texture2D(uN,q.xy).rgb;
  nr=a0*tw.x+a1*tw.y+a2*tw.z; alb=texture2D(uC,q.zy).rgb*tw.x+texture2D(uC,q.xz).rgb*tw.y+texture2D(uC,q.xy).rgb*tw.z; vec3 e=q*.23+.4; vec3 al2=texture2D(uC,e.zy).rgb*tw.x+texture2D(uC,e.xz).rgb*tw.y+texture2D(uC,e.xy).rgb*tw.z; alb=mix(alb,al2,.45);
  gTD=vec3(0.,a0.y*2.-1.,a0.x*2.-1.)*tw.x+vec3(a1.x*2.-1.,0.,a1.y*2.-1.)*tw.y+vec3(a2.xy*2.-1.,0.)*tw.z; }
#elif defined(TEX)
 nr=texture2D(uN,ua).rgb; alb=texture2D(uC,ua).rgb;
 #ifdef ROT
 { vec2 ub=mat2(.8,.6,-.6,.8)*ua*.71+.37; float k=smoothstep(.38,.62,big+(nr.b-.5)*.25); alb=mix(alb,texture2D(uC,ub).rgb,k); vec3 n2=texture2D(uN,ub).rgb; n2.xy=(n2.xy*2.-1.)*mat2(.8,-.6,.6,.8)*.5+.5; nr=mix(nr,n2,k); }
 #endif
#else
 alb=vec3(1.); nr=vec3(.5,.5,.5);
#endif
 alb*=uMul;
#ifdef TINT
 alb*=vTint*2.;
#endif
#ifdef CHIT
 { // 甲殻：粒の でこぼこ・色むら・下がわは 白っぽい・ぬれた つや（前は 一色で 粘土に 見えた）
  vec3 p=vOP, g=p*17.+vn(p*6.)*1.2, c=floor(g), f=fract(g); float a=9.; vec3 ci=vec3(0.); for(int i=0;i<8;i++){ vec3 o=vec3(i&1,(i>>1)&1,(i>>2)&1), q=o+step(.5,f)-1.; vec3 h=vec3(h31(c+q),h31(c+q+17.),h31(c+q+31.)), e=q+.2+.6*h-f; float d=dot(e,e); if(d<a){ a=d; ci=h; } }
  float far=smoothstep(16.,7.,length(vViewPosition)), kn=smoothstep(.40,.08,sqrt(a))*step(.35,ci.x), m1=vn(p*4.2+3.), m2=vn(p*11.+9.), m3=vn(p*31.), pale=step(.9,vTint.r);
  vec3 hot=alb*vec3(1.75,1.45,1.0), dk=alb*vec3(.50,.34,.38); alb=mix(dk,hot,smoothstep(.30,.68,m1*.62+m2*.38)); alb*=mix(.72,1.15,m3); 
  alb=mix(alb,alb*1.5+vec3(.10,.05,.028),kn*.75*(1.-pale)); alb=mix(alb,vec3(.50,.36,.25)*(.6+.6*m2),smoothstep(-.25,-.85,wn.y)*.62*(1.-pale)); alb=mix(alb,vec3(.10,.075,.045),smoothstep(.60,.76,m2*.6+m3*.4)*.55*pale);
  gH=(kn*.0105+m3*.0035+m2*.006)*far; nr.b=mix(.25,.8,m3)*(1.-kn*.5); }
#endif
 float mac=vn(vW*.55)*.6+vn(vW*1.3+9.)*.4; alb*=mix(.62,1.16,mac);
 gR=mix(uP.x,uP.y,nr.b); gMt=uP.z; gNm=vec3((nr.xy*2.-1.)*uP.w,1.);
#ifdef RUST
 { float st=vn(vec3(vW.x*5.5+vW.z*5.5,vW.y*.55,vW.z*3.))*.42+vn(vW*2.1)*.36+vn(vW*7.3)*.24+vn(vW*23.)*.16+(nr.b-.5)*.22; float r=smoothstep(.70,.80,st+(1.-smoothstep(0.,4.,vW.y))*.08); vec3 ru=texture2D(uRu,vUA*.9+.31).rgb; float lip=smoothstep(.60,.70,st)*(1.-r); alb*=1.-lip*.35; ru=mix(vec3(dot(ru,vec3(.35,.5,.15))),ru,.78)*(.62+.5*smoothstep(.95,.74,st)); alb=mix(alb,ru,r*.96); nr.xy=mix(nr.xy,(nr.xy-.5)*1.6+.5,r); gR=mix(gR,.88,r*.8); gMt*=1.-r; }
#endif
#if defined(STAGE)||defined(STATIC)
 // 水ぎわ：藻と黒ずみ、潮が引いたあとの ぬれ
 float yy=vW.y+(mac-.5)*1.3; float al=1.-smoothstep(.55,1.55,yy); alb=mix(alb,alb*vec3(.40,.44,.30)+vec3(.004,.008,.002)*al,al*.85);
 float wet=1.-smoothstep(uWet-.05,uWet+.35,vW.y+(mac-.5)*.35); float up=smoothstep(.85,.97,wn.y);
 #ifdef STAGE
 float pn=fb2(vW.xz*.42+1.7)+(nr.b-.5)*.10; float pud=up*smoothstep(.665,.72,pn)*uPud; wet=max(wet,pud); 
 #endif
 alb*=mix(1.,.52,wet); gR=mix(gR,mix(gR*.45,.13,.6),wet); gNm.xy*=mix(1.,.55,wet);
 #ifdef STAGE
 float pc=up*smoothstep(.70,.735,pn)*uPud; gR=mix(gR,.035,pc); gNm.xy*=1.-pc*.96; alb*=1.-pc*.35; gMt*=1.-pc;
 #endif
#endif
#if defined(STAGE)||defined(STATIC)
 // 雪：上を向いた面に つもる。歩く床は まだら、屋根の下は うすい、水ぎわは とける
 if(uSnow>.01){ float dr=fb2(vW.xz*.50+4.3)+(nr.b-.5)*.16; vec2 sq=smoothstep(uShel.xy-1.2,uShel.xy+1.2,vW.xz)*smoothstep(uShel.zw+1.2,uShel.zw-1.2,vW.xz); float inn=sq.x*sq.y*step(vW.y,8.35);
  #ifdef STAGE
  float th=vW.y<3.45?mix(.445,.64,inn):.30;
  #else
  float th=mix(.24,.62,inn);
  #endif
  float sn=uSnow*smoothstep(th,th+.09,dr)*smoothstep(.42,.80,wn.y+(mac-.5)*.35)*(1.-wet); alb=mix(alb,vec3(.78,.83,.90)*(.88+.16*vn(vW*3.1)),sn*.96); gR=mix(gR,.62,sn); gMt*=1.-sn; gNm.xy=mix(gNm.xy,(vec2(vn(vW*9.),vn(vW*9.+7.))-.5)*.32,sn); }
#endif
#ifdef LIT
 gLM=vLit*vLit*4.; gAO=clamp(gLM.g,0.,1.);
#endif
#ifdef STAGE
 { vec3 l=texture2D(uLM,vU2).rgb; gLM=l*l*4.; }
 // ---- インク
 { vec4 k=texture2D(uInk,vU2); float w1=vn(vW*3.4); float A=k.r+(w1-.5)*.16*smoothstep(0.,.3,k.r)*(1.-smoothstep(.75,1.,k.r)), Bk=k.g+(w1-.5)*.16*smoothstep(0.,.3,k.g)*(1.-smoothstep(.75,1.,k.g));
  float fw=clamp(fwidth(A)+fwidth(Bk),.01,.4); float ca=smoothstep(.46-fw,.50+fw,A), cb=smoothstep(.46-fw,.50+fw,Bk)*(1.-ca); float c=ca+cb;
  if(c>.002){ float I=max(A,Bk); float age=max(0.,uT-k.b); float wt=exp(-age/16.); float dry=1.-exp(-max(0.,age-3.)/26.);
   float rim=smoothstep(.46,.60,I)*(1.-smoothstep(.62,.92,I)*.35); float rip=vn(vec3(vW.xz*3.2+vW.y*2.,uT*.35*wt))*.5+vn(vec3(vW.xz*7.5-vW.y*5.,uT*.5*wt+4.))*.25;
   gH=rim*.030+rip*mix(.004,.013,wt)+(1.-c)*0.; gHs=c*smoothstep(17.,5.,length(vViewPosition)); gCav=mix(1.,.40,c); 
   float sw=vn(vW*2.3+k.b*.7); vec3 ia=mix(uInkA*.62,uInkA*1.35+vec3(.0,.05,.03),sw); ia=mix(ia,vec3(.05,.10,.30),smoothstep(.55,.9,vn(vW*1.1+20.))*.35);
   vec3 ib=mix(uInkB*.45,uInkB*1.6,sw); float fz=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.); ib*=mix(.22,1.,smoothstep(.50,.80,Bk))*mix(.55,1.12,smoothstep(.35,.62,vn(vW*1.7+5.))); ib+=vec3(.09,.10,.02)*fz*wt*(.5+.5*sin(sw*22.+vec3(0,2,4)));
   vec3 ic=mix(ib,ia,ca/max(c,1e-3)); ic*=mix(.86,1.,wt)*mix(.8,1.06,rim); float gr=vn(vW*9.); ic*=mix(1.,.90+.16*gr,dry*.8);
   alb=mix(alb,ic,c*.97); gR=mix(gR,mix(mix(.085,.15,rip),.46+.14*gr,dry),c); gMt*=1.-c; gNm.xy*=1.-c*mix(.93,.55,dry);
   float sp=smoothstep(.84,.94,vn(vW*5.))*smoothstep(.4,.6,vn(vec3(vW.xz*1.3,uT*.5))); gEm+=uGlowA*ca*(.045+.30*exp(-age*1.6)+sp*.42*(1.-dry*.55)+rim*(1.-smoothstep(.5,.66,I))*.10)*uGl; } }
#endif
#ifdef STAGE
 if(up>.01&&vW.y>uWater-.02){ // 海に 面した ふちの 白線（雪の場所は 赤）。いまの 潮で かわる。インクの 上からも 見える
  float sd=(texture2D(uSD,vW.xz/96.+.5).r*255.-128.)/32., aw=fwidth(sd)*.7+.01; float ln=smoothstep(.08-aw,.08+aw,sd)*smoothstep(.58+aw,.58-aw,sd)*up; ln*=mix(1.,smoothstep(.22,.40,vn(vW*5.)*.6+vn(vW*17.)*.4+(nr.b-.5)*.2),smoothstep(24.,8.,length(vViewPosition)));
  alb=mix(alb,mix(vec3(.86,.82,.70),vec3(.72,.10,.04),uSnow),ln*.92); gR=mix(gR,.6,ln); gMt*=1.-ln; gEm+=mix(vec3(.10,.095,.08),vec3(.10,.012,.004),uSnow)*ln; }
#endif
#if defined(XT)
 XT
#endif
 diffuseColor.rgb=alb;`;
// 上着の 織り模様（きがえ）。uPat＝(種類, 大きさm, すその 模様の高さ, 地紋の こさ)、uTr＝糸の色、uTg＝糸が 光る強さ
// 1 青海波 2 亀甲 3 うろこ 4 立涌（波の たて線） 5 波しぶき（うず）
export const PATF = /* glsl */`
float ln(float d,float w){ float a=fwidth(d)*.9+.0001; return (1.-smoothstep(w-a,w+a,abs(d)))*min(1.,w*2./(w+a)); /* 遠くでは 細い線の 分だけ（全部 金色に つぶれない） */ }
float patK(vec2 p,float t){
 if(t<1.5){ for(int i=0;i<4;i++){ float r=floor((p.y-1.)*2.)+1.+float(i), o=mod(r,2.); vec2 c=vec2(2.*floor((p.x-o)/2.+.5)+o,r*.5); float d=length(p-c); if(d<1.) return max(max(ln(d-.94,.034),ln(d-.64,.030)),max(ln(d-.34,.030),1.-smoothstep(.07,.10,d))); } return 0.; }
 if(t<2.5){ vec2 q=abs(mod(p,vec2(1.,1.732))-vec2(.5,.866)), s=abs(mod(p+vec2(.5,.866),vec2(1.,1.732))-vec2(.5,.866)); float a=max(dot(q,vec2(.5,.866)),q.x), b=max(dot(s,vec2(.5,.866)),s.x), d=min(a,b); return max(ln(d-.485,.03),max(ln(d-.33,.022),1.-smoothstep(.10,.13,d))); }
 if(t<3.5){ vec2 g=vec2(p.x+p.y*.58,p.y*1.16), c=fract(g); float u=c.x+c.y; return u<1.?.95:ln(u-1.,.04); }
 if(t<4.5){ float w=.5+.36*sin(p.y*1.9), x=abs(fract(p.x*.5)*2.-1.); return max(ln(x-w,.05),ln(x-w*.45,.03)); }
 vec2 c=floor(p*.55), f=fract(p*.55)-.5; float a=atan(f.y,f.x)*(mod(c.x+c.y,2.)<.5?1.:-1.), d=length(f); return ln(fract(d*5.2-a/6.2832)-.5,.13)*(1.-smoothstep(.40,.46,d)); }
void patA(vec3 o,vec2 q,float hem,float edge,vec4 P,vec3 tr,float tg,float mk,inout vec3 a,inout float r,inout float mt,inout vec3 em){ if(P.x<.5||mk<.05) return; float g=patK(q/P.y,P.x), k=max(g*hem,edge)*mk; a=mix(a,a*mix(.62,1.75,g),P.w*(1.-hem)*mk); a=mix(a,a*.6,hem*mk*.5); a=mix(a,tr,k); r=mix(r,.30,k); mt=mix(mt,.92,k); em+=tr*tg*k; }
`;
const SQUID = /* glsl */`
 ${GHOST}
 alb=texture2D(uC,vUA).rgb; nr=texture2D(uN,vUA).rgb; vec3 mm=texture2D(uM,vUA).rgb; gNm=vec3(nr.xy*2.-1.,1.); gR=nr.b; gMt=mm.b*0.; alb=mix(alb,alb*uCoat,mm.g); gSkin=vX.g;
 { float an=atan(vOP.x,vOP.z), ax=abs(vOP.x), arm=smoothstep(.165,.185,ax)*step(.62,vOP.y); vec2 q=arm>.5?vec2(atan(vOP.z,vOP.y-1.16+ax*.93)*.07,ax*1.35):vec2(an*.15,vOP.y); float hem=arm>.5?smoothstep(.372,.376,ax):1.-smoothstep(uPat.z-.002,uPat.z+.002,vOP.y); float ed=arm>.5?max(ln(ax-.372,.0045),ln(ax-.360,.002)):max(max(ln(vOP.y-uPat.z,.005),ln(vOP.y-uPat.z-.013,.002)),max(ln(vOP.y-1.045,.006),max(ln(abs(an)-.20,.030)*step(0.,vOP.z)*step(uPat.z,vOP.y),0.))); patA(vOP,q,hem,ed,uPat,uTr,uTg,mm.g,alb,gR,gMt,gEm); }
 float gw=mm.g*0.; { float bl=.55+.45*sin(uT*2.1+vW.y*9.); float ph=smoothstep(.18,.5,alb.b-alb.r)*vX.g; gEm+=uGlowA*ph*(1.1+1.6*uPow)*bl; } gNm.xy*=mix(1.,.38,gSkin); gR=mix(gR,gR*.55,gSkin); gAO=mix(.55,1.,smoothstep(-.6,.6,normalize(vWN).y));
 { float k=1.-smoothstep(uSoak-.12,uSoak+.12,vOP.y+(vn(vW*14.)-.5)*.3); alb=mix(alb,uInkA*1.1,k*.85); gR=mix(gR,.07,k); gEm+=uGlowA*k*.10; }
 alb=mix(alb,uInkB*1.4,uHurt*smoothstep(.62-uHurt*.35,.72-uHurt*.35,vn(vOP*9.+3.))); `;
const SALMON = /* glsl */`
 /* 自分と カメラの 間に 入った 敵は、自分と 重なる所だけ 透ける */ ${HOLE.replace('.86*','.78*').replace('if((hx','hk=max(hk,(smoothstep(1.9,.9,length(hP))*.8+smoothstep(1.35,.8,length(hP))*.25)*uNr); /* カメラが 体の中を 通る時は 全部 消す（点々が 画面いっぱいに 出ていた） */ if((hx')}
 alb=texture2D(uC,vUA).rgb; nr=texture2D(uN,vUA).rgb; vec3 mm=texture2D(uM,vUA).rgb; gNm=vec3((nr.xy*2.-1.)*1.25,1.); gR=mix(nr.b*.62,nr.b,uSc)*.9; gMt=mm.r; gSkin=mm.g; gAO=mm.b*mix(.5,1.,smoothstep(-.7,.5,normalize(vWN).y));
 alb*=mix(vec3(1.),mix(vec3(.75,.95,1.1),vec3(1.2,.8,.72),vIB.x),.6)*mix(.8,1.12,fract(vIB.y)); { /* 大物は 種類ごとに 体の色を 変える（歯・口の中は そのまま） */ float L=dot(alb,vec3(.3,.6,.1)), k=uKC.w*smoothstep(.0,.05,L)*(1.-smoothstep(.45,.7,L)*.5); alb=mix(alb,uKC.rgb*(L*1.5+.012),k); } if(vIB.y<1.) alb*=vec3(.78,.84,.80); /* 大物の 模様は Blender の絵に かいてある（1より 上は 大物、9台は 金のシャケ） */ { float s=smoothstep(.55,.75,vn(vOP*6.+vIB.x*30.)); alb=mix(alb,vec3(.14,.05,.02),s*.4); gR=mix(gR,.7,s*.5); }
#ifdef GOLD
 { // 金のシャケ：1枚ずつの うろこ。みがいた 金属で、すき間は 茶色く 沈む（前は 黄色い 粘土に 見えた）
  vec2 q=vec2(vOP.z*34.,atan(vOP.x,vOP.y+.02)*7.2); float hd=smoothstep(.36,.42,vOP.z)+smoothstep(-.42,-.50,vOP.z), best=9., hh=0.; float row=floor(q.x); for(int i=0;i<2;i++){ float rw=row+float(i); vec2 f=vec2(q.x-rw,fract(q.y+.5*mod(rw,2.))-.5); float d=length(vec2((f.x+.05)*.62,f.y))/.62; if(d<1.&&best>8.){ best=d; hh=-.35*f.x; } }
  float ed=smoothstep(.70,.98,min(best,1.)); ed*=1.-min(hd,1.); float ti=vn(vOP*9.+3.), sc=vn(vOP*vec3(80.,80.,24.)); vec3 au=mix(vec3(.98,.60,.16),vec3(1.,.74,.30),ti); alb=mix(alb,mix(au*(.80+.25*sc),vec3(.16,.065,.015),ed*.85),.96); gMt=.92*(1.-ed*.6); gR=mix(.24,.40,sc)+ed*.3; gH=((1.-ed)*.0045+hh*.004)*(1.-min(hd,1.))+sc*.0008; }
#endif
 { float k=smoothstep(.66-vIA.y*.62,.74-vIA.y*.62,vn(vOP*8.+vIB.x*9.)*.7+vn(vOP*19.)*.3); k*=step(.01,vIA.y); alb=mix(alb,uInkA*.75,k*.92); gR=mix(gR,.06,k); gMt*=1.-k; gEm+=uGlowA*k*.07; }
 { vec3 e=vec3(abs(vOP.x)-uEye.x,vOP.yz-uEye.yz); float d=length(e); float rl=smoothstep(uEye.w*1.7,uEye.w*.8,d); { /* ひとみは 光らせず、虹彩は すじと 濃淡（前は ぬしが 黄色い 丸を 貼ったように 見えた） */ vec2 iq=(vOP.yz-uEye.yz)/uEye.w; float ip=length(iq*vec2(1.,1.12)), st=vn(vec3(atan(iq.x,iq.y)*7.,ip*1.6,3.)); float pu=smoothstep(.36,.46,ip); rl*=mix(.02,1.,pu)*mix(1.,.35+.75*st,smoothstep(.3,.6,ip))*mix(1.,.45,smoothstep(.72,1.,ip)); alb*=mix(1.,mix(.08,1.,pu),step(ip,.9)*step(d,uEye.w*1.7)); } gEm+=mix(vec3(1.3,.62,.10),vec3(3.2,.25,.05),vIA.w)*rl*(.10+uNight*(vIB.y<.99?1.5:.35)); }
 { float hs=uEye.w/.024; vec3 op=vec3(vOP.x/hs,(vOP.y+.055)/hs-.055,(vOP.z-.45)/hs+.45); float th=smoothstep(.70,.50,op.z)*smoothstep(.42,.5,op.z)*smoothstep(.09,.03,abs(op.x))*smoothstep(.0,-.05,op.y)*smoothstep(-.13,-.08,op.y); gEm+=vec3(1.6,.55,.09)*th*vIB.w*2.; float bl=smoothstep(.0,-.12,vOP.y)*smoothstep(.30,.05,abs(vOP.z-.05)); bl*=smoothstep(-.245,-.17,vOP.y); float cr=1.-abs(vn(vOP*vec3(30.,30.,19.))*.72+vn(vOP*71.)*.28-.5)*2.; cr=smoothstep(.80,.97,cr); /* 腹の中の 火が うろこの われ目から もれる（前は のっぺり 橙に 光っていた。腹びれは 光らせない） */ gEm+=(vec3(2.2,.62,.07)*cr+vec3(.10,.022,.003))*bl*vIB.w*(.7+.3*sin(uT*2.4)); }
 { /* 見のがさないための ふちの光（敵の色）と 暗い面の 持ち上げ */ float gd=step(8.99,vIB.y)*step(vIB.y,10.), rm=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),3.4)*(vIB.y>1.?.35:1.); gEm+=(1.-gd)*uRim*(mix(uInkB,vec3(.30,.36,.22),.35)*rm+alb*(vIB.y>1.?.10:.30)); }
 if(vIB.y>8.99&&vIB.y<10.) gEm+=vec3(.95,.46,.05)*(.02+.22*pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.5));gEm+=vec3(.9,.72,.5)*vIA.z*(.07+.20*pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.)); { float ds=vIB.z; float n=vn(vOP*13.)*.6+vn(vOP*31.)*.4; if(ds>n*1.02+.001) discard; gEm+=uGlowA*smoothstep(.12,.0,n-ds)*step(.001,ds)*2.2; } `;
export function mk(o) {
  const m = new T.MeshStandardMaterial({ side: o.double ? T.DoubleSide : T.FrontSide, transparent: !!o.transparent, alphaTest: o.alphaTest || 0 }); m.name = o.name || ''; if (o.offset) { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = o.offset; }
  const D = { ...(o.def || {}) }; if (o.c) D.TEX = 1; const code = o.kind === 'squid' ? SQUID : o.kind === 'salmon' ? SALMON : null; m.defines = { STANDARD: '', ...D };
  const u = { uC: { value: o.c || null }, uN: { value: o.n || null }, uM: { value: o.m || null }, uMul: { value: new T.Color(...(o.mul || [1, 1, 1])) }, uP: { value: new T.Vector4(...(o.p || [0, 1, 0, 1])) }, uPud: { value: o.pud ?? 1 }, uGl: { value: 1 }, uCoat: { value: new T.Color(1, 1, 1) }, uPow: { value: 0 }, uSoak: { value: -1 }, ...(o.kind === 'salmon' ? { uKC: { value: new T.Vector4(...(o.kc || [1, 1, 1, 0])) } } : {}), uHurt: { value: 0 }, ...(o.kind === 'squid' || o.pat ? { uPat: { value: new T.Vector4(0, .03, .78, 0) }, uTr: { value: new T.Color(1, 1, 1) }, uTg: { value: 0 } } : {}), uEye: { value: new T.Vector4(.09, .034, .555, .024) }, uSc: { value: o.sc ?? .8 }, uAl: { value: o.al || null }, ...(o.u || {}) };
  m.userData.u = u; const ex = Object.keys(u).filter(k => !['uC', 'uN', 'uM', 'uMul', 'uP'].includes(k)).map(k => { const v = u[k].value; return `uniform ${v && v.isColor ? 'vec3' : v && v.isVector4 ? 'vec4' : v && v.isVector3 ? 'vec3' : typeof v === 'number' ? 'float' : 'sampler2D'} ${k};`; }).join('\n');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP + (o.vp || '')).replace('#include <begin_vertex>', `#include <begin_vertex>
 vUA=uv; vOP=position;
#ifdef TINT
 vTint=tint.rgb;
#endif
#ifdef LIT
 vLit=lit.rgb;
#endif
#ifdef STAGE
 vU2=uv2;
#endif
#ifdef XATT
 vX=x;
#endif
#ifdef INST
 vIA=iA; vIB=iB;
#endif
`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vn || '')).replace('#include <project_vertex>', (o.v || '') + `
#include <project_vertex>
 { vec4 wp=vec4(transformed,1.); vec3 wq=objectNormal;
#ifdef USE_INSTANCING
 wp=instanceMatrix*wp; wq=mat3(instanceMatrix)*wq;
#endif
 vW=(modelMatrix*wp).xyz; vWN=normalize(mat3(modelMatrix)*wq); }`);
    if (o.skin) s.vertexShader = s.vertexShader.replace('#include <skinning_vertex>', (o.v || '') + '\n#include <skinning_vertex>').replace((o.v || '\u0000') + '\n#include <project_vertex>', '#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>').replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n' + FP + ex + (o.kind === 'squid' || o.pat ? '\n' + PATF : '')).replace('#include <map_fragment>', code ? 'vec3 alb,nr;' + code + ' diffuseColor.rgb=alb;' : SURF.replace('#if defined(XT)\n XT\n#endif', o.xt || '') + (o.al ? ' diffuseColor.a=texture2D(uAl,vUA).r;' : '')).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.03,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(gMt,0.,1.);')
      .replace('#include <normal_fragment_maps>', `
#ifdef TRI
 normal=normalize((viewMatrix*vec4(normalize(vWN)+gTD*uP.w,0.)).xyz);
#else
 normal=normalize(tfr(-vViewPosition,normal,vUA)*vec3(gNm.xy,1.));
#endif
#if defined(CHIT)||defined(GOLD)
 normal=bumpN(normal,gH,1.);
#endif
#ifdef STAGE
 if(gHs>.001) normal=normalize(mix(normal,bumpN(normalize(mix(normal,normalize(vNormal),gHs*.6)),gH,1.),gHs));
#endif`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gEm;').replace('#include <lights_fragment_maps>', LIGHT)
      .replace('#include <opaque_fragment>', `
#ifdef DYN
 { // うすい所を 光が抜ける・ふちの光
  vec3 V=normalize(vViewPosition); vec3 Ls=normalize((viewMatrix*vec4(uSun,0.)).xyz); float bk=pow(max(0.,dot(V,-Ls)),3.)*.6+max(0.,dot(normal,-Ls))*.35; outgoingLight+=alb*alb*uSunC*bk*gSkin*.32; }
#endif
#include <opaque_fragment>
#ifdef DYN
 gl_FragColor.a*=.0;
#endif`);
    if (o.fx) o.fx(s); m.userData.s = s;
  };
  m.customProgramCacheKey = () => (o.kind || 'surf') + JSON.stringify(D) + (o.key || '') + (o.al ? 'a' : '') + (o.skin ? 'k' : ''); return m;
}

