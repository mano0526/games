/* みててね。 — 主人公「みるる／しずく」の絵（描き直し版）
   きまり：クリーンな2Dアニメ調・大きな目・短い顔・細い色つきの線・柔らかい陰影。
   ・顔は少しだけ左を向く（左右非対称）。両目の光と視線は同じ向き。
   ・表情が変わっても、輪郭・目の位置・大きさは変えない（目・まゆ・口の「形」だけ変える）。
   ・髪は毛束を1本ずつ重ねる。つやは三日月型。 手は指を1本ずつ組み立てる。
   外から見た座標：首の付け根が (0,0)、頭のてっぺんが y=-110 あたり。中では2倍の大きさ（目の高さが y=0）で描く。 */
(function () {
'use strict';
const TAU = Math.PI * 2, INK = '#2a1b3d';
const PAL = {
  stream: { a:'#e6fbf6', b:'#a9e6e0', c:'#76c3cc', line:'#3c7288', gl:'#ffffff', u1:'#ffd9e6', u2:'#f7a8c8', u3:'#b58ad6', ul:'#a8588c' },
  home:   { a:'#7f7aa8', b:'#5b5686', c:'#403b66', line:'#29233f', gl:'#b9b4e0', u1:'#6a6596', u2:'#55507f', u3:'#86cfcb', ul:'#332d50' },
};
const SK = { a:'#fff3ea', b:'#ffe3d6', s:'#f8c9bd', d:'#e59a96', line:'#b8646c' };
const cache = new Map();
function P(d) { let p = cache.get(d); if (!p) { p = new Path2D(d); if (cache.size < 1500) cache.set(d, p); } return p; }
function fs(c, d, f, s, w) { const p = typeof d === 'string' ? P(d) : d; if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = w || 1.5; c.stroke(p); } }
function clipIn(c, d, fn) { c.save(); c.clip(typeof d === 'string' ? P(d) : d); fn(); c.restore(); }
function mir(c, fn) { fn(1); c.save(); c.scale(-1, 1); fn(-1); c.restore(); }
function ell(c, x, y, rx, ry, f, s, w, rot) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w || 1.4; c.stroke(); } }
function lin(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((v, i) => g.addColorStop(i / (st.length - 1), v)); return g; }
function soft(c, x, y, rx, ry, col, a) { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.globalAlpha *= a === undefined ? 1 : a; c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }

/* 毛束：根元(x0,y0)→毛先(x1,y1)。w=太さ、b=ふくらむ向き。先は細くとがる */
function lockPath(x0, y0, x1, y1, w, b, w0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, a = w0 === undefined ? w * .5 : w0, p = new Path2D(), at = (k, o) => [x0 + dx * k + nx * o, y0 + dy * k + ny * o];
  const A = at(0, a), B = at(.42, w * .62 + b), C = at(.8, w * .42 + b * .7), D = [x1, y1], E = at(.76, -w * .3 + b * .72), F = at(.4, -w * .52 + b), Z = at(0, -a);
  p.moveTo(A[0], A[1]); p.bezierCurveTo(B[0], B[1], C[0], C[1], D[0], D[1]); p.bezierCurveTo(E[0], E[1], F[0], F[1], Z[0], Z[1]); p.closePath(); return p;
}
function lock(c, x0, y0, x1, y1, w, b, col, line, w0, lw) { const p = lockPath(x0, y0, x1, y1, w, b, w0); c.fillStyle = col; c.fill(p); c.strokeStyle = line; c.lineWidth = lw || 1.5; c.stroke(p); return p; }
/* 三日月のつや */
function moon(c, x, y, r, rot, col, a, th) { c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= a; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * .62, r, 0); c.quadraticCurveTo(0, -r * .62 + r * (th || .5), -r, 0); c.fillStyle = col; c.fill(); c.restore(); }
/* 長い毛（くらげの触手）。ゆっくりゆれる */
function tail(c, x, y, len, w, bend, ph, t, P0) {
  const n = 10, L = [], Q = []; for (let i = 0; i <= n; i++) { const k = i / n, a = Math.sin(t * 1.1 + ph + k * 2.6) * k * 7 + bend * k * k + Math.sin(ph * 2 + k * 5) * 6 * k, ww = w * (k < .15 ? .8 + k * 1.3 : 1) * (1 - Math.pow(k, 1.7) * .96); L.push([x + a - ww / 2, y + len * k]); Q.push([x + a + ww / 2, y + len * k]); }
  const p = new Path2D(); p.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= n; i++) p.quadraticCurveTo(L[i - 1][0], L[i - 1][1], (L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2); p.lineTo((L[n][0] + Q[n][0]) / 2, y + len + 5); for (let i = n; i > 0; i--) p.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i - 1][0]) / 2, (Q[i][1] + Q[i - 1][1]) / 2); p.closePath();
  c.fillStyle = lin(c, 0, y, 0, y + len, [P0.u2, P0.u1, P0.u2, P0.u3]); c.fill(p); c.strokeStyle = P0.ul; c.lineWidth = 1.4; c.stroke(p);
  const m = new Path2D(); for (let i = 1; i < n - 1; i++) { const a = [L[i][0] * .62 + Q[i][0] * .38, L[i][1]]; i === 1 ? m.moveTo(a[0], a[1]) : m.lineTo(a[0], a[1]); } c.globalAlpha *= .45; c.lineWidth = 1; c.stroke(m); c.globalAlpha /= .45;
}
function star(c, x, y, R, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
function heart(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.7, y - s * .2, x - s * .8, y - s * 1.4, x, y - s * .4); c.bezierCurveTo(x + s * .8, y - s * 1.4, x + s * 1.7, y - s * .2, x, y + s); c.closePath(); }

