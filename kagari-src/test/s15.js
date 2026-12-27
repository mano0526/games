// 店を 指で：1回目＝見る、2回目＝買う
export default async ({ p }) => {
  await p.evaluate(() => { __k.run.start([{ ch: 'igusa', name: 'a' }], 0, 5); const S = __k.run.G.S; S.ps[0].gold = 500; __k.run.G.shop(); __k.run.show() });
  await p.run(30); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => { const q = __k.run.G.S.ps[0]; return [q.gold, q.deck.length, q.rl.length] + '' });
  const t = async n => { const r = await p.locator('.si[data-i="' + n + '"]').boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(250); await p.run(8) };
  console.log('はじめ', await st());
  await t(1); await p.shot('sh_1'); console.log('1回目', await st());
  await t(1); console.log('2回目', await st());
  await t(7); await p.shot('sh_2'); console.log('遺物1', await st());
  await t(7); await p.shot('sh_3'); console.log('遺物2', await st());
};
