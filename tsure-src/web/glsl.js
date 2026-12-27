// 材質と 空の 式
export const COM=`
#define PI 3.14159265
uniform vec3 uCam,uSun,uSunC,uHs,uHo,uIrr,uTL;uniform vec4 uLp[6];uniform vec3 uLc;uniform vec4 uShA[4];uniform float uT,uCl,uAmb;uniform vec4 uFog;/* こさ, 低い霧, 低い霧の高さ, 太陽の まわりの 光 */
uniform sampler2D tSkA,tSkB;uniform vec4 uSk;/* まぜ, 向きA, 向きB, 星 */
uniform highp sampler3D tV0,tV1,tN3;uniform vec3 uV0,uV1;
float sat(float x){return clamp(x,0.,1.);}
vec3 skyTex(sampler2D t,vec3 d,float rot,float l){float a=atan(d.x,d.z)-rot;vec2 u=vec2(a/6.2831853+.5,1.-asin(clamp(d.y,-1.,1.))/1.5707963);u.y=1.-u.y;vec3 e=textureLod(t,vec2(fract(u.x),clamp(u.y,.004,.996)),l).rgb;e=pow(e,vec3(2.2));return 1.2*e/max(1.-e,vec3(.02));}
vec3 skyC(vec3 d,float l){d.y=max(d.y,.004);return (mix(skyTex(tSkA,d,uSk.y,l),skyTex(tSkB,d,uSk.z,l),uSk.x))*uAmb;}
vec3 shE(vec3 n){return max((uShA[0].rgb*.886227+1.023328*(uShA[1].rgb*n.y+uShA[2].rgb*n.z+uShA[3].rgb*n.x)),vec3(0.))/PI*uAmb;}
vec3 hazeC(vec3 d){float s=dot(normalize(d.xz+1e-5),normalize(uSun.xz));vec3 c=mix(uHo,uHs,smoothstep(-.6,1.,s));float g=pow(sat(dot(d,uSun)),8.);return c*uAmb*.80+uSunC*uFog.w*(g*.018+pow(sat(dot(d,uSun)),64.)*.06);}
vec3 lampL(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<6;i++){if(uLp[i].w<=0.)continue;vec3 d=uLp[i].xyz-p;float r2=dot(d,d);if(r2>200.)continue;float k=1.-r2/200.;s+=uLc*uLp[i].w*(sat(dot(n,d)/sqrt(r2+1e-4))*.8+.2)*k*k/(r2+.9);}return s;}
vec4 fogA(vec3 p){vec3 v=p-uCam;float l=length(v);vec3 d=v/max(l,1e-3);float h=max(uFog.z,1.);float k0=exp(-max(uCam.y-uCl-6.,0.)/h),k1=exp(-max(p.y-uCl-6.,0.)/h);float dy=(p.y-uCam.y)/h;float m=abs(dy)>.01?(k0-k1)/dy:k0;float o=l*uFog.x+l*uFog.y*m*.1;float f=1.-exp(-o);return vec4(hazeC(d),f);}
float n3(vec3 p){return texture(tN3,p).r;}
`;
export const LIT=`
uniform highp sampler2DShadow tS0,tS1;uniform mat4 uS0,uS1;uniform vec4 uSh;/* 1/大きさ, 近い1画素m, 遠い1画素m, 段 */uniform float uFr;
float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(uFr,64.),vec2(.06711056,.00583715))));}
float shw(vec3 p,vec3 n,float nl){float k=.6+1.4*sqrt(1.-nl*nl);vec4 q=uS0*vec4(p+n*uSh.y*k*1.7,1.);vec3 c=q.xyz*.5+.5;float r=0.;float a=ign(gl_FragCoord.xy)*6.2831;vec2 R=vec2(cos(a),sin(a));
 vec2 e=abs(q.xy);if(max(e.x,e.y)<.96&&c.z<1.){for(int i=0;i<SHN;i++){float t=sqrt((float(i)+.5)/float(SHN));R=mat2(-.7373,.6755,-.6755,-.7373)*R;r+=texture(tS0,vec3(c.xy+R*t*uSh.x*2.4,c.z-.0006));}return r/float(SHN);}
 q=uS1*vec4(p+n*uSh.z*k*1.7,1.);c=q.xyz*.5+.5;e=abs(q.xy);if(max(e.x,e.y)>.97||c.z>1.)return 1.;for(int i=0;i<4;i++){float t=sqrt((float(i)+.5)/4.);R=mat2(-.7373,.6755,-.6755,-.7373)*R;r+=texture(tS1,vec3(c.xy+R*t*uSh.x*1.6,c.z-.0009));}return mix(r/4.,1.,smoothstep(.85,.97,max(e.x,e.y)));}
float csh(vec3 p){vec2 q=p.xz-uSun.xz/max(uSun.y,.12)*(p.y-200.)*.0;return mix(1.,smoothstep(.30,.52,n3(vec3(q*.006+uT*.0016,.3))),.30);}
struct GI{vec3 bn;float vis;float bs;float bk;};
GI gi(vec3 p,vec3 n){vec3 u=(p+n*.75-uV0)*uV1;vec4 a=texture(tV0,u),b=texture(tV1,u);float ins=step(0.,min(min(u.x,u.y),u.z))*step(max(max(u.x,u.y),u.z),1.);GI g;g.bn=mix(vec3(0.,1.,0.),a.xyz*2.-1.,ins);g.vis=mix(1.,a.a,ins);g.bs=mix(.01,b.r*.16,ins);g.bk=mix(0.,b.g*.3,ins);return g;}
vec3 amb(vec3 p,vec3 n,out float vis){GI g=gi(p,n);float w=sat(dot(n,normalize(g.bn+n*.001))*.5+.5);vis=g.vis;vec3 s=shE(normalize(n+g.bn*.8))*g.vis*mix(.72,1.18,w);vec3 bt=vec3(1.05,.95,.82);return s+uSunC*bt*g.bs*.9+shE(vec3(0.,1.,0.))*bt*g.bk;}
float ggx(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(PI*d*d);}
float vis_(float nl,float nv,float a){float k=a*.5+.0001;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
`;
// ---------------------------------------------------------------- 岩・木・石・鉄
export const WV=`
#ifdef INST
in vec4 aI;in vec4 aM0,aM1,aM2;
#endif
uniform mat4 uM;out vec3 vP,vN;out vec2 vU;out vec4 vI;uniform float uWind;uniform float uT;
void main(){vU=uv;
#ifdef INST
 mat4 M=transpose(mat4(aM0,aM1,aM2,vec4(0.,0.,0.,1.)));vI=aI;
#else
 mat4 M=modelMatrix;vI=vec4(1.,1.,.5,0.);
#endif
 vec4 w=M*vec4(position,1.);vN=normalize(mat3(M)*normal);
#if defined(LEAF)||defined(SWAY)
#ifdef SWAY
 float a=clamp(-position.y*.9,0.,3.);
#else
 float a=clamp(abs(position.y)*1.1,.0,1.6);
#endif
 vec3 q=w.xyz;float g=sin(q.x*.7+q.z*.5+uT*1.7)+.5*sin(q.x*1.9-q.z*1.3+uT*3.1);w.xz+=vec2(.8,.5)*g*.05*a*(1.+uWind*2.);w.y-=abs(g)*.015*a;
#endif
 vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const WF=`
