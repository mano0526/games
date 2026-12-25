// ---------------- 料理：なべに 素材を3つ 入れると、組み合わせで 料理が決まる ----------------
// 素材の組：F 魚／M 肉／V 野菜・キノコ／W 麦・パン／E たまご／K ミルク／A くだもの／G 光る物／H ホムラの粉／L めずらしい物
const CK = {};
(function () {
  const S = { F: ['aji', 'saba', 'tai', 'katsuo', 'maguro', 'funa', 'ayu', 'koi', 'namazu', 'iwana', 'fugu', 'yakizakana'], M: ['raw_pork', 'raw_beef', 'raw_mutton', 'raw_chicken', 'cooked_pork', 'steak', 'cooked_mutton', 'cooked_chicken'], V: ['carrot', 'potato', 'baked_potato'], W: ['wheat', 'bread'], E: ['egg', 'fried_egg'], K: ['milk_bucket'], A: ['apple', 'melon_slice'], G: ['hikari_mi', 'medaka'], H: ['homura_powder'], L: ['golden_apple', 'tsukiuo', 'nijiuo'] };
  for (const c in S) for (const k of S[c]) if (I[k]) CK[I[k]] = c; for (const k of ['pumpkin', 'mushroom_brown', 'mushroom_red']) if (B[k]) CK[B[k]] = 'V';
})();
const CK_COL = { F: [0.72, 0.62, 0.42], M: [0.62, 0.34, 0.18], V: [0.8, 0.52, 0.2], W: [0.86, 0.7, 0.4], E: [0.98, 0.82, 0.3], K: [0.97, 0.95, 0.86], A: [0.9, 0.36, 0.3], G: [0.62, 1, 0.66], H: [1, 0.36, 0.1], L: [1, 0.82, 0.25] };
const DISH_OF = {}; for (const d of DISHES) for (const c of d.c) DISH_OF[c] = I[d.k];
const CUISINE = new Set([I.bread, I.cooked_pork, I.steak, I.cooked_mutton, I.cooked_chicken, I.mushroom_stew, I.baked_potato, I.pumpkin_pie, I.fried_egg, I.yakizakana, I.ooyaki, I.ushio].concat(DISHES.map(d => I[d.k])));
const COOK = {
  on: new Map(), T: 80,
  dish(a) {
    const s = a.map(i => CK[i] || '?').sort().join(''); if (s.includes('L')) return I.d_gochi; if (s.includes('H')) return I.d_hono; if (s.includes('G')) return I.d_hikari; return DISH_OF[s] || I.d_nazo;
  },
  use(w, t) {
    let e = w.getEnt(t.x, t.y, t.z); if (!e || !e.items) { e = { t: 'chest', items: new Array(27).fill(null) }; w.setEnt(t.x, t.y, t.z, e); }
    const A = e.items, h = player.held(), n = [0, 1, 2].filter(i => A[i]).length, k = posKey(t.x, t.y, t.z), done = () => { w.touch(t.x, t.y, t.z); player.swing(); player.invDirty = true; };
    if (A[3]) {   // できあがり：もらう
      const s = A[3], left = player.give(s.id, s.n, 0); if (left === s.n) { ui.toast('持ち物が いっぱい'); sfx('deny', 0.4); return; } A[3] = left ? { id: s.id, n: left, d: 0 } : null; done(); sfx('pop'); return;
    }
    if (n === 3) { if (!this.on.has(k)) this.start(t); else { ui.toast('ぐつぐつ…', 1); sfxAt('gutsu', t.x, t.y, t.z); } return; }
    if (h && CK[h.id]) {
      const i = [0, 1, 2].find(q => !A[q]); A[i] = { id: h.id, n: 1, d: 0 }; const back = h.id === I.milk_bucket ? I.bucket : 0; player.useHeldOne();
      if (back && player.mode === 0) { if (!player.inv[player.sel]) player.inv[player.sel] = { id: back, n: 1, d: 0 }; else if (player.give(back, 1, 0)) spawnDrop(player.x, player.y + 1, player.z, back, 1, 0); }
      done(); sfxAt('potin', t.x, t.y, t.z); const c = CK_COL[CK[A[i].id]]; fxPuff(t.x + 0.5, t.y + 0.85, t.z + 0.5, 8, c[0], c[1], c[2], { speed: 1.4, life: 0.5, grav: 9, up: 2, size: 0.06 });
      if (n === 2) this.start(t); else ui.toast(itemName(A[i].id) + 'を 入れた（あと ' + (2 - n) + 'つ）', 1.5); return;
    }
    if (!h && n) { for (let i = 2; i >= 0; i--) if (A[i] && A[i].id !== I.milk_bucket) { player.give(A[i].id, 1, 0); A[i] = null; done(); sfx('pop', 0.5); return; } ui.toast('ミルクは もう とり出せない', 2); return; }
    ui.toast(n ? 'あと ' + (3 - n) + 'つ 素材を 入れよう（手ぶらで 使うと とり出す）' : '魚・肉・野菜・麦・たまご・ミルク・くだものを 3つ 入れると 料理になる', 3); sfx('deny', 0.3);
  },
  start(t) { this.on.set(posKey(t.x, t.y, t.z), { w: game.world, x: t.x, y: t.y, z: t.z, t: 0, miss: 0 }); sfxAt('gutsu', t.x, t.y, t.z); },
  tick(w) {
    for (const [k, c] of this.on) {
      if (c.w !== w) { this.on.delete(k); continue; }   // べつの世界へ 移った
      const e = w.getEnt(c.x, c.y, c.z); if (!e || !e.items || w.getBlock(c.x, c.y, c.z) !== B.nabe || e.items[3]) { this.on.delete(k); continue; }
      if (![0, 1, 2].every(i => e.items[i])) { if (++c.miss > 40) this.on.delete(k); continue; } c.miss = 0;   // みんなの世界では 通信の行きちがいで 一瞬 消えて見えることがある。すぐには やめない
      c.t++; if (c.t % 16 === 0) sfxAt('gutsu', c.x, c.y, c.z);
      if (c.t >= this.T) { this.on.delete(k); const id = this.dish(e.items.slice(0, 3).map(s => s.id)); e.items[0] = e.items[1] = e.items[2] = null; e.items[3] = { id, n: 3, d: 0 }; w.touch(c.x, c.y, c.z); this.ready(c, id); }
    }
  },
  ready(c, id) {
    const nw = !player.dish[id]; player.dish[id] = 1; sfxAt('dekita', c.x, c.y, c.z); game.shake = Math.max(game.shake, 0.08); for (let i = 0; i < 3; i++) fxPuff(c.x + 0.5, c.y + 1, c.z + 0.5, 12, 1, [0.95, 0.85, 0.6][i], [0.9, 0.5, 0.5][i], { glow: true, speed: 2.4, life: 0.8, size: 0.07, up: 3, grav: 5 });
    ui.dishCard(id, nw); if (player.mode === 0) { player.addXp(nw ? 5 : 2); if (id !== I.d_nazo) game.unlock('ryouri'); }
  },
  // 食べた 料理の種類。5種類ごとに ハートの上限が 1つ ふえる（5つまで）
  ate(id) {
    if (!CUISINE.has(id) || player.ate[id]) return; const a = player.maxHp(); player.ate[id] = 1; const n = this.count(), b = player.maxHp();
    if (b > a) { player.hp = b; ui.flash(); sfx('victory'); ui.dayBanner('ハートが ふえた！'); ui.toast(n + '種類の料理を 食べて、体力の上限が 上がった', 5); ui.bumpHearts(); for (let i = 0; i < 3; i++) fxPuff(player.x, player.y + 1.2, player.z, 14, 1, 0.35, 0.4, { glow: true, speed: 2.5, life: 1, size: 0.09, up: 2 }); game.unlock('heart'); }
    else if (b < 30) ui.toast('はじめての 味！ あと ' + (5 - n % 5) + '種類で ハートが ふえる', 3);
  },
  count() { let n = 0; for (const k in player.ate) if (CUISINE.has(+k)) n++; return n; },
  // なべの中を描く（10f_home.js の一覧から）
  draw(w, q, x, y, z, r, g, b) {
    const e = w.getEnt(q.x, q.y, q.z), A = e && e.items, n = A ? [0, 1, 2].filter(i => A[i]).length : 0, res = A && A[3], T = R.time;
    let c = [0.3, 0.45, 0.62]; if (n) { c = [0, 0, 0]; let m = 0; for (let i = 0; i < 3; i++) if (A[i]) { const k = CK_COL[CK[A[i].id]] || [0.4, 0.4, 0.4]; m++; for (let j = 0; j < 3; j++) c[j] += k[j]; } c = c.map(v => v / m * 0.85); } else if (res) c = [0.8, 0.55, 0.25];
    m4Translate(_mm, x, y, z); const h = 11 / 16 + (n === 3 ? Math.sin(T * 14) * 0.012 : 0); addColorBox(dynCol, _mm, -0.31, h - 0.03, -0.31, 0.31, h, 0.31, c[0] * r, c[1] * g, c[2] * b, 1);
    if (n === 3) for (let i = 0; i < 5; i++) { const a = i * 2.4 + Math.floor(T * 3 + i * 0.4) * 1.7, s = 0.03 + ((T * 3 + i * 0.4) % 1) * 0.045, d = 0.08 + (i % 3) * 0.08; addColorBox(dynCol, _mm, Math.cos(a) * d - s, h, Math.sin(a) * d - s, Math.cos(a) * d + s, h + s, Math.sin(a) * d + s, Math.min(1, c[0] + 0.2) * r, Math.min(1, c[1] + 0.2) * g, Math.min(1, c[2] + 0.2) * b, 1); }
    for (let i = 0; i < 4; i++) {
      const s = A && A[i]; if (!s || !ITEMS[s.id]) continue; const cube = isBlk(s.id) && !ICON[s.id], a = i * 2.094 + T * (n === 3 ? 2.4 : 0.35), d = i === 3 ? 0 : 0.17, sc = i === 3 ? 0.5 : cube ? 0.16 : 0.25;
      m4Translate(_mm, x + Math.cos(a) * d, y + (i === 3 ? 1.12 : 0.76) + Math.sin(T * (n === 3 ? 9 : 2) + i * 2) * 0.025, z + Math.sin(a) * d); m4RotY(_mr, i === 3 ? T * 0.9 : -a); m4Mul(_mm, _mm, _mr); m4Scale(_mr, sc, sc, sc); m4Mul(_mm, _mm, _mr); addItemModel(dynTex, dynCol, _mm, s.id, r, g, b);
    }
    if ((n === 3 || res) && Math.random() < (n === 3 ? 0.25 : 0.06)) fxPuff(q.x + 0.5 + (Math.random() - 0.5) * 0.4, q.y + 0.95, q.z + 0.5 + (Math.random() - 0.5) * 0.4, 1, 0.95, 0.95, 0.95, { speed: 0.15, life: 1.1, size: 0.08, up: 0.8, grav: -0.4 });
  }
};
