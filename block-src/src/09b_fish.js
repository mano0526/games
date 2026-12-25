// ===== 09b_fish.js : 釣り =====
// なげる → 魚の影が 近づく → ウキが しずんだら 押す（あわせ）→ 引き合い：おして 引く・あばれたら ゆるめる。
// 引き合いの ねらい（リスクとリターン）：あばれている間に 引くと 早く寄るが、糸の はりが すぐ いっぱいになって 切れる。
// 魚の表：[持ち物, 場所（s 海／f 川・湖・池／c 洞窟の水）, いつ（0 いつでも／1 昼／2 夜／3 とくべつな夜）, 出やすさ, 引きの強さ 1〜5, 小さい cm, 大きい cm, 経験値, 手がかり, 寒い所だけ]
const FISH = [
  [I.aji, 's', 0, 34, 1, 15, 40, 1, '海で いつでも'],
  [I.saba, 's', 0, 26, 2, 25, 50, 2, '海で いつでも'],
  [I.tai, 's', 1, 13, 3, 30, 90, 4, '海で 昼'],
  [I.katsuo, 's', 1, 9, 4, 45, 100, 5, '海で 昼。引きが強い'],
  [I.fugu, 's', 2, 12, 2, 15, 45, 3, '海で 夜。生で食べると…'],
  [I.maguro, 's', 0, 3.5, 5, 100, 290, 12, '海の ぬし。めったに かからない'],
  [I.funa, 'f', 0, 34, 1, 10, 35, 1, '川や湖で いつでも'],
  [I.ayu, 'f', 1, 20, 2, 12, 30, 2, '川や湖で 昼'],
  [I.koi, 'f', 0, 11, 3, 40, 100, 4, '川や湖で いつでも。力もち'],
  [I.namazu, 'f', 2, 16, 4, 35, 80, 5, '川や湖で 夜'],
  [I.iwana, 'f', 0, 24, 2, 18, 60, 3, '寒い所の 川や湖で', 1],
  [I.medaka, 'c', 0, 30, 1, 3, 6, 4, '洞窟の 地下の水で 光る'],
  [I.tsukiuo, 'sf', 2, 3, 4, 40, 120, 10, '夜の水べに、ごくまれに'],
  [I.nijiuo, 'sf', 3, 12, 3, 30, 77, 10, '赤い月・オーロラ・流れ星・ほたるの夜だけ']
];
const HAND_FOV = 70;   // 手の絵を描く時の 見える広さ（07_render・07b_gfx と同じ）
const FISH_BY = {}; for (const f of FISH) FISH_BY[f[0]] = f;
const fishing = {
  on: false, ph: '', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, got: null, p: 0, T: 0, run: false, runT: 0, pull: 0, cx: 0, cz: 0, open: 0, seen: 0, sa: 0,
  // 使うボタンを 押した瞬間
  press(world) {
    if (!this.on) { this.cast(world); return; }
    if (this.ph === 'bite') { this.hook(); return; }
    if (this.ph === 'fight') { this.pull = Math.max(this.pull, 0.3); return; }   // 画面を たたいて 引く時（1回で 0.3秒）
    if (this.ph === 'fly' && this.t < 0.25) return;
    this.end(); sfx('reel', 0.5); player.swing();
  },
  cast() {
    const r = player.ray; this.on = true; this.ph = 'fly'; this.t = 0; this.pull = 0; this.p = 0; this.T = 0; this.got = null;
    this.x = player.x + r[0] * 0.6; this.y = player.eyeY() + r[1] * 0.6; this.z = player.z + r[2] * 0.6;
    this.vx = r[0] * 13 + player.vx * 0.5; this.vy = r[1] * 13 + 3.4; this.vz = r[2] * 13 + player.vz * 0.5; player.swing(); sfx('cast', 0.6);
  },
  end() { this.on = false; this.ph = ''; ui.fishHud(null); },
  // その水で つれる物を きめる
  place(world) {
    const x = Math.floor(this.x), y = Math.floor(this.y), z = Math.floor(this.z), b = world.biomeAt(x, z);
    if (y < SEA - 4 && (world.getLightRaw(x, y + 1, z) >> 4) < 4) return 'c';
    return b === BIOME.OCEAN || b === BIOME.DEEP || b === BIOME.FROZEN || b === BIOME.BEACH ? 's' : 'f';
  },
  choose(world, rnd1) {
    const R1 = rnd1 || Math.random, pl = this.place(world), x = Math.floor(this.x), z = Math.floor(this.z), night = world.time > 12500 && world.time < 23200, nk = night && !world.dim ? NIGHT.kind : 0, cold = WX_COLD[world.biomeAt(x, z)] === 1, q = R1();
    if (this.open >= 14) {   // せまい水たまりでは 宝は つれない
      if (q < 0.09) { const L = [[I.jade, 2], [I.gold_ingot, 2], [I.iron_ingot, 3], [I.glow_dust, 4], [I.bow, 1], [I.shield, 1], [I.kessho_kakera, 3], [I.diamond, 1], [I.saddle, 1], [I.takara_map, 1], [I.takara_map, 1]]; const v = L[Math.floor(R1() * L.length)]; return { id: v[0], n: v[1], pw: 3, xp: 6, kind: 'tr' }; }
      if (q < 0.16) { const L = [[I.nagagutsu, 1], [I.stick, 2], [I.string, 2], [I.glass_bottle, 1], [I.hone, 2]]; const v = L[Math.floor(R1() * L.length)]; return { id: v[0], n: v[1], pw: 1, xp: 1, kind: 'ju' }; }
    }
    let sum = 0; const C = [];
    for (const f of FISH) {
      if (f[1].indexOf(pl) < 0 || (f[9] && !cold) || (f[2] === 1 && night) || (f[2] === 2 && !night) || (f[2] === 3 && !nk)) continue;
      const w = this.open < 14 && f[4] > 2 ? 0 : f[3]; if (w) { sum += w; C.push([f, w]); }
    }
    let v = R1() * sum, f = C[0][0]; for (const c of C) { v -= c[1]; if (v <= 0) { f = c[0]; break; } }
    const k = Math.pow(R1(), 1.7), cm = f[5] + (f[6] - f[5]) * k;   // 大きいほど めずらしい
    return { id: f[0], n: 1, pw: f[4], xp: f[7] + Math.round(k * 3), cm: Math.round(cm * 10) / 10, k, kind: 'fish' };
  },
  hook() {
    this.ph = 'fight'; this.t = 0; this.p = 0.28; this.T = 0.1; this.run = false; this.runT = 0.7; this.cx = this.x; this.cz = this.z; this.pull = 0.25; player.swing();
    sfx('hooked', 0.8); game.hitStop(0.05); game.shake = Math.max(game.shake, 0.14); this.splash(16, 3);
    if ((player.stats.casts = (player.stats.casts | 0) + 1) <= 3) ui.toast(touchSt.touchUsed ? 'たたいて 引く。あばれたら 手を はなす！' : 'おして 引く。あばれたら 手を はなす！', 4);
  },
  lose(msg, wear) { this.end(); ui.toast(msg, 3); if (wear) player.wearHeld(wear); },
  splash(n, sp) { fxPuff(this.x, this.wy + 0.05, this.z, n, 0.75, 0.88, 1, { speed: sp, life: 0.5, size: 0.05, up: sp * 0.8, grav: 9, spread: 0.25 }); },
  wait0() { const rain = game.world.wx > 0; this.wait = (4 + Math.random() * 7) * (rain ? 0.65 : 1) * NAKA.fishK(this) * (this.open < 14 ? 1.6 : 1); this.got = null; this.t = 0; this.ph = 'wait'; },
  step(world, dt, held) {
    if (!this.on) return;
    const h = player.held(), d = Math.hypot(this.x - player.x, this.y - player.y, this.z - player.z);
    if (!h || h.id !== I.rod || player.dead || player.ride && player.ride.t === 'horse' || game.inBed || d > 34) { this.end(); return; }
    this.t += dt;
    if (this.ph === 'fly') {
      const n = Math.max(1, Math.ceil(dt / 0.02));
      for (let i = 0; i < n; i++) {
        const q = dt / n; this.vy -= 17 * q; this.x += this.vx * q; this.y += this.vy * q; this.z += this.vz * q;
        const X = Math.floor(this.x), Y = Math.floor(this.y), Z = Math.floor(this.z), id = world.getBlock(X, Y, Z);
        if (FLUID[id] === 1) {
          let y = Y; while (FLUID[world.getBlock(X, y + 1, Z)] === 1 && y < Y + 3) y++;
          this.y = y + 0.86; this.wy = y + 0.88; this.vx = this.vy = this.vz = 0; this.open = 0;
          for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) if (FLUID[world.getBlock(X + a, y, Z + c)] === 1) this.open++;
          this.splash(8, 1.8); sfxAt('plop', this.x, this.y, this.z); this.wait0(); return;
        }
        if (SOLID[id]) { this.x -= this.vx * q; this.y -= this.vy * q; this.z -= this.vz * q; this.ph = 'ground'; this.wy = this.y; this.vx = this.vy = this.vz = 0; ui.toast('水に むけて なげよう', 2.5); return; }
        if (this.y < 0 || FLUID[id] === 2) { this.lose('糸が もえてしまった', 2); return; }
      }
      return;
    }
    if (this.ph === 'ground') return;
    if (FLUID[world.getBlock(Math.floor(this.x), Math.floor(this.wy - 0.3), Math.floor(this.z))] !== 1 && this.ph !== 'fight') { this.end(); return; }
    if (this.ph === 'wait') {
      this.y = this.wy + Math.sin(R.time * 2.4) * 0.025;
      if (!this.got && this.wait - this.t < 2.4) { this.got = this.choose(world); this.sa = Math.random() * 6.28; }   // 影が 見えはじめる（影の大きさ＝引きの強さ）
      if (this.got && this.t > this.wait) { this.ph = 'bite'; this.t = 0; this.splash(12, 2.4); sfx('bite', 0.9); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { } }
      return;
    }
    if (this.ph === 'bite') {
      this.y = this.wy - 0.28 + Math.sin(this.t * 34) * 0.05;
      const win = game.diff <= 1 ? 1.5 : 1.05; ui.fishHud({ bite: 1 });
      if (this.t > win) { ui.fishHud(null); ui.toast('にげられた… しずんだら すぐ 押そう', 2.5); this.wait0(); }
      return;
    }
    if (this.ph === 'fight') {
      const g = this.got, pw = g.pw, ez = game.diff <= 1 ? 0.72 : 1; this.pull = Math.max(0, this.pull - dt); const reel = held || this.pull > 0;
      this.runT -= dt; if (this.runT <= 0) { this.run = !this.run; this.runT = this.run ? 0.45 + Math.random() * 0.25 + pw * 0.09 : 0.95 + Math.random() * 0.8 - pw * 0.07; if (this.run) { sfx('thrash', 0.6); this.splash(10, 3); } }
      if (reel) { this.p += dt * (0.44 - 0.042 * pw) * (this.run ? 1.6 : 1); this.T += dt * (this.run ? 0.95 + 0.17 * pw : 0.22 + 0.02 * pw) * ez; }
      else { this.p -= dt * (this.run ? 0.07 + 0.026 * pw : 0.03); this.T -= dt * 1.25; }
      this.T = Math.max(0, this.T);
      if ((this.sndT = (this.sndT || 0) - dt) <= 0 && reel) { this.sndT = 0.11; audio.pit = 0.8 + this.T * 0.9; sfx('reel', 0.35); audio.pit = 1; }
      const a = R.time * (this.run ? 7 : 2.2), w = this.run ? 0.55 : 0.2, k = clamp(this.p, 0, 1) * 0.8;
      const nx = this.cx + (player.x - this.cx) * k + Math.cos(a) * w, nz = this.cz + (player.z - this.cz) * k + Math.sin(a * 0.8) * w;
      this.x = nx; this.z = nz; this.y = this.wy - 0.12 + Math.sin(R.time * 21) * 0.05; if (this.run && Math.random() < dt * 16) this.splash(3, 2.2);
      if (this.T > 0.75) game.shake = Math.max(game.shake, 0.03 + (this.T - 0.75) * 0.12);
      ui.fishHud({ p: this.p, T: this.T, run: this.run, reel });
      if (this.T >= 1) { sfx('snap', 0.9); game.shake = Math.max(game.shake, 0.2); this.lose('糸が 切れた！ あばれている間は ゆるめよう', 3); }
      else if (this.p <= 0) { sfx('plop', 0.7); this.lose('はりから はずれて にげられた', 1); }
      else if (this.p >= 1) this.land(g);
    }
  },
  land(g) {
    this.splash(26, 4); this.end(); player.wearHeld(1); sfx(g.kind === 'ju' ? 'pop' : 'catch', 0.9); game.hitStop(0.07); game.shake = Math.max(game.shake, 0.16); player.swing();
    const left = player.give(g.id, g.n, 0); if (left) spawnDrop(player.x, player.y + 1, player.z, g.id, left, 0);
    player.addXp(g.xp); let nw = false, best = false;
    if (g.kind === 'fish') { const o = player.fish[g.id]; nw = !o; best = !!o && g.cm > o[1]; player.fish[g.id] = [(o ? o[0] : 0) + 1, Math.max(o ? o[1] : 0, g.cm)]; }
    ui.fishCard(g, nw, best); player.stat('fish', g.id);
  },
  // ウキ・糸・魚の影
  draw(cam) {
    if (this.on) {
      const r = player.ray, sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
      let tx, ty, tz; if (settings.view) { const q = _self.tip || [player.x, player.y + 1.7, player.z]; tx = q[0]; ty = q[1]; tz = q[2]; } else {   // 竿先（手の絵の場所）を 世界の場所に なおす。手の絵は 見える広さ（視野）が ちがうので 横と上を 合わせる
        const q = player.rodTip || [0.5, 0.3, -2], k = Math.tan(cam.fov * Math.PI / 360) / Math.tan(HAND_FOV * Math.PI / 360), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch), a = q[0] * k, b = q[1] * k, d = -q[2], u = b * cp + d * sp, v = d * cp - b * sp;
        tx = cam.x + cy * a - sy * v; ty = cam.y + u; tz = cam.z - sy * a - cy * v;
      }
      this.drawAt(cam, tx, ty, tz, this.x, this.y, this.z, this.ph === 'fight' ? 0.05 : this.ph === 'fly' ? 0.2 : 0.7);
      if (this.got && (this.ph === 'wait' || this.ph === 'bite') && this.wy) {   // 魚の影が ぐるりと 近づく
        const q = this.ph === 'bite' ? 0 : clamp((this.wait - this.t) / 2.4, 0, 1), a = this.sa + q * 4, L = 0.16 + this.got.pw * 0.085, x = this.x + Math.cos(a) * q * 3, z = this.z + Math.sin(a) * q * 3;
        m4Translate(_mm, x - cam.x, this.wy + 0.012 - cam.y, z - cam.z); m4RotY(_mr, -a); m4Mul(_mm, _mm, _mr); addColorBox(dynCol, _mm, -L * 0.28, -0.004, -L, L * 0.28, 0.004, L * 0.6, 0.02, 0.07, 0.13, 0.5); addColorBox(dynCol, _mm, -L * 0.4, -0.004, L * 0.75, L * 0.4, 0.004, L * 1.05, 0.02, 0.07, 0.13, 0.5);
      }
    }
    if (net.on) for (const p of net.peers.values()) if (p.bob && !p.dead && p.dim === game.world.dim && net.fresh(p)) { const q = p.tip || [p.x, p.y + 1.7, p.z]; this.drawAt(cam, q[0], q[1], q[2], p.bob[0], p.bob[1], p.bob[2], 0.5); }
  },
  drawAt(cam, tx, ty, tz, x, y, z, sag) {
    lightRGB(game.world.getLightRaw(Math.floor(x), Math.floor(y + 0.5), Math.floor(z)), _lcE); const l = Math.max(0.25, _lcE[0]), s = 0.075;
    m4Translate(_mm, x - cam.x, y - cam.y, z - cam.z); addColorBox(dynCol, _mm, -s, -0.02, -s, s, s * 1.5, s, 0.92 * l, 0.16 * l, 0.12 * l, 1); addColorBox(dynCol, _mm, -s, -s * 1.3, -s, s, -0.02, s, 0.96 * l, 0.95 * l, 0.9 * l, 1); addColorBox(dynCol, _mm, -0.014, s * 1.5, -0.014, 0.014, 0.2, 0.014, 0.9 * l, 0.85 * l, 0.3 * l, 1);
    let ox = tx, oy = ty, oz = tz; for (let i = 1; i <= 12; i++) { const k = i / 12, a = tx + (x - tx) * k, b = ty + (y + 0.18 - ty) * k - Math.sin(k * Math.PI) * sag, c = tz + (z - tz) * k; dynLine.v(ox - cam.x, oy - cam.y, oz - cam.z, 0, 0, 0, 0.88 * l, 0.9 * l, 0.92 * l, 0.8); dynLine.v(a - cam.x, b - cam.y, c - cam.z, 0, 0, 0, 0.88 * l, 0.9 * l, 0.92 * l, 0.8); ox = a; oy = b; oz = c; }
  }
};