/* 小さいくらげ「ぷる」。頭の飾り・壁紙・カーソルなどに使う */
function jelly(c, x, y, s, t, o) {
  o = o || {}; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
  const q = 1 + Math.sin(t * 2.4) * .06; c.scale(q, 2 - q);
  const col = o.col || '#ffd3e2', sh = o.sh || '#f08fb4', ink = o.ink || INK, lw = o.lw || 1;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 4.4, 5); c.quadraticCurveTo(i * 4.4 + Math.sin(t * 3 + i) * 3, 11, i * 4.8 + Math.sin(t * 3 + i + 1) * 3, 17 - Math.abs(i) * 1.6); c.strokeStyle = ink; c.lineWidth = 1.7 + 1.9 * lw; c.stroke(); c.strokeStyle = i % 2 ? sh : col; c.lineWidth = 1.7; c.stroke(); }
  const B = 'M-14 5 Q-16 -13 0 -14 Q16 -13 14 5 Q11.6 8.6 9.2 5 Q6.8 8.6 4.6 5 Q2.2 8.6 0 5 Q-2.2 8.6 -4.6 5 Q-6.8 8.6 -9.2 5 Q-11.6 8.6 -14 5Z';
  fs(c, B, col); clipIn(c, B, () => { c.fillStyle = sh; c.beginPath(); c.ellipse(5, 8, 17, 10, -.3, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(-2, 0, 14, 8, -.2, 0, TAU); c.fill(); ell(c, -6, -8, 3.6, 2, '#fff', null, 0, -.6); });
  fs(c, B, null, ink, 1.5 * lw);
  const e = o.eyes || 'dot';
  if (e === 'dot') { ell(c, -4.4, -.6, 1.4, 1.9, ink); ell(c, 4.4, -.6, 1.4, 1.9, ink); }
  else if (e === 'x') fs(c, 'M-6 -2 L-3 1 M-3 -2 L-6 1 M3 -2 L6 1 M6 -2 L3 1', null, ink, 1.3);
  else fs(c, 'M-6.4 0 Q-4.4 -3 -2.4 0 M2.4 0 Q4.4 -3 6.4 0', null, ink, 1.4);
  if (e !== 'x') fs(c, 'M-1.4 2 Q0 3.4 1.4 2', null, ink, 1.1);
  c.restore();
}


