// 港町：引き揚げた 灯り玉の 合計で、水平線の町に 灯りが ともっていく（負けた時に 納めた分も 届く）
import * as T from 'three'; import { U } from './materials.js';
// [いる灯り, 名前]。ならび順は 変えない（build の 番号と 同じ）
export const TOWN = [[40, '桟橋'], [130, '番屋'], [260, '銭湯の 煙突'], [450, '市場通り'], [700, '船宿'], [1000, '坂の 家なみ'], [1400, '駅'], [1900, '灯りの橋'], [2500, '観覧車'], [3200, '祭りの 提灯'], [4000, '町じゅうの 窓'], [5000, '花火']];
export const glow = e => { let i = 0; while (i < TOWN.length && e >= TOWN[i][0]) i++; const a = i ? TOWN[i - 1][0] : 0, b = i < TOWN.length ? TOWN[i][0] : a + 1; return i + (i < TOWN.length ? (e - a) / (b - a) : 0); };
// 町からの 頼みごと：出港ごとに 1つ。かなうと 灯りが よけいに 届く。v(自分の点, 数えたもの, 合計)
export const ASKB = 30, ASK = [
  { w: '銭湯', t: '灯り玉を 自分で 20こ 納める', n: 20, v: s => s.d }, { w: '番屋', t: '大物を 自分で 7ひき たおす', n: 7, v: s => s.b }, { w: '診療所', t: '倒れた仲間を 2回 助ける', n: 2, v: s => s.r },
  { w: '船宿', t: '1度も 倒れずに 3回 こえる', n: 1, v: (s, c) => c.end && !s.dn ? 1 : 0 }, { w: '学校', t: '必殺で 12ひき たおす', n: 12, v: (s, c) => c.sp }, { w: '駅', t: '大きな攻撃を 3回 かわす', n: 3, v: (s, c) => c.nr },
  { w: '市場', t: 'みんなで 灯り玉を 100こ', n: 100, v: (s, c, t) => t }, { w: '魚屋', t: 'ざこを 自分で 80ひき たおす', n: 80, v: s => s.k - s.b }];
