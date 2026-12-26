// ===== ふり回し：近くの 岩に 綱を かけて 引っこぬき、ぶん回して 投げる =====
// 輪が かさなる 瞬間に はなす＝ぴったり。早いと 弱い、まわしすぎると 目が まわる。たたかれると 岩を おとす（リスクと リターン）
const FU = { near: 2.5, pull: .38, full: 1.25, win: .5, max: 3.2, len: 2.5, w0: 4.5, w1: 12.5, pow: 1.3, pow1: 3.4, just: 1.6, spin: .7, sp: 23, g: 15, r: 2.2, k: ['rock', 'orerock', 'coalrock', 'crystalrock', 'starrock'] };
const Furi = {
  on: null, sh: null, dz: 0,
  ok() { return !this.on && !this.sh && this.dz <= 0 && P.ground && !P.mount && !P.swim && !P.dead && !(P.dg > 0) && !Cave.on && !Dive.on && !Fish.on && !Photo.on && !Kake.on && !Catch.on && !Catch.fly && !Base.ghost && !Game.cine; },
  near() { if (!this.ok()) return null; let b = null, bq = FU.near; W.near(P.pos.x, P.pos.z, FU.near, (n, q) => { if (q < bq && FU.k.includes(n.k) && Math.abs(W.ny(n) - P.pos.y) < 1.6) { bq = q; b = n; } }); return b ? { t: `${PROP[b.k].n}を 綱で ふり回す`, f: () => this.start(b) } : null; },
  start(n) {
    const g = new T.Group(), s = n.s * .62; for (const q of PROPM[n.k][n.v]) { const m = new T.Mesh(q.g, q.m); m.castShadow = true; m.receiveShadow = true; m.position.y = -.5; g.add(m); } g.scale.setScalar(s); g.rotation.y = n.rot; const x = W.nx(n), z = W.nz(n), y = W.ny(n); g.position.set(x, y + .5 * s, z); W.scene.add(g); n.dead = 200 + rand(80); W.setNode(n);
    this.on = { n, g, s, t: 0, st: 0, a: Math.atan2(x - P.pos.x, z - P.pos.z), l: dist2(x, z, P.pos.x, P.pos.z), y: y + .5 * s, hit: new Map() }; P.charge = 0; P.atkT = 0; P.vel.x = P.vel.z = 0; In.hit.atk = In.hit.rope = false; Au.play('throw'); Au.play('mine'); Fx.burst(x, y + .3, z, ['#8f7c5c', '#cbb892', '#6b5a42'], 26, 5); Fx.quake(.25); Game.vib && Game.vib(.4, 90);
    if (!this.rg) { Kake.ring(); this.rg = [0, 1].map(() => { const r = new T.Sprite(Kake.r1.material.clone()); r.renderOrder = 9; r.visible = false; W.scene.add(r); return r; }); }
  },
  // P.update の 前：まわす 向きへ 体を 回し、ボタンを 受けとる
  pre(dt) {
    this.dz = Math.max(0, this.dz - dt); const o = this.on; if (!o) return; const K = In.hit; if (P.dead || P.hurtT > 0 || P.swim || P.mount || Game.cine) { this.drop(); return; } o.t += dt; const u = Math.max(0, o.t - FU.pull); o.u = u; const w = lerp(FU.w0, FU.w1, Math.min(1, u / FU.full)) * (o.t < FU.pull ? o.t / FU.pull : 1); o.a += w * dt; P.yaw = o.a; o.w = w;
    if (K.dodge || K.jump) { K.dodge = K.jump = false; this.drop(); return; } if (u > .12 && (K.atk || K.rope || K.use)) { this.go(); } K.atk = K.rope = K.use = K.skill = K.weap = K.call = K.next = K.heal = K.build = false; if (u > FU.max && this.on) this.dizzy();
  },
  just() { const o = this.on; return o && o.u >= FU.full && o.u < FU.full + FU.win; },
  tick(dt) {
    if (this.sh) this.fly(dt); const o = this.on, R = this.rg; if (R) for (const r of R) r.visible = !!o; if (!o) return; const p = P.pos, g = o.g.position, k = Math.min(1, o.t / FU.pull), L = damp(o.l, FU.len, 7, dt); o.l = L; const x = p.x + Math.sin(o.a) * L, z = p.z + Math.cos(o.a) * L, up = p.y + .95 + Math.sin(o.a * 1) * .12; o.y = damp(o.y, Math.max(up * k + (1 - k) * o.y, W.h(x, z, p.y + 2) + o.s * .75), 12, dt); g.set(x, o.y, z); o.g.rotation.y += o.w * dt; o.g.rotation.x += o.w * .3 * dt;
    const j = this.just(), a = Catch.hand(0).clone().lerp(Catch.hand(1), .5), e = _fua.set(x - Math.sin(o.a) * o.s * .7, o.y, z - Math.cos(o.a) * o.s * .7); Fx.rope.visible = true; Fx.setRope(Fx.rope, a, e, .02, 0, j ? '#ffd23d' : '#f0d8a0');
    const D = Math.max(3, Game.cam.position.distanceTo(p)) * .05; R[0].position.set(p.x, p.y + 2.5, p.z); R[1].position.copy(R[0].position); R[0].scale.setScalar(D * (j ? 1.4 : 1)); R[1].scale.setScalar(D * (1.4 + Math.max(0, FU.full - o.u) * 2.4)); R[1].visible = o.u < FU.full; for (const r of R) r.material.color.set(j ? '#ffd23d' : o.u > FU.full ? '#ff8a6a' : '#ffffff');
    if (j && !o.cue) { o.cue = 1; Au.play('tick'); } o.sw = (o.sw || 0) - dt; if (o.sw <= 0) { o.sw = TAU / Math.max(3, o.w); Au.play('swing'); Fx.burst(x, W.h(x, z, o.y) + .05, z, '#cbb892', 2, 1.5); }
    // まわしている 間も 当たる（1ぴきに 0.5秒に 1回）
    for (const f of Cr.foes('ally')) { const q = dist2(f.pos.x, f.pos.z, p.x, p.z); if (Math.abs(q - L) > o.s + f.r + .1 && q > L || Math.abs(f.pos.y - p.y) > 2.4 || (o.hit.get(f) || -9) > o.t - .5 || Math.abs(angDiff(o.a, Math.atan2(f.pos.x - p.x, f.pos.z - p.z))) > .6 + o.w * dt) continue; o.hit.set(f, o.t); f.hurt(P.atk(), { pow: FU.spin, from: P, kb: 8, heavy: 1 }); Au.play('big'); Fx.hitStop(.045); Fx.quake(.2); Game.vib && Game.vib(.4, 60); if (Cr.partner) Cr.partner.target = f; Game.fight(7); }
  },
  // はなす：前の 相手（いなければ カメラの 先）へ
  go() {
    const o = this.on, j = this.just(), p = P.pos, c = P.cy; let b = null, bs = 9; for (const f of Cr.foes('ally')) { const q = dist2(f.pos.x, f.pos.z, p.x, p.z), a = Math.abs(angDiff(c, Math.atan2(f.pos.x - p.x, f.pos.z - p.z))); if (q > 24 || a > .75) continue; const s = q / 24 + a * 1.6; if (s < bs) { bs = s; b = f; } }
    const yaw = b ? Math.atan2(b.pos.x - p.x, b.pos.z - p.z) : c, k = Math.min(1, o.u / FU.full), D = b ? dist2(b.pos.x, b.pos.z, p.x, p.z) : 9 + k * 7, x = p.x + Math.sin(yaw) * D, z = p.z + Math.cos(yaw) * D, g = o.g.position; g.set(p.x + Math.sin(yaw) * 1.6, p.y + 1.35, p.z + Math.cos(yaw) * 1.6); const y = b ? b.pos.y + b.hh * .5 : W.h(x, z), V = FU.sp * (.7 + .3 * k), t = Math.max(.12, dist2(x, z, g.x, g.z) / V);
    P.yaw = yaw; this.sh = { o, j, k, l: 0, v: new T.Vector3((x - g.x) / t, (y - g.y) / t + .5 * FU.g * t, (z - g.z) / t) }; this.on = null; P.atkL = P.atkT = .34; P.atkH = 9; P.struck = 1; Au.play('throw'); Au.play('swing'); if (j) { Au.play('now'); Fx.hitStop(.06); Fx.quake(.25); Fx.num(p, 'ぴったり！', '#ffd23d', 1.5, 2.6); } Game.vib && Game.vib(j ? .7 : .4, 100); const s = Game.s; s.did.fu = (s.did.fu || 0) + 1; Quest.on('furi');
  },
  fly(dt) {
    const h = this.sh, g = h.o.g.position; h.l += dt; const N = 3; for (let i = 0; i < N; i++) { const d = dt / N; h.v.y -= FU.g * d; g.addScaledVector(h.v, d); for (const f of Cr.foes('ally')) if (dist2(f.pos.x, f.pos.z, g.x, g.z) < f.r + h.o.s * .7 && g.y > f.pos.y - .6 && g.y < f.pos.y + f.hh + .6) { this.boom(f); return; } let q = null; W.near(g.x, g.z, 1.6, (n, D) => { if (n !== h.o.n && D < PROP[n.k].r * n.s + h.o.s * .5 && g.y < W.ny(n) + (n.k.startsWith('tree') ? 4 : 1.6)) q = n; }); if (q && h.l > .06) { this.boom(null, q); return; } if (g.y < Math.max(W.h(g.x, g.z, g.y + 1), -.1) + h.o.s * .3 || h.l > 4) { this.boom(); return; } }
    h.o.g.rotation.x += dt * 13; h.o.g.rotation.y += dt * 5; if (h.j) Fx.burst(g.x, g.y, g.z, ['#ffd23d', '#fff'], 2, 1.4); else if (chance(dt * 30)) Fx.burst(g.x, g.y, g.z, '#cbb892', 1, 1);
  },
  boom(f, n) {
    const h = this.sh, o = h.o, g = o.g.position, pw = (FU.pow + FU.pow1 * h.k) * (h.j ? FU.just : 1); this.sh = null; let c = 0; for (const e of Cr.foes('ally')) { const q = dist2(e.pos.x, e.pos.z, g.x, g.z), R = FU.r * (h.j ? 1.35 : 1); if (e !== f && (q > R + e.r || Math.abs(e.pos.y - g.y) > 3)) continue; const m = e === f ? 1 : .55; e.hurt(P.atk(), { pow: pw * m, from: P, kb: h.j ? 13 : 8, heavy: 1, stun: h.j ? 1.4 : h.k > .9 ? .6 : 0, brk: h.j ? 4 : 2 }); c++; if (Cr.partner && e.side !== 'boss') Cr.partner.target = e; }
    if (c) { Game.fight(8); if (c > 1) Fx.num(g, `まとめて ${c}ひき！`, '#ffd23d', 1.4, 2.4); } if (n && !(Wa.c && Wa.guard(n))) { const D = PROP[n.k], d = !D.pickup && W.hitNode(n, 26 * pw, P.yaw); if (d) { Game.drops(d, W.nx(n), W.ny(n) + 1, W.nz(n)); Quest.on('gather', n.k); Au.play('fall'); } if (n.k.startsWith('tree')) Fx.leaves(g.x, g.y + 2, g.z, n.I.id, d ? 40 : 14, 3); }
    this.end(o); const j = h.j; Fx.hitStop(c ? j ? .14 : .1 : .03); Fx.quake(j ? .75 : .5); Fx.wave(g.x, W.h(g.x, g.z, g.y + 1), g.z, j ? 4 : 2.8, j ? '#ffd98a' : '#e8ddc8'); Au.play('big'); Au.play('fall'); Game.vib && Game.vib(.9, 160);
  },
  end(o) { const g = o.g.position; W.scene.remove(o.g); Fx.burst(g.x, g.y, g.z, ['#b9b2a6', '#7d766d', '#e8e0d0'], 30, 7); Game.drops(PROP[o.n.k].drop, g.x, Math.max(g.y, W.h(g.x, g.z, g.y + 1) + .4), g.z); Quest.on('gather', o.n.k); },
  drop() { const o = this.on; if (!o) return; this.on = null; this.end(o); Au.play('land'); Au.play('mine'); Fx.quake(.25); },
  dizzy() { this.drop(); this.dz = 1.6; P.hurtT = 1.1; P.vel.x = P.vel.z = 0; Fx.num(P.pos, '目が まわった…', '#ff8a6a', 1.3, 2.3); Au.play('hurt'); },
  hint() { const o = this.on, t = In.dev === 'touch' ? '「たたく」で ' : '', l = `<kbd>${In.label('atk') || 'たたく'}</kbd>`; return `<div>${l}${this.just() ? '<b style="color:var(--go)">いまだ！ ${t}はなす</b>' : o.u > FU.full ? '目が まわる！ 早く はなす' : `輪が かさなったら ${t}はなす`}</div>`; }
};
const _fua = new T.Vector3();
QUESTS.push({ t: '岩を 綱で ふり回して 投げる', h: 'use', on: 'furi', n: 2, rw: { rope2: 4, stone: 20 }, tip: '岩の そばで「調べる」。輪が かさなったら こうげきボタンで はなす' });
