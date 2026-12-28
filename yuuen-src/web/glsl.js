// 材質の 式：1つの 大きな 材質で 園の ほとんどを 描く（材質の絵は 配列、頂点が 番号・色・傷み・ふち を 持つ）
import {NL,UND,HGT,TINT} from './mats.js';
export const CONST=`#define NL ${NL}
#define PI 3.14159265
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
`;
// 海の むこうの 岬と 町の灯（空と 海の 映りこみの 両方で 使う）
export const CST=`float h1_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float cw_(float a){return smoothstep(.98,.90,a)*smoothstep(.30,.50,a)+smoothstep(-.42,-.56,a)*smoothstep(-1.02,-.94,a)*.8;}
float ch_(float a){return cw_(a)*(.026+.020*sin(a*6.3+1.)*sin(a*2.7+.4)+.006*sin(a*23.)+.0022*sin(a*71.)+.0012*sin(a*190.));}
vec3 cl_(float a,float y,float ys){float w=cw_(a);if(w<=0.)return vec3(0.);vec3 c=vec3(0.);for(int r=0;r<3;r++){float n=r==0?230.:r==1?310.:170.;float x=a*n;vec2 id=vec2(floor(x),float(r)+3.);float h=h1_(id);float keep=step(.50+.16*float(r),h);float yy=(.0012+.0034*float(r)+.0016*h1_(id+7.))*w;float dx=(fract(x)-.5+(h1_(id+3.)-.5)*.5)/n,dy=(y-yy)/ys;float q=exp(-(dx*dx+dy*dy)/(.0000007));vec3 k=h>.92?vec3(1.,.35,.25):h>.84?vec3(.5,.9,1.):h>.78?vec3(.5,1.,.6):vec3(1.,.72,.36);c+=k*q*keep*(.7+.3*sin(uT*(1.+h*3.)+h*40.));}return c*w;}
`;
export const LIB=`
uniform sampler2DArray tA,tB;uniform sampler2DArray tEn;uniform sampler3D tL0,tL1;uniform sampler2D tG0,tG1;uniform sampler2DShadow tS0,tS1,tS2;uniform sampler2D tNz;
uniform mat4 uSM[3];uniform vec4 uSI;/* 影の ますの 大きさm ×3, 使う数 */uniform vec3 uSun,uSunC,uSky[9],uBou,uCam,uV0,uV1,uFl,uFlD;uniform vec4 uG;/* 地面の 光の絵：x0,z0,1/はば,1/おく */uniform vec4 uSl;/* 空の番号 a,b,まぜ,向き */uniform vec2 uSg;/* 空の 明るさ a,b */
uniform float uT,uLa,uNi,uFr,uWet;uniform vec4 uDL[16];/* 動く灯り：場所+はんい, 色 */uniform int uDN;
float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(uFr,64.),vec2(.06711056,.00583715))));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 dec(vec4 c){vec3 v=c.rgb*c.rgb;return v/max(1.-v,.004);} // 明るさを ちぢめて 入れた絵を もどす
vec2 oct(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 e=n.y>=0.?n.xz:(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);return e*.5+.5;}
vec2 eq(vec3 d,float r){return vec2(atan(d.z,d.x)/(2.*PI)+r,acos(clamp(d.y,-1.,1.))/PI);}
float LV=6.;
vec3 env(vec3 d,float ro){float l=sqrt(clamp(ro,0.,1.))*5.;float a=floor(l),f=l-a;float b=min(a+1.,5.);vec2 u=eq(d,uSl.w);u.y=clamp(u.y,.008,.992);
 vec3 x=mix(dec(textureLod(tEn,vec3(u,uSl.x*6.+a),0.)),dec(textureLod(tEn,vec3(u,uSl.x*6.+b),0.)),f)*uSg.x;if(uSl.z>.01)x=mix(x,mix(dec(textureLod(tEn,vec3(u,uSl.y*6.+a),0.)),dec(textureLod(tEn,vec3(u,uSl.y*6.+b),0.)),f)*uSg.y,uSl.z);return x;}
vec3 irr(vec3 n){return max(vec3(0.),uSky[0]+uSky[1]*n.y+uSky[2]*n.z+uSky[3]*n.x+uSky[4]*n.x*n.y+uSky[5]*n.y*n.z+uSky[6]*(3.*n.z*n.z-1.)+uSky[7]*n.x*n.z+uSky[8]*(n.x*n.x-n.y*n.y));}
// 影：3つの 地図。近いほど こまかい
float sm_(sampler2DShadow t,vec3 p,float r,float a){float s=0.;for(int i=0;i<SHN;i++){float f=(float(i)+.5)/float(SHN);float q=a+float(i)*2.39996;s+=texture(t,vec3(p.xy+vec2(cos(q),sin(q))*sqrt(f)*r,p.z));}return s/float(SHN);}
float shadow(vec3 P,vec3 N){if(uSunC.g<1e-4)return 0.;float nl=dot(N,uSun);float a=ign(gl_FragCoord.xy)*6.2831;float k=1.-clamp(nl,0.,1.);
 for(int i=0;i<3;i++){float tx=i==0?uSI.x:i==1?uSI.y:uSI.z;vec3 q=(uSM[i]*vec4(P+N*tx*(1.2+2.2*k)+uSun*tx*.8,1.)).xyz;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)<.485&&q.z<1.){float r=(i==0?1.6:i==1?1.5:1.3)/2048.;return i==0?sm_(tS0,q,r,a):i==1?sm_(tS1,q,r,a):sm_(tS2,q,r,a);}}return 1.;}
// 灯りの 体積：A＝とどく光の色と 空の見え方、B＝光の 来る向き
void vol(vec3 P,out vec4 a,out vec3 d){vec3 u=(P-uV0)*uV1;u=clamp(u,.004,.996);a=texture(tL0,u);a.rgb*=a.rgb;a.rgb*=4.;a.rgb=mix(vec3(dot(a.rgb,vec3(.33,.55,.12))),a.rgb,.76);d=texture(tL1,u).xyz*2.-1.;}
vec3 lampE(vec4 a,vec3 d,vec3 N){float k=clamp(length(d),0.,1.);vec3 q=d/max(k,.02);return a.rgb*mix(.25,clamp(dot(N,q)*.86+.14,0.,1.),k*k);}
float D_(float a,float nh){float a2=a*a;float f=(nh*a2-nh)*nh+1.;return a2/(PI*f*f);}
float G_(float a,float nv,float nl){float k=a*.5;return .25/((nv*(1.-k)+k)*(nl*(1.-k)+k));}
vec3 spec(vec3 N,vec3 V,vec3 L,vec3 f0,float ro){vec3 H=normalize(V+L);float a=max(ro*ro,.0025);float nl=clamp(dot(N,L),0.,1.),nv=clamp(dot(N,V),.02,1.),nh=clamp(dot(N,H),0.,1.),vh=clamp(dot(V,H),0.,1.);return (f0+(1.-f0)*pow(1.-vh,5.))*D_(a,nh)*G_(a,nv,nl)*nl;}
vec3 envB(vec3 f0,float ro,float nv){vec4 r=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 b=vec2(-1.04,1.04)*a+r.zw;return f0*b.x+b.y;}
float sF=0.;struct Sf{vec3 P,N,Ng,al;float ro,me,ao,gl;vec3 em;};

#ifndef LKL
#define LKL 1.
#endif
vec3 light(Sf s,vec3 V,float sh){vec3 f0=mix(vec3(.04),s.al,s.me),df=s.al*(1.-s.me);float nv=clamp(dot(s.N,V),.02,1.);vec4 a;vec3 d;vol(s.P+s.Ng*.35,a,d);vec3 lE=lampE(a,d,s.N)*uLa*LKL;float sv=a.a;
 if(s.gl>.5){vec2 g=(s.P.xz-uG.xy)*uG.zw;if(all(greaterThan(g,vec2(0.)))&&all(lessThan(g,vec2(1.)))){vec4 q=texture(tG0,g);vec3 gl=q.rgb*q.rgb*4.;gl=mix(vec3(dot(gl,vec3(.33,.55,.12))),gl,.76);lE=mix(lE,gl*uLa,.85);sv=min(sv+.1,texture(tG1,g).r);}}
 float ao=s.ao;vec3 c=vec3(0.);float nl=clamp(dot(s.N,uSun),0.,1.);
 vec3 L0=uSunC*sh;c+=df/PI*L0*nl+min(spec(s.N,V,uSun,f0,max(s.ro,.05))*L0,vec3(30.));vec3 cS=c;
 float up=s.N.y*.5+.5;vec3 amb=irr(s.N)*sv+uBou*(1.-up)*(.25+.75*sv);vec3 mAO=max(vec3(ao),((ao*2.0404*df-.3324)*ao+(-4.7951*df+.6417))*ao+(2.7552*df+.6903)*ao);
 c+=df*amb*mAO/PI+df/PI*lE*mix(vec3(1.),mAO,.7);
 vec3 R=reflect(-V,s.N);vec3 e=env(R,s.ro)*mix(1.,sv,.85);if(R.y<0.)e=mix(e,uBou*.32*(.3+.7*sv)+a.rgb*uLa*.05,smoothstep(0.,-.25,R.y));
 float so=clamp(pow(nv+ao,s.ro*2.+.5)-1.+ao,0.,1.);vec3 eb=envB(f0,s.ro,nv);c+=e*eb*so;
 {float k=length(d);vec3 q=d/max(k,.02);c+=min(spec(s.N,V,q,f0,max(s.ro,.16))*a.rgb*uLa*k,vec3(12.))+eb*a.rgb*uLa*.06*so;}
 for(int i=0;i<uDN;i++){vec4 p=uDL[i*2];vec3 q=p.xyz-s.P;float r=dot(q,q);float w=clamp(1.-r/(p.w*p.w),0.,1.);if(w>0.){q/=sqrt(r);vec3 l=uDL[i*2+1].rgb*w*w/(r+.25);c+=(df/PI*clamp(dot(s.N,q),0.,1.)+min(spec(s.N,V,q,f0,max(s.ro,.12)),vec3(20.)))*l;}}
 c+=df/PI*uFl*(.35+.65*clamp(dot(s.N,uFlD),0.,1.))*sv+eb*uFl*.10*so;
 sF=clamp(dot(cS,vec3(.33))/max(dot(c,vec3(.33)),1e-5),0.,.98);return c+s.em;}
`;
const VD=`in vec3 position;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
`;
export const VS=`${CONST}${VD}
in vec2 uv;in vec4 aN;in vec4 aC;in vec4 aM;
#ifdef INST
in vec4 i0,i1,i2;in vec3 iT;
#endif
uniform float uT;uniform vec3 uTi;out vec3 vP,vN,vL;out vec2 vU;out vec4 vC;flat out vec4 vM;out float vE;
#ifdef SWAY
uniform float uWi;
#endif
void main(){vec3 p=position;vec3 n=aN.xyz;vC=aC;if(aC.r+aC.g+aC.b>2.98)vC.rgb*=uTi;vL=p;
#ifdef INST
 p=vec3(dot(i0.xyz,p)+i0.w,dot(i1.xyz,p)+i1.w,dot(i2.xyz,p)+i2.w);n=vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n));vC.rgb*=iT;
#endif
 vec4 w=modelMatrix*vec4(p,1.);
#ifdef SWAY
 {float k=smoothstep(.2,3.,vL.y)*uWi;w.xz+=vec2(sin(uT*1.3+w.x*.35+w.z*.2)+.4*sin(uT*3.1+w.x*2.),cos(uT*1.1+w.z*.3)+.4*cos(uT*2.7+w.z*2.))*k*.035;w.xyz+=sin(uT*vec3(5.,6.2,4.4)+w.zxy*7.)*.012*uWi*aC.a;}
#endif
 vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);vU=uv;vM=aM;vE=max(aN.w,0.);gl_Position=projectionMatrix*viewMatrix*w;}`;
