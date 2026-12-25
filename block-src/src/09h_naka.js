// ===== 09h_naka.js : 役目のある 動物（ネコ・ヤギ・ペンギン）と ハチの巣箱 =====
// ネコ＝バクダケよけ・朝の おくり物／ヤギ＝小麦で 近くの鉱石を かぎあてる／ペンギン＝そばの釣りが 早い／巣箱＝近くの作物が 早く育つ・はちみつ
const NAKA_KIND = { neko: 1, yagi: 1, pengin: 1 };
const NEKO_RGB = [[1, 1, 1], [1, 0.68, 0.36], [0.66, 0.68, 0.74], [1, 0.98, 0.94], [0.36, 0.34, 0.36], [0.72, 0.54, 0.38]];   // 茶トラ・サバ・白・黒・こげ茶
const NAKA_ORE = {}; for (const [k, v] of [['ore_iron', 2], ['ore_gold', 4], ['ore_diamond', 7]]) if (B[k]) NAKA_ORE[B[k]] = [v, { ore_iron: 'よい', ore_gold: 'つよい', ore_diamond: 'とても つよい' }[k]];
const NAKA_GIFT = [['feather', 3], ['string', 3], ['aji', 3], ['hone', 2], ['glow_dust', 2], ['iron_ingot', 1], ['jade', 1]];
function nakaModels() {
  MODELS.neko = quadruped({ bw: 5, bh: 5, bd: 11, legH: 4, legW: 2, hw: 6, hh: 5, hd: 5, hy: 7 });
  MODELS.neko.push(part('snout', -1.5, 7, -9.6, 1.5, 9, -8.5, 0, 9, -4.5), part('ear0', -3, 12, -6.5, -1, 14, -5.5, 0, 9, -4.5), part('ear1', 1, 12, -6.5, 3, 14, -5.5, 0, 9, -4.5), part('tail', -0.5, 7, 5, 0.5, 8, 13, 0, 7.5, 5.5), part('collar', -2.9, 7, -4.8, 2.9, 11, -3.8, 0, 9, -4.5));
  MODELS.yagi = quadruped({ bw: 8, bh: 9, bd: 14, legH: 8, legW: 3, hw: 5, hh: 7, hd: 6, hy: 14 });
  MODELS.yagi.push(part('snout', -1.5, 14, -13.5, 1.5, 17, -11, 0, 17, -6), part('beard', -1, 11, -11.5, 1, 14, -10, 0, 17, -6), part('horn0', -2.4, 21, -8, -0.9, 24, -6, 0, 17, -6), part('horn1', 0.9, 21, -8, 2.4, 24, -6, 0, 17, -6), part('hornb0', -2.4, 23, -6, -0.9, 25, -2.5, 0, 17, -6), part('hornb1', 0.9, 23, -6, 2.4, 25, -2.5, 0, 17, -6),
    part('ear0', -5, 18, -7, -2.5, 19.4, -5.6, 0, 17, -6), part('ear1', 2.5, 18, -7, 5, 19.4, -5.6, 0, 17, -6), part('tail', -1, 14, 7, 1, 17, 9, 0, 16, 7));
  MODELS.pengin = [part('body', -4, 1, -3, 4, 11, 4, 0, 1, 0), part('head', -3, 11, -3.5, 3, 16, 2.5, 0, 1, 0), part('beak', -1, 12, -6, 1, 13.4, -3.5, 0, 1, 0), part('wing0', -5.2, 3, -1.5, -4, 10, 2.5, -4, 10, 0), part('wing1', 4, 3, -1.5, 5.2, 10, 2.5, 4, 10, 0), part('tail', -1.5, 1, 4, 1.5, 3, 6, 0, 1, 0), part('leg0', -3.4, 0, -5, -0.6, 1, 0, -2, 1, 0), part('leg1', 0.6, 0, -5, 3.4, 1, 0, 2, 1, 0)];
}
// 面：0・1 横／2 上／3 下／4 うしろ／5 前（front・top は 呼ぶ側と同じ）
function paintNaka(m, id, f, g, isLeg, front, top) {
  const dot = (n, c) => { for (let i = 0; i < n; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C(c)); };
  if (m === 'neko') {   // 色は NEKO_RGB を かけて つける
    if (id === 'collar') { g.fill(CP(['#3f7fd0', '#3870bb'])); if (front) g.px(g.w >> 1, 1, C('#ffd84a')); return; }
    g.fill(CP(['#f2f0ec', '#e8e5e0', '#faf8f4'])); if (id === 'snout') { g.fill(CP(['#ffffff', '#f8f4ee'])); if (front) g.px(1, 0, C('#e88a90')); return; }
    if (id === 'ear0' || id === 'ear1') { if (front) g.px(0, 1, C('#f0a8a8')); return; } if (isLeg) { if (f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#ffffff')); return; }
    if (id === 'body' && f !== 3) for (let k = 1; k < (top ? g.h : g.w); k += 3) { if (top) g.rect(0, k, g.w, 1, C('#b9b3ac')); else if (!front) g.rect(k, 0, 1, g.h - 2, C('#b9b3ac')); } if (id === 'tail') for (let k = 1; k < Math.max(g.w, g.h); k += 3) { if (g.w > g.h) g.rect(k, 0, 1, g.h, C('#b9b3ac')); else g.rect(0, k, g.w, 1, C('#b9b3ac')); }
    if (id === 'head') { if (top) { g.rect(1, 0, 1, 3, C('#b9b3ac')); g.rect(4, 0, 1, 3, C('#b9b3ac')); } if (front) { g.rect(2, 0, 2, 1, C('#b9b3ac')); g.px(1, 1, C('#e8ff6a')); g.px(4, 1, C('#e8ff6a')); g.px(1, 2, C('#101010')); g.px(4, 2, C('#101010')); } }
  } else if (m === 'yagi') {
    if (id.startsWith('horn')) { g.fill(CP(['#8d8069', '#7c705b', '#9c8f76'])); if (g.h > 1) g.rect(0, g.h >> 1, g.w, 1, C('#6a5f4c')); return; } g.fill(CP(['#efebe2', '#e4dfd3', '#f7f4ec', '#dcd6c8'])); if (id === 'beard') { g.fill(CP(['#fbf9f3', '#efeade'])); return; }
    if (isLeg) { if (f !== 2 && f !== 3) { g.rect(0, g.h - 2, g.w, 2, C('#4a4038')); g.rect(0, g.h - 4, g.w, 2, C('#a89c88')); } return; } if (id === 'snout') { g.fill(CP(['#cfc5b4', '#c4b9a6'])); if (front) { g.px(0, 1, C('#4a3f38')); g.px(2, 1, C('#4a3f38')); } return; }
    if (id === 'body') { if (top) g.rect((g.w >> 1) - 1, 0, 2, g.h, C('#a89c88')); dot(g.w * g.h / 12, '#cfc8b8'); } if (id === 'head' && f < 2) { const x = f === 0 ? 1 : g.w - 3; g.rect(x, 2, 2, 1, C('#d8a83a')); g.px(x + (f === 0 ? 0 : 1), 2, C('#1a1510')); }
    if (id === 'head' && front) { g.px(0, 2, C('#d8a83a')); g.px(4, 2, C('#d8a83a')); }
  } else {
    if (id === 'beak') { g.fill(CP(['#f2a53a', '#e2922c'])); return; } if (isLeg) { g.fill(CP(['#f0a038', '#dc8c2a'])); return; } g.fill(CP(['#26303f', '#2d3849', '#212a37']));
    if (id === 'body') { if (front) { g.rect(1, 0, g.w - 2, g.h, C('#f6f7f4')); dot(8, '#e4e8e6'); g.rect(1, 0, g.w - 2, 1, C('#f6c64a')); } if (f === 3) g.fill(CP(['#e4e8e6'])); }
    if (id === 'head') { if (front) { g.rect(0, 3, 6, 2, C('#f6f7f4')); g.px(1, 2, C('#ffffff')); g.px(4, 2, C('#ffffff')); g.px(1, 3, C('#101418')); g.px(4, 3, C('#101418')); } else if (f < 2) { const x = f === 0 ? 0 : g.w - 3; g.rect(x + (f === 0 ? 0 : 0), 1, 3, 2, C('#f6c64a')); } }
  }
}
function nakaPose(e, id, t, sw, o) {
  const m = e.type;
  if (m === 'neko') {
    if (id === 'collar') { if (!e.tamer) return false; } else { const q = NEKO_RGB[(e.color | 0) % NEKO_RGB.length]; o.r = q[0]; o.g = q[1]; o.b = q[2]; }
    const s = e.sit; if (id === 'tail') { o.rx = s ? 0.1 : -0.95 + Math.sin(t * 0.07 + e.spinSeed0) * 0.2; o.ry = Math.sin(t * 0.06) * (s ? 0.9 : 0.3); if (s) o.oy = -2.6; }
    else if (id === 'leg0' || id === 'leg3') o.rx = s ? (id === 'leg3' ? -1.4 : 0) : sw * 0.9; else if (id === 'leg1' || id === 'leg2') o.rx = s ? (id === 'leg2' ? -1.4 : 0) : -sw * 0.9;
    else if (id === 'body') { if (s) { o.rx = -0.42; o.oy = -1; } } else { o.rx = e.headPitch + Math.sin(t * 0.04 + e.spinSeed0) * 0.07; if (s) o.oy = 1.3; }
  } else if (m === 'yagi') {
    const k = e.swing > 0 ? Math.abs(Math.sin(e.swing * 0.8)) : 0;   // かぎあてた時：前足で 地面を かく
    if (id === 'leg0') o.rx = k ? -k * 0.9 : sw * 0.8; else if (id === 'leg3') o.rx = sw * 0.8; else if (id === 'leg1' || id === 'leg2') o.rx = -sw * 0.8; else if (id === 'tail') o.rx = Math.sin(t * 0.3) * 0.25; else if (id !== 'body') o.rx = e.headPitch + Math.sin(t * 0.05 + e.spinSeed0) * 0.06 + (e.swing > 0 ? -0.55 : 0);
  } else {
    const wd = Math.sin(e.walk) * 0.16 * Math.min(1, e.walkAmp * 1.6); if (id === 'leg0') o.oz = Math.sin(e.walk) * 1.6 * e.walkAmp; else if (id === 'leg1') o.oz = -Math.sin(e.walk) * 1.6 * e.walkAmp;
    else { o.rz = wd; if (id === 'wing0') o.rz += -0.12 - (e.love > 0 || e.panic > 0 ? Math.abs(Math.sin(t * 0.7)) : 0); else if (id === 'wing1') o.rz += 0.12 + (e.love > 0 || e.panic > 0 ? Math.abs(Math.sin(t * 0.7)) : 0); }
  }
  return true;
}
// 巣箱の形。meta：下2ビット＝向き、その上の2ビット＝みつ（0〜3）
function subakoParts(meta) {
  const h = (meta >> 2) & 3, f = meta & 3, D = 'planks_spruce', K = 'k_dark', Y = 'wool_yellow', rot = (b) => { for (let i = 0; i < f; i++) { const [x0, y0, z0, x1, y1, z1] = b; b = [16 - z1, y0, x0, 16 - z0, y1, x1]; } return b; };
  const L = [[[1, 0, 1, 15, 16, 15], 'none'], [[2, 0, 2, 4, 3, 4], D], [[12, 0, 2, 14, 3, 4], D], [[2, 0, 12, 4, 3, 14], D], [[12, 0, 12, 14, 3, 14], D], [[2, 3, 2, 14, 13, 14], null, 0, 0, 1], [[1, 13, 1, 15, 15, 15], D, 0, 0, 1], [[3, 15, 3, 13, 16, 13], D], [[5, 5, 14, 11, 6, 16], D], [[5, 6, 14, 11, 7, 15], K]];
  for (let i = 0; i < h; i++) L.push([[4 + i * 3, 9, 14, 6 + i * 3, 11, 15], Y]); return L.map(q => [rot(q[0]), q[1], q[2], q[3], q[4]]);
}
KM[B.subako] = K_POLL;   // 近くの巣箱を 見つけるため（c.mech に のる）
const NAKA = {
  mark: null, flowers: null, bees: [], at: 0, H: [], buzz: 0,
  // ---- ネコ ----
  cat(e, r) { let b = null, bd = r; for (const o of ents) { if (o.type !== 'neko' || o.dead || o.hp <= 0) continue; const d = Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z); if (d < bd) { bd = d; b = o; } } return b; },
  tamed(e) { ui.toast('ネコが なついた！ バクダケは ネコのそばに 来ない', 6); heartFx(e, 6); sfx('levelup', 0.4); game.unlock('neko'); },
  goal(w, e, d) {
    if (e.sit) return null; const O = ownerOf(e); if (!O) return [e.x, e.z, 0, 99]; const dd = Math.hypot(O.x - e.x, O.y - e.y, O.z - e.z);
    if (dd > 16 && e.age % 20 === 0) { for (let k = 0; k < 8; k++) { const x = Math.floor(O.x) + rnd(5) - 2, z = Math.floor(O.z) + rnd(5) - 2, y = findFloor(w, x, Math.floor(O.y) + 2, z); if (y !== null && w.isLoaded(x, z)) { e.x = x + 0.5; e.y = y; e.z = z + 0.5; e.vx = e.vy = e.vz = 0; break; } } return null; }
    return dd > 4 ? [O.x, O.z, d.speed * (dd > 8 ? 1.9 : 1.1), 3] : null;   // そばに いる間は 気ままに 歩く
  },
  // 朝：そばの 自分のネコが 何か 持ってくる（1晩に 2つまで）
  morning() {
    let n = 0; for (const e of ents) { if (n >= 2 || e.type !== 'neko' || e.dead || e.baby > 0 || e.tamer !== meId() || Math.hypot(e.x - player.x, e.y - player.y, e.z - player.z) > 16) continue; n++; let q = rnd(NAKA_GIFT.reduce((s, g) => s + g[1], 0)), g = 0; while (q >= NAKA_GIFT[g][1]) q -= NAKA_GIFT[g++][1]; const id = I[NAKA_GIFT[g][0]]; spawnDrop(player.x + Math.random() - 0.5, player.y + 0.6, player.z + Math.random() - 0.5, id, 1, 0, 0, 2, 0, 30); sfxAt('say_neko', e.x, e.y, e.z); heartFx(e, 4); ui.toast('ネコの おくり物：' + itemName(id), 5); }
    return n;
  },
  // ---- ヤギ：いちばん ねうちのある 鉱石（遠すぎない物） ----
  canSniff(e) { return !(e.snf > game.world.tick); },
  sniff(w, e) {
    e.snf = w.tick + 1200; const X = Math.floor(e.x), Y = Math.floor(e.y), Z = Math.floor(e.z), R0 = 12; let b = null, bs = -1e9;
    for (let z = Z - R0; z <= Z + R0; z++) for (let x = X - R0; x <= X + R0; x++) { if (!w.isLoaded(x, z)) continue; for (let y = Math.max(1, Y - 60); y <= Y + 6; y++) { const q = NAKA_ORE[w.getBlock(x, y, z)]; if (!q) continue; const s = q[0] * 9 - Math.hypot(x - X, z - Z) - Math.max(0, Y - y) * 0.6; if (s > bs) { bs = s; b = { x, y, z, q }; } } }
    sfxAt('say_yagi', e.x, e.y, e.z); for (let i = 0; i < 10; i++) fxBlockBits(e.x, e.y + 0.1, e.z, w.getBlock(X, Y - 1, Z) || B.stone, 1, 0.5);
    if (!b) { ui.toast('ヤギは 首を ふった… 近くに よい石は ないらしい', 4); return; }
    let gy = w.surfaceY(b.x, b.z) + 1; if (gy - Y > 5) gy = Y; this.mark = { x: b.x, y: b.y, z: b.z, gy, id: w.getBlock(b.x, b.y, b.z), t: performance.now() + 120000 }; const dd = Math.round(Math.hypot(b.x - player.x, b.z - player.z)); sfx('treasure', 0.5);
    ui.toast('ヤギが かぎあてた！　' + b.q[1] + ' におい：' + compass8(b.x + 0.5 - player.x, b.z + 0.5 - player.z) + 'へ ' + dd + 'マス、光の柱の 下 ' + Math.max(0, gy - b.y) + 'マス', 9);
  },
  // ---- ペンギン ----
  fishK(f) { for (const e of ents) if (e.type === 'pengin' && !e.dead && Math.hypot(e.x - player.x, e.z - player.z) < 12) { if (!this.pt || performance.now() - this.pt > 60000) { this.pt = performance.now(); ui.toast('ペンギンが 魚を おびきよせている', 3); sfxAt('say_pengin', e.x, e.y, e.z); } return 0.5; } return 1; },
  // ---- 巣箱 ----
  isFlower(id) { if (!this.flowers) this.flowers = new Set(Object.keys(B).filter(k => k.startsWith('flower_')).map(k => B[k])); return this.flowers.has(id); },
  day(w) { return !w.wx && w.dayFactor() > 0.5; },
  count(w, x, y, z) { let n = 0; for (let b = y - 2; b <= y + 2; b++) for (let c = z - 6; c <= z + 6; c++) for (let a = x - 6; a <= x + 6; a++) if (this.isFlower(w.getBlock(a, b, c))) n++; return n; },
  hive(w, x, y, z) { if (!this.day(w)) return false; for (let b = y - 2; b <= y + 3; b++) for (let c = z - 7; c <= z + 7; c++) for (let a = x - 7; a <= x + 7; a++) if (w.getBlock(a, b, c) === B.subako) return true; return false; },
  fill(w, x, y, z, m) { const h = (m >> 2) & 3; if (h >= 3 || !this.day(w) || SEASON.winter(w)) return; const n = this.count(w, x, y, z); if (n && Math.random() < Math.min(0.9, 0.15 + n * 0.09)) w.setBlock(x, y, z, B.subako, (m & 3) | (h + 1) << 2); },
  take(w, t) {
    const h = (t.meta >> 2) & 3, n = this.count(w, t.x, t.y, t.z); player.swing();
    if (!h) { ui.toast(n ? 'みつは まだ ない（花 ' + n + '本。多いほど 早く たまる）' : '近くに 花が ない。6マス以内に 植えよう', 3); sfx('deny', 0.3); return; }
    let safe = !this.day(w); for (let b = -2; b <= 1 && !safe; b++) for (let c = -3; c <= 3 && !safe; c++) for (let a = -3; a <= 3; a++) if (w.getBlock(t.x + a, t.y + b, t.z + c) === B.campfire) { safe = true; break; }
    w.setBlock(t.x, t.y, t.z, B.subako, t.meta & 3); const left = player.give(I.hachimitsu, h, 0); if (left) spawnDrop(player.x, player.y + 1, player.z, I.hachimitsu, left, 0); sfx('pop'); fxPuff(t.x + 0.5, t.y + 0.6, t.z + 0.5, 12, 1, 0.8, 0.25, { glow: true, speed: 1.2, life: 0.6, size: 0.06 }); if (player.mode === 0) game.unlock('hachi');
    if (safe) ui.toast('はちみつ ×' + h, 2); else { sfx('hachi'); player.damage(2, t.x + 0.5, t.z + 0.5, 2, 'ハチ'); ui.toast('はちみつ ×' + h + '　さされた！ 夜か、たき火の そばなら 安全', 4); }
  },
  // ---- えがく：光の柱と、巣箱のまわりの ハチ（見た目だけ） ----
  draw(w, cam) {
    const k = this.mark, now = performance.now();
    if (k) { if (w.dim || now > k.t || w.getBlock(k.x, k.y, k.z) !== k.id && w.isLoaded(k.x, k.z)) this.mark = null; else { const p = 0.55 + 0.35 * Math.sin(R.time * 5), y = player.y < k.gy - 4 ? k.y + 1 : k.gy; WX.seg(cam, k.x + 0.5, y, k.z + 0.5, k.x + 0.5, y + 7, k.z + 0.5, 0.12, p * 0.4, p * 0.9, p); WX.seg(cam, k.x + 0.2, y + 0.06, k.z + 0.5, k.x + 0.8, y + 0.06, k.z + 0.5, 0.3, p * 0.3, p * 0.7, p * 0.8); } }
    if (now - this.at > 1000) { this.at = now; const L = this.H = [], pc = Math.floor(player.x) >> 4, pz = Math.floor(player.z) >> 4; if (this.day(w)) for (let cz = pz - 2; cz <= pz + 2; cz++) for (let cx = pc - 2; cx <= pc + 2; cx++) { const c = w.getChunk(cx, cz); if (c && c.mech) for (const [i, id] of c.mech) if (id === B.subako && L.length < 6) L.push([cx * 16 + (i & 15) + 0.5, (i >> 8) + 0.6, cz * 16 + ((i >> 4) & 15) + 0.5]); } }
    if (this.H.length && now - this.buzz > 5000) { const q = this.H.find(q => Math.hypot(q[0] - player.x, q[2] - player.z) < 7); if (q) { this.buzz = now; sfxAt('hachi', q[0], q[1], q[2]); } }
    this.H.forEach((q, h) => { for (let i = 0; i < 6; i++) { const t = R.time * (0.5 + i * 0.07) + i * 2.1 + h, r = 0.8 + 2.4 * Math.abs(Math.sin(t * 0.43)), x = q[0] + Math.cos(t * 1.7) * r, z = q[2] + Math.sin(t * 1.3) * r, y = q[1] + 0.4 + Math.sin(t * 2.9) * 0.6, yaw = Math.atan2(Math.sin(t * 1.7) * 1.7, -Math.cos(t * 1.3) * 1.3);
      m4Translate(_mm, x - cam.x, y - cam.y, z - cam.z); m4RotY(_mr, yaw); m4Mul(_mm, _mm, _mr); lightRGB(w.getLightRaw(Math.floor(x), Math.floor(y), Math.floor(z)), _lcE); const L0 = _lcE[0], L1 = _lcE[1], L2 = _lcE[2], bx = (x0, y0, z0, x1, y1, z1, r, g, b) => addColorBox(dynCol, _mm, x0, y0, z0, x1, y1, z1, r * L0, g * L1, b * L2, 1), W = Math.sin(t * 70) > 0 ? 0.05 : 0.075;
      bx(-0.045, -0.04, -0.09, 0.045, 0.045, -0.03, 0.32, 0.2, 0.1); bx(-0.055, -0.05, -0.03, 0.055, 0.055, 0.02, 0.98, 0.72, 0.14); bx(-0.055, -0.05, 0.02, 0.055, 0.055, 0.05, 0.2, 0.13, 0.07); bx(-0.05, -0.045, 0.05, 0.05, 0.05, 0.09, 0.98, 0.72, 0.14); bx(-0.03, -0.03, 0.09, 0.03, 0.03, 0.115, 0.2, 0.13, 0.07);
      bx(-0.13, W, -0.03, -0.02, W + 0.008, 0.03, 0.92, 0.95, 1); bx(0.02, W, -0.03, 0.13, W + 0.008, 0.03, 0.92, 0.95, 1); } });
  }
};