uniform sampler2D tD,tN,tMoss,tSnow;uniform float uMe,uTile,uMossK,uSnowK,uCv,uRk,uNk,uKeep;uniform vec3 uTint;uniform vec4 uGlow;
in vec3 vP,vN;in vec2 vU;in vec4 vI;out vec4 o;
vec3 pn(vec3 p,vec3 n,vec2 uv,vec2 t){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 e=cross(b,n),f=cross(n,a);vec3 T=e*c.x+f*d.x,B=e*c.y+f*d.y;float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));return normalize(n+(T*t.x+B*t.y)*k);}
void main(){vec3 V=uCam-vP;float D=length(V);V/=D;
#ifdef LEAF
 vec4 al=texture(tD,vU);{vec2 sz=vec2(textureSize(tD,0));vec2 dx=dFdx(vU)*sz,dy=dFdy(vU)*sz;float lv=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));al.a*=1.+lv*.28;}if(al.a<.45)discard;vec3 N0=normalize(vN)*(gl_FrontFacing?1.:-1.);
#else
 vec4 al=texture(tD,vU*uTile);vec3 N0=normalize(vN)*(gl_FrontFacing?1.:-1.);
#endif
 vec3 c=pow(al.rgb,vec3(2.2));vec3 tn=texture(tN,vU*uTile).rgb;vec2 q=(tn.rg*2.-1.)*uNk;vec3 N=pn(vP,N0,vU,q);float ro=clamp(tn.b*uRk,.08,1.);float me=uMe;
