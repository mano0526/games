// ===== 03e_gen4.js : 地形の版4（けわしい山・がけ・張り出し・湖・滝・大空洞と 洞窟の景色） =====
// 出した後は 変えない（変えるときは 版5を足す）。新しく作った世界だけに使う。前からある世界は 版3のまま（つなぎ目に がけができないように）
//  ・丘が「まるい段々」にならないように、場所を ゆがませてから ノイズを読む（nW の ゆがみ）
//  ・急な所は 土ではなく 岩が見える。がけの帯（nCl）では 高さを 9マスごとの だんに寄せる
//  ・張り出し：がけの多い所だけ 3次元のノイズで 地面を けずる。column() は「いちばん上の地面」を返すので、木や村は そのまま のる

const LAKE_CELL = 112;
const G4_ROCK = new Uint8Array(32);   // 急な所で 岩が見えるバイオーム
[BIOME.PLAINS, BIOME.FOREST, BIOME.FLOWER, BIOME.TAIGA, BIOME.CHERRY, BIOME.BIRCH, BIOME.DARK, BIOME.JUNGLE, BIOME.SAVANNA, BIOME.MOUNTAIN, BIOME.SNOW, BIOME.SNOW_TAIGA, BIOME.OLD_TAIGA, BIOME.MEADOW, BIOME.ICE, BIOME.SNOW_PEAK].forEach(b => { G4_ROCK[b] = 1; });
const G4_STONE = new Uint8Array(NB);  // 洞窟の かべに なる石
for (const k of ['stone', 'granite', 'diorite', 'andesite', 'dirt', 'gravel', 'moss', 'ore_coal', 'ore_iron', 'ore_gold', 'ore_diamond', 'ore_glow']) G4_STONE[B[k]] = 1;

class WorldGen4 extends WorldGen3 {
  constructor(seed) {
    super(seed); const s = this.seed;
    this.nCl = new Simplex(s ^ 0x11C7A3); this.nO = new Simplex(s ^ 0x22D8B4); this.nG = new Simplex(s ^ 0x33E9C5); this.nZ = new Simplex(s ^ 0x44FAD6);
    this.colA = 0; this.colF = 0; this.lakes = new Map(); this.latG = new Float32Array(825);
    this.gA = new Float32Array(256); this.gF = new Float32Array(256);
  }

