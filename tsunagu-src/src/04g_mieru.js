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
    const cp = Game.cam.position; for (const { I, im } of this.pads) { const N = [im.nr, im.fr]; if (!I.g.visible) continue; const L = this.L; L.length = 0; const S = im.instanceMatrix.array, C = im.instanceColor.array, bs = im.nr.geometry.boundingSphere, n = [0, 0], ox = I.g.position.x, oy = I.g.position.y, oz = I.g.position.z; for (let i = 0; i < im.instanceMatrix.count; i++) { const e = i * 16; if (C[i * 3] < .004) continue; const s = Math.hypot(S[e], S[e + 1], S[e + 2]); if (s < .01) continue; this.M.fromArray(S, e); this.sp.center.copy(bs.center).applyMatrix4(this.M); this.sp.center.x += ox; this.sp.center.y += oy; this.sp.center.z += oz; this.sp.radius = bs.radius * s + 1.5 + (C[i * 3 + 1] > 0 ? 9 : 0); if (!this.off && !this.fr.intersectsSphere(this.sp)) continue; L.push([i, this.sp.center.distanceTo(cp)]); } L.sort((a, b) => a[1] - b[1]); for (const [i, ds] of L) { const e = i * 16, w = !this.off && ds > PADF ? 1 : 0, m = N[w], j = n[w]++; for (let q = 0; q < 16; q++) m.instanceMatrix.array[j * 16 + q] = S[e + q]; for (let q = 0; q < 3; q++) m.instanceColor.array[j * 3 + q] = C[i * 3 + q]; } N.forEach((m, w) => { m.count = n[w]; m.visible = n[w] > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); }
  },
  // 木・岩・草むら：画面に 入る 物だけを、近い順に ならべて 描く（奥から 塗ると、あとで かくれる 葉まで 計算して いた）。
  // もとの 一覧 im は 影だけに 使い（画面の 外の 木も 影は 落とす）、絵には 写し im.dr を 使う
  sort(I) {
    const cp = Game.cam.position, ox = I.g.position.x, oy = I.g.position.y, oz = I.g.position.z; if (I.mn !== I.g.children.length) { for (const m of [...I.g.children]) { if (!m.isInstancedMesh || !m.frustumCulled || m.dr || m.count < 2) continue; const n = m.instanceMatrix.count, d = m.dr = new T.InstancedMesh(m.geometry, m.material, n); d.instanceMatrix.setUsage(T.DynamicDrawUsage); if (m.instanceColor) { d.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); d.instanceColor.setUsage(T.DynamicDrawUsage); } d.receiveShadow = m.receiveShadow; d.frustumCulled = false; d.isDr = 1; d.renderOrder = m.renderOrder; m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); m.geometry = this.own(m.geometry); d.geometry = this.own(d.geometry); I.g.add(d); } I.mn = I.g.children.length; I.ds = I.g.children.filter(m => m.dr); }
    for (const m of I.ds) { const d = m.dr; m.layers.mask = this.off ? 1 : 2; d.visible = m.visible && !this.off; if (!d.visible) continue; const A = m.instanceMatrix.array, B = d.instanceMatrix.array, bs = m.geometry.boundingSphere, L = this.L; L.length = 0; for (let i = 0; i < m.count; i++) { const e = i * 16, s = Math.max(Math.hypot(A[e], A[e + 1], A[e + 2]), Math.hypot(A[e + 4], A[e + 5], A[e + 6]), Math.hypot(A[e + 8], A[e + 9], A[e + 10])); if (s < .001) continue; this.sp.center.copy(bs.center).applyMatrix4(this.M.fromArray(A, e)); this.sp.center.x += ox; this.sp.center.y += oy; this.sp.center.z += oz; this.sp.radius = bs.radius * s + .6; if (!this.fr.intersectsSphere(this.sp)) continue; L.push([i, this.sp.center.distanceToSquared(cp)]); }
      L.sort((a, b) => a[1] - b[1]); L.forEach(([i], j) => { for (let q = 0; q < 16; q++) B[j * 16 + q] = A[i * 16 + q]; if (d.instanceColor) for (let q = 0; q < 3; q++) d.instanceColor.array[j * 3 + q] = m.instanceColor.array[i * 3 + q]; }); d.count = L.length; d.visible = L.length > 0; d.instanceMatrix.needsUpdate = true; if (d.instanceColor) d.instanceColor.needsUpdate = true; }
  }, L: [],
  // 同じ 形を いくつもの 一覧で 使い回すと、1つ 描くたびに 点の わたし方を つけ直す。中身（点の 列）は 共有の まま、入れ物だけ 分ける
  own(g) { const n = new T.BufferGeometry(); Object.assign(n.attributes, g.attributes); n.index = g.index; n.groups = g.groups; n.drawRange = g.drawRange; n.boundingSphere = g.boundingSphere; n.boundingBox = g.boundingBox; n.userData = g.userData; return n; },
  // もとの 一覧は 層1に 置き、影を 作る 間だけ 層0に もどす（前は 絵でも「0本 描く」準備を して いた）
  kage(r) { const sm = r.shadowMap, f = sm.render; sm.render = (...a) => { const L = this.kl; L.length = 0; for (const I of W.isles) if (I.ds && I.g.visible) for (const m of I.ds) if (m.layers.mask === 2) { m.layers.mask = 1; L.push(m); } f.apply(sm, a); for (const m of L) m.layers.mask = 2; }; }, kl: [],
  // 絵を 描く 直前に（Gfx.render から）
  tick() {
    const c = Game.cam; c.updateMatrixWorld(); this.pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.pm); for (const I of W.isles) if (I.g.visible) this.sort(I); this.snow(); if (!Blade.m || !Blade.m.visible) return; if (this.mv !== Blade.mv) { this.mv = Blade.mv; this.wide(); }
    const q = Gfx.q; if (Blade.m) this.one(Blade.m, BL[q].s, BL[q].s * .65 + .14, .75, .1); if (Ishi.m && Ishi.m.visible) this.one(Ishi.m, IS[q].s, IS[q].s * .48, .4, -.0001); if (Hana.m && Hana.m.visible) this.one(Hana.m, HN[q].s, HN[q].s * .75 + .3, .75, .3);
  }
};
const PADF = 24;
