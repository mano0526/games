// 土台：画面・入力・時間・保存。G＝ゲーム全体の いまの ようす
export const G={t:0,dt:0,s:null,set:null,scene:null,q:[],shake:0,fade:0,fadeC:'#05030c',flash:0,flashC:'#fff',man:0};
export const VW=1280,VH=720,PW=640,PH=360;
export const $=id=>document.getElementById(id);
const DEF={bgm:.8,sfx:.8,voi:.7,diff:1,run:0,shake:1,off:0,spd:1,flash:1,wide:1};
export const store={get(k){try{return JSON.parse(localStorage.getItem('un_'+k))}catch{return null}},set(k,v){try{localStorage.setItem('un_'+k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem('un_'+k)}catch{}}};
G.set={...DEF};{const s=store.get('set');if(s&&typeof s==='object')for(const k in DEF)if(typeof s[k]==='number'&&isFinite(s[k]))G.set[k]=s[k]}
export const saveSet=()=>store.set('set',G.set);
// ---------- 入力。I.p＝押した 瞬間、I.h＝押している
export const I={h:{},p:{},x:0,y:0,last:'kb',buf:{}};
const KEY={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',KeyZ:'a',Enter:'a',Space:'a',KeyJ:'a',KeyX:'b',ShiftLeft:'b',ShiftRight:'b',KeyK:'b',Backspace:'b',KeyC:'m',Escape:'m',KeyM:'m',Tab:'m'};
const kd={},tq=[],td={};
addEventListener('keydown',e=>{const k=KEY[e.code];if(!k)return;e.preventDefault();I.last='kb';if(!e.repeat){kd[e.code]=k;tq.push([k,performance.now()])}G.onkey&&G.onkey()},{passive:false});
addEventListener('keyup',e=>{delete kd[e.code]});addEventListener('blur',()=>{for(const k in kd)delete kd[k];for(const k in td)td[k]=0});
let pp={},rep={};
export function press(k){tq.push([k,performance.now()])} // 試験・タッチ用
export function readInput(){
  const h={};for(const c in kd)h[kd[c]]=1;for(const k in td)if(td[k])h[k]=1;let ax=0,ay=0;
  for(const g of navigator.getGamepads?.()||[]){if(!g||!g.connected)continue;const b=i=>g.buttons[i]?.pressed;const m={a:b(0),b:b(1)||b(2),m:b(9)||b(3),u:b(12),d:b(13),l:b(14),r:b(15)};const x=g.axes[0]||0,y=g.axes[1]||0;if(Math.hypot(x,y)>.3){ax=x;ay=y;if(x<-.5)m.l=1;if(x>.5)m.r=1;if(y<-.5)m.u=1;if(y>.5)m.d=1}
    for(const k in m)if(m[k]){h[k]=1;I.last='pad';if(!pp[g.index+k]){pp[g.index+k]=1;tq.push([k,performance.now()])}}else delete pp[g.index+k]}
  if(I.bot)Object.assign(h,I.bot);
  I.h=h;I.p={};I.pt={};for(const[k,t]of tq.splice(0)){I.p[k]=1;I.pt[k]=t}
  let x=(h.r?1:0)-(h.l?1:0),y=(h.d?1:0)-(h.u?1:0);if(ax||ay){x=Math.abs(ax)>.25?ax:0;y=Math.abs(ay)>.25?ay:0}if(I.jx||I.jy){x=I.jx;y=I.jy}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}I.x=x;I.y=y;
  // メニューの くり返し
  I.n={};for(const k of'udlr'){if(I.p[k]){I.n[k]=1;rep[k]=.36}else if(h[k]){rep[k]=(rep[k]??.36)-G.dt;if(rep[k]<=0){I.n[k]=1;rep[k]=.09}}else rep[k]=.36}}
export const eat=()=>{I.p={};I.n={}};
// タッチ
export function touchUI(root){if(!matchMedia('(pointer:coarse)').matches&&!/touch=1/.test(location.search))return;I.last='touch';root.classList.add('tc');const st=$('stk'),nb=$('stn');let id=null,cx=0,cy=0;
  st.addEventListener('pointerdown',e=>{id=e.pointerId;const r=st.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;st.setPointerCapture(id);mv(e)});
  const mv=e=>{if(e.pointerId!==id)return;const R=st.clientWidth*.36;let x=(e.clientX-cx)/R,y=(e.clientY-cy)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}nb.style.transform=`translate(${x*R}px,${y*R}px)`;if(l<.24)x=y=0;I.jx=x;I.jy=y;for(const[k,v]of[['l',x<-.5],['r',x>.5],['u',y<-.5],['d',y>.5]]){if(v&&!td[k])tq.push([k,performance.now()]);td[k]=v}};
  const up=e=>{if(e.pointerId!==id)return;id=null;I.jx=I.jy=0;nb.style.transform='';for(const k of'udlr')td[k]=0};st.addEventListener('pointermove',mv);st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  for(const k of['a','b','m']){const el=$('t'+k);el.addEventListener('pointerdown',e=>{e.preventDefault();td[k]=1;tq.push([k,performance.now()]);el.classList.add('on');G.onkey&&G.onkey()});for(const n of['pointerup','pointercancel','pointerleave'])el.addEventListener(n,()=>{td[k]=0;el.classList.remove('on')})}}
