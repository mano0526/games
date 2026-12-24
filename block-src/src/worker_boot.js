// ===== 作業スレッドの入口：地形づくりだけを受け持つ =====
let _seed = 0; const _gens = {};
self.onmessage = (e) => {
  const m = e.data;
  if (m.t === 'init') { _seed = m.seed; for (const k in _gens) delete _gens[k]; return; }
  if (m.t === 'far') {   // 遠景
    const key = 'far' + (m.gv || 1), g = _gens[key] || (_gens[key] = new (dimGenClass(m.gv || 1, 0))(_seed)), r = farTile(g, m.tx, m.tz);
    self.postMessage({ t: 'far', id: m.id, k: m.k, h: r.h, kd: r.k, g: r.g }, [r.h.buffer, r.k.buffer, r.g.buffer]); return;
  }
  if (m.t === 'gen') {
    const gv = m.gv || 1, key = gv + ':' + (m.dim || 0);
    const g = _gens[key] || (_gens[key] = new (dimGenClass(gv, m.dim || 0))(_seed));
    const r = g.genChunk(m.cx, m.cz);
    self.postMessage({ t: 'chunk', id: m.id, cx: m.cx, cz: m.cz, blocks: r.blocks, meta: r.meta, biome: r.biome, maxY: r.maxY, ents: r.ents }, [r.blocks.buffer, r.meta.buffer, r.biome.buffer]);
  }
};
