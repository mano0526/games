// 操作： キーボード2人・コントローラー・タッチ。変えられる ボタンわりあて・ふるえ
import{clamp}from'./sim.js';
export const keys=new Set(),keysTap=new Set();const wake=[];export const onWake=f=>wake.push(f);const wk=()=>{for(const f of wake)f();};
const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'');
addEventListener('keydown',e=>{wk();if(typing(e))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(!e.repeat){keys.add(e.code);keysTap.add(e.code);}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());addEventListener('pointerdown',wk);
const kd=(...c)=>c.some(k=>keys.has(k)||keysTap.has(k));
// わりあて（保存 tkgp_keys / tkgp_padmap）
export const KEY_DEF={kb1:{left:['KeyA'],right:['KeyD'],accel:['KeyW'],brake:['KeyS'],drift:['Space','ShiftLeft'],item:['KeyE','KeyQ'],look:['KeyC']},kb2:{left:['ArrowLeft'],right:['ArrowRight'],accel:['ArrowUp'],brake:['ArrowDown'],drift:['ShiftRight','Slash','KeyM'],item:['Enter','Period','NumpadEnter'],look:['Comma']}};
export const PAD_DEF={accel:[0],brake:[1],drift:[5,7],item:[4,6,2],look:[3],confirm:[0],back:[1]};
const J=(k,d)=>{let o=JSON.parse(JSON.stringify(d));try{const m=JSON.parse(localStorage.getItem(k)||'null');if(m)for(const a in d)if(Array.isArray(d[a])){if(Array.isArray(m[a])&&m[a].length)o[a]=m[a];}else if(m[a])for(const b in d[a])if(Array.isArray(m[a][b])&&m[a][b].length)o[a][b]=m[a][b];}catch(e){}return o;};
export let KEYMAP=J('tkgp_keys',KEY_DEF),PADMAP=J('tkgp_padmap',PAD_DEF);
export const saveMaps=()=>{try{localStorage.setItem('tkgp_keys',JSON.stringify(KEYMAP));localStorage.setItem('tkgp_padmap',JSON.stringify(PADMAP));}catch(e){}};
export const resetMaps=()=>{KEYMAP=JSON.parse(JSON.stringify(KEY_DEF));PADMAP=JSON.parse(JSON.stringify(PAD_DEF));saveMaps();};
let rumOn=true;try{rumOn=localStorage.getItem('tkgp_rumble')!=='off';}catch(e){}export const rumbleOn=()=>rumOn;export const setRumble=on=>{rumOn=on;try{localStorage.setItem('tkgp_rumble',on?'on':'off');}catch(e){}};
export function rumble(dev,strong,weak,ms){if(!rumOn||!dev)return;if(dev==='touch'){try{navigator.vibrate&&navigator.vibrate(Math.min(60,ms*.5));}catch(e){}return;}if(dev.slice(0,2)!=='gp')return;try{const p=navigator.getGamepads()[+dev.slice(2)],a=p&&p.vibrationActuator;if(a&&a.playEffect){const r=a.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:strong,weakMagnitude:weak});if(r&&r.catch)r.catch(()=>{});}}catch(e){}}
// タッチ
export const touch={left:false,right:false,drift:false,item:false,brake:false,pause:false,look:false,sx:0};
export function bindTouch(el){const map=new Map();const upd=()=>{for(const k in touch)if(k!=='sx')touch[k]=false;for(const k of map.values())touch[k]=true;el.querySelectorAll('.tb').forEach(b=>b.classList.toggle('on',!!touch[b.dataset.k]));};
  el.addEventListener('pointerdown',e=>{const b=e.target.closest('.tb');if(!b)return;e.preventDefault();wk();try{el.setPointerCapture(e.pointerId);}catch(x){}map.set(e.pointerId,b.dataset.k);upd();});const end=e=>{map.delete(e.pointerId);upd();};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('pointermove',e=>{if(!map.has(e.pointerId))return;const o=document.elementFromPoint(e.clientX,e.clientY),t=o&&o.closest&&o.closest('#touch .tb');if(t&&t.dataset.k!==map.get(e.pointerId)&&(t.dataset.k==='left'||t.dataset.k==='right')){map.set(e.pointerId,t.dataset.k);upd();}});}
