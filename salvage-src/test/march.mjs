// 大行進：成功・倒した数・据え砲で うった数・外した数。march.mjs 段 試合数 [idle]
import fs from 'fs'; import { Sim } from './src/sim.js'; const [d, n, md] = [+(process.argv[2] || 4), +(process.argv[3] || 4), process.argv[4]];
const L = JSON.parse(fs.readFileSync(new URL('./layout.json', import.meta.url)));
for (const sea of [0, 9]) { let ok = 0, dn = 0, sh = 0, gk = 0, k12 = 0, up = 0, tot = 0, mx = 0, got = [], bad = 0; const T0 = Date.now(); let N = 0;
  for (let g = 0; g < n && Date.now() - T0 < 50000; g++) { N++; const w = g % 3, S = new Sim(L, { diff: d, human: md === 'idle' ? [0] : [], sd: g * 37 + 11, start: w, sea }); let t = 0; const own = new Set();
    while (!S.over && S.wave === w && !(S.phase === 'rest') && t < 140) { S.step(1 / 60, []); t += 1 / 60; for (const e of S.ev) { if (e[0] === 'down') dn++; if (e[0] === 'toss' && e[4] > 3) sh++; if (e[0] === 'kill') { tot++; if (e[1].k === 12) k12++; } } S.ev.length = 0; if (S.P.some(p => p.gn >= 0)) up += 1 / 60; mx = Math.max(mx, S.E.filter(e => e.k === 12).length); for (const p of S.P) if (!isFinite(p.p.x + p.p.y + p.p.z)) bad++; }
    if (!S.over || S.over.ok) ok++; got.push(S.got + '/' + S.need); }
  console.log(sea ? '大行進' : 'ふつう', '段', d, '成功', ok + '/' + N, '納めた', got.join(' '), '倒れた', dn, '倒した', tot, 'オモリ', k12, '同時に', mx, '砲', sh + '発', up.toFixed(0) + '秒', '値の壊れ', bad); }
