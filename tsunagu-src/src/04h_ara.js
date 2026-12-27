// ===== 粗い形：画面の 1点より 細かい 形を、遠い物と 影だけ 間引く（見た目は ほとんど 変わらない） =====
// 前は 200m 先の 島の 地面も、40m 先の シマモノも、1点が 6cm の 影の 地図も、目の前と 同じ 細かさで 計算して いた
// 点の 列は もとの 形と 共有し、つなぎ方（番号の 列）だけを 作る。描く 直前に 差しかえ、描いたら すぐ もどすので、ほかの 仕事からは 見えない
const Ara = {
  LV: [.018, .035, .09, .26, .8], // まとめる ます（m）
  off: 0, m: new WeakMap(), L: [], n: 0, q: [], sph: new T.Sphere(), made: 0,
  of(g) { let e = this.m.get(g); if (!e) { this.m.set(g, e = { l: [] }); g.addEventListener('dispose', () => { for (const o of e.l) o && o.dispose(); e.l = []; }); } return e; },
  geo(g, ix) { const n = Mie.own(g); n.setIndex(new T.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1)); n.groups = []; if (!g.boundingSphere) g.computeBoundingSphere(); n.boundingSphere = g.boundingSphere; return n; },
  // 同じ ますの 点を 1つに。つぶれた 三角は すてる。あまり へらない 時は null（もとの まま）
  make(g, c) {
    const p = g.attributes.position, N = g.attributes.normal, S = g.attributes.aS, K = g.attributes.aQ && g.attributes.aK, /* 建物の 材料の 番号：ちがう 材料の 点は まとめない */ n = p.count, R = new Int32Array(n), M = new Map(), A = p.array, B = N && N.array, i0 = g.index.array, out = []; for (let i = 0; i < n; i++) { const k = i * 3, o = B ? (B[k] > 0 ? 1 : 0) + (B[k + 1] > 0 ? 2 : 0) + (B[k + 2] > 0 ? 4 : 0) : 0, key = (((Math.floor(A[k] / c) + 4096) * 8192 + Math.floor(A[k + 1] / c) + 4096) * 8192 + Math.floor(A[k + 2] / c) + 4096) * 8 + o + ((S ? Math.round(S.getX(i) * 16) : 0) + (K ? Math.round(K.getX(i) * 4) + Math.round(K.getY(i) * 4) * 40 : 0)) * 4398046511104, r = M.get(key); if (r === undefined) { M.set(key, i); R[i] = i; } else R[i] = r; }
    for (let i = 0; i < i0.length; i += 3) { const a = R[i0[i]], b = R[i0[i + 1]], d = R[i0[i + 2]]; if (a !== b && b !== d && a !== d) out.push(a, b, d); } this.made++; return out.length < i0.length * .78 && out.length ? this.geo(g, out) : null;
  },
  // 格子の 形：k ますごと。wr＝よこが 輪に なって いる
  grid(g, nx, ny, kx, ky, wr) { const e = this.of(g), X = [], w = wr ? nx : nx + 1, keep = g.userData.keep; for (let j = 0; j < ny; j += ky) for (let i = 0; i < nx; i += kx) { const j1 = Math.min(ny, j + ky), i1 = wr ? i + kx >= nx ? 0 : i + kx : Math.min(nx, i + kx), a = j * w + i, b = j1 * w + i, c = j * w + i1, d = j1 * w + i1; for (const t of wr ? [[a, c, b], [c, d, b]] : [[a, b, c], [c, b, d]]) if (!keep || keep(...t)) X.push(...t); } /* もとの 形で 使って いない 点は 向きが 0（そのまま 使うと 計算が こわれて 黒い 点に なる） */ const N = g.attributes.normal; for (const i of X) if (!(N.getX(i) || N.getY(i) || N.getZ(i))) N.setXYZ(i, 0, 1, 0); e.grid = this.geo(g, X); },
  get(g, lv) { const e = this.of(g); for (let i = lv; i >= 0; i--) { if (e.l[i]) return e.l[i]; if (e.l[i] === undefined && i === lv && !e.w) { e.w = 1; this.q.push([g, i, e]); } } return null; },
  // 間引いて よい 物を 集める（20コマに 1回）
  list() { const L = this.L; L.length = 0; W.scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const g = o.geometry, m = o.material, A = g.attributes; if (!g.index || g.isInstancedBufferGeometry || g.drawRange.count !== Infinity || !A.position || A.position.isInterleavedBufferAttribute || !(A.position.array instanceof Float32Array)) return; const e = this.m.get(g); if (!(e && e.grid) && (g.index.count < (o.isInstancedMesh ? 1500 : 6000) || m.transparent || m.isShaderMaterial || A.aRt || A.aU || A.aR || g.morphAttributes.position)) return; L.push(o); }); },
  // 待っている 形を ms ミリ秒の 間だけ 作る（1つ 平均 .2ミリ秒。前は 1コマに 1つで、遅い 機械では そろうまで 1分 かかり、始めが 一番 重かった）
  tsukuru(ms) { const t = performance.now(); while (this.q.length) { const [g, i, e] = this.q.shift(); e.w = 0; e.l[i] = this.make(g, this.LV[i]); if (performance.now() - t > ms) break; } },
  // 画面の 絵のため：きょりに あわせて
  pick() {
    if (this.off) return; if (this.n++ % 20 === 0) this.list(); this.tsukuru(this.maku ? 400 : 3); const c = Game.cam, cp = c.position, H = Gfx.r.domElement.height, k = 2 * Math.tan(c.fov * Math.PI / 360) / H * (Gfx.q === 'lite' ? 2 : 1.45); for (const o of this.L) { o.ara = null; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = this.sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld), e = this.m.get(g), d = o.isInstancedMesh ? o.nd === undefined ? 0 : o.nd : s.center.distanceTo(cp) - s.radius; o.arf = d; if (e && e.grid) { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, w = o.matrixWorld.elements, x = Math.max(b.min.x + w[12] - cp.x, 0, cp.x - b.max.x - w[12]), z = Math.max(b.min.z + w[14] - cp.z, 0, cp.z - b.max.z - w[14]); if (x * x + z * z > 6400) o.ara = e.grid; continue; } if (o.material.alphaTest > 0 || d < 2) continue; const w = d * k / (o.isInstancedMesh ? 1 : Math.max(.01, s.radius / g.boundingSphere.radius)); let l = -1; while (l < 4 && this.LV[l + 1] <= w) l++; if (l >= 0) o.ara = this.get(g, l); }
    this.set('ara');
  },
  set(k) { for (const o of this.L) if (o[k]) { o.ar0 = o.geometry; o.geometry = o[k]; } }, back() { for (const o of this.L) if (o.ar0) { o.geometry = o.ar0; o.ar0 = null; } },
  // 影の ため：影の 地図の 1点に あわせて。葉の ように 絵で ぬいて いる 物は しない
  shade(f) { if (this.off) { f(); return; } this.back(); const l = LOWQ(Gfx.q) ? 2 : 1; const F = [], R = W.sun ? W.sun.shadow.camera.right * 1.45 + 12 : 1e9; for (const o of this.L) { o.arb = null; if (o.castShadow && !o.isInstancedMesh && o.arf > R) { o.castShadow = false; F.push(o); continue; } if (o.castShadow && o.visible && !(this.m.get(o.geometry) || 0).grid && (!(o.material.alphaTest > 0) || o.isSkinnedMesh)) o.arb = this.get(o.geometry, l); } this.set('arb'); f(); for (const o of F) o.castShadow = true; /* 影の 地図の 外に いる 物 */ this.back(); this.set('ara'); }
};