/* ---- 目 ---- 中心(0,0)＝黒目のまん中の基準。外がわが +x。視線 lx は「画面の向き」なので両目で同じ */
const LASH = '#3a2440';
function eye(c, side, o) {
  const k = o.eyes === 'wink' ? (side > 0 ? 'happy' : 'normal') : o.eyes, bl = o.blink && !/happy|shut/.test(k);
  if (k === 'happy') { fs(c, 'M-21 6 C-13 -13 13 -15 25 4 C12 -8.4 -10 -7.4 -21 6Z', LASH); fs(c, 'M22 0 L31 -2 L24.6 4Z', LASH); fs(c, 'M-12 -13 C-3 -18 10 -18 17 -13', null, SK.d, 1); return; }
  if (k === 'shut' || bl) { fs(c, 'M-20 3 C-10 14.6 13 14.6 25 0 C13 9.8 -9 10.4 -20 3Z', LASH); fs(c, 'M20 6 L27 10 L23.4 3Z M11 10 L15.6 15.6 L16 8.6Z', LASH); fs(c, 'M-14 -7 C-4 -11 10 -11 19 -6', null, SK.d, 1); return; }
  const half = k === 'half', wide = k === 'wide', ty = half ? 8.5 : wide ? -2.5 : 0;
  const W = half ? 'M-19 2 C-14 -8 -6 -11 4 -11 C14 -11 21 -7 22 3 C22 13 16 20.6 4 21 C-8 21 -17 13 -19 2Z' : `M-19.4 ${-2 + ty * .4} C-15.6 ${-15 + ty} -7 ${-21.4 + ty} 3 ${-21.4 + ty} C14 ${-21.4 + ty} 21.4 ${-13 + ty} 22.4 1 C22.4 13 16 21 4 21.4 C-9 21.4 -17 12 -19.4 ${-2 + ty * .4}Z`;
  fs(c, W, '#fffdfb');
  clipIn(c, W, () => {
    const dead = k === 'dead', q = wide ? .8 : 1, ix = -.8 + (o.lx || 0) * 4 * side, iy = -1.6 + (o.ly || 0) * 3.4, rx = 16.4 * q, ry = 21 * q;
    const I = dead ? ['#4a4766', '#77739a', '#a5a2bd'] : ['#24407c', '#2f7fae', '#6fd3d6', '#c9fbea'];
    c.save(); c.beginPath(); c.ellipse(ix, iy, rx, ry, 0, 0, TAU); c.fillStyle = lin(c, 0, iy - ry, 0, iy + ry, I); c.fill(); c.clip();
    if (!dead) { soft(c, ix, iy + ry * .72, rx * .95, ry * .42, 'rgba(236,255,246,.95)'); soft(c, ix - 7 * side, iy + ry * .2, rx * .5, ry * .5, 'rgba(255,176,214,.45)'); }
    ell(c, ix, iy - .5, rx * .36, ry * .36, dead ? '#3b3853' : '#22336b');
    c.fillStyle = lin(c, 0, iy - ry, 0, iy - ry * .1, ['rgba(24,26,72,.62)', 'rgba(24,26,72,0)']); c.fillRect(ix - rx, iy - ry, rx * 2, ry); c.restore();
    c.strokeStyle = dead ? '#3f3c58' : '#1f3568'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(ix, iy, rx, ry, 0, 0, TAU); c.stroke();
    if (k === 'star' || k === 'heart') { c.save(); c.translate(ix, iy + 1); c.scale(side, 1); c.fillStyle = k === 'star' ? '#fff6b8' : '#ff9cc0'; k === 'star' ? star(c, 0, 0, 9.4, 4.4) : heart(c, 0, 0, 7.6); c.fill(); c.restore(); }
    if (!dead) { const w = k === 'cry' ? Math.sin(o.t * 8) * .8 : 0, hx = -5.4 * side; ell(c, ix + hx + w, iy - 7 * q, 5, 6.2, '#fff', null, 0, -.25 * side); ell(c, ix - hx * 1.06 + w, iy + 7.6 * q, 2.1, 2.5, 'rgba(255,255,255,.95)'); if (k === 'cry') { ell(c, ix + 2 * side, iy + 15, 9, 3.4, 'rgba(255,255,255,.85)'); ell(c, ix + hx * .2, iy + 1, 1.7, 1.7, '#fff'); } }
    c.fillStyle = lin(c, 0, -22 + ty, 0, -8 + ty, ['rgba(120,96,150,.5)', 'rgba(120,96,150,0)']); c.fillRect(-24, -24 + ty, 50, 18);
  });
  const LS = half ? 'M-21 4 C-15 -8 -6 -14.4 4 -14.4 C15 -14.4 22 -9 25.4 -1 L32 -1.6 C29 2.4 26 4.6 22.6 5.6 C20 -3.6 13 -9 3.6 -9.2 C-6 -9.4 -14.6 -5 -21 4Z' : `M-21 ${-.6 + ty * .4} C-17 ${-16 + ty} -8 ${-25.4 + ty} 3 ${-25.4 + ty} C15 ${-25.4 + ty} 22.6 ${-17 + ty} 25.4 -6 L32.4 -7.4 C29.6 -2.4 26.6 1 23 3 C21 -8.6 ${13.6} ${-18.4 + ty} 3 ${-18.8 + ty} C-7 ${-19 + ty} -15.4 ${-11 + ty} -21 ${-.6 + ty * .4}Z`;
  fs(c, LS, lin(c, 0, -26, 0, 4, [LASH, LASH, '#7a4560']));
  fs(c, half ? 'M23.4 -5 L29.6 -7.4 L26 -1.6Z' : `M23 ${-13.4 + ty * .7} L29.8 ${-16.4 + ty * .7} L26 ${-8 + ty * .7}Z`, LASH);
  fs(c, half ? 'M-12 -19.6 C-2 -23.4 11 -23 20 -17' : `M-13 ${-28 + ty} C-4 ${-33 + ty} 10 ${-33 + ty} 19 ${-26 + ty}`, null, SK.d, 1.1);
  fs(c, 'M5 22 C12 21.6 18 17.6 21 11.4', null, '#8a5068', 1.5);
  if (o.bags) fs(c, 'M-8 27 C0 30.6 11 30 18 25', null, 'rgba(150,110,160,.55)', 1.5);
}
function brow(c, side, o) { const m = { normal: 'M-16 -39 C-6 -45 8 -45 20 -38.6 C8 -42 -5 -41.6 -16 -39Z', up: 'M-16 -45 C-5 -52 9 -51.4 20 -44 C8 -48.4 -5 -48 -16 -45Z', sad: 'M-15 -46.4 C-6 -46.6 10 -42 21 -34.6 C8 -39.6 -5 -43 -15 -46.4Z', angry: 'M-17 -31.6 C-6 -38.6 8 -43 21 -44 C8 -40 -5 -35.6 -17 -31.6Z', flat: 'M-16 -36.6 C-4 -39 9 -39 20 -37 C8 -36.4 -5 -35.4 -16 -36.6Z' }[o.brow || 'normal']; fs(c, m, o.P.c, o.P.line, 1.3); }
function mouth(c, o) {
  let m = o.mouth; const tk = o.talk || 0; if (tk > .2 && /smile|flat|cat|sad|tiny|smirk/.test(m)) m = tk > .6 ? 'open' : 'mid';
  const L = '#a3465a', IN = '#b14a60', T = '#ff9ca6', ln = (d, w) => fs(c, d, null, L, w || 1.9);
  const op = (d, ty, tr) => { fs(c, d, IN); clipIn(c, d, () => { ell(c, 0, ty, tr, tr * .7, T); }); fs(c, d, null, L, 1.6); };
  switch (m) {
    case 'smile': ln('M-9 -1.6 C-5 3 5 3.4 10 -2'); break; case 'cat': ln('M-10 -1.6 C-8 3 -2 3 0 -1 C2 3 8 3 10.4 -2'); break;
    case 'flat': ln('M-6 .6 L7 0'); break; case 'tiny': ln('M-3 .6 C-1 1.6 2 1.6 4 .4'); break; case 'sad': ln('M-7 3 C-4 -1.4 4 -1.6 8 2.6'); break;
    case 'wavy': ln('M-10 1 C-7 -3 -5 -2 -3 1 C-1 3.6 2 3 4 0 C6 -2.4 8 -2 11 1'); break; case 'smirk': ln('M-7 1.4 C-1 3.4 6 1.4 10.6 -3.6'); break;
    case 'mid': op('M-5 -2 C-2 -3 3 -3 6 -2.2 C6 3.6 3 6 .4 6 C-3 6 -5 3 -5 -2Z', 7, 4); break;
    case 'open': op('M-10 -3.4 C-4 -1.8 5 -1.8 11 -4 C11 6 6 12 .4 12 C-6 12 -10 6 -10 -3.4Z', 13, 7); break;
    case 'big': op('M-14 -5 C-6 -2.6 7 -2.6 15 -5.6 C15 9 8 17.4 .4 17.4 C-8 17.4 -14 9 -14 -5Z', 18, 10); break;
    case 'cry': op('M-10 8 C-11 -1 -6 -5 0 -5 C7 -5 12 -1 11 7.4 C7 4.6 -5 4.8 -10 8Z', 9, 6); break;
    case 'teeth': { const d = 'M-11 -2.6 C-4 -4 6 -4.2 12 -3.4 C12 3 9 6.6 6 6.6 C2 5.8 -2 5.8 -6 6.6 C-9.6 6 -11 3 -11 -2.6Z'; fs(c, d, '#fffdfb', L, 1.7); ln('M-10.4 1.6 C-3 .6 5 .6 11.6 1.2', 1); break; }
  }
}
/* ---- 手 ---- 指は1本ずつ。先が丸い棒を重ね、手のひらで根元をかくす。手首が (0,0)、指先が上 */
function finger(c, x, y, len, rot, w) { c.save(); c.translate(x, y); c.rotate(rot); const r = w / 2, p = new Path2D(); p.moveTo(-r, 2); p.lineTo(-r * .94, -len + r); p.bezierCurveTo(-r * .9, -len - r * .35, r * .9, -len - r * .35, r * .94, -len + r); p.lineTo(r, 2); c.fillStyle = lin(c, -r, 0, r, 0, [SK.a, SK.a, SK.b]); c.fill(p); c.strokeStyle = SK.line; c.lineWidth = 1.5; c.stroke(p); c.restore(); }
function hand(c, x, y, rot, kind, SL, flip, big) {
  c.save(); c.translate(x, y); c.rotate(rot); if (flip) c.scale(-1, 1); if (big) c.scale(big, big);
  const palm = d => { fs(c, d, lin(c, -14, 0, 14, 0, [SK.a, SK.b]), SK.line, 1.5); };
  if (kind === 'peace') { finger(c, -5, -20, 27, -.2, 8.4); finger(c, 4.4, -20, 28, .2, 8.4); palm('M-12.6 4 C-15 -8 -14 -20 -7 -23 C0 -25 9 -25 12.4 -20 C15 -12 13 -2 11 4Z'); finger(c, 9.4, -12.4, 9.6, -.12, 7.6); finger(c, 2.6, -11.4, 9.6, -.1, 7.8); c.save(); c.translate(-11, -3); c.rotate(.95); finger(c, 0, 0, 15, 0, 8); c.restore(); }
  else if (kind === 'point') { finger(c, -5.4, -20, 28, -.03, 8.6); palm('M-12.6 4 C-15 -8 -14 -20 -7 -23 C0 -25 9 -25 12.4 -20 C15 -12 13 -2 11 4Z'); finger(c, 2.4, -11.6, 10.6, -.04, 7.8); finger(c, 9.4, -11, 9.4, -.02, 7.4); c.save(); c.translate(-11, -3); c.rotate(.8); finger(c, 0, 0, 15, 0, 8); c.restore(); }
  else if (kind === 'open') { finger(c, -8, -20, 21, -.2, 7.8); finger(c, -1.6, -22, 25, -.05, 8); finger(c, 5, -21.4, 23.4, .1, 7.8); finger(c, 11, -18, 18, .27, 7); c.save(); c.translate(-11, -6); c.rotate(-.95); finger(c, 0, 0, 16, 0, 8); c.restore(); const d = 'M-11 6 C-15 -6 -14 -18 -11.6 -21.4 C-4 -25 8 -24.6 14 -18.6 C15 -8 12 0 10 6Z'; c.fillStyle = lin(c, -12, 0, 14, 0, [SK.a, SK.b]); c.fill(P(d)); fs(c, 'M-11 6 C-13.6 0 -14.4 -5 -14 -9 M14.4 -17 C15 -8 12 0 10 6', null, SK.line, 1.5); fs(c, 'M-7 -5 C-2 -8.4 3 -7 6 -3', null, SK.d, 1); }
  else { // そでから 指先だけ
    finger(c, -9.4, -5, 11.4, -.1, 7.6); finger(c, -2.8, -6, 13.4, -.03, 7.8); finger(c, 4, -5.6, 12.6, .05, 7.6); finger(c, 10.2, -4, 10, .13, 7); }
  c.restore();
}
/* うで：ひじ(下)→手首。手を先に描き、ゆったりした そで をかぶせる（つなぎ目が出ない） */
function limb(c, x0, y0, x1, y1, SL, kind, flip, dr, before) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), rot = Math.atan2(dy, dx) + Math.PI / 2; c.save(); c.translate(x1, y1); c.rotate(rot); if (before) before();
  c.save(); c.translate(0, kind === 'rest' ? 2 : -6); c.rotate(dr || 0); hand(c, 0, 0, 0, kind, SL, flip, 1.12); c.restore();
  const p = P(`M-21 1 C-10 -5 10 -5 21 1 C23 ${L * .3} 29 ${L * .6} 36 ${L} L-36 ${L} C-31 ${L * .6} -24 ${L * .3} -21 1Z`.replace(`C23 ${L * .3} 29 ${L * .6} 36 ${L} L-36 ${L}`, `C23 ${L * .3} 29 ${L * .6} 36 ${L} L40 ${L + 190} L-40 ${L + 190} L-36 ${L}`)); c.fillStyle = lin(c, -26, 0, 26, 0, flip ? [SL.b, SL.a, SL.a] : [SL.a, SL.a, SL.b]); c.fill(p);
  c.save(); c.clip(p); if (SL.trim) fs(c, 'M-24 13 C-10 7 10 7 24 13', null, SL.trim, 3); else fs(c, 'M-24 12 C-10 6 10 6 24 12', null, SL.line, 1); c.globalAlpha = .5; fs(c, `M-26 52 C-14 58 -6 58 2 54 M28 74 C16 82 8 82 0 78 M-30 108 C-14 116 -4 114 6 108`, null, SL.line, 1.3); c.restore(); c.strokeStyle = SL.line; c.lineWidth = 1.7; c.stroke(p); c.restore();
}

