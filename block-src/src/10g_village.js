// ---------------- 村の たのみごとと「なかよし」：こたえるほど 村が そだつ ----------------
// ひとりごとの記録：player.vil[村]＝[点, できあがった段]、player.ask[村人]＝[出した日, 0 まだ／1 すんだ, すすみぐあい, すんだ日]
const VLV = [3, 8, 15, 25], VLN = ['', '道に あかりが ともった', '広場に 花と いすが できた', '市場が ひらいた', '祭りの門が 立った'];
const ASKN = { m: '夜の見はり', f: '魚が 食べたい', d: 'なべの料理が 食べたい' };
const VIL = {
  q: [], T: 0, fw: 0,
  key(V) { return V.x + ',' + V.z; },
  // ほかの人の端末が 動かしている村人は 家（home）を知らないので、いる場所から さがす
  of(e) { return e ? e.home ? game.villageNear(e.home[0], e.home[2]) : game.villageNear(e.x, e.z) : null; },
  lvOf(p) { let l = 0; while (l < 4 && p >= VLV[l]) l++; return l; },
  lv(V) { const r = V && player.vil[this.key(V)]; return r ? this.lvOf(r[0]) : 0; },
  // その村人が その日に 出す たのみ：[種類（i 物／f 魚なんでも／d なべの料理／m 敵たいじ）, 品, 数, ヒスイ, なかよしの点]
  make(vs, day) {
    const r = mulberry32(hash2(vs | 0, day, 0x7A5C)), pk = L => L[Math.floor(r() * L.length)];
    if (r() < 0.16) return ['m', 0, 3 + Math.floor(r() * 4), 4, 2];
    if (r() < 0.14) return ['d', 0, 1, 4, 2];
    const q = pk([[['i', I.bread, 5, 2, 1], ['i', I.egg, 4, 2, 1], ['i', B.pumpkin, 3, 2, 1], ['i', I.carrot, 8, 2, 1], ['i', I.potato, 8, 2, 1], ['i', B.hay, 2, 3, 1]],
      [['i', I.coal, 10, 2, 1], ['i', I.iron_ingot, 5, 3, 1], ['i', B.cobble, 32, 2, 1], ['i', B.glass, 8, 2, 1], ['i', I.gold_ingot, 2, 4, 2]],
      [['f', 0, 2, 3, 1], ['f', 0, 3, 4, 2], ['i', I.arrow, 12, 2, 1], ['i', I.steak, 4, 2, 1], ['i', I.string, 5, 2, 1], ['m', 0, 4, 4, 2]],
      [['i', I.glow_dust, 5, 3, 1], ['i', B.flower_blue, 3, 2, 1], ['i', B.flower_red, 3, 2, 1], ['i', B.mushroom_brown, 3, 2, 1], ['i', I.apple, 4, 2, 1], ['i', B.lantern, 2, 3, 1]]][vs & 3]);
    return q[1] === undefined ? ['i', I.bread, 5, 2, 1] : q;
  },
  // いまの たのみ（なければ null）。すんだら 次の日に あたらしい たのみ、ほうっておくと 4日で かわる
  ask(vs, see) {
    const day = game.world.day; let a = player.ask[vs]; if (a && (a[1] ? day > a[3] : day - a[0] >= 4)) a = null;
    if (!a) { a = [day, 0, 0, 0]; if (see) player.ask[vs] = a; }
    return a[1] ? null : { a, q: this.make(vs, a[0]) };
  },
  match(q, id) { return q[0] === 'i' ? id === q[1] : q[0] === 'f' ? !!FISH_BY[id] : q[0] === 'd' ? !!ITEMS[id] && !!ITEMS[id].dish : false; },
  have(o) { if (o.q[0] === 'm') return o.a[2]; let n = 0; for (const s of player.inv) if (s && !s.d && this.match(o.q, s.id)) n += s.n; return n; },
  ready(o) { return (player.mode === 1 && o.q[0] !== 'm') || this.have(o) >= o.q[2]; },
  label(q) { return q[0] === 'i' ? itemName(q[1]) : ASKN[q[0]]; },
  icon(q) { return ICON_URL[q[0] === 'i' ? q[1] : q[0] === 'f' ? I.aji : q[0] === 'd' ? I.d_yose : I.iron_sword]; },
  html(e) {
    const V = this.of(e); if (!V) return ''; const o = this.ask(e.vs, true), p = (player.vil[this.key(V)] || [0])[0], lv = this.lvOf(p), a = lv ? VLV[lv - 1] : 0, b = VLV[Math.min(3, lv)];
    let h = '<div class="vline"><strong>なかよし</strong><b>' + '♥'.repeat(lv) + '♡'.repeat(4 - lv) + '</b><span class="vbar"><i style="width:' + (lv >= 4 ? 100 : Math.round((p - a) / (b - a) * 100)) + '%"></i></span><small>' + (lv >= 4 ? 'いちばん なかよし' : 'あと ' + (b - p) + 'で 村が そだつ') + '</small></div>';
    if (!o) return h + '<div class="btn vask off"><span class="tr">「たすかったよ！ また あした」</span></div>';
    const ok = this.ready(o), n = Math.min(this.have(o), o.q[2]);
    return h + '<button type="button" class="btn vask' + (ok ? ' go' : ' off') + '" data-ask="1"><span class="tr"><i style="background-image:url(' + this.icon(o.q) + ')"></i><b>' + n + '/' + o.q[2] + '</b><em>▶</em><b class="hh">♥+' + o.q[4] + '</b><i style="background-image:url(' + ICON_URL[I.jade] + ')"></i><b>' + o.q[3] + '</b></span><small>たのみごと：' + esc(this.label(o.q)) + (o.q[0] === 'm' ? '（敵を ' + o.q[2] + 'たい たおす）' : '') + (ok ? '　わたす' : '') + '</small></button>';
  },
  give(e) {
    const V = this.of(e), o = this.ask(e.vs, true); if (!V || !o) return;
    if (!this.ready(o)) { sfx('deny', 0.4); ui.toast(o.q[0] === 'm' ? '敵を あと ' + (o.q[2] - o.a[2]) + 'たい たおそう（夜や 洞窟に いる）' : this.label(o.q) + '：あと ' + (o.q[2] - this.have(o)) + 'こ'); return; }
    if (o.q[0] !== 'm' && player.mode === 0) { let n = o.q[2]; for (let i = player.inv.length - 1; i >= 0 && n > 0; i--) { const s = player.inv[i]; if (!s || s.d || !this.match(o.q, s.id)) continue; const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) player.inv[i] = null; } }
    o.a[1] = 1; o.a[3] = game.world.day; player.ask[e.vs] = o.a; player.invDirty = true;
    const k = this.key(V), r = player.vil[k] || (player.vil[k] = [0, 0]), l0 = this.lvOf(r[0]); r[0] += o.q[4]; const rest = player.give(I.jade, o.q[3], 0); if (rest) spawnDrop(player.x, player.eyeY() - 0.3, player.z, I.jade, rest, 0); player.addXp(4 + o.q[4] * 3);
    sfx('tanomi'); ui.pickupFx(I.jade, o.q[3]); heartFx(e, 10); game.unlock('tanomi'); if (e.remote) net.dm(e.owner, { t: 'use', n: e.rnid, a: 'traded', c: 0 }); else applyMobUse(e, 'traded', meId(), 0);
    if (this.lvOf(r[0]) > l0) { ui.close(); this.up(V, r); } else { ui.toast('ありがとう！ なかよし +' + o.q[4], 2); ui.refresh(); }
  },
  up(V, r) {
    const l = this.lvOf(r[0]), G = [[], [[I.bread, 8], [B.lantern, 4]], [[I.takara_map, 1], [B.isu, 4]], [[I.d_pizza, 3], [I.diamond, 2]], [[I.golden_apple, 2], [I.diamond, 4]]][l];
    for (const g of G) { const rest = player.give(g[0], g[1], 0); if (rest) spawnDrop(player.x, player.eyeY() - 0.3, player.z, g[0], rest, 0); }
    ui.flash(); sfx('victory'); game.shake = Math.max(game.shake, 0.2); ui.dayBanner('村が そだった！'); ui.toast(VLN[l] + '（お礼：' + G.map(g => itemName(g[0]) + '×' + g[1]).join('・') + '）', 6); this.T = 0; if (l >= 4) game.unlock('sodatsu');
  },
  kill(type) { if (!MOBS[type] || !MOBS[type].hostile) return; for (const vs in player.ask) { const o = this.ask(+vs); if (o && o.q[0] === 'm' && o.a === player.ask[vs] && o.a[2] < o.q[2]) { o.a[2]++; ui.toast('夜の見はり ' + o.a[2] + '/' + o.q[2] + (o.a[2] >= o.q[2] ? '　村へ 知らせに行こう' : ''), 2.5); } } },
  // ---- 村に 物が ふえる。人が 作った物は こわさない（あいているますにだけ 置く） ----
  ground(w, x, z, y0) { for (let y = y0 + 5; y > y0 - 8; y--) { const b = w.getBlock(x, y, z); if (b && SOLID[b] && !ISLEAF[b]) return y; } return -1; },
  plan(w, V, l) {
    const L = [], st = V.st, put = (x, y, z, id, m) => L.push([x, y, z, id, m | 0]), fl = [B.flower_red, B.flower_yellow, B.flower_blue, B.flower_white];
    if (l === 1) for (let k = 0; k < 4; k++) for (const t of [14, 25, 36]) { if (t > V.arms[k]) continue; const a = F4[k], p = F4[(k + 1) & 3]; for (const s of [-2, 2]) { const x = V.x + a[0] * t + p[0] * s, z = V.z + a[1] * t + p[1] * s, y = this.ground(w, x, z, V.y); if (y < SEA || SHAPE[w.getBlock(x, y, z)] !== S_CUBE) continue; put(x, y + 1, z, st.fence); put(x, y + 2, z, st.fence); put(x, y + 3, z, B.lantern); } }
    if (l === 2) {
      let i = 0; for (const [x, z] of [[4, 2], [4, 3], [3, 4], [2, 4], [-2, 4], [-3, 4], [-4, 3], [-4, 2], [-4, -2], [-4, -3], [-3, -4], [-2, -4], [2, -4], [3, -4], [4, -3], [4, -2]]) { L.push([V.x + x, V.y, V.z + z, B.grass, 0, st.path]); put(V.x + x, V.y + 1, V.z + z, fl[i++ % 4]); }
      for (const [x, z, f] of [[3, 2, 3], [-3, -2, 1], [2, -3, 0], [-2, 3, 2]]) put(V.x + x, V.y + 1, V.z + z, B.isu, f);
    }
    if (l === 3) {
      let n = 0; for (const t of [10, 21, 32, 16, 27]) for (let k = 0; k < 4 && n < 2; k++) for (const s of [1, -1]) {
        if (n >= 2 || t + 2 > V.arms[k] + 2 || !V.arms[k]) continue; const a = F4[k], p = F4[(k + 1) & 3], C = (u, d) => [V.x + a[0] * (t + u) + p[0] * s * (3 + d), V.z + a[1] * (t + u) + p[1] * s * (3 + d)], c0 = C(-2, 0), c1 = C(2, 2), R = [Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1])];
        if (V.lots.some(q => R[0] <= q.r[2] && R[2] >= q.r[0] && R[1] <= q.r[3] && R[3] >= q.r[1])) continue;
        let lo = 999, hi = -1; for (let u = -2; u <= 2; u++) for (let d = 0; d < 3; d++) { const q = C(u, d), y = this.ground(w, q[0], q[1], V.y); lo = Math.min(lo, y); hi = Math.max(hi, y); } if (lo < SEA || hi - lo > 1) continue;
        const col = n ? 11 : 14, sell = n ? [B.hay, B.melon, B.hay] : [B.pumpkin, B.hay, B.pumpkin], P = (u, d, y, id, m) => { const q = C(u, d); put(q[0], hi + y, q[1], id, m); };
        for (let u = -2; u <= 2; u++) for (let d = 0; d < 3; d++) { const q = C(u, d); if (this.ground(w, q[0], q[1], V.y) < hi) put(q[0], hi, q[1], st.path); }
        for (const u of [-2, 2]) for (const d of [0, 2]) for (let y = 1; y < 4; y++) P(u, d, y, st.fence);
        for (let u = -2; u <= 2; u++) for (let d = 0; d < 3; d++) P(u, d, 4, WOOL[u & 1 ? 0 : col]);
        for (let u = -1; u <= 1; u++) { P(u, 0, 1, st.cap, 1); P(u, 2, 1, sell[u + 1]); } P(0, 1, 3, B.chochin, 1); n++;
      }
    }
    if (l === 4) for (let k = 0; k < 4; k++) {
      if (!V.arms[k]) continue; const a = F4[k], p = F4[(k + 1) & 3], at = s => [V.x + a[0] * 5 + p[0] * s, V.z + a[1] * 5 + p[1] * s], hs = [-2, -1, 0, 1, 2].map(s => { const q = at(s); return this.ground(w, q[0], q[1], V.y); }), top = Math.max(...hs) + 5; if (Math.min(...hs) < SEA - 1) continue;
      for (const s of [-2, 2]) { const q = at(s); for (let y = hs[s + 2] + 1; y <= top; y++) put(q[0], y, q[1], st.post); put(q[0], top + 1, q[1], B.chochin); }
      for (let s = -1; s <= 1; s++) { const q = at(s); put(q[0], top, q[1], WOOL[s ? 14 : 4]); if (s) put(q[0], top - 1, q[1], B.chochin, 1); }
    }
    return L;
  },
  loaded(w, V) { for (let z = V.z - V.rad; z <= V.z + V.rad + 15; z += 16) for (let x = V.x - V.rad; x <= V.x + V.rad + 15; x += 16) if (!w.isLoaded(Math.min(x, V.x + V.rad), Math.min(z, V.z + V.rad))) return false; return true; },
  tick(w) {
    if (this.w !== w) { this.w = w; this.q = []; }
    for (let n = 0; n < 2 && this.q.length && w.tick % 2 === 0; n++) {   // 1つずつ ぽん ぽん と 出てくる
      const [x, y, z, id, m, from] = this.q.shift(), b = w.getBlock(x, y, z); if (from ? b !== from : b !== 0 && !(REPLACE[b] && !FLUID[b])) continue;
      if (Math.abs(player.x - x - 0.5) < 0.9 && Math.abs(player.z - z - 0.5) < 0.9 && y > player.y - 1 && y < player.y + 2) { this.q.push([x, y, z, id, m, from]); break; }
      w.setBlock(x, y, z, id, m); fxPuff(x + 0.5, y + 0.6, z + 0.5, 5, 1, 0.9, 0.55, { glow: true, speed: 1.6, life: 0.6, size: 0.06, up: 1.4, grav: 3 }); if (w.tick % 4 === 0) sfxAt('pop', x, y, z);
    }
    if (w.dim || w.tick % 40) return;
    const V = this.V = game.villageNear(player.x, player.z), r = V && player.vil[this.key(V)]; if (!r || Math.hypot(V.x - player.x, V.z - player.z) > V.rad + 20) return;
    if (!this.q.length && r[1] < this.lvOf(r[0]) && this.loaded(w, V)) { r[1]++; this.q = this.plan(w, V, r[1]); }
    if (r[1] >= 4 && w.time > 12800 && w.time < 14600 && w.tick % 80 === 0) this.hanabi(V);   // 夜のはじめに 花火
  },
  hanabi(V) {
    const x = V.x + (Math.random() - 0.5) * 24, y = V.y + 20 + Math.random() * 8, z = V.z + (Math.random() - 0.5) * 24, c = [[1, 0.4, 0.3], [0.4, 0.8, 1], [1, 0.85, 0.3], [0.6, 1, 0.5], [1, 0.5, 0.9]][rnd(5)];
    fxPuff(x, y, z, 70, c[0], c[1], c[2], { glow: true, speed: 7, life: 1.8, size: 0.16, up: 0, grav: 2 }); fxPuff(x, y, z, 24, 1, 1, 0.85, { glow: true, speed: 3, life: 1.2, size: 0.12, up: 0, grav: 2 }); sfxAt('hanabi', x, y - 12, z);
  },
  // 村人の頭の上の しるし：！＝たのみごと／♥＝いま わたせる（形で わかるように）
  draw(w, cam) {
    if (w.dim) return; const day = w.day, T = R.time, H = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
    for (const e of ents) {
      if (e.kind !== 'mob' || e.type !== 'sato' || e.dead || Math.abs(e.x - player.x) + Math.abs(e.z - player.z) > 22) continue;
      if (!e._ak || e._at !== day || w.tick - e._ax > 20) { const o = this.ask(e.vs); e._ak = o ? this.ready(o) ? 2 : 1 : 3; e._at = day; e._ax = w.tick; } if (e._ak === 3) continue;
      m4Translate(_mm, e.x - cam.x, e.y - cam.y + e.h + 0.35 + Math.sin(T * 3 + e.vs % 7) * 0.05, e.z - cam.z); m4RotY(_mr, Math.atan2(player.x - e.x, player.z - e.z)); m4Mul(_mm, _mm, _mr); const u = 0.045;
      if (e._ak === 1) { addColorBox(dynCol, _mm, -0.045, 0.14, -0.03, 0.045, 0.4, 0.03, 1, 0.82, 0.2, 1); addColorBox(dynCol, _mm, -0.045, 0, -0.03, 0.045, 0.08, 0.03, 1, 0.82, 0.2, 1); }
      else for (let j = 0; j < 6; j++) { const s = H[j], a = s.indexOf('1'), b = s.lastIndexOf('1'); if (j === 0) { addColorBox(dynCol, _mm, -2.5 * u, 5 * u, -0.03, -0.5 * u, 6 * u, 0.03, 1, 0.3, 0.4, 1); addColorBox(dynCol, _mm, 0.5 * u, 5 * u, -0.03, 2.5 * u, 6 * u, 0.03, 1, 0.3, 0.4, 1); } else addColorBox(dynCol, _mm, (a - 3.5) * u, (5 - j) * u, -0.03, (b - 2.5) * u, (6 - j) * u, 0.03, 1, 0.3, 0.4, 1); }
    }
  }
};
