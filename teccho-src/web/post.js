// 画面全体の仕上げ：遮蔽・霧・うつりこみ・ぶれ取り・にじみ・色
import {COMMON} from './glsl.js';
const H=`precision highp float;in vec2 v;uniform sampler2D tD;uniform mat4 uIP,uIV,uPr,uVi;uniform vec2 uPx;uniform float uFr;
float lz(vec2 u){float z=texture(tD,u).r*2.-1.;return (uIP[3][2])/(uIP[2][3]*z+uIP[3][3])*-1.;}
vec3 vp(vec2 u){float z=texture(tD,u).r;vec4 p=uIP*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
`;
const OCT=`vec3 uoct(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);float t=max(-n.y,0.);n.x+=n.x>=0.?-t:t;n.z+=n.z>=0.?-t:t;return normalize(n);}\n`;
const IG=`float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(uFr,64.),vec2(.06711056,.00583715))));}\n`;
export const AO=H+OCT+IG+`uniform sampler2D tNr;uniform vec3 uSunV;out vec4 o;
void main(){float d=texture(tD,v).r;if(d>=1.){o=vec4(1.);return;}vec3 P=vp(v);vec3 N=normalize(mat3(uVi)*uoct(texture(tNr,v).xy*2.-1.));vec3 V=normalize(-P);float j=ign(gl_FragCoord.xy),j2=ign(gl_FragCoord.xy+31.);float R=.85;float rp=min(R*uPr[1][1]*.5/-P.z,.25);float vis=0.;
 for(int s=0;s<2;s++){float ph=(float(s)+j)*1.5707963;vec2 dir=vec2(cos(ph),sin(ph));vec3 dv=vec3(dir,0.);vec3 ax=normalize(cross(dv,V));vec3 pn=N-ax*dot(N,ax);float pl=length(pn);vec3 od=dv-V*dot(dv,V);float sg=sign(dot(od,pn));float cn=clamp(dot(pn,V)/max(pl,1e-4),-1.,1.);float n=sg*acos(cn);
  for(int e=0;e<2;e++){float sd=float(e)*2.-1.;float hc=-1.;for(int k=0;k<5;k++){float t=(float(k)+j2)/5.;t=t*t+.01;vec2 u=v+dir*sd*t*rp*vec2(uPx.x/uPx.y,1.)*1.;vec3 q=vp(u)-P;float l=length(q);float c=dot(q/max(l,1e-4),V);hc=max(hc,mix(-1.,c,clamp(1.6-l/R*1.3,0.,1.)));}
   float h=n+clamp(sd*acos(hc)-n,-1.5707963,1.5707963);vis+=pl*(cn+2.*h*sin(n)-cos(2.*h-n))*.25;}}
 vis=clamp(vis*.5,0.,1.);
 // 細かい接地の影（太陽の向きへ 短く たどる）
 float cs=1.;if(dot(N,uSunV)>0.){vec3 st=uSunV*.028;vec3 q=P+N*.006+st*j;for(int k=0;k<8;k++){q+=st;vec4 c=uPr*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))break;float z=vp(u).z;float df=z-q.z;if(df>.006&&df<.11){cs=float(k)/12.;break;}}}
 o=vec4(vis,cs,0.,1.);}`;
