// ===== 10d_night.js : 日がわりの夜。その日が どんな夜かは「種」と「日」だけで決まる（通信は いらない。みんなの世界でも 全員 同じ夜になる） =====
// 0 ふつう／1 赤い月（敵が多い・落とし物も経験値も多い）／2 オーロラ（敵が少ない・体力が もどる）／3 流れ星（星が落ちて、宝になる）／4 ほたる（敵が少し少ない）
const NIGHT_NAMES = ['', '赤い月の夜', 'オーロラの夜', '流れ星の夜', 'ほたるの夜'];
const NIGHT_TIPS = ['', '敵が ふえて、ゾンビが おこっている。落とし物と 経験値は 多い', '敵が 少ない。外にいると 体力が もどっていく', '星が落ちた所には 宝がある。光の柱を さがそう', '草原や 水べで ほたるが 光る。敵は 少しだけ 少ない'];
function nightKind(seed, day) {
  const pick = (d) => { if (d <= 1) return 3; if (d === 4) return 1; const h = (hash2(d, 131, seed ^ 0x6E19) >>> 0) % 100; return h < 40 ? 0 : h < 55 ? 1 : h < 70 ? 2 : h < 87 ? 3 : 4; };   // 最初の夜は 流れ星（こわいだけで 終わらせない）、4日目は 赤い月
  const k = pick(day); return day === 1 || day === 4 ? k : k === pick(day - 1) || (day === 3 && k === 1) ? 0 : k;   // 同じ夜が 2日つづかないように
}
const NIGHT = {
  kind: 0, amt: 0, said: 0, force: null, fell: -1, streaks: [], star: null,
  reset() { this.kind = 0; this.amt = 0; this.said = 0; this.fell = -1; this.streaks = []; this.star = null; R.moonRed = 0; R.aurora = 0; },
  // 敵の数の上限に かける数
  cap(w) { const d1 = w.day <= 1 ? 0.55 : w.day === 2 ? 0.8 : 1; return this.kind === 1 ? 1.45 : this.kind === 2 ? 0.45 * d1 : this.kind === 4 ? 0.7 * d1 : d1; },
  tick(w) {
    const t = w.time, on = !w.dim && !game.isDemo && w.isNight(), k = on ? (this.force !== null ? this.force : nightKind(w.seed, w.day)) : 0;
    this.kind = k; this.amt = clamp(this.amt + (on ? 0.006 : -0.012), 0, 1);
    if (k && this.said !== w.day && t < 21000 && game.state === 'playing' && !player.dead) {
      this.said = w.day; ui.dayBanner(NIGHT_NAMES[k]); ui.toast(NIGHT_TIPS[k], 6); sfx(k === 1 ? 'redmoon' : k === 2 ? 'aurora' : k === 3 ? 'treasure' : 'aurora', k === 1 ? 0.9 : 0.7);
    }
    if (!k || game.state !== 'playing') return;
    if (k === 2 && w.tick % 80 === 0 && player.mode === 0 && !player.dead && player.hp < player.maxHp() && WX.open(w, player.x, player.y, player.z)) { player.hp = Math.min(player.maxHp(), player.hp + 1); fxPuff(player.x, player.y + 1, player.z, 4, 0.4, 1, 0.75, { glow: true, speed: 0.4, life: 1, size: 0.05, up: 0.8, grav: 0 }); }
    if (k === 3) {
      if (w.wx === 0 && Math.random() < 0.02) this.streak(Math.random() * 6.283, 150 + Math.random() * 120, 0.5 + Math.random() * 0.5);
      if (this.fell !== w.day && t > 14300 && player.mode === 0 && !player.dead && WX.open(w, player.x, player.y, player.z)) this.fall(w);   // 外に出ている人の近くに 1晩1つ
    }
    if (k === 4 && w.tick % 3 === 0) {
      const x = player.x + (Math.random() - 0.5) * 34, z = player.z + (Math.random() - 0.5) * 34, y = w.surfaceY(Math.floor(x), Math.floor(z));
      if (y > 0 && Math.abs(y - player.y) < 16) { const b = w.getBlock(Math.floor(x), y, Math.floor(z)); if (b === B.grass || b === B.water || SHAPE[b] === S_CROSS || ISLEAF[b]) fxPuff(x, y + 1.4 + Math.random() * 1.6, z, 1, 0.75, 1, 0.3, { glow: true, speed: 0.5, life: 3.2, size: 0.045, up: 0.12, grav: 0 }); }
    }
  },
  streak(a, d, life) { const s = 60 + Math.random() * 70, b = a + 1.2 + Math.random() * 0.8; this.streaks.push({ x: player.x + Math.cos(a) * d, y: player.y + 90 + Math.random() * 60, z: player.z + Math.sin(a) * d, vx: Math.cos(b) * s, vy: -s * 0.35, vz: Math.sin(b) * s, t: life, m: life, w: 0.35 }); },
  // 星が落ちる：ちょうどよく遠い 平らな所へ。落ちるまで 1.5秒
  fall(w) {
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * 6.283, d = 22 + Math.random() * 18, x = Math.floor(player.x + Math.cos(a) * d), z = Math.floor(player.z + Math.sin(a) * d); if (!w.isLoaded(x, z)) continue;
      const y = w.surfaceY(x, z), b = w.getBlock(x, y, z); if (y < 2 || Math.abs(y - player.y) > 14 || FLUID[b] || ISLEAF[b]) continue;
      this.fell = w.day; const T = 1.5, h = 70, dx = Math.cos(a + 1.3) * 60, dz = Math.sin(a + 1.3) * 60;
      this.streaks.push({ x: x + 0.5 - dx, y: y + 1 + h, z: z + 0.5 - dz, vx: dx / T, vy: -h / T, vz: dz / T, t: T, m: T, w: 0.7, land: [x, y + 1, z] }); sfx('starfall', 0.9); return;
    }
  },
  land(p) {
    const [x, y, z] = p, X = x + 0.5, Z = z + 0.5; game.shake = Math.max(game.shake, 0.35); R.flash = 0.5;
    fxPuff(X, y + 0.4, Z, 60, 0.7, 0.9, 1, { glow: true, speed: 9, life: 1.1, size: 0.12, up: 3, grav: 8 }); fxPuff(X, y + 0.3, Z, 24, 1, 0.8, 0.4, { glow: true, speed: 5, life: 1.4, size: 0.1, up: 2, grav: 6 });
    const L = [[I.kessho_kakera, 2 + rnd(3)], [I.glow_dust, 2 + rnd(3)], [I.gold_ingot, 1 + rnd(2)]]; if (Math.random() < 0.4) L.push([I.diamond, 1]);
    for (const [id, n] of L) if (id) spawnDrop(X, y + 0.4, Z, id, n, 0); spawnXp(X, y + 0.4, Z, 12);
    this.star = { x: X, y, z: Z, t: 3600 }; ui.toast('流れ星が 落ちた！ 光の柱の 下に 宝がある', 6);
  },
  frame(w, dt) {
    const k = this.kind; R.moonRed = k === 1 ? this.amt : Math.max(0, (R.moonRed || 0) - dt * 0.3); R.aurora = k === 2 ? this.amt : Math.max(0, (R.aurora || 0) - dt * 0.3); if (w.dim) { R.moonRed = R.aurora = 0; }
  },
  draw(w, cam, dt) {
    if (w.dim) { this.streaks.length = 0; return; }
    for (let i = this.streaks.length - 1; i >= 0; i--) {
      const s = this.streaks[i]; s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const a = Math.min(1, s.t / s.m * 2.5, 1), q = s.land ? 0.16 : 0.22, b = s.land ? 1.6 : 0.8 * a;
      for (let j = 0; j < 4; j++) { const u = j / 4 * q, v = (j + 1) / 4 * q, f = b * (1 - j / 4); WX.seg(cam, s.x - s.vx * v, s.y - s.vy * v, s.z - s.vz * v, s.x - s.vx * u, s.y - s.vy * u, s.z - s.vz * u, s.w * (1 - j * 0.22), 0.75 * f, 0.9 * f, f); }
      if (s.t <= 0) { this.streaks.splice(i, 1); if (s.land && game.state === 'playing') this.land(s.land); }
    }
    const S = this.star; if (S) {
      S.t -= dt * 20; if (S.t <= 0 || Math.hypot(player.x - S.x, player.z - S.z) < 2.2) { this.star = null; return; }
      const p = (0.5 + 0.12 * Math.sin(R.time * 2.2)) * Math.min(1, S.t / 200); for (let j = 0; j < 8; j++) { const f = p * (1 - j / 8) * 0.55; WX.seg(cam, S.x, S.y + j * 7, S.z, S.x, S.y + j * 7 + 7, S.z, 0.22, 0.5 * f, 0.85 * f, f); WX.seg(cam, S.x, S.y + j * 7, S.z, S.x, S.y + j * 7 + 7, S.z, 0.6, 0.16 * f, 0.3 * f, 0.4 * f); }
      if (Math.random() < dt * 10) fxPuff(S.x, S.y + 0.4, S.z, 1, 0.7, 0.9, 1, { glow: true, speed: 0.6, life: 1.6, size: 0.06, up: 1.6, grav: 0 });
    }
  }
};
