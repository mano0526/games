// ===== 09c_sea.js : 水の中の生き物（魚の群れ・ウツボ）と 宝の地図 =====
// 魚：種類 e.color ＝ SEA_FISH の番号。むれで泳ぎ、人が近づくと にげる。水から出ると はねて 弱る。しまわない（はなれると 消える）
const SEA_FISH = [[I.aji, [0.62, 0.78, 0.92], 1], [I.saba, [0.45, 0.62, 0.85], 1.15], [I.tai, [1, 0.5, 0.42], 1.35], [I.fugu, [1, 0.86, 0.4], 0.95], [I.funa, [0.72, 0.66, 0.44], 0.95], [I.ayu, [0.72, 0.85, 0.5], 1], [I.koi, [1, 0.62, 0.35], 1.4], [I.medaka, [0.6, 1.5, 1.4], 0.6]];
MOBS.sakana.drops = (e) => [[SEA_FISH[(e.color | 0) % SEA_FISH.length][0], 1]];
function swimWet(w, x, y, z) { return FLUID[w.getBlock(Math.floor(x), Math.floor(y), Math.floor(z))] === 1; }
function swimTick(world, e, d, T, canTarget, pd3) {
  const wet = swimWet(world, e.x, e.y + e.h * 0.5, e.z);
  if (!wet) {   // 陸：はねる
    e.vy -= 1.4; if (e.onGround) { e.vx *= 0.5; e.vz *= 0.5; if (e.age % 12 === 0) { e.vy = 4.5; e.vx = (Math.random() - 0.5) * 3; e.vz = (Math.random() - 0.5) * 3; e.yaw = Math.random() * 6.28; } if (e.age % 40 === 0) hurtMob(e, 1, e.x, e.z, 0); }
    moveAABB(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05); e.walk += 0.9; e.walkAmp = 1; if (e.y < -20) e.dead = true; return;
  }
  let sp = d.speed, tx, ty, tz, turn = 0.16; e.awake = true;
  if (d.hostile) {   // ウツボ：あなから のびて 水の中の人に かみつく。かんだ後は いちど はなれる
    if (e.swing > 0) e.swing--; const wetT = canTarget && !T.hearth && swimWet(world, T.x, T.y + 0.5, T.z);
    if (wetT && pd3 < 13) {
      const away = e.atkCd > 14; tx = away ? e.x * 2 - T.x : T.x; ty = away ? e.y : T.y + 0.7; tz = away ? e.z * 2 - T.z : T.z; sp = away ? 3.2 : pd3 < 5 ? 5.2 : 3.4; turn = 0.3;
      if (!away && pd3 < 1.7 && e.atkCd === 0) { e.atkCd = 34; e.swing = 8; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 5, d.name); }
    }
  } else if (pd3 < 4.5 && T.mode !== undefined && !T.hearth) { tx = e.x * 2 - T.x; ty = e.y * 2 - T.y - 0.5; tz = e.z * 2 - T.z; sp = 4.6; turn = 0.45; e.panic = 20; }
  if (tx === undefined) {
    if (e.panic > 0) { e.panic--; sp *= 1.8; }
    if (--e.timer <= 0 || e.gx === undefined) { e.timer = 50 + rnd(90); const L = e.lead && !e.lead.dead && e.lead !== e ? e.lead : null; const bx = L ? L.x : e.x, by = L ? L.y : e.y, bz = L ? L.z : e.z, r = L ? 3 : 9; e.gx = bx + (Math.random() - 0.5) * 2 * r; e.gy = clamp(by + (Math.random() - 0.5) * r * 0.6, 2, SEA - 0.6); e.gz = bz + (Math.random() - 0.5) * 2 * r; if (!swimWet(world, e.gx, e.gy, e.gz)) e.timer = 4; }
    tx = e.gx; ty = e.gy; tz = e.gz; if (Math.hypot(tx - e.x, ty - e.y, tz - e.z) < 0.8) sp *= 0.25;
  }
  const want = Math.atan2(-(tx - e.x), -(tz - e.z)); let dy = want - e.yaw; while (dy > Math.PI) dy -= 6.2832; while (dy < -Math.PI) dy += 6.2832; e.yaw += clamp(dy, -turn, turn);
  const fx = -Math.sin(e.yaw), fz = -Math.cos(e.yaw), l = Math.hypot(tx - e.x, tz - e.z) || 1;
  if (e.kb === 0) {
    e.vx += (fx * sp - e.vx) * 0.25; e.vz += (fz * sp - e.vz) * 0.25; e.vy += (clamp((ty - e.y) / Math.max(1, l) * sp, -2, 2) - e.vy) * 0.2;
    if (e.vy > 0 && !swimWet(world, e.x, e.y + e.h + 0.25, e.z)) e.vy = -0.2;   // 水面から とび出さない
    if (!swimWet(world, e.x + fx * 0.9, e.y + 0.2, e.z + fz * 0.9)) { e.yaw += 0.5; e.vx *= 0.4; e.vz *= 0.4; e.timer = 0; }
  }
  moveAABB(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05); const v = Math.hypot(e.vx, e.vz); e.walk += 0.18 + v * 0.13; e.walkAmp = 1; e.headPitch = clamp(e.vy * 0.25, -0.5, 0.5);
}
// 水のある所に 魚の群れ・ときどき ウツボを 出す（1秒に1回）
function seaSpawn(world) {
  if (world.dim || player.dead) return; let n = 0, u = 0;
  for (const e of ents) if (e.kind === 'mob' && !e.dead && MOBS[e.type].swim) { const dn = nearestPlayerDist(e.x, e.y, e.z); if (!e.remote && dn > 72) { e.dead = true; e.noCredit = true; continue; } if (dn < 72) { if (e.type === 'utsubo') u++; else n++; } }
  const tryAt = (r0, r1) => { const a = Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0), x = Math.floor(player.x + Math.cos(a) * r), z = Math.floor(player.z + Math.sin(a) * r); if (!world.isLoaded(x, z)) return null; const y = clamp(Math.floor(player.y + (Math.random() - 0.6) * 16), 6, SEA - 1); for (let k = -1; k <= 1; k++) if (!swimWet(world, x, y + k, z)) return null; return [x + 0.5, y, z + 0.5]; };
  if (n < 14) for (let t = 0; t < 10; t++) {
    const p = tryAt(14, 44); if (!p || nearestPlayerDist(p[0], p[1], p[2]) < 11) continue; const b = world.biomeAt(Math.floor(p[0]), Math.floor(p[2])), cave = (world.getLightRaw(Math.floor(p[0]), Math.floor(p[1]) + 1, Math.floor(p[2])) >> 4) < 1 && p[1] < SEA - 22;
    const sea = b === BIOME.OCEAN || b === BIOME.DEEP || b === BIOME.FROZEN || b === BIOME.BEACH, c = cave ? 7 : sea ? [0, 0, 1, 1, 2, 3][rnd(6)] : [4, 4, 5, 6][rnd(4)], m = c === 2 || c === 3 || c === 6 ? 1 + rnd(2) : 3 + rnd(4); let lead = null;
    for (let i = 0; i < m; i++) { const x = p[0] + Math.random() * 3 - 1.5, y = p[1] + Math.random() * 1.6 - 0.8, z = p[2] + Math.random() * 3 - 1.5; if (!swimWet(world, x, y, z)) continue; const e = spawnMob('sakana', x, y, z); e.color = c; if (!lead) lead = e; e.lead = lead; }
    break;
  }
  if (u < 2 && game.diff > 0 && game.rules.mobs !== false && player.mode === 0 && Math.random() < (world.dayFactor() < 0.4 ? 0.12 : 0.04)) {   // 岩や 沈没船の かげから
    const p = tryAt(12, 26); if (p && p[1] < SEA - 7 && nearestPlayerDist(p[0], p[1], p[2]) > 11) spawnMob('utsubo', p[0], p[1], p[2]);
  }
}