export const AOB=H+`uniform sampler2D tA;out vec4 o;void main(){float z=lz(v);vec2 s=vec2(0.);float w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 u=v+(vec2(x,y)-.5)*uPx;float k=exp(-abs(lz(u)-z)*14./(1.+z*.25));s+=texture(tA,u).rg*k;w+=k;}o=vec4(s/w,0.,1.);}`;
export const VOL=COMMON+`in vec2 v;uniform sampler2D tD;uniform mat4 uIP,uIV;uniform float uFog,uSq;uniform vec4 uSm[4];out vec4 o;
float hg(float c,float g){return (1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*c,1.5));}
void main(){float z=texture(tD,v).r;vec4 p=uIP*vec4(v*2.-1.,z*2.-1.,1.);vec3 q=p.xyz/p.w;float L=length(q);vec3 d=mat3(uIV)*(q/L);float T=1.;vec3 S=vec3(0.);float mx=min(L,46.);float j=ign(gl_FragCoord.xy);const int NS=STEPS;float c=dot(d,uSunD);vec3 sc=uSunC*(hg(c,.72)*.75+hg(c,.1)*.25);float pt=0.;
 for(int i=0;i<NS;i++){float t=mx*pow((float(i)+j)/float(NS),1.6);float t1=mx*pow((float(i)+1.)/float(NS),1.6),t0=mx*pow(float(i)/float(NS),1.6);float dt=t1-t0;vec3 P=cameraPosition+d*t;float in_=inShed(P);float n=vn3(P*vec3(.33,.55,.33)+vec3(uT*.22,uT*.03,uT*.1))*.65+vn3(P*1.1-vec3(uT*.3,0.,0.))*.35;float de=uFog*(.35+1.3*n)*mix(exp(-max(P.y,0.)*.17),1.5,in_);
  vec3 q=(uSunM*vec4(P,1.)).xyz*.5+.5;float sv=(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.))))?1.:min(texture(tSun,vec3(q.xy,q.z-.0002)),texture(tSunD,vec3(q.xy,q.z-.0003)));
  vec3 li=sv*sc+probe(P,vec3(0.,1.,0.))*.32*(1.+uSq);for(int k=0;k<NL;k++){vec3 l;vec3 dd=uLP[k]-P;if(dot(dd,dd)>sq(uLA[k].z))continue;float a=lampAtt(k,P,l);if(a>.0005){vec4 m=uLM[k]*vec4(P,1.);vec3 u=m.xyz/m.w;float s=1.;if(m.w>0.&&all(lessThan(abs(u.xy),vec2(1.)))){u=u*.5+.5;vec2 cc=vec2(mod(float(k),4.),floor(float(k)/4.));s=texture(tLS,vec3((clamp(u.xy,.002,.998)+cc)*vec2(.25,1./3.),u.z-.0002));}li+=uLC[k]*min(a,1.2)*s*hg(dot(d,l),.45);}}
  if(uFP.w>0.){vec3 l;li+=vec3(1.,.95,.86)*flash(P,l)*.045;}
  for(int k=0;k<3;k++)if(uML[k].w>0.){vec3 dd=uML[k].xyz-P;li+=uMC[k]*.05/(dot(dd,dd)+.3);}
  float a=exp(-de*dt);S+=T*li*(1.-a);T*=a;}
 // 煙幕：玉の中だけを 細かく 進む
 for(int k=0;k<4;k++){float R=uSm[k].w;if(R<=.05)continue;vec3 oc=cameraPosition-uSm[k].xyz;oc.y*=1.2;vec3 dd=d;dd.y*=1.2;float A=dot(dd,dd),B=dot(oc,dd),C=dot(oc,oc)-sq(R*1.25),D=B*B-A*C;if(D<=0.)continue;D=sqrt(D);float ta=max(0.,(-B-D)/A),tb=min(L,(-B+D)/A);if(tb<=ta)continue;float ds=(tb-ta)/float(SST),Tk=1.;vec3 Sk=vec3(0.);for(int i=0;i<SST;i++){vec3 P=cameraPosition+d*(ta+ds*(float(i)+j));vec3 e=(P-uSm[k].xyz)/R;e.y*=1.2;float l=length(e);float nn=vn3(P*1.25+vec3(uT*.10,-uT*.20,0.))*.58+vn3(P*2.9-vec3(0.,uT*.33,uT*.1))*.30+vn3(P*6.5+uT*.2)*.12;float de=smoothstep(1.08,.62,l+(nn-.5)*1.05)*2.6*(.35+1.1*nn);if(de<.01)continue;vec3 q=(uSunM*vec4(P,1.)).xyz*.5+.5;float sv=min(texture(tSun,vec3(q.xy,q.z-.0002)),texture(tSunD,vec3(q.xy,q.z-.0003)));vec3 up=uSm[k].xyz+uSunD*R;float sh=exp(-max(0.,1.05-l)*2.6*max(0.,.55-dot(normalize(e+1e-4),uSunD)));vec3 li=sv*sc*sh*1.1+probe(P,vec3(0.,1.,0.))*mix(.20,.42,clamp(e.y*.5+.5,0.,1.));for(int n=0;n<3;n++)if(uML[n].w>0.){vec3 dl=uML[n].xyz-P;li+=uMC[n]*.05/(dot(dl,dl)+.3);}float a=exp(-de*ds);Sk+=Tk*li*(1.-a);Tk*=a;if(Tk<.01)break;}float fr=clamp(ta/max(L,.1),0.,1.);S=S*(Tk+(1.-Tk)*fr)+Sk;T*=Tk;}
 // 遠くは うすい もや
 float far=max(L-46.,0.);if(z>=1.)far=0.;float a=exp(-far*uFog*.35);S+=T*(1.-a)*(probe(vec3(0,6,0),d*vec3(1,0,1)+vec3(0,.3,0))*.55+sc*.3);T*=a;o=vec4(S,T);}`;
