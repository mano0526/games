// ===== 綱で とびうつる：木や 段の 上へ 綱を かけ、引きよせる 勢いで とぶ =====
// 木に つく 直前に はなす＝ぴったり。遠くへ とび、続けるほど 速い。おそいと 木に ぶつかって 止まる（リスクと リターン）。軽く おすだけなら 安全に ふつうの 距離
const KK_H = { tree0: 4.1, tree1: 6.2, tree2: 2.9, tree3: 6.2, tree4: 3.4, tree5: 4.1, pole: 4.4 }; // かける 高さ（木の 大きさ 1に対して）
const KK = { min: 4, max: 21, v0: 13, vc: 1.5, vm: 21, win: .2, late: .22, ph: 14.5, pv: 10.5, nh: 10, nv: 7.5 }; // とどく m・速さ・ぴったりの 前と 後ろ（秒）・とび出す 横と 上
const Kake = {
  on: null, aim: null, ch: 0, ck: 0, flip: 0, gt: 0,
  ok() { return Object.keys(Game.s.dex).length > 0 && !Cave.on && !Furi.on && !P.mount && !P.swim && !Fish.on && !Photo.on && !Base.ghost && !P.dead && !Game.cine && !UI.open && !Catch.on && !Catch.fly; },
  // カメラの 向いた 先の 木。なければ 目の前の 段の 上
  find() {
    const c = Game.cam, p = P.pos, d = _kkd.set(0, 0, -1).applyQuaternion(c.quaternion); let b = null, bs = .36;
    const go = Wa.i ? Wa.c.p[Wa.i - 1].n : null, mx = KK.max + Wa.golds(), tr = (n, q) => { const H = KK_H[n.k]; if (!H || q < (P.ground ? KK.min : 3) || n === this.last && !P.ground) return; const x = W.nx(n), z = W.nz(n), y = W.ny(n) + H * n.s; if (y < p.y + (P.ground ? .8 : -6)) return; const a = _kkv.set(x - c.position.x, y - 1 - c.position.y, z - c.position.z).normalize().angleTo(d) + q * .007 - (n === go ? .16 : 0); if (a > bs) return; for (let i = 1; i < 6; i++) { const k = i / 6, X = lerp(p.x, x, k), Z = lerp(p.z, z, k); if (W.h(X, Z, p.y + 2) > lerp(p.y + 1.6, y, k)) return; } bs = a; b = { n, x, y, z, q }; }; W.near(p.x, p.z, mx, tr); if (Wa.c) for (const o of Wa.c.p) if (o.n.pole) { const q = dist2(o.x, o.z, p.x, p.z); if (q < mx) tr(o.n, q); }
    if (b) return b; const sx = Math.sin(P.cy), sz = Math.cos(P.cy); let h0 = p.y; for (let i = 3; i < 17; i += .7) { const x = p.x + sx * i, z = p.z + sz * i, h = W.h(x, z, 999); if (h > p.y + 2.4 && h - h0 > 1.3 && h < p.y + 13) { const x1 = x + sx * .9, z1 = z + sz * .9, h1 = W.h(x1, z1, 999); if (Math.abs(h1 - h) < 1) return { ledge: 1, x: x1, y: h1 + .7, z: z1, q: i }; } if (h > p.y + 14) break; h0 = h; } return null;
  },
  go(t) { if (this.on) return true; if (!this.aim || !this.ok() || (t && P.ground)) return false; const a = this.aim, p = P.pos; this.on = { a, t: 0, late: 0, fx: p.x, fz: p.z, d0: Math.hypot(a.x - p.x, a.y - p.y - 1.2, a.z - p.z) }; P.yaw = Math.atan2(a.x - p.x, a.z - p.z); P.glide = false; P.charge = 0; P.atkT = 0; Au.play('throw'); return true; },
  // P.update の 中、体を 進める 直前に よぶ
  move(dt) {
    const o = this.on; if (!o) return; const p = P.pos, a = o.a; o.t += dt; if (!this.free()) { this.on = null; return; } if (!In.hold.rope && !o.rel) { o.rel = 1; if (o.t < .28) o.tap = 1; }
    if (o.t < .13) { P.vel.x *= .8; P.vel.z *= .8; return; } if (!o.hk) { o.hk = 1; Au.play('hook'); this.puff(a.x, a.y, a.z, a.n, 10, 2); Yukio.drop(a.n); Game.vib && Game.vib(.25, 50); P.ground = false; P.coy = 0; p.y += .3; }
    const dx = a.x - p.x, dy = a.y - p.y - 1.2, dz = a.z - p.z, D = Math.hypot(dx, dy, dz) || .01, V = Math.min(KK.vm, KK.v0 + this.ch * KK.vc), v = V * smooth(-.05, .3, o.t - .13), near = a.ledge ? .5 : 1.1; o.rem = Math.max(0, D - near) / V; P.ground = false; P.yaw = dampAng(P.yaw, Math.atan2(dx, dz), 14, dt);
    if (In.hit.jump) { In.hit.jump = false; this.fling(0); return; } if (o.rem <= 0) { P.vel.set(0, 0, 0); if (a.ledge) { this.top(); return; } if (o.tap) { this.fling(0); return; } o.late += dt; if (o.rel) this.fling(1); else if (UI.set.autotug) this.fling(1); else if (o.late > KK.late) this.bump(); return; }
    o.ux = dx / (Math.hypot(dx, dz) || 1); o.uz = dz / (Math.hypot(dx, dz) || 1); if (o.rel && !o.tap && !a.ledge) { this.fling(o.rem < KK.win ? 1 : 0, o.rem); return; } if (o.rem < (o.lo === undefined ? 1e9 : o.lo) - .02) { o.lo = o.rem; o.sk = 0; } else o.sk = (o.sk || 0) + dt; if (o.sk > .3 || o.t > 2.6) { this.fling(0); return; } // 何かに ひっかかったら すぐ はなす
    const s = Math.min(v, D / dt); P.vel.set(dx / D * s, dy / D * s, dz / D * s); if (o.rem < KK.win && !o.cue && !a.ledge) { o.cue = 1; Au.play('tick'); }
  },
  puff(x, y, z, n, k, v) { if (n) Fx.leaves(x, y, z, n.pole ? 9 : n.I.id, k, v); else Fx.burst(x, y, z, '#cbb892', k, v); },
  free() { return !P.dead && !Game.cine && !Catch.on && !P.mount; },
  fling(ok, early) {
    const o = this.on, p = P.pos; this.on = null; this.last = o.a.n; let y = Math.atan2(o.ux === undefined ? Math.sin(P.yaw) : o.ux, o.uz === undefined ? Math.cos(P.yaw) : o.uz); if (Math.hypot(In.ax, In.ay) > .3) y += clamp(angDiff(y, Math.atan2(-In.ax, In.ay) + P.cy), -1, 1); const pre = early > .5 ? .7 : 1; if (ok) { this.ch++; this.ck = Math.max(this.ck, this.ch); } else this.ch = 0;
    const h = ok ? Math.min(20, KK.ph + this.ch * .8) : KK.nh * pre, v = ok ? KK.pv : KK.nv * pre; P.vel.set(Math.sin(y) * h, v, Math.cos(y) * h); P.yaw = y; P.fl = 1; P.ground = false; const s = Game.s; s.did.kk = (s.did.kk || 0) + 1; Quest.on('kake'); this.puff(p.x, p.y + 1.2, p.z, o.a.n, ok ? 34 : 14, ok ? 5 : 3); this.tr = o.a.n;
    if (ok) { this.flip = 1; Au.play('now'); Au.play('swing'); Fx.hitStop(.05); Fx.quake(.18); Game.vib && Game.vib(.5, 90); Fx.num(p, this.ch > 1 ? `ぴったり！×${this.ch}` : 'ぴったり！', '#ffd23d', 1.3, 3.5); if (this.ch > (s.kk || 0)) s.kk = this.ch; } else Au.play('jump');
  },
  top() { const o = this.on; this.on = null; P.vel.set(Math.sin(P.yaw) * 4, 4.5, Math.cos(P.yaw) * 4); P.fl = 0; Au.play('jump'); Fx.burst(o.a.x, o.a.y - .5, o.a.z, '#cbb892', 10, 3); const s = Game.s; s.did.kk = (s.did.kk || 0) + 1; Quest.on('kake'); },
  bump() { const o = this.on; this.on = null; this.ch = 0; this.last = null; P.vel.set(-(o.ux || 0) * 3, 1.5, -(o.uz || 0) * 3); P.hurtT = .35; P.fl = 0; Au.play('land'); Fx.quake(.35); Fx.hitStop(.06); Game.vib && Game.vib(.5, 140); this.puff(P.pos.x, P.pos.y + 1.2, P.pos.z, o.a.n, 30, 3); Fx.num(P.pos, 'おっと！', '#ff8a6a', 1.2, 2.1); },
  // 着地：勢いが あれば 前へ ころがる
  land() { if (!P.fl) return; P.fl = 0; this.flip = 0; if (P.spd > 9 && !P.dead && P.pos.y > -.4) { P.dg = .3; P.dyaw = P.yaw; } if (this.ch > 2) UI.say(`${this.ch}回 つながった！`, '#ffd23d'); },
  ring() { if (this.r1) return; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); const t = new T.CanvasTexture(c), mk = () => { const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.visible = false; s.renderOrder = 9; W.scene.add(s); return s; }; this.r1 = mk(); this.r2 = mk(); },
  tick(dt) {
    Land.nr.value = damp(Land.nr.value, Yoru.ph ? 2.8 : this.on || P.fl ? 1.8 : 1, 7, dt); this.ring(); const s = Game.s, o = this.on, p = P.pos; if (P.ground) { this.gt += dt; if (this.gt > .45) { this.ch = 0; this.last = null; } } else this.gt = 0; this.ft = (this.ft || 0) - dt; if (!o && this.ft < 0) { this.ft = .07; this.aim = this.ok() && !(P.ground && Catch.aim) ? this.find() : null; } if (this.aim && this.aim.n && this.aim.n.dead) this.aim = null;
    const a = o ? o.a : this.aim, r = this.r1, q = this.r2; r.visible = !!a && !Photo.on; q.visible = !!(o && o.hk && !a.ledge); if (a) { const D = Math.max(3, Game.cam.position.distanceTo(_kkv.set(a.x, a.y, a.z))) * .052, now = o && o.rem < KK.win && !a.ledge; r.position.set(a.x, a.y, a.z); r.scale.setScalar(D * (now ? 1.35 : 1)); r.material.color.set(now ? '#ffd23d' : '#ffffff'); r.material.opacity = o ? 1 : .8; if (q.visible) { q.position.copy(r.position); q.scale.setScalar(D * (1.35 + Math.min(4, o.rem * 7))); q.material.color.set(now ? '#ffd23d' : '#ffffff'); q.material.opacity = .9; } }
    if (o) { const k = Math.min(1, o.t / .13), h = Catch.hand(1), e = _kkv.set(a.x, a.y, a.z); if (k < 1) e.lerpVectors(h, e.clone(), k); Fx.rope.visible = true; Fx.setRope(Fx.rope, h, e, .25 * (1 - k), 0, '#f0d8a0'); }
    if (P.fl && this.ch && chance(dt * 9)) this.puff(p.x, p.y + .7, p.z, this.tr, 1, 1.2); if (this.flip > 0) this.flip = Math.max(0, this.flip - dt / .52);
  },
  // 宙返り：腰を まん中に 体ごと 回す
  spin(g) { g.rotation.x = 0; if (!(this.flip > 0) || P.glide) return; const k = 1 - this.flip, an = TAU * (k * k * (3 - 2 * k)); g.rotation.order = 'YXZ'; g.rotation.x = an; const H = .95; g.position.y += H - Math.cos(an) * H; g.position.x -= Math.sin(P.yaw) * Math.sin(an) * H; g.position.z -= Math.cos(P.yaw) * Math.sin(an) * H; },
  hint() { const n = Game.s.did.kk || 0; if (n > 5) return ''; const l = `<kbd>${In.label('rope') || '綱'}</kbd>`; if (this.on) return this.on.a.ledge ? '' : `<div class="rp">${l}おしたまま、輪が 金色に なったら はなす</div>`; return this.aim && (!Catch.aim || !P.ground) ? `<div class="rp">${l}${this.aim.ledge ? '綱で のぼる' : '木へ とびうつる'}</div>` : ''; }
};
const _kkd = new T.Vector3(), _kkv = new T.Vector3();
QUESTS.push({ t: '木から 木へ 綱で とびうつる', h: 'rope', on: 'kake', n: 3, rw: { rope1: 5, berry: 6 }, tip: '木を 見て 綱を おしつづけ、輪が 金色に なったら はなす' });
