import*as T from'three';
import{GLTFLoader}from'three/examples/jsm/loaders/GLTFLoader.js';import{FBXLoader}from'three/examples/jsm/loaders/FBXLoader.js';import{MeshoptDecoder}from'three/examples/jsm/libs/meshopt_decoder.module.js';
import*as S from'./sim.js';import{poseOf,mix,flip,POSE}from'./pose.js';import{Rig}from'./rig.js';import{makeBody}from'./body.js';import{makeStage}from'./stage.js';import{unlock,play,snd,setSnd,LS}from'./audio.js';
const $=q=>document.querySelector(q),{CH}=S,V=T.Vector3;
/* ───── 画面 ───── */
const gl=new T.WebGLRenderer({canvas:$('#gl'),antialias:true});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.NoToneMapping;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,120),stage=makeStage(sc),hc=$('#hud'),h=hc.getContext('2d');let W,H,U;
function size(){W=innerWidth;H=innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio||1,1.75));gl.setSize(W,H,false);const d=Math.min(devicePixelRatio||1,2);hc.width=W*d;hc.height=H*d;h.setTransform(d,0,0,d,0,0);U=Math.min(W/1280,H/720);cam.aspect=W/H;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
let msgT=0;const msg=(t,s=5)=>{$('#msg').textContent=t;$('#msg').style.display='block';msgT=s};
/* ───── モデル（Tripo などの GLB・FBX）。この端末の中だけに保存 ───── */
const store=(()=>{const open=()=>new Promise((y,n)=>{const r=indexedDB.open('fight',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
  const tx=(m,f)=>open().then(d=>new Promise((y,n)=>{const q=f(d.transaction('m',m).objectStore('m'));q.onsuccess=()=>y(q.result);q.onerror=()=>n(q.error)}));return{get:k=>tx('readonly',s=>s.get(k)),put:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k))}})();
const HEIGHT=[1.78,1.92],files=[null,null];
async function parse(f){let o;if(/\.fbx$/i.test(f.name))o=new FBXLoader().parse(f.buf.slice(0),'');else{const l=new GLTFLoader();l.setMeshoptDecoder(MeshoptDecoder);o=(await l.parseAsync(f.buf.slice(0),'')).scene}
  const rm=[];o.traverse(m=>{if(m.isLight||m.isCamera)rm.push(m);if(m.isMesh){m.castShadow=true;m.frustumCulled=false;const cv=x=>{const n=new T.MeshStandardMaterial({color:x.color||0xffffff,map:x.map||null,normalMap:x.normalMap||null,roughness:.8,metalness:0,transparent:!!x.transparent&&x.opacity<1,opacity:x.opacity??1,alphaTest:x.alphaTest||0,side:x.side,vertexColors:!!x.vertexColors});return n};m.material=Array.isArray(m.material)?m.material.map(cv):cv(m.material)}});rm.forEach(m=>m.removeFromParent());return o}
/* ───── ファイターの見た目 ───── */
class Look{constructor(){this.rig=null;this.key='';this.q=null;this.last='';this.bl=1;this.flash=0}
  async load(c,alt){const f=files[c],key=c+':'+alt+':'+(f?f.name+f.buf.byteLength:'');if(this.key===key)return;this.key=key;let o=null;
    if(f){try{o=await parse(f);const r=new Rig(o,HEIGHT[c]);if(r.miss.length){msg(CH[c].name+'のモデルに 見つからない骨があります：'+r.miss.join('・')+'\n仮の体を使います。骨の名前：'+(r.names.slice(0,14).join(', ')||'なし（骨が入っていないモデルです）'),14);o=null}else{if(alt)o.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>x.color.multiply(new T.Color(.62,.78,1.15)))});this.set(r,null);return}}catch(e){msg('モデルを読めませんでした：'+(e.message||e),12)}}
    if(this.key!==key)return;const b=makeBody(CH[c].key,alt);this.set(new Rig(b,HEIGHT[c]),b.userData.tail)}
  set(r,tail){if(this.rig)sc.remove(this.rig.group);this.rig=r;this.tail=tail;sc.add(r.group);this.mats=[];r.group.traverse(m=>{if(m.isMesh&&!m.userData.line)for(const x of[].concat(m.material))if(x.emissive&&!this.mats.includes(x))this.mats.push(x)});this.q=null}
  draw(p,clock,dt,shake){if(!this.rig)return;let t=poseOf(p,clock);const k=p.st+p.mv+(p.st==='atk'?p.ri:'');if(k!==this.last){this.last=k;this.from=this.q;this.bl=0}
    if(this.bl<1&&this.from){this.bl=Math.min(1,this.bl+dt*60/(p.st==='hit'||p.st==='block'||p.st==='fly'||p.st==='atk'?2.5:5));t=mix(this.from,t,this.bl)}this.q=t;
    this.rig.apply(p.f>0?t:flip(t));const g=this.rig.group;g.position.set(p.x/1000+(shake||0),p.y/1000,0);g.rotation.y=p.f>0?Math.PI/2:-Math.PI/2;
    if(this.tail)this.tail.forEach((b,i)=>b.rotation.set(Math.sin(clock*3-i*.7)*.1+(i?.14:.1),Math.sin(clock*2.3-i*.6)*.2,0));
    this.flash=Math.max(0,this.flash-dt*7);const f=this.flash,rd=p.bo?.13+Math.sin(clock*12)*.05:0,im=p.st==='atk'&&p.mv==='im'?.35:p.st==='atk'&&p.od?.3:0,gr=p.st==='rush'||p.st==='parry'?.35:0;for(const m of this.mats)m.emissive.setRGB(Math.min(1,f+im+rd*.4),Math.min(1,f*.95+im*.35+gr+rd*.4),Math.min(1,f*.8+gr*.8+rd*.6))}
  at(n){const b=this.rig?.by[n];return b?b.getWorldPosition(new V()):new V()}}
