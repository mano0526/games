// 空・立体の雲・まわりの景色の写りこみ
import {T,V3,R,U,COMMON,DEPTH,uDz,pass,blit,rt,gz,tex,clamp,HF} from './core.js';
const ATM=/*glsl*/`
const float RG=6360e3,RA=6460e3;uniform vec3 uMie;
vec3 bR=vec3(5.8,13.5,33.1)*1e-6,bO=vec3(.65,1.88,.085)*1e-6;
vec2 rs(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;if(q<0.)return vec2(1e9,-1e9);q=sqrt(q);return vec2(-b-q,-b+q);}
vec3 dens(float h){return vec3(exp(-h/8000.),exp(-h/1300.)*uMie.x,max(0.,1.-abs(h-25000.)/15000.));}
vec3 ext(vec3 q){return bR*q.x+vec3(4.4e-6)*q.y+bO*q.z;}
vec3 Tsun(vec3 p,vec3 s){float t=rs(p,s,RA).y;vec2 g=rs(p,s,RG);float k=smoothstep(-6e4,3e4,0.);vec3 o=vec3(0);float dt=t/16.;for(int i=0;i<16;i++){vec3 q=p+s*dt*(float(i)+.5);o+=ext(dens(max(0.,length(q)-RG)))*dt;}float mu=dot(normalize(p),s);return exp(-o)*smoothstep(-.08,.02,mu);}
vec3 atmos(vec3 d,vec3 s,float h){vec3 o=vec3(0,RG+h,0);float t=rs(o,d,RA).y;vec2 g=rs(o,d,RG-50.);bool hit=g.x>0.&&g.x<1e8;if(hit)t=g.x;
 float mu=dot(d,s);float pR=.0596831*(1.+mu*mu);float gg=.80;float pM=.1193662*((1.-gg*gg)*(1.+mu*mu))/((2.+gg*gg)*pow(1.+gg*gg-2.*gg*mu,1.5));
 vec3 L=vec3(0),tr=vec3(1);float pt=0.;const int N=36;for(int i=0;i<N;i++){float f=(float(i)+1.)/float(N);float nt=t*f*f;float dt=nt-pt;vec3 p=o+d*(pt+dt*.5);pt=nt;float hh=max(0.,length(p)-RG);vec3 q=dens(hh);vec3 e=ext(q);vec3 ts=Tsun(p,s);vec3 up=normalize(p);
  vec3 ms=pow(ts,vec3(.45))*(.055+.05*sat(dot(up,s)*3.+.3));
  vec3 S=ts*(bR*q.x*pR+4e-6*q.y*pM)+ms*(bR*q.x+4e-6*q.y)*uMie.y;vec3 st=exp(-e*dt);L+=tr*S*(1.-st)/max(e,vec3(1e-12));tr*=st;}
 if(hit)L+=tr*uGnd*.6;return L*uMie.z;}`;
