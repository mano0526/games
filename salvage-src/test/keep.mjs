// はじめての人の 1回目：仲間が 玉を のこすか。立ったままでも まにあうか：keep.mjs 段 試合数
import fs from 'fs'; import { Sim } from './src/sim.js'; import { think } from './src/com.js';
const L = JSON.parse(fs.readFileSync('layout.json')), lv = +(process.argv[2] || 2), N = +(process.argv[3] || 4); let sd = 1; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
for (const kind of ['下手に 動く', '立ったまま']) for (const f of [0, 1]) { let me = 0, got = 0, ok = 0, t1 = [];
  for (let j = 0; j < N; j++) { sd = 70 + j * 31; const S = new Sim(L, { human: [0], wpn: [0, 4, 2, 3], diff: lv, sq: 5 + j }); S.me = 0; S.fst = !!f; const Q = []; let first = 0; S.P[0].put = 0;
    for (let i = 0; i < 30 * 100 && S.wave === 0 && S.phase !== 'clr' && S.phase !== 'end'; i++) { let I = { mx: 0, mz: 0 }; if (kind[0] === '下') { const r = think(S, S.P[0], 1 / 30) || {}; r.put = 1; if (S.t % 4 < 1) r.fire = false; Q.push(r); I = Q.length > 11 ? Q.shift() : I; } S.step(1 / 30, [I]); if (!first && S.score[0].d) first = S.t; }
    me += S.score[0].d; const R = S.res[0] || { got: S.got, need: S.need }; got += R.got; ok += R.got >= R.need; if (first) t1.push(first.toFixed(0)); }
  console.log(kind, f ? 'のこす' : 'いままで', '自分が 納めた', (me / N).toFixed(1), '全部で', (got / N).toFixed(1), 'こえた', ok + '/' + N, 'はじめて 納めた秒', t1.join()); }
