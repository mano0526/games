// 手すり・金網：泳いでいれば すりぬけ、歩きなら 止まるか（全部の手すりを 両がわから）。node rail.mjs
import fs from 'fs'; import { Sim } from './src/sim.js';
const L = JSON.parse(fs.readFileSync('layout.json')); const R = { 泳ぐ: 0, 歩く: 0 }, bad = []; let n = 0;
for (const [x0, z0, x1, z1, y] of L.rails) for (const sd of [-1, 1]) { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * sd, nz = (x1 - x0) / l * sd, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; n++;
  for (const k in R) { const S = new Sim(L, { human: [0, 1, 2, 3], wpn: [0, 0, 0, 0], sq: 5 }); S.phase = 'play'; S.pt = 1e9; S.flow = () => {}; const s = S.P[0]; s.p.x = mx + nx * .7; s.p.z = mz + nz * .7; s.p.y = y + .05; s.ground = true; let ok = 0; if (S.W.ground(s.p.x, s.p.z, y + .4) < y - .3) { continue; }
    for (let i = 0; i < 40; i++) { S.step(1 / 60, [0, 1, 2, 3].map(j => ({ mx: j ? 0 : -nx, mz: j ? 0 : -nz, swim: !j && k === '泳ぐ' }))); if ((s.p.x - mx) * nx + (s.p.z - mz) * nz < -.3) { ok = 1; break; } } if (ok) R[k]++; else if (k === '泳ぐ') bad.push([mx, mz, sd]); } }
console.log('手すり×両がわ', n, 'すりぬけた 泳ぐ', R.泳ぐ, '歩く', R.歩く, '（段の外から 始める所は とばす）', JSON.stringify(bad));
