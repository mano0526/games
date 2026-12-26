// ===== 05b_kara.js : からくり（ひびき線・スイッチ・見張り・しかけ） =====
// 力は「入／切」だけ。よわまらない。線・スイッチは となりの物（上下左右前後）に 直接つたわる。
// スイッチを つけたブロックごしにも 1つだけ つたわる（かべの向こうの扉を あけられる）。
// みんなの世界：変えた人の端末だけが 計算して 結果のマスを送る。ふみ板・見はり石などは そのチャンクに いちばん近い人の端末が 見る（net.owns）。
const K_WIRE = 1, K_SRC = 2, K_USE = 4, K_POLL = 8, K_GATE = 16;
const KM = new Uint8Array(NB), KABE_ON = {}, KABE_OFF = {}, KARA_LIMIT = 800;
KM[B.hibiki] = K_WIRE; KM[B.lever] = K_SRC; KM[B.button] = K_SRC | K_POLL; KM[B.fumiita] = K_SRC | K_POLL; KM[B.yorumi] = K_SRC | K_POLL; KM[B.mihari] = K_SRC | K_POLL;
KM[B.hanten] = KM[B.okure] = K_SRC | K_USE | K_GATE | K_POLL; KM[B.k_lamp] = KM[B.k_lamp_on] = KM[B.hajike_box] = KM[B.otobako] = K_USE; KM[B.uchidashi] = K_USE | K_POLL;
for (let i = 1; i < NB; i++) if (BLOCKS[i]) {
  const s = BLOCKS[i].shape; if (s === S_DOOR || s === S_GATE || s === S_TRAP) KM[i] = K_USE;
  if (BLOCKS[i].kabe) { const o = B[BLOCKS[i].kabe]; KABE_ON[i] = o; KABE_OFF[o] = i; KM[i] = KM[o] = K_USE; }
}
const OKURE_T = [4, 10, 20, 40], NOTE_NAMES = ['ド', 'ド♯', 'レ', 'レ♯', 'ミ', 'ファ', 'ファ♯', 'ソ', 'ソ♯', 'ラ', 'ラ♯', 'シ'];
const KARA = {
  q: new Set(), pend: new Map(), wait: new Map(), plate: new Map(), quiet: false, user: false, w: null,
  reset(w) { this.w = w; this.q.clear(); this.pend.clear(); this.wait.clear(); this.plate.clear(); },
  // setBlock から：からくりの物が 変わった・まわりのブロックが 変わった
  changed(w, c, i, x, y, z, old, om, id, meta) {
    const a = KM[old], b = KM[id];
    if (c.mech && old !== id) { if (b & K_POLL) c.mech.set(i, id); else if (a & K_POLL) c.mech.delete(i); }
    if (a || b) { this.fx(w, x, y, z, old, om, id, meta); if (old === B.oshi_te || old === B.oshidashi || id === B.oshi_te) HAKO.changed(w, x, y, z, old, om, id, meta); }
    if (w.remote || this.quiet || c.stage < 2) return;
    if (a || b) { this.q.add(posKey(x, y, z)); return; }
    if (OPAQUE[old] !== OPAQUE[id]) for (let d = 0; d < 6; d++) if (KM[w.getBlock(x + DX6[d], y + DY6[d], z + DZ6[d])]) { this.q.add(posKey(x, y, z)); return; }
  },
  // 音と光：マスの変わり方だけで決まるので、ほかの人の端末でも 同じように出る
  fx(w, x, y, z, old, om, id, m) {
    if (old === id) {
      const on = m & 8, ch = (m ^ om) & 8;
      if (id === B.lever || id === B.button || id === B.fumiita) { if (ch) this.snd('kclick', on ? (id === B.fumiita ? 0.8 : 1.15) : 0.72, x, y, z); }
      else if (id === B.hanten || id === B.okure) { if ((m ^ om) & 48) this.snd('kclick', 1 + (m >> 4 & 3) * 0.15, x, y, z); }
      else if (id === B.mihari) { if (ch && on) { this.snd('note', 1.6, x, y, z); fxPuff(x + 0.5, y + 1.15, z + 0.5, 5, 1, 0.3, 0.2, { glow: true, speed: 0.8, life: 0.5, size: 0.06, grav: 0 }); } }
      else if (id === B.otobako) { if ((m & 32) && !(om & 32)) this.ring(w, x, y, z, m & 31); }
      else if (id === B.uchidashi) { if (ch && on) this.snd('kclick', 0.9, x, y, z); }
      else if (id === B.hibiki) { if (ch && on && Math.random() < 0.3) fxPuff(x + 0.5, y + 0.12, z + 0.5, 1, 0.5, 1, 0.85, { glow: true, speed: 0.4, life: 0.4, size: 0.045, up: 0.8, grav: 0 }); }
      else if (((m ^ om) & 16) && ((m ^ om) & 4) && !(SHAPE[id] === S_DOOR && (m & 8))) sfxAt('door', x, y, z);
    } else if (KABE_ON[old] === id || KABE_OFF[old] === id) { this.snd('kabe', KABE_ON[old] ? 1 : 0.8, x, y, z); fxPuff(x + 0.5, y + 0.5, z + 0.5, 5, 0.6, 0.57, 0.52, { speed: 0.9, life: 0.5, size: 0.07, spread: 0.5 }); }
    else if ((old === B.k_lamp && id === B.k_lamp_on) || (id === B.k_lamp && old === B.k_lamp_on)) this.snd('kclick', id === B.k_lamp_on ? 1.5 : 1, x, y, z);
  },
  snd(n, pit, x, y, z) { audio.pit = pit; sfxAt(n, x, y, z); audio.pit = 1; },
  ring(w, x, y, z, n) {   // 音箱：下のブロックで 音色が かわる
    const s = BLOCKS[w.getBlock(x, y - 1, z)].sound, k = s === 'wood' ? 'note_w' : s === 'glass' ? 'note_g' : s === 'sand' || s === 'gravel' || s === 'dirt' ? 'note_d' : 'note';
    this.snd(k, Math.pow(2, (n - 12) / 12), x, y, z); const h = n / 24, r = 0.5 + 0.5 * Math.cos(h * 5), g = 0.5 + 0.5 * Math.cos(h * 5 - 2.1), b = 0.5 + 0.5 * Math.cos(h * 5 + 2.1);
    fxPuff(x + 0.5, y + 1.15, z + 0.5, 3, r, g, b, { glow: true, speed: 0.4, life: 0.8, size: 0.08, up: 1.2, grav: 0, spread: 0.2 });
  },
  mount(m) { const f = m & 7; return f === 4 ? [0, -1, 0] : [F4[f & 3][0], 0, F4[f & 3][1]]; },
  // (x,y,z) の物が、となりの (tx,ty,tz) に 力を出しているか
  gives(w, x, y, z, tx, ty, tz) {
    const id = w.getBlock(x, y, z), k = KM[id]; if (!(k & K_SRC)) return false; const m = w.getMeta(x, y, z); if (!(m & 8)) return false;
    if (k & K_GATE) { const d = F4[m & 3]; return x + d[0] === tx && y === ty && z + d[1] === tz; }
    return true;
  },
  // となりの (x,y,z) から (tx,ty,tz) へ 力が来るか。wires＝線からも うけるか
  from(w, x, y, z, tx, ty, tz, wires) {
    const id = w.getBlock(x, y, z), k = KM[id];
    if (k & K_WIRE) return wires && (w.getMeta(x, y, z) & 8) !== 0;
    if (k & K_SRC) return this.gives(w, x, y, z, tx, ty, tz);
    if (OPAQUE[id] && !k) for (let d = 0; d < 6; d++) {   // スイッチを つけたブロックごし
      const a = x + DX6[d], b = y + DY6[d], c = z + DZ6[d], q = w.getBlock(a, b, c);
      if (q !== B.lever && q !== B.button && q !== B.fumiita) continue; const m = w.getMeta(a, b, c); if (!(m & 8)) continue;
      if (q === B.fumiita) { if (b === y + 1) return true; continue; }
      const h = this.mount(m); if (a + h[0] === x && b + h[1] === y && c + h[2] === z) return true;
    }
    return false;
  },
  fed(w, x, y, z, wires) { for (let d = 0; d < 6; d++) if (this.from(w, x + DX6[d], y + DY6[d], z + DZ6[d], x, y, z, wires)) return true; return false; },
  // 線が つながる線（同じ高さ・1段上・1段下）
  links(w, x, y, z, fn) {
    const up = !OPAQUE[w.getBlock(x, y + 1, z)];
    for (let d = 0; d < 4; d++) {
      const a = x + F4[d][0], c = z + F4[d][1], s = w.getBlock(a, y, c);
      if (KM[s] & K_WIRE) fn(a, y, c); else { if (up && (KM[w.getBlock(a, y + 1, c)] & K_WIRE)) fn(a, y + 1, c); if (!OPAQUE[s] && (KM[w.getBlock(a, y - 1, c)] & K_WIRE)) fn(a, y - 1, c); }
    }
  },
  set(w, x, y, z, id, m, fl) { const q = this.quiet; this.quiet = true; w.setBlock(x, y, z, id, m, fl === undefined ? 1 : fl); this.quiet = q; },
  run(w) {
    const Q = [...this.q]; this.q.clear(); const seen = new Set(), use = new Map(), near = (x, y, z) => { for (let d = 0; d < 6; d++) { const a = x + DX6[d], b = y + DY6[d], c = z + DZ6[d]; if (KM[w.getBlock(a, b, c)] & K_USE) use.set(posKey(a, b, c), [a, b, c]); } };
    for (const k of Q) {
      const [x, y, z] = unKey(k);
      for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue; const a = x + dx, b = y + dy, c = z + dz, t = KM[w.getBlock(a, b, c)];
        if (t & K_USE) use.set(posKey(a, b, c), [a, b, c]);
        if (!(t & K_WIRE) || seen.has(posKey(a, b, c))) continue;
        const net0 = [[a, b, c]]; seen.add(posKey(a, b, c)); let on = false;   // つながった線を ぜんぶ たどる
        for (let i = 0; i < net0.length && net0.length < KARA_LIMIT; i++) { const p = net0[i]; if (!on && this.fed(w, p[0], p[1], p[2], false)) on = true; this.links(w, p[0], p[1], p[2], (e, f, g) => { const kk = posKey(e, f, g); if (!seen.has(kk)) { seen.add(kk); net0.push([e, f, g]); } }); }
        for (const p of net0) if (((w.getMeta(p[0], p[1], p[2]) & 8) !== 0) !== on) { this.set(w, p[0], p[1], p[2], B.hibiki, on ? 8 : 0); near(p[0], p[1], p[2]); }
      }
    }
    for (const p of use.values()) this.apply(w, p[0], p[1], p[2]);
  },
  apply(w, x, y, z) {
    const id = w.getBlock(x, y, z), k = KM[id], m = w.getMeta(x, y, z), sh = SHAPE[id]; if (!(k & K_USE)) return;
    if (k & K_GATE) {   // はんてん石・おくれ石：うしろから うけて 前へ出す
      const d = F4[m & 3], inp = this.from(w, x - d[0], y, z - d[1], x, y, z, true), want = id === B.hanten ? !inp : inp, pk = posKey(x, y, z);
      if (want !== !!(m & 8) && !this.pend.has(pk)) this.pend.set(pk, [w.tick + (id === B.hanten ? 4 : OKURE_T[(m >> 4) & 3]), want]);
      return;
    }
    let p = this.fed(w, x, y, z, true);
    if (sh === S_DOOR) {   // 上下どちらかに 力が来れば ひらく。手で あけた扉は、力が かわるまで そのまま
      const oy = m & 8 ? y - 1 : y + 1, two = w.getBlock(x, oy, z) === id; if (two && !p) p = this.fed(w, x, oy, z, true);
      if (!!(m & 16) === p) return; const f = (q) => (q & ~20) | (p ? 20 : 0);
      this.set(w, x, y, z, id, f(m)); if (two) this.set(w, x, oy, z, id, f(w.getMeta(x, oy, z))); this.done(p); return;
    }
    if (sh === S_GATE || sh === S_TRAP) { if (!!(m & 16) !== p) { this.set(w, x, y, z, id, (m & ~20) | (p ? 20 : 0)); this.done(p); } return; }
    if (id === B.k_lamp || id === B.k_lamp_on) { const t = p ? B.k_lamp_on : B.k_lamp; if (t !== id) { this.set(w, x, y, z, t, 0); this.done(p); } return; }
    if (KABE_ON[id] !== undefined || KABE_OFF[id] !== undefined) {   // かくし壁：力が来ている間 とおれる。中に だれかいる間は とじない
      const t = KABE_ON[id] !== undefined ? (p ? KABE_ON[id] : id) : (p ? id : KABE_OFF[id]); if (t === id) { this.wait.delete(posKey(x, y, z)); return; }
      if (!p && this.inside(x, y, z)) { this.wait.set(posKey(x, y, z), 1); return; }
      this.wait.delete(posKey(x, y, z)); this.set(w, x, y, z, t, m); this.done(p); return;
    }
    if (id >= B.okuri && id <= B.tsumitori) { HAKO.apply(w, x, y, z, id, m, p); return; }
    if (id === B.hajike_box) { if (p) { this.set(w, x, y, z, 0, 0, 0); spawnPrimed(x + 0.5, y, z + 0.5, 50); this.done(1); } return; }
    if (id === B.otobako) { if (!!(m & 32) !== p) { this.set(w, x, y, z, id, (m & 31) | (p ? 32 : 0)); this.done(p); } return; }
    if (id === B.uchidashi) { if (!!(m & 8) !== p) { this.set(w, x, y, z, id, (m & 3) | (p ? 8 : 0), 3); if (p) { this.shoot(w, x, y, z, m & 3); this.done(1); } } }
  },
  done(p) { if (p && player && player.mode === 0) game.unlock('kara'); },
  inside(x, y, z) {
    const hit = (e, hw, h) => e.x + hw > x && e.x - hw < x + 1 && e.y + h > y && e.y < y + 1 && e.z + hw > z && e.z - hw < z + 1;
    if (!player.dead && hit(player, player.hw, player.h)) return true; for (const e of ents) if (e.kind === 'mob' && !e.dead && hit(e, e.hw, e.h)) return true;
    if (net.on) for (const q of net.peers.values()) if (q.dim === game.world.dim && !q.dead && net.fresh(q) && hit(q, 0.3, 1.8)) return true; return false;
  },
  // うちだし箱：矢は まっすぐ うち、はじけ箱は 火をつけて、ほかの物は ぽんと 出す
  shoot(w, x, y, z, f) {
    const e = w.getEnt(x, y, z), d = F4[f], fx = x + 0.5 + d[0] * 0.75, fz = z + 0.5 + d[1] * 0.75, blk = SOLID[w.getBlock(x + d[0], y, z + d[1])]; let i = -1;
    if (e && e.items && !blk) { i = e.items.findIndex(q => q && q.id === I.arrow); if (i < 0) i = e.items.findIndex(q => q); }
    if (i < 0) { this.snd('kclick', 0.6, x, y, z); return; }
    const s = e.items[i];
    if (s.id === I.arrow) { const a = spawnShot(fx, y + 0.5, fz, d[0] * 32 + (Math.random() - 0.5), 1.6, d[1] * 32 + (Math.random() - 0.5), 6, 6); a.trap = true; a.ox = x + 0.5; a.oz = z + 0.5; netShot(a); }
    else if (s.id === B.hajike_box) spawnPrimed(x + 0.5 + d[0], y, z + 0.5 + d[1], 50);
    else spawnDrop(fx, y + 0.4, fz, s.id, 1, s.d || 0, d[0] * 5, 2, d[1] * 5, 10);
    if (--s.n <= 0) e.items[i] = null; w.touch(x, y, z); if (ui.screen === 'chest' && ui.ent === e) ui.refresh();
    sfxAt('bowshot', x, y, z); fxPuff(fx, y + 0.5, fz, 6, 0.85, 0.85, 0.82, { speed: 1, life: 0.35, size: 0.07 });
  },
  // 手で さわった
  touch(w, t, kind, p) {
    const { x, y, z, id, meta: m } = t;
    if (kind === 'lever') w.setBlock(x, y, z, id, m ^ 8, 1);
    else if (kind === 'button') { if (!(m & 8)) { w.setBlock(x, y, z, id, m | 8, 1); this.pend.set(posKey(x, y, z), [w.tick + 24, false]); } }
    else if (kind === 'okure') { const k = ((m >> 4) + 1) & 3; w.setBlock(x, y, z, id, (m & 15) | (k << 4), 1); ui.toast('おくれ ' + (OKURE_T[k] / 20) + '秒', 1.5); }
    else if (kind === 'otobako') { const n = ((m & 31) + (p.sneaking ? 24 : 1)) % 25; w.setBlock(x, y, z, id, (m & 32) | n, 1); this.ring(w, x, y, z, n); ui.toast('音：' + NOTE_NAMES[n % 12] + (n >= 24 ? '（2つ上）' : n >= 12 ? '（1つ上）' : ''), 1.2); }
    p.swing();
  },
  scan(c) { c.mech = new Map(); const b = c.blocks; for (let i = 0, n = Math.min(CVOL, (c.maxY + 1) << 8); i < n; i++) if (KM[b[i]] & K_POLL) c.mech.set(i, b[i]); },
  tick(w) {
    if (this.w !== w) this.reset(w);
    for (const [k, v] of this.pend) if (w.tick >= v[0]) {
      this.pend.delete(k); const [x, y, z] = unKey(k), id = w.getBlock(x, y, z), m = w.getMeta(x, y, z);
      if ((KM[id] & K_GATE || id === B.button) && !!(m & 8) !== v[1]) w.setBlock(x, y, z, id, m ^ 8, 1);
    }
    if (w.tick % 2 === 0) this.poll(w);
    if (HAKO.jobs.length) HAKO.run(w);
    if (this.q.size) this.run(w);
  },
  poll(w) {
    const pc = Math.floor(player.x) >> 4, pz = Math.floor(player.z) >> 4, slow = w.tick % 20 === 0, r = 6; let sc = 0;
    if (this.wait.size && w.tick % 4 === 0) for (const k of this.wait.keys()) { const p = unKey(k); this.apply(w, p[0], p[1], p[2]); if (!KM[w.getBlock(p[0], p[1], p[2])]) this.wait.delete(k); }
    for (let cz = pz - r; cz <= pz + r; cz++) for (let cx = pc - r; cx <= pc + r; cx++) {
      const c = w.getChunk(cx, cz); if (!c || c.stage < 2) continue; if (!c.mech) { if (sc++ > 5) continue; this.scan(c); }
      if (!c.mech.size || (w.net && !w.net.owns(cx, cz))) continue;
      for (const [i, id] of c.mech) {
        const x = cx * 16 + (i & 15), y = i >> 8, z = cz * 16 + ((i >> 4) & 15), m = c.meta[i], on = !!(m & 8);
        if (id === B.fumiita) {
          const k = posKey(x, y, z), h = this.on(x, y, z); if (h) this.plate.set(k, w.tick); const q = h || (on && w.tick - (this.plate.get(k) || 0) < 14); if (!q && !h) this.plate.delete(k);
          if (q !== on) w.setBlock(x, y, z, id, q ? 8 : 0, 1);
        } else if (id === B.suikomi) { if (!on && w.tick % 8 === 0) HAKO.suck(w, x, y, z, m); }
        else if (id === B.button) { const k = posKey(x, y, z); if (on && !this.pend.has(k)) this.pend.set(k, [w.tick + 24, false]); }
        else if (slow) {
          if (id === B.yorumi) { const n = !w.dim && w.time > 12300 && w.time < 23400; if (n !== on) w.setBlock(x, y, z, id, n ? 8 : 0, 1); }
          else if (id === B.uchidashi) { if (on) this.shoot(w, x, y, z, m & 3); }
          else if (KM[id] & K_GATE) this.apply(w, x, y, z);
        }
        if (id === B.mihari && w.tick % 10 === 0) { let n = false; for (const e of ents) if (e.kind === 'mob' && MOBS[e.type].hostile && !e.dead && e.hp > 0 && Math.abs(e.y - y) < 5 && Math.hypot(e.x - x - 0.5, e.z - z - 0.5) < 9) { n = true; break; } if (n !== on) w.setBlock(x, y, z, id, n ? 8 : 0, 1); }
      }
    }
  },
  on(x, y, z) {   // ふみ板に だれか のっているか
    const h = (e, hw) => Math.abs(e.y - y) < 0.3 && e.x + hw > x + 0.06 && e.x - hw < x + 0.94 && e.z + hw > z + 0.06 && e.z - hw < z + 0.94;
    if (!player.dead && h(player, player.hw)) return true; for (const e of ents) if ((e.kind === 'mob' || e.kind === 'item') && !e.dead && h(e, e.hw)) return true;
    if (net.on) for (const q of net.peers.values()) if (q.dim === game.world.dim && !q.dead && net.fresh(q) && h(q, 0.3)) return true; return false;
  }
};
function unKey(k) { const y = k % 128, r = (k - y) / 128, zz = r % 2097152; return [(r - zz) / 2097152 - 1048576, y, zz - 1048576]; }
