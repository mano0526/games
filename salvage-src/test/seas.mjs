// つづけて 出港した時の 特別な海：来なかった出港の 割合・同じ海の つづき・9種 ぜんぶ 見るまでの 出港の数：seas.mjs 段
import fs from 'fs'; import { Sim } from './src/sim.js';
const L = JSON.parse(fs.readFileSync('layout.json')), lv = +(process.argv[2] || 4); let sd = 7; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
for (const nw of [0, 1]) { const all = []; let dry = 0, dd = 0, n = 0, rep = 0, pic = 0;
  for (let j = 0; j < 40; j++) { let sl = [], sn = 0, seen = new Set(), t = 0, last = 0, pd = 0;
    while (seen.size < 9 && t < 300) { t++; n++; const S = { D: null }; Object.setPrototypeOf(S, Sim.prototype); Object.assign(S, { o: nw ? { sx: sl.slice(-+(process.env.N || 6)), sf: sn } : {}, ml: [], wi: {}, D: globalThis.D0 || (globalThis.D0 = new Sim(L, { diff: lv }).D) }); let any = 0;
      for (S.wave = 0; S.wave < 3; S.wave++) { const m = S.modW(); if (m) { any = 1; pic++; if (m === last) rep++; last = m; seen.add(m); sl = [...sl, m].slice(-6); } } sn = any ? 0 : 1; if (!any) { dry++; if (pd) dd++; } pd = !any; }
    all.push(t); }
  all.sort((a, b) => a - b); console.log(nw ? 'いま' : 'もと', '段', lv, '1つも 来ない 出港', (dry / n * 100).toFixed(0) + '%', '2回 つづけて 来ない', (dd / n * 100).toFixed(0) + '%', '1回の出港に', (pic / n).toFixed(2), '同じ海の つづき', (rep / pic * 100).toFixed(0) + '%', '9種 見るまで まん中', all[20], '長い方', all[36]); }
