// ===== 雪おとし：雪の つもった 木を たたく・飛びうつると、枝の 雪が まとめて 落ちる。下の シマモノは 目を まわす =====
// ひと山は 見た目の 雪（Land.padGeo）の 大きさ＝instanceColor の 赤。落ちたら 0、しばらくして また つもる
const YUK = { fall: .72, r: 2.1, back: 75, grow: 14, pow: .55, stun: [1.8, 1, .5] };
const Yukio = {
  L: [],
  im(n) { const a = n.I.inst.tree3; return a && a[n.v][2]; },
  set(n, v, t = 0) { const m = this.im(n); if (m) { m.instanceColor.setXYZ(n.i, v, t, 0); m.instanceColor.needsUpdate = true; } },
  drop(n, m) { // m：ともだちが 落とした（絵だけ。いたみは 落とした 人の 端末が 決める）
    if (!n || n.k !== 'tree3' || n.yo || n.dead) return; n.yo = 1; this.L.push({ n, t: 0, hit: 0, m }); if (!m && Tomo.on) for (const q of Tomo.lives()) if (q.here && dist2(q.pos.x, q.pos.z, W.nx(n), W.nz(n)) < 90) Tomo.send(q.pid, { k: 'yuki', n: [n.v, n.i] }); const x = W.nx(n), z = W.nz(n), y = W.ny(n), s = n.s, d = 1 - W.night * .6; const c = h => '#' + _yo.setRGB(.39 * d * h, .46 * d * h, .57 * d * h).getHexString(); Au.play('yuki');
    for (let i = 0; i < (UI.set.lowfx ? 14 : 34); i++) { const a = rand(TAU), k = rand(0, 1), r = lerp(2.3, .5, k) * s * rand(.5, 1); Fx.p(x + Math.sin(a) * r, y + lerp(1.6, 6, k) * s, z + Math.cos(a) * r, { vx: Math.sin(a) * .7, vz: Math.cos(a) * .7, vy: rand(-1.5, 0), l: rand(.7, 1.2), s: rand(.12, .34) * (.5 + rand(.5)), g: 13, c: c(rand(.88, 1)), floor: y }); }
    for (let i = 0; i < 6; i++) { const a = rand(TAU), r = rand(.4, 2) * s; Fx.p(x + Math.sin(a) * r, y + rand(1.4, 4.5) * s, z + Math.cos(a) * r, { vx: Math.sin(a) * .5, vz: Math.cos(a) * .5, vy: rand(-2.5, -1), l: rand(.5, .9), s: rand(.22, .42), g: .5, gr: .8, c: c(1) }); }
  },
  land(n, m) {
    const x = W.nx(n), z = W.nz(n), y = W.ny(n), R = YUK.r * n.s + .5, d = 1 - W.night * .6, c = '#' + _yo.setRGB(.45 * d, .53 * d, .63 * d).getHexString(); Au.play('dosa'); const q = dist2(P.pos.x, P.pos.z, x, z); if (q < 12) Fx.quake(.22 * (1 - q / 12) + .06);
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + rand(.3); Fx.p(x + Math.sin(a) * R * .6, y + .25, z + Math.cos(a) * R * .6, { vx: Math.sin(a) * rand(1.4, 3.2), vz: Math.cos(a) * rand(1.4, 3.2), vy: rand(.4, 1.6), l: rand(.5, .9), s: rand(.22, .42), g: 1.6, gr: 1, c }); }
    for (let i = 0; i < (UI.set.lowfx ? 14 : 34); i++) { const a = rand(TAU), v = rand(1, 4); Fx.p(x + Math.sin(a) * R * rand(.2, .9), y + .15, z + Math.cos(a) * R * rand(.2, .9), { vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: rand(1.5, 4.2), l: rand(.6, 1.1), s: rand(.07, .2), g: 12, c: '#' + _yo.setRGB(.39 * d, .46 * d, .57 * d).getHexString(), floor: y }); }
    if (m) return; let k = 0; for (const e of Cr.list.slice()) { if (e.gone || e.side !== 'wild' && e.side !== 'boss' || e.wait || e.state === 'faint' || e.state === 'caught' || Math.abs(e.pos.y - y) > 2.5 || dist2(e.pos.x, e.pos.z, x, z) > R + e.r * .6) continue; k++; e.hurt(P.atk(), { pow: YUK.pow, from: P, kb: 0, stun: YUK.stun[Math.min(2, e.yoN || 0)] * (e.boss ? .4 : 1), heavy: 1, hold: 1 }); e.yoN = (e.yoN || 0) + 1; Fx.num(e.pos, 'どさっ！', '#dff0ff', 1.3, e.hh + .5); }
    if (k) { Fx.hitStop(.08); Game.vib && Game.vib(.5, 120); const s = Game.s; s.did.yuki = (s.did.yuki || 0) + 1; Quest.on('yuki'); if (k > 1) UI.say(`まとめて ${k}ひき！`, '#dff0ff'); }
  },
  tick(dt) {
    for (const o of this.L) { const n = o.n; o.t += dt; if (!n.I.joined || !W.nodes.includes(n)) { o.end = 1; continue; }
      if (o.t < 1.7) this.set(n, 1, o.t); else if (!o.z) { o.z = 1; this.set(n, 0); } if (!o.hit && o.t > YUK.fall) { o.hit = 1; this.land(n, o.m); }
      if (o.t > YUK.back) { const k = Math.min(1, (o.t - YUK.back) / YUK.grow); this.set(n, k); if (k >= 1) { n.yo = 0; o.end = 1; } } }
    if (this.L.some(o => o.end)) this.L = this.L.filter(o => !o.end);
  }
};
const _yo = new T.Color();
{ const h = W.hitNode; W.hitNode = function (n, d, dir) { Yukio.drop(n); return h.call(this, n, d, dir); }; }
QUESTS.push({ t: '木の 雪を シマモノの 上に おとす', h: 'atk', on: 'yuki', n: 1, rw: { rope2: 3, echo: 1 }, tip: 'シンシン島の 雪の つもった 木を たたくと、枝の 雪が 下に 落ちる。木の 下へ おびきよせよう' });
{ const g = Tomo.got; Tomo.got = function (q) { if (q && q.k === 'yuki') { const a = q.n; if (has_(this.M, q.f) && Array.isArray(a) && W.isles[3].joined) Yukio.drop(W.isles[3].nodes.find(n => n.k === 'tree3' && n.v === a[0] && n.i === a[1]), this.M[q.f]); return; } return g.call(this, q); }; }
Object.assign(SFX, {
  yuki: a => { a.n(.55, { t: 'bandpass', f: 1500, f2: 420, v: .3, q: .6 }); }, dosa: a => { a.n(.38, { t: 'lowpass', f: 420, f2: 90, v: .75, q: .5 }); a.n(.7, { t: 'lowpass', f: 1300, f2: 300, v: .16, q: .4 }); a.o(82, .2, { f2: 42, v: .4 }); }
});
