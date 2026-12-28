// 絵づくりの共通の計算（GLSL）
export const COMMON=/*glsl*/`precision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler3D;precision highp samplerCube;
#define PI 3.14159265
#define NL 10
uniform vec3 cameraPosition;uniform float uT,uWet,uFr;uniform vec3 uSunD,uSunC;uniform sampler2DShadow tSun,tSunD;uniform mat4 uSunM;uniform vec3 uSunT;
uniform vec3 uLP[NL],uLD[NL],uLC[NL];uniform vec4 uLA[NL];uniform mat4 uLM[NL];uniform sampler2DShadow tLS;
uniform vec4 uFP;uniform vec3 uFD;uniform vec4 uML[3];uniform vec3 uMC[3];uniform sampler3D tProbe;uniform samplerCube tEnv0,tEnv1;uniform sampler2D tRain;uniform vec4 uRainB;uniform float uSpecRef;uniform vec4 uPz,uShX,uSh2,uSh4,uPg;uniform vec2 uPn;uniform vec4 uBxA[6],uBxB[6];uniform float uLfA;uniform vec2 uShY,uSh3,uSh5;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+1.),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s/.9375;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(uFr,64.),vec2(.06711056,.00583715))));}
float sq(float x){return x*x;} float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float shT(sampler2DShadow t,vec3 q){return texture(t,q);}
float sunVis(vec3 P,vec3 N,float r){vec3 q=(uSunM*vec4(P+N*uSunT.z,1.)).xyz*.5+.5;if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.))))return 1.;
 float a=ign(gl_FragCoord.xy)*6.2831,s=0.;vec2 tx=uSunT.xy*r;q.z-=.00012;
#ifdef LOWSH
 for(int i=0;i<4;i++){float k=sqrt((float(i)+.5)/4.);vec2 o=vec2(cos(a),sin(a))*k*tx;a+=2.39996;s+=min(texture(tSun,vec3(q.xy+o,q.z)),texture(tSunD,vec3(q.xy+o,q.z-.0002)));}return s*.25;
#else
 for(int i=0;i<8;i++){float k=sqrt((float(i)+.5)/8.);vec2 o=vec2(cos(a),sin(a))*k*tx;a+=2.39996;s+=min(texture(tSun,vec3(q.xy+o,q.z)),texture(tSunD,vec3(q.xy+o,q.z-.0002)));}return s*.125;
#endif
}
float lampAtt(int i,vec3 P,out vec3 L){vec3 d=uLP[i]-P;float r2=dot(d,d);L=d/sqrt(r2);float c=dot(-L,uLD[i]);float k=smoothstep(uLA[i].x,uLA[i].y,c);return k*k/(r2+.02)*sq(clamp(1.-sq(r2/sq(uLA[i].z)),0.,1.));}
// 銃のライト：目のすぐ横から 出るので 影は いらない
float flash(vec3 P,out vec3 L){vec3 d=uFP.xyz-P;float r2=dot(d,d);L=d/sqrt(r2);float c=dot(-L,uFD);float k=smoothstep(.915,.955,c)*.30+smoothstep(.962,.992,c);return k*uFP.w/(r2+1.2)*smoothstep(.35,1.4,r2);}
float lampVis(int i,vec3 P,vec3 N){vec4 q=uLM[i]*vec4(P+N*.03,1.);if(q.w<=0.)return 1.;vec3 u=q.xyz/q.w;if(any(greaterThan(abs(u.xy),vec2(1.))))return 1.;u=u*.5+.5;vec2 c=vec2(mod(float(i),4.),floor(float(i)/4.));float a=ign(gl_FragCoord.xy+7.)*6.2831,s=0.;for(int j=0;j<3;j++){vec2 o=vec2(cos(a),sin(a))*.0022*sqrt((float(j)+.5)/3.);a+=2.4;vec2 w=clamp(u.xy+o,.002,.998);s+=texture(tLS,vec3((w+c)*vec2(.25,1./3.),u.z-.00015));}return s/3.;}
vec3 probe(vec3 P,vec3 N){vec3 g=vec3((P.x-uPg.x)/uPg.z,(-P.z-uPg.y)/uPg.z,0.);float z=P.y;g.z=z<uPz.y?clamp((z-uPz.x)/(uPz.y-uPz.x),0.,1.):z<uPz.z?1.+(z-uPz.y)/(uPz.z-uPz.y):min(2.+(z-uPz.z)/(uPz.w-uPz.z),3.);vec2 u=(clamp(g.xy,vec2(0.),uPn-1.)+.5)/uPn;vec3 n=vec3(N.x,-N.z,N.y),n2=n*n;ivec3 s=ivec3(n.x<0.?1:0,n.y<0.?3:2,n.z<0.?5:4);
#define PF(k) texture(tProbe,vec3(u,(float(k)*4.+g.z+.5)/24.)).rgb
 return n2.x*PF(s.x)+n2.y*PF(s.y)+n2.z*PF(s.z);}
float D_(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d+1e-7);}
float V_(float nv,float nl,float a){float a2=a*a;return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-5);}
vec3 spec(vec3 N,vec3 V,vec3 L,float rough,vec3 F0){vec3 H=normalize(V+L);float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);float a=max(rough*rough,.0016);return (F0+(1.-F0)*pow(1.-vh,5.))*D_(nh,a)*V_(nv,nl,a)*nl;}
vec3 envB(vec3 F0,float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 AB=vec2(-1.04,1.04)*a+q.zw;return F0*AB.x+AB.y;}
uniform vec4 uCap[8];
float capAO(vec3 P,vec3 N){float o=1.;for(int i=0;i<8;i++){if(uCap[i].w<=0.)continue;vec3 a=uCap[i].xyz;float y=clamp(P.y,a.y+.12,a.y+uCap[i].w);vec3 d=vec3(a.x,y,a.z)-P;float r2=dot(d,d);if(r2>4.)continue;float r=sqrt(r2);o*=1.-clamp(dot(N,d/r)*.6+.35,0.,1.)*clamp(.07/r2,0.,.75);}return o;}
float capSh(vec3 P,vec3 L,float len){float o=1.;for(int i=0;i<8;i++){if(uCap[i].w<=0.)continue;vec3 a=uCap[i].xyz;vec2 q=a.xz-P.xz;float h=dot(L.xz,L.xz);float t=clamp(dot(q,L.xz)/max(h,1e-4),0.,len);float y=P.y+L.y*t;float d=length(P.xz+L.xz*t-a.xz);float v=smoothstep(a.y-.1,a.y+.1,y)*smoothstep(a.y+uCap[i].w+.1,a.y+uCap[i].w-.1,y);o*=1.-v*smoothstep(.34,.12,d)*smoothstep(.02,.3,t)*.9;}return o;}
// 建物の中の 明るさの 底上げ（暗すぎて 人が 見えない所だけ。場所の表 lift）
vec3 lift(vec3 P,vec3 c){for(int i=0;i<6;i++){vec4 a=uBxA[i],b=uBxB[i];if(b.z>0.&&P.x>a.x&&P.x<a.y&&P.z>a.z&&P.z<a.w&&P.y>b.x&&P.y<b.y)return c*b.z+(uLfA>1.?vec3(.62,.8,1.):vec3(1.,.9,.78))*b.w*uLfA;}return c;}
float inBox(vec3 P,vec4 uX,vec2 uY){return smoothstep(uX.x-.3,uX.x+.3,P.x)*smoothstep(uX.y+.3,uX.y-.3,P.x)*smoothstep(uX.z-.3,uX.z+.3,P.z)*smoothstep(uX.w+.3,uX.w-.3,P.z)*smoothstep(uY.x-.2,uY.x+.1,P.y)*smoothstep(uY.y+.3,uY.y-.2,P.y);}
float inShed(vec3 P){return max(max(inBox(P,uShX,uShY),inBox(P,uSh2,uSh3)),inBox(P,uSh4,uSh5));}
vec4 sane(vec4 c){return c.r+c.g+c.b<1e4?vec4(max(c.rgb,0.),c.a):vec4(.02,.02,.02,c.a);}
vec3 env(vec3 R,float r,vec3 P){float l=sqrt(r)*6.5;vec3 a=textureLod(tEnv0,vec3(R.x,R.y,R.z),l).rgb;float k=inShed(P);if(k>.0)a=mix(a,textureLod(tEnv1,R,l).rgb,k);a=mix(vec3(lum(a)),a,.62);return a/(1.+lum(a)*.32);}
float rainOn(vec3 P){vec2 u=(P.xz-uRainB.xy)/uRainB.zw;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return 1.;float s=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)-.5,float(i>>1)-.5)*.0045;float h=texture(tRain,u+o).r;s+=step(h-.12,P.y);}return s*.25;}
vec2 oct(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);return n.y>=0.?n.xz:(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);}
vec3 uoct(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);float t=max(-n.y,0.);n.x+=n.x>=0.?-t:t;n.z+=n.z>=0.?-t:t;return normalize(n);}
struct Sf{vec3 P,N,Ng,V,alb,F0,ind;float rough,ao,trans;};
vec3 light(Sf s,out vec3 es){float nv=max(dot(s.N,s.V),1e-3);vec3 dif=s.alb;vec3 c=dif*s.ind*s.ao;
 float nl=dot(s.N,uSunD),ng=dot(s.Ng,uSunD);if(max(nl,0.)+s.trans>0.&&ng>-.15-s.trans){float v=sunVis(s.P,s.Ng,.035);if(v>0.){vec3 lq=uSunC*spec(s.N,s.V,uSunD,max(s.rough,.12),s.F0)*smoothstep(-.1,.1,ng);c+=v*(uSunC*dif/PI*(max(nl,0.)+s.trans*max(-nl*.5+.5,0.)*.35)+lq/(1.+lum(lq)*.22));}}
 for(int i=0;i<NL;i++){vec3 L;vec3 d=uLP[i]-s.P;if(dot(d,d)>sq(uLA[i].z))continue;float a=lampAtt(i,s.P,L);float n=max(dot(s.N,L),0.);if(a*n<=0.)continue;a*=lampVis(i,s.P,s.Ng);
#ifdef CAPS
 a*=capSh(s.P,L,sqrt(dot(d,d)));
#endif
vec3 lq=uLC[i]*a*spec(s.N,s.V,L,max(s.rough,.2),s.F0)*.6;c+=uLC[i]*a*dif/PI*n+lq/(1.+lum(lq)*1.1);}
 for(int i=0;i<3;i++){if(uML[i].w<=0.)continue;vec3 d=uML[i].xyz-s.P;float r2=dot(d,d);if(r2>uML[i].w*uML[i].w)continue;vec3 L=d/sqrt(r2);float a=sq(clamp(1.-r2/sq(uML[i].w),0.,1.))/(r2+.05);c+=uMC[i]*a*(dif/PI*max(dot(s.N,L),0.)+spec(s.N,s.V,L,max(s.rough,.12),s.F0));}
 if(uFP.w>0.){vec3 L;float a=flash(s.P,L);if(a>0.){vec3 fc=vec3(1.,.95,.86)*a;vec3 lq=fc*spec(s.N,s.V,L,max(s.rough,.2),s.F0);c+=fc*dif/PI*max(dot(s.N,L),0.)+lq/(1.+lum(lq));}}
 vec3 R=reflect(-s.V,s.N);R=normalize(mix(R,s.N,s.rough*s.rough));float hz=clamp(1.+dot(R,s.Ng)*1.6,0.,1.);float so=clamp(min(lum(probe(s.P,R)),lum(s.ind)*2.5)*uSpecRef*.7,0.004,.9);so*=clamp(pow(nv+s.ao,exp2(-16.*s.rough-1.))-1.+s.ao,0.,1.);es=envB(s.F0,s.rough,nv);c+=env(R,s.rough,s.P)*es*so*hz;es*=so*hz;return c;}
mat3 cot(vec3 N,vec3 p,vec2 uv){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 q=cross(b,N),r=cross(N,a);vec3 T=q*c.x+r*d.x,B=q*c.y+r*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));return mat3(T*m,B*m,N);}
vec3 nm(vec3 t){vec2 x=t.xy*2.-1.;return vec3(x,sqrt(max(1.-dot(x,x),.04)));}
float ring(vec2 p,float t,out vec2 g){vec2 i=floor(p),f=fract(p)-.5;vec2 h=h22(i+floor(t+h12(i)*7.)*3.7);float k=fract(t+h12(i)*7.);vec2 d=f-(h-.5)*.5;float r=length(d);float w=sin((r-k*.42)*62.)*smoothstep(.07,0.,abs(r-k*.42))*(1.-k)*step(h12(i+floor(t+h12(i)*7.)),uWet*.9);g=d/(r+1e-3)*w;return w;}
vec3 ripple(vec2 p){vec2 g=vec2(0.),a;ring(p*3.1,uT*1.25,a);g+=a;ring(p*3.7+9.3,uT*1.4+.4,a);g+=a;ring(p*5.3+3.1,uT*1.6+.7,a);g+=a*.7;return vec3(g.x,0.,g.y);}
`;
export const VS_WORLD=/*glsl*/`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;invariant gl_Position;in vec3 pos;in vec3 nor;in vec2 uv;in vec4 tint;
#ifdef LM
in vec2 lm;out vec2 vLm;
#else
in vec4 bk;out vec3 vBk;
#endif
out vec3 vP,vN;out vec2 vUv;out vec4 vTint;void main(){vec4 w=modelMatrix*vec4(pos,1.);vP=w.xyz;vN=mat3(modelMatrix)*nor;vUv=uv;vTint=tint;
#ifdef LM
vLm=lm;
#elif !defined(DYN)
vBk=bk.rgb;
#endif
gl_Position=projectionMatrix*(viewMatrix*w);}`;
// 材質の種類: 0 ふつう 1 塗った鉄 2 石畳 3 コンクリ床 4 れんが 5 板 6 写し取り模型 7 光る物 8 黒 9 ゴム・ロープ 10 船体
export const FS_WORLD=COMMON+/*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP,vN;in vec2 vUv;in vec4 vTint;uniform sampler2D tC,tN,tH;uniform float uRo,uMe,uEm,uHs,uBkM;uniform vec3 uTintM;
#ifdef LM
in vec2 vLm;uniform sampler2D tLM;uniform float uLmM;
#else
in vec3 vBk;
#endif
uniform float uFarW;
// 港の 遠い建物の窓：まん中からの 位置（窓は 3mごと）と、ガラスか(1) 桟か(0)
vec2 farW(vec3 p){float x0=p.x<38.?.7:p.z>-10.?1.7:2.7;return vec2(mod(p.x-x0+1.5,3.)-1.5,mod(p.y-1.1,3.)-1.5);}
float farB(vec2 w){return smoothstep(.03,.05,abs(w.x))*smoothstep(.03,.05,abs(w.y-.25))*smoothstep(.73,.70,abs(w.x))*smoothstep(.83,.80,abs(w.y));}
void main(){vec3 V=normalize(cameraPosition-vP);float dist=length(cameraPosition-vP);vec3 Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;vec2 uv=vUv;mat3 T=cot(Ng,vP,uv);vec3 alb=vec3(.5),n=vec3(0,0,1);float ro=uRo,me=uMe,hgt=.5,ao=1.,por=.6;vec3 tint=pow(vTint.rgb,vec3(2.2));float edge=vTint.a;
#if KIND==7
 float lk=1.;for(int i=0;i<NL;i++)if(distance(vP,uLP[i])<.75)lk=1.-uLA[i].w;
 // 港の 遠い建物の 明かりの ついた窓（色が この値の 物だけ）：白い板に 見えないように、桟・カーテン・濃淡
 vec2 wq=abs(vTint.gb*255.-vec2(211.,156.));if(max(wq.x,wq.y)<1.&&abs(Ng.y)<.3){vec2 w=farW(vP);float id=h12(floor(vP.xy/3.)+7.);float cu=smoothstep(.36,.31+.05*sin(w.y*3.),abs(w.x)+(id-.5)*.25)*.75+.25;cu*=.82+.18*sin(w.x*46.);lk*=mix(.012,.17,farB(w))*cu*(.55+.45*smoothstep(-.9,.7,w.y))*(.6+.8*id);}
 o0=sane(vec4(tint*uTintM*uEm*lk+tint*.02,1.));o1=vec4(oct(Ng)*.5+.5,1.,0.);return;
#endif
#if KIND==11
 {vec2 q=uv*8.;vec2 r=vec2(q.x+q.y,q.x-q.y);vec2 f=abs(fract(r)-.5);float w=max(fwidth(r.x),fwidth(r.y));float a=1.-smoothstep(.07,.07+w,.5-max(f.x,f.y));a=mix(a,.26,smoothstep(.25,.9,w));if(a<ign(gl_FragCoord.xy)*.9+.05)discard;alb=vec3(.22,.21,.2);ro=.5;me=.6;}
#elif KIND==8
 alb=tint;ro=uRo;if(uFarW>.5&&uRo<.1&&abs(Ng.z)>.9&&vP.y>1.7&&(abs(vP.x)>32.||vP.z<-27.)){float b=farB(farW(vP));alb=mix(vec3(.16,.15,.13),alb*.6,b);ro=mix(.7,ro,b);}
#else
 #ifdef POM
 if(dist<11.){vec3 vt=transpose(T)*V;float fade=smoothstep(11.,7.,dist);vec2 sc=vt.xy/max(vt.z,.22)*uHs*fade;float ns=mix(22.,9.,clamp(vt.z,0.,1.));float st=1./ns,h=1.;vec2 d=sc*st,q=uv,gx=dFdx(uv),gy=dFdy(uv);float jt=ign(gl_FragCoord.xy);h-=st*jt;q-=d*jt;float s=textureGrad(tH,q,gx,gy).r,ps=s,ph=h;for(int i=0;i<24;i++){if(s>=h)break;ps=s;ph=h;h-=st;q-=d;s=textureGrad(tH,q,gx,gy).r;}float a=s-h,b=ph-ps;float k=a/(a+b+1e-4);uv=q+d*k;hgt=mix(s,ps,k);
  // 石のかげ（太陽と 上からの光）
  vec3 lt=transpose(T)*uSunD;ao=mix(1.,mix(.42,1.,smoothstep(.0,.6,hgt)),fade);}
 else hgt=texture(tH,uv).r;
 #endif
 #if KIND==3 || KIND==2
 vec2 vu=vP.xz;float ix=vn(vu*.33)*7.,fi=fract(ix),ii=floor(ix);vec2 oa=sin(vec2(3.,7.)*(ii))*4.3,ob=sin(vec2(3.,7.)*(ii+1.))*4.3;
  #if KIND==3
 vec2 gx=dFdx(uv),gy=dFdy(uv);vec4 c1=textureGrad(tC,uv+oa,gx,gy),c2=textureGrad(tC,uv+ob,gx,gy);float bl=smoothstep(.2,.8,fi-.1*(c1.r-c2.r)*3.);vec3 t0=mix(textureGrad(tN,uv+oa,gx,gy).rgb,textureGrad(tN,uv+ob,gx,gy).rgb,bl);alb=pow(mix(c1,c2,bl).rgb,vec3(2.2));
  #else
 alb=pow(texture(tC,uv).rgb,vec3(2.2));vec3 t0=texture(tN,uv).rgb;
  #endif
 #else
 alb=pow(texture(tC,uv).rgb,vec3(2.2));
  #if KIND==12
 vec3 t0=vec3(.5,.5,.75);{float a=texture(tC,uv).a;a=clamp((a-.45)/max(fwidth(a)*1.4,.04)+.5,0.,1.);if(a<ign(gl_FragCoord.xy)*.9+.05)discard;}
  #else
 vec3 t0=texture(tN,uv).rgb;
  #endif
 #endif
 n=nm(t0);ro=t0.b;
 #if KIND==1 || KIND==10
 float rust=smoothstep(.24,.5,(alb.r-alb.b)/(alb.r+.02));
 float big=fbm(vP.xz*.9+vP.y*vec2(.7,1.3)),fine=vn3(vP*38.),lowb=smoothstep(1.1,0.,vP.y)*.25;float stk=smoothstep(.55,.9,vn(vec2(dot(vP.xz,vec2(.8,.6))*7.,vP.y*.55+3.)))*step(abs(Ng.y),.5);
 float er=smoothstep(.35,.8,edge+(big-.5)*1.1+(fine-.5)*.8);rust=clamp(rust*smoothstep(.35,.62,big+.12)+er*.75+stk*.35*fine+lowb*step(.5,fine),0.,1.);
 vec3 rc=mix(vec3(.085,.030,.012),vec3(.25,.095,.030),vn3(vP*vec3(21.,17.,19.)))*(.6+.8*vn3(vP*90.));vec3 pc=tint*uTintM*mix(.75,1.25,big)*mix(.86,1.,lum(alb)/.5);pc=mix(pc,vec3(lum(pc))*1.25+.02,.28*vn(vP.xz*.35+vP.y*.4));pc*=1.-.45*stk;alb=mix(pc,rc,rust);ro=mix(mix(.34,.55,fine*.6+big*.5),.86,rust);me=0.;n.xy*=mix(.45,1.2,rust);por=mix(.15,.55,rust);
 float bare=er*smoothstep(.62,.8,fine)*(1.-lowb*2.);alb=mix(alb,vec3(.36,.34,.32),bare*.6);me=mix(me,1.,bare*.6);ro=mix(ro,.42,bare*.6);
 #elif KIND==6
 float pr=t0.b;alb*=tint;me=uMe;por=.35;alb*=mix(.7,1.1,fbm(vP.xz*2.1+vP.y*1.7));
 #else
 float big=fbm(vP.xz*.6+vP.y*vec2(.45,.85));alb*=tint*uTintM;alb*=mix(.62,1.28,big);alb*=mix(.85,1.12,vn(vP.xz*.17+vP.y*.13+4.));
  #if KIND==4
 float stk=vn(vec2(dot(vP.xz,vec2(1.,.93))*3.6,vP.y*.28));alb*=mix(1.,.45,smoothstep(.55,.95,stk)*smoothstep(.0,5.5,vP.y));alb=mix(alb,vec3(lum(alb))*vec3(1.02,1.,.95),.22+.3*big);float alg=smoothstep(1.2,.0,vP.y+big*.9-.3);alb=mix(alb,alb*vec3(.42,.46,.30),alg*.8);float salt=smoothstep(.55,.9,fbm(vec2(dot(vP.xz,vec2(1.,.93))*1.3,vP.y*.8)+31.))*smoothstep(3.6,.8,vP.y);alb=mix(alb,vec3(.42,.40,.37),salt*.22);por=.8;
  #elif KIND==5
 ro=mix(.65,.9,big);alb*=mix(.55,1.,vn3(vP*vec3(9.)));alb=mix(alb,alb*1.5+.01,edge*.35);
  #elif KIND==2
 alb*=.74*mix(.35,1.,smoothstep(.05,.5,hgt));alb*=mix(.72,1.18,vn(floor(uv*vec2(8.,8.))));por=.75;
  #elif KIND==3
 float oil=smoothstep(.66,.85,fbm(vP.xz*.55+11.));alb*=mix(1.55,.55,oil);float tr=smoothstep(.35,.0,abs(fract(vP.z*.33)-.5))*.0;por=.85;
  #else
 float dk=smoothstep(.0,.9,vn(vec2(dot(vP.xz,vec2(1.,.93))*3.,vP.y*.3)));alb*=mix(1.12,.62,dk*step(abs(Ng.y),.6));alb=mix(alb,alb*1.35+.012,edge*.5);
  #endif
 #endif
#endif
 float up=Ng.y;n.xy*=mix(1.,.55,smoothstep(6.,40.,dist));vec3 N=normalize(T*n);
 #if KIND==8 || KIND==11
 N=Ng;
 #endif
 // ぬれ：上から見える所だけ
 #ifndef DYN
 float rn=rainOn(vP+Ng*.12);float side=mix(.55,1.,smoothstep(-.1,.5,up));float wet=uWet*rn*side*step(-.35,up);float wn=vn(vec2(dot(vP.xz,vec2(1.,.93))*5.,vP.y*.8+uT*.0));wet*=mix(.65,1.,wn);
 float pud=0.;
  #if KIND==2 || KIND==3
 float pl=fbm(vP.xz*.32+2.7)*.75+fbm(vP.xz*1.3)*.25;pud=smoothstep(.52,.60,pl+(.5-hgt)*(KIND==2?.34:.10)+uWet*.05-.02)*uWet*rn;
  #else
 if(up>.85)pud=smoothstep(.58,.66,fbm(vP.xz*.9+8.))*uWet*rn*.8;
  #endif
 alb*=mix(1.,mix(.92,.48,por),wet);ro=mix(ro,mix(.30,.20,wn),wet*.85);
 if(pud>.0){alb*=mix(1.,.55,pud);vec3 rp=ripple(vP.xz)*smoothstep(26.,4.,dist);float w1=vn(vP.xz*4.+uT*.6)-.5,w2=vn(vP.zx*4.3-uT*.5)-.5;vec3 wN=normalize(vec3(rp.x*.30+w1*.02,1.,rp.z*.30+w2*.02));N=normalize(mix(N,wN,pud));ro=mix(ro,.045,pud);me*=1.-pud;}
 else if(wet>.3&&up<.4&&up>-.3){vec2 q=vec2(dot(vP.xz,vec2(1.,.93))*24.,vP.y*3.);float dr=vn(vec2(q.x,q.y+uT*(1.5+2.*h11(floor(q.x)))));N=normalize(N+cross(Ng,vec3(0,1,0))*(dr-.5)*.16*wet);}
 #else
 float pud=0.;ro=mix(ro,.3,uWet*.4*max(up,0.));
 #endif
 ro=clamp(ro,.04,1.);float vr=dot(dFdx(N),dFdx(N))+dot(dFdy(N),dFdy(N));ro=sqrt(sqrt(clamp(ro*ro*ro*ro+min(vr*.35,.16),0.,1.)));
 #ifdef CAPS
 ao*=capAO(vP,Ng);
#endif
 Sf s;s.P=vP;s.N=N;s.Ng=Ng;s.V=V;s.F0=mix(vec3(mix(.04,.022,pud)),alb,me);s.alb=alb*(1.-me);s.rough=ro;s.ao=ao;s.trans=0.;
#ifdef FLAG
 s.trans=.9;
#endif

 #ifdef LM
 vec3 b=texture(tLM,vLm).rgb;s.ind=b*b*b*uLmM;
 #elif defined(DYN)
 s.ind=probe(vP,N);
 #elif KIND==12||KIND==11
 s.ind=probe(vP+Ng*.35,N); // 透ける物は 焼いた光が 0に なるので
 #else
 s.ind=vBk*vBk*vBk*uBkM;
 #endif
 #if !defined(DYN)&&KIND!=12&&KIND!=11
 {vec3 a=probe(vP+Ng*.4,N),b2=probe(vP+Ng*.4,Ng);s.ind*=clamp((a+.004)/(b2+.004),.55,1.7);}
 s.ind=lift(vP+Ng*.05,s.ind);
 #endif
 vec3 es;vec3 c=light(s,es);o0=sane(vec4(c,1.));o1=vec4(oct(N)*.5+.5,ro,clamp(lum(es),0.,1.)*step(ro,.5));}`;
export const VS_SKIN=/*glsl*/`precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform vec4 uB[NB*3];uniform vec2 uVf;in vec3 pos;in vec3 nor;in uvec4 si;in vec4 sw;
#ifdef TXB
in vec2 uv;out vec2 vUv;uniform float uHs;
#else
in vec4 pd;
#endif
out vec3 vP,vN,vR;flat out int vI;out float vAo;
void main(){vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int i=0;i<4;i++){int k=int(si[i])*3;a+=uB[k]*sw[i];b+=uB[k+1]*sw[i];c+=uB[k+2]*sw[i];}
#ifdef TXB
vec4 p=vec4(pos*uHs,1.);vUv=uv;vI=5;vAo=1.;
#else
vec4 p=vec4(pos,1.);vI=int(pd.x*255.+.5);vAo=pd.y;
#endif
vP=vec3(dot(a,p),dot(b,p),dot(c,p));vN=vec3(dot(a.xyz,nor),dot(b.xyz,nor),dot(c.xyz,nor));vR=p.xyz;vec4 v=viewMatrix*vec4(vP,1.);
#ifdef VM
v.xy*=uVf.x;
#endif
gl_Position=projectionMatrix*v;}`;
export const FS_SKIN=COMMON+/*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP,vN,vR;flat in int vI;in float vAo;uniform sampler2D tCl,tKn,tLe;
#ifdef TXB
in vec2 vUv;uniform sampler2D tHc,tHn;
#endif
uniform vec3 uCam[4];uniform vec4 uPc[13];uniform float uGm,uHit;uniform vec3 uRm;
vec3 tri(sampler2D t,vec3 p,vec3 n,float s,out vec3 dn){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 a=texture(t,p.zy*s).rgb,b=texture(t,p.xz*s).rgb,c=texture(t,p.xy*s).rgb;vec3 r=a*w.x+b*w.y+c*w.z;dn=vec3(0.,a.g-.5,a.r-.5)*w.x+vec3(b.r-.5,0.,b.g-.5)*w.y+vec3(c.r-.5,c.g-.5,0.)*w.z;return r;}
void main(){vec3 V=normalize(cameraPosition-vP),Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;vec4 pc=uPc[vI];vec3 alb=pc.rgb;float ro=pc.a,me=0.,tr=0.;vec3 N=Ng,dn=vec3(0.);mat3 T=cot(Ng,vP,vR.xy);
 bool cm=vI==0||vI==10||vI==4;bool ny=vI==1||vI==2;
 if(cm){vec3 q=vR*vec3(11.,8.,11.);float a=vn3(q+vn3(q*2.1)*1.3),b=vn3(q*1.7+19.+vn3(q*3.1)),c=vn3(q*vec3(3.4,1.9,3.4)+7.);alb=uCam[0];alb=mix(alb,uCam[1],smoothstep(.50,.53,a));alb=mix(alb,uCam[2],smoothstep(.56,.59,b));alb=mix(alb,uCam[3],smoothstep(.66,.69,c));alb*=vI==4?.7:1.;}
 vec3 rn=normalize(cross(dFdx(vR),dFdy(vR))+1e-9);
 if(cm||ny||vI==6||vI==8){vec3 t=vI==8?tri(tKn,vR,rn,9.,dn):vI==6?tri(tLe,vR,rn,7.,dn):tri(tCl,vR,rn,ny?6.:5.,dn);alb*=clamp(1.+(t.b-.5)*(vI==6?4.:11.)+(vn3(vR*31.)-.5)*.22,.45,1.6);float f=smoothstep(7.,1.5,length(cameraPosition-vP));vec3 g=dn.x*dFdx(vR.x)*0.+vec3(0.);
  // 布目：静止時の座標の向きを 今の向きへ
  vec3 px=dFdx(vP),py=dFdy(vP),rx=dFdx(vR),ry=dFdy(vR);float a=dot(rx,rx),b=dot(rx,ry),c=dot(ry,ry),d=max(a*c-b*b,1e-16);vec2 e=vec2(dot(dn,rx),dot(dn,ry));vec2 k=vec2(c*e.x-b*e.y,a*e.y-b*e.x)/d;N=normalize(Ng+(px*k.x+py*k.y)*(vI==6?4.:vI==8?11.:7.)*f);}
 
#ifdef TXB
vec3 hm=texture(tHn,vUv).rgb;{alb=pow(texture(tHc,vUv).rgb,vec3(2.2));ro=hm.r;me=smoothstep(.75,.95,hm.g);float cl_=smoothstep(.25,.45,hm.g)*(1.-me);
 vec3 t=tri(tCl,vR,rn,5.5,dn);float f0=smoothstep(9.,1.5,length(cameraPosition-vP)),sk=1.-smoothstep(.02,.2,hm.g),n1=vn3(vR*9.+3.),n2=vn3(vR*vec3(38.,26.,38.)),n3=vn3(vR*130.),n4=vn3(vR*vec3(520.,340.,520.));
  // 布：色むら・こすれ・織り目。くぼみに よごれ。肌や ゴムは ごく弱く
  float lw=mix(1.,.28,smoothstep(.16,.5,dot(alb,vec3(.3,.6,.1)))); // 明るい布は 色むらを 弱く（白だと 汚れの しみに 見える）
  alb*=mix(1.+(n2-.5)*.10+(n3-.5)*.12*f0,clamp(1.+(t.b-.5)*9.*mix(.6,1.,lw)+(n1-.5)*.42*lw+(n2-.5)*.38*lw+(n3-.5)*.34*f0+(n4-.5)*.42*f0,.4,1.6),cl_);alb*=mix(1.,.62,smoothstep(.75,.25,hm.b)*mix(.35,1.,n1)*(cl_*.7+.3));alb=mix(alb,alb*.55+dot(alb,vec3(.3))*vec3(.9,.85,.75),smoothstep(.62,.80,n1*.6+n2*.4)*.30*cl_*lw);ro=mix(ro,min(1.,ro+.12),sk*step(.45,ro));alb*=mix(1.,.86,sk);
  {float hh=(n2*.0016+n3*.00055*f0+n4*.00022*f0)*mix(.18,1.,cl_);vec3 px=dFdx(vP),py=dFdy(vP);float hx=dFdx(hh),hy=dFdy(hh);vec3 r1=cross(py,Ng),r2=cross(Ng,px);float dt=dot(px,r1);Ng=normalize(Ng*max(abs(dt),1e-12)-sign(dt)*(hx*r1+hy*r2)*f0);}
  float f=smoothstep(7.,1.5,length(cameraPosition-vP))*cl_;vec3 px=dFdx(vP),py=dFdy(vP),rx=dFdx(vR),ry=dFdy(vR);float a=dot(rx,rx),b=dot(rx,ry),c=dot(ry,ry),d=max(a*c-b*b,1e-16);vec2 e=vec2(dot(dn,rx),dot(dn,ry));vec2 k=vec2(c*e.x-b*e.y,a*e.y-b*e.x)/d;N=normalize(Ng+(px*k.x+py*k.y)*9.*f);cm=cm||cl_>.5;}
#endif
 if(vI==6){float c1=vn3(vR*46.),c2=vn3(vR*150.);alb*=mix(.55,1.35,c1)*mix(.8,1.15,c2);ro=mix(.82,.97,c2);}
 if(vI==11){ro=.06;}
 if(vI==9){ro=.08;}
 
#ifdef TXB
#define DLW mix(1.,.45,smoothstep(.16,.5,dot(alb,vec3(.3,.6,.1))))
#else
#define DLW 1.
#endif
 float dirt=vn3(vR*6.)*smoothstep(.75,.0,vR.y)*.7+smoothstep(.55,.8,vn3(vR*14.))*.25;alb=mix(alb,vec3(.075,.062,.048),dirt*.5*DLW*step(.5,float(vI!=9&&vI!=11)));
 float up=max(Ng.y,0.);float w=uWet*(.35+.65*up)*(vI==6?.25:1.);alb*=mix(1.,.66,w*.8);ro=mix(ro,ro*(cm||ny||vI==8?.90:.66),w);if(cm||vI==8)ro=max(ro,.9);
 Sf s;s.P=vP;s.N=N;s.Ng=Ng;s.V=V;s.F0=vec3(vI==5||vI==3?.045:.035);s.alb=alb;s.rough=clamp(ro,.05,1.);s.ao=mix(.35,1.,vAo*vAo);
#ifdef TXB
 s.ao=mix(.3,1.,hm.b);s.F0=mix(vec3(.04),alb*1.6,me);s.alb*=1.-me;
#endif
 s.trans=vI==7?.5:0.;s.ind=lift(vP,probe(vP,N));vec3 es;vec3 c=light(s,es);
 // 布の けばの光
 if(cm||ny||vI==8)c+=alb*s.ind*pow(1.-max(dot(N,V),0.),3.)*.9*s.ao;
 {float dc=length(cameraPosition-vP);float rk=smoothstep(4.,20.,dc);c+=uRm*pow(1.-max(dot(Ng,V),0.),mix(4.,2.4,rk))*mix(.16,1.,rk);} // 敵の ふち（設定で 消せる）
 o0=sane(vec4(c+uHit*vec3(.25,.02,.01),1.-uGm));o1=vec4(oct(N)*.5+.5,s.rough,0.);}`;
export const VS_GUN=/*glsl*/`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec2 uVf;in vec3 pos;in vec3 nor;
#ifdef TEX
in vec2 uv;out vec2 vUv;
#else
in vec4 edge;out float vE;
#endif
out vec3 vP,vN,vR;void main(){vec4 w=modelMatrix*vec4(pos,1.);vP=w.xyz;vN=mat3(modelMatrix)*nor;vR=pos;
#ifdef TEX
vUv=uv;
#else
vE=edge.x;
#endif
vec4 v=viewMatrix*w;
#ifdef VM
v.xy*=uVf.x;
#endif
gl_Position=projectionMatrix*v;}`;
export const FS_GUN=COMMON+/*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP,vN,vR;uniform vec3 uCo;uniform float uRo,uMe,uGm,uEm,uWr,uPt;
// 銃の 模様：1 潮縞・2 青海波・3 金継ぎ
void pat(vec3 p,inout vec3 alb,inout float ro,inout float me){vec2 u=p.xz;if(uPt<1.5){float n=vn3(p*vec3(30.,22.,34.)),q=sin((u.x*.7+u.y*1.2)*190.+n*11.+vn3(p*85.)*1.6);float s=smoothstep(-.05,.22,q);alb=mix(alb*2.4+.030,alb*.42,s);ro=mix(ro*.9,min(ro+.18,.9),s);}
 else if(uPt<2.5){vec2 q=u/.026;float v=1.;float r0=ceil((q.y-.5)/.25);for(int j=0;j<4;j++){float r=r0+float(j),o=mod(r,2.)*.5;vec2 c=vec2(floor(q.x+o)+.5-o,r*.25);float d=length(q-c);if(d<.5){v=d;break;}}float w=.022+fwidth(v)*.6;float l=0.;for(int i=0;i<4;i++)l=max(l,1.-smoothstep(w*.5,w,abs(v-(.475-float(i)*.13))));l*=1.-smoothstep(.16,.42,fwidth(q.x)+fwidth(q.y));alb=mix(alb,vec3(.46,.45,.42),l*.85);me=mix(me,1.,l);ro=mix(ro,.30,l);}
 else{vec3 q=p*34.+(vec3(vn3(p*60.),vn3(p*60.+9.),vn3(p*60.+21.))-.5)*.75;vec3 b=floor(q);float a1=9.,a2=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 c=b+vec3(x,y,z);vec3 h=vec3(h12(c.xy+c.z*7.3),h12(c.yz+c.x*3.7+11.),h12(c.zx+c.y*5.1+23.));float d=length(c+.15+h*.7-q);if(d<a1){a2=a1;a1=d;}else a2=min(a2,d);}float e=a2-a1,m=smoothstep(.30,.44,vn3(p*19.+4.)),w=(.030+.050*vn3(p*70.+3.))*m;float g=1.-smoothstep(w,w+.018+fwidth(e),e);g*=step(.001,m);alb=mix(alb,vec3(1.,.66,.24),g);me=mix(me,1.,g);ro=mix(ro,.24,g);}}
#ifdef TEX
in vec2 vUv;uniform sampler2D tC,tN,tM;
#else
in float vE;
#endif
void main(){vec3 V=normalize(cameraPosition-vP),Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;vec3 alb=uCo,N=Ng;float ro=uRo,me=uMe,ao=1.;
#ifdef TEX
 alb=pow(texture(tC,vUv).rgb,vec3(2.2))*uCo;vec3 t=texture(tN,vUv).rgb;N=normalize(cot(Ng,vP,vUv)*nm(t));ro=t.b;me=texture(tM,vUv).r;
#elif defined(WOOD)
 vec3 wq=vR*vec3(7.,60.,60.)+vn3(vR*vec3(9.,30.,30.))*vec3(0.,2.6,2.6);float rg=.5+.5*sin(length(wq.yz-vec2(1.7,9.))*7.+vn3(vR*vec3(16.,70.,70.))*3.),fi=vn3(vR*vec3(60.,900.,900.)),po=smoothstep(.72,.86,vn3(vR*vec3(85.,1300.,1300.)));alb*=mix(.42,1.45,rg*.75+fi*.25);alb=mix(alb,alb*.45,po*.35);ro=clamp(uRo+(fi-.5)*.12+po*.2,.1,1.);N=normalize(Ng+(vec3(0.,vn3(vR*vec3(60.,900.,900.)+5.),fi)-.5)*.05);
#else
 float a=vn3(vR*vec3(90.,240.,240.)),b=vn3(vR*vec3(28.)),c=vn3(vR*vec3(700.));float w=smoothstep(.45,1.,vE)*uWr*smoothstep(.50,.85,b*.8+.35*a);alb=mix(alb*mix(.82,1.2,a),vec3(.26,.255,.25),w*.55);me=mix(me,1.,w*.7);ro=mix(clamp(ro+(b-.5)*.22+(c-.5)*.10,.1,1.),.34,w*.7);
 float sc=smoothstep(.93,.97,vn(vec2(vR.x*42.+vR.z*160.,vR.x*900.-vR.z*300.)))*uWr;alb=mix(alb,vec3(.12),sc*.18);ro=mix(ro,.45,sc*.3);float du=smoothstep(.5,.85,vn3(vR*vec3(60.,80.,60.)))*(1.-vE);alb=mix(alb,vec3(.10,.085,.065),du*.05);
 vec3 g=vec3(vn3(vR*900.+3.),vn3(vR*900.+17.),vn3(vR*900.+31.))-.5;N=normalize(Ng+g*(uMe>.9?.02:.055));
 // しずく
 vec2 q=vR.xz*230.+vR.y*170.;vec2 id=floor(q),f=fract(q)-.5;float h=h12(id);float d=length(f-(h22(id)-.5)*.5);float dw=smoothstep(.22*h,.0,d)*step(.62,h)*uWet;ro=mix(ro,.05,dw);N=normalize(N+vec3(f.x,0.,f.y)*dw*.5);
#endif
 if(uPt>.5)pat(vR,alb,ro,me);
 float up=max(N.y,0.);ro=mix(ro,ro*.72,uWet*(.3+.5*up));
 Sf s;s.P=vP;s.N=N;s.Ng=Ng;s.V=V;s.F0=mix(vec3(.045),alb,me);s.alb=alb*(1.-me);s.rough=clamp(ro,.05,1.);s.ao=ao;s.trans=0.;s.ind=lift(vP,probe(vP,N));vec3 es;vec3 lc=light(s,es);o0=sane(vec4(lc+uCo*uEm,1.-uGm));o1=vec4(oct(N)*.5+.5,s.rough,0.);}`;
export const FS_SEA=COMMON+/*glsl*/`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP;uniform sampler2D tSky;vec2 wv(vec2 p,float t){vec2 g=vec2(0.);float a=1.,f=.35;vec2 w_=fwidth(p);float w=max(w_.x,w_.y);for(int i=0;i<7;i++){float an=float(i)*2.4+.6;vec2 d=vec2(cos(an),sin(an));float ph=dot(p,d)*f+t*sqrt(f)*1.9+vn(p*f*.31+float(i))*3.;g+=d*cos(ph)*a*f*smoothstep(1.9,.5,f*w);a*=.63;f*=1.72;}return g;}
void main(){vec3 V=normalize(cameraPosition-vP);float d=length(cameraPosition-vP);
#ifdef TIDE
 vec2 g=wv(vP.xz*1.7+vec2(uT*.5,0.),uT*1.6)*.030;vec3 SB=vec3(.105,.098,.074);vec3 SP=vP+vec3(0.,.25,0.);float SE=9.;
#elif defined(DOCK)
 vec2 g=wv(vP.xz,uT)*.115;vec3 SB=vec3(.010,.022,.024);vec3 SP=vec3(22.,uPz.w,clamp(vP.z,-14.,14.));float SE=vP.x-24.2;
#else
 vec2 g=wv(vP.xz,uT)*.115;vec3 SB=vec3(.006,.013,.014);vec3 SP=vec3(clamp(vP.x,-22.,22.),2.,14.);float SE=vP.z-14.9;
#endif
 float fd=smoothstep(260.,20.,d);g*=mix(.35,1.,fd);
#if defined(TIDE)||defined(DOCK)
 vec3 rp=vec3(0.);
#else
 vec3 rp=ripple(vP.xz*.8)*smoothstep(30.,8.,d);
#endif
 vec3 N=normalize(vec3(-g.x+rp.x*.12,1.,-g.y+rp.z*.12));float ro=mix(.20,.07,fd);
#ifdef TIDE
 ro=mix(.09,.22,smoothstep(4.,26.,d));
#endif
 vec3 R=reflect(-V,N);R.y=abs(R.y);float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.)*.85;
 vec3 am=probe(SP,vec3(0,1,0));
#ifdef TIDE
 float oc=clamp(lum(am)*uSpecRef*1.4,.05,1.);vec3 c=SB*am*1.9+SB*uSunC*sunVis(vP,vec3(0,1,0),.05)*max(uSunD.y,0.)*.10+env(R,ro,vP)*F*oc;
#else
 vec3 c=SB*(.4+am)+env(R,ro*.8,vec3(0,0,0))*F;
#endif

 vec3 L=uSunD;vec3 H=normalize(L+V);c+=uSunC*spec(N,V,L,.16,vec3(.02))*sunVis(vP,vec3(0,1,0),.05);for(int i=0;i<NL;i++){vec3 l;float a=lampAtt(i,vP,l);if(a>0.)c+=uLC[i]*a*spec(N,V,l,.14,vec3(.02));}
 float fo=smoothstep(.70,.78,fbm(vP.xz*1.4+uT*.12))*smoothstep(3.2,.0,SE);
#ifdef TIDE
 fo=smoothstep(.62,.74,fbm(vP.xz*1.9+vec2(uT*.35,uT*.1)))*.35;c+=fo*.30*am;
#else
 c+=fo*vec3(.05,.055,.06);
#endif
o0=sane(vec4(c,1.));
#ifdef TIDE
 o1=vec4(oct(N)*.5+.5,ro,F*oc*.4*smoothstep(40.,8.,d));
#else
 o1=vec4(oct(N)*.5+.5,.09,F*step(d,80.));
#endif
}`;
export const FS_SKY=/*glsl*/`precision highp float;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vP;uniform vec3 cameraPosition;uniform sampler2D tSky;uniform float uSkyM,uSkyS,uSkyV;uniform vec3 uSunD,uSunC;
void main(){vec3 d=normalize(vP-cameraPosition);float u=atan(-d.z,-d.x)/6.2831853+.5,v=asin(clamp(d.y,-1.,1.))/3.14159265;vec2 q=vec2(fract(u),max(v,.004)/uSkyV);vec2 gx=dFdx(q),gy=dFdy(q);if(abs(gx.x)>.5)gx.x=0.;if(abs(gy.x)>.5)gy.x=0.;vec3 c=textureGrad(tSky,q,gx,gy).rgb;c=c*c*c*uSkyM*uSkyS;float s=max(dot(d,uSunD),0.);c+=uSunC*(pow(s,900.)*.9+pow(s,60.)*.06+pow(s,8.)*.012);if(v<.0)c*=.5;o0=vec4(c,1.);o1=vec4(.5,1.,1.,0.);}`;
export const VS_POS=/*glsl*/`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;invariant gl_Position;in vec3 pos;out vec3 vP;void main(){vec4 w=modelMatrix*vec4(pos,1.);vP=w.xyz;gl_Position=projectionMatrix*(viewMatrix*w);}`;
export const FS_NUL=`precision highp float;in vec3 vP;out vec4 o;void main(){o=vec4(vP.y,0.,0.,1.);}`;
export const VS_Q=`precision highp float;in vec3 position;out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
