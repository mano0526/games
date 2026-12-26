// 仕上げ：遮蔽・映りこみ・ぶれ取り・にじみ・被写界深度・色
const H=`precision highp float;in vec2 v;uniform sampler2D tD;uniform mat4 uIP,uIV,uPr,uVi;uniform vec2 uPx;
float lz(vec2 u){float z=texture(tD,u).r*2.-1.;return -uIP[3][2]/(uIP[2][3]*z+uIP[3][3]);}
vec3 vp(vec2 u){float z=texture(tD,u).r;vec4 p=uIP*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
`;
const F=`uniform float uFr;float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(uFr,64.),vec2(.06711056,.00583715))));}
vec3 uoct(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);float t=max(-n.y,0.);n.x+=n.x>=0.?-t:t;n.z+=n.z>=0.?-t:t;return normalize(n);}\n`;
export const AO=H+F+`uniform float uAr;out vec4 o;
void main(){float d=texture(tD,v).r;if(d>=1.){o=vec4(1.);return;}vec3 P=vp(v);vec2 ex=vec2(uPx.x,0.),ey=vec2(0.,uPx.y);vec3 a1=vp(v+ex)-P,a2=P-vp(v-ex),b1=vp(v+ey)-P,b2=P-vp(v-ey);vec3 N=normalize(cross(abs(a1.z)<abs(a2.z)?a1:a2,abs(b1.z)<abs(b2.z)?b1:b2));vec3 V=normalize(-P);float j=ign(gl_FragCoord.xy),j2=ign(gl_FragCoord.xy+31.);float R=clamp(-P.z*.16,.05,.40);float rp=min(R*uPr[1][1]*.5/-P.z,.22);float vis=0.;
 for(int s=0;s<2;s++){float ph=(float(s)+j)*1.5707963;vec2 dir=vec2(cos(ph),sin(ph));vec3 dv=vec3(dir,0.);vec3 ax=normalize(cross(dv,V));vec3 pn=N-ax*dot(N,ax);float pl=length(pn);vec3 od=dv-V*dot(dv,V);float sg=sign(dot(od,pn));float cn=clamp(dot(pn,V)/max(pl,1e-4),-1.,1.);float n=sg*acos(cn);
  for(int e=0;e<2;e++){float sd=float(e)*2.-1.;float hc=-1.;for(int k=0;k<5;k++){float t=(float(k)+j2)/5.;t=t*t+.01;vec2 u=v+dir*sd*t*rp*vec2(uPx.x/uPx.y,1.);vec3 q=vp(u)-P;float l=length(q);float c=dot(q/max(l,1e-4),V);hc=max(hc,mix(-1.,c,clamp(1.6-l/R*1.3,0.,1.)));}
   float h=n+clamp(sd*acos(hc)-n,-1.5707963,1.5707963);vis+=pl*(cn+2.*h*sin(n)-cos(2.*h-n))*.25;}}
 o=vec4(clamp(vis*.5,0.,1.),0.,0.,1.);}`;
export const AOB=H+`uniform sampler2D tA;out vec4 o;void main(){float z=lz(v);float s=0.,w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 u=v+(vec2(x,y)-.5)*uPx;float k=exp(-abs(lz(u)-z)*30./(.3+z*.4));s+=texture(tA,u).r*k;w+=k;}o=vec4(s/w,0.,0.,1.);}`;
// 陰＋煙った空気（吊り灯の 光の柱）
export const COMP=H+F+`uniform sampler2D tCo,tAo;uniform highp sampler3D tN3;uniform vec2 uPh;uniform float uOn,uT,uHz;uniform vec3 uCam,uPen,uPc,uAir;out vec4 o;float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
void main(){vec4 c=texture(tCo,v);float z=texture(tD,v).r;float gz=lz(v);if(uOn>.5&&z<1.){float ao=0.,w=0.;vec2 b=v/uPh-.5,f=fract(b);b=(floor(b)+.5)*uPh;for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1);vec2 u=b+q*uPh;float k=abs((1.-q.x-f.x)*(1.-q.y-f.y))/(.01+abs(lz(u)-gz)/gz)+1e-5;ao+=texture(tAo,u).r*k;w+=k;}ao/=w;float l=lum(c.rgb);c.rgb*=mix(vec3(ao)*vec3(1.,.97,.95)+(1.-ao)*vec3(.03,.01,0.),vec3(1.),clamp(l*.35,0.,.6)+.12);}
 if(uHz>0.){vec4 p=uIP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(mat3(uIV)*(p.xyz/p.w));vec3 fw=-vec3(uIV[2]);float m=min(gz/max(dot(d,fw),.1),7.5);float j=ign(gl_FragCoord.xy);vec3 s=vec3(0.);float tr=1.;const int N=14;for(int i=0;i<N;i++){float t=m*(float(i)+j)/float(N);vec3 P=uCam+d*t;vec3 L=uPen-P;float r2=dot(L,L);float ca=L.y/sqrt(r2);float cone=smoothstep(.50,.86,ca);vec3 q=P*.62+vec3(uT*.012,-uT*.018,uT*.008);float n=texture(tN3,q).r*.65+texture(tN3,q*2.7+.3).r*.35;n=smoothstep(.34,.78,n);float de=(.12+1.9*n*n)*uHz*smoothstep(3.1,2.2,P.y+.4);float a=de*m/float(N)*.014;vec3 li=uPc*cone/(r2*3.2+.35)*step(P.y,uPen.y-.05)*1.15+uAir*.10;s+=tr*a*li;tr*=1.-a*.8;}c.rgb=c.rgb*tr+s;}
 o=vec4(max(c.rgb,0.),1.);}`;
