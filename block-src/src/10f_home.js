// ---------------- くらしの物：すわる・かざる・柱時計・しょいこ ----------------
// 飾る家具の中身は チェストと同じ入れ物（27マス）の 先頭だけを使う。だから 保存も みんなの世界も、こわした時に 中身が出るのも 今までのしくみのまま
const HOME_N = {}; HOME_N[B.tana] = 3; HOME_N[B.gaku] = 1; HOME_N[B.ueki] = 1; HOME_N[B.dai] = 1;
for (const id of [B.e_waku, B.tana, B.gaku, B.ueki, B.dai, B.tokei, B.nabe]) KM[id] = K_POLL;   // チャンクの からくり表に 入れて、さがす手間を なくす
const HOME = {
  list: [], at: 0, bell: 0, lastT: -1,
  scan(w) {
    const L = this.list; L.length = 0; const pc = Math.floor(player.x) >> 4, pz = Math.floor(player.z) >> 4;
    for (let cz = pz - 2; cz <= pz + 2; cz++) for (let cx = pc - 2; cx <= pc + 2; cx++) {
      const c = w.getChunk(cx, cz); if (!c || c.stage < 2 || !c.mech || !c.mech.size) continue;
      for (const [i, id] of c.mech) if (id === B.e_waku || id === B.tokei || id === B.nabe || HOME_N[id]) {
        const x = cx * 16 + (i & 15), y = i >> 8, z = cz * 16 + ((i >> 4) & 15), d = Math.hypot(x + 0.5 - player.x, y - player.y, z + 0.5 - player.z); if (d < 30) L.push({ x, y, z, id, m: c.meta[i], d });
      }
    }
    L.sort((a, b) => a.d - b.d); if (L.length > 48) L.length = 48;
  },
  // ---- かざる ----
  slot(t) {   // たなは 見ている所の マス（左・中・右）
    if (t.id !== B.tana) return 0; const f = ((t.meta & 3) + 2) & 3, d = F4[f], hx = player.x + player.ray[0] * t.t - t.x - 0.5, hz = player.z + player.ray[2] * t.t - t.z - 0.5;
    return clamp(Math.floor((hx * d[1] - hz * d[0] + 0.5) * 3), 0, 2);
  },
  ok(id, it) { return id !== B.ueki || (isBlk(it) && SHAPE[it] === S_CROSS); },
  put(w, t) {
    let e = w.getEnt(t.x, t.y, t.z); if (!e || !e.items) { e = { t: 'chest', items: new Array(27).fill(null) }; w.setEnt(t.x, t.y, t.z, e); }
    const k = this.slot(t), s = e.items[k], h = player.held();
    if (s) {
      if (player.mode === 0) { const left = player.give(s.id, s.n, s.d || 0); if (left) { ui.toast('持ち物が いっぱい'); sfx('deny', 0.4); return; } }
      e.items[k] = null; ui.toast(itemName(s.id) + 'を とった', 1.5);
    } else if (!h) { ui.toast(t.id === B.ueki ? '花や 苗を 持って 使うと、植えられる' : '物を 持って 使うと、かざれる', 2); return; }
    else if (!this.ok(t.id, h.id)) { ui.toast('植木ばちには 花・苗・キノコを 植えられる', 2); sfx('deny', 0.4); return; }
    else { e.items[k] = { id: h.id, n: 1, d: h.d || 0 }; player.useHeldOne(); if (player.mode === 0) game.unlock('kazaru'); }
    w.touch(t.x, t.y, t.z); player.swing(); player.invDirty = true; sfxAt(t.id === B.ueki ? 'place_grass' : 'equip', t.x, t.y, t.z); fxPuff(t.x + 0.5, t.y + 0.6, t.z + 0.5, 5, 1, 0.92, 0.7, { speed: 0.6, life: 0.4, size: 0.05 });
  },
  draw(w, cam) {
    const now = performance.now(); if (now - this.at > 400) { this.at = now; this.scan(w); }
    for (const q of this.list) {
      if (w.getBlock(q.x, q.y, q.z) !== q.id) continue; const x = q.x + 0.5 - cam.x, y = q.y - cam.y, z = q.z + 0.5 - cam.z;
      lightRGB(w.getLightRaw(q.x, q.y, q.z), _lcE); const r = _lcE[0], g = _lcE[1], b = _lcE[2], f = q.id === B.dai || q.id === B.ueki ? q.m & 3 : (q.m + 2) & 3, d = F4[f], yaw = Math.atan2(d[0], d[1]);
      const base = (dx, dy, dz) => { m4Translate(_mm, x + d[1] * dx + d[0] * dz, y + dy, z - d[0] * dx + d[1] * dz); m4RotY(_mr, yaw); m4Mul(_mm, _mm, _mr); };
      if (q.id === B.e_waku) { PIC.draw(w.getEnt(q.x, q.y, q.z), base, r, g, b); continue; }
      if (q.id === B.nabe) { COOK.draw(w, q, x, y, z, r, g, b); continue; }
      if (q.id === B.tokei) {   // 短い針は 1日で2まわり（本物の時計と同じ）、長い針は 1時間で1まわり
        const h = (w.time / 1000 + 6) % 24, A = [[h / 12, 2.1, 0.5], [h % 1, 3, 0.32]];
        for (let i = 0; i < 12; i += 3) { base(0, 10.5 / 16, -3.95 / 16); m4RotZ(_mr, -i / 12 * 6.2832); m4Mul(_mm, _mm, _mr); m4Scale(_mr, 1 / 16, 1 / 16, 1 / 16); m4Mul(_mm, _mm, _mr); addColorBox(dynCol, _mm, -0.25, 2.5, 0, 0.25, 3.2, 0.1, 0.3 * r, 0.22 * g, 0.18 * b, 1); }
        for (const [a, len, wd] of A) { base(0, 10.5 / 16, -3.9 / 16); m4RotZ(_mr, -a * 6.2832); m4Mul(_mm, _mm, _mr); m4Scale(_mr, 1 / 16, 1 / 16, 1 / 16); m4Mul(_mm, _mm, _mr); addColorBox(dynCol, _mm, -wd, -0.3, 0, wd, len, 0.25, 0.13 * r, 0.09 * g, 0.07 * b, 1); }
        base(0, 6 / 16, -4.7 / 16); m4RotZ(_mr, Math.sin(R.time * 3.14) * 0.32); m4Mul(_mm, _mm, _mr); m4Scale(_mr, 1 / 16, 1 / 16, 1 / 16); m4Mul(_mm, _mm, _mr); addColorBox(dynCol, _mm, -0.25, -3.6, 0, 0.25, 0, 0.3, 0.72 * r, 0.52 * g, 0.2 * b, 1); addColorBox(dynCol, _mm, -1, -4.6, -0.1, 1, -2.8, 0.5, 0.95 * r, 0.74 * g, 0.3 * b, 1);
        continue;
      }
      const e = w.getEnt(q.x, q.y, q.z); if (!e || !e.items) continue;
      for (let k = 0; k < HOME_N[q.id]; k++) {
        const s = e.items[k]; if (!s || !ITEMS[s.id]) continue; const cube = isBlk(s.id) && !ICON[s.id]; let sc;
        if (q.id === B.tana) { sc = cube ? 0.2 : 0.29; base((k - 1) * 0.31, (cube ? 0.1 : 0.145) + 7 / 16, -0.32); }
        else if (q.id === B.gaku) { sc = cube ? 0.36 : 0.56; base(0, 0.5, cube ? -0.3 : -0.4); }
        else if (q.id === B.dai) { sc = cube ? 0.34 : 0.52; base(0, 1.2 + Math.sin(R.time * 1.6) * 0.03, 0); m4RotY(_mr, R.time * 0.7); m4Mul(_mm, _mm, _mr); }
        else { sc = 0.78; base(0, 0.35 + sc / 2, 0); }
        m4Scale(_mr, sc, sc, sc); m4Mul(_mm, _mm, _mr); addItemModel(dynTex, dynCol, _mm, s.id, r, g, b);
        if (q.id === B.ueki) { base(0, 0.35 + sc / 2, 0); m4RotY(_mr, 1.5708); m4Mul(_mm, _mm, _mr); m4Scale(_mr, sc, sc, sc); m4Mul(_mm, _mm, _mr); addItemModel(dynTex, dynCol, _mm, s.id, r, g, b); }
      }
    }
  },
  // ---- すわる ----
  sit(w, t) {
    const p = player; if (p.ride) return; if (Math.hypot(t.x + 0.5 - p.x, t.z + 0.5 - p.z) > 3) return;
    if (net.on) for (const q of net.peers.values()) if (net.fresh(q) && q.dim === w.dim && (q.rideC & 256) && Math.floor(q.x) === t.x && Math.floor(q.z) === t.z && Math.abs(q.y - t.y - 0.5) < 0.6) { ui.toast(q.name + ' が すわっている'); sfx('deny', 0.4); return; }
    p.sit = { x: t.x, y: t.y, z: t.z, t: 0 }; p.x = t.x + 0.5; p.y = t.y + 0.5; p.z = t.z + 0.5; p.vx = p.vy = p.vz = 0; p.sprinting = p.sneaking = p.gliding = p.flying = false; const d = F4[t.meta & 3]; p.yaw = Math.atan2(-d[0], -d[1]); sfx('place_cloth', 0.5);
    ui.toast('すわっている間は おなかが へらず、体力も はやく もどる（動くと 立つ）', 3); if (p.mode === 0) game.unlock('suwaru');
  },
  stand() { const p = player; if (!p.sit) return; p.y = p.sit.y + 0.52; p.sit = null; p.vy = 2.5; p.fallDist = 0; },
  tick(w) {
    const p = player; if (p.sit) { p.sit.t++; if (!BLOCKS[w.getBlock(p.sit.x, p.sit.y, p.sit.z)].sit || p.dead || p.hurtT > 8) this.stand(); else if (p.mode === 0) { p.exh = 0; if (w.tick % 40 === 0 && p.hp < p.maxHp() && p.food > 6) { p.hp = Math.min(p.maxHp(), p.hp + 1); ui.bumpHearts(); } } }
    // 柱時計：日ぐれ前と 夜明け前に 鳴って 知らせる（近くにいる時だけ）
    const T = w.time; if (!w.dim && this.lastT >= 0) for (const [at, msg] of [[11500, '柱時計が 鳴った… もうすぐ 夜'], [23000, '柱時計が 鳴った… もうすぐ 朝']]) if (this.lastT < at && T >= at && T - at < 200) { const q = this.list.find(o => o.id === B.tokei && o.d < 24); if (q) { this.bell = 3; this.bq = q; ui.toast(msg, 4); } }
    this.lastT = T; if (this.bell > 0 && w.tick % 22 === 0) { this.bell--; sfxAt('bong', this.bq.x, this.bq.y, this.bq.z); fxPuff(this.bq.x + 0.5, this.bq.y + 1, this.bq.z + 0.5, 4, 1, 0.85, 0.4, { glow: true, speed: 0.5, life: 0.8, size: 0.05, up: 1 }); }
  },
  // ---- しょいこ：持ち物の 2つ目の ふくろ ----
  wear(it) {
    const n = ITEMS[it.id].pack, p = player; if (p.pack.length >= n) { ui.toast('もう 同じか もっと 大きな しょいこを せおっている'); sfx('deny', 0.4); return; }
    while (p.pack.length < n) p.pack.push(null); p.useHeldOne(true); p.swing(); sfx('equip'); sfx('treasure', 0.6); ui.flash(); ui.toast('しょいこを せおった！ 荷物が ' + n + 'マス ふえた（持ち物の画面の「しょいこ」）', 5); fxPuff(p.x, p.y + 1, p.z, 18, 1, 0.85, 0.4, { glow: true, speed: 2, life: 0.7, size: 0.07 }); game.unlock('shoiko');
  },
  openPack() { if (!player.pack.length) return; sfx('chest', 0.5); ui.open('chest', { t: 'chest', items: player.pack, pk: 1 }, null); }
};
