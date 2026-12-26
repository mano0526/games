// ===== 10k_season.js : 季節（春・夏・秋・冬。5日ずつ） =====
// 日にちだけで 決まる（通信しない）。草と 葉の色は 色の表（TINT_RGB の 24〜29）を 書きかえるだけ＝面データは 作り直さない
const SEASON_DAYS = 5, SEASON_N = ['春', '夏', '秋', '冬'];
const SEASON_SAY = ['春が きた。作物が はやく そだつ', '夏が きた。夕立と 虫の季節', '秋が きた。みのりが ふえる。冬の 食べ物を ためよう', '冬が きた。畑は 外だと そだちにくい（屋根の下なら いつもどおり）'];
//            24 草               25 オーク            26 シラカバ          27 クルミ           28 サクラ            29 マツ
const SEASON_COL = [
  [[1.03, 1.05, 0.95], [1.10, 1.12, 0.95], [1.12, 1.12, 0.95], [1.05, 1.10, 1.00], [1.00, 1.00, 1.00], [1.00, 1.00, 1.00]],
  [[1.00, 1.00, 1.00], [0.96, 1.00, 0.96], [1.00, 1.00, 1.00], [1.00, 1.00, 1.00], [0.50, 0.86, 0.46], [1.00, 1.00, 1.00]],
  [[1.26, 0.86, 0.98], [2.35, 0.80, 0.55], [2.10, 1.18, 0.45], [2.20, 0.62, 0.60], [0.92, 0.55, 0.36], [1.03, 0.98, 0.90]],
  [[1.58, 1.06, 1.95], [1.50, 0.84, 1.75], [1.30, 0.94, 1.75], [1.60, 0.88, 1.80], [0.66, 0.66, 0.66], [1.25, 1.10, 1.45]],
];
const SEASON_NONE = SEASON_COL[0].map(() => [1, 1, 1]);   // 設定で切った時・べつの世界
// 季節の ある土地（寒い所・かわいた所・ジャングルなどは 1年じゅう 同じ）
const SEASONAL = new Uint8Array(32); [BIOME.PLAINS, BIOME.FOREST, BIOME.BIRCH, BIOME.CHERRY, BIOME.FLOWER, BIOME.RIVER, BIOME.DARK, BIOME.SWAMP, BIOME.MEADOW, BIOME.TAIGA, BIOME.OLD_TAIGA, BIOME.MOUNTAIN].forEach(b => { SEASONAL[b] = 1; });
const SEASON = {
  i: 1, k: '', on(w) { return !!w && !w.dim && !game.isDemo && game.rules.season !== false; },
  at(day) { return Math.floor(Math.max(0, day - 1) / SEASON_DAYS) % 4; },
  now(w) { return this.on(w) ? this.at(w.day) : 1; },
  winter(w) { return this.on(w) && this.at(w.day) === 3; },
  // その土地が いま 寒いか：1 雪／2 かわく／0 ふつう
  cold(w, b) { return WX_COLD[b] || (SEASONAL[b] && this.winter(w) ? 1 : 0); },
  // 作物の そだつ速さ。冬も 屋根（ガラスなど）の下なら いつもどおり
  grow(w, x, y, z) { const s = this.now(w); if (!this.on(w) || !SEASONAL[w.biomeAt(x, z)]) return 1; return s === 0 ? 1.35 : s === 3 ? (WX.open(w, x, y, z) ? 0.3 : 1) : 1; },
  text(d) { const w = game.world; return d + '日目' + (this.on(w) && (d - 1) % SEASON_DAYS === 0 ? '　' + SEASON_N[this.at(d)] : ''); },
  label(w) { return this.on(w) ? SEASON_N[this.at(w.day)] + ' ' : ''; },
  // 秋：みのった作物が 1こ ふえる
  bonus(w, id, meta, x, z, drops) { if (this.now(w) === 2 && this.on(w) && SHAPE[id] === S_CROP && meta >= 3 && !BLOCKS[id].fruit && SEASONAL[w.biomeAt(x, z)] && drops[0]) { drops[0] = [drops[0][0], drops[0][1] + 1]; fxPuff(x + 0.5, player.y + 0.5, z + 0.5, 4, 1, 0.8, 0.3, { glow: true, speed: 1, life: 0.6, size: 0.05, up: 0.8, grav: 0 }); } return drops; },
  tick(w) { if (w.dim) return; const s = this.now(w); if (s !== this.i) { if (this.w === w && this.on(w) && game.state === 'playing') { ui.toast(SEASON_SAY[s], 6); sfx('kisetsu', 0.7); } this.i = s; } const m = this.on(w) ? s : -1; if (m !== this.mk) { this.mk = m; map.repaint(); } this.w = w; },
  // 色：季節の 1日目の あいだに ゆっくり うつりかわる
  frame(w, dt) {
    let a = SEASON_NONE, b = a, t = 1;
    if (this.on(w)) { const s = this.at(w.day), d = (w.day - 1) % SEASON_DAYS + w.time / 24000; b = SEASON_COL[s]; a = w.day <= SEASON_DAYS ? b : SEASON_COL[(s + 3) & 3]; t = smoothstep(0, 0.9, d); }
    const k = (a === b ? 'x' : (t * 200) | 0) + '_' + SEASON_COL.indexOf(b); if (k !== this.k) { this.k = k; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { TINT_RGB[24 + i][j] = lerp(a[i][j], b[i][j], t); if (R.tintArr) R.tintArr[(24 + i) * 3 + j] = TINT_RGB[24 + i][j]; } if (!R.tintArr) this.k = ''; }
    if (!w.dim && settings.particles > 0 && game.state === 'playing') this.leaves(w, dt);
  },
  // 葉が まう（秋は いろづいた葉、春は サクラの花びら）
  leaves(w, dt) {
    const s = this.now(w); if (!this.on(w) || (s !== 2 && s !== 0)) return; this.lt = (this.lt || 0) + dt * (s === 2 ? 46 : 30);
    while (this.lt > 1) { this.lt--; const x = Math.floor(player.x + (Math.random() - 0.5) * 30), z = Math.floor(player.z + (Math.random() - 0.5) * 30), y = Math.floor(player.y + 1 + Math.random() * 9), id = w.getBlock(x, y, z); if (!ISLEAF[id] || w.getBlock(x, y - 1, z) || (s === 0 && id !== B.leaves_cherry) || TINT[id] < 25 || TINT[id] > 28) continue;
      const c = TINT_RGB[TINT[id]], q = s === 0 ? [1, 0.72, 0.84] : [Math.min(1, 0.34 * c[0]), Math.min(1, 0.5 * c[1]), 0.2 * c[2]], l = Math.max(0.25, R.sky.day); fxPuff(x + Math.random(), y - 0.05, z + Math.random(), 1, q[0] * l, q[1] * l, q[2] * l, { speed: 0.5, life: 4.5, size: 0.055, up: 0, grav: 0.35, spread: 0.2 }); }
  },
};
