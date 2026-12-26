// 入力：キーボード・マウス・コントローラー・タッチ。キーは 変えられる
import {clamp} from './core.js';
export const ACTS=[['up','機首 上げ／上'],['down','機首 下げ／下'],['left','左へ かたむく'],['right','右へ かたむく'],['acc','加速'],['brk','減速'],['yl','左へ 首ふり'],['yr','右へ 首ふり'],['hg','急旋回'],['gun','機銃'],['msl','ミサイル'],['tgt','ねらい切替（長おしで 見つめる）'],['flare','囮（フレア）'],['sp','茜ノ刻'],['view','視点切替'],['pause','ポーズ']];
export const DEF={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',acc:'KeyW',brk:'KeyS',yl:'KeyA',yr:'KeyD',hg:'ShiftLeft',gun:'Space',msl:'KeyX',tgt:'KeyC',flare:'KeyF',sp:'KeyE',view:'KeyV',pause:'Escape'};
export const ALT={msl:'Enter',hg:'KeyZ',pause:'KeyP'};
const NM={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'スペース',ShiftLeft:'左シフト',ShiftRight:'右シフト',Escape:'Esc',Enter:'エンター',Backspace:'バックスペース',Tab:'タブ',ControlLeft:'左Ctrl',AltLeft:'左Alt',Mouse0:'左クリック',Mouse2:'右クリック',Mouse1:'中クリック'};
export const keyName=k=>NM[k]||String(k||'').replace(/^Key|^Digit/,'').replace('Semicolon',';').replace('Comma',',').replace('Period','.');
export const IN={k:new Set(),hit:new Set(),map:{...DEF},inv:false,mouse:false,mx:0,my:0,dev:'key',pd:{},pt:{},th:new Set(),tch:{x:0,y:0,on:new Set(),t:0},cap:null,sx:0,sy:0,
 init(cv){this.cv=cv;try{Object.assign(this.map,JSON.parse(localStorage.ak_keys||'{}'))}catch{}
  addEventListener('keydown',e=>{if(this.cap){e.preventDefault();e.stopImmediatePropagation();const f=this.cap;this.cap=null;f(e.code);return}if(e.repeat){if(this.play&&!/^F\d/.test(e.code))e.preventDefault();return}this.dev='key';this.k.add(e.code);this.hit.add(e.code);if(this.play&&!/^F\d+$/.test(e.code)&&!e.metaKey&&!e.ctrlKey)e.preventDefault()},true);addEventListener('keyup',e=>this.k.delete(e.code));addEventListener('blur',()=>{this.k.clear();this.onblur?.()});
  addEventListener('mousedown',e=>{if(!this.play||!this.mouse)return;if(document.pointerLockElement!==cv){cv.requestPointerLock?.();return}this.k.add('Mouse'+e.button);this.hit.add('Mouse'+e.button)});addEventListener('mouseup',e=>this.k.delete('Mouse'+e.button));addEventListener('contextmenu',e=>{if(this.play)e.preventDefault()});
  addEventListener('mousemove',e=>{if(this.play&&this.mouse&&document.pointerLockElement===cv){this.mx=clamp(this.mx+e.movementX*.0032,-1,1);this.my=clamp(this.my+e.movementY*.0032,-1,1)}});document.addEventListener('pointerlockchange',()=>{if(this.play&&this.mouse&&!document.pointerLockElement)this.onunlock?.()})},
 save(){localStorage.ak_keys=JSON.stringify(this.map)},
 clear(){this.k.clear();this.hit.clear();this.th.clear();this.tch.on.clear();this.tch.x=this.tch.y=0;this.mx=this.my=0;this.skip=true},
 d(a){return this.k.has(this.map[a])||(ALT[a]&&this.k.has(ALT[a]))||this.tch.on.has(a)},
 h(a){return this.hit.has(this.map[a])||(ALT[a]&&this.hit.has(ALT[a]))||this.th.has(a)},
 pad(){let g=null;for(const p of navigator.getGamepads?.()||[])if(p&&p.connected&&p.mapping==='standard'&&(!g||p.timestamp>g.timestamp))g=p;const o={ax:[0,0,0,0],b:{},h:{}};if(!g){this.pp=null;return o}const dz=v=>Math.abs(v)<.14?0:Math.sign(v)*((Math.abs(v)-.14)/.86);o.ax=g.axes.slice(0,4).map(dz);const P=this.pp||{};const now={};g.buttons.forEach((b,i)=>{o.b[i]=b.value>.5?1:b.value;now[i]=b.pressed||b.value>.5;if(now[i]&&!P[i]&&this.pp&&!this.skip)o.h[i]=1});this.pp=now;if(Object.values(now).some(Boolean)||o.ax.some(Boolean))this.dev='pad';this.gp=g;return o},
 rumble(s,w,ms){if(this.dev!=='pad'||this.nor)return;try{this.gp?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w})}catch{}},
 // 飛んでいる時の 操作
 read(rt,easy){const p=this.pad(),c={};const kx=(this.d('right')?1:0)-(this.d('left')?1:0),ky=(this.d('down')?1:0)-(this.d('up')?1:0);
  // キーは なめらかに 倒れる
  const m=(a,b)=>{const s=Math.sign(b)!==Math.sign(a)&&b?9:b?4.6:7;return a+(b-a)*Math.min(1,rt*s*1.6)};this.sx=m(this.sx,kx);this.sy=m(this.sy,ky);let x=this.sx,y=this.sy;
  if(this.mouse&&document.pointerLockElement){if(!easy){this.mx*=1-rt*.35;this.my*=1-rt*.35}x+=curve(this.mx);y+=curve(this.my)}
  x+=curve(p.ax[0])+this.tch.x;y+=curve(p.ax[1])+this.tch.y;x=clamp(x,-1,1);y=clamp(y,-1,1);
  // y＞0＝手前に引く。らく操縦は 上を押すと 上へ
  c.r=x;c.p=(easy!==this.inv)?-y:y;c.y=clamp((this.d('yr')?1:0)-(this.d('yl')?1:0)+(p.b[5]?1:0)-(p.b[4]?1:0),-1,1);
  const ac=Math.max(this.d('acc')?1:0,p.b[7]||0),br=Math.max(this.d('brk')?1:0,p.b[6]||0);c.t=clamp(ac-br+(this.tch.t||0),-1,1);c.hg=this.d('hg')||(ac>.6&&br>.6)||!!p.b[10];if(c.hg&&!(ac>.6&&br<.3))c.t=Math.min(c.t,-.15);
  c.gun=this.d('gun')||!!p.b[0]||(this.mouse&&this.k.has('Mouse0'));c.msl=this.h('msl')||p.h[1]||(this.mouse&&this.hit.has('Mouse2'));const td=this.d('tgt')||!!p.b[3];if(td){this.tt=(this.tt||0)+rt}else{if(this.tt>0&&this.tt<.28)c.tgt=true;this.tt=0}c.look=this.tt>.28;c.flare=this.h('flare')||p.h[2];c.sp=this.h('sp')||p.h[11]||p.h[12];c.view=this.h('view')||p.h[8]||p.h[13];c.pause=this.h('pause')||p.h[9];c.any=this.hit.size||Object.keys(p.h).length||this.th.size;this.end();return c},
 end(){this.hit.clear();this.th.clear();this.skip=false},
 // メニュー用
 menu(rt){const p=this.pad();const o={};const h=(...k)=>k.some(x=>this.hit.has(x));const sx=Math.abs(p.ax[0])>.6?Math.sign(p.ax[0]):0,sy=Math.abs(p.ax[1])>.6?Math.sign(p.ax[1]):0;this.rp=(this.rp||0)-rt;let ax=0,ay=0;if(sx||sy){if(this.rp<=0){ax=sx;ay=sy;this.rp=this.rh?.13:.38;this.rh=1}}else{this.rp=0;this.rh=0}
  o.x=(h('ArrowRight','KeyD')||p.h[15]?1:0)-(h('ArrowLeft','KeyA')||p.h[14]?1:0)||ax;o.y=(h('ArrowDown','KeyS')||p.h[13]?1:0)-(h('ArrowUp','KeyW')||p.h[12]?1:0)||ay;o.ok=h('Enter','Space','KeyZ')||p.h[0]||p.h[9];o.no=h('Escape','Backspace')||p.h[1];o.any=this.hit.size||Object.keys(p.h).length;if(this.skip)o.ok=o.no=false,o.x=o.y=0;this.end();return o}
};
const curve=v=>Math.sign(v)*Math.abs(v)**1.45;
