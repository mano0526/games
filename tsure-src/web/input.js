// 入力：キーボード・マウス・コントローラー・指。端末1台に 2人まで（WASD側と コントローラー など）
import {B} from './sim.js';
export const KEYS={up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],jump:['Space'],grab:['ShiftLeft','ShiftRight'],pull:['KeyE'],walk:['ControlLeft','KeyC'],call:['KeyF'],home:['KeyR']};
export const KN={up:'前',down:'後ろ',left:'左',right:'右',jump:'とぶ',grab:'つかまる・踏んばる',pull:'鎖をたぐる',walk:'そっと歩く',call:'声をかける',home:'風をよぶ（おし続ける）'};
export class Input{
 constructor(cv){this.k={};this.hit={};this.mx=this.my=0;this.wh=0;this.cv=cv;this.keys=JSON.parse(localStorage.getItem('tsr_keys')||'null')||KEYS;this.look=[0,0];this.touch=null;this.last='key';this.pads=[];this.pb={};this.lock=0;
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(!e.repeat){this.k[e.code]=1;this.hit[e.code]=1}this.last='key';if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)||(e.ctrlKey&&['KeyW','KeyS','KeyD','KeyA'].includes(e.code)))e.preventDefault()});
  addEventListener('keyup',e=>{this.k[e.code]=0});addEventListener('blur',()=>{this.k={};this.mb={}});this.mb={};
  addEventListener('mousemove',e=>{if(document.pointerLockElement===cv){this.mx+=e.movementX;this.my+=e.movementY;this.last='key'}});cv.addEventListener('mousedown',e=>{this.mb[e.button]=1;this.last='key';if(this.play&&document.pointerLockElement!==cv&&!this.touch)cv.requestPointerLock?.()?.catch?.(()=>{})});addEventListener('mouseup',e=>{this.mb[e.button]=0});cv.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('wheel',e=>{this.wh+=Math.sign(e.deltaY)},{passive:true})}
 on(a){return this.keys[a].some(c=>this.k[c])}
 // キーボードと マウスの 人
 kb(yaw){let x=(this.on('right')?1:0)-(this.on('left')?1:0),y=(this.on('up')?1:0)-(this.on('down')?1:0);let b=0;if(this.on('jump'))b|=B.jump;if(this.on('grab')||this.mb[0])b|=B.grab;if(this.on('pull')||this.mb[2])b|=B.pull;if(!this.on('walk'))b|=B.run;if(this.on('call'))b|=B.call;if(this.on('home'))b|=B.home;return rot(x,y,yaw,b)}
 poll(){const G=navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected):[];this.pads=G;this.ph={};G.forEach((g,i)=>{const o=this.pb[g.index]||[],n=g.buttons.map(b=>b.pressed||b.value>.4);this.ph[g.index]=n.map((v,k)=>v&&!o[k]);this.pb[g.index]=n;if(n.some(v=>v)||g.axes.some(a=>Math.abs(a)>.5))this.last='pad'})}
 pad(g,yaw){let x=dz(g.axes[0]),y=-dz(g.axes[1]);const p=k=>g.buttons[k]&&(g.buttons[k].pressed||g.buttons[k].value>.4);if(p(15))x=1;if(p(14))x=-1;if(p(12))y=1;if(p(13))y=-1;let b=0;if(p(0))b|=B.jump;if(p(5)||p(7))b|=B.grab;if(p(4)||p(6)||p(2))b|=B.pull;if(Math.hypot(x,y)>.55)b|=B.run;if(p(3))b|=B.call;if(p(8))b|=B.home;return rot(x,y,yaw,b)}
 padLook(g){return [dz(g.axes[2]||0),dz(g.axes[3]||0)]}
 flush(){this.hit={};this.mx=this.my=0;this.wh=0}
}
const dz=v=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84;
// 画面の 上＝カメラの 向く方
function rot(x,y,yaw,b){const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const s=Math.sin(yaw),c=Math.cos(yaw);/* 前 (s,c)・右 (-c,s) */return {x:y*s-x*c,z:y*c+x*s,b}}
