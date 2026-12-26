// ===== 見えない 草・花・小石・枝の雪を 描かない（見た目は 変えない） =====
// 株の 場所は 04c／04e／04f の 式と 同じ 計算で わかる。画面の 外と、地図で 生えない 所の 株を のぞいて、のこりの 番号だけを わたす
const Mie = {
  off: 0, v: 0, fr: new T.Frustum(), pm: new T.Matrix4(), sp: new T.Sphere(), c: new T.Vector3(), M: new T.Matrix4(),
  // 地図が かわった 時だけ：まわり 2ますの 草の こさの 最大・最小と、高さの 上下
  wide() { const n = BL.CN, d = Blade.d, N = n * n; this.t = this.t || new Float32Array(N * 4); this.o = this.o || new Float32Array(N * 4); const go = (A, B, sx, sy, sa, f) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = -9, b = 9, l = 1e9, h = -1e9; for (let k = -2; k <= 2; k++) { const e = ((j + k * sy + n) % n * n + (i + k * sx + n) % n) * 4, x = A[e + f[0]], y = A[e + f[1]], p = A[e + f[2]], q = A[e + f[3]]; if (x > a) a = x; if (y < b) b = y; if (p < l) l = p; if (q > h) h = q; } const e = (j * n + i) * 4; B[e] = a; B[e + 1] = b; B[e + 2] = l; B[e + 3] = h; } }; go(d, this.t, 1, 0, 0, [1, 1, 0, 0]); go(this.t, this.o, 0, 1, 0, [0, 1, 2, 3]); this.v++; },
  // m 草の かたまり、s 間かく、jt ずれの 大きさ、up 高さ、lo／hi 生える こさ（lo<0 は 小石）
  one(m, s, jt, up, lo) {
    const g = m.geometry, at = g.attributes.iO, A = at.array, M = Math.round(Math.sqrt(A.length / 2)), S = s * M, C = Blade.u.uC.value, uy = Blade.u.uY.value, n = BL.CN, c = BL.CE, O = this.o, P_ = this.fr.planes, R2 = (S * .5) ** 2; let k = 0;
    if (this.off) { for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { A[k++] = i; A[k++] = j; } } else {
      const x0 = Math.floor((C.x - S / 2) / s), z0 = Math.floor((C.z - S / 2) / s); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        let X = (i + .5) * s - C.x + S / 2, Z = (j + .5) * s - C.z + S / 2; X = C.x + X - Math.floor(X / S) * S - S / 2; Z = C.z + Z - Math.floor(Z / S) * S - S / 2; const dx = Math.max(0, Math.abs(X - C.x) - jt), dz = Math.max(0, Math.abs(Z - C.z) - jt); if (dx * dx + dz * dz > R2) continue;
        const a = Math.floor(X / c) % n, b = Math.floor(Z / c) % n, e = ((b < 0 ? b + n : b) * n + (a < 0 ? a + n : a)) * 4; if (lo > 0 ? O[e] < lo : O[e + 1] > lo) continue;
        const y = uy + (O[e + 2] + O[e + 3] + up) / 2, r = (O[e + 3] - O[e + 2] + up) / 2 + jt * 1.42 + .15; let ok = 1; for (let q = 0; q < 4; q++) { const p = P_[q], v = p.normal; if (v.x * X + v.y * y + v.z * Z + p.constant < -r) { ok = 0; break; } } if (!ok) continue; A[k++] = i; A[k++] = j;
      }
    } g.instanceCount = k / 2; at.clearUpdateRanges(); at.addUpdateRange(0, k); at.needsUpdate = true;
  },
  // 枝の 雪：もとの 一覧 im（世界には 入れない）から、見える 木だけを 近い用 im.nr と 遠い用 im.fr へ
  pads: [],
  pad(I, k, v, q, im) { const mk = g => { const m = new T.InstancedMesh(g, q.m, im.instanceMatrix.count); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(im.instanceMatrix.count * 3), 3); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); m.receiveShadow = true; m.frustumCulled = false; m.count = 0; I.g.add(m); return m; }; im.nr = mk(q.g); im.fr = mk(q.far); q.g.boundingSphere || q.g.computeBoundingSphere(); this.pads.push({ I, im }); },
  snow() {
    const cp = Game.cam.position; for (const { I, im } of this.pads) { const N = [im.nr, im.fr]; if (!I.g.visible) continue; const S = im.instanceMatrix.array, C = im.instanceColor.array, bs = im.nr.geometry.boundingSphere, n = [0, 0], ox = I.g.position.x, oy = I.g.position.y, oz = I.g.position.z; for (let i = 0; i < im.instanceMatrix.count; i++) { const e = i * 16; if (C[i * 3] < .004) continue; const s = Math.hypot(S[e], S[e + 1], S[e + 2]); if (s < .01) continue; this.M.fromArray(S, e); this.sp.center.copy(bs.center).applyMatrix4(this.M); this.sp.center.x += ox; this.sp.center.y += oy; this.sp.center.z += oz; this.sp.radius = bs.radius * s + 1.5 + (C[i * 3 + 1] > 0 ? 9 : 0); if (!this.off && !this.fr.intersectsSphere(this.sp)) continue; const w = !this.off && this.sp.center.distanceTo(cp) > PADF ? 1 : 0, m = N[w], j = n[w]++; for (let q = 0; q < 16; q++) m.instanceMatrix.array[j * 16 + q] = S[e + q]; for (let q = 0; q < 3; q++) m.instanceColor.array[j * 3 + q] = C[i * 3 + q]; } N.forEach((m, w) => { m.count = n[w]; m.visible = n[w] > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); }
  },
  // 絵を 描く 直前に（Gfx.render から）
  tick() {
    const c = Game.cam; c.updateMatrixWorld(); this.pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.pm); this.snow(); if (!Blade.m || !Blade.m.visible) return; if (this.mv !== Blade.mv) { this.mv = Blade.mv; this.wide(); }
    const q = Gfx.q; if (Blade.m) this.one(Blade.m, BL[q].s, BL[q].s * .65 + .14, .75, .1); if (Ishi.m && Ishi.m.visible) this.one(Ishi.m, IS[q].s, IS[q].s * .48, .4, -.0001); if (Hana.m && Hana.m.visible) this.one(Hana.m, HN[q].s, HN[q].s * .75 + .3, .75, .3);
  }
};
const PADF = 24;
