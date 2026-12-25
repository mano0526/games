// 塗りの広がり：床の 何割が 味方の色／敵の色か。node cov.mjs 段 試合数 → 回ごとに 15・45・75秒の 平均
import fs from 'fs'; import { Sim } from './src/sim.js'; import { dealt } from './src/hand.js';
const L = JSON.parse(fs.readFileSync('layout.json')), [d = 4, N = 4] = process.argv.slice(2).map(Number), A = {};
for (let g = 0; g < N; g++) { const sd = 77 + g * 13; const s = new Sim(L, { diff: d, human: [], wpn: dealt(sd, 0), sd, start: g % 3, sea: 0 }), P = s.paint; let w = s.wave, sm = 0;
  while (s.phase !== 'end' && s.wave === w) { s.step(1 / 30, []); s.ev.length = 0; if (s.phase === 'play') { const t = s.wi.time - s.pt; for (const T of [15, 45, 75]) if (sm < T && t >= T) { sm = T; let a = 0, b = 0, n = 0; for (let i = 0; i < P.n; i++) if (P.N[i * 3 + 1] > .5 && P.P[i * 3 + 1] > s.water) { n++; if (P.T[i] === 1) a++; if (P.T[i] === 2) b++; } (A[w + '-' + T] ||= []).push([a / n * 100, b / n * 100]); } } } }
for (const k of Object.keys(A).sort()) console.log(k, 'みかた', (A[k].reduce((q, v) => q + v[0], 0) / A[k].length).toFixed(0) + '%', '敵', (A[k].reduce((q, v) => q + v[1], 0) / A[k].length).toFixed(0) + '%');