const tab=(n,a,t='float')=>`const ${t} ${n}[${a.length}]=${t}[${a.length}](${a.map(v=>Number(v).toFixed(3)).join(',')});`;
export const SURF=`
${tab('UN',UND)}${tab('HG',HGT)}${tab('TI',TINT)}
in vec3 vP,vN,vL;in vec2 vU;in vec4 vC;flat in vec4 vM;in float vE;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;uniform float uDy;uniform sampler2D tSg;
vec4 em_(int k){ // 光る 物の 組ごとの 光り方
 if(k==1)return vec4(vC.rgb*mix(.35,5.,uNi),1.);
 if(k==2){ // 観覧車の 帯：u＝角度、v＝半径
  float a=vU.x,r=vU.y,t=uT;float m=mod(t,48.);vec3 c;float w1=.5+.5*cos((a*14.-t*.35)*2.*PI),w2=smoothstep(.0,.25,fract(r*1.6-t*.32))*smoothstep(1.,.55,fract(r*1.6-t*.32));vec3 A=vec3(1.,.55,.18),B=vec3(.10,.75,.95),C=vec3(.95,.18,.42),W=vec3(1.,.86,.66);
  vec3 c0=mix(A,B,.5+.5*sin(a*6.2831*2.+t*.4))*(.35+.65*w1);vec3 c1=mix(W,C,.5+.5*sin(r*9.-t*1.3))*w2*1.2;float st=step(.5,fract(a*7.+t*.12));vec3 c2=mix(B,W,st)*(.45+.55*w2);float f=smoothstep(14.,16.,m)-smoothstep(30.,32.,m),g=smoothstep(30.,32.,m)-smoothstep(46.,48.,m);c=mix(mix(c0,c1,f),c2,g);return vec4(c*mix(.12,5.5,uNi),1.);}
 if(k==3)return vec4(vC.rgb*mix(.25,3.2,uNi)*(.9+.1*sin(uT*2.+vP.x)),1.);
 if(k==4)return vec4(vC.rgb*mix(.10,1.5,uNi),1.);
 if(k==6)return vec4(vC.rgb*vC.rgb*mix(.42,1.25,uNi)*(.62+.38*clamp(dot(normalize(vN),normalize(uCam-vP)),0.,1.)),1.);
 return vec4(vC.rgb*2.,1.);}
void main(){vec3 V=normalize(uCam-vP);float dist=length(uCam-vP);vec3 Ng=normalize(vN);
#ifndef GLASS
 if(!gl_FrontFacing)Ng=-Ng;
#endif
 int L=int(vM.x+.5);float ly=float(L);vec2 uv=vU;vec2 dx=dFdx(uv),dy=dFdy(uv);vec3 px=dFdx(vP),py=dFdy(vP);
 // 絵の 向き（接線）を その場で
 vec3 c1=cross(py,Ng),c2=cross(Ng,px);vec3 T=c1*dx.x+c2*dy.x,B=c1*dx.y+c2*dy.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));T*=iv;B*=iv;
 int ek=vM.z>=199.?int((vM.z-200.)/4.+.5):0;
 vec4 sg=vec4(0.);if(ek==5){sg=texture(tSg,vU);if(sg.a<.35)discard;ek=0;L=9;ly=9.;}
 if(ek>0){vec4 e=em_(ek);o0=vec4(e.rgb,uDy);o1=vec4(oct(Ng),.5,(1.-uDy)*.5);
#ifdef GLASS
  o0.a=1.;
#endif
  return;}
 // 目地や 板の 段を ずらして 見せる
 float hs=HG[L];if(hs>0.&&dist<14.){vec3 vt=vec3(dot(V,T),dot(V,B),dot(V,Ng));float k=smoothstep(14.,7.,dist);vec2 st=-vt.xy/max(vt.z,.25)*hs*k*length(dx)/max(length(px),1e-6)/float(POM);float h=1.,q=0.,ph=1.;vec2 u=uv;float dl=1./float(POM);float j=ign(gl_FragCoord.xy)*dl;h=1.-j;u+=st*j*float(POM);for(int i=0;i<POM;i++){q=textureGrad(tA,vec3(u,ly),dx,dy).a;if(q>=h)break;ph=q;h-=dl;u+=st;}float a=h-q,b=ph-(h+dl);u-=st*clamp(a/(a+b+1e-4)+0.,-1.,1.)*0.;uv=u;}
 vec4 a=textureGrad(tA,vec3(uv,ly),dx,dy),b=textureGrad(tB,vec3(uv,ly),dx,dy);vec3 al=a.rgb;al*=al;if(TI[L]>.5)al*=vC.rgb*vC.rgb*4.;else al*=vC.rgb*vC.rgb;vec3 nt=vec3(b.xy*2.-1.,0.);float ro=b.w,ao=b.z;
 // 広い所の くり返しを くずす
 vec3 m3=texture(tNz,vP.xz*.021+vP.y*.013).rgb;float mac=m3.r*.6+texture(tNz,vP.xz*.0047+.3).g*.4;
#ifdef GROUND
 {vec2 u2=mat2(.788,-.616,.616,.788)*uv*.61+.37;vec4 a2=textureGrad(tA,vec3(u2,ly),dx*.61,dy*.61),b2=textureGrad(tB,vec3(u2,ly),dx*.61,dy*.61);if(L==4||L==23||L==24||L==37||L==36||L==25){float k=smoothstep(.40,.60,m3.g+.3*(a2.a-a.a));al=mix(al,a2.rgb*a2.rgb*(TI[L]>.5?4.:1.)*vC.rgb*vC.rgb,k);nt.xy=mix(nt.xy,b2.xy*2.-1.,k);ro=mix(ro,b2.w,k);ao=mix(ao,b2.z,k);}}
#endif
 al*=mix(.74,1.24,mac);ro=clamp(ro+(vM.y-128.)/127.+(m3.b-.5)*.16,.045,1.);float me=clamp(vM.z/100.,0.,1.);
 // 塗装の はげ・ふちの すれ・さび
 float un=UN[L];if(un>=0.&&vC.a>.01){vec2 w=vU*(L==13||L==32?1.7:.8);float n=textureLod(tA,vec3(w*.9+.13,14.),max(0.,log2(length(dx)*1024.))).g;float n2=texture(tNz,vU*.23+vL.xz*.05).r,n3=texture(tNz,vU*1.9).b;float e=smoothstep(.25,1.,vE);float m=vC.a*(.30+.62*e+.42*(n2-.5)+.22*(1.-ao))-(.25+.62*n3*.55+.3*n);float k=smoothstep(.0,.035,m),rim=smoothstep(-.03,.0,m)*(1.-k);vec4 u=textureGrad(tA,vec3(vU*1.3+.4,un),dx*1.3,dy*1.3),ub=textureGrad(tB,vec3(vU*1.3+.4,un),dx*1.3,dy*1.3);vec3 uc=u.rgb*u.rgb*(TI[int(un)]>.5?vec3(1.6,1.5,1.35):vec3(1.));al=mix(al*(1.-rim*.35),uc,k);nt.xy=mix(nt.xy,ub.xy*2.-1.,k*.8);nt.xy+=rim*vec2(.25,.2)*(n3-.5)*2.;ro=mix(ro,max(ub.w,.6),k);me*=1.-k*.6;}
 // ほこりと 雨だれ：地面の 近く・上を 向いた面
 {float g=smoothstep(.55,.0,vP.y-(.05+.5*m3.g))*(1.-abs(Ng.y));float s=smoothstep(.55,.85,texture(tNz,vec2((vP.x+vP.z)*.9,vP.y*.045)).r)*(1.-abs(Ng.y))*.35;float du=clamp(g*.55+s*step(un,90.)*(.4+vC.a),0.,.8);
#ifdef GROUND
  du=0.;
#endif
  al=mix(al,al*vec3(.62,.55,.46)+vec3(.012,.010,.007),du);ro=mix(ro,.92,du*.7);}
 if(sg.a>0.){vec3 q=sg.rgb*sg.rgb;al=mix(q*mix(.85,1.08,mac),al*vec3(.8,.75,.65),smoothstep(.62,.78,m3.b*.5+m3.g*.5+a.g*.1)*.55*vC.a);nt.xy*=.35;ro=.5;me=0.;}
 float nz=sqrt(max(1.-dot(nt.xy,nt.xy),.02));vec3 N=normalize(T*nt.x+B*nt.y+Ng*nz);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
 // 遠くの 細かい でこぼこは ざらつきに かえる
 {vec3 q=dFdx(N),r=dFdy(N);ro=sqrt(clamp(ro*ro+min(dot(q,q)+dot(r,r),.4)*.45,0.,1.));}
 Sf s;s.P=vP;s.N=N;s.Ng=Ng;s.al=clamp(al,0.,.92);s.ro=ro;s.me=me;s.ao=ao;s.em=vec3(0.);s.gl=0.;
#ifdef GROUND
 s.gl=1.;{float w=uWet*smoothstep(.46,.66,texture(tNz,vP.xz*.045+.2).r+(.35-a.a)*.25);s.al*=1.-.45*w;s.ro=mix(s.ro,.07,w);s.N=normalize(mix(N,Ng,w*.9));}
#endif
 float sh=shadow(vP,Ng);if(sg.a>0.)s.em=s.al*(uNi*.66+.27)*vC.r*2.2;vec3 c=light(s,V,sh);
#ifdef GLASS
 float f=.04+.96*pow(1.-clamp(dot(s.N,V),0.,1.),5.);vec3 R=reflect(-V,Ng);vec4 va;vec3 vd;vol(vP,va,vd);vec3 e=env(R,.03)*mix(1.,va.a,.6);if(R.y<0.)e=mix(e,uBou*.3,smoothstep(0.,-.2,R.y));e+=spec(Ng,V,uSun,vec3(.04),.06)*uSunC*sh*.3+va.rgb*uLa*.05;float dirt=.03+.08*m3.g;o0=vec4(e*f+irr(Ng)*.02*dirt*va.a,clamp(f+dirt,0.,1.));return;
#endif
 o0=vec4(c,uDy);o1=vec4(oct(s.N),s.ro,(1.-uDy)*.5+sF*.49);}`;
