// ===== はじめの 3分：光る岩塚 → 宝箱 → 大灯籠に 火を ともす。めあての 場所を さす 矢印 =====
// 新しい世界だけ。出発点の となりに 光る岩を つみ、中に 最初の 宝箱を かくす
function makeIwa() {
  const al = [...S.objs].find(o => o.k === 'altar'); if (!al) return; al.off = 1; const SX = al.x + 2, dir = Math.sign(S.spawn[0] - SX) || 1, cx = SX + dir * 13;
  for (const t of [...S.trs.values()]) if (t.x > cx - 7 && t.x < cx + 9) delTree(t);
  for (const o of [...S.objs]) if (o !== al && o.x > cx - 7 && o.x < cx + 8 && Math.abs(o.y - S.spawn[1]) < 14) delObj(o);
  const g = x => groundY(x, S.spawn[1] - 26), base = Math.min(g(cx), g(cx + 1)), H = [2, 3, 4, 5, 5, 5, 5, 4, 3, 1], id = T.stone;
  for (let i = 0; i < H.length; i++) { const x = cx - 4 + i, gy = g(x); for (let y = base - H[i]; y < Math.max(base, gy); y++) { S.liq[idx(x, y)] = 0; if (y >= base) { setTile(x, y, T.dirt); continue; } if (solidAt(x, y)) continue; const e = (i * 7 + (base - y) * 5) % 11; setTile(x, y, e === 3 ? T.coal : e === 7 ? T.copper : id); } }
  for (let a = 0; a < 2; a++) { for (let b = 1; b <= 2; b++) setTile(cx + a, base - b, 0); if (TD[tAt(cx + a, base)].fall) setTile(cx + a, base, T.dirt); }
  addObj({ k: 'chest', x: cx, y: base - 2, nat: 1, lv: 1, inv: null, iwa: 1 }); S.flags.iwa = { x: cx, y: base, lv: 0 }; markAll();
}
const iwaBox = () => { const w = S.flags.iwa; return w && [...nearObjs(w.x, w.y, 6)].find(o => o.iwa); };
const inIwa = (x, y) => { const w = S.flags.iwa; return w && !w.end && x >= w.x - 4 && x <= w.x + 5 && y < w.y && y >= w.y - 5; };
function stepIwa() {
  const w = S.flags.iwa; if (!w || w.end) return; /* はなれている間は ふつうの きらめき掘りの じゃまを しない */ if (Math.abs((P.x >> 4) - w.x) > 18 || Math.abs((P.y >> 4) - w.y) > 12) { if (S.spk && inIwa(S.spk.x, S.spk.y)) S.spk = null; return; }
  if (S.spk && inIwa(S.spk.x, S.spk.y)) { S.spk.lv = Math.min(S.spk.lv, 5); w.lv = S.spk.lv; S.spk.t = 170; if (!solidAt(S.spk.x, S.spk.y)) S.spk = null; }
  if (S.tick % 6) return; const o = iwaBox(); if (!o || o.inv) { w.end = 1; if (S.spk && S.spk.t > 160) S.spk = null; return; }
  if (!w.open) { let n = 0; for (let y = 0; y < 2; y++) for (const a of [-1, 2]) if (!solidAt(o.x + a, o.y + y)) n++; for (let a = 0; a < 2; a++) if (!solidAt(o.x + a, o.y - 1)) n++; if (n > 1) { w.open = 1; const x = o.x * 16 + 16, y = o.y * 16 + 14; sfx('chest', x, y); FX.ring(x, y, 14, [255, 230, 140]); FX.spark(x, y, 34, [255, 230, 140], 2.2); G.stop(5); G.shake(5); } }
  if (S.spk) return; let b = null, bd = 1e9; const [cx, cy] = center();
  for (let y = w.y - 5; y < w.y; y++) for (let x = w.x - 4; x <= w.x + 5; x++) { if (!solidAt(x, y) || supportOK(x, y) || solidAt(x - 1, y) && solidAt(x + 1, y) && solidAt(x, y - 1)) continue; const d = Math.hypot(x * 16 + 8 - cx, y * 16 + 8 - cy); if (d < bd) { bd = d; b = [x, y]; } }
  if (b) S.spk = { x: b[0], y: b[1], lv: w.lv || 0, t: 170 };
}
// 最初の 宝箱：画面を ひらかず、中身が とびだして すぐ 身につく
function openFirst(o) {
  if (!o.iwa || o.inv || S.flags.first) return false; o.inv = new Array(20).fill(null); S.flags.first = 1; S.flags.c_acc_cloud = 1; const x = o.x * 16 + 16, y = o.y * 16 + 4;
  let j = P.eq.acc.indexOf(null); if (j >= 0) { P.eq.acc[j] = 'acc_cloud'; S.seen.acc_cloud = 1; } else drop('acc_cloud', 1, x, y);
  for (const [k, n, v] of [['torch', 12, -2], ['jelly', 3, 0], ['coin', 25, 2]]) drop(k, n, x, y, v, -5); G.look(); UI.dirty = true;
  sfx('open', x, y); sfx('goal'); G.stop(6); G.shake(5); G.flash = .35; FX.ring(x, y, 14, [190, 225, 255]); FX.spark(x, y, 46, [210, 235, 255], 2.6); FX.puff(x, y, 14, [235, 244, 255]);
  card('acc_cloud', '身につけた！', '雲の びん', '空中で もう1回 ジャンプできる'); return true;
}
// 大灯籠の 最初の 火：うばわれた 3つの 火だねの ありかへ 光が 飛ぶ（森・夜の空・地の底）
let wispL = [];
function lightFirst(o) {
  if (!o || !o.off) return false; o.off = 0; markAll(); if (S.flames || count('flame1') || count('flame2') || count('flame3')) return false; const [x, y] = S.spawnA; sfx('flame'); G.flash = .8; G.shake(8); G.stop(6); FX.spark(x, y, 60, [255, 214, 120], 3.2); FX.ring(x, y, 14, [255, 214, 120]);
  let f = 1; for (let d = 1; d < WW; d++) { if (S.bio[clamp((x >> 4) + d, 0, WW - 1)] === B.forest) break; if (S.bio[clamp((x >> 4) - d, 0, WW - 1)] === B.forest) { f = -1; break; } }
  wispL = [[f * 5.2, -.5, [130, 235, 120]], [-f * 2.4, -4.6, [130, 185, 255]], [f * .8, 4.4, [255, 140, 70]]].map(([vx, vy, c], i) => ({ x, y, vx, vy, c, t: -40 - i * 34 }));
  UI.banner('大灯籠に 火が ともった', 'うばわれた 3つの 火だねを とりもどそう'); save(); return true;
}
function stepWisp() { for (const w of wispL) { if (++w.t < 0) { continue; } if (w.t === 0) { sfx('spark', w.x, w.y, 1, 1.3); FX.ring(w.x, w.y, 9, w.c); } const k = Math.min(1, w.t / 45); w.x += w.vx * k; w.y += w.vy * k + Math.sin(w.t * .11) * .8; if (w.t % 2 === 0) FX.spark(w.x, w.y, 2, w.c, .5); } if (wispL.length && wispL.every(w => w.t > 170)) wispL = []; }
function drawWisp() { for (const w of wispL) if (w.t >= 0) { R.glow(w.x, w.y, 58, w.c[0], w.c[1], w.c[2], .9); R.glow(w.x, w.y, 18, 255, 255, 255, .9); } }
// めあての 場所（ドット）。序盤の めあてだけ。なければ null
let mkC = null, mkT = -99;
function markAt() {
  if (!SET.goal || S.tick - mkT < 10 && S.tick >= mkT) return SET.goal ? mkC : null; mkT = S.tick; const i = S.flags.goal || 0, w = S.flags.iwa, X = P.x + 10; mkC = null;
  if (i === 0 && w && !w.end) { if (S.spk) mkC = [S.spk.x * 16 + 8, S.spk.y * 16 - 4]; } else if (i === 1) { const o = iwaBox(); if (o) mkC = [o.x * 16 + 16, o.y * 16 - 4]; } else if (i === 2) mkC = [S.spawnA[0], S.spawnA[1] - 56];
  else if (i === 3) { let d = 1e9; for (const t of S.trs.values()) { const q = Math.abs(t.x * 16 + 8 - X) + Math.abs(t.y * 16 - P.y) * 1.5; if (t.k < 5 && q < d) { d = q; mkC = [t.x * 16 + 8, t.y * 16 - 62]; } } }
  else if (i === 5) { let d = 1e9; for (const o of S.objs) if (o.k === 'chest' && o.nat && !o.inv && o.lv === 1 && !o.iwa) { const q = Math.hypot(o.x - S.spawn[0], o.y - S.spawn[1]); if (q < d) { d = q; mkC = [o.x * 16 + 16, o.y * 16 - 4]; } } }
  return mkC;
}
function drawMark() {
  if (G.boss || G.race || G.raid || G.sumo || G.mato) return; const m = markAt(); if (!m) return; const cx = R.cam.x, cy = R.cam.y, b = Math.abs(Math.sin(S.tick * .09)) * 5; let x = m[0], y = m[1], d = 0;
  const top = 64, L = cx + 26, Q = cx + R.vw - 26; if (x < L) { x = L; d = -1; } else if (x > Q) { x = Q; d = 1; } else if (y > cy + R.vh - 70) { y = cy + R.vh - 70; } y = clamp(y, cy + top, cy + R.vh - 70);
  for (const [o, c] of [[2, rgba(30, 18, 12, 230)], [0, rgba(255, 226, 120)]]) for (let i = 0; i < 6; i++) { const h = (6 - i) * 2 + o * 2, w = 2 + (o ? 2 : 0); if (d) R.q(SPR.px, x + d * (i * 2 - 6 + b * .8) - w / 2, y - h / 2, w, h, false, c, EMI); else R.q(SPR.px, x - h / 2, y - 14 - b + i * 2 - (o ? 1 : 0), h, w, false, c, EMI); }
}