export const COMP=COMMON+`in vec2 v;uniform sampler2D tD,tCo,tNr,tAo,tVo;uniform mat4 uIP,uIV,uPr,uVi;uniform vec2 uPx,uPh;uniform float uOn,uSsr;out vec4 o;
float lz(vec2 u){float z=texture(tD,u).r*2.-1.;return -uIP[3][2]/(uIP[2][3]*z+uIP[3][3]);}
void main(){vec4 c=texture(tCo,v);if(!(c.r+c.g+c.b<1e5))c.rgb=vec3(.02);float z=texture(tD,v).r;float gz=lz(v);vec4 n=texture(tNr,v);
 // 半分の大きさの絵を 奥行きに合わせて のばす
 vec2 ao=vec2(1.);vec4 vo=vec4(0.);float w=0.;ao=vec2(0.);vec2 b=v/uPh-.5,f=fract(b);b=(floor(b)+.5)*uPh;for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1);vec2 u=b+q*uPh;float k=abs((1.-q.x-f.x)*(1.-q.y-f.y))/(.02+abs(lz(u)-gz)/gz)+1e-5;ao+=texture(tAo,u).rg*k;vo+=texture(tVo,u)*k;w+=k;}ao/=w;vo/=w;
 if(uOn<.5)ao=vec2(1.);
 vec3 P=vec3(0.),d;vec4 p=uIP*vec4(v*2.-1.,z*2.-1.,1.);vec3 q=p.xyz/p.w;d=normalize(mat3(uIV)*q);P=(uIV*vec4(q,1.)).xyz;
 if(z<1.&&c.a>.5){float l=lum(c.rgb);float k=mix(ao.x,1.,clamp(l*.35,0.,.75));vec3 al=clamp(c.rgb*2.,0.,.6);vec3 a=max(vec3(k),((k*2.0404*al-.3324*al)*k*k));c.rgb*=mix(vec3(k),a,.3)*mix(.45,1.,ao.y);
  // うつりこみ
  if(n.a>.02&&uSsr>.5){vec3 N=uoct(n.xy*2.-1.);vec3 R=reflect(d,N);float ro=n.z;R=normalize(R+(vec3(h12(gl_FragCoord.xy+uFr*3.1),h12(gl_FragCoord.yx+uFr*5.7),h12(gl_FragCoord.xy*1.3+uFr))-.5)*ro*ro*1.2);vec3 rv=mat3(uVi)*R;if(rv.z<.2){float mxd=26.;vec3 s=q;float hit=0.;vec2 hu;float j=ign(gl_FragCoord.xy);float t=.06+j*.1,pt=t;for(int i=0;i<SSRN;i++){vec3 r=q+rv*t;vec4 h=uPr*vec4(r,1.);if(h.w<=0.)break;vec2 u=h.xy/h.w*.5+.5;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))break;float zz=lz(u);float df=-r.z-zz;if(df>0.&&df<.25+t*.16&&texture(tCo,u).a>.5){float lo=pt,hi=t;for(int k=0;k<4;k++){float m=(lo+hi)*.5;vec3 rr=q+rv*m;vec4 hh=uPr*vec4(rr,1.);vec2 uu=hh.xy/hh.w*.5+.5;if(-rr.z-lz(uu)>0.)hi=m;else lo=m;u=uu;}hu=u;hit=1.;break;}pt=t;t=t*1.17+.09;if(t>mxd)break;}
   if(hit>0.){vec2 e=smoothstep(vec2(0.),vec2(.12),hu)*smoothstep(vec2(1.),vec2(.88),hu);float fd=e.x*e.y*smoothstep(.5,.22,ro);vec3 rc=min(texture(tCo,hu).rgb,vec3(6.));c.rgb=max(c.rgb+(rc-env(R,ro,P))*n.a*fd,0.);}}}}
 c.rgb=c.rgb*vo.a+vo.rgb;o=c;}`;
