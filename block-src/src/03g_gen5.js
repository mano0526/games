// ===== 03g_gen5.js : 地形の版5（沈没船・海のほこら・砂の宮・氷のいえ・野営地・サンゴ礁） =====
// 出した後は 変えない（変えるときは 版6を足す）。地面の式は 版4と まったく同じなので、版4で始めた世界でも まだ行っていない区画に出る。
// 建物は どれも 1つのチャンク（16×16）の中に おさめる：となりの区画の版が ちがっても 半分だけに ならないように。
function lootWreck() {
  return [[I.takara_map, 1, 1, 8], [I.jade, 1, 4, 8], [I.gold_ingot, 1, 4, 8], [I.iron_ingot, 2, 6, 8], [I.yakizakana, 2, 4, 7], [I.string, 2, 6, 5], [I.rod, 1, 1, 3], [I.boat, 1, 1, 2], [I.diamond, 1, 1, 2], [I.glass_bottle, 1, 3, 4]];
}
function lootShrine() {
  return [[I.gold_ingot, 2, 6, 8], [I.jade, 2, 6, 8], [I.diamond, 1, 2, 4], [I.golden_apple, 1, 1, 3], [I.glow_dust, 3, 8, 8], [I.kessho_kakera, 2, 6, 6], [I.shio_mamori, 1, 1, 3], [I.takara_map, 1, 1, 4]];
}
function lootSand() {
  return [[I.gold_ingot, 2, 7, 10], [I.diamond, 1, 3, 4], [I.golden_apple, 1, 1, 3], [I.hone, 2, 6, 7], [I.jade, 2, 5, 7], [I.iron_ingot, 2, 6, 7], [B.hajike_box, 1, 3, 4], [I.saddle, 1, 1, 3], [I.takara_map, 1, 1, 3]];
}
function lootCamp() {
  return [[I.bread, 2, 4, 10], [I.apple, 2, 4, 8], [B.torch, 4, 10, 8], [I.coal, 2, 6, 7], [I.string, 2, 4, 6], [I.arrow, 4, 10, 5], [I.rod, 1, 1, 4], [I.takara_map, 1, 1, 4], [I.iron_ingot, 1, 3, 4], [I.carrot, 2, 4, 5]];
}
const G5_KIND = { wreck: '沈没船', shrine: '海のほこら', sand: '砂の宮', ice: '氷のいえ', camp: '野営地', reef: 'サンゴ礁' };

