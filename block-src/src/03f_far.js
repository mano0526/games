// ===== 03f_far.js : 遠くの地形（遠景）の 高さと種類だけを 4マスおきに もとめる（作業スレッドと共用） =====
// 絵のためだけの物。ぶつかったり 掘ったりはできない。歩いて近づくと 本物のブロックに かわる
const FAR_T = 64, FAR_C = 4, FAR_N = FAR_T / FAR_C;   // 1まいの大きさ（マス）、1こまの大きさ、こまの数
// 種類の番号：0〜7 草（色の種類 BIOME_TINT）／8 砂／9 石／10 雪／11 水／12 赤い砂／13 キノコの土／14 氷／16〜 葉（16 オーク 17 シラカバ 18 マツ 19 サクラ 20 マホガニー 21 アカシア 22 クルミ）
const FAR_TREE = []; { const T = (b, p, ...k) => { FAR_TREE[b] = [p, k]; };
  T(BIOME.FOREST, 0.62, 16, 16, 17); T(BIOME.BIRCH, 0.6, 17); T(BIOME.CHERRY, 0.45, 19); T(BIOME.DARK, 0.82, 22); T(BIOME.JUNGLE, 0.8, 20); T(BIOME.SAVANNA, 0.12, 21); T(BIOME.SWAMP, 0.35, 16); T(BIOME.TAIGA, 0.55, 18);
  T(BIOME.SNOW_TAIGA, 0.48, 18); T(BIOME.OLD_TAIGA, 0.62, 18); T(BIOME.PLAINS, 0.025, 16); T(BIOME.FLOWER, 0.022, 16, 17); T(BIOME.MOUNTAIN, 0.07, 18); T(BIOME.MEADOW, 0.03, 18, 16); T(BIOME.SNOW, 0.035, 18); }
function farTile(g, tx, tz) {
  const M = FAR_N + 2, h = new Int16Array(M * M), k = new Uint8Array(M * M), tr = new Uint8Array(M * M), x0 = tx * FAR_T, z0 = tz * FAR_T, st = FAR_C;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = x0 + (i - 1) * st + 2, z = z0 + (j - 1) * st + 2, o = j * M + i; let y = g.column(x, z); const b = g.colB, cold = g.colCold; let c;
    if (y < SEA) { y = SEA; c = cold ? 14 : 11; }
    else if (b === BIOME.DESERT || b === BIOME.BEACH) c = 8; else if (b === BIOME.BADLANDS) c = 12; else if (b === BIOME.MOUNTAIN) c = 9; else if (cold || b === BIOME.SNOW_PEAK) c = 10; else if (b === BIOME.MUSHROOM) c = 13; else c = BIOME_TINT[b];
    h[o] = y; k[o] = c;
    const T = FAR_TREE[b]; if (T && c !== 11 && c !== 14 && y <= 108) { const r = rand2(x, z, g.seed ^ 0xFA2); if (r < T[0]) tr[o] = T[1][Math.floor(r * 7919) % T[1].length]; }
  }
  // 急な所は 岩の色に。木も生えない
  const h0 = h.slice();
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const o = j * M + i; let d = 0; if (i) d = Math.max(d, Math.abs(h0[o] - h0[o - 1])); if (i < M - 1) d = Math.max(d, Math.abs(h0[o] - h0[o + 1])); if (j) d = Math.max(d, Math.abs(h0[o] - h0[o - M])); if (j < M - 1) d = Math.max(d, Math.abs(h0[o] - h0[o + M]));
    if (d >= 6 && k[o] !== 11 && k[o] !== 12 && k[o] !== 10) { k[o] = 9; continue; }
    if (tr[o] && d < 6) { h[o] += 4 + Math.floor(rand2(i + tx * 17, j + tz * 31, 77) * (tr[o] === 18 ? 6 : 3)); k[o] = tr[o]; }
  }
  return { h, k, g: h0 };
}
