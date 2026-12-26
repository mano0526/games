// ===== 写真：近よって 撮り、自分の 図鑑に はる。出来は ★5つ =====
// ★＝写っている・大きさ・全身・顔・しぐさ。★4で その シマモノの くせが わかり、つなひきが 強くなる（pow）
const PH_MM = [[35, 37.8], [50, 27], [70, 19.5]], PH_CK = [['big', '大きさ'], ['full', '全身'], ['face', '顔'], ['mood', 'しぐさ']]; // [mm, たての 画角（35mm判）]
const Photo = {
  on: false, z: 0, img: {}, wait: 0, tg: null, ck: {}, fl: 0,
  // --- 絵の 置き場（IndexedDB。保存データには ★だけ） ---
  db(f) { return new Promise(res => { let q; try { q = indexedDB.open('tsunagu_ph', 1); } catch (e) { return res(null); } q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onerror = () => res(null); q.onsuccess = () => { try { const t = q.result.transaction('p', 'readwrite'), r = f(t.objectStore('p')); t.oncomplete = () => { q.result.close(); res(r); }; t.onabort = t.onerror = () => { q.result.close(); res(null); }; } catch (e) { res(null); } }; }); },
  async load() { const o = {}; await this.db(s => { const c = s.openCursor(); c.onsuccess = () => { const r = c.result; if (r) { o[r.key] = r.value; r.continue(); } }; return 1; }); this.img = Object.assign(o, this.img); }, // 先に 撮った 物を 消さない
  s(k) { return ((Game.s || {}).photo || {})[k] || 0; }, pow(e) { const n = e && e.mon ? this.s(e.mon.sp) : 0; return n >= 5 ? 1.15 : n >= 4 ? 1.08 : 1; },
  can() { return !(Game.cine || Catch.on || Fish.on || P.dead || P.mount || P.swim || Base.ghost || UI.open || End.on || Duel.on); },
  start() { if (!this.can()) { UI.toast(P.mount ? 'おりてから 撮ろう' : 'いまは 撮れない'); Au.play('no'); return; } this.on = true; this.hp = P.hp; this.z = 0; this.eye = 1.58; this.fov = Game.cam.fov; P.charge = 0; document.body.classList.add('photo'); Au.play('ui'); UI.photo(true); },
  stop() { if (!this.on) return; this.on = false; this.tg = null; P.a.g.visible = true; if (P.wmesh) P.wmesh.visible = true; P.camSm = undefined; P.camD = 1.2; P.cp = clamp(P.cp, -.3, .6); document.body.classList.remove('photo'); UI.photo(false); },
  zoom(d) { const z = clamp(this.z + d, 0, 2); if (z !== this.z) { this.z = z; Au.play('tick'); } },
  // P.update の 前：カメラの 間は ボタンの 意味が かわる
  pre(dt) {
    const g = Game.s; if (!g.did.ph && this.n === undefined && Object.keys(g.dex).length >= 2 && Game.fightT <= 0 && P.ground && this.can() && (this.ht = (this.ht || 0) + dt) > 6) { g.did.ph = 1; UI.banner('写真', (In.dev === 'touch' ? '右上の「写真」' : In.label('photo')) + 'で カメラを 出す。寝顔や 怒った顔ほど 良い 1まい'); }
    const K = In.hit, H = In.hold; if (K.photo) { K.photo = false; if (this.on) { this.stop(); Au.play('ui'); } else this.start(); } if (!this.on) return;
    if (!this.can() || K.dodge || K.menu || K.map || K.build) { this.stop(); K.dodge = K.menu = K.map = K.build = false; return; } if (P.hp < this.hp - 1) { this.stop(); UI.toast('カメラを しまった'); return; } this.hp = P.hp;
    this.wait -= dt; if (K.rope) { this.z = (this.z + 1) % 3; Au.play('tick'); } if (K.atk && this.wait <= 0) this.shot = 1; for (const a of ['atk', 'rope', 'skill', 'weap', 'jump', 'run', 'use', 'heal', 'call', 'next']) K[a] = H[a] = false; const k = PH_MM[this.z][1] / 54; In.cx *= k; In.cy *= k; const m = Math.hypot(In.ax, In.ay), q = m > .42 ? .42 / m : 1; In.ax *= q; In.ay *= q; P.runT = false; // しのび足
  },
  // P.update の 後：目の 高さから 見る
  tick(dt) {
    if (!this.on) return; const c = Game.cam, p = P.pos, cp = Math.cos(P.cp), dx = Math.sin(P.cy) * cp, dy = -Math.sin(P.cp), dz = Math.cos(P.cy) * cp; P.a.g.visible = false; if (P.wmesh) P.wmesh.visible = false; this.bob = (this.bob || 0) + P.spd * dt * 2.4; const y = damp(this.y === undefined || Math.abs(this.y - p.y) > 3 ? p.y : this.y, p.y, 12, dt); this.y = y; { const e = this.tg, d = e ? dist2(e.pos.x, e.pos.z, p.x, p.z) : 99, w = e && d < 7 ? clamp(e.hh * .9 + (e.pos.y - y), .62, 1.58) : 1.58, o = this.eye; this.eye = damp(o, w, 3.2, dt); if (e) P.cp += (this.eye - o) * cp * cp / Math.max(1.4, d); } // 小さい 相手には しゃがむ（ねらいは ずらさない）
    c.position.set(p.x + dx * .15, y + this.eye + Math.sin(this.bob) * .012, p.z + dz * .15); c.lookAt(c.position.x + dx, c.position.y + dy, c.position.z + dz); this.fov = damp(this.fov, PH_MM[this.z][1], 9, dt); c.fov = this.fov; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.find(); if (this.shot) { this.shot = 0; this.wait = .55; this.take(); }
  },
  box(e) { const c = Game.cam, r = Math.max(e.r, e.hh * .32), v = this._v || (this._v = new T.Vector3()); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { v.set(e.pos.x + (i & 1 ? r : -r), e.pos.y + (i & 2 ? e.hh : 0), e.pos.z + (i & 4 ? r : -r)).applyMatrix4(c.matrixWorldInverse); if (v.z > -.2) return null; v.applyMatrix4(c.projectionMatrix); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1, h: (y1 - y0) / 2 }; },
  mood(e) { return e.state === 'sleep' ? 'ねている' : e.state === 'flee' ? 'にげる' : e.alert > .15 ? 'にらんだ' : e.state === 'fight' || e.boss && !e.wait ? 'たたかう' : e.pet > 0 || e.anim === 'joy' ? 'よろこぶ' : e.mon.alpha ? 'むれの ぬし' : e.mon.shiny ? '色ちがい' : ''; },
  lim() { const a = innerWidth / innerHeight / (16 / 9); return a > 1 ? [1 / a, 1] : [1, a]; }, // 写真に 入る はんい（16:9。画面の まん中）
  find() { // いちばん まん中に いる 1匹
    let b = null, bs = .75, bb = null; const L = Boss.cur && !Cr.list.includes(Boss.cur) ? Cr.list.concat(Boss.cur) : Cr.list; for (const e of L) { if (e.gone || !e.mon || !SP[e.mon.sp] || e.state === 'caught' || e.state === 'faint') continue; const d = dist2(e.pos.x, e.pos.z, P.pos.x, P.pos.z); if (d > 55) continue; const q = this.box(e); if (!q || q.h < .06) continue; const s = Math.hypot((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2) + (q.h < .15 ? .25 : 0); if (s < bs && q.x0 < .2 && q.x1 > -.2 && q.y0 < .3 && q.y1 > -.3) { bs = s; b = e; bb = q; } }
    if (b !== this.tg) { this.tg = b; if (b) Au.play('tick'); } this.bb = bb; const k = this.ck = {}; if (!b) return; const a = Math.atan2(P.pos.x - b.pos.x, P.pos.z - b.pos.z); const [lx, ly] = this.lim(); k.big = bb.h / ly > .34 && bb.h / ly < 1.05; k.over = bb.h / ly >= 1.05; k.full = bb.x0 > -lx && bb.x1 < lx && bb.y0 > -ly && bb.y1 < ly; k.face = Math.abs(angDiff(b.yaw, a)) < 1.15; k.moodT = this.mood(b); k.mood = !!k.moodT;
  },
  small(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = Gfx.r.domElement, W0 = g.width, H0 = g.height, q = Math.min(W0 / w, H0 / h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g, (W0 - w * q) / 2, (H0 - h * q) / 2, w * q, h * q, 0, 0, w, h); return c; },
  // 相手を 白く 光らせた 絵と 消した 絵を くらべて、木や 岩に かくれていないか 見る（0〜1）
  seen(e, b) { const n = 96, m = 54, get = () => { Gfx.render(0); const c = document.createElement('canvas'); c.width = n; c.height = m; const x = c.getContext('2d'); x.drawImage(Gfx.r.domElement, 0, 0, n, m); return x.getImageData(0, 0, n, m).data; }; e.a.flash(true); const A = get(); e.a.flash(false); e.a.g.visible = false; const B = get(); e.a.g.visible = true; const X0 = clamp((b.x0 + 1) / 2 * n | 0, 0, n - 1), X1 = clamp(Math.ceil((b.x1 + 1) / 2 * n), X0 + 1, n), Y0 = clamp((1 - b.y1) / 2 * m | 0, 0, m - 1), Y1 = clamp(Math.ceil((1 - b.y0) / 2 * m), Y0 + 1, m); let k = 0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const i = (y * n + x) * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 26) k++; } return k / ((X1 - X0) * (Y1 - Y0)); },
  take() {
    const e = this.tg, k = Object.assign({}, this.ck); let vis = 0; if (e) vis = this.seen(e, this.bb); Gfx.render(0); const pic = this.small(640, 360); this.big = null; this.vis = vis; Au.play('shut'); this.fl = .55; Game.vib(.3, 70); const hid = e && vis < .05; if (hid) for (const c of PH_CK) k[c[0]] = false;
    const n = e && !hid ? 1 + PH_CK.reduce((a, c) => a + (k[c[0]] ? 1 : 0), 0) : 0, url = pic.toDataURL('image/jpeg', .82); let nw = '', sp = e && e.mon.sp; if (n) { const s = Game.s, o = this.s(sp); s.photo = s.photo || {}; if (n >= o) { this.img[sp] = url; this.db(t => t.put(url, sp)); } if (n > o) { s.photo[sp] = n; Game.xp((o ? 5 : 12) * (1 + SP[sp].isle * 2) * (n - o)); nw = !o ? '図鑑に はった' : 'もっと 良い 写真に はりかえた'; if (o < 4 && n >= 4) nw = 'くせが わかった！ つなひき +8%'; if (o < 5 && n === 5) nw = '最高の 1まい！ つなひき +15%'; Game.save(); } }
    this.last = { sp, n, k, url, hid, nw }; UI.print(this.last); for (let i = 0; i < n; i++) Game.later(.32 + i * .13, () => Au.play('star', i)); if (n === 5) Game.later(1.05, () => Au.play('joy')); this.n = (this.n || 0) + 1;
  }
};
Photo.load();
