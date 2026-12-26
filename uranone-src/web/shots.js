// 弾の 形。白い 芯＋こい ふち＝どの 背景でも 見える
import{form,ink,line,ell,al,lerp,clamp}from'./draw.js';import{G}from'./core.js';import{heart}from'./ui.js';
export const SHOT={note:{r:9},eighth:{r:9},dust:{r:9},big:{r:22},pin:{r:7},pencil:{r:7},z:{r:9},ham:{r:16},gold:{r:9},drop:{r:7},star:{r:8},key:{r:10},rest:{r:9},cat:{r:10},heal:{r:9},wave:{r:8},tag:{r:9},lamp:{r:12}};
const K='#0d0720';const C={};
const D={
 note(c,q){ell(c,0,0,13.5,10.5,K,-.35);ell(c,0,0,10.5,7.6,q.c||'#ffffff',-.35);c.fillStyle=K;c.fillRect(7,-28,7,29);c.fillStyle=q.c||'#fff';c.fillRect(9,-26,3,26)},
 eighth(c,q){D.note(c,q);ink(c,[[10,-26],[20,-18],[20,-8]],9,K,.7,.3);ink(c,[[10,-25],[19,-18],[19,-9]],4.4,q.c||'#fff',.7,.3)},
 dust(c,q){const P=[];for(let i=0;i<14;i++){const a=i/14*6.283,r=i%2?13:9.5;P.push([Math.cos(a)*r,Math.sin(a)*r,1])}form(c,P,q.c||'#e6dff5',K,3.4)},
 big(c,q){const P=[];for(let i=0;i<20;i++){const a=i/20*6.283,r=i%2?28:22;P.push([Math.cos(a)*r,Math.sin(a)*r,1])}form(c,P,'#cfc6e6',K,4,()=>ell(c,8,10,18,14,'#a79cc8'));ell(c,-7,-3,3,4,K);ell(c,6,-3,3,4,K)},
 pin(c){form(c,[[20,0,1],[-2,-2.6],[-2,2.6]],'#dfe8fa',K,3);form(c,[[-2,-9],[-6,-10],[-9,-5],[-16,-7],[-18,0],[-16,7],[-9,5],[-6,10],[-2,9]],'#ffd15a',K,3.4)},
 pencil(c){form(c,[[-26,-7,1],[12,-7,1],[26,0,1],[12,7,1],[-26,7,1]],'#ffc84a',K,3.4,()=>{c.fillStyle='#ffe9cf';c.beginPath();c.moveTo(10,-9);c.lineTo(28,0);c.lineTo(10,9);c.fill();c.fillStyle='#ff8d84';c.fillRect(-30,-10,9,20);c.fillStyle='#e0952e';c.fillRect(-20,1,30,8)});ell(c,23,0,3,2,K)},
 z(c){for(const[w,col]of[[8,K],[3.8,'#cfe0ff']]){c.strokeStyle=col;c.lineWidth=w;c.lineJoin='miter';c.beginPath();c.moveTo(-9,-9);c.lineTo(9,-9);c.lineTo(-9,9);c.lineTo(9,9);c.stroke()}},
 ham(c){c.fillStyle=K;c.fillRect(-5,-86,10,80);c.fillStyle='#d9a066';c.fillRect(-2.5,-86,5,80);form(c,[[-18,-14],[18,-14],[16,10],[0,19],[-16,10]],'#ffffff',K,4,()=>{c.fillStyle='#ff8a90';c.fillRect(-24,4,48,20)})},
 gold(c){ell(c,0,0,13,13,'rgba(255,216,122,.35)');ell(c,-2,3,10,8,K,-.35);ell(c,-2,3,7.4,5.6,'#ffd87a',-.35);c.fillStyle=K;c.fillRect(3,-20,6,24);c.fillStyle='#ffd87a';c.fillRect(4.5,-18,3,21)},
 heal(c){heart(c,0,0,1,'#58e6b2')},
 drop(c){form(c,[[0,-15,1],[8,0],[6,9],[0,11],[-6,9],[-8,0]],'#a8e6ff',K,3)},
 star(c,q){const P=[];for(let i=0;i<10;i++){const a=i/10*6.283-1.57,r=i%2?5.5:13;P.push([Math.cos(a)*r,Math.sin(a)*r,1])}form(c,P,q.c||'#fff3b0',K,3)},
 key(c,q){c.fillStyle=K;c.fillRect(-q.rc[0]/2-3,-q.rc[1]/2-3,q.rc[0]+6,q.rc[1]+6);c.fillStyle=q.bk?'#3a2f5c':'#fffaf0';c.fillRect(-q.rc[0]/2,-q.rc[1]/2,q.rc[0],q.rc[1]);c.fillStyle=q.bk?'#6a5c9c':'#cfc4dc';c.fillRect(q.bk?-q.rc[0]/2:q.rc[0]/2-4,-q.rc[1]/2,q.bk?3:4,q.rc[1]);if(q.bk){c.strokeStyle='#e9e2ff';c.lineWidth=1.6;c.strokeRect(-q.rc[0]/2,-q.rc[1]/2,q.rc[0],q.rc[1])}},
 rest(c){ink(c,[[-4,-15],[5,-5],[-3,2],[6,12],[-3,10]],11,K,.7,.6);ink(c,[[-4,-14],[5,-5],[-3,2],[5,11],[-2,10]],5.5,'#cfe0ff',.7,.6)},
 wave(c,q){c.lineWidth=9;c.strokeStyle=K;c.beginPath();c.arc(0,0,q.r,0,7);c.stroke();c.lineWidth=4;c.strokeStyle=q.c||'#fff';c.stroke()},
 tag(c){form(c,[[-10,-6],[0,-13],[10,-6],[10,13],[-10,13]],'#fff3dc',K,3.2);c.fillStyle=K;c.fillRect(-6,-1,12,2);c.fillRect(-6,5,9,2)},
 lamp(c){ell(c,0,0,20,20,'rgba(150,240,220,.3)');form(c,[[-9,-9],[9,-9],[11,10],[-11,10]],'#d6fff2',K,3.4);c.fillStyle=K;c.fillRect(-7,-14,14,5)}};
