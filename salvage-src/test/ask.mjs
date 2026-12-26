// 港町の 頼みごとが むりな数でないか：ask.mjs 段 種…（自動の人の 点を 出す。node。sp と nr は 画面側で 数えるので ここでは 見ない）
import { Sim } from './src/sim.js'; import { dealt } from './src/hand.js'; import { COMP } from './src/diff.js'; import fs from 'fs';
const L = JSON.parse(fs.readFileSync(new URL('./layout.json', import.meta.url))), [d, ...sd] = process.argv.slice(2).map(Number);
for (const g of sd) { const S = new Sim(L, { diff: d, human: [], sd: g * 37 + 11, wpn: dealt(g * 37 + 11, 0) }); S.P[0].pro = 1; let t = 0, nr = 0; while (!S.over && t < 420) { S.step(1 / 60, []); for (const e of S.ev) if (e[0] === 'near') nr++; S.ev.length = 0; t += 1 / 60; }
  const q = s => `納${s.d} 大${s.b} 雑${s.k - s.b} 助${s.r} 倒${s.dn || 0}`; console.log(`段${d} 種${g} ${S.over?.ok ? '○' : '×'} 合計${S.total}｜人 ${q(S.score[0])}｜ほか ${S.score.slice(1).map(q).join('／')}`); }