/* ---- 髪 ---- */
function hairBack(c, o, t) {
  const H = o.P; for (const s of [[-52, 40, 236, 26, -34, 0], [58, 40, 230, 26, 36, 2.1], [-74, 20, 190, 20, -46, 1.2], [80, 20, 184, 20, 48, 3.3], [-30, 46, 250, 22, -12, 4.2], [36, 46, 246, 22, 14, 5]]) tail(c, s[0], s[1], s[2], s[3], s[4], s[5], t, H);
  const g = lin(c, 0, -110, 0, 78, [H.b, H.c, H.c]), sw = Math.sin(t * 1.1) * 2;
  const d = `M4 -122 C-62 -124 -100 -78 -99 -24 C-99 10 -96 34 ${-104 + sw} 62 C-84 72 -60 66 -44 56 L56 56 C70 66 92 70 ${108 + sw} 58 C98 34 102 8 101 -22 C101 -78 66 -122 4 -122Z`; fs(c, d, g, H.line, 1.7);
}
function hairFront(c, o, t) {
  const H = o.P, L = H.line, sw = Math.sin(t * 1.1) * 2.2, sw2 = Math.sin(t * 1.1 + .8) * 1.6;
  const g = (y0, y1) => lin(c, 0, y0, 0, y1, [H.b, H.a, H.b, H.c]);
  // 横：かさのふちのように内へ巻く毛束（うしろから手前へ）
  const S = [[-86, -52, -100 + sw, 70, 25, 12], [-80, -58, -84 + sw, 80, 24, 9], [-74, -58, -64 + sw2, 74, 21, 13], [90, -50, 104 + sw, 66, 26, -13], [84, -58, 90 + sw, 78, 25, -10], [78, -58, 70 + sw2, 74, 22, -14]];
  for (const s of S) lock(c, s[0], s[1], s[2], s[3], s[4], s[5], g(-60, 80), L, 9);
  // 頭の丸み（下地）
  fs(c, 'M4 -123 C-56 -124 -95 -84 -98 -34 L-78 -30 C-60 -60 60 -60 80 -30 L100 -32 C96 -86 62 -123 4 -123Z', lin(c, 0, -124, 0, -40, [H.b, H.a, H.b]));
  // 前髪：つむじ(5,-120)から 毛束を1本ずつ流す。外がわ→まん中の順に重ねる
  const lk = (x, y, w, bx, by, k) => { // 毛先(x,y)、とちゅうの ふくらみ(bx,by)、太さw
    const p = new Path2D(), n = Math.sign(x - 5) || 1, X = x + sw2 * .5; p.moveTo(5 + n * 1.5, -120); p.bezierCurveTo(5 + (bx - 5) * .55 + w * .3, -121 + (by + 120) * .12, bx + w * .56, by - 16, X + w * .34, y - 26); p.quadraticCurveTo(X + w * .2, y - 8, X, y); p.quadraticCurveTo(X - w * .42, y - 12, X - w * .52, y - 30); p.bezierCurveTo(bx - w * .56, by - 14, 5 + (bx - 5) * .55 - w * .3, -120 + (by + 120) * .16, 5 + n * 1.5, -120); p.closePath();
    c.fillStyle = lin(c, 0, -118, 0, y, [H.b, H.a, H.b, H.c]); c.fill(p); c.save(); c.clip(p); c.globalAlpha = .5; c.strokeStyle = H.c; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx + w * .22, by); c.quadraticCurveTo(X + w * .16, y - 40, X + 1, y - 6); c.stroke(); c.restore(); c.strokeStyle = L; c.lineWidth = 1.3; c.stroke(p); };
  for (const q of [[93, 34, 27, 89, -56], [-92, 28, 27, -85, -56], [76, 14, 24, 77, -66], [-77, 6, 25, -70, -66], [59, -12, 26, 62, -74], [-57, -9, 27, -52, -74], [40, -21, 25, 45, -79], [-36, -18, 26, -31, -80], [24, -13, 22, 29, -82], [-17, -23, 21, -13, -84], [1, 3, 23, 9, -84]]) lk(...q);
  fs(c, 'M-98 -30 C-95 -86 -56 -123 4 -123 C64 -123 98 -86 100 -28', null, L, 1.7);
  // 毛の流れの細い線
  c.globalAlpha = .5; fs(c, 'M2 -119 C-16 -114 -28 -108 -36 -98 M8 -119 C22 -115 36 -108 46 -98 M-2 -120 C-34 -114 -58 -98 -72 -76 M12 -120 C42 -114 64 -98 78 -74 M5 -119 C2 -112 0 -106 0 -98', null, L, 1); c.globalAlpha = 1;
  // 三日月のつや
  moon(c, -46, -78, 25, -.62, H.gl, .85, .42); moon(c, -9, -90, 13, -.1, H.gl, .75, .42); moon(c, 47, -80, 27, .55, H.gl, .85, .42); moon(c, -88, 20, 10, -1.35, H.gl, .55, .5); moon(c, 92, 14, 11, 1.35, H.gl, .5, .5);
  // ぴょこんとした毛
  c.save(); c.translate(6, -119); c.rotate(Math.sin(t * 2) * .06); lock(c, -2, 4, 30, -16, 11, -10, lin(c, 0, -24, 0, 4, [H.a, H.b]), L, 4); lock(c, -4, 4, -14, -17, 7, 6, H.b, L, 3); c.restore();
}