const look=[new Look(),new Look()];
/* ───── エフェクト ───── */
const tex=(f)=>{const c=document.createElement('canvas');c.width=c.height=128;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const star=(n,a,b,r)=>tex(c=>{const p=(R,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<n*2;i++){const g=i/n*Math.PI,k=i%2?R*r:R*(i%4?1:.78);c.lineTo(64+Math.cos(g)*k,64+Math.sin(g)*k)}c.fill()};p(63,a);p(46,b);p(26,'#fff')});
const TX={hit:star(9,'#d8361f','#ffc23a',.42),blk:star(6,'#2456b8','#8fe0ff',.5),par:star(12,'#127a5a','#8effd0',.6),cc:star(11,'#7a1fb8','#ff9d2e',.35),ring:tex(c=>{c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(64,64,55,0,7);c.stroke()}),dust:tex(c=>{c.fillStyle='#e6cdb0';for(const[x,y,r]of[[50,70,30],[80,66,26],[64,50,24]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}}),bit:tex(c=>{c.fillStyle='#fff';c.fillRect(30,52,68,24)})};
const fx=[];function spark(k,x,y,s,life,o={}){const m=new T.Sprite(new T.SpriteMaterial({map:TX[k],transparent:true,depthWrite:false,depthTest:!!o.dt,color:o.c||0xffffff,rotation:o.r??Math.random()*6}));m.position.set(x,y,k==='dust'?.35:.75);m.renderOrder=5;sc.add(m);fx.push({m,s,t:0,life,g:o.g||0,vx:o.vx||0,vy:o.vy||0,gr:o.gr||0});m.scale.setScalar(s*.6)}
const bits=(x,y,n,c,v)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,s=v*(.4+Math.random()*.8);spark('bit',x,y,.1+Math.random()*.09,.28+Math.random()*.2,{c,vx:Math.cos(a)*s,vy:Math.sin(a)*s+1,g:9,r:a})}};
function fxTick(dt){for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;const k=f.t/f.life;if(k>=1){sc.remove(f.m);f.m.material.dispose();fx.splice(i,1);continue}f.vy-=f.g*dt;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.scale.setScalar(f.s*(f.gr?.4+k*f.gr:k<.15?.6+k*3:1.05-k*.35));f.m.material.opacity=k<.5?1:2-k*2}}
const balls=[0,1].map(()=>{const g=new T.Group();g.add(new T.Mesh(new T.IcosahedronGeometry(.2,1),new T.MeshBasicMaterial({color:0xffffff})),new T.Mesh(new T.IcosahedronGeometry(.3,1),new T.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:.62,depthWrite:false})),new T.Mesh(new T.TorusGeometry(.36,.03,6,20),new T.MeshBasicMaterial({color:0x12387c})));g.visible=false;sc.add(g);return g});
const beam=new T.Group();{const m=(r,c,o)=>{const x=new T.Mesh(new T.CylinderGeometry(r,r*.75,7,16),new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1}));x.rotation.z=-Math.PI/2;x.position.x=3.5;beam.add(x)};m(.16,0xffffff,1);m(.3,0x55b4ff,.6);m(.4,0x1c4fae,.3);beam.visible=false;sc.add(beam)}
let dim=0;
/* ───── 入力 ───── */
const{L,R,U:UP,D,P1,P2,P3,SP,TH,IM,PA,AS}=S,SA=SP|P3;
const K1={KeyA:L,KeyD:R,KeyW:UP,KeyS:D,Space:UP,KeyU:P1,KeyI:P2,KeyO:P3,KeyJ:SP,KeyK:IM,KeyL:PA,KeyH:TH,KeyG:AS,KeyP:SA},K2={ArrowLeft:L,ArrowRight:R,ArrowUp:UP,ArrowDown:D,Numpad4:P1,Numpad5:P2,Numpad6:P3,Numpad1:SP,Numpad2:IM,Numpad3:PA,Numpad0:TH,NumpadDecimal:AS,NumpadEnter:SA};
const keys={};let touch=0;
function padBits(p){let b=0;const B=i=>p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;if(B(14)||x<-.5)b|=L;if(B(15)||x>.5)b|=R;if(B(12)||y<-.55)b|=UP;if(B(13)||y>.55)b|=D;if(B(2))b|=P1;if(B(0))b|=P2;if(B(1))b|=P3;if(B(3))b|=SP;if(B(4))b|=PA;if(B(5))b|=IM;if(B(6))b|=TH;if(B(7))b|=AS;return b}
const kb=m=>{let b=0;for(const k in m)if(keys[k])b|=m[k];if(b&L&&b&R)b&=~(L|R);return b},pads=()=>[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected);
function inputs(){const P=pads(),a=kb(K1),b=kb(K2);if(cfg.mode!==1)return[a|b|touch|P.reduce((v,p)=>v|padBits(p),0),0];
  return P.length>=2?[a|touch|padBits(P[0]),b|padBits(P[1])]:P.length?[a|touch,b|padBits(P[0])]:[a|touch,b]}
