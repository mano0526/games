/* みててね。 — ドット絵にする処理（色数制限）と、背景・お出かけ先・一枚絵 */
(function () {
'use strict';
const { fs, P, clipIn, mir, ell, jelly, star, heart } = Girl; const TAU = Math.PI * 2;
/* ---- 色数制限（昔のパソコンの絵のような見た目） ---- */
const COLS = ('#120c22 #2a1b3d #241e3c #1c142c #332d52 #4a4470 #6d6a9c #8d86bd #43305f #2f2148 #6a4f8c #8f6bc0 #a4e4dc #6cbcc6 #3d7f97 #e9fff6 #ffb4cf #d989c0 #ffe6d6 #f3b7ae #d98a95 ' +
  '#ffffff #fff3a6 #ff6f8f #c93c6c #8c2447 #5b2350 #ff8d7c #ffd98f #cdf3ee #fff3ea #c9b9dd #b9aecb #8d80ab #655a86 #ff3d5e #bfe9ff #6fb3dd #0f2c44 #1b4a63 #22707c #59a58f #b7d97a #e7b24c #9a5a4a #5c3340 #e8dcc8 #b39b8e #ffcfa0 #f58c5c #7d2743 #ff8d9c #f7e6e6 #96b6b8 #abd0d2 #3a2b52 #7c6a98').split(' ').map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const LUT = new Uint8Array(32768); let lutOK = false;
function mkLut() { for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8.2, g = (i >> 5 & 31) * 8.2, b = (i & 31) * 8.2; let m = 1e9, k = 0; for (let j = 0; j < COLS.length; j++) { const c = COLS[j], dr = r - c[0], dg = g - c[1], db = b - c[2], d = dr * dr * 3 + dg * dg * 4 + db * db * 2; if (d < m) { m = d; k = j; } } LUT[i] = k; } lutOK = true; }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - .47));
function quant(c, w, h, dith) {
  if (!lutOK) mkLut(); const im = c.getImageData(0, 0, w, h), d = im.data; dith = dith || 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
    const b = dith ? BAY[(y & 3) * 4 + (x & 3)] * dith : 0;
    const r = Math.max(0, Math.min(255, d[i] + b)), g = Math.max(0, Math.min(255, d[i + 1] + b)), l = Math.max(0, Math.min(255, d[i + 2] + b));
    const q = COLS[LUT[(r >> 3) << 10 | (g >> 3) << 5 | l >> 3]]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
}
const bgc = new Map();
/* 背景は一度だけ作って使い回す */
function bg(name, w, h, dith) { const k = name + w + 'x' + h; let v = bgc.get(k); if (!v) { v = document.createElement('canvas'); v.width = w; v.height = h; const c = v.getContext('2d', { willReadFrequently: true }); c.save(); c.scale(w / 240, h / 200 > w / 240 ? w / 240 : w / 240); c.lineJoin = c.lineCap = 'round'; (BG[name] || BG.room)(c, 240, h / (w / 240)); c.restore(); if (dith !== -1) quant(c, w, h, dith === undefined ? 26 : dith); bgc.set(k, v); if (bgc.size > 40) bgc.delete(bgc.keys().next().value); } return v; }