class WorldGen5 extends WorldGen4 {
  constructor(seed) { super(seed); this.sites = new Map(); }
  // そのチャンクの 建物（なければ null）。{k 種類, x, z まん中, y 地面の高さ, f 向き, r 半分の大きさ}
  site(cx, cz) {
    const k = cx + ',' + cz; let S = this.sites.get(k);
    if (S === undefined) { S = this.planSite(cx, cz); this.sites.set(k, S); }
    return S;
  }
  planSite(cx, cz) {
    const h = hash2(cx, cz, this.seed ^ 0x51CE5), q = h & 1023; if (q >= 120) return null;
    const x = cx * 16 + 8, z = cz * 16 + 8, f = (h >>> 10) & 3, y = this.column(x, z), b = this.colB; if (this.colA > 0) return null;
    let k = null, r = 7;
    if (b === BIOME.OCEAN || b === BIOME.DEEP || b === BIOME.FROZEN) { if (y > SEA - 6 || y < 16) return null; if (q < 14) k = 'wreck'; else if (q < 24 && y < SEA - 9) { k = 'shrine'; r = 5; } else if (b === BIOME.OCEAN && y > SEA - 20) k = 'reef'; else return null; }
    else if (y <= SEA) return null;
    else if (b === BIOME.DESERT) { if (q < 34) k = 'sand'; else return null; }
    else if (b === BIOME.SNOW || b === BIOME.ICE || b === BIOME.SNOW_TAIGA) { if (q < 20) { k = 'ice'; r = 4; } else return null; }
    else if (b === BIOME.PLAINS || b === BIOME.FOREST || b === BIOME.FLOWER || b === BIOME.SAVANNA || b === BIOME.TAIGA || b === BIOME.BIRCH || b === BIOME.MEADOW || b === BIOME.CHERRY) { if (q < 11) { k = 'camp'; r = 4; } else return null; }
    else return null;
    if (k === 'reef') return { k, x, z, y, f, r };
    let lo = y, hi = y;
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [1, 0], [0, -1], [-1, 0]]) { const v = this.column(x + a * r, z + c * r); if (this.colA > 0) return null; if (v < lo) lo = v; if (v > hi) hi = v; }
    const sea = k === 'wreck' || k === 'shrine';
    if (hi - lo > (sea ? 6 : k === 'sand' ? 5 : 3) || (!sea && lo <= SEA) || (sea && hi > SEA - 5) || hi > 100) return null;
    if (!sea) {
      const V = this.village(Math.floor(x / VIL_CELL), Math.floor(z / VIL_CELL)); if (V && Math.abs(x - V.x) <= V.rad + 14 && Math.abs(z - V.z) <= V.rad + 14) return null;
      for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) if (this.tower(cx + d, cz + e)) return null;
      for (let n = 0; n < 4; n++) { const L = this.lake(Math.floor((x + (n & 1 ? 9 : -9)) / LAKE_CELL), Math.floor((z + (n & 2 ? 9 : -9)) / LAKE_CELL)); if (L && Math.abs(x - L.x) < 28 && Math.abs(z - L.z) < 28) return null; }
    }
    return { k, x, z, y: sea ? lo : k === 'sand' ? lo : Math.round((lo + hi) / 2), f, r };
  }
  ruinZone(wx, wz) {   // 建物の上には 木や草を 生やさない（もう決めてある物だけを見る）
    if (super.ruinZone(wx, wz)) return true;
    const S = this.sites.get((wx >> 4) + ',' + (wz >> 4)); return !!S && S.k !== 'reef' && Math.abs(wx - S.x) <= S.r + 1 && Math.abs(wz - S.z) <= S.r + 1;
  }
  genChunk(cx, cz) {
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) this.site(cx + dx, cz + dz);
    const S = this.site(cx, cz), r = super.genChunk(cx, cz); if (!S) return r;
    const x0 = cx * 16, z0 = cz * 16, blocks = new Uint16Array(CVOL), meta = r.meta, ents = r.ents, rr = mulberry32(hash2(cx, cz, this.seed ^ 0x51CE6)); blocks.set(r.blocks);
    const C = {
      rr, ents, S,
      idx: (wx, y, wz) => (y << 8) | ((wz - z0) << 4) | (wx - x0),
      inC: (wx, y, wz) => wx >= x0 && wx < x0 + 16 && wz >= z0 && wz < z0 + 16 && y > 1 && y < 126,
      get: (wx, y, wz) => C.inC(wx, y, wz) ? blocks[C.idx(wx, y, wz)] : -1,
      put(wx, y, wz, id, m) { if (!C.inC(wx, y, wz)) return; const i = C.idx(wx, y, wz); blocks[i] = id; meta[i] = m || 0; },
      fill(wx, y, wz, id) { for (let yy = y, n = 0; yy > 2 && n < 12; yy--, n++) { if (!C.inC(wx, yy, wz) || OPAQUE[blocks[C.idx(wx, yy, wz)]]) break; C.put(wx, yy, wz, id); } },
      chest(wx, y, wz, m, items, id) { C.put(wx, y, wz, id || B.chest, m); if (C.inC(wx, y, wz)) ents.push({ i: C.idx(wx, y, wz), t: 'chest', g: 1, items }); },
      // 建物の中の (a, c) → 世界の x, z（f だけ 回す）
      at: (a, c) => S.f === 0 ? [S.x + a, S.z + c] : S.f === 1 ? [S.x - c, S.z + a] : S.f === 2 ? [S.x - a, S.z - c] : [S.x + c, S.z - a],
      P(a, y, c, id, m) { const q = C.at(a, c); C.put(q[0], y, q[1], id, m); }, D: (n) => (n + S.f) & 3
    };
    (S.k === 'wreck' ? wreckBuild : S.k === 'shrine' ? shrineBuild : S.k === 'sand' ? sandBuild : S.k === 'ice' ? iceBuild : S.k === 'camp' ? campBuild : reefBuild)(C, S);
    let maxY = 126;
    for (; maxY > 0; maxY--) { let any = false; const base = maxY << 8; for (let i = 0; i < 256; i++) if (blocks[base + i]) { any = true; break; } if (any) break; }
    if (maxY < 126) maxY++;
    return { blocks, meta, biome: r.biome, maxY, ents };
  }
}
// 宝箱に かならず入る物を 足す
function lootWith(items, list) { for (const [id, n] of list) { const s = items.indexOf(null); if (s >= 0) items[s] = { id, n, d: 0 }; } return items; }