/* ───── 進行 ───── */
const cfg=Object.assign({c:[0,1],mode:0,lv:0},JSON.parse(LS.get('fg_cfg')||'{}'));const save=()=>LS.set('fg_cfg',JSON.stringify(cfg));
let scene='menu',G=null,ai=null,acc=0,clock=0,shake=0,zoom=0,big=null,call=[null,null],lag=[0,0],cmbShow=[null,null],usedTouch=false,lockIn=0;
const looks=()=>Promise.all([look[0].load(cfg.c[0],false),look[1].load(cfg.c[1],cfg.c[0]===cfg.c[1])]);
function startGame(){save();G=S.newMatch(cfg.c[0],cfg.c[1],2,cfg.mode===2);ai=S.newCpu(cfg.lv);lag=G.f.map(p=>p.hp);scene='game';acc=0;ui('');play('ok');lockIn=8;big=null;cmbShow=[null,null];call=[null,null];if(usedTouch)$('#touch').classList.add('on');$('#menuB').style.display='block'}
const say=(t,s,c='#fff',k=1)=>big={t,s,c,k,a:0};
function onEv(e){const x=(e.x||0)/1000,y=(e.y||0)/1000;switch(e.k){
  case'sw':play('sw',e.big);break;case'sp':play(e.mv==='im'||e.mv==='rv'?'im':'sp');if(e.mv!=='im')call[e.i]={t:(e.od?'強化 ':'')+e.n,a:0};break;
  case'super':play('super');zoom=1;call[e.i]={t:e.n,a:-.6,big:1};look[e.i].flash=.8;break;
  case'hit':{const b=e.sa||e.thr?3:e.big?2:1;play('hit'+(b>1&&e.ko?3:b));look[e.i].flash=1;spark(e.cc?'cc':'hit',x,y,[0,.5,.72,.98][b],.17+b*.03);if(b>1)spark('ring',x,y,.75,.2,{c:0xffe0a0,gr:1.5});bits(x,y,4+b*4,e.cc?0xffa03a:0xffd84a,3+b*1.6);shake=Math.max(shake,b*.045);
    cmbShow[1-e.i]={n:e.cmb,d:G.f[e.i].dealt,a:0,tag:e.pc?'スキに命中！':e.cc?'カウンター！':cmbShow[1-e.i]?.a<1&&e.cmb>1?cmbShow[1-e.i].tag:''};break}
  case'block':play('block');spark('blk',x,y,e.big?.7:.48,.16);if(e.big)shake=Math.max(shake,.03);break;
  case'parry':play(e.just?'just':'parry');spark('par',x,y,e.just?1.7:.8,e.just?.4:.18);if(e.just){spark('ring',x,y,1.6,.4,{c:0xa8ffe0,gr:2.2});zoom=.7;call[e.i]={t:'ジャスト！',a:0,big:1}}break;
  case'armor':play('armor');spark('hit',x,y,.7,.16);look[e.i].flash=.5;break;case'splat':play('hit3');shake=.13;spark('ring',x,1.1,2,.35,{gr:2});spark('dust',x,.4,.6,.4,{r:0,gr:1.1});break;
  case'break':play('hit3');shake=.12;break;case'burn':play('burn');spark('ring',x,y,1.6,.5,{c:0x9a8fb0,gr:2.4});call[e.i]={t:'息切れ！',a:0,big:1};break;
  case'rush':play('rush');spark('dust',x,.15,.4,.3,{r:0,gr:.8});break;case'grab':play('grab');break;case'tech':play('block');spark('blk',x,y,1,.2);call[0]=call[1]={t:'投げぬけ',a:0};break;
  case'fall':play('fall');shake=Math.max(shake,.05);for(const v of[-1,1])spark('dust',x+v*.35,.2,.42,.34,{r:0,vx:v*1.3,gr:.8});break;case'jump':play('jump');break;case'land':play('land');for(const v of[-1,1])spark('dust',x+v*.15,.1,.24,.22,{r:0,vx:v});break;
  case'ready':play('ready');say(G.tr?'練習':'第'+e.rd+'ラウンド',1.05);break;case'go':play('go');say('はじめ！',.7,'#ffd84a',1.35);break;
  case'ko':play('ko');shake=.16;say(e.w<0?'引き分け':e.time?'時間切れ':e.perfect?'完全勝利！':'そこまで！',2.2,'#ffd84a',1.4);break;
  case'over':play('win');scene='over';ui('over');break}}
