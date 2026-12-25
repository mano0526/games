// 地形の版5の 建物：数・となりへの はみ出しなし・宝箱・版4と同じ地面・水の中が ぬけていないか   node test/gen_sites.js [種の数]
const { load } = require('./genlab_lib.js'); const G = load(['G5_KIND']), { B, BIOME } = G; let bad = 0; const ok = (n, c, x) => { console.log((c ? 'OK  ' : 'NG  ') + n, x === undefined ? '' : x); if (!c) bad++; };
const cnt = {}, near = []; let chunks = 0, noChest = 0, diffG = 0, leak = 0, made = 0, bare = 0, air = 0;
for (let s = 1; s <= +(process.argv[2] || 4); s++) {
  const g = new G.GENS[5](s * 7919), g4 = new G.GENS[4](s * 7919), L = []; let bd = 1e9;
  for (let cz = -40; cz <= 40; cz++) for (let cx = -40; cx <= 40; cx++) { chunks++; const S = g.site(cx, cz); if (!S) continue; cnt[S.k] = (cnt[S.k] || 0) + 1; if (S.k !== 'reef') bd = Math.min(bd, Math.hypot(S.x, S.z)); L.push([S, cx, cz]); }
  near.push(Math.round(bd)); const seen = {};
  for (const [S, cx, cz] of L) { if ((seen[S.k] = (seen[S.k] || 0) + 1) > 4) continue; made++; const r = g.genChunk(cx, cz), q = g4.genChunk(cx, cz); if (S.k !== 'reef' && !r.ents.some(e => e.t === 'chest' && r.blocks[e.i] === B.chest)) noChest++;
    for (const e of r.ents) if (e.items) for (const it of e.items) if (it && !G.ITEMS[it.id]) { bare++; }
    for (let i = 0; i < r.blocks.length; i++) { const id = r.blocks[i]; if (id === undefined || (id && !G.BLOCKS[id])) bare++; if (id === 0 && q.blocks[i] === B.water) air++; }
    const n = g.genChunk(cx + 1, cz), n4 = g4.genChunk(cx + 1, cz); if (!g.site(cx + 1, cz)) for (let i = 0; i < 4096 * 3; i++) if (n.blocks[i] !== n4.blocks[i]) diffG++; }
}
console.log(JSON.stringify(cnt), 'チャンク', chunks, ' 最初の場所から いちばん近い建物', near.join(' '));
ok('6種類ぜんぶ 出る', Object.keys(G.G5_KIND).every(k => cnt[k] > 0)); ok('宝箱がある', noChest === 0, noChest + '/' + made); ok('ない番号を 使っていない', bare === 0, bare); ok('水の中に 空気の穴が ない', air === 0, air); ok('となりの区画の 地面は 版4と同じ', diffG === 0, diffG);
process.exit(bad ? 1 : 0);