export const TAA=H+`uniform sampler2D tCo,tHi;uniform mat4 uPV,uIVP;uniform float uRe;uniform vec2 uJ;out vec4 o;
vec3 y(vec3 c){return vec3(.25*c.r+.5*c.g+.25*c.b,.5*c.r-.5*c.b,-.25*c.r+.5*c.g-.25*c.b);}vec3 iy(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 it(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),1e-3);}
vec4 cr(sampler2D t,vec2 u){vec2 s=1./uPx;vec2 p=u*s;vec2 c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);vec2 w=w1+w2,o=w2/w;vec2 a=(c-1.)*uPx,b=(c+o)*uPx,e=(c+2.)*uPx;return (texture(t,vec2(b.x,a.y))*w.x*w0.y+texture(t,vec2(a.x,b.y))*w0.x*w.y+texture(t,b)*w.x*w.y+texture(t,vec2(e.x,b.y))*w3.x*w.y+texture(t,vec2(b.x,e.y))*w.x*w3.y)/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);}
void main(){vec2 bu=v;float bd=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 u=v+vec2(i,j)*uPx;float d=texture(tD,u).r;if(d<bd){bd=d;bu=u;}}
 vec4 c0=texture(tCo,v);vec3 m1=vec3(0.),m2=vec3(0.),mn=vec3(9.),mx=vec3(-9.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 c=y(tm(max(texture(tCo,v+vec2(i,j)*uPx).rgb,0.)));m1+=c;m2+=c*c;mn=min(mn,c);mx=max(mx,c);}m1/=9.;vec3 s=sqrt(max(m2/9.-m1*m1,0.));
 float gun=1.-texture(tCo,bu).a;vec2 pu=v;if(gun<.5){vec4 q=uIVP*vec4(bu*2.-1.,bd*2.-1.,1.);q/=q.w;vec4 p=uPV*q;pu=v+(p.xy/p.w*.5+.5)-bu;}
 vec3 c=y(tm(max(c0.rgb,0.)));float k=.085;if(uRe>.5||any(lessThan(pu,vec2(0.)))||any(greaterThan(pu,vec2(1.)))){o=vec4(max(c0.rgb,0.),c0.a);return;}
 vec4 hh=cr(tHi,pu);vec3 h=y(tm(max(hh.rgb,0.)));float mv=length((pu-v)/uPx);vec3 g=s*mix(1.35,.95,clamp(mv*.1,0.,1.));vec3 lo=max(mn,m1-g),hi=min(mx,m1+g);vec3 hc=clamp(h,lo,hi);k=mix(k,.2,clamp(mv*.03,0.,1.));k=mix(k,.35,gun);if(abs(hh.a-c0.a)>.5)k=max(k,.6);o=vec4(it(iy(mix(hc,c,k))),c0.a);o.rgb=max(o.rgb,0.);}`;