function tick(){let[a,b]=inputs();if(lockIn>0){lockIn--;a&=15;b&=15}if(cfg.mode===0)b=S.cpu(G,1,ai);if(cfg.mode===2)b=dummy===1?(G.f[1].f>0?L:R)|(G.f[0].mv?.[0]==='d'&&G.f[0].mv.length===2?D:0):dummy===2?UP:0;S.step(G,a,b);G.ev.forEach(onEv)}
let dummy=0;
/* ───── 上の表示 ───── */
const F=(s,w=900)=>`${w} ${s}px "Hiragino Kaku Gothic ProN","Yu Gothic UI","Noto Sans JP",sans-serif`;
function txt(t,x,y,s,c,al='center',lw=.2){h.font=F(s);h.textAlign=al;h.lineJoin='round';h.lineWidth=s*lw;h.strokeStyle='#1c141e';h.strokeText(t,x,y);h.fillStyle=c;h.fillText(t,x,y)}
function drawHud(dt){h.clearRect(0,0,W,H);if(!G||scene==='menu')return;h.save();h.scale(U,U);const w=W/U,H2=H/U,mid=w/2,bw=Math.min(540,mid-70),nar=H>W;
  for(let i=0;i<2;i++){const p=G.f[i],c=CH[p.c],s=i?1:-1,x0=mid+s*52,X=(f,l)=>i?x0+f:x0-f-l;const inC=p.st==='hit'||p.st==='fly'||p.st==='crumple'||p.st==='splat'||p.st==='thrown';
    if(!inC)lag[i]+=(p.hp-lag[i])*Math.min(1,dt*7);if(lag[i]<p.hp)lag[i]=p.hp;
    h.fillStyle='#1c141e';h.fillRect(X(-4,bw+8),20,bw+8,34);h.fillStyle='#54303a';h.fillRect(X(0,bw),24,bw,26);const l=bw*lag[i]/c.hp,v=bw*p.hp/c.hp;h.fillStyle='#fff';h.fillRect(X(0,l),24,l,26);h.fillStyle=p.hp<=c.hp*.25?'#ff5a36':'#ffcf3f';h.fillRect(X(0,v),24,v,26);h.fillStyle='#ffffff55';h.fillRect(X(0,v),24,v,7);
    // 気力ゲージ（6本）
    const g=bw*.62/6;for(let k=0;k<6;k++){const f=Math.max(0,Math.min(1,p.dg/1000-k)),x=X(k*g,g-5);h.fillStyle='#1c141e';h.fillRect(x-2,58,g-1,17);h.fillStyle=p.bo?'#8d8496':f===1?'#3fe08a':'#1f8a58';h.fillRect(i?x:x+(g-5)*(1-f),60,(g-5)*f,13)}
    txt((i?(cfg.mode===0?'COM ':'2P '):'1P ')+c.name,X(bw,0),76,20,'#fff',i?'right':'left');if(p.bo)txt('息切れ',X(g*3,0),74,17,Math.sin(clock*14)>0?'#ff7a5a':'#fff');
    for(let k=0;k<G.need;k++){h.beginPath();h.arc(X(12+k*26,0),92,9,0,7);h.fillStyle='#1c141e';h.fill();h.beginPath();h.arc(X(12+k*26,0),92,6.5,0,7);h.fillStyle=k<G.win[i]?'#ffcf3f':'#6d5866';h.fill()}
    // 超必殺ゲージ
    if(!(usedTouch)){const sy=H2-44,sw=Math.min(300,w*.3),sx=i?w-30-sw:30,n=Math.floor(G.sg[i]/1e4),f=n>=3?1:G.sg[i]%1e4/1e4;h.fillStyle='#1c141e';h.fillRect(sx-4,sy-4,sw+8,24);h.fillStyle='#4a2f52';h.fillRect(sx,sy,sw,16);h.fillStyle=n>=3?(Math.sin(clock*10)>0?'#fff':'#ff6ad0'):'#e04fae';h.fillRect(i?sx+sw*(1-f):sx,sy,sw*f,16);txt(String(n),i?sx-26:sx+sw+26,sy+22,40,n?'#ffd84a':'#9a8fa0');txt('超必殺',i?sx+sw:sx,sy-10,15,'#fff',i?'right':'left')}
    else txt('超必殺 '+Math.floor(G.sg[i]/1e4)+(G.sg[i]<3e4?'・'+Math.floor(G.sg[i]%1e4/100)+'%':''),X(bw,0),102,18,G.sg[i]>=1e4?'#ffd84a':'#cbb',i?'right':'left');
    const q=cmbShow[i];if(q){q.a+=dt;const lim=1.4;if(q.a<lim){const pop=1+Math.max(0,.12-q.a)*5,x=i?w-60:60,al=i?'right':'left';h.globalAlpha=Math.min(1,(lim-q.a)*4);if(q.n>1){txt(q.n+' 連続',x,215,54*pop,'#ffd84a',al);txt(q.d+' ダメージ',x,246,22,'#fff',al)}if(q.tag)txt(q.tag,x,q.n>1?160:215,28,'#ff9a5e',al);h.globalAlpha=1}}
    const n=call[i];if(n){n.a+=dt;if(n.a<1){const k=Math.min(1,(n.a+.6)*8);h.globalAlpha=Math.min(1,(1-n.a)*4);txt(n.t,(i?w-60:60)+(1-k)*(i?90:-90),usedTouch?200:n.big?330:300,n.big?44:28,'#fff',i?'right':'left');h.globalAlpha=1}}}
  txt(G.tr?'∞':String(Math.max(0,Math.ceil(G.time/60))),mid,58,46,G.time<600&&!G.tr?'#ff7a5a':'#fff');
  if(big){big.a+=dt;if(big.a>big.s)big=null;else{const k=big.a<.12?2.2-big.a*10:1;h.globalAlpha=Math.min(1,(big.s-big.a)*6);txt(big.t,mid,H2*.46,Math.min(96*big.k,w/6)*k,big.c,'center',.16);h.globalAlpha=1}}
  h.restore()}
