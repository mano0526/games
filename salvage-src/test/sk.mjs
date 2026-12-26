// 必殺8種：同じ群れに 1回ずつ。へらした体力の合計・たおした数・塗った数を くらべる
import fs from 'fs'; import { Sim, SPN } from './src/sim.js';
const L = JSON.parse(fs.readFileSync('layout.json')); let sd = 1; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
for (let k = 0; k < 11; k++) { let hp = 0, kl = 0, n = 0, er = 0; for (let j = 0; j < 6; j++) { sd = 100 + j; const S = new Sim(L, { human: [0, 1, 2, 3], wpn: [0, 0, 0, 0], sq: 5 }); S.phase = 'play'; S.pt = 1e9; S.flow = () => {}; const s = S.P[0]; s.sk = k; s.sp = 2; for (let i = 1; i < 4; i++) S.P[i].p.x -= 500; const h0 = []; for (let i = 0; i < 9; i++) { const e = S.spawn(i < 7 ? 0 : i === 7 ? 12 : 1, s.p.x + (i % 3 - 1) * 1.6, s.p.z - 4 - (i / 3 | 0) * 1.3); e.p.y = s.p.y + .1; h0.push([e, e.hp]); }
  try { for (let i = 0; i < 480; i++) S.step(1 / 60, [{ mx: 0, mz: 0, sp: i > 1 && i < 4, at: [s.p.x, s.p.y + .6, s.p.z - 6] }, {}, {}, {}].map(q => ({ mx: 0, mz: 0, ...q }))); } catch (e) { er = e.message; }
  for (const [e, h] of h0) { hp += h - Math.max(0, e.hp); if (e.dead || e.hp <= 0) kl++; } n = s.sp; } console.log(k, SPN[k], 'けずり', Math.round(hp / 6), 'たおし', (kl / 6).toFixed(1) + '/9', 'のこり', n, er || ''); }
