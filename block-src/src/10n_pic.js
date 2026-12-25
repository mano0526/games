// ===== 10n_pic.js : うつし箱（写真）・アルバム・えの がく・自分で えがく絵 =====
// 写真は 128×128 の JPEG、えがいた絵は 16×16 の PNG。どちらも 文字（data:）にして アルバム player.album と、がくの中身 {t:'pic', d, s 大きさ1〜3} に入れる
// 絵は 生き物の絵の画像（1024×1024）の 下半分を 128×128 の 32まいに 分けて のせる。近くの 32まいまで 見える
const PIC_MAX = 16, PIC_N = 32;
const PIC_COL = ['#ffffff', '#c9ccd1', '#7d838c', '#3a3f47', '#111318', '#7a4a2a', '#b67a45', '#f0c79a', '#f4a3bd', '#e2463a', '#f08a2e', '#f7d547', '#a6d64a', '#3c9a45', '#1f5f3a', '#5cc7e8', '#3f7fe0', '#2a3f9a', '#8b52cf', '#c8509a'];
const PIC = {
  want: false, pos: null, sel: -1, sure: 0, map: new Map(), px: null, col: 4, tool: 'pen', old: [], at: 0,
  ok(d) { return typeof d === 'string' && d.length < 16000 && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(d); },
  load(a) { return Array.isArray(a) ? a.filter(q => q && this.ok(q.d)).slice(0, PIC_MAX).map(q => ({ d: q.d, n: String(q.n || '').slice(0, 24) })) : []; },
  // ---- 写真を とる：手と わくを かくして 描いた1コマを、その場で 小さくする ----
  shoot() {
    if (this.want || performance.now() - this.at < 700) return; if (player.album.length >= PIC_MAX) { ui.toast('アルバムが いっぱい。いらない物を すてよう', 3); sfx('deny', 0.4); this.open(null); return; }
    this.at = performance.now(); this.want = true;
  },
  take() {
    this.want = false; const c = R.canvas, m = Math.min(c.width, c.height), o = document.createElement('canvas'); o.width = o.height = 128; const x = o.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(c, (c.width - m) / 2, (c.height - m) / 2, m, m, 0, 0, 128, 128);
    const d = o.toDataURL('image/jpeg', 0.8), w = game.world, n = w.day + '日目 ' + (w.dim ? ['', 'ホムラの底', 'ソラのはて', 'ためしの大穴'][w.dim] : BIOME_NAMES[w.biomeAt(Math.floor(player.x), Math.floor(player.z))] || ''); if (!this.ok(d)) { ui.toast('うまく うつらなかった'); return; }
    player.album.push({ d, n }); player.swing(); sfx('shutter'); ui.flash(); game.hitStop(0.12); const p = $('picPop'); p.firstElementChild.src = d; p.lastElementChild.textContent = n; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); ui.toast('アルバムに 入れた（' + player.album.length + '/' + PIC_MAX + '）　しゃがんで使うと 見られる', 3); game.unlock('shashin');
  },
  // ---- アルバムの画面。pos があれば その がくに 入れる ----
  open(pos) {
    if (game.state !== 'playing') return; if (ui.screen) ui.close(true); if (document.pointerLockElement) { ui.expectUnlock = true; document.exitPointerLock(); }
    this.pos = pos ? { x: pos.x, y: pos.y, z: pos.z } : null; ui.screen = 'pic'; const e = this.ent(); this.sel = e ? player.album.findIndex(q => q.d === e.d) : -1; this.px = null; sfx('click'); $('picScr').classList.add('on'); $('app').classList.add('uiopen'); this.paint();
  },
  close(silent) { if (ui.screen !== 'pic') return; this.pos = null; this.px = null; ui.screen = null; $('picScr').classList.remove('on'); $('app').classList.remove('uiopen'); if (!silent && game.state === 'playing') requestLock(true); },
  ent() { const q = this.pos, e = q && game.world && game.world.getEnt(q.x, q.y, q.z); return e && e.t === 'pic' ? e : null; },
  set(d, s) { const e = this.ent(), q = this.pos; if (!e) return; if (d !== null) e.d = d; if (s) e.s = s; game.world.touch(q.x, q.y, q.z); sfx('place_wood', 0.6); fxPuff(q.x + 0.5, q.y + 0.5, q.z + 0.5, 10, 1, 0.9, 0.6, { glow: true, speed: 1.2, life: 0.6, size: 0.05, up: 0.6, grav: 0 }); if (d && player.mode === 0) game.unlock('kazaru'); },
  paint() {
    const ed = !!this.px, e = this.ent(), A = player.album; $('picList').hidden = ed; $('picEdit').hidden = !ed; $('picNew').hidden = ed; $('picTitle').textContent = ed ? '絵を えがく' : this.pos ? 'えの がく' : 'アルバム ' + A.length + '/' + PIC_MAX; if (ed) { this.paintEdit(); return; }
    $('picGrid').innerHTML = A.map((q, i) => '<button type="button" data-i="' + i + '"' + (i === this.sel ? ' class="on"' : '') + '><img alt="" src="' + q.d + '"><small>' + esc(q.n) + '</small></button>').join('');
    $('picHint').textContent = !A.length ? 'まだ 何もない。「うつし箱」で けしきを とるか、「自分で えがく」で 絵を えがこう' : this.pos ? 'えらぶと がくに 入る。大きさも かえられる' : '「えの がく」を かべに つけて 使うと かざれる'; $('picSizes').style.display = this.pos ? '' : 'none'; $('picOff').hidden = !(e && e.d); $('picDel').hidden = this.sel < 0; $('picDel').textContent = this.sure ? 'もう1回 おすと すてる' : 'アルバムから すてる'; for (const b of $('picSizes').querySelectorAll('.btn')) b.classList.toggle('on', !!e && +b.dataset.s === (e.s || 1));
  },
  // ---- えがく ----
  edit() { if (player.album.length >= PIC_MAX) { ui.toast('アルバムが いっぱい。いらない物を すてよう', 3); sfx('deny', 0.4); return; } this.px = new Array(256).fill(0); this.old = []; this.tool = 'pen'; sfx('click'); this.paint(); },
  paintEdit() { const c = $('picCv').getContext('2d'); for (let i = 0; i < 256; i++) { c.fillStyle = PIC_COL[this.px[i]]; c.fillRect(i & 15, i >> 4, 1, 1); } for (const b of $('picPal').children) b.classList.toggle('on', +b.dataset.c === this.col); for (const b of $('picSide').querySelectorAll('[data-k]')) b.classList.toggle('on', b.dataset.k === this.tool); },
  mem() { this.old.push(this.px.slice()); if (this.old.length > 40) this.old.shift(); },
  line(x0, y0, x1, y1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)); if (x >= 0 && x < 16 && y >= 0 && y < 16) this.px[y * 16 + x] = this.col; } },
  fill(x, y) { const a = this.px[y * 16 + x]; if (a === this.col) return; const Q = [[x, y]]; while (Q.length) { const [p, q] = Q.pop(); if (p < 0 || q < 0 || p > 15 || q > 15 || this.px[q * 16 + p] !== a) continue; this.px[q * 16 + p] = this.col; Q.push([p + 1, q], [p - 1, q], [p, q + 1], [p, q - 1]); } },
  done() { this.paintEdit(); const d = $('picCv').toDataURL('image/png'); if (!this.ok(d)) return; player.album.push({ d, n: '自分の 絵' }); this.px = null; this.sel = player.album.length - 1; sfx('craft'); if (this.pos) this.set(d, 0); this.paint(); },
  bind() {
    const on = (i, f) => $(i).addEventListener('click', f); on('picClose', () => { sfx('click'); ui.close(); }); on('picNew', () => this.edit()); on('picNo', () => { sfx('click'); this.px = null; this.paint(); }); on('picOk', () => this.done());
    on('picGrid', (e) => { const b = e.target.closest('button'); if (!b) return; this.sel = +b.dataset.i; this.sure = 0; if (this.pos) this.set(player.album[this.sel].d, 0); else sfx('click'); this.paint(); });
    on('picSizes', (e) => { const b = e.target.closest('.btn'); if (b) { this.set(null, +b.dataset.s); this.paint(); } }); on('picOff', () => { this.set('', 0); this.sel = -1; this.paint(); });
    on('picDel', () => { if (!this.sure) { this.sure = 1; sfx('click'); } else { player.album.splice(this.sel, 1); this.sel = -1; this.sure = 0; sfx('pop'); } this.paint(); });
    $('picPal').innerHTML = PIC_COL.map((c, i) => '<button type="button" data-c="' + i + '" style="background:' + c + '" aria-label="色' + (i + 1) + '"></button>').join('');
    on('picPal', (e) => { const b = e.target.closest('button'); if (b) { this.col = +b.dataset.c; sfx('click', 0.5); this.paintEdit(); } });
    $('picSide').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; sfx('click', 0.5); if (b.dataset.k === 'undo') { if (this.old.length) this.px = this.old.pop(); else sfx('deny', 0.3); } else this.tool = b.dataset.k; this.paintEdit(); });
    const cv = $('picCv'), P = (e) => { const r = cv.getBoundingClientRect(), b = cv.clientLeft; return [Math.floor((e.clientX - r.left - b) / cv.clientWidth * 16), Math.floor((e.clientY - r.top - b) / cv.clientHeight * 16)]; }; let last = null;
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!this.px) return; const p = P(e); if (p[0] < 0 || p[1] < 0 || p[0] > 15 || p[1] > 15) return; this.mem(); if (this.tool === 'fill') this.fill(p[0], p[1]); else { last = p; try { cv.setPointerCapture(e.pointerId); } catch (er) { } this.line(p[0], p[1], p[0], p[1]); } sfx('click', 0.25); this.paintEdit(); });
    cv.addEventListener('pointermove', (e) => { if (!last || !this.px) return; const p = P(e); this.line(last[0], last[1], p[0], p[1]); last = p; this.paintEdit(); }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { last = null; });
  },
  // ---- かべに 描く ----
  slot(d, s) {
    const k = (s > 1 ? 2 : 1) + d, M = this.map; let q = M.get(k); if (q) { M.delete(k); M.set(k, q); return q.ready ? q : null; }
    let i = M.size; if (i >= PIC_N) { const [ok, oq] = M.entries().next().value; M.delete(ok); i = oq.i; oq.gone = true; }
    q = { i, ready: false }; M.set(k, q); if (!this.ok(d)) return null; const im = new Image();
    im.onload = () => {
      if (q.gone) return; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128);
      if (im.width > 64 && s <= 1) { const h = document.createElement('canvas'); h.width = h.height = 64; const y = h.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(im, 0, 0, 64, 64); x.imageSmoothingEnabled = false; x.drawImage(h, 0, 0, 128, 128); } else { x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, 128, 128); }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.texMob); gl.texSubImage2D(gl.TEXTURE_2D, 0, (q.i & 7) * 128, 512 + (q.i >> 3) * 128, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.activeTexture(gl.TEXTURE0); q.ready = true;
    };
    im.src = d; return null;
  },
  draw(e, base, r, g, b) {
    if (!e || !e.d) return; const s = clamp(e.s | 0, 1, 3), q = this.slot(e.d, s); base(s === 2 ? -0.5 : 0, 0, 0); const h = s === 1 ? 0.375 : s / 2 - 1 / 16, y0 = s === 1 ? 0.125 : 1 / 16, y1 = y0 + h * 2, z = s === 1 ? -0.43 : -0.355, u = 1 / 16;
    if (s > 1) for (const [X0, Y0, X1, Y1] of [[-h - u, y0 - u, h + u, y0], [-h - u, y1, h + u, y1 + u], [-h - u, y0, -h, y1], [h, y0, h + u, y1]]) addColorBox(dynCol, _mm, X0, Y0, -0.5, X1, Y1, z + 0.03, 0.62 * r, 0.47 * g, 0.28 * b, 1);
    if (!q) return; const u0 = ((q.i & 7) * 128 + 0.5) / 1024, u1 = u0 + 127 / 1024, v0 = (512 + (q.i >> 3) * 128 + 0.5) / 1024, v1 = v0 + 127 / 1024, C = [[-h, y0, u0, v1], [h, y0, u1, v1], [h, y1, u1, v0], [-h, y1, u0, v0]];
    for (const [X, Y, U, V] of C) { m4Point(_pp, _mm, X, Y, z); dynEnt.v(_pp[0], _pp[1], _pp[2], U, V, 0, r, g, b, 1); }
  },
};
