// ===== 世界：島・海・空・木や岩 =====
const PROP = { // 木や岩。hp たたく量、w = 'chop'/'mine'、r 当たり、drop [物,最小,最大,確率]
  tree0: { n: '木', hp: 38, r: .45, w: 'chop', drop: [['wood', 4, 6]], m(b) { b.c('root', '#8a5f3c', 0, 1, 0, .17, .26, 2.2, null, 8); b.s('root', '#6fa83c', 0, 2.9, 0, 1.25, 1.05, 1.25, null, '#4b8a34'); b.s('root', '#82bb48', .7, 2.5, .4, .75, .65, .75, null, '#5b9132'); b.s('root', '#7ab344', -.65, 2.6, -.35, .8, .7, .8, null, '#5b9132'); } },
  tree1: { n: '大きな木', hp: 60, r: .6, w: 'chop', drop: [['wood', 6, 9]], m(b) { b.c('root', '#6b4a30', 0, 1.8, 0, .26, .42, 4, null, 9); [[2.6, 1.7, 1.9], [3.8, 1.35, 1.7], [4.9, .95, 1.6]].forEach((p, i) => b.k('root', ['#2f6b38', '#3b7d3f', '#4b9048'][i], 0, p[0] + .4, 0, p[1], p[2], [0, i, 0], 9, '#24552e')); } },
  tree2: { n: 'ヤシの木', hp: 46, r: .35, w: 'chop', drop: [['wood', 4, 7], ['fiber', 1, 3]], m(b) { b.tube('root', '#b08a5c', [[0, 0, 0], [.1, 1.2, 0], [.35, 2.4, 0], [.75, 3.4, 0]], .16); for (let i = 0; i < 7; i++) { const a = i * .9; b.tube('root', i % 2 ? '#7aa83c' : '#5f9133', [[.75, 3.4, 0], [.75 + Math.sin(a) * .8, 3.75, Math.cos(a) * .8], [.75 + Math.sin(a) * 1.6, 3.1, Math.cos(a) * 1.6]], .11, 6); } b.s('root', '#8a5f3c', .85, 3.2, .15, .16); b.s('root', '#8a5f3c', .6, 3.2, -.1, .15); } },
  tree3: { n: '雪の木', hp: 70, r: .45, w: 'chop', drop: [['wood', 6, 9]], m(b) { b.c('root', '#6b5444', 0, .7, 0, .18, .28, 1.6, null, 8); [[1.6, 1.35, 1.5], [2.6, 1.05, 1.4], [3.5, .7, 1.3]].forEach((p, i) => { b.k('root', '#4a7a6a', 0, p[0], 0, p[1], p[2], [0, i, 0], 9); b.k('root', '#f4f9fc', 0, p[0] + .2, 0, p[1] * .8, p[2] * .82, [0, i, 0], 9); }); } },
  tree4: { n: 'こげた木', hp: 80, r: .4, w: 'chop', drop: [['wood', 5, 8], ['coal', 1, 2]], m(b) { b.c('root', '#3a2f33', 0, 1.2, 0, .12, .28, 2.6, null, 7); b.tube('root', '#3a2f33', [[0, 1.5, 0], [.5, 2.1, .1], [.7, 2.8, 0]], .08); b.tube('root', '#3a2f33', [[0, 1.9, 0], [-.5, 2.4, -.2], [-.6, 3.0, -.1]], .07); b.s('root', '#ff7a2e', .7, 2.85, 0, .09); b.s('root', '#ff7a2e', -.6, 3.05, -.1, .08); } },
  tree5: { n: 'ふじの木', hp: 100, r: .45, w: 'chop', drop: [['wood', 8, 12], ['thread', 1, 2]], m(b) { b.tube('root', '#8a7a8a', [[0, 0, 0], [.15, 1, .1], [-.1, 2, 0], [.1, 2.8, 0]], .2); b.s('root', '#c9b0f0', 0, 3.1, 0, 1.5, .7, 1.5, null, '#a88ad8'); for (let i = 0; i < 11; i++) b.k('root', i % 2 ? '#b394e4' : '#e0cffa', Math.sin(i * 2.4) * (.5 + i * .075), 2.45, Math.cos(i * 2.4) * (.5 + i * .075), .16, .85, [Math.PI, 0, 0], 6); } },
  rock: { n: '岩', hp: 45, r: .85, w: 'mine', drop: [['stone', 4, 7]], m(b) { b.r('root', '#a39c92', 0, .45, 0, [.95, .7, .85], [.2, .4, 0]); b.r('root', '#8a8279', .6, .25, .4, .42, [1, 0, 0]); b.r('root', '#b9b2a6', -.35, .85, -.1, .4, [0, 1, 0]); } },
  orerock: { n: '鉄の岩', hp: 90, r: .9, w: 'mine', drop: [['ore', 3, 5], ['stone', 1, 3]], m(b) { b.r('root', '#7a6a60', 0, .55, 0, [.95, .85, .9], [.2, .4, 0]); [[.5, .8, .5], [-.4, .5, .7], [0, 1.2, .3], [-.7, .8, -.1], [.75, .4, -.2], [.1, .6, -.8]].forEach(p => b.r('root', '#d98a4c', p[0], p[1], p[2], .2)); } },
  coalrock: { n: '石炭の岩', hp: 80, r: .85, w: 'mine', drop: [['coal', 3, 5], ['stone', 1, 2]], m(b) { b.r('root', '#4a4650', 0, .5, 0, [.9, .75, .85], [.1, .8, 0]); b.r('root', '#26232b', .4, .75, .3, .4); b.r('root', '#1c1a20', -.45, .5, .35, .38); } },
  dune: { n: '砂山', hp: 40, r: .8, w: 'mine', drop: [['sand', 5, 8]], m(b) { b.k('root', '#f7dfa4', 0, .45, 0, 1.15, 1, null, 14, '#dfb870'); b.s('root', '#c98f5c', .4, .35, .55, .12, .08, .12); } },
  crystalrock: { n: '氷晶', hp: 130, r: .75, w: 'mine', drop: [['crystal', 2, 4]], m(b) { [[0, 0, 0, 1.9, .3], [.45, .1, -.35, 1.3, .22], [-.42, .1, .4, 1.2, .22], [.1, .45, .35, 1, .18]].forEach((p, i) => b.c('root', i % 2 ? '#d8f6fb' : '#8fdcf0', p[0], p[3] * .42, p[1], .03, p[4], p[3], [p[1] * .5, i, p[2]], 6)); } },
  starrock: { n: '星の岩', hp: 190, r: .8, w: 'mine', drop: [['star', 2, 4]], m(b) { b.r('root', '#b9a9d6', 0, .45, 0, [.85, .65, .8], [.2, .4, 0]); [[.4, .8, .3], [-.3, .95, .2], [0, .6, .75], [-.6, .5, -.3]].forEach(p => { b.k('root', '#ffd95c', p[0], p[1] + .1, p[2], .13, .4, [p[2] * .6, 0, -p[0] * .8], 4); }); } },
  bush: { n: 'きのみの しげみ', hp: 1, r: 0, pickup: 1, drop: [['berry', 2, 4]], m(b) { b.s('root', '#5f9a3c', 0, .4, 0, .55, .45, .55, null, '#447a2c'); b.s('root', '#72ad48', .32, .32, .22, .32, .3, .32); for (let i = 0; i < 8; i++) b.s('root', '#e0405a', Math.sin(i * 2.4) * .47, .3 + (i % 4) * .12, Math.cos(i * 2.4) * .47, .085); } },
  weed: { n: '草むら', hp: 1, r: 0, pickup: 1, drop: [['fiber', 3, 5]], m(b) { for (let i = 0; i < 9; i++) b.leaf('root', i % 2 ? '#a8d05c' : '#86b843', Math.sin(i * 2.4) * .13, 0, Math.cos(i * 2.4) * .13, .07, .95, [Math.cos(i * 2.4) * .4, 0, -Math.sin(i * 2.4) * .4]); [0, 2, 4].forEach(i => b.s('root', '#f7f0d0', Math.sin(i * 2.4) * .5, .85, Math.cos(i * 2.4) * .5, .05)); } }
};
const ISLE_PROPS = [
  { tree0: 62, rock: 26, bush: 24, weed: 52 }, { tree1: 85, tree0: 24, rock: 20, orerock: 18, coalrock: 8, bush: 16, weed: 40 }, { tree2: 40, rock: 22, orerock: 16, coalrock: 14, dune: 26, bush: 8, weed: 12 },
  { tree3: 66, rock: 16, orerock: 18, coalrock: 18, crystalrock: 24, bush: 8 }, { tree4: 44, rock: 16, orerock: 28, coalrock: 28, bush: 6 }, { tree5: 42, starrock: 26, rock: 8, weed: 26, bush: 16 }
];
const PROPM = {};
const DAYLEN = 780; // 1日 13分（夜は 約4分）
const W = {
  isles: [], bridges: [], nodes: [], t: .3, day: 1, night: 0, hash: new Map(), wind: { value: 0 },
  local(I, x, z) { return [x - I.cx, z - I.cz]; },
  make(scene) {
    this.scene = scene; for (const k in PROP) { const b = new Builder(); PROP[k].m(b); PROPM[k] = b.geo(); }
    ISLES.forEach(d => this.makeIsle(d)); this.makeSky(); this.makeSea(); this.makeGrass();
  },
  shape(d, x, z) { // 島ごとの 高さの 式
    const r = Math.hypot(x, z), a = Math.atan2(z, x), s = d.seed, R = d.R;
    const coast = R * (.84 + .13 * (fbm(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7 + 5, s, 3) * 2 - 1)); const e = smooth(coast + 5, coast - 9, r);
    const n = fbm(x * .022 + 9, z * .022 + 9, s, 4), n2 = fbm(x * .07, z * .07, s + 5, 3); let h = 2;
    if (d.id === 0) h += smooth(.45, .75, n) * 9 + n2 * 1.4;
    if (d.id === 1) h += smooth(.4, .8, n) * 11 + n2 * 2.2 - smooth(12, 5, Math.hypot(x - 22, z + 26)) * 5;
    if (d.id === 2) { h += Math.pow(Math.abs(Math.sin(x * .055 + n * 3.5)), 1.5) * 3 + n2; const m = smooth(.6, .64, n); h += m * 6 + smooth(.7, .74, n) * 5; }
    if (d.id === 3) { const k = clamp(1 - Math.hypot(x + 6, z - 8) / 56, 0, 1); h += k * k * (3 - 2 * k) * 27 + n * 5 * k + n2 * 1.6; }
    if (d.id === 4) { const q = Math.hypot(x, z), k = clamp(1 - q / 62, 0, 1); h += Math.pow(k, 1.25) * 34 - smooth(15, 7, q) * 13 + n2 * 2.6; }
    if (d.id === 5) h += n * 3 + smooth(.55, .75, n) * 4;
    for (const f of d.flats) { const q = Math.hypot(x - f[0], z - f[1]); if (q < f[2] * 1.7) h = lerp(h, f[3], smooth(f[2] * 1.7, f[2], q)); }
    return e * h - (1 - e) * (d.id === 5 ? 3 : 5);
  },
  makeIsle(d) {
    const I = { d, id: d.id, R: d.R, off: d.id ? 1 : 0, nodes: [], g: new T.Group(), inst: {}, joined: d.id === 0 };
    const out = d.id ? d.ang : 3.4; const bx = Math.cos(out) * d.R * .52, bz = Math.sin(out) * d.R * .52;
    d.boss = [bx, bz]; d.flats = [[bx, bz, 15, d.id === 4 ? 6 : d.id === 3 ? 7 : 4.5]]; if (d.id === 0) d.flats.push([6, 4, 17, 3.6], [Math.cos(1.571 * 3 - .1) * 60, Math.sin(1.571 * 3 - .1) * 60, 6, 1.6]);
    // 橋の はし：海から 内がわへ 進んで 陸に なった所
    const inn = d.id ? d.ang + Math.PI : 0; if (d.id) d.flats.push([Math.cos(inn) * d.R * .72, Math.sin(inn) * d.R * .72, 7, 2.4]);
    else ISLES.forEach(o => { if (o.id) d.flats.push([Math.cos(o.ang) * d.R * .72, Math.sin(o.ang) * d.R * .72, 5, 2.4]); });
    const N = 100, S = d.R * 1.12, H = new Float32Array((N + 1) * (N + 1)); I.N = N; I.S = S; I.H = H; const cell = 2 * S / N;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = this.shape(d, -S + i * cell, -S + j * cell);
    const pos = new Float32Array((N + 1) * (N + 1) * 3), col = new Float32Array(pos.length), idx = []; const c = new T.Color(), c1 = new T.Color(d.grass[0]), c2 = new T.Color(d.grass[1]), cs = new T.Color(d.sand), cr = new T.Color(d.rock), lava = new T.Color('#ff7a2e'), snow = new T.Color('#ffffff'), path = new T.Color(d.id === 3 ? '#b9cad6' : d.id === 4 ? '#7a6258' : '#d9bf86');
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const k = j * (N + 1) + i, x = -S + i * cell, z = -S + j * cell, y = H[k]; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      const dx = (H[j * (N + 1) + Math.min(N, i + 1)] - H[j * (N + 1) + Math.max(0, i - 1)]) / (2 * cell), dz = (H[Math.min(N, j + 1) * (N + 1) + i] - H[Math.max(0, j - 1) * (N + 1) + i]) / (2 * cell), sl = Math.hypot(dx, dz);
      c.copy(c1).lerp(c2, smooth(.35, .7, fbm(x * .06, z * .06, d.seed + 9, 3))); if (d.id === 3) c.lerp(snow, smooth(8, 20, y) * .7);
      c.lerp(cs, smooth(2, 1.1, y)); c.lerp(cr, smooth(.62, .95, sl)); if (d.id === 4) { const q = Math.hypot(x, z); if (q < 12) c.lerp(lava, smooth(12, 9, q)); const cr2 = Math.abs(fbm(x * .05, z * .05, 88, 3) - .5); if (cr2 < .012 && y > 4) c.lerp(lava, .8); }
      const bd = Math.hypot(x - bx, z - bz); if (bd < 15) c.lerp(path, .75 * smooth(15, 12, bd)); if (Math.abs(bd - 13) < .9) c.lerp(new T.Color('#fff6dc'), .5);
      const sh = .94 + .1 * hash2(i, j, 3); col[k * 3] = c.r * sh; col[k * 3 + 1] = c.g * sh; col[k * 3 + 2] = c.b * sh;
      if (i < N && j < N) { const e = k + N + 1; idx.push(k, e, k + 1, k + 1, e, e + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, MAT.lam); m.receiveShadow = true; I.g.add(m); I.mesh = m;
    if (d.id === 5) { const b = new Builder(); b.k('root', '#b9a9d6', 0, -26, 0, d.R * .93, 46, [Math.PI, 0, 0], 18, '#8f7fb8'); for (let i = 0; i < 9; i++) b.k('root', '#a898cc', Math.sin(i * 2.4) * 30, -16, Math.cos(i * 2.4) * 30, 9, 34, [Math.PI, 0, 0], 9); for (let i = 0; i < 26; i++) b.s('root', '#ffffff', Math.sin(i * .2417) * d.R * .97, -4, Math.cos(i * .2417) * d.R * .97, 9 + i % 4, 4, 9); I.g.add(new T.Mesh(b.geo(), MAT.lam)); }
    if (d.id === 1) { const b = new Builder(); b.c('root', '#6b4a30', 0, 13, 0, 2.4, 4.4, 30, null, 12, '#4e3422'); for (let i = 0; i < 6; i++) b.k('root', '#5b3f29', Math.sin(i * 1.05) * 4.2, 1.2, Math.cos(i * 1.05) * 4.2, 1.3, 6, [Math.cos(i * 1.05) * .8, 0, -Math.sin(i * 1.05) * .8], 7); [[0, 33, 0, 14], [10, 28, 4, 9], [-10, 29, -3, 10], [2, 28, -11, 9], [-3, 27, 11, 8]].forEach((p, i) => b.s('root', i % 2 ? '#4b9048' : '#5fa854', p[0], p[1], p[2], p[3], p[3] * .62, p[3], null, '#2f6b38')); b.t('root', '#fff3da', 0, 6.4, 0, 3.75, .4, [1.57, 0, 0]); const mm = new T.Mesh(b.geo(), MAT.toon); mm.position.y = this.lh(I, 0, 0) - 1; mm.castShadow = true; I.g.add(mm); I.big = 4.6; }
    if (d.id === 4) { const l = new T.Mesh(new T.CircleGeometry(12, 24), new T.MeshBasicMaterial({ color: '#ff8a34' })); l.rotation.x = -1.571; l.position.y = this.lh(I, 0, 0) + 1.2; I.g.add(l); I.lava = l; }
    this.isles[d.id] = I; this.place(I); this.scatter(I); this.scene.add(I.g);
  },
  place(I) { const d = I.d, k = d.dist + I.off * (d.id === 5 ? 60 : 130); I.cx = Math.cos(d.ang) * (d.id ? k : 0); I.cz = Math.sin(d.ang) * (d.id ? k : 0); I.y = d.y + (d.id === 5 ? I.off * 62 : 0); I.g.position.set(I.cx, I.y, I.cz); },
  lh(I, lx, lz) { const S = I.S, N = I.N, c = 2 * S / N, fx = (lx + S) / c, fz = (lz + S) / c; if (fx < 0 || fz < 0 || fx >= N || fz >= N) return -6; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, H = I.H, k = j * (N + 1) + i; const a = H[k], b = H[k + 1], cc = H[k + N + 1], dd = H[k + N + 2]; return u + v <= 1 ? a + (b - a) * u + (cc - a) * v : dd + (cc - dd) * (1 - u) + (b - dd) * (1 - v); },
  isleAt(x, z) { let best = null, bd = 1e9; for (const I of this.isles) { if (!I.joined) continue; const q = Math.hypot(x - I.cx, z - I.cz) - I.R; if (q < bd) { bd = q; best = I; } } return best; },
  // 地面の高さ。y を わたすと、橋の下に いる時は 橋を 見ない
  h(x, z, y) {
    let r = -6; for (const I of this.isles) { const lx = x - I.cx, lz = z - I.cz; if (Math.abs(lx) < I.S && Math.abs(lz) < I.S) { let v = this.lh(I, lx, lz); v = v < -2 && I.id === 5 ? -6 : v + I.y; if (I.id === 5 && y !== undefined && y < v - 6) continue; if (v > r) r = v; } }
    for (const B of this.bridges) { const dx = x - B.x, dz = z - B.z, t = (dx * B.ux + dz * B.uz) / B.len; if (t < -.01 || t > 1.01) continue; const s = Math.abs(dx * B.uz - dz * B.ux); if (s > 1.7) continue; const by = this.by(B, t); if (y === undefined || y > by - 1.4) r = Math.max(r, by); }
    return r;
  },
  by(B, t) { return lerp(B.y0, B.y1, t) - Math.sin(clamp(t, 0, 1) * Math.PI) * B.sag; },
  slope(x, z) { const e = .7; return [(this.h(x + e, z) - this.h(x - e, z)) / (2 * e), (this.h(x, z + e) - this.h(x, z - e)) / (2 * e)]; },
  addBridge(I) {
    const d = I.d, a = d.ang, R0 = 80 * .74, r1 = d.dist - d.R * .74; const x0 = Math.cos(a) * R0, z0 = Math.sin(a) * R0, x1 = Math.cos(a) * r1, z1 = Math.sin(a) * r1; const len = Math.hypot(x1 - x0, z1 - z0);
    const B = { x: x0, z: z0, ux: Math.cos(a), uz: Math.sin(a), len, y0: this.h(x0, z0) + .15, y1: this.h(x1, z1) + .15, sag: d.id === 5 ? 1 : 1.2 }; const b = new Builder(), n = Math.round(len / .62);
    for (let i = 0; i <= n; i++) { const t = i / n, y = this.by(B, t), L = t * len; b.x('root', i % 3 ? '#b98a54' : '#a87a48', 0, y - .06, L, 3, .1, .5, [0, (hash2(i, 1, 5) - .5) * .05, 0]); if (i % 5 === 0) b.both(s => { b.c('root', '#7f5230', s * 1.5, y + .5, L, .05, .06, 1.2, null, 6); }); }
    b.both(s => [.95, .5].forEach(k => { const p = []; for (let i = 0; i <= 24; i++) p.push([s * 1.5, this.by(B, i / 24) + k + Math.abs(Math.sin(i * 1.9)) * -.06, i / 24 * len]); b.tube('root', k > .6 ? '#f0d8a0' : '#e5482f', p, .05, 48); })); [0, len].forEach(L => { const y = L ? B.y1 : B.y0; b.both(s => b.c('root', '#e5482f', s * 1.7, y + 1.4, L, .13, .16, 3, null, 8)); b.x('root', '#e5482f', 0, y + 2.9, L, 4.4, .2, .28); b.x('root', '#3a3a48', 0, y + 3.08, L, 4.7, .14, .36); b.x('root', '#e5482f', 0, y + 2.4, L, 3.5, .14, .18); });
    const m = new T.Mesh(b.geo(), MAT.toon); m.position.set(x0, 0, z0); m.rotation.y = Math.atan2(B.ux, B.uz); m.castShadow = m.receiveShadow = true; this.scene.add(m); B.m = m; this.bridges.push(B); return B;
  },
  scatter(I) {
    const d = I.d, rng = mulberry(d.seed * 991), list = ISLE_PROPS[d.id], put = [];
    const ok = (x, z, r) => { const y = this.lh(I, x, z); if (y < 1.5) return false; for (const f of d.flats) if (Math.hypot(x - f[0], z - f[1]) < f[2] + (f[2] > 10 ? 2 : 0)) return false; if (I.big && Math.hypot(x, z) < 9) return false; if (d.id === 4 && Math.hypot(x, z) < 20) return false; const e = 1.2; if (Math.abs(this.lh(I, x + e, z) - this.lh(I, x - e, z)) + Math.abs(this.lh(I, x, z + e) - this.lh(I, x, z - e)) > 2.6) return false; for (const p of put) if (Math.hypot(p[0] - x, p[1] - z) < r + p[2]) return false; return true; };
    const spot = (r, tries = 60) => { for (let i = 0; i < tries; i++) { const a = rng() * TAU, q = Math.sqrt(rng()) * d.R * .84, x = Math.cos(a) * q, z = Math.sin(a) * q; if (ok(x, z, r)) { put.push([x, z, r]); return [x, z]; } } return null; };
    I.chests = []; I.bells = []; I.alphas = []; I.towers = [];
    const inn = d.id ? d.ang + Math.PI : 4.61, tr = d.R * (d.id ? .6 : .64); const tx = Math.cos(inn + .16) * tr, tz = Math.sin(inn + .16) * tr; I.towers.push([tx, tz]); put.push([tx, tz, 3]); I.towers.push(spot(3) || [tx + 6, tz]);
    for (let i = 0; i < 7; i++) { const p = spot(1.5); if (p) I.chests.push(p); } for (let i = 0; i < 6; i++) { const p = spot(1); if (p) I.bells.push(p); } for (let i = 0; i < 2; i++) { const p = spot(6); if (p) I.alphas.push(p); }
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SV = new T.Vector3();
    for (const k in list) {
      const ps = []; for (let i = 0; i < list[k]; i++) { const p = spot(PROP[k].r + (k.startsWith('tree') ? 1 : .5)); if (p) ps.push(p); } const im = new T.InstancedMesh(PROPM[k], MAT.toon, ps.length); im.castShadow = true; im.receiveShadow = !k.startsWith('tree'); I.g.add(im); I.inst[k] = im;
      ps.forEach((p, i) => { const n = { k, I, i, lx: p[0], lz: p[1], y: this.lh(I, p[0], p[1]) - .06, s: .85 + rng() * .4, rot: rng() * TAU, hp: PROP[k].hp, max: PROP[k].hp, dead: 0, shake: 0 }; I.nodes.push(n); this.nodes.push(n); this.setNode(n); });
      im.computeBoundingSphere();
    }
    this._t = { M, Q, E, V, SV };
  },
  setNode(n) { const o = this._o || (this._o = new T.Object3D()); o.position.set(n.lx, n.y, n.lz); o.rotation.set(n.shake ? Math.sin(n.shake * 40) * n.shake * .25 : 0, n.rot, 0); o.scale.setScalar(n.dead ? 0.0001 : n.s * (n.pop === undefined ? 1 : n.pop)); o.updateMatrix(); n.I.inst[n.k].setMatrixAt(n.i, o.matrix); n.I.inst[n.k].instanceMatrix.needsUpdate = true; },
  nx(n) { return n.lx + n.I.cx; }, nz(n) { return n.lz + n.I.cz; }, ny(n) { return n.y + n.I.y; },
  rehash() { this.hash.clear(); for (const n of this.nodes) { if (!n.I.joined) continue; const k = (Math.floor(this.nx(n) / 8)) + ',' + (Math.floor(this.nz(n) / 8)); let a = this.hash.get(k); if (!a) this.hash.set(k, a = []); a.push(n); } },
  near(x, z, r, f) { for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) { const a = this.hash.get(i + ',' + j); if (a) for (const n of a) if (!n.dead) { const q = Math.hypot(this.nx(n) - x, this.nz(n) - z); if (q < r) f(n, q); } } },
  // 木・岩・建物に ぶつかったら 外へ 押し出す
  collide(p, r, skipB) {
    this.near(p.x, p.z, r + 1.6, (n, q) => { const R = PROP[n.k].r * n.s; if (!R) return; if (p.y > this.ny(n) + 3) return; const m = R + r; if (q < m && q > .001) { p.x = this.nx(n) + (p.x - this.nx(n)) / q * m; p.z = this.nz(n) + (p.z - this.nz(n)) / q * m; } });
    if (!skipB && typeof Base !== 'undefined') for (const b of Base.list) { const D = BLD[b.k]; if (D.walk) continue; const q = Math.hypot(p.x - b.x, p.z - b.z), m = D.r * .85 + r; if (q < m && q > .001 && p.y < b.y + 2.6) { p.x = b.x + (p.x - b.x) / q * m; p.z = b.z + (p.z - b.z) / q * m; } }
    const I = this.isles[1]; if (I.joined) { const q = Math.hypot(p.x - I.cx, p.z - I.cz), m = 4 + r; if (q < m && q > .001) { p.x = I.cx + (p.x - I.cx) / q * m; p.z = I.cz + (p.z - I.cz) / q * m; } }
  },
  hitNode(n, dmg, dir) {
    n.hp -= dmg; n.shake = 1; n.sd = dir || 0; const D = PROP[n.k]; if (n.hp > 0) return false; n.dead = 200 + rand(80); this.setNode(n); return D.drop;
  },
  update(dt, P) {
    this.wind.value += dt; this.t += dt / DAYLEN; if (this.t >= 1) { this.t -= 1; this.day++; Game.newDay && Game.newDay(); }
    for (const n of this.nodes) { if (n.shake > 0) { n.shake = Math.max(0, n.shake - dt * 4); this.setNode(n); } if (n.dead) { n.dead -= dt; if (n.dead <= 0) { if (dist2(this.nx(n), this.nz(n), P.x, P.z) < 14 || Base.inside(this.nx(n), this.nz(n))) n.dead = 20; else { n.dead = 0; n.hp = n.max; this.setNode(n); } } } }
    this.light(P); this.grass(P); for (const c of this.clouds) { c.position.x += dt * c.userData.v; if (c.position.x > P.x + 420) c.position.x -= 840; if (c.position.x < P.x - 420) c.position.x += 840; }
    const L = this.isles[4].lava; if (L) L.material.color.setHSL(.06 + Math.sin(this.wind.value * 1.3) * .012, 1, .58);
  },
  // --- 空と 光 ---
  makeSky() {
    const s = this.scene; this.sun = new T.DirectionalLight(0xfff2d8, 2.4); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); const c = this.sun.shadow.camera; c.left = c.bottom = -32; c.right = c.top = 32; c.near = 1; c.far = 150; this.sun.shadow.bias = -.0012; this.sun.shadow.normalBias = .05; s.add(this.sun, this.sun.target); this.hemi = new T.HemisphereLight(0xcfe8ff, 0x9a8a68, 1.5); s.add(this.hemi); s.fog = new T.Fog(0x9fd0ea, 90, 470);
    this.skyU = { top: { value: new T.Color() }, bot: { value: new T.Color() }, sunD: { value: new T.Vector3() }, nightA: { value: 0 } };
    this.sky = new T.Mesh(new T.SphereGeometry(700, 24, 14), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 top,bot,sunD;uniform float nightA;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 n=normalize(d);float t=smoothstep(-.02,.55,n.y);vec3 c=mix(bot,top,t);float s=dot(n,sunD);c+=vec3(1.,.86,.55)*smoothstep(.9975,.9985,s)*(1.-nightA);c+=vec3(1.,.7,.35)*pow(max(s,0.),18.)*.28*(1.-nightA);float m=dot(n,-sunD);c=mix(c,vec3(1.,.97,.86),smoothstep(.9982,.9988,m)*nightA);vec3 q=floor(n*95.);float st=step(.9945,h(q))*nightA*smoothstep(.02,.3,n.y);c+=st*vec3(.9,.92,1.);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` })); this.sky.frustumCulled = false; this.sky.renderOrder = -10; s.add(this.sky);
    this.clouds = []; const cb = new Builder();[[0, 0, 0, 14, 5], [12, -1, 3, 9, 4], [-13, -1, -2, 10, 4], [4, 3, -2, 9, 4]].forEach(p => cb.s('root', '#ffffff', p[0], p[1], p[2], p[3], p[4], p[3] * .7)); const cg = cb.geo(); this.cloudM = new T.MeshBasicMaterial({ color: '#fff', fog: true, transparent: true, opacity: .9 }); for (let i = 0; i < 13; i++) { const m = new T.Mesh(cg, this.cloudM); m.position.set(rand(-400, 400), rand(85, 130), rand(-400, 400)); m.scale.setScalar(rand(.7, 1.7)); m.userData.v = rand(1, 2.4); s.add(m); this.clouds.push(m); }
  },
  light(P) {
    const t = this.t, ang = (t - .25) / .5 * Math.PI; // .25 日の出 → .75 日の入り
    const el = Math.sin(ang), day = smooth(-.12, .22, el), dusk = smooth(.38, .02, Math.abs(el)); this.night = 1 - day; const sx = Math.cos(ang), sd = this.skyU.sunD.value.set(sx * .8, Math.max(el, -.99), .45).normalize();
    const I = this.isleAt(P.x, P.z) || this.isles[0]; const amb = this._amb || (this._amb = new T.Color(I.d.amb)); amb.lerp(_c.set(I.d.amb), .02);
    const top = this.skyU.top.value.set('#3f8fd6').lerp(_c.set('#0d1638'), this.night).lerp(_c.set('#6a5aa0'), dusk * .5), bot = this.skyU.bot.value.copy(amb).lerp(_c.set('#26325c'), this.night).lerp(_c.set('#ff9a5a'), dusk * .7); this.skyU.nightA.value = this.night; this.scene.fog.color.copy(bot); this.sky.position.set(P.x, 0, P.z);
    const up = el > -.05 ? 1 : -1; this.sun.position.set(P.x + sd.x * 70 * up, P.y + Math.max(Math.abs(sd.y), .28) * 70, P.z + sd.z * 70 * up); this.sun.target.position.set(P.x, P.y, P.z); this.sun.intensity = lerp(.75, 2.5, day); this.sun.color.set('#fff2d8').lerp(_c.set('#ff9a5a'), dusk * .6 * day).lerp(_c.set('#8fa8ff'), this.night); this.hemi.intensity = lerp(1.0, 1.55, day); this.hemi.color.set('#d8ecff').lerp(_c.set('#5a6cc0'), this.night); this.hemi.groundColor.set('#a3946c').lerp(_c.set('#2c3050'), this.night); this.cloudM.color.set('#ffffff').lerp(_c.set('#3a4470'), this.night).lerp(_c.set('#ffc09a'), dusk * .6);
    this.seaU.c1.value.set('#2f9fc0').lerp(_c.set('#142a55'), this.night); this.seaU.c2.value.set('#7fd6da').lerp(_c.set('#2f4f86'), this.night); this.seaU.fogC.value.copy(bot);
  },
  makeSea() {
    this.seaU = { t: this.wind, c1: { value: new T.Color() }, c2: { value: new T.Color() }, fogC: { value: new T.Color() }, eye: { value: new T.Vector3() } }; const g = new T.PlaneGeometry(1500, 1500, 1, 1); g.rotateX(-Math.PI / 2);
    this.sea = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, uniforms: this.seaU, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float t;uniform vec3 c1,c2,fogC,eye;vec2 r2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
      float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(t*.7+6.28*r2(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
      void main(){float D=distance(w,eye);float e=cell(w.xz*.22);float l=smoothstep(.09,.03,e)*smoothstep(150.,20.,D);vec3 c=mix(c1,c2,.25+.2*sin(w.x*.03+t*.3)*sin(w.z*.04));c=mix(c,vec3(1.),l*.5);float a=mix(.72,.96,smoothstep(20.,120.,D));c=mix(c,fogC,smoothstep(120.,560.,D));gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
      }` })); this.sea.position.y = 0; this.sea.renderOrder = 2; this.scene.add(this.sea);
  },
  makeGrass() {
    const g = new T.BufferGeometry(), v = [], n = []; for (let i = 0; i < 4; i++) { const a = i * 1.6, r = .12, x = Math.sin(a * 2.1) * r, z = Math.cos(a * 2.1) * r, w = .055, ca = Math.cos(a), sa = Math.sin(a), h = .34 + (i % 2) * .16; v.push(x - ca * w, 0, z - sa * w, x + ca * w, 0, z + sa * w, x + sa * .1, h, z + ca * .1); for (let k = 0; k < 3; k++) n.push(0, 1, 0); } g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = this.wind; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.); float k=position.y*position.y*1.6; transformed.x+=sin(uT*1.8+wp.x*.35+wp.z*.2)*k*.5; transformed.z+=cos(uT*1.4+wp.z*.3)*k*.3;'); };
    this.GN = 1700; this.gm = new T.InstancedMesh(g, m, this.GN); this.gm.frustumCulled = false; this.gm.receiveShadow = true; this.gm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(this.GN * 3), 3); this.scene.add(this.gm); this.gp = [1e9, 1e9];
  },
  grass(P, force) {
    if (!force && dist2(P.x, P.z, this.gp[0], this.gp[1]) < 2.5) return; this.gp = [P.x, P.z]; const s = 1.25, R = 26, o = this._o; let n = 0; const ci = Math.round(P.x / s), cj = Math.round(P.z / s), K = Math.ceil(R / s), I = this.isleAt(P.x, P.z);
    if (I) { const cA = this._ga || (this._ga = new T.Color()), cB = this._gb || (this._gb = new T.Color()); for (let j = cj - K; j <= cj + K && n < this.GN; j++) for (let i = ci - K; i <= ci + K && n < this.GN; i++) { const a = hash2(i, j, 1), b = hash2(i, j, 2), x = (i + a) * s, z = (j + b) * s, q = dist2(x, z, P.x, P.z); if (q > R) continue; const lx = x - I.cx, lz = z - I.cz, y = this.lh(I, lx, lz); if (y < 1.9) continue; const dn = fbm(x * .09, z * .09, 7, 2), lim = [.38, .33, .7, .74, .72, .36][I.id]; if (dn < lim) continue; if (Math.hypot(lx - I.d.boss[0], lz - I.d.boss[1]) < 14) continue; if (Math.abs(this.lh(I, lx + .8, lz) - y) > .55) continue; if (Base.list.length && Base.blocked(x, z)) continue;
      o.position.set(x, y + I.y - .02, z); o.rotation.set(0, a * 6, 0); o.scale.setScalar((.75 + b * .7) * smooth(R, R - 7, q) * (I.id === 3 ? .7 : 1)); o.updateMatrix(); this.gm.setMatrixAt(n, o.matrix); cA.set(I.d.grass[0]).lerp(cB.set(I.id === 3 ? '#9ab8c4' : I.id === 4 ? '#a86a4a' : I.id === 2 ? '#b9a04a' : '#c9e06a'), .15 + b * .4); this.gm.setColorAt(n, cA); n++; } }
    this.gm.count = n; this.gm.instanceMatrix.needsUpdate = true; this.gm.instanceColor.needsUpdate = true;
  },
  join(id) { const I = this.isles[id]; I.off = 0; this.place(I); I.joined = true; this.addBridge(I); this.rehash(); }
};