const kb=(id,o)=>{const m=KEYMAP[id],f=a=>kd(...m[a]),l=f('left'),r=f('right');return Object.assign({steer:(r?1:0)-(l?1:0),left:l,right:r,up:f('accel'),down:f('brake'),accel:f('accel'),brake:f('brake'),drift:f('drift'),item:f('item'),look:f('look'),aimY:f('brake')?1:f('accel')&&0},o);};
export const readKB1=()=>kb('kb1',{confirm:kd('Space','KeyE'),back:kd('Escape','KeyQ'),pause:kd('Escape','KeyP')});
export const readKB2=()=>kb('kb2',{confirm:kd('Enter','NumpadEnter'),back:kd('Backspace','Escape'),pause:kd('Escape','KeyP')});
const readTouch=()=>{const t=touch;return{steer:(t.right?1:0)-(t.left?1:0),accel:!t.brake,brake:t.brake,drift:t.drift,item:t.item,look:t.look,confirm:false,back:false,pause:t.pause,aimY:t.brake?1:0,up:false,down:false,left:t.left,right:t.right};};
const NS=/057e|Nintendo|Switch|Joy-?Con/i,PS=/054c|DualSense|DualShock|PlayStation|Wireless Controller/i;
export function btnName(i,p){const id=(p&&p.id)||((navigator.getGamepads?[...navigator.getGamepads()]:[]).find(x=>x)||{}).id||'';const L=NS.test(id)?['B','A','Y','X','L','R','ZL','ZR','−','＋']:PS.test(id)?['×','○','□','△','L1','R1','L2','R2','CREATE','OPTIONS']:['A','B','X','Y','LB','RB','LT','RT','VIEW','MENU'];return L[i]||['左スティック押しこみ','右スティック押しこみ','十字↑','十字↓','十字←','十字→','HOME'][i-10]||'ボタン'+i;}
export const keyName=c=>({Space:'スペース',ShiftLeft:'左Shift',ShiftRight:'右Shift',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'Enter',NumpadEnter:'テンキーEnter',Slash:'/',Period:'.',Comma:',',Escape:'Esc'}[c]||c.replace(/^Key|^Digit/,''));
function readPad(p){const b=i=>!!(p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5)),any=a=>(a||[]).some(b),ax=p.axes[0]||0,ay=p.axes[1]||0;let st=Math.abs(ax)>.15?(ax-Math.sign(ax)*.15)/.85:0;st=Math.sign(st)*Math.abs(st)**1.15;if(b(14))st=-1;if(b(15))st=1;
  return{steer:clamp(st,-1,1),accel:any(PADMAP.accel),brake:any(PADMAP.brake),drift:any(PADMAP.drift),item:any(PADMAP.item),look:any(PADMAP.look),confirm:any(PADMAP.confirm),back:any(PADMAP.back),pause:b(9),aimY:b(13)?1:b(12)?-1:Math.abs(ay)>.5?Math.sign(ay):0,up:b(12)||ay<-.6,down:b(13)||ay>.6,left:b(14)||ax<-.6,right:b(15)||ax>.6};}
export const devName=id=>({kb1:'キーボード（WASD）',kb2:'キーボード（矢印）',touch:'タッチ'})[id]||'コントローラー'+(+id.slice(2)+1);
const prev={};export const cur={};const PK=['confirm','back','pause','up','down','left','right','item','drift','accel','look'];
export function poll(){const out={kb1:readKB1(),kb2:readKB2(),touch:readTouch()};if(window.__pads)for(const i in window.__pads)out['gp'+i]=window.__pads[i];const pads=navigator.getGamepads?navigator.getGamepads():[];for(const p of pads)if(p&&p.connected!==false)out['gp'+p.index]=readPad(p);
  {const all=Object.values(out),A={steer:clamp(all.reduce((a,d)=>a+(d.steer||0),0),-1,1),aimY:clamp(all.reduce((a,d)=>a+(d.aimY||0),0),-1,1)};for(const k of[...PK,'brake'])A[k]=all.some((d,i)=>d[k]&&!(k==='accel'&&d===out.touch&&all.some(e=>e!==d&&e.brake)));out.any=A;}
  for(const id in out){const s=out[id],pr=prev[id]||{};s.pressed={};for(const k of PK)s.pressed[k]=!!s[k]&&!pr[k];prev[id]=Object.assign({},s);cur[id]=s;}for(const id in cur)if(!out[id])delete cur[id];keysTap.clear();return cur;}
// 押しっぱなしの 印を 今の状態に（画面が かわった直後に 使う）
export function eat(){for(const id in cur){const s=cur[id];if(s.pressed)for(const k in s.pressed)s.pressed[k]=false;}keysTap.clear();}
export function mergeKB(a,b){if(!a)return b;if(!b)return a;const o={};for(const k in a)o[k]=typeof a[k]==='boolean'?a[k]||b[k]:a[k];o.steer=clamp(a.steer+b.steer,-1,1);o.aimY=a.aimY||b.aimY;o.pressed={};for(const k in a.pressed)o.pressed[k]=a.pressed[k]||b.pressed[k];return o;}
export const NONE={steer:0,accel:false,brake:false,drift:false,item:false,aimY:0,pressed:{}};
