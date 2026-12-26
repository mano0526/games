// 絵づくりの計算（GLSL）。座標は three：x 右、y 上、z 通り側。
import {HD,KB} from './geo.js';const Z=v=>'('+(v+HD).toFixed(3)+')';   // Z(v)＝通りがわの z（客席の 奥行き HD だけ 前へ）
export const COMMON = /*glsl*/`
#define PI 3.14159265
#define NL 4
uniform float uT,uFr,uDay,uRain,uOk;uniform vec4 uFi;/* 火の 場所・強さ */uniform vec3 uLP[NL],uLD[NL],uLC[NL];uniform vec2 uLA[NL];uniform mat4 uLM[NL];uniform highp sampler2DShadow tSh,tSd;
uniform highp sampler3D tPi,tPo;uniform float uZi[5],uZo[3];uniform vec4 uGi,uGo;uniform vec2 uGd;uniform vec3 uGn,uGm;uniform samplerCube tE0,tE1,tE2;uniform vec3 uE0,uE1,uE2;uniform vec4 uAmb;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+1.),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s/.9375;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(uFr,64.),vec2(.06711056,.00583715))));}
float sq(float x){return x*x;} float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 g6(highp sampler3D t,vec2 g,float lz,float nz,vec2 gn,vec3 n){vec2 u=(clamp(g,vec2(0.),gn-1.)+.5)/gn;vec3 n2=n*n;ivec3 s=ivec3(n.x<0.?1:0,n.y<0.?3:2,n.z<0.?5:4);float d=1./(6.*nz);
 return n2.x*texture(t,vec3(u,(float(s.x)*nz+lz+.5)*d)).rgb+n2.y*texture(t,vec3(u,(float(s.y)*nz+lz+.5)*d)).rgb+n2.z*texture(t,vec3(u,(float(s.z)*nz+lz+.5)*d)).rgb;}
float outside(vec3 P){return smoothstep(${Z(3.22)},${Z(3.42)},P.z);}
// 商店街の 灯り：0〜4 向かい、5〜8 ならび（rgb＝色と強さ、w＝シャッターの 開きぐあい）、9＝提灯の列。uMo＝どれか 開いている
uniform vec4 uMs[10];uniform float uMo;
const float MX[9]=float[9](-9.,-4.4,.2,4.8,9.4,-9.85,-5.25,5.25,9.85);
float mw(int i,float x){float t=clamp(1.-abs(x-MX[i])/4.6,0.,1.);return t*t*(3.-2.*t);}
vec3 mfar(float x){vec3 c=vec3(0.);for(int i=0;i<5;i++)c+=uMs[i].rgb*mw(i,x);return c;}
vec3 mnear(float x){vec3 c=vec3(0.);for(int i=5;i<9;i++)c+=uMs[i].rgb*mw(i,x);return c;}
vec3 machi(vec3 P,vec3 N){vec3 c=vec3(0.);for(int i=0;i<9;i++){if(uMs[i].r+uMs[i].g<.001)continue;float f=i<5?${Z(8.18)}:${Z(3.44)};vec3 l=vec3(clamp(P.x,MX[i]-1.6,MX[i]+1.6),clamp(P.y,.4,2.1),f)-P;float d2=dot(l,l),d=sqrt(d2)+1e-3;l/=d;c+=uMs[i].rgb*7.1*max(i<5?l.z:-l.z,0.)*max(dot(N,l)*.8+.2,0.)/(d2+2.7);}
 vec3 l=vec3(0.,3.75-P.y,${Z(5.9)}-P.z);float d=length(l)+.05;return c+uMs[9].rgb*.55*max(dot(N,l/d)*.75+.25,0.)/(d+.2);}
// 昼の雨：日ざしを くもり空の 光に ならす（明るい所だけ おさえて、青灰色に 寄せる）
vec3 ovc(vec3 c,float t,float h){float l=lum(c),e=max(l-t,0.);float m=min(l,t)+e/(1.+e/h);return mix(c*(m/max(l,1e-4)),vec3(.90,1.,1.10)*m,clamp(e/h,0.,1.)*.75);}
vec3 probe0(vec3 P,vec3 N);
vec3 probe(vec3 P,vec3 N){vec3 c=probe0(P,N);if(uDay*uRain>0.){float k=outside(P);c=mix(c,ovc(c,mix(.45,.35,k),mix(.25,.95,k)),uRain);}if(uMo>0.){float k=outside(P);if(k>0.)c+=machi(P,N)*k;}return c;}
vec3 probe0(vec3 P,vec3 N){vec3 n=vec3(N.x,-N.z,N.y);float k=outside(P);vec3 r=vec3(0.);
 if(k<1.){float z=0.;for(int i=0;i<4;i++)z+=clamp((P.y-uZi[i])/(uZi[i+1]-uZi[i]),0.,1.);r=g6(tPi,vec2((P.x-uGi.x)/uGi.y,(-P.z-uGi.z)/uGi.w),z,5.,uGn.xy,n);}
 if(k>0.){float z=0.;for(int i=0;i<2;i++)z+=clamp((P.y-uZo[i])/(uZo[i+1]-uZo[i]),0.,1.);r=mix(r,g6(tPo,vec2((P.x-uGo.x)/uGo.y,(-P.z-uGo.z)/uGo.w),z,3.,uGm.xy,n),k);}return r;}
vec3 bx(vec3 R,vec3 P,vec3 c){vec3 a=(vec3(2.9,2.72,${Z(3.3)})-P)/R,b=(vec3(-2.9,0.,-${(2.3+KB).toFixed(3)})-P)/R;vec3 m=max(a,b);float t=min(min(m.x,m.y),m.z);return P+R*max(t,0.)-c;}
vec3 env(vec3 R,float r,vec3 P){float l=clamp(r,0.,1.)*5.;float k=outside(P);vec3 c=vec3(0.);vec3 q=clamp(P,vec3(-2.88,.02,-${(1.83+KB).toFixed(3)}),vec3(2.88,2.7,${Z(2.08)}));
 if(k<1.){float s=smoothstep(.1,1.3,P.z);if(s<1.)c+=textureLod(tE0,bx(R,q,uE0),l).rgb*(1.-s);if(s>0.)c+=textureLod(tE1,bx(R,q,uE1),l).rgb*s;}if(k>0.)c=mix(c,textureLod(tE2,R,l).rgb,k);return c;}
float D_(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d+1e-7);}
float V_(float nv,float nl,float a){float a2=a*a;return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-5);}
vec3 spec(vec3 N,vec3 V,vec3 L,float ro,vec3 F0){vec3 H=normalize(V+L);float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);float a=max(ro*ro,.003);return (F0+(1.-F0)*pow(1.-vh,5.))*D_(nh,a)*V_(nv,nl,a)*nl;}
vec3 envB(vec3 F0,float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 AB=vec2(-1.04,1.04)*a+q.zw;return F0*AB.x+AB.y;}
float att(int i,vec3 P,out vec3 L){vec3 d=uLP[i]-P;float r2=dot(d,d);L=d/sqrt(r2);float k=clamp((dot(-L,uLD[i])-uLA[i].x)/uLA[i].y,0.,1.);return k*k*(3.-2.*k)/(r2+.01);}
float sh1(highp sampler2DShadow t,int i,vec3 P,vec3 N,float rad,float b){float sk=abs(dot(N,uLD[i]));sk=sqrt(max(0.,1.-sk*sk));sk=min(1.,sk*1.6+.10);b*=sk;vec4 q=uLM[i]*vec4(P+N*.012*sk,1.);if(q.w<=.0)return 1.;vec3 u=q.xyz/q.w;if(any(greaterThan(abs(u.xy),vec2(.998))))return 1.;u=u*.5+.5;vec2 c=vec2(float(i&1),float(i>>1));float a=ign(gl_FragCoord.xy+7.)*6.2831,s=0.;for(int j=SHN-1;j>=0;j--){vec2 o=vec2(cos(a),sin(a))*rad*sqrt((float(j)+.5)/float(SHN));a+=2.39996;s+=texture(t,vec3((clamp(u.xy+o,.002,.998)+c)*.5,u.z-b));if(j==SHN-3&&(s<=0.||s>=3.))return s/3.;}return s/float(SHN);}
vec2 oct(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);return n.y>=0.?n.xz:(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);}
vec3 uoct(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);float t=max(-n.y,0.);n.x+=n.x>=0.?-t:t;n.z+=n.z>=0.?-t:t;return normalize(n);}
mat3 cot(vec3 N,vec3 p,vec2 uv){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 q=cross(b,N),r=cross(N,a);vec3 T=q*c.x+r*d.x,B=q*c.y+r*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));return mat3(T*m,B*m,N);}
// 絵の 緑は 上向き、uv の v は 下向き（glTF）なので 上下を 返す
vec3 nm(vec2 t,float s){vec2 x=(t*2.-1.)*s;x.y=-x.y;return vec3(x,sqrt(max(1.-dot(x,x),.04)));}
`;
export const VS = /*glsl*/`
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#ifdef LMAP
in vec2 uv1;out vec2 vLm;
#endif
#ifdef VCOL
in vec4 color;out vec3 vCol;
#ifdef PV
in vec2 uv1,uv2;uniform float uDay;
#endif
#endif
#ifdef SWAY
uniform float uT;uniform vec4 uSw;
#endif
out vec3 vP,vN,vL;out vec2 vUv;
invariant gl_Position;
void main(){vec3 transformed=position;vec3 objectNormal=normal;vL=position;
#include <morphtarget_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);
#ifdef SWAY
float h=clamp((uSw.x-w.y)/uSw.y,0.,1.);h*=h;float g=.55+.45*sin(uT*.31+w.x*.4);w.z+=h*(sin(uT*1.7+w.x*2.6)*.030+sin(uT*2.9+w.x*7.)*.010)*g*uSw.z+h*uSw.w;w.x+=h*sin(uT*1.3+w.x*3.)*.008*uSw.z;
#endif
vP=w.xyz;vN=mat3(modelMatrix)*objectNormal;vUv=uv;
#ifdef LMAP
vLm=uv1;
#endif
#ifdef VCOL
vCol=color.rgb;
#ifdef PV
if(uDay>.5)vCol=vec3(uv1.x,1.-uv1.y,uv2.x);
#endif
#endif
gl_Position=projectionMatrix*(viewMatrix*w);}`;
export const FS = /*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP,vN,vL;in vec2 vUv;`+COMMON+/*glsl*/`
uniform sampler2D tC,tN,tEm,tLm,tLd,tMk;uniform vec3 uTint,uDc,uWc,uEc;uniform vec4 uM;/* 粗さ×,＋,金属,でこぼこ */uniform vec4 uK;/* よごれ,すれ,つや,すける */uniform float uSc,uEm,uLx,uLy,uWet;uniform vec4 uSoup;uniform vec3 uAb,uSs;uniform float uFlat;uniform float uTube;
#ifdef ABU
uniform float uChar;
#endif
#ifdef CUT
uniform float uCut;
#endif
#ifdef FACE
uniform sampler2D tF;
#endif
#ifdef CLOTH
uniform sampler2D tW;uniform vec4 uWv;/* 1mあたりの くり返し,織りの かたむき,織りの こい薄い,毛羽 */
#endif
#ifdef LMAP
in vec2 vLm;
#ifdef STL
uniform sampler2D tLo;uniform float uLo;
#endif
#endif
#ifdef SGN
uniform float uSg;
#endif
#ifdef VCOL
in vec3 vCol;
#endif
#ifdef NEARD
uniform float uNr;
#endif
void main(){
#ifdef NEARD
 /* 相方が 目の前に いる時は 透けさせる（厨房で 手元が 見えなくなるため） */if(ign(gl_FragCoord.xy)>=uNr)discard;
#endif

#ifdef CUT
 if(vL.y>uCut)discard;
#endif
 float shb=1.;
#ifdef HOLE
 if(uOk>.5&&vP.x<-2.84&&vP.x>-3.05&&vP.z>1.62&&vP.z<3.22&&vP.y<2.06)discard;   // 奥の間の 口（左の 壁を ぬいた 所）
#endif
#ifdef SHUT
 if(uMo>0.)for(int i=0;i<9;i++)if(uMs[i].w>0.&&abs(vP.x-MX[i])<2.02&&(i<5?vP.z>${Z(8.)}:vP.z<${Z(3.7)})){float h=vP.y+.06-2.38*uMs[i].w;if(h<0.)discard;shb=h<.055?.35:1.;}
#endif
 vec3 Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;vec3 V=normalize(cameraPosition-vP);vec2 uv=vUv/uSc;vec3 alb=vec3(1.);float al=1.;
#ifdef TEXC
 vec4 tc=texture(tC,uv);alb=tc.rgb;al=tc.a;
#endif
#ifdef ATEST
 if(al<ATEST)discard;
#endif
 vec3 N=Ng;float ro=uM.x+uM.y;
#ifdef TEXN
 vec3 tn=texture(tN,uv).rgb;ro=clamp(tn.b*uM.x+uM.y,.03,1.);mat3 tb=cot(Ng,vP,uv);
#ifdef CLOTH
 // 布：大きな しわ（計算した物）＋ 織り目（写し取った布）
 vec3 wv=texture(tW,uv*uWv.x).rgb;vec3 n1=nm(tn.rg,1.);vec2 sl=n1.xy/n1.z*uM.w+(wv.rg*2.-1.)*vec2(1.,-1.)*uWv.y;float cav=tn.b*2.;
#ifdef APRON
 // 前かけ：型紙の 上の 場所 ap（m。x＝左右、y＝上の はしから 下へ）で、たれた しわ・ポケット・縫い目・洗いざらしを つける。APRON＝腰の 高さ
 {vec2 ap=vec2(vUv.x,1.-vUv.y)*.35;float px=max(length(fwidth(ap)),1e-5),lo=ap.y-APRON,sk=smoothstep(-.02,.30,lo);
  float a1=ap.x*61.+sin(ap.y*6.+1.)*1.1,a2=ap.x*34.-ap.y*3.+2.1,a3=ap.x*113.+ap.y*8.+sin(ap.x*30.);
  sl.x+=sk*(.26*cos(a1)+.24*cos(a2)+.10*cos(a3));cav-=sk*(.10*(1.-sin(a1))+.13*(1.-sin(a2)));
  float bw=smoothstep(.0,-.05,lo)*smoothstep(.0,.05,ap.y);float b1=ap.y*70.+abs(ap.x)*46.;sl+=bw*.13*cos(b1)*vec2(sign(ap.x)*.5,-.8);
  vec2 q=ap-vec2(0.,APRON+.165),h=vec2(.145,.090);vec2 e=abs(q)-h+.014;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.014;
  vec2 g=e.x>e.y?vec2(sign(q.x),0.):vec2(0.,-sign(q.y));float w=max(px,.0016);
  sl+=g*.9*exp(-d*d/(w*w))*min(1.,.0016/px*1.6);cav-=.62*smoothstep(-.0005,.0005+px*.5,d)*exp(-max(d,0.)/max(.0045,px))+.30*step(abs(q.x),h.x)*exp(-abs(q.y+h.y+.002)/max(.004,px));
  float st=0.;
#define SEW(D,T) st+=smoothstep(px+.0007,.0003,abs(D))*mix(smoothstep(.30,.42,abs(fract((T)*190.)-.5)),.45,smoothstep(.0008,.0022,px));
  if(d<0.){float t=e.x>e.y?q.y:q.x;SEW(d+.0055,t)SEW(q.y+h.y-.020,q.x)SEW(q.x-.035,q.y)SEW(q.x-.040,q.y)cav-=.10*exp(-abs(q.x-.0375)/.003);}
  float sx=.262-abs(ap.x);if(lo>.05){SEW(sx-.012,ap.y)cav-=.10*smoothstep(.0135,.0115,sx);}SEW(.815-ap.y-.018,ap.x)SEW(ap.y-.016,ap.x)
  float n=fbm(ap*9.+3.),m=fbm(ap*31.);alb*=mix(.80,1.14,n)*mix(.93,1.06,m);alb*=1.+st*min(1.,.0011/px)*.9;alb=mix(alb,vec3(lum(alb)),.10);
 }
#endif
 N=normalize(tb*vec3(sl,1.));ro=uM.y;
#else
 N=normalize(tb*nm(tn.rg,uM.w));
#endif
#endif
 vec3 emt=vec3(0.);
#ifdef EMI
 emt=uEc*uEm;
#ifdef TEXC
 emt*=alb;
#endif
#ifdef TEXE
 emt*=texture(tEm,uv).rgb;
#endif
#endif
 alb*=uTint*shb;
#ifdef ABU
 /* あぶった 焼き色：全体が きつね色に → 脂の ところから 焦げの 点 → 黒 */
 if(uChar>0.){float n=fbm(vUv*7.+3.),m=vn(vUv*46.),q=clamp(uChar,0.,1.);alb*=mix(vec3(1.),vec3(.86,.60,.36),q*.72);float a=smoothstep(.97-.52*q,1.08-.52*q,n*.78+m*.30);alb=mix(alb,vec3(.040,.017,.008),a*.92);alb=mix(alb,vec3(.014,.011,.010),smoothstep(.97,1.2,uChar)*.93);}
#endif
#ifdef SGN
 emt+=alb*uSg;
#endif
#ifdef SKN
 alb=mix(vec3(lum(alb)),alb,.88);
#endif
#ifdef FACE
 // 肌：しわ・毛穴と、くぼみの 影。影の ふちは 血の色が にじむ
 vec3 fc=texture(tF,uv).rgb;{mat3 tb=cot(Ng,vP,uv);N=normalize(tb*nm(fc.rg,1.));}float fo=clamp(fc.b*1.12,0.,1.);ro=clamp(ro+(1.-fo)*.18,.03,1.);vec3 fa=vec3(pow(fo,1.7),pow(fo,2.5),pow(fo,2.8));
#endif
 float me=uM.z,ao=1.;
#ifdef CLOTH
 alb*=mix(1.,wv.b*2.,uWv.z);{float k=clamp(cav,.0,1.6);ao=mix(1.,mix(.42,1.,smoothstep(.35,1.05,k)),clamp(uM.w,0.,1.));alb*=1.+.10*(k-1.);}
#endif
#ifdef LMAP
 vec3 mk=texture(tMk,vLm).rgb;/* ご飯の台の うら：台が ある つもりで 計算した 汚れが、買う前は 茶色い 四角に 見えた */if(vP.x<-2.40&&vP.y<1.06&&vP.z>-1.25&&vP.z<-.10)mk*=.12;alb=mix(alb,uWc,mk.g*uK.y);alb=mix(alb,uDc,min(mk.r*uK.x*1.3,1.));alb=mix(alb,uDc,mk.b*uK.x*.34);ro=clamp(ro+mk.r*uK.x*.18-mk.g*uK.y*.10,.03,1.);
#endif
#if defined(VCOL)&&!defined(PV)
 alb*=vCol;
#endif
#ifdef EYE
 {float r=length(fract(vUv*vec2(2.,1.))-.5);ro=.06;}
#endif
 vec3 L,ind;float nv=max(dot(N,V),1e-3);vec3 F0=mix(vec3(.04),alb,me),dif=alb*(1.-me);
#if defined(LMAP)||defined(PV)
#ifdef LMAP
 ind=texture(tLm,vLm).rgb;ind=ind*ind*ind*uLx;if(uDay>0.){vec3 d=texture(tLd,vLm).rgb;d=d*d*d*uLy;if(uRain>0.){float k=outside(vP);vec3 e=max(d-ind,0.);d=mix(d,min(ind,d)+ovc(e,mix(.02,.25,k),mix(.09,.95,k)),uRain);}ind=mix(ind,d,uDay);}
#ifdef WAIN
 if(vP.y<(vP.z>${Z(2.8)}&&vP.x<-.2&&vP.x>-2.55?.86:.985))ind*=.03;   // 腰板の 裏：すき間から 明るい 漆喰が 見えないように
#endif
#ifdef STL
 if(uMo>0.){vec3 m=texture(tLo,vLm).rgb;m=m*m*m*uLo;ind+=mfar(vP.x)*m.r+mnear(vP.x)*m.g+uMs[9].rgb*m.b;}
#endif
#else
 ind=vCol*vCol*vCol*mix(uLx,uLy,uDay);if(uDay*uRain>0.){float k=outside(vP);ind=mix(ind,ovc(ind,mix(.35,.35,k),mix(.2,.95,k)),uRain);}if(uMo>0.&&vP.z>${Z(3.3)})ind+=machi(vP,Ng);
#endif
vec3 i0=ind;
/* 同じ 計算を 2度 しない：面の 向きの まわりの光 pg・灯りの 影 sv は おぼえて 使い回す */vec3 pg=probe(vP,Ng);
#ifdef TEXN
 {vec3 a=probe(vP,N),b=pg;ind*=clamp((lum(a)+.02)/(lum(b)+.02),.6,1.5);}
#endif
 float dv[NL],sv[NL];for(int i=0;i<NL;i++){dv[i]=1.;sv[i]=-1.;float a=att(i,vP,L);float n=dot(Ng,L);if(a*n>.002){float v=sh1(tSd,i,vP,Ng,.012,.0006);if(v<1.){float s=sh1(tSh,i,vP,Ng,.006,.0008);sv[i]=s;ind-=uLC[i]*a*n/PI*s*(1.-v);}dv[i]=v;}}
 ind=max(ind,i0*.30);
#ifdef TEXN
 for(int i=0;i<NL;i++){float a=att(i,vP,L);if(a>.02&&dot(Ng,L)>.02)ind*=mix(1.,clamp(max(dot(N,L),0.)/dot(Ng,L),.35,1.8),.22);}
#endif
#else
 ind=probe(vP,N);
#ifdef CLOTH
 ind*=ao;
#endif
#ifdef FACE
 ind*=fa;
#endif
#endif
#ifdef SOUPY
 float dep=0.;if(uSoup.w>0.&&length(vP.xz-uSoup.xy)<uSoup.w)dep=max(0.,uSoup.z-vP.y)/max(V.y,.25);
#ifdef BOWL
 if(dot(normalize(vN),vec3(0.,1.,0.))<.02)dep=0.; // 丼の 外がわは 汁の 色に しない
#endif

#endif
 vec3 c=dif*ind;vec3 lq=vec3(0.);
 for(int i=0;i<NL;i++){float a=att(i,vP,L);if(a<.002)continue;float n=dot(N,L);
#if defined(LMAP)||defined(PV)
  if(n<=0.||dv[i]<=0.)continue;float s=min(sv[i]>=0.?sv[i]:sh1(tSh,i,vP,Ng,.006,.0008),dv[i]);if(s<=0.)continue;
#else
  float s=sh1(tSh,i,vP,Ng,.010,.0010);if(s>0.)s=min(s,sh1(tSd,i,vP,Ng,.010,.0012));
#ifdef SKN
  vec3 w=clamp((n+vec3(.42,.20,.12))/(1.+vec3(.42,.20,.12)),0.,1.);w=w*w*(3.-2.*w)*.5+w*.5;
#ifdef FACE
  w*=mix(vec3(1.),fa,.85);
#endif
  c+=dif*uLC[i]*a/PI*w*mix(vec3(s),vec3(sqrt(s),s,s),.6);
#elif defined(HAIR)
  c+=dif*uLC[i]*a/PI*(max(n,0.)*.55+.15*max(.5+.5*n,0.))*s;
#elif defined(SOFT)
  {float w=clamp((n+.18)/1.18,0.,1.);c+=dif*uLC[i]*a/PI*w*s
#ifdef CLOTH
  *mix(1.,ao,.55)+(alb*.7+.02)*uLC[i]*a/PI*s*uWv.w*pow(1.-nv,3.)*(.35+.65*clamp(1.-abs(dot(N,normalize(V+L))),0.,1.))*w
#endif
  ;}
#else
  c+=dif*uLC[i]*a/PI*max(n,0.)*s;
#endif
#endif
#ifdef HAIR
  {vec3 T=normalize(tb0(vP,vUv,Ng));vec3 H=normalize(V+L);float th=dot(T,H);vec3 q=uLC[i]*a*s*(pow(max(0.,1.-sq(th+.10)),140.)*.034+alb*pow(max(0.,1.-sq(th-.12)),30.)*.42)*max(n*.6+.4,0.);lq+=q/(1.+lum(q)*5.);}
#else
  if(n>0.){vec3 q=uLC[i]*a*s*spec(N,V,L,max(ro,.11),F0);
#ifdef COAT
  q+=uLC[i]*a*s*spec(Ng,V,L,.14,vec3(.04))*uK.z;
#endif
  lq+=q/(1.+lum(q)*.10);}
#endif
 }
 if(uFi.w>0.){vec3 l=uFi.xyz-vP;float d2=dot(l,l);l/=sqrt(d2);float a=uFi.w/(d2+.06);vec3 k=vec3(1.,.40,.10)*a;c+=dif*k/PI*max(dot(N,l)*.8+.2,0.);if(dot(N,l)>0.){vec3 q=k*spec(N,V,l,max(ro,.2),F0);lq+=q/(1.+lum(q)*.3);}}
 vec3 R=reflect(-V,N);R=normalize(mix(R,N,ro*ro));float hz=clamp(1.+dot(R,Ng)*1.6,0.,1.);float so=clamp(lum(ind)*2.6+.10,0.,1.);
#if defined(LMAP)||defined(PV)
 {float g=lum(pg)+.02;so=clamp(lum(ind)/g*.8+.12,0.,1.);}
#endif
 vec3 es=envB(F0,ro,nv)*so*hz;
#ifdef HAIR
 es*=.35;
#endif
 vec3 er=env(R,ro,vP);if(me>.5)er=mix(vec3(lum(er)),er,.45)*(vP.z<-.8?1.7:1.);
 // 流し場の 蛍光灯（細長い灯り）の 映りこみ。映る向きに いちばん近い 1点で 代表させる
 if(vP.z<-.80&&vP.y<2.02){vec3 l0=vec3(-1.1,2.03,-1.99)-vP,ld=vec3(2.2,0.,0.);float rl=dot(R,ld);float t=clamp((dot(R,l0)*rl-dot(l0,ld))/(dot(ld,ld)-rl*rl+1e-4),0.,1.);vec3 l=l0+ld*t;float d2=dot(l,l),d1=sqrt(d2);l/=d1;float a0=max(ro*ro,.02),a1=min(1.,a0+.30/d1);vec3 q=vec3(1.,.90,.74)*uTube*clamp(l.y,0.,1.)/(d2+.02)*spec(N,V,l,max(ro,.14),F0)*(a0/a1)*so;
#if defined(CLOTH)||defined(SOFT)
 q*=.22;
#elif defined(HAIR)
 q=q*.35/(1.+lum(q)*4.);
#endif
 c+=q/(1.+lum(q)*.12)*smoothstep(-.80,-1.05,vP.z);}
#ifdef CLOTH
 c+=(alb*.75+.015)*ind*uWv.w*pow(1.-nv,3.)*.9;es*=.55;
#endif
 c+=er*es+lq;float sw=lum(es);
#ifdef COAT
 {vec3 R2=reflect(-V,Ng);float f=(.04+.96*pow(1.-max(dot(Ng,V),0.),5.))*uK.z*so;c=c*(1.-f)+env(R2,.10,vP)*f;sw=max(sw,f);N=normalize(mix(N,Ng,.5));ro=min(ro,.2);}
#endif
#ifdef SOUPY
 if(dep>0.){vec3 t=exp(-dep*uAb);c=c*t+uSs*(1.-t)*(probe(vP,vec3(0,1,0))+uAmb.rgb);sw=0.;}
#endif
 c+=emt;if(uFlat>0.)c=mix(c,vec3(uFlat)*uTint,.5);
 if(!(c.r+c.g+c.b<1e4))c=vec3(.02);
#ifdef DYN
 o0=vec4(max(c,0.),0.);   // 動く人：前のコマを 残しすぎない 印
#else
 o0=vec4(max(c,0.),1.);
#endif
 o1=vec4(oct(N)*.5+.5,ro,sw);}`;
