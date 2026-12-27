// ===== 小道具 =====
const T = THREE, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dampAng = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), fx), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), fx), fy);
}
function fbm(x, y, s, o = 4) { let v = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { v += a * vnoise(x, y, s + i * 17); n += a; a *= .5; x *= 2.03; y *= 2.03; } return v / n; }
const store = {
  get(k, d) { try { const v = localStorage.getItem('tsng_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('tsng_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('tsng_' + k); } catch (e) {} }
};
const $ = s => document.querySelector(s);
const SOFT = /swiftshader|llvmpipe|softpipe|basic render|software/i;
const COARSE = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;

// どこまで 進んだかを 書きとめる。前に 途中で 止まった（落ちた・長く 固まって 閉じられた）なら、つぎは いちばん 軽い 絵で 始める
const LANE = { load: '読みこみ', prep: '絵の したく', title: '題名', go: '島へ わたる したく', play: '遊びはじめ', ok: '遊んでいる 間' };
const Lane = {
  s: '', er: [], pa: [], sec: {}, t0: Date.now(), vis: 0, hid: 0, fr: [], bad: null,
  put(o) { store.set('lane', Object.assign({ s: this.s, t: this.at }, this.hid ? { bye: 1, el: 0 } : null, o)); },
  to(s) { const n = Date.now(); if (this.s) this.sec[this.s] = (n - this.at) / 1000; this.s = s; this.at = n; this.put(); },
  // 画面が とまった 長さ（ほかの 画面から もどった 直後は 数えない）
  hit(raw, menu) { if (!menu && !document.hidden && Date.now() - this.vis > 2500) { this.fr.push(raw); if (this.fr.length > 40) this.fr.shift(); } if (this.s === 'play' && Date.now() - this.at > 8000) { this.to('ok'); store.set('stuck', 0); } if (raw < .35 || document.hidden || Date.now() - this.vis < 2500) return; this.pa.push([Math.round((Date.now() - this.at) / 1000), raw]); if (this.pa.length > 60) this.pa.shift(); },
  fps() { const F = this.fr; return F.length < 6 ? 0 : 1 / Math.max(.001, F.slice().sort((a, b) => a - b)[F.length >> 1]); }, // まん中の 値。まだ 測れていなければ 0
  boot() {
    const p = store.get('lane', null); if (p && /^(prep|go|play)$/.test(p.s) && (!p.bye || p.el > 20000)) { const v = store.get('gfxat', null), low = v && v.i === 0; this.bad = { s: p.s, low, n: store.get('stuck', 0) + 1 }; store.set('stuck', this.bad.n); store.set('gfxat', { i: 0, cap: low ? 0 : 3 }); const s = store.get('set', {}); s.gfx = 'auto'; store.set('set', s); }
    const bye = () => { if (this.hid) return; /* 裏に 回してから 長く おいて 閉じたのを「固まった」と 数えない */ this.put({ bye: 1, el: Date.now() - this.at }); this.hid = 1; }; addEventListener('pagehide', bye); document.addEventListener('visibilitychange', () => { this.vis = Date.now(); if (document.hidden) bye(); else { this.hid = 0; this.put(); } });
    const er = m => { m = String(m || '').slice(0, 120); if (m && !this.er.includes(m) && this.er.length < 3) this.er.push(m); }; addEventListener('error', e => er(e.message)); addEventListener('unhandledrejection', e => er(e.reason && e.reason.message || e.reason)); this.to('load');
  }
}; Lane.boot(); if (document.hidden) Lane.hid = 1;
// 弱い 機械か（絵を 半分の 大きさで 読む）。スマホ・GPUなし・前に とても軽い画質まで 下がった・記憶が 足りなくなった
// 絵を 描く 装置の 名前を 先に しらべる（GPUが 使われて いないかは、絵の 窓を 作る 前に 知りたい）。'' は 描けない
const GPUN = (() => { try { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return ''; const e = c.getExtension('WEBGL_debug_renderer_info'), n = String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)), l = c.getExtension('WEBGL_lose_context'); l && l.loseContext(); return n || '?'; } catch (e) { return ''; } })();
const WEAK = (() => { if (/[?&]fine=1/.test(location.search)) return false; /* 試験用 */ const s = store.get('set', {}), v = store.get('gfxat', null); return !!(COARSE || s.gfx === 'lite' || store.get('lost', 0) || v && v.i < 3 || !GPUN || SOFT.test(GPUN)); })();
// KARU＝弱い 機械（GPUなし・スマホ・内蔵の 描画装置・前に 低い 画質まで 下がった）。光の 計算を かんたんな 式に かえる（ひらいた 時に きまる）。自分で 中・高を えらんだ 人には かけない
const TSUYOI = /rtx|gtx|radeon (rx|pro)|apple m\d|\barc\b.*[ab]\d{3}/i;
const KARU = (() => { if (/[?&](karu=0|fine=1)/.test(location.search)) return false; if (!GPUN || SOFT.test(GPUN)) return true; const s = store.get('set', {}), v = store.get('gfxat', null); if (s.gfx && s.gfx !== 'auto') return /^(low|lite)$/.test(s.gfx); return !!(COARSE || store.get('lost', 0) || (v ? v.i < 6 : !TSUYOI.test(GPUN))); })();
const NOAA = SOFT.test(GPUN) && !/[?&]aa=1/.test(location.search); // GPUなしでは、ふちを 4つの点で ならすと 塗る 仕事が 何割も ふえる
