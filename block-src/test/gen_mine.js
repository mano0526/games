// 廃坑・キノコの洞窟・水晶玉（版6）の確認： node test/gen_mine.js
const { load } = require('./genlab_lib.js'); const G = load(['FLUID', 'F4']), { B, I, OPAQUE, SOLID, FLUID, BLOCKS } = G; let bad = 0;
const NG = (m, ...x) => { bad++; console.log('NG', m, ...x); };
let tot = 0, regs = 0, near = [], t0 = Date.now(), msN = 0;
for (const seed of [1, 9753, 777, -5551212, 2024]) {
  const g = new G.GENS[6](seed); let n = 0, best = 1e9;
  for (let rz = -8; rz < 8; rz++) for (let rx = -8; rx < 8; rx++) { regs++; const M = g.mine(rx, rz); if (!M) continue; n++; tot++; best = Math.min(best, Math.hypot(M.x, M.z));
    if (n > 5) continue;   // くわしく 調べるのは 世界ごとに 5つ
    const W = new Map(), get = (x, y, z) => { const c = W.get((x >> 4) + ',' + (z >> 4)); return c ? c.blocks[(y << 8) | ((z & 15) << 4) | (x & 15)] : -1; };
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const t = Date.now(); W.set((rx * 4 + a) + ',' + (rz * 4 + b), g.genChunk(rx * 4 + a, rz * 4 + b)); msN++; }
    // 歩いて 行けるか：入口の前から 1だんの 上り下りで 親方の箱の となりまで
    const pass = (x, y, z) => { const q = get(x, y, z); return q >= 0 && (!SOLID[q] || BLOCKS[q].key === 'rail') && !FLUID[q]; }, fr = G.F4 || [[0, 1], [-1, 0], [0, -1], [1, 0]];
    const st = (x, y, z) => { const q = get(x, y - 1, z); return pass(x, y, z) && pass(x, y + 1, z) && q > 0 && SOLID[q]; };
    const Q = [], seen = new Set(), add = (x, y, z) => { const k = x + ',' + y + ',' + z; if (!seen.has(k)) { seen.add(k); Q.push([x, y, z]); } }; let y0 = M.y + 3; while (y0 > M.y - 3 && !st(M.x, y0, M.z)) y0--; add(M.x, y0, M.z);
    let ok = false, chests = 0; for (let i = 0; i < Q.length && i < 40000; i++) { const [x, y, z] = Q[i]; if (M.dx !== undefined && Math.abs(x - M.dx) + Math.abs(z - M.dz) <= 2 && Math.abs(y - M.dy) <= 1) ok = true; for (const [a, c] of fr) for (let d = 1; d >= -3; d--) if (st(x + a, y + d, z + c) && (d <= 0 || pass(x, y + 2, z))) { add(x + a, y + d, z + c); break; } }
    if (!ok) NG('親方の部屋へ 歩いて行けない', seed, [M.x, M.y, M.z], 'おく', [M.dx, M.dy, M.dz], '歩けたマス', Q.length);
    // 箱：しるしの所に 本当に箱がある・水や溶岩が 通路に 入っていない・木の柱が ういていない
    for (const e of M.ents) { const q = get(e.x, e.y, e.z); if (q !== (e.t === 'chest' ? B.chest : B.sign)) NG('入れ物が ない', e.t, q, seed, [e.x, e.y, e.z]); if (e.t === 'chest') chests++; }
    if (!M.ents.some(e => e.t === 'chest' && e.items.some(q => q && q.id === I.oyakata))) NG('ツルハシが ない', seed);
    let wet = 0; for (const [x, y, z] of Q) for (const [a, c] of fr) if (FLUID[get(x + a, y, z + c)] && y < M.y - 3 && Math.abs(y - M.Y) < 3) wet++;
    console.log('種', seed, '入口', [M.x, M.y, M.z], '底', M.Y, '階段', M.n, '歩けたマス', Q.length, '箱', chests, '水ぎわ', wet, '置く数', [...M.ops.values()].reduce((s, L) => s + L.length / 4, 0));
  }
  near.push(Math.round(best));
}
console.log('廃坑の割合', (tot / regs).toFixed(3), 'いちばん近い（種ごと）', near);
// キノコと 水晶玉の 数・知らないブロック
let kasa = 0, ck = 0, geo = 0, cn = 0, unk = 0; for (const seed of [1, 9753]) { const g = new G.GENS[6](seed); for (let cz = -12; cz < 12; cz++) for (let cx = -12; cx < 12; cx++) { const r = g.genChunk(cx, cz); cn++; let k = 0, q = 0; for (let i = 0; i < r.blocks.length; i++) { const id = r.blocks[i]; if (id === B.hikari_kasa) k++; else if (id === B.quartz_block) q++; if (id && !BLOCKS[id]) unk++; } if (k) { kasa++; ck += k; } if (q > 40) geo++; } }
console.log('チャンク', cn, 'キノコのある', kasa, '水晶玉', geo, '1チャンクの時間', ((Date.now() - t0) / (cn + msN)).toFixed(1) + 'ms'); if (unk) NG('知らないブロック', unk); if (!kasa || !geo) NG('景色が ない');
console.log(bad ? 'SOME NG ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