export const TAA=H+`uniform sampler2D tCo,tHi;uniform mat4 uPV,uIVP;uniform float uRe,uDy;out vec4 o;
vec3 y(vec3 c){return vec3(.25*c.r+.5*c.g+.25*c.b,.5*c.r-.5*c.b,-.25*c.r+.5*c.g-.25*c.b);}vec3 iy(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 it(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),1e-3);}
vec4 cr(sampler2D t,vec2 u){vec2 s=1./uPx;vec2 p=u*s;vec2 c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);vec2 w=w1+w2,o=w2/w;vec2 a=(c-1.)*uPx,b=(c+o)*uPx,e=(c+2.)*uPx;return (texture(t,vec2(b.x,a.y))*w.x*w0.y+texture(t,vec2(a.x,b.y))*w0.x*w.y+texture(t,b)*w.x*w.y+texture(t,vec2(e.x,b.y))*w3.x*w.y+texture(t,vec2(b.x,e.y))*w.x*w3.y)/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);}
void main(){vec2 bu=v;float bd=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 u=v+vec2(i,j)*uPx;float d=texture(tD,u).r;if(d<bd){bd=d;bu=u;}}
 vec4 c0=texture(tCo,v);vec3 m1=vec3(0.),m2=vec3(0.),mn=vec3(9.),mx=vec3(-9.);float da=1.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec4 t=texture(tCo,v+vec2(i,j)*uPx);da=min(da,t.a);vec3 c=y(tm(max(t.rgb,0.)));m1+=c;m2+=c*c;mn=min(mn,c);mx=max(mx,c);}m1/=9.;vec3 s=sqrt(max(m2/9.-m1*m1,0.));
 vec4 q=uIVP*vec4(bu*2.-1.,bd*2.-1.,1.);q/=q.w;vec4 p=uPV*q;vec2 pu=v+(p.xy/p.w*.5+.5)-bu;
 vec3 c=y(tm(max(c0.rgb,0.)));if(uRe>.5||any(lessThan(pu,vec2(0.)))||any(greaterThan(pu,vec2(1.)))){o=vec4(max(c0.rgb,0.),1.);return;}
 vec3 h=y(tm(max(cr(tHi,pu).rgb,0.)));float mv=length((pu-v)/uPx);vec3 g=s*mix(1.35,.95,clamp(mv*.1,0.,1.));vec3 lo=max(mn,m1-g),hi=min(mx,m1+g);vec3 hc=clamp(h,lo,hi);float k=mix(.09,.2,clamp(mv*.03,0.,1.));k=mix(k,.35,clamp(length(h-hc)*3.,0.,1.)*.6);k=max(k,(1.-clamp(da,0.,1.))*uDy*smoothstep(.02,.14,length(h-c)));o=vec4(max(it(iy(mix(hc,c,k))),0.),1.);}`;