const CLOUD=/*glsl*/`
uniform vec2 uSteps;uniform vec3 uSkyTop;
float dn(vec3 p,bool hi,float ld,out float hh){float y=p.y;hh=(y-uCl.x)/(uCl.y-uCl.x);if(hh<=0.||hh>=1.)return 0.;vec2 xz=p.xz+uCl2.xy;float c=cloudCover(xz);if(c<.02)return 0.;
 float top=mix(.28,1.,c);float g=sat(hh/.10)*sat((top-hh)/(.35*top));vec3 q=vec3(xz.x,y*1.5,xz.y);float b=textureLod(tB,q/4600.,ld).r*.46+textureLod(tB,q.zxy/1750.+.3,ld).r*.38+textureLod(tB,q/9900.+.6,ld).r*.16;b=sat((b-.10)*1.32);
 float d=sat(remap(b*g,1.-c*.92,1.,0.,1.))*(.35+.65*c);if(d<=0.)return 0.;if(hi){float e=textureLod(tD,(q+vec3(uTime*6.,-uTime*3.,0))/980.,ld).r*.6+textureLod(tD,q.yzx/290.,ld).r*.4;e=mix(1.-e,e,sat(hh*4.));d=sat(remap(d,e*uCl2.z*(1.-d*.6),1.,0.,1.));}
 return d*(.45+1.1*hh);}
float hg(float m,float g){return (1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*m,1.5));}
vec4 clouds(vec3 o,vec3 d,float tmax,float dit,out float dist,out float shaft){
 float t0,t1;dist=1e5;float R2=2.*6371000.;
 // 地球の丸みで 遠い雲は 地平線へ しずむ
 float hy=o.y;float a=(uCl.x-hy),b=(uCl.y-hy);
 float dy=d.y+1e-5;
 if(hy<uCl.x){if(dy<-.002){t0=1.;t1=0.;}else{float k=dy*R2;t0=(-k+sqrt(k*k+4.*R2*a))*.5;t1=(-k+sqrt(k*k+4.*R2*b))*.5;}}
 else if(hy>uCl.y){if(dy>0.){t0=1.;t1=0.;}else{float k=-dy*R2;float q=k*k-4.*R2*(-b);if(q<0.){t0=1.;t1=0.;}else{t0=(k-sqrt(q))*.5;float q2=k*k-4.*R2*(-a);t1=q2>0.?(k-sqrt(q2))*.5:(k+sqrt(q))*.5;}}}
 else{t0=0.;if(dy>=0.){float k=dy*R2;t1=(-k+sqrt(k*k+4.*R2*b))*.5;}else{float k=-dy*R2;float q2=k*k-4.*R2*(-a);t1=q2>0.?(k-sqrt(q2))*.5:4e4;}}
 t0=max(t0,0.);t1=min(min(t1,tmax),uSteps.y);float sum=0.,ws=0.;vec3 L=vec3(0);float tr=1.;float mu=dot(d,uSun);
 float p0=mix(hg(mu,.82),hg(mu,-.25),.28)+.04,p1=mix(hg(mu,.42),hg(mu,-.12),.35),p2=.0796;
 vec3 amb=uAmb;float e=uCl.w;
 if(t1>t0){float n=uSteps.x;float len=t1-t0;float t=t0;float base=max(len/n,28.);float st=base;t+=st*dit;int emp=0;
  for(int i=0;i<160;i++){if(t>=t1||tr<.012||float(i)>n*1.7)break;st=max(base*.55,.011*t+22.);st=min(st,base*2.2);if(emp>3)st*=1.9;
   vec3 p=o+d*t;p.y+=t*t/R2;float h;float ld=clamp(log2(t/7000.),0.,3.);float dd=dn(p,t<26000.,ld,h);
   if(dd>.003){emp=0;float od=0.;float ls=70.;vec3 lp=p;for(int j=0;j<5;j++){lp+=uSun*ls;float q;od+=dn(lp,j<1&&t<9000.,ld+float(j)*.5,q)*ls;ls*=1.75;}
    od*=e;float pw=1.-exp(-dd*e*220.);vec3 S=uSunCol*(exp(-od)*p0*mix(.55,1.,pw)+.52*exp(-od*.28)*p1+.30*exp(-od*.07)*p2)*2.6;
    S+=mix(uGnd*.55+amb*.22,amb*1.05,sat(h*1.15))*mix(.75,1.,pw);
    float k=exp(-dd*e*st);float w=tr*(1.-k);L+=S*w;sum+=w*t;ws+=w;tr*=k;}
   else emp++;t+=st;}}
 if(ws>0.)dist=sum/ws;
 shaft=1.;return vec4(L,tr);}
vec3 cirrus(vec3 o,vec3 d,vec3 c){if(d.y<.015||uCirrus<=0.)return c;float t=(9500.-o.y)/d.y;vec2 q=(o.xz+d.xz*t+uCl2.xy*3.)/90000.;float a=textureLod(tW,q,0.).b*.75+textureLod(tW,q*3.7+.2,0.).b*.4;a=smoothstep(.22,.85,a)*uCirrus*smoothstep(.015,.14,d.y);float m=dot(d,uSun);vec3 k=uSunCol*(.10+.9*pow(sat(m),12.)*.6)+uAmb*.8;return mix(c,k,a*.62);}
`;
export {CLOUD};
export const Sky={U:{uMie:{value:new V3(1,1,20)},uSteps:{value:new T.Vector2(56,70000)},uSkyTop:{value:new V3()}},E:20,
 async load(){const b=await gz('tex/cloud.bin');const mk=(a,n)=>{const t=new T.Data3DTexture(a,n,n,n);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t};
  U.tB.value=mk(b.subarray(0,128**3),128);U.tD.value=mk(b.subarray(128**3),64);U.tW.value=await tex('tex/weather.webp');
  const all={...U,...this.U};this.lut=rt(512,256,{wrapS:T.RepeatWrapping});
  this.mLut=pass(COMMON+ATM+'uniform float uH;out vec4 o;void main(){float v=vUv.y*2.-1.;float e=sign(v)*v*v*PI*.5;float a=(vUv.x-.5)*2.*PI;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));o=vec4(atmos(d,uSun,uH),1.);}',{...all,uH:{value:900}});
  this.pano=rt(2048,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping});
  this.mPano=pass(COMMON+CLOUD+`uniform vec3 uPo;out vec4 o;void main(){float a=(vUv.x-.5)*2.*PI,e=(vUv.y-.5)*PI;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));vec3 c=skyLut(d);c=cirrus(uPo,d,c);float ds,sh;vec4 k=clouds(uPo,d,1e9,.5,ds,sh);
   float f=1.-exp(-fogTau(uPo,d,min(ds,1e5)));vec3 fc=skyLut(normalize(vec3(d.x,max(abs(d.y)*.5,.012),d.z)));k.rgb=mix(k.rgb,fc*(1.-k.a),f);c=c*k.a+k.rgb;if(d.y<0.)c=mix(c,mix(fc,uGnd,sat(-d.y*3.)),sat(-d.y*30.)*k.a);
   c+=uSunCol*pow(sat(dot(d,uSun)),2600.)*30.*k.a;o=vec4(min(c,vec3(400.)),1.);}`,{...all,uPo:{value:new V3(0,600,0)}});
  this.lin=null},
 // 太陽と空の明るさを JS でも 計算（光の強さ合わせ）
 sunT(el,mie){const RG=6360e3,RA=6460e3,s=Math.sin(el);let r=RG+900;const t=-r*s+Math.sqrt(r*r*s*s-r*r+RA*RA);const o=[0,0,0],n=60;for(let i=0;i<n;i++){const q=t*(i+.5)/n,h=Math.sqrt(r*r+q*q+2*r*q*s)-RG;const a=Math.exp(-h/8000),m=Math.exp(-h/1300)*mie,z=Math.max(0,1-Math.abs(h-25000)/15000);[5.8,13.5,33.1].forEach((b,k)=>{o[k]+=(b*a+4.4*m+[.65,1.88,.085][k]*z)*1e-6*t/n})}return o.map(x=>Math.exp(-x))},
 set(c){ // c:{az,el,mie,ms,exp,cloud:[h0,h1,cov,den],erode,cirrus,fog:[dens,H,base],gnd:[r,g,b]}
  const a=c.az*Math.PI/180,e=c.el*Math.PI/180;U.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
  const t=this.sunT(e,c.mie??1);const E=this.E;U.uSunCol.value.set(t[0]*E,t[1]*E,t[2]*E).multiplyScalar(c.sun??1);
  this.U.uMie.value.set(c.mie??1,c.ms??1,E);U.uCl.value.set(...c.cloud);U.uCl2.value.set(0,0,c.erode??.4,c.shadow??1);U.uCirrus.value=c.cirrus??.4;U.uFog.value.set(c.fog[0],c.fog[1],c.fog[2]??0,1);
  const g=c.gnd??[.05,.06,.07];U.uGnd.value.set(0,0,0);U.tSky.value=this.lut.texture;blit(this.mLut,this.lut);
  // 空から来る光の平均
  const px=new Uint16Array(512*256*4);R.r.readRenderTargetPixels(this.lut,0,0,512,256,px);const A=[0,0,0];let w=0;const f=T.DataUtils.fromHalfFloat;
  for(let y=130;y<256;y+=4){const v=y/255*2-1,el=v*v*Math.PI/2,k=Math.sin(el)*Math.cos(el)*v;for(let x=0;x<512;x+=8){const i=(y*512+x)*4;for(let j=0;j<3;j++)A[j]+=f(px[i+j])*k;w+=k}}
  U.uAmb.value.set(A[0]/w,A[1]/w,A[2]/w).multiplyScalar(c.amb??1);const s=U.uSunCol.value,q=U.uAmb.value;U.uGnd.value.set(g[0]*(s.x*Math.sin(e)/Math.PI+q.x),g[1]*(s.y*Math.sin(e)/Math.PI+q.y),g[2]*(s.z*Math.sin(e)/Math.PI+q.z));
  blit(this.mLut,this.lut)},
 env(y=600){const s=this.U.uSteps.value,b=s.x;s.x=64;this.mPano.uniforms.uPo.value.set(0,y,0);blit(this.mPano,this.pano);s.x=b;
  this.pano.texture.mapping=T.EquirectangularReflectionMapping;const g=new T.PMREMGenerator(R.r);this.pm?.dispose();
  // PMREM は 絵の向きが 逆（x）なので 専用の絵を わたす
  const f=rt(1024,512,{wrapS:T.RepeatWrapping});this.mFlip??=pass('uniform sampler2D t;out vec4 o;void main(){vec2 u=vUv;float a=(u.x-.5)*6.2831853,e=(u.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));o=vec4(min(textureLod(t,vec2(atan(d.x,-d.z)/6.2831853+.5,u.y),1.).rgb,vec3(60.)),1.);}',{t:{value:null}});this.mFlip.uniforms.t.value=this.pano.texture;blit(this.mFlip,f);f.texture.mapping=T.EquirectangularReflectionMapping;
  this.pm=g.fromEquirectangular(f.texture);g.dispose();f.dispose();R.r.setRenderTarget(null);return this.pm.texture}};
