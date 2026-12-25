// ===== 05c_hako.js : 物を運ぶ からくり（おくり床・すいこみ箱・おしだし石・つみとり石） =====
// meta：下の3つの位＝向き（0〜3 F4、4 おしだし石は上・すいこみ箱は下、5 下）、8＝力が来ている／のびている、16＝おしだし石「おすだけ」（引かない）
// みんなの世界：動かすのは KARA と同じく 1台だけ。人と物を どかすのは（HAKO.changed）それぞれの持ち主の端末
for (const id of [B.okuri, B.oshidashi, B.oshi_te, B.tsumitori]) KM[id] = K_USE; KM[B.suikomi] = K_USE | K_POLL;
const HAKO_BELT = 2.6, HAKO_PUSH = 8, HAKO_ROW = 8, HAKO_SHAPE = new Set([S_CUBE, S_SLAB, S_STAIR, S_FENCE, S_WALL, S_PANE]);
const HAKO_SEED = {}; HAKO_SEED[B.wheat_crop] = I.wheat_seeds; HAKO_SEED[B.carrot_crop] = I.carrot; HAKO_SEED[B.potato_crop] = I.potato;
// 形。もとの絵は 南（+Z）むき
function hakoParts(id, meta) {
  const f = meta & 7, on = (meta & 8) !== 0, D = 'planks_spruce', O = 'planks_oak', K = 'k_dark'; let L;
  const rot = (b) => { if (f === 4 && id !== B.suikomi) return [b[0], b[2], 16 - b[4], b[3], b[5], 16 - b[1]]; if (f === 5) return [b[0], 16 - b[5], b[1], b[3], 16 - b[2], b[4]]; for (let i = 0; i < (f & 3); i++) { const [x0, y0, z0, x1, y1, z1] = b; b = [16 - z1, y0, x0, 16 - z0, y1, x1]; } return b; };
  if (id === B.okuri) { const A = on ? 'k_off' : 'k_on'; L = [[[0, 0, 0, 16, 3, 16], 'none'], [[1, 0, 0, 15, 2, 16], K, 0, 0, 1], [[0, 0, 0, 1, 3, 16], null], [[15, 0, 0, 16, 3, 16], null]]; for (const z of [2, 10]) L.push([[7, 2, z + 3, 9, 3, z + 5], A, !on], [[5, 2, z + 1, 7, 3, z + 3], A, !on], [[9, 2, z + 1, 11, 3, z + 3], A, !on]); }
  else if (id === B.suikomi) {
    L = [[[0, 4, 0, 16, 16, 16], 'none'], [[0, 9, 0, 16, 11, 16], null, 0, 0, 1], [[0, 11, 0, 16, 16, 2], null, 0, 0, 1], [[0, 11, 14, 16, 16, 16], null, 0, 0, 1], [[0, 11, 2, 2, 16, 14], null, 0, 0, 1], [[14, 11, 2, 16, 16, 14], null, 0, 0, 1], [[2, 11, 2, 14, 12, 14], K], [[4, 4, 4, 12, 9, 12], null, 0, 0, 1], [[3, 7, 3, 13, 8, 13], on ? 'k_off' : 'k_on', !on]];
    L.push(f === 4 ? [[6, 0, 6, 10, 4, 10], 'smooth_stone'] : [[6, 4, 12, 10, 8, 16], 'smooth_stone']);
  } else if (id === B.oshidashi) {
    L = on ? [[[0, 0, 0, 16, 16, 12], null, 0, 0, 1], [[6, 6, 12, 10, 10, 16], D], [[4, 4, 12, 12, 12, 13], K]] : [[[0, 0, 0, 16, 16, 12], null, 0, 0, 1], [[0, 0, 12, 16, 16, 16], O, 0, 0, 1], [[5, 5, 15, 11, 11, 17], meta & 16 ? 'smooth_stone' : 'k_on', !(meta & 16)]]; L.unshift([[0, 0, 0, 16, 16, on ? 12 : 16], 'none']);
  } else if (id === B.oshi_te) L = [[[0, 0, 12, 16, 16, 16], 'none'], [[0, 0, 12, 16, 16, 16], O, 0, 0, 1], [[6, 6, 0, 10, 10, 12], D], [[5, 5, 15, 11, 11, 17], meta & 16 ? 'smooth_stone' : 'k_on', !(meta & 16)]];
  else { L = [[[0, 0, 0, 16, 16, 16], 'none'], [[0, 0, 0, 16, 16, 13], null, 0, 0, 1], [[0, 12, 13, 16, 16, 16], D], [[0, 0, 13, 16, 2, 16], D], [[2, 5, 13, 14, 7, 18], 'smooth_stone'], [[2, 3, 16, 14, 5, 18], 'smooth_stone'], [[7, 8, 13, 9, 11, 14], on ? 'k_on' : 'k_off', on]]; }
  return L.map(q => [rot(q[0]), q[1], q[2], q[3], q[4]]);
}
const HAKO = {
  jobs: [], _v: [0, 0],
  dir(m) { const f = m & 7; return f === 4 ? [0, 1, 0] : f === 5 ? [0, -1, 0] : [F4[f][0], 0, F4[f][1]]; },
  // ---- おくり床：上の物を はこぶ速さ（毎秒ブロック）。mid＝まんなかへ よせる（落とし物） ----
  belt(w, e, mid) {
    const x = Math.floor(e.x), y = Math.floor(e.y + 0.01), z = Math.floor(e.z); if (w.getBlock(x, y, z) !== B.okuri || e.y - y > 0.3) return null; const m = w.getMeta(x, y, z); if (m & 8) return null;
    const d = F4[m & 3], V = this._v; V[0] = d[0] * HAKO_BELT; V[1] = d[1] * HAKO_BELT; if (mid) { if (d[0]) V[1] = (z + 0.5 - e.z) * 4; else V[0] = (x + 0.5 - e.x) * 4; } return V;
  },
  // ---- 入れ物 ----
  box(w, x, y, z) {
    const id = w.getBlock(x, y, z), b = BLOCKS[id]; if (!b || !(b.ent === 'furnace' || id === B.chest || id === B.uchidashi || id === B.suikomi)) return null;
    let e = w.getEnt(x, y, z); if (!e && b.ent === 'chest') { e = { t: 'chest', items: new Array(27).fill(null) }; w.setEnt(x, y, z, e); } return e && !e.g && (e.t === 'chest' || e.t === 'furnace') ? e : null;   // e.g＝まだ だれも あけていない宝箱
  },
  // 1まとまりを 入れる。入らなかった数を 返す。side＝よこから（かまどでは 燃料）
  put(w, x, y, z, id, n, d, side) {
    const e = this.box(w, x, y, z); if (!e) return n; const mx = maxStack(id), n0 = n; d = d || 0;
    if (e.t === 'furnace') { const k = side && FUEL[id] ? 'fuel' : SMELT[id] ? 'in' : FUEL[id] ? 'fuel' : ''; if (!k) return n; const s = e[k]; if (!s) { const a = Math.min(n, mx); e[k] = { id, n: a, d }; n -= a; } else if (s.id === id && (s.d || 0) === d) { const a = Math.min(n, mx - s.n); s.n += a; n -= a; } }
    else { for (const s of e.items) if (n > 0 && s && s.id === id && (s.d || 0) === d && s.n < mx) { const a = Math.min(n, mx - s.n); s.n += a; n -= a; } for (let i = 0; i < 27 && n > 0; i++) if (!e.items[i]) { const a = Math.min(n, mx); e.items[i] = { id, n: a, d }; n -= a; } }
    if (n !== n0) this.touched(w, x, y, z, e); return n;
  },
  touched(w, x, y, z, e) { w.touch(x, y, z); if (ui.ent === e) ui.refresh(); },
  // ---- すいこみ箱：上の落とし物・上の箱 → 自分 → つけた先（1回に 1こ） ----
  suck(w, x, y, z, m) {
    const e = this.box(w, x, y, z); if (!e) return; let act = false;
    for (const o of ents) if (o.kind === 'item' && !o.dead && !o.remote && o.id !== I.xp_orb && o.age > 6 && o.x > x - 0.1 && o.x < x + 1.1 && o.z > z - 0.1 && o.z < z + 1.1 && o.y > y + 0.5 && o.y < y + 1.7) { const r = this.put(w, x, y, z, o.id, o.n, o.d); if (r < o.n) { o.n = r; if (r <= 0) o.dead = true; act = true; fxPuff(x + 0.5, y + 1, z + 0.5, 3, 0.6, 1, 0.9, { glow: true, speed: 0.5, life: 0.35, size: 0.05 }); } }
    const u = this.box(w, x, y + 1, z);
    if (u) { if (u.t === 'furnace') { if (u.out && this.put(w, x, y, z, u.out.id, 1, u.out.d) === 0) { if (--u.out.n <= 0) u.out = null; this.touched(w, x, y + 1, z, u); act = true; } } else for (let i = 0; i < 27; i++) { const s = u.items[i]; if (s && this.put(w, x, y, z, s.id, 1, s.d) === 0) { if (--s.n <= 0) u.items[i] = null; this.touched(w, x, y + 1, z, u); act = true; break; } } }
    const dn = (m & 7) === 4, d = dn ? [0, -1, 0] : [F4[m & 3][0], 0, F4[m & 3][1]];
    for (let i = 0; i < 27; i++) { const s = e.items[i]; if (s && this.put(w, x + d[0], y + d[1], z + d[2], s.id, 1, s.d, !dn) === 0) { if (--s.n <= 0) e.items[i] = null; this.touched(w, x, y, z, e); act = true; break; } }
    if (act && w.tick % 16 === 0) KARA.snd('kclick', 0.55, x, y, z);
  },
  // ---- 力が 変わった ----
  apply(w, x, y, z, id, m, p) {
    if (id === B.oshi_te) return; const on = (m & 8) !== 0; if (on === p) return;
    if (id === B.oshidashi) { if (p) this.push(w, x, y, z, m); else this.pull(w, x, y, z, m); return; }
    KARA.set(w, x, y, z, id, p ? m | 8 : m & ~8, 3); if (id === B.tsumitori && p) this.reap(w, x, y, z, m);
  },
  touch(w, t, p) {
    p.swing(); if (t.id === B.tsumitori) { this.reap(w, t.x, t.y, t.z, t.meta); return; }
    if (t.meta & 8) { ui.toast('のびている間は かえられない', 1.5); return; } const m = t.meta ^ 16; w.setBlock(t.x, t.y, t.z, t.id, m, 1); KARA.snd('kclick', m & 16 ? 0.8 : 1.2, t.x, t.y, t.z); ui.toast(m & 16 ? 'おしだし石：おすだけ' : 'おしだし石：もどる時に 引く', 2);
  },
  // ---- おしだし石 ----
  soft(id) { return !id || FLUID[id] || (REPLACE[id] && !SOLID[id]); },
  kind(w, x, y, z) {   // 0 あき／1 おすと こわれる（草・たいまつなど）／2 おせる／3 おせない
    if (y < 1 || y > CH - 2) return 3; const id = w.getBlock(x, y, z); if (this.soft(id)) return 0; const b = BLOCKS[id]; if (!b) return 3; if (!SOLID[id] && !b.ent) return b.shape === S_PORTAL || b.hard < 0 ? 3 : 1;
    return b.ent || b.interact || b.hard < 0 || b.hard > 20 || !HAKO_SHAPE.has(SHAPE[id]) ? 3 : 2;
  },
  push(w, x, y, z, m) {
    const d = this.dir(m), L = []; let k = 1; if (!w.areaLoaded(x, z, 9, 2)) return;
    for (; ; k++) { const a = x + d[0] * k, b = y + d[1] * k, c = z + d[2] * k, t = this.kind(w, a, b, c); if (t === 3 || (t === 2 && L.length >= HAKO_PUSH)) { KARA.snd('kclick', 0.4, x, y, z); return; } if (t === 2) { L.push([w.getBlock(a, b, c), w.getMeta(a, b, c)]); continue; } if (t === 1) w.breakNatural(a, b, c); break; }
    KARA.set(w, x, y, z, B.oshidashi, m | 8); for (let i = L.length; i >= 1; i--) w.setBlock(x + d[0] * (i + 1), y + d[1] * (i + 1), z + d[2] * (i + 1), L[i - 1][0], L[i - 1][1]);
    w.setBlock(x + d[0], y + d[1], z + d[2], B.oshi_te, m & ~8); KARA.done(1);
  },
  pull(w, x, y, z, m) {
    const d = this.dir(m), a = x + d[0], b = y + d[1], c = z + d[2]; KARA.set(w, x, y, z, B.oshidashi, m & ~8); if (w.getBlock(a, b, c) !== B.oshi_te) return;
    const e = a + d[0], f = b + d[1], g = c + d[2]; if (!(m & 16) && this.kind(w, e, f, g) === 2) { const id = w.getBlock(e, f, g), t = w.getMeta(e, f, g); w.setBlock(a, b, c, id, t); w.setBlock(e, f, g, 0, 0); } else w.setBlock(a, b, c, 0, 0);
  },
  // マスの変わり方を見て：音・けむり・人や物を どかす（全員の端末で）、手や 体が こわされた時の あと始末（変えた端末だけ）
  changed(w, x, y, z, old, om, id, m) {
    if (id === B.oshi_te && old !== id) { sfxAt('oshi', x, y, z); fxPuff(x + 0.5, y + 0.5, z + 0.5, 6, 0.8, 0.78, 0.72, { speed: 1.2, life: 0.35, size: 0.06, spread: 0.6 }); const d = this.dir(m); if (!player.dead && !player.flying) this.shove(w, player, x, y, z, d); for (const e of ents) if (!e.dead && !e.remote && (e.kind === 'mob' || e.kind === 'item')) this.shove(w, e, x, y, z, d); return; }
    if (old === B.oshi_te && id !== old) { sfxAt('oshi', x, y, z); if (w.remote) return; const d = this.dir(om), a = x - d[0], b = y - d[1], c = z - d[2]; if (w.getBlock(a, b, c) === B.oshidashi && (w.getMeta(a, b, c) & 15) === ((om & 7) | 8)) KARA.set(w, a, b, c, B.oshidashi, w.getMeta(a, b, c) & ~8); return; }
    if (old === B.oshidashi && id !== old && (om & 8) && !w.remote) { const d = this.dir(om); if (w.getBlock(x + d[0], y + d[1], z + d[2]) === B.oshi_te) w.setBlock(x + d[0], y + d[1], z + d[2], 0, 0); }
  },
  shove(w, e, x, y, z, d) {   // 手から先の かたいマスに 重なっていたら、おされた向きへ
    const h = e.hw || 0.12, H = e.h || 0.25; for (let k = 0; k <= HAKO_PUSH; k++) { const a = x + d[0] * k, b = y + d[1] * k, c = z + d[2] * k; if (!SOLID[w.getBlock(a, b, c)]) return; if (e.x + h <= a || e.x - h >= a + 1 || e.y + H <= b || e.y >= b + 1 || e.z + h <= c || e.z - h >= c + 1) continue; if (d[0]) e.x = d[0] > 0 ? a + 1 + h + 0.01 : a - h - 0.01; else if (d[2]) e.z = d[2] > 0 ? c + 1 + h + 0.01 : c - h - 0.01; else if (d[1] > 0) { e.y = b + 1.01; e.vy = Math.max(e.vy, 7); e.fallDist = 0; } }
    if (d[0]) e.vx += d[0] * 3; if (d[2]) e.vz += d[2] * 3;
  },
  // ---- つみとり石：顔の前の 1列（8マス）を 手前から じゅんに 刈り、種を 1つ使って 植え直す。とれた物は うしろの箱へ ----
  reap(w, x, y, z, m) { if (this.jobs.some(j => j.x === x && j.y === y && j.z === z)) return; KARA.snd('kclick', 1.3, x, y, z); this.jobs.push({ x, y, z, f: m & 3, i: 1, t: w.tick + 2, n: 0 }); },
  run(w) {
    for (const j of this.jobs) {
      if (w.tick < j.t) continue; j.t = w.tick + 3; const d = F4[j.f], a = j.x + d[0] * j.i, c = j.z + d[1] * j.i; j.i++;
      if (j.i > HAKO_ROW + 1 || w.getBlock(j.x, j.y, j.z) !== B.tsumitori || !w.areaLoaded(a, c, 0, 2)) { j.end = true; if (j.n && player.mode === 0 && Math.hypot(player.x - j.x, player.z - j.z) < 24) game.unlock('jidou'); continue; }
      const id = w.getBlock(a, j.y, c), mt = w.getMeta(a, j.y, c), seed = HAKO_SEED[id], fruit = id === B.pumpkin || id === B.melon; if (!(seed !== undefined ? mt >= 3 : fruit)) continue;
      const D = blockDrops(id, mt, null, w.rng); if (seed !== undefined) { const q = D.find(o => o[0] === seed); if (q) q[1]--; } w.setBlock(a, j.y, c, seed !== undefined ? id : 0, 0); j.n++; sfxAt('zaku', a, j.y, c); fxPuff(a + 0.5, j.y + 0.4, c + 0.5, 9, 0.95, 0.82, 0.35, { speed: 1.8, life: 0.5, size: 0.06, spread: 0.6 });
      for (const [q, n] of D) { if (n <= 0) continue; const left = this.put(w, j.x - d[0], j.y, j.z - d[1], q, n, 0); if (left) spawnDrop(j.x + 0.5 - d[0] * 0.8, j.y + 0.5, j.z + 0.5 - d[1] * 0.8, q, left, 0, -d[0], 1, -d[1], 10); }
    }
    this.jobs = this.jobs.filter(j => !j.end);
  }
};
