// 地形（実在の標高＋衛星写真）・海・街
import {T,V3,R,U,COMMON,pass,blit,rt,gz,tex,json,clamp,lerp,sstep} from './core.js';
import {Sky} from './sky.js';
const HGT=/*glsl*/`uniform highp sampler2D tH;uniform vec4 uMap;
float hAt(ivec2 p){int n=int(uMap.y);p=abs(p);p=ivec2(n-1)-abs(ivec2(n-1)-p%(2*n-2));return texelFetch(tH,p,0).r;}
float height(vec2 xz){vec2 u=(xz/uMap.x+.5)*uMap.y-.5;vec2 f=fract(u);ivec2 i=ivec2(floor(u));return mix(mix(hAt(i),hAt(i+ivec2(1,0)),f.x),mix(hAt(i+ivec2(0,1)),hAt(i+ivec2(1,1)),f.x),f.y);}`;
export const W={grp:new T.Group(),U:{tH:{value:null},uMap:{value:new T.Vector4(32000,2048,0,0)},tN:{value:null},tC:{value:null},tL:{value:null},tDA:{value:null},tDB:{value:null},tSt:{value:null},uHm:{value:new T.Vector2()},uKind:{value:new T.Vector4()},uSnow:{value:new T.Vector4(1e9,1,0,0)},tSea:{value:null},tFoam:{value:null},tPano:{value:null},uSea:{value:new T.Vector4()}},H:null,N:0,L:0,sea:false,
 async boot(){const S=2048;const mk=async(k)=>{const im=await Promise.all([0,1,2,3,4,5].map(i=>tex(`tex/${k}${i}.webp`)));return im};
  const [a,b,s,f]=await Promise.all([mk('d'),mk('e'),tex('tex/sea.webp',{anisotropy:16}),tex('tex/foam.webp')]);
  const m=pass('uniform sampler2D t;out vec4 o;void main(){o=texture(t,vUv);}',{t:{value:null}});
  const arr=l=>{const q=new T.WebGLArrayRenderTarget(S,S,l.length,{type:T.UnsignedByteType,format:T.RGBAFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8});l.forEach((x,i)=>{m.uniforms.t.value=x;blit(m,q,i)});l.forEach(x=>x.dispose());R.r.setRenderTarget(null);return q.texture};
  this.U.tDA.value=arr(a);this.U.tDB.value=arr(b);this.U.tSea.value=s;this.U.tFoam.value=f;this.mkTerr();this.mkSea()},
 async load(n,kind,snow){this.name=n;const [m,b,c,l]=await Promise.all([json(`geo/${n}.json`),gz(`geo/${n}_h.bin`),tex(`geo/${n}_c.webp`,{wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping,anisotropy:16}),tex(`geo/${n}_l.webp`,{wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping})]);
  const N=m.N,H=new Float32Array(N*N),k=N*N;for(let y=0;y<N;y++){let r=0;for(let x=0;x<N;x++){const i=y*N+x,z=b[i]|b[i+k]<<8;const e=(z>>>1)^-(z&1);r+=e;H[i]=r+(y?H[i-N]:0)}}for(let i=0;i<k;i++)H[i]/=4;
  // r は 行の中の 差の足しこみ。上の行の値を 足して もとの高さに もどす
  this.H=H;this.N=N;this.L=m.L;this.sea=!!m.sea;this.meta=m;const u=this.U;for(const q of['tH','tC','tL','tSt'])u[q].value?.dispose();
  const t=new T.DataTexture(H,N,N,T.RedFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;u.tH.value=t;u.uMap.value.set(m.L,N,0,0);u.tC.value=c;u.tL.value=l;u.uHm.value.set(m.hmin,m.hmax);u.uKind.value.set(...kind);u.uSnow.value.set(...(snow||[1e9,1,0,0]));
  const sd=new Float32Array(256*4);m.strata.forEach((s,i)=>sd.set([...s,1],i*4));const st=new T.DataTexture(sd,256,1,T.RGBAFormat,T.FloatType);st.minFilter=st.magFilter=T.NearestFilter;st.needsUpdate=true;u.tSt.value=st;
  this.nrt?.dispose();this.nrt=rt(N,N,{type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping,anisotropy:8});
  this.mN??=pass(HGT+'out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);float s=uMap.x/uMap.y;float a=hAt(p-ivec2(1,0)),b=hAt(p+ivec2(1,0)),c=hAt(p-ivec2(0,1)),d=hAt(p+ivec2(0,1));vec3 n=normalize(vec3((a-b)/(2.*s),1.,(c-d)/(2.*s)));o=vec4(n.x*.5+.5,n.z*.5+.5,n.y,1.);}',u);blit(this.mN,this.nrt);u.tN.value=this.nrt.texture;R.r.setRenderTarget(null);
  this.seaM.visible=this.sea;this.city?.removeFromParent();this.city=null;if(n==='hako')await this.mkCity()},
 h(x,z){const N=this.N;let u=(x/this.L+.5)*N-.5,v=(z/this.L+.5)*N-.5;const m=2*N-2;const f=i=>{i=Math.abs(i)%m;return i>=N?m-i:i};const a=Math.floor(u),b=Math.floor(v);u-=a;v-=b;const H=this.H,p=f(a),q=f(a+1),r=f(b)*N,s=f(b+1)*N;return (H[r+p]*(1-u)+H[r+q]*u)*(1-v)+(H[s+p]*(1-u)+H[s+q]*u)*v},
 g(x,z){const h=this.h(x,z);return this.sea&&h<0?0:h},
 n(x,z,o=new V3()){const e=12;return o.set(this.h(x-e,z)-this.h(x+e,z),2*e,this.h(x,z-e)-this.h(x,z+e)).normalize()},
 mkTerr(){ // 入れ子の格子：近いほど細かい
  const n=128,pos=[],ix=[];const g=(hole)=>{const P=[],I=[];for(let z=0;z<=n;z++)for(let x=0;x<=n;x++)P.push(x-n/2,0,z-n/2);const a=n/4+2,b=n*3/4-2;for(let z=0;z<n;z++)for(let x=0;x<n;x++){if(hole&&x>=a&&x<b&&z>=a&&z<b)continue;const i=z*(n+1)+x;(x+z)%2?I.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2):I.push(i,i+n+1,i+n+2,i,i+n+2,i+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);return q};
  const g0=g(false),g1=g(true);this.lv=[];
  const vs=COMMON+HGT+`uniform vec4 uLv;out vec3 vP;uniform mediump sampler2DArray tDA;uniform sampler2D tN;
   void main(){vec2 g=position.xz;float m=max(abs(g.x),abs(g.y))/64.;float k=smoothstep(.72,.96,m);vec2 q=g-mod(g,2.)*k;vec2 xz=uLv.xy+q*uLv.z;float y=height(xz);float d=length(vec3(xz.x,y,xz.y)-uCam);
   // 近くは こまかい でこぼこ（写真の明暗の素材から）で 形を足す
   float nr=1.-smoothstep(500.,1500.,d);if(nr>0.){float ny=textureLod(tN,xz/uMap.x+.5,0.).b;float a=textureLod(tDA,vec3(xz/90.,2.),2.).g-.4;y+=a*nr*mix(1.2,9.,smoothstep(.95,.70,ny))*step(1.5,y);}
   vP=vec3(xz.x,y,xz.y);float dd=length(xz-uCam.xz);vec3 p=vP;p.y-=dd*dd/(2.*6371000.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const fs=COMMON+`uniform vec4 uMap,uKind,uSnow;uniform vec2 uHm;uniform sampler2D tN,tC,tL,tSt;uniform mediump sampler2DArray tDA,tDB;in vec3 vP;out vec4 o;
   vec3 dA(vec2 u,float l){return texture(tDA,vec3(u,l)).rgb*2.5;}
   void main(){vec2 u=vP.xz/uMap.x+.5;float dist=length(vP-uCam);vec3 N;{vec3 e=texture(tN,u).rgb;N=normalize(vec3(e.r*2.-1.,max(e.b,.05),e.g*2.-1.));}
    vec4 L=texture(tL,u);vec3 c=pow(texture(tC,u).rgb,vec3(2.2));float lum=dot(c,vec3(.3,.6,.1));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float sa=(mx-mn)/(mx+.001);
    float slope=1.-N.y;float green=smoothstep(.02,.16,(c.g-max(c.r,c.b))/(lum+.002));float dark=1.-smoothstep(.030,.085,lum);
    float wF=sat(green*dark*1.6+dark*.5*green)*uKind.x;float wR=smoothstep(.16,.42,slope)*(1.-wF)*uKind.y;float wS=smoothstep(.30,.55,lum)*(1.-smoothstep(.10,.25,sa))*uKind.z*(1.-wR);
    // 大きな むらで 向きと 大きさを ずらし、同じ模様の くりかえしを 消す
    vec3 w0=textureLod(tW,vP.xz/5200.,0.).rgb;vec2 j=(w0.rg-.5)*46.;float ds=1.-smoothstep(1800.,9000.,dist);
    vec2 p=vP.xz+j;mat2 ro=mat2(.8,.6,-.6,.8);
    vec3 dg=mix(dA(p/38.,3.),dA(ro*p/171.,3.),.55);vec3 ng=(texture(tDB,vec3(p/38.,3.)).rgb-.5)*1.2+(texture(tDB,vec3(ro*p/171.,3.)).rgb-.5);vec3 d=dg;vec3 dn=vec3(ng.x,0.,ng.y);float rough=.92;
    vec3 sd=mix(dA(p/30.,4.),dA(ro*p/140.,2.),.5);d=mix(d,sd,uKind.w*(1.-green));
    if(wF>.01){vec3 f=dA(p/140.,0.)*mix(vec3(1.),dA(ro*p/1300.,0.),.55)*mix(vec3(1.),dA(ro*p/420.,0.),.45);c=mix(vec3(lum),c,.60)*vec3(1.10,.92,.84);vec2 fn=texture(tDB,vec3(p/140.,0.)).rg*2.-1.;d=mix(d,f,wF);dn=mix(dn,vec3(fn.x,0.,fn.y)*1.5,wF);}
    vec3 st=vec3(1.);if(wR>.01){ // がけ：3方向から はる
      vec3 b=pow(abs(N),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vP+vec3(j.x,0.,j.y)*.5;float s1=64.,s2=300.;
      vec3 a=(dA(q.zy/s1,1.)*b.x+dA(q.xz/s1,2.)*b.y+dA(q.xy/s1,1.)*b.z)*.5+(dA(q.zy/s2,1.)*b.x+dA(q.xz/s2,2.)*b.y+dA(q.xy/s2,1.)*b.z)*.5;
      vec2 nx=texture(tDB,vec3(q.zy/s2,1.)).rg-.5,nz=texture(tDB,vec3(q.xy/s2,1.)).rg-.5,nx2=texture(tDB,vec3(q.zy/s1,1.)).rg-.5,nz2=texture(tDB,vec3(q.xy/s1,1.)).rg-.5;vec2 ny=texture(tDB,vec3(q.xz/s1,2.)).rg-.5;
      vec3 rn=(vec3(0.,nx.y+nx2.y,nx.x+nx2.x)*b.x+vec3(ny.x,0.,ny.y)*b.y+vec3(nz.x+nz2.x,nz.y+nz2.y,0.)*b.z)*2.1;
      float nf=smoothstep(1500.,250.,dist);if(nf>0.){float s0=19.;vec3 a0=dA(q.zy/s0,1.)*b.x+dA(q.xz/s0,2.)*b.y+dA(q.xy/s0,1.)*b.z;vec2 mx0=texture(tDB,vec3(q.zy/s0,1.)).rg-.5,mz0=texture(tDB,vec3(q.xy/s0,1.)).rg-.5;rn+=(vec3(0.,mx0.y,mx0.x)*b.x+vec3(mz0.x,mz0.y,0.)*b.z)*2.6*nf;
       // 地層の すきま（水平の 細い影）と たての われ目
       float h2=vP.y+(a.g-1.)*7.+(w0.g-.5)*14.;float cr=smoothstep(.40,.27,textureLod(tW,vec2(h2/46.,.13),0.).r)*.5+smoothstep(.42,.30,texture(tW,vec2(dot(q.xz,vec2(.7,.71))/90.,vP.y/520.)).r)*.35;a*=mix(vec3(1.),pow(max(a0,.02),vec3(1.35))*(1.-cr*.75),nf*.9);a=mix(a,pow(max(a,.02),vec3(1.2))*1.28,nf);}
      d=mix(d,a,wR);dn=mix(dn,rn,wR);float hv=(vP.y+(w0.g-.5)*26.+(a.r-1.)*5.-uHm.x)/(uHm.y-uHm.x);vec3 sc=textureLod(tSt,vec2(hv,.5),0.).rgb;float band=textureLod(tW,vec2(vP.y/310.,.37),0.).r*.7+textureLod(tW,vec2(vP.y/77.,.71),0.).r*.6;float bl=smoothstep(.30,.62,slope)*uSnow.w;
      c=mix(c,mix(c,sc,.72)*(.62+.62*band),bl*wR);}
    d=mix(vec3(1.),d,mix(.30,1.,ds)*mix(1.,.55,wS));c*=mix(d,vec3(dot(d,vec3(.333))),.45);
    if(uSnow.x<1e8){float sn=smoothstep(uSnow.x-uSnow.y,uSnow.x+uSnow.y,vP.y+(w0.r-.5)*260.+(d.g-1.)*90.)*smoothstep(.62,.36,slope+(d.r-1.)*.12)*uSnow.z;vec3 q=dA(p/47.,5.);c=mix(c,vec3(.80,.83,.87)*mix(vec3(1.),q,.4),sn);dn=mix(dn,dn*.25,sn);rough=mix(rough,.55,sn);wF*=1.-sn;}
    vec3 n=normalize(N+dn*mix(.25,1.,ds));
    float sh=L.g*cloudShadow(vP);float nl=sat(dot(n,uSun));float gl=sat(dot(N,uSun)*4.);nl*=gl;
    vec3 V=normalize(uCam-vP);
    float back=wF*pow(sat(dot(-V,uSun)),3.)*.35;                     // 木の葉を 光が ぬける
    vec3 sky=mix(uGnd,uAmb,n.y*.5+.5);float ao=L.r*mix(1.,.72,wF*(1.-ds));
    vec3 col=c/PI*uSunCol*(nl+back)*sh+c*sky*ao+c*uGnd*(1.-L.r)*.7;
    vec3 hv=normalize(V+uSun);float a2=rough*rough;a2*=a2;float nh=sat(dot(n,hv));float D=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.));col+=uSunCol*D*.04*.25*nl*sh;
    o=vec4(col,1.);}`;
  this.tm=[];for(let i=0;i<9;i++){const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:{...U,...this.U,uLv:{value:new T.Vector4()}}});const q=new T.Mesh(i?g1:g0,m);q.frustumCulled=false;q.renderOrder=2+i;this.grp.add(q);this.lv.push(q)}},
 mkSea(){const P=[],I=[];const A=160,Rr=150;for(let r=0;r<=Rr;r++){const d=r===0?0:6*Math.pow(1.0655,r);for(let a=0;a<A;a++){const t=a/A*Math.PI*2+(r%2)*Math.PI/A;P.push(Math.cos(t)*d,0,Math.sin(t)*d)}}
  for(let r=0;r<Rr;r++)for(let a=0;a<A;a++){const b=(a+1)%A,i=r*A;I.push(i+a,i+b,i+A+a,i+b,i+A+b,i+A+a)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
  const vs=COMMON+`uniform sampler2D tSea;out vec3 vP;void main(){vec2 xz=position.xz+floor(uCam.xz/8.)*8.;float d=length(xz-uCam.xz);float y=0.;float k=1.-smoothstep(300.,1800.,d);if(k>0.){float l=max(0.,log2(d/60.));y=((textureLod(tSea,xz/260.+uTime*vec2(.021,.012),l).b-.5)*4.+(textureLod(tSea,xz.yx/610.-uTime*vec2(.006,.011),l).b-.5)*5.)*k;}vP=vec3(xz.x,y,xz.y);vec3 p=vP;p.y-=d*d/(2.*6371000.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const fs=COMMON+HGT+`uniform sampler2D tSea,tFoam,tPano,tC,tL;in vec3 vP;out vec4 o;
   vec3 pano(vec3 d,float l){return textureLod(tPano,vec2(atan(d.x,-d.z)/(2.*PI)+.5,asin(clamp(d.y,-1.,1.))/PI+.5),l).rgb;}
   void main(){vec2 x=vP.xz;vec3 V=uCam-vP;float dist=length(V);V/=dist;vec2 u=x/uMap.x+.5;
    vec3 w=textureLod(tW,x/9000.+uTime*.0004,0.).rgb;float calm=mix(.55,1.28,smoothstep(.32,.68,w.r*.6+w.g*.4));
    vec2 s=(texture(tSea,x/260.+uTime*vec2(.021,.012)).rg-.5)*1.2+(texture(tSea,x.yx/610.-uTime*vec2(.006,.011)).gr-.5)*.7+(texture(tSea,mat2(.8,.6,-.6,.8)*x/57.+uTime*vec2(-.05,.07)).rg-.5)*.9+(texture(tSea,x/13.+uTime*vec2(.16,.1)).rg-.5)*.45;
    float px=max(length(dFdx(x)),length(dFdy(x)));float lost=sat(log2(1.+px/.25)/8.);
    float dep=-height(x);float shore=1.-smoothstep(0.,14.,dep);calm*=mix(1.,.45,shore);s*=calm;float var=.0010+.042*lost*calm*calm;
    vec3 n=normalize(vec3(-s.x,1.,-s.y));float nv=max(dot(n,V),.02);if(dot(n,V)<.02)n=normalize(n+V*(.03-dot(n,V)));
    // 荒い面ほど ななめからの うつりこみが 弱まる（実際の海の 平均の 反射）
    float al=sqrt(2.*var);float F=.02+.98*pow(1.-nv,5.*exp(-2.69*al))/(1.+22.7*pow(al,1.5));
    vec3 r=reflect(-V,n);r.y=abs(r.y);r=normalize(r+vec3(0.,al*.5,0.));vec3 rf=pano(r,1.5+lost*4.);rf=min(rf,vec3(12.));
    // 山が 水面に うつる
    float tt=60.,hit=0.;vec3 hp=vP;for(int i=0;i<11;i++){hp=vP+r*tt;if(height(hp.xz)>hp.y){hit=1.;break;}tt*=1.62;if(tt>9000.)break;}
    if(hit>.5){vec3 q=pow(textureLod(tC,hp.xz/uMap.x+.5,3.).rgb,vec3(2.2));float ls=textureLod(tL,hp.xz/uMap.x+.5,2.).g;vec3 k=q*(uAmb*.9+uSunCol*ls*.12);float f=1.-exp(-fogTau(vP,r,tt+dist*.3));k=mix(k,skyLut(normalize(vec3(r.x,.03,r.z))),f);rf=mix(rf,k,.85);}
    float sh=cloudShadow(vP)*texture(tL,u).g;vec3 h=normalize(V+uSun);float nh=max(dot(n,h),0.);float c2=nh*nh;float tan2=(1.-c2)/max(c2,1e-4);float D=exp(-tan2/(2.*var))/(2.*PI*var*c2*c2+1e-6);float fh=.02+.98*pow(1.-max(dot(V,h),0.),5.);float nl=max(dot(n,uSun),0.);
    float spec=D*fh/(4.*max(nv,.06)*max(nl,.06))*nl;vec3 sp=uSunCol*min(spec,60.)*sh;
    vec3 sat_=pow(texture(tC,u).rgb,vec3(2.2));vec3 body=mix(vec3(.0025,.012,.019),sat_*.9+vec3(.004,.02,.02),shore*.8);body*=(uAmb*2.6+uSunCol*max(uSun.y,0.)*sh);
    float cr=texture(tFoam,x/260.+uTime*vec2(.021,.012)).r*texture(tFoam,mat2(.8,.6,-.6,.8)*x/97.).r*3.+texture(tFoam,x/57.).r*smoothstep(.85,1.2,calm)*.35;float sf=smoothstep(3.2,.4,dep+sin(uTime*.7+w.r*40.)*.5)*(.25+.75*texture(tFoam,x/41.+uTime*.01).r*2.);float fm=sat(cr*smoothstep(.6,1.2,calm)+sf*.8)*(1.-lost*.6);
    vec3 col=mix(body,rf,F)+sp;col=mix(col,vec3(.75)*(uAmb+uSunCol*sat(uSun.y+.1)*.32*sh),fm*.8);o=vec4(col,1.);}`;
  this.seaM=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:{...U,...this.U},side:T.DoubleSide}));this.seaM.frustumCulled=false;this.seaM.renderOrder=1;this.grp.add(this.seaM)},
 async mkCity(){const b=await gz('geo/hako_b.bin');const a=new Uint16Array(b.buffer,b.byteOffset,b.byteLength/2),n=a.length/8;const G=new T.Group();this.city=G;this.cells=[];
  // 家＝切妻の屋根、ビル＝平らな屋上＋ふち＋屋上の小屋
  const quad=(P,N,Uv,K,p,k)=>{const e1=new V3().subVectors(p[1],p[0]),e2=new V3().subVectors(p[2],p[0]),m=e1.cross(e2).normalize();const t=p.length===4?[0,1,2,0,2,3]:[0,1,2];const uv=[[0,0],[1,0],[1,1],[0,1]];for(const i of t){P.push(p[i].x,p[i].y,p[i].z);N.push(m.x,m.y,m.z);Uv.push(...(p.length===3?[[0,0],[1,0],[.5,1]][i]:uv[i]));K.push(k)}};
  const v=(x,y,z)=>new V3(x,y,z);const mk=type=>{const P=[],N=[],Q=[],K=[];const h=type?1:.62;const c=[v(-.5,0,.5),v(.5,0,.5),v(.5,0,-.5),v(-.5,0,-.5)],d=c.map(p=>v(p.x,h,p.z));for(let i=0;i<4;i++){const j=(i+1)%4;quad(P,N,Q,K,[c[i],c[j],d[j],d[i]],i%2)}
   if(!type){const o=.06,e=[v(-.5-o,h-.03,.5+o),v(.5+o,h-.03,.5+o),v(.5+o,h-.03,-.5-o),v(-.5-o,h-.03,-.5-o)],r0=v(-.5-o,1,0),r1=v(.5+o,1,0);quad(P,N,Q,K,[e[0],e[1],r1,r0],4);quad(P,N,Q,K,[e[2],e[3],r0,r1],4);quad(P,N,Q,K,[d[1],d[2],v(.5,1,0)],2);quad(P,N,Q,K,[d[3],d[0],v(-.5,1,0)],2)}
   else{quad(P,N,Q,K,[d[0],d[1],d[2],d[3]],5);const s=.16,y=1.0,yy=1.10,cx=.12,cz=.08;const a0=[v(cx-s,y,cz+s),v(cx+s,y,cz+s),v(cx+s,y,cz-s),v(cx-s,y,cz-s)],b0=a0.map(p=>v(p.x,yy,p.z));for(let i=0;i<4;i++)quad(P,N,Q,K,[a0[i],a0[(i+1)%4],b0[(i+1)%4],b0[i]],6);quad(P,N,Q,K,b0,5)}
   const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setAttribute('k',new T.Float32BufferAttribute(K,1));return g};
  const gs=[mk(0),mk(1)];
  const vs=COMMON+`in vec4 a,b;in float k;out vec3 vP,vN;out vec2 vUv;flat out vec4 vI;flat out vec3 vS;flat out float vK;void main(){float c=cos(b.y),s=sin(b.y);vec3 q=position*vec3(b.z,b.w,a.w);q.y-=step(position.y,.001)*3.;vec3 p=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z)+a.xyz;vN=normalize(vec3(c*normal.x/b.z-s*normal.z/a.w,normal.y/b.w,s*normal.x/b.z+c*normal.z/a.w));vP=p;vUv=uv;vK=k;vI=vec4(b.x,fract(b.x*57.31),fract(b.x*917.7),floor(b.x/2.));vS=vec3(mod(k,2.)<.5?b.z:a.w,b.w,b.z);float d=length(p.xz-uCam.xz);p.y-=d*d/(2.*6371000.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const fs=COMMON+`uniform sampler2D tL,tPano;uniform vec4 uMap;uniform float uNight;uniform mediump sampler2DArray tDA;in vec3 vP,vN;in vec2 vUv;flat in vec4 vI;flat in vec3 vS;flat in float vK;out vec4 o;
   void main(){vec3 N=normalize(vN);float r=fract(vI.x),r2=vI.y,r3=vI.z;float ty=vI.w;vec3 V=normalize(uCam-vP);float dist=length(uCam-vP);
    vec3 wall=r2<.35?vec3(.50,.47,.42):r2<.55?vec3(.34,.31,.27):r2<.7?vec3(.60,.60,.58):r2<.85?vec3(.27,.23,.19):vec3(.42,.44,.45);wall*=.62+.5*r3;
    vec3 roof=r<.28?vec3(.055,.058,.065):r<.48?vec3(.16,.055,.040):r<.66?vec3(.045,.075,.12):r<.82?vec3(.12,.12,.12):vec3(.06,.10,.075);if(ty>.5)roof=vec3(.20,.20,.195)*(.6+.7*r3);if(ty>2.5){roof=wall=vec3(.45,.5,.5);}
    vec3 c=wall;float win=0.,lit=0.,rg=.85;vec3 n=N;float fade=1.-smoothstep(900.,4200.,dist);
    if(vK>3.5&&vK<5.5){c=roof;rg=ty>.5?.9:.42;vec2 q=vUv*vec2(vS.z,6.);float rib=abs(fract(q.x/.45)-.5);c*=1.+(ty>.5?0.:.35*(smoothstep(.36,.5,rib)-.25)*fade);c*=.75+.5*texture(tDA,vec3(vP.xz/21.,2.)).g*.8;if(ty>.5){vec2 e=min(vUv,1.-vUv)*vec2(vS.x,vS.x);c*=mix(1.6,1.,smoothstep(.2,.5,min(e.x,e.y)));}}
    else if(vK<3.5&&ty<2.5){float fl=ty<.5?2.7:3.1;float hh=ty<.5?vS.y*.62:vS.y;vec2 q=vec2(vUv.x*vS.x,vUv.y*hh);float wd=ty<.5?2.4:(ty<1.5?2.1:5.);vec2 cl=floor(q/vec2(wd,fl)),f=fract(q/vec2(wd,fl));float a=ty>1.5?.16:.30;
      float aa=fwidth(q.x)/wd+.02,ab=fwidth(q.y)/fl+.02;win=smoothstep(a-aa,a+aa,f.x)*smoothstep(1.-a+aa,1.-a-aa,f.x)*smoothstep(.30-ab,.30+ab,f.y)*smoothstep(.80+ab,.80-ab,f.y)*step(.4,vK<2.5?1.:0.);
      float id=fract(sin(dot(cl+vI.xy*91.,vec2(12.99,78.2)))*43758.5);float busy=ty<.5?.24:(ty<1.5?.34:.14);lit=.55*win*step(1.-busy*uNight,id)*(.35+.9*fract(id*7.7));win*=mix(.75,1.,fade);
      c*=1.-.25*smoothstep(.9,1.,f.y)*(ty>.5?1.:0.);c*=.82+.25*textureLod(tW,vec2(vP.x+vP.z,vP.y*.2)/33.,0.).r;c=mix(c,mix(c*.30,vec3(.02,.024,.03),.6),win);rg=mix(rg,.30,win);c*=mix(.62,1.,sat(q.y/2.2));}
    float sh=texture(tL,vP.xz/uMap.x+.5).g*cloudShadow(vP);float nl=sat(dot(N,uSun));vec3 sky=mix(uGnd*1.2,uAmb,N.y*.5+.5);vec3 col=c*(uSunCol/PI*nl*sh+sky*mix(.62,1.,sat(N.y+.35)));
    vec3 R_=reflect(-V,N);float F=.04+.96*pow(1.-sat(dot(N,V)),5.);vec3 rf=textureLod(tPano,vec2(atan(R_.x,-R_.z)/(2.*PI)+.5,asin(clamp(R_.y,-1.,1.))/PI+.5),mix(3.,7.,rg)).rgb;col+=rf*F*(1.-rg)*.9;
    vec3 H=normalize(V+uSun);float a2=max(rg*rg,.02);a2*=a2;float nh=sat(dot(N,H));col+=uSunCol*min(a2/(PI*pow(nh*nh*(a2-1.)+1.,2.)),60.)*.04*.25*nl*sh*step(rg,.6);
    vec3 lc=fract(r3*13.)<.72?vec3(1.,.62,.27):vec3(.75,.88,1.);col+=lit*lc*1.5;o=vec4(col,1.);}`;
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:{...U,...this.U,uNight:this.uNight??={value:1}},side:T.DoubleSide});
  const by=new Map();for(let i=0;i<n;i++){const x=a[i]/2-16384,z=a[n+i]/2-16384;const key=(Math.floor((x+16384)/1200)*64+Math.floor((z+16384)/1200))*2+(a[n*6+i]?1:0);if(!by.has(key))by.set(key,[]);by.get(key).push(i)}
  const lp=[],lc=[];for(const [key,l] of by){const A=new Float32Array(l.length*4),B=new Float32Array(l.length*4);const bs=new T.Box3();l.forEach((i,j)=>{const x=a[i]/2-16384,z=a[n+i]/2-16384,w=a[n*2+i]/50,d=a[n*3+i]/50,r=a[n*4+i]/65535*Math.PI*2,h=a[n*5+i]/100,ty=a[n*6+i],s=a[n*7+i]/65536*.998;const y=this.h(x,z);A.set([x,y,z,d],j*4);B.set([ty*2+s,r,w,h],j*4);bs.expandByPoint(new V3(x,y,z));bs.expandByPoint(new V3(x,y+h,z));
    if(s*7%1<.30||ty===1){lp.push(x+Math.cos(s*99)*(w*.5+4),y+5.5,z+Math.sin(s*99)*(d*.5+4));const q=s*31%1;lc.push(...(q<.62?[1,.56,.22]:q<.93?[.8,.9,1]:[1,.18,.1]))}});
   const g0=gs[key%2],g=new T.InstancedBufferGeometry();for(const q in g0.attributes)g.setAttribute(q,g0.attributes[q]);g.setAttribute('a',new T.InstancedBufferAttribute(A,4));g.setAttribute('b',new T.InstancedBufferAttribute(B,4));g.instanceCount=l.length;g.boundingSphere=bs.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=60;g.boundingBox=bs;const q=new T.Mesh(g,m);q.renderOrder=0;G.add(q);this.cells.push(q)}
  // 街の明かり（道ぞいの灯り）
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(lp,3));pg.setAttribute('c',new T.Float32BufferAttribute(lc,3));
  this.lights=new T.Points(pg,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:COMMON+`in vec3 c;out vec3 vC;out float vD;uniform float uH;void main(){vec4 p=viewMatrix*vec4(position,1.);float d=length(p.xyz);vD=1.;float s=uH*.9/d;gl_PointSize=clamp(s,1.6,26.);vC=c*min(1.,s/1.6+.10)*(.75+.25*sin(uTime*7.+position.x))*exp(-d/15000.);float dd=d;p.y-=0.;gl_Position=projectionMatrix*p;}`,fragmentShader:'precision highp float;in vec3 vC;out vec4 o;uniform float uNight;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(vC*uNight*2.4*exp(-r*r*4.5),0.);}',uniforms:{...U,uH:this.uH??={value:1000},uNight:this.uNight},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}));this.lights.frustumCulled=false;this.lights.renderOrder=20;G.add(this.lights);this.grp.add(G)},
 update(cam,q){const c=cam.position;this.U.tPano.value=Sky.pano.texture;const y=c.y-this.g(c.x,c.z);let b=y>5000?3:y>1600?2:y>500?1:0;const s0=4;this.lv.forEach((m,i)=>{const s=s0*2**i,g=s*2;m.visible=i>=b;if(i===b&&m.geometry!==this.lv[0].geometry){m._g??=m.geometry;m.geometry=this.lv[0].geometry}else if(i>b&&m._g){m.geometry=m._g}m.material.uniforms.uLv.value.set(Math.round(c.x/g)*g,Math.round(c.z/g)*g,s,0)});
  if(this.city)for(const m of this.cells){const p=m.geometry.boundingSphere;m.visible=Math.hypot(p.center.x-c.x,p.center.y-c.y,p.center.z-c.z)-p.radius<(q||9000)}}};