export const TB0 = `vec3 tb0(vec3 p,vec2 uv,vec3 N){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 B=cross(b,N)*c.y+cross(N,a)*d.y;return B+1e-5;}`;
export const FS_DEP = `in vec3 vP;uniform float uOk;out vec4 o;void main(){if(uOk>.5&&vP.x<-2.84&&vP.x>-3.02&&vP.z>1.62&&vP.z<3.22&&vP.y<2.06)discard;o=vec4(1.);}`;
// 透ける物（ガラス・水）。奥行きは 自分で 見る
export const DTEST = `uniform sampler2D tD;uniform vec2 uRes;uniform vec2 uNF;float lin(float z){z=z*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}float sceneZ(){return lin(texture(tD,gl_FragCoord.xy/uRes).r);}float fragZ(){return lin(gl_FragCoord.z);}\n`;
export const FS_GLASS = /*glsl*/`layout(location=0) out vec4 o0;in vec3 vP,vN,vL;in vec2 vUv;`+COMMON+DTEST+/*glsl*/`uniform vec3 uTint;uniform vec4 uK;
void main(){if(fragZ()>sceneZ()+.004)discard;vec3 N=normalize(vN);vec3 V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.02);float f=.04+.96*pow(1.-nv,5.);
 // 結露と 手あか：下と すみが くもる
 float g=0.;vec3 add=vec3(0.);
#ifdef PANE
 float y=clamp((1.55-vP.y)/1.1,0.,1.);float n=fbm(vP.xy*3.1+vP.zz*2.);g=smoothstep(.25,1.05,y*.8+n*.55)*.34+.03;float dr=smoothstep(.75,.98,vn(vec2(vP.x*46.+vP.z*46.,vP.y*1.6+floor(vP.x*46.)*3.7)))*smoothstep(.2,.8,y);g*=1.-dr*.6;if(uRain>0.){float cx=floor(vP.x*30.),h=h12(vec2(cx,3.));vec2 q=vec2(fract(vP.x*30.)-.5+.22*sin(vP.y*21.+h*40.),0.);float ph=fract(vP.y*.7+uT*(.05+.11*h)+h*7.);float ln=step(.45,h)*smoothstep(.17,.04,abs(q.x))*smoothstep(.0,.03,ph)*exp(-ph*7.);vec2 dq=vP.xy*vec2(66.,58.);dq.x+=h12(vec2(floor(dq.y),9.))*17.;vec2 di=floor(dq);vec2 dh=h22(di);float dp=smoothstep(.20,.10,length(fract(dq)-.5-(dh-.5)*.62))*step(.60,h12(di+5.))*(.5+dh.y);g=clamp(g+(ln*.5+dp*.26)*uRain,0.,1.);}
#ifdef CLR
 g*=.22;
#endif
 add=(probe(vP-vec3(0.,0.,.25),vec3(0.,0.,-1.))+probe(vP+vec3(0.,0.,.5),vec3(0.,0.,1.)))*(.45+uDay*.75)*g;
#endif
 vec3 R=reflect(-V,N);vec3 c=env(R,.03,vP)*f;vec3 L;for(int i=0;i<NL;i++){float a=att(i,vP,L);c+=uLC[i]*a*spec(N,V,L,.10,vec3(.04))*.5;}
#ifdef THICK
 g=.05+.35*pow(1.-nv,3.);add=probe(vP,N)*uTint*.12*(1.-nv);
#endif
 o0=vec4(c+add,clamp(f+g,0.,1.));}`;
