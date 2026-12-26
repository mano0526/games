// 引き揚げ 成功の 場面：4人が ならんで 決めポーズ、納めた 灯り玉が 目の前に 山になる。結果の札は この上に 出る
import * as T from 'three'; import { roeMat } from './squid.js'; import { clamp, rnd, lerp, ss } from './util.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), OF = [[-.55, .5], [-1.68, .05], [.56, -.02], [1.68, .12]], NM = 240;
export class Win {
  constructor(sc, V_) { this.V = V_; this.m = new T.InstancedMesh(new T.SphereGeometry(.082, 14, 10), roeMat(.2), NM); this.m.count = 0; this.m.visible = false; this.m.frustumCulled = false; this.m.castShadow = true; sc.add(this.m); this.on = 0; this.q = []; }
  // ならべる所：平らで 4人が 入り、カメラとの 間に 何も ない所を さがす
  seek(W, g, water, sun) {
    let b = null, bs = -1e9; for (let r = 2.4; r < 15; r += 1.4) for (let i = 0; i < 18; i++) { const x = g.x + Math.cos(i * .349) * r, z = g.z + Math.sin(i * .349) * r, y = W.ground(x, z, 9); if (y < water + .12) continue; const G = (a, c, d) => Math.hypot(a - g.x, c - g.z) < d; if (G(x, z, 3.6)) continue;
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, f = V(Math.sin(a), 0, Math.cos(a)), R = V(f.z, 0, -f.x); let ok = 1; for (let q = 1; q < 8; q++) if (G(x + f.x * q, z + f.z * q, 3.2)) ok = 0; if (!ok) continue; for (const [u, w] of [...OF, [0, 1.9], [-1.6, 1.2], [1.6, 1.2], [-1.4, -.7], [1.4, -.7]]) if (Math.abs(W.ground(x + R.x * u + f.x * w, z + R.z * u + f.z * w, 9) - y) > .06) { ok = 0; break; } if (!ok) continue;
        for (const u of [-3, -2, 0, 2.3]) for (const h of [.7, 1.4]) for (const o of [-.9, .5]) { const c = [x + f.x * 7.2 + R.x * o, z + f.z * 7.2 + R.z * o], ax = x + R.x * u, az = z + R.z * u, dx = c[0] - ax, dz = c[1] - az, l = Math.hypot(dx, dz); if (W.ray(ax, y + h, az, dx / l, 0, dz / l, l)) { ok = 0; break; } } if (!ok) continue;
        const h = W.ray(x, y + 1.6, z, -f.x, .06, -f.z, 14), s = -r * .35 + (h ? h.t : 14) * .35 + Math.max(-.2, f.x * sun.x + f.z * sun.z) * 3.2; if (s > bs) { bs = s; b = { x, y, z, a, f, R }; } } }
    return b;
  }
  start(sim, me, n) {
    const p = this.seek(sim.W, sim.goal, sim.water, this.V.sd); if (!p) return 0; this.p = p; this.t = 0; this.on = 1; this.me = me; this.sim = sim; this.n = Math.min(NM, n); this.q.length = 0; const at = (u, w) => [p.x + p.R.x * u + p.f.x * w, p.z + p.R.z * u + p.f.z * w], ord = [me, ...[0, 1, 2, 3].filter(i => i !== me)]; this.ps = []; ord.forEach((i, k) => { const [u, w] = OF[k]; this.ps[i] = { p: at(u, w), k, a: p.a - u * .08 }; }); // [自分, 左, 右, 右はし]
    // 山の 形：下の段から うめる
    const S = [], lay = B => { const o = []; for (let ly = 0; ly < 20; ly++) { const R = B - ly * .115; if (R < -.02) break; if (R < .06) { o.push([0, ly, 0]); break; } for (let r = R; r > -.01; r -= .155) { const m = r < .06 ? 1 : Math.floor(r * 6.283 / .165); for (let j = 0; j < m; j++) { const a = j / m * 6.283 + ly * .7 + r * 4; o.push([Math.cos(a) * r, ly, Math.sin(a) * r]); } } } return o; }; let B = .04; while (lay(B).length < this.n && B < 3) B += .02; for (const q of lay(B).slice(0, this.n)) S.push([q[0] + rnd(-.015, .015), .075 + q[1] * .122 + rnd(-.01, .01), q[2] + rnd(-.015, .015)]);
    const [cx, cz] = at(-.02, 1.75); S.forEach((s, i) => this.q.push({ x: cx + s[0], y: p.y + s[1], z: cz + s[2], t: .35 + i / S.length * Math.min(1.7, .4 + S.length * .012) + rnd(.03), h: rnd(2.6, 3.4), ox: rnd(-.35, .35), oz: rnd(-.35, .35), d: 0 })); this.m.count = S.length; this.m.visible = true; return 1;
  }
  stop() { this.on = 0; this.m.visible = false; this.m.count = 0; if (this.sim) for (const s of this.sim.P) s.win = 0; this.sim = null; }
  pose() { if (!this.on) return; const S = this.sim; S.P.forEach((s, i) => { const q = this.ps[i], u = clamp((this.t - .15 - q.k * .12) / .3), j = this.t < 3.2 ? this.t * 5.2 + q.k * .8 : 0, up = q.k !== 2 && this.t > .3 && this.t < 3.2 ? Math.max(0, Math.sin(j)) * (q.k ? .10 : .16) : 0; s.p = { x: q.p[0], y: this.p.y + up, z: q.p[1] }; s.vx = s.vz = s.vy = 0; s.yaw = q.a; s.aim = 0; s.down = s.swim = s.sub = false; s.wall = null; s.ground = up < .02; s.fire = s.ch = s.sw = s.spd = 0; s.roll = 0; s.carry = 0; s.hp = 100; s.win = u; s.wk = q.k; }); }
  // 玉の 山と カメラ。音は 落ちた時に fn
  update(dt, cam, wide, fn) {
    this.t += dt; const M = new T.Matrix4(); let n = 0; this.q.forEach((o, i) => { const u = clamp((this.t - o.t) / .42), v = u * u; let y = o.y + o.h * (1 - v); if (u >= 1) { const b = this.t - o.t - .42; y = o.y + (b < .16 ? Math.sin(b / .16 * 3.14) * .05 : 0); if (!o.d) { o.d = 1; n++; } } M.makeTranslation(o.x + o.ox * (1 - u), u <= 0 ? -99 : y, o.z + o.oz * (1 - u)); this.m.setMatrixAt(i, M); }); this.m.instanceMatrix.needsUpdate = true; if (n) fn(n);
    const { p } = this, e = ss(0, 1.5, this.t), D = lerp(4.4, 6.5, e) + Math.sin(this.t * .22) * .08, sd = lerp(-.5, .35, e), as = wide ? 1.7 : 0; cam.position.set(p.x + p.f.x * D + p.R.x * (sd - as * .55), p.y + lerp(.75, 1.38, e), p.z + p.f.z * D + p.R.z * (sd - as * .55)); cam.lookAt(p.x - p.R.x * as * e, p.y + lerp(1.0, .60, e), p.z - p.R.z * as * e); cam.fov = lerp(38, 41, e); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  // 札の 横の 場所（画面の %）
  col(i, cam) { const q = this.ps[i].p, v = V(q[0], this.p.y, q[1]).project(cam); return (v.x * .5 + .5) * 100; }
}
