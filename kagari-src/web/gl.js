// 絵を画面に出す所（WebGL2）。舞台は 2560×1440 の座標。順番：背景 → 影 → 人と敵 → 火・粒 → にじみ → 色
import {Rec} from '../art/pt.js';
export const SW=2560,SH=1440,FEET=934;
const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const NO=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const F_BG=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D tF,tE,tD,tA;uniform vec4 uC;uniform float T,uFG,uEG,uDim,uFogK,uAmt;uniform vec3 uFog,uFogW,uTC;uniform vec3 uTo[8];uniform int uTn;uniform vec4 uBl[9];uniform vec2 uFeet;uniform vec4 uFl;uniform float uWat;uniform vec4 uVr;${NO}
vec2 mr(vec2 q){return vec2(uVr.x>0.?1.-q.x:q.x,q.y);}
void main(){vec2 s=vec2(u.x,1.-u.y);vec2 c=(s-vec2(.5,.52))/uC.z+vec2(.5,.52);float d=texture(tD,mr(vec2(.5+uVr.z,.64)+(c-vec2(.5,.64))*uVr.y)).r;float par=mix(1.6,.25,smoothstep(.22,.62,d));vec2 q=c+uC.xy*par;
 q=vec2(.5+uVr.z,.64)+(q-vec2(.5,.64))*uVr.y;d=texture(tD,mr(q)).r;
 if(uWat>0.&&q.y>.60){float k=smoothstep(.60,.72,q.y);q.x+=sin(q.y*190.+T*1.7)*.0011*k*uWat;q.y+=sin(q.x*70.+T*1.1+q.y*60.)*.0010*k*uWat;}
 vec3 f=texture(tF,mr(q)).rgb,e=texture(tE,mr(q)).rgb;f*=f*4.;e*=e*4.;float ws=.02,w=.02;for(int i=0;i<uTn;i++){vec2 v=(q-uTo[i].xy)*vec2(1.78,1.);float k=exp(-dot(v,v)*9.);ws+=k;w+=k*uTo[i].z;}float fl=w/ws;
 vec3 col=f*uTC*uFG*fl+e*uEG;
 float dm=d*40.;float n=fbm(vec2(q.x*5.-T*.035,q.y*9.+T*.012))*.65+fbm(vec2(q.x*11.+T*.05,q.y*16.))*.35;float fg=(1.-exp(-max(0.,dm-9.)*.052*uFogK))*(.35+1.1*n);float low=smoothstep(.40,.64,q.y)*smoothstep(1.02,.62,q.y)*uFogK*.32*smoothstep(.35,.75,n);
 vec3 fc=uFog;for(int i=0;i<uTn;i++){vec2 v=(q-uTo[i].xy)*vec2(1.78,1.);fc+=uFogW*uTo[i].z*exp(-length(v)*7.5);}
 col=mix(col,fc,clamp(fg*.55+low,0.,.85));
 for(int i=0;i<uTn;i++){vec2 v=(q-uTo[i].xy)*vec2(1.78,1.);float r=length(v);col+=uFogW*uTo[i].z*(.10*exp(-r*11.)+.35*exp(-r*42.));}
 // 足もとの影（丸い接地の影＋灯りの反対がわへ のびる影）
 float sh=0.;vec2 px=s*vec2(2560.,1440.);for(int i=0;i<9;i++){vec4 b=uBl[i];if(b.z<=0.)continue;vec2 v=(px-b.xy)/vec2(b.z,b.z*.17);sh=max(sh,b.w*exp(-dot(v,v)*1.6));}
 float dy=px.y-uFeet.x;if(dy>-6.){float acc=0.;for(int i=0;i<6;i++){float j=float(i)-2.5;vec2 z=vec2(px.x+j*(3.+dy*.10),uFeet.x-(dy+4.)*3.4+j*2.);acc+=texture(tA,vec2(z.x/2560.,1.-z.y/1440.)).a;}sh=max(sh,acc/6.*.62*smoothstep(170.,0.,dy));}
 {float lm=dot(col,vec3(.3,.59,.11));float hi=smoothstep(.55,1.1,lm);col=mix(mix(vec3(lm)*normalize(uFog+.02)*1.5,col,.74)*.80,col,hi);}col*=1.-sh*.82;col*=uDim;col+=uFl.rgb*uFl.a*(.3+.7*exp(-dm*.05));o=vec4(col,1.);}`;
const V_A=`#version 300 es
in vec2 p;in vec2 t;in vec4 c;out vec2 u;out vec4 k;void main(){u=t;k=c;gl_Position=vec4(p.x/1280.-1.,1.-p.y/720.,0,1);}`;
const F_A=`#version 300 es
precision highp float;in vec2 u;in vec4 k;out vec4 o;uniform sampler2D t0;void main(){vec4 c=texture(t0,u);if(c.a>0.){vec3 q=c.rgb/c.a;c.rgb=pow(q,vec3(2.1))*c.a*1.12;}c.rgb*=1.+k.z*2.2;c.rgb=mix(c.rgb,vec3(1.,.96,.9)*c.a*1.3,k.y);c*=k.x;o=c;}`;
const F_AC=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D tA;uniform vec3 uTo[8];uniform int uTn;uniform vec3 uTC,uAmb,uRimC,uCool;uniform float uDim;uniform vec4 uMb,uMv;uniform vec2 uFeet;
float A(vec2 p){return texture(tA,p).a;}
void main(){vec2 mv=vec2(0.);float m=max(exp(-pow((u.x-uMb.x)/uMb.y,2.))*step(.0001,abs(uMb.z)+abs(uMb.w)),0.);mv=uMb.zw*m;m=max(exp(-pow((u.x-uMv.x)/uMv.y,2.))*step(.0001,abs(uMv.z)+abs(uMv.w)),0.);mv+=uMv.zw*m;
 vec4 c=texture(tA,u);if(dot(mv,mv)>1e-7){vec4 s=c*2.;for(int i=1;i<6;i++){s+=texture(tA,u-mv*float(i)/5.)*(1.-float(i)*.12);}c=s/(2.+3.2);}
 if(c.a<.004){o=vec4(0.);return;}
 vec2 px=vec2(1./2560.,1./1440.);float wl=0.,wr=0.,fl=0.,ws=.001;for(int i=0;i<uTn;i++){vec2 v=(vec2(u.x,1.-u.y)-uTo[i].xy)*vec2(1.78,1.);float k=uTo[i].z*exp(-dot(v,v)*5.);if(v.x>0.)wl+=k;else wr+=k;fl+=k;ws+=exp(-dot(v,v)*5.);}
 float a=c.a;float rl=0.,rr=0.,ed=0.;for(int i=1;i<=3;i++){float r=float(i)*2.3;rl+=1.-A(u+vec2(-r*1.2,r*.8)*px);rr+=1.-A(u+vec2(r*1.2,r*.8)*px);ed+=1.-A(u+vec2(0.,-r*2.4)*px);}
 vec3 col=c.rgb;float hy=clamp((u.y-(1.-uFeet.x/1440.))/.36,0.,1.);
 col*=mix(uAmb*.80,vec3(1.03,1.,.98),smoothstep(-.12,.75,hy));col*=mix(vec3(1.),uTC*.5+.72,.55*min(1.,fl));
 col+=uRimC*(rl*min(1.2,wl)+rr*min(1.2,wr))*.035*a;col+=uCool*(max(0.,.5-wl)*rl+max(0.,.5-wr)*rr)*.05*a;col*=1.-ed*.10;
 o=vec4(col*uDim,a);}`;
