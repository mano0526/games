// ===== 足あと：地面の 絵に、ほんとうの くぼみを つける =====
// 1枚の 絵（AT.w m 四方）を くり返して 使う。1点＝[深さ, 時刻の 下, 時刻の 上, どの ますか]。古い 足あとは 時刻で うすれ、遠くの 残りは「ます」の 番号が ちがうので 出ない
const AT = { w: 56, n: COARSE ? 1024 : 2048, far: 27, life: 170, soft: [[.1, .3, 0, .8], [.1, .35, 0, .8], [.85, .85, 0, 1], [1, 1, 0, 1], [1, 1, 0, 1], [.12, .3, 0, .8]] };
const ATOGL = `uniform vec4 uFt[5];uniform float uCs;uniform sampler2D uAt,uAq;uniform vec4 uAp,uAs;varying vec2 vAt;
/* 足あとが ある ますか（64×64の 小さい 表）。なければ 細かい 計算を しない */
bool atq(vec2 w){vec2 t=floor(w*${(64 / AT.w).toFixed(6)}),c=floor(t/64.);vec4 s=texelFetch(uAq,ivec2(t-c*64.),0);return abs(s.a*255.-1.-mod(c.x*7.+c.y*13.,251.))<.5&&uAp.x-(s.g*255.+s.b*65280.)*.5<${AT.life}.;}
vec3 ato(vec2 w){float N=${AT.n}.,K=N/${AT.w}.;vec2 q=w*K-.5,b=floor(q),f=q-b,g=1.-f;vec4 wx=vec4(g.x*g.x*g.x,3.*f.x*f.x*f.x-6.*f.x*f.x+4.,3.*g.x*g.x*g.x-6.*g.x*g.x+4.,f.x*f.x*f.x)/6.,wy=vec4(g.y*g.y*g.y,3.*f.y*f.y*f.y-6.*f.y*f.y+4.,3.*g.y*g.y*g.y-6.*g.y*g.y+4.,f.y*f.y*f.y)/6.,dx=vec4(-g.x*g.x,3.*f.x*f.x-4.*f.x,-3.*g.x*g.x+4.*g.x,f.x*f.x)*.5,dy=vec4(-g.y*g.y,3.*f.y*f.y-4.*f.y,-3.*g.y*g.y+4.*g.y,f.y*f.y)*.5;vec3 r=vec3(0.);
for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 t=b+vec2(float(i)-1.,float(j)-1.),c=floor(t/N);vec4 s=texelFetch(uAt,ivec2(t-c*N),0);if(abs(s.a*255.-1.-mod(c.x*7.+c.y*13.,251.))>.5)continue;float h=(s.r*255.-128.)/127.*smoothstep(${AT.life}.,${AT.life * .55},uAp.x-(s.g*255.+s.b*65280.)*.5);r+=h*vec3(wx[i]*wy[j],dx[i]*wy[j]*K,wx[i]*dy[j]*K);}return r;}`;
const Ato = {
  d: null, tx: null, u: { uAt: { value: null }, uAq: { value: null }, uAp: { value: new T.Vector4(0, 1, 0, 0) } }, T: 0, no: 0,
  init() { this.d = new Uint8Array(AT.n * AT.n * 4); const t = this.tx = new T.DataTexture(this.d, AT.n, AT.n); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; this.u.uAt.value = t; const q = this.tq = new T.DataTexture(this.q = new Uint8Array(64 * 64 * 4), 64, 64); q.minFilter = q.magFilter = T.NearestFilter; q.needsUpdate = true; this.u.uAq.value = q; this.pt = new T.DataTexture(null, 1, 1); this.at = new T.Vector2(); },
  // f(横, 前)＝深さ（＋ふち −くぼみ、−1〜1）。x,z 場所・yaw 向き・r 半径 m・k 深さの 倍率
  stamp(x, z, yaw, r, f, k = 1) {
    if (!this.d || x > 1100 || dist2(x, z, P.pos.x, P.pos.z) > AT.far + 2) return; const N = AT.n, K = N / AT.w, x0 = Math.floor((x - r) * K), x1 = Math.ceil((x + r) * K), z0 = Math.floor((z - r) * K), z1 = Math.ceil((z + r) * K), s = Math.sin(yaw), c = Math.cos(yaw), tm = Math.floor(this.T * 2), d = this.d;
    { const k = 64 / AT.w, m = 3 / K; for (let j = Math.floor((z - r - m) * k); j <= Math.floor((z + r + m) * k); j++) for (let i = Math.floor((x - r - m) * k); i <= Math.floor((x + r + m) * k); i++) { const cx = Math.floor(i / 64), cz = Math.floor(j / 64), o = ((j - cz * 64) * 64 + i - cx * 64) * 4, q = this.q; q[o + 1] = tm & 255; q[o + 2] = tm >> 8 & 255; q[o + 3] = (((cx * 7 + cz * 13) % 251) + 251) % 251 + 1; } this.tq.needsUpdate = true; }
    for (let cz = Math.floor(z0 / N); cz <= Math.floor(z1 / N); cz++) for (let cx = Math.floor(x0 / N); cx <= Math.floor(x1 / N); cx++) {
      const ax = Math.max(x0, cx * N), bx = Math.min(x1, cx * N + N - 1), az = Math.max(z0, cz * N), bz = Math.min(z1, cz * N + N - 1), w = bx - ax + 1, h = bz - az + 1; if (w < 1 || h < 1) continue; const id = (((cx * 7 + cz * 13) % 251) + 251) % 251 + 1, B = new Uint8Array(w * h * 4);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const px = ax + i, pz = az + j, o = ((pz - cz * N) * N + px - cx * N) * 4, dx = (px + .5) / K - x, dz = (pz + .5) / K - z, v = clamp(f(dx * c - dz * s, dx * s + dz * c) * k, -1, 1); const live = d[o + 3] === id && tm - (d[o + 1] + d[o + 2] * 256) < AT.life * 2, old = live ? (d[o] - 128) / 127 : 0; if (Math.abs(v) > .02 || !live) { const n = v < 0 ? Math.min(v, old) : v > 0 && old >= 0 ? Math.max(v, old) : old + v * .5; d[o] = Math.round(128 + n * 127); d[o + 1] = tm & 255; d[o + 2] = tm >> 8 & 255; d[o + 3] = id; } for (let q = 0; q < 4; q++) B[(j * w + i) * 4 + q] = d[o + q]; }
      this.pt.image = { data: B, width: w, height: h }; this.at.set(ax - cx * N, az - cz * N); try { Gfx.r.copyTextureToTexture(this.at, this.pt, this.tx); } catch (e) { this.d = null; }
    }
  },
  // 形：くぼみ dn（だ円）と、まわりに もり上がる ふち
  el(u, v, a, b, r, l) { const q = Math.hypot((u - a) / r, (v - b) / l); return q < 1 ? -(1 - q * q * q) : q < 1.45 ? .34 * Math.sin((q - 1) / .45 * Math.PI) : 0; },
  mix(...h) { let n = 0, p = 0; for (const x of h) { if (x < n) n = x; if (x > p) p = x; } return n < -.05 ? n : n + p; },
  shoe(s, L = .195) { return (u, v) => { u *= s; const w = .07 + .012 * Math.sin((v / L + .1) * 2.6), a = this.el(u, v, .004, L * .42, w, L * .62), b = this.el(u, v, -.004, -L * .55, w * .82, L * .44), wv = v > -L && v < L ? .13 * Math.sin(v * 260) : 0; const m = this.mix(a, b); return m < -.3 ? m + wv : m; }; },
  // けもの：手のひら＋指 n 本（つめは とがる）
  paw(R, n, cl) { return (u, v) => { const h = [this.el(u, v, 0, -R * .22, R * .56, R * .46)]; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (n > 3 ? .52 : .66); h.push(this.el(u, v, Math.sin(a) * R * .74, Math.cos(a) * R * .62 - R * .04, R * .2, R * (cl ? .36 : .25))); } return this.mix(...h); }; },
  dot(R) { return (u, v) => this.el(u, v, 0, 0, R, R * 1.2); },
  // 主人公・ともだちの 足：つま先が ついた 瞬間に
  man(p, dt) {
    const on = p.ground && !p.swim && !p.mount && p.spd > .5 && !Cave.on; for (let i = 0; i < 2; i++) { const ph = (((p.ph || 0) + i * Math.PI) % TAU) / TAU, k = 'at' + i, was = p[k]; p[k] = ph; if (!on || was === undefined || !(was > .5 && ph <= .5)) continue; const s = i ? -1 : 1, f = p.stride() * clamp(p.spd / 4.5, 0, 1) * .8, lx = s * .1, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), x = p.pos.x + fz * lx + fx * f, z = p.pos.z - fx * lx + fz * f; if (W.h(x, z, p.pos.y + 1) > .25) this.stamp(x, z, p.yaw + s * .1, .31, this.shoe(s), p.run ? 1 : .8); }
    if (p.ground && p.atG === false && p.pos.y > .25 && !p.mount && !Cave.on) for (const s of [1, -1]) this.stamp(p.pos.x + Math.cos(p.yaw) * s * .13, p.pos.z - Math.sin(p.yaw) * s * .13, p.yaw + s * .16, .33, this.shoe(s, .21), 1); p.atG = !!p.ground;
  },
  size(e) { const b = e.a.b, n = b.l5 ? 6 : b.l2 ? 4 : b.l0 ? 2 : 0, S = e.sc; return { n, R: clamp((n === 6 ? .035 : n === 4 ? .085 : .115) * S, .03, .5) }; },
  shape(e) { const q = e.ats || (e.ats = this.size(e)); return e.atf || (e.atf = q.n === 6 ? this.dot(q.R) : this.paw(q.R, q.n === 4 ? 4 : 3, q.n === 2)); },
  beast(e) {
    const b = e.a.b, a = Math.floor(e.ph / Math.PI + .5), w = e.atp; e.atp = a; if (w === undefined || w === a || e.spd < .35 || e.sp.fly || e.air > .15 || Cave.on || e.pos.y < .25 || dist2(e.pos.x, e.pos.z, P.pos.x, P.pos.z) > AT.far - 3 || Math.abs(e.pos.y - W.h(e.pos.x, e.pos.z, e.pos.y + .5)) > .25) return; const q = e.ats || (e.ats = this.size(e)); if (!q.n) return;
    const f = this.shape(e), s = Math.sin(e.yaw), c = Math.cos(e.yaw), od = a & 1, L = q.n === 6 ? (od ? [0, 2, 4] : [1, 3, 5]) : q.n === 4 ? (od ? [1, 2] : [0, 3]) : [od]; for (const i of L) { const r = b['l' + i].userData.r; if (!r) continue; const lx = r.x * e.sc, lz = (r.z + r.y * .4) * e.sc; this.stamp(e.pos.x + c * lx + s * lz, e.pos.z - s * lx + c * lz, e.yaw, q.R * 1.7 + .04, f, .95); }
  },
  tick(dt) { if (!this.d) return; this.T += dt * (Wx.on() && Wx.id !== 'fog' ? 1.8 : 1); if (this.T > 32000) { this.T = 0; this.d.fill(0); this.q.fill(0); this.tq.needsUpdate = true; this.tx.needsUpdate = true; } this.u.uAp.value.x = this.T; this.man(P, dt); for (const m of Tomo.lives()) if (m.av && m.here) this.man(m.av, dt); for (const e of Cr.list) if (!e.gone) this.beast(e); }
};