export const keyName=k=>I.last==='pad'?{a:'Ａ',b:'Ｂ',m:'START'}[k]:I.last==='touch'?{a:'決定',b:'もどる',m:'メニュー'}[k]:{a:'Z',b:'X',m:'C'}[k];
// ---------- 時間つきの 約束（場面の 台本が 使う）
export const wait=s=>new Promise(r=>G.q.push({t:s,r}));
export const tween=(s,f,e=x=>x*x*(3-2*x))=>new Promise(r=>G.q.push({t:s,T:s,f,e,r}));
export const until=f=>new Promise(r=>G.q.push({u:f,r}));
export function tickQ(dt){for(let i=G.q.length-1;i>=0;i--){const q=G.q[i];if(q.u){if(q.u()){G.q.splice(i,1);q.r()}continue}q.t-=dt;if(q.f)q.f(q.e(Math.min(1,1-q.t/q.T)));if(q.t<=0){G.q.splice(i,1);q.r()}}}
export const shake=(p,s=.3)=>{G.shake=Math.max(G.shake,p*G.set.shake);G.shT=s;G.shT0=s};
export const flash=(c='#fff',a=.8)=>{G.flash=a*(G.set.flash?1:.25);G.flashC=c};
// ---------- 絵の 読みこみ
export const IMG={},JS={};
// 通信が とぎれても、だんだん 間を あけて 読み直す
const again=async(f,n=8)=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>=n)throw e;await new Promise(r=>setTimeout(r,300*1.7**i))}};
export const img=u=>IMG[u]?Promise.resolve(IMG[u]):again(()=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{IMG[u]=i;r(i)};i.onerror=()=>j(Error('絵が 読めない '+u));i.src='uranone/'+u}));
export const json=async u=>JS[u]||(JS[u]=await again(async()=>{const r=await fetch('uranone/'+u);if(!r.ok)throw Error(u);return r.json()}));
// ---------- WebGL：世界の 絵（640×360）に 光・霧・にじみを のせて 画面へ
let gl,pr,U={},tx={};
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tW,tE,tL,tB;uniform vec2 uR,uC;uniform float uT,uM,uP,uFog,uBloom,uVig,uSat,uCon,uWarp,uRay,uBeat;uniform vec3 uA,uF,uV0,uV1,uV2,uTint;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec2 q){ // 奈落：帯の 光・星・ゆれる 五線
  vec2 P=q*vec2(640,360);vec2 s=(P+vec2(uC.x*.18,-uC.y*.1));vec2 c=floor(s/2.)*2.;float y=q.y;
  c=floor(s/4.)*4.;float f=fb(c*.0055+vec2(uT*.010,uT*.016));vec3 k=mix(uV0*.45,uV1*.62,floor(smoothstep(.42,.78,f+(.5-y)*.25)*4.)/4.);
  for(int i=0;i<5;i++){float yy=.60+float(i)*.045+sin(c.x*.008+uT*.35+float(i)*.12)*.055+sin(c.x*.019-uT*.22)*.018;float d=abs(floor(y*360.)/360.-yy)*360.;k+=uV2*(.30+uBeat*.3)*step(d,1.1);}
  vec2 st=(P+vec2(uC.x*.32,-uC.y*.2));vec2 id=floor(st/26.);float r=h(id);vec2 pp=id*26.+vec2(h(id+3.),h(id+9.))*22.+2.;float tw=.5+.5*sin(uT*(1.+r*2.)+r*40.);if(r>.55){vec2 a=abs(floor(st)-floor(pp));if((a.x<1.&&a.y<1.+step(.9,r))||(a.y<1.&&a.x<1.+step(.9,r)))k+=mix(uV2,vec3(1),.5)*tw*(.5+r*.5);}
  return k;}
