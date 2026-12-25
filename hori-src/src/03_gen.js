// ===== 世界づくり =====
const WW = 1400, WH = 480, DEEP = 372;
const B = { sea: 0, meadow: 1, forest: 2, maple: 3, desert: 4, snow: 5 };
const BN = ['海辺', '草原', 'ふかい森', 'もみじの丘', '砂漠', '雪の山'];
function* genWorld(seed) {
  const R = mulberry(seed), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rp = a => a[Math.floor(R() * a.length)];
  const N = WW * WH, t = new Uint8Array(N), w = new Uint8Array(N), liq = new Uint8Array(N), lt = new Uint8Array(N), deco = new Uint8Array(N);
  const bio = new Uint8Array(WW), surf = new Int16Array(WW), objs = [], trees = [];
  const at = (x, y) => y * WW + x, inb = (x, y) => x >= 0 && y >= 0 && x < WW && y < WH;
  // --- 地域のならび（毎回 左右が 入れかわる） ---
  const f1 = R() < .5, x1 = R() < .5;
  const segs = [[B.sea, 85], [x1 ? B.desert : B.snow, 265], [f1 ? B.forest : B.maple, 225], [B.meadow, 250], [f1 ? B.maple : B.forest, 225], [x1 ? B.snow : B.desert, 265], [B.sea, 85]];
  { let x = 0; segs.forEach(([b, n], i) => { for (let j = 0; j < n && x < WW; j++) bio[x++] = b; }); }
  // --- 地面の高さ：地域ごとに ちがう形 ---
  const prof = {
    [B.sea]: x => 158 + 6 * fbm(x * .03, 1, seed),
    [B.meadow]: x => 132 + 34 * (fbm(x * .017, 2, seed, 4) - .5) + 5 * (vnoise(x * .12, 7, seed) - .5),
    [B.forest]: x => { const a = fbm(x * .02, 3, seed, 3); return 126 + 58 * (a - .5) + 7 * (vnoise(x * .14, 5, seed) - .5); },
    [B.maple]: x => { const h = 122 + 74 * (fbm(x * .016, 4, seed, 3) - .5); const s = 7; const q = Math.floor(h / s), f = h / s - q; return (q + smooth((f - .32) / .36)) * s; }, // だんだんの丘
    [B.desert]: x => 134 + 26 * (fbm(x * .014, 5, seed, 2) - .5) - 9 * Math.pow(Math.abs(Math.sin(x * .045 + 3 * vnoise(x * .01, 3, seed))), .7),
    [B.snow]: x => { const r = 1 - Math.abs(2 * fbm(x * .013, 6, seed, 4) - 1); return 138 - 74 * Math.pow(r, 1.7) + 8 * (vnoise(x * .16, 2, seed) - .5); },
  };
  const segStart = []; { let x = 0; for (const [b, n] of segs) { segStart.push([b, x, x + n]); x += n; } }
  const hf = new Float32Array(WW);
  for (let x = 0; x < WW; x++) {
    let v = 0, ws = 0; for (const [b, a, z] of segStart) { const d = x < a ? a - x : x >= z ? x - z + 1 : 0; const k = Math.max(0, 1 - d / 26); if (k > 0) { const kk = smooth(k); v += prof[b](x) * kk; ws += kk; } }
    let h = v / ws; const ed = Math.min(x, WW - 1 - x); if (ed < 70) h = lerp(178, h, smooth((ed - 8) / 58)); hf[x] = clamp(h, 58, 180);
  }
  const SEA = 146, SX = Math.floor(WW / 2);
  // はじめの場所は 少しだけ なだらかに（大灯籠の 足もと）
  { const b = hf[SX]; for (let x = SX - 9; x <= SX + 9; x++) { const k = smooth((10 - Math.abs(x - SX)) / 6); hf[x] = lerp(hf[x], b, k); } }
  yield ['地面を ならべています', .08];
  const cliff = [0, .35, .8, .55, .2, .9];
  const dirtD = new Float32Array(WW); for (let x = 0; x < WW; x++) dirtD[x] = 26 + 16 * fbm(x * .03, 11, seed, 3);
  for (let x = 0; x < WW; x++) {
    const b = bio[x], h = hf[x], ck = Math.abs(x - SX) < 26 ? 0 : cliff[b] * smooth((Math.abs(x - SX) - 26) / 20);
    for (let y = 0; y < WH; y++) {
      const i = at(x, y); let d = y - h; if (d > -16 && d < 18 && ck > 0) d += ck * 20 * (fbm(x * .055, y * .085, seed + 40, 3) - .5) * smooth(1 - Math.abs(d) / 18);
      if (d < 0) continue;
      const bl = y - h < 8 ? b : bio[clamp(Math.round(x + 46 * (fbm(x * .02, y * .045, seed + 66, 3) - .5)), 0, WW - 1)], jag = 7 * (vnoise(x * .1, y * .1, seed + 9) - .5), depth = y - h;
      let k;
      if (y >= DEEP + 10 * (vnoise(x * .05, 1, seed + 8) - .5)) k = T.ash;
      else if (bl === B.desert && depth < 12 + jag) k = T.sand; else if (bl === B.desert && depth < 70 + jag * 3) k = T.sandstone;
      else if (bl === B.snow && depth < 9 + jag) k = T.snow; else if (bl === B.snow && depth < 105 + jag * 3) k = fbm(x * .05, y * .05, seed + 21, 3) > .56 ? T.snow : fbm(x * .035, y * .06, seed + 23, 3) > .47 ? T.ice : T.stone;
      else if (bl === B.sea && depth < 14 + jag) k = T.sand;
      else if (depth < dirtD[x] + jag) k = fbm(x * .07, y * .07, seed + 14, 3) > .66 ? T.stone : T.dirt;
      else { k = T.stone; const q = fbm(x * .055, y * .055, seed + 15, 3); if (q > .69 && y < 280) k = T.dirt; else if (q < .27 && y < 240) k = T.clay; }
      if (depth < dirtD[x] && k === T.dirt && fbm(x * .09, y * .09, seed + 55, 2) > .74) k = T.clay;
      t[i] = k;
      if (depth > 3) w[i] = y >= DEEP ? W.ash : bl === B.desert && depth < 75 ? W.sandstone : bl === B.snow && depth < 105 ? W.ice : depth < dirtD[x] + jag ? W.dirt : W.stone;
      if (depth > 48 && fbm(x * .022, y * .03, seed + 31, 3) > .55) w[i] = 0; // 奥が 見とおせる 大空洞
    }
  }
  // 宙に うかんだ 地面の きれはしを 消す
  { const seen = new Uint8Array(N), st = []; for (let x = 0; x < WW; x++) { const i = at(x, 230); if (t[i]) { seen[i] = 1; st.push(i); } }
    while (st.length) { const i = st.pop(), x = i % WW; for (const j of [x > 0 ? i - 1 : -1, x < WW - 1 ? i + 1 : -1, i - WW, i + WW]) if (j >= 0 && j < 235 * WW && !seen[j] && t[j]) { seen[j] = 1; st.push(j); } }
    for (let i = 0; i < 230 * WW; i++) if (t[i] && !seen[i]) t[i] = 0; }
  const topY = (x, y0 = 53) => { x = clamp(x, 0, WW - 1); for (let y = y0; y < WH; y++) if (TD[t[at(x, y)]].solid) return y; return WH - 1; };
  yield ['洞窟を 掘っています', .2];
  // --- 洞窟：3しゅるい（ひろい空洞・ほそい すきま・くねくね道） ---
  const carve = (cx, cy, r, sq = 1) => { const R2 = Math.ceil(r) + 1; for (let y = -R2; y <= R2; y++) for (let x = -R2; x <= R2; x++) { const X = Math.floor(cx + x), Y = Math.floor(cy + y); if (!inb(X, Y) || Y > WH - 6 || Y < 20) continue; const d = Math.hypot(x, y * sq) + 1.6 * (hash2(X, Y, seed) - .5); if (d < r) t[at(X, Y)] = 0; } };
  for (let x = 2; x < WW - 2; x++) for (let y = Math.floor(hf[x]) + 14; y < WH - 6; y++) {
    if (Math.abs(x - SX) < 14 && y < hf[x] + 30) continue; const dep = y - hf[x], k = clamp(dep / 120, 0, 1);
    const a = fbm(x * .028, y * .05, seed + 60, 4), b = Math.abs(fbm(x * .035, y * .04, seed + 70, 4) - .5), c = Math.abs(fbm(x * .06, y * .05, seed + 80, 3) - .5);
    if (a > lerp(.72, .625, k) || b < lerp(.006, .02, k) || (dep > 40 && c < .012)) t[at(x, y)] = 0;
    if (y > DEEP + 14 && y < WH - 34 && fbm(x * .02, y * .035, seed + 90, 3) > .565) t[at(x, y)] = 0;
  }
  const worm = (x, y, a, len, r, da) => { for (let i = 0; i < len; i++) { carve(x, y, r * (.7 + .6 * vnoise(i * .13, 3, seed + len + (r * 10 | 0))), 1.1); a += (R() - .5) * .55; a = lerp(a, da, .06); x += Math.cos(a) * 1.5; y += Math.sin(a) * 1.5; if (x < 6 || x > WW - 6 || y > WH - 12) break; } return [x, y]; };
  const mouths = [];
  // 地上の入口：はじめの場所の 右か左 すぐ近くに かならず 1つ
  const side = R() < .5 ? 1 : -1; const mx0 = SX + side * 25; mouths.push(mx0); worm(mx0, topY(mx0) - 1, side > 0 ? 1.0 : 2.1, 62, 2.6, side > 0 ? .75 : 2.4);
  for (let x = 120; x < WW - 120; x += ri(70, 120)) { if (Math.abs(x - SX) < 60) continue; mouths.push(x); worm(x, topY(x) - 1, 1.57 + (R() - .5), ri(50, 110), 2 + R() * 1.6, R() < .5 ? .7 : 2.4); }
  for (let i = 0; i < 70; i++) worm(ri(40, WW - 40), ri(190, WH - 40), R() * TAU, ri(40, 130), 1.7 + R() * 1.8, R() < .5 ? .15 : PI - .15);
  yield ['岩を ととのえています', .38];
  // ならす：ひとりぼっちの ブロックや 穴を なくす
  for (let p = 0; p < 2; p++) { const c = t.slice(); for (let y = 60; y < WH - 4; y++) for (let x = 2; x < WW - 2; x++) { const i = at(x, y); let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && c[i + a + b * WW]) n++; if (c[i] && n <= 2) t[i] = 0; else if (!c[i] && n >= 6 && y > hf[x] + 4) t[i] = y >= DEEP ? T.ash : bio[x] === B.desert && y < hf[x] + 70 ? T.sandstone : bio[x] === B.snow && y < hf[x] + 100 ? T.ice : y < hf[x] + dirtD[x] ? T.dirt : T.stone; } }
  yield ['鉱石を うめています', .46];
  // --- 鉱石：深いほど よいもの。洞窟の ふちに 顔を出しやすい ---
  const vein = (k, x, y, n) => { let c = 0, X = x, Y = y; for (let i = 0; i < n * 3 && c < n; i++) { if (inb(X, Y)) { const j = at(X, Y), d = TD[t[j]]; if (d.nat && !d.ore && d.solid && t[j] !== T.sand && t[j] !== T.snow) { t[j] = k; c++; } } X += ri(-1, 1); Y += ri(-1, 1); if (R() < .16) { X = x; Y = y; } } };
  const ores = [[T.coal, 330, 150, 330, 5, 11], [T.copper, 340, 142, 300, 5, 12], [T.iron, 290, 190, DEEP, 5, 11], [T.gold, 170, 250, WH - 40, 4, 9], [T.hiiro, 130, DEEP + 12, WH - 8, 4, 9]];
  for (const [k, n, y0, y1, a, b] of ores) for (let i = 0; i < n; i++) { let x = ri(10, WW - 10), y = y0 + Math.floor((y1 - y0) * R()); if (R() < .55) { for (let q = 0; q < 30; q++) { const X = x + ri(-12, 12), Y = clamp(y + ri(-10, 10), y0, y1); if (inb(X, Y) && t[at(X, Y)] && (!t[at(X + 1, Y)] || !t[at(X - 1, Y)] || !t[at(X, Y - 1)])) { x = X; y = Y; break; } } } if (y < hf[x] + 5) continue; vein(k, x, y, ri(a, b)); }
  // はじめの洞窟の まわりは 銅と 石炭を 多めに（最初の3分の ごほうび）
  for (let i = 0; i < 12; i++) { const x = mx0 + side * ri(0, 50), y = Math.floor(hf[clamp(x, 0, WW - 1)]) + ri(9, 48); vein(i % 3 ? T.copper : T.coal, x, y, ri(5, 9)); }
  // --- 特別な場所 ---
  yield ['ふしぎな場所を つくっています', .56];
  const chests = []; const addObj = (k, x, y, o) => { const O = Object.assign({ k, x, y }, o); objs.push(O); return O; };
  const occ = new Set(); const markOcc = (x, y, a, b) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) occ.add(at(x + i, y + j)); };
  const freeBox = (x, y, a, b) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { if (!inb(x + i, y + j)) return false; const q = at(x + i, y + j); if (t[q] || occ.has(q) || (liq[q] > 40)) return false; } return true; };
  const floor = (x, y, a) => { for (let i = 0; i < a; i++) { const d = TD[t[at(x + i, y)]]; if (!d.solid) return false; } return true; };
  const chest = (x, y, lv) => { if (!freeBox(x, y - 1, 2, 2) || !floor(x, y + 1, 2)) return null; const o = addObj('chest', x, y - 1, { nat: 1, lv, inv: null }); markOcc(x, y - 1, 2, 2); chests.push(o); return o; };
  // ひかりごけの洞
  const glades = []; for (let i = 0; i < 9; i++) { const x = ri(80, WW - 80), y = ri(225, 335); const rx = ri(16, 28), ry = ri(8, 13); glades.push([x, y]); for (let a = -rx - 6; a <= rx + 6; a++) for (let b = -ry - 6; b <= ry + 6; b++) { const X = x + a, Y = y + b; if (!inb(X, Y)) continue; const d = Math.hypot(a / rx, b / ry) + .5 * (fbm(X * .12, Y * .12, seed + 5, 2) - .5); const j = at(X, Y); if (d < 1) { t[j] = 0; w[j] = W.moss; } else if (d < 1.35) { if (t[j] === T.stone || t[j] === T.dirt || t[j] === T.clay) t[j] = T.moss; w[j] = W.moss; } } }
  // 水晶の空洞
  for (let i = 0; i < 11; i++) { const x = ri(60, WW - 60), y = ri(240, DEEP - 6), r = ri(5, 9); for (let a = -r - 3; a <= r + 3; a++) for (let b = -r - 3; b <= r + 3; b++) { const X = x + a, Y = y + b; if (!inb(X, Y)) continue; const d = Math.hypot(a, b * 1.15) + 1.5 * hash2(X, Y, 5); if (d < r) { t[at(X, Y)] = 0; w[at(X, Y)] = W.stone; } else if (d < r + 1.6) t[at(X, Y)] = hash2(X, Y, 8) < .55 ? T.crystal : T.obsidian; } }
  // クモの巣あな
  for (let i = 0; i < 8; i++) { const x = ri(60, WW - 60), y = ri(230, DEEP - 10); worm(x, y, R() * TAU, 26, 4, 0); for (let a = -20; a <= 20; a++) for (let b = -12; b <= 12; b++) { const X = x + a, Y = y + b; if (inb(X, Y) && !t[at(X, Y)] && fbm(X * .18, Y * .18, seed + 77, 2) > .58) { t[at(X, Y)] = T.web; } } }
  // 遺跡：地下に うまった 部屋
  const ruins = []; for (let i = 0; i < 34; i++) { const x = ri(50, WW - 70), y = ri(185, WH - 60), a = ri(13, 24), b = ri(7, 9), deep = y > DEEP - 12; if (Math.abs(x - SX) < 30 && y < 200) continue; if (ruins.some(r => Math.abs(r[0] - x) < 34 && Math.abs(r[1] - y) < 20)) continue; ruins.push([x, y]);
    const floors = ri(1, deep ? 3 : 2); for (let f = 0; f < floors; f++) { const Y0 = y + f * (b - 1); for (let X = 0; X < a; X++) for (let Y = 0; Y < b; Y++) { const j = at(x + X, Y0 + Y); if (!inb(x + X, Y0 + Y) || Y0 + Y > WH - 6) continue; const ed = X === 0 || X === a - 1 || Y === 0 || Y === b - 1; const bro = hash2(x + X, Y0 + Y, seed + 3); if (ed) { if (bro > .1) t[j] = T.ruin; else t[j] = 0; } else t[j] = 0; if (bro > .16) w[j] = W.ruin; liq[j] = 0; }
      const dx = ri(3, a - 6); if (f > 0) for (let q = 0; q < 3; q++) t[at(x + dx + q, Y0)] = T.platform; for (const X of [0, a - 1]) if (R() < .6) for (let q = 2; q <= 4; q++) t[at(x + X, Y0 + b - q)] = 0;
      const fy = Y0 + b - 2; if (R() < .75 || f === floors - 1) chest(x + ri(2, a - 5), fy, deep ? 4 : y > 280 ? 3 : 2); for (let q = 0; q < 5; q++) { const X = x + ri(1, a - 2); if (freeBox(X, fy, 1, 1) && floor(X, fy + 1, 1)) { addObj('pot', X, fy, { v: ri(0, 3) }); markOcc(X, fy, 1, 1); } }
      if (R() < .7) { const X = x + ri(2, a - 3); if (freeBox(X, Y0 + 3, 1, 1)) { addObj('torch', X, Y0 + 3); markOcc(X, Y0 + 3, 1, 1); } }
      if (R() < .4) { const X = x + ri(2, a - 5); if (freeBox(X, fy - 1, 3, 2) && floor(X, fy + 1, 3)) { addObj('table', X, fy - 1); markOcc(X, fy - 1, 3, 2); } } if (R() < .4) { const X = x + ri(2, a - 5); if (freeBox(X, fy - 2, 2, 3) && floor(X, fy + 1, 2)) { addObj('shelf', X, fy - 2); markOcc(X, fy - 2, 2, 3); } } } }
  // 砂漠の墓：地中の とがった塔
  { const [, a, z] = segStart.find(s => s[0] === B.desert); const x = Math.floor((a + z) / 2) + ri(-40, 40), y0 = topY(x) - 7, H = 34; for (let b = 0; b < H; b++) for (let c = -b; c <= b; c++) { const j = at(x + c, y0 + b); const inn = Math.abs(c) < b - 2 && b > H - 9 && b < H - 2; t[j] = inn ? 0 : T.sandstone; if (b > 2 && Math.abs(c) < b - 1) w[j] = W.sandstone; liq[j] = 0; } const s = R() < .5 ? 1 : -1; for (let i = 0; i < 25; i++) for (let q = 0; q < 4; q++) t[at(Math.round(x + s * (13 - i * .62)), y0 + 11 + i - q)] = 0; markOcc(x - 12, y0 + H - 9, 0, 0); chest(x - s * 9, y0 + H - 3, 5); chest(x - s * 14, y0 + H - 3, 2); for (let q = 0; q < 6; q++) { const X = x + ri(-18, 18); if (freeBox(X, y0 + H - 3, 1, 1) && floor(X, y0 + H - 2, 1)) { addObj('pot', X, y0 + H - 3, { v: ri(0, 3) }); markOcc(X, y0 + H - 3, 1, 1); } } }
  // 空の島
  const isles = []; for (let i = 0; i < 6; i++) { const x = [180, 400, 590, 830, 1060, 1230][i] + ri(-40, 40), y = ri(30, 41), rx = ri(14, 21); isles.push([x, y]); for (let a = -rx; a <= rx; a++) { const th = Math.sqrt(1 - (a / rx) ** 2); const top = y - Math.round(2.4 * vnoise(a * .2, i, seed)); for (let b = top; b < y + th * 8 + 2 * hash2(a, i, seed); b++) t[at(x + a, b)] = b < y + 3 * th ? T.dirt : T.cloud; if (th > .2 && t[at(x + a, top)] === T.dirt) t[at(x + a, top)] = T.grass; } for (let q = 0; q < 20; q++) { const X = x + ri(-6, 6), Y = topY(X, 20) - 1; if (chest(X, Y, 6)) break; } }
  yield ['水と 溶岩を ながしています', .7];
  // --- 水と溶岩：低い所に たまった形で 入れる ---
  const pool = (x, y, type, max) => { if (!inb(x, y) || t[at(x, y)] || liq[at(x, y)]) return 0; while (y < WH - 5 && !t[at(x, y + 1)]) y++; let lvl = y, tot = []; const seen = new Set();
    for (; lvl > y - 9; lvl--) { const st = [at(x, lvl)], add = []; let ok = true; if (t[at(x, lvl)]) break; const loc = new Set(); while (st.length) { const i = st.pop(); if (seen.has(i) || loc.has(i)) continue; const X = i % WW; if (X < 2 || X > WW - 3 || liq[i]) { ok = false; break; } loc.add(i); add.push(i); if (tot.length + add.length > max) { ok = false; break; } if (!t[i - 1]) st.push(i - 1); if (!t[i + 1]) st.push(i + 1); if (i + WW < N && !t[i + WW]) st.push(i + WW); } if (!ok) break; for (const i of add) { seen.add(i); tot.push(i); } }
    if (tot.length < 6) return 0; for (const i of tot) { liq[i] = 255; lt[i] = type; } return tot.length; };
  for (let i = 0; i < 420; i++) { const x = ri(20, WW - 20), y = ri(Math.floor(hf[x]) + 16, DEEP - 25); if (w[at(x, y)] === W.moss && R() < .85) continue; pool(x, y, 0, ri(40, 420)); }
  for (let i = 0; i < 300; i++) { const x = ri(20, WW - 20), y = ri(DEEP + 4, WH - 10); pool(x, y, 1, ri(60, 700)); }
  for (let i = 0; i < 26; i++) pool(ri(20, WW - 20), ri(DEEP - 50, DEEP), 1, 90);
  for (let x = 2; x < WW - 2; x++) for (let y = WH - 22; y < WH - 5; y++) { const i = at(x, y); if (!t[i] && !liq[i]) { liq[i] = 255; lt[i] = 1; } }
  for (let x = 0; x < WW; x++) if (bio[x] === B.sea || x < 130 || x > WW - 130) for (let y = SEA; y < WH; y++) { const i = at(x, y); if (t[i]) break; liq[i] = 255; lt[i] = 0; }
  // 地上の池
  for (let i = 0; i < 30; i++) { const x = ri(150, WW - 150); if (Math.abs(x - SX) < 45 || bio[x] === B.desert && i % 3) continue; const r = ri(6, 12); let lo = 0, hi = 999; for (let a = -r - 1; a <= r + 1; a++) { lo = Math.max(lo, topY(x + a)); hi = Math.min(hi, topY(x + a)); } if (lo - hi > 5 || lo > hf[x] + 6) continue; for (let a = -r; a <= r; a++) { const dp = Math.round(Math.sqrt(1 - (a / r) ** 2) * r * .5); for (let y = topY(x + a); y < lo + dp; y++) { t[at(x + a, y)] = 0; w[at(x + a, y)] = 0; if (y >= lo) { liq[at(x + a, y)] = 255; lt[at(x + a, y)] = 0; } } } for (let a = -r - 1; a <= r + 1; a++) for (let y = lo; y < lo + r; y++) { const j = at(x + a, y); if (liq[j]) for (const q of [j - 1, j + 1, j + WW]) if (!t[q] && !liq[q]) t[q] = T.dirt; } }
  for (let x = 0; x < WW; x++) for (let y = WH - 5; y < WH; y++) { t[at(x, y)] = T.bedrock; liq[at(x, y)] = 0; }
  yield ['草木を 育てています', .82];
  // --- 草・木・花 ---
  const gk = b => b === B.forest ? T.fgrass : b === B.maple ? T.mgrass : T.grass;
  for (let x = 1; x < WW - 1; x++) for (let y = 20; y < hf[x] + 22 && y < WH; y++) { const i = at(x, y); if (t[i] === T.dirt && w[i] === 0 || t[i] === T.dirt && y < hf[x] + 7) { let op = false; for (const j of [i - 1, i + 1, i - WW, i + WW, i - WW - 1, i - WW + 1]) if (!t[j] && !w[j]) op = true; if (op) t[i] = y < 56 ? T.grass : gk(bio[x]); } }
  for (let x = 0; x < WW; x++) surf[x] = Math.round(hf[x]);
  // 大灯籠
  const ay = Math.max(...[-2, -1, 0, 1, 2].map(d => topY(SX + d))); for (let d = -3; d <= 3; d++) { for (let y = ay - 9; y < ay; y++) { t[at(SX + d, y)] = 0; w[at(SX + d, y)] = 0; } for (let y = ay; y < ay + 3; y++) { t[at(SX + d, y)] = T.brick; } }
  addObj('altar', SX - 2, ay - 7); markOcc(SX - 4, ay - 8, 9, 8); const spawn = [SX - side * 4, topY(SX - side * 4) - 1];
  for (let x = SX - 12; x < SX + 12; x++) for (let y = 40; y < ay + 4; y++) liq[at(x, y)] = 0;
  // はじめの宝箱：入口の 中の 見える所
  { let ok = false; for (let d = 4; d < 46 && !ok; d++) for (let y = Math.floor(hf[mx0 + side * d]) - 4; y < hf[mx0 + side * d] + 40 && !ok; y++) if (chest(mx0 + side * d, y, 1)) ok = true; }
  let lastTree = -9; for (let x = 60; x < WW - 60; x++) { const b = bio[x], y = topY(x), g = t[at(x, y)]; if (y > SEA + 2 && b === B.sea || liq[at(x, y - 1)]) continue; if (Math.abs(x - SX) < 7) continue;
    const dens = { [B.meadow]: .16, [B.forest]: .52, [B.maple]: .3, [B.desert]: .1, [B.snow]: .2, [B.sea]: .1 }[b], gap = { [B.forest]: 3, [B.meadow]: 5, [B.maple]: 5, [B.desert]: 5, [B.snow]: 4, [B.sea]: 6 }[b];
    if (x - lastTree >= gap && R() < dens * (.4 + 1.2 * vnoise(x * .06, 4, seed)) && !occ.has(at(x, y - 1))) { const grassy = g === T.grass || g === T.fgrass || g === T.mgrass; let k = -1; if (b === B.desert && g === T.sand) k = 5; else if (b === B.snow && g === T.snow) k = 3; else if (b === B.sea && g === T.sand) k = 4; else if (grassy) k = b === B.forest ? (R() < .22 ? 1 : 0) : b === B.maple ? (R() < .15 ? 1 : 2) : R() < .3 ? 1 : 0; if (k >= 0) { let hh = k === 5 ? ri(3, 5) : k === 3 ? ri(8, 14) : k === 4 ? ri(7, 10) : b === B.forest ? ri(9, 15) : ri(6, 11); let ok = true; for (let q = 1; q < hh + 2; q++) if (t[at(x, y - q)]) ok = false; if (ok) { trees.push({ x, y, k, h: hh, v: ri(0, 2), hp: 100 }); lastTree = x; } } } }
  for (const [ix, iy] of isles) for (let q = 0; q < 6; q++) { const x = ix + ri(-10, 10), y = topY(x, 20); if (t[at(x, y)] === T.grass && !occ.has(at(x, y - 1)) && !trees.some(a => Math.abs(a.x - x) < 5)) trees.push({ x, y, k: 1, h: ri(5, 7), v: ri(0, 2), hp: 100 }); }
  const treeX = new Set(trees.map(a => a.x + ',' + a.y));
  for (let x = 2; x < WW - 2; x++) for (let y = 20; y < WH - 8; y++) { const i = at(x, y); if (t[i] || liq[i] || deco[i] || occ.has(i)) continue; const g = t[i + WW]; if (!g) { const u = t[i - WW]; if (u && y > surf[x] + 8) { const r = hash2(x, y, seed + 1); if (u === T.stone && r < .16) deco[i] = 20; else if (u === T.ice && r < .28) deco[i] = 21; else if (u === T.moss && r < .5) deco[i] = 22; else if (u === T.ash && r < .15) deco[i] = 23; else if (u === T.dirt && r < .2) deco[i] = 24; } else if (u && (u === T.fgrass || u === T.grass || u === T.mgrass) && hash2(x, y, 3) < .5) deco[i] = 24; continue; } if (treeX.has(x + ',' + (y + 1))) continue;
    const r = R(); if (g === T.grass) deco[i] = r < .5 ? 1 + ri(0, 2) : r < .68 ? 4 + ri(0, 3) : r < .705 ? 8 : r < .73 ? 9 : r < .76 ? 18 : 0; else if (g === T.fgrass) deco[i] = r < .5 ? 1 + ri(0, 2) : r < .56 ? 4 + ri(0, 3) : r < .66 ? 10 : r < .7 ? 8 : r < .72 ? 9 : r < .75 ? 18 : 0; else if (g === T.mgrass) deco[i] = r < .45 ? 11 + ri(0, 1) : r < .55 ? 13 : r < .575 ? 8 : r < .6 ? 9 : r < .63 ? 18 : 0; else if (g === T.sand) deco[i] = r < .05 ? 14 : r < .08 ? 18 : 0; else if (g === T.moss) deco[i] = r < .38 ? 15 : r < .5 ? 16 : 0; else if (g === T.stone || g === T.dirt) deco[i] = r < .1 ? 17 : r < .16 ? 18 : r < .175 && g === T.dirt ? 8 : 0; else if (g === T.ash) deco[i] = r < .08 ? 19 : 0; else if (g === T.snow) deco[i] = r < .05 ? 18 : 0; }
  yield ['宝を かくしています', .92];
  const place = (k, n, y0, y1, a, b, o) => { let c = 0; for (let q = 0; q < n * 260 && c < n; q++) { const x = ri(20, WW - 20), y = ri(y0, y1); if (y < hf[x] + 10) continue; if (freeBox(x, y, a, b) && floor(x, y + b, a)) { addObj(k, x, y, o && o()); markOcc(x, y, a, b); for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) deco[at(x + i, y + j)] = 0; c++; } } return c; };
  let cc = 0; for (let q = 0; q < 40000 && cc < 80; q++) { const x = ri(20, WW - 20), y = ri(Math.floor(hf[x]) + 14, WH - 24); const o = chest(x, y, y < 200 ? 1 : y < 280 ? 2 : y < DEEP ? 3 : 4); if (o) { cc++; o.ice = bio[x] === B.snow && y < hf[x] + 105 ? 1 : 0; } }
  place('life', 24, 205, DEEP + 20, 2, 2); place('pot', 420, 150, WH - 26, 1, 1, () => ({ v: ri(0, 3) }));
  for (const [gx, gy] of glades) for (let q = 0; q < 500; q++) { const x = gx + ri(-26, 26), y = gy + ri(-10, 14); if (freeBox(x, y, 3, 4) && floor(x + 1, y + 4, 1) && t[at(x + 1, y + 4)] === T.moss) { addObj('bigshroom', x, y, { v: ri(0, 1) }); markOcc(x, y, 3, 4); } }
  for (const o of objs) { const d = OD[o.k]; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) if (inb(o.x + i, o.y + j)) { deco[at(o.x + i, o.y + j)] = 0; if (o.k !== 'altar') liq[at(o.x + i, o.y + j)] = 0; } }
  yield ['できあがり', 1];
  // 最初の 洞窟は 古い坑道：ふたのように 足場を かけて 落ちないように、中も 上り下り できるように
  { const m = mouths[0], sl = (x, y) => TD[t[at(x, y)]].solid; const gy = x => { let y = 4; while (y < WH - 5 && !sl(x, y)) y++; return y; }; const xl = m - 16, xr = m + 16; let L = 0, Rr = 0;
    const lv = Math.round((topY(m - 8) + topY(m + 8)) / 2); let c0 = m; for (let x = m - 9; x <= m + 9; x++) if (gy(x) > gy(c0)) c0 = x; let a = c0; while (a > xl && gy(a) > lv + 2) a--; let b = c0; while (b < xr && gy(b) > lv + 2) b++; L = a; Rr = b;
    if (Rr - L > 1) { const y0 = Math.max(gy(L), gy(Rr)); for (let x = L + 1; x < Rr; x++) if (!sl(x, y0)) { t[at(x, y0)] = T.platform; deco[at(x, y0)] = 0; }
      let pl = L + 1, pr = Rr - 1; for (let k = 1; k <= 9; k++) { const y = y0 + k * 4; let c = -1; for (let x = pl - 5; x <= pr + 5; x++) if (!sl(x, y) && !sl(x, y - 1) && liq[at(x, y)] === 0) { let u = 0; for (let q = 1; q < 4; q++) if (!sl(x, y - q)) u++; if (u === 3 && (c < 0 || Math.abs(x - (pl + pr) / 2) < Math.abs(c - (pl + pr) / 2))) c = x; } if (c < 0) break; let u = c, v = c; while (!sl(u - 1, y) && c - u < 5) u--; while (!sl(v + 1, y) && v - c < 5) v++; for (let x = u; x <= v; x++) if (liq[at(x, y)] === 0 && !t[at(x, y)]) { t[at(x, y)] = T.platform; deco[at(x, y)] = 0; if (deco[at(x, y - 1)] >= 20) deco[at(x, y - 1)] = 0; } pl = u; pr = v; }
      for (const x of [L - 1, Rr + 1]) { const y = gy(x) - 1; if (!objs.some(o => o.x <= x && o.x + (OD[o.k].w || 1) > x && Math.abs(o.y - y) < 4) && !trees.some(q => q.x === x)) { deco[at(x, y)] = 0; objs.push({ k: 'torch', x, y, nat: 1 }); } } } }
  return { seed, t, w, liq, lt, deco, bio, surf, objs, trees, spawn, glades, ruins, isles, mouths, side };
}
