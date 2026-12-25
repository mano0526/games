// ===== 10p_pad.js : コントローラー =====
// ボタン番号は ブラウザーの「標準のならび」（0 下／1 右／2 左／3 上／4 L／5 R／6 ZL／7 ZR／8 SELECT／9 START／10・11 スティック押し／12〜15 十字）
const PAD_FOCUS = 'button:not(:disabled), .slot[data-i], input, .note, .mi, a[href]', PAD_BOX = ['signScr', 'picScr', 'michiScr', 'screen', 'menu'];
const PAD = {
  on: false, id: -1, name: '', prev: [], held: new Set(), wait: new Set(), ctx: '', el: null, cx: 0, cy: 0, ax: [0, 0, 0, 0], run: false, rep: 0, dir: '', key: null, last: 0, sel: 0, shake: 0, hp: 20, dot: [8, 8], pen: null, told: false,
  // ---- ボタンの名前（つないだ物に 合わせる） ----
  kind() { const n = this.name; return /054c|playstation|dualshock|dualsense|^wireless controller/i.test(n) ? 'ps' : /057e|nintendo|pro controller|joy-?con/i.test(n) ? 'sw' : 'xb'; },
  label(i) { const k = this.kind(), N = k === 'ps' ? ['×', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'SHARE', 'OPTIONS', 'L3', 'R3'] : k === 'sw' ? ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '＋', 'Lスティック', 'Rスティック'] : ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'L3', 'R3']; return N[i] || ['十字上', '十字下', '十字左', '十字右'][i - 12] || 'ボタン' + (i + 1); },
  ok() { return this.kind() === 'sw' ? 1 : 0; }, no() { return this.kind() === 'sw' ? 0 : 1; },   // 決定は どの機種でも「決定」と書いてある方
  act(a) { return this.held.has(settings.pad[a]) && !this.wait.has(settings.pad[a]); },
  off() { if (!this.on) return; this.on = false; this.unmark(); $('app').classList.remove('pad'); this.bar(''); $('padDot').hidden = true; },
  // ---- 毎コマ（game.loop の はじめ） ----
  frame(dt) {
    const L = navigator.getGamepads ? navigator.getGamepads() : []; let g = null;
    for (const p of L) if (p && p.connected !== false && (p.index === this.id || !g)) { if (p.index !== this.id && this.id >= 0 && L[this.id] && !this.busy(p)) continue; if (p.index === this.id && g) continue; g = p; }
    if (!g) { if (this.on) { this.off(); this.held.clear(); this.ax.fill(0); if (game.state === 'playing' && !ui.screen && !player.dead) { game.pause(); ui.toast('コントローラーが はずれました', 4); } } this.id = -1; return; }
    if (g.index !== this.id) { this.id = g.index; this.name = g.id || ''; this.prev = []; }
    const now = new Set(), edge = []; for (let i = 0; i < g.buttons.length; i++) { const b = g.buttons[i], v = typeof b === 'number' ? b : b.value; if (v > (this.held.has(i) ? 0.25 : 0.45) || b.pressed && v === undefined) { now.add(i); if (!this.held.has(i)) edge.push(i); } }
    this.held = now; for (const i of this.wait) if (!now.has(i)) this.wait.delete(i);
    for (const k of [0, 2]) { const x = g.axes[k] || 0, y = g.axes[k + 1] || 0, d = Math.hypot(x, y), m = d < 0.18 ? 0 : Math.min(1, (d - 0.18) / 0.77) / d; this.ax[k] = x * m; this.ax[k + 1] = y * m; }
    if (edge.length || this.ax.some(v => Math.abs(v) > 0.25)) { if (!this.on) { this.on = true; $('app').classList.add('pad'); ui.hint(''); } if (edge.length) audio.unlock(); }
    if (!this.on) return;
    if (this.key) { if (edge.length) this.take(edge[0]); return; }
    // 画面が かわった時に おしていたボタンは、はなすまで 効かせない（開いたボタンで すぐ とじる・とじたボタンで とぶ を ふせぐ）
    const c = game.state + '|' + ui.screen + '|' + ui.menu; if (c !== this.ctx) { this.ctx = c; for (const i of now) if (!edge.includes(i)) this.wait.add(i); this.el = null; this.rep = 0; this.pen = null; this.unmark(); }
    const play = game.state === 'playing' && !ui.screen; if (play) this.playing(edge); else if (ui.screen === 'map' && !map.sel) this.mapping(dt, edge); else this.menus(dt, edge);
    if (play) { this.unmark(); this.bar(''); if (!this.told) { this.told = true; ui.toast(this.label(settings.pad.dig) + ' ほる・たたく ／ ' + this.label(settings.pad.use) + ' 置く・使う ／ ' + this.label(settings.pad.inv) + ' 持ち物', 6); } }
    this.rumble(g, play);
  },
  busy(p) { return p.buttons.some(b => b.pressed) || p.axes.slice(0, 4).some(a => Math.abs(a) > 0.6); },
  // ---- 遊んでいる時 ----
  playing(edge) {
    const P = settings.pad, now = performance.now(), sel0 = player.sel;
    for (const i of edge) {
      if (i === 9) { game.pause(); return; } if (player.dead) continue;
      if (i === P.inv) { ui.toggleInv(); return; } if (i === P.map) { map.toggle(); return; }
      if (i === P.dig) input.breakPressed = true; else if (i === P.use) input.usePressed = true;
      else if (i === P.prev || i === 14) { player.sel = (player.sel + 8) % 9; sfx('click', 0.25); } else if (i === P.next || i === 15) { player.sel = (player.sel + 1) % 9; sfx('click', 0.25); }
      else if (i === P.swap) { player.sel = this.sel; sfx('click', 0.4); } else if (i === P.pick) this.choose(); else if (i === P.sprint) this.run = !this.run;
      else if (i === P.jump) { if (now - lastJumpTap < 300) player.toggleFly(); lastJumpTap = now; } else if (i === P.sneak) { if (settings.sneakToggle) sneakLatch = !sneakLatch; }
      else if (i === P.view) { settings.view = (settings.view + 1) % 3; saveSettings(); ui.toast(['自分の目から見ます', 'うしろから見ます', '前から見ます'][settings.view], 2); }
      else if (i === P.drop) { const s = player.held(); if (s) { ui.dropStack({ id: s.id, n: 1, d: s.d }); if (player.mode === 0) { s.n--; if (s.n <= 0) player.inv[player.sel] = null; } player.invDirty = true; } else sfx('deny', 0.3); }
    }
    if (player.sel !== sel0) this.sel = sel0;
  },
  // 見ているブロックを 手に（持ち物らんに あれば 持ちかえ。クリエイティブは 出てくる）
  choose() {
    const t = player.target, id = t && t.id; if (!id || !ITEMS[id]) { sfx('deny', 0.3); return; } const i = player.inv.slice(0, 9).findIndex(s => s && s.id === id);
    if (i >= 0) player.sel = i; else if (player.mode === 1) { player.inv[player.sel] = { id, n: 1, d: 0 }; player.invDirty = true; } else { ui.toast(itemName(id) + 'は 手もとに ない', 1.5); sfx('deny', 0.3); return; } sfx('click', 0.5);
  },
  // ui.pollInput の おわりに よばれる
  poll(dt) {
    if (!this.on) return; const A = this.ax, m = Math.hypot(A[0], A[1]); input.fwd = clamp(input.fwd - A[1], -1, 1); input.strafe = clamp(input.strafe + A[0], -1, 1); if (m < 0.4) this.run = false;
    if (this.act('jump')) input.jump = true; if (!settings.sneakToggle && this.act('sneak')) input.sneak = true; if (this.run) input.sprint = true; if (this.act('dig')) input.breakHeld = true; if (this.act('use')) input.useHeld = true;
    const c = (v) => Math.sign(v) * Math.pow(Math.abs(v), 1.7), k = settings.padSens * 0.32 * (settings.padAssist && player.targetMob ? 0.6 : 1) * dt;   // ねらっている間だけ ゆっくり（引きよせは しない）
    if (A[2] || A[3]) { input.lookDX += c(A[2]) * k; input.lookDY += c(A[3]) * k * 0.72 * (settings.invertY ? -1 : 1); }
  },
  // ---- 地図 ----
  mapping(dt, edge) {
    const A = this.ax, z = MAP_ZOOMS[map.zi], v = 520 * dt / z, x = A[0] + A[2], y = A[1] + A[3]; if (x || y) { map.cx += x * v; map.cz += y * v; map.dirty = true; } const cv = $('mapCv');
    for (const i of edge) { if (i === this.no() || i === 9 || i === settings.pad.map) { map.closeMap(); sfx('click'); return; } if (i === this.ok()) { map.pick(cv.clientWidth / 2, cv.clientHeight / 2); this.el = null; } else if (i === 5 || i === 7) { map.zoomBy(1); sfx('click', 0.4); } else if (i === 4 || i === 6) { map.zoomBy(-1); sfx('click', 0.4); } else if (i === 2 || i === 3) { map.cx = player.x; map.cz = player.z; map.dirty = true; sfx('click', 0.4); } }
    this.unmark(); this.bar([['スティック', '動かす'], [this.label(4) + '・' + this.label(5), '大きさ'], [this.label(this.ok()), 'まん中を えらぶ'], [this.label(2), '自分の所へ'], [this.label(this.no()), 'とじる']]);
  },
  // ---- 画面・メニュー：見た目の位置で 動く ----
  box() { if (ui.screen === 'map') return $('mapPanel'); for (const k of PAD_BOX) { const e = $(k); if (e.classList.contains('on')) return k === 'menu' ? (ui.menu && $(ui.menu)) || e : e; } return null; },
  list(b) { return [...b.querySelectorAll(PAD_FOCUS)].filter(e => { if (e.closest('[hidden]') || e.offsetParent === null) return false; const r = e.getBoundingClientRect(); return r.width > 3 && r.height > 3; }); },
  first(b, L) { if (b.id === 'screen') { const k = ui.slots.findIndex(r => r && r.t === 'inv' && r.i === player.sel), e = k >= 0 && L.find(q => q.matches('.slot') && +q.dataset.i === k); if (e) return e; } return L.find(e => e.matches('.btn.pri')) && b.id !== 'screen' ? L.find(e => e.matches('.btn.pri')) : L.find(e => e.matches('.slot')) || L[0]; },
  focus(e, quiet) {
    if (!e) return; if (this.el !== e) { this.unmark(); this.el = e; e.classList.add('pf'); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (!quiet) sfx('click', 0.22); } const r = e.getBoundingClientRect(); this.cx = r.left + r.width / 2; this.cy = r.top + r.height / 2;
    if (e.matches('.slot')) $('screen').dispatchEvent && e.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: this.cx + 6, clientY: this.cy + 6 })); else $('tip').style.display = 'none';
  },
  unmark() { for (const e of document.querySelectorAll('.pf')) e.classList.remove('pf'); if (this.el) $('tip').style.display = 'none'; },
  near(L) { let b = null, bd = 1e9; for (const e of L) { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - this.cx, r.top + r.height / 2 - this.cy); if (d < bd) { bd = d; b = e; } } return b; },
  // いまの場所から d の向きで いちばん近い物。向きの線から はずれるほど 遠く あつかう
  step(L, cur, d) {
    const a = cur.getBoundingClientRect(), hz = d === 'l' || d === 'r', sg = d === 'l' || d === 'u' ? -1 : 1, ax = a.left + a.width / 2, ay = a.top + a.height / 2; let b = null, bd = 1e9;
    for (const e of L) {
      if (e === cur || e.contains(cur) || cur.contains(e)) continue; const r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay, m = (hz ? dx : dy) * sg;
      const gap = hz ? (sg > 0 ? r.left - a.right : a.left - r.right) : (sg > 0 ? r.top - a.bottom : a.top - r.bottom); if (gap < -Math.min(hz ? a.width : a.height, hz ? r.width : r.height) * 0.5 || m <= 2) continue;
      const off = hz ? Math.max(0, r.top - a.bottom, a.top - r.bottom) : Math.max(0, r.left - a.right, a.left - r.right), s = Math.max(0, gap) + off * 3 + Math.abs(hz ? dy : dx) * 0.25; if (s < bd) { bd = s; b = e; }
    }
    return b;
  },
  move(d) {
    const b = this.box(); if (!b) return; const L = this.list(b); if (!this.el) { this.focus(this.first(b, L)); return; }
    if (this.el.type === 'range' && (d === 'l' || d === 'r')) { const e = this.el, v = clamp(+e.value + (d === 'r' ? 1 : -1) * (+e.step || 1), +e.min, +e.max); if (v !== +e.value) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); saveSettings(); sfx('click', 0.3); } return; }
    const n = this.step(L, this.el, d); if (n) this.focus(n); else if (!this.rep) sfx('click', 0.08);
  },
  press(btn, shift) {   // btn 0 決定／2 半分
    const e = this.el; if (!e) return; if (e.matches('.slot')) { ui.slotClick(+e.dataset.i, btn, shift); if (this.el && this.el.isConnected) this.focus(this.el, true); return; }
    if (e.tagName === 'INPUT') { if (e.type !== 'range') { e.focus(); ui.toast('文字は キーボードで（' + this.label(this.no()) + ' で もどる）', 2); } return; } if (btn === 2) return;
    e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: !!shift }));
  },
  tabs(b, d) { const T = [...b.querySelectorAll('#setTabs, #recTabs, #noteTabs')].find(e => e.offsetParent); if (!T) return; const B = [...T.querySelectorAll('.btn')], i = B.findIndex(e => e.classList.contains('on')); B[(Math.max(0, i) + d + B.length) % B.length].click(); this.el = null; const q = [...(b.querySelectorAll('#setTabs .on, #recTabs .on, #noteTabs .on'))].find(e => e.offsetParent); if (q) this.focus(q, true); },
  menus(dt, edge) {
    const b = this.box(); if (!b) { this.bar(''); return; } const L = this.list(b), A = this.ax, typing = document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type !== 'range';
    if (this.el && (!this.el.isConnected || !L.includes(this.el))) { this.el = null; this.focus(this.near(L), true); } if (!this.el) this.focus(this.first(b, L), true);
    const ok = this.ok(), no = this.no(), draw = ui.screen === 'pic' && PIC.px, up = b.id === 'screen';
    for (const i of edge) {
      if (this.wait.has(i)) continue;
      if (i === no || (i === settings.pad.inv && ui.screen && !up) || i === 9 && game.state !== 'title') { if (typing && i === no) { document.activeElement.blur(); return; } this.cancel(); return; }
      if (i === ok) { this.press(0); return; } if (i === 2 && up) { this.press(2); return; } if (i === 3 && up) { this.press(0, true); return; }
      if (i === 4 || i === 5) { this.tabs(b, i === 4 ? -1 : 1); return; } if (i === 10 && !$('bSort').hidden && up) { ui.sortNow(); return; }
    }
    const c = this.ctx, D = this.held.has(12) ? 'u' : this.held.has(13) ? 'd' : this.held.has(14) ? 'l' : this.held.has(15) ? 'r' : Math.abs(A[0]) > 0.5 || Math.abs(A[1]) > 0.5 ? (Math.abs(A[0]) > Math.abs(A[1]) ? (A[0] > 0 ? 'r' : 'l') : A[1] > 0 ? 'd' : 'u') : '';
    if (D !== this.dir) { this.dir = D; this.rep = 0; this.repT = 0.32; if (D) this.move(D); } else if (D) { this.repT -= dt; if (this.repT <= 0) { this.repT = 0.085; this.rep = 1; this.move(D); } }
    if (draw) this.paint(dt); else { $('padDot').hidden = true; if (Math.abs(A[3]) > 0.1) { let s = this.el; while (s && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; if (!s) s = [...b.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && e.offsetParent && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (up && (!s || !s.contains($('recList'))) && $('recList').offsetParent && !(s && s.querySelector('.slot'))) s = $('recList'); if (s) s.scrollTop += A[3] * 1100 * dt; } }
    if (this.ctx !== c) return; const H = [[this.label(ok), up && this.el && this.el.matches('.slot') ? 'つかむ・置く' : '決定']]; if (up) { H.push([this.label(2), '半分・1こ'], [this.label(3), 'まとめて']); if (!$('bSort').hidden) H.push([this.label(10), '整理']); } if (draw) H.push(['右スティック＋' + this.label(7), 'えがく']);
    if ([...b.querySelectorAll('#setTabs, #recTabs, #noteTabs')].some(e => e.offsetParent)) H.push([this.label(4) + '・' + this.label(5), 'タブ']); if (ui.menu !== 'mTitle' && ui.menu !== 'mDeath') H.push([this.label(no), ui.screen ? 'とじる' : 'もどる']); this.bar(H);
  },
  cancel() {
    if (ui.screen === 'map') { $('mapPinCancel').click(); return; } if (ui.screen === 'pic' && PIC.px) { $('picNo').click(); return; } if (ui.screen) { ui.close(); sfx('click', 0.5); return; }
    const M = ui.menu && $(ui.menu), k = M && [...M.querySelectorAll('[data-back]')].find(e => e.offsetParent); if (k) { k.click(); return; } if (ui.menuStack.length) { ui.back(); sfx('click', 0.5); } else if (game.state === 'paused') { sfx('click', 0.5); game.resume(); } else sfx('click', 0.08);
  },
  // ---- 絵を えがく：右スティックで 1ますずつ、R2（または 右スティック押し）で ぬる ----
  paint(dt) {
    const cv = $('picCv'), r = cv.getBoundingClientRect(), A = this.ax, D = this.dot, o = $('padDot'), w = cv.clientWidth / 16; for (const k of [0, 1]) D[k] = clamp(D[k] + A[2 + k] * 13 * dt, 0, 15.99);
    const x = Math.floor(D[0]), y = Math.floor(D[1]); o.hidden = false; o.style.left = (r.left + cv.clientLeft + x * w) + 'px'; o.style.top = (r.top + cv.clientTop + y * w) + 'px'; o.style.width = o.style.height = w + 'px';
    if ((this.held.has(7) || this.held.has(11)) && !this.wait.has(7)) { if (!this.pen) { PIC.mem(); if (PIC.tool === 'fill') PIC.fill(x, y); else PIC.line(x, y, x, y); sfx('click', 0.25); PIC.paintEdit(); } else if (PIC.tool !== 'fill' && (this.pen[0] !== x || this.pen[1] !== y)) { PIC.line(this.pen[0], this.pen[1], x, y); PIC.paintEdit(); } this.pen = [x, y]; } else this.pen = null;
  },
  bar(H) { const h = H ? H.map(q => '<span><kbd>' + esc(q[0]) + '</kbd>' + q[1] + '</span>').join('') : ''; if (h !== this._bar) { this._bar = h; const e = $('padBar'); e.innerHTML = h; e.hidden = !h; } },
  // ---- ふるえ：画面の ゆれ（game.shake）と けがに 合わせる ----
  rumble(g, play) {
    const s = game.shake, h = player.hp; let p = s > this.shake + 0.025 ? Math.min(1, s * 1.9) : 0; if (h < this.hp - 0.4) p = Math.max(p, Math.min(1, 0.45 + (this.hp - h) * 0.06)); this.shake = s; this.hp = h; if (!p || !play || !settings.rumble) return;
    this.last = p; const v = g.vibrationActuator; if (v && v.playEffect) try { const q = v.playEffect('dual-rumble', { duration: 60 + p * 220, strongMagnitude: p, weakMagnitude: Math.min(1, p * 1.3) }); if (q && q.catch) q.catch(() => { }); } catch (e) { }
  },
  // ---- わりあて（設定） ----
  take(i) { const P = settings.pad, a = this.key; this.key = null; if (i !== 9 && i < 14) { const o = Object.keys(P).find(k => k !== a && P[k] === i); if (o) P[o] = P[a]; P[a] = i; saveSettings(); sfx('craft', 0.4); } else sfx('deny', 0.3); this.wait.add(i); ui.paintSettings(); },
  rows() { return '<p class="dim">変えたい行を えらんでから、わりあてたいボタンを おします（' + esc(this.label(9)) + '・十字の左右は かえられません）。ほかと同じボタンを えらぶと、入れかわります。歩くのは 左スティック、見まわすのは 右スティック。</p>' + PAD_ACTS.map(([a, n]) => '<div class="krow"><span>' + n + '</span><button class="btn sm' + (this.key === a ? ' on' : '') + '" type="button" data-pad="' + a + '">' + (this.key === a ? 'ボタンを おしてください…' : esc(this.label(settings.pad[a]))) + '</button></div>').join(''); },
  help() { const P = settings.pad, k = (a) => '<kbd>' + esc(this.label(P[a])) + '</kbd>'; return `<dt>コントローラー</dt>
<dd>左スティックで 歩く（${k('sprint')} で 走る） ／ 右スティックで 見まわす ／ ${k('jump')} ジャンプ ／ ${k('sneak')} しゃがむ</dd>
<dd>${k('dig')} おしっぱなしで こわす・攻撃 ／ ${k('use')} 置く・使う（食べ物は おしっぱなし） ／ ${k('prev')} ${k('next')} 持ち物を えらぶ ／ ${k('swap')} さっきの物に もちかえる</dd>
<dd>${k('inv')} 持ち物 ／ ${k('map')} 地図 ／ ${k('pick')} 見ているブロックを 手に ／ ${k('drop')} 捨てる ／ ${k('view')} 視点 ／ <kbd>${esc(this.label(9))}</kbd> メニュー</dd>
<dd>わりあて・速さ・ふるえは「設定」の「コントローラー」で変えられます</dd>`; }
};