export const FS=`${CONST}#define SHN 6
#define POM 10
${LIB}${SURF}`;
// 葉：板の絵（4×4ます）。N は 木の かたまりの 丸い向き、aC.a＝外がわほど 1
export const FSL=`${CONST}#define SHN 4
#define LKL .50
${LIB}
in vec3 vP,vN,vL;in vec2 vU;in vec4 vC;flat in vec4 vM;in float vE;uniform sampler2D tLc,tLn;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){float k=vM.x;vec2 g=(vec2(mod(k,4.),floor(k/4.+.01))+clamp(vU,.004,.996))*.25;vec4 c=texture(tLc,g);float a=(c.a-.42)/max(fwidth(c.a),.0001)+.5;if(a<.15+.7*ign(gl_FragCoord.xy))discard;
 vec3 V=normalize(uCam-vP),n0=normalize(vN);vec3 px=dFdx(vP),py=dFdy(vP);vec3 Fg=normalize(cross(px,py));if(abs(dot(Fg,V))<.06+.16*ign(gl_FragCoord.xy+7.))discard;if(dot(Fg,V)<0.)Fg=-Fg;vec3 q=texture(tLn,g).xyz*2.-1.;vec2 dx=dFdx(vU),dy=dFdy(vU);vec3 T=normalize(px*dy.y-py*dx.y+1e-6),B=normalize(py*dx.x-px*dy.x+1e-6);vec3 N=normalize(mix(Fg,n0,.72)+(T*q.z+B*q.y)*.55);if(dot(N,V)<.02)N=normalize(N+V*(.04-dot(N,V)));
 vec3 al=c.rgb*c.rgb*vC.rgb*vC.rgb*1.35;float m=texture(tNz,vP.xz*.05+vP.y*.03).r;al*=mix(vec3(.72,.80,.8),vec3(1.22,1.1,.95),m);float in_=vC.a;Sf s;s.P=vP;s.N=N;s.Ng=n0;s.al=clamp(al,0.,.9);s.ro=.52;s.me=0.;s.ao=mix(.28,1.,in_);s.em=vec3(0.);s.gl=0.;float sh=shadow(vP,n0);vec3 o=light(s,V,sh);
 float tr=.30*clamp(-dot(N,uSun)*.8+.35,0.,1.)+.55*pow(clamp(dot(-V,uSun),0.,1.),4.);o+=al*vec3(1.5,1.6,.55)*uSunC*sh*tr*mix(.3,1.,in_)*.55;vec4 va;vec3 vd;vol(vP,va,vd);o+=al*vec3(1.2,1.2,.6)*va.rgb*uLa*.045;o0=vec4(o,uDy_);o1=vec4(oct(N),.6,sF*.49);}`.replace('uDy_','1.');