const V_P=`#version 300 es
in vec2 p;in vec4 i0;in vec4 i1;in vec4 i2;out vec2 u;out vec4 c;out vec2 e;void main(){vec2 q=p*i0.zw;float s=sin(i1.x),k=cos(i1.x);q=vec2(q.x*k-q.y*s,q.x*s+q.y*k)+i0.xy;float n=i1.y;u=(vec2(mod(n,4.),floor(n/4.))+(p*.98+.5))/4.;c=i2;e=i1.zw;gl_Position=vec4(q.x/1280.-1.,1.-q.y/720.,0,1);}`;
const F_P=`#version 300 es
precision highp float;in vec2 u;in vec4 c;in vec2 e;out vec4 o;uniform sampler2D t0;void main(){vec4 t=texture(t0,u);float a=t.a*c.a*smoothstep(e.x-.18,e.x+.02,t.b);vec3 k=mix(c.rgb,vec3(1.,.98,.92)*max(c.r,max(c.g,c.b)),t.r*t.r*.9);o=vec4(k*a,a*(1.-e.y));}`;
const F_FL=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec4 uP;uniform float T,uS;uniform vec3 uK;${NO}
void main(){vec2 s=vec2(u.x*2560.,(1.-u.y)*1440.);vec2 q=(s-uP.xy)/uP.z;q.y=-q.y;if(abs(q.x)>1.2||q.y<-.5||q.y>2.4){discard;}
 float t=T*1.35+uS*7.;float y=q.y;float sw=(vn(vec2(uS*9.,y*1.3-t*1.5))-.5)*.55*smoothstep(0.,1.6,y);float x=q.x+sw;float n=vn(vec2(x*3.2+uS,y*2.1-t*2.6))*.6+vn(vec2(x*6.5,y*4.6-t*4.))*.4;float w=.42*pow(max(0.,1.-y/2.05),.62)*smoothstep(-.28,.18,y);float d=w-abs(x)+(n-.52)*.42*smoothstep(-.05,.9,y);
 float a1=smoothstep(.0,.035,d),a2=smoothstep(.10,.13,d),a3=smoothstep(.215,.245,d);vec3 c=mix(vec3(2.1,.42,.06),vec3(2.7,1.15,.20),a2);c=mix(c,vec3(3.2,2.5,1.25),a3);c*=uK*uP.w;o=vec4(c*a1,a1*.9);}`;
const F_DN=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t0;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 c=min(texture(t0,u+vec2(x,y)*px).rgb,vec3(6.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,l);}s+=c*(2.-abs(float(x)))*(2.-abs(float(y)));}o=vec4(s/16.,1.);}`;
const F_UP=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t0,t1;uniform vec2 px;uniform float k;void main(){vec3 s=texture(t0,u).rgb*4.;s+=(texture(t0,u+px*vec2(1,1)).rgb+texture(t0,u+px*vec2(-1,1)).rgb+texture(t0,u+px*vec2(1,-1)).rgb+texture(t0,u+px*vec2(-1,-1)).rgb)*2.;s+=texture(t0,u+px*vec2(1.6,0)).rgb+texture(t0,u-px*vec2(1.6,0)).rgb+texture(t0,u+px*vec2(0,1.6)).rgb+texture(t0,u-px*vec2(0,1.6)).rgb;o=vec4(texture(t1,u).rgb+s/16.*k,1.);}`;
const F_FIN=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t0,t1,tP;uniform float T,uB,uV,uHurt,uSat,uExp,uMix;uniform vec3 uLift,uGain;uniform vec2 uSh;${NO}
void main(){vec2 q=u+uSh;vec3 c=texture(t0,q).rgb;c+=texture(t1,q).rgb*uB;if(uMix>0.)c=mix(c,texture(tP,u).rgb,uMix);c*=uExp;
 vec3 x=c;c=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c=c*uGain+uLift*(1.-l)*(1.-l);c=mix(c,c*c*(3.-2.*c),.22);
 vec2 v=(u-.5)*vec2(1.12,1.);float vg=smoothstep(.30,.86,length(v));c*=1.-vg*uV;c=mix(c,vec3(.55,.03,.05),min(uHurt,1.)*.62*smoothstep(.42,.92,length(v)));c+=(h2(u*vec2(1931.,1117.)+fract(T)*37.)-.5)*.018;o=vec4(c,1.);}`;
