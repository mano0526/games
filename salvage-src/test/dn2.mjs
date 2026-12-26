// 何の いたみで 倒れるか：dn2.mjs 段 種…（自動の人が 通しで。痛い所に いちばん近い敵の 種類で 数える。種類は KIND の番号、S=落ちてくる弾、海=水）
import { Sim, KIND } from './src/sim.js'; import { dealt } from './src/hand.js'; import fs from 'fs';
const L = JSON.parse(fs.readFileSync(new URL('./layout.json', import.meta.url))), [d, ...sd] = process.argv.slice(2).map(Number), D = {}, H = {}, W = [0, 0, 0, 0]; let N = 0, dc = 0;
for (const g of sd) { const S = new Sim(L, { diff: d, human: [], sd: g * 37 + 11, wpn: dealt(g * 37 + 11, 0) }); S.P[0].pro = 1; let w = '';
  const hu = S.hurt, dp = S.downP; S.hurt = function (s, q, x, z, kb) { let b = '?', m = 1.6; for (const e of S.E) { const l = Math.hypot(e.p.x - x, e.p.z - z); if (l < m) { m = l; b = KIND[e.k].n || e.k; } } w = b + (q > 40 ? '強' : ''); const h0 = s.hp, r = hu.call(this, s, q, x, z, kb); H[w] = (H[w] || 0) + Math.max(0, h0 - s.hp); return r; };
  S.downP = function (s, wt) { if (!s.down) { N++; const k = wt ? '海' : w; D[k] = (D[k] || 0) + 1; W[S.wave]++; } return dp.call(this, s, wt); };
  let t = 0; while (!S.over && t < 420) { S.step(1 / 60, []); S.ev.length = 0; t += 1 / 60; } }
const f = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 9).map(q => q[0] + ' ' + Math.round(q[1])).join('、'); console.log(`段${d} 倒れ${N}／${sd.length}試合 回ごと${W} ｜${f(D)}\n   いたみ ${f(H)}`);
