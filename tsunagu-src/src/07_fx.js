// ===== 演出：つぶ・数字・止め・ゆれ・綱 =====
const Fx = {
  stop: 0, shake: 0, nums: [], rings: [], shots: [], temp: [], N: 420, k: 0, ps: [],
  init(scene) {
    this.scene = scene; const g = new T.IcosahedronGeometry(1, 0); this.im = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#fff' }), this.N); this.im.frustumCulled = false; this.im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(this.N * 3), 3); scene.add(this.im); this.o = new T.Object3D(); for (let i = 0; i < this.N; i++) this.ps.push({ l: 0 });
    this.ringG = new T.RingGeometry(.88, 1, 40); this.ringG.rotateX(-Math.PI / 2); this.discG = new T.CircleGeometry(1, 36); this.discG.rotateX(-Math.PI / 2); this.ballG = new T.SphereGeometry(1, 10, 8);
    this.rope = this.mkRope(); this.rope.visible = false; scene.add(this.rope); this.ropeB = [0, 1].map(() => { const m = this.mkRope(); m.visible = false; scene.add(m); return m; });
  },
  // 綱：3本よりの 筋を 面の 計算で 出す（長くても よりの 細かさが 変わらない）
  ropeMat() {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }), u = m.userData.u = { uR: { value: .05 } }; m.customProgramCacheKey = () => 'rope2';
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute vec2 aR;varying vec2 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR;');
      s.fragmentShader = 'varying vec2 vR;uniform float uR;\n' + GLN + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float ra=vR.x*1.5+vR.y*.62,st=abs(sin(ra)),fz=fwidth(ra),far=smoothstep(.5,1.6,fz);st=mix(st,.75,far);float fi=mix(sin(ra*9.+vR.y*2.1)*.5+.5,.5,smoothstep(.06,.25,fz));float nn=vn(vec3(vR.y*.5,vR.x*2.,1.));
        diffuseColor.rgb*=mix(.3,1.12,pow(st,.7))*(.78+.3*fi)*(.8+.4*nn);`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumpN(-vViewPosition,normal,(sqrt(st)*.55+fi*.05)*uR*(1.-far));'); };
    return m;
  },
  mkRope(r = .021, n = 40) {
    const k = 10, g = new T.BufferGeometry(), N = (n + 1) * (k + 1); for (const [a, z] of [['position', 3], ['normal', 3], ['color', 3], ['aR', 2]]) g.setAttribute(a, new T.BufferAttribute(new Float32Array(N * z), z)); const ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + 1, c = a + k + 1; ix.push(a, b, c, b, c + 1, c); } g.setIndex(ix);
    const m = new T.Mesh(g, this.ropeMat()); m.castShadow = true; m.frustumCulled = false; m.userData = { n, r, k, P: Array.from({ length: n + 1 }, () => new T.Vector3()) }; return m;
  },
  setRope(m, a, b, sag, tens, c1 = '#f0d8a0') { // a→b へ たれる 綱。tens 0〜1 で 赤く ふるえる
    const { n, r: r0, r1 = 0, k, P: Q } = m.userData, A = m.geometry.attributes, p = A.position.array, nr = A.normal.array, c = A.color.array, u = A.aR.array, dx = b.x - a.x, dz = b.z - a.z, q = Math.hypot(dx, dz) || 1, sx = -dz / q, sz = dx / q, t0 = performance.now() * .001; _c.set(c1).lerp(_c2.set('#ff3a22'), tens * tens);
    for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI), jit = Math.sin(t0 * 70 + i * 1.7) * tens * .05 * w; Q[i].set(lerp(a.x, b.x, t) + sx * jit, lerp(a.y, b.y, t) - w * sag + jit, lerp(a.z, b.z, t) + sz * jit); }
    let L = 0; for (let i = 0; i <= n; i++) {
      const e = Q[Math.min(n, i + 1)], f = Q[Math.max(0, i - 1)], r = r0 + r1 * i / n; if (i) L += Q[i].distanceTo(Q[i - 1]); let tx = e.x - f.x, ty = e.y - f.y, tz = e.z - f.z; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const ux = ty * sz, uy = tz * sx - tx * sz, uz = -ty * sx;
      for (let j = 0; j <= k; j++) { const an = j / k * TAU, C = Math.cos(an), S = Math.sin(an), v = i * (k + 1) + j, X = sx * C + ux * S, Y = uy * S, Z = sz * C + uz * S; p[v * 3] = Q[i].x + X * r; p[v * 3 + 1] = Q[i].y + Y * r; p[v * 3 + 2] = Q[i].z + Z * r; nr[v * 3] = X; nr[v * 3 + 1] = Y; nr[v * 3 + 2] = Z; c[v * 3] = _c.r; c[v * 3 + 1] = _c.g; c[v * 3 + 2] = _c.b; u[v * 2] = an; u[v * 2 + 1] = L / r0; }
    }
    m.material.userData.u.uR.value = r0; m.material.emissive.copy(_c).multiplyScalar((m.userData.glow || .03) + tens * tens * .35); for (const z of ['position', 'normal', 'color', 'aR']) A[z].needsUpdate = true;
  },
  p(x, y, z, o) { const q = this.ps[this.k = (this.k + 1) % this.N]; q.x = x; q.y = y; q.z = z; q.vx = o.vx || 0; q.vy = o.vy || 0; q.vz = o.vz || 0; q.l = q.L = o.l || .6; q.s = o.s || .1; q.g = o.g === undefined ? 9 : o.g; q.gr = o.gr || 0; q.f = o.floor; _c.set(o.c || '#fff'); this.im.setColorAt(this.k, _c); this.im.instanceColor.needsUpdate = true; },
  burst(x, y, z, c, n = 10, sp = 4, o = {}) { if (UI.set.lowfx) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = rand(TAU), u = rand(-.2, 1); this.p(x, y, z, Object.assign({ c: Array.isArray(c) ? pick(c) : c, vx: Math.cos(a) * sp * rand(.4, 1), vz: Math.sin(a) * sp * rand(.4, 1), vy: u * sp, s: rand(.05, .13), l: rand(.3, .7) }, o)); } },
  num(pos, t, c = '#fff', big = 1, up = 1.4) { this.nums.push({ x: pos.x + rand(-.3, .3), y: pos.y + up, z: pos.z + rand(-.3, .3), t: String(t), c, big, l: 0 }); if (this.nums.length > 40) this.nums.shift(); },
  hitStop(t) { this.stop = Math.max(this.stop, t); }, quake(v) { if (UI.set.shake !== false) this.shake = Math.max(this.shake, v); },
  ring(x, y, z, r, t, c = '#ff4a30', cb) { const g = new T.Group(), a = new T.Mesh(this.ringG, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, depthWrite: false })), b = new T.Mesh(this.discG, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .32, depthWrite: false })); a.scale.setScalar(r); b.scale.setScalar(.01); b.position.y = .02; g.add(a, b); g.position.set(x, y + .18, z); g.renderOrder = 3; this.scene.add(g); const o = { g, b, r, t, T: t, cb }; this.rings.push(o); return o; },
  wave(x, y, z, r, c = '#fff', t = .35) { const m = new T.Mesh(this.ringG, new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: T.DoubleSide })); m.position.set(x, y + .25, z); this.scene.add(m); this.temp.push({ m, l: 0, L: t, f(m, k) { m.scale.setScalar(.2 + r * (1 - Math.pow(1 - k, 3))); m.material.opacity = 1 - k; } }); },
  slash(pos, yaw, r, c = '#fff', tilt = 0) { const g = new T.RingGeometry(r * .5, r, 20, 1, 0, 2.3); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, side: T.DoubleSide, depthWrite: false })); m.position.copy(pos); m.position.y += .95; m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2 + tilt, yaw, 0); m.rotation.z = -2.75; this.scene.add(m); this.temp.push({ m, l: 0, L: .16, own: 1, f(m, k) { m.material.opacity = (1 - k) * .85; m.scale.setScalar(.85 + k * .3); } }); },
  shot(o) { const m = new T.Mesh(this.ballG, this.elMat(o.el)); m.scale.setScalar(o.r || .22); m.position.copy(o.pos); this.scene.add(m); o.m = m; o.life = o.life || 2.2; this.shots.push(o); return o; },
  elMat(el) { const k = 'el_' + el; return MAT[k] || (MAT[k] = new T.MeshBasicMaterial({ color: EL[el || 'none'].c })); },
  update(dt) {
    const o = this.o; for (let i = 0; i < this.N; i++) { const q = this.ps[i]; if (q.l > 0) { q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.f !== undefined && q.y < q.f) { q.y = q.f; q.vy *= -.4; q.vx *= .7; q.vz *= .7; } const k = q.l / q.L; o.position.set(q.x, q.y, q.z); o.rotation.set(q.l * 7, q.l * 5, 0); o.scale.setScalar(Math.max(.0001, q.s * (q.gr ? 1 + (1 - k) * q.gr : 1) * Math.min(1, k * 2.4))); } else if (q.z0) continue; else { o.position.set(0, -99, 0); o.scale.setScalar(.0001); q.z0 = 1; } if (q.l > 0) q.z0 = 0; o.updateMatrix(); this.im.setMatrixAt(i, o.matrix); } this.im.instanceMatrix.needsUpdate = true;
    this.nums = this.nums.filter(n => (n.l += dt) < .95); this.shake = Math.max(0, this.shake - dt * 2.6);
    this.rings = this.rings.filter(r => { r.t -= dt; r.b.scale.setScalar(Math.max(.01, r.r * (1 - r.t / r.T))); if (r.t <= 0 || r.dead) { this.scene.remove(r.g); r.g.children.forEach(m => m.material.dispose()); if (!r.dead && r.cb) r.cb(); return false; } return true; });
    this.temp = this.temp.filter(t => { t.l += dt; const k = t.l / t.L; if (k >= 1) { this.scene.remove(t.m); t.m.material.dispose(); if (t.own) t.m.geometry.dispose(); return false; } t.f(t.m, k); return true; });
    this.shots = this.shots.filter(s => { s.life -= dt; if (s.g) s.vel.y -= s.g * dt; if (s.upd) s.upd(s, dt); s.m.position.addScaledVector(s.vel, dt); const p = s.m.position; let end = s.life <= 0; if (!end && !s.ghost && p.y < W.h(p.x, p.z, p.y) + .05) end = 1; if (!end) { for (const f of Cr.foes(s.side)) { if (s.hitSet && s.hitSet.has(f)) continue; const fy = f.pos.y + f.hh * .5; if (Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < f.r + (s.r || .22) + .12 && Math.abs(p.y - fy) < f.hh * .5 + .45) { s.onHit(f, s); if (s.pierce) { (s.hitSet = s.hitSet || new Set()).add(f); } else { end = 1; break; } } } } if (chance(.5) && !s.noTrail) this.p(p.x, p.y, p.z, { c: EL[s.el || 'none'].c, s: (s.r || .2) * .5, l: .3, g: 0 }); if (end) { this.scene.remove(s.m); if (!s.noTrail) this.burst(p.x, p.y, p.z, EL[s.el || 'none'].c, 7, 3); if (s.onEnd) s.onEnd(s); return false; } return true; });
  },
  clear() { this.shots.forEach(s => this.scene.remove(s.m)); this.shots = []; this.rings.forEach(r => this.scene.remove(r.g)); this.rings = []; }
};
