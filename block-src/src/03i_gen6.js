// ===== 03i_gen6.js : 地形の版6（廃坑・ひかりキノコの大洞窟・水晶玉） =====
// 出した後は 変えない（変えるときは 版7を足す）。地面の式は 版4・5と 同じなので、版4からあとの世界なら まだ行っていない区画に出る。
// 廃坑は 1つの区画（64×64マス）の中に おさめる：版は 区画ごとに 決まるので、となりが 前の版でも とちゅうで 切れない。
G5_KIND.mine = '廃坑';
const MINE_SIGN = ['きょうも ほった\nあしたも ほる', 'この先\nクモに ちゅうい', 'あかりを たやすな\nやみが くるぞ', 'おくの かいだんは\nおやかたの へやへ', 'みずの おとが\nする……', 'トロッコは\nじゅんばんに！', 'ここまで ほれた\nえらいぞ おれたち'];
function lootMine() {
  return [[I.coal, 4, 12, 9], [I.iron_ingot, 2, 6, 9], [B.rail, 8, 20, 7], [B.torch, 6, 14, 7], [I.bread, 1, 4, 6], [I.gold_ingot, 1, 4, 6], [B.rail_fast, 2, 6, 4], [I.cart, 1, 1, 3], [B.hajike_box, 1, 3, 4], [I.jade, 1, 3, 4], [I.diamond, 1, 1, 2], [I.glow_dust, 2, 6, 5]];
}
function lootOyakata() {
  return [[I.diamond, 1, 4, 8], [I.gold_ingot, 4, 9, 9], [I.jade, 3, 8, 7], [I.golden_apple, 1, 2, 4], [I.takara_map, 1, 1, 5], [B.hajike_box, 2, 4, 5], [I.kessho_kakera, 3, 8, 5], [B.rail_fast, 6, 12, 5]];
}

