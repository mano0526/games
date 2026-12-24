/* みててね。 — 音。全部その場で合成する（音のファイルは使わない） */
(function () {
'use strict';
let ac, master, bgmBus, sfxBus, rev, noiseB, piano = {}, cur = null, timer = 0, vol = { m: 1, b: .7, s: .8 }, duck = 1;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function note(s) { if (typeof s === 'number') return s; const m = /^([A-G])([#b]?)(\d)$/.exec(s); return m ? N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 : 0; }
function init() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
  master = ac.createGain(); const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; master.connect(cp); cp.connect(ac.destination);
  bgmBus = ac.createGain(); sfxBus = ac.createGain(); bgmBus.connect(master); sfxBus.connect(master);
  const L = ac.sampleRate * 2.2 | 0, ib = ac.createBuffer(2, L, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ib.getChannelData(ch); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
  rev = ac.createConvolver(); rev.buffer = ib; const rg = ac.createGain(); rg.gain.value = .5; rev.connect(rg); rg.connect(bgmBus);
  noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noiseB.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  setVol(); timer = setInterval(tick, 40); if (want) { const w = want; want = null; play(w); }
}
function setVol(v) { if (v) Object.assign(vol, v); if (!ac) return; let g = 1; try { g = window.NetDB ? NetDB.vol.get() : 1; } catch (e) { } master.gain.value = vol.m * g; bgmBus.gain.setTargetAtTime(vol.b * .62 * duck, ac.currentTime, .15); sfxBus.gain.value = vol.s * .8; }
/* ピアノ：倍音を足して先に波形を作っておき、速さを変えて鳴らす */
function pbuf(root) {
  if (piano[root]) return piano[root]; const sr = 32000, L = sr * 2.6 | 0, b = ac.createBuffer(1, L, sr), d = b.getChannelData(0), f = mtof(root);
  for (let k = 1; k <= 9; k++) { const fk = f * k * Math.sqrt(1 + .0004 * k * k); if (fk > 14000) break; const a = [0, 1, .52, .34, .2, .15, .09, .07, .04, .03][k], dc = 1.5 + k * .95 + (root - 48) * .02, w = 2 * Math.PI * fk / sr, w2 = w * 1.0011; for (let i = 0; i < L; i++) { const e = Math.exp(-dc * i / sr) * a; d[i] += (Math.sin(w * i) + Math.sin(w2 * i + 1)) * .5 * e; } }
  let mx = 0; for (let i = 0; i < L; i++) { if (i < 60) d[i] *= i / 60; if (i > L - 3000) d[i] *= (L - i) / 3000; if (i < 500) d[i] += (Math.random() - .5) * .08 * (1 - i / 500); mx = Math.max(mx, Math.abs(d[i])); } for (let i = 0; i < L; i++) d[i] /= mx; return piano[root] = b;
}
function pno(t, n, v, o) { n = note(n); const root = Math.round(n / 6) * 6, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = pbuf(root); s.playbackRate.value = Math.pow(2, (n - root + ((o && o.det) || 0)) / 12); g.gain.value = v * .5; s.connect(g); g.connect((o && o.bus) || bgmBus); if (!o || !o.dry) g.connect(rev); s.start(t); if (o && o.len) { g.gain.setValueAtTime(v * .5, t + o.len); g.gain.linearRampToValueAtTime(0, t + o.len + .12); s.stop(t + o.len + .15); } }
function osc(t, f, len, type, v, o) {
  o = o || {}; const s = ac.createOscillator(), g = ac.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.tt || len)); if (o.det) s.detune.value = o.det;
  const a = o.a || .004; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (o.hold) g.gain.setValueAtTime(v, t + len * o.hold); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  let out = g; if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f2.frequency.exponentialRampToValueAtTime(o.lpTo, t + len); f2.Q.value = o.q || 1; g.connect(f2); out = f2; }
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vr || 5; lg.gain.value = o.vib; l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(t + len + .05); }
  s.connect(g); out.connect(o.bus || sfxBus); if (o.rev) out.connect(rev); s.start(t); s.stop(t + len + .05);
}
function noise(t, len, v, o) { o = o || {}; const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noiseB; s.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 2000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + len); f.Q.value = o.q || 1; g.gain.setValueAtTime(o.a ? .0001 : v, t); if (o.a) g.gain.linearRampToValueAtTime(v, t + o.a); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(o.bus || sfxBus); if (o.rev) g.connect(rev); s.start(t, Math.random() * .5); s.stop(t + len + .05); }