/* ---- からだ ---- */
const SLV = { home: { a:'#d9d2e8', b:'#b3a8cd', line:'#6f638f', trim:'' }, stream: { a:'#fffdfa', b:'#dcd2ea', line:'#7d7299', trim:'#f7a8c8' } };
function neck(c) { const d = 'M-15 58 C-14 82 -15 96 -20 108 L24 108 C19 96 18 82 19 58Z'; fs(c, d, SK.b); clipIn(c, d, () => { c.fillStyle = lin(c, 0, 64, 0, 100, [SK.s, 'rgba(248,201,189,0)']); c.fillRect(-30, 58, 60, 50); }); fs(c, 'M-15 66 C-14 84 -15 96 -20 108 M19 66 C18 84 19 96 24 108', null, SK.line, 1.5); }
function bodyHome(c, o) {
  const S = SLV.home, D = '#8f83ad'; // フード
  fs(c, 'M-66 124 C-78 92 -58 74 -34 74 L40 74 C62 74 82 92 70 124 C40 142 -36 142 -66 124Z', lin(c, 0, 74, 0, 132, [S.b, D]), S.line, 1.7); neck(c);
  const d = 'M-26 100 C-44 106 -74 112 -92 124 C-112 138 -122 170 -128 206 L-140 330 L144 330 L132 206 C126 170 116 138 96 124 C78 112 48 106 30 100 C24 124 -20 124 -26 100Z'; fs(c, d, lin(c, -120, 100, 130, 300, [S.a, S.a, S.b]));
  clipIn(c, d, () => { soft(c, 100, 230, 60, 130, 'rgba(143,131,173,.6)'); soft(c, -104, 260, 40, 120, 'rgba(143,131,173,.45)'); fs(c, 'M-34 104 C-26 134 30 134 38 104 L30 98 C22 122 -18 122 -26 98Z', D); c.globalAlpha = .7; fs(c, 'M-80 330 C-72 280 -76 240 -92 206 M86 330 C78 280 82 240 98 206 M-40 150 C-34 160 -30 170 -30 184', null, S.line, 1.4); c.globalAlpha = 1; c.save(); c.translate(3, 196); c.globalAlpha = .55; fs(c, 'M-20 6 C-22 -20 -12 -27 0 -27 C12 -27 22 -20 20 6 C14 1 8 1 4 6 C0 1 -8 1 -20 6Z', '#fff'); fs(c, 'M-12 10 C-16 20 -10 26 -13 34 M-2 10 C-5 22 1 28 -2 38 M9 10 C6 20 13 26 10 34', null, '#fff', 3); c.restore(); });
  fs(c, d, null, S.line, 1.7); fs(c, 'M-18 122 C-21 138 -17 150 -19 162 M22 122 C25 140 21 152 23 168', null, '#fffaf3', 3.4); fs(c, 'M-18 122 C-21 138 -17 150 -19 162 M22 122 C25 140 21 152 23 168', null, 'rgba(111,99,143,.35)', 1); ell(c, -19, 165, 2.6, 4, D); ell(c, 23, 171, 2.6, 4, D);
}
function bodyStream(c, o, t) {
  const LN = '#5d4a80', w = Math.sin(t * 1.5) * 2.4; neck(c);
  // ワンピース
  const d = 'M-22 96 C-14 106 18 106 26 96 L30 112 C60 118 78 128 84 142 L94 330 L-90 330 L-80 142 C-74 128 -56 118 -26 112Z'; fs(c, d, lin(c, -80, 100, 90, 320, ['#6d5a9c', '#59467f', '#463567']), LN, 1.6); clipIn(c, d, () => { c.globalAlpha = .6; fs(c, 'M-34 330 C-30 270 -34 220 -44 180 M40 330 C36 270 40 220 50 180 M3 200 L3 330', null, '#3a2b58', 1.6); c.globalAlpha = 1; fs(c, 'M-92 270 C-40 288 46 288 96 268', null, '#f7a8c8', 3); });
  fs(c, 'M-22 90 C-12 100 18 100 26 90 L27 104 C18 113 -14 113 -24 104Z', '#fffdfa', LN, 1.5); // えり
  // すけるケープ
  const cp = `M-28 106 C-70 110 -100 126 -116 156 C-130 182 -136 204 ${-140 + w} 226 C-128 240 -118 238 -110 226 C-102 242 -90 242 -82 228 C-74 244 -62 242 -54 228 C-46 240 -38 238 -32 224 L-12 122 L16 122 L36 224 C42 238 52 240 60 228 C68 242 80 244 88 228 C96 242 108 240 116 226 C124 238 134 238 ${146 + w} 224 C140 202 134 180 120 154 C104 126 74 110 32 106 C22 120 -16 120 -28 106Z`;
  c.save(); c.globalAlpha = .84; fs(c, cp, lin(c, 0, 106, 0, 240, ['#f4fffc', '#cdf3ee', '#a9dfe6'])); c.globalAlpha = 1; clipIn(c, cp, () => { soft(c, 104, 190, 50, 70, 'rgba(110,170,200,.5)'); c.globalAlpha = .75; fs(c, 'M-52 116 C-82 146 -96 184 -104 232 M-34 118 C-56 152 -64 190 -70 236 M56 116 C86 146 102 184 110 232 M38 118 C60 152 68 190 74 236', null, '#8ccdd6', 1.4); c.globalAlpha = 1; fs(c, 'M-138 208 C-104 226 -66 222 -30 206 M144 206 C110 226 70 222 34 206', null, '#ffc3da', 3); moon(c, -92, 146, 26, -.78, '#ffffff', .95, .4); }); c.restore(); fs(c, cp, null, '#4f8fa3', 1.6);
  // リボン
  mir(c, s => { const r = 'M5 118 C18 100 44 92 54 102 C60 118 58 134 48 144 C32 144 16 136 5 126Z'; c.save(); c.translate(s * 2, 0); fs(c, 'M4 124 C14 140 24 158 28 178 L17 173 L9 184 C6 162 2 144 -3 128Z', lin(c, 0, 124, 0, 180, ['#ff9ab4', '#f0708f']), '#b04468', 1.5); fs(c, r, lin(c, 0, 98, 0, 144, ['#ffb3c7', '#ff86a4', '#ef6d8e']), '#b04468', 1.5); c.globalAlpha = .7; fs(c, 'M8 121 C20 116 32 112 44 112 M8 124 C20 126 30 130 40 136', null, '#c4547a', 1.2); c.restore(); });
  ell(c, 2, 122, 9.6, 9.6, lin(c, 0, 112, 0, 132, ['#fffbe0', '#ffe08a']), '#b08040', 1.4); moon(c, -.6, 118.6, 5, -.5, '#fff', 1, .6);
}
const EMO = { // 表情の組み合わせ
  normal: { eyes: 'normal', brow: 'normal', mouth: 'smile' }, happy: { eyes: 'happy', brow: 'up', mouth: 'open', blush: 1 }, joy: { eyes: 'star', brow: 'up', mouth: 'big', blush: 1 },
  love: { eyes: 'heart', brow: 'sad', mouth: 'cat', blush: 2 }, smug: { eyes: 'half', brow: 'up', mouth: 'smirk', blush: 0 }, cat: { eyes: 'normal', brow: 'up', mouth: 'cat', blush: 1 },
  shock: { eyes: 'wide', brow: 'up', mouth: 'open', sweat: 1 }, panic: { eyes: 'wide', brow: 'sad', mouth: 'wavy', sweat: 1, pale: 1 }, angry: { eyes: 'normal', brow: 'angry', mouth: 'teeth', vein: 1 }, pout: { eyes: 'half', brow: 'angry', mouth: 'sad', blush: 1 },
  sad: { eyes: 'normal', brow: 'sad', mouth: 'sad' }, cry: { eyes: 'cry', brow: 'sad', mouth: 'cry', tears: 1, blush: 1 }, smilecry: { eyes: 'cry', brow: 'sad', mouth: 'smile', tears: 1, blush: 1 }, dead: { eyes: 'dead', brow: 'flat', mouth: 'tiny', pale: 1 }, deadsmile: { eyes: 'dead', brow: 'normal', mouth: 'smile', pale: 1 },
  sleepy: { eyes: 'half', brow: 'sad', mouth: 'tiny' }, sleep: { eyes: 'shut', brow: 'normal', mouth: 'tiny', blush: 1 }, wink: { eyes: 'wink', brow: 'up', mouth: 'open', blush: 1 }, flat: { eyes: 'half', brow: 'flat', mouth: 'flat' }, sing: { eyes: 'shut', brow: 'up', mouth: 'big', blush: 1 }, gentle: { eyes: 'normal', brow: 'sad', mouth: 'smile', blush: 1 },
};


