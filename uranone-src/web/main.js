import{G,I,$,VW,VH,W,E,L,initGL,size,present,readInput,tickQ,touchUI,img,json,c2 as _c}from'./core.js';import*as K from'./core.js';import*as S from'./snd.js';import*as WO from'./world.js';import{R}from'./world.js';import*as BT from'./battle.js';import*as UI from'./ui.js';import*as FL from'./flow.js';import'./ch1.js';
G.set.off??=0;let last=0,acc=0,slow=0;
export function step(dt){G.dt=dt;G.t+=dt;readInput();
  const dlg=UI.dlgOpen();G.dlgOn=dlg&&!!(UI.D?.raw);if(G.modal&&!dlg){const m=G.modal;m.t+=dt;if(m.t>.08)m.tick()}else if(dlg)UI.tickDlg(dt);
  const ctl=!G.lock&&!G.modal&&!dlg&&!BT.B&&G.s&&!G.title;
  if(BT.B)BT.tick(dt);else if(R.j&&!G.title&&!G.end){if(G.s)G.s.t+=dt;const a=WO.update(dt,ctl);WO.camera(dt);WO.fxTick(dt);if(ctl){if(a)FL.scene(()=>a.f());else if(I.p.a&&WO.near){const n=WO.near;if(R.pl)R.pl.mv=0;FL.scene(()=>n.talk?n.talk(n):n.f())}else if(I.p.m)FL.scene(()=>FL.pause())}}
  tickQ(dt);UI.tickNote(dt);G.shT=Math.max(0,(G.shT||0)-dt);if(!G.shT)G.shake=0;G.flash=Math.max(0,G.flash-dt*3);if(G.hs>0)G.hs-=dt}
const T0={x:0,y:0};
export function draw(){const c=K.c2,k=G.k;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,VW,VH);const sh=G.shake*(G.shT/(G.shT0||.3));let sx=0,sy=0;if(sh>0){sx=(Math.random()*2-1)*sh;sy=(Math.random()*2-1)*sh}
  let look={},cam=T0;if(BT.B&&BT.B.dark>.5||G.title||G.end){K.w.clearRect(0,0,640,360);K.e.globalAlpha=1;K.e.fillStyle='#000';K.e.fillRect(0,0,640,360);K.l.globalAlpha=1;K.l.globalCompositeOperation='source-over';K.l.fillStyle='#000';K.l.fillRect(0,0,320,180);T1.x=G.t*14;T1.y=0;cam=T1;const b=BT.B,boss=b&&b.f[0]?.D;look={mode:1,amb:[1,1,1],fog:0,bloom:0,vig:.5,con:.2,...(G.bossPh===2?{v0:[.01,.03,.06],v1:[.05,.13,.22],v2:[.5,.95,.85]}:boss?.k==='kurofuta'?{v0:[.05,.008,.03],v1:[.22,.04,.09],v2:[.95,.4,.3]}:boss?.k==='ban'?{v0:[.005,.03,.05],v1:[.02,.12,.15],v2:[.35,.85,.75]}:boss?.k==='harigane'?{v0:[.01,.015,.06],v1:[.04,.07,.24],v2:[.5,.65,1]}:b&&b.ph==='dream'?{v0:[.004,.004,.02],v1:[.012,.012,.05],v2:[.16,.3,.42]}:{v0:[.02,.014,.06],v1:[.09,.05,.2],v2:[.42,.42,.9]})}}
  else if(R.j){WO.draw();cam=R.cam;look=typeof R.def.look==='function'?R.def.look():R.def.look||{}}
  if(sh){cam={x:cam.x+sx,y:cam.y+sy}}present(cam,look);const g=$('gl');g.style.transform=sh?`translate(${sx*.4}px,${sy*.4}px)`:'';
  c.save();if(sh)c.translate(sx,sy);if(BT.B)BT.draw(c);else{if(R.j&&!G.title&&!G.end){const n=WO.near;if(n&&!G.lock&&!G.modal&&!UI.dlgOpen()){const x=((n.talk?n.x:n.x+n.w/2)-R.dx)*2,y=((n.talk?n.y-(n.foe?56:62):n.y-14)-R.dy)*2;UI.key(c,'a',Math.max(20,Math.min(VW-50,x-12)),Math.max(40,y+Math.sin(G.t*5)*3),24)}if(R.id==='d2'&&R.onk&&!G.lock)UI.key(c,'a',(R.pl.x-R.dx)*2-12,(R.pl.y-R.dy)*2-150,24)}if(BT.RH.r)BT.drawRhythm(c)}
  c.restore();if(G.fade>0){c.globalAlpha=Math.min(1,G.fade);c.fillStyle=G.fadeC;c.fillRect(0,0,VW,VH);c.globalAlpha=1}
  if(G.modal)G.modal.draw(c);if(G.go){UI.heart(c,VW/2,250,5+Math.sin(G.t*2)*.2,'#ff4d6a')}UI.drawDlg(c);UI.drawNote(c);if(G.flash>0){c.globalAlpha=Math.min(1,G.flash);c.fillStyle=G.flashC;c.fillRect(0,0,VW,VH);c.globalAlpha=1}}
const T1={x:0,y:0};
function loop(t){requestAnimationFrame(loop);let d=Math.min(.1,(t-last)/1000);last=t;if(G.man)return;if(d>.03)slow++;else slow=Math.max(0,slow-1);const n=d>.034?Math.min(4,Math.ceil(d/.02)):1;for(let i=0;i<n;i++)step(d/n);G.dt=d;draw()}
async function start(){if(!initGL()){$('ld').textContent='この ブラウザーでは 動かせません（WebGL2 が 必要です）';return}size();addEventListener('resize',size);const F=[document.fonts.load('28px DotGothic16','あア漢A')];await Promise.all([json('r/folk.json'),img('r/folk.png'),...F]);G.onkey=()=>S.unlock();addEventListener('pointerdown',()=>S.unlock());touchUI(document.body);$('ld').remove();
  $('ui').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)K.press('a')});
  window.__u={G,I,R,WO,BT,UI,FL,S,K,step,draw,get B(){return BT.B},get D(){return UI.D}};requestAnimationFrame(loop);const q=new URLSearchParams(location.search);if(q.get('test')){G.man=1;return}FL.scene(()=>FL.title())}
start().catch(e=>{console.error(e);const l=$('ld');if(l)l.textContent='読みこみに 失敗しました。 ページを 読みなおして ください。'});