/* ---- 曲 ---- 主題「みててね」= ミ・ソ・ファ#・シ を全部の曲にしのばせる */
const sp = s => s.trim().split(/\s+/);
const TR = {
  title: { bpm: 76, len: 128, step(i, t, d) {
    const ch = [['E3', 'B3', 'D4', 'G4'], ['C3', 'G3', 'B3', 'E4'], ['A2', 'E3', 'C4', 'G4'], ['B2', 'F#3', 'A3', 'D#4']][(i >> 4) % 4]; const k = i % 16;
    if (k % 4 === 0) pno(t, ch[k / 4], .34); if (k === 0) pad(t, ch, d * 16, .035, 9);
    const m = { 0: 'E5', 4: 'G5', 8: 'F#5', 12: 'B4', 32: 'C5', 38: 'E5', 40: 'D5', 48: 'D#5', 56: 'B4', 64: 'E5', 68: 'G5', 72: 'F#5', 76: 'B5', 92: 'A5', 96: 'G5', 104: 'E5', 112: 'F5', 120: 'D#5' }[i]; if (m) pno(t, m, .6);
    if (i % 32 === 30) drip(t, 88 + (i % 3) * 3); if (i === 118) osc(t, 1975, .5, 'square', .012, { bus: bgmBus, to: 1865, rev: 1 }); } },
  day: { bpm: 104, len: 128, step(i, t, d) {
    const ci = (i >> 4) % 8, ch = [['E', 'G', 'B', 'D'], ['C', 'E', 'G', 'B'], ['A', 'C', 'E', 'G'], ['B', 'D', 'F#', 'A'], ['E', 'G', 'B', 'D'], ['C', 'E', 'G', 'B'], ['F', 'A', 'C', 'E'], ['B', 'D#', 'F#', 'A']][ci], k = i % 16;
    if (k % 8 === 0) osc(t, mtof(note(ch[0] + '2')), d * 5, 'triangle', .2, { bus: bgmBus, lp: 700 }); if (k === 6 || k === 14) osc(t, mtof(note(ch[2] + '2')), d * 2, 'triangle', .14, { bus: bgmBus, lp: 700 });
    if ([2, 5, 10, 13].includes(k)) { ch.slice(1).forEach((n, j) => pno(t + j * .008, n + (n === 'B' || n === 'A' ? '3' : '4'), .2, { len: d * 1.6 })); }
    if (k % 4 === 0) noise(t, .05, .05, { f: 7000, bus: bgmBus, type: 'highpass' }); if (k % 8 === 4) noise(t, .1, .07, { f: 1800, q: .7, bus: bgmBus }); if (k % 8 === 0) osc(t, 110, .13, 'sine', .3, { to: 45, bus: bgmBus });
    const A = 'E5 . . G5 . . F#5 . B4 . . . D5 . E5 . | G5 . . E5 . . D5 . B4 . . . . . B4 D5 | C5 . . E5 . . G5 . F#5 . E5 . D5 . C5 . | B4 . . . F#5 . . . D#5 . . . . . . .'.replace(/\| /g, ''), M = sp(A), n = M[i % 64];
    if (n !== '.') { const hi = i >= 64; osc(t, mtof(note(n) + (hi ? 12 : 0)), d * 2.4, 'square', hi ? .03 : .042, { bus: bgmBus, lp: 2600, vib: 12, rev: 1 }); if (hi) pno(t, n, .3); }
    if (i % 64 === 62) osc(t, mtof(note('F6')), .3, 'sine', .03, { bus: bgmBus, to: mtof(note('E6')), rev: 1 }); } },
  night: { bpm: 66, len: 128, step(i, t, d) {
    const ci = (i >> 4) % 8, k = i % 16, ch = [['E2', 'B2', 'G3', 'F#4'], ['C2', 'G2', 'E3', 'B3'], ['A2', 'E3', 'C4', 'B4'], ['A#2', 'E3', 'C#4', 'G4'], ['E2', 'B2', 'G3', 'D4'], ['F2', 'C3', 'A3', 'E4'], ['C2', 'G2', 'D#4', 'F#4'], ['B2', 'F#3', 'A3', 'D#4']][ci];
    if (k % 2 === 0) { const a = [0, 1, 2, 3, 2, 1, 2, 1][k / 2]; pno(t + Math.random() * .012, ch[a], .3 - a * .02); } if (k === 0) pad(t, ch.slice(1), d * 17, .03, 14);
    const m = { 4: 'E5', 7: 'G5', 10: 'F#5', 14: 'B4', 36: 'C5', 39: 'E5', 42: 'B4', 52: 'G4', 58: 'C#5', 68: 'E5', 71: 'G5', 74: 'A5', 78: 'F#5', 84: 'E5', 88: 'C5', 100: 'D#5', 106: 'F#5', 116: 'D#5' }[i]; if (m) pno(t, m, .5);
    if (i % 32 === 21) drip(t, 91 - (i >> 5) * 2); if (k === 0 || k === 2) osc(t, 52, .22, 'sine', k ? .1 : .16, { to: 38, bus: bgmBus }); } },
  live: { bpm: 158, len: 128, step(i, t, d) {
    const ci = (i >> 4) % 8, k = i % 16, rt = ['E', 'C', 'G', 'D', 'E', 'C', 'A', 'B'][ci], q = { E: ['E', 'G', 'B'], C: ['C', 'E', 'G'], G: ['G', 'B', 'D'], D: ['D', 'F#', 'A'], A: ['A', 'C', 'E'], B: ['B', 'D#', 'F#'] }[rt];
    if (k % 4 === 0) osc(t, 150, .14, 'sine', .42, { to: 42, bus: bgmBus }); if (k % 8 === 4) { noise(t, .13, .16, { f: 1900, q: .6, bus: bgmBus }); } if (k % 4 === 2) noise(t, .05, .08, { f: 8000, type: 'highpass', bus: bgmBus });
    osc(t, mtof(note(rt + '2') + (k % 4 === 2 ? 12 : 0)), d * .9, 'sawtooth', .085, { lp: 520 + 500 * hype, lpTo: 200, q: 5, bus: bgmBus });
    osc(t, mtof(note(q[(k * 2) % 3] + (k % 8 < 4 ? '5' : '6'))), d * .8, 'square', .016 + .012 * hype, { bus: bgmBus, lp: 3800 }); if (k === 0 || k === 6 || k === 11) q.forEach(n => pno(t, n + '4', .2, { len: d * 2, dry: 1 }));
    const M = sp('E5 . E5 G5 . G5 F#5 . B5 . . . A5 . G5 . | E5 . E5 G5 . G5 C6 . B5 . . . G5 . . . | D5 . D5 G5 . A5 B5 . . A5 . G5 . . D5 . | F#5 . F#5 A5 . F#5 E5 . D5 . . . . . B4 D5'.replace(/\| /g, '')), n = M[i % 64]; if (n !== '.' && (i >= 64 || hype > .45)) osc(t, mtof(note(n)), d * 1.8, 'square', .05, { bus: bgmBus, lp: 3200, vib: 14, rev: 1 }); } },
  bad: { bpm: 60, len: 64, step(i, t, d) {
    const k = i % 16; if (k === 0) { osc(t, mtof(note(i % 32 ? 'F1' : 'E1')), d * 17, 'sawtooth', .1, { a: .8, lp: 180, bus: bgmBus, hold: .7 }); pad(t, i % 32 ? ['B3', 'F4', 'C5'] : ['E3', 'A#3', 'D#4'], d * 16, .026, 34); }
    const m = { 2: 'E4', 8: 'G4', 14: 'F#4', 20: 'B3', 34: 'E4', 40: 'G4', 46: 'F4', 52: 'A#3' }[i]; if (m) { pno(t, m, .55, { det: -.18 + Math.random() * .2 }); }
    if (k % 8 === 0) osc(t, 60, .3, 'sine', .3, { to: 34, bus: bgmBus }); if (k % 8 === 1) osc(t, 55, .3, 'sine', .2, { to: 32, bus: bgmBus });
    if (Math.random() < .09) noise(t, .04 + Math.random() * .12, .035, { f: 600 + Math.random() * 5000, q: 6, bus: bgmBus }); if (i === 30) osc(t, 2093, 1.2, 'square', .008, { to: 1975, bus: bgmBus, rev: 1 }); } },
  warm: { bpm: 72, len: 128, step(i, t, d) {
    const ci = (i >> 4) % 8, k = i % 16, ch = [['G2', 'D3', 'B3', 'D4'], ['D3', 'A3', 'F#4', 'A4'], ['E2', 'B2', 'G3', 'B3'], ['C3', 'G3', 'E4', 'G4'], ['G2', 'D3', 'B3', 'D4'], ['B2', 'F#3', 'D4', 'F#4'], ['C3', 'G3', 'E4', 'G4'], ['D3', 'A3', 'C4', 'F#4']][ci];
    if (k % 2 === 0) pno(t, ch[[0, 1, 2, 3, 2, 3, 2, 1][k / 2]], .3); if (k === 0) pad(t, ch, d * 17, .035, 5);
    const m = { 0: 'E5', 6: 'G5', 8: 'F#5', 14: 'B5', 32: 'B5', 38: 'A5', 40: 'G5', 46: 'E5', 56: 'D5', 64: 'E5', 70: 'G5', 72: 'F#5', 78: 'D6', 88: 'C6', 96: 'B5', 104: 'A5', 108: 'G5', 112: 'A5' }[i]; if (m) pno(t, m, .58); } },
};
function pad(t, ns, len, v, det) { ns.forEach((n, i) => { for (const s of [-1, 1]) osc(t, mtof(note(n)), len, 'sawtooth', v * .5, { a: len * .3, hold: .6, lp: 900, det: s * det + i, bus: bgmBus, rev: 1 }); }); }
function drip(t, n) { osc(t, mtof(n), .5, 'sine', .05, { to: mtof(n + 5), tt: .08, bus: bgmBus, rev: 1 }); }
let hype = .3, want = null;
function play(name) { if (!ac) { want = name; return; } if (cur && cur.name === name) return; if (!TR[name]) { cur = null; return; } cur = { name, i: 0, t: ac.currentTime + .08 }; }
function tick() { if (!ac || !cur) return; const T = TR[cur.name], d = 60 / T.bpm / 4; if (cur.t < ac.currentTime - .3) cur.t = ac.currentTime + .05; while (cur.t < ac.currentTime + .16) { try { T.step(cur.i, cur.t, d); } catch (e) { console.error(e); } cur.i = (cur.i + 1) % T.len; cur.t += d; } }

