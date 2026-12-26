// 描く道具（WebGL2）：板を まとめて描く・光の にじみ・まわりへの 照り返し・色の仕上げ・文字
(function(root){'use strict';
const VS=`#version 300 es
layout(location=0) in vec2 p;layout(location=1) in vec2 uv;layout(location=2) in vec4 col;layout(location=3) in vec4 k;
uniform vec2 R;uniform vec3 V;out vec2 vu;out vec4 vc;out vec4 vk;out vec2 vs;
void main(){vu=uv;vc=col;vk=k;vec2 q=(p-R*.5)*V.z+R*.5+V.xy;vs=q/R;gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0,1);}`;
// k.x=足す光（0〜1） k.y=白くする k.z=明るさの倍率 k.w=照り返しを うける量
const FS=`#version 300 es
precision highp float;in vec2 vu;in vec4 vc;in vec4 vk;in vec2 vs;uniform sampler2D T;uniform sampler2D L;out vec4 o;
void main(){vec4 t=texture(T,vu);vec3 c=t.rgb*t.rgb;float a=t.a;// ガンマ2 と みなして 光の計算へ
c*=vc.rgb;c=mix(c,vec3(1.15),vk.y);c*=vk.z;
if(vk.w>0.){vec3 l=texture(L,vec2(vs.x,1.-vs.y)).rgb;c+=c*l*vk.w*1.1+l*vk.w*.02;}
if(vk.x<.01&&vk.z<1.01)c=min(c,vec3(.93));// 光っていない物は にじませない
float al=a*vc.a;o=vec4(c*al,al*(1.-vk.x));}`;
const VQ=`#version 300 es
out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const FD=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D T;uniform vec2 px;uniform float th;out vec4 o;
void main(){vec3 s=vec3(0);s+=texture(T,u).rgb*4.;s+=texture(T,u+px*vec2(-1,-1)).rgb;s+=texture(T,u+px*vec2(1,-1)).rgb;s+=texture(T,u+px*vec2(-1,1)).rgb;s+=texture(T,u+px*vec2(1,1)).rgb;s/=8.;
if(th>0.){float m=max(s.r,max(s.g,s.b));s*=smoothstep(th,th+.9,m);s=min(s,vec3(6));}o=vec4(s,1);}`;
const FU=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D T;uniform sampler2D B;uniform vec2 px;uniform float w;out vec4 o;
void main(){vec3 s=vec3(0);s+=texture(T,u+px*vec2(-2,0)).rgb+texture(T,u+px*vec2(2,0)).rgb+texture(T,u+px*vec2(0,2)).rgb+texture(T,u+px*vec2(0,-2)).rgb;s+=2.*(texture(T,u+px*vec2(-1,1)).rgb+texture(T,u+px*vec2(1,1)).rgb+texture(T,u+px*vec2(1,-1)).rgb+texture(T,u+px*vec2(-1,-1)).rgb);o=vec4(texture(B,u).rgb+s/12.*w,1);}`;
const FC=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D T,B;uniform vec3 lift,gam,gain;uniform float sat,vig,bl,t,wh;uniform vec2 R;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
void main(){vec3 c=texture(T,u).rgb+texture(B,u).rgb*bl;c+=wh;
vec2 q=(u-.5)*vec2(R.x/R.y,1.);c*=1.-vig*smoothstep(.45,1.15,length(q));
// 明るい所だけ なだらかに 丸める（中間の色は そのまま）
vec3 x=max(c,0.);c=mix(x,1.-exp(-(x-.62)/.38)*.38,step(.62,x));
c=sqrt(c);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);
c=c*gain+lift*(1.-c);c=pow(max(c,0.),1./gam);c=mix(c,c*c*(3.-2.*c),.16);
c+=(h(gl_FragCoord.xy)-.5)*.012;o=vec4(c,1);}`;
const HX={};function hex(h){let v=HX[h];if(v)return v;const n=parseInt(h.slice(1),16);const f=x=>{x/=255;return x*x;};return HX[h]=[f(n>>16),f(n>>8&255),f(n&255)];}
class GLR{
  constructor(cv){const gl=this.gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw new Error('WebGL2 が 使えません');this.cv=cv;
    this.hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
    const pr=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return{p,u};};
    this.ps=pr(VS,FS);this.pd=pr(VQ,FD);this.pu=pr(VQ,FU);this.pc=pr(VQ,FC);
    this.MAX=6000;this.n=0;this.buf=new Float32Array(this.MAX*4*12);this.vb=gl.createBuffer();this.va=gl.createVertexArray();this.v0=gl.createVertexArray();gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,this.buf.byteLength,gl.DYNAMIC_DRAW);
    for(const[i,s,o]of[[0,2,0],[1,2,2],[2,4,4],[3,4,8]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,48,o*4);}
    const ix=new Uint16Array(this.MAX*6);for(let i=0;i<this.MAX;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
    this.white=this.tex(this.dot((c,n)=>{c.fillStyle='#fff';c.fillRect(0,0,n,n);},4));
    this.soft=this.tex(this.dot((c,n)=>{const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(.7,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n);},128));
    this.ring=this.tex(this.dot((c,n)=>{c.strokeStyle='#fff';c.lineWidth=n*.05;c.shadowColor='#fff';c.shadowBlur=n*.05;c.beginPath();c.arc(n/2,n/2,n*.42,0,7);c.stroke();},256));
    this.spark=this.tex(this.dot((c,n)=>{const h=n/2;for(const[a,l,w]of[[0,.5,.05],[Math.PI/2,.5,.05],[Math.PI/4,.26,.04],[-Math.PI/4,.26,.04]]){c.save();c.translate(h,h);c.rotate(a);const g=c.createLinearGradient(-n*l,0,n*l,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(-n*l,0);c.quadraticCurveTo(0,n*w*.2,0,n*w);c.quadraticCurveTo(0,n*w*.2,n*l,0);c.quadraticCurveTo(0,-n*w*.2,0,-n*w);c.quadraticCurveTo(0,-n*w*.2,-n*l,0);c.fill();c.restore();}},128));
    // 上ほど こい 帯（速落としの 残像）
    this.trail=this.tex(this.dot((c,n)=>{const g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.85)');c.fillStyle=g;c.fillRect(0,0,n,n);},64));
    this.txc=new Map();this.scale=1;this.V=[0,0,1];this.grade={lift:[0,0,0],gam:[1,1,1],gain:[1,1,1],sat:1.06,vig:.35};this.wh=0;}
  dot(f,n){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c;}
  tex(src,mip,old){const gl=this.gl,t=old&&old.t||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;if(old){old.w=w;old.h=h;return old;}return{t,w,h};}
  del(t){if(t)this.gl.deleteTexture(t.t);}
  target(w,h){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(this.hdr)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h};}
  size(w,h){if(this.W===w&&this.H===h)return;const gl=this.gl;for(const q of[this.sc,...(this.bl||[]),...(this.up||[])])if(q){gl.deleteTexture(q.t);gl.deleteFramebuffer(q.f);}this.W=w;this.H=h;this.cv.width=w;this.cv.height=h;this.sc=this.target(w,h);this.bl=[];this.up=[];let a=w>>1,b=h>>1;for(let i=0;i<6;i++){this.bl.push(this.target(Math.max(2,a),Math.max(2,b)));this.up.push(this.target(Math.max(2,a),Math.max(2,b)));a>>=1;b>>=1;}
    // 字は 画面の大きさに 合わせて 作り直す
    for(const v of this.txc.values())this.del(v.t);this.txc.clear();}
  begin(){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,this.sc.f);gl.viewport(0,0,this.W,this.H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.cur=null;this.n=0;this.calls=0;this.view(0,0,1);}
  view(x,y,z){this.flush();this.V=[x,y,z];}
  flush(){if(!this.n)return;const gl=this.gl;gl.useProgram(this.ps.p);gl.uniform2f(this.ps.u.R,this.W,this.H);gl.uniform3f(this.ps.u.V,...this.V);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.cur.t);gl.uniform1i(this.ps.u.T,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.up[3].t);gl.uniform1i(this.ps.u.L,1);
    gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.buf.subarray(0,this.n*48));gl.drawElements(gl.TRIANGLES,this.n*6,gl.UNSIGNED_SHORT,0);this.n=0;this.calls++;}
  // t=絵 x,y,w,h=場所（左上） o={u:[x,y,w,h]点の範囲, rot, col, a, add, fl, br, li, ax,ay=回す中心(0〜1)}
  spr(t,x,y,w,h,o){o=o||{};if(this.cur!==t||this.n>=this.MAX){this.flush();this.cur=t;}const B=this.buf;let i=this.n*48;this.n++;const c=o.col?(typeof o.col==='string'?hex(o.col):o.col):[1,1,1],a=o.a==null?1:o.a,ad=o.add||0,fl=o.fl||0,br=o.br==null?1:o.br,li=o.li||0;
    let u0=0,v0=0,u1=1,v1=1;if(o.u){u0=o.u[0]/t.w;v0=o.u[1]/t.h;u1=(o.u[0]+o.u[2])/t.w;v1=(o.u[1]+o.u[3])/t.h;}if(o.flip){const q=u0;u0=u1;u1=q;}
    const ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay,cx=x+w*ax,cy=y+h*ay,cs=o.rot?Math.cos(o.rot):1,sn=o.rot?Math.sin(o.rot):0,sk=o.skew||0;
    for(let q=0;q<4;q++){const lx=(q===1||q===2?1-ax:-ax)*w,ly=(q>1?1-ay:-ay)*h,sx=lx-ly*sk;B[i]=cx+sx*cs-ly*sn;B[i+1]=cy+sx*sn+ly*cs;B[i+2]=q===1||q===2?u1:u0;B[i+3]=q>1?v1:v0;B[i+4]=c[0];B[i+5]=c[1];B[i+6]=c[2];B[i+7]=a;B[i+8]=ad;B[i+9]=fl;B[i+10]=br;B[i+11]=li;i+=12;}}
  rect(x,y,w,h,col,a,o){this.spr(this.white,x,y,w,h,Object.assign({col,a},o));}
  glow(x,y,r,col,a,br){this.spr(this.soft,x-r,y-r,r*2,r*2,{col,a,add:1,br:br||1});}
  // 字：1度 描いた物を とっておく
  text(s,x,y,sz,o){o=o||{};s=String(s);const px=Math.max(8,Math.round(sz/2)*2),key=s+'|'+px+'|'+(o.col||'#fff')+'|'+(o.st||'')+'|'+(o.f||'')+'|'+(o.c2||'')+'|'+(o.lw||'');let e=this.txc.get(key);
    if(!e){const c=document.createElement('canvas'),k=c.getContext('2d'),font=(o.f==='d'?`400 ${px}px "Dela Gothic One","M PLUS Rounded 1c",sans-serif`:`800 ${px}px "M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif`);k.font=font;const w=k.measureText(s).width,pad=Math.ceil(px*.32);c.width=Math.ceil(w+pad*2);c.height=Math.ceil(px*1.5+pad);k.font=font;k.textBaseline='middle';k.lineJoin='round';const my=c.height/2;
      if(o.st){k.lineWidth=px*(o.lw||.2);k.strokeStyle=o.st;k.strokeText(s,pad,my);}if(o.c2){const g=k.createLinearGradient(0,my-px*.45,0,my+px*.45);g.addColorStop(0,o.col||'#fff');g.addColorStop(1,o.c2);k.fillStyle=g;}else k.fillStyle=o.col||'#fff';k.fillText(s,pad,my);
      if(this.txc.size>340){let q=0;for(const[kk,v]of this.txc){if(this.fr-v.fr>120){this.flush();this.del(v.t);this.txc.delete(kk);if(++q>100)break;}}}
      this.flush();const cur=this.cur;e={t:this.tex(c,true),w:c.width,h:c.height,tw:w,pad};this.cur=cur;this.txc.set(key,e);}
    e.fr=this.fr;const m=(o.sc||1)*sz/px,w=e.w*m,h=e.h*m;const al=o.al||'c',X=al==='l'?x-e.pad*m:al==='r'?x-w+e.pad*m:x-w/2;const mw=o.max&&e.tw*m>o.max?o.max/(e.tw*m):1;
    this.spr(e.t,mw<1?(al==='l'?x-e.pad*m*mw:al==='r'?x-w*mw+e.pad*m*mw:x-w*mw/2):X,y-h*mw/2,w*mw,h*mw,{a:o.a,rot:o.rot,br:o.br,fl:o.fl,skew:o.skew});return e.tw*m*mw;}
  end(t){this.flush();this.fr=(this.fr||0)+1;const gl=this.gl;gl.disable(gl.BLEND);gl.bindVertexArray(this.v0);
    const pass=(p,dst,src,f)=>{gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:this.W,dst?dst.h:this.H);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(p.u.T,0);f(p.u);gl.drawArrays(gl.TRIANGLES,0,3);};
    let s=this.sc;for(let i=0;i<6;i++){const d=this.bl[i];pass(this.pd,d,s,u=>{gl.uniform2f(u.px,.5/d.w*1.6,.5/d.h*1.6);gl.uniform1f(u.th,i===0?.94:0);});s=d;}
    for(let i=4;i>=0;i--){const d=this.up[i],a=i===4?this.bl[5]:this.up[i+1];pass(this.pu,d,a,u=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.bl[i].t);gl.uniform1i(u.B,1);gl.uniform2f(u.px,.5/a.w,.5/a.h);gl.uniform1f(u.w,1.);});}
    const g=this.grade;pass(this.pc,null,this.sc,u=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.up[0].t);gl.uniform1i(u.B,1);gl.uniform3f(u.lift,...g.lift);gl.uniform3f(u.gam,...g.gam);gl.uniform3f(u.gain,...g.gain);gl.uniform1f(u.sat,g.sat);gl.uniform1f(u.vig,g.vig);gl.uniform1f(u.bl,.075);gl.uniform1f(u.t,t%10);gl.uniform1f(u.wh,this.wh);gl.uniform2f(u.R,this.W,this.H);});}
}
root.GLR=GLR;root.hexL=hex;
})(window);