  column(x, z) {
    const s = this.seed, dist = Math.sqrt(x * x + z * z);
    // 場所の ゆがみ：大きな うねりと、ふちを ぎざぎざにする 小さな ゆれ
    const q1 = this.nW.n2(x * 0.0047 + 3.1, z * 0.0047 - 7.7), q2 = this.nW.n2(x * 0.0047 - 51.3, z * 0.0047 + 22.9);
    const q3 = this.nW.n2(x * 0.024 + 9.4, z * 0.024), q4 = this.nW.n2(x * 0.024, z * 0.024 - 14.2);
    const wx = x + q1 * 34 + q3 * 7, wz = z + q2 * 34 + q4 * 7;
    // ---- 大もとの地形 ----
    const c = fbm2(this.nC, wx * 0.0016, wz * 0.0016, 4) + 0.45 * Math.max(0, 1 - dist / 320);
    const e = fbm2(this.nE, wx * 0.0034, wz * 0.0034, 3);
    const d = fbm2(this.nD, wx * 0.0105, wz * 0.0105, 4);
    const cl = this.nCl.n2(wx * 0.0052, wz * 0.0052), cm = smoothstep(0.02, 0.4, cl);   // がけの多い所
    let land = smoothstep(-0.26, -0.06, c); land = lerp(land, smoothstep(0, 0.62, land), cm);   // がけの海岸は 急に立ち上がる
    const hill = smoothstep(-0.25, 0.45, e);
    // ---- 気候（版2と同じ式。最初の地点のまわりは おだやかな気候によせる） ----
    const jit = (hash2(x, z, s ^ 0x77) / 4294967296 - 0.5) * 0.018;
    const home = 0.85 * smoothstep(330, 110, dist);
    let T = uni2(fbm2(this.nT2, x * G2.ft, z * G2.ft, 2)) + this.nW.n2(x * 0.019, z * 0.019) * 0.02 + jit;
    let H = uni2(fbm2(this.nH2, x * G2.fh, z * G2.fh, 2)) + this.nW.n2(z * 0.019 + 31.7, x * 0.019 - 12.3) * 0.02 - jit;
    T = lerp(T, 0.52, home); H = lerp(H, 0.27, home);
    let best = 0, bd = 9, amp = 0, w1 = 0, w2 = 0, ws = 0;
    for (let i = 0; i < CL_N; i++) {
      const dt = T - CL_T[i], dh = H - CL_H[i], d2 = dt * dt + dh * dh;
      if (d2 < bd) { bd = d2; best = i; }
      const w = Math.exp(-d2 * 260), f = CL_F[i];
      ws += w; amp += w * CL_A[i];
      if (f === 1) w1 += w; else if (f === 2) w2 += w;
    }
    amp /= ws;
    const vx = this.nX.n2(x * G2.fv, z * G2.fv) + jit * 4, vk = smoothstep(G2.vth - 0.08, G2.vth + 0.12, vx);
    const sw = w1 / ws * vk, ms = w2 / ws * vk, dn = w2 / ws * (1 - vk);
    // ---- 高さ ----
    const near = smoothstep(26, 90, dist);   // 最初の地点の すぐそばだけは おだやかに
    const mount = smoothstep(0.05, 0.46, e) * smoothstep(-0.08, 0.14, c) * (1 - sw) * (1 - 0.6 * ms) * near;
    let peak = 0;
    if (mount > 0.001) {   // 尾根すじ：大きな尾根 → 枝わかれ → 細かい岩
      let r1 = 1 - Math.abs(this.nR.n2(wx * 0.0043, wz * 0.0043)); r1 *= r1;
      let r2 = 1 - Math.abs(this.nR.n2(wx * 0.0118 + 41.7, wz * 0.0118 - 17.3)); r2 *= r2;
      const r3 = 1 - Math.abs(this.nR.n2(wx * 0.031 - 8.3, wz * 0.031 + 66.1));
      peak = mount * mount * (8 + r1 * (24 + 26 * r2) + 9 * r2 + 5 * r3 * r1);
    }
    let landH = SEA + 3 + Math.max(0, c) * 8 + (d * (3 + hill * 10) + hill * 5) * (0.35 + 0.65 * amp) + q3 * 0.9 + peak;
    { const u = this.nCl.n2(wx * 0.0078 + 133.7, wz * 0.0078 - 71.9); landH += (u > 0 ? 9.5 : 3) * u * Math.abs(u) ** 0.35 * (0.55 + 0.6 * hill) * (0.45 + 0.55 * amp) * smoothstep(10, 60, dist) * (1 - ms); }   // 平地にも 丘と くぼ地を
    if (cm > 0.003 && landH > SEA + 4) {   // がけの帯：9マスごとの だんに寄せる
      const v = (landH - SEA - 4 + this.nCl.n2(x * 0.019, z * 0.019) * 2.2) / 9, fl = Math.floor(v), st = SEA + 4 + (fl + smoothstep(0.5, 0.74, v - fl) + (v - fl) * 0.12) * 9;
      landH = lerp(landH, st, cm * near * (1 - sw) * (1 - ms) * (1 - dn));
    }
    if (sw > 0.003) {
      const pool = -2.4 * smoothstep(-0.25, -0.5, this.nP.n2(x * 0.033, z * 0.033));
      landH = lerp(landH, SEA + 0.45 + d * 2.4 + pool, sw * 0.92);
    }
    if (ms > 0.003) {
      const p = fbm2(this.nM, x * 0.006, z * 0.006, 3);
      const m = SEA + 5 + d * 2.5 + 12 * smoothstep(-0.12, -0.02, p) + 10 * smoothstep(0.1, 0.17, p) + 9 * smoothstep(0.28, 0.33, p);
      landH = lerp(landH, m, ms);
    }
    if (dn > 0.003) { const q = 1 - Math.abs(this.nP.n2(x * 0.017 + 9.1, z * 0.03 - 4.7)); landH += dn * 3.4 * q * q; }
    // 浜：がけでない海岸は 砂地を ひろく なだらかに
    if (land < 1 && landH > SEA) landH = lerp(landH, SEA + 0.7 + (landH - SEA) * smoothstep(0.35, 1, land), 1 - cm);
    const oceanH = SEA - 5 - 20 * smoothstep(-0.26, -0.8, c) + d * 4 + q3 * 0.8;
    let h = lerp(oceanH, landH, land);
    let mush = 0;
    if (c < -0.34) {
      const mi = this.nI.n2(x * 0.0011, z * 0.0011);
      if (mi > 0.74) { mush = smoothstep(0.74, 0.86, mi) * smoothstep(-0.34, -0.46, c); h = lerp(h, SEA + 2.2 + d * 3 + 2.5 * mush, smoothstep(0, 0.55, mush)); }
    }
    // 川：高い所では 深い谷、低い所では ゆるい川岸
    const rv = Math.abs(this.nV.n2((x + q1 * 30) * 0.0021, (z + q2 * 30) * 0.0021));
    const rf = smoothstep(0.052, 0.013, rv) * smoothstep(-0.2, -0.05, c) * (1 - mount * 0.8);
    if (rf > 0) h = lerp(h, Math.min(h, SEA - 3.5 + d), rf);
    // 張り出しの つよさ
    let A = 0;
    if (cl > 0.16 || mount > 0.4) A = Math.max(8.5 * smoothstep(0.16, 0.5, cl), 6 * smoothstep(0.4, 0.8, mount)) * smoothstep(0.2, 0.55, Math.max(hill * 0.8, mount)) * near * (1 - sw) * (1 - ms * 0.4) * (1 - dn) * land * (1 - rf);
    A = Math.min(A, h - SEA - 4, 117 - h); if (A < 1.2) A = 0;
    let hi = clamp(Math.floor(h), 8, 118);
    this.colF = h; this.colA = A;
    if (A > 0) { let y = Math.floor(h + A * 0.95); for (const lo = Math.floor(h - A); y > lo; y--) if (this.solid3(x, y, z, h, A)) break; hi = y; }
    // ---- バイオーム（版2と同じ決め方） ----
    const site = CL_B[best], siteCold = CL_C[best] === 1;
    const snowline = 99 - (0.5 - T) * 36;
    const hz = hi + ((hash2(x, z, s ^ 0x5A) & 7) - 3.5) * 0.55;
    const cold = siteCold || hz >= snowline;
    let b;
    if (hi < SEA) {
      if (land > 0.6 && rf > 0.25) b = BIOME.RIVER;
      else if (site === BIOME.DARK && vx > G2.vth && land > 0.9) b = BIOME.SWAMP;
      else b = siteCold ? BIOME.FROZEN : hi <= SEA - 16 ? BIOME.DEEP : BIOME.OCEAN;
    } else if (mush > 0.35) b = BIOME.MUSHROOM;
    else if (hi <= SEA + 1 && (land < 0.97 || rf > 0.08) && !(site === BIOME.DARK && vx > G2.vth)) b = BIOME.BEACH;
    else if (site === BIOME.DESERT && vx > G2.vth) b = BIOME.BADLANDS;
    else if (hz >= snowline) b = BIOME.SNOW_PEAK;
    else if (hz >= snowline - 15) b = BIOME.MOUNTAIN;
    else {
      b = site;
      const sp = this.nS.n2(x * G2.fs, z * G2.fs) + jit * 5;
      if (hz >= snowline - 25 && (site === BIOME.PLAINS || site === BIOME.FOREST || site === BIOME.TAIGA || site === BIOME.OLD_TAIGA || site === BIOME.DARK)) b = BIOME.MEADOW;
      else if (site === BIOME.FOREST) { if (sp > 0.6) b = BIOME.CHERRY; else if (sp < -0.3) b = BIOME.BIRCH; }
      else if (site === BIOME.PLAINS) { if (sp < -0.5) b = BIOME.FLOWER; else if (sp > 0.42) b = BIOME.FOREST; }
      else if (site === BIOME.SNOW) { if (vx > G2.vth + 0.15) b = BIOME.ICE; }
      else if (site === BIOME.DARK) { if (vx > G2.vth) b = BIOME.SWAMP; }
    }
    this.colH = hi; this.colB = b; this.colCold = cold; this.colT = T; this.colW = H;
    return hi;
  }
  // 張り出しのある所で、その点が 地面の中か
  solid3(x, y, z, h, A) {
    if (y <= h - A) return true;
    return h - y + A * (this.nO.n3(x * 0.034, y * 0.062, z * 0.034) * 0.78 + this.nO.n3(x * 0.1 + 7, y * 0.12, z * 0.1) * 0.3) > 0;
  }
  // まわり2マスとの 高さの差（column を呼ぶので、colH などは 書きかわる）
  steepAt(x, z) {
    let lo = 999, hi = 0;
    for (const o of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const h = this.column(x + o[0], z + o[1]); if (h < lo) lo = h; if (h > hi) hi = h; }
    return hi - lo;
  }

