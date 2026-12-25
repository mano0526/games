// ===== 足した物の 絵 =====
function buildMore() {
  const P = PAL, A = addSpr; let p;
  // みちしるべ灯：石の台に 青い火
  p = new Px(32, 50); p.box(3, 42, 26, 8, P.stone, { g: 1 }); p.box(8, 36, 16, 7, P.stone, { g: 1, b: 2.8 }); p.box(12, 22, 8, 15, P.stone, { g: 1, vert: 1 }); p.poly([[4, 14], [28, 14], [24, 23], [8, 23]], P.stone, (x, y) => 3.6 - (x - 4) * .07 - (y - 14) * .1); p.rect(5, 14, 22, 2, P.stone[5]); p.rect(9, 17, 14, 2, P.ice[1]); for (const x of [11, 15, 19]) p.set(x, 39, P.ice[4]); A('warp', p.outline(OUT));
}