/* ───── カメラ ───── */
const cp=new V(0,1.4,8),ct=new V(0,1,0);let cmX=0;
function camera(dt,a,b,front){const gap=Math.abs(a.x-b.x)/1000,mx=Math.max(-3.1,Math.min(3.1,(a.x+b.x)/2000)),top=Math.max(a.y,b.y)/1000,tan=Math.tan(cam.fov*Math.PI/360),need=Math.max(3,(gap+2.2)/cam.aspect);let d=need/2/tan,ty=need*.5-.28+top*.22,tx=mx;
  if(front){d=3.6/2/tan*(cam.aspect<1?1.45:1);tx=0;ty=cam.aspect<1?.35:.42}
  if(zoom>0&&!front){zoom=Math.max(0,zoom-dt*1.5);const k=Math.min(1,zoom*2);d*=1-.3*k;ty-=.25*k}
  cp.lerp(new V(tx,ty+.32,d),Math.min(1,dt*9));ct.lerp(new V(tx,ty,0),Math.min(1,dt*9));shake=Math.max(0,shake-dt*.34);cam.position.copy(cp).add(new V((Math.random()-.5)*shake,(Math.random()-.5)*shake*1.6,0));cam.lookAt(ct)}
/* ───── メニュー中の 見本の動き ───── */
const DEMO=['','l','m','h','','dh','n','f','','d','jh','im','','s2','win','hit',''];const demo=[0,1].map(i=>({c:i,x:i?1050:-1050,y:0,vx:0,vy:0,f:i?-1:1,st:'idle',mv:'',t:0,k:i*4,n:0,stun:30,cmb:1,ri:0,conn:0,lo:0,hp:1}));
function demoTick(){demo.forEach((p,i)=>{p.c=cfg.c[i];p.t++;const a=DEMO[p.k%DEMO.length],m=CH[p.c].mv[a],len=m?m.su+m.ac+(m.re||12)+14:a?70:55;p.y=0;if(m?.air&&p.st==='atk')p.y=Math.max(0,Math.sin(Math.min(1,p.t/(m.su+m.ac+12))*Math.PI)*700);if(m&&p.t>m.su+m.ac+(m.re||12)){p.st='idle';p.mv=''}if(p.t>len){p.k++;p.t=0;const b=DEMO[p.k%DEMO.length],q=CH[p.c].mv[b];p.mv=q?b:'';p.st=q?'atk':b||'idle'}})}
/* ───── 毎コマ ───── */
let last=performance.now();
function draw(dt){clock+=dt;const inG=G&&scene!=='menu',P=inG?G.f:demo,stop=inG&&G.stop>0;
  P.forEach((p,i)=>look[i].draw(p,clock,dt,stop&&(p.st==='hit'||p.st==='fly'||p.st==='block'||p.st==='crumple')?((G.fr&1)*2-1)*Math.min(.035,G.stop*.004):0));
  balls.forEach((b,i)=>{const q=inG&&G.pr.find(z=>z.o===i);b.visible=!!q;if(q){b.position.set(q.x/1000,q.y/1000,.1);b.rotation.set(clock*9,clock*7,clock*4);b.scale.setScalar((q.od?1.35:1)*(1+Math.sin(clock*40)*.08));b.children[1].material.color.set(q.od?0xffa52e:0x3aa0ff)}});
  beam.visible=false;if(inG)G.f.forEach(p=>{const m=CH[p.c].mv[p.mv];if(p.st==='atk'&&m.beam&&p.t>=m.su&&p.t<m.su+m.ac+6){beam.visible=true;beam.position.set(p.x/1000+p.f*.75,1.22,0);beam.scale.set(p.f*Math.min(1,(p.t-m.su+1)/5),1+Math.sin(clock*60)*.12,1)}});
  const sup=inG&&G.f.some(p=>p.st==='atk'&&CH[p.c].mv[p.mv].sa);dim+=((sup?1:0)-dim)*Math.min(1,dt*14);if(dim<.01)dim=0;stage.dark(dim);
  camera(dt,P[0],P[1],scene==='menu');stage.tick(clock,dt);fxTick(dt);gl.render(sc,cam);drawHud(dt)}