export const DOWN=`precision highp float;in vec2 v;uniform sampler2D tCo;uniform vec2 uPx;uniform float uF;out vec4 o;vec3 s(vec2 d){vec3 c=min(texture(tCo,v+d*uPx).rgb,vec3(60.));return uF>.5?c/(1.+dot(c,vec3(.3))*.35):c;}void main(){vec3 a=s(vec2(0.))*.125;a+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125;a+=(s(vec2(0,-2))+s(vec2(0,2))+s(vec2(-2,0))+s(vec2(2,0)))*.0625;a+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125;o=vec4(a,1.);}`;
export const UP=`precision highp float;in vec2 v;uniform sampler2D tCo,tB;uniform vec2 uPx;uniform float uF;out vec4 o;void main(){vec3 a=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)a+=texture(tCo,v+vec2(i,j)*uPx).rgb*float((2-abs(i))*(2-abs(j)));o=vec4(texture(tB,v).rgb+a/16.*uF,1.);}`;
export const EXPO=`precision highp float;uniform sampler2D tCo,tHi;uniform float uDt,uRe;out vec4 o;void main(){float s=0.,w=0.;for(int j=0;j<12;j++)for(int i=0;i<20;i++){vec2 u=(vec2(i,j)+.5)/vec2(20.,12.);float k=1.2-length(u-.5);float l=dot(texture(tCo,u).rgb,vec3(.2126,.7152,.0722));s+=log2(clamp(l,.004,3.))*k;w+=k;}float l=s/w;float t=exp2(-l*.62)*.105;t=clamp(t,.45,2.6);float p=texture(tHi,vec2(.5)).r;if(uRe>.5||!(p>0.))p=t;o=vec4(p+(t-p)*(1.-exp(-uDt*(t>p?1.1:2.6))),0.,0.,1.);}`;
export const FIN=H+`uniform sampler2D tCo,tBl,tEx;uniform mat4 uPV,uIVP;uniform float uT,uMb,uHurt,uSc,uCa,uSat,uAsp,uBr,uFl,uAd,uSh,uZm,uNt;uniform vec2 uRs,uSo;out vec4 o;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 agx(vec3 c){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);c=max(A*c,1e-9);c=clamp((log2(c)+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
 // 色づけ：影は青緑、明るい所は 暖かく
 float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.24,1.23,1.20));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.16*uSat);c+=vec3(-.010,.002,.012)*(1.-smoothstep(0.,.45,l));c*=mix(vec3(1.),vec3(1.05,1.,.93),smoothstep(.35,.9,l));
 const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(B*c,0.,1.);}
vec3 g(vec2 u){return texture(tCo,u).rgb;}
void main(){vec2 u=v;vec2 c=v-.5;float r2=dot(c,c);float sm=1.,sr=0.;
 if(uSc>.0){vec2 q=(c+uSo)*vec2(uAsp,1.);float r=length(q)/.485;sr=r;u=.5+c*(1.-.05*r*r*uSc);sm=mix(1.,smoothstep(1.,.965,r),uSc);}
 vec3 a;float z=texture(tD,u).r;vec2 mv=vec2(0.);if(uMb>0.){vec4 q=uIVP*vec4(u*2.-1.,z*2.-1.,1.);q/=q.w;vec4 p=uPV*q;mv=(u-(p.xy/p.w*.5+.5))*uMb;float l=length(mv);mv*=min(1.,.022/max(l,1e-5));mv*=texture(tCo,u).a;}
 if(length(mv/uPx)>1.2){a=vec3(0.);float w=0.;float j=h12(gl_FragCoord.xy+uFr);for(int i=0;i<7;i++){vec4 s=texture(tCo,u+mv*((float(i)+j)/7.-.5));float k=mix(.05,1.,s.a);a+=s.rgb*k;w+=k;}a/=w;}
 else{a=g(u);vec3 b=g(u+vec2(uPx.x,0.)),d=g(u-vec2(uPx.x,0.)),e=g(u+vec2(0.,uPx.y)),f=g(u-vec2(0.,uPx.y));vec3 mn=min(a,min(min(b,d),min(e,f))),mx=max(a,max(max(b,d),max(e,f)));vec3 k=sqrt(clamp(min(mn,4.-min(mx,4.))/max(mx,1e-3),0.,1.))*-(.10+.09*uSh);a=clamp((a+(b+d+e+f)*k)/(1.+4.*k),mn,mx);}
 vec2 ca=c*r2*(.010+uCa*.03);a.r=mix(a.r,g(u-ca).r,.8);a.b=mix(a.b,g(u+ca).b,.8);
 vec3 bl=texture(tBl,u).rgb;a=mix(a,bl*.22,.13+uFl*.1*(1.-uSc)*step(uAd,0.));a+=bl*.012;
 float ex=texture(tEx,vec2(.5)).r*uBr;a*=ex*mix(5.2,2.75,uNt);{/* 夜：暗い所ほど 色が 抜けて 青く見える */float L=dot(a,vec3(.2126,.7152,.0722));a=mix(a,L*vec3(.50,.84,1.42),uNt*.62*(1.-smoothstep(.04,1.1,L)));}a*=1.-r2*.62;a=mix(a,vec3(dot(a,vec3(.4,.4,.2)))*vec3(1.1,.75,.7),uHurt*.65);
 a=agx(a);float gr=h12(gl_FragCoord.xy+fract(uT*7.13)*311.)-.5;a+=gr*.028*(1.-a*.7);a=mix(a,vec3(a.r*.7+.10,a.gb*.35),uHurt*smoothstep(.08,.55,r2)*.8);
 if(uAd>0.){/* のぞいて 撃つ光：画面の 左右と 下の ふちだけ */vec2 q=vec2(c.x*1.05,min(c.y,0.)*1.0);a+=(1.-a)*vec3(1.,.60,.25)*uFl*uAd*(1.-uSc)*smoothstep(.34,.60,length(q))*.42;}
 if(uSc>0.){/* 発砲の光は 筒の ふちにだけ まわりこむ（まん中の 的は かくさない） */a+=(1.-a)*vec3(1.,.62,.26)*uFl*uSc*pow(smoothstep(.80,1.04,sr),1.6)*.60*min(uAd,1.5);a*=mix(vec3(1.),vec3(1.10,1.11,1.08),uSc);/* 十字線：まん中は細く、外は太く。目もりは 距離の落ちの めやす */vec2 p=c*vec2(uAsp,1.),w=vec2(1./uRs.y),k=abs(p);float ln=0.;vec2 e=k/w.x;float th=max(1.35,uRs.y/640.);if(k.y<.45&&k.y>.006)ln=max(ln,smoothstep(th*.5+.6,th*.5-.4,e.x)*.85);if(k.x<.45&&k.x>.006)ln=max(ln,smoothstep(th*.5+.6,th*.5-.4,e.y)*.85);if(k.x>.17&&k.x<.47)ln=max(ln,smoothstep(th*2.3+.6,th*2.3-.4,e.y));if(k.y>.17&&k.y<.47)ln=max(ln,smoothstep(th*2.3+.6,th*2.3-.4,e.x));float st=.028;float ii=floor(k.x/st+.5);if(ii>0.&&ii<6.&&k.y<(ii==3.?.0085:.005))ln=max(ln,smoothstep(th*.5+.6,th*.5-.4,abs(k.x-ii*st)/w.x)*.85);ii=floor(k.y/st+.5);if(ii>0.&&ii<6.&&k.x<(ii==3.?.0085:.005))ln=max(ln,smoothstep(th*.5+.6,th*.5-.4,abs(k.y-ii*st)/w.x)*.85);a*=1.-ln*uSc*.94;float dt=smoothstep(th*1.9+.8,th*1.9-.2,length(p)/w.x);a=mix(a,vec3(1.,.10,.03),dt*uSc);a*=sm;}o=vec4(a,1.);}`;
