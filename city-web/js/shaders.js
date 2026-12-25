// 絵づくりの式をまとめた所。座標は x=東 y=北 z=上（メートル）
export const COMMON = `precision highp float; precision highp int; precision highp sampler2DArray;
uniform mat4 viewMatrix, projectionMatrix, modelMatrix; uniform vec3 uEye; uniform float uT, uMir;
`;
export const LIGHT = `
uniform sampler2D uSky, uLM, uNoise; uniform samplerCube uEnv; uniform vec4 uLamp[6]; uniform vec3 uHP, uHD; uniform vec4 uHC; uniform float uFog, uWet;
uniform highp sampler2DShadow uSh0,uSh1,uShH; uniform mat4 uSM0,uSM1,uSMH; uniform vec3 uShOn; uniform float uDawn,uMoon,uDrop; uniform vec3 uSkyK;
const vec3 MOON=vec3(-.1190,-.9680,.2210);
const vec3 SUN=vec3(.1090,-.9910,.0780);
const float PI=3.14159265;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
vec3 sky(vec3 d){ vec2 u=vec2(atan(d.y,d.x)/(2.*PI)+.5, clamp(asin(clamp(d.z,-1.,1.))/(PI*.5),0.004,.996)); vec3 c=textureLod(uSky,u,0.).rgb; c=c*c*4.*uSkyK; if(uMoon>0.){ float g=max(dot(normalize(d+vec3(0.,0.,1e-4)),MOON),0.); c+=uMoon*vec3(.62,.74,1.)*(pow(g,40.)*.10+pow(g,600.)*.55); } if(uDawn>0.){ float g=max(dot(normalize(d+vec3(0.,0.,1e-4)),SUN),0.); c=c*(1.+uDawn*vec3(.75,.42,.22))+uDawn*(vec3(1.,.42,.13)*pow(g,7.)*.75+vec3(1.,.66,.30)*pow(g,70.)*1.6); } return c; }
vec3 lm(vec2 p,float l){ vec3 c=textureLod(uLM,p/335.2+.5,l).rgb; return c*c*4.; }
// 霧：近くの明かりの色を拾って、夜の空気に色が付く
vec3 fog(vec3 c,vec3 w,vec3 e){ vec3 v=w-e; float d=length(v); float hh=max((w.z+abs(e.z))*.5,0.); float a=1.-exp(-d*uFog*exp(-hh*.022)); vec3 m=lm(e.xy+v.xy*min(.6,40./max(d,1.)),5.5); vec3 s=sky(normalize(vec3(v.xy,max(v.z,0.)+d*.10))); return mix(c, s*.42+m*.20+vec3(.010,.011,.016), a); }
vec3 env(vec3 r,float ro){ return textureLod(uEnv,r,ro*6.).rgb; }
float fres(float c,float f0){ return f0+(1.-f0)*pow(clamp(1.-c,0.,1.),5.); }
// 影：光から見て、手前に何かあれば暗い。4点のぼかしを5回ずらして、ふちを柔らかくする
float shT(highp sampler2DShadow t,mat4 M,vec3 w,float bias,float spr){ vec4 q=M*vec4(w,1.); if(q.w<=0.) return 1.; vec3 p=q.xyz/q.w; vec2 e=min(p.xy,1.-p.xy); float ed=smoothstep(0.,.06,min(e.x,e.y)); if(ed<=0.||p.z>=1.) return 1.; p.z-=bias; float s=texture(t,p)*.28; s+=.18*(texture(t,p+vec3(spr,spr*.4,0.))+texture(t,p+vec3(-spr*.4,spr,0.))+texture(t,p+vec3(-spr,-spr*.4,0.))+texture(t,p+vec3(spr*.4,-spr,0.))); return mix(1.,s,ed); }
float shL(int i,vec3 w){ if(i==0) return uShOn.x>0.? mix(1.,shT(uSh0,uSM0,w,.0016,.0022),uShOn.x):1.; if(i==1) return uShOn.y>0.? mix(1.,shT(uSh1,uSM1,w,.0016,.0022),uShOn.y):1.; return 1.; }
float shH(vec3 w){ return uShOn.z>0.? shT(uShH,uSMH,w,.0010,.0016):1.; }
// 自分の車のヘッドライト
vec3 head(vec3 w,vec3 n){ if(uHC.a<.01) return vec3(0.); vec3 l=uHP-w; float d=length(l); l/=d; float c=dot(-l,uHD); vec3 rt=normalize(cross(uHD,vec3(0.,0.,1.))); float sx=dot(-l,rt), sz=-l.z-uHD.z; float beam=smoothstep(.55,.05,abs(sx))*smoothstep(.10,-.02,sz)*smoothstep(-.42,-.03,sz)*step(0.,c); beam+= .10*smoothstep(.7,.95,c); if(beam<.002) return vec3(0.); return uHC.rgb*uHC.a*beam*shH(w+n*.02)*(max(dot(n,l),0.)*.8+.2*step(0.,dot(n,l)))/(1.+d*d*.012+d*.10); }
struct Dy{ vec3 d; vec3 s; };
// 動く物の光：路面に焼き付けた光を下から・横から拾い、近い街灯は直接当てる
Dy dyn(vec3 w,vec3 n,vec3 v,float ro){ Dy o; vec3 g=lm(w.xy,3.2), g2=lm(w.xy+n.xy*3.2,3.6); vec3 sk=sky(normalize(n+vec3(0.,0.,.45)))*.40; o.d=g2*(.34+.20*n.z)+g*.09*(1.-n.z)+sk*(.5+.5*n.z); o.s=vec3(0.); float a=max(ro*ro,.004);
 for(int i=0;i<6;i++){ if(uLamp[i].w<=0.) continue; vec3 l=uLamp[i].xyz-w; float d2=dot(l,l); l*=inversesqrt(d2); float at=uLamp[i].w/(1.+d2*.045); float nl=max(dot(n,l),0.); if(i<2&&nl>0.) at*=shL(i,w+n*.03); vec3 c=vec3(1.,.63,.32)*at; o.d+=c*nl*.50; vec3 h=normalize(l+v); float nh=max(dot(n,h),0.); float q=nh*nh*(a*a-1.)+1.; o.s+=c*nl*min(a*a/(PI*q*q),60.)*.25; }
 o.d+=head(w,n); if(uDawn>0.) o.d+=uDawn*vec3(1.,.50,.20)*max(dot(n,SUN),0.)*1.1; return o; }
`;
export const VS = COMMON + `
in vec3 position; in vec3 aN; in vec4 aA; in vec2 aU; in vec4 aC; uniform float uS;
#ifdef INST
in vec4 i0,i1,i2,i3;
#endif
#ifdef DENT
uniform vec4 uDent[8]; uniform vec4 uDoor; uniform vec4 uDoorB;
#endif
#ifdef SKIN
in vec4 aBI,aBW; uniform vec4 uB[72];
#endif
out vec3 vW,vN,vL; out vec2 vU; out vec4 vC; flat out ivec4 vA; flat out vec4 vI;
void main(){ vec3 p=position*uS, n=aN; vA=ivec4(aA+.5); vU= vA.x==6? aU/32000. : aU/200.; vC=aC; vL=p; vI=vec4(1.);
#ifdef DENT
 { float dk=0.; for(int i=0;i<8;i++){ if(uDent[i].w<=0.) continue; vec3 q=p-uDent[i].xyz; float f=exp(-dot(q,q)*vec3(2.6).x)*uDent[i].w; vec2 c2=uDent[i].xy; vec3 dir=normalize(vec3(abs(c2.y)>1.75? 0. : -sign(c2.x), abs(c2.y)>1.75? -sign(c2.y) : 0., .12)); float cr=sin(p.x*17.+p.z*23.)*sin(p.y*19.-p.z*13.); p+=dir*f*(1.+cr*.35); n=normalize(n+vec3(sin(p.y*21.+p.z*17.),sin(p.x*19.+p.z*23.),sin(p.x*15.-p.y*18.))*min(f*2.2,.6)); dk+=f; } vC.rgb*=1.-min(dk*1.5,.55); }
#endif
#ifdef DOOR
 { float a=uDoorB.x*uDoorB.y, c=cos(a), sn=sin(a); vec2 hg=vec2(.90*uDoorB.y,uDoor.y); vec2 q=p.xy-hg; p.xy=hg+vec2(c*q.x-sn*q.y,sn*q.x+c*q.y); n.xy=vec2(c*n.x-sn*n.y,sn*n.x+c*n.y); }
#endif
#ifdef SKIN
 vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.); for(int k=0;k<4;k++){ int j=int(aBI[k]+.5)*3; float w=aBW[k]; a+=uB[j]*w; b+=uB[j+1]*w; c+=uB[j+2]*w; } vec4 q=vec4(p,1.); p=vec3(dot(a,q),dot(b,q),dot(c,q)); n=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));
#endif
#ifdef INST
 if(vA.x==15||vA.x==16){ float k=pow(max(p.z,0.)*.16,1.6); float ph=i0.w*.7+i1.w*.4; p.xy+=vec2(sin(uT*1.1+ph),cos(uT*.83+ph*1.3))*.10*k+(vA.x==15? vec2(sin(uT*5.+p.x*3.+p.z*4.),cos(uT*4.3+p.y*3.))*.028 : vec2(0.)); }
 vec4 q0=vec4(p,1.); p=vec3(dot(i0,q0),dot(i1,q0),dot(i2,q0)); n=vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n)); vI=i3;
#else
 p=(modelMatrix*vec4(p,1.)).xyz; n=mat3(modelMatrix)*n;
#endif
 vW=p; vN=n; vec3 r=p; if(uMir>.5) r.z=-r.z; gl_Position=projectionMatrix*(viewMatrix*vec4(r,1.)); }
`;
export const FS = COMMON + LIGHT + `
in vec3 vW,vN,vL; in vec2 vU; in vec4 vC; flat in ivec4 vA; flat in vec4 vI; out vec4 o;
uniform sampler2DArray uTC,uTN; uniform float uAC; uniform sampler2D uAt,uShop,uShopF,uShopA,uGraf,uLeaf,uCol,uAlp; uniform vec3 uPal[48]; uniform vec4 uSig; uniform float uKeep;
#ifdef SKIN
uniform vec4 uTop,uBot; uniform float uCut;
#endif
vec3 tintOf(int i){ return i==0?vec3(.62,.42,.34):i==1?vec3(1.05,.86,.72):i==2?vec3(.50,.46,.44):vec3(.86,.78,.60); }
vec4 wall(vec2 m,int L,vec3 N,out vec3 n){ float sc=L==0?.62:L==1?.42:L==2?.34:.4; vec3 u=vec3(m*sc,float(L)); vec3 t=texture(uTN,u).xyz*2.-1.; vec3 T=normalize(cross(vec3(0.,0.,1.),N)+vec3(1e-4,0.,0.)); vec3 B=cross(N,T); n=normalize(N+(T*t.x+B*t.y)*.85); vec3 c=texture(uTC,u).rgb; c*=c; float g=texture(uNoise,m*.031).r, g2=texture(uNoise,vec2(m.x*.21,m.y*.017)).g; c*=mix(.62,1.12,g)*mix(1.,.66,smoothstep(.5,.72,g2)); return vec4(c,1.); }
// 部屋の中を奥行きつきで見せる
vec3 room(vec2 q,vec3 vt,vec2 id,float sd,vec2 sz){ vec3 r=h3(id+sd*3.1); float on=step(.60,r.x); vec3 col=mix(vec3(1.,.60,.26),vec3(.80,.90,1.),smoothstep(.62,.95,r.y)); col=mix(col,vec3(.30,.50,1.),step(.94,r.z)); float dep=2.6; vec3 d=vec3(vt.xy,max(-vt.z,.08)); vec2 h=q+d.xy/d.z*dep; vec2 f=h/sz; float side=max(abs(f.x-.5),abs(f.y-.5))*2.; vec3 w=mix(vec3(.55,.45,.34),vec3(.4,.44,.48),r.y); float sh=mix(1.,.5,smoothstep(1.,1.4,side)); sh*=.6+.6*smoothstep(-.2,1.,f.y); float fur=step(fract(h.x*.9+r.x*7.),.5)*step(h.y,.9+r.y*.8); w*=mix(1.,.35,fur*step(side,1.)); return w*sh*(on*mix(.55,2.3,r.z)*col+vec3(.012,.013,.016)); }
#ifdef DENT
uniform vec4 uDoor,uDoorB;
#endif
void main(){
 if(uMir>.5&&vW.z<.02) discard;
#ifdef DENT
 // 開いているドア：継ぎ目の所で切り分け、車体側とドア側で べつべつに描く
 bool inD=false; if(uDoorB.x>.001){ vec3 nl=normalize(cross(dFdx(vL),dFdy(vL))); float x=vL.x*uDoorB.y; bool y0=vL.y>uDoor.x&&vL.y<uDoor.y; inD= vA.x==19&&vA.y==0? (vL.z>uDoor.w-.05&&x>.35&&vL.y>uDoor.x&&vL.y<uDoor.y+.25&&abs(nl.x)>.5) : (y0&&x>.52&&vL.z>uDoor.z&&vL.z<uDoor.w+.02)||(x>.90&&vL.z>uDoor.w-.02&&vL.y>uDoor.y-.35&&vL.y<uDoor.y+.35); 
#ifdef DOOR
 if(!inD) discard;
#else
 if(inD) discard;
#endif
 }
#endif
 vec3 V=normalize(uEye-vW), N=normalize(vN); int m=vA.x,b=vA.y; float sd=float(vA.z); int ex=vA.w; vec3 e=vec3(uEye.xy,uMir>.5?-uEye.z:uEye.z); V=normalize(e-vW);
 vec3 bk=vC.rgb*vC.rgb*4.; vec3 c=vec3(0.); float a=1., cv=1.; float D=distance(e,vW);
#ifdef SKIN
 float al=texture(uAlp,vU).r; if(b==3||b==5){ if(uAC>.5){ cv=clamp((al-.42)/max(fwidth(al),1e-3)+.5,0.,1.); if(cv<.02) discard; } else if(al<.42) discard; } if(dot(N,V)<0.) N=-N;
 vec3 al3=texture(uCol,vU).rgb; al3*=al3; if(b==1){ vec4 tc=mix(uBot,uTop,smoothstep(uCut-.006,uCut+.006,vL.z)); float lu=dot(al3,vec3(.3,.6,.1)); al3=mix(al3,tc.rgb*clamp(lu/.09,.25,1.9),tc.a); } float A=mix(.25,1.,vC.r); float ro=.55; vec3 nn=texture(uNoise,vU*9.).rgb-.5; if(b==1){ N=normalize(N+nn*.45); ro=.62; al3*=mix(.62,1.,smoothstep(1.6,1.2,vL.z)); } if(b==0){ al3*=mix(vec3(1.),vec3(.52,.50,.52),vC.g*.85); ro=.38; N=normalize(N+nn*.10); } if(b==3) ro=.5; if(b==4) ro=.06; if(b==2) ro=.25;
 if(b==4&&al<.3) discard; Dy L=dyn(vW,N,V,ro); vec3 d=L.d; if(b==0){ Dy L2=dyn(vW,normalize(N+V*.4),V,1.); d=mix(d,L2.d,vec3(.55,.25,.18)); } float f=fres(max(dot(N,V),0.),.04); vec3 R=reflect(-V,N); float rim=pow(1.-max(dot(N,V),0.),3.); c=al3*d*A+(L.s*(b==0?.22:b==1?.07:b==3?.06:.3)+env(R,ro)*f*(b==1?.6:b==3?.5:1.1)+env(normalize(-V+N*.7),.7)*rim*.20)*A; c*=vI.rgb;
 a=uKeep;
#else
 if(m==3||m==4||m==12||m==5||m==2||m==11){ if(dot(N,V)<0.) N=-N; }
 vec3 T=normalize(cross(vec3(0.,0.,1.),N)+vec3(1e-4,0.,0.)); vec3 vt=vec3(dot(V,T),V.z,dot(V,N)); vec3 mv=vec3(-vt.xy,-vt.z);
 #ifndef INST
 vec3 E=bk+head(vW,N);
 #else
 vec3 E=vec3(0.);
 #endif
 if(m==3){ vec3 n; vec3 al=wall(abs(N.z)>.6?vW.xy:vec2(dot(vW,T),vW.z),b,N,n)
.rgb*tintOf(vA.z%4);
  #ifdef INST
  Dy L=dyn(vW,n,V,.7); c=al*L.d;
  #else
  E=bk*(.55+.6*max(dot(n,N),0.)*dot(n,N))+head(vW,n); c=al*E;
  #endif
 }
 else if(m==4){ // 窓のある壁
  vec2 id=floor(vU), f=fract(vU); vec2 sz=vec2(2.7,3.35); vec2 w=max(fwidth(vU),1e-4); int wt=ex&7; vec4 rc= wt==0?vec4(.25,.21,.75,.78): wt==1?vec4(.10,.27,.90,.78):vec4(.31,.13,.69,.86);
  vec2 dp=mv.xy/max(vt.z,.12)*.20/sz; vec2 s0=smoothstep(rc.xy-w,rc.xy+w,f), s1=smoothstep(rc.zw+w,rc.zw-w,f); float in0=s0.x*s0.y*s1.x*s1.y; vec3 n; vec3 al=wall(vec2(dot(vW,T),vW.z),b,N,n).rgb*tintOf(ex>>3); float sill=smoothstep(.0,w.y*1.5,f.y-(rc.y-.045))*smoothstep(rc.y+w.y,rc.y-w.y,f.y)*smoothstep(rc.x-.03-w.x,rc.x-.03+w.x,f.x)*smoothstep(rc.z+.03+w.x,rc.z+.03-w.x,f.x); float lint=smoothstep(rc.w-w.y,rc.w+w.y,f.y)*smoothstep(rc.w+.06+w.y,rc.w+.06-w.y,f.y)*smoothstep(rc.x-.03-w.x,rc.x-.03+w.x,f.x)*smoothstep(rc.z+.03+w.x,rc.z+.03-w.x,f.x);
  al=mix(al,vec3(.30,.27,.23),max(sill,lint)*.85); float drip=smoothstep(rc.y,rc.y-.18,f.y)*smoothstep(rc.x-.02,rc.x+.03,f.x)*smoothstep(rc.z+.02,rc.z-.03,f.x); al*=1.-.35*(1.-drip)*step(f.y,rc.y)*step(rc.x,f.x)*step(f.x,rc.z)*texture(uNoise,vec2(vW.x+vW.y,vW.z*.1)*.3).r; al*=mix(1.,.5,smoothstep(.02,.0,rc.y-.045-f.y)*step(f.y,rc.y-.045)*.8);
  E=bk*(.5+.55*max(dot(n,N),0.))+head(vW,n); vec3 wc=al*E; 
  vec2 g=f+dp; vec2 k0=smoothstep(rc.xy-w,rc.xy+w,g),k1=smoothstep(rc.zw+w,rc.zw-w,g); float ing=k0.x*k0.y*k1.x*k1.y; vec3 rv=al*bk*.35; // くぼみの側面
  vec2 q=(g-rc.xy)/(rc.zw-rc.xy); vec2 fw=.05/((rc.zw-rc.xy)*sz); vec2 aw=w/(rc.zw-rc.xy); float fr=1.-smoothstep(fw.x-aw.x,fw.x+aw.x,min(q.x,1.-q.x))*smoothstep(fw.y-aw.y,fw.y+aw.y,min(q.y,1.-q.y)); fr=max(fr,smoothstep(fw.y*.6+aw.y,fw.y*.6-aw.y,abs(q.y-.52))); if(wt==1) fr=max(fr,smoothstep(fw.x*.6+aw.x,fw.x*.6-aw.x,abs(fract(q.x*2.)-.0-.0)*.5)); vec3 fc=mix(vec3(.05,.05,.048),vec3(.32,.30,.26),step(.5,fract(sd*.137)))*bk*.8;
  vec3 r=h3(id+sd*3.1); vec3 gl=room(g*sz-rc.xy*sz,mv,id,sd,(rc.zw-rc.xy)*sz); float cu=step(r.y*.9+.1,q.y); float fold=.75+.25*sin(q.x*60.+r.x*9.); vec3 cc=mix(vec3(.55,.48,.38),vec3(.35,.38,.42),r.z)*fold; gl=mix(gl,cc*(step(.60,r.x)*vec3(1.,.62,.30)*mix(.25,1.1,r.z)+bk*.25),cu*step(.35,r.z));
  vec3 gn=normalize(N+(r-.5)*.035); vec3 R=reflect(-V,gn); float F=fres(max(dot(N,V),0.),.06); vec3 rf=R.z>0.02?sky(R)*.55:lm(vW.xy+N.xy*8.,4.)*.12; gl=gl*(1.-F)+rf*F*1.4; vec3 wi=mix(rv,mix(gl,fc,fr),ing); c=mix(wc,wi,in0); }
 else if(m==5){ // 店のガラス
  vec2 q=vU; vec3 d=vec3(mv.xy,max(vt.z,.10)); vec2 dd=d.xy/d.z; float z1=ex==1?2.6:1.35, z2=ex==1?6.5:3.3, sh=floor(sd*.37)*2.3; vec2 gx=dFdx(q),gy=dFdy(q);
  vec2 hb=q+dd*z2; vec3 s=textureGrad(uShop,vec2((hb.x+sh)/16.,(6.-float(b)+clamp(hb.y/4.1,.004,.996))/7.),vec2(gx.x/16.,gx.y/28.7),vec2(gy.x/16.,gy.y/28.7)).rgb; s*=s; float dz=z2;
  float tc=(3.3-q.y)/max(dd.y,1e-3); if(dd.y>0.&&tc<dz){ vec2 cp=vec2(q.x+dd.x*tc,tc); vec2 cw=fwidth(cp)*.5+.02; float pn=smoothstep(.31+cw.x,.31-cw.x,abs(fract(cp.x/2.4)-.5))*smoothstep(.17+cw.y,.17-cw.y,abs(fract(cp.y/1.6)-.5)); vec3 cc=b==1||b==5||b==6?vec3(.10,.08,.06):vec3(.16,.17,.17); s=mix(cc*(.8+.2*step(.02,abs(fract(cp.x/.6)-.5))),vec3(b==1?1.0:2.6),pn); dz=tc; }
  float tf=(q.y+.02)/max(-dd.y,1e-3); if(dd.y<0.&&tf<dz){ vec2 fp=vec2(q.x+dd.x*tf,tf); vec2 t=fract(fp*1.6); float gr=smoothstep(.0,.03,min(t.x,t.y)); float ck=mod(floor(fp.x*1.6)+floor(fp.y*1.6),2.); vec3 fc=b==1?mix(vec3(.05),vec3(.30,.27,.22),ck):b==3||b==5?vec3(.16,.09,.05)*(.7+.5*fract(floor(fp.x*7.)*.37)):vec3(.24,.235,.22); float ry=q.y+dd.y*tf*2.-0.; vec2 rb=vec2(q.x+dd.x*z2,-(q.y+dd.y*z2)); vec3 rs=textureGrad(uShop,vec2((rb.x+sh)/16.,(6.-float(b)+clamp(rb.y/4.1,.004,.996))/7.),vec2(gx.x/16.,.01),vec2(gy.x/16.,.01)).rgb; s=fc*gr*.7+rs*rs*.16; dz=tf; }
  if(z1<dz){ vec2 h=q+dd*z1; if(h.y>.0&&h.y<2.0){ vec2 u=vec2((h.x+sh*1.7)/16.,(6.-float(b)+clamp(h.y/2.05,.004,.996))/7.); vec2 g1=vec2(gx.x/16.,gx.y/14.35),g2=vec2(gy.x/16.,gy.y/14.35); float fa=textureGrad(uShopA,u,g1,g2).r; vec3 fg=textureGrad(uShopF,u,g1,g2).rgb; s=s*(1.-fa)*(1.-fa)+fg*fg; } }
  s=mix(vec3(dot(s,vec3(.3,.6,.1))),s,b==4?.42:.85)*(b==4?.55:1.); float lit= ex==1? .34*step(.35,fract(floor(q.x/5.)*.37+sd*.21))+.05 : (sd>200.?1.25:mix(.12,1.,step(.30,fract(sd*.071)))); vec3 tn=b==1?vec3(1.,.78,.54):b==5||b==6?vec3(1.,.88,.72):vec3(.94,.98,1.); c=s*tn*lit*1.9; float dirt=texture(uNoise,q*.35).r; c=c*(.80+.2*dirt); vec3 R=reflect(-V,normalize(N+(texture(uNoise,q*.05).rgb-.5)*.02)); float F=fres(max(dot(N,V),0.),.05); vec3 rf=R.z>.02?sky(R)*.5:lm(vW.xy+N.xy*6.,3.5)*.10;
  #ifdef INST
  c+=rf*F;
  #else
  c=c*(1.-F)+rf*F*1.5+bk*.012;
  #endif
 }
 else if(m==12){ // 高層ビル
  vec2 id=floor(vU), f=fract(vU); vec2 w=max(fwidth(vU),1e-4); vec3 r=h3(id+sd), r2=h3(vec2(floor(id.x/5.),id.y)+sd*1.7); float lit=step(.52,r2.x)*step(.30,r.x); float fr=smoothstep(.06+w.x,.06-w.x,min(f.x,1.-f.x)); float sp=smoothstep(.24+w.y,.24-w.y,f.y); vec3 tn=b==0?vec3(.05,.075,.09):b==1?vec3(.075,.065,.05):vec3(.03,.045,.07); vec3 wm=mix(vec3(1.,.70,.40),vec3(.78,.90,1.),step(.45,r2.y)); vec3 g=wm*lit*mix(.10,.95,r.y)*smoothstep(.24,1.,f.y+.15)*(ex==1?.8:1.); vec3 R=reflect(-V,normalize(N+(r-.5)*.03+(texture(uNoise,vU*.03).rgb-.5)*.03)); float F=fres(max(dot(N,V),0.),.16); vec3 rf=sky(vec3(R.xy,abs(R.z)+.02))*.62; c=g*(1.-F)*(1.-sp)+rf*F*mix(1.,.5,sp)+tn*bk*1.2; c=mix(c,tn*1.6*bk+rf*.10,fr*.8); }
 else if(m==6){ if(dot(vN,V)<0.) discard; vec3 s=texture(uAt,vU).rgb; s*=s; 
  #ifdef INST
  if(ex==1){ Dy L=dyn(vW,N,V,.5); c=s*(L.d+.02); } else c=s*2.2+.02;
  #else
  c=s*(ex==1?.4:2.4)+.012;
  #endif
 }
 else if(m==9){ int k=b; float s=1.; if(k==24||k==25||k==26){ float st=vI.w>.5?uSig.y:uSig.x; s=abs(st-float(k-24))<.5?1.:.012; } if(k==27){ float st=vI.w>.5?uSig.x:uSig.y; k=st>1.5&&st<2.5?28:27; } if(k==33) s=vI.w>1.5?1.:.10; if(k==32) s=vI.w>.5?.8:.08; if(k==32||k==33){ vec2 lq=vec2(abs(vL.x)*26.,vL.z*30.); vec2 lf=abs(fract(lq)-.5); float led=smoothstep(.5,.12,length(lf)); s*=mix(.62,.16+1.5*led,smoothstep(16.,5.,D)); } if(k==34) s=vI.w>.5?1.:.03; c=uPal[k]*s; a=1.; }
 else if(m==10){ vec4 g=texture(uGraf,vU); if(g.a<.35||texture(uNoise,vU*2.3).r<.30) discard; c=g.rgb*g.rgb*E*.8; }
 else if(m==11){ float y=fract(vU.y*9.); vec3 n=normalize(N+vec3(0.,0.,1.)*(y-.5)*1.1); vec3 pc=mix(vec3(.20,.21,.22),mix(vec3(.10,.14,.17),vec3(.22,.10,.07),step(.7,fract(sd*.31))),step(.4,fract(sd*.77))); pc*=.5+.7*texture(uNoise,vU*vec2(.3,.06)).r; c=pc*(bk*(.55+.45*dot(n,N))+head(vW,n))*(.6+.4*smoothstep(0.,.2,y)); }
 else if(m==18||m==19){ // 車の塗装・ガラス
  if(dot(N,V)<0.) N=-N; float ao=vC.r; vec2 q=vL.xy*2.6+vL.zz*vec2(2.1,1.3); vec3 nz=texture(uNoise,q*1.7).rgb-.5; vec3 dr=texture(uNoise,q*5.3).rgb; float drop=smoothstep(.60,.72,dr.z); vec3 n=normalize(N+nz*.012+drop*(dr-.5)*(D<14.?.55:.1)); vec3 R=reflect(-V,n); float nv=max(dot(n,V),0.);
  float aoR=mix(smoothstep(.15,.7,ao),1.,max(R.z,0.)*.4);
  if(m==18){ vec3 bc=vI.rgb; float dirt=smoothstep(.62,.20,vL.z+nz.x*.5)*.55; bc=mix(bc,vec3(.03,.026,.022),dirt); Dy L=dyn(vW,n,V,.22); Dy L2=dyn(vW,n,V,.06); float F=fres(nv,.055)*(1.-dirt*.7); float fl=pow(nv,2.5); vec3 mr=env(R,.42)*bc*1.7; c=bc*L.d*ao*1.05+mr*aoR*(.55+.45*fl)+env(R,.03)*F*aoR*1.5+(L.s*.25*bc+L2.s*.30)*aoR; }
  else { float F=fres(nv,.07); Dy L=dyn(vW,n,V,.05); c=b==1? env(R,.05)*.35+L.d*.18+vI.w*vec3(.0) : vec3(.010,.012,.013)*L.d*2.+env(R,.02)*F*1.6*max(aoR,.5)+L.s*.35; }
  a=uKeep; }
 else if(m==15){ vec4 t=texture(uLeaf,vU); vec2 lt=fwidth(vU)*256.; t.a*=1.+max(0.,log2(max(max(lt.x,lt.y),1.)))*.09; if(uAC>.5){ cv=clamp((t.a-.45)/max(fwidth(t.a),1e-3)+.5,0.,1.); if(cv<.02) discard; } else if(t.a<.45) discard; float r=h1(vec2(sd,1.7)); vec3 lc=t.rgb*t.rgb*mix(vec3(.55,.75,.40),vec3(1.5,1.,.42),r*r); if(dot(N,V)<0.) N=normalize(N+V*.6); Dy L=dyn(vW,N,V,.32); c=lc*(L.d*1.6+lm(vW.xy,4.5)*.35)+L.s*.10*vec3(1.,.9,.7)+lc*lm(vW.xy,3.)*.22; }
 else if(m==14){ vec3 n=normalize(vec3(texture(uNoise,vW.xy*1.3).rg-.5,.6)); vec3 g=mix(vec3(.045,.075,.028),vec3(.11,.14,.05),texture(uNoise,vW.xy*.9).b); g*=.6+.8*texture(uNoise,vW.xy*.07).r; c=g*(lm(vW.xy,0.)+head(vW,n))*1.2; }
 else if(m==17){ vec3 R=reflect(-V,N); if(h1(gl_FragCoord.xy)>.35+.5*fres(abs(dot(N,V)),.1)) discard; c=env(R,.05)*.6+.01; }
 else { // 塗装・金属・木・樹皮
  bool met=m==8; vec3 bc=m==16?vec3(.05,.04,.032)*(.5+texture(uNoise,vec2(vU.x*2.,vU.y*.5)).r):uPal[b]; if(m==7&&b==40){ int k=int(vI.w+.5); bc=k==0?vec3(.35,.03,.025):k==1?vec3(.03,.09,.26):k==2?vec3(.50,.30,.03):k==3?vec3(.05,.22,.12):k==4?vec3(.014,.014,.016):vec3(.42,.43,.44); } float ro=met?.38:.42; vec3 nz=texture(uNoise,(vL.xy+vL.zx*.7)*.9).rgb; bc*=.72+.5*nz.r; if(ex==2) bc=mix(bc,vec3(.62,.58,.5),step(.5,fract(vU.x*1.1))); if(dot(N,V)<0.) N=-N; vec3 n=normalize(N+(nz-.5)*.10);
  #ifdef INST
  float ao=vC.r; Dy L=dyn(vW,n,V,ro); vec3 R=reflect(-V,n); float F=fres(max(dot(n,V),0.),.04); vec3 er=env(R,ro); if(b==36){ er=env(R,.05); ro=.1; } if(b==37){ bc=vec3(.018); er*=.5; } c=met? bc*(L.d*.5+er*1.5+L.s)*ao : (bc*L.d+er*F*.9+L.s*.06)*ao; if(b==38) c*=.1; if(m==7&&b!=30&&ex==1&&uKeep<.5) a=uKeep;
  #else
  vec3 R=reflect(-V,n); c=met? bc*(bk*.8+head(vW,n)+sky(vec3(R.xy,abs(R.z)))*.18) : bc*(bk*(.6+.4*dot(n,N))+head(vW,n)); c+=(N.z>.6?sky(R)*.05:vec3(0.));
  #endif
 }
#endif

#ifdef DENT
 if(uDoorB.x>.001&&m==18&&dot(normalize(vN),V)<-.02) c=vec3(.030,.027,.025)*(.25+dyn(vW,-normalize(vN),V,.9).d);
#endif
 c=fog(max(c,0.),vW,e); if(uMir>.5) c=min(c,vec3(24.)); o=vec4(c,cv<.999?cv:a>.5?1.:2.); }
`;
export const FS_GROUND = COMMON + LIGHT + `
in vec3 vW,vN,vL; in vec2 vU; in vec4 vC; flat in ivec4 vA; flat in vec4 vI; out vec4 o; uniform sampler2D uAsC,uAsN,uRef; uniform sampler2DArray uTC,uTN; uniform vec2 uRes; uniform float uRip,uRefOn;
vec2 ripple(vec2 p,float t){ vec2 g=vec2(0.); for(int k=0;k<2;k++){ float s=k==0?2.6:4.1; vec2 q=p*s+float(k)*7.3, i=floor(q), f=fract(q)-.5; float h=h1(i), ti=fract(t*(.9+h*.5)+h*7.); vec2 c=(vec2(h1(i+3.1),h1(i+9.7))-.5)*.5; vec2 d=f-c; float r=length(d); float w=sin((r-ti*.55)*46.)*smoothstep(.09,.0,abs(r-ti*.5))*(1.-ti)*(1.-ti); g+=d/max(r,.02)*w; } return g; }
float bar(float x,float a,float b){ float w=fwidth(x); return smoothstep(a-w,a+w,x)*smoothstep(b+w,b-w,x); }
void main(){ vec3 e=uEye; vec3 V=normalize(e-vW); float D=distance(e,vW); vec2 p=vW.xy; int m=vA.x; vec3 al; float ro, wet; vec3 n=vec3(0.,0.,1.); vec4 z=texture(uNoise,p*.021), z2=texture(uNoise,p*.13+.3); float pud=0.; vec3 L0=lm(p,0.);
 if(m==0){ // 車道
  vec2 r=mod(p+168.,84.)-42.; vec3 t=texture(uAsC,p/5.2).rgb; vec3 t2=texture(uAsC,p.yx/13.7+.31).rgb; al=t*t*.75*mix(.75,1.25,t2.g); vec3 tn=texture(uAsN,p/5.2).xyz*2.-1.; bool av=abs(r.x)<7.05, st=abs(r.y)<7.05; float mk=0., yl=0.;
  // 轍と油の跡
  float ac=av&&!st?abs(r.x):st&&!av?abs(r.y):9.; float ln=abs(mod(ac,3.5)-1.75); al*=mix(1.,.72,smoothstep(.55,.0,abs(ln-.78))*step(ac,7.)*.8); al*=mix(1.,.55,smoothstep(.45,.0,ln)*smoothstep(.45,.75,z2.r)*step(ac,7.));
  for(int k=0;k<2;k++){ vec2 q=k==0?r:r.yx; bool on=k==0?(av&&!st):(st&&!av); if(!on) continue; float sgn=k==0?1.:-1.; float al_=abs(q.y); mk=max(mk,bar(al_,8.2,11.2)*bar(fract((q.x+7.)/1.12)*1.12,.28,.84)*step(abs(q.x),6.6)); float sd=q.y>0.?-1.:1.; mk=max(mk,bar(al_,12.4,12.95)*bar(q.x*sd*sgn,.2,6.7)); yl=max(yl,(bar(q.x,-.17,-.07)+bar(q.x,.07,.17))*step(13.,al_)); float x=abs(abs(q.x)-3.5); mk=max(mk,smoothstep(.05+fwidth(x),.05-fwidth(x)*.2,x)*step(13.,al_)*max(step(al_,20.),step(mod(al_-23.,9.),3.))); }
  float wear=smoothstep(.30,.52,z2.g*.6+t.r*.7); mk*=wear; yl*=wear; al=mix(al,vec3(.50,.49,.45),mk*.85); al=mix(al,vec3(.42,.25,.035),yl*.85); 
  float seal=smoothstep(.012,.004,abs(texture(uNoise,p*.045).b-.5))*step(.5,z.g); al*=1.-.55*seal;
  float edge=max(smoothstep(5.6,6.9,av?abs(r.x):0.)*step(7.05,abs(r.y)),smoothstep(5.6,6.9,st?abs(r.y):0.)*step(7.05,abs(r.x))); wet=clamp(z.r*1.1+z2.r*.35-.12+edge*.30,0.,1.); pud=smoothstep(.70,.77,wet)*uWet; wet=smoothstep(.2,.62,wet)*uWet; ro=mix(.52,.22,wet); n=normalize(vec3(tn.xy*mix(1.,.45,wet)*(1.-pud)*smoothstep(60.,8.,D),1.)); }
 else if(m==1){ // 歩道
  vec2 g=p/1.52; vec2 f=abs(fract(g)-.5); vec2 w=fwidth(g); float j=max(smoothstep(.488-w.x,.492+w.x,f.x),smoothstep(.488-w.y,.492+w.y,f.y)); float hh=h1(floor(g)); vec3 t=texture(uTC,vec3(p*.33,2.)).rgb; al=t*t*mix(.55,.85,hh)*vec3(1.,.97,.92)*.62; float gum=smoothstep(.70,.74,texture(uNoise,p*.9).b)*.5; al*=1.-gum*.6; al*=1.-.75*j*smoothstep(50.,10.,D); if(vA.y==1){ al*=.6; } wet=clamp(z.g*.9+z2.g*.5-.12,0.,1.); pud=smoothstep(.72,.78,wet)*uWet; wet=smoothstep(.2,.62,wet)*uWet; ro=mix(.5,.20,wet); vec3 tn=texture(uTN,vec3(p*.33,2.)).xyz*2.-1.; n=normalize(vec3(tn.xy*.5*(1.-pud)+(z2.rg-.5)*.06*(1.-pud),1.)); }
 else if(m==2){ float s=fract(vU.x/2.4); float w=fwidth(vU.x/2.4); al=vec3(.16,.155,.145)*(.7+.5*z2.r)*(1.-.7*smoothstep(w,0.,min(s,1.-s))); if(texture(uNoise,p*.011).b>.60) al=mix(al,vec3(.30,.02,.015),.7*step(.3,z2.g)); wet=.6; ro=.3; n=normalize(vN); if(n.z<.5) L0=lm(p+n.xy*.5,1.)*.8; }
 else { al=vec3(.002,.004,.006); float t=uT*.5; vec2 q=p*.06; n=normalize(vec3((texture(uNoise,q+t*.02).rg+texture(uNoise,q*2.3-t*.03).rg+texture(uNoise,q*6.1+vec2(t*.05,-t*.03)).rg-1.5)*.16*smoothstep(500.,20.,D),1.)); wet=1.; ro=.08; pud=1.; L0=vec3(.02); }
 if(uRip>.5&&uDrop>.05&&D<22.&&m<2){ vec2 g=ripple(p,uT); n=normalize(n+vec3(g*uDrop*mix(.10,.42,pud)*smoothstep(22.,8.,D),0.)); }
 if(m<3) for(int i=0;i<2;i++){ if(uLamp[i].w<=0.) continue; vec3 l=uLamp[i].xyz-vW; float d2=dot(l,l); vec3 Lc=vec3(1.,.63,.32)*uLamp[i].w/(1.+d2*.045)*l.z*inversesqrt(d2)*.5; float sh=shL(i,vW+vec3(0.,0.,.01)); L0*=1.-(1.-sh)*clamp(Lc/(L0+.02),0.,.80); }
 vec3 E=L0+head(vW,n)*1.2; al*=mix(1.,.50,wet); vec3 c=al*E;
 // 映り込み：濡れているほど鮮明、乾いた所は縦に長くぼける
 float nv=max(dot(vec3(0.,0.,1.),V),0.02); float F=fres(nv,.045); vec3 R=reflect(-V,n); R.z=abs(R.z);
 vec3 rf=vec3(0.); if(uRefOn>.5){ vec2 s=gl_FragCoord.xy/uRes; float px=min(1.,6./D); vec2 of=n.xy*vec2(.9,1.)*mix(.05,.085,1.-pud)*(m==13?2.6:1.); of=vec2(dot(of,vec2(viewMatrix[0][0],viewMatrix[1][0])),dot(of,normalize(vec2(-V.x,-V.y)))*1.4); float bl=mix(4.4,.6,wet); bl=mix(bl,0.,pud); float sp=mix(.085,.018,wet)*(1.-pud)*(.35+nv*1.4); float j=h1(gl_FragCoord.xy+fract(uT)*61.)-.5; float ws=0.; for(int i=0;i<6;i++){ float k=(float(i)+j+.5)/6.*2.-1.; float w=1.-abs(k)*.75; vec2 q=s+of+vec2(k*sp*.10,k*sp); rf+=min(textureLod(uRef,q,bl).rgb,vec3(14.))*w; ws+=w; } rf/=ws; } else rf=sky(R)*.5+lm(p+R.xy*6.,4.)*.12;
 float k=mix(.38,1.35,wet)*(m==2?.5:1.); c+=rf*F*mix(k,1.6,pud)*(m==1?.85:1.); if(pud>0.&&m!=13) c*=mix(1.,.93,pud);
 // 街灯のきらめき
 for(int i=0;i<6;i++){ if(uLamp[i].w<=0.) continue; vec3 l=uLamp[i].xyz-vW; float d2=dot(l,l); l*=inversesqrt(d2); vec3 h=normalize(l+V); float a=ro*ro+.01; float nh=max(dot(n,h),0.); float q=nh*nh*(a*a-1.)+1.; c+=vec3(1.,.63,.32)*uLamp[i].w*min(a*a/(PI*q*q),30.)*.035/(1.+d2*.03)*(1.-pud*.6); }
 c=fog(max(c,0.),vW,e); o=vec4(c,1.); }
`;
export const VS_Q = `precision highp float; in vec3 position; out vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export const FS_SKY = COMMON + LIGHT + `in vec2 v; out vec4 o; uniform mat4 uIVP; void main(){ vec4 a=uIVP*vec4(v*2.-1.,1.,1.); vec3 d=normalize(a.xyz/a.w-uEye); if(uMir>.5) d.z=-d.z; vec3 c=sky(vec3(d.xy,max(d.z,0.)))*.62; float g=exp(-max(d.z,0.)*7.); c+=vec3(.035,.026,.034)*g; c+=uDawn*vec3(9.,5.6,2.6)*smoothstep(.99955,.99975,dot(d,SUN)); if(uMoon>0.){ float q=smoothstep(.99975,.99982,dot(d,MOON)); vec2 mq=(d.xz-MOON.xz)*26.; c=mix(c,vec3(1.15,1.2,1.16)*(.45+.75*texture(uNoise,mq*.35+.2).b),q*uMoon); } if(d.z<0.) c*=.6; if(uFog>.008) c=mix(c,fog(c,uEye+vec3(d.xy,abs(d.z))*170.,uEye),smoothstep(.008,.016,uFog)); o=vec4(c,1.); }`;
// ---- 仕上げ
export const FS_DOWN = `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 q){ vec3 c=min(textureLod(t,v+q*px,0.).rgb,vec3(40.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.55,2.2,l); } return c; } void main(){ vec3 c=s(vec2(0.))*.125; c+=(s(vec2(-2.,2.))+s(vec2(2.,2.))+s(vec2(-2.,-2.))+s(vec2(2.,-2.)))*.03125; c+=(s(vec2(0.,2.))+s(vec2(0.,-2.))+s(vec2(2.,0.))+s(vec2(-2.,0.)))*.0625; c+=(s(vec2(-1.,1.))+s(vec2(1.,1.))+s(vec2(-1.,-1.))+s(vec2(1.,-1.)))*.125; o=vec4(c,1.); }`;
export const FS_UP = `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t,b; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); for(int i=-1;i<2;i++)for(int j=-1;j<2;j++) c+=texture(t,v+vec2(i,j)*px).rgb*(2.-abs(float(i)))*(2.-abs(float(j))); o=vec4(texture(b,v).rgb+c/16.*k,1.); }`;
export const FS_POST = `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t,b,d; uniform mat4 uIVP,uPVP; uniform float uT,uMB,uShake,uFlash,uSat; uniform vec2 px; uniform float uAsp;
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
vec3 agx(vec3 c){ const mat3 M=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); c=M*max(c,vec3(1e-10)); c=clamp((log2(c)+12.47393)/(4.026069+12.47393),0.,1.); vec3 x2=c*c,x4=x2*x2; c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232; float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(1.34)); c=l>0.?mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.18*uSat):c; const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); return max(I*c,0.); }
void main(){ vec2 u=v; vec4 c0=texture(t,u); vec3 c=c0.rgb; 
 if(uMB>.001&&c0.a<1.5){ float z=texture(d,u).r; vec4 w=uIVP*vec4(vec3(u,z)*2.-1.,1.); w/=w.w; vec4 q=uPVP*w; vec2 vel=(u-(q.xy/q.w*.5+.5))*uMB; float l=length(vel); if(q.w>0.&&l>.0004){ vel*=min(1.,.045/l); float j=h(gl_FragCoord.xy)-.5; float s=1.; for(int i=0;i<8;i++){ vec4 k=texture(t,u+vel*((float(i)+j+.5)/8.-.5)); float g=step(k.a,1.5); c+=min(k.rgb,vec3(30.))*g; s+=g; } c/=s; } }
 vec2 cc=v-.5; float r2=dot(cc*vec2(uAsp,1.),cc*vec2(uAsp,1.)); c+=texture(b,u).rgb*.20; c*=mix(1.,.55,smoothstep(.12,1.05,r2)); c*=1.72; c=agx(c); 
 c=mix(c,c*vec3(.94,1.,1.06),1.-smoothstep(0.,.45,c.g)); c=mix(c,c*vec3(1.05,1.,.95),smoothstep(.35,.9,c.g)); c=pow(max(c,0.),vec3(1.0)); c+=(h(gl_FragCoord.xy+fract(uT)*113.)-.5)*.026; c=mix(c,vec3(1.,.96,.9),uFlash); o=vec4(c,1.); }`;

// 影の絵を作る（光から見た奥行きだけ）
export const VS_DEP=VS.replace('gl_Position=projectionMatrix*(viewMatrix*vec4(r,1.));','gl_Position=projectionMatrix*(viewMatrix*vec4(p,1.));');
export const FS_DEP=COMMON+`in vec3 vW,vN,vL; in vec2 vU; in vec4 vC; flat in ivec4 vA; flat in vec4 vI; uniform sampler2D uLeaf,uAlp; out vec4 o; void main(){
#ifdef SKIN
 if((vA.y==3||vA.y==5)&&texture(uAlp,vU).r<.42) discard;
#else
 if(vA.x==15&&texture(uLeaf,vU).a<.45) discard; if(vA.x==17||vA.x==0) discard;
#endif
 o=vec4(1.); }`;