const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const G = (c, h, a) => { const g = c.createLinearGradient(0, 0, 0, h); a.forEach((v, i) => g.addColorStop(i / (a.length - 1), v)); return g; };
const I = '#2a1b3d';
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function bubbles(c, w, h, n, col, seed) { const r = rnd(seed || 7); for (let i = 0; i < n; i++) { const q = 1 + r() * 4; ell(c, r() * w, r() * h, q, q, null, col, 1); } }
function shelf(c, x, y, w) { R(c, x, y, w, 4, '#9a5a4a'); R(c, x, y + 4, w, 2, '#5c3340'); }
function books(c, x, y, n, seed) { const r = rnd(seed), C = ['#ff6f8f', '#3d7f97', '#e7b24c', '#8f6bc0', '#e8dcc8', '#22707c']; for (let i = 0; i < n; i++) { const h = 12 + r() * 9, w = 3 + r() * 4; R(c, x, y - h, w, h, C[r() * 6 | 0]); R(c, x + w - 1, y - h, 1, h, 'rgba(20,10,40,.35)'); R(c, x + 1, y - h + 3, w - 2, 1, 'rgba(255,255,255,.6)'); x += w + .6; } }
function win(c, x, y, w, h, sky, night) { R(c, x - 3, y - 3, w + 6, h + 6, '#e8dcc8'); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.fillStyle = G(c, h, sky); c.fillRect(0, 0, w, h); const r = rnd(31); for (let i = 0; i < 9; i++) { const bw = 6 + r() * 8, bh = 10 + r() * 24; const bx = i * w / 8 - 5; R(c, bx, h - bh, bw, bh, night ? '#241e3c' : '#8d80ab'); for (let a = 0; a < 8; a++) if (r() < (night ? .5 : .2)) R(c, bx + 1 + (r() * 3 | 0) * 2, h - bh + 2 + (r() * 6 | 0) * 3, 1, 1, '#fff3a6'); } if (night) { ell(c, w * .72, h * .24, 5, 5, '#fff3a6'); ell(c, w * .72 + 2.4, h * .24 - 1, 4.4, 4.4, sky[0]); } c.restore(); R(c, x + w / 2 - 1, y, 2, h, '#e8dcc8'); R(c, x - 5, y + h + 3, w + 10, 3, '#b39b8e'); }
function room(c, w, h, sky, night, wall, mess) {
  R(c, 0, 0, w, h, wall[0]); for (let x = 0; x < w; x += 12) R(c, x, 0, 5, h, wall[1]);
  win(c, 18, 22, 52, 58, sky, night);
  // カーテン
  for (const [a, b] of [[8, 1], [80, -1]]) { const d = `M${a} 14 L${a + 16 * b} 14 Q${a + 9 * b} 50 ${a + 14 * b} 92 L${a - 4 * b} 92Z`; fs(c, d, '#d989c0', I, 1.2); fs(c, `M${a + 5 * b} 16 L${a + 4 * b} 90 M${a + 10 * b} 16 L${a + 7 * b} 90`, null, '#8f6bc0', 1); }
  R(c, 2, 11, 84, 3, '#5c3340');
  shelf(c, 164, 46, 68); books(c, 166, 46, 7, 5); jelly(c, 218, 34, .62, 1, {}); shelf(c, 164, 84, 68); books(c, 200, 84, 6, 11);
  R(c, 168, 66, 22, 18, '#43305f'); R(c, 170, 68, 18, 12, night ? '#a4e4dc' : '#3d7f97'); R(c, 172, 82, 14, 2, '#2a1b3d');
  // ポスター
  c.save(); c.translate(108, 14); c.rotate(-.03); R(c, 0, 0, 34, 44, '#fff3ea'); R(c, 2, 2, 30, 34, '#1b4a63'); jelly(c, 17, 16, .8, 2, { col: '#cdf3ee', sh: '#6cbcc6' }); R(c, 5, 39, 20, 2, '#ff6f8f'); c.restore();
  // ベッド
  fs(c, `M150 ${h - 60} Q190 ${h - 72} 244 ${h - 62} L244 ${h} L140 ${h}Z`, '#a4e4dc', I, 1.4); fs(c, `M178 ${h - 66} Q202 ${h - 86} 236 ${h - 68} Q238 ${h - 54} 206 ${h - 54} Q180 ${h - 54} 178 ${h - 66}Z`, '#fff3ea', I, 1.4);
  for (let i = 0; i < 9; i++) ell(c, 156 + i * 11, h - 34 + (i % 2) * 14, 2.4, 2.4, '#6cbcc6');
  // 机
  R(c, 0, h - 46, 74, 5, '#b39b8e'); R(c, 0, h - 41, 74, 46, '#5c3340'); R(c, 8, h - 80, 40, 30, '#2a1b3d'); R(c, 11, h - 77, 34, 24, night ? '#cdf3ee' : '#6cbcc6'); R(c, 13, h - 74, 20, 2, '#ff6f8f'); R(c, 13, h - 70, 26, 1, '#3d7f97'); R(c, 13, h - 67, 22, 1, '#3d7f97'); R(c, 24, h - 50, 8, 4, '#2a1b3d');
  if (mess) { const r = rnd(9); for (let i = 0; i < 9; i++) { const x = 50 + r() * 100, y = h - 12 + r() * 8 - 8; c.save(); c.translate(x, y); c.rotate(r() * 3); if (i % 3) { R(c, -4, -6, 8, 12, i % 2 ? '#e8dcc8' : '#ff8d9c'); R(c, -4, -2, 8, 3, '#c93c6c'); } else { ell(c, 0, 0, 7, 5, '#fff3ea', I, 1); } c.restore(); } }
}
const BG = {
  room(c, w, h) { room(c, w, h, ['#6fb3dd', '#cdf3ee', '#fff3ea'], 0, ['#c9b9dd', '#b9aecb'], 0); },
  roomEve(c, w, h) { room(c, w, h, ['#8f6bc0', '#ff8d7c', '#ffd98f'], 0, ['#d989c0', '#c9b9dd'], 0); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,140,90,.42)'); g.addColorStop(1, 'rgba(90,40,110,.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  roomNight(c, w, h) { room(c, w, h, ['#120c22', '#332d52', '#43305f'], 1, ['#43305f', '#3a2b52'], 1); c.fillStyle = 'rgba(18,12,44,.38)'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(28, h - 62, 4, 28, h - 62, 120); g.addColorStop(0, 'rgba(164,228,220,.6)'); g.addColorStop(1, 'rgba(164,228,220,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  /* 配信用の背景：水そう */
  stage(c, w, h) { c.fillStyle = G(c, h, ['#6cbcc6', '#3d7f97', '#43305f']); c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(233,255,246,.16)'; c.beginPath(); const x = i * 46 - 10; c.moveTo(x, 0); c.lineTo(x + 18, 0); c.lineTo(x - 20, h); c.lineTo(x - 60, h); c.fill(); }
    fs(c, `M0 ${h - 34} Q30 ${h - 50} 66 ${h - 36} T140 ${h - 40} T244 ${h - 38} L244 ${h} L0 ${h}Z`, '#d989c0'); fs(c, `M0 ${h - 22} Q50 ${h - 34} 110 ${h - 20} T244 ${h - 24} L244 ${h} L0 ${h}Z`, '#8f6bc0');
    for (const [x, q, col] of [[16, 1, '#ff6f8f'], [30, .7, '#ffb4cf'], [212, 1.1, '#ff8d7c'], [230, .7, '#ff6f8f']]) { c.save(); c.translate(x, h - 24); c.scale(q, q); fs(c, 'M0 0 Q-3 -20 -10 -30 M0 0 Q0 -24 2 -42 M0 0 Q6 -18 12 -26 M-4 -20 Q-14 -22 -16 -30 M2 -24 Q10 -32 9 -40', null, I, 6); fs(c, 'M0 0 Q-3 -20 -10 -30 M0 0 Q0 -24 2 -42 M0 0 Q6 -18 12 -26 M-4 -20 Q-14 -22 -16 -30 M2 -24 Q10 -32 9 -40', null, col, 3.8); c.restore(); }
    bubbles(c, w, h, 26, '#cdf3ee', 5); jelly(c, 206, 38, .9, 1, { col: '#cdf3ee', sh: '#6cbcc6' }); jelly(c, 34, 60, .7, 2, { col: '#fff3a6', sh: '#ffd98f' }); jelly(c, 222, 96, .5, 3, {}); 
    c.strokeStyle = '#e9fff6'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6); c.strokeStyle = '#2a1b3d'; c.lineWidth = 1; c.strokeRect(5.5, 5.5, w - 11, h - 11); },
  stagePink(c, w, h) { R(c, 0, 0, w, h, '#ffb4cf'); for (let y = 0; y < h; y += 20) for (let x = (y / 20 % 2) * 10; x < w; x += 20) { c.fillStyle = '#ff8d9c'; heart(c, x, y, 3.4); c.fill(); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.fillStyle = 'rgba(255,243,234,.4)'; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos(a) * 300, h / 2 + Math.sin(a) * 300); c.lineTo(w / 2 + Math.cos(a + .2) * 300, h / 2 + Math.sin(a + .2) * 300); c.fill(); } },
  stageDark(c, w, h) { c.fillStyle = G(c, h, ['#120c22', '#2f2148', '#5b2350']); c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { fs(c, `M${20 + i * 50} 0 L${16 + i * 52} ${h}`, null, 'rgba(255,61,94,.16)', 8); } const r = rnd(12); for (let i = 0; i < 20; i++) { const x = r() * w, y = r() * h * .8, q = 3 + r() * 7; ell(c, x, y, q * 1.5, q * .8, '#f7e6e6', I, 1); ell(c, x, y, q * .55, q * .7, '#c93c6c'); ell(c, x, y, q * .25, q * .4, '#120c22'); } },
  stageGame(c, w, h) { R(c, 0, 0, w, h, '#241e3c'); for (let i = 0; i < 12; i++) R(c, 0, h * .6 + i * i * 1.2, w, 1, '#8f6bc0'); for (let i = -10; i < 11; i++) fs(c, `M${w / 2 + i * 10} ${h * .6} L${w / 2 + i * 60} ${h}`, null, '#8f6bc0', 1); ell(c, w / 2, h * .5, 62, 62, '#ff8d7c'); for (let i = 0; i < 7; i++) R(c, 0, h * .4 + i * 9, w, 1 + i * .7, '#241e3c'); const r = rnd(3); for (let i = 0; i < 40; i++) R(c, r() * w | 0, r() * h * .5 | 0, 1, 1, '#fff'); [['#a4e4dc', 14, 26], ['#ff6f8f', 200, 40], ['#fff3a6', 26, 100], ['#a4e4dc', 214, 110]].forEach(([k, x, y]) => { for (const [a, b] of [[0, 0], [1, 0], [2, 0], [1, 1]]) { R(c, x + a * 8, y + b * 8, 7.4, 7.4, k); R(c, x + a * 8, y + b * 8 + 5, 7.4, 2.4, 'rgba(20,10,40,.4)'); } }); },
  /* お出かけ先 */
  aqua(c, w, h) { R(c, 0, 0, w, h, '#120c22'); c.save(); c.beginPath(); c.roundRect(10, 10, w - 20, h - 60, 6); c.clip(); c.fillStyle = G(c, h, ['#22707c', '#1b4a63', '#0f2c44']); c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(205,243,238,.13)'; c.beginPath(); c.moveTo(i * 60, 0); c.lineTo(i * 60 + 22, 0); c.lineTo(i * 60 - 10, h); c.lineTo(i * 60 - 60, h); c.fill(); } [[40, 40, 1.4], [92, 80, .8], [150, 34, 1], [196, 76, 1.6], [120, 112, .6], [64, 116, .9]].forEach(([x, y, s], i) => jelly(c, x, y, s, i, { col: i % 2 ? '#cdf3ee' : '#ffb4cf', sh: i % 2 ? '#6cbcc6' : '#d989c0' })); bubbles(c, w, h, 22, '#6cbcc6', 3); c.restore(); c.strokeStyle = '#655a86'; c.lineWidth = 3; c.beginPath(); c.roundRect(10, 10, w - 20, h - 60, 6); c.stroke(); R(c, 0, h - 40, w, 40, '#1c142c'); for (let i = 0; i < 9; i++) R(c, 20 + i * 24, h - 34 + i % 3 * 8, 16, 1, '#1b4a63'); },
  sea(c, w, h) { c.fillStyle = G(c, h * .55, ['#8f6bc0', '#d989c0', '#ff8d7c', '#ffd98f']); c.fillRect(0, 0, w, h * .55); ell(c, 160, h * .5, 22, 22, '#fff3a6'); R(c, 0, h * .55, w, h, '#3d7f97'); const r = rnd(8); for (let i = 0; i < 60; i++) { const y = h * .56 + r() * h * .26; R(c, r() * w, y, 6 + r() * 22, 1, r() < .4 ? '#ffd98f' : '#6cbcc6'); } for (let i = 0; i < 9; i++) R(c, 142 + r() * 14, h * .57 + i * 5, 26 - i, 2, '#fff3a6'); fs(c, `M0 ${h * .84} Q60 ${h * .8} 120 ${h * .85} T244 ${h * .82} L244 ${h} L0 ${h}Z`, '#e7b24c'); fs(c, `M0 ${h * .84} Q60 ${h * .8} 120 ${h * .85} T244 ${h * .82}`, null, '#fff3ea', 3); fs(c, 'M30 40 Q36 34 40 40 Q44 34 50 40 M72 26 Q76 22 79 26 Q82 22 86 26', null, I, 1.4); R(c, 0, h * .5, 60, h * .05, '#655a86'); R(c, 48, h * .38, 6, h * .14, '#fff3ea'); R(c, 47, h * .36, 8, 5, '#ff3d5e'); },
  conbini(c, w, h) { R(c, 0, 0, w, h, '#120c22'); const r = rnd(4); for (let i = 0; i < 30; i++) R(c, r() * w | 0, r() * 60 | 0, 1, 1, '#8d86bd'); R(c, 16, 46, 208, 118, '#e8dcc8'); R(c, 16, 46, 208, 8, '#ff6f8f'); R(c, 16, 54, 208, 8, '#fff3ea'); R(c, 16, 62, 208, 7, '#22707c'); c.save(); jelly(c, 120, 55, .5, 1); c.restore(); R(c, 24, 74, 78, 84, '#cdf3ee'); R(c, 138, 74, 78, 84, '#cdf3ee'); R(c, 106, 74, 28, 90, '#abd0d2'); R(c, 119, 74, 2, 90, '#3d7f97'); for (const X of [26, 140]) for (let y = 0; y < 4; y++) { R(c, X, 94 + y * 18, 74, 2, '#655a86'); for (let i = 0; i < 11; i++) { R(c, X + 1 + i * 6.7, 85 + y * 18 + r() * 2, 5, 9, ['#ff6f8f', '#e7b24c', '#b7d97a', '#8f6bc0', '#6fb3dd'][r() * 5 | 0]); } } R(c, 0, 164, w, h, '#43305f'); c.fillStyle = 'rgba(205,243,238,.35)'; c.beginPath(); c.moveTo(24, 164); c.lineTo(216, 164); c.lineTo(236, h); c.lineTo(4, h); c.fill(); R(c, 226, 40, 3, 130, '#655a86'); },
  arcade(c, w, h) { R(c, 0, 0, w, h, '#2f2148'); for (let i = 0; i < 7; i++) { R(c, i * 38, 0, 3, 14, '#fff3a6'); R(c, i * 38 - 6, 14, 15, 4, ['#ff6f8f', '#a4e4dc', '#fff3a6'][i % 3]); } [[8, '#ff6f8f'], [60, '#3d7f97'], [168, '#8f6bc0']].forEach(([x, k], i) => { R(c, x, 34, 46, 126, k); R(c, x + 3, 38, 40, 8, '#fff3a6'); R(c, x + 4, 52, 38, 44, '#120c22'); const r = rnd(x + 3); if (i < 2) for (let q = 0; q < 14; q++) R(c, x + 6 + (r() * 8 | 0) * 4, 54 + (r() * 10 | 0) * 4, 4, 4, ['#a4e4dc', '#ff6f8f', '#fff3a6'][q % 3]); R(c, x, 102, 46, 8, '#e8dcc8'); ell(c, x + 12, 102, 3, 3, '#ff3d5e'); ell(c, x + 28, 104, 2, 2, '#fff3a6'); ell(c, x + 35, 104, 2, 2, '#a4e4dc'); });
    R(c, 112, 40, 52, 120, '#ffb4cf'); R(c, 115, 50, 46, 66, '#cdf3ee'); jelly(c, 126, 100, .8, 1); jelly(c, 146, 104, .7, 2, { col: '#fff3a6', sh: '#ffd98f' }); jelly(c, 138, 92, .6, 3, { col: '#cdf3ee', sh: '#6cbcc6' }); R(c, 136, 50, 2, 20, '#655a86'); fs(c, 'M130 76 L133 70 L141 70 L144 76', null, '#655a86', 2); jelly(c, 191, 74, 1, 1, { eyes: 'x' }); R(c, 0, 160, w, h, '#1c142c'); for (let x = 0; x < w; x += 16) for (let y = 160; y < h; y += 8) if ((x / 16 + y / 8) % 2 < 1) R(c, x, y, 16, 8, '#43305f'); },
  cafe(c, w, h) { R(c, 0, 0, w, h, '#ffcfa0'); R(c, 0, 0, w, 20, '#9a5a4a'); for (let i = 0; i < 8; i++) fs(c, `M${i * 32} 20 L${i * 32 + 32} 20 L${i * 32 + 32} 32 Q${i * 32 + 16} 42 ${i * 32} 32Z`, i % 2 ? '#fff3ea' : '#ff8d9c', I, 1); win(c, 20, 54, 80, 66, ['#bfe9ff', '#fff3ea'], 0); R(c, 130, 56, 84, 50, '#5c3340'); fs(c, 'M138 66 L172 66 M138 74 L190 74 M138 82 L180 82 M138 92 L164 92', null, '#fff3ea', 1.6); jelly(c, 200, 88, .7, 1, { col: '#fff3ea', sh: '#c9b9dd', ink: '#fff3ea' }); R(c, 0, h - 56, w, 8, '#9a5a4a'); R(c, 0, h - 48, w, 48, '#5c3340'); fs(c, `M20 ${h - 60} L52 ${h - 60} L46 ${h - 92} L26 ${h - 92}Z`, '#bfe9ff', I, 1.4); ell(c, 36, h - 94, 11, 8, '#fff3ea', I, 1.4); ell(c, 34, h - 101, 3, 3, '#ff3d5e', I, 1); fs(c, `M190 ${h - 58} L226 ${h - 58} L222 ${h - 74} L194 ${h - 74}Z`, '#fff3ea', I, 1.3); R(c, 194, h - 78, 28, 5, '#ff6f8f'); },
  station(c, w, h) { c.fillStyle = G(c, h, ['#43305f', '#8f6bc0', '#ff8d7c']); c.fillRect(0, 0, w, h); const r = rnd(22); for (let i = 0; i < 9; i++) { const x = i * 28 - 6, H = 60 + r() * 80; R(c, x, h - 40 - H, 26, H, i % 2 ? '#332d52' : '#241e3c'); for (let a = 0; a < 26; a++) if (r() < .5) R(c, x + 3 + (r() * 5 | 0) * 4, h - 36 - H + (r() * H / 7 | 0) * 6, 2, 3, '#ffd98f'); } R(c, 70, 26, 100, 58, '#120c22'); R(c, 73, 29, 94, 52, '#a4e4dc'); jelly(c, 98, 54, 1.4, 1); R(c, 122, 40, 38, 5, '#ff6f8f'); R(c, 122, 50, 30, 3, '#3d7f97'); R(c, 122, 57, 34, 3, '#3d7f97'); R(c, 0, h - 40, w, 40, '#2a1b3d'); for (let i = 0; i < 6; i++) R(c, i * 44, h - 24, 26, 6, '#e8dcc8'); for (let i = 0; i < 16; i++) { const x = r() * w, y = h - 34 + r() * 20, s = .8 + (y - h + 40) / 40; ell(c, x, y - 14 * s, 4 * s, 4.4 * s, '#120c22'); fs(c, `M${x - 6 * s} ${y + 6} Q${x} ${y - 16 * s} ${x + 6 * s} ${y + 6}Z`, '#120c22'); R(c, x - 1, y - 14 * s, 2, 1, '#a4e4dc'); } },
  shrine(c, w, h) { c.fillStyle = G(c, h, ['#0f2c44', '#332d52', '#8f6bc0']); c.fillRect(0, 0, w, h); const r = rnd(6); for (let i = 0; i < 50; i++) R(c, r() * w | 0, r() * 90 | 0, 1, 1, '#fff'); for (let i = 0; i < 14; i++) { const x = r() * w, s = 20 + r() * 40; ell(c, x < 120 ? x * .5 : 120 + x * .5, h - 50 - s * .3, s, s, i % 2 ? '#1b4a63' : '#0f2c44'); } R(c, 0, h - 34, w, 34, '#43305f'); R(c, 100, h - 34, 40, 34, '#8d80ab'); const K = '#c93c6c'; R(c, 70, 66, 9, h - 96, K); R(c, 161, 66, 9, h - 96, K); fs(c, 'M50 58 Q120 70 190 58 L186 46 Q120 58 54 46Z', K, I, 1.6); R(c, 62, 80, 116, 8, K); R(c, 113, 66, 14, 16, '#120c22'); for (const x of [40, 200]) { R(c, x - 5, h - 70, 10, 36, '#96b6b8'); R(c, x - 9, h - 78, 18, 12, '#fff3a6'); fs(c, `M${x - 13} ${h - 78} L${x} ${h - 90} L${x + 13} ${h - 78}Z`, '#96b6b8', I, 1); } },
  home2(c, w, h) { room(c, w, h, ['#8f6bc0', '#ff8d7c'], 0, ['#e8dcc8', '#fff3ea'], 0); },
  black(c, w, h) { R(c, 0, 0, w, h, '#120c22'); },
};

/* 絵の画面。背景と人物を なめらかな線で描く（倍率 K）。毎秒15回だけ描き直す */
const K = Math.min(3, Math.max(2, Math.ceil((window.devicePixelRatio || 1) * 1.4)));
class Pix {
  constructor(el, w, h) { this.el = el; el.width = w * K; el.height = h * K; el.style.imageRendering = 'auto'; this.w = w; this.h = h; this.c = el.getContext('2d'); this.last = -9; this.o = { bg: 'room', girl: null, fx: null }; }
  draw(t, force) {
    if (!force && t - this.last < 1 / 15 && t >= this.last) return; this.last = t; const { c, w, h, o } = this; c.setTransform(K, 0, 0, K, 0, 0);
    c.drawImage(bg(o.bg, w * K, h * K, -1), 0, 0, w, h);
    if (o.back) o.back(c, w, h, t);
    if (o.girl) { const s = o.scale || h / 200; c.save(); c.translate(w * (o.x === undefined ? .5 : o.x) + (o.sx || 0), h * (o.y === undefined ? .62 : o.y) + (o.sy || 0)); c.scale(s, s); Girl.draw(c, Object.assign({ t }, o.girl)); c.restore(); }
    if (o.fx) { c.save(); o.fx(c, w, h, t); c.restore(); }
  }
}
window.Scene = { quant, bg, BG, Pix, R, bubbles, rnd, G };
})();