export const FSLD=`${CONST}in vec2 vU;flat in vec4 vM;in vec4 vC;uniform sampler2D tLc;out vec4 o;void main(){float k=vM.x;vec2 g=(vec2(mod(k,4.),floor(k/4.+.01))+clamp(vU,.004,.996))*.25;if(texture(tLc,g).a<.4)discard;o=vec4(1.);}`;
// 影だけ
export const VSD=VS.replace('gl_Position=projectionMatrix*viewMatrix*w;','gl_Position=projectionMatrix*viewMatrix*w;');
export const FSD=`${CONST}in vec4 vC;out vec4 o;void main(){o=vec4(1.);}`;
// 空：a と b の 写真を まぜる。太陽と 月は 自分で 描く
export const VSK=`${CONST}in vec3 position;out vec3 vD;uniform mat4 uIVP_;void main(){vec4 a=uIVP_*vec4(position.xy,1.,1.),b=uIVP_*vec4(position.xy,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(position.xy,1.,1.);}`;
export const FSK=`${CONST}#define SHN 1
${LIB}${CST}in vec3 vD;uniform sampler2D tK0,tK1;uniform float uK0,uK1;uniform vec3 uDc,uHz;uniform vec4 uMo;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
vec3 pic(sampler2D t,vec3 d){vec2 u=eq(d,uSl.w);float v=clamp(u.y*2.,.0008,.9985);vec2 dx=dFdx(u),dy=dFdy(u);dx.x-=round(dx.x);dy.x-=round(dy.x);return dec(textureGrad(t,vec2(u.x,1.-v),dx,dy*vec2(1.,2.)));}
void main(){vec3 d=normalize(vD);vec3 c=mix(pic(tK0,d)*uSg.x,pic(tK1,d)*uSg.y,uSl.z);float m=dot(d,uSun);float hz=smoothstep(.0,.02,d.y);float nw=clamp(uMo.w/.16,0.,1.);
 if(nw>0.){vec2 bu=eq(d,uSl.w);vec3 bs=dec(textureLod(tK1,vec2(bu.x,1.-clamp(bu.y*2.,.01,.99)),5.5))*uSg.y;bs=mix(vec3(dot(bs,vec3(.3,.5,.2))),bs,1.35)*mix(vec3(1.15,1.05,1.),vec3(.52,.66,1.),smoothstep(0.,.75,d.y));
  vec3 mn=normalize(vec3(.42,.34,.84));float mb=dot(d,mn);float mc=texture(tNz,d.xz*.55+d.y*.3).r*.65+texture(tNz,d.zy*1.4).g*.35;float mw=exp(-mb*mb*38.)*smoothstep(.30,.85,mc+.22)*smoothstep(.02,.35,d.y);bs+=vec3(.55,.62,.95)*mw*.0052+vec3(.95,.62,.60)*exp(-mb*mb*150.)*mw*.0034;
  vec3 st=vec3(0.);float px=length(fwidth(d));for(int L=0;L<2;L++){float n=L==0?46.:105.;vec3 q=d*n,id=floor(q);for(int e=0;e<4;e++){vec3 o=id+(e==0?vec3(0.):e==1?vec3(sign(fract(q.x)-.5),0.,0.):e==2?vec3(0.,sign(fract(q.y)-.5),0.):vec3(0.,0.,sign(fract(q.z)-.5)));float h=h1_(o.xy+o.z*17.3);if(h<(L==0?.90:.80-mw*.42))continue;vec3 sp=normalize(o+vec3(h1_(o.yz+o.x*3.1+1.),h1_(o.zx+o.y*5.7+2.),h1_(o.xy+o.z*7.9+5.)));float a=length(d-sp);float br=pow(h1_(o.xz+9.),L==0?6.:3.5)*(L==0?2.6:.38)+.018;float r=max(px*.75,L==0?.0011:.0007);float tw=.72+.28*sin(uT*(2.+h*5.)+h*90.);vec3 k=mix(vec3(1.,.80,.62),vec3(.72,.84,1.),h1_(o.zy+3.));st+=k*exp(-a*a/(r*r))*br*tw*min(1.,.0000012/(r*r)+.25);}}
  bs+=st*.17*smoothstep(.015,.16,d.y);c=mix(c,bs,nw);}
 if(uMo.w>0.){float q=length(d-uMo.xyz);float k=smoothstep(.0225,.0205,q);vec2 w=vec2(dot(d,normalize(cross(uMo.xyz,vec3(0.,1.,0.)))),d.y-uMo.y)*22.;float cr=texture(tNz,w*.35+.4).r*.6+texture(tNz,w*.9).g*.4;c=mix(c,vec3(1.,.97,.9)*(.75+1.1*cr)*uMo.w,k);c+=vec3(.72,.82,1.)*uMo.w*(.030*exp(-q*7.)+.16*exp(-q*42.));}
 c+=uDc*(smoothstep(.99990,.99996,m)*60.+exp(-(1.-m)*900.)*1.1+exp(-(1.-m)*60.)*.10)*hz;c=mix(c,uHz,smoothstep(.055,-.004,d.y)*.75);
 {float a=atan(d.z,-d.x)/1.5708*1.;float hh=ch_(a),f=fwidth(d.y);float k=smoothstep(hh+f,hh-f,d.y)*step(.0005,hh);c=mix(c,mix(uHz*vec3(.56,.68,.82),uHz*.9,.35)*mix(1.,.55,nw),k*.88);if(uNi>.02)c+=cl_(a,d.y,1.+f*400.)*uNi*.16;}
 o0=vec4(c,1.);o1=vec4(oct(d),1.,0.);}`;