export function drawShot(c,b,B){let a=clamp(b.a);const fading=b.life&&b.life-b.t<.18?(b.life-b.t)/.18:1;c.save();c.globalAlpha*=a*clamp(fading);
  if(b.seg){const[x0,y0,x1,y1]=b.seg(b),w=b.w||6,wn=b.warn&&b.t<b.warn,en=b.end&&b.t>b.end;c.lineCap='round';if(wn){c.strokeStyle=`rgba(255,90,110,${.35+.35*Math.sin(b.t*30)})`;c.lineWidth=2;c.setLineDash([10,8]);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}else{const k=en?clamp(1-(b.t-b.end)*7):1;c.strokeStyle=K;c.lineWidth=(w*2+7)*k;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.strokeStyle=b.c||'#ffd87a';c.lineWidth=(w*2+1)*k;c.stroke();c.strokeStyle='#fff';c.lineWidth=w*k;c.stroke()}c.restore();return}
  if(b.warn&&b.t<b.warn){const f=.3+.3*Math.sin(b.t*28);c.fillStyle=`rgba(255,80,100,${f})`;const w=b.ww||(b.rc?b.rc[0]:30),x=b.wx??b.x;c.fillRect(x-w/2,B.box.y-B.box.h/2,w,B.box.h);if(b.k==='key'||b.k==='ham'){}else{c.restore();return}}
  c.translate(b.x,b.y);if(b.rot)c.rotate(b.rot);const s=(b.s||1)*(b.t<.12?.4+b.t*5:1);c.scale(s,s);D[b.k](c,b);c.restore()}
