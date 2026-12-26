// 大玉：いろいろな場所と向きで 何m 転がるか・何ひき まきこむか（群れは 5m先）
import fs from 'fs'; import { Sim } from './src/sim.js';
const L = JSON.parse(fs.readFileSync('layout.json')); let sd = 1; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const D = [], K = []; let zero = 0, n = 0;
for (let j = 0; j < 60; j++) { sd = 500 + j * 7; const S = new Sim(L, { human: [0, 1, 2, 3], wpn: [0, 0, 0, 0], sq: 5 }); S.phase = 'play'; S.pt = 1e9; S.flow = () => {}; const s = S.P[0]; s.sk = 9; s.sp = 2; for (const q of S.P) q.inv = 1e9;
  let x, z, y, a, t = 0; do { x = (Math.random() - .5) * 30; z = (Math.random() - .5) * 24; y = S.W.ground(x, z, 9); a = Math.random() * 6.283; } while (t++ < 400 && !(y > S.water + .2 && y < 4 && Math.abs(S.W.ground(x + Math.sin(a) * 5, z + Math.cos(a) * 5, y + 1) - y) < .3 && !S.W.ray(x, y + 1, z, Math.sin(a), 0, Math.cos(a), 6, { rail: 1 })));
  s.p.x = x; s.p.z = z; s.p.y = y; const E = []; for (let i = 0; i < 6; i++) { const e = S.spawn(0, 0, 0), u = (i % 3 - 1) * 1.1, d = 4.5 + (i / 3 | 0) * 1.2; e.p.x = x + Math.sin(a) * d + Math.cos(a) * u; e.p.z = z + Math.cos(a) * d - Math.sin(a) * u; e.p.y = S.W.ground(e.p.x, e.p.z, y + 1.5); e.cd = 9; E.push(e); }
  let b = 0, l = 0, w = 0; for (let i = 0; i < 400; i++) { S.step(1 / 60, [0, 1, 2, 3].map(k => ({ mx: 0, mz: 0, sp: !k && i > 1 && i < 4, at: k ? undefined : [x + Math.sin(a) * 9, y + .5, z + Math.cos(a) * 9] }))); const v = S.V.find(v => v.f === 5); if (v) { if (b) l += Math.hypot(v.x - b[0], v.z - b[1]); b = [v.x, v.z]; w = v.t; } }
  n++; D.push(l); const k = E.filter(e => e.dead || e.hp <= 0).length; K.push(k); if (!k) { zero++; console.log('0ひき', x.toFixed(1), z.toFixed(1), a.toFixed(1), '転がり', l.toFixed(1), '秒', w.toFixed(1)); } }
D.sort((a, b) => a - b); console.log('転がった長さ まん中', D[n >> 1].toFixed(1), '短い方1割', D[n / 10 | 0].toFixed(1), '平均', (K.reduce((a, b) => a + b) / n).toFixed(1) + '/6', '0ひき', zero + '/' + n);