#ifndef LEAF
 // 大きな むら・雨だれ：同じ 絵の くり返しに 見せない
 float m0=n3(vP*.043+.17)*.6+n3(vP*.17)*.4,m1=n3(vec3(vP.x*.35,vP.y*.045,vP.z*.35));c*=mix(vec3(.74,.72,.70),vec3(1.20,1.16,1.10),smoothstep(.25,.75,m0));c*=mix(1.,.72,smoothstep(.55,.8,m1)*sat(1.-abs(N0.y))*(1.-me));
#endif
 c*=uTint*vI.r;
 vec3 F0=mix(vec3(.04),c,me);
float ks_=0.;
#ifdef COVER
 // 上を むいた 面に つもる 物：こけ・雪
 float nz=n3(vP*.55)*.55+n3(vP*2.1)*.3+n3(vP*6.3)*.15;float up=N.y*.55+N0.y*.45;
 float km=uMossK*uCv*vI.g*smoothstep(.50,.62,up*.62+nz*.55-.12+(m0-.5)*.55);
 if(km>.002){vec2 mu=vP.xz*.55;vec3 mc=pow(texture(tMoss,mu).rgb,vec3(2.2));mc=mix(mc,mc.yxz*vec3(1.6,.9,.6),.0)*mix(vec3(.75,.85,.5),vec3(1.15,1.05,.62),n3(vP*.3));c=mix(c,mc,km*.85);ro=mix(ro,.95,km);N=normalize(mix(N,N0+(vec3(n3(vP*9.),.5,n3(vP*9.+3.))-.5)*.7,km*.6));}
 float ks=uSnowK*vI.g*smoothstep(.44,.60,up*.75+nz*.34-.05);
 ks_=ks;if(ks>.002){vec3 sc=vec3(.86,.89,.94)*(.86+.2*nz);c=mix(c,sc,ks);ro=mix(ro,.55+.3*nz,ks);N=normalize(mix(N,N0+(vec3(n3(vP*1.3),.5,n3(vP*1.3+5.))-.5)*.5,ks*.85));}
#endif
 float a=ro*ro;vec3 L=uSun;float nl=sat(dot(N,L)),nv=max(dot(N,V),1e-3);vec3 H=normalize(L+V);float nh=sat(dot(N,H)),vh=sat(dot(V,H));float s=nl>0.||dot(N0,L)>0.?shw(vP,N0,sat(dot(N0,L)))*csh(vP):0.;s*=smoothstep(-.08,.06,dot(N0,L)+.02);
 vec3 F=F0+(1.-F0)*pow(1.-vh,5.);float vs;vec3 A=amb(vP,N,vs);
 vec3 df=c*(1.-me);vec3 r=df*(uSunC/PI*nl*s+A+lampL(vP,N))+c*me*lampL(vP,N)*.5;r+=uSunC*F*min(ggx(nh,max(a,.02)),40.)*vis_(nl,nv,a)*nl*s;
#ifdef ICE
 {// 氷：中へ 入った 光。ふかい所は 青く、うすい ふちは 明るい
  float th=.5+.5*n3(vP*.9+3.);vec3 rv=refract(-V,N,.76);float dp=1.-sat(nv);vec3 q2=vP+rv*.35;float in1=n3(q2*1.7)*.6+n3(q2*5.1)*.4;vec3 ab=exp(-vec3(1.25,.46,.24)*(.25+.95*th)*(.35+1.3*in1));float bl=pow(sat(dot(-V,L)*.5+.5),3.);float sh2=mix(.35,1.,s);r=mix(r,(uSunC/PI*(.22+1.1*bl+.35*sat(dot(N,L)))*sh2+A*1.05)*ab*mix(vec3(.80,.86,.90),c*1.15,.55),.42*(1.-ks_));r+=uSunC*.05*pow(dp,3.)*sh2;}