/* ---- 効果音 ---- */
let combo = 0;
const FX = {
  down(t) { noise(t, .018, .5, { f: 3200, q: 1.2 }); osc(t, 900, .02, 'square', .1, { to: 400 }); },
  up(t) { noise(t, .014, .28, { f: 4600, q: 1.4 }); },
  hover(t) { osc(t, 1320, .025, 'triangle', .05); },
  ok(t) { osc(t, 880, .07, 'square', .1); osc(t + .055, 1318, .12, 'square', .1); },
  back(t) { osc(t, 700, .06, 'square', .09); osc(t + .05, 466, .1, 'square', .09); },
  open(t) { [523, 784, 1046].forEach((f, i) => osc(t + i * .028, f, .07, 'triangle', .16)); },
  close(t) { [784, 523].forEach((f, i) => osc(t + i * .03, f, .06, 'triangle', .14)); },
  err(t) { osc(t, 220, .16, 'square', .15); osc(t, 311, .16, 'square', .12); osc(t + .17, 208, .26, 'square', .14); },
  notify(t) { osc(t, 1318, .16, 'sine', .28, { rev: 1 }); osc(t + .09, 1976, .34, 'sine', .24, { rev: 1 }); osc(t + .09, 3951, .16, 'sine', .05); },
  msg(t) { osc(t, 620, .07, 'sine', .3, { to: 980 }); osc(t + .07, 1240, .12, 'sine', .16); },
  send(t) { osc(t, 480, .09, 'triangle', .26, { to: 1100 }); noise(t, .06, .08, { f: 2000, to: 6000 }); },
  type(t) { noise(t, .012, .22, { f: 2400 + Math.random() * 1600, q: 2 }); },
  voice(t, o) { const b = o && o.f || 520; osc(t, b * (1 + Math.random() * .16), .045, 'triangle', .13, { to: b * .92, lp: 2400 }); },
  start(t) { noise(t, .7, .22, { f: 300, to: 7000, a: .5, q: .8 }); [0, .1, .2, .3].forEach((x, i) => osc(t + x, [659, 784, 740, 988][i], .16, 'square', .11, { rev: 1 })); const u = t + .62; [329, 494, 659, 988, 1319].forEach((f, i) => { osc(u, f, .9, i > 2 ? 'square' : 'sawtooth', .055, { lp: 3200, rev: 1 }); }); osc(u, 130, .3, 'sine', .5, { to: 40 }); noise(u, .5, .2, { f: 6000, type: 'highpass' }); [0, .06, .12, .18, .24].forEach((x, i) => osc(u + .1 + x, 1319 * Math.pow(2, i * 2 / 12), .16, 'sine', .08, { rev: 1 })); },
  count(t) { osc(t, 660, .12, 'square', .12); },
  end(t) { [988, 740, 784, 659].forEach((f, i) => osc(t + i * .12, f, .22, 'triangle', .16, { rev: 1 })); noise(t + .5, .3, .08, { f: 3000, to: 200 }); },
  pick(t) { combo = Math.min(combo + 1, 12); const f = 660 * Math.pow(2, combo / 12); osc(t, f, .09, 'square', .13); osc(t + .05, f * 1.5, .14, 'square', .11, { rev: 1 }); },
  zap(t) { combo = Math.min(combo + 1, 12); noise(t, .09, .4, { f: 5000, to: 500, q: .7 }); osc(t, 900 + combo * 60, .1, 'sawtooth', .13, { to: 120 }); osc(t, 160, .09, 'sine', .4, { to: 60 }); },
  miss(t) { combo = 0; osc(t, 180, .22, 'sawtooth', .16, { to: 90, lp: 900 }); },
  hurt(t) { combo = 0; osc(t, 130, .28, 'sine', .6, { to: 38 }); noise(t, .12, .3, { f: 400, q: .6 }); osc(t, 622, .3, 'square', .06, { to: 587 }); },
  coin(t) { osc(t, 988, .07, 'square', .12); osc(t + .07, 1319, .34, 'square', .12, { rev: 1 }); osc(t + .1, 2637, .3, 'sine', .05, { rev: 1 }); },
  like(t) { osc(t, 1200 + Math.random() * 500, .03, 'sine', .1); },
  good(t) { [659, 831, 988, 1319].forEach((f, i) => osc(t + i * .05, f, .2, 'triangle', .15, { rev: 1 })); },
  bad(t) { [494, 466, 440, 311].forEach((f, i) => osc(t + i * .07, f, .24, 'sawtooth', .07, { lp: 1200, rev: 1 })); },
  heart(t) { osc(t, 62, .16, 'sine', .8, { to: 40 }); osc(t + .17, 56, .2, 'sine', .6, { to: 36 }); },
  glitch(t) { for (let i = 0; i < 9; i++) osc(t + i * .028, 120 + Math.random() * 2600, .026, 'square', .09); noise(t, .24, .14, { f: 2500, q: 5 }); },
  day(t) { pno(t, 'E5', .55, { bus: sfxBus, dry: 1 }); pno(t + .12, 'G5', .5, { bus: sfxBus, dry: 1 }); pno(t + .24, 'F#5', .5, { bus: sfxBus, dry: 1 }); pno(t + .4, 'B5', .6, { bus: sfxBus, dry: 1 }); },
  shutter(t) { noise(t, .03, .5, { f: 3000 }); noise(t + .07, .05, .4, { f: 1800 }); },
  boot(t) { [['E4', 0], ['B4', .16], ['G5', .32], ['F#5', .52], ['B5', .74]].forEach(([n, x]) => { osc(t + x, mtof(note(n)), 1.4, 'sine', .16, { rev: 1 }); osc(t + x, mtof(note(n)) * 2.01, .7, 'sine', .05, { rev: 1 }); }); osc(t, 82, 2, 'sine', .22, { a: .2 }); },
  shut(t) { [988, 784, 740, 494].forEach((f, i) => osc(t + i * .14, f, .5, 'sine', .14, { rev: 1 })); },
  cheer(t) { noise(t, 1.1, .2, { f: 1400, q: .5, a: .2 }); FX.good(t); },
  mile(t) { [523, 659, 784, 1046, 784, 1046, 1319].forEach((f, i) => osc(t + i * .07, f, .24, 'square', .1, { rev: 1 })); noise(t + .4, .6, .12, { f: 6000, type: 'highpass' }); },
  scratch(t) { osc(t, 1600, .16, 'sawtooth', .16, { to: 90, lp: 3000 }); noise(t, .2, .3, { f: 3500, to: 300 }); },
  door(t) { osc(t, 784, .4, 'sine', .22, { rev: 1 }); osc(t + .22, 622, .6, 'sine', .22, { rev: 1 }); },
  bubble(t) { for (let i = 0; i < 4; i++) osc(t + i * .05 + Math.random() * .02, 300 + Math.random() * 300, .07, 'sine', .14, { to: 900 + Math.random() * 500 }); },
};
function fx(n, o) { if (!ac || !FX[n] || vol.s <= 0) return; try { FX[n](ac.currentTime + .002, o); } catch (e) { console.error(e); } }
window.Snd = { init, play, fx, setVol, vol, get now() { return cur && cur.name; }, setHype(v) { hype = Math.max(0, Math.min(1, v)); }, duck(v) { duck = v; setVol(); }, TR, FX, get ac() { return ac; }, reset() { combo = 0; } };
})();
