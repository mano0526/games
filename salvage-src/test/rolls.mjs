// 大玉は 端末ごとに 計算する：コマの速さが ちがっても 同じ道を 転がるか（60か所。1秒 60コマと 30・144・ばらばら を くらべる）
import fs from 'fs'; import { Sim } from './src/sim.js';
const L = JSON.parse(fs.readFileSync('layout.json')), R = Math.random; let sd = 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, S = new Sim(L, { human: [0, 1, 2, 3], wpn: [0, 0, 0, 0], sq: 5 });
for (const [n, f] of [['30コマ', () => 1 / 30], ['144コマ', () => 1 / 144], ['ばらばら', () => .008 + R() * .04]]) { const D = [[], [], []]; for (let j = 0; j < 60; j++) { sd = 500 + j * 7; let x, z, y, a, t = 0; do { x = (rnd() - .5) * 30; z = (rnd() - .5) * 24; y = S.W.ground(x, z, 9); a = rnd() * 6.283; } while (t++ < 400 && !(y > S.water + .2 && y < 4));
    const run = (f, net) => { S.V.length = 0; S.whirl(0, x, y, z, 5, Math.sin(a), Math.cos(a)); const v = S.V[0], q = u => net ? Math.round(u * 1000) / 1000 : u, w = { ...v, x: q(v.x), y: q(v.y), z: q(v.z), dx: q(v.dx), dz: q(v.dz) }, P = []; for (const T of [1, 2, 3.5]) { while (w.t < T) { const d = Math.min(f(), T - w.t + 1e-6); w.t += d; S.roll5(w, d); } P.push([w.x, w.z]); } return P; };
    const A = run(() => 1 / 60), B = run(f, 1); A.forEach((p, i) => D[i].push(Math.hypot(p[0] - B[i][0], p[1] - B[i][1]))); }
  console.log(n, D.map((d, i) => [1, 2, 3.5][i] + '秒後 1mより ずれ ' + d.filter(v => v > 1).length + '/60（最大 ' + Math.max(...d).toFixed(1) + 'm）').join('　')); }