class WorldGen6 extends WorldGen5 {
  constructor(seed) { super(seed); this.mines = new Map(); this.nK = new Simplex(this.seed ^ 0x6A11CE); }
  mine(rx, rz) { const k = rx + ',' + rz; let M = this.mines.get(k); if (M === undefined) { M = this.planMine(rx, rz); this.mines.set(k, M); } return M; }
  // そのチャンクに 廃坑の入口があれば 返す（地図・案内用。site と 同じ形）
  mineAt(cx, cz) { const M = this.mine(cx >> 2, cz >> 2); return M && (M.x >> 4) === cx && (M.z >> 4) === cz ? M : null; }
  planMine(rx, rz) {
    const r = mulberry32(hash2(rx, rz, this.seed ^ 0x3A1E6)); if (r() > 0.34) return null;
    const x0 = rx * 64, z0 = rz * 64;
    for (let t = 0; t < 4; t++) {
      const f = Math.floor(r() * 4), c0 = 26 + Math.floor(r() * 12);
      const at = (a, c) => f === 0 ? [x0 + c, z0 + a] : f === 1 ? [x0 + 63 - a, z0 + c] : f === 2 ? [x0 + c, z0 + 63 - a] : [x0 + a, z0 + c];
      const H = (a, c) => { const q = at(a, c); return this.column(q[0], q[1]); };
      const h = H(6, c0); if (this.colA > 0 || h <= SEA + 2 || h > 92 || this.colB === BIOME.OCEAN || this.colB === BIOME.DEEP || this.colB === BIOME.RIVER || this.colB === BIOME.SWAMP) continue;
      let lo = h, hi = h, bad = false; for (let a = 3; a <= 9; a += 3) for (let c = -3; c <= 3; c += 3) { const v = H(a, c0 + c); if (this.colA > 0) bad = true; if (v < lo) lo = v; if (v > hi) hi = v; } if (bad || hi - lo > 4) continue;
      const y0 = lo, Y = clamp(y0 - 36, 20, 34), n = y0 - Y; if (n > 44 || n < 16) continue;   // n＝かいだんの 長さ
      for (let i = 3; i < n && !bad; i += 3) { const v = H(6 + i, c0); if (v < Math.min(y0 - i + 5, y0 - 1) || v <= SEA) bad = true; }
      for (let a = 4; a < 64 && !bad; a += 11) for (let c = 4; c < 64; c += 11) if (H(a, c) < Y + 12) { bad = true; break; } if (bad) continue;
      const E = at(6, c0), V = this.village(Math.floor(E[0] / VIL_CELL), Math.floor(E[1] / VIL_CELL)); if (V && Math.abs(E[0] - V.x) <= V.rad + 14 && Math.abs(E[1] - V.z) <= V.rad + 14) continue;
      for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) if (this.tower((E[0] >> 4) + d, (E[1] >> 4) + e) || this.site((E[0] >> 4) + d, (E[1] >> 4) + e)) bad = true;
      for (let k = 0; k < 4; k++) { const q = at(k & 1 ? 26 : 6, c0 + (k & 2 ? 9 : -9)), L = this.lake(Math.floor(q[0] / LAKE_CELL), Math.floor(q[1] / LAKE_CELL)); if (L && Math.abs(q[0] - L.x) < 30 && Math.abs(q[1] - L.z) < 30) bad = true; } if (bad) continue;
      return this.digMine({ k: 'mine', x: E[0], z: E[1], y: y0, f, r: 4, Y, n, c0 }, at, r);
    }
    return null;
  }
  // 部屋と通路を えらんで、チャンクごとの「置く物の一覧」に する。mode 0＝置く 1＝空いていたら置く 2＝水と溶岩だけ ふさぐ
  digMine(M, at, r) {
    const ops = M.ops = new Map(), ents = M.ents = [], f = M.f, c0 = M.c0, Y = M.Y, n = M.n, PL = B.planks_spruce, LG = B.log_spruce, FE = B.fence_spruce;
    const put = (a, y, c, id, meta, mode) => { if (a < 0 || a > 63 || c < 0 || c > 63 || y < 3 || y > 125) return; const q = at(a, c), k = (q[0] >> 4) + ',' + (q[1] >> 4); let L = ops.get(k); if (!L) ops.set(k, L = []); L.push((y << 8) | ((q[1] & 15) << 4) | (q[0] & 15), id, meta || 0, mode || 0); };
    const dA = f, dC = f & 1 ? 0 : 3, railA = f & 1, railC = 1 - (f & 1);
    const chest = (a, y, c, d, items) => { put(a, y, c, B.chest, d); const q = at(a, c); ents.push({ x: q[0], y, z: q[1], t: 'chest', items }); };
    const sign = (a, y, c, s) => { put(a, y, c, B.sign, Math.floor(r() * 4)); const q = at(a, c); ents.push({ x: q[0], y, z: q[1], t: 'sign', s }); };
    const seal = [], hole = [], deco = [];
    const box = (a0, a1, y0, y1, c0_, c1, fl) => {
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let a = a0 - 1; a <= a1 + 1; a++) for (let c = c0_ - 1; c <= c1 + 1; c++) {
        const ins = a >= a0 && a <= a1 && c >= c0_ && c <= c1; if (y >= y0 && y <= y1 && ins) hole.push([a, y, c]); else seal.push([a, y, c]);
        if (y === y0 - 1 && ins) deco.push([a, y, c, fl || PL, 0, 1]);   // 下が 空いている所には 板の橋
      }
    };
    // 通路：3はば・3の高さ。5マスごとに 支え。まん中に レール
    const run = (al, s, e, fix, y) => {   // al 1＝a の向き、0＝c の向き
      const P = (u, v, yy, id, m, mode) => { if (al) deco.push([u, yy, fix + v, id, m, mode]); else deco.push([fix + v, yy, u, id, m, mode]); };
      if (al) box(s, e, y, y + 2, fix - 1, fix + 1); else box(fix - 1, fix + 1, y, y + 2, s, e);
      for (let u = s; u <= e; u++) {
        if (r() < 0.8) P(u, 0, y, B.rail, al ? railA : railC, 0);
        if ((u - s) % 5 === 2 && r() < 0.92) { for (const v of [-1, 1]) { P(u, v, y, FE, 0, 0); P(u, v, y + 1, FE, 0, 0); P(u, v, y + 2, PL, 0, 0); } if (r() < 0.75) P(u, 0, y + 2, PL, 0, 0); if (r() < 0.2) P(u + 1, r() < 0.5 ? 1 : -1, y + 2, B.lantern, 1, 0); }
        if (r() < 0.11) { const v = r() < 0.5 ? -2 : 2, yy = y + Math.floor(r() * 3), q = r(), id = y < 18 ? (q < 0.12 ? B.ore_diamond : q < 0.5 ? B.ore_gold : B.ore_iron) : (q < 0.42 ? B.ore_coal : q < 0.86 ? B.ore_iron : B.ore_gold); P(u, v, yy, id, 0, 3); if (r() < 0.5) P(u, v, Math.min(y + 2, yy + 1), id, 0, 3); }
        if (r() < 0.03) P(u, r() < 0.5 ? 1 : -1, y, B.gravel, 0, 0); else if (r() < 0.03) P(u, r() < 0.5 ? 1 : -1, y, B.mushroom_brown, 0, 0);
      }
    };
    // 入口の かいだん
    for (let i = 0; i < n; i++) { const a = 6 + i, y = M.y - i; box(a, a, y, y + 3, c0 - 1, c0 + 1, B.cobble); for (let v = -1; v <= 1; v++) deco.push([a, y, c0 + v, B.stairs_cobble || B.stairs_oak, (dA + 2) & 3, 0]); if (i > 2 && i % 6 === 4) { for (const v of [-1, 1]) { deco.push([a, y + 1, c0 + v, FE, 0, 0], [a, y + 2, c0 + v, FE, 0, 0], [a, y + 3, c0 + v, PL, 0, 0]); } deco.push([a, y + 3, c0, PL, 0, 0]); if (i % 12 === 4) deco.push([a + 1, y + 2, c0 + 1, B.lantern, 1, 0]); } }
    const aE = 6 + n, gA = Math.min(58, aE + 3); box(aE, gA + 1, Y, Y + 3, c0 - 1, c0 + 1);
    // たての大通り と そこから のびる 横穴
    run(0, 5, 58, gA, Y);
    const side = []; for (let c = 8 + Math.floor(r() * 4); c <= 56; c += 9 + Math.floor(r() * 4)) if (Math.abs(c - c0) > 5) side.push(c);
    const ends = []; for (const c of side) { const len = 14 + Math.floor(r() * 24), s = Math.max(7, gA - 2 - len); run(1, s, gA - 2, c, Y); ends.push([s, c]); }
    if (ends.length > 2) { const a = Math.max(ends[0][0], ends[1][0]) + 5; if (a < gA - 7 && (ends[0][1] < c0) === (ends[1][1] < c0)) run(0, ends[0][1] + 2, ends[1][1] - 2, a, Y); }   // 横穴どうしを つなぐ
    // 行きどまりの 小部屋：倉庫・休けい所・くずれた所
    const kinds = ['ko', 'yasu', 'kuzu', 'ko', 'yasu'], deep = Math.floor(r() * ends.length);
    ends.forEach(([a, c], i) => {
      if (i === deep) return; const k = kinds[(i + Math.floor(r() * 2)) % 5], a0 = Math.max(2, a - 6), lo = Math.max(2, c - 3), hi = Math.min(61, c + 3); box(a0, a - 1, Y, Y + 3, lo, hi);
      for (const [p, q] of [[a0, lo], [a0, hi], [a - 1, lo], [a - 1, hi]]) for (let y = 0; y < 4; y++) deco.push([p, Y + y, q, LG, 0, 0]);
      deco.push([a0 + 2, Y + 3, c, B.lantern, 1, 0]);
      if (k === 'ko') { deco.push([a0, Y, c - 1, PL, 0, 0], [a0, Y + 1, c - 1, B.hay, 0, 0], [a0, Y, c + 1, LG, 0, 0], [a0 + 1, Y, hi, B.cobble, 0, 0], [a0 + 2, Y, hi, B.cobble, 0, 0], [a0 + 1, Y + 1, hi, B.ore_iron, 0, 0]); deco.push(() => chest(a0, Y, c, dA, rollLoot(r, lootMine(), 5, 8))); }
      else if (k === 'yasu') { deco.push([a0 + 2, Y, c, B.campfire, 0, 0], [a0 + 1, Y, lo, B.crafting_table, 0, 0], [a0 + 2, Y, lo, B.furnace, dC, 0], [a0 + 1, Y, hi, B.hay, 0, 0], [a0 + 3, Y, hi, B.hay, 0, 0]); deco.push(() => sign(a0, Y, c + 1, MINE_SIGN[Math.floor(r() * MINE_SIGN.length)])); deco.push(() => chest(a0, Y, c, dA, rollLoot(r, lootMine(), 3, 5))); }
      else { for (let u = 0; u < 5; u++) for (let v = lo; v <= hi; v++) { const hh = Math.floor((4 - u) * 0.9 + r() * 1.3); for (let y = 0; y < Math.min(4, hh); y++) deco.push([a0 + u, Y + y, v, r() < 0.6 ? B.gravel : B.cobble, 0, 0]); } deco.push(() => chest(a0, Y, c, dA, rollLoot(r, lootMine(), 7, 10))); }   // くずれた土の おくに 箱（ほって 見つける）
    });
    // 親方の部屋：もう1だん 下。横穴の おくの かいだんを 下りる
    if (ends.length) {
      const [a1, c1] = ends[deep], dep = Math.min(9, Y - 9), sg = c1 < 32 ? 1 : -1; box(Math.max(2, a1 - 3), a1 - 1, Y, Y + 2, c1 - 1, c1 + 1); const aS = Math.max(3, a1 - 2);
      for (let i = 1; i <= dep; i++) { const c = c1 + sg * (i + 1), y = Y - i; box(aS - 1, aS + 1, y, y + 3, c, c, B.cobble); for (let v = -1; v <= 1; v++) deco.push([aS + v, y, c, B.stairs_cobble || B.stairs_oak, sg > 0 ? (dC + 2) & 3 : dC, 0]); }
      const y = Y - dep, cs = c1 + sg * (dep + 2), ca = cs + sg * 4, ra0 = Math.max(2, aS - 4), ra1 = Math.min(61, ra0 + 8), cl = Math.min(cs, cs + sg * 8), ch = Math.max(cs, cs + sg * 8), am = (ra0 + ra1) >> 1; box(ra0, ra1, y, y + 5, cl, ch, B.stone_bricks);
      for (let a = ra0; a <= ra1; a++) for (let c = cl; c <= ch; c++) { deco.push([a, y - 1, c, r() < 0.3 ? B.mossy_bricks : r() < 0.2 ? B.cracked_bricks : B.stone_bricks, 0, 0]); }
      for (const a of [ra0, ra1]) for (const c of [cl, ch]) for (let yy = 0; yy < 6; yy++) deco.push([a, y + yy, c, LG, 0, 0]);
      const back = cs + sg * 7, faceIn = sg > 0 ? (dC + 2) & 3 : dC;
      for (let a = am - 2; a <= am + 2; a++) for (let c = 0; c < 2; c++) deco.push([a, y, back + sg * c, B.chiseled_bricks, 0, 0]); deco.push([am - 2, y + 1, back, B.gold_block, 0, 0], [am + 2, y + 1, back, B.gold_block, 0, 0], [am - 1, y + 1, back + sg, B.kessho_block, 0, 0], [am + 1, y + 1, back + sg, B.kessho_block, 0, 0]);
      for (const a of [am - 2, am + 2]) deco.push([a, y + 5, ca, B.lantern, 1, 0]);
      for (let a = ra0 + 1; a < ra1; a++) deco.push([a, y, ca, B.rail, railA, 0]);
      deco.push(() => { const it = rollLoot(r, lootOyakata(), 6, 9); it[13] = { id: I.oyakata, n: 1, d: 0 }; chest(am, y + 1, back, faceIn, it); }); deco.push(() => sign(am + 1, y + 1, back, 'おやかたの\nツルハシ\nだいじに つかえ')); const D = at(am, back); M.dx = D[0]; M.dy = y + 1; M.dz = D[1];
    }
    // 入口：地上の 小屋がけ。遠くから 見える 高い柱と あかり
    const y1 = M.y; for (let a = 3; a <= 8; a++) for (let c = c0 - 3; c <= c0 + 3; c++) { for (let y = y1 + 1; y <= y1 + 7; y++) deco.push([a, y, c, 0, 0, 0]); if (!(a >= 6 && Math.abs(c - c0) <= 1)) { deco.push([a, y1, c, r() < 0.5 ? B.cobble : B.coarse_dirt, 0, 0]); for (let d = 1; d < 5; d++) deco.push([a, y1 - d, c, B.dirt, 0, 1]); } }
    for (const c of [c0 - 2, c0 + 2]) { for (let y = 1; y <= 5; y++) { deco.push([5, y1 + y, c, LG, 0, 0]); deco.push([8, y1 + y, c, y < 4 ? LG : 0, 0, 0]); } } for (let c = c0 - 3; c <= c0 + 3; c++) { deco.push([5, y1 + 5, c, PL, 0, 0], [6, y1 + 5, c, PL, 0, 0], [7, y1 + 4, c, PL, 0, 0], [8, y1 + 4, c, PL, 0, 0]); }
    deco.push([5, y1 + 4, c0 - 1, B.lantern, 1, 0], [5, y1 + 4, c0 + 1, B.lantern, 1, 0], [3, y1 + 1, c0 + 3, B.cobble, 0, 0], [4, y1 + 1, c0 + 3, B.ore_coal, 0, 0], [3, y1 + 2, c0 + 3, B.cobble, 0, 0], [3, y1 + 1, c0 - 3, B.hay, 0, 0], [3, y1 + 1, c0, B.rail, railA, 0], [4, y1 + 1, c0, B.rail, railA, 0]);
    deco.push(() => { put(4, y1 + 1, c0 - 2, B.sign, (dA + 2) & 3); const q = at(4, c0 - 2); ents.push({ x: q[0], y: y1 + 1, z: q[1], t: 'sign', s: 'ふるい こうざん\nきけん！\nおたからあり？' }); });
    for (const q of seal) put(q[0], q[1], q[2], B.stone, 0, 2); for (const q of hole) if (q[1] < M.y + 1 || q[0] <= 8) put(q[0], q[1], q[2], 0); else put(q[0], q[1], q[2], 0, 0, 4);
    for (const q of deco) if (typeof q === 'function') q(); else put(q[0], q[1], q[2], q[3], q[4], q[5]);
    return M;
  }
  ruinZone(wx, wz) {   // 入口の上には 木を 生やさない
    if (super.ruinZone(wx, wz)) return true; const M = this.mines.get((wx >> 6) + ',' + (wz >> 6)); return !!M && Math.abs(wx - M.x) <= 8 && Math.abs(wz - M.z) <= 8;
  }
  genChunk(cx, cz) {
    for (let k = 0; k < 4; k++) this.mine((cx + (k & 1 ? 1 : -1)) >> 2, (cz + (k & 2 ? 1 : -1)) >> 2); const M = this.mine(cx >> 2, cz >> 2);
    const r = super.genChunk(cx, cz), x0 = cx * 16, z0 = cz * 16, blocks = new Uint16Array(CVOL), meta = r.meta, ents = r.ents; blocks.set(r.blocks);
    this.kinokoCave(blocks, meta, x0, z0); this.geode(blocks, meta, x0, z0, M);
    const L = M && M.ops.get(cx + ',' + cz);
    if (L) for (let i = 0; i < L.length; i += 4) {
      const j = L[i], id = L[i + 1], md = L[i + 3], cur = blocks[j];
      if (md === 1) { if (!OPAQUE[cur]) { blocks[j] = id; meta[j] = L[i + 2]; } } else if (md === 2) { if (FLUID[cur]) { blocks[j] = B.stone; meta[j] = 0; } } else if (md === 3) { if (G4_STONE[cur]) blocks[j] = id; } else if (md === 4) { if (OPAQUE[cur]) blocks[j] = 0; } else { blocks[j] = id; meta[j] = L[i + 2]; }
    }
    if (M) for (const e of M.ents) if ((e.x >> 4) === cx && (e.z >> 4) === cz) { const o = { i: (e.y << 8) | ((e.z & 15) << 4) | (e.x & 15), t: e.t }; if (e.t === 'chest') { o.g = 1; o.items = e.items.map(q => q ? { ...q } : null); } else o.s = e.s; ents.push(o); }
    let maxY = 126;
    for (; maxY > 0; maxY--) { let any = false; const base = maxY << 8; for (let i = 0; i < 256; i++) if (blocks[base + i]) { any = true; break; } if (any) break; }
    if (maxY < 126) maxY++;
    return { blocks, meta, biome: r.biome, maxY, ents };
  }
  // ひかりキノコの大洞窟：何もなかった洞窟の 一部に、青く光る 大きなキノコの森
  kinokoCave(blocks, meta, x0, z0) {
    const seed = this.seed, big = [];
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const wx = x0 + x, wz = z0 + z, v = this.nZ.n2(wx * 0.0125, wz * 0.0125), k = this.nK.n2(wx * 0.011, wz * 0.011); if (!(k > 0.12 && v < 0.33 && v > -0.37 && Math.abs(v) > 0.12)) continue;
      const col = (z << 4) | x, top = Math.min(this.gH[(z + 4) * 24 + x + 4] - 7, 52);
      for (let y = 9; y < top; y++) {
        const i = (y << 8) | col, dn = blocks[i - 256]; if (blocks[i] !== 0 || G4_STONE[dn] !== 1) continue; const a = rand3(wx, y, wz, seed ^ 0x5A1), b = rand3(wx, y, wz, seed ^ 0x5A2);
        if (dn < B.ore_coal || dn > B.ore_glow) blocks[i - 256] = b < 0.72 ? B.mycelium : B.moss;
        if (a < 0.1) blocks[i] = B.hikari_kinoko; else if (a < 0.13) blocks[i] = b < 0.5 ? B.mushroom_brown : B.mushroom_red;
        if (a > 0.955 && x > 2 && x < 13 && z > 2 && z < 13) { let up = 0; while (up < 14 && blocks[i + (up + 1) * 256] === 0) up++; if (up >= 5) big.push([x, y, z, up, b]); }
      }
    }
    const done = [];
    for (const [x, y, z, up, b] of big) {
      if (done.some(q => Math.hypot(q[0] - x, q[2] - z) < 4.2 && Math.abs(q[1] - y) < 8)) continue; done.push([x, y, z]);
      const hh = Math.min(up - 1, 3 + Math.floor(b * 7)), rad = hh > 5 ? 3 : 2, set = (X, Y, Z, id) => { if (X < 0 || X > 15 || Z < 0 || Z > 15) return; const j = (Y << 8) | (Z << 4) | X; if (blocks[j] === 0 || SHAPE[blocks[j]] === S_CROSS) { blocks[j] = id; meta[j] = 0; } };
      for (let j = 0; j < hh; j++) set(x, y + j, z, B.mush_stem);
      for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) { const m = Math.max(Math.abs(dx), Math.abs(dz)), cn = Math.abs(dx) === rad && Math.abs(dz) === rad; if (cn) continue; if (m === rad) set(x + dx, y + hh - 1, z + dz, B.hikari_kasa); else set(x + dx, y + hh, z + dz, B.hikari_kasa); }
    }
  }
  // 水晶玉：岩の中に うもれた 光る玉。洞窟や 坑道が ふれると 中が見える
  geode(blocks, meta, x0, z0, M) {
    const r = mulberry32(hash2(x0, z0, this.seed ^ 0x6E0DE)); if (r() > 0.05) return;
    const x = 7 + Math.floor(r() * 2), z = 7 + Math.floor(r() * 2), y = 14 + Math.floor(r() * 24), R = 4.2 + r() * 1.6; if (M && Math.abs(y - M.Y) < 14) return; if (this.gH[(z + 4) * 24 + x + 4] < y + 14) return;
    for (let dy = -7; dy <= 7; dy++) for (let c = -7; c <= 7; c++) for (let a = -7; a <= 7; a++) {
      const X = x + a, Z = z + c; if (X < 0 || X > 15 || Z < 0 || Z > 15) continue; const d = Math.sqrt(a * a + c * c + dy * dy * 1.15) + (rand3(x0 + X, y + dy, z0 + Z, this.seed ^ 0x6E1) - 0.5) * 0.7, i = ((y + dy) << 8) | (Z << 4) | X;
      if (d < R - 1.9) { blocks[i] = 0; meta[i] = 0; } else if (d < R - 0.95) blocks[i] = rand3((x0 + X) >> 1, (y + dy) >> 1, (z0 + Z) >> 1, this.seed ^ 0x6E2) < 0.42 ? B.kessho_block : rand3(x0 + X, y + dy, z0 + Z, this.seed ^ 0x6E3) < 0.4 ? B.quartz_block : B.diorite; else if (d < R) blocks[i] = B.quartz_block; else if (d < R + 0.9 && (G4_STONE[blocks[i]] || FLUID[blocks[i]])) blocks[i] = B.andesite;
    }
    for (let dy = -6; dy <= 6; dy++) for (let c = -6; c <= 6; c++) for (let a = -6; a <= 6; a++) { const X = x + a, Z = z + c; if (X < 1 || X > 14 || Z < 1 || Z > 14) continue; const i = ((y + dy) << 8) | (Z << 4) | X; if (blocks[i] === 0 && (blocks[i - 256] === B.kessho_block || blocks[i - 256] === B.diorite || blocks[i - 256] === B.quartz_block) && r() < 0.38) blocks[i] = B.kessho; }
  }
}
GENS[6] = WorldGen6;
