// ===== 10m_near.js : 作業台の 近くの箱から 材料を使う・作れる物を 名前でさがす =====
// 作業台を ひらいている時だけ、まわり 7マスの チェストの中身も「持っている数」に 入れる。へらす順は 持ち物が先。
// まだ あけていない 遺跡の宝箱（e.g）と、ほかの人が ひらいている箱は 使わない。
const NEAR_R = 7;
const NEAR = {
  L: [], q: '',
  scan(w) {
    const L = this.L = []; if (ui.screen !== 'table' || !w) return L; const px = Math.floor(player.x), py = Math.floor(player.y), pz = Math.floor(player.z);
    for (let cz = (pz - NEAR_R) >> 4; cz <= (pz + NEAR_R) >> 4; cz++) for (let cx = (px - NEAR_R) >> 4; cx <= (px + NEAR_R) >> 4; cx++) {
      const c = w.getChunk(cx, cz); if (!c || c.stage < 2) continue;
      for (const [i, e] of c.ents) { if (e.t !== 'chest' || e.g || c.blocks[i] !== B.chest || !Array.isArray(e.items)) continue; const x = cx * 16 + (i & 15), y = i >> 8, z = cz * 16 + ((i >> 4) & 15); if (Math.max(Math.abs(x - px), Math.abs(y - py), Math.abs(z - pz)) > NEAR_R) continue; if (net.on && net.openBy(x, y, z)) continue; L.push({ x, y, z, e, d: Math.hypot(x - px, y - py, z - pz) }); }
    }
    L.sort((a, b) => a.d - b.d); return L;
  },
  count(spec) { let n = 0; for (const c of this.L) for (const s of c.e.items) if (s && specMatch(spec, s.id)) n += s.n; return n; },
  // 持ち物 → 近い箱 の順に へらす
  use(w, spec, n) {
    const own = Math.min(n, player.countSpec(spec)); if (own) player.consumeSpec(spec, own); n -= own; let k = 0;
    for (const c of this.L) { if (n <= 0) break; let t = false; for (let i = c.e.items.length - 1; i >= 0 && n > 0; i--) { const s = c.e.items[i]; if (!s || !specMatch(spec, s.id)) continue; const m = Math.min(n, s.n); s.n -= m; n -= m; k += m; t = true; if (s.n <= 0) c.e.items[i] = null; } if (t) { w.touch(c.x, c.y, c.z); fxPuff(c.x + 0.5, c.y + 1, c.z + 0.5, 5, 1, 0.85, 0.4, { glow: true, speed: 0.8, life: 0.6, size: 0.05, up: 1, grav: 0 }); } }
    return k;
  },
  norm(s) { return String(s).toLowerCase().replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 96)).replace(/\s/g, ''); },   // ひらがなでも カタカナでも さがせる
  hit(r) { const q = this.norm(this.q); if (!q) return true; if (this.norm(itemName(r.out)).includes(q)) return true; return r.need.some(([s]) => this.norm(typeof s === 'number' ? itemName(s) : TAG_NAMES[s]).includes(q)); },
};