function frame(now){requestAnimationFrame(frame);if(window.__manual)return;const dt=Math.min(.1,(now-last)/1000);last=now;nav();if(msgT>0&&(msgT-=dt)<=0)$('#msg').style.display='none';acc+=dt;let n=0;while(acc>=1/60&&n++<5){acc-=1/60;if(scene==='game')tick();else if(scene==='menu')demoTick()}if(acc>.1)acc=0;draw(dt)}
/* ───── メニュー（キーボード・コントローラー・さわる） ───── */
let uiN='';
const seg=(k,v,a)=>a.map((t,i)=>`<button class="o ${v===i?'on':''}" data-a="${k}:${i}">${t}</button>`).join('');
function ui(n){uiN=n;const u=$('#ui');u.className=n?'on':'';if(!n){u.innerHTML='';return}
  const mb=i=>{const c=cfg.c[i],f=files[c];return`<button class="o" style="flex:.85;font-size:14px" data-a="file:${c}">${f?'モデル変更':(W<520?'モデル':'モデルを入れる')}</button>${f?`<button class="o" style="flex:.45;font-size:14px" data-a="del:${c}">外す</button>`:''}`};
  if(n==='menu')u.innerHTML=`<div id="title">格闘ゲーム（試作）</div><div class="panel"><div class="row"><b>1P</b>${seg('c0',cfg.c[0],CH.map(c=>c.name))}${mb(0)}</div><div class="row"><b>${cfg.mode===1?'2P':'あいて'}</b>${seg('c1',cfg.c[1],CH.map(c=>c.name))}${mb(1)}</div><div class="row"><b>あそび方</b>${seg('mode',cfg.mode,['COMと対戦','2人で対戦','練習'])}</div>${cfg.mode===0?`<div class="row"><b>COMの強さ</b>${seg('lv',cfg.lv,['よわい','ふつう','つよい'])}</div>`:''}<div class="row" style="margin:0"><button class="go" style="flex:2.4" data-a="start">はじめる</button><button class="go" style="flex:1;background:#5b4660;color:#fff;font-size:17px;padding:14px 4px" data-a="help">操作と技</button></div><p class="sub" style="margin-top:6px">${CH[cfg.c[0]].name}（${CH[cfg.c[0]].kind}）：${CH[cfg.c[0]].desc}</p></div>`;
  if(n==='over'){u.innerHTML=`<div class="panel" style="width:min(520px,calc(100% - 24px))"><p style="font-size:26px;text-align:center">${G.champ<0?'引き分け':CH[G.cs[G.champ]].name+'（'+(G.champ?cfg.mode===0?'COM':'2P':'1P')+'）の勝ち！'}</p><button class="go" data-a="start">もう一度</button><div class="row">${cfg.mode===0&&G.champ===1&&cfg.lv>0?'<button class="o" data-a="easy">COMを弱くして もう一度</button>':''}<button class="o" data-a="menu">キャラをえらぶ</button><a class="o" style="text-decoration:none;text-align:center" href="index.html">ゲーム一覧</a></div></div>`}
  if(n==='pause'||n==='help'){const t=(a)=>`<table>${a.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`,mv=c=>t([...['n','f','d'].map(k=>[c.mv[k].n,({n:'必殺',f:'前＋必殺',d:'下＋必殺'})[k]+'　／　'+({n:'↓↘→＋攻撃',f:'↓↙←＋攻撃',d:'→↓↘＋攻撃'})[k]]),...[1,2,3].map(k=>[c.mv['s'+k].n,'ゲージ'+k+'本：'+['','','後ろ＋','下＋'][k]+'必殺と強を同時'])]);
    u.innerHTML=`<div class="panel full"><h2>${n==='pause'?'ポーズ':'操作と技'}</h2><div class="row" style="max-width:760px">${n==='pause'?'<button class="o on" data-a="resume">つづける</button><button class="o" data-a="start">最初から</button><button class="o" data-a="menu">キャラをえらぶ</button>':'<button class="o on" data-a="menu">もどる</button>'}<button class="o" data-a="snd">音 ${snd.on?'あり':'なし'}</button>${n==='pause'&&cfg.mode===2?`<button class="o" data-a="dummy">相手：${['立つ','ガード','ジャンプ'][dummy]}</button>`:''}</div><div class="cols"><div><h3>ボタン（キーボード／コントローラー）</h3>${t([['移動','W A S D／十字キー・左スティック'],['弱・中・強','U・I・O／X・A・B'],['必殺','J／Y'],['インパクト','K／RB'],['パリィ','L／LB'],['投げ','H、または弱＋中／LT'],['アシスト','G／RT'],['超必殺','P、または必殺＋強']])}<p class="sub">2人で対戦の2P：矢印キー＋テンキー 4 5 6（弱中強）1（必殺）2（インパクト）3（パリィ）0（投げ）小数点（アシスト）Enter（超必殺）</p><h3>${CH[0].name}</h3>${mv(CH[0])}<h3>${CH[1].name}</h3>${mv(CH[1])}<p class="sub">コマンドで出すと 威力が 25% 高くなります。</p></div><div><h3>守り</h3>${t([['ガード','相手と反対の向きを おしっぱなし'],['しゃがみガード','下段を防げる。ジャンプ攻撃は防げない'],['立ちガード','ジャンプ攻撃を防げる。下段は防げない'],['投げぬけ','投げられた瞬間に 投げ']])}<h3>緑のゲージ（気力・6本）</h3>${t([['インパクト　1本','相手の攻撃を2発まで がまんして なぐる'],['パリィ　半分〜','おしている間 攻撃を受け流す。成功で気力が回復。投げに弱い'],['ラッシュ　1本','パリィ中に 前。すばやく近づく'],['連続ラッシュ　3本','通常技が当たった瞬間に パリィ＋前'],['強化必殺　2本','アシスト＋必殺'],['ガード反撃　2本','ガード中に 前＋インパクト'],['息切れ','なくなると しばらく使えず、必殺技をガードしても体力がへる']])}<h3>かんたん連続技</h3>${t([['アシスト＋弱／中／強','おしたまま 同じボタンを連打すると 自動でつながる']])}</div></div></div>`}
  const b=u.querySelector('[data-a=start],[data-a=resume],[data-a=menu]');if(b&&!usedTouch)b.focus({preventScroll:true})}