vec2 sharp(vec2 u){vec2 S=vec2(640,360);vec2 p=u*S,f=fract(p),w=clamp(fwidth(p),.0001,1.);return(floor(p)+clamp(f/w,0.,.5)+clamp((f-1.)/w+.5,0.,.5))/S;}
void main(){vec2 u=v;if(uWarp>0.){vec2 d=u-.5;float r=length(d*vec2(1.78,1));u+=d*sin(r*26.-uT*9.)*.05*uWarp;u=mix(u,vec2(.5)+d*(1.-uWarp*.6),uWarp);}
  vec2 q=vec2(u.x,1.-u.y);vec4 w=texture(tW,sharp(q));vec3 E=texture(tE,sharp(q)).rgb,L=texture(tL,q).rgb,B=texture(tB,q).rgb;vec3 bg=uM>.5?sky(u):vec3(.012,.01,.03);
  vec3 li=max(min(uA+L*.95,vec3(1.05)),E*1.05);vec3 c=w.rgb*li;c=mix(bg,c,w.a);
  vec2 wp=q*vec2(640,360)+uC;float fg=fb(wp*vec2(.006,.013)+vec2(uT*.03,uT*.006));fg=smoothstep(.38,.85,fg)*uFog;c=mix(c,uF*(.55+L*.8),fg*.62);
  if(uRay>0.){float a=(q.x-q.y*.62)*6.;float r=fb(vec2(a+uC.x*.006,uT*.05))*(1.-q.y*.75);c+=vec3(1.,.72,.38)*smoothstep(.42,.75,r)*uRay*.24;}
  c+=B*uBloom*(1.-c*.55);c=c*uTint;c=mix(c,.78+.22*(1.-exp(-(c-.78)*3.4)),step(.78,c));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),uCon);
  vec2 d=v-.5;c*=1.-uVig*smoothstep(.22,.72,dot(d,d)*1.7);c+=(h(gl_FragCoord.xy+fract(uT))-.5)*.012;o=vec4(c,1);}`;
export const LOOK={amb:[1,1,1],fogC:[.5,.5,.6],fog:0,bloom:.7,vig:.4,sat:1.05,con:.25,ray:0,tint:[1,1,1],v0:[.02,.014,.06],v1:[.09,.05,.2],v2:[.35,.4,.85],mode:0};
export const W=document.createElement('canvas'),E=document.createElement('canvas'),L=document.createElement('canvas'),B=document.createElement('canvas');
W.width=E.width=PW;W.height=E.height=PH;L.width=B.width=320;L.height=B.height=180;
export const w=W.getContext('2d'),e=E.getContext('2d',{alpha:false}),l=L.getContext('2d',{alpha:false}),bl=B.getContext('2d',{alpha:false});w.imageSmoothingEnabled=e.imageSmoothingEnabled=false;
export let cv,c2;
export function initGL(){const c=$('gl');gl=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const N=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);for(let i=0;i<N;i++){const n=gl.getActiveUniform(pr,i).name;U[n]=gl.getUniformLocation(pr,n)}
  ['tW','tE','tL','tB'].forEach((k,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);const f=gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(U[k],i)});gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  c.addEventListener('webglcontextlost',ev=>{ev.preventDefault();setTimeout(()=>location.reload(),400)});return true}
export function size(){const W_=innerWidth,H_=innerHeight,k=Math.min(W_/16,H_/9),cw=Math.floor(k*16),ch=Math.floor(k*9),d=Math.min(devicePixelRatio||1,2),b=$('box');b.style.width=cw+'px';b.style.height=ch+'px';const pw=Math.min(2560,Math.round(cw*d)),ph=Math.round(pw*9/16);const g=$('gl');g.width=pw;g.height=ph;cv=$('ui');const uw=Math.min(1920,pw);cv.width=uw;cv.height=Math.round(uw*9/16);c2=cv.getContext('2d');G.k=uw/VW;document.documentElement.style.setProperty('--u',cw/1280+'px')}
const T=new Float32Array(3);const u3=(n,a)=>gl.uniform3f(U[n],a[0],a[1],a[2]);
export function present(cam,o={}){
  bl.globalCompositeOperation='copy';bl.filter='blur(5px)';bl.drawImage(E,0,0,320,180);bl.filter='none';
  gl.viewport(0,0,gl.canvas.width,gl.canvas.height);[W,E,L,B].forEach((c,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)});
  const k={...LOOK,...o};k.bloom*=.3;k.fog*=.22;k.vig*=.35;k.ray*=.25;k.con*=.5;gl.uniform2f(U.uR,gl.canvas.width,gl.canvas.height);gl.uniform2f(U.uC,cam.x,cam.y);const f=(n,v)=>U[n]&&gl.uniform1f(U[n],v);f('uT',G.t%3600);f('uM',k.mode);f('uFog',k.fog);f('uBloom',k.bloom);f('uVig',k.vig);f('uSat',k.sat);f('uCon',k.con);f('uWarp',G.warp||0);f('uRay',k.ray);f('uBeat',G.beatK||0);u3('uA',k.amb);u3('uF',k.fogC);u3('uV0',k.v0);u3('uV1',k.v1);u3('uV2',k.v2);u3('uTint',k.tint);gl.drawArrays(gl.TRIANGLES,0,3)}
