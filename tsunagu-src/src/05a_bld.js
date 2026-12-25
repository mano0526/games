// ===== 建物の 部品：板・丸太・石づみ・かやぶき・布・なわ。1つずつ 木目の 向きと 位置が ちがう =====
// 面の種類（aK.x×16）：0 木か 石（色で えらぶ） 1 布 2 わら 3 鉄 4 葉・実 5 年輪 6 土 7 水 8 炎 9 紙（夜に 光る）
const M_ = { cloth: 1, straw: 2, iron: 3, leaf: 4, ring: 5, soil: 6, water: 7, fire: 8, paper: 9 };
class Bld extends Builder {
  constructor(seed = 1) { super(); this.q = []; this.R = mulberry(seed * 977 + 13); }
  j(a) { return (this.R() - .5) * 2 * a; }
  // 点と 面から：なめらかな 向きを 計算して 足す
  emit(bone, col, P, Q, I, o = {}) {
    const n = P.length / 3, bi = this.bi[bone] || 0, b0 = this.nv, N = new Float32Array(n * 3), W = new Float32Array(n * 3), e = _e.set(...(o.rot || [0, 0, 0])); _m.compose(_v.set(...(o.at || [0, 0, 0])), _q.setFromEuler(e), _s.set(1, 1, 1));
    for (let i = 0; i < n; i++) { _v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(_m); W[i * 3] = _v.x; W[i * 3 + 1] = _v.y; W[i * 3 + 2] = _v.z; }
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = W[b] - W[a], uy = W[b + 1] - W[a + 1], uz = W[b + 2] - W[a + 2], vx = W[c] - W[a], vy = W[c + 1] - W[a + 1], vz = W[c + 2] - W[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { N[k] += x; N[k + 1] += y; N[k + 2] += z; } }
    if (o.weld) for (const [a, b] of o.weld) for (let k = 0; k < 3; k++) N[a * 3 + k] = N[b * 3 + k] = N[a * 3 + k] + N[b * 3 + k];
    _c.set(col); const t = 1 + this.j(o.tone === undefined ? .13 : o.tone), ox = o.q0 ? 0 : this.R() * 9, oy = o.q0 ? 0 : this.R() * 9, oz = o.q0 ? 0 : this.R() * 9; if (o.c2) _c2.set(o.c2);
    for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1, f = o.mix ? o.mix[i] : 0, s = t * (o.sh ? o.sh[i] : 1); this.pos.push(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]); this.nor.push(N[i * 3] / l, N[i * 3 + 1] / l, N[i * 3 + 2] / l); this.col.push((f ? lerp(_c.r, _c2.r, f) : _c.r) * s, (f ? lerp(_c.g, _c2.g, f) : _c.g) * s, (f ? lerp(_c.b, _c2.b, f) : _c.b) * s); this.si.push(bi); this.fr.push((o.m || 0) / 16, o.gl || 0); this.q.push(Q[i * 3] + ox, Q[i * 3 + 1] + oy, Q[i * 3 + 2] + oz); }
    for (const i of I) this.idx.push(b0 + i); this.nv += n; return this;
  }
  // 曲がった 面：f(u,v) → [x,y,z]。loop なら 横が つながる
  sheet(bone, col, f, nu, nv, o = {}) {
    const P = [], Q = [], I = [], sh = o.shade ? [] : null, mix = o.blend ? [] : null; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(u, v); P.push(p[0], p[1], p[2]); const q = o.uv ? o.uv(u, v, p) : [p[0], p[1], p[2]]; Q.push(q[0], q[1], q[2]); if (sh) sh.push(o.shade(u, v)); if (mix) mix.push(o.blend(u, v)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (o.flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
    const weld = o.loop ? Array.from({ length: nv + 1 }, (_, j) => [j * (nu + 1), j * (nu + 1) + nu]) : null; return this.emit(bone, col, P, Q, I, Object.assign({}, o, { sh, mix, weld }));
  }
  // 角の すれた 板。いちばん 長い 向きに 木目が 通る
  board(bone, col, x, y, z, w, h, d, rot, o = {}) {
    const H = [w / 2, h / 2, d / 2], mn = Math.min(w, h, d), c = Math.min(o.ch || .022, mn * .3), J = Math.min(.012, mn * .1), L = w >= h && w >= d ? 0 : h >= d ? 1 : 2, P = [], Q = [], I = [], id = {}; const jt = {}; for (let s = 0; s < 8; s++) jt[s] = [this.j(J), this.j(J), this.j(J)];
    for (let s = 0; s < 8; s++) for (let a = 0; a < 3; a++) { const p = [0, 1, 2].map(k => ((s >> k & 1) * 2 - 1) * (H[k] - (k === a ? 0 : c)) + jt[s][k]); id[s * 3 + a] = P.length / 3; P.push(...p); Q.push(p[(L + 1) % 3], p[L], p[(L + 2) % 3]); }
    const tri = (a, b, c) => { const A = k => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]], p = A(a), q = A(b), r = A(c), u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * (p[0] + q[0] + r[0]) + n[1] * (p[1] + q[1] + r[1]) + n[2] * (p[2] + q[2] + r[2]) < 0) I.push(a, c, b); else I.push(a, b, c); }, quad = (a, b, c, d) => { tri(a, b, c); tri(b, d, c); };
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3; for (let s = 0; s < 2; s++) { const q = [0, 1, 2, 3].map(k => id[((s << a) | ((k & 1) << b) | ((k >> 1) << e)) * 3 + a]); quad(...q); } for (let k = 0; k < 4; k++) { const v0 = ((k & 1) << b) | ((k >> 1) << e), v1 = v0 | 1 << a; quad(id[v0 * 3 + b], id[v1 * 3 + b], id[v0 * 3 + e], id[v1 * 3 + e]); } } for (let s = 0; s < 8; s++) tri(id[s * 3], id[s * 3 + 1], id[s * 3 + 2]);
    return this.emit(bone, col, P, Q, I, Object.assign({ at: [x, y, z], rot }, o));
  }
  // うすくて 広い 木の 面は、板を ならべて つくる
  x(bone, col, x, y, z, w, h, d, rot, c2, o) {
    const D = [w, h, d], s = [0, 1, 2].sort((a, b) => D[a] - D[b]), wide = D[s[1]]; _c.set(col); const mx = Math.max(_c.r, _c.g, _c.b), sat = (mx - Math.min(_c.r, _c.g, _c.b)) / mx; if (sat < .36 || D[s[0]] > .34 || wide < .34 || (o && o.one)) return this.board(bone, col, x, y, z, w, h, d, rot, o);
    const n = Math.max(2, Math.round(wide / .24)), e = new T.Euler(...(rot || [0, 0, 0])); for (let i = 0; i < n; i++) { const p = [0, 0, 0], E = [w, h, d]; p[s[1]] = ((i + .5) / n - .5) * wide; p[s[0]] = this.j(D[s[0]] * .05); p[s[2]] = this.j(.012); E[s[1]] = wide / n - .012; E[s[2]] *= 1 - this.R() * .015; const v = new T.Vector3(...p).applyEuler(e); this.board(bone, col, x + v.x, y + v.y, z + v.z, E[0], E[1], E[2], rot, o); } return this;
  }
  // ろくろの 形。side＝[[半径, 高さ]…]
  lathe(bone, col, side, x, y, z, seg = 16, o = {}) { const sd = this.R() * 90, n = o.n === undefined ? .03 : o.n, m = side.length - 1; let len = [0]; for (let i = 1; i <= m; i++) len.push(len[i - 1] + Math.hypot(side[i][0] - side[i - 1][0], side[i][1] - side[i - 1][1])); return this.sheet(bone, col, (u, v) => { const k = Math.round(v * m), s = side[k], a = u * TAU, r = s[0] * (1 + n * (vnoise(Math.cos(a) * 1.7 + 9 + sd, Math.sin(a) * 1.7 + 9 + s[1] * 1.3, 3) * 2 - 1)); return [Math.cos(a) * r, s[1], Math.sin(a) * r]; }, seg, m, Object.assign({ at: [x, y, z], loop: 1, flip: 1 }, o)); }
  c(bone, col, x, y, z, r1, r2, h, rot, seg = 14, c2, o = {}) {
    const H = h / 2, rm = Math.max(r1, r2); _c.set(col); const mx = Math.max(_c.r, _c.g, _c.b), wood = !o.m && (mx - Math.min(_c.r, _c.g, _c.b)) / mx > .36, ch = Math.min(rm * .16, h * .25, .05), n = Math.max(1, Math.min(7, Math.round(h * 2))), s = [[r2 - ch, -H], [r2, -H + ch]]; for (let i = 1; i < n; i++) s.push([lerp(r2, r1, i / n) * (1 + (wood ? this.j(.05) : 0)), lerp(-H + ch, H - ch, i / n)]); s.push([r1, H - ch], [Math.max(.001, r1 - ch), H]);
    const sg = clamp(Math.round(7 + rm * 14), 8, 26), at = { at: [x, y, z], rot }; this.lathe(bone, col, s, x, y, z, sg, Object.assign({ rot, n: wood ? .09 : o.m ? 0 : .03, c2, blend: c2 ? (u, v) => 1 - v : 0 }, o));
    for (const e of [1, -1]) { const r = (e > 0 ? r1 : r2) - ch; if (r < .012) continue; this.sheet(bone, wood && rm < .7 ? '#d6ad78' : col, (u, v) => [Math.cos(u * TAU) * r * v, e * H + (wood ? this.j(.003) : 0), Math.sin(u * TAU) * r * v], sg, 2, Object.assign({}, at, { flip: e < 0, m: o.m || (wood && rm < .7 ? 5 : 0), q0: 1, uv: (u, v, p) => [p[0], p[1], p[2]] })); } return this;
  }
  // 石：丸みと 割れた 面が まざった 形
  r(bone, col, x, y, z, r, rot, o = {}) {
    const S = Array.isArray(r) ? r : [r, r, r], big = Math.max(...S), g = prim('rk' + (big > .9 ? 4 : big > .3 ? 3 : 2), () => { const G = new T.IcosahedronGeometry(1, big > .9 ? 7 : big > .3 ? 4 : 2), A = G.attributes.position, m = new Map(), P = [], I = []; for (let i = 0; i < A.count; i++) { const k = [A.getX(i), A.getY(i), A.getZ(i)].map(v => v.toFixed(4)).join(); if (!m.has(k)) { m.set(k, P.length / 3); P.push(A.getX(i), A.getY(i), A.getZ(i)); } I.push(m.get(k)); } return { P, I }; });
    const cut = Array.from({ length: 9 }, () => { const v = new T.Vector3(this.j(1), this.j(1), this.j(1)).normalize(); return [v.x, v.y, v.z, .7 + this.R() * .24]; }), sd = this.R() * 50, P = []; for (let i = 0; i < g.P.length; i += 3) { let X = g.P[i], Y = g.P[i + 1], Z = g.P[i + 2]; for (const c of cut) { const t = X * c[0] + Y * c[1] + Z * c[2]; if (t > c[3]) { const k = (t - c[3]) * .86; X -= c[0] * k; Y -= c[1] * k; Z -= c[2] * k; } } const n = 1 + (vnoise(X * 2.6 + sd, Y * 2.6 + Z * 1.9 + sd, 5) - .5) * .2 + (vnoise(X * 7 + sd, Y * 7 - Z * 6 + sd, 6) - .5) * .06; P.push(X * n * S[0], Y * n * S[1], Z * n * S[2]); }
    return this.emit(bone, col, P, P, g.I, Object.assign({ at: [x, y, z], rot: rot || [this.R() * 6, this.R() * 6, this.R() * 6] }, o));
  }
  // なわ：より目の ある 管
  rope(bone, pts, r = .04, col = '#cdb07a', seg = 0) { const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), L = cv.getLength(), n = seg || clamp(Math.round(L / (r * 1.3)), 6, 90), F = cv.computeFrenetFrames(n), v = new T.Vector3(); return this.sheet(bone, col, (u, t) => { const i = Math.round(t * n), c = cv.getPointAt(t), a = u * TAU, k = r * (1 + .2 * Math.cos(3 * a - t * L / r * .9)); v.copy(F.normals[i]).multiplyScalar(Math.cos(a) * k).addScaledVector(F.binormals[i], Math.sin(a) * k).add(c); return [v.x, v.y, v.z]; }, 9, n, { loop: 1, m: M_.straw, uv: (u, t) => [u * r * 6, t * L, 0] }); }
  wrap(bone, x, y, z, r, n = 3, tr = .035, col) { const p = []; for (let i = 0; i <= n * 10; i++) { const a = i * TAU / 10; p.push([x + Math.cos(a) * r, y + i / 10 * tr * 1.9, z + Math.sin(a) * r]); } return this.rope(bone, p, tr, col, n * 14); }
  tube(bone, col, pts, r) { return this.rope(bone, pts, r, col); }
  // かやぶき：先が ばらばらの わらを 何段も 重ねる
  thatch(bone, x, z, r0, y0, r1, y1, n, col = '#c79a45', c2 = '#7d5a26', sag = .12) { const pt = t => { const k = Math.pow(t, 1.12); return [lerp(r1, r0, k), lerp(y1, y0, t) + sag * Math.sin(t * Math.PI) * -1]; }; for (let l = 0; l < n; l++) { const a = pt(1 - (l + .02) / n), b = pt(Math.max(0, 1 - (l + 1.5) / n)), nu = Math.round(24 + b[0] * 34), jt = Array.from({ length: nu + 1 }, () => [this.R(), this.R(), this.R()]); jt[nu] = jt[0]; const up = .1 + .03 * l; this.sheet(bone, col, (u, v) => { const q = jt[Math.round(u * nu)], g = u * TAU, V = v * (v > .7 ? .86 + q[0] * .24 : 1), r = lerp(a[0], b[0], V) + (v > 0 ? .05 + q[1] * .035 : 0) * Math.min(1, v * 2.2), h = lerp(a[1], b[1], V) + up * (1 - V * .2); return [x + Math.cos(g) * r, h, z + Math.sin(g) * r]; }, nu, 4, { loop: 1, flip: 1, m: M_.straw, c2, tone: .1, shade: (u, v) => (.72 + .4 * jt[Math.round(u * nu)][2]) * (v < .2 ? .62 : v > .9 ? .8 : 1), blend: (u, v) => v > .9 ? .45 : l === n - 1 ? .2 : 0, uv: (u, v) => [u * b[0] * 6.3, v * (a[1] - b[1]) * 2, 0] }); } return this; }
  // 布：f(x,y) の たわみ。dec＝上に ぬう しるし
  cloth(bone, col, x, y, w, h, bend, o = {}) { return this.sheet(bone, col, (u, v) => { const X = x + u * w, Y = y - v * h; return [X, Y, bend(X, Y)]; }, o.nu || 16, o.nv || 10, Object.assign({ flip: 1, m: M_.cloth, tone: .04 }, o)); }
  disc(bone, col, x, y, r0, r1, bend, off = .012) { for (const s of [1, -1]) this.sheet(bone, col, (u, v) => { const a = u * TAU, r = lerp(r0, r1, v), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; return [X, Y, bend(X, Y) + s * off]; }, 26, 2, { m: M_.cloth, flip: s > 0, tone: 0 }); return this; }
  // 葉：まん中で 折れて 反る
  blade(bone, col, x, y, z, w, l, yaw, lift, o = {}) { const ca = Math.cos(yaw), sa = Math.sin(yaw); return this.sheet(bone, col, (u, v) => { const s = (u - .5) * w * Math.sin(Math.min(1, v * 1.1 + .08) * Math.PI) * 1.05, d = l * v * Math.cos(lift - v * .9), h = l * v * Math.sin(lift - v * .55) + Math.abs(u - .5) * w * .35; return [x + ca * d - sa * s, y + h, z + sa * d + ca * s]; }, 2, o.n || 4, Object.assign({ m: M_.leaf, tone: .22, shade: (u, v) => .6 + v * .5, uv: (u, v) => [(u - .5) * w * 4, v * l, 0] }, o)); }
  ball(bone, col, x, y, z, r, ry = r, o = {}) { const s = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; s.push([Math.max(.001, Math.sin(a) * r), -Math.cos(a) * ry]); } return this.lathe(bone, col, s, x, y, z, 12, Object.assign({ m: M_.leaf, n: .05 }, o)); }
  // 石を ぐるりと 積む
  ring(cols, x, z, r, y, n, s, o = {}) { for (let i = 0; i < n; i++) { const a = (i + this.j(.18) + (o.ph || 0)) / n * TAU; if (o.gap && o.gap(a)) continue; const k = s * (.86 + this.R() * .3); this.r('root', cols[Math.floor(this.R() * cols.length)], x + Math.sin(a) * r, y + this.j(s * .1), z + Math.cos(a) * r, [k * (o.w || 1.12), k * (o.h || .78), k], [this.j(.14), a + Math.PI * 0, this.j(.14)]); } return this; }
  fire(x, y, z, s) { for (const [c, k, h] of [['#d8340a', 1, 1], ['#ff7a18', .72, .8], ['#ffd070', .42, .5]]) for (let i = 0; i < 4; i++) { const a = i * 1.7 + k * 3, d = .3 * s * k * (i ? 1 : 0), H = s * h * (i ? .75 : 1.25); this.lathe('flame', c, [[.001, 0], [.17 * s * k, .12 * H], [.2 * s * k, .3 * H], [.12 * s * k, .62 * H], [.045 * s * k, .85 * H], [.001, H]], x + Math.sin(a) * d, y, z + Math.cos(a) * d, 8, { m: M_.fire, n: .3, tone: 0, c2: '#ffb648', blend: (u, v) => (1 - v) * .85 }); } return this; }
  geo(skin) { const g = super.geo(skin); g.setAttribute('aQ', new T.Float32BufferAttribute(this.q, 3)); return g; }
  // 古い 呼びかたも 使える（球・円すい・輪）
  s(b, c, x, y, z, rx, ry = rx, rz = rx, rot) { const s = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; s.push([Math.max(.001, Math.sin(a)), -Math.cos(a)]); } return this.sheet(b, c, (u, v) => { const k = s[Math.round(v * 10)], a = u * TAU; return [Math.cos(a) * k[0] * rx, k[1] * ry, Math.sin(a) * k[0] * rz]; }, 16, 10, { at: [x, y, z], rot, loop: 1, flip: 1, m: M_.leaf, tone: .05 }); }
  k(b, c, x, y, z, r, h, rot, seg = 8) { return this.lathe(b, c, [[r * .97, -h / 2], [r, -h / 2 + .02], [r * .5, 0], [.001, h / 2]], x, y, z, Math.max(8, seg), { rot }); }
  t(b, c, x, y, z, r, tube, rot) { return this.sheet(b, c, (u, v) => { const a = u * TAU, f = v * TAU; return [Math.cos(a) * (r + Math.cos(f) * tube), Math.sin(a) * (r + Math.cos(f) * tube), Math.sin(f) * tube]; }, 24, 8, { at: [x, y, z], rot, loop: 1 }); }
}
const BLDGL = `if(mt==1){k=fb3(q*8.);float fo=vn(vec3(q.x*7.,q.y*3.,q.z*7.));vec3 z_=q*vec3(190.,190.,190.);bh=fo*.006+(sin(z_.x)*.5+sin(z_.y)*.5)*.0007;ro=.95;al=.72+k*.3+fo*.16-smoothstep(.62,.8,fb3(q*3.+4.))*.2;}
else if(mt==2){float s1=vn(q*vec3(95.,5.,95.)),s2=vn(q*vec3(31.,2.,31.)+4.);k=s1;bh=s1*.011+s2*.012;ro=.93;al=.42+s1*.62+s2*.36;}
else if(mt==3){k=fb3(q*9.);float ru=smoothstep(.5,.72,fb3(q*5.+8.)+k*.2);bh=k*.008+ru*vn(q*70.)*.006;ro=mix(.34+k*.25,.95,ru);al=.7+k*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.055,.02)*(.5+k),ru*.75);}
else if(mt==4){k=fb3(q*14.);float ve=smoothstep(.06,.0,abs(q.x));bh=k*.004;ro=.42+k*.3;al=.68+k*.55;}
else if(mt==5){float r_=length(q.xz)+vn(q*9.)*.018;k=.5+.5*sin(r_*170.);float cr=smoothstep(.1,.0,abs(vn(vec3(atan(q.z,q.x)*2.6,3.,1.))-.5))*smoothstep(.02,.12,r_);bh=k*.002-cr*.01;ro=.85;al=(.72+k*.25)*(1.-cr*.55)*(.8+.4*vn(q*40.));}
else if(mt==6){k=fb3(q*9.);float s1=vn(q*42.);bh=k*.03+s1*.012;ro=.97;al=.45+k*.8+s1*.2;}
else if(mt==7){k=vn(q*vec3(4.,1.,4.)+uWind*.6);bh=k*.03+vn(q*vec3(9.,1.,9.)-uWind*.8)*.012;ro=.06;al=.8+k*.3;}
else if(mt>=8){k=0.;bh=0.;ro=.9;al=1.;}`;
MAT.bld = rmat(4, { moss: .22, bld: 1, p: { side: T.DoubleSide } });