export class GL{
 constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!g)throw Error('この端末では 絵を出せません（WebGL2）');this.hf=!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'));g.getExtension('OES_texture_float_linear');this.P={};for(const[n,v,f]of[['bg',VS,F_BG],['a',V_A,F_A],['ac',VS,F_AC],['p',V_P,F_P],['fl',VS,F_FL],['dn',VS,F_DN],['up',VS,F_UP],['fin',VS,F_FIN]])this.P[n]=this.prog(v,f);
  this.q=g.createVertexArray();g.bindVertexArray(this.q);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  this.av=g.createVertexArray();g.bindVertexArray(this.av);this.ab=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.ab);this.vd=new Float32Array(8*60000);for(const[i,n,o]of[[0,2,0],[1,2,8],[2,4,16]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,32,o)}
  this.pv=g.createVertexArray();g.bindVertexArray(this.pv);const pb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,pb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);this.pb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.pb);this.pd=new Float32Array(12*4000);for(let i=0;i<3;i++){g.enableVertexAttribArray(i+1);g.vertexAttribPointer(i+1,4,g.FLOAT,false,48,i*16);g.vertexAttribDivisor(i+1,1)}g.bindVertexArray(null);
  this.T={};this.q_=1;this.rt=null;this.size();this.black=this.solid(0,0,0,255)}
 prog(v,f){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}['p','t','c'].forEach((n,i)=>v===V_A&&g.bindAttribLocation(p,i,n));if(v===V_P)['p','i0','i1','i2'].forEach((n,i)=>g.bindAttribLocation(p,i,n));if(v===VS)g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]={l:g.getUniformLocation(p,a.name),t:a.type,n:a.size}}return{p,u}}
 use(n,o){const g=this.g,P=this.P[n];g.useProgram(P.p);let t=0;for(const k in o){const u=P.u[k];if(!u)continue;const v=o[k];switch(u.t){case g.SAMPLER_2D:g.activeTexture(g.TEXTURE0+t);g.bindTexture(g.TEXTURE_2D,v||this.black);g.uniform1i(u.l,t++);break;case g.FLOAT:g.uniform1f(u.l,v);break;case g.INT:g.uniform1i(u.l,v);break;case g.FLOAT_VEC2:g.uniform2fv(u.l,v);break;case g.FLOAT_VEC3:g.uniform3fv(u.l,v);break;case g.FLOAT_VEC4:g.uniform4fv(u.l,v);break}}}
 full(){const g=this.g;g.bindVertexArray(this.q);g.drawArrays(g.TRIANGLES,0,3)}
 solid(...c){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(c));return t}
 tex(im,o={}){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!o.pm);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(o.mip){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t}
 fbo(w,h,f=true){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(f&&this.hf)g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);const b=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,b);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,b,w,h}}
 size(){const c=this.cv,r=c.getBoundingClientRect();const k=Math.min(window.devicePixelRatio||1,2)*this.q_;let w=Math.max(320,Math.round(r.width*k)),h=Math.max(180,Math.round(r.height*k));const m=Math.min(1,2560*this.q_/w);w=Math.round(w*m);h=Math.round(h*m);if(this.rt&&c.width===w&&c.height===h)return;c.width=w;c.height=h;const g=this.g;if(this.rt)for(const f of this.rt.all){g.deleteTexture(f.t);g.deleteFramebuffer(f.b)}const a=this.fbo(w,h),s=this.fbo(w,h),pv=this.fbo(w,h),B=[];let x=w,y=h;for(let i=0;i<5;i++){x=Math.max(2,x>>1);y=Math.max(2,y>>1);B.push(this.fbo(x,y))}const U=B.slice(0,4).map(b=>this.fbo(b.w,b.h));this.rt={a,s,pv,B,U,all:[a,s,pv,...B,...U]};this.fresh=1}
 to(f){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,f?f.b:null);g.viewport(0,0,f?f.w:this.cv.width,f?f.h:this.cv.height)}
 // 部品の並び → 三角形
 begin(){this.vn=0;this.dc=[];this.cx=1;this.cz=1}
 actor(A,x,y,s,flip,draw,o={}){const M=A.meta,st=this.vn;const cz=this.cam.z,cx=this.cam.x,cy=this.cam.y;const X=(x-1280)*cz+1280-cx*2560*cz,Y=(y-749)*cz+749-cy*1440*cz;const S=s*cz;const V=this.vd;let n=this.vn;const al=o.a??1,wh=o.w||0;
  const r=new Rec((nm,f,m,a,q)=>{const p=M.p[nm];if(!p)return;const x0=p[4],y0=p[5],w=p[2]/M.s,h=p[3]/M.s;const b=q.b||0;const nx=b&&q.ax?6:1,ny=b?8:1;const a0=q.y0??y0;const pt=(i,j)=>{const u=i/nx,v=j/ny;let lx=x0+w*u,ly=y0+h*v;if(b){if(q.fl){const k=Math.max(0,(a0-ly)/h);lx+=b*Math.sin(o.t*8+k*3.4+x)*k*k*1.3}else if(q.ax){const k=Math.abs(lx)/Math.max(60,w);ly+=b*k*k;lx+=b*.2*k*k*Math.sin(o.t*2+k*3)}else{const k=Math.max(0,(ly-a0)/h);lx+=b*k*k+b*.22*Math.sin(o.t*2.3-k*3.2)*k}}const wx=m[0]*lx+m[2]*ly+m[4],wy=m[1]*lx+m[3]*ly+m[5];return[X+(flip?-1:1)*wx*S,Y+wy*S,(p[0]+p[2]*u)/M.w,(p[1]+p[3]*v)/M.h]};
   const gl=q.glow?1:0;const row=[];for(let j=0;j<=ny;j++){const R=[];for(let i=0;i<=nx;i++)R.push(pt(i,j));row.push(R)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const A=row[j][i],B=row[j][i+1],C=row[j+1][i],D=row[j+1][i+1];for(const q of[A,B,C,B,D,C]){V[n++]=q[0];V[n++]=q[1];V[n++]=q[2];V[n++]=q[3];V[n++]=al*a;V[n++]=wh;V[n++]=gl;V[n++]=0}}});draw(r);this.vn=n;if(n>st)this.dc.push([A.t,st/8,(n-st)/8])}
 sprites(L,add){const g=this.g;if(!L.length)return;const D=this.pd;let n=0;const z=this.cam.z,cx=this.cam.x*2560,cy=this.cam.y*1440;for(const p of L){if(n>=4000)break;const o=n*12;D[o]=p.ui?p.x:(p.x-1280)*z+1280-cx*z;D[o+1]=p.ui?p.y:(p.y-749)*z+749-cy*z;D[o+2]=p.w*z;D[o+3]=p.h*z;D[o+4]=p.r||0;D[o+5]=p.n||0;D[o+6]=p.e??-1;D[o+7]=add?1:0;D[o+8]=p.c[0];D[o+9]=p.c[1];D[o+10]=p.c[2];D[o+11]=p.a??1;n++}g.bindVertexArray(this.pv);g.bindBuffer(g.ARRAY_BUFFER,this.pb);g.bufferData(g.ARRAY_BUFFER,D.subarray(0,n*12),g.DYNAMIC_DRAW);this.use('p',{t0:this.T.fx});g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)}
 // W＝いまの場面 {bg, torch, look, T, blobs, sprites, …}
 frame(W){const g=this.g,R=this.rt,L=W.look;g.disable(g.DEPTH_TEST);g.disable(g.BLEND);
  this.to(R.a);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);if(this.vn){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindVertexArray(this.av);g.bindBuffer(g.ARRAY_BUFFER,this.ab);g.bufferData(g.ARRAY_BUFFER,this.vd.subarray(0,this.vn),g.DYNAMIC_DRAW);for(const[t,s,n]of this.dc){this.use('a',{t0:t});g.drawArrays(g.TRIANGLES,s,n)}g.disable(g.BLEND)}
  const V=W.vr||{fl:0,k:.972,ox:0,fk:1};const to=new Float32Array(24),ta=new Float32Array(24);W.torch.forEach((t,i)=>{if(i<8){to[i*3]=t[0];to[i*3+1]=t[1];to[i*3+2]=t[2];ta[i*3]=(t[0]-.5-V.ox)/V.k+.5;ta[i*3+1]=(t[1]-.64)/V.k+.64;ta[i*3+2]=t[2]}});const bl=new Float32Array(36);(W.blobs||[]).slice(0,9).forEach((b,i)=>bl.set(b,i*4));const cm=this.cam;const ft=[(FEET-749)*cm.z+749-cm.y*1440*cm.z,0];
  this.to(R.s);this.use('bg',{tF:W.bg.f,tE:W.bg.e,tD:W.bg.d,tA:R.a.t,uC:[cm.x,cm.y,cm.z,0],T:W.T,uFG:L.fg,uEG:L.eg,uDim:W.dim??1,uFogK:L.fk*V.fk,uFog:L.fog,uFogW:L.fw,uTC:L.tc,uTo:to,uTn:Math.min(8,W.torch.length),uBl:bl,uFeet:ft,uFl:W.flash||[0,0,0,0],uWat:L.wat||0,uVr:[V.fl,V.k,V.ox,0]});this.full();
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);for(const t of W.torch)if(t[3]){const k=V.k;const px=((t[0]-.5-V.ox)/k+.5),py=((t[1]-.64)/k+.64);const pr=.95;const X=((px-cm.x*pr)*2560-1280)*cm.z+1280,Y=((py-cm.y*pr)*1440-749)*cm.z+749;const S=t[3]*cm.z*(.972/V.k);const x0=Math.max(0,Math.floor((X-S*1.3)/2560*R.s.w)),x1=Math.min(R.s.w,Math.ceil((X+S*1.3)/2560*R.s.w)),y0=Math.max(0,Math.floor((1-(Y+S*.6)/1440)*R.s.h)),y1=Math.min(R.s.h,Math.ceil((1-(Y-S*2.4)/1440)*R.s.h));if(x1<=x0||y1<=y0)continue;g.enable(g.SCISSOR_TEST);g.scissor(x0,y0,x1-x0,y1-y0);this.use('fl',{uP:[X,Y,S,t[2]*(W.dim??1)],T:W.T,uS:t[4]||0,uK:L.flk||[1,1,1]});this.full();g.disable(g.SCISSOR_TEST)}
  this.sprites(W.back||[],0);
  this.use('ac',{tA:R.a.t,uTo:ta,uTn:Math.min(8,W.torch.length),uTC:L.tc,uAmb:L.amb,uRimC:L.rim,uCool:L.cool,uDim:W.adim??1,uMb:W.mb||[0,1,0,0],uMv:W.mv||[0,1,0,0],uFeet:ft});this.full();
  this.sprites(W.spA||[],0);this.sprites(W.spB||[],1);g.disable(g.BLEND);
  let src=R.s;R.B.forEach((b,i)=>{this.to(b);this.use('dn',{t0:src.t,px:[1/src.w,1/src.h],th:i?0:.85});this.full();src=b});let up=R.B[4];for(let i=3;i>=0;i--){this.to(R.U[i]);this.use('up',{t0:up.t,t1:R.B[i].t,px:[1/up.w,1/up.h],k:.85});this.full();up=R.U[i]}
  this.to(null);this.use('fin',{t0:R.s.t,t1:up.t,T:W.T,uB:.11,uV:.62,uHurt:W.hurt||0,uSat:(W.sat??1)*L.sat,uExp:L.exp*(W.exp??1),uMix:0,uLift:L.lift,uGain:L.gain,uSh:W.sh||[0,0]});this.full();g.bindVertexArray(null)}
}
// 粒の絵（4×4）：0 点 1 火花 2 煙 3 斬りあと 4 輪 5 きらめき 6 破片 7 葉 8 しずく 9 札 10 光の柱 11 突き 12 炎 13 雪 14 六角の盾 15 割れ
export function fxAtlas(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');const D=g.createImageData(1024,1024),d=D.data;const cell=(n,f)=>{const X=(n%4)*256,Y=(n>>2)*256;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=(x-127.5)/127.5,v=(y-127.5)/127.5;const[a,r,b]=f(u,v,Math.hypot(u,v),Math.atan2(v,u));const i=((Y+y)*1024+X+x)*4;d[i]=Math.max(0,Math.min(1,r))*255;d[i+2]=Math.max(0,Math.min(1,b??1))*255;d[i+3]=Math.max(0,Math.min(1,a))*255}};const s=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 cell(0,(u,v,r)=>[Math.pow(Math.max(0,1-r),2.2),s(.5,0,r)]);
 cell(1,(u,v)=>{const w=.10*(1-Math.abs(u))+.004;const k=Math.max(0,1-Math.abs(v)/w)*s(1,.6,Math.abs(u));return[k,k*.8]});
 cell(2,(u,v,r,a)=>{let k=0;for(const[x,y,R]of[[-.25,.1,.5],[.3,.12,.46],[0,-.25,.52],[.1,.3,.42],[-.35,-.2,.36]])k=Math.max(k,s(R,R*.62,Math.hypot(u-x,v-y)));return[k*.9,s(.2,-.6,v)*.35]});
 cell(3,(u,v)=>{const y=v+.42,R=1.12,q=Math.hypot(u,y-1.12+.18);const w=.34*Math.pow(Math.max(0,1-u*u),.9);const o=Math.abs(q-.98)/Math.max(.001,w*.5);const k=s(1,.55,o)*s(1,.9,Math.abs(u));return[k,s(.75,.05,o+(q<.98?.25:0)),(1-(u*.5+.5))*.9+.1]});
 cell(4,(u,v,r)=>{const k=s(.10,0,Math.abs(r-.86))*s(1,.97,r);return[k,k*.6]});
 cell(5,(u,v,r)=>{const k=Math.max(0,1-Math.abs(u)*Math.abs(v)*90-r)*s(1,.2,r);return[Math.min(1,k*1.4),k]});
 cell(6,(u,v)=>{const k=(v>-.8+Math.abs(u)*1.2&&v<.7-u*.5&&u>-.6&&u<.5)?1:0;return[k,u<0?.5:.05]});
 cell(7,(u,v)=>{const w=.42*(1-u*u);const k=s(w,w-.05,Math.abs(v));return[Math.abs(u)<1?k:0,Math.abs(v)<.04?.5:v<0?.25:0]});
 cell(8,(u,v)=>{const y=(v+.85)/1.6;const w=y<0||y>1?0:.42*Math.sin(Math.pow(y,1.6)*Math.PI);const k=w?s(w,w-.06,Math.abs(u)):0;return[k,Math.hypot(u+.12,v-.2)<.12?1:.1]});
 cell(9,(u,v)=>{const k=Math.abs(u)<.62&&Math.abs(v)<.88?1:0;const e=Math.abs(u)>.54||Math.abs(v)>.80;return[k,e?.7:(Math.abs(u)+Math.abs(v)<.4?.45:.02)]});
 cell(10,(u,v)=>{const k=s(.5,0,Math.abs(u))*s(1,.3,v)*s(-1,-.5,v);return[k,s(.18,0,Math.abs(u))]});
 cell(11,(u,v)=>{const w=.16*Math.pow((u+1)/2,1.6)*(u>.8?(1-u)*5:1);const k=s(w,w*.4,Math.abs(v));return[w>0?k:0,s(w*.6,0,Math.abs(v)),1-(u*.5+.5)]});
 cell(12,(u,v)=>{const y=(1-v)/2;const w=.55*Math.pow(Math.max(0,1-y),.7)*s(0,.18,y);const x=u+.12*Math.sin(y*6);const k=s(w,w-.05,Math.abs(x));return[k,s(w*.55,w*.5,Math.abs(x))*.9]});
 cell(13,(u,v,r)=>[s(.5,.2,r),.8]);
 cell(14,(u,v,r,a)=>{const h=Math.max(Math.abs(u)*.866+Math.abs(v)*.5,Math.abs(v));const e=s(.07,0,Math.abs(h-.82));const f=h<.82?.16+.2*Math.max(0,h-.3):0;return[Math.max(e,f),e*.9]});
 cell(15,(u,v,r,a)=>{const n=7,k=((a/Math.PI/2*n)%1+1)%1;const j=Math.sin(Math.floor(a/Math.PI/2*n+n)*12.9)*.5+.5;const w=.05*(1-r)+.004;const q=Math.abs(k-.5)*r*.9;const e=s(w,0,Math.abs(q-.0))*(r<.55+.45*j?1:0);return[e,e]});
 g.putImageData(D,0,0);return c}
