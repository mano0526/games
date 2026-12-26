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

// 弱い 機械か（絵を 半分の 大きさで 読む）。スマホ・GPUなし・前に とても軽い画質まで 下がった・記憶が 足りなくなった
const WEAK = (() => { try { if (/[?&]fine=1/.test(location.search)) return false; /* 試験用 */ const s = store.get('set', {}), v = store.get('gfxat', null); if (COARSE || s.gfx === 'lite' || store.get('lost', 0) || v && v.i < 3) return true; const c = document.createElement('canvas').getContext('webgl2'); if (!c) return true; const e = c.getExtension('WEBGL_debug_renderer_info'), n = String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)), l = c.getExtension('WEBGL_lose_context'); l && l.loseContext(); return SOFT.test(n); } catch (e) { return true; } })();
