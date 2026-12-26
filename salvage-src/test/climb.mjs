// 荒れ◯%が 何回の出港で とどき、何割 成功する所で 落ち着くか（上手さ＝成功が 半々になる荒れ。0.1秒の 計算だけ）。node climb.mjs
import { hzUp, hzDn, HZK } from './src/diff.js'; const med = a => a.sort((x, y) => x - y)[a.length >> 1];
const F = { 'いま': (p, w, l) => hzDn(p, w, l + 1) };
for (const f in F) { console.log(f); for (const sk of [60, 100, 150, 200, 250]) { const R = { 100: [], 200: [], 300: [] }, S = [], L = [], E = [], B = [];
  for (let n = 0; n < 400; n++) { let p = 22, ws = 0, l = 0, hit = {}, w = 0, ml = 0, b = 0; for (let g = 1; g <= 150; g++) {
    if (Math.random() < 1 / (1 + Math.exp((p - sk) / 25))) { ws++; l = 0; if (g > 50) w++; p = Math.min(300, p + hzUp(p, Math.random() < .6, ws) + (Math.random() < .2 ? HZK : 0)); b = Math.max(b, p); } else { ws = 0; p = Math.max(0, F[f](p, [0, 1, 1, 2, 2][Math.random() * 5 | 0], l)); l++; ml = Math.max(ml, l); } for (const k in R) if (!hit[k] && p >= k) hit[k] = g; }
    for (const k in R) R[k].push(hit[k] || 999); S.push(w); L.push(ml); E.push(p); B.push(b); }
  console.log(' 上手さ', sk, Object.entries(R).map(([k, a]) => k + '%まで ' + (med(a) > 900 ? '−' : med(a) + '回')).join('／'), '成功', med(S) + '%', '最長の連敗', med(L), '終わり', med(E) + '%', '最高', med(B) + '%'); } }