// ---- 宝の地図 ----
// d（下16ビット）＝(ますx+128)<<8 | (ますz+128)。0 は まだ ひらいていない地図。ます 96ブロックに 1か所、場所は 種から決まる
const TKC = 96;
const takara = {
  cell(i, j) {   // そのますの 宝の場所（陸だけ）。ない時は null
    const w = game.world, g = w.genOf(w.vilGv, 0), r = mulberry32(hash2(i, j, (w.seed | 0) ^ 0x7A6A)); for (let t = 0; t < 12; t++) { const x = i * TKC + 8 + Math.floor(r() * (TKC - 16)), z = j * TKC + 8 + Math.floor(r() * (TKC - 16)), h = g.column(x, z); if (h > SEA && h < 92 && g.colB !== BIOME.RIVER) return { x, z, h, i, j }; } return null;
  },
  of(it) { const d = it ? itemDmg(it.d) : 0; if (!d) return null; if (this._d === d && this._w === game.world) return this._s; this._d = d; this._w = game.world; return this._s = this.cell((d >> 8) - 128, (d & 255) - 128); },
  // 地図を ひらく：はじめてなら 場所を決めて しるしを付ける
  read() {
    const it = player.held(); if (!it || it.id !== I.takara_map) return; if (game.world.dim) { ui.toast('この世界の 地図ではないようだ'); sfx('deny', 0.4); return; }
    let S = this.of(it);
    if (!S) {
      const ci = Math.floor(player.x / TKC), cj = Math.floor(player.z / TKC), L = []; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { const m = Math.max(Math.abs(a), Math.abs(c)), i = ci + a, j = cj + c; if (m >= 1 && i > -128 && i < 128 && j > -128 && j < 128) L.push([i, j, m + Math.random() * 1.5]); }
      L.sort((p, q) => p[2] - q[2]); for (const q of L) { S = this.cell(q[0], q[1]); if (S && Math.hypot(S.x - player.x, S.z - player.z) > 70) break; S = null; }
      if (!S) { ui.toast('この近くの 地図ではないようだ。もっと はなれた所で ひらこう', 4); sfx('deny', 0.4); return; }
      it.d = ((S.i + 128) << 8) | (S.j + 128); player.invDirty = true; map.pinAdd(S.x, S.z, 'たから', 0); sfx('page', 0.9);
    } else sfx('page', 0.7);
    const dx = S.x + 0.5 - player.x, dz = S.z + 0.5 - player.z, dir = compass8(dx, dz); player.swing();
    ui.toast('宝は ' + dir + 'へ ' + Math.round(Math.hypot(dx, dz)) + 'マス。光る所を ほろう', 5); game.unlock('chizu');
  },
  mine() { const L = []; for (const it of player.inv) if (it && it.id === I.takara_map && itemDmg(it.d)) { const S = this.of(it); if (S) L.push([it, S]); } return L; },
  // 宝の場所の 地面の高さ（上の木の 葉や幹は のぞく）
  ground(w, x, z) { let y = w.surfaceY(x, z); while (y > 1) { const id = w.getBlock(x, y, z); if (id && !ISLEAF[id] && !ISLOG[id] && SOLID[id]) break; y--; } return y; },
  // 近くへ 来ると 地面が 光る（みんなの世界でも 地図を持つ人だけに 見える）
  glow(w, cam, dt) { if (w.dim) return; for (const [, S] of this.mine()) { const d = Math.hypot(S.x + 0.5 - player.x, S.z + 0.5 - player.z); if (d > 60 || !w.isLoaded(S.x, S.z)) continue; const y = this.ground(w, S.x, S.z) + 1.05, p = 0.5 + 0.3 * Math.sin(R.time * 3); for (const s of [1, -1]) WX.seg(cam, S.x - 0.4, y, S.z + 0.5 - 0.9 * s, S.x + 1.4, y, S.z + 0.5 + 0.9 * s, 0.09, p, p * 0.75, p * 0.2); if (Math.random() < dt * 9) fxPuff(S.x + 0.5, y, S.z + 0.5, 1, 1, 0.85, 0.3, { glow: true, speed: 0.4, life: 1.2, size: 0.06, up: 1.6, grav: 0, spread: 0.7 }); } },
  // ほったマスが 宝の上なら、箱が 出てくる
  dug(w, x, y, z) {
    if (w.dim || !w.isLoaded(x, z)) return; for (const [it, S] of this.mine()) {
      if (Math.abs(x - S.x) > 1 || Math.abs(z - S.z) > 1 || y > w.surfaceY(S.x, S.z) + 1 || y < S.h - 8) continue;
      const k = player.inv.indexOf(it); if (k < 0) return; player.inv[k] = null; player.invDirty = true;
      const r = Math.random, T = [[I.gold_ingot, 3, 8, 10], [I.jade, 3, 9, 10], [I.diamond, 1, 3, 6], [I.golden_apple, 1, 2, 4], [I.glow_dust, 4, 9, 6], [I.kessho_kakera, 2, 6, 6], [I.saddle, 1, 1, 2], [I.takara_map, 1, 1, 2]], L = lootWith(rollLoot(r, T, 5, 8), [[I.diamond, 1]]);
      if (!player.stats.takara || r() < 0.25) lootWith(L, [[I.shio_mamori, 1]]); player.stats.takara = (player.stats.takara || 0) + 1;
      w.setBlock(x, y, z, B.chest, 0); w.setEnt(x, y, z, { t: 'chest', items: L }); for (const p of map.pins) if (p.x === S.x && p.z === S.z) { map.pinDel(p.id); break; }
      sfx('treasure'); sfx('victory', 0.6); ui.flash(); ui.dayBanner('お宝 はっけん！'); game.hitStop(0.12); game.shake = Math.max(game.shake, 0.25); fxPuff(x + 0.5, y + 1, z + 0.5, 60, 1, 0.85, 0.3, { glow: true, speed: 5, life: 1.3, size: 0.09, up: 4, grav: 6 }); spawnXp(x + 0.5, y + 1.2, z + 0.5, 25); game.unlock('takara'); return;
    }
  }
};
// ---- 建物を 見つける（地形の版5）：近づくと 名前が出て、地図に のこる ----
const SITE_KEYS = Object.keys(G5_KIND);
const sites = {
  // そのチャンクの 建物。廃坑の入口は 版6の区画だけ
  at(w, cx, cz) { return w.genOf(5, 0).site(cx, cz) || (w.genVer(cx, cz) >= 6 ? w.genOf(6, 0).mineAt(cx, cz) : null); },
  // いちばん近い 廃坑（まだ 行っていない区画も ふくめる）
  nearMine() {
    const w = game.world, rx = Math.floor(player.x) >> 6, rz = Math.floor(player.z) >> 6; let best = null, bd = 1e9; if (w.dim || w.gv0 < 4) return null; const g = w.genOf(6, 0);
    for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const v = w.genVer((rx + a) * 4, (rz + b) * 4); if (v && v < 6) continue; const M = g.mine(rx + a, rz + b); if (!M) continue; const d = Math.hypot(M.x - player.x, M.z - player.z); if (d < bd) { bd = d; best = M; } } return best;
  },
  tick(w) {   // 1秒に1回
    let has = false; for (const it of player.inv) if (it && it.id === I.shio_mamori) has = true; player.mamori = has;
    if (w.dim || player.dead) return; const cx = Math.floor(player.x) >> 4, cz = Math.floor(player.z) >> 4, F = player.stats.sites || (player.stats.sites = {});
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = (cx + a) + ',' + (cz + b); if (F[k] !== undefined || !(w.genVer(cx + a, cz + b) >= 5) || !w.isLoaded((cx + a) * 16, (cz + b) * 16)) continue; const S = this.at(w, cx + a, cz + b); if (!S || Math.hypot(S.x - player.x, S.z - player.z) > 15) continue;
      F[k] = SITE_KEYS.indexOf(S.k); ui.toast(G5_KIND[S.k] + 'を 見つけた！', 4); sfx('treasure', 0.7); spawnXp(player.x, player.y + 1.4, player.z, 5); map.dirty = true; if (S.k === 'mine') game.unlock('haikou'); else if (S.k !== 'reef') game.unlock('iseki'); }
  },
  near(kinds) {   // いちばん近い所（開拓ノートの 手がかり）。まわり 21×21チャンク
    const w = game.world, g = w.genOf(5, 0), cx = Math.floor(player.x) >> 4, cz = Math.floor(player.z) >> 4; let best = null, bd = 1e9; if (w.dim || w.gv0 < 4) return null;
    for (let b = -10; b <= 10; b++) for (let a = -10; a <= 10; a++) { const v = w.genVer(cx + a, cz + b); if (v && v < 5) continue; const S = g.site(cx + a, cz + b); if (!S || S.k === 'reef') continue; const d = Math.hypot(S.x - player.x, S.z - player.z); if (d < bd) { bd = d; best = S; } } return best;
  }
};