const inp=document.createElement('input');inp.type='file';inp.accept='.glb,.gltf,.fbx';let inC=0;
async function setFile(c,f){const o={name:f.name,buf:await f.arrayBuffer()};files[c]=o;try{await store.put(CH[c].key,o)}catch(e){msg('この端末に保存できませんでした。今回だけ使えます。')}look.forEach(l=>l.key='');await looks();if(uiN==='menu')ui('menu')}
inp.onchange=()=>{if(inp.files[0])setFile(inC,inp.files[0]);inp.value=''};
async function act(a){unlock();const[k,v]=a.split(':');if(k!=='start')play('ui');
  if(k==='c0'||k==='c1'){cfg.c[+k[1]]=+v;save();looks();ui('menu')}else if(k==='mode'||k==='lv'){cfg[k]=+v;save();ui('menu')}
  else if(k==='start'){if(G)scene='game';startGame()}else if(k==='easy'){cfg.lv--;startGame()}else if(k==='menu'){scene='menu';G=null;ui('menu');$('#touch').classList.remove('on');$('#menuB').style.display='none'}
  else if(k==='help')ui('help');else if(k==='resume'){scene='game';ui('');lockIn=8}else if(k==='snd'){setSnd(!snd.on);ui(uiN)}else if(k==='dummy'){dummy=(dummy+1)%3;ui(uiN)}
  else if(k==='file'){inC=+v;inp.click()}else if(k==='del'){files[+v]=null;await store.del(CH[+v].key).catch(()=>{});look.forEach(l=>l.key='');looks();ui('menu')}
  if(uiN==='menu'&&k!=='menu'){const b=$(`[data-a="${a}"]`);if(b&&!usedTouch)b.focus({preventScroll:true})}}
