// ===== 入力：キーボード＋マウス／コントローラー／タッチ。すべて「動作の名前」に なおす =====
const ACTS = { fwd: '前へ', back: '後ろへ', left: '左へ', right: '右へ', jump: 'ジャンプ', run: 'はしる', atk: 'こうげき', rope: '綱を なげる', dodge: 'よける', use: '調べる・乗る', skill: '相棒の わざ', weap: '武器を かえる', call: '相棒 出す・しまう', next: '相棒を かえる', build: 'たてる', menu: 'メニュー', map: '地図', heal: 'くすり・ごはん' };
const KEYDEF = { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', run: 'ShiftLeft', atk: 'Mouse0', rope: 'Mouse2', dodge: 'KeyC', use: 'KeyE', skill: 'KeyF', weap: 'KeyX', call: 'KeyR', next: 'KeyQ', build: 'KeyB', menu: 'Tab', map: 'KeyM', heal: 'KeyH' };
const PADDEF = { jump: 0, dodge: 1, atk: 2, use: 3, call: 4, weap: 5, skill: 6, rope: 7, map: 8, menu: 9, run: 10, heal: 12, build: 13, next: 15 };
const PADN = ['A', 'B', 'X', 'Y', 'L', 'R', 'ZL', 'ZR', 'SELECT', 'START', 'L押し', 'R押し', '↑', '↓', '←', '→'];
const In = {
  keys: Object.assign({}, KEYDEF, store.get('keys', {})), pads: Object.assign({}, PADDEF, store.get('pads', {})), down: new Set(), hold: {}, hit: {}, prev: {}, mx: 0, my: 0, lx: 0, ly: 0, dev: COARSE ? 'touch' : 'kb', sens: store.get('sens', 1), inv: store.get('inv', false), t: {}, menuBlock: 0, tq: {},
  init() {
    addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (this.rebind) { e.preventDefault(); this.rebind(e.code); return; } if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); this.dev = 'kb'; if (!e.repeat) { this.down.add(e.code); this.tq['k' + e.code] = 1; } Au.init(); });
    addEventListener('keyup', e => this.down.delete(e.code)); addEventListener('blur', () => this.down.clear());
    const cv = $('#gl'); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('mousedown', e => { if (COARSE) return; this.dev = 'kb'; Au.init(); if (!document.pointerLockElement && Game.playing() && !UI.open) { this.lock(); if (this.needLock) { this.needLock = 0; return; } } this.down.add('Mouse' + e.button); this.tq['kMouse' + e.button] = 1; });
    addEventListener('mouseup', e => this.down.delete('Mouse' + e.button));
    addEventListener('mousemove', e => { if (document.pointerLockElement || (e.buttons & 6 && e.target === cv)) { this.mx += clamp(e.movementX || 0, -150, 150); this.my += clamp(e.movementY || 0, -150, 150); } });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && Game.playing() && !UI.open && this.dev === 'kb') { this.needLock = 1; if (performance.now() - (this.unlockAt || 0) > 400) UI.toggleMenu(true); } });
    addEventListener('wheel', e => { if (Game.playing() && !UI.open) { if (Base.ghost) Base.rot(e.deltaY > 0 ? 1 : -1); else P.zoom = clamp(P.zoom + (e.deltaY > 0 ? .6 : -.6), 3, 11); } }, { passive: true });
    this.touch();
  },
  lock() { try { const r = $('#gl').requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }, unlock() { this.unlockAt = performance.now(); if (document.pointerLockElement) document.exitPointerLock(); },
  touch() { // 左＝スティック、右＝カメラ、ボタン
    const st = $('#stick'), kn = $('#knob'); let sid = null, cid = null, ox = 0, oy = 0, px = 0, py = 0; const L = $('#tl'), R = $('#tr'); const setd = () => { this.dev = 'touch'; document.body.classList.add('touch'); Au.init(); };
    L.addEventListener('pointerdown', e => { setd(); if (sid !== null) return; sid = e.pointerId; L.setPointerCapture(sid); ox = e.clientX; oy = e.clientY; st.style.left = ox + 'px'; st.style.top = oy + 'px'; st.classList.add('on'); e.preventDefault(); });
    L.addEventListener('pointermove', e => { if (e.pointerId !== sid) return; let dx = e.clientX - ox, dy = e.clientY - oy; const q = Math.hypot(dx, dy), m = 52; if (q > m) { dx *= m / q; dy *= m / q; } kn.style.transform = `translate(${dx}px,${dy}px)`; this.lx = dx / m; this.ly = -dy / m; this.t.run = q > 88; }); const le = e => { if (e.pointerId !== sid) return; sid = null; this.lx = this.ly = 0; this.t.run = false; kn.style.transform = ''; st.classList.remove('on'); }; L.addEventListener('pointerup', le); L.addEventListener('pointercancel', le);
    R.addEventListener('pointerdown', e => { setd(); if (cid !== null) return; cid = e.pointerId; R.setPointerCapture(cid); px = e.clientX; py = e.clientY; e.preventDefault(); }); R.addEventListener('pointermove', e => { if (e.pointerId !== cid) return; this.mx += (e.clientX - px) * 2.1; this.my += (e.clientY - py) * 2.1; px = e.clientX; py = e.clientY; }); const re = e => { if (e.pointerId === cid) cid = null; }; R.addEventListener('pointerup', re); R.addEventListener('pointercancel', re);
    document.querySelectorAll('[data-t]').forEach(b => { const k = b.dataset.t; b.addEventListener('pointerdown', e => { setd(); this.t[k] = true; this.tq['t' + k] = 1; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); e.stopPropagation(); }); const u = () => { this.t[k] = false; b.classList.remove('on'); }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); });
  },
  pad() { let g = null; try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected && (!g || p.buttons.some(b => b.pressed))) g = p; } catch (e) {} return g; },
  poll(dt) {
    const g = this.pad(), dz = v => Math.abs(v) < .18 ? 0 : (v - Math.sign(v) * .18) / .82, H = this.hold; this.ax = 0; this.ay = 0; if (this.dev !== 'touch') { this.lx = this.ly = 0; }
    const pb = g ? g.buttons.map(b => b.pressed || b.value > .5) : []; if (g && (pb.some(Boolean) || g.axes.some(v => Math.abs(v) > .4))) { if (this.dev !== 'pad') { this.dev = 'pad'; document.body.classList.remove('touch'); } Au.init(); }
    if (this.rebindPad) { const i = pb.findIndex((v, i) => v && !(this.pbp || [])[i]); this.pbp = pb; if (i >= 0) { const f = this.rebindPad; this.rebindPad = null; f(i); } }
    const mv = (a, b) => (this.down.has(this.keys[a]) ? 1 : 0) - (this.down.has(this.keys[b]) ? 1 : 0); this.ax = clamp(mv('right', 'left') + (this.down.has('ArrowRight') ? 1 : 0) - (this.down.has('ArrowLeft') ? 1 : 0) + this.lx + (g ? dz(g.axes[0] || 0) : 0), -1, 1); this.ay = clamp(mv('fwd', 'back') + (this.down.has('ArrowUp') ? 1 : 0) - (this.down.has('ArrowDown') ? 1 : 0) + this.ly - (g ? dz(g.axes[1] || 0) : 0), -1, 1);
    this.cx = this.mx * .0026 * this.sens; this.cy = this.my * .0026 * this.sens; this.mx = this.my = 0; if (g) { this.cx += dz(g.axes[2] || 0) * dt * 3 * this.sens; this.cy += dz(g.axes[3] || 0) * dt * 2.1 * this.sens; } if (this.inv) this.cy = -this.cy;
    for (const a in ACTS) { const v = this.down.has(this.keys[a]) || !!this.t[a] || (this.pads[a] !== undefined && !!pb[this.pads[a]]); this.hit[a] = (v && !this.prev[a]) || !!this.tq['k' + this.keys[a]] && !this.prev[a] || !!this.tq['t' + a] && !this.prev[a]; H[a] = v || this.hit[a]; this.prev[a] = v; }
    const num = {}; for (let i = 1; i <= 5; i++) num[i] = !!this.tq['kDigit' + i]; this.num = num;
    // メニューの 十字移動
    const n = { u: pb[12] || (g && g.axes[1] < -.6) || this.down.has('ArrowUp') || this.down.has('KeyW'), d: pb[13] || (g && g.axes[1] > .6) || this.down.has('ArrowDown') || this.down.has('KeyS'), l: pb[14] || (g && g.axes[0] < -.6) || this.down.has('ArrowLeft') || this.down.has('KeyA'), r: pb[15] || (g && g.axes[0] > .6) || this.down.has('ArrowRight') || this.down.has('KeyD'), ok: pb[0] || this.down.has('Enter') || this.down.has('Space'), back: pb[1] || this.down.has('Escape'), tl: pb[4] || this.down.has('KeyQ'), tr: pb[5] || this.down.has('KeyE') };
    this.nav = {}; const np = this.np || {}; for (const k in n) { this.nav[k] = !!n[k] && !np[k]; if (n[k] && 'udlr'.includes(k)) { this.rep = this.rep || {}; this.rep[k] = np[k] ? (this.rep[k] || 0) + dt : 0; if (this.rep[k] > .38) { this.nav[k] = true; this.rep[k] = .28; } } } this.np = n; this.tq = {};
    this.esc = this.nav.back; },
  clear() { for (const a in ACTS) { this.hit[a] = false; } this.nav = {}; },
  label(a) { if (this.dev === 'pad') return PADN[this.pads[a]] || '—'; if (this.dev === 'touch') return ''; const k = this.keys[a]; return { Mouse0: '左クリック', Mouse2: '右クリック', Mouse1: '中クリック', Space: 'スペース', ShiftLeft: 'Shift', ControlLeft: 'Ctrl', Tab: 'Tab' }[k] || (k || '—').replace(/^Key|^Digit/, ''); }
};
