// 地形の版を 絵で見る： node test/gen_view.js 種 版 中心x 中心z 出力  … 上半分＝上から（高さの影つき）、下＝断面2本
const { load, png } = require('./genlab_lib.js');
const G = load(); const [, , sd = 777, gv = 4, X0 = 0, Z0 = 0, out = '/tmp/kk/gv.png'] = process.argv;
const g = new G.GENS[+gv](+sd), N = 20, W = N * 16, R = N >> 1, cx0 = (X0 >> 4) - R, cz0 = (Z0 >> 4) - R, B = G.B, ch = new Map(); let t = Date.now();
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) ch.set(x + ',' + z, g.genChunk(cx0 + x, cz0 + z));
const ms = (Date.now() - t) / N / N;
const at = (x, y, z) => { const c = ch.get((x >> 4) + ',' + (z >> 4)); return c.blocks[(y << 8) | ((z & 15) << 4) | (x & 15)]; };
const col = {}; const C = (k, r, g2, b) => { if (B[k] !== undefined) col[B[k]] = [r, g2, b]; };
C('grass', 96, 170, 70); C('dirt', 130, 90, 60); C('stone', 128, 128, 128); C('andesite', 150, 150, 145); C('diorite', 200, 200, 200); C('granite', 160, 115, 95); C('mossy_cobble', 100, 125, 90); C('water', 50, 90, 210); C('sand', 226, 214, 160); C('gravel', 145, 140, 135); C('snow_block', 245, 248, 252); C('snow_layer', 250, 252, 255); C('lava', 255, 110, 20); C('kessho', 120, 230, 255); C('kessho_block', 80, 180, 230); C('hikari_tsuru', 255, 230, 90); C('moss', 60, 150, 50); C('tsurara', 180, 150, 120); C('takenoko_ishi', 180, 150, 120); C('ice', 170, 210, 250); C('ore_diamond', 90, 255, 240); C('ore_gold', 255, 220, 40);
const H = 128, S = 3, rgb = new Uint8Array(W * S * (W * S + 2 * H * S) * 3), WW = W * S;
const px = (x, y, c) => { for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) { const o = ((y * S + a) * WW + x * S + b) * 3; rgb[o] = c[0]; rgb[o + 1] = c[1]; rgb[o + 2] = c[2]; } };
const hs = new Int16Array(W * W);
for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { let y = 126; while (y > 0 && !at(x, y, z)) y--; hs[z * W + x] = y; }
for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { const y = hs[z * W + x], id = at(x, y, z), c = col[id] || (G.ISLEAF[id] ? [40, 110, 40] : G.ISLOG[id] ? [100, 70, 40] : [170, 120, 90]); const dx = x ? y - hs[z * W + x - 1] : 0, dz = z ? y - hs[(z - 1) * W + x] : 0, k = Math.max(0.35, Math.min(1.35, 0.6 + y / 190 + (dx + dz) * 0.06)); px(x, z, c.map(v => Math.min(255, v * k))); }
for (let s = 0; s < 2; s++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const id = s ? at(W >> 1, y, x) : at(x, y, W >> 1); px(x, W + s * H + H - 1 - y, id ? col[id] || (G.ISLEAF[id] ? [40, 110, 40] : [120, 100, 90]) : y > 90 ? [190, 215, 245] : [18, 18, 26]); }
png(out, WW, W * S + 2 * H * S, rgb); console.log('1区画', ms.toFixed(1), 'ms', out);
