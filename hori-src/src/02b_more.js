// ===== 足した物（番号が 変わると 昔の世界が 化けるので、ブロックと 壁は かならず 最後に 足す） =====
// --- 置き物 ---
Object.assign(OD, {
  warp: { n: 'みちしるべ灯', w: 2, h: 3, light: [.9, 1.55, 1.9], snd: 'stone', drop: 'warp' },
});
// 調べられる物：ボタンの ことば（関数なら 時と場合で 変わる）
const ACT = { door: o => o.open ? 'しめる' : 'あける', chest: 'あける', bed: () => S.night ? 'ねる' : '休む', bench: 'つくる', furnace: 'つくる', anvil: 'つくる', altar: 'しらべる', life: 'つみとる', bigshroom: 'つみとる', warp: 'わたる' };
it('warp', OD.warp.n, 'obj', { obj: 'warp', max: 99, d: '青い火の 道しるべ。置いた所どうしと 大灯籠の あいだを 一瞬で わたれる。', glow: 1 });
rc('bench', 'warp', 1, { brick: 8, crystal: 1, star: 1 });