export const DOWN=`precision highp float;in vec2 v;uniform sampler2D tCo;uniform vec2 uPx;uniform float uF;out vec4 o;vec3 s(vec2 d){vec3 c=min(texture(tCo,v+d*uPx).rgb,vec3(60.));return uF>.5?c/(1.+dot(c,vec3(.3))*.25):c;}void main(){vec3 a=s(vec2(0.))*.125;a+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125;a+=(s(vec2(0,-2))+s(vec2(0,2))+s(vec2(-2,0))+s(vec2(2,0)))*.0625;a+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125;o=vec4(a,1.);}`;
export const UP=`precision highp float;in vec2 v;uniform sampler2D tCo,tB;uniform vec2 uPx;uniform float uF;out vec4 o;void main(){vec3 a=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)a+=texture(tCo,v+vec2(i,j)*uPx).rgb*float((2-abs(i))*(2-abs(j)));o=vec4(texture(tB,v).rgb+a/16.*uF,1.);}`;
// 被写界深度：手元を 見つめた時だけ 奥が ぼける
export const DOF=H+F+`uniform sampler2D tCo;uniform vec3 uFo;/* 距離,強さ,最大 */out vec4 o;float coc(vec2 u){float z=lz(u);return clamp((1./uFo.x-1./z)*uFo.y,0.,uFo.z);}
void main(){float c0=coc(v);vec3 s=texture(tCo,v).rgb;float w=1.;float a=ign(gl_FragCoord.xy)*6.2831;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.);vec2 u=v+vec2(cos(a),sin(a))*r*uFo.z*vec2(uPx.x/uPx.y,1.);a+=2.39996;float c=coc(u);float k=smoothstep(r*uFo.z-.0008,r*uFo.z+.0008,c<c0-.001?abs(c):max(abs(c0),0.)>abs(c)?min(abs(c0),abs(c)+.0):abs(c0));s+=min(texture(tCo,u).rgb,vec3(14.))*k;w+=k;}o=vec4(s/w,1.);}`;
export const FIN=H+`uniform sampler2D tCo,tBl;uniform mat4 uPV,uIVP;uniform float uT,uFr,uMb,uEx,uSat,uFade,uWarm,uShp;out vec4 o;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 agx(vec3 c){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);c=max(A*c,1e-9);c=clamp((log2(c)+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
 float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.17,1.16,1.14));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.16*uSat);c+=vec3(-.012,.001,.014)*(1.-smoothstep(0.,.42,l));c*=mix(vec3(1.),vec3(1.035,1.,.95),smoothstep(.35,.9,l)*uWarm);
 const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);c=clamp(B*c,0.,1.);c=max(c-.028,0.)/.972;return mix(c,c*c*(3.-2.*c),.38);}
vec3 g(vec2 u){return texture(tCo,u).rgb;}
void main(){vec2 u=v;vec2 c=v-.5;float r2=dot(c,c);vec3 a;float z=texture(tD,u).r;vec2 mv=vec2(0.);if(uMb>0.){vec4 q=uIVP*vec4(u*2.-1.,z*2.-1.,1.);q/=q.w;vec4 p=uPV*q;mv=(u-(p.xy/p.w*.5+.5))*uMb;float l=length(mv);mv*=min(1.,.018/max(l,1e-5));}
 if(length(mv/uPx)>1.2){a=vec3(0.);float j=h12(gl_FragCoord.xy+uFr);for(int i=0;i<7;i++)a+=g(u+mv*((float(i)+j)/7.-.5));a/=7.;}
 else{a=g(u);vec3 b=g(u+vec2(uPx.x,0.)),d=g(u-vec2(uPx.x,0.)),e=g(u+vec2(0.,uPx.y)),f=g(u-vec2(0.,uPx.y));vec3 mn=min(a,min(min(b,d),min(e,f))),mx=max(a,max(max(b,d),max(e,f)));vec3 k=sqrt(clamp(min(mn,4.-min(mx,4.))/max(mx,1e-3),0.,1.))*-(.10+.08*uShp);a=clamp((a+(b+d+e+f)*k)/(1.+4.*k),mn,mx);}
 vec2 ca=c*r2*.006;a.r=mix(a.r,g(u-ca).r,.7);a.b=mix(a.b,g(u+ca).b,.7);
 vec3 bl=texture(tBl,u).rgb;a=mix(a,bl*.22,.10);a+=bl*vec3(.012,.0095,.0075);a*=uEx;a*=1.-r2*.55;a=agx(a);float gr=h12(gl_FragCoord.xy+fract(uT*7.13)*311.)-.5;a+=gr*.022*(1.-a*.7);a*=uFade;o=vec4(a,1.);}`;