function draw(c, o) {
  o = Object.assign({ mode: 'stream', emo: 'normal', pose: 'idle', t: 0 }, o); const E = EMO[o.emo] || EMO.normal; o = Object.assign({}, E, o); o.P = PAL[o.mode] || PAL.stream; const t = o.t;
  o.blink = o.blink === undefined ? ((t % 3.7) < .11 || (t % 9.1 > 4 && t % 9.1 < 4.09)) : o.blink;
  c.save(); c.lineJoin = c.lineCap = 'round'; c.scale(.5, .5); c.translate(0, -104);
  const br = Math.sin(t * 1.7) * 1.4, tl = (o.tilt || 0) + Math.sin(t * .7) * .012 + ({ cheeks: .05, hug: -.05, love: .04, phone: .05 }[o.pose] || 0) + (/sad|cry/.test(o.emo) ? .03 : 0), SL = SLV[o.mode] || SLV.home;
  const head = fn => { c.save(); c.translate(3, 96 + br); c.rotate(tl); c.translate(-3, -96); fn(); c.restore(); };
  head(() => hairBack(c, o, t)); c.save(); c.translate(0, br * .5); (o.mode === 'home' ? bodyHome : bodyStream)(c, o, t); c.restore();
  head(() => {
    // 顔：少し左向き。左右で ふくらみがちがう
    const f = 'M80 -30 C83 2 80 27 64 45 C50 60 20 75.6 -3 77.4 C-24 76 -49 61 -62 44 C-76 27 -82 2 -80 -30 C-74 -92 76 -92 80 -30Z';
    fs(c, f, lin(c, -40, -40, 50, 76, [SK.a, SK.a, SK.b]));
    clipIn(c, f, () => {
      c.fillStyle = lin(c, 0, -46, 0, -4, ['rgba(244,178,170,.85)', 'rgba(244,178,170,0)']); c.fillRect(-90, -90, 180, 90); soft(c, 80, 20, 34, 70, 'rgba(246,186,176,.75)'); soft(c, -84, 16, 20, 60, 'rgba(246,186,176,.5)'); soft(c, -6, 82, 46, 14, 'rgba(246,186,176,.55)');
      if (o.pale) { c.fillStyle = lin(c, 0, -60, 0, 24, ['rgba(120,120,190,.5)', 'rgba(120,120,190,0)']); c.fillRect(-90, -90, 180, 130); }
      const q = o.blush || .55, col = `rgba(255,120,132,${o.pale ? .22 : .32 + q * .2})`; soft(c, -52, 31, 21, 12, col); soft(c, 47, 32, 25, 13, col); // 頬の赤み
      soft(c, -7, 34, 9, 6, 'rgba(255,150,146,.28)');
      if (o.blush) { fs(c, 'M-60 34 L-56 28 M-53 35 L-49 29 M-46 35 L-42 29.6 M41 36 L45 30 M49 36 L53 30 M57 35 L60.6 29.4', null, 'rgba(226,96,120,.75)', 1.4); }
    });
    fs(c, 'M80 -24 C83 2 80 27 64 45 C50 60 20 75.6 -3 77.4 C-24 76 -49 61 -62 44 C-76 27 -81 2 -80 -24', null, SK.line, 1.6);
    fs(c, 'M-10 32.4 C-8.6 34.4 -7 34.8 -5 34.4', null, SK.d, 1.6); // 鼻は小さく
    const E2 = fn => { c.save(); c.translate(-41, 4); c.scale(-.93, 1); fn(-1); c.restore(); c.save(); c.translate(33, 4); fn(1); c.restore(); };
    E2(s => eye(c, s, o)); c.save(); c.translate(-6, 51); c.scale(.96, 1); mouth(c, o); c.restore();
    if (o.tears) E2(s => { const k = (t * .55 + (s > 0 ? .4 : 0)) % 1; c.save(); c.globalAlpha = .9; const d = 'M4 22 C2 32 3 42 5 50 C9 54 14 52 14.6 47 C14 38 14.6 30 14 20Z'; fs(c, d, lin(c, 0, 20, 0, 52, ['rgba(214,244,255,.5)', '#c4ecff'])); fs(c, d, null, 'rgba(110,178,222,.8)', 1.1); ell(c, 9.4, 28 + k * 18, 2.4, 4, '#fff'); c.restore(); });
    hairFront(c, o, t); c.save(); c.globalAlpha = .8; E2(s => brow(c, s, o)); c.restore();
    if (o.sweat) { c.save(); c.translate(72, -30); fs(c, 'M0 -14 C8 -2 9 4 6 9 C2 14 -6 13 -8 7 C-9 1 -5 -5 0 -14Z', lin(c, 0, -14, 0, 12, ['#ffffff', '#bfe9ff']), '#6fb0d8', 1.4); c.restore(); }
    if (o.vein) { c.save(); c.translate(58, -84); fs(c, 'M-3 -11 C-3 -5 -6 -3 -11 -3 M4 -11 C4 -5 7 -3 12 -3 M-3 11 C-3 5 -6 4 -11 4 M4 11 C4 5 7 4 12 4', null, '#f0506e', 3); c.restore(); }
    if (o.acc !== 0) {
      if (o.mode === 'stream') { c.save(); c.translate(-64, -108); c.rotate(-.42); jelly(c, 0, 0, 2.05, t, { ink: '#a8506e', lw: .8, eyes: /cry|sad|panic|dead/.test(o.emo) ? 'x' : /happy|joy|love|wink/.test(o.emo) ? 'smile' : 'dot' }); c.restore(); for (const [x, y] of [[-94, 34], [98, 30]]) { c.save(); c.translate(x, y); star(c, 0, 0, 9.4, 4.6); c.fillStyle = '#ffeaa0'; c.fill(); c.strokeStyle = '#b08040'; c.lineWidth = 1.4; c.stroke(); c.restore(); } }
      else { for (const [x, y, r] of [[54, -58, .5], [59, -47, .5]]) { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = '#ff9ab4'; c.strokeStyle = '#b04468'; c.lineWidth = 1.3; c.beginPath(); c.roundRect(-14, -3, 28, 6, 3); c.fill(); c.stroke(); c.restore(); } }
    }
  });
  const b = Math.sin(t * 2.6) * 2, A = (x0, y0, x1, y1, k, fl, dr, bf) => limb(c, x0, y0, x1, y1 + (k === 'rest' ? 0 : b), SL, k, fl, dr, bf);
  switch (o.pose) {
    case 'peace': A(166, 262, 126, 96, 'peace', false, .06); break;
    case 'wpeace': A(168, 262, 126, 94, 'peace', false, .06); A(-164, 262, -122, 94, 'peace', true, -.06); break;
    case 'cheeks': A(124, 262, 72, 84, 'rest'); A(-120, 262, -70, 84, 'rest', true); break;
    case 'hide': A(104, 262, 34, 98, 'rest'); A(-100, 262, -36, 98, 'rest', true); break;
    case 'point': A(150, 270, 112, 118, 'point', false, .1); break;
    case 'wave': A(164, 268, 140, 104, 'open', false, Math.sin(t * 6) * .2); break;
    case 'mic': A(132, 276, 42, 146, 'rest', false, 0, () => { c.save(); c.translate(-6, -4); c.rotate(.18); c.beginPath(); c.roundRect(-6, -40, 12, 58, 5); c.fillStyle = lin(c, -6, 0, 6, 0, ['#8d80ab', '#5d4a80']); c.fill(); c.strokeStyle = '#46396b'; c.lineWidth = 1.5; c.stroke(); ell(c, 0, -48, 13, 14, lin(c, -10, -60, 10, -36, ['#ffffff', '#c9b9dd']), '#6f638f', 1.6); c.globalAlpha = .5; fs(c, 'M-11 -52 C-3 -47 4 -47 12 -52 M-12 -45 C-3 -40 4 -40 12 -45', null, '#6f638f', 1.2); c.restore(); }); break;
    case 'phone': A(136, 284, 66, 172, 'rest', false, 0, () => { c.save(); c.translate(-2, -34); c.rotate(.4); c.beginPath(); c.roundRect(-20, -36, 40, 72, 7); c.fillStyle = lin(c, -20, -36, 20, 36, ['#ffc3da', '#f7a8c8']); c.fill(); c.strokeStyle = '#a8506e'; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.roundRect(-15, -31, 13, 18, 4); c.fillStyle = '#5d4a80'; c.fill(); ell(c, -8.5, -26, 3, 3, '#cdf3ee'); ell(c, -8.5, -18, 3, 3, '#cdf3ee'); jelly(c, 4, 6, .85, 0, { col: '#fff', sh: '#ffe3ee', ink: '#c96a90' }); c.restore(); }); break;
    case 'hug': jelly(c, 2, 196, 5, t * .5, { eyes: 'smile', ink: '#a8506e', lw: .35 }); A(150, 290, 66, 214, 'rest'); A(-146, 290, -62, 214, 'rest', true); break;
  }
  c.restore();
}
window.Girl = { draw, jelly, star, heart, EMO, PAL, fs, P, clipIn, mir, ell, INK, moon, soft, lin };
})();
