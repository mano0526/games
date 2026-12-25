// ===== 10l_nushi.js : 土地のヌシ（各地に 1体ずつ。4種、戦い方が ぜんぶ ちがう） =====
// こちらから 手を出さなければ おとなしい。たおすと「力」が 体にのこる（強い武器ではなく、動きが 増える ごほうび）。
// 場所は 320マスごとに 種で決まる。たおした日は 世界で共通に おぼえ、8日たつと また あらわれる。
//   モリヌシ：突進。木や岩に ぶつけると 目を回す       → 力：走って 敵を はねとばす
//   スナヌシ：砂にもぐって 足もとから とび出す。出た直後が すき → 力：土や砂を 2倍の速さで ほる
//   ユキヌシ：氷のよろい。ツルハシか 火で はがす         → 力：落ちた時の いたみが 半分
//   ハナヌシ：3回 とびはねると 息ぎれ。舌で 引きよせる     → 力：空中で もう1回 ジャンプ
const TC_CELL = 320, TC_BACK = 8, TC_KEYS = ['hana', 'suna', 'yuki', 'mori'], TC_ID = { hana: 'hananushi', suna: 'sunanushi', yuki: 'yukinushi', mori: 'morinushi' };
const TC_OF = {};
[['SWAMP', 'MUSHROOM', 'CHERRY', 'FLOWER'], ['DESERT', 'BADLANDS', 'SAVANNA'], ['SNOW', 'ICE', 'SNOW_TAIGA', 'SNOW_PEAK', 'MOUNTAIN'], ['FOREST', 'BIRCH', 'DARK', 'JUNGLE', 'OLD_TAIGA', 'TAIGA']].forEach((a, k) => a.forEach(n => { TC_OF[BIOME[n]] = k; }));
const TC_POW = { mori: ['はねとばす力', '走って 敵に ぶつかると はねとばす'], suna: ['ほりぬく力', '土・砂・砂利を 2倍の速さで ほれる'], yuki: ['ふんばる力', '高い所から 落ちた時の いたみが 半分'], hana: ['とびはねる力', '空中で もう1回 ジャンプできる'] };
const TC_HINT = { mori: '森のどこかで ねむる。突進を よけて、木や岩に ぶつけよう', suna: '砂漠・荒野・サバンナの 砂の下。地ひびきが 止まったら はなれよう', yuki: '雪の原や 山。氷のよろいは ツルハシか 火で はがせる', hana: '花畑・サクラの丘・湿地。3回 とびはねると 息ぎれする' };
const TOCHI = {
  done: {}, _c: new Map(), _w: null, ramCd: 0, asked: {},
  reset() { this.done = {}; this._c.clear(); this._w = null; this.ramCd = 0; },
  // そのますの ヌシの 場所（いない ますは null）
  cell(i, j) {
    const w = game.world; if (this._w !== w) { this._w = w; this._c.clear(); } const key = i + '_' + j; if (this._c.has(key)) return this._c.get(key);
    const g = w.genOf(w.vilGv, 0), r = mulberry32(hash2(i, j, (w.seed | 0) ^ 0x4E75)), F = [];
    for (let t = 0; t < 14; t++) { const x = i * TC_CELL + 20 + Math.floor(r() * (TC_CELL - 40)), z = j * TC_CELL + 20 + Math.floor(r() * (TC_CELL - 40)); if (Math.hypot(x, z) < 140) continue; const h = g.column(x, z); if (h <= SEA || h > 100) continue; const k = TC_OF[g.colB]; if (k !== undefined && !F[k]) F[k] = [x, z]; }
    const L = [0, 1, 2, 3].filter(k => F[k]), k = L.length ? L[Math.floor(r() * L.length)] : -1, s = k < 0 ? null : { key, k: TC_KEYS[k], x: F[k][0], z: F[k][1] };
    if (this._c.size > 200) this._c.clear(); this._c.set(key, s); return s;
  },
  near(x, z, r) { const L = [], a = Math.floor((x - r) / TC_CELL), b = Math.floor((x + r) / TC_CELL), c = Math.floor((z - r) / TC_CELL), d = Math.floor((z + r) / TC_CELL); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const s = this.cell(i, j); if (s && Math.hypot(s.x - x, s.z - z) < r) L.push(s); } return L; },
  gone(s) { const d = this.done[s.key]; return d !== undefined && game.world.day - d < TC_BACK; },
  doneIn(k, v) { if (/^-?\d{1,6}_-?\d{1,6}$/.test(k) && v >= 0) this.done[k] = v | 0; },
  kind(e) { return MOBS[e.type].tochi; },
  // 立てる場所を さがす（木や水の上は さける）
  spot(w, s) {
    for (let t = 0; t < 40; t++) { const r = t * 0.4, a = t * 2.4, x = Math.floor(s.x + Math.cos(a) * r), z = Math.floor(s.z + Math.sin(a) * r); if (!w.areaLoaded(x, z, 3, 2)) return null; const y = takara.ground(w, x, z); if (FLUID[w.getBlock(x, y + 1, z)] || BLOCKS[w.getBlock(x, y, z)].fluid) continue;
      let ok = true; for (let b = 1; b <= 3 && ok; b++) for (let c = -1; c <= 1 && ok; c++) for (let d = -1; d <= 1; d++) if (SOLID[w.getBlock(x + c, y + b, z + d)]) { ok = false; break; } if (ok) return [x + 0.5, y + 1.01, z + 0.5]; }
    return null;
  },
  tick(w) {
    if (this.ramCd > 0) this.ramCd--;
    for (const e of ents) if (e.kind === 'mob' && MOBS[e.type].tochi && !e.dead) {
      if (e.awake && !e._aw) { e._aw = true; if (e.hp > 0) this.wake(e); } else if (!e.awake && e._aw) { e._aw = false; if (game.boss === e) game.boss = null; }
      if (e.hp <= 0 && !e._won && e.death >= 40) { e._won = true; this.won(w, e); }
      if (!e.remote && w.tick % 20 === 0 && (nearestPlayerDist(e.x, e.y, e.z) > 120 || game.diff === 0 || game.rules.mobs === false)) { e.dead = true; e.noCredit = true; }
    }
    if (w.tick % 20 || w.dim || player.dead || game.diff === 0 || game.rules.mobs === false) return;
    for (const s of this.near(player.x, player.z, 170)) {
      if (this.gone(s)) continue; const d = Math.hypot(s.x - player.x, s.z - player.z);
      if (player.mode === 0 && !player.chiSeen[s.key]) this.sense(s, d);
      if (d > 72 || (net.on && !net.owns(s.x >> 4, s.z >> 4))) continue;
      const id = TC_ID[s.k]; if (ents.some(e => e.kind === 'mob' && e.type === id && !e.dead && Math.hypot(e.x - s.x, e.z - s.z) < 130)) continue;
      const p = this.spot(w, s); if (!p) continue; const e = spawnMob(id, p[0], p[1], p[2]); e.awake = false; if (s.k === 'yuki') e.ar = 4; e.hk = s.key; e.hx = p[0]; e.hz = p[2]; e.yaw = e.pyaw = hash2(s.x, s.z, 5) % 628 / 100;
    }
  },
  // 気配：はじめて近づいた時に 方角を 教えて、地図に しるしを付ける（ごほうびを 目の前に）
  sense(s, d) {
    player.chiSeen[s.key] = 1; const dir = compass8(s.x - player.x, s.z - player.z); ui.toast('大きな けはいが する… ' + dir + 'へ ' + Math.round(d) + 'マス', 6); sfx('nushike', 0.8); game.shake = Math.max(game.shake, 0.12);
    if (!map.pins.some(q => Math.abs(q.x - s.x) < 3 && Math.abs(q.z - s.z) < 3)) map.pinAdd(s.x, s.z, 'ヌシ', 0);
  },
  wake(e) {
    const d = MOBS[e.type]; if (Math.hypot(player.x - e.x, player.z - e.z) > 60) return; if (!game.boss || game.boss.dead) game.boss = e;
    ui.dayBanner(d.name); sfxAt('say_' + d.voice, e.x, e.y, e.z); game.shake = Math.max(game.shake, 0.4); this.ring(e.x, e.y + 0.2, e.z, 1.6, 26, d.col);
    if (!this.asked[d.tochi]) { this.asked[d.tochi] = 1; ui.toast(TC_HINT[d.tochi].split('。')[1] || TC_HINT[d.tochi], 6); }
  },
  won(w, e) {
    const d = MOBS[e.type], k = d.tochi; if (game.boss === e) game.boss = null;
    if (!e.remote && e.hk) { this.done[e.hk] = w.day; if (net.on) net.tochiSet(e.hk, w.day); else game.save(); }
    if (Math.hypot(player.x - e.x, player.z - e.z) > 60) return;
    ui.flash(); sfx('victory'); game.shake = 0.5; this.ring(e.x, e.y + 0.4, e.z, 0.6, 46, d.col); game.hitStop(0.14);
    if (!player.chi[k]) {
      player.chi[k] = 1; ui.dayBanner(TC_POW[k][0]); ui.toast(d.name + 'の 力が やどった！ ' + TC_POW[k][1], 8);
      for (let i = 0; i < 46; i++) { const a = i * 0.5, t = i / 46; fxPuff(player.x + Math.cos(a) * 1.1 * (1 - t), player.y + t * 2.1, player.z + Math.sin(a) * 1.1 * (1 - t), 1, d.col[0], d.col[1], d.col[2], { glow: true, speed: 0.2, life: 0.8 + t, size: 0.07, up: 0.7, grav: 0 }); }
      game.unlock('tochi'); if (TC_KEYS.every(q => player.chi[q])) game.unlock('tochi4');
    } else ui.toast(d.name + 'を しずめた！', 5);
  },
  ring(x, y, z, r, n, c, sp) { for (let i = 0; i < n; i++) { const a = i / n * 6.283; fxPuff(x + Math.cos(a) * r, y, z + Math.sin(a) * r, 1, c[0], c[1], c[2], { glow: true, speed: 0.6, life: 0.7, size: 0.11, up: sp === undefined ? 1.4 : sp, grav: 3 }); } },
  dust(w, e, n, r) { const x = Math.floor(e.x), z = Math.floor(e.z), b = w.getBlock(x, Math.floor(e.y - 0.5), z); if (b) for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = Math.random() * r; fxBlockBits(e.x + Math.cos(a) * q, e.y + 0.15, e.z + Math.sin(a) * q, b, 1, 0.7); } },
  down(e, n) { e.st = 5; e.sT = n; e.vx = e.vz = 0; },
  // まわりの人へ まとめて。ground＝地面にいる人だけ（ジャンプで よけられる）
  area(w, e, x, y, z, r0, r1, dmg, kb, ground, hits) {
    const L = [player]; if (net.on) for (const p of net.peers.values()) if (p.dim === w.dim && net.fresh(p)) L.push(p); let n = 0;
    for (const p of L) { if (p.dead || p.mode !== 0 || (hits && hits.has(p))) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < r0 || d > r1 || Math.abs(p.y - y) > 2.6) continue;
      if (ground && !SOLID[w.getBlock(Math.floor(p.x), Math.floor(p.y - 0.35), Math.floor(p.z))]) continue; if (hits) hits.add(p); n++; hitTarget(p, dmg * DIFF_DMG[game.diff], x, z, kb, MOBS[e.type].name); }
    return n;
  },
  // たたかれた時の 倍率（0＝きかない）
  hurt(e, dmg) {
    const k = this.kind(e); if (k === 'suna' && (e.st === 2 || e.st === 3)) return 0;
    if (k === 'yuki' && e.ar > 0) { sfxAt('clink', e.x, e.y, e.z); fxPuff(e.x, e.y + 1.9, e.z, 8, 0.7, 0.92, 1, { glow: true, speed: 3, life: 0.4, size: 0.07, grav: 8 }); return dmg * 0.3; }
    return e.st === 5 ? dmg * 1.5 : dmg;
  },
  // 氷を けずる（ツルハシ 1まい・火打ち金 2まい・もえる刃や 火の矢は 1秒に1まい）
  chip(e, n) {
    if (this.kind(e) !== 'yuki' || e.hp <= 0) return; if (e.remote) { if (e.ar > 0) net.dm(e.owner, { t: 'chip', n: e.rnid, k: n }); return; } if (!(e.ar > 0)) return;
    e.ar = Math.max(0, e.ar - n); e.awake = true; sfxAt('break_glass', e.x, e.y, e.z); fxBlockBits(e.x, e.y + 2, e.z, B.ice, 14, 1.4);
    if (!e.ar) { this.down(e, 90); e.arT = 460; sfxAt('kuzushi', e.x, e.y, e.z); game.shake = Math.max(game.shake, 0.3); }
  },
  // ---- 動き（持ち主の端末だけ）----
  move(w, e, sp, yaw, rate) {
    if (yaw !== null) { let d = yaw - e.yaw; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; e.yaw += clamp(d, -rate, rate); }
    if (e.kb === 0 || sp > 9) { const a = e.onGround || sp > 9 ? 0.45 : 0.04; e.vx += (-Math.sin(e.yaw) * sp - e.vx) * a; e.vz += (-Math.cos(e.yaw) * sp - e.vz) * a; }
  },
  body(w, e, step) {
    const fl = fluidAt(w, e.x, e.y + 0.4, e.z); if (fl) e.vy = Math.min(e.vy * 0.8 + 0.9, 2.4); else e.vy -= 1.4; const ox = e.x, oz = e.z;
    moveStep(w, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05, step); const m = Math.hypot(e.x - ox, e.z - oz); e.walk += m * 1.5; e.walkAmp += (Math.min(1, m * 9) - e.walkAmp) * 0.3; if (e.y < -20) e.dead = true; return m;
  },
  mob(w, e, T, can) {
    const d = MOBS[e.type], k = d.tochi, dx = T.x - e.x, dz = T.z - e.z, dist = Math.hypot(dx, dz), to = Math.atan2(-dx, -dz), dy = T.y - e.y, rage = e.hp < e.maxHp * 0.45;
    if (e.st === undefined) { e.st = 0; e.sT = 0; } if (e.hx === undefined) { e.hx = e.x; e.hz = e.z; } if (e.swing > 0) e.swing--; if (e.sT > 0) e.sT--;
    if (!e.awake) {   // ねむっている：少しずつ 体力がもどる（負けて すぐ もどれば 続きから）
      e.st = 0; if (e.age % 20 === 0) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp / 90); if (k === 'yuki' && e.hp > e.maxHp * 0.7) e.ar = 4; } e.vx *= 0.5; e.vz *= 0.5; this.body(w, e, 0.6); return;
    }
    if (!can || dist > 44 || Math.hypot(e.x - e.hx, e.z - e.hz) > 90) { if (++e.off > 100) { e.off = 0; e.awake = false; e.hx = e.x; e.hz = e.z; } } else e.off = 0;
    if (!can) { e.st = 0; e.vx *= 0.5; e.vz *= 0.5; this.body(w, e, 0.6); return; }
    if (e.st === 5) { e.vx *= 0.6; e.vz *= 0.6; this.body(w, e, 0.6); if (e.sT <= 0) { e.st = 0; e.timer = 26; } return; }
    this[k](w, e, d, T, dist, to, dy, rage);
  },
  mori(w, e, d, T, dist, to, dy, rage) {
    if (e.st === 0) {
      this.move(w, e, dist > 2.4 ? d.speed : 0, to, 0.16); this.body(w, e, 1.05); if (e.hitH && e.onGround) e.vy = 8.3;
      if (dist < 3 && Math.abs(dy) < 2.4 && e.atkCd === 0) { e.atkCd = 38; e.swing = 10; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 9, d.name); }
      if (--e.timer <= 0 && dist > 4.5 && dist < 20 && Math.abs(dy) < 4 && losTo(w, e, T)) { e.st = 1; e.sT = 26; sfxAt('say_nmori', e.x, e.y, e.z); }
    } else if (e.st === 1) {   // かまえ：足で 地面をかく。さいごの 0.4秒は 向きが 決まる
      this.move(w, e, 0, e.sT > 8 ? to : null, 0.3); this.body(w, e, 0.6); if (e.sT % 5 === 0) { this.dust(w, e, 4, 1); sfxAt('dig_dirt', e.x, e.y, e.z); }
      if (e.sT <= 0) { e.st = 2; e.sT = rage ? 34 : 28; e.hits = new Set(); e.slow = 0; sfxAt('hop', e.x, e.y, e.z); }
    } else {   // 突進
      this.move(w, e, rage ? 17 : 14.5, null, 0); const m = this.body(w, e, 1.05); if (e.age % 2 === 0) this.dust(w, e, 3, 0.8); if (e.age % 5 === 0) sfxAt('step_dirt', e.x, e.y, e.z);
      this.area(w, e, e.x, e.y, e.z, 0, 2, d.dmg + 3, 14, false, e.hits);
      if (e.sT < (rage ? 31 : 25) && m < 0.28) { if (++e.slow > 1) { this.crash(w, e); return; } } else e.slow = 0;
      if (e.sT <= 0) { e.st = 0; e.timer = rage ? 22 : 50 + rnd(30); }
    }
  },
  crash(w, e) {   // ぶつかった：目を回す。葉が まう
    this.down(e, 78); sfxAt('slam', e.x, e.y, e.z); sfxAt('break_wood', e.x, e.y, e.z); if (Math.hypot(player.x - e.x, player.z - e.z) < 24) game.shake = 0.5; for (let i = 0; i < 26; i++) fxPuff(e.x + (Math.random() - 0.5) * 4, e.y + 2 + Math.random() * 3, e.z + (Math.random() - 0.5) * 4, 1, 0.3, 0.55 + Math.random() * 0.2, 0.2, { speed: 0.8, life: 1.6, size: 0.09, up: 0, grav: 2 });
  },
  suna(w, e, d, T, dist, to, dy, rage) {
    if (e.st === 0) {
      this.move(w, e, dist > 2.5 ? d.speed : 0, to, 0.14); this.body(w, e, 1.05); if (e.hitH && e.onGround) e.vy = 8.3;
      if (dist < 3.2 && Math.abs(dy) < 2.4 && e.atkCd === 0) { e.atkCd = 32; e.swing = 10; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 7, d.name); }
      if (--e.timer <= 0) { e.st = 1; e.sT = 16; sfxAt('say_nsuna', e.x, e.y, e.z); }
    } else if (e.st === 1) { this.move(w, e, 0, null, 0); this.body(w, e, 0.6); this.dust(w, e, 5, 1.4); if (e.sT % 4 === 0) sfxAt('dig_sand', e.x, e.y, e.z); if (e.sT <= 0) { e.st = 2; e.sT = 56 + rnd(30); } }
    else if (e.st === 2) {   // 地の下を 追ってくる。土けむりだけが 見える（人の 歩きより 少し速く、走りより おそい）
      this.move(w, e, dist > 0.5 ? (rage ? 5.9 : 5.3) : 0, to, 0.5); this.body(w, e, 1.05); if (e.hitH && dist > 1) this.under(w, e, to, dist); if (e.age % 2 === 0) this.dust(w, e, 3, 0.6); if (e.age % 6 === 0) sfxAt('dig_gravel', e.x, e.y, e.z);
      if (e.sT <= 0 || (dist < 0.8 && e.sT < 36)) { e.st = 3; e.sT = 15; sfxAt('nushike', e.x, e.y, e.z); }
    } else if (e.st === 3) { this.move(w, e, 0, null, 0); this.body(w, e, 0.6); this.dust(w, e, 4, 2.4);
      if (e.sT <= 0) { e.st = 4; e.sT = 7; sfxAt('slam', e.x, e.y, e.z); if (Math.hypot(player.x - e.x, player.z - e.z) < 24) game.shake = 0.5; this.dust(w, e, 40, 2.4); this.area(w, e, e.x, e.y, e.z, 0, 2.7, d.dmg + 4, 9, false); } }
    else { this.body(w, e, 0.6); if (e.sT <= 0) { e.n = (e.n | 0) + 1; if (rage && e.n % 2) { e.st = 1; e.sT = 12; } else { this.down(e, 52); e.timer = 60; } } }
  },
  under(w, e, to, dist) {   // 地の下なので、かべや柱は くぐって 向こうがわへ
    for (let r = 1; r <= Math.min(8, dist); r++) { const x = e.x - Math.sin(to) * r, z = e.z - Math.cos(to) * r; for (const dy of [0, 1, -1, 2, -2, 3, -3]) { const y = Math.floor(e.y + 0.01) + dy; let ok = SOLID[w.getBlock(Math.floor(x), y - 1, Math.floor(z))];
      for (let a = -1; a <= 1 && ok; a++) for (let c = -1; c <= 1 && ok; c++) for (let b = 0; b < 2; b++) if (SOLID[w.getBlock(Math.floor(x + a * e.hw), y + b, Math.floor(z + c * e.hw))]) { ok = false; break; } if (ok) { e.x = x; e.y = y + 0.01; e.z = z; return; } } }
  },
  yuki(w, e, d, T, dist, to, dy, rage) {
    if (e.arT > 0 && --e.arT === 0) { e.ar = 4; sfxAt('crystal', e.x, e.y, e.z); this.ring(e.x, e.y + 1.5, e.z, 1.4, 20, d.col, 0); }
    if (e.burnT > 0 && e.age % 20 === 0) this.chip(e, 1);
    if (e.st === 0) {
      this.move(w, e, dist > 2.6 ? d.speed : 0, to, 0.13); this.body(w, e, 1.05); if (e.hitH && e.onGround) e.vy = 8.3;
      if (dist < 3.3 && Math.abs(dy) < 2.6 && e.atkCd === 0) { e.atkCd = 40; e.swing = 12; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 10, d.name); }
      if (--e.timer <= 0 && dist < 26) { if (dist > 8 && losTo(w, e, T)) { e.st = 1; e.sT = 18; } else { e.st = 3; e.sT = 22; } sfxAt('say_nyuki', e.x, e.y, e.z); }
    } else if (e.st === 1) { this.move(w, e, 0, to, 0.3); this.body(w, e, 0.6);
      if (e.sT <= 0) { const n = rage ? 2 : 1; for (let q = -n; q <= n; q++) { const sx = e.x, sy = e.y + 3, sz = e.z, ax = T.x - sx, ay = T.y + 1 - sy, az = T.z - sz, l = Math.hypot(ax, ay, az) || 1, a = q * 0.17, cs = Math.cos(a), sn = Math.sin(a); spawnShot(sx, sy, sz, (ax * cs - az * sn) / l * 13, ay / l * 13, (ax * sn + az * cs) / l * 13, 4, 8); } sfxAt('swing', e.x, e.y, e.z); e.st = 0; e.swing = 12; e.timer = 50 + rnd(30); } }
    else if (e.st === 3) { this.move(w, e, 0, to, 0.1); this.body(w, e, 0.6);
      if (e.sT <= 0) { e.st = 4; e.sT = 20; e.hits = new Set(); sfxAt('slam', e.x, e.y, e.z); if (Math.hypot(player.x - e.x, player.z - e.z) < 24) game.shake = 0.5; this.area(w, e, e.x, e.y, e.z, 0, 2.4, d.dmg + 2, 11, false, e.hits); } }
    else {   // 地面を はしる 氷の輪。ジャンプで よける
      this.move(w, e, 0, null, 0); this.body(w, e, 0.6); const r = 1.5 + (20 - e.sT) * 0.5; this.area(w, e, e.x, e.y, e.z, r - 0.55, r + 0.55, d.dmg, 7, true, e.hits); if (e.sT <= 0) { e.st = 0; e.timer = rage ? 34 : 60; }
    }
  },
  hana(w, e, d, T, dist, to, dy, rage) {
    if (e.st === 0) {
      this.move(w, e, 0, to, 0.22); this.body(w, e, 0.6); if (dist < 2.6 && Math.abs(dy) < 2.4 && e.atkCd === 0) { e.atkCd = 40; e.swing = 10; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 7, d.name); }
      if (--e.timer <= 0) { if (dist > 4 && dist < 10 && Math.abs(dy) < 2.5 && Math.random() < 0.45 && losTo(w, e, T)) { e.st = 3; e.sT = 17; sfxAt('say_nhana', e.x, e.y, e.z); } else { e.st = 1; e.sT = rage ? 9 : 13; } }
    } else if (e.st === 1) { this.move(w, e, 0, to, 0.4); this.body(w, e, 0.6);
      if (e.sT <= 0) { e.st = 2; e.sT = 60; e.vy = 15; const q = Math.min(12, dist / 1.05); e.jx = -Math.sin(to) * q; e.jz = -Math.cos(to) * q; e.onGround = false; sfxAt('hop', e.x, e.y, e.z); sfxAt('say_nhana', e.x, e.y, e.z); } }
    else if (e.st === 2) { e.vx = e.jx; e.vz = e.jz; const wet = fluidAt(w, e.x, e.y + 0.4, e.z); this.body(w, e, 0.6);
      if ((e.onGround || wet) && e.sT < 56 || e.sT <= 0) { e.vx = e.vz = 0; sfxAt('slam', e.x, e.y, e.z); this.dust(w, e, 26, 2.6); this.ring(e.x, e.y + 0.2, e.z, 2.8, 24, d.col); if (Math.hypot(player.x - e.x, player.z - e.z) < 24) game.shake = Math.max(game.shake, 0.4); this.area(w, e, e.x, e.y, e.z, 0, 3.3, d.dmg + 3, 10, false); e.n = (e.n | 0) + 1; if (e.n >= 3) { e.n = 0; this.down(e, 62); } else { e.st = 0; e.timer = rage ? 5 : 12; } } }
    else if (e.st === 3) { this.move(w, e, 0, e.sT > 6 ? to : null, 0.3); this.body(w, e, 0.6); if (e.sT <= 0) { e.st = 4; e.sT = 9; e.hits = null; sfxAt('spit', e.x, e.y, e.z); let q = to - e.yaw; while (q > Math.PI) q -= 6.2832; while (q < -Math.PI) q += 6.2832; if (dist < 10.5 && Math.abs(q) * dist < 1.3 && Math.abs(dy) < 2.6) { hitTarget(T, 3 * DIFF_DMG[game.diff], e.x, e.z, -13, d.name); e.atkCd = 14; } } }
    else { this.body(w, e, 0.6); if (e.sT <= 0) { e.st = 0; e.timer = 14; } }
  },
  // ほかの人の端末が 動かしている ヌシ：効果だけ まねる
  puppet(w, e) {
    const k = this.kind(e), s = e.st, near = Math.hypot(player.x - e.x, player.z - e.z) < 24; if (s !== e._st) { e._st = s; e.sT = 20;
      if (e.awake) { if (k === 'mori' && s === 5) { this.crash(w, e); } else if (k === 'suna' && s === 4 || k === 'yuki' && s === 4) { sfxAt('slam', e.x, e.y, e.z); if (near) game.shake = 0.5; this.dust(w, e, 30, 2.4); } else if (k === 'hana' && s === 2) sfxAt('hop', e.x, e.y, e.z); else if (k === 'hana' && s === 4) sfxAt('spit', e.x, e.y, e.z); else if (k === 'suna' && s === 3) sfxAt('nushike', e.x, e.y, e.z); else if (s === 1 || s === 3) sfxAt('say_' + MOBS[e.type].voice, e.x, e.y, e.z); if (k === 'hana' && e._p2 && s !== 2) { sfxAt('slam', e.x, e.y, e.z); if (near) game.shake = 0.4; this.dust(w, e, 26, 2.6); } e._p2 = s === 2; } }
    if (e.sT > 0) e.sT--; if (k === 'suna' && s >= 1 && s <= 3 && e.age % 2 === 0) this.dust(w, e, 4, s === 3 ? 2.4 : 0.8); if (k === 'mori' && s === 2 && e.age % 2 === 0) this.dust(w, e, 3, 0.8);
  },
  code(e) { return (e.st | 0) | (e.ar | 0) << 3; },
  // ---- 絵 ----
  // 部品ごとの 動き。描かない部品は false
  pose(e, id, t, sw, o) {
    const k = this.kind(e), s = e.st | 0, z = !e.awake, br = Math.sin(t * (s === 5 ? 0.42 : 0.07)) * (s === 5 ? 0.5 : 0.25), leg = id.startsWith('leg'), hd = id === 'head' || id === 'snout' || id === 'jaw' || id.startsWith('glow') || id.startsWith('tusk') || id.startsWith('ear') || id === 'brow' || id === 'nose' || id.startsWith('eye');
    if (id.startsWith('glow') && (z || s === 5)) return false;
    if (k === 'mori') { if (leg) { o.rx = (id === 'leg0' || id === 'leg3' ? sw : -sw) * 0.9; if (z || s === 5) { o.oy = 0; o.rz = (id === 'leg0' || id === 'leg2' ? 1 : -1) * 0.9; } if (s === 1 && id === 'leg0') o.rx = Math.sin(t * 1.1) * 0.7; } else { o.oy = (z || s === 5 ? -4 : 0) + br + Math.abs(sw) * 0.5; if (hd) { o.rx = z ? 0.35 : s === 1 ? 0.45 : s === 2 ? 0.3 : e.swing > 0 ? -0.7 * Math.sin(e.swing / 10 * Math.PI) : Math.sin(t * 0.05) * 0.05; if (s === 5) o.rz = Math.sin(t * 0.3) * 0.3; } } }
    else if (k === 'suna') { const dk = s === 2 || s === 3 ? 30 : s === 1 ? (16 - e.sT) * 1.4 : s === 4 ? e.sT * 0.8 : z ? 6 : 0; if (dk > 25) return false; o.oy = -dk + br * 0.6; if (leg) { o.ry = Math.sin(e.walk * 1.8 + id.charCodeAt(3) * 1.7) * 0.32 * e.walkAmp; o.oy += Math.max(0, Math.cos(e.walk * 1.8 + id.charCodeAt(3) * 1.7)) * e.walkAmp; } else if (id.startsWith('claw')) { o.ry = (id.endsWith('L') ? 1 : -1) * (Math.sin(t * 0.09) * 0.1 + (e.swing > 0 ? -0.6 * Math.sin(e.swing / 10 * Math.PI) : 0)); if (s === 5) o.rx = 0.3; } else if (id.startsWith('tail') || id === 'sting') { o.rx = Math.sin(t * 0.08) * 0.05 + (e.swing > 0 ? 0.6 * Math.sin(e.swing / 10 * Math.PI) : 0) + (s === 5 ? -0.35 : 0); } }
    else if (k === 'yuki') { if (id.startsWith('ice') && +id[3] >= (e.ar | 0)) return false; const slam = s === 3 ? Math.min(1, (22 - e.sT) / 8) : 0, thr = s === 1 ? Math.min(1, (18 - e.sT) / 8) : 0; if (leg) o.rx = (id === 'leg0' ? sw : -sw) * 0.7; else { const down = z || s === 5; o.oy = (down ? -2.5 : 0) + br; if (id.startsWith('arm') || id.startsWith('fist')) { const l = id.endsWith('0') ? 1 : -1; o.rx = -sw * 0.5 * l + (slam ? -2.7 * slam : 0) + (thr && l < 0 ? -2.5 * thr : 0) + (s === 4 ? -0.9 : 0) + (e.swing > 0 ? -1.9 * Math.sin(e.swing / 12 * Math.PI) : 0) + (down ? 0.25 : 0); o.rz = l * 0.07; } else if (hd) o.rx = down ? 0.35 : Math.sin(t * 0.05) * 0.06; } }
    else { const air = s === 2, sq = s === 1 ? -2.2 : z || s === 5 ? -1.6 : 0; if (id === 'tongue') { if (s !== 4) return false; o.sz = Math.sin(Math.min(1, (e.sT + 1) / 9) * Math.PI) * 1; } if (id.startsWith('leg')) { o.rx = air ? (id === 'leg0' || id === 'leg1' ? -0.5 : 0.95) : 0; o.oy = air ? -1 : 0; } else { o.oy = sq + br * 0.7; if (air) o.rx = -0.16; if (id === 'jaw') o.rx = (air ? -0.16 : 0) + (s === 3 || s === 4 ? 0.42 : s === 5 ? 0.2 + br * 0.2 : 0); if (id === 'sac') { o.oy += s === 5 ? br * 2 : 0; } } }
    return true;
  },
  // 地面の しるし：とんでいる ハナヌシの影・氷の輪・とび出す前の 輪
  draw(w, cam) {
    for (const e of ents) if (e.kind === 'mob' && MOBS[e.type].tochi && !e.dead && e.hp > 0 && e.awake) {
      const k = this.kind(e), s = e.st, L = (r, y, wd, a, c, n) => { for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283; WX.seg(cam, e.x + Math.cos(a0) * r, y, e.z + Math.sin(a0) * r, e.x + Math.cos(a1) * r, y, e.z + Math.sin(a1) * r, wd, c[0] * a, c[1] * a, c[2] * a); } };
      if (k === 'hana' && s === 2) { const f = findFloor(w, Math.floor(e.x), Math.floor(e.y), Math.floor(e.z)); if (f !== null) L(3.3, f + 0.12, 0.14, 0.9, [1, 0.35, 0.55], 28); }
      else if (k === 'suna' && s === 3) L(2.7, e.y + 0.14, 0.14, 0.6 + 0.4 * Math.sin(R.time * 30), [1, 0.5, 0.2], 26);
      else if (k === 'yuki' && s === 4) { const r = 1.5 + (20 - e.sT) * 0.5; L(r, e.y + 0.25, 0.34, 1, [0.6, 0.9, 1], 40); L(r - 0.35, e.y + 0.12, 0.2, 0.5, [0.5, 0.8, 1], 40); }
      else if (k === 'yuki' && s === 3) L(2.4, e.y + 0.12, 0.12, 0.6, [0.6, 0.9, 1], 24);
    }
  },
  // ---- 力（人の がわ）----
  ram(w) {   // はねとばす力
    if (!player.chi.mori || !player.sprinting || this.ramCd > 0 || player.mode !== 0 || Math.hypot(player.vx, player.vz) < 4.5) return; const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    for (const e of ents) { if (e.kind !== 'mob' || e.dead || e.hp <= 0 || !MOBS[e.type].hostile || Math.abs(e.y - player.y) > 1.6) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz); if (d > e.hw + 0.95 || (dx * fx + dz * fz) < d * 0.4) continue;
      e.pk = 1; if (hurtMob(e, 5, player.x, player.z, 12)) { this.ramCd = 24; sfx('slam', 0.5); game.hitStop(0.06); game.shake = Math.max(game.shake, 0.22); this.ring(e.x, e.y + 0.8, e.z, 0.5, 12, [0.6, 0.95, 0.45], 0.3); player.exh += 0.2; } return; }
  },
  jump2(jump) {   // とびはねる力：空中で 1回だけ
    if (player.airT === 0) player.dj = false; if (!player.chi.hana || player.dj || player.mode !== 0 || !jump || player.jumpWas || player.airT < 0.1 || player.gliding) return false;
    player.dj = true; player.vy = 8.2; player.fallDist = 0; player.exh += 0.1; sfx('hop', 0.6); this.ring(player.x, player.y + 0.1, player.z, 0.45, 12, [1, 0.6, 0.75], 0.2); return true;
  },
  list(box) {   // 開拓ノートの「いきもの」の上に出す
    const h = document.createElement('div'); h.className = 'chi'; h.innerHTML = '<strong>土地のヌシ</strong>'; for (const k of TC_KEYS) { const o = player.chi[k], d = document.createElement('div'); d.className = 'chir' + (o ? ' on' : ''); d.innerHTML = '<b>' + MOBS[TC_ID[k]].name + '</b><span>' + (o ? TC_POW[k][0] + '：' + TC_POW[k][1] : esc(TC_HINT[k])) + '</span>'; h.appendChild(d); } box.appendChild(h);
  },
};