#endif
#ifdef LEAF
 float tr=pow(sat(dot(-V,L)),3.)*.8+.35;r+=df*uSunC/PI*sat(dot(-N,L))*s*tr*vec3(1.25,1.2,.6);
#endif
 vec3 R=reflect(-V,N);vec3 Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);float so=sat(pow(nv+vs,exp2(-16.*a-1.))-1.+vs);vec3 E=R.y>-.05?skyC(normalize(vec3(R.x,max(R.y,.02),R.z)),ro*7.):uIrr*.5*uAmb;E=mix(E,uIrr*.45*uAmb,smoothstep(.05,-.25,R.y));r+=E*Fr*so*mix(.55,1.,me);
 r+=uGlow.rgb*uGlow.a;
 vec4 f=fogA(vP);r=mix(r,f.rgb,f.a);
 o=vec4(max(r,0.),uKeep);}`;
export const SV=`
#ifdef INST
in vec4 aM0,aM1,aM2;
#endif
#ifdef LEAF
out vec2 vU;uniform float uT,uWind;
#endif
void main(){
#ifdef INST
 mat4 M=transpose(mat4(aM0,aM1,aM2,vec4(0.,0.,0.,1.)));
#else
 mat4 M=modelMatrix;
#endif
#ifdef LEAF
 vU=uv;
#endif
 gl_Position=projectionMatrix*viewMatrix*(M*vec4(position,1.));}`;
export const SF=`
#ifdef LEAF
uniform sampler2D tD;in vec2 vU;
#endif
out vec4 o;void main(){
#ifdef LEAF
 if(texture(tD,vU).a<.42)discard;
#endif
o=vec4(1.);}`;
// ---------------------------------------------------------------- 空と 雲の海
export const QV=`out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}`;
export const CLD=`
float cd(vec3 p){vec2 w=vec2(uT*.55,uT*.2);vec3 q=vec3(p.xz+w,p.y*1.6).xzy*.0021;float a=n3(q)*.62+n3(q*2.7+.3)*.26+n3(q*7.3+.6)*.12;return a;}
vec4 clouds(vec3 ro,vec3 d,float far){if(ro.y>uCl+16.&&d.y>-.0015)return vec4(0.);
 float t0=(uCl+16.-ro.y)/d.y,t1=(uCl-26.-ro.y)/d.y;if(ro.y<uCl+16.){t0=0.;t1=90.;}t0=max(t0,0.);if(t0>9000.||t0>far)return vec4(0.);t1=min(min(t1,t0+700.),far);
 float st=(t1-t0)/float(CLN);float j=ign(gl_FragCoord.xy);vec3 c=vec3(0.);float tr=1.;vec3 hz=hazeC(d);float ph=.25+.75*pow(sat(dot(d,uSun)*.5+.5),6.)*1.6;
 for(int i=0;i<CLN;i++){float t=t0+st*(float(i)+j);vec3 p=ro+d*t;float h=(p.y-uCl+26.)/42.;float lo=smoothstep(3000.,400.,t);float e=cd(p);float k=smoothstep(h*.36+.36,h*.36+.50,e)*(1.-smoothstep(.86,1.,h));if(k>.01){float up=cd(p+uSun*24.+vec3(0.,6.,0.));float l=exp(-max(0.,(up-(h+.35)*.36-.30))*7.);vec3 li=uSunC/PI*(l*ph*1.15+.05)*vec3(1.)+shE(vec3(0.,1.,0.))*(.55+.75*h);float a=1.-exp(-k*st*.055);float f=1.-exp(-t*uFog.x*.32-pow(t/2600.,2.)*1.4);li=mix(li,hz,sat(f));/* 太陽の 方の 雲が 白く とばないように */float mx=max(li.r,max(li.g,li.b));li*=1./(1.+max(0.,mx-2.2)*.8);c+=tr*a*li;tr*=1.-a;if(tr<.02)break;}}
 return vec4(c,1.-tr);}`;
export const SKYF=`in vec2 v;uniform mat4 uPr,uIV;uniform vec4 uDisk;out vec4 o;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec2 e=v*2.-1.;vec3 d=normalize(mat3(uIV)*vec3((e.x+uPr[2][0])/uPr[0][0],(e.y+uPr[2][1])/uPr[1][1],-1.));vec3 c=skyC(d,0.);float ca=dot(d,uSun);
 // 太陽（月）と そのまわり
 float r=.0062+.004*uSk.w;float ds=smoothstep(cos(r*1.12),cos(r),ca);c+=uSunC*ds*mix(26.,1.6,uSk.w)*uDisk.x;c+=uSunC*(pow(sat(ca),900.)*.9+pow(sat(ca),60.)*.07)*uDisk.x;
 if(uSk.w>.02&&d.y>.0){vec3 q=d*190.;vec3 i=floor(q);float h=h31(i);if(h>.985){vec3 f=fract(q)-.5;float s=exp(-dot(f,f)*38.);c+=vec3(.8,.9,1.2)*s*uSk.w*(.5+.5*sin(uT*2.+h*900.))*(h-.985)*90.*smoothstep(.02,.3,d.y);}}
 vec3 hz=hazeC(d);c=mix(c,hz,exp(-max(d.y,0.)*22.)*.6);if(d.y<0.)c=hz;
 vec4 k=clouds(uCam,d,1e6);c=mix(c,hz,smoothstep(.0,-.02,d.y));c=c*(1.-k.a)+k.rgb;if(d.y<-.0015&&k.a<=0.)c=hz;o=vec4(max(c,0.),1.);}`;
// ---------------------------------------------------------------- 遠くの 山
export const FV=`uniform vec4 uFa;/* 大きさ, 高さ, 基準 */out vec3 vP;out vec2 vU;out float vH;void main(){vec3 p=position;vH=p.y;vP=vec3(p.x*uFa.x,(p.y-uFa.z)*uFa.x*uFa.y+uCl,p.z*uFa.x);vP.xz+=uCam.xz;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const FF=`uniform sampler2D tFn,tRk;uniform vec4 uFa;in vec3 vP;in vec2 vU;in float vH;out vec4 o;
void main(){vec3 t=texture(tFn,vU).rgb;vec2 q=t.rg*2.-1.;q.y=-q.y;vec3 N=normalize(vec3(q.x,sqrt(max(1.-dot(q,q),.02)),q.y));vec3 V=normalize(uCam-vP);
 vec3 w=vP/uFa.x*.0016;vec3 bl=pow(abs(N),vec3(4.));bl/=bl.x+bl.y+bl.z;vec3 rk=texture(tRk,w.zy).rgb*bl.x+texture(tRk,w.xz).rgb*bl.y+texture(tRk,w.xy).rgb*bl.z;float g=dot(rk,vec3(.33));N=normalize(N+(vec3(g)-.42)*.9*vec3(sign(N.x),0.,sign(N.z)));
 float nz=n3(w*1.7);float sn=smoothstep(.50,.66,N.y*.95+nz*.35-.05+smoothstep(4600.,7400.,vH)*.22);vec3 c=mix(pow(rk,vec3(2.2))*vec3(.62,.60,.62),vec3(.82,.86,.92),sn);
 float nl=sat(dot(N,uSun)),oc=smoothstep(.0,.75,t.b);vec3 r=c*(uSunC/PI*nl*smoothstep(.2,.6,t.b+nl*.4)+shE(N)*(.45+.55*oc));
 float l=length(vP-uCam);vec3 d=-V;vec3 hz=hazeC(d);float f=1.-exp(-l*uFog.x*.085-max(0.,1.-(vP.y-uCl)/120.)*.45);r=mix(r,hz,sat(f));
 // 雲に しずむ
 float e=(n3(vec3(vP.xz*.0016+uT*.0006,.2))-.5)*60.;float k=smoothstep(34.,-6.,vP.y-uCl+e);vec3 cc=(uSunC/PI*.62*sat(uSun.y+.35)+shE(vec3(0.,1.,0.))*1.1);cc=mix(cc,hz,sat(1.-exp(-l*uFog.x*.32-pow(l/2600.,2.)*1.4)));r=mix(r,cc,k);if(vP.y<uCl-20.)discard;o=vec4(max(r,0.),1.);}`;