  // 湖：ますごとに 多くて1つ。水面の高さは 湖ごとに ちがう
  lake(lx, lz) {
    const k = lx + ',' + lz; let L = this.lakes.get(k);
    if (L === undefined) { L = this.planLake(lx, lz); this.lakes.set(k, L); }
    return L;
  }
  planLake(lx, lz) {
    const r = mulberry32(hash2(lx, lz, this.seed ^ 0x1A4E5));
    if (r() < 0.3) return null;
    for (let t = 0; t < 4; t++) {
      const x = lx * LAKE_CELL + 22 + Math.floor(r() * 68), z = lz * LAKE_CELL + 22 + Math.floor(r() * 68), rad = 6 + r() * 9;
      let lo = 999, hi = 0, bad = false;
      for (let k = 0; k <= 16 && !bad; k++) {
        const a = k / 16 * 6.2832, q = k === 16 ? 0 : rad + 1, h = this.column(Math.round(x + Math.cos(a) * q), Math.round(z + Math.sin(a) * q));
        if (this.colA > 0 || h <= SEA + 2 || this.colB === BIOME.DESERT || this.colB === BIOME.BADLANDS) bad = true;
        if (h < lo) lo = h; if (h > hi) hi = h;
      }
      if (bad || hi - lo > 5) continue;
      const V = this.village(Math.floor(x / VIL_CELL), Math.floor(z / VIL_CELL));
      if (V && Math.abs(x - V.x) <= V.rad + 20 && Math.abs(z - V.z) <= V.rad + 20) continue;
      return { x, z, r: rad, y: lo, a: r() * 6.28, ph: r() * 6.28 };
    }
    return null;
  }
  // 湖の まん中からの きょり（1 より小さければ 水の中）
  lakeQ(L, x, z) {
    const dx = x - L.x, dz = z - L.z, an = Math.atan2(dz, dx);
    return Math.sqrt(dx * dx + dz * dz) / (L.r * (0.82 + 0.13 * Math.sin(an * 2 + L.a) + 0.05 * Math.sin(an * 5 + L.ph)));
  }