const WX = 330, HY = 46, C = [[8, 5.4, 2.6], [7.5, 3.6, 1.1], [4.6, 6.2, 7.4], [8.5, 1.4, .35], [2.4, 7, 4.2], [7, 2.4, 6.2]]; // 灯りの色：電球・暖かい窓・水銀灯・赤・緑・桃
let G0 = null;
function build() {
  let r = 41; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R(), L = [], add = (m, x, y, c, s = .5, k = 1) => L.push([m - 1 + .12 + .86 * R(), x, y, c, s * rr(.75, 1.15), k * rr(.7, 1.2)]);
  const cv = document.createElement('canvas'), q = 4096 / WX; cv.width = 4096; cv.height = Math.round(HY * q); const g = cv.getContext('2d'); g.setTransform(q, 0, 0, -q, 2048, cv.height);
  const hill = x => { const e = Math.min(1, Math.max(0, (WX / 2 - 4 - Math.abs(x)) / 46)), w = 3.5 + 19 * Math.exp(-(((x - 74) / 48) ** 2)) + 9 * Math.exp(-(((x + 74) / 34) ** 2)) + 3.2 * Math.sin(x * .061 + 1) + 1.3 * Math.sin(x * .17) + .5 * Math.sin(x * .53); return Math.max(0, w * e * e * (3 - 2 * e)); };
  const back = x => { const e = Math.min(1, Math.max(0, (WX / 2 - 1 - Math.abs(x)) / 90)); return e * (15 + 9 * Math.sin(x * .021 + 2.2) + 3 * Math.sin(x * .074) + 1.2 * Math.sin(x * .21)); };
  const land = (f, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-WX / 2, 0); for (let x = -WX / 2; x <= WX / 2; x += .5) g.lineTo(x, f(x)); g.lineTo(WX / 2, 0); g.fill(); };
  const tree = (x, y, h) => { g.beginPath(); g.moveTo(x - h * .24, y - .3); g.lineTo(x - h * .05, y + h); g.lineTo(x + h * .24, y - .3); g.fill(); };
  land(back, '#8a8a8a'); g.fillStyle = '#8a8a8a'; for (let x = -158; x < 158; x += rr(.5, 1.3)) { const y = back(x); if (y > 3) tree(x, y - .7, rr(1, 2.1)); } land(hill, '#454545'); g.fillStyle = '#3c3c3c'; for (let x = -150; x < 150; x += rr(.8, 2.6)) { const y = hill(x); if (y > 4) tree(x, y - .5, rr(1.4, 3.2)); }
  const house = (x, y, w, h, m, n = 2) => { const t = 22 + R() * 70 | 0; g.fillStyle = `rgb(${t},${t},${t})`; g.fillRect(x - w / 2, y - 1.5, w, h + 1.5); g.fillStyle = `rgb(${t + 30},${t + 30},${t + 30})`; g.beginPath(); if (R() < .7) { g.moveTo(x - w / 2 - .5, y + h - .1); g.lineTo(x - w * .28, y + h + 1.7); g.lineTo(x + w * .28, y + h + 1.7); g.lineTo(x + w / 2 + .5, y + h - .1); } else { g.moveTo(x - w / 2 - .5, y + h - .1); g.lineTo(x, y + h + w * .3); g.lineTo(x + w / 2 + .5, y + h - .1); } g.fill(); for (let i = 0; i < n; i++) if (R() < .82) add(R() < .72 ? m : 11, x + (i + .5 - n / 2) * w / n * .8, y + h * rr(.35, .7), R() < .8 ? 1 : 0, rr(.34, .52), rr(.5, 1)); };
  for (let j = 5; j >= 1; j--) for (let x = -118; x < 134; x += rr(6.5, 12)) { const H = hill(x), y = H * j / 6; if (H < 5.5 || y < 2.6) continue; house(x, y, rr(4.6, 7.4), rr(2.8, 4), x > 20 ? 6 : x < -50 ? 5 : 11, R() < .4 ? 1 : 2); }
  for (let x = -100; x < 98; x += rr(6.6, 9)) house(x, 1.2, rr(5.6, 8), rr(3, 6), x < -52 ? 5 : x < -38 ? 3 : x < -13 ? 2 : x < 38 ? 4 : 6, 2 + (R() < .5));
  g.fillStyle = '#2e2e2e'; g.fillRect(-126, 0, 262, 1.5); // 岸壁
  g.fillStyle = '#505050'; g.beginPath(); g.moveTo(-46.3, 1); g.lineTo(-45.6, 23); g.lineTo(-44.4, 23); g.lineTo(-43.7, 1); g.fill(); add(3, -45, 23.4, 3, .8, 1.3); add(3, -45, 15, 3, .5, .8); // 煙突
  for (let x = -20; x <= 26; x += 4.6) { g.fillStyle = '#2c2c2c'; g.fillRect(x - .12, 0, .24, 4.4); add(1, x, 4.6, 0, .72, 1.1); } g.fillRect(-23, 1.2, 52, .5); // 桟橋
  for (let x = -11; x < 38; x += 3.4) add(4, x, 3, 1, .62, .9);
  g.fillStyle = '#5c5c5c'; g.fillRect(100, 6.2, 34, .8); g.fillStyle = '#3a3a3a'; for (let x = 101; x < 134; x += 4) g.fillRect(x, 1, .35, 5.4); g.fillRect(110, 7, 12, 4); g.fillStyle = '#5a5a5a'; g.beginPath(); g.moveTo(109, 11); g.lineTo(116, 14.4); g.lineTo(123, 11); g.fill(); for (let x = 101.5; x < 134; x += 2.7) add(7, x, 5.4, 2, .52, 1); add(7, 116, 12.2, 0, .9, .8); // 駅
  g.strokeStyle = '#4c4c4c'; g.lineWidth = .9; g.beginPath(); g.moveTo(-164, 5); g.lineTo(-98, 5); g.stroke(); for (const X of [-148, -114]) { g.lineWidth = 1; g.beginPath(); g.moveTo(X, 0); g.lineTo(X, 21); g.stroke(); add(8, X, 21.4, 3, .7, 1.2); } g.lineWidth = .3; const cab = x => x < -148 ? 21 - (-148 - x) : x > -114 ? 21 - (x + 114) : 7.5 + 13.5 * ((x + 131) / 17) ** 2; g.beginPath(); for (let x = -163; x <= -99; x += .5) g.lineTo(x, cab(x)); g.stroke(); for (let x = -162; x <= -99; x += 2.1) { add(8, x, cab(x), 2, .5, .9); if (Math.round(x) % 2) add(8, x, 5.8, 0, .4, .9); } // 橋
  const X = 58, Y = 16.5, Q = 12.5; g.lineWidth = .5; g.strokeStyle = '#585858'; g.beginPath(); g.arc(X, Y, Q, 0, 7); g.stroke(); g.lineWidth = .22; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * Q, Y + Math.sin(a) * Q); g.stroke(); } g.lineWidth = .8; g.beginPath(); g.moveTo(X - 6, 0); g.lineTo(X, Y); g.lineTo(X + 6, 0); g.stroke(); for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20; add(9, X + Math.cos(a) * Q, Y + Math.sin(a) * Q, [3, 0, 4, 5][i % 4], .58, 1); if (i % 5 === 0) for (const k of [.35, .68]) add(9, X + Math.cos(a) * Q * k, Y + Math.sin(a) * Q * k, 0, .42, .8); } // 観覧車
  for (let j = 0; j < 4; j++) for (let i = 0; i <= 14; i++) { const u = i / 14; add(10, -12 + j * 13 + u * 12, 9.4 - 6 * u * (1 - u) + (j % 2) * .6, i % 3 ? 3 : 0, .56, .9); } // 提灯
  const m = document.createElement('canvas'); m.width = 4096; m.height = cv.height; const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; return { tx, L };
}
export class Town {
  constructor(sc) {
    G0 ||= build(); const { tx, L } = G0, g = this.g = new T.Group(); this.v = 0; this.n = L.length; sc.add(g);
    const BEND = 'uniform float uRd; vec3 bend(vec3 p,float o){ float a=p.x/uRd; return vec3(sin(a)*(uRd-o),p.y,cos(a)*(uRd-o)); }', u = this.u = { uRd: { value: 240 }, uV: { value: 0 }, uT: U.uT, uF0: U.uF0, uFA: U.uFA, uNight: U.uNight, uK: { value: 1 }, uHz: { value: .4 }, tx: { value: tx } };
    const p = new T.PlaneGeometry(WX, HY, 60, 1); p.translate(0, HY / 2, 0); const base = { uniforms: u, toneMapped: false, side: T.DoubleSide };
    const a = new T.Mesh(p, new T.ShaderMaterial({ ...base, vertexShader: `${BEND} varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(bend(position,0.),1.); }`, fragmentShader: `varying vec2 v; uniform sampler2D tx; uniform vec3 uF0,uFA; uniform float uNight,uHz; void main(){ vec4 c=texture2D(tx,v); if(c.a<.5) discard; float l=c.r/max(c.a,.01); vec3 k=mix(vec3(.10,.10,.13)*l,uF0,uHz*(.55+.45*l)); k=mix(k,k*vec3(.05,.07,.12)+vec3(.002,.003,.006),uNight); gl_FragColor=vec4(k,1.); }` }));
    const q = new T.InstancedBufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('a', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(l => [l[1], l[2], l[4], l[0]])), 4)); q.setAttribute('c', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(l => C[l[3]].map(x => x * l[5]))), 3)); q.instanceCount = L.length;
    const b = new T.Mesh(q, new T.ShaderMaterial({ ...base, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `${BEND} attribute vec4 a; attribute vec3 c; varying vec2 v; varying vec3 k; uniform float uV,uT; void main(){ v=position.xy; float on=smoothstep(a.w,a.w+.03,uV), f=.93+.07*sin(uT*(2.+fract(a.w*77.)*3.)+a.w*90.); k=c*on*f*(1.+2.5*on*smoothstep(a.w+.25,a.w+.03,uV)*0.); float s=on>0.?a.z*2.05:0.; gl_Position=projectionMatrix*modelViewMatrix*vec4(bend(vec3(a.xy+position.xy*s,0.),1.),1.); }`, fragmentShader: `varying vec2 v; varying vec3 k; uniform float uK; void main(){ float r=dot(v,v); if(r>1.) discard; float e=smoothstep(.16,.05,r)+pow(1.-r,3.)*.07; gl_FragColor=vec4(k*e*uK,1.); }` }));
    for (const m of [a, b]) { m.frustumCulled = false; g.add(m); } b.renderOrder = 6;
  }
  // 場所ごとの 向き・きょり・かすみ
  place(P) { const [az, rd, y, hz, k, sc = 1] = P; this.az = az; this.sc = sc; this.g.scale.setScalar(sc); this.u.uRd.value = this.rd = rd; this.g.rotation.y = az; this.g.position.y = y; this.u.uHz.value = hz; this.u.uK.value = k; }
  set(v) { this.v = this.u.uV.value = v; }
  at(x, y, o = 2) { const a = this.az + x / this.rd, r = (this.rd - o) * this.sc; return [Math.sin(a) * r, y * this.sc + this.g.position.y, Math.cos(a) * r]; }
}