// スープの 水面：油の玉・映りこみ・ゆらぎ
export const FS_SOUP = /*glsl*/`layout(location=0) out vec4 o0;in vec3 vP,vN,vL;in vec2 vUv;`+COMMON+DTEST+/*glsl*/`uniform vec4 uSurf;/* 油,にごり,ゆらぎ,種 */uniform vec3 uOil,uSs,uAb;uniform float uBoil,uFoam;
void main(){float sz=sceneZ(),fz=fragZ();if(fz>sz+.0012)discard;vec3 V=normalize(cameraPosition-vP);vec2 p=vL.xz;float sd=uSurf.w*7.3;vec2 g=vec2(0.);
 vec2 q=p*60.+sd;float e=.7;float a0=vn(q+uT*uSurf.z*.8)+.5*vn(q*2.3-uT*uSurf.z);g=vec2(a0-vn(q+vec2(e,0.)+uT*uSurf.z*.8)-.5*vn((q+vec2(e,0.))*2.3-uT*uSurf.z),a0-vn(q+vec2(0.,e)+uT*uSurf.z*.8)-.5*vn((q+vec2(0.,e))*2.3-uT*uSurf.z))*(.02+uSurf.z*.09);
 float bb=0.,br=0.;if(uBoil>0.){for(int k=0;k<3;k++){vec2 s=p*(26.+float(k)*17.)+sd+float(k)*9.;vec2 i=floor(s);float tt=uT*(1.6+float(k)*.5)+h12(i+float(k))*9.;vec2 h=h22(i+floor(tt)*1.7);float r=.15+.33*fract(tt);vec2 d=fract(s)-(.3+.4*h);float l=length(d);float on=step(h12(i+floor(tt)*2.3+4.),uBoil*.85)*(1.-smoothstep(.75,1.,fract(tt)));float w=smoothstep(r,r-.10,l)*on;g+=d*w*2.6;br+=smoothstep(.07,0.,abs(l-r+.03))*on;bb+=w;}}
 float oil=0.,rim=0.;vec2 og=vec2(0.);for(int k=0;k<3;k++){float sc=k==0?95.:k==1?190.:430.;vec2 s=p*sc+sd*float(k+1)+vec2(uT*.02*uSurf.z,0.);vec2 i=floor(s);for(int m=0;m<4;m++){vec2 ii=i+vec2(m&1,m>>1)-step(fract(s),vec2(.5));vec2 h=h22(ii+3.1);float r=(.16+.40*h.x*h.x)*step(h12(ii+8.8),uSurf.x*(k==0?.75:.95));vec2 d=s-ii-.5-(h-.5)*.55;float l=length(d);float w=smoothstep(r,r-.06,l);oil=max(oil,w);rim=max(rim,smoothstep(.055,0.,abs(l-r+.02))*step(.01,r));og+=d/max(r,.05)*w*.10;}}
 vec3 N=normalize(vec3(g.x+og.x,1.,g.y+og.y));float nv=max(dot(N,V),.02);float f=.02+.98*pow(1.-nv,5.);f=mix(f,.045+.9*pow(1.-nv,5.),oil);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 c=env(R,.05,vP)*f;vec3 L;vec3 dif=vec3(0.);
 for(int i=0;i<NL;i++){float a=att(i,vP,L);if(a<.002)continue;float s=min(sh1(tSh,i,vP,vec3(0,1,0),.006,.0008),sh1(tSd,i,vP,vec3(0,1,0),.010,.0012));vec3 k=uLC[i]*a*s;vec3 h=k*spec(N,V,L,.12,vec3(mix(.02,.05,oil)));c+=h/(1.+lum(h)*.05);dif+=k/PI*max(L.y,0.);}
 vec3 E=dif+probe(vP,vec3(0,1,0));float al=f;c+=uOil*E*(oil*.16+rim*.10);al+=oil*.14+rim*.07;
 // にごり（豚骨・味噌）：水面の すぐ下で 光が 散る
 float cl=uSurf.y*(.78+.22*fbm(p*70.+sd+uT*.05*uSurf.z));c+=uSs*E*cl;al+=cl;
 float ed=0.;if(uFoam>0.){float r=length(p);float fo=smoothstep(.42,.75,fbm(p*42.+vec2(uT*.03,0.))+uFoam*.32-.25)*uFoam;float ce=vn(p*620.)*.35+.65;c=mix(c,vec3(.80,.70,.52)*E*ce,fo*.8);al=mix(al,1.,fo*.8);c+=vec3(.9,.85,.7)*E*br*.25;al+=br*.2;}
 al=clamp(al,0.,1.);float sf=smoothstep(-.0012,.0012,sz-fz);o0=vec4(c*sf,al*sf);}`;
