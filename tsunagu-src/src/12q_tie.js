// ===== つなぎ綱：綱引きの とちゅうで「調べる」。手の 端を、近くの もう 1ぴき か 木に むすぶ =====
// 2ひき＝ぶつけて 目を まわし、痛みを 分けあわせる（2ひきに 近づく 危なさと、まとめて たおせる 得）／木＝動ける 広さを せまくする
const TI = { r: 11, tr: 8, len: 4.2, tl: 3.6, t: 15, share: .6, tug: 1.35 };
const Tie = {
  o: null, c: null, ct: 0, busy: 0,
  live(e) { return e && !e.gone && e.state !== 'faint' && e.state !== 'caught' && e.hp > 0; },
  other(e) { const o = this.o; return o && o.b ? (o.a === e ? o.b : o.b === e ? o.a : null) : null; },
  // むすべる 相手：近い 敵が 先。いなければ 木
  find(a) {
    let b = null, bs = TI.r; for (const e of Cr.list) { if (e === a || e.side !== 'wild' && e.side !== 'enemy' || e.boss || !this.live(e) || e.fish || Math.abs(e.pos.y - a.pos.y) > 5) continue; const q = dist2(e.pos.x, e.pos.z, a.pos.x, a.pos.z) - e.r; if (q < bs) { bs = q; b = e; } } if (b) return { b };
    if (Cave.on) return null; let n = null, ns = TI.tr; W.near(a.pos.x, a.pos.z, TI.tr, (t, q) => { if (KK_H[t.k] && q < ns) { ns = q; n = t; } }); return n ? { n } : null;
  },
  // 綱引き中は まわりを「調べる」より、むすぶ 方が 先。true＝ほかの「調べる」を 止める
  pre(dt) {
    const e = Catch.on; if (!e) { this.c = null; return false; } if (e.fish || e.boss || e.duel || !Object.keys(Game.s.dex).length) { this.c = null; return true; } this.ct -= dt; if (this.ct <= 0) { this.ct = .12; this.c = this.find(e); }
    if (this.c && In.hit.use && !UI.open && Catch.time > .35) { In.hit.use = false; this.go(e, this.c); } return true;
  },
  go(a, c) {
    const s = Game.s, p = P.pos; Catch.on = null; UI.tug(false); Fx.rope.visible = false; if (Catch.k && s.inv[Catch.k] > 0) Game.take(Catch.k, 1); this.free(); const o = this.o = { a, b: c.b || null, n: c.n || null, t: TI.t, y: 0, hit: 0, col: Catch.col, x: 0, z: 0, l: 0 };
    if (o.n) { o.x = W.nx(o.n); o.z = W.nz(o.n); o.ty = W.ny(o.n) + .75; } a.state = 'fight'; a.target = P; a.t = 9; a.wake = 1; a.play('hurt'); if (o.b) { const b = o.b; if (b.state !== 'tug') { b.state = 'fight'; b.target = P; b.t = 9; } b.wake = 1; b.act = null; b.play('hurt'); }
    Au.play('throw'); this.m = this.m || (() => { const m = Fx.mkRope(.042); W.scene.add(m); return m; })(); s.did.tie = (s.did.tie || 0) + 1; Quest.on('tie'); this.c = null; P.joy = 0;
  },
  // 引きよせて ぶつかった
  clash(o) {
    o.hit = 1; const { a, b } = o, x = (a.pos.x + b.pos.x) / 2, y = Math.max(a.pos.y, b.pos.y) + Math.min(a.hh, b.hh) * .6, z = (a.pos.z + b.pos.z) / 2; this.busy = 1; for (const [e, f] of [[a, b], [b, a]]) { const L = Math.hypot(e.pos.x - f.pos.x, e.pos.z - f.pos.z) || 1; e.hurt(P.atk(), { pow: 1.1, from: P, kb: 0, stun: [1.7, .8, .3][Math.min(2, e.tieN || 0)], heavy: 1, hold: 1 }); e.tieN = (e.tieN || 0) + 1; e.kx = (e.pos.x - f.pos.x) / L * 3.5; e.kz = (e.pos.z - f.pos.z) / L * 3.5; } this.busy = 0;
    Fx.hitStop(.13); Fx.quake(.55); Au.play('big'); Au.play('now'); Game.vib && Game.vib(.8, 160); Fx.wave(x, Math.min(a.pos.y, b.pos.y), z, 3.2, '#ffe9b0'); Fx.burst(x, y, z, ['#ffd23d', '#fff', '#f0d8a0'], 30, 7); Fx.num({ x, y, z }, 'ごつん！', '#ffd23d', 1.8, 1.5); if (Game.s.did.tie < 3) UI.say('つながって いる間は、痛みが もう 1ぴきにも とどく', '#ffe9b0');
  },
  share(e, dm, d, o) {
    if (this.busy || dm <= 0) return; const f = this.other(e); if (!this.live(f)) return; this.busy = 1; f.hurt(d, { pow: (o.pow || 1) * TI.share, from: o.from, el: o.el, hold: o.hold, crit: o.crit, kb: .4 }); this.busy = 0; if (this.o) this.o.p = 1;
  },
  free(why) { const o = this.o; if (!o) return; this.o = null; if (this.m) this.m.visible = false; if (why) { const p = o.a.pos, q = o.b ? o.b.pos : p; Fx.burst((p.x + q.x) / 2, (p.y + q.y) / 2 + .7, (p.z + q.z) / 2, [o.col, '#fff'], 14, 3); Au.play(why === 1 ? 'snap' : 'land'); } },
  tick(dt) {
    const o = this.o; if (!o) return; const { a, b } = o; if (End.on || !this.live(a) || b && !this.live(b)) { const r = b && (this.live(a) ? a : this.live(b) ? b : null); this.free(2); if (r) { r.fx.stun = Math.max(r.fx.stun || 0, .9); r.play('stun'); } return; } o.y += dt; if (Catch.on !== a && Catch.on !== b) o.t -= dt; if (o.t <= 0 || dist2(a.pos.x, a.pos.z, P.pos.x, P.pos.z) > 55) { this.free(1); return; }
    if (b) { const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, q = Math.hypot(dx, dz) || .01, m = a.r + b.r, wa = b.sc * b.sc / (a.sc * a.sc + b.sc * b.sc);
      if (!o.hit) { if (o.y > .16) { const v = Math.min(q - m * .8, (6 + (o.y - .16) * 60) * dt); if (v > 0) this.pull(a, b, dx / q, dz / q, v, wa); if (q < m * .95 + .25 || o.y > 1.3) this.clash(o); } }
      else if (q > TI.len + m) { this.pull(a, b, dx / q, dz / q, q - TI.len - m, Catch.on === a ? 0 : Catch.on === b ? 1 : wa); o.ten = 1; } }
    else { const dx = a.pos.x - o.x, dz = a.pos.z - o.z, q = Math.hypot(dx, dz) || .01, L = TI.tl + a.r, k = o.y < .5 ? Math.max(L, q - 14 * dt) : L; if (q > k) { a.pos.x = o.x + dx / q * k; a.pos.z = o.z + dz / q * k; o.ten = 1; if (a.act && a.act.s.type === 'dash') { a.act = null; a.fx.stun = Math.max(a.fx.stun || 0, 1.2); a.play('stun'); Au.play('hit'); Fx.num(a.pos, 'ぴん！', '#ffd23d', 1.3, a.hh + .3); } } }
    o.ten = damp(o.ten || 0, 0, 5, dt); o.p = Math.max(0, (o.p || 0) - dt * 3.4); const A = _tia.set(a.pos.x, a.pos.y + a.hh * .5 + (a.air || 0), a.pos.z), B = b ? _tib.set(b.pos.x, b.pos.y + b.hh * .5 + (b.air || 0), b.pos.z) : _tib.set(o.x, o.ty, o.z), q = A.distanceTo(B), M = this.m, lim = b ? TI.len + a.r + b.r : TI.tl + a.r, end = o.t < 3 ? .35 + .35 * Math.sin(o.t * 14) : 0; if (o.y < .16) B.lerp(A, 1 - o.y / .16); M.visible = true; Fx.setRope(M, A, B, Math.max(0, lim - q) * .28 * (o.hit || !b ? 1 : 0), Math.max(end, o.p * .75, o.ten * .5), o.col); if (o.p > .85 && b) for (let i = 1; i < 5; i++) Fx.p(lerp(A.x, B.x, i / 5), lerp(A.y, B.y, i / 5), lerp(A.z, B.z, i / 5), { c: '#ffd23d', s: .09, l: .25, g: 0 });
  },
  pull(a, b, ux, uz, v, wa) { a.pos.x += ux * v * wa; a.pos.z += uz * v * wa; b.pos.x -= ux * v * (1 - wa); b.pos.z -= uz * v * (1 - wa); },
  hint() { const c = this.c; return c ? `<div class="tie"><kbd>${In.label('use') || '調べる'}</kbd>${c.b ? `${esc(c.b.sp.n)}と つなぐ` : '木に つなぐ'}</div>` : ''; }
};
const _tia = new T.Vector3(), _tib = new T.Vector3();
{ const h = Ent.prototype.hurt; Ent.prototype.hurt = function (d, o = {}) { const r = h.call(this, d, o); if (Tie.o) Tie.share(this, r, d, o); return r; }; const R = Catch.rate; Catch.rate = function (e) { const r = R.call(this, e); if (Tie.o && (Tie.o.a === e || Tie.o.b === e)) r.r *= TI.tug; return r; }; }
QUESTS.push({ t: '綱引き中に「調べる」で、2ひきを つなぐ', on: 'tie', n: 1, rw: { rope2: 6, knot: 4 }, tip: 'つなぐと ぶつかり、痛みが 両方に とどく' });