  ruinZone(wx, wz) {
    if (super.ruinZone(wx, wz)) return true;
    for (let k = 0; k < 4; k++) {
      const L = this.lake(Math.floor((wx + (k & 1 ? 4 : -4)) / LAKE_CELL), Math.floor((wz + (k & 2 ? 4 : -4)) / LAKE_CELL));
      if (L && Math.abs(wx - L.x) < 18 && Math.abs(wz - L.z) < 18 && this.lakeQ(L, wx, wz) < 1.2) return true;
    }
    return this.steepAt(wx, wz) >= 6;   // がけの ふちには 木を生やさない
  }
  tryVillage(x, z, rng) {
    this.column(x, z); if (this.colA > 0) return null;
    for (const o of VIL_RING) { this.column(x + o[0], z + o[1]); if (this.colA > 0) return null; }
    return super.tryVillage(x, z, rng);
  }

  genChunk(cx, cz) {
    const x0 = cx * 16, z0 = cz * 16, seed = this.seed;
    const L0 = [];   // この区画に かかる湖
    for (let dz = -1; dz <= 1; dz += 2) for (let dx = -1; dx <= 1; dx += 2) {
      const L = this.lake(Math.floor((x0 + 8 + dx * 12) / LAKE_CELL), Math.floor((z0 + 8 + dz * 12) / LAKE_CELL));
      if (L && L0.indexOf(L) < 0 && Math.abs(x0 + 8 - L.x) < 28 && Math.abs(z0 + 8 - L.z) < 28) L0.push(L);
    }
    const r = super.genChunk(cx, cz), blocks = new Uint16Array(CVOL), meta = r.meta, gH = this.gH, gB = this.gB; blocks.set(r.blocks);
    const STONE = B.stone, WATER = B.water, GRASS = B.grass, DIRT = B.dirt, at = (x, z) => gH[(z + 4) * 24 + x + 4], bi = (x, z) => gB[(z + 4) * 24 + x + 4];
    const built = [];   // 村と塔の場所（けずらない）
    for (let k = 0; k < 4; k++) { const V = this.village(Math.floor((x0 + ((k & 1) ? 40 : -24)) / VIL_CELL), Math.floor((z0 + ((k & 2) ? 40 : -24)) / VIL_CELL)); if (V) for (const q of V.rects) built.push([q[0] - 1, q[1] - 1, q[2] + 1, q[3] + 1]); }
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const T = this.tower(cx + dx, cz + dz); if (T) built.push([T.x - 1, T.z - 1, T.x + 5, T.z + 6]); }
    const isB = (wx, wz) => { for (const q of built) if (wx >= q[0] && wx <= q[2] && wz >= q[1] && wz <= q[3]) return true; return false; };
    const soft = (id) => id !== 0 && !OPAQUE[id] && !FLUID[id] && !ISLEAF[id];

