// 共通の小道具
import * as T from 'three'; import { SMALL } from './small.js';
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; }, dampA = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
export const B = 'salvage/';
export const prog = { n: 0, d: 0, cb: null }; const tick = p => { prog.n++; return p.then(r => { prog.d++; prog.cb && prog.cb(prog.d / prog.n); return r; }); };
export async function loadBin(f, d = '') { // 形：先頭に JSON、うしろに 数の列
  return tick((async () => {
    const b = await binOf(B + d + 'mdl/' + f), n = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, C = { f: Float32Array, b: Int8Array, H: Uint16Array, B: Uint8Array, I: Uint32Array };
    return h.map(m => { const g = new T.BufferGeometry(); for (const k in m.a) { const [of, ty, w, nm] = m.a[k], cnt = k === 'index' ? m.ni : m.n * w, arr = new C[ty](b, o + of, cnt); k === 'index' ? g.setIndex(new T.BufferAttribute(arr, 1)) : g.setAttribute(k, new T.BufferAttribute(arr, w, !!nm)); } g.userData = { mat: m.mat, name: m.name }; return g; });
  })());
}
// 縮めた .gz を 読む（salvage.html が GZ=1 の時だけ）。できない時は もとの .bin
async function binOf(u) {
  if (window.GZ && window.DecompressionStream) try { const r = await fetch(u + '.gz'); if (r.ok) { const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 31 && h[1] === 139 ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; } } catch (e) { }
  const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer();
}
export const json = f => tick(fetch(B + f).then(r => r.json()));
const TL = new T.ImageBitmapLoader(); TL.setOptions({ colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); const TLf = new T.ImageBitmapLoader(); TLf.setOptions({ colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' });
export const cfg = { aniso: 8, maxTex: 4096 };
export function tex(f, { srgb = false, flip = true, rep = true, mip = true, d = '' } = {}) {
  return tick(new Promise((ok, ng) => (flip ? TLf : TL).load(B + d + 'tex/' + (window.GZ && SMALL[cfg.maxTex]?.[d + 'tex/' + f] ? cfg.maxTex + '/' : '') + f, async im => {
    if (im.width > cfg.maxTex) im = await createImageBitmap(im, { resizeWidth: cfg.maxTex, resizeHeight: Math.round(im.height * cfg.maxTex / im.width), resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new T.Texture(im); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = cfg.aniso; t.needsUpdate = true; ok(t);
  }, undefined, () => ng(new Error('tex ' + f)))));
}
export const NOISE = /* glsl */`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb2(vec2 p){return vn2(p)*.55+vn2(p*2.1+7.)*.28+vn2(p*4.3+3.)*.17;}`;
// 波：見た目と 当たり判定で 同じ式を使う [向きx, 向きz, 波の細かさ, 速さ, 高さ]
export const WAVES = [[.8, .6, .32, .9, .10], [-.5, .87, .55, 1.25, .055], [.95, -.3, .9, 1.7, .030], [-.9, -.44, 1.45, 2.2, .016], [.2, -.98, .19, .62, .13]];
export const calm = (x, z) => { const d = Math.max(Math.abs(x) - 21, Math.abs(z) - 19, 0); return .42 + .58 * ss(0, 22, d) + 1.5 * ss(15, 120, d); };
export const waveH = (x, z, t) => { let h = 0; for (const w of WAVES) h += Math.sin((x * w[0] + z * w[1]) * w[2] + t * w[3]) * w[4]; return h * calm(x, z); };
