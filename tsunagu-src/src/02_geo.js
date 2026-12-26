// ===== 形を 組み立てる 道具：いろいろな 形を 1つの かたまり（骨つき）に まとめる =====
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(), _n3 = new T.Matrix3(), _c = new T.Color(), _c2 = new T.Color();
const PRIM = {};
const prim = (k, f) => PRIM[k] || (PRIM[k] = f());
class Builder {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.si = []; this.fr = []; this.f_ = 0; this.idx = []; this.bones = [{ n: 'root', p: -1, x: 0, y: 0, z: 0 }]; this.bi = { root: 0 }; this.nv = 0; }
  bone(n, parent, x, y, z) { this.bi[n] = this.bones.length; this.bones.push({ n, p: this.bi[parent] || 0, x, y, z }); return n; }
  add(bone, geo, col, x, y, z, sx, sy, sz, rot, col2) {
    const bi = this.bi[bone] || 0; if (rot) _e.set(rot[0], rot[1], rot[2]); else _e.set(0, 0, 0);
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e), _s.set(sx, sy, sz)); _n3.getNormalMatrix(_m);
    const P = geo.attributes.position, N = geo.attributes.normal, base = this.nv; _c.set(col); if (col2) _c2.set(col2);
    let y0 = 1e9, y1 = -1e9; if (col2) for (let i = 0; i < P.count; i++) { const v = P.getY(i); if (v < y0) y0 = v; if (v > y1) y1 = v; }
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); const ly = _v.y; _v.applyMatrix4(_m); this.pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); this.nor.push(_v.x, _v.y, _v.z);
      const t = col2 ? (ly - y0) / (y1 - y0 || 1) : 1; const r = col2 ? lerp(_c2.r, _c.r, t) : _c.r, g = col2 ? lerp(_c2.g, _c.g, t) : _c.g, bb = col2 ? lerp(_c2.b, _c.b, t) : _c.b; this.col.push(r, g, bb); this.si.push(bi); this.fr.push(this.f_, this.g_ || 0);
    }
    const I = geo.index; if (I) for (let i = 0; i < I.count; i++) this.idx.push(base + I.getX(i)); else for (let i = 0; i < P.count; i++) this.idx.push(base + i);
    if (sx * sy * sz < 0) for (let i = this.idx.length - (I ? I.count : P.count); i < this.idx.length; i += 3) { const t = this.idx[i]; this.idx[i] = this.idx[i + 1]; this.idx[i + 1] = t; }
    this.nv += P.count; this.f_ = this.g_ = 0; return this;
  }
  s(b, c, x, y, z, rx, ry, rz, rot, c2) { const mx = Math.max(rx, ry || rx, rz || rx), big = mx > .2; _c.set(c); const lu = _c.r * .3 + _c.g * .6 + _c.b * .1; this.f_ = mx >= .1 && lu > .008 ? 1 : 0; this.g_ = mx < .13 && (lu < .03 || lu > .85) ? 1 : 0; return this.add(b, big ? prim('S', () => new T.SphereGeometry(1, 26, 18)) : prim('s', () => new T.SphereGeometry(1, 14, 10)), c, x, y, z, rx, ry === undefined ? rx : ry, rz === undefined ? rx : rz, rot, c2); }
  eye(b, c, x, y, z, rx, ry, rz, rot) { this.f_ = 0; this.g_ = 1; return this.add(b, prim('S', () => new T.SphereGeometry(1, 26, 18)), c, x, y, z, rx, ry, rz, rot); }
  c(b, c, x, y, z, r1, r2, h, rot, seg = 14, c2) { this.f_ = this.skin && r2 > .06 && /^(l|a)\d/.test(b) ? 1 : 0; return this.add(b, prim('c' + (r1 / r2).toFixed(2) + seg, () => new T.CylinderGeometry(r1 / r2, 1, 1, seg)), c, x, y, z, r2, h, r2, rot, c2); }
  k(b, c, x, y, z, r, h, rot, seg = 8, c2) { return this.add(b, prim('k' + seg, () => new T.ConeGeometry(1, 1, seg)), c, x, y, z, r, h, r, rot, c2); }
  x(b, c, x, y, z, w, h, d, rot, c2) { return this.add(b, prim('x', () => new T.BoxGeometry(1, 1, 1)), c, x, y, z, w, h, d, rot, c2); }
  r(b, c, x, y, z, r, rot) { return this.add(b, prim('ico', () => new T.IcosahedronGeometry(1, 0)), c, x, y, z, Array.isArray(r) ? r[0] : r, Array.isArray(r) ? r[1] : r, Array.isArray(r) ? r[2] : r, rot); }
  t(b, c, x, y, z, r, tube, rot, arc = TAU) { return this.add(b, new T.TorusGeometry(r, tube, 6, Math.max(8, Math.round(18 * arc / TAU)), arc), c, x, y, z, 1, 1, 1, rot); }
  tube(b, c, pts, r, seg = 12) { return this.add(b, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, 6), c, 0, 0, 0, 1, 1, 1); }
  leaf(b, c, x, y, z, w, l, rot, th = .28) { return this.add(b, prim(l > .44 ? 'Leaf' : 'leaf', () => { const g = l > .44 ? new T.SphereGeometry(1, 20, 14) : new T.SphereGeometry(1, 8, 6); g.translate(0, 1, 0); return g; }), c, x, y, z, w, l / 2, w * th, rot); }
  both(f) { f(1, 0); f(-1, 1); return this; }
  geo(skin) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aK', new T.Float32BufferAttribute(this.fr, 2)); if (skin) { const si = new Uint16Array(this.nv * 4), sw = new Float32Array(this.nv * 4); for (let i = 0; i < this.nv; i++) { si[i * 4] = this.si[i]; sw[i * 4] = 1; } g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
    g.setIndex(this.idx); g.computeBoundingSphere(); return g;
  }
}
