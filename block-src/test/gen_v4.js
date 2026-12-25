// 版4の地形の確認： node test/gen_v4.js [種…]   水もれ・支えのない草花・幹から遠い葉・湖と滝の数・速さ
const { load } = require('./genlab_lib.js'); const G = load(['SOIL', 'FLUID', 'F4', 'LAKE_CELL', 'farTile']); const { B, BLOCKS, OPAQUE, ISLEAF, ISLOG, SHAPE, FLUID, SOIL, SEA } = G;
const seeds = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [777, 1, 5]; let bad = 0;
for (const seed of seeds) {
  const g = new G.GENS[4](seed), N = 16, ch = new Map(), t = Date.now(), c0 = { leak: 0, leakU: 0, sup: 0, orphan: 0, falls: 0, lakes: 0, over: 0 }, ex = {}; const O = [[-8, -8], [40, 12]];
  let nch = 0, hiMax = 0;
  for (const [ox, oz] of O) for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { ch.set((x + ox) + ',' + (z + oz), g.genChunk(x + ox, z + oz)); nch++; }
  const ms = (Date.now() - t) / nch, get = (x, y, z) => { const c = ch.get((x >> 4) + ',' + (z >> 4)); return c ? c.blocks[(y << 8) | ((z & 15) << 4) | (x & 15)] : -1; }, note = (k, v) => { c0[k]++; (ex[k] = ex[k] || []).length < 3 && ex[k].push(v); };
  for (const [ox, oz] of O) for (let z = (oz + 1) * 16; z < (oz + N - 1) * 16; z++) for (let x = (ox + 1) * 16; x < (ox + N - 1) * 16; x++) {
    let roof = 0;
    for (let y = 1; y < 126; y++) {
      const id = get(x, y, z); if (!id) continue; if (y > hiMax) hiMax = y;
      if (!BLOCKS[id]) { note('sup', ['知らない', id]); continue; }
      const dn = get(x, y - 1, z), up = get(x, y + 1, z);
      if (id === B.water) {
        const m = ch.get((x >> 4) + ',' + (z >> 4)).meta[(y << 8) | ((z & 15) << 4) | (x & 15)];
        if (m === 8 && dn !== B.water) note('falls', [x, y, z]); if (m === 8) { if (up !== B.water) c0.falls++; continue; }
        const open = (v) => v === 0 || (v > 0 && !OPAQUE[v] && !FLUID[v] && (SHAPE[v] === 2 || SHAPE[v] === 5));
        let l = open(dn); if (get(x, y + 1, z) !== B.water || y < SEA) for (const d of G.F4) if (open(get(x + d[0], y, z + d[1]))) l = true;
        if (l) note(y > SEA ? 'leak' : 'leakU', [x, y, z]);
      } else if (ISLEAF[id]) { let ok = false; for (let a = -4; a <= 4 && !ok; a++) for (let b = -4; b <= 4 && !ok; b++) for (let c = -4; c <= 4; c++) if (ISLOG[get(x + a, y + b, z + c)]) { ok = true; break; } if (!ok) note('orphan', [x, y, z]); }
      else { const s = BLOCKS[id].support; if (s === 'soil' && !SOIL[dn] || s === 'solid' && !OPAQUE[dn] && !ISLEAF[dn] || s === 'hang' && up !== id && !OPAQUE[up] || s === 'stack' && dn !== id && !OPAQUE[dn] || s === 'water' && dn !== B.water || s === 'sandy' && !SOIL[dn] && dn !== B.sand && dn !== B.red_sand && !(dn >= B.terracotta && dn <= B.terracotta_brown)) note('sup', [BLOCKS[id].name, x, y, z, dn > 0 ? BLOCKS[dn].name : dn]); }
    }
  }
  for (const L of g.lakes.values()) if (L) c0.lakes++;
  const t2 = Date.now(); for (let k = 0; k < 40; k++) G.farTile(g, 30 + k, k);
  console.log('種', seed, '1区画', ms.toFixed(1), 'ms  遠景1まい', ((Date.now() - t2) / 40).toFixed(1), 'ms  いちばん高い', hiMax, JSON.stringify(c0), JSON.stringify(ex)); bad += c0.leak + c0.sup + c0.orphan;
}
console.log(bad ? '直す所 ' + bad : 'OK'); process.exit(bad ? 1 : 0);