// 沈没船：かたむいて 底に うもれた木の船。船室の おくに 宝箱
function wreckBuild(C, S) {
  const Y = S.y, pl = B.planks_spruce, lg = B.log_spruce, W = B.water, bad = () => C.rr() < 0.13;
  const half = (c) => c < -5 ? 1 : c < -3 ? 2 : c > 5 ? 2 : 3;   // 船首（c = -7）は 細い
  for (let c = -7; c <= 7; c++) {
    const w = half(c), sink = c > 2 ? 1 : 0, y0 = Y - 1 - sink;
    for (let a = -w; a <= w; a++) {
      for (let y = y0 + 1; y <= y0 + 7; y++) C.P(a, y, c, y <= SEA ? W : 0);
      C.P(a, y0, c, Math.abs(a) === w ? lg : pl); const q = C.at(a, c); C.fill(q[0], y0 - 1, q[1], B.gravel);
      const rim = Math.abs(a) === w || c === -7 || c === 7;
      if (rim) for (let y = y0 + 1; y <= y0 + 3; y++) if (!bad()) C.P(a, y, c, y === y0 + 3 ? lg : pl);
      if (c > 1 && !rim && !bad()) C.P(a, y0 + 3, c, pl);   // 船室の 天井
      if (c > 1 && rim && C.rr() < 0.8) C.P(a, y0 + 4, c, pl);
    }
    if (c === 2) for (let a = -2; a <= 2; a++) for (let y = y0 + 1; y <= y0 + 2; y++) if (a && !bad()) C.P(a, y, c, pl);   // 船室の かべ（まん中は 入口）
  }
  for (let y = Y; y < Math.min(Y + 9, SEA - 1); y++) C.P(0, y, -2, lg);   // 折れた ほばしら
  for (let a = -2; a <= 2; a++) if (a && Y + 6 < SEA - 1) C.P(a, Y + 6, -2, C.rr() < 0.7 ? B.wool_white : W);
  const q = C.at(0, 6), lo = lootWith(rollLoot(C.rr, lootWreck(), 5, 8), [[I.takara_map, 1]]); C.chest(q[0], Y - 1, q[1], C.D(2), lo);
  C.P(2, Y - 1, 5, B.hay); C.P(-2, Y - 1, 5, B.lantern, 0);
}
// 海のほこら：うすく光る 石の柱の中に 宝箱
function shrineBuild(C, S) {
  const Y = S.y, W = B.water, br = () => { const v = C.rr(); return v < 0.35 ? B.mossy_bricks : v < 0.5 ? B.cracked_bricks : B.stone_bricks; };
  for (let c = -5; c <= 5; c++) for (let a = -5; a <= 5; a++) {
    const q = C.at(a, c), m = Math.max(Math.abs(a), Math.abs(c)); if (Math.abs(a) === 5 && Math.abs(c) === 5) continue;
    for (let y = Y + 1; y <= Y + 9; y++) C.put(q[0], y, q[1], y <= SEA ? W : 0);
    C.fill(q[0], Y - 1, q[1], B.stone); C.put(q[0], Y, q[1], br()); if (m <= 3) C.put(q[0], Y + 1, q[1], br());
    if (m === 3 && Math.abs(a) === 3 && Math.abs(c) === 3) { for (let y = Y + 2; y <= Y + 6; y++) if (C.rr() < 0.93 || y < Y + 4) C.put(q[0], y, q[1], B.stone_bricks); }
    if (m <= 3 && Y + 7 < SEA) { if (m === 3 ? C.rr() < 0.85 : m === 2 ? C.rr() < 0.7 : 0) C.put(q[0], Y + 7, q[1], br()); }
    if (m === 5 && !a !== !c) C.put(q[0], Y + 1, q[1], B.glow_block);
  }
  C.P(0, Y + 2, 0, B.glow_block); for (const [a, c] of [[-1, 0], [1, 0], [0, -1]]) C.P(a, Y + 2, c, B.gold_block);
  const q = C.at(0, 1); C.chest(q[0], Y + 2, q[1], C.D(0), lootWith(rollLoot(C.rr, lootShrine(), 5, 7), [[I.jade, 3]]));
}
// 砂の宮：だんだんの 四角い山。まっすぐな通路の 先に 宝の間。宝箱の前の ふみ板を ふむと、左右の かべから 矢が とぶ（とびこえるか、板を こわせば 安全）
function sandBuild(C, S) {
  const Y = S.y, sd = B.sandstone, sm = B.chiseled_sandstone, ac = B.terracotta_orange;
  for (let c = -7; c <= 7; c++) for (let a = -7; a <= 7; a++) {
    const m = Math.max(Math.abs(a), Math.abs(c)), top = 8 - m, q = C.at(a, c);
    for (let y = Y + 1; y <= Y + 12; y++) C.put(q[0], y, q[1], y - Y <= top ? (y - Y === top && ((a + c) & 3) === 0 ? sm : sd) : 0);
    C.fill(q[0], Y, q[1], sd); C.put(q[0], Y, q[1], sd);
  }
  for (let c = 2; c <= 7; c++) for (let y = 1; y <= 2; y++) C.P(0, Y + y, c, 0);   // 通路（+c が 入口）
  for (const a of [-1, 1]) for (let y = 1; y <= 3; y++) C.P(a, Y + y, 7, y === 3 ? ac : sm); C.P(0, Y + 3, 7, ac);
  for (let c = -4; c <= 1; c++) for (let a = -3; a <= 3; a++) { for (let y = 1; y <= 3; y++) C.P(a, Y + y, c, 0); C.P(a, Y, c, (a + c) & 1 ? sm : ac); }
  for (const [a, c] of [[-3, -4], [3, -4], [-3, 1], [3, 1]]) for (let y = 1; y <= 3; y++) C.P(a, Y + y, c, y === 2 ? ac : sm);
  // 宝の台：左右に かべ、まん中の 1マスが ふみ板。うちだし箱は かべの中から 1マス前を ねらう
  for (const a of [-1, 1]) { for (let c = -4; c <= -2; c++) for (let y = 1; y <= 2; y++) C.P(a, Y + y, c, sm); }
  C.P(0, Y + 1, -2, B.fumiita, 0);
  const arrows = () => { const it = new Array(27).fill(null); it[0] = { id: I.arrow, n: 6 + Math.floor(C.rr() * 6), d: 0 }; return it; };
  for (const a of [-1, 1]) { const q = C.at(a, -2); C.chest(q[0], Y + 1, q[1], C.D(a < 0 ? 3 : 1), arrows(), B.uchidashi); }
  const q = C.at(0, -4); C.chest(q[0], Y + 1, q[1], C.D(0), lootWith(rollLoot(C.rr, lootSand(), 6, 9), [[I.gold_ingot, 3]]));
  C.P(-2, Y + 1, 0, B.lantern, 0); C.P(2, Y + 1, 0, B.lantern, 0);
}
// 氷のいえ：雪の まるい家。ベッドと かまど
function iceBuild(C, S) {
  const Y = S.y, sn = B.snow_block;
  for (let c = -4; c <= 4; c++) for (let a = -4; a <= 4; a++) {
    const q = C.at(a, c), d = Math.hypot(a, c); if (d > 4.3) continue; for (let y = Y + 1; y <= Y + 8; y++) C.put(q[0], y, q[1], 0); C.fill(q[0], Y, q[1], B.dirt); C.put(q[0], Y, q[1], sn);
    for (let y = 1; y <= 4; y++) { const e = Math.hypot(a, c, y * 0.95); if (e >= 3.05 && e < 4.15) C.put(q[0], Y + y, q[1], y === 2 && Math.abs(a) === 3 && c === 0 ? B.ice : sn); }
  }
  for (let c = 2; c <= 4; c++) { C.P(0, Y + 1, c, 0); C.P(0, Y + 2, c, 0); }
  C.P(-1, Y + 1, -1, B.crafting_table); C.P(1, Y + 1, -1, B.furnace, C.D(0)); C.P(0, Y + 1, 0, B.carpet_red); C.P(2, Y + 1, 0, B.lantern, 0); C.P(-1, Y + 1, 0, B.carpet_red); C.P(1, Y + 1, 0, B.carpet_red);
  const q = C.at(0, -2); C.chest(q[0], Y + 1, q[1], C.D(0), rollLoot(C.rr, lootCamp(), 5, 7));
}
// 野営地：布のテントと たき火。はじめのうちの うれしい ひろい物
function campBuild(C, S) {
  const Y = S.y, col = [B.wool_white, B.wool_red, B.wool_blue, B.wool_yellow][Math.floor(C.rr() * 4)];
  for (let c = -4; c <= 4; c++) for (let a = -4; a <= 4; a++) { const q = C.at(a, c); if (Math.hypot(a, c) > 4.6) continue; for (let y = Y + 1; y <= Y + 9; y++) C.put(q[0], y, q[1], 0); C.fill(q[0], Y - 1, q[1], B.dirt); C.put(q[0], Y, q[1], Math.hypot(a, c - 2) < 2.3 ? B.coarse_dirt : B.grass); }
  for (let c = -4; c <= 0; c++) { C.P(-2, Y + 1, c, col); C.P(2, Y + 1, c, col); C.P(-1, Y + 2, c, col); C.P(1, Y + 2, c, col); C.P(0, Y + 3, c, col); }
  for (let a = -1; a <= 1; a++) for (let y = 1; y <= 2; y++) if (y === 1 || a === 0) C.P(a, Y + y, -4, col);
  const q = C.at(0, -3); C.chest(q[0], Y + 1, q[1], C.D(0), rollLoot(C.rr, lootCamp(), 4, 6));
  C.P(0, Y + 1, 2, B.campfire); C.P(-2, Y + 1, 3, B.log_oak); C.P(2, Y + 1, 3, B.log_oak); C.P(1, Y + 1, -2, B.lantern, 0); C.P(3, Y + 1, 1, B.hay);
}
// サンゴ礁：あたたかい 浅い海の 底に 色とりどりの かたまり
function reefBuild(C, S) {
  const cols = [B.sango_momo, B.sango_ki, B.sango_mura, B.sango_ao], n = 5 + Math.floor(C.rr() * 6);
  for (let k = 0; k < n; k++) {
    const x = S.x - 7 + Math.floor(C.rr() * 14), z = S.z - 7 + Math.floor(C.rr() * 14), id = cols[Math.floor(C.rr() * 4)], hh = 1 + Math.floor(C.rr() * 4);
    let y = SEA; while (y > 10 && !OPAQUE[C.get(x, y, z)]) y--; if (y > SEA - 4 || C.get(x, y + 1, z) !== B.water) continue;
    for (let j = 1; j <= hh && y + j < SEA - 2; j++) {
      C.put(x, y + j, z, id); if (j > 1 || hh === 1) for (const [a, c] of F4) if (C.rr() < 0.42 && C.get(x + a, y + j, z + c) === B.water) C.put(x + a, y + j, z + c, C.rr() < 0.85 ? id : cols[Math.floor(C.rr() * 4)]);
    }
  }
}
GENS[5] = WorldGen5;
