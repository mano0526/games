// 入力：キーボード2人・コントローラー4台・タッチ
import {clamp} from './data.js';import {S,G,HK,UI} from './state.js';
const keys={},keyHit={};export const touchK={},touchHit={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.offsetParent!==null)return;keys[e.code]=true;if(!e.repeat)keyHit[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();HK.wake();});
addEventListener('keyup',e=>{keys[e.code]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
addEventListener('pointerdown',()=>HK.wake());

const KB={kb1:{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],a:['Space'],b:['KeyF','ShiftLeft','KeyE'],st:['Escape','KeyP']},
  kb2:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],a:['Enter','Slash','Numpad0'],b:['ShiftRight','Period','Numpad1'],st:['Backspace']}};
export const DEVNAME={kb1:'キーボード左',kb2:'キーボード右',touch:'タッチ',any:'この端末'};
export let devs={};let devPrev={};
// 1人だけキーボードのときは WASD と 矢印の どちらでも動ける
function kbMerged(){return G.active&&!Object.values(S.local).some(l=>l.dev==='kb2');}
export function readDevs(){const out={};const any=k=>k.some(c=>keys[c]||keyHit[c]);const hit=k=>k.some(c=>keyHit[c]);const mg=kbMerged();
  for(const id in KB){let m=KB[id];if(id==='kb1'&&mg){const m2=KB.kb2;m={l:m.l.concat(m2.l),r:m.r.concat(m2.r),u:m.u.concat(m2.u),d:m.d.concat(m2.d),a:m.a.concat(m2.a),b:m.b.concat(m2.b),st:m.st.concat(m2.st)};}
    out[id]={x:(any(m.r)?1:0)-(any(m.l)?1:0),y:(any(m.d)?1:0)-(any(m.u)?1:0),a:any(m.a),b:any(m.b),st:any(m.st),ha:hit(m.a),hb:hit(m.b),hst:hit(m.st),lr:m};}
  const pads=navigator.getGamepads?navigator.getGamepads():[];for(const p of pads){if(!p||!p.connected)continue;const ax=Math.abs(p.axes[0])>.4?p.axes[0]:0,ay=Math.abs(p.axes[1])>.4?p.axes[1]:0;const B=i=>p.buttons[i]&&p.buttons[i].pressed;
    let x=clamp((B(15)?1:0)-(B(14)?1:0),-1,1),y=clamp((B(13)?1:0)-(B(12)?1:0),-1,1);if(!x&&!y){if(Math.abs(ax)>Math.abs(ay))x=Math.sign(ax);else if(ay)y=Math.sign(ay);}
    out['gp'+p.index]={x,y,a:B(0),b:B(1)||B(2)||B(3),st:B(9)};}
  out.touch={x:(touchK.r||touchHit.r?1:0)-(touchK.l||touchHit.l?1:0),y:(touchK.d||touchHit.d?1:0)-(touchK.u||touchHit.u?1:0),a:!!(touchK.a||touchHit.a),ha:!!touchHit.a,b:!!(touchK.b||touchHit.b),hb:!!touchHit.b,st:false};
  const all=Object.values(out);out.any={x:clamp(all.reduce((s,d)=>s+d.x,0),-1,1),y:clamp(all.reduce((s,d)=>s+d.y,0),-1,1),a:all.some(d=>d.a),b:all.some(d=>d.b),st:all.some(d=>d.st),ha:all.some(d=>d.ha),hb:all.some(d=>d.hb),hst:all.some(d=>d.hst)};
  for(const id in out){const d=out[id],p=devPrev[id]||{};if(d.ha&&p.a)p.a=false;if(d.hb&&p.b)p.b=false;if(d.hst&&p.st)p.st=false;d.pa=d.a&&!p.a;d.pbb=!!d.b&&!p.b;d.pst=d.st&&!p.st;
    // 最後に押した向きを優先（ななめ押しで 曲がり角を 曲がりやすく）
    d.lx=d.x;d.ly=d.y;if(d.x&&d.y){d.pref=(p.x!==d.x)?'x':(p.y!==d.y)?'y':(p.pref||'x');}else d.pref=d.x?'x':'y';
    const rep=(k,v)=>{const t=(p[k+'T']||0);if(v===0){d[k+'T']=0;return 0;}if(Math.sign(v)!==Math.sign(p[k]||0)){d[k+'T']=.28;return v;}d[k+'T']=t-1/60;if(d[k+'T']<=0){d[k+'T']=.07;return v;}return 0;};
    d.px=rep('x',d.x);d.py=rep('y',d.y);}
  for(const k in keyHit)delete keyHit[k];for(const k in touchHit)delete touchHit[k];devPrev=out;devs=out;return out;}
export function devOf(pid){const l=S.local[pid];return l?devs[l.dev]||null:null;}
