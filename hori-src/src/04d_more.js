// ===== 足した物の 絵 =====
function buildMore() {
  const P = PAL, A = addSpr; let p;
  // みちしるべ灯：石の台に 青い火
  p = new Px(32, 50); p.box(3, 42, 26, 8, P.stone, { g: 1 }); p.box(8, 36, 16, 7, P.stone, { g: 1, b: 2.8 }); p.box(12, 22, 8, 15, P.stone, { g: 1, vert: 1 }); p.poly([[4, 14], [28, 14], [24, 23], [8, 23]], P.stone, (x, y) => 3.6 - (x - 4) * .07 - (y - 14) * .1); p.rect(5, 14, 22, 2, P.stone[5]); p.rect(9, 17, 14, 2, P.ice[1]); for (const x of [11, 15, 19]) p.set(x, 39, P.ice[4]); A('warp', p.outline(OUT));
  SPR.itorch = SPR.torch;
  // 住人
  putFolk('kaji', makeFolk({ head: 'kaji', skin: P.skin, hair: P.dark, cap: P.red, shirt: P.bark, pants: P.dark, boots: P.dark, sleeve: P.skin, belt: P.iron, plate: 1 }));
  putFolk('tsuri', makeFolk({ head: 'tsuri', skin: P.skin, hair: P.bark, cap: P.gold, shirt: P.teal, pants: P.wood, boots: P.stone, belt: P.wood, scarf: P.white }));
  putFolk('yaku', makeFolk({ head: 'yaku', skin: P.skin, hair: P.stone, cap: P.green, shirt: P.green, pants: P.bark, boots: P.bark, scarf: P.leafM2 }));
  putFolk('gaku', makeFolk({ head: 'gaku', skin: P.skin, hair: P.purple, cap: P.gold, shirt: P.white, pants: P.blue, boots: P.dark, belt: P.purple, scarf: P.purple }));
  // 釣りざお・ウキ
  for (const k of ['rod_wood', 'rod_iron', 'rod_hiiro']) { const r = P[I[k].pal], o = new Px(34, 34); o.line(3, 30, 11, 22, 2.6, P.dark, { lo: 1 }); o.line(11, 22, 32, 1, 1.4, r, { lo: 2, w1: 1 }); o.ball(12, 24, 2.8, 2.8, r === P.wood ? P.iron : P.gold); A('i_' + k, o.outline(OUT)); }
  p = new Px(9, 12); p.ball(4.5, 7, 3.4, 3.8, P.red); p.rect(1, 7, 7, 3, P.white[4]); p.rect(4, 1, 1, 3, P.white[5]); A('bobber', p.outline(OUT));
  // 魚
  for (const k in FISH) { const f = FISH[k], a = P[f[5]], b = P[f[6]], o = new Px(30, 20), t = f[7]; const cx = 13, cy = 10, W2 = [9, 10.5, 10, 8.5, 0][t], H2 = [6, 3.8, 5, 6.6, 0][t];
    if (t === 4) { for (let i = 0; i < 26; i += .4) { const y = 10 + Math.sin(i * .42) * 4.4, w = 2.7 * (1 - i / 34); for (let q = -w; q <= w; q += .5) o.set(2 + i, y + q, q > .6 ? b[3] : a[clamp(Math.round(3 - q), 0, 5)]); } o.rect(3, 9, 2, 2, [255, 255, 255]); o.set(3, 10, OUT); o.poly([[22, 6], [28, 3], [29, 11]], a, 3); }
    else { o.poly([[20, 10], [28, 2 + (t === 1 ? 2 : 0)], [26, 10], [28, 18 - (t === 1 ? 2 : 0)]], a, (x, y) => 4 - y * .16); if (t === 3) for (let i = 0; i < 5; i++) o.poly([[6 + i * 3, 5], [7 + i * 3, 0 + (i & 1)], [10 + i * 3, 5]], a, 4); else o.poly([[8, 5], [13, 0], [18, 5]], a, (x, y) => 4 - x * .1); for (let y = 0; y < 20; y++) for (let x = 0; x < 26; x++) { const nx = (x + .5 - cx) / W2, ny = (y + .5 - cy) / H2; if (nx * nx + ny * ny > 1) continue; o.set(x, y, ny > .28 ? b[clamp(Math.round(4.6 - ny * 1.6), 0, 5)] : a[clamp(Math.round(3.4 - ny * 1.8 + ((x + y) % 3 ? 0 : .7)), 0, 5)]); } o.poly([[12, 11], [16, 16], [17, 11]], a, 2); o.rect(6, 7, 3, 3, [255, 255, 255]); o.rect(6, 8, 2, 2, OUT); o.set(4, 11, a[0]); if (t === 2) o.line(4, 12, 0, 16, 1, [a[1]]).line(4, 11, 0, 9, 1, [a[1]]); if (k === 'koi') { o.ball(12, 7, 3, 2.4, P.red); o.ball(18, 9, 2.4, 2, P.red); } if (k === 'nushi') { o.poly([[7, 4], [6, 0], [9, 2], [11, 0], [13, 2], [16, 0], [15, 4]], P.gold, 4); } }
    A('i_' + k, o.outline(OUT)); }
  A('i_fish', SPR.i_funa.px);
  // 料理
  const icon = (k, f, w = 20, h = 20) => { const o = new Px(w, h); f(o); A('i_' + k, o.outline(OUT)); }; const plate = (o, r = P.white) => { o.ball(10, 15, 9, 3.6, r, { lo: 2 }); o.ball(10, 14, 6.4, 2, r, { lo: 1, hi: 3 }); }, bowl = (o, r, l) => { o.poly([[1, 9], [19, 9], [15, 18], [5, 18]], r, (x, y) => 4 - x * .12); o.ball(10, 9, 9, 3, r, { lo: 3 }); o.ball(10, 9, 7.4, 2.2, l); };
  icon('yaki', o => { o.line(1, 18, 19, 3, 1.2, P.wood); o.ball(10, 10, 7, 4, P.leafM2, { hi: 3 }); o.poly([[15, 7], [19, 2], [19, 10]], P.leafM2, 2); for (const x of [7, 10, 13]) o.line(x, 7, x - 2, 12, 1, [P.dark[1]]); o.set(5, 9, OUT); });
  icon('nabe', o => { bowl(o, P.dark, P.copper); o.ball(6, 8, 2.4, 1.8, P.red); o.ball(13, 8, 3.4, 1.8, P.white); o.rect(9, 7, 2, 2, P.green[4]); }); icon('kaba', o => { o.box(1, 8, 18, 9, P.dark, { b: 2 }); for (let i = 0; i < 3; i++) { o.box(3, 7 + i * 3, 14, 3, P.leafM, { b: 2.6 }); } for (const x of [6, 10, 14]) o.rect(x, 7, 1, 8, P.dark[1]); });
  icon('sashi', o => { plate(o); for (let i = 0; i < 4; i++) o.box(3 + i * 4, 9 + (i & 1), 4, 5, i & 1 ? P.white : P.red, { b: 3 }); o.ball(16, 8, 2, 2, P.green); }); icon('kanro', o => { plate(o, P.copper); o.ball(9, 11, 6, 3.4, P.leafM); o.poly([[13, 10], [18, 7], [18, 14]], P.leafM, 3); o.poly([[8, 4], [10, 7], [12, 4], [11, 8], [7, 8]], P.hiiro, 3); });
  icon('yakig', o => { plate(o, P.stone); o.ball(9, 10, 6.6, 4.6, P.hiiro, { lo: 1 }); o.poly([[14, 9], [19, 5], [19, 13]], P.hiiro, 2); o.line(5, 4, 7, 1, 1, [P.white[4]]).line(10, 4, 12, 1, 1, [P.white[4]]); }); icon('suip', o => { bowl(o, P.purple, P.ice); o.poly([[8, 8], [10, 3], [12, 8]], P.purple, 4); });
}
