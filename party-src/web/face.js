// 顔：2Dアニメ調の目・口・眉を 1枚の絵に描く。目の位置・大きさ・色は 表情が変わっても 同じ（顔が変わらないように）
export const FR = { x0: -.4, y0: .32, s: .8 }; // 顔の絵が おおう はんい（体の座標）
const INK = '#33203a';
export const FACE = { // ex 目の横位置 ey 高さ w,h 大きさ iris [上,下] nose [形,色,y] my 口の高さ  ck ほおの色
  frog: { lash: 0, ex: .165, ey: 0.792, w: 0.136, h: 0.159, iris: ['#1f5a2c', '#58c25f'], nose: null, my: .60, mw: .075, ck: '#ff9f8c', cy: .635, cx: .245, brow: .915 },
  rabbit: { ex: .135, ey: 0.667, w: 0.136, h: 0.184, iris: ['#8d1f4e', '#ff6f9f'], nose: ['v', '#f0668f', .612], my: .575, mw: .04, ck: '#ff8fb0', cy: .60, cx: .235 },
  bear: { lash: 0, ex: .14, ey: 0.682, w: 0.123, h: 0.168, iris: ['#40200f', '#a65f2a'], nose: ['o', '#4a2a22', .622], my: .565, mw: .042, ck: '#ff9b7a', cy: .60, cx: .25 },
  penguin: { lash: 0, ex: .125, ey: 0.692, w: 0.126, h: 0.175, iris: ['#122b6b', '#3f86e6'], nose: null, my: .557, mw: .04, ck: '#ffb0b0', cy: .612, cx: .225 },
  cat: { ex: .138, ey: 0.672, w: 0.141, h: 0.178, iris: ['#0d5a55', '#2fcbb0'], nose: ['v', '#f2788f', .618], my: .588, mw: .046, ck: '#ff9d72', cy: .60, cx: .245, w3: 1, slit: 1 },
  sheep: { ex: .115, ey: 0.647, w: 0.116, h: 0.159, iris: ['#3d2275', '#9a78ea'], nose: ['v', '#7d5fbe', .585], my: .55, mw: .036, ck: '#ff9cc0', cy: .575, cx: .19 },
  fox: { ex: .138, ey: 0.677, w: 0.134, h: 0.163, iris: ['#7a3a08', '#f0a02c'], nose: ['o', '#3a2228', .603], my: .555, mw: .045, ck: '#ff9d86', cy: .595, cx: .25, sharp: 1 },
  mouse: { ex: .128, ey: 0.667, w: 0.134, h: 0.184, iris: ['#4a1f38', '#c0587f'], nose: ['o', '#f07d97', .602], my: .553, mw: .036, ck: '#ff9fb4', cy: .595, cx: .222 },
  panda: { lash: 0, ex: .14, ey: 0.664, w: 0.116, h: 0.155, iris: ['#1b2b24', '#4c9c78'], nose: ['o', '#33333f', .602], my: .555, mw: .038, ck: '#ffaab4', cy: .585, cx: .265 },
  seal: { lash: 0, ex: .145, ey: 0.677, w: 0.141, h: 0.180, iris: ['#0f2f55', '#3a8fd0'], nose: ['o', '#2d3650', .632], my: .562, mw: .036, ck: '#ff9fb2', cy: .60, cx: .25, dots: 1 },
  hedge: { ex: .094, ey: 0.553, w: 0.094, h: 0.122, iris: ['#0f3a72', '#3fb2f2'], nose: ['h', '#d98a62', .500], my: .474, mw: .032, ck: '#ff9a84', cy: .492, cx: .165, brow: .632, lash: 0 },
  dragon: { lash: 0, ex: .14, ey: 0.687, w: 0.134, h: 0.170, iris: ['#7a3c00', '#ffb52c'], nose: ['n', '#177a72', .625], my: .568, mw: .065, ck: '#ff9f7a', cy: .61, cx: .25, fang: 1, slit: 1 },
  otter: { lash: 0, ex: .138, ey: 0.682, w: 0.121, h: 0.165, iris: ['#2d1a12', '#8a5636'], nose: ['O', '#3b2622', .636], my: .565, mw: .036, ck: '#ff9f85', cy: .60, cx: .25, dots: 1 },
  owl: { ex: .135, ey: 0.682, w: 0.149, h: 0.188, iris: ['#7c3a00', '#ffb226'], nose: null, my: .56, mw: .03, ck: '#ffa9a0', cy: .59, cx: .235, glass: 1 },
  toto: { lash: 0, ex: .132, ey: 0.697, w: 0.128, h: 0.172, iris: ['#0c3f7a', '#38a4ee'], nose: null, my: .545, mw: .036, ck: '#ffb0a8', cy: .612, cx: .235 },
  koro: { lash: 0, ex: .148, ey: 0.682, w: 0.126, h: 0.160, iris: ['#3c1d0c', '#d98a2c'], nose: ['O', '#3a2420', .622], my: .562, mw: .046, ck: '#ff9b7a', cy: .60, cx: .27 },
};
function eye(g, f, sx, o) {
  const w = f.w * (o.w || 1), h = f.h * (o.h || 1), x = sx * f.ex, y = f.ey;
  g.save(); g.translate(x, y); g.scale(1, -1); // ここから 下が +
  const shape = () => { g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o.shut) { // 閉じた目：'k' まばたき ／ 'h' 笑う ／ 'c' 泣く
    g.strokeStyle = INK; g.lineWidth = .0135; g.beginPath();
    if (o.shut === 'h') { g.moveTo(-w * .50, h * .16); g.quadraticCurveTo(0, -h * .50, w * .50, h * .16); }
    else if (o.shut === 'c') { g.moveTo(sx * -w * .42, -h * .14); g.lineTo(sx * w * .28, h * .06); g.lineTo(sx * -w * .42, h * .26); }
    else { g.moveTo(-w * .50, h * .06); g.quadraticCurveTo(0, h * .30, w * .50, h * .06); }
    g.stroke();
    if (o.shut === 'k') { g.lineWidth = .008; g.beginPath(); g.moveTo(sx * w * .46, h * .1); g.lineTo(sx * w * .60, h * .0); g.stroke(); }
    g.restore(); return;
  }
  if (o.spin) { g.strokeStyle = INK; g.lineWidth = .009; g.beginPath(); for (let k = 0; k < 60; k++) { const a = k * .28 * sx, r = k / 60 * w * .52; const X = Math.cos(a) * r, Y = Math.sin(a) * r; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.restore(); return; }
  g.save(); shape(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-1, -1, 2, 2);
  const lx = (o.lx || 0) * w * .12, ly = (o.ly || 0) * h * .10, k = o.iris || 1, iw = w * .455 * k, ih = h * .475 * k;
  const gr = g.createLinearGradient(0, ly - ih, 0, ly + ih); gr.addColorStop(0, f.iris[0]); gr.addColorStop(.42, f.iris[0]); gr.addColorStop(1, f.iris[1]);
  g.fillStyle = gr; g.beginPath(); g.ellipse(lx, ly + h * .02, iw, ih, 0, 0, 7); g.fill();
  g.strokeStyle = f.iris[0]; g.lineWidth = .006; g.stroke();
  g.fillStyle = '#1c1022'; g.beginPath(); g.ellipse(lx, ly + h * .0, iw * (f.slit ? .36 : .5), ih * (f.slit ? .62 : .52), 0, 0, 7); g.fill();
  g.fillStyle = f.iris[1]; g.globalAlpha = .55; g.beginPath(); g.ellipse(lx, ly + ih * .66, iw * .58, ih * .22, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  // まぶたの影
  g.fillStyle = 'rgba(50,20,70,.22)'; g.beginPath(); g.ellipse(0, -h * .60, w * .62, h * .30, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(lx - iw * .34, ly - ih * .42, iw * .36, ih * .27, -.3, 0, 7); g.fill();
  g.beginPath(); g.ellipse(lx + iw * .40, ly + ih * .36, iw * .16, ih * .12, 0, 0, 7); g.fill();
  if (o.star) { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? iw * .16 : iw * .5; g.lineTo(lx + iw * .1 + Math.cos(a) * r, ly - ih * .1 + Math.sin(a) * r); } g.fill(); }
  g.restore();
  const lid = o.lid || 0; // 0 開く ～ 1 とじる（上まぶた）
  if (lid > 0) { g.save(); shape(); g.clip(); g.fillStyle = o.skin || '#fff'; const yy = -h / 2 + h * lid; g.beginPath(); g.moveTo(-w, -h); g.lineTo(w, -h); g.lineTo(w, yy + sx * (o.tilt || 0) * w); g.lineTo(-w, yy - sx * (o.tilt || 0) * w); g.fill(); g.restore(); }
  // 上まつげ：外へ 細く はねる太い線
  g.fillStyle = INK; g.beginPath(); const N = 22, a0 = Math.PI * 1.03, a1 = Math.PI * 1.97, P = [], Q = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + (a1 - a0) * u, out = sx > 0 ? u : 1 - u, th = .0045 + .0125 * Math.sin(Math.PI * Math.min(1, u * .9 + .05)) + .006 * out; let px = Math.cos(a) * w * .5, py = Math.sin(a) * h * .5; if (lid > 0) py = Math.max(py, -h / 2 + h * lid + (px / w) * sx * (o.tilt || 0) * w * 2 * sx * sx); P.push([px, py + .003]); Q.push([px * (1 + .05 * out), py - th]); }
  P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); Q.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = f.lash === 0 ? .001 : .0075; g.beginPath(); g.moveTo(sx * w * .47, -h * (.12 - lid * .3)); g.lineTo(sx * w * (.62 + (f.sharp ? .06 : 0)), -h * (.24 - lid * .3) - (f.sharp ? .01 : 0)); g.stroke();
  g.lineWidth = .0045; g.globalAlpha = .75; g.beginPath(); g.ellipse(0, 0, w * .5, h * .5, 0, Math.PI * .22, Math.PI * .78); g.stroke(); g.globalAlpha = 1;
  g.restore();
}
function brow(g, f, sx, tilt, up) {
  const y = (f.brow || f.ey + f.h * .5 + .042) + up, x = sx * f.ex; g.strokeStyle = INK; g.lineWidth = .011; g.lineCap = 'round'; g.globalAlpha = .85; g.beginPath();
  g.moveTo(x - sx * f.w * .34, y - tilt * .032); g.quadraticCurveTo(x, y + .012, x + sx * f.w * .36, y + tilt * .026); g.stroke(); g.globalAlpha = 1;
}
function mouth(g, f, m) {
  g.save(); g.translate(0, f.my); g.scale(1, -1); g.strokeStyle = INK; g.lineWidth = .0095; g.lineCap = 'round'; g.lineJoin = 'round'; const w = f.mw;
  const open = (W, H, tongue = 1) => { const sh = () => { g.beginPath(); g.moveTo(-W, 0); g.quadraticCurveTo(0, H * .22, W, 0); g.quadraticCurveTo(W * .92, H, 0, H); g.quadraticCurveTo(-W * .92, H, -W, 0); g.closePath(); }; sh(); g.fillStyle = '#8c2238'; g.fill(); if (tongue) { g.save(); g.clip(); g.fillStyle = '#ff8a94'; g.beginPath(); g.ellipse(0, H * 1.02, W * .62, H * .42, 0, 0, 7); g.fill(); g.restore(); } sh(); g.stroke(); };
  if (m === 'w') { g.beginPath(); if (f.nose && f.nose[0] !== 'h' && !f.fang) { g.moveTo(-w, 0); g.quadraticCurveTo(-w * .5, w * .62, 0, 0); g.quadraticCurveTo(w * .5, w * .62, w, 0); } else { g.moveTo(-w, 0); g.quadraticCurveTo(0, w * .62, w, 0); } g.stroke(); if (f.fang) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .42, w * .24); g.lineTo(w * .62, w * .72); g.lineTo(w * .78, w * .12); g.fill(); g.lineWidth = .006; g.stroke(); } }
  else if (m === 'D') { open(w * 1.12, w * 1.35); if (f.fang) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .5, .006); g.lineTo(w * .62, w * .42); g.lineTo(w * .82, .004); g.fill(); } }
  else if (m === 'd') open(w * .8, w * .85); else if (m === 'O') { g.beginPath(); g.ellipse(0, w * .45, w * .42, w * .56, 0, 0, 7); g.fillStyle = '#8c2238'; g.fill(); g.stroke(); }
  else if (m === 'n') { g.beginPath(); g.moveTo(-w * .7, w * .4); g.quadraticCurveTo(0, -w * .25, w * .7, w * .4); g.stroke(); }
  else if (m === '~') { g.beginPath(); g.moveTo(-w, w * .2); g.quadraticCurveTo(-w * .6, -w * .3, -w * .25, w * .15); g.quadraticCurveTo(w * .1, w * .6, w * .4, w * .15); g.quadraticCurveTo(w * .7, -w * .2, w, w * .2); g.stroke(); }
  else if (m === 'A') { g.beginPath(); g.moveTo(-w * .95, w * .95); g.quadraticCurveTo(-w * .9, -w * .1, 0, -w * .1); g.quadraticCurveTo(w * .9, -w * .1, w * .95, w * .95); g.quadraticCurveTo(0, w * .55, -w * .95, w * .95); g.closePath(); g.fillStyle = '#8c2238'; g.fill(); g.stroke(); }
  else if (m === '-') { g.beginPath(); g.moveTo(-w * .7, w * .12); g.lineTo(w * .7, w * .12); g.stroke(); }
  else if (m === 's') { g.beginPath(); g.moveTo(-w * .7, w * .12); g.quadraticCurveTo(w * .1, w * .5, w * .95, -w * .28); g.stroke(); }
  g.restore();
}
// n ふつう k まばたき h 笑う g はしゃぐ s しょんぼり c 泣く d 目がまわる a 本気 o びっくり t 話す u にやり
export const EX = {
  n: { m: 'w' }, k: { shut: 'k', m: 'w' }, h: { shut: 'h', m: 'D', ck: 1.5 }, g: { m: 'D', star: 1, up: .012, ck: 1.4 }, s: { m: 'n', b: -1, lid: .16, ly: .5 }, c: { shut: 'c', m: 'A', b: -1, tear: 1 },
  d: { spin: 1, m: '~' }, a: { m: '-', b: 1.1, lid: .17, tilt: .16, up: -.012 }, o: { m: 'O', iris: .74, up: .024 }, t: { m: 'd' }, u: { m: 's', lid: .26, b: .35 },
};
export function drawFace(id, ex, o = {}) {
  const f = FACE[id], e = EX[ex] || EX.n, S = o.size || 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  const k = S / FR.s; g.setTransform(k, 0, 0, -k, -FR.x0 * k, S + FR.y0 * k);
  for (const sx of [-1, 1]) { const x = sx * f.cx, r = .05, gr = g.createRadialGradient(x, f.cy, 0, x, f.cy, r); gr.addColorStop(0, f.ck + 'cc'); gr.addColorStop(.5, f.ck + '88'); gr.addColorStop(1, f.ck + '00'); g.globalAlpha = Math.min(1, .62 * (e.ck || 1)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, f.cy, r, r * .72, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  for (const sx of [-1, 1]) { eye(g, f, sx, { ...e, lx: o.lx, ly: (e.ly || 0) + (o.ly || 0), skin: o.skin }); if (e.b || e.up || ex === 'n' || ex === 't') brow(g, f, sx, e.b ? e.b : -.22, e.up || 0); }
  if (f.glass) { g.strokeStyle = '#37406e'; g.lineWidth = .011; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * f.ex, f.ey - .004, f.w * .66, f.h * .6, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-f.ex + f.w * .66, f.ey); g.quadraticCurveTo(0, f.ey + .03, f.ex - f.w * .66, f.ey); g.stroke(); }
  if (f.nose) { const [t, c, y] = f.nose; g.fillStyle = c; g.save(); g.translate(0, y); if (t === 'o') { g.beginPath(); g.ellipse(0, 0, .021, .0145, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-.006, .005, .006, .0035, 0, 0, 7); g.fill(); } else if (t === 'O') { g.beginPath(); g.ellipse(0, 0, .034, .022, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-.01, .008, .009, .004, 0, 0, 7); g.fill(); } else if (t === 'v') { g.beginPath(); g.moveTo(-.017, .008); g.quadraticCurveTo(0, .014, .017, .008); g.quadraticCurveTo(.006, -.012, 0, -.012); g.quadraticCurveTo(-.006, -.012, -.017, .008); g.fill(); } else if (t === 'h') { g.strokeStyle = c; g.lineWidth = .0065; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.007, -.001); g.quadraticCurveTo(.002, -.007, .009, .001); g.stroke(); } else if (t === 'n') for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * .03, 0, .008, .0055, 0, 0, 7); g.fill(); } g.restore(); }
  mouth(g, f, o.talk && e.m === 'w' ? 'd' : e.m);
  if (f.w3) { g.strokeStyle = INK; g.globalAlpha = .5; g.lineWidth = .0055; g.lineCap = 'round'; for (const s of [-1, 1]) for (const d of [.012, -.016]) { g.beginPath(); g.moveTo(s * .235, .605 + d); g.lineTo(s * .335, .612 + d * 2.1); g.stroke(); } g.globalAlpha = 1; }
  if (f.dots) { g.fillStyle = INK; g.globalAlpha = .55; for (const s of [-1, 1]) for (const [x, y] of [[.055, .585], [.082, .597], [.078, .572]]) { g.beginPath(); g.arc(s * x, y, .0045, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (e.tear) { for (const s of [-1, 1]) { const gr = g.createLinearGradient(0, f.ey, 0, f.ey - .22); gr.addColorStop(0, '#c9f0ffee'); gr.addColorStop(1, '#7fcdf5cc'); g.fillStyle = gr; g.beginPath(); g.moveTo(s * (f.ex - .022), f.ey - .02); g.lineTo(s * (f.ex + .034), f.ey - .02); g.quadraticCurveTo(s * (f.ex + .07), f.ey - .13, s * (f.ex + .05), f.ey - .2); g.quadraticCurveTo(s * (f.ex + .02), f.ey - .225, s * (f.ex - .012), f.ey - .19); g.closePath(); g.fill(); } }
  if (ex === 's') { g.fillStyle = '#a8e2fb'; g.strokeStyle = '#5fb4dc'; g.lineWidth = .004; g.beginPath(); const x = f.ex + f.w * .45, y = f.ey - f.h * .55; g.moveTo(x, y + .03); g.quadraticCurveTo(x + .024, y - .005, x, y - .012); g.quadraticCurveTo(x - .024, y - .005, x, y + .03); g.fill(); g.stroke(); }
  return cv;
}
