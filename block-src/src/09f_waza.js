// ===== 09f_waza.js : 戦いの 読み合い（盾の見切り・剣の3段目・斧の うちくずし） =====
// 見切り：当たる寸前に 盾をかまえると、相手が ふらつく。ふらついた相手には 2倍（くずし）。早くかまえすぎると ただの守り
const MIKIRI_T = 0.24, KUZUSHI = 2;
const WAZA = {
  up: 9, off: 9, arcT: 0, arcY: 0, n: 0, nT: 0, seen: 0,
  // 毎コマ：盾を かまえてからの時間。かまえ直しは 0.35秒 あけないと 見切りにならない（れんだ対策）
  frame(dt) {
    if (this.arcT > 0) this.arcT -= dt;
    if (player.blocking) { if (this.off > 0.35) this.up = 0; else if (this.off > 0) this.up = Math.max(this.up, 9); this.off = 0; this.up += dt; } else this.off += dt;
    if (this.nT > 0 && (this.nT -= dt) <= 0) this.n = 0;
  },
  ok() { return this.up <= MIKIRI_T; },
  near(x, z) { let b = null, bd = 1.1; for (const e of ents) if (e.kind === 'mob' && !e.dead && e.hp > 0 && MOBS[e.type].hostile) { const d = Math.hypot(e.x - x, e.z - z); if (d < bd) { bd = d; b = e; } } return b; },
  stunned(e) { return e.stunT > game.world.tick; },
  stun(e, n) {
    if (e.type === 'hoshikui') return; const k = MOBS[e.type].boss ? Math.min(n, 14) : n; e.stunT = game.world.tick + k;
    if (e.remote) { net.dm(e.owner, { t: 'stun', n: e.rnid, k: n }); return; }
    if (e.type === 'bakudake') e.fuse = 0; e.swing = 0; e.atkCd = Math.max(e.atkCd, k + 6);
  },
  // 見切った：すりへらない・相手が ふらつく
  mikiri(x, z) {
    const e = this.near(x, z); this.up = 9; player.hurtT = 6; game.hitStop(0.11); game.shake = Math.max(game.shake, 0.2); audio.pit = 1.35; sfx('shieldhit'); audio.pit = 1; sfx('mikiri', 0.8);
    const fx = player.x - Math.sin(player.yaw) * 1.5, fz = player.z - Math.cos(player.yaw) * 1.5; fxPuff(fx, player.eyeY() - 0.15, fz, 26, 1, 0.9, 0.55, { glow: true, speed: 3.6, life: 0.3, size: 0.032, up: 0.4, grav: 0, spread: 0.1 });
    if (e) { this.stun(e, 32); if (!e.remote) { const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz) || 1, k = MOBS[e.type].boss ? 0.8 : 4; e.vx = dx / d * k; e.vz = dz / d * k; } }
    ui.toast('見切った！', 1.1); game.unlock('mikiri');
  },
  // ふつうに ふせいだ時：3回目までに 1度だけ こつを教える
  guard() { if (++this.seen === 2 && !game.ach.mikiri) ui.toast('当たる寸前に かまえると「見切り」。相手が ふらつく', 4); },
  tick(world, e) {   // ふらついている間：動けない
    if (!(e.stunT > world.tick)) return false; const fly = MOBS[e.type].fly || MOBS[e.type].swim;
    e.vx *= 0.8; e.vz *= 0.8; if (fly) e.vy *= 0.8; else e.vy -= 1.4; e.moving = false; e.walkAmp *= 0.7; moveStep(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05, 0); if (e.y < -20) e.dead = true; return true;
  },
  // こうげきの 倍率。3段目・くずし・斧の とびおり
  dmg(e, dmg, crit, tool) { this.kz = this.stunned(e); this.fin = !!(tool && tool.type === 'sword' && !tool.quick && !tool.slam && this.n === 2); return dmg * (this.kz ? (MOBS[e.type].boss ? 1.5 : KUZUSHI) : 1) * (this.fin ? 1.3 : 1); },
  hit(e, dmg, crit, tool) {
    if (this.kz) { e.stunT = 0; sfx('kuzushi', 0.9); game.hitStop(0.12); game.shake = Math.max(game.shake, 0.3); fxPuff(e.x, e.y + e.h * 0.6, e.z, 20, 1, 0.75, 0.25, { glow: true, speed: 5.5, life: 0.35, size: 0.08, up: 0.5, grav: 2, spread: 0.2 }); player.stat('kuzushi', 0); }
    if (tool && tool.type === 'axe' && crit && e.hp > 0) { this.stun(e, 18); sfx('break_wood', 0.6); }
    if (!tool || tool.type !== 'sword' || tool.quick || tool.slam) { this.n = 0; return; }
    if (this.fin) { this.n = 0; this.sweep(e, dmg); } else { this.n++; this.nT = 1.15; if (this.n === 2) sfx('swing', 0.5); }
  },
  sweep(e, dmg) {   // 3段目：前を なぎはらう
    const yaw = player.yaw; sfx('nagi', 0.8); game.hitStop(0.07); player.vx -= Math.sin(yaw) * 1.5; player.vz -= Math.cos(yaw) * 1.5;
    this.arcT = 0.2; this.arcY = yaw;
    for (const o of ents.slice()) { if (o === e || o.kind !== 'mob' || !MOBS[o.type].hostile || o.dead || o.hp <= 0) continue; const dx = o.x - player.x, dz = o.z - player.z, d = Math.hypot(dx, dz); if (d > 3.3 + o.hw || Math.abs(o.y - player.y) > 2 || (dx * -Math.sin(yaw) + dz * -Math.cos(yaw)) / (d || 1) < 0.2) continue; o.pk = 1; hurtMob(o, dmg * 0.6, player.x, player.z, 6); }
  },
  hurt() { this.n = 0; },   // たたかれると れんぞくが 切れる
  draw(world, cam) {   // ふらついた相手の 頭の上を まわる星／照準の下の 段の印
    for (const e of ents) if (e.kind === 'mob' && e.stunT > world.tick && !e.dead && e.hp > 0) for (let i = 0; i < 4; i++) { const a = R.time * 7 + i * 1.571, r = 0.28 + e.hw * 0.4; m4Translate(_mm, e.x + Math.cos(a) * r - cam.x, e.y + e.h + 0.22 + Math.sin(a * 2) * 0.04 - cam.y, e.z + Math.sin(a) * r - cam.z); addColorBox(dynGlow, _mm, -0.045, -0.045, -0.045, 0.045, 0.045, 0.045, 1, 0.85, 0.25, 1); }
    if (this.arcT > 0) {   // なぎはらいの 弧：右から左へ のびて 消える
      const t = 1 - this.arcT / 0.2, hd = Math.min(1, t * 1.9), N = 18, y = player.eyeY() - 0.42 - cam.y, al = 0.75 * (1 - Math.max(0, t - 0.5) * 2);
      for (let i = 0; i < N; i++) { const u0 = i / N * hd, u1 = (i + 1) / N * hd; if (u1 < hd - 0.75) continue; const f0 = Math.max(0, 1 - (hd - u0) * 1.3), f1 = Math.max(0, 1 - (hd - u1) * 1.3), P = (u, f, o) => { const a = this.arcY - 1.25 + u * 2.5, r = 2.05 + (o ? 0.05 : -0.42 * f); return [player.x - Math.sin(a) * r - cam.x, y + (0.5 - u) * 0.55, player.z - Math.cos(a) * r - cam.z, f]; }; const q = [P(u0, f0, 1), P(u1, f1, 1), P(u1, f1, 0), P(u0, f0, 0)]; for (const v of q.concat([q[3], q[2], q[1], q[0]])) dynGlow.v(v[0], v[1], v[2], 0, 0, 0, 0.8, 0.92, 1, al * v[3]); }
    }
    const el = $('waza'), k = player.dead || ui.screen ? 0 : this.n; if (el._k !== k) { el._k = k; el.className = 'w' + k; }
  },
};
