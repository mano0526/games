// ===== 10j_life.js : 小さな生き物（鳥・チョウ・トンボ・ホタル）と「みつめる」図鑑 =====
// 見た目だけの かざり：各自の端末だけで 動く（通信しない・当たらない・保存しない）。じっと 見つめると 図鑑に のる。
// [番号の名前, 名前, 種類, 色（体・羽・さし色）, いる所, いつ（1昼 2夜）, 大きさ, 手がかり]
const _LB = BIOME, LIFE = [
  ['suzume', 'コスズメ', 'bird', ['#8a5f3a', '#6b4526', '#efe2cc'], [_LB.PLAINS, _LB.FOREST, _LB.BIRCH, _LB.FLOWER, _LB.CHERRY, _LB.MEADOW], 1, 0.8, '草原や 森の 木のまわり'],
  ['aotori', 'アオジロ', 'bird', ['#3f74c8', '#2c559c', '#f4f6fa'], [_LB.TAIGA, _LB.SNOW, _LB.SNOW_TAIGA, _LB.OLD_TAIGA, _LB.MOUNTAIN, _LB.ICE, _LB.SNOW_PEAK], 1, 0.85, '寒い森や 雪の野原'],
  ['kamome', 'ナミドリ', 'bird', ['#f6f8fa', '#aab4c0', '#f0b03a'], [_LB.OCEAN, _LB.BEACH, _LB.DEEP, _LB.FROZEN], 1, 1.25, '海と 砂浜の 空'],
  ['akahane', 'アカハネ', 'bird', ['#d8402c', '#2f9a4c', '#f2c43a'], [_LB.JUNGLE, _LB.SAVANNA, _LB.BADLANDS, _LB.DESERT], 1, 1.05, '暑い 土地の 空'],
  ['shirasagi', 'ミズシロ', 'bird', ['#fbfcff', '#e4eaf2', '#3a3a40'], [_LB.SWAMP, _LB.RIVER], 1, 1.4, '川べりや 沼'],
  ['yorufuku', 'ヨフクロ', 'bird', ['#6d5842', '#4b3a2a', '#ffd95a'], [_LB.FOREST, _LB.DARK, _LB.TAIGA, _LB.OLD_TAIGA, _LB.BIRCH], 2, 1.3, '夜の 森'],
  ['shirochou', 'シロチョウ', 'chou', ['#3a3430', '#fbfbf4', '#d8dccb'], [_LB.PLAINS, _LB.FLOWER, _LB.BIRCH], 1, 1, '草原と 花畑'],
  ['kichou', 'ヒナタチョウ', 'chou', ['#3a3020', '#ffd640', '#f08a2a'], [_LB.FLOWER, _LB.SAVANNA, _LB.MEADOW], 1, 1, '花の 多い所'],
  ['aochou', 'アオスジ', 'chou', ['#15181c', '#38c4e0', '#16242c'], [_LB.FOREST, _LB.JUNGLE, _LB.DARK], 1, 1.25, '深い 森'],
  ['sakurachou', 'ハナビラチョウ', 'chou', ['#4a3038', '#ff9cc4', '#fff0f6'], [_LB.CHERRY], 1, 1, 'サクラの丘'],
  ['tonbo', 'ミズトンボ', 'tonbo', ['#2f8fd0', '#cfeefb', '#1c3a50'], [_LB.RIVER, _LB.SWAMP, _LB.MEADOW], 1, 1, '水べ'],
  ['hotaru', 'ホタル', 'hotaru', ['#2a241c', '#c8ff5a', '#c8ff5a'], [_LB.RIVER, _LB.SWAMP, _LB.FOREST, _LB.PLAINS, _LB.FLOWER, _LB.CHERRY], 2, 1, '晴れた夜の 草の上や 水べ'],
];
const LIFE_COL = LIFE.map(q => q[3].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)));
const LIFE_BY = []; LIFE.forEach((q, i) => { for (const b of q[4]) (LIFE_BY[b] || (LIFE_BY[b] = [])).push(i); });
const LIFEZ = {
  L: [], t: 0, w: null, look: 0, on: null, chirpT: 6,
  night(w) { return w.time > 13200 && w.time < 22800; },
  // その場所に いま いる種類
  kinds(w, x, z) { const L = LIFE_BY[w.biomeAt(x, z)] || [], q = this.night(w) ? 2 : 1; const wi = SEASON.winter(w); return w.wx ? [] : L.filter(i => (LIFE[i][5] & q) && !(wi && LIFE[i][2] !== 'bird')); },
  spawn(w) {
    const a = Math.random() * 6.283, r = 10 + Math.random() * 22, x = Math.floor(player.x + Math.cos(a) * r), z = Math.floor(player.z + Math.sin(a) * r); if (!w.isLoaded(x, z)) return;
    const K = this.kinds(w, x, z); if (!K.length) return; const i = K[rnd(K.length)], T = LIFE[i][2]; const y = w.surfaceY(x, z) + 1; if (Math.abs(y - player.y) > 30 || y > 120) return;
    const wet = FLUID[w.getBlock(x, y - 1, z)]; if (wet && T === 'chou') return;
    const n = T === 'bird' ? (i === 4 || i === 5 ? 1 : 2 + rnd(3)) : T === 'hotaru' ? 3 + rnd(4) : 1 + rnd(2);
    for (let k = 0; k < n && this.L.length < 34; k++) { const fly = T !== 'bird' || i === 2 || Math.random() < 0.35 || wet; this.L.push({ i, T, x: x + 0.5 + Math.random() * 3 - 1.5, y: y + (fly ? (T === 'bird' ? 7 + Math.random() * 6 : 0.5 + Math.random() * 1.6) : 0.02), z: z + 0.5 + Math.random() * 3 - 1.5, vx: 0, vy: 0, vz: 0, yaw: Math.random() * 6.28, fly, ph: Math.random() * 9, t: 1 + Math.random() * 5, hx: x + 0.5, hz: z + 0.5, hy: y, a: Math.random() * 6.28, s: 0 }); }
  },
  frame(w, dt) {
    if (this.w !== w) { this.w = w; this.L.length = 0; this.on = null; } if (w.dim) { this.L.length = 0; return; }
    if ((this.t -= dt) <= 0) { this.t = 0.5; if (this.L.length < [8, 16, 22][settings.particles]) this.spawn(w); }
    const nt = this.night(w); let best = null, bd = 0.965; const fx = player.ray[0], fy = player.ray[1], fz = player.ray[2], ey = player.eyeY();
    for (let k = this.L.length - 1; k >= 0; k--) {
      const e = this.L[k], q = LIFE[e.i], dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz); e.s = Math.min(1, e.s + dt * 2);
      if (d > 48 || !w.isLoaded(Math.floor(e.x), Math.floor(e.z)) || ((w.wx || !(q[5] & (nt ? 2 : 1))) && d > 14)) { this.L.splice(k, 1); continue; }
      e.ph += dt; e.t -= dt; if (e.T === 'bird') this.bird(w, e, dt, d, dx, dz); else this.bug(w, e, dt, d, dx, dz);
      const Dy = e.y + 0.15 - ey, D = Math.hypot(d, Dy); if (D < 18 && D > 0.4) { const c = (dx * fx + Dy * fy + dz * fz) / D, m = c - (D < 5 ? 0.03 : 0); if (c > (D < 5 ? 0.94 : bd)) { if (!best || m > best[1]) best = [e, m]; } }
    }
    this.gaze(best && best[0], dt);
    if ((this.chirpT -= dt) <= 0) { this.chirpT = 5 + Math.random() * 9; const B2 = this.L.filter(e => e.T === 'bird'); if (B2.length) { const e = B2[rnd(B2.length)]; audio.pit = 0.85 + (e.i % 5) * 0.09; sfxAt(e.i === 5 ? 'fukuro' : 'saezuri', e.x, e.y, e.z); audio.pit = 1; } }
  },
  // 鳥：地面や こずえで ついばむ ⇔ 輪をえがいて とぶ。人が 近づくと とび立つ（しゃがめば 近づける）
  bird(w, e, dt, d, dx, dz) {
    if (!e.fly) {
      const near = player.sneaking ? 2.2 : 5.5; if (d < near || e.t < -14) { e.fly = true; e.t = 6 + Math.random() * 10; e.a = Math.atan2(dz, dx); e.vy = 5; e.vx = dx / (d || 1) * 4; e.vz = dz / (d || 1) * 4; if (d < near) { sfxAt('habataki', e.x, e.y, e.z); fxPuff(e.x, e.y + 0.2, e.z, 3, ...LIFE_COL[e.i][0], { speed: 0.8, life: 0.8, size: 0.05, up: 0.4, grav: 1 }); } return; }
      if (Math.random() < dt * 0.9) { e.yaw += Math.random() * 2 - 1; e.vy = 1.7; } e.vy -= 14 * dt; const mv = e.vy > 0 ? 0.8 : 0; e.x -= Math.sin(e.yaw) * mv * dt; e.z -= Math.cos(e.yaw) * mv * dt; e.y += e.vy * dt; const gy = w.surfaceY(Math.floor(e.x), Math.floor(e.z)) + 1.02; if (e.y < gy) { if (gy - e.y > 1.4) { e.fly = true; e.t = 4; e.vy = 3; } e.y = gy; e.vy = 0; } return;
    }
    const land = e.t < 0 && e.i !== 2; if (land && e.gx === undefined) { const a = Math.random() * 6.28, r = 6 + Math.random() * 12; e.gx = e.x + Math.cos(a) * r; e.gz = e.z + Math.sin(a) * r; e.gy = w.surfaceY(Math.floor(e.gx), Math.floor(e.gz)) + 1.02; if (FLUID[w.getBlock(Math.floor(e.gx), Math.floor(e.gy) - 1, Math.floor(e.gz))] || Math.hypot(e.gx - player.x, e.gz - player.z) < 8) { e.gx = undefined; e.t = 2; } }
    let tx, ty, tz; if (e.gx !== undefined) { tx = e.gx; ty = e.gy; tz = e.gz; } else { e.a += dt * 0.42; const r = 9 + (e.ph % 3); tx = e.hx + Math.cos(e.a) * r; tz = e.hz + Math.sin(e.a) * r; ty = Math.max(e.hy, w.surfaceY(Math.floor(e.x), Math.floor(e.z)) + 1) + 8 + Math.sin(e.ph * 0.4) * 2; }
    const ax = tx - e.x, ay = ty - e.y, az = tz - e.z, l = Math.hypot(ax, ay, az) || 1, sp = 5.5, k = Math.min(1, dt * 2.2); e.vx += (ax / l * sp - e.vx) * k; e.vy += (ay / l * sp - e.vy) * k; e.vz += (az / l * sp - e.vz) * k; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.yaw = Math.atan2(-e.vx, -e.vz);
    if (e.gx !== undefined && l < 0.7) { e.x = tx; e.y = ty; e.z = tz; e.fly = false; e.gx = undefined; e.vx = e.vy = e.vz = 0; e.t = 0; }
  },
  bug(w, e, dt, d, dx, dz) {
    const sp = e.T === 'tonbo' ? 4.2 : e.T === 'hotaru' ? 0.55 : 1.5; if (e.t < 0) { e.t = e.T === 'tonbo' ? 0.6 + Math.random() * 1.4 : 0.8 + Math.random() * 1.8; const back = Math.hypot(e.x - e.hx, e.z - e.hz) > 7; e.a = back ? Math.atan2(e.hz - e.z, e.hx - e.x) : Math.random() * 6.28; if (d < 1.6 && !player.sneaking) e.a = Math.atan2(dz, dx); e.st = e.T === 'tonbo' && Math.random() < 0.45 ? 0 : 1; }
    const gy = w.surfaceY(Math.floor(e.x), Math.floor(e.z)) + 1, k = Math.min(1, dt * 3), v = sp * (e.st === 0 ? 0.05 : 1); e.vx += (Math.cos(e.a) * v - e.vx) * k; e.vz += (Math.sin(e.a) * v - e.vz) * k; const ty = gy + (e.T === 'hotaru' ? 0.9 : 0.75) + Math.sin(e.ph * (e.T === 'chou' ? 2.3 : 1.1)) * 0.5; e.vy += ((ty - e.y) * 2 - e.vy) * k; e.x += e.vx * dt; e.y += (e.vy + (e.T === 'chou' ? Math.sin(e.ph * 14) * 0.7 : 0)) * dt; e.z += e.vz * dt; if (e.st !== 0) e.yaw = Math.atan2(-e.vx, -e.vz);
  },
  // みつめる：まん中に 入れて 1.2秒。まだ のっていない物だけ
  gaze(e, dt) {
    if (player.mode === 1 || player.dead || !e || (player.life && player.life[LIFE[e.i][0]])) { this.on = null; this.look = 0; return; }
    if (!this.on || this.on.i !== e.i) this.look = 0; this.on = e; this.look += dt; if (this.look < 1.2) return;
    const q = LIFE[e.i], P2 = player.life || (player.life = {}); P2[q[0]] = 1; this.on = null; this.look = 0; const n = Object.keys(P2).length;
    ui.toast(q[1] + 'を 図鑑に かいた（' + n + '/' + LIFE.length + '）', 3.5); sfx('treasure', 0.55); fxPuff(e.x, e.y + 0.2, e.z, 16, 1, 0.9, 0.45, { glow: true, speed: 1.6, life: 0.9, size: 0.05, up: 0.8, grav: 1 }); spawnXp(player.x, player.y + 1.4, player.z, 4 + n); if (n >= 4) game.unlock('ikimono'); if (n >= LIFE.length) game.unlock('ikimono12');
  },
  draw(w, cam) {
    if (this.w !== w) return;
    for (const e of this.L) {
      const C = LIFE_COL[e.i], q = LIFE[e.i], x = e.x - cam.x, y = e.y - cam.y, z = e.z - cam.z; if (x * x + z * z > 2600) continue; const s = q[6] * e.s;
      if (e.T === 'hotaru') { const g = Math.max(0, Math.sin(e.ph * 1.5 + e.a)) ** 2; m4Translate(_mm, x, y, z); if (g > 0.03) { addColorBox(dynGlow, _mm, -0.035, -0.035, -0.035, 0.035, 0.035, 0.035, 0.75, 1, 0.3, g); addColorBox(dynGlow, _mm, -0.06, -0.06, -0.06, 0.06, 0.06, 0.06, 0.5, 0.9, 0.2, g * 0.16); } continue; }
      lightRGB(w.getLightRaw(Math.floor(e.x), Math.floor(e.y + 0.2), Math.floor(e.z)), _lcE); const L0 = _lcE[0], L1 = _lcE[1], L2 = _lcE[2], bx = (a, b, c, d, f, g, k, sh) => addColorBox(dynCol, _mm, a, b, c, d, f, g, C[k][0] * L0 * (sh || 1), C[k][1] * L1 * (sh || 1), C[k][2] * L2 * (sh || 1), 1);
      const base = (p) => { m4Translate(_mm, x, y, z); m4RotY(_mr, e.yaw); m4Mul(_mm, _mm, _mr); if (p) { m4RotX(_mr, p); m4Mul(_mm, _mm, _mr); } m4Scale(_mr, s, s, s); m4Mul(_mm, _mm, _mr); };
      const wing = (side, ang, ox, oy) => { base(e.pt || 0); m4Translate(_mr, side * ox, oy, 0); m4Mul(_mm, _mm, _mr); m4RotZ(_mr, side * ang); m4Mul(_mm, _mm, _mr); };
      if (e.T === 'bird') {
        const peck = !e.fly && Math.sin(e.ph * 1.3 + e.a) > 0.6 ? -0.7 * Math.abs(Math.sin(e.ph * 9)) : 0, big = e.i === 4, up = big ? 0.2 : 0.06; e.pt = e.fly ? clamp(e.vy * 0.06, -0.4, 0.5) : peck; base(e.pt);
        bx(-0.075, up, -0.14, 0.075, up + 0.14, 0.13, 0); bx(-0.06, up - 0.01, -0.13, 0.06, up + 0.05, 0.08, 2, 0.95); bx(-0.055, up + 0.1, -0.25, 0.055, up + (big ? 0.3 : 0.22), -0.12, 0, 1.05); addColorBox(dynCol, _mm, -0.02, up + (big ? 0.2 : 0.13), -0.33, 0.02, up + (big ? 0.24 : 0.17), -0.25, 0.95 * L0, 0.62 * L1, 0.18 * L2, 1);
        for (const sd of [-1, 1]) addColorBox(dynCol, _mm, sd * 0.057 - 0.004, up + (big ? 0.23 : 0.16), -0.215, sd * 0.057 + 0.004, up + (big ? 0.26 : 0.19), -0.185, 0.04, 0.04, 0.05, 1); bx(-0.05, up + 0.07, 0.12, 0.05, up + 0.11, 0.27, 1, 0.9);
        if (e.fly) { const gl2 = e.vy < 0.3 && Math.sin(e.ph * 0.9) > 0.1 ? 0.1 : Math.sin(e.ph * 17) * 0.85; for (const sd of [-1, 1]) { wing(sd, gl2, 0.07, up + 0.11); bx(Math.min(0, sd * 0.32), 0, -0.1, Math.max(0, sd * 0.32), 0.025, 0.09, 1); } }
        else { for (const sd of [-1, 1]) { bx(sd * 0.075 - (sd < 0 ? 0.02 : 0), up + 0.02, -0.1, sd * 0.075 + (sd > 0 ? 0.02 : 0), up + 0.13, 0.15, 1); addColorBox(dynCol, _mm, sd * 0.035 - 0.008, 0, -0.01, sd * 0.035 + 0.008, up + 0.01, 0.01, 0.5 * L0, 0.36 * L1, 0.2 * L2, 1); } }
      } else if (e.T === 'chou') {
        e.pt = 0.25; base(e.pt); bx(-0.012, -0.012, -0.07, 0.012, 0.012, 0.07, 0); const a = 0.25 + Math.abs(Math.sin(e.ph * 11)) * 1.1; for (const sd of [-1, 1]) { wing(sd, a, 0.01, 0.005); bx(Math.min(0, sd * 0.14), 0, -0.1, Math.max(0, sd * 0.14), 0.008, 0.01, 1); bx(Math.min(0, sd * 0.1), 0, 0.01, Math.max(0, sd * 0.1), 0.008, 0.085, 1, 0.92); bx(Math.min(sd * 0.1, sd * 0.145), 0.001, -0.1, Math.max(sd * 0.1, sd * 0.145), 0.01, -0.05, 2); }
      } else { e.pt = 0; base(0); bx(-0.013, -0.013, -0.02, 0.013, 0.013, 0.2, 0); bx(-0.025, -0.02, -0.08, 0.025, 0.025, -0.02, 2); const a = Math.sin(e.ph * 60) * 0.25; for (const sd of [-1, 1]) for (const c of [-0.03, 0.03]) { wing(sd, a * (c > 0 ? 1 : -1), 0.01, 0.015); bx(Math.min(0, sd * 0.17), 0, c - 0.018, Math.max(0, sd * 0.17), 0.005, c + 0.018, 1); } }
    }
    if (this.on && this.look > 0.1) {   // みつめている物の まわりに のびる 輪
      const e = this.on, x = e.x - cam.x, y = e.y + 0.15 - cam.y, z = e.z - cam.z, n = Math.floor(this.look / 1.2 * 16), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw), r = 0.3 + Math.hypot(x, z) * 0.02;
      for (let i = 0; i < n; i++) { const a = i / 16 * 6.283, c = Math.sin(a) * r; m4Translate(_mm, x + rx * c, y + Math.cos(a) * r, z + rz * c); const g = 0.012 + Math.hypot(x, z) * 0.0016; addColorBox(dynGlow, _mm, -g, -g, -g, g, g, g, 1, 0.85, 0.35, 0.9); }
    }
  },
  dex(box) {
    let n = 0; box.innerHTML = ''; const g = document.createElement('div'); g.className = 'dex'; const P2 = player.life || {};
    for (const q of LIFE) { const o = P2[q[0]], d = document.createElement('div'); d.className = 'dexc' + (o ? '' : ' no'); if (o) n++; d.innerHTML = '<i style="background-image:url(' + this.pic(q) + ')"></i><strong>' + (o ? esc(q[1]) : '？？？') + '</strong><span class="dim">' + esc(q[7]) + '</span>'; g.appendChild(d); }
    box.appendChild(g); $('notesHead').textContent = LIFE.length + '種類中 ' + n + '種類。見つけたら じっと 見つめよう（しゃがむと にげにくい）';
  },
  pic(q) {   // 図鑑の絵（16×16）
    if (this['_p' + q[0]]) return this['_p' + q[0]]; const S = {
      bird: ['', '', '....bbb.........', '...bbkbb........', '.yybbbbb........', '...cbbbbb.......', '...ccbbwwww.....', '...cccbbwwwww...', '...ccccbbwwwwww.', '....ccccbbbwwww.', '.....cccccbb.www', '......yccc....ww', '......y.y.......', '.....yy.yy......', '', ''],
      chou: ['', '....k......k....', '.....k....k.....', '.www..k..k..www.', 'wwwcw..kk..wcwww', 'wccwww.kk.wwwccw', 'wwcwwwwkkwwwwcww', '.wwwwwwkkwwwwww.', '..wwwwwkkwwwww..', '...wcwwkkwwcw...', '..wwwwwkkwwwww..', '..wcww.kk.wwcw..', '...ww..kk..ww...', '.......kk.......', '', ''],
      tonbo: ['', '......cccc......', '......ckkc......', '.wwww..bb..wwww.', 'wwwwwwwbbwwwwwww', '.wwwww.bb.wwwww.', '..wwwwwbbwwwww..', '.wwww..bb..wwww.', '.......bb.......', '.......bb.......', '.......bb.......', '.......bb.......', '.......bb.......', '.......bb.......', '.......cc.......', ''],
      hotaru: ['', '......k..k......', '.......kk.......', '......rrrr......', '.....rrrrrr.....', '.....kkkkkk.....', '....kkkkkkkk....', '....kkbkkbkk....', '....kkbkkbkk....', '....kkbkkbkk....', '.....kkkkkk.....', '....gwwwwwwg....', '...ggwwwwwwgg...', '....ggwwwwgg....', '......gggg......', ''] }[q[2]];
    const cv = document.createElement('canvas'); cv.width = cv.height = 16; const c = cv.getContext('2d'), M = { b: q[3][0], w: q[3][1], c: q[3][2], k: '#15120f', y: '#e8a030', r: '#c8483a', g: '#f0ffb0' }; if (q[2] === 'hotaru') M.b = '#54483a';
    S.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (M[r[x]]) { c.fillStyle = M[r[x]]; c.fillRect(x, y, 1, 1); } }); return (this['_p' + q[0]] = cv.toDataURL());
  },
};