export const VS_P = /*glsl*/`in vec4 aP,aC;in vec4 aS;out vec2 vU;out vec4 vC;out vec3 vP;out float vK,vR;void main(){vec4 w=vec4(aP.xyz,1.);vec4 v=viewMatrix*w;float s=sin(aS.y),c=cos(aS.y);vec2 q=position.xy;vU=q*.5+.5;q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*vec2(1.,aS.z);v.xy+=q*aP.w;vC=aC;vP=w.xyz;vK=aS.x;vR=aP.w;gl_Position=projectionMatrix*v;}`;
// 湯気・水玉・火花
export const FS_P = /*glsl*/`layout(location=0) out vec4 o0;in vec2 vU;in vec4 vC;in vec3 vP;in float vK,vR;`+COMMON+DTEST+/*glsl*/`
void main(){float z=sceneZ(),f=fragZ();vec2 p=vU*2.-1.;float r=dot(p,p);if(r>1.&&vK<1000.)discard;
 if(vK<900.){float n=vn(vU*2.6+vK*3.7)*.55+vn(vU*5.8+vK*9.1+uT*.12)*.30+vn(vU*13.+vK)*.15;/* ふちは まん丸に せず、むらで ちぎる（白い 玉に 見えていた） */float e=1.-r,nn=smoothstep(.22,.78,n);float a=smoothstep(-.05,1.55,e*1.15+(nn-.5)*.75)*smoothstep(0.,.75,e)*1.25;a*=vC.a*clamp((z-f)/(vR*.7),0.,1.)*smoothstep(.12,.45,f);if(a<.002)discard;vec3 V=normalize(vP-cameraPosition);vec3 E=probe(vP,vec3(0,1,0))*.75+probe(vP,-V)*.35;vec3 L;for(int i=0;i<NL;i++){float t=att(i,vP,L);float g=dot(L,V);E+=uLC[i]*t/PI*(.20+.55*pow(max(g*.5+.5,0.),3.));}E=E/(1.+lum(E)*.25);o0=vec4(vC.rgb*E*a,a);}
 else if(vK<950.){if(f>z+.004)discard;float a=smoothstep(1.,.6,r)*vC.a;vec3 N=vec3(p,sqrt(max(0.,1.-r)));vec3 L;vec3 c=vec3(0.);for(int i=0;i<NL;i++)c+=uLC[i]*att(i,vP,L)*pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),40.)*.2;o0=vec4((vC.rgb*probe(vP,vec3(0,1,0))+c)*a,a);}
 else if(vK>=1000.){float q=vK-1000.;/* 炎の 舌：下ほど 白く、上へ ちぎれる */
  vec2 u=vU*2.-1.;float y=vU.y;float n=vn(vec2(u.x*2.2+q,y*2.6-uT*(2.6+fract(q)*1.4)+q*7.))*.62+vn(vec2(u.x*5.1-q,y*5.4-uT*4.6+q*3.))*.38;u.x+=(n-.5)*(.25+1.1*y);
  float w=mix(.62,.05,pow(y,.85))*smoothstep(0.,.10,y);float b=smoothstep(w,w*.30-.03,abs(u.x))*smoothstep(1.02,.35,y+n*.42);b*=clamp((z-f)/.05,0.,1.)*vC.a;if(b<.004)discard;
  float h=b*(1.15-y*.75)*(.55+n*.8);vec3 c=mix(vec3(.55,.05,.004),vec3(1.9,.52,.06),smoothstep(.05,.42,h));c=mix(c,vec3(3.4,1.75,.48),smoothstep(.42,.85,h));c+=vec3(.05,.12,.5)*smoothstep(.16,.02,y)*b;o0=vec4(c*b*vC.r,b*.35);}
 else{if(f>z)discard;float a=pow(max(0.,1.-r),2.)*vC.a;o0=vec4(vC.rgb*a,0.);}}`;
