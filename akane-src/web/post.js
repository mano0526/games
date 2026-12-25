// 画面づくり：本体 → 雲（低い解像度＋前のコマ） → 重ね合わせ → 粒 → 動きのぼけ → 光のにじみ → 色の仕上げ
import {T,V3,R,U,COMMON,DEPTH,uDz,setDz,pass,blit,rt,HF,clamp} from './core.js';
import {Sky,CLOUD} from './sky.js';
export const Q={cloud:.5,steps:56,msaa:4,mb:1,scale:1};
export const G={exp:1,sat:1.02,con:1.06,tint:new V3(1,1,1),lift:new V3(0,0,0),vig:.32,grain:.018,flash:new T.Vector4(0,0,0,0),blur:1,hurt:0,red:0};
let W=0,H=0,S={},M={};
export const Post={
 size(w,h){W=Math.max(2,Math.round(w*Q.scale));H=Math.max(2,Math.round(h*Q.scale));for(const k in S)S[k].dispose?.();S={};
  const d=new T.DepthTexture(W,H,T.FloatType);d.minFilter=d.magFilter=T.NearestFilter;S.a=rt(W,H,{depthBuffer:true,samples:Q.msaa,depthTexture:d});S.b=rt(W,H,{depthBuffer:true});S.c=rt(W,H);S.l=rt(W,H,{type:T.UnsignedByteType});
  const cw=Math.ceil(W*Q.cloud),ch=Math.ceil(H*Q.cloud);for(const k of['k0','k1','k2'])S[k]=rt(cw,ch,{count:2});S.bl=[];let bw=W,bh=H;for(let i=0;i<6;i++){bw=Math.max(1,bw>>1);bh=Math.max(1,bh>>1);S.bl.push(rt(bw,bh))}
  this.hist=false;this.W=W;this.H=H},
 init(){const all={...U,...Sky.U,tDepth:{value:null},uDz,uInv:{value:new T.Matrix4()},uFwd:{value:new V3()}};this.all=all;
  const RAY='uniform mat4 uInv;uniform vec3 uFwd;vec3 rayOf(vec2 uv){vec4 p=uInv*vec4(uv*2.-1.,.5,1.);return normalize(p.xyz/p.w-uCam);}';
  M.cloud=pass(COMMON+DEPTH+CLOUD+RAY+`layout(location=0) out vec4 o;layout(location=1) out vec4 o2;void main(){vec3 d=rayOf(vUv);float z=viewDist(vUv)/max(dot(d,uFwd),.05);float zm=z<450.?1e9:z;float n=fract(ign(gl_FragCoord.xy)+uFrame*.61803399);float ds,sh;vec4 c=clouds(uCam,d,zm,n,ds,sh);
   // 光のすじ：もやの中を 進みながら 雲のかげを しらべる
   float s=0.;float far=min(min(z,ds),24000.);for(int i=0;i<10;i++){float t=far*pow((float(i)+n)/10.,1.6);s+=cloudShadow(uCam+d*t);}s/=10.;
   o=c;o2=vec4(min(ds,1e5)/1000.,s,0.,1.);}`,all);
  M.temp=pass(COMMON+RAY+`uniform sampler2D t0,t1,h0,h1;uniform mat4 uPrev;uniform vec2 uTx;uniform float uOn;layout(location=0) out vec4 o;layout(location=1) out vec4 o2;void main(){vec4 c=texture(t0,vUv),e=texture(t1,vUv);vec4 mn=c,mx=c,av=c;vec4 ea=e;for(int i=0;i<8;i++){vec2 q=i<4?vec2(i%2*2-1,i/2*2-1):(i<6?vec2(i%2*2-1,0):vec2(0,i%2*2-1));vec4 k=texture(t0,vUv+q*uTx);mn=min(mn,k);mx=max(mx,k);av+=k;ea+=texture(t1,vUv+q*uTx);}av/=9.;ea/=9.;
   vec3 p=uCam+rayOf(vUv)*max(200.,min(e.r,60.)*1000.);vec4 q=uPrev*vec4(p,1.);vec2 u=q.xy/q.w*.5+.5;float k=uOn*.90;if(q.w<0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)k=0.;vec4 h=texture(h0,u);vec4 w=(mx-mn)*.25+.002;h=clamp(h,mn-w,mx+w);o=mix(mix(av,c,.35),h,k);o2=mix(ea,texture(h1,u),k*.9);}`,{...all,t0:{value:null},t1:{value:null},h0:{value:null},h1:{value:null},uPrev:{value:new T.Matrix4()},uTx:{value:new T.Vector2()},uOn:{value:0}});
  M.comp=pass(COMMON+DEPTH+CLOUD+RAY+`uniform sampler2D tC,k0,k1;uniform float uIn;out vec4 o;void main(){vec3 d=rayOf(vUv);float z=viewDist(vUv)/max(dot(d,uFwd),.05);bool sky=z>1.5e5;vec3 c=texture(tC,vUv).rgb;vec4 k=texture(k0,vUv);vec2 e=texture(k1,vUv).rg;float cd=e.r*1000.,sh=e.g;
   if(sky){vec3 c0=c;c=skyLut(d);c=cirrus(uCam,d,c);float m=dot(d,uSun);c+=uSunCol*(smoothstep(.999962,.99998,m)*55.*smoothstep(-.012,.004,d.y)+pow(sat(m),900.)*.9+pow(sat(m),90.)*.05)+c0;z=9e4;}
   float mu=dot(d,uSun);vec3 fd=normalize(vec3(d.x,max(abs(d.y)*.45,.010),d.z));vec3 fc=skyLut(fd);fc*=mix(mix(.62,.22,pow(sat(mu*.5+.5),6.)),1.,sh);
   fc.g*=.955;vec3 X=vec3(.86,1.,1.18);
   if(!sky){vec3 tr=exp(-fogTau(uCam,d,z)*X);c=c*tr+fc*(1.-tr);if(z<450.){float a=smoothstep(cd*.7,cd*1.2,z);k=mix(vec4(0,0,0,1),k,a);float f=exp(-uIn*z);c=mix((uSunCol*.10+uAmb*.8),c,f);}}
   vec3 tf=exp(-fogTau(uCam,d,min(cd,9e4))*X);k.rgb=k.rgb*tf+fc*(1.-k.a)*(1.-tf);
   o=vec4(c*k.a+k.rgb,1.);}`,{...all,tC:{value:null},k0:{value:null},k1:{value:null},uIn:{value:0}});
  M.mb=pass(COMMON+DEPTH+RAY+`uniform sampler2D tC;uniform mat4 uPrev;uniform float uK;out vec4 o;void main(){float z=viewDist(vUv);vec3 d=rayOf(vUv);float t=min(z/max(dot(d,uFwd),.05),4e4);vec4 q=uPrev*vec4(uCam+d*t,1.);vec2 u=q.xy/q.w*.5+.5;vec2 v=(vUv-u)*uK*smoothstep(28.,140.,z);float l=length(v);v*=min(1.,.045/max(l,1e-5));float n=ign(gl_FragCoord.xy)-.5;vec3 c=vec3(0);float w=0.;for(int i=0;i<9;i++){vec2 p=vUv+v*((float(i)+n)/9.-.5);float zz=viewDist(p);float k=smoothstep(20.,40.,zz)+step(z,40.);c+=min(texture(tC,p).rgb,vec3(60.))*k;w+=k;}vec3 b=texture(tC,vUv).rgb;o=vec4(w>.5&&l>.0004?c/w:b,1.);}`,{...all,tC:{value:null},uPrev:{value:new T.Matrix4()},uK:{value:.5}});
  M.dn=pass('uniform sampler2D t;uniform vec2 p;uniform float f;out vec4 o;vec3 s(vec2 a){vec3 c=min(texture(t,vUv+a*p).rgb,vec3(80.));if(f>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.8,3.,l);}return c;}void main(){vec3 c=s(vec2(0))*.125;c+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125;c+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125;c+=(s(vec2(0,-2))+s(vec2(2,0))+s(vec2(-2,0))+s(vec2(0,2)))*.0625;o=vec4(c,1.);}',{t:{value:null},p:{value:new T.Vector2()},f:{value:0}});
  M.up=pass('uniform sampler2D t;uniform vec2 p;uniform float k;out vec4 o;void main(){vec3 c=texture(t,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 q=vec2(i%2*2-1,i/2*2-1);c+=texture(t,vUv+q*p).rgb;}c+=2.*(texture(t,vUv+vec2(p.x,0)).rgb+texture(t,vUv-vec2(p.x,0)).rgb+texture(t,vUv+vec2(0,p.y)).rgb+texture(t,vUv-vec2(0,p.y)).rgb);o=vec4(c/16.*k,1.);}',{t:{value:null},p:{value:new T.Vector2()},k:{value:1}},{blending:T.AdditiveBlending,transparent:true});
  M.fin=pass(COMMON+DEPTH+`uniform sampler2D tC,tBl,k0;uniform vec3 uTint,uLift;uniform float uExp,uSat,uCon,uVig,uGrain,uAsp,uHurt,uRed;uniform vec4 uFlash;uniform vec3 uSp;out vec4 o;
   vec3 agx(vec3 v){const mat3 a=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=a*max(v,vec3(1e-9));v=clamp(log2(v),-12.47393,4.026069);v=(v+12.47393)/16.5;vec3 x=v*v,y=x*x;v=15.5*y*x-40.14*y*v+31.96*y-6.868*x*v+.4298*x+.1191*v-.00232;return v;}
   vec3 agxO(vec3 v){const mat3 a=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return pow(max(a*v,vec3(0)),vec3(2.2));}
   void main(){vec2 u=vUv-.5;float r=dot(u*vec2(uAsp,1.),u*vec2(uAsp,1.));vec2 ca=u*r*.0045;vec3 c=vec3(texture(tC,vUv+ca).r,texture(tC,vUv).g,texture(tC,vUv-ca).b);vec3 b=texture(tBl,vUv).rgb;c=mix(c,b,.030)+b*.030;
   // レンズの光（太陽が見えている時だけ）
   if(uSp.z>0.){float vis=0.;for(int i=0;i<6;i++){vec2 q=uSp.xy+vec2(sin(float(i)*1.05),cos(float(i)*1.05))*.006;vis+=(viewDist(clamp(q,0.,1.))>1e5?1.:0.)*texture(k0,q).a;}vis=vis/6.*uSp.z;vec2 s=uSp.xy-.5;vec2 a=vec2(uAsp,1.);vec3 f=vec3(0);
    float g=length((vUv-uSp.xy)*a);f+=vec3(1.,.72,.42)*.055/(1.+g*g*60.);f+=vec3(1.,.6,.3)*exp(-abs((vUv.y-uSp.y))*260.)*exp(-g*3.2)*.05;
    for(int i=0;i<4;i++){float k=float(i);vec2 p=.5-s*(.35+k*.42);float e=length((vUv-p)*a);float rr=.018+.022*k;f+=mix(vec3(.5,.8,.6),vec3(.9,.4,.3),k/3.)*smoothstep(rr,rr*.82,e)*.010;}
    c+=f*vis*uSunCol*.55;}
   c*=uExp*uTint;c=agx(c);float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,vec3(0)),vec3(uCon));c=l+(c-l)*uSat*1.16;c+=uLift*(1.-c)*(1.-c);c=agxO(c);
   c*=1.-uVig*smoothstep(.12,1.05,r*1.5);c=mix(c,vec3(.55,.02,.01),uHurt*smoothstep(.10,.62,r));c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.,.5,.42),uRed);
   c=mix(c,uFlash.rgb,uFlash.a);c=pow(max(c,vec3(0)),vec3(1./2.2));float n=fract(sin(dot(gl_FragCoord.xy+uFrame*7.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*uGrain;o=vec4(c,dot(c,vec3(.299,.587,.114)));}`,{...all,tC:{value:null},tBl:{value:null},k0:{value:null},uTint:{value:G.tint},uLift:{value:G.lift},uExp:{value:1},uSat:{value:1},uCon:{value:1},uVig:{value:0},uGrain:{value:0},uAsp:{value:1},uHurt:{value:0},uRed:{value:0},uFlash:{value:G.flash},uSp:{value:new V3()}});
  M.fxaa=pass('uniform sampler2D t;uniform vec2 p;out vec4 o;void main(){vec4 m=texture(t,vUv);float a=texture(t,vUv+vec2(-1,-1)*p).a,b=texture(t,vUv+vec2(1,-1)*p).a,c=texture(t,vUv+vec2(-1,1)*p).a,d=texture(t,vUv+vec2(1,1)*p).a;float mn=min(m.a,min(min(a,b),min(c,d))),mx=max(m.a,max(max(a,b),max(c,d)));if(mx-mn<max(.04,mx*.12)){vec3 q=(texture(t,vUv+vec2(0,p.y)).rgb+texture(t,vUv-vec2(0,p.y)).rgb+texture(t,vUv+vec2(p.x,0)).rgb+texture(t,vUv-vec2(p.x,0)).rgb)*.25;o=vec4(m.rgb+clamp((m.rgb-q)*.55,-.05,.05),1.);return;}vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=1./(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03125,.0078));v=clamp(v*r,-8.,8.)*p;vec3 A=.5*(texture(t,vUv+v*(1./3.-.5)).rgb+texture(t,vUv+v*(2./3.-.5)).rgb),B=A*.5+.25*(texture(t,vUv-v*.5).rgb+texture(t,vUv+v*.5).rgb);float l=dot(B,vec3(.299,.587,.114));o=vec4(l<mn||l>mx?A:B,1.);}',{t:{value:null},p:{value:new T.Vector2()}});
  this.prev=new T.Matrix4();this.vp=new T.Matrix4()},
 render(o){ // {scene,cam,parts(draw),over(scene2,cam2),dt}
  const r=R.r,A=this.all,cam=o.cam;cam.updateMatrixWorld();U.uCam.value.setFromMatrixPosition(cam.matrixWorld);U.uFrame.value=(U.uFrame.value+1)%64;
  r.setRenderTarget(S.a);r.setClearColor(0,1);r.clear();r.render(o.scene,cam);setDz(cam);
  this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);A.uInv.value.copy(this.vp).invert();A.uFwd.value.set(0,0,-1).transformDirection(cam.matrixWorld);A.tDepth.value=S.a.depthTexture;Sky.U.uSteps.value.x=Q.steps;
  blit(M.cloud,S.k0);const t=M.temp.uniforms;t.t0.value=S.k0.textures[0];t.t1.value=S.k0.textures[1];t.h0.value=S.k1.textures[0];t.h1.value=S.k1.textures[1];t.uPrev.value.copy(this.prev);t.uTx.value.set(1/S.k0.width,1/S.k0.height);t.uOn.value=this.hist?1:0;blit(M.temp,S.k2);[S.k1,S.k2]=[S.k2,S.k1];
  const c=M.comp.uniforms;c.tC.value=S.a.texture;c.k0.value=S.k1.textures[0];c.k1.value=S.k1.textures[1];c.uIn.value=o.inCloud||0;blit(M.comp,S.b);
  this.k=S.k1;if(o.parts)o.parts(S.b,S.a.depthTexture,S.k1);
  if(o.over){r.setRenderTarget(S.b);r.clearDepth();r.render(o.over.scene,o.over.cam)}
  let src=S.b;if(Q.mb&&G.blur>0&&this.hist){const m=M.mb.uniforms;m.tC.value=S.b.texture;m.uPrev.value.copy(this.prev);m.uK.value=G.blur*clamp(.5*(1/60)/Math.max(o.dt||.016,.004),.15,1);if(o.over)m.uK.value*=.5;blit(M.mb,S.c);src=S.c}
  let a=src;S.bl.forEach((b,i)=>{const d=M.dn.uniforms;d.t.value=a.texture;d.p.value.set(1/a.width,1/a.height);d.f.value=i?0:1;blit(M.dn,b);a=b});for(let i=S.bl.length-1;i>0;i--){const u=M.up.uniforms;u.t.value=S.bl[i].texture;u.p.value.set(1/S.bl[i].width,1/S.bl[i].height);u.k.value=.85;blit(M.up,S.bl[i-1])}
  const f=M.fin.uniforms;f.tC.value=src.texture;f.tBl.value=S.bl[0].texture;f.k0.value=S.k1.textures[0];f.uExp.value=G.exp;f.uSat.value=G.sat;f.uCon.value=G.con;f.uVig.value=G.vig;f.uGrain.value=G.grain;f.uAsp.value=W/H;f.uHurt.value=G.hurt;f.uRed.value=G.red;
  const s=new T.Vector4(U.uSun.value.x*1e5+U.uCam.value.x,U.uSun.value.y*1e5+U.uCam.value.y,U.uSun.value.z*1e5+U.uCam.value.z,1).applyMatrix4(this.vp);const sx=s.x/s.w*.5+.5,sy=s.y/s.w*.5+.5;f.uSp.value.set(sx,sy,s.w>0&&sx>-.02&&sx<1.02&&sy>-.02&&sy<1.02?1:0);
  blit(M.fin,S.l);M.fxaa.uniforms.t.value=S.l.texture;M.fxaa.uniforms.p.value.set(1/W,1/H);r.setViewport(0,0,o.w,o.h);blit(M.fxaa,null);this.prev.copy(this.vp);this.hist=true}};
