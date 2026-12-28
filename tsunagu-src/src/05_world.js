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
// 島ごとの 下草：lim 生えない 所の 広さ、p えらぶ 割合（草/草2/株/しだ/イラクサ/花）
const GRASSY = [
  { lim: .36, s: .72, p: [.5, .8, .92, .935, .95, 1], c: ['#c4dc80', '#ecdf94'] }, { lim: .32, s: .85, p: [.36, .6, .72, .88, .97, 1], c: ['#b4c56c', '#d6d88c'] }, { lim: .6, s: .85, p: [0, .1, 1, 1, 1, 1], c: ['#e2c47c', '#cdb368'], q: ['#ffb27c', '#ffc896'], b: 1.75 },
  { lim: .72, s: .6, p: [0, .1, 1, 1, 1, 1], c: ['#ffb4c6', '#ffd2d2'], b: 2.5, sk: .13, d: 0 }, { d: 0, lim: .7, s: .72, p: [0, .1, 1, 1, 1, 1], c: ['#a87a6a', '#86604e'], b: 1.3 }, { lim: .3, s: .95, p: [.4, .66, .8, .82, .84, 1], c: ['#a6d472', '#d2e29c'], b: 1.15 }
];
const SKYGL = `float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform highp sampler3D uN3;float nz2(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uN3,vec3((i+f*f*(3.-2.*f)+.5)*.015625,.0078125),0.).r;}
float fbs(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nz2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 skyC(vec3 n,vec3 top,vec3 bot,vec3 sd,vec3 sc,float na){float y=max(n.y,0.);vec3 c=mix(bot,top,1.-exp(-y*3.6));c=mix(c,bot*1.12,exp(-y*11.)*.55);float s=max(dot(n,sd),0.);c+=sc*(pow(s,6.)*.10+pow(s,60.)*.35+pow(s,600.)*1.2)*(1.-na);return c;}
vec4 cloud(vec3 n,float t,float cov,vec3 sd,vec3 sc,vec3 top,vec3 bot,float na){if(n.y<.015)return vec4(0.);sc=mix(sc,vec3(.34,.42,.62),na);sd.xz*=1.-2.*smoothstep(.45,.55,na);vec2 p=n.xz/(n.y+.13)*1.05+vec2(t*.0045,t*.002);float w=fbs(p*.7+9.);float d=fbs(p+w*.55);float a=smoothstep(cov-.02,cov+.26,d);if(a<=0.)return vec4(0.);float d2=fbs(p+w*.55+sd.xz*.13);float li=clamp(.55+(d-d2)*3.2,0.,1.);float th=smoothstep(cov,cov+.5,d);vec3 sh=mix(top*.75+bot*.35,vec3(dot(bot,vec3(.33)))*.8,.5);vec3 c=mix(sh,sc*1.25+bot*.2,li*(1.-th*.55))*mix(1.,.16,na);float s=max(dot(n,sd),0.);c+=sc*pow(s,14.)*(1.-th)*.7*(1.-na);a*=smoothstep(.015,.13,n.y);return vec4(mix(bot,c,smoothstep(.02,.3,n.y)),a*.94);}
`;
// オーロラ：うすい 幕を 下から 上へ 13枚 かさねて のぞく（ひだは ゆっくり 流れる）
const AURGL = `vec3 aurora(vec3 n,float t){if(n.y<.03)return vec3(0.);vec3 s=vec3(0.);float j=hs(floor(gl_FragCoord.xy))*mix(.35,.9,smoothstep(.1,.4,n.y)),ex=mix(3.5,14.,smoothstep(.08,.5,n.y));for(int i=0;i<13;i++){float u=(float(i)+j)/13.,h=1.+u*.75;vec2 p=n.xz/(n.y+.1)*h;float w=nz2(p*.55+vec2(t*.012,3.))*2.6+nz2(p*1.7+vec2(-t*.03,7.))*.7;float l=abs(fract(p.y*.42+w*.36+p.x*.1)-.5)*2.;float b=pow(1.-l,ex)*mix(.5,1.,smoothstep(.08,.5,n.y));float ray=.45+.75*nz2(vec2(p.x*7.+w*3.,t*.16));float f=smoothstep(0.,.1,u)*exp(-u*2.6);s+=mix(vec3(.08,.95,.42),mix(vec3(.12,.5,.8),vec3(.62,.14,.75),smoothstep(.35,1.,u)),smoothstep(.12,.55,u))*b*ray*f;}return s*.2*smoothstep(.03,.24,n.y)*(1.-.45*smoothstep(.6,1.,n.y));}
`;
const DAYLEN = 780; // 1日 13分（夜は 約4分）
const W = {
  isles: [], bridges: [], nodes: [], t: .3, day: 1, night: 0, hash: new Map(), wind: { value: 0 },
  local(I, x, z) { return [x - I.cx, z - I.cz]; },
  make(scene) {
    this.scene = scene; this.makeProps();
    ISLES.forEach(d => this.makeIsle(d)); this.makeSky(); this.makeSea(); Sora.falls(this.isles[5]); this.makeGrass();
  },
  shape(d, x, z) { // 島ごとの 高さの 式
    const r = Math.hypot(x, z), a = Math.atan2(z, x), s = d.seed, R = d.R;
    const coast = R * (.84 + .13 * (fbm(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7 + 5, s, 3) * 2 - 1)); const e = smooth(coast + 5, coast - 9, r);
    const n = fbm(x * .022 + 9, z * .022 + 9, s, 4), n2 = fbm(x * .07, z * .07, s + 5, 3); let h = 2;
    if (d.id === 0) h += smooth(.45, .75, n) * 9 + n2 * 1.4;
    if (d.id === 1) h += smooth(.4, .8, n) * 11 + n2 * 2.2 - smooth(12, 5, Math.hypot(x - 22, z + 26)) * 5;
    if (d.id === 2) { h += Math.pow(Math.abs(Math.sin(x * .055 + n * 3.5)), 1.5) * 3 + n2; const m = smooth(.6, .64, n); h += m * 6 + smooth(.7, .74, n) * 5; }
    if (d.id === 3) { const k = clamp(1 - Math.hypot(x + 6, z - 8) / 56, 0, 1); h += k * k * (3 - 2 * k) * 27 + n * 5 * k + n2 * 1.6; }
    if (d.id === 4) { const q = Math.max(Math.hypot(x, z), 2.7), k = clamp(1 - q / 62, 0, 1); h += Math.pow(k, 1.25) * 34 - smooth(18, 6, q) * 13 + n2 * 2.6; }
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
    const N = 120, S = d.R * 1.12, H = new Float32Array((N + 1) * (N + 1)); I.N = N; I.S = S; I.H = H; const cell = 2 * S / N;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = this.shape(d, -S + i * cell, -S + j * cell);
    const pos = new Float32Array((N + 1) * (N + 1) * 3), wt = new Float32Array((N + 1) * (N + 1) * 4), idx = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const k = j * (N + 1) + i, x = -S + i * cell, z = -S + j * cell, y = H[k]; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      const dx = (H[j * (N + 1) + Math.min(N, i + 1)] - H[j * (N + 1) + Math.max(0, i - 1)]) / (2 * cell), dz = (H[Math.min(N, j + 1) * (N + 1) + i] - H[Math.max(0, j - 1) * (N + 1) + i]) / (2 * cell), sl = Math.hypot(dx, dz), bd = Math.hypot(x - bx, z - bz);
      let sand = smooth(2.3, 1.3, y + (hash2(i, j, 4) - .5) * .3), rock = smooth(.5, .82, sl) * (1 - sand * .6), soil = Math.max(smooth(.34, .55, sl), .85 * smooth(15.5, 12, bd)) + smooth(.62, .74, fbm(x * .05, z * .05, d.seed + 9, 3)) * .8; if (d.id === 5) { sand = 0; rock = Math.max(rock * .6, smooth(-1.2, -2.3, y + (hash2(i, j, 6) - .5) * .8)); soil = Math.max(soil * .4, smooth(-.6, -2.2, y + (hash2(i, j, 9) - .5) * 1.4) * .7); } if (d.id === 3 && sl < .7) { rock *= .5; } if (d.id === 4) sand *= .5; soil = clamp(soil, 0, 1); const gr = Math.max(0, 1 - sand - rock - soil * .9); wt.set([gr, soil * (1 - rock) * (1 - sand), rock, sand], k * 4);
      if (i < N && j < N) { const e = k + N + 1; idx.push(k, e, k + 1, k + 1, e, e + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aW', new T.BufferAttribute(wt, 4)); g.setIndex(d.id === 5 ? Array.from(idx).filter((_, i, A) => { const k = i - i % 3; return Math.max(pos[A[k] * 3 + 1], pos[A[k + 1] * 3 + 1], pos[A[k + 2] * 3 + 1]) > -2.8; }) : idx); g.computeVertexNormals(); const m = new T.Mesh(g, Land.ground(d.id, 0, d.id === 4, !COARSE && (d.id === 2 || d.id === 3))); m.receiveShadow = true; m.renderOrder = 4; /* 草や 木を 先に 描き、かくれる 地面は 塗らない */ I.g.add(m); I.mesh = m; I.wt = wt; g.userData.keep = (a, b, c) => Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1]) > (d.id === 5 ? -2.8 : -3); Ara.grid(g, N, N, 3, 3);
    if (d.id === 5) { Sora.make(I); m.material.side = T.DoubleSide; }
    if (d.id === 1) { const R = mulberry(77), o = { P: [], N: [], U: [], I: [] }, L = [], y0 = this.lh(I, 0, 0) - 1.2; Land.limb(o, [[0, -1, 0], [.3, 8, .2], [-.4, 17, 0], [.3, 27, .3]], 3.2, 1.1, 22, .9); for (let i = 0; i < 8; i++) { const a = i * .785 + R() * .3; Land.limb(o, [[Math.sin(a) * 2.2, 2.6, Math.cos(a) * 2.2], [Math.sin(a) * 5, .9, Math.cos(a) * 5], [Math.sin(a + .3) * 8.5, -.6, Math.cos(a + .3) * 8.5]], .95, .3, 8); } for (let i = 0; i < 17; i++) { const a = i * 2.4 + R(), y = 13 + i * .95, l = 13 - i * .45, e = [Math.sin(a) * l, y + 5 + R() * 2, Math.cos(a) * l]; Land.limb(o, [[0, y, 0], [e[0] * .5, y + 2, e[2] * .5], e], .75 - i * .025, .12, 7); for (let k = 0, n = COARSE ? 40 : 96; k < n; k++) { const s = .36 + k / n * .74, z = COARSE ? 3.1 : 2.1; /* 葉が 人より 大きくならないよう 小さい 枝先を たくさん */ L.push(['leaf', e[0] * s + (R() + R() - 1) * 5, lerp(y + 2, e[1], s) + (R() + R() - .8) * 3.4, e[2] * s + (R() + R() - 1) * 5, z + R() * 1.1, z + R() * 1.1, [R() - .5, R() * TAU, R() * TAU], [0, 20, 0, .085]]); if (k % 9 === 0) { const q = L[L.length - 1]; Land.limb(o, [[e[0] * s, lerp(y + 2, e[1], s), e[2] * s], [(e[0] * s + q[1]) / 2, (lerp(y + 2, e[1], s) + q[2]) / 2 + .4, (e[2] * s + q[3]) / 2], [q[1], q[2], q[3]]], .13, .03, 5); } } } const tr = new T.Mesh(Land.limbGeo(o), Land.layMat(6, { moss: 1.1 })), lf = new T.Mesh(Land.cardGeo(L), Land.leafMat()), b = new Builder(); b.t('root', '#e9dcb4', 0, 7, 0, 3.05, .34, [1.57, 0, 0]); const mm = new T.Mesh(b.geo(), MAT.toon); for (const q of [tr, lf, mm]) { q.position.y = y0; q.castShadow = q.receiveShadow = true; I.g.add(q); } lf.customDepthMaterial = lf.material.userData.depth; this.tintLeaf(lf.geometry, '#a9b56a'); I.big = 4.6; }
    this.isles[d.id] = I; this.place(I); this.scatter(I); if (d.id === 2) { /* 針の ように とがった 頂上を まるく。物の ならびが 変わらないよう、ならべた 後に（さがすのは 試験 togari） */ const q = I.mesh.geometry.attributes.position; for (const [x, z, cap, w = 4.5] of [[33.5, 17.5, 11, 7.5], [-21.8, -67.2, 4.6], [8.4, -65.5, 5.2], [-33.6, -13.4, 10.1]]) for (let i = 0; i < H.length; i++) if (H[i] > cap && Math.hypot(q.getX(i) - x, q.getZ(i) - z) < w) { H[i] = cap + (H[i] - cap) * .15; q.setY(i, H[i]); } q.needsUpdate = true; I.mesh.geometry.computeVertexNormals(); for (const n of I.nodes) { n.y = this.sit(I, n.lx, n.lz, n.k); this.setNode(n); } } this.scene.add(I.g);
  },
  place(I) { const d = I.d, k = d.dist + I.off * (d.id === 5 ? 60 : 130); I.cx = Math.cos(d.ang) * (d.id ? k : 0); I.cz = Math.sin(d.ang) * (d.id ? k : 0); I.y = d.y + (d.id === 5 ? I.off * 62 : 0); I.g.position.set(I.cx, I.y, I.cz); },
  lh(I, lx, lz) { const S = I.S, N = I.N, c = 2 * S / N, fx = (lx + S) / c, fz = (lz + S) / c; if (fx < 0 || fz < 0 || fx >= N || fz >= N) return -6; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, H = I.H, k = j * (N + 1) + i; const a = H[k], b = H[k + 1], cc = H[k + N + 1], dd = H[k + N + 2]; return u + v <= 1 ? a + (b - a) * u + (cc - a) * v : dd + (cc - dd) * (1 - u) + (b - dd) * (1 - v); },
  isleAt(x, z) { let best = null, bd = 1e9; for (const I of this.isles) { if (!I.joined) continue; const q = Math.hypot(x - I.cx, z - I.cz) - I.R; if (q < bd) { bd = q; best = I; } } return best; },
  // 地面の高さ。y を わたすと、橋の下に いる時は 橋を 見ない
  h(x, z, y) {
    if (x > 1200) return Cave.h(x, z, y);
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
    for (const k in list) {
      const ps = []; for (let i = 0; i < list[k]; i++) { const p = spot(PROP[k].r + (k.startsWith('tree') ? 1 : .5)); if (p) ps.push(p); } const VR = PROPM[k], cnt = VR.map((_, v) => ps.filter((_, i) => i % VR.length === v).length); I.inst[k] = VR.map((pa, v) => pa.map(q => { const im = new T.InstancedMesh(q.g, q.m, Math.max(1, cnt[v])); im.castShadow = !q.ns; if (q.ns) im.instanceColor = new T.InstancedBufferAttribute(Float32Array.from({ length: im.instanceMatrix.count * 3 }, (_, i) => i % 3 ? 0 : 1), 3); /* 赤＝つもった 雪の 量、緑＝落ちはじめて からの 秒 */ im.receiveShadow = true; if (q.m.userData.depth) im.customDepthMaterial = q.m.userData.depth; if (q.far) Mie.pad(I, k, v, q, im); else I.g.add(im); return im; }));
      ps.forEach((p, i) => { const n = { k, I, v: i % VR.length, i: i / VR.length | 0, lx: p[0], lz: p[1], y: this.sit(I, p[0], p[1], k), s: .85 + rng() * .4, rot: rng() * TAU, hp: PROP[k].hp, max: PROP[k].hp, dead: 0, shake: 0 }; if (k.startsWith('tree')) n.s *= (.9 + rng() * .35) * (.72 + hash2(i, d.id, 31) ** 2 * .85); I.nodes.push(n); this.nodes.push(n); this.setNode(n); });
      if (/rock$/.test(k)) { const c = new T.Color(d.id === 4 ? '#6d6361' : d.id === 3 ? '#b9c4d0' : '#fff'); for (const a of I.inst[k]) if (k !== 'crystalrock') for (let i = 0; i < a[0].count; i++) a[0].setColorAt(i, c); } /* 火の島は すすけた 岩、雪の島は 霜の ついた 岩。ほかの島も 白を 入れる（色の ある・なしで 塗り方が 2つに 分かれるため） */
      for (const a of I.inst[k]) for (const im of a) im.computeBoundingSphere();
    }
    this.decor(I, rng);
  },
  // 岩は 坂の 低い方に あわせて しずめる（浮いて 見えないように）
  sit(I, x, z, k) { const y = this.lh(I, x, z); if (!/rock$/.test(k)) return y - (k.startsWith('tree') ? .06 : .1); let m = y; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; m = Math.min(m, this.lh(I, x + Math.sin(a) * .75, z + Math.cos(a) * .75)); } return Math.max(m, y - .55) - .1; },
  _q: new T.Quaternion(), _n: new T.Vector3(), _up: new T.Vector3(0, 1, 0),
  setNode(n) { const o = this._o || (this._o = new T.Object3D()); o.position.set(n.lx, n.y, n.lz); o.rotation.set(n.shake ? Math.sin(n.shake * 40) * n.shake * .25 : 0, n.rot, 0); o.scale.setScalar(n.dead ? 0.0001 : n.s * (n.pop === undefined ? 1 : n.pop)); if (n.k === 'dune') { /* 砂の 山は 坂に そって かたむき、急な 所では 小さい */ const I = n.I, gx = (this.lh(I, n.lx + 1.2, n.lz) - this.lh(I, n.lx - 1.2, n.lz)) / 2.4, gz = (this.lh(I, n.lx, n.lz + 1.2) - this.lh(I, n.lx, n.lz - 1.2)) / 2.4, l = Math.hypot(gx, gz); o.quaternion.premultiply(this._q.setFromUnitVectors(this._up, this._n.set(-gx, 1, -gz).normalize())); o.scale.multiplyScalar(lerp(1, .5, smooth(.3, 1.1, l))); o.position.y -= .25 * smooth(.3, 1.1, l); let lo = 0; for (let i = 0; i < 8; i++) lo = Math.max(lo, n.y - this.lh(I, n.lx + Math.sin(i * .785) * 1.7, n.lz + Math.cos(i * .785) * 1.7)); if (lo > .75 && l > .05) { /* 崖の きわ：内がわへ よせて 小さく */ const x = n.lx + gx / l * 1.6, z = n.lz + gz / l * 1.6; o.position.set(x, this.lh(I, x, z) - .12, z); o.rotation.set(0, n.rot, 0); o.scale.setScalar(n.dead ? .0001 : n.s * .5); } } o.updateMatrix(); for (const im of n.I.inst[n.k][n.v]) { im.setMatrixAt(n.i, o.matrix); im.instanceMatrix.needsUpdate = true; } },
  tintLeaf(g, c) { const a = g.attributes.color, k = new T.Color(c); k.multiplyScalar(1 / Math.max(k.r, k.g, k.b, .01)); for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * k.r, a.getY(i) * k.g, a.getZ(i) * k.b); return g; },
  // 木・岩の 形（それぞれ 数種類）。PROPM[種類] = [[{g 形, m 質感}…]…]
  makeProps() {
    const sc = (n, s, sy) => { const q = Land.scan[n]; if (!q) return null; const g = q.g.clone(); g.computeBoundingBox(); const b = g.boundingBox, m = Math.max(b.max.x - b.min.x, b.max.z - b.min.z); g.translate(0, -b.min.y, 0); g.scale(s / m, s / m * (sy || 1), s / m); g.translate(0, -s * .06, 0); return { g, m: q.m }; };
    const RK = ['rock_moss_set_02_0', 'rock_moss_set_02_1', 'rock_moss_set_02_2', 'rock_moss_set_01_3'], bld = f => { const b = new Builder(); f(b); return b.geo(); };
    for (const k in PROP) {
      if (TREES[k]) { PROPM[k] = [0, 1, 2].map(v => { const R = mulberry(v * 71 + 13 + k.charCodeAt(4)), [w, l, o] = TREES[k](R), a = [{ g: w, m: Land.layMat(6, { key: k, c: o.bark || '#fff', moss: o.snow || o.bark ? 0 : k === 'tree1' ? .8 : .4, snow: o.snow }) }]; if (l) a.push({ g: this.tintLeaf(l, o.tint), m: Land.leafMat({ snow: o.snow, hue: o.hue }) }); if (o.pad) a.push({ g: o.pad[0], far: o.pad[1], m: Land.padMat(), ns: 1 }); return a; }); continue; }
      const old = [[{ g: bld(b => PROP[k].m(b)), m: MAT.rock }]];
      if (/rock$/.test(k) && k !== 'crystalrock' && Land.ok) { const chip = { orerock: ['#d98a4c', '#b8622c'], coalrock: ['#1c1a20', '#2b2830'], starrock: ['#ffd95c', '#ffe9a0'] }[k]; PROPM[k] = RK.map((n, v) => { const q = sc(n, k === 'rock' ? 2 : 2.1, 1.15), a = [q]; if (chip) { const R = mulberry(v * 9 + 3), p = q.g.attributes.position, nn = q.g.attributes.normal; a.push({ g: bld(b => { for (let i = 0, t = 0; i < 13 && t < 400; t++) { const j = R() * p.count | 0; if (nn.getY(j) < .05 || p.getY(j) < .15) continue; i++; const r = .09 + R() * .13; b.k('root', chip[i % 2], p.getX(j), p.getY(j), p.getZ(j), r, r * 2, [nn.getZ(j) * 1.3 + R() - .5, 0, -nn.getX(j) * 1.3 + R() - .5], 5); } }), m: k === 'orerock' ? MAT.metal : k === 'starrock' ? MAT.gold || MAT.metal : MAT.metal }); } return a; }); continue; }
      if (k === 'bush') { PROPM[k] = [0, 1].map(v => { const R = mulberry(v + 5), L = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 + i * .035; L.push([i % 3 ? 'shrub' : 'ileaf', Math.sin(a) * r, 0, Math.cos(a) * r, .95, 1.0, [(R() - .5) * .5, a, (R() - .5) * .4], [0, -.2, 0, .9], null, .5, .04]); } return [{ g: this.tintLeaf(Land.cardGeo(L), '#b4c470'), m: Land.leafMat() }, { g: bld(b => { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .22 + R() * .26, q = .036 + R() * .01; b.add('root', prim('ico1', () => new T.IcosahedronGeometry(1, 1)), i % 3 ? '#a3172f' : '#c93048', Math.sin(a) * r, .28 + R() * .5, Math.cos(a) * r, q, q, q); } }), m: MAT.item }]; }); continue; }
      if (k === 'weed') { PROPM[k] = [[{ g: this.tintLeaf(Land.cardGeo([0, 1, 2, 3].map(i => ['reed', 0, 0, 0, 1.25, 1.25, [0, i * .785, 0], [0, -1, 0, 1], null, .5, .04])), '#d8cc82'), m: Land.leafMat() }]]; continue; }
      if (k === 'dune' && Land.ok) { // 砂の 吹きだまり：風上は ゆるく 風下は 急。うまった 小石が のぞく
        const sm = Land.layMat(3, { key: 'dune' }); sm.color.setRGB(1.8, 1.42, .86); PROPM[k] = [0, 1, 2].map(v => { const P_ = [], U = [], X = [], na = 40, nr = 15, hf = (x, z) => { const r = Math.hypot(x * .8 + (x > 0 ? x * .22 : 0), z) / 1.45, e = smooth(1, .05, r); return (e * e * .35 + e * .65) * (.86 + .1 * v) * (1 + (fbm(x * 1.3 + v * 7, z * 1.3, 5 + v, 3) - .5) * .5) + Math.sin(x * 15 + fbm(x * 2, z * 2, 9, 2) * 5) * .012 * e - .1 * (1 - e); }; for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const t = j / nr, a = i / na * TAU, x = Math.cos(a) * t * 1.95, z = Math.sin(a) * t * 1.6; P_.push(x, hf(x, z), z); U.push(x * .42, z * .42); } for (let i = 0; i < na; i++) { const a = i / na * TAU, x = Math.cos(a) * 1.85, z = Math.sin(a) * 1.5; P_.push(x, -.8, z); U.push(x * .42 + 1, z * .42 + .9); } /* 坂や 崖の きわで 浮かないよう 裾を 地面の 中まで */ for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const c = j * na + i, d = j * na + (i + 1) % na; X.push(c, d, c + na, d, d + na, c + na); }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P_, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(X); g.computeVertexNormals(); const A = [{ g, m: sm }], st = sc(RK[v], .34, .9); if (st) { const R = mulberry(v + 31), one = [0, 1, 2].map(i => { const a = i * 2.3 + v + R() * .6, r = .7 + R() * .45, x = Math.cos(a) * r, z = Math.sin(a) * r, k_ = .55 + R() * .8; return st.g.clone().scale(k_, k_, k_).rotateY(R() * TAU).translate(x, hf(x, z) - .05, z); }); for (const q of one) A.push({ g: q, m: st.m }); } return A; }); continue; }
      PROPM[k] = old;
    }
  },
  // かざり：海ぎわや がけの 大岩、倒木、切り株（じゃまに ならない 所だけ）
  decor(I, rng) {
    const d = I.d; if (!Land.ok) return; const put = (n, ps, cast) => { const q = Land.scan[n]; if (!q || !ps.length) return; const im = new T.InstancedMesh(q.g, q.m, ps.length), o = new T.Object3D(); ps.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set((rng() - .5) * .5, rng() * TAU, (rng() - .5) * .5); o.scale.setScalar(p[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, _c.set(d.id === 4 ? '#6d6361' : d.id === 3 ? '#b9c4d0' : '#fff')); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); I.g.add(im); };
    const big = [[], [], [], []], log = [], st = []; for (let t = 0; t < 900; t++) { const a = rng() * TAU, q = d.R * (.45 + rng() * .52), x = Math.cos(a) * q, z = Math.sin(a) * q, y = this.lh(I, x, z), sl = Math.abs(this.lh(I, x + 1, z) - this.lh(I, x - 1, z)) + Math.abs(this.lh(I, x, z + 1) - this.lh(I, x, z - 1)); if (d.flats.some(f => Math.hypot(x - f[0], z - f[1]) < f[2] + 5)) continue; const nb = big.reduce((s, b) => s + b.length, 0); if (((y > -1.6 && y < .5) || sl > 2.6) && nb < 46 && d.id !== 5) big[t % 4].push([x, y - .5, z, .8 + rng() * rng() * 2]); else if (sl < .7 && y > 2 && d.id < 2 && log.length < 14) (t % 3 ? log : st).push([x, y + (t % 3 ? 0 : -.05), z, t % 3 ? 1.1 + rng() * .5 : .8]); }
    big.forEach((b, i) => put('rock_moss_set_01_' + i, b)); put('dead_tree_trunk_0', log); put('tree_stump_01_0', st);
    // 木の 根もとの しげみ（見た目だけ。乱数は 別の ものを 使う）
    const UB = { 0: ['ileaf', 'shrub', '#aebd6c', 3], 1: ['fern', 'shrub', '#93ab5a', 3], 5: ['fern', 'ileaf', '#c4cfa0', 2] }[d.id]; if (!UB) return; const Q = mulberry(977 + d.id), ps = []; for (const n of I.nodes) if (n.k.startsWith('tree')) for (let i = 0; i < UB[3]; i++) { if (Q() < .35) continue; const a = Q() * TAU, q = .7 + Q() * 2.6, x = n.lx + Math.sin(a) * q, z = n.lz + Math.cos(a) * q, y = this.lh(I, x, z); if (y < 2.05 || d.flats.some(f => Math.hypot(x - f[0], z - f[1]) < f[2] + 1)) continue; ps.push([x, y - .06, z, .55 + Q() * .85]); }
    [0, 1].forEach(v => { const L = []; for (let i = 0; i < 7; i++) { const a = i * 2.4 + v, r = .12 + i * .06; L.push([UB[i % 3 ? 0 : 1], Math.sin(a) * r, 0, Math.cos(a) * r, .8 + Q() * .4, .75 + Q() * .4, [(Q() - .5) * .6, a, (Q() - .5) * .5], [0, -.25, 0, .9], null, .5, .04]); } const P2 = ps.filter((_, i) => i % 2 === v); if (!P2.length) return; const im = new T.InstancedMesh(this.tintLeaf(Land.cardGeo(L), UB[2]), Land.leafMat(), P2.length), o = new T.Object3D(); P2.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(0, Q() * TAU, 0); o.scale.setScalar(p[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.receiveShadow = true; im.computeBoundingSphere(); I.g.add(im); });
  },
  nx(n) { return n.lx + n.I.cx; }, nz(n) { return n.lz + n.I.cz; }, ny(n) { return n.y + n.I.y; },
  rehash() { this.hash.clear(); for (const n of this.nodes) { if (!n.I.joined) continue; const k = (Math.floor(this.nx(n) / 8)) + ',' + (Math.floor(this.nz(n) / 8)); let a = this.hash.get(k); if (!a) this.hash.set(k, a = []); a.push(n); } },
  near(x, z, r, f) { for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) { const a = this.hash.get(i + ',' + j); if (a) for (const n of a) if (!n.dead) { const q = Math.hypot(this.nx(n) - x, this.nz(n) - z); if (q < r) f(n, q); } } },
  // 木・岩・建物に ぶつかったら 外へ 押し出す
  collide(p, r, skipB) {
    if (p.x > 1200) { Cave.clampIn(p, r); return; } for (const o of Game.mouths) { const q = Math.hypot(p.x - o.pos.x, p.z - o.pos.z), m = 1.95 + r; if (q < m && q > .001 && p.y < o.pos.y + 2.5) { p.x = o.pos.x + (p.x - o.pos.x) / q * m; p.z = o.pos.z + (p.z - o.pos.z) / q * m; } }
    this.near(p.x, p.z, r + 1.6, (n, q) => { const R = PROP[n.k].r * n.s; if (!R) return; if (p.y > this.ny(n) + 3 || p === P.pos && P.fl && n === Kake.last) return; const m = R + r; if (q < m && q > .001) { p.x = this.nx(n) + (p.x - this.nx(n)) / q * m; p.z = this.nz(n) + (p.z - this.nz(n)) / q * m; } });
    if (!skipB && typeof Base !== 'undefined') for (const b of Base.list) { const D = BLD[b.k]; if (D.walk) continue; const q = Math.hypot(p.x - b.x, p.z - b.z), m = D.r * .85 + r; if (q < m && q > .001 && p.y < b.y + 2.6) { p.x = b.x + (p.x - b.x) / q * m; p.z = b.z + (p.z - b.z) / q * m; } }
    const I = this.isles[1]; if (I.joined) { const q = Math.hypot(p.x - I.cx, p.z - I.cz), m = 4 + r; if (q < m && q > .001) { p.x = I.cx + (p.x - I.cx) / q * m; p.z = I.cz + (p.z - I.cz) / q * m; } }
  },
  hitNode(n, dmg, dir) {
    n.hp -= dmg; n.shake = 1; n.sd = dir || 0; const D = PROP[n.k]; if (n.hp > 0) return false; n.dead = 200 + rand(80); this.setNode(n); return D.drop;
  },
  update(dt, P) {
    this.wind.value += dt; if (Cave.on) { Cave.light(); this.lamps(P, dt); return; } this.t += dt / DAYLEN; if (this.t >= 1) { this.t -= 1; this.day++; Game.newDay && Game.newDay(); }
    for (const n of this.nodes) { if (n.shake > 0) { n.shake = Math.max(0, n.shake - dt * 4); this.setNode(n); } if (n.dead) { n.dead -= dt; if (n.dead <= 0) { if (dist2(this.nx(n), this.nz(n), P.x, P.z) < 14 || Base.inside(this.nx(n), this.nz(n))) n.dead = 20; else { n.dead = 0; n.hp = n.max; this.setNode(n); } } } }
    this.light(P); Wx.light(); this.lamps(P, dt); this.grass(P);
  },
  // --- 空と 光 ---
  makeSky() {
    const s = this.scene; this.sun = new T.DirectionalLight(0xfff2d8, 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); const c = this.sun.shadow.camera; c.left = c.bottom = -34; c.right = c.top = 34; c.near = 1; c.far = 170; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .06; this.sun.shadow.radius = 2.2; s.add(this.sun, this.sun.target); this.hemi = new T.HemisphereLight(0xcfe8ff, 0x6a5a40, .3); s.add(this.hemi); this._lp = Array.from({ length: COARSE ? 2 : 4 }, () => { const l = new T.PointLight('#ffa24e', 0, 11, 1.6); s.add(l); return { l, b: null, v: 0 }; }); /* 灯りの 数が かわると 塗り方を 全部 組み立て直すので、はじめから 作っておく */ s.fog = new T.FogExp2(0x9fd0ea, .0032);
    this.skyU = { top: { value: new T.Color() }, bot: { value: new T.Color() }, sunC: { value: new T.Color() }, sunD: { value: new T.Vector3() }, nightA: { value: 0 }, t: this.wind, cov: { value: .5 }, au: { value: 0 }, uN3: { value: N3 } };
    this.skyM = env => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, defines: env ? { ENV: 1 } : {}, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 top,bot,sunD,sunC;uniform float nightA,t,cov,au;${SKYGL}${AURGL}
      void main(){vec3 n=normalize(d);vec3 c=skyC(n,top,bot,sunD,sunC,nightA);float s=dot(n,sunD);
      #ifndef ENV
      c+=sunC*14.*smoothstep(.99955,.9998,s)*(1.-nightA);float m=dot(n,-sunD);vec3 mo=-sunD;c=mix(c,vec3(.95,.93,.82)*(.75+.35*nz2(n.xy*90.)),smoothstep(.99965,.9998,m)*nightA);vec3 nq=n*150.,q=floor(nq),fq=fract(nq)-.5;float h1=hs(q.xy+q.z*17.),h2=hs(q.zy+q.x*31.+5.),mg=pow(h2,5.);vec2 off=(vec2(hs(q.xz+3.),hs(q.yx+9.))-.5)*.4;float sd_=length(cross(fq-vec3(off,off.x-off.y),n));float st=step(.986,h1)*exp(-sd_*sd_*mix(260.,70.,mg))*(.35+mg*2.2)*(.75+.25*sin(t*(2.+h2*5.)+h1*900.))*nightA*smoothstep(.02,.3,n.y);c+=st*mix(vec3(1.,.82,.62),vec3(.72,.84,1.),hs(q.yz+1.));
      #endif
      if(au>0.)c+=aurora(n,t)*au;
      vec4 k=cloud(n,t,cov,sunD,sunC,top,bot,nightA);c=mix(c,k.rgb,k.a);
      #ifdef ENV
      c*=.74;
      #endif
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.sky = new T.Mesh(new T.SphereGeometry(900, 32, 20), this.skyM()); this.skyEnv = this.skyM(1); this.sky.frustumCulled = false; this.sky.renderOrder = 10; s.add(this.sky);
  },
  // 灯り：近くの 火と ちょうちんが まわりを てらす。数は いつも 同じ（変えると 作り直しで つっかえる）
  LAMP: { torch: [.62, 1.1, '#ffa24e', 15], lantern: [0, 1.6, '#ffc070', 11], pot: [0, .9, '#ff7a2c', 13], furnace: [0, .8, '#ff6a20', 17], gen: [0, 1.7, '#ffe2a0', 12], hut: [0, 1.3, '#ffb060', 9], minehole: [.95, 1.45, '#ffa24e', 9] },
  lamps(P, dt) {
    let L = this._lp; this.lampT = (this.lampT || 0) - dt; if (Cave.on) { for (const q of L) q.l.decay = 1.6; Cave.lamp(L, dt); return; } const A_ = L; L = L.slice(0, -1); { const q = A_[A_.length - 1]; q.b = null; q.on = false; q.v = 0; Lamp.light(q.l); } // さいごの 1つは 腰の ちょうちん
    if (this.lampT < 0) { this.lampT = .5; const near = this.night > .05 ? Base.list.filter(b => this.LAMP[b.k] && dist2(b.x, b.z, P.x, P.z) < 34).sort((a, b) => dist2(a.x, a.z, P.x, P.z) - dist2(b.x, b.z, P.x, P.z)).slice(0, L.length) : []; for (const q of L) q.on = near.includes(q.b); for (const b of near) if (!L.some(q => q.b === b)) { const q = L.find(o => !o.on && o.v < .02); if (q) { const d = this.LAMP[b.k], c = Math.cos(b.rot), s = Math.sin(b.rot), z = b.k === 'furnace' ? 1.5 : b.k === 'minehole' ? 1.3 : 0; q.b = b; q.on = true; q.l.position.set(b.x + d[0] * c + z * s, b.y + d[1], b.z - d[0] * s + z * c); q.l.color.set(d[2]); q.p = d[3]; } } }
    for (const q of L) { q.v = damp(q.v, q.on ? 1 : 0, 6, dt); const t = this.wind.value * 7 + (q.b ? q.b.x * 3 : 0); q.l.intensity = q.b ? q.v * q.p * smooth(.05, .7, this.night) * (1 + (Math.sin(t) * .6 + Math.sin(t * 2.3) * .4) * .08) : 0; }
  },
  light(P) {
    const t = this.t, ang = (t - .25) / .5 * Math.PI; // .25 日の出 → .75 日の入り
    const el = Math.sin(ang), day = smooth(-.12, .22, el), dusk = smooth(.42, .02, Math.abs(el)); this.night = 1 - day; Art.glow.value = this.night; const sx = Math.cos(ang), sd = this.skyU.sunD.value.set(sx * .8, Math.max(el * .86, -.99), .45).normalize(), N = this.night;
    const I = this.isleAt(P.x, P.z) || this.isles[0], amb = this._amb || (this._amb = new T.Color(I.d.amb)); amb.lerp(_c.set(I.d.amb), .02);
    const top = this.skyU.top.value.set('#2e6cb4').lerp(_c.set('#060a1a'), N).lerp(_c.set('#46508e'), dusk * .5 * day), bot = this.skyU.bot.value.copy(amb).lerp(_c.set('#c3d3dc'), .5).lerp(_c.set('#1a2440'), N).lerp(_c.set('#e8935c'), dusk * .6 * day); this.skyU.nightA.value = N; this.skyU.sunC.value.set('#fff0d6').lerp(_c.set('#ff8a48'), dusk * .75); this.scene.fog.color.copy(bot).multiplyScalar(.92); this.sky.position.set(P.x, 0, P.z);
    const up = el > -.05 ? 1 : -1; this.sun.position.set(P.x + sd.x * 80 * up, P.y + Math.max(Math.abs(sd.y), .3) * 80, P.z + sd.z * 80 * up); this.sun.target.position.set(P.x, P.y, P.z); this.sun.intensity = lerp(1.7, 4.7, day); this.sun.color.set('#ffedd0').lerp(_c.set('#ff8f4e'), dusk * .7 * day).lerp(_c.set('#7f9ae8'), N); this.hemi.intensity = lerp(1.05, .3, day); if (End.on) this.hemi.intensity += End.on.ph < 2 ? .85 + End.on.n * .1 : Math.max(0, 1.45 - End.on.t * .2); this.hemi.color.set('#cfe2f4').lerp(_c.set('#4a5fae'), N); this.hemi.groundColor.set('#7d6d4c').lerp(_c.set('#1c2038'), N);
    if (Game.cam) { (this._sv = this._sv || new T.Vector3()).copy(this.sun.position).sub(this.sun.target.position).normalize().transformDirection(Game.cam.matrixWorldInverse); Land.sunV.value.copy(this._sv); }
  },
  // 海：浅瀬は すけて 青緑、沖は 深い 青。波の 面で 空と 日の光を うつす
  makeSea() {
    this.seaU = { uN3: { value: N3 }, fd: { value: .0032 }, t: this.wind, eye: { value: new T.Vector3() }, top: this.skyU.top, bot: this.skyU.bot, sunD: this.skyU.sunD, sunC: this.skyU.sunC, nightA: this.skyU.nightA, cov: this.skyU.cov, hm: { value: null }, fogC: { value: this.scene.fog.color } }; this.shore(); const g = new T.PlaneGeometry(2600, 2600, 1, 1); g.rotateX(-Math.PI / 2);
    this.sea = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, uniforms: this.seaU, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float t,nightA,cov,fd;uniform vec3 top,bot,sunD,sunC,eye,fogC;uniform sampler2D hm;${SKYGL}
      float wv(vec2 p){float h=0.,a=.5;vec2 q=p;for(int i=0;i<WVN;i++){float s=float(i);q=mat2(.8,-.6,.6,.8)*q*1.72+vec2(t*(.32+s*.12),-t*.21);h+=a*(1.-abs(nz2(q)*2.-1.));a*=.52;}return h;}
      void main(){vec3 V=eye-w;float D=length(V);V/=D;vec2 p=w.xz*.13;float e=.06+D*.0009;float h=wv(p),hx=wv(p+vec2(e,0.)),hz=wv(p+vec2(0.,e));float am=.085/(e*7.7)*mix(1.,.3,smoothstep(40.,320.,D));vec3 N=normalize(vec3((h-hx)*am*2.2,1.,(h-hz)*am*2.2));
      vec2 uvm=w.xz/800.+.5;float dep=5.;if(all(greaterThan(uvm,vec2(0.)))&&all(lessThan(uvm,vec2(1.))))dep=5.-texture2D(hm,uvm).r*7.;dep=max(0.,dep);
      float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=skyC(R,top,bot,sunD,sunC,nightA);
      #ifdef CLD
      vec4 ck=cloud(R,t,cov,sunD,sunC,top,bot,nightA);sk=mix(sk,ck.rgb,ck.a*.8);
      #endif
      float day=1.-nightA*.93;vec3 deep=vec3(.006,.05,.085)*day,sh=vec3(.05,.27,.27)*day;vec3 bodyC=mix(sh,deep,1.-exp(-dep*.62))+vec3(.02,.09,.08)*h*day*.35;vec3 c=mix(bodyC,sk,F);
      vec3 L=sunD*sign(sunD.y+.05),H=normalize(L+V);float sp=pow(max(dot(N,H),0.),420.)*9.+pow(max(dot(N,H),0.),60.)*.22;c+=sunC*sp*mix(1.,.12,nightA);
      float fo=smoothstep(.75,.0,dep+(nz2(w.xz*1.3+t*.2)-.5)*.6)*.75;float ln=smoothstep(.12,.0,abs(fract(dep*.75+t*.12)-.5)-.02-.1*nz2(w.xz*.8))*smoothstep(2.4,.3,dep)*smoothstep(.35,.7,nz2(w.xz*.55-t*.1))*.5;float f=clamp((fo+ln)*(.35+.9*nz2(w.xz*3.7+t*.35)),0.,1.);f=max(f,smoothstep(.86,.97,h)*.22*smoothstep(220.,30.,D));c=mix(c,vec3(.8,.86,.88)*(day*.95+.03),f);
      float a=clamp(1.-exp(-dep*1.7)+F*.6+f,0.,1.);float fg=1.-exp(-D*D*fd*fd);c=mix(c,fogC,fg);gl_FragColor=vec4(c,max(a,fg));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`, defines: COARSE ? { WVN: 3 } : { WVN: 5, CLD: 1 } })); this.sea.renderOrder = 2; this.scene.add(this.sea);
  },
  // 海の 深さの 地図（島が 動いたら つくり直す）
  shore() { const n = 400, d = this._sh || (this._sh = new Uint8Array(n * n)); d.fill(0); for (const I of this.isles) { if (I.id === 5) continue; const i0 = Math.max(0, Math.floor((I.cx - I.S + 400) / 2)), i1 = Math.min(n, Math.ceil((I.cx + I.S + 400) / 2)), j0 = Math.max(0, Math.floor((I.cz - I.S + 400) / 2)), j1 = Math.min(n, Math.ceil((I.cz + I.S + 400) / 2)); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const h = this.lh(I, i * 2 - 399 - I.cx, j * 2 - 399 - I.cz); const v = clamp((h + 5) / 7, 0, 1) * 255; if (v > d[j * n + i]) d[j * n + i] = v; } } let t = this.seaU.hm.value; if (!t) { t = this.seaU.hm.value = new T.DataTexture(d, n, n, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; } t.needsUpdate = true; },
  // 足もとの 草：スキャンの 草の 板を ならべる
  makeGrass() {
    this._o = this._o || new T.Object3D(); const mk = (g, n) => { const m = new T.InstancedMesh(g, Land.leafMat({ grass: 1, sh: 'g' }), n); m.frustumCulled = false; m.receiveShadow = true; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); this.scene.add(m); return m; }; this.gR = COARSE ? 24 : 46; const k = COARSE ? .55 : 1; this.gms = [mk(tuftGeo('grass', 3, 1.05, .5), 3600 * k | 0), mk(tuftGeo('grass2', 3, 1.0, .52), 2600 * k | 0), mk(tuftGeo('tuft', 2, .72, .58), 1100 * k | 0), mk(tuftGeo('fern', 2, .95, .46), 420), mk(tuftGeo('nettle', 2, .38, .68), 320), mk(tuftGeo('flower', 2, .8, .42), 320)]; this.gp = [1e9, 1e9];
  },
  grass(P, force) {
    if (Cave.on) return; if (!force && dist2(P.x, P.z, this.gp[0], this.gp[1]) < 2.5) return; this.gp = [P.x, P.z]; if (force) Blade.reset(); const s = COARSE ? .95 : .82, R = this.gR * ({ lite: .5, low: .75 }[Gfx.q] || 1), o = this._o, ns = [0, 0, 0, 0, 0, 0]; const ci = Math.round(P.x / s), cj = Math.round(P.z / s), K = Math.ceil(R / s), I = this.isleAt(P.x, P.z);
    if (I) { const G = GRASSY[I.id], cA = this._ga || (this._ga = new T.Color()), cB = this._gb || (this._gb = new T.Color()); if (this._gk !== K) { this._gk = K; const L = this._gl = []; for (let j = -K; j <= K; j++) for (let i = -K; i <= K; i++) if (i * i + j * j <= (K + 1) * (K + 1)) L.push([i, j]); L.sort((u, v) => u[0] * u[0] + u[1] * u[1] - v[0] * v[0] - v[1] * v[1]); } /* 近い 順に ならべる：かくれる 草は 光の 計算を しない（絵は 同じ） */
      // 1かぶの 場所・向き・色は 動いても 変わらないので、128×128の ますに おぼえておき、新しく 見えた ますだけ 計算する（前は 2.5m 歩くたびに 全部＝約7ミリ秒 止まっていた）
      const W_ = 18, C = this._gc || (this._gc = { t: new Int32Array(16384 * 2).fill(1e9), d: new Float32Array(16384 * W_), k: '' }), ck = [I.id, I.cx, I.cz, I.y, Base.list.length, Game.mouths.length].join(); if (force || C.k !== ck) { C.k = ck; C.t.fill(1e9); } const D = C.d, tg = C.t;
      for (const [i_, j_] of this._gl) { const i = ci + i_, j = cj + j_, c = (i & 127) | (j & 127) << 7, p = c * W_; if (tg[c * 2] !== i || tg[c * 2 + 1] !== j) { tg[c * 2] = i; tg[c * 2 + 1] = j; this.kabu(I, G, i, j, s, D, p, o, cA, cB); } const k = D[p]; if (k < 0) continue; const q = dist2(D[p + 1], D[p + 3], P.x, P.z); if (q > R) continue; const fr = q / R; if (fr > .42 && D[p + 14] > lerp(.95, .3, (fr - .42) / .58)) continue; const m = this.gms[k], n = ns[k]; if (n >= m.instanceMatrix.count) continue;
        const z = D[p + 4] * smooth(R, R * .8, q) * G.s * (1 + smooth(.42, .9, fr) * .45), A = m.instanceMatrix.array, B = m.instanceColor.array, e = n * 16; for (let v = 0; v < 3; v++) { A[e + v] = D[p + 5 + v] * z; A[e + 4 + v] = D[p + 8 + v] * z; A[e + 8 + v] = D[p + 11 + v] * z; A[e + 12 + v] = D[p + 1 + v]; B[n * 3 + v] = D[p + 15 + v]; } A[e + 3] = A[e + 7] = A[e + 11] = 0; A[e + 15] = 1; ns[k]++; } }
    this.gms.forEach((m, k) => { m.count = ns[k]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
  },
  // 草 1かぶ（ます i,j）：[種類（-1＝生えない）, x, y, z, 大きさ, 向き 9こ, くじ, 色 3こ]
  kabu(I, G, i, j, s, D, p, o, cA, cB) {
    D[p] = -1; const a = hash2(i, j, 1), b = hash2(i, j, 2), x = (i + a) * s, z = (j + b) * s, lx = x - I.cx, lz = z - I.cz, y = this.lh(I, lx, lz); if (y < 2.05) return; const dn = fbm(x * .09, z * .09, 7, 2); if (dn + (b - .5) * .16 < G.lim) return; if (Math.hypot(lx - I.d.boss[0], lz - I.d.boss[1]) < 13 || I.id === 4 && Math.hypot(lx, lz) < 25) return; const sx = this.lh(I, lx + .6, lz) - y, sz = this.lh(I, lx, lz + .6) - y; if (Math.abs(sx) + Math.abs(sz) > .55) return; if (Base.list.length && Base.blocked(x, z)) return; if (Game.mouths.some(m => dist2(x, z, m.pos.x, m.pos.z) < 2.6)) return; const r = hash2(i, j, 9); let k = 0; while (k < 5 && r > G.p[k]) k++;
    o.position.set(0, 0, 0); o.rotation.set(sz * .8, a * 6.28, -sx * .8); o.scale.setScalar(1); o.updateMatrix(); const M = o.matrix.elements; D[p] = k; D[p + 1] = x; D[p + 2] = y + I.y - .03 - (G.sk || 0); D[p + 3] = z; D[p + 4] = .62 + b * .75 + smooth(G.lim, G.lim + .25, dn) * .35; for (let v = 0; v < 3; v++) { D[p + 5 + v] = M[v]; D[p + 8 + v] = M[4 + v]; D[p + 11 + v] = M[8 + v]; } D[p + 14] = hash2(i, j, 11); cA.set((G.q || G.c)[0]).lerp(cB.set((G.q || G.c)[1]), b * .6 + fbm(x * .05, z * .05, 3, 2) * .5); if (G.b) cA.multiplyScalar(G.b); D[p + 15] = cA.r; D[p + 16] = cA.g; D[p + 17] = cA.b;
  },
  join(id) { const I = this.isles[id]; I.off = 0; this.place(I); I.joined = true; this.addBridge(I); this.rehash(); this.shore(); }
};