    // ---- 大空洞の ノイズ（4マスおき） ----
    const lG = this.latG;
    for (let j = 0; j <= 13; j++) for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) lG[(j * 5 + k) * 5 + i] = this.nG.n3((x0 + i * 4) * 0.0095, j * 4 * 0.021, (z0 + k * 4) * 0.0095) + 0.18 * this.nG.n3((x0 + i * 4) * 0.045, j * 4 * 0.06, (z0 + k * 4) * 0.045);

    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const wx = x0 + x, wz = z0 + z, col = (z << 4) | x, h = at(x, z), b = bi(x, z);
      // ---- 張り出しの下を けずる ----
      this.column(wx, wz); const A = this.colA, F = this.colF, bt = isB(wx, wz);
      if (A > 0 && !bt) {
        let air = false;
        for (let y = h; y > F - A; y--) {
          const i = (y << 8) | col, id = blocks[i];
          if (this.solid3(wx, y, wz, F, A)) { if (air && (id === DIRT || id === STONE) && G4_ROCK[b] && y > 60 && rand2(wx, wz, seed ^ 0x3A1) < 0.5) blocks[i] = GRASS; air = false; continue; }
          if (OPAQUE[id] && !ISLOG[id] && !ISLEAF[id]) { blocks[i] = 0; meta[i] = 0; } air = true;
        }
      }
      // ---- 急な所は 岩が見える ----
      if (G4_ROCK[b] && !bt && h > SEA) {
        let lo = h, hi = h, dr = 0;
        for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const q = at(x + dx, z + dz); if (q < lo) lo = q; if (q > hi) hi = q; if (Math.abs(dx) + Math.abs(dz) === 1 && h - q > dr) dr = h - q; }
        const st = hi - lo + this.nP.n2(wx * 0.09, wz * 0.09) * 1.4, i = (h << 8) | col;
        const rk = (y) => { const n = this.nQ.n3(wx * 0.05, y * 0.16, wz * 0.05); return n > 0.5 ? B.andesite : n < -0.62 ? B.mossy_cobble : STONE; };
        if (st >= 6.2 && b !== BIOME.SNOW_PEAK) {   // 岩はだ
          for (let y = h; y > h - 6 && y > SEA; y--) { const j = (y << 8) | col, id = blocks[j]; if (id === GRASS || id === DIRT || id === B.podzol || id === B.coarse_dirt || id === B.gravel) blocks[j] = rk(y); }
          if (soft(blocks[i + 256]) && blocks[i + 256] !== B.snow_layer) { blocks[i + 256] = 0; meta[i + 256] = 0; }
        } else {
          if (dr >= 3 || st >= 4.8) for (let y = h - 1; y > h - 6 && y > SEA; y--) { const j = (y << 8) | col; if (blocks[j] === DIRT || (blocks[j] === B.snow_block && b === BIOME.SNOW_PEAK)) blocks[j] = rk(y); }   // 草の下は 岩
          if (st >= 4.8 && blocks[i] === GRASS && rand2(wx, wz, seed ^ 0x3B2) < 0.3) { blocks[i] = rand2(wx, wz, seed ^ 0x3B3) < 0.5 ? B.gravel : B.coarse_dirt; if (soft(blocks[i + 256])) { blocks[i + 256] = 0; meta[i + 256] = 0; } }
        }
      }
      // ---- 大空洞 ----
      if (!bt || h > 40) {
        const ix = x >> 2, iz = z >> 2, fx = (x & 3) * 0.25, fz = (z & 3) * 0.25, top = Math.min(47, h - 9);
        for (let y = 5; y <= top; y++) {
          const j = y >> 2, fy = (y & 3) * 0.25, b0 = (j * 5 + iz) * 5 + ix, b1 = b0 + 25;
          const lp = (o) => (lG[o] * (1 - fx) + lG[o + 1] * fx) * (1 - fz) + (lG[o + 5] * (1 - fx) + lG[o + 6] * fx) * fz;
          const v = lp(b0) * (1 - fy) + lp(b1) * fy - 0.3 * smoothstep(36, 47, y) - 0.4 * smoothstep(13, 6, y) - 0.25 * smoothstep(13, 8, h - y), i = (y << 8) | col, id = blocks[i];
          if (v > 0.5) { if (y <= 12) { if (id === 0 || id === B.lava || G4_STONE[id]) blocks[i] = y <= 8 ? (id === B.lava ? STONE : id) : v > 0.56 ? WATER : (id === 0 ? STONE : id); } else if (G4_STONE[id]) blocks[i] = 0; }
          else if (v > 0.42 && y <= 12 && (id === 0 || id === B.lava)) blocks[i] = STONE;   // 地下の湖の 岸をふさぐ
        }
      }
    }
    // 地下の湖の となりが 空いていないか（水が もれないように 石で ふさぐ）
    for (let y = 9; y <= 12; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const i = (y << 8) | (z << 4) | x; if (blocks[i] !== WATER) continue;
      for (const [dx, dz] of F4) { const nx = x + dx, nz = z + dz; if (nx < 0 || nx > 15 || nz < 0 || nz > 15) continue; const j = (y << 8) | (nz << 4) | nx; if (blocks[j] === 0 || blocks[j] === B.lava) blocks[j] = STONE; }
      if (blocks[i - 256] === 0 || blocks[i - 256] === B.lava) blocks[i - 256] = STONE;
    }

    for (const L of L0) this.lakeBuild(blocks, meta, x0, z0, L, isB, at);
    if (!L0.length && !built.length) { this.fallBuild(blocks, meta, x0, z0, at, bi); this.rockBuild(blocks, meta, x0, z0, at, bi); }
    this.caveDeco(blocks, meta, x0, z0, at);

    let maxY = 126;
    for (; maxY > 0; maxY--) { let any = false; const base = maxY << 8; for (let i = 0; i < 256; i++) if (blocks[base + i]) { any = true; break; } if (any) break; }
    if (maxY < 126) maxY++;
    return { blocks, meta, biome: r.biome, maxY, ents: r.ents };
  }

  lakeBuild(blocks, meta, x0, z0, L, isB, at) {
    const Y = L.y, WATER = B.water, cold = this.gCold;
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const wx = x0 + x, wz = z0 + z, q = this.lakeQ(L, wx, wz), h = at(x, z), col = (z << 4) | x, i = (y) => (y << 8) | col;
      if (q > 1.75 || isB(wx, wz)) continue;
      if (q < 1) {
        const dep = Math.max(1, 1 + Math.floor((1 - q * q) * 4.4 + this.nP.n2(wx * 0.12, wz * 0.12) * 0.6));
        for (let y = Y + 1; y <= Math.max(h, Y) + 1; y++) { const id = blocks[i(y)]; if (!ISLOG[id] && !ISLEAF[id]) { blocks[i(y)] = 0; meta[i(y)] = 0; } }
        const n = this.nP.n2(wx * 0.07, wz * 0.07), bed = n > 0.45 ? B.gravel : n < -0.5 ? B.clay : B.sand;
        for (let y = Y; y > Y - dep; y--) { blocks[i(y)] = WATER; meta[i(y)] = 0; }
        blocks[i(Y - dep)] = bed; for (let y = Y - dep - 1; y > Y - dep - 3; y--) if (!OPAQUE[blocks[i(y)]]) blocks[i(y)] = B.dirt;
        if (cold[(z + 4) * 24 + x + 4]) blocks[i(Y)] = B.ice;
        else if (q > 0.55 && rand2(wx, wz, this.seed ^ 0x3C4) < 0.07) blocks[i(Y + 1)] = B.lily_pad;
      } else {
        // 岸：水面より低ければ 水面の高さまで土をもる。高い岸は なだらかに けずる。水ぎわは 砂
        const lim = Y + Math.floor((q - 1) * 7), edge = q < 1.14;
        for (let y = h + 1; y <= Y; y++) blocks[i(y)] = y === Y ? B.grass : B.dirt;
        for (let y = h; y > lim; y--) { const id = blocks[i(y)]; if (OPAQUE[id] && !ISLOG[id]) { blocks[i(y)] = 0; meta[i(y)] = 0; if (y === h && !OPAQUE[blocks[i(y + 1)]] && !ISLEAF[blocks[i(y + 1)]] && !ISLOG[blocks[i(y + 1)]]) blocks[i(y + 1)] = 0; } }
        const t = Math.max(Y, Math.min(h, lim));
        for (let y = t - 1; y > Y - 6; y--) if (!OPAQUE[blocks[i(y)]]) blocks[i(y)] = B.dirt;   // 水が もれないように
        if (edge && this.nP.n2(wx * 0.1, wz * 0.1) > -0.35) { blocks[i(t)] = B.sand; if (blocks[i(t + 1)] && !OPAQUE[blocks[i(t + 1)]] && blocks[i(t + 1)] !== B.snow_layer && !ISLEAF[blocks[i(t + 1)]]) blocks[i(t + 1)] = 0; }
        else if (h > lim || h < Y) blocks[i(t)] = B.grass;
      }
    }
  }

  // 滝：がけの上の みぞから 落ちて、下の たまりへ。はじめから 流れおわった形で置く
  fallBuild(blocks, meta, x0, z0, at, bi) {
    const r = mulberry32(hash2(x0, z0, this.seed ^ 0xFA11)); if (r() > 0.75) return;
    for (let t = 0; t < 70; t++) {
      const x = 4 + Math.floor(r() * 8), z = 4 + Math.floor(r() * 8), k = Math.floor(r() * 4), d = F4[k], p = F4[(k + 1) & 3], h = at(x, z), b = bi(x, z);
      if (!G4_ROCK[b] || h < 58 || this.gCold[(z + 4) * 24 + x + 4]) continue;
      const nx = x + d[0], nz = z + d[1], Y = h - 1; let h1 = at(nx, nz); if (h - h1 < 7) continue;
      const I3 = (X, y, Z) => (y << 8) | (Z << 4) | X;
      let y = Y; while (y > SEA && blocks[I3(nx, y, nz)] === 0) y--;   // 落ちて行く先
      if (Y - y < 5 || !OPAQUE[blocks[I3(nx, y, nz)]] || y <= SEA) continue;
      const cx = nx + d[0], cz = nz + d[1]; if (cx < 2 || cx > 13 || cz < 2 || cz > 13) continue;
      let okRim = 0; for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if ((Math.abs(dx) === 2) !== (Math.abs(dz) === 2) && OPAQUE[blocks[I3(cx + dx, y, cz + dz)]]) okRim++;
      if (okRim < 9) continue;   // 下が がけの とちゅうなら やめる
      const wide = [0]; for (const s of [-1, 1]) {   // 横にも 広げる
        const X = x + p[0] * s, Z = z + p[1] * s, NX = nx + p[0] * s, NZ = nz + p[1] * s; if (X < 1 || X > 14 || Z < 1 || Z > 14 || Math.abs(at(X, Z) - h) > 2 || !OPAQUE[blocks[I3(X, Y, Z)]]) continue;
        let ok = true; for (let yy = y + 1; yy <= Y && ok; yy++) if (OPAQUE[blocks[I3(NX, yy, NZ)]] || ISLEAF[blocks[I3(NX, yy, NZ)]]) ok = false; if (ok) wide.push(s);
      }
      // 下の たまり（3×3）。ふちが 低い所は 石で かこむ
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        const X = cx + dx, Z = cz + dz, rim = Math.abs(dx) === 2 || Math.abs(dz) === 2; if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        for (let yy = y - 3; yy < y; yy++) if (!OPAQUE[blocks[I3(X, yy, Z)]]) blocks[I3(X, yy, Z)] = B.stone;
        if (rim) { if (!OPAQUE[blocks[I3(X, y, Z)]]) { blocks[I3(X, y, Z)] = r() < 0.5 ? B.mossy_cobble : B.stone; meta[I3(X, y, Z)] = 0; } }
        else { blocks[I3(X, y, Z)] = B.water; meta[I3(X, y, Z)] = 0; blocks[I3(X, y - 1, Z)] = B.gravel; if (!(X === x && Z === z)) for (let yy = y + 1; yy <= y + 2; yy++) { const id = blocks[I3(X, yy, Z)]; if (id && !ISLOG[id] && !ISLEAF[id] && id !== B.water && !(OPAQUE[id] && yy > y + 1)) { blocks[I3(X, yy, Z)] = 0; meta[I3(X, yy, Z)] = 0; } } }
      }
      for (const s of wide) for (let yy = y + 1; yy <= Y; yy++) { const j = I3(nx + p[0] * s, yy, nz + p[1] * s); blocks[j] = B.water; meta[j] = 8; }
      // 上の みぞ
      for (const s of wide) {
        const X = x + p[0] * s, Z = z + p[1] * s;
        for (let yy = Y + 1; yy <= Y + 4; yy++) { const j = I3(X, yy, Z); if (!ISLOG[blocks[j]] && !ISLEAF[blocks[j]]) { blocks[j] = 0; meta[j] = 0; } }
        blocks[I3(X, Y, Z)] = B.water; meta[I3(X, Y, Z)] = 0; if (!OPAQUE[blocks[I3(X, Y - 1, Z)]]) blocks[I3(X, Y - 1, Z)] = B.stone;
      }
      for (const s of wide) for (const q of [[-d[0], -d[1]], p, [-p[0], -p[1]]]) { const j = I3(x + p[0] * s + q[0], Y, z + p[1] * s + q[1]); if (blocks[j] !== B.water && !OPAQUE[blocks[j]]) blocks[j] = B.stone; }
      return;
    }
  }
  // 草原や森に ころがっている岩・たおれた木（平らな所の 目じるし）
  rockBuild(blocks, meta, x0, z0, at, bi) {
    const r = mulberry32(hash2(x0, z0, this.seed ^ 0x20CC)), roll = r(); if (roll > 0.16) return;
    const x = 4 + Math.floor(r() * 8), z = 4 + Math.floor(r() * 8), h = at(x, z), b = bi(x, z); if (h <= SEA + 1 || h > 95) return;
    const set = (X, y, Z, id, m) => { if (X < 0 || X > 15 || Z < 0 || Z > 15) return; const i = (y << 8) | (Z << 4) | X, cur = blocks[i]; if (cur === 0 || soft4(cur)) { blocks[i] = id; meta[i] = m || 0; } };
    const soft4 = (id) => !OPAQUE[id] && !FLUID[id] && !ISLEAF[id] && !ISLOG[id];
    if (roll < 0.1 && G4_ROCK[b] && b !== BIOME.SNOW_PEAK) {
      const rad = 1.2 + r() * 1.5, ri = Math.ceil(rad), mo = b === BIOME.PLAINS || b === BIOME.MOUNTAIN || b === BIOME.MEADOW ? 0.25 : 0.6;
      for (let dy = -1; dy <= ri; dy++) for (let dz = -ri; dz <= ri; dz++) for (let dx = -ri; dx <= ri; dx++) if (dx * dx * 0.9 + dz * dz + (dy - 0.3) * (dy - 0.3) * 1.5 <= rad * rad * (1 - r() * 0.25)) set(x + dx, h + dy, z + dz, r() < mo ? B.mossy_cobble : r() < 0.5 ? B.andesite : B.stone);
    } else if (b === BIOME.FOREST || b === BIOME.DARK || b === BIOME.TAIGA || b === BIOME.OLD_TAIGA || b === BIOME.BIRCH || b === BIOME.JUNGLE) {
      const log = b === BIOME.BIRCH ? B.log_birch : b === BIOME.DARK ? B.log_walnut : b === BIOME.JUNGLE ? B.log_mahog : b === BIOME.FOREST ? B.log_oak : B.log_spruce, d = F4[Math.floor(r() * 2)], n = 3 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) if (at(x + d[0] * k, z + d[1] * k) !== h) return;
      for (let k = 0; k < n; k++) { set(x + d[0] * k, h + 1, z + d[1] * k, log); if (r() < 0.35) set(x + d[0] * k, h + 2, z + d[1] * k, B.mushroom_brown); }
    }
  }

  // 洞窟の景色：コケの洞窟／水晶の洞窟／つららの洞窟。どれも 遠くから光や形が見えて、奥へ行く目あてになる
  caveDeco(blocks, meta, x0, z0, at) {
    const seed = this.seed, STONE = B.stone;
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const wx = x0 + x, wz = z0 + z, col = (z << 4) | x, top = Math.min(at(x, z) - 6, 60), v = this.nZ.n2(wx * 0.0125, wz * 0.0125);
      const kind = v > 0.32 ? 1 : v < -0.36 ? 2 : Math.abs(v) < 0.13 ? 3 : 0;
      for (let y = 9; y < top; y++) {
        const i = (y << 8) | col; if (blocks[i] === B.mushroom_brown || blocks[i] === B.mushroom_red) { if (!OPAQUE[blocks[i - 256]]) blocks[i] = 0; else continue; } if (blocks[i] !== 0) continue;
        const up = blocks[i + 256], dn = blocks[i - 256], fl = G4_STONE[dn] === 1, ce = G4_STONE[up] === 1; if (!fl && !ce) continue;
        const r = rand3(wx, y, wz, seed ^ 0x77A1), r2 = rand3(wx, y, wz, seed ^ 0x77A2);
        if (kind === 1) {
          if (ce && r2 < 0.55 && up === STONE) blocks[i + 256] = B.moss;
          if (fl) { if (r2 < 0.8 && !(dn >= B.ore_coal && dn <= B.ore_glow)) blocks[i - 256] = B.moss; if (blocks[i - 256] === B.moss) blocks[i] = r < 0.14 ? B.tallgrass : r < 0.28 ? B.fern : r < 0.3 ? B.flower_white : 0; }
          if (ce && r < 0.06 && blocks[i] === 0) { const n = 1 + Math.floor(r2 * 5); for (let k = 0; k < n; k++) { const j = i - k * 256; if (blocks[j] !== 0 || (y - k) < 10) break; blocks[j] = B.hikari_tsuru; } }
        } else if (kind === 2) {
          const n = this.nQ.n3(wx * 0.13, y * 0.13, wz * 0.13);
          if (n > 0.25) { if (ce && up === STONE) blocks[i + 256] = n > 0.55 ? B.kessho_block : B.diorite; if (fl && dn === STONE) blocks[i - 256] = n > 0.55 ? B.kessho_block : B.diorite; }
          if (r < (n > 0.25 ? 0.16 : 0.015)) blocks[i] = fl ? B.kessho : (r2 < 0.4 ? B.kessho : 0);
        } else {
          const p = kind === 3 ? 0.13 : 0.012;
          if (ce && r < p) { const n = 1 + Math.floor(r2 * r2 * (kind === 3 ? 5 : 2.4)); for (let k = 0; k < n; k++) { const j = i - k * 256; if (blocks[j] !== 0) break; blocks[j] = B.tsurara; } }
          else if (fl && r < p) { const n = 1 + Math.floor(r2 * r2 * (kind === 3 ? 4 : 2.2)); for (let k = 0; k < n; k++) { const j = i + k * 256; if (blocks[j] !== 0 || blocks[j + 256] !== 0) break; blocks[j] = B.takenoko_ishi; } }
          else if (fl && r > 0.9965) blocks[i] = B.hikari_kinoko;
        }
      }
    }
  }
}
GENS[4] = WorldGen4;