$('#ui').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a)});
const pause=()=>{if(scene==='game'){scene='pause';ui('pause');play('ui')}else if(scene==='pause')act('resume')};$('#menuB').onclick=pause;
function move(dx,dy){const el=[...document.querySelectorAll('#ui button,#ui a')];if(!el.length)return;const c=document.activeElement;if(!el.includes(c)){el[0].focus();return}const r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best,bd=1e9;for(const e of el){if(e===c)continue;const q=e.getBoundingClientRect(),x=q.left+q.width/2-cx,y=q.top+q.height/2-cy,al=x*dx+y*dy;if(al<8)continue;if(dx&&Math.abs(y)>18)continue;if(dy&&Math.abs(y)<18)continue;const d=al+Math.abs(dx?y:x)*(dy?.35:2)+(dy?al*2:0);if(d<bd){bd=d;best=e}}if(best){best.focus();play('ui')}}
let pv=0;function nav(){const b=pads().reduce((v,p)=>v|padBits(p)|(p.buttons[9]?.pressed?1<<20:0),0),e=b&~pv;pv=b;if(!e)return;unlock();if(e&1<<20){if(scene==='game'||scene==='pause'){pause();return}if(uiN==='menu'||uiN==='over'){act('start');return}}if(!uiN||scene==='game')return;if(e&L)move(-1,0);else if(e&R)move(1,0);else if(e&UP)move(0,-1);else if(e&D)move(0,1);else if(e&P2)document.activeElement?.closest?.('#ui')&&document.activeElement.click();else if(e&P3&&(uiN==='help'))act('menu')}
addEventListener('keydown',e=>{unlock();if(!e.repeat)keys[e.code]=1;if(e.code==='Escape'){if(uiN==='help')act('menu');else pause();e.preventDefault();return}if(scene==='game'){if(K1[e.code]||K2[e.code])e.preventDefault();return}const m={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code];if(m&&uiN){move(...m);e.preventDefault()}});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;touch=0;if(scene==='game')pause()});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&scene==='menu')setFile(cfg.c[e.clientX<W/2?0:1],f)});
/* さわる操作 */
{const T0=$('#touch'),B=[['弱',P1,190,150,66],['中',P2,118,176,66],['強',P3,44,190,66],['必殺',SP,150,74,72],['超',SA,68,104,56],['投',TH,250,96,54],['衝',IM,228,28,54],['受',PA,44,30,60],['助',AS,300,30,54]].map(([n,b,r,y,s])=>{const d=document.createElement('div');d.className='tb';d.textContent=n;d.style.cssText=`right:calc(${r-s/2}px + env(safe-area-inset-right));bottom:${y-s/2+24}px;width:${s}px;height:${s}px`;T0.append(d);return{d,b}});
 const pad=document.createElement('div');pad.className='tb';pad.style.cssText='left:calc(20px + env(safe-area-inset-left));bottom:26px;width:150px;height:150px';const nb=document.createElement('div');nb.style.cssText='width:58px;height:58px;border-radius:50%;background:#fffb;pointer-events:none';pad.append(nb);T0.append(pad);
 const upd=e=>{e.preventDefault();let v=0;const on=new Set,pr=pad.getBoundingClientRect();let nx=0,ny=0;for(const t of e.touches){const x=t.clientX,y=t.clientY;if(x<W*.42){const dx=x-pr.left-75,dy=y-pr.top-75,l=Math.hypot(dx,dy);if(l>16){const a=Math.round(Math.atan2(dy,dx)/(Math.PI/4));v|=[R,R|D,D,D|L,L,L|UP,UP,UP|R][(a+8)%8];nx=dx/l*Math.min(l,46);ny=dy/l*Math.min(l,46)}}else{for(const b of B){const r=b.d.getBoundingClientRect();if(Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)<r.width/2+9){v|=b.b;on.add(b)}}}}touch=v;nb.style.transform=`translate(${nx}px,${ny}px)`;B.forEach(b=>b.d.classList.toggle('on',on.has(b)))};
 for(const k of['touchstart','touchmove','touchend','touchcancel'])T0.addEventListener(k,upd,{passive:false});addEventListener('touchstart',()=>{unlock();usedTouch=true;document.body.classList.add('touching');if(scene==='game')T0.classList.add('on')},{passive:true})}
(async()=>{for(let c=0;c<2;c++)try{files[c]=await store.get(CH[c].key)||null}catch(e){}await looks();ui('menu');requestAnimationFrame(frame)})();
window.__fg={S,cfg,look,files,setFile,startGame,act,tick,draw,demo,get G(){return G},set G(v){G=v},get scene(){return scene},set scene(v){scene=v},ui};
