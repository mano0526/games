// 入力：キーボード・マウス・コントローラー・タッチを「やること」にまとめる
export const ACT=[['atk','斬る'],['saya','鞘に納める（長押し）'],['grd','受ける（長押し）'],['dod','かわす'],['heal','息を整える'],['waza','灯の技'],['wsw','技を かえる'],['lock','相手を見すえる'],['run','走る'],['fwd','前へ'],['back','後ろへ'],['left','左へ'],['right','右へ']];
const DK={atk:['Mouse0','KeyJ'],saya:['Mouse2','KeyK'],grd:['KeyF','KeyL'],dod:['Space','KeyB'],heal:['KeyE','KeyH'],waza:['KeyR','KeyU'],wsw:['KeyC','KeyI'],lock:['KeyQ','Mouse1'],run:['ShiftLeft','ShiftRight'],fwd:['KeyW'],back:['KeyS'],left:['KeyA'],right:['KeyD']};
const DP={atk:[2,7],saya:[3,6],grd:[4],waza:[5],wsw:[15],dod:[0,1],heal:[12],lock:[11],run:[10]};
const get=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k)||'{}')}}catch(e){return{...d}}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
export const store={get,put};
// 前に割りあてを変えた人：あとから増えた「技」のボタンが、もとの割りあてと ぶつからないようにする
const binds=(k,d)=>{const o=get(k,{});if(!Object.keys(o).length)return{...d};const r={...d,...o};for(const a of['waza','wsw'])if(!o[a])for(const b in o)if((o[b]||[]).length>1)r[b]=r[b].filter(c=>!d[a].includes(c));for(const a of['waza','wsw'])if(!o[a])r[a]=d[a].filter(c=>!Object.keys(r).some(b=>b!==a&&r[b].includes(c)));return r};
export const KN={Mouse0:'左クリック',Mouse2:'右クリック',Mouse1:'中クリック',Space:'スペース',ShiftLeft:'左シフト',ShiftRight:'右シフト',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ControlLeft:'左Ctrl',Tab:'Tab'};
export const PN=['A','B','X','Y','LB','RB','LT','RT','SELECT','START','L3','R3','↑','↓','←','→'];
export const kn=c=>KN[c]||c.replace(/^Key|^Digit/,'');
export class Input{
  constructor(cv){this.cv=cv;this.keys=binds('hm_keys',DK);this.pads=binds('hm_pads',DP);this.d={};this.h={};this.p={};this.r={};this.look=[0,0];this.mv=[0,0];this.dev='kb';this.t={};this.menu=[];this.pp=[];this.cap=null;this.tk={on:0,mx:0,my:0,b:{}};this.on=0;
    this.tap={};const dn=c=>{this.d[c]=1;this.tap[c]=1},up=c=>{this.d[c]=0};
    addEventListener('keydown',e=>{if(this.cap&&this.cap.k==='kb'){e.preventDefault();const f=this.cap.f;this.cap=null;f(e.code==='Escape'?null:e.code);return}
      if(this.on&&/^(Space|Arrow|Tab|Key[A-Z]$)/.test(e.code)&&!e.ctrlKey&&!e.metaKey)e.preventDefault();if(e.repeat)return;this.setDev('kb');dn(e.code);
      const m={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Enter:'ok',Space:'ok',KeyJ:'ok',KeyZ:'ok',Escape:'back',Backspace:'back',KeyK:'back',KeyX:'back'}[e.code];if(m)this.menu.push(m);if(e.code==='Escape'||e.code==='KeyP')this.menu.push('pause')});
    addEventListener('keyup',e=>up(e.code));addEventListener('blur',()=>this.clear());
    addEventListener('mousedown',e=>{if(this.cap&&this.cap.k==='kb'){e.preventDefault();const f=this.cap.f;this.cap=null;f('Mouse'+e.button);return}if(!this.on||this.touching)return;this.setDev('kb');dn('Mouse'+e.button);e.preventDefault()});
    addEventListener('mouseup',e=>up('Mouse'+e.button));addEventListener('contextmenu',e=>{if(this.on)e.preventDefault()});
    addEventListener('mousemove',e=>{if(!this.on||this.touching)return;const l=document.pointerLockElement===cv;const x=e.movementX||0,y=e.movementY||0;if(Math.abs(x)>260||Math.abs(y)>260)return;this.look[0]+=x*.0024;this.look[1]+=y*.0024});
    this.touch()}
  setDev(d){if(this.dev!==d){this.dev=d;this.onDev&&this.onDev(d)}}
  clear(){this.d={};this.tap={};this.look[0]=this.look[1]=0;this.menu.length=0;this.h={};this.p={};this.r={};this.block=1;for(const k in this.tk.b)this.tk.b[k]=0;this.tk.mx=this.tk.my=0}
  touch(){const st=this.tk;let lid=null,sx=0,sy=0,rid=null,rx=0,ry=0;const o=document.getElementById('touch'),stick=o.querySelector('.stick'),nub=o.querySelector('.nub');
    addEventListener('touchstart',e=>{this.touching=1;clearTimeout(this.tt);if(this.dev!=='touch')this.setDev('touch')},{passive:true,capture:true});addEventListener('touchend',()=>{clearTimeout(this.tt);this.tt=setTimeout(()=>this.touching=0,700)},{passive:true});
    o.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){let b=t.target.closest&&t.target.closest('[data-a]');
      // 少し外れても いちばん近いボタンを押したことにする
      if(!b){let m=18;for(const q of o.querySelectorAll('[data-a]')){const r=q.getBoundingClientRect();if(!r.width)continue;const d=Math.hypot(t.clientX-r.x-r.width/2,t.clientY-r.y-r.height/2)-r.width/2;if(d<m){m=d;b=q}}}
      if(b){b._id=t.identifier;st.b[b.dataset.a]=1;(st.tp=st.tp||{})[b.dataset.a]=1;b.classList.add('on');if(b.dataset.a==='pause')this.menu.push('pause');b._x=t.clientX;b._y=t.clientY;continue}
      if((this.lf?t.clientX>innerWidth*.55:t.clientX<innerWidth*.45)&&lid===null){lid=t.identifier;sx=t.clientX;sy=t.clientY;stick.style.left=sx+'px';stick.style.top=sy+'px';stick.classList.add('on')}else if(rid===null){rid=t.identifier;rx=t.clientX;ry=t.clientY}}},{passive:false});
    o.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===lid){let x=(t.clientX-sx)/52,y=(t.clientY-sy)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}st.mx=x;st.my=-y;nub.style.transform=`translate(${x*40}px,${y*40}px)`}else if(t.identifier===rid){this.look[0]+=(t.clientX-rx)*.0062;this.look[1]+=(t.clientY-ry)*.005;rx=t.clientX;ry=t.clientY}
      else for(const b of o.querySelectorAll('[data-a]'))if(b._id===t.identifier){this.look[0]+=(t.clientX-b._x)*.0045;b._x=t.clientX}}},{passive:false});
    const end=e=>{for(const t of e.changedTouches){if(t.identifier===lid){lid=null;st.mx=st.my=0;stick.classList.remove('on');nub.style.transform=''}if(t.identifier===rid)rid=null;for(const b of o.querySelectorAll('[data-a]'))if(b._id===t.identifier){b._id=null;st.b[b.dataset.a]=0;b.classList.remove('on')}}};o.addEventListener('touchend',end);o.addEventListener('touchcancel',end)}
  poll(dt){const now={};for(const [a] of ACT)for(const c of this.keys[a]||[])if(this.d[c]||this.tap[c])now[a]=1;this.tap={};let mx=(now.right?1:0)-(now.left?1:0),my=(now.fwd?1:0)-(now.back?1:0);
    // 矢印キーは視点
    if(!this.ph)this.look[0]+=((this.d.ArrowRight?1:0)-(this.d.ArrowLeft?1:0))*2.2*dt,this.look[1]+=((this.d.ArrowDown?1:0)-(this.d.ArrowUp?1:0))*1.2*dt;
    let g=null;try{for(const p of navigator.getGamepads())if(p&&p.connected&&p.buttons.length>9){g=p;if(p.buttons.some(b=>b.pressed)||p.axes.slice(0,4).some(v=>Math.abs(v)>.4))break}}catch(e){}
    this.gp=g;if(g){const P=g.buttons.map(b=>b.pressed||b.value>.4),was=this.pp;const dz=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82;const ax=g.axes.map(dz);
      if(P.some(x=>x)||ax.slice(0,4).some(v=>Math.abs(v)>.3))this.setDev('pad');
      const hit=i=>P[i]&&!was[i];if(this.cap&&this.cap.k==='pad'){for(let i=0;i<P.length;i++)if(hit(i)){const f=this.cap.f;this.cap=null;f(i===9?null:i);break}}else{
      if(hit(12))this.menu.push('up');if(hit(13))this.menu.push('down');if(hit(14))this.menu.push('left');if(hit(15))this.menu.push('right');if(hit(0))this.menu.push('ok');if(hit(1))this.menu.push('back');if(hit(9))this.menu.push('pause');
      const s=Math.abs(ax[1])>.6?(ax[1]<0?'up':'down'):Math.abs(ax[0])>.6?(ax[0]<0?'left':'right'):'';if(s&&s!==this.ps)this.menu.push(s);this.ps=s;
      for(const a in this.pads)for(const i of this.pads[a])if(P[i])now[a]=1;if(Math.hypot(ax[0],ax[1])>.05){mx=ax[0];my=-ax[1]}const c=v=>v*Math.abs(v)*.6+v*.4;this.look[0]+=c(ax[2]||0)*2.9*dt;this.look[1]+=c(ax[3]||0)*1.8*dt}this.pp=P}
    for(const a in this.tk.b)if(this.tk.b[a]||(this.tk.tp&&this.tk.tp[a]))now[a]=1;this.tk.tp=null;if(this.tk.mx||this.tk.my){mx=this.tk.mx;my=this.tk.my;if(Math.hypot(mx,my)>.97)now.run=now.run||(this.tk.rt=(this.tk.rt||0)+dt)>.9;else this.tk.rt=0}
    const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}this.mv=[mx,my];
    // 画面を切りかえた時に押しっぱなしだったボタンは、いちど離すまで数えない
    if(this.block){this.block=0;this.bl={...now}}if(this.bl)for(const a in this.bl){if(!now[a])delete this.bl[a];else now[a]=0}
    for(const [a] of ACT){const n=now[a]?1:0;this.p[a]=n&&!this.h[a];this.r[a]=!n&&this.h[a]?1:0;this.h[a]=n}}
  takeLook(){const l=[this.look[0],this.look[1]];this.look[0]=this.look[1]=0;return l}
  takeMenu(){return this.menu.splice(0)}
  // k=1 は合図。強い振動の途中に 弱い振動が来ても 打ち消さない。vib 0なし/1弱め/2あり
  rumble(ms,s=.6,w=.4,k=0){try{const g=[0,.5,1][this.vib??2];if(!g)return;const n=performance.now(),q=Math.max(s,w*.6)+(k?.3:0);if(n<(this.ru||0)&&q<this.rq)return;this.ru=n+ms;this.rq=q;s*=g;w*=g;const v=this.gp&&this.gp.vibrationActuator;if(this.dev==='pad'&&v)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w});else if(this.dev==='touch'&&navigator.vibrate)navigator.vibrate(Math.min(ms,60)*g)}catch(e){}}
  bind(kind,a,f){this.cap={k:kind,f:c=>{if(c!==null&&c!==undefined){const m=kind==='kb'?this.keys:this.pads;for(const k in m)m[k]=m[k].filter(x=>x!==c);m[a]=[c,...(m[a]||[])].slice(0,2);put(kind==='kb'?'hm_keys':'hm_pads',m)}f()}}}
  reset(){this.keys={...DK};this.pads={...DP};put('hm_keys',DK);put('hm_pads',DP)}
  label(a){if(this.dev==='pad'){const n=this.pads[a]&&this.pads[a][0];return n===undefined?'—':PN[n]||('B'+n)}const c=this.keys[a]&&this.keys[a][0];return c?kn(c):'—'}
}
