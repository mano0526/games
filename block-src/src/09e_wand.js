// ===== 09e_wand.js : さしがね（同じブロックで 面を まとめて 1だん のばす 大工の道具） =====
// かべや床に むけると、置かれる所が すけて見える。「使う」で 置く（持っている数だけ）。しゃがむと 横1列だけ
const WAND_MAX = 25;
const WAND = {
  key: '', L: [], n: 0,
  held() { const s = player.held(); return s && s.id === I.sashigane; },
  // 使える材料：同じブロック。草の面は 土でも のばせる
  mat(id) { if (player.mode === 1) return [id, 999]; const n = player.countSpec(id); if (n) return [id, n]; if (id === B.grass || id === B.podzol || id === B.mycelium) return [B.dirt, player.countSpec(B.dirt)]; return [id, 0]; },
  ok(id) { const b = BLOCKS[id], s = SHAPE[id]; return b && id && !b.ent && !b.interact && !b.support && !b.kagu && !b.facing && b.hard >= 0 && (s === S_CUBE || s === S_SLAB || s === S_STAIR || s === S_FENCE || s === S_WALL || s === S_PANE); },
  cells(world, t) {
    if (!t || !this.ok(t.id) || world.dim === 3) return [];
    const k = [t.x, t.y, t.z, t.nx, t.ny, t.nz, player.sneaking, world.tick >> 2, player.invDirty].join(); if (k === this.key) return this.L; this.key = k;
    const N = [t.nx, t.ny, t.nz], line = player.sneaking, lf = player.lookF(), side = F4[(lf + 1) & 3];
    const dirs = line ? [[side[0], 0, side[1]], [-side[0], 0, -side[1]]].filter(d => !(d[0] * N[0] + d[2] * N[2])) : [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].filter(d => !(d[0] * N[0] + d[1] * N[1] + d[2] * N[2]));
    if (line && !dirs.length) dirs.push([0, 1, 0], [0, -1, 0]);
    const max = Math.min(WAND_MAX, this.mat(t.id)[1]), Q = [[t.x, t.y, t.z]], seen = new Set([Q[0].join()]), L = [];
    for (let i = 0; i < Q.length && L.length < max; i++) {
      const [x, y, z] = Q[i], X = x + N[0], Y = y + N[1], Z = z + N[2], c = world.getBlock(X, Y, Z); if (Y < 1 || Y > 125) continue;
      if (c === 0 || REPLACE[c]) { if (this.free(X, Y, Z)) L.push([X, Y, Z]); } else if (i) continue; else return (this.L = []);
      for (const d of dirs) { const a = x + d[0], b = y + d[1], e = z + d[2], q = a + ',' + b + ',' + e; if (seen.has(q) || Math.max(Math.abs(a - t.x), Math.abs(b - t.y), Math.abs(e - t.z)) > (line ? 12 : 4)) continue; seen.add(q); const id = world.getBlock(a, b, e); if (id === t.id && (SHAPE[id] === S_CUBE || world.getMeta(a, b, e) === t.meta)) Q.push([a, b, e]); }
    }
    return (this.L = L);
  },
  free(x, y, z) {   // 人や 生き物に 重ならないか
    const hit = (o, h) => x < o.x + o.hw && x + 1 > o.x - o.hw && y < o.y + h && y + 1 > o.y && z < o.z + o.hw && z + 1 > o.z - o.hw;
    if (hit(player, player.h)) return false; for (const e of ents) if (e.kind === 'mob' && !e.dead && hit(e, e.h)) return false; return true;
  },
  use(world, t) {
    const L = this.cells(world, t).slice(); player.swing(); player.useCool = Math.max(player.useCool, 0.22);
    if (!L.length) { sfx('deny', 0.35); if (t && this.ok(t.id) && !this.mat(t.id)[1]) ui.toast(itemName(t.id) + 'を 持っていない', 1.5); return true; }
    const src = this.mat(t.id)[0], put = src === B.dirt ? B.dirt : t.id, sh = SHAPE[put]; let n = 0;
    for (const [x, y, z] of L) { const c = world.getBlock(x, y, z); if (!(c === 0 || REPLACE[c])) continue; if (player.mode !== 1) { if (player.countSpec(src) < 1) break; player.consumeSpec(src, 1); } if (c && !FLUID[c]) world.breakNatural(x, y, z); world.setBlock(x, y, z, put, sh === S_CUBE ? 0 : t.meta); fxBlockBits(x + 0.5, y + 0.5, z + 0.5, put, 3, 0.6); n++; player.stats.placed++; player.stat('place', put); }
    if (n) { audio.pit = 1 + Math.min(12, n) * 0.03; sfxAt('place_' + BLOCKS[put].sound, t.x, t.y, t.z); audio.pit = 1; if (n >= 9) { sfx('pick', 0.4); game.shake = Math.max(game.shake, 0.07); } player.wearHeld(1); player.invDirty = true; game.unlock('sashi'); } this.key = '';
    return true;
  },
  draw(world, t, cam) {   // 置かれる所を すけた ブロックで見せる
    if (!t || !this.held()) return; const L = this.cells(world, t), tl = _tlOf(BLOCKS[t.id].texSide || BLOCKS[t.id].key), a = 0.42 + Math.sin(R.time * 5) * 0.08;
    for (const [x, y, z] of L) { const e = 0.02, X = x - cam.x, Y = y - cam.y, Z = z - cam.z; addLayerBox(dynCrack, X + e, Y + e, Z + e, X + 1 - e, Y + 1 - e, Z + 1 - e, TEX.wool_white, 0.55, 0.9, 1, a * 0.34); addBoxLines(dynLine, X + e, Y + e, Z + e, X + 1 - e, Y + 1 - e, Z + 1 - e, 0.85, 1, 1, 0.7); }
  },
};