// 電球：小さい玉。遠いと 点より 小さくならないように ふくらませ、そのぶん 暗く
export const VSB=`${CONST}${VD}in vec4 b0;in vec3 b1;uniform float uT,uNi,uPxK;uniform vec3 uCam;uniform vec3 uBC[8];out vec3 vG;out vec3 vN;out vec3 vV;
void main(){vec3 c=(modelMatrix*vec4(b0.xyz,1.)).xyz;float d=length(c-uCam);float r=b1.z,m=d*uPxK*.62;float k=max(1.,m/r);int g=int(b1.x+.5);float ph=b1.y,t=uT,l=1.;
 if(g==1)l=.35+.65*step(.5,fract(ph*8.-t*1.1));else if(g==2)l=.25+.75*smoothstep(.0,.5,fract(ph*2.-t*.55))*smoothstep(1.,.5,fract(ph*2.-t*.55))*2.;else if(g==3)l=.72+.28*sin(t*1.6+ph*40.);else if(g==4)l=.2+.8*step(.66,fract(ph*21.333-t*1.4));else if(g==5)l=.15+.85*pow(.5+.5*sin(t*2.2+ph*6.2831*3.),2.);
 vec3 q=uBC[int(b0.w+.5)];vG=q*(uNi*l*7.5/(k*k)+.0)+(1.-uNi)*vec3(.10)*q;vN=position;vec3 p=c+position*r*k;vV=uCam-p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const FSB=`${CONST}in vec3 vG,vN,vV;uniform vec3 uSunC,uSun;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){vec3 n=normalize(vN);float f=.55+.45*clamp(dot(n,normalize(vV)),0.,1.);vec3 h=normalize(uSun+normalize(vV));o0=vec4(vG*f+uSunC*.4*pow(clamp(dot(n,h),0.,1.),90.),1.);o1=vec4(.5,.5,.4,0.);}`;