// 雨の すじ（通りだけに ふる）
export const VS_RN = /*glsl*/`in vec4 aS;uniform float uT;out vec2 vU;out vec3 vP;void main(){float sp=6.5+aS.w*2.5;vec3 p=vec3(aS.x,fract(aS.y-uT*sp/4.6)*4.6,aS.z);vec3 d=cameraPosition-p;vec3 r=normalize(vec3(d.z,0.,-d.x));vU=position.xy;p+=r*position.x*.0035+vec3(.05,1.,0.)*position.y*.13;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const FS_RN = /*glsl*/`layout(location=0) out vec4 o0;in vec2 vU;in vec3 vP;`+COMMON+DTEST+/*glsl*/`void main(){if(fragZ()>sceneZ())discard;vec3 E=probe(vP,vec3(0,1,0))+probe(vP,vec3(0,0,1))*.6;float a=(1.-abs(vU.x))*(1.-vU.y*vU.y)*uRain;o0=vec4(E*.40*a,a*.05);}`;
export const FS_PF = /*glsl*/`layout(location=0) out vec4 o0;in vec2 v;uniform sampler2D tS;uniform float uRo,uMx;uniform int uF;
vec3 smp(vec3 d,float l){vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);vec3 c=textureLod(tS,u,l).rgb;return c*c*c*uMx;}
void main(){vec2 s=v*2.-1.;vec3 d=uF==0?vec3(1.,-s.y,-s.x):uF==1?vec3(-1.,-s.y,s.x):uF==2?vec3(s.x,1.,s.y):uF==3?vec3(s.x,-1.,-s.y):uF==4?vec3(s.x,-s.y,1.):vec3(-s.x,-s.y,-1.);d=normalize(d);
 if(uRo<.02){o0=vec4(smp(d,0.),1.);return;}vec3 u=abs(d.y)<.99?vec3(0,1,0):vec3(1,0,0);vec3 t=normalize(cross(u,d)),b=cross(d,t);float a=uRo*uRo;vec3 S=vec3(0.);float W=0.;const int N=48;
 for(int i=0;i<N;i++){float x=(float(i)+.5)/float(N),ph=float(i)*2.39996;float c=sqrt((1.-x)/(1.+(a*a-1.)*x)),q=sqrt(1.-c*c);vec3 h=t*q*cos(ph)+b*q*sin(ph)+d*c;vec3 l=normalize(2.*dot(d,h)*h-d);float n=dot(d,l);if(n>0.){S+=smp(l,1.5+uRo*4.)*n;W+=n;}}o0=vec4(S/W,1.);}`;
const SORA=/*glsl*/`vec3 sora(vec3 d){vec3 n=mix(vec3(.010,.013,.024),vec3(.030,.026,.030),pow(1.-clamp(d.y,0.,1.),4.));float s=step(.9986,h13(floor(d*260.)))*h13(floor(d*260.)+7.)*.12;n+=s*smoothstep(.1,.5,d.y);vec3 y=mix(vec3(1.5,2.3,4.2),vec3(3.4,3.6,3.8),pow(1.-clamp(d.y,0.,1.),3.))*1.1;float c=smoothstep(.45,.8,fbm(d.xz/max(d.y,.08)*.9+uT*.004));y=mix(y,vec3(5.),c*.75);y=mix(y,vec3(1.75,1.9,2.05)*(.8+.35*fbm(d.xz/max(d.y,.12)*.7+uT*.01)),uRain);return mix(n,y,uDay);}`;
export const FS_SKY = /*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP,vN,vL;in vec2 vUv;`+COMMON+/*glsl*/`${SORA}void main(){o0=vec4(sora(normalize(vP-cameraPosition)),1.);o1=vec4(0.,0.,1.,0.);}`;

