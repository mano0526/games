// 仕上げ：かげの なじみ（AO）・光の筋・にじみ・動きのぶれ・AgX・色の調整・ざらつき
import * as T from 'three';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const agx=T.ShaderChunk.tonemapping_pars_fragment.slice(T.ShaderChunk.tonemapping_pars_fragment.indexOf('// Matrices for rec 2020')).replace('color *= toneMappingExposure;','');
const agxS=(()=>{const s=T.ShaderChunk.tonemapping_pars_fragment;const a=s.indexOf('const mat3 LINEAR_REC2020_TO_LINEAR_SRGB'),b=s.indexOf('// https://modelviewer.dev/examples/tone-mapping');return s.slice(a,b>0?b:undefined).replace(/color \*= toneMappingExposure;/g,'')})();
export class Post{
  constructor(r,q){this.r=r;this.q=q;const hf={type:T.HalfFloatType,depthBuffer:false};this.main=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:q>0?4:0});this.main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);this.a=new T.WebGLRenderTarget(4,4,hf);this.b=new T.WebGLRenderTarget(4,4,hf);this.bl=[];for(let i=0;i<5;i++)this.bl.push([new T.WebGLRenderTarget(4,4,hf),new T.WebGLRenderTarget(4,4,hf)]);
    this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.tri=new T.Mesh(new T.PlaneGeometry(2,2));this.sc=new T.Scene;this.sc.add(this.tri);this.tri.frustumCulled=false;this.pv=new T.Matrix4;
    const M=(fs,u,d={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,defines:d,depthTest:false,depthWrite:false,toneMapped:false});
    const Z='uniform mat4 iP;vec3 vp(vec2 u,float d){vec4 p=iP*vec4(u*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}';
    this.mA=M(`precision highp sampler2DShadow;varying vec2 vUv;uniform sampler2D tD;uniform sampler2DShadow tS;uniform mat4 iV,sM;uniform vec3 cP,sDir;uniform vec2 px;uniform float fr,dens,P11,t;${Z}
      float hs(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      float hN(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hN(i),hN(i+vec3(1,0,0)),f.x),mix(hN(i+vec3(0,1,0)),hN(i+vec3(1,1,0)),f.x),f.y),mix(mix(hN(i+vec3(0,0,1)),hN(i+vec3(1,0,1)),f.x),mix(hN(i+vec3(0,1,1)),hN(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){float d=texture2D(tD,vUv).x;vec3 p=vp(vUv,d);float ao=1.;float rn=hs(gl_FragCoord.xy+fr*5.588);
       if(d<.99999){vec3 px1=vp(vUv+vec2(px.x,0.),texture2D(tD,vUv+vec2(px.x,0.)).x),px2=vp(vUv-vec2(px.x,0.),texture2D(tD,vUv-vec2(px.x,0.)).x),py1=vp(vUv+vec2(0.,px.y),texture2D(tD,vUv+vec2(0.,px.y)).x),py2=vp(vUv-vec2(0.,px.y),texture2D(tD,vUv-vec2(0.,px.y)).x);
        vec3 dx=abs(px1.z-p.z)<abs(p.z-px2.z)?px1-p:p-px2,dy=abs(py1.z-p.z)<abs(p.z-py2.z)?py1-p:p-py2;vec3 n=normalize(cross(dx,dy));
        float o=0.;for(int k=0;k<2;k++){float R=k==0?.28:.05;float sr=clamp(R*P11*.5/(-p.z),.002,.25);for(int i=0;i<AON;i++){float a=(float(i)+rn)*2.399963+float(k),r=sr*sqrt((float(i)+.5)/float(AON));vec2 u=vUv+vec2(cos(a)*px.x/px.y,sin(a))*r;vec3 s=vp(u,texture2D(tD,u).x)-p;float l=length(s);o+=max(0.,dot(s,n)/max(l,1e-4)-.12)*smoothstep(R*1.8,R*.3,l);}}
        ao=pow(clamp(1.-o/float(AON)*.80,0.,1.),1.35);}
       vec3 w=(iV*vec4(p,1.)).xyz,rd=w-cP;float L=min(length(rd),16.);rd=normalize(rd);float st=L/float(VN),v=0.;
       if(dens>0.){vec3 q=cP+rd*st*rn;for(int i=0;i<VN;i++){vec4 c=sM*vec4(q,1.);c.xyz/=c.w;float s=(abs(c.x-.5)<.5&&abs(c.y-.5)<.5)?texture(tS,vec3(c.xy,c.z-.0006)):0.;float inn=step(abs(q.x),4.9)*step(abs(q.z),6.4);v+=s*inn*(.45+1.1*n3(q*1.6+vec3(t*.05,t*.03,-t*.04)));q+=rd*st;}
        float mu=dot(rd,sDir),g=.62;float ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.10+.045;v*=st*ph*dens;}
       gl_FragColor=vec4(ao,v,-p.z,1.);}`,{tD:{value:null},tS:{value:null},iP:{value:new T.Matrix4},iV:{value:new T.Matrix4},sM:{value:new T.Matrix4},cP:{value:new T.Vector3},sDir:{value:new T.Vector3},px:{value:new T.Vector2},fr:{value:0},dens:{value:0},P11:{value:1},t:{value:0}},{AON:q>1?10:7,VN:q>1?30:q>0?20:12});
    this.mB=M(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 dr;void main(){vec4 c=texture2D(tA,vUv);vec2 s=c.xy;float w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(tA,vUv+dr*float(i));float k=exp(-float(i*i)*.12)*exp(-abs(q.z-c.z)/(c.z*.02+.004));s.x+=q.x*k;s.y+=q.y*k;w+=k;}gl_FragColor=vec4(s/w,c.z,1.);}`,{tA:{value:null},dr:{value:new T.Vector2}});
    this.mD=M(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*px;vec3 c=min(texture2D(tA,vUv+o).rgb,vec3(40.));float l=max(c.r,max(c.g,c.b));c*=th>0.?smoothstep(th,th*3.,l):1.;s+=c/(1.+(th>0.?l*.05:0.));}gl_FragColor=vec4(s*.25,1.);}`,{tA:{value:null},px:{value:new T.Vector2},th:{value:0}});
    this.mU=M(`varying vec2 vUv;uniform sampler2D tA,tB;uniform vec2 px;void main(){vec3 s=texture2D(tA,vUv).rgb;vec3 b=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)b+=texture2D(tB,vUv+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)));gl_FragColor=vec4(s+b/16.*.85,1.);}`,{tA:{value:null},tB:{value:null},px:{value:new T.Vector2}});
    this.mF=M(`${'#define saturate(a) clamp(a,0.,1.)'}
      ${agxS}
      varying vec2 vUv;uniform sampler2D tC,tA,tB,tD;uniform mat4 iPV,pPV;uniform vec3 sCol,lift,gain;uniform vec2 px;uniform float ex,mb,t,vig,sat,pain,fade,bloom,sharp,foc,dof;
      float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 C(vec2 u){return min(texture2D(tC,u).rgb,vec3(60.));}
      float zf(vec2 u){return 1./dot(vec4(iPV[0].w,iPV[1].w,iPV[2].w,iPV[3].w),vec4(u*2.-1.,texture2D(tD,u).x*2.-1.,1.));}
      float cf(float z){return clamp(abs(z-foc)/z*dof,0.,1.);}
      void main(){vec2 u=vUv;float d=texture2D(tD,u).x;vec4 w=iPV*vec4(u*2.-1.,d*2.-1.,1.);w/=w.w;vec4 q=pPV*w;vec2 v=(u-(q.xy/q.w*.5+.5))*mb;float vl=length(v);v*=min(1.,.035/max(vl,1e-5));
       vec3 c=C(u);float ln=dot(c,vec3(.3,.6,.1));vec3 bl4=(C(u+vec2(px.x,0.))+C(u-vec2(px.x,0.))+C(u+vec2(0.,px.y))+C(u-vec2(0.,px.y)))*.25;c=max(vec3(0.),c+clamp(c-bl4,-ln*.35,ln*.35)*sharp);
       if(vl>.0012){float j=hs(gl_FragCoord.xy+t);vec3 s=c;for(int i=1;i<=7;i++)s+=C(u-v*(float(i)-j)/7.);c=s/8.;}
       vec3 av=texture2D(tA,u).xyz;
       if(dof>0.){float zc=zf(u),z1=zf(u+vec2(px.x,0.)),z2=zf(u-vec2(px.x,0.)),z3=zf(u+vec2(0.,px.y)),z4=zf(u-vec2(0.,px.y)),co=(cf(zc)*2.+cf(z1)+cf(z2)+cf(z3)+cf(z4))/6.;co=min(co,cf(min(zc,min(min(z1,z2),min(z3,z4))))+.02);if(co>.02){vec3 s=c;float n=1.;for(int i=0;i<28;i++){float a=float(i)*2.399963,r=sqrt(float(i)+.5)/5.3;vec2 o=u+vec2(cos(a)*px.x,sin(a)*px.y)*r*co*15.;float z=texture2D(tA,o).z;float k=z>zc-.15?1.:.25;s+=C(o)*k;n+=k;}c=mix(c,s/n,smoothstep(.02,.22,co));}}
       float lum=dot(c,vec3(.3,.6,.1));c*=mix(vec3(av.x),vec3(1.),smoothstep(.8,6.,lum)*.6)*mix(vec3(1.03,.985,.95),vec3(1.),av.x);
       c+=sCol*av.y;c=mix(c,texture2D(tB,u).rgb*.18,0.)+texture2D(tB,u).rgb*bloom;
       c*=ex;c=AgXToneMapping(c);c=saturate(c);
       c=pow(c,vec3(1./2.2));vec3 lo=lift,hi=gain;float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,sat);c=c*hi+lo*(1.-c)*(1.-c);c=mix(c,c*c*(3.-2.*c),.42);
       vec2 e=(u-.5)*vec2(1.,.82);float r2=dot(e,e);c*=1.-vig*smoothstep(.08,.55,r2);c=mix(c,vec3(.32,.01,.0),pain*smoothstep(.05,.42,r2)*.8);
       c+=(hs(gl_FragCoord.xy*.7+fract(t)*61.)-.5)*.022*(1.-L*.6);c*=fade;gl_FragColor=vec4(c,1.);}`,{tC:{value:null},tA:{value:null},tB:{value:null},tD:{value:null},iPV:{value:new T.Matrix4},pPV:{value:new T.Matrix4},sCol:{value:new T.Color},lift:{value:new T.Vector3},gain:{value:new T.Vector3(1,1,1)},px:{value:new T.Vector2},ex:{value:1},mb:{value:.35},t:{value:0},vig:{value:.55},sat:{value:1.06},pain:{value:0},fade:{value:1},bloom:{value:.06},sharp:{value:.35},foc:{value:2},dof:{value:0}});
  }
  size(w,h){w=Math.max(8,w|0);h=Math.max(8,h|0);this.w=w;this.h=h;this.main.setSize(w,h);const w2=w>>1,h2=h>>1;this.a.setSize(w2,h2);this.b.setSize(w2,h2);let a=w2,b=h2;for(const p of this.bl){p[0].setSize(Math.max(2,a),Math.max(2,b));p[1].setSize(Math.max(2,a),Math.max(2,b));a>>=1;b>>=1}}
  pass(m,t){this.tri.material=m;this.r.setRenderTarget(t);this.r.render(this.sc,this.cam)}
  render(scene,cam,sun,t,frame){const r=this.r;r.setRenderTarget(this.main);r.clear();r.render(scene,cam);const A=this.mA.uniforms,F=this.mF.uniforms;
    A.tD.value=this.main.depthTexture;const sm=sun&&sun.shadow.map;A.tS.value=sm?sm.depthTexture:this.dum||(this.dum=mkDum(this.r));A.iP.value.copy(cam.projectionMatrixInverse);A.iV.value.copy(cam.matrixWorld);A.cP.value.setFromMatrixPosition(cam.matrixWorld);A.px.value.set(2/this.w,2/this.h);A.fr.value=0;A.P11.value=cam.projectionMatrix.elements[5];A.t.value=t;if(sm)A.sM.value.copy(sun.shadow.matrix);const dd=A.dens.value;if(!sm)A.dens.value=0;this.pass(this.mA,this.a);A.dens.value=dd;
    const B=this.mB.uniforms;B.tA.value=this.a.texture;B.dr.value.set(2/this.w,0);this.pass(this.mB,this.b);B.tA.value=this.b.texture;B.dr.value.set(0,2/this.h);this.pass(this.mB,this.a);
    const D=this.mD.uniforms;let src=this.main.texture,sw=this.w,sh=this.h;this.bl.forEach((p,i)=>{D.tA.value=src;D.px.value.set(.5/sw*(i?1:1),.5/sh);D.th.value=i?0:F.thr??1.6;this.pass(this.mD,p[0]);src=p[0].texture;sw=p[0].width;sh=p[0].height});const U=this.mU.uniforms;let up=this.bl[4][0].texture;for(let i=3;i>=0;i--){U.tA.value=this.bl[i][0].texture;U.tB.value=up;U.px.value.set(1/this.bl[i+1][0].width,1/this.bl[i+1][0].height);this.pass(this.mU,this.bl[i][1]);up=this.bl[i][1].texture}
    const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);F.tC.value=this.main.texture;F.tA.value=this.a.texture;F.tB.value=up;F.tD.value=this.main.depthTexture;F.iPV.value.copy(pv).invert();F.pPV.value.copy(this.cut?pv:this.pv);this.cut=false;this.pv.copy(pv);F.px.value.set(1/this.w,1/this.h);F.t.value=t%100;this.pass(this.mF,null)}
}
function mkDum(R){const d=new T.DepthTexture(2,2,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;const r=new T.WebGLRenderTarget(2,2);r.depthTexture=d;R.initRenderTarget(r);return d}