// 商店街の 店の中：描いた絵を 箱の 内がわに 投影する（uC＝口の まん中x・奥行きの もと・向き）
export const FS_RM = /*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP,vN,vL;in vec2 vUv;uniform sampler2D tR;uniform vec3 uC;uniform float uG;void main(){float lx=(vP.x-uC.x)*uC.z,ly=max((uC.y-vP.z)*uC.z,0.),t=3.6/(3.6+ly);vec2 q=vec2(lx*t/4.+.5,1.-(1.45+(vP.y-1.45)*t+.02)/2.42);vec3 c=pow(texture(tR,clamp(q,.002,.998)).rgb,vec3(2.2));o0=vec4(c*uG,1.);o1=vec4(.5,.5,1.,0.);}`;
export const FS_FAR = /*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP,vN,vL;in vec2 vUv;uniform sampler2D tA,tB;`+COMMON+SORA+/*glsl*/`void main(){vec2 fu=vec2(vUv.x,min(vUv.y,.985));vec4 ta=texture(tA,fu),tb=texture(tB,fu);vec3 a=pow(ta.rgb,vec3(2.2)),b=pow(tb.rgb,vec3(2.2));a=a*(1.+a*2.2)*.62;b=b*(1.+b*1.5)*1.5*mix(1.,.62,uRain);o0=vec4(mix(sora(normalize(vP-cameraPosition)),mix(a,b,uDay),ta.a),1.);o1=vec4(0.,0.,1.,0.);}`;
