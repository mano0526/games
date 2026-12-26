// 海と 床の さかい目：いまの 潮で 海に なる所から 床までの きょりを 絵にして、床の ふちの 白線と 水ぎわの 泡に 使う
import * as T from 'three'; import { U } from './materials.js';
const N = 480, L = 96, S = L / N; // 1ます .2m
const edt = (f, n) => { // 2乗きょり（たて・よこの 2回）
  const d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), a = new Float32Array(n), one = () => { let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (a[q] + q * q - a[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e9; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + a[v[k]]; } };
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) a[y] = f[y * n + x]; one(); for (let y = 0; y < n; y++) f[y * n + x] = d[y]; }
  for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n; x++) a[x] = f[o + x]; one(); f.set(d, o); } return f;
};
export class Shore {
  constructor() { this.a = new Uint8Array(N * N); this.t = new T.DataTexture(this.a, N, N, T.RedFormat, T.UnsignedByteType); this.t.magFilter = this.t.minFilter = T.LinearFilter; this.t.needsUpdate = true; U.uSD.value = this.t; this.W = null; this.y = -99; this.H = new Map(); }
  update(W, water, moving) {
    if (moving || W === this.W && Math.abs(water - this.y) < .2) return; this.W = W; this.y = water; let h = this.H.get(W.L || W); if (!h) { h = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = W.ground((i + .5) * S - L / 2, (j + .5) * S - L / 2, 99); this.H.set(W.L || W, h); }
    const A = new Float32Array(N * N), B = new Float32Array(N * N), c = water - .02; for (let i = 0; i < A.length; i++) { const l = h[i] > c; A[i] = l ? 1e6 : 0; B[i] = l ? 0 : 1e6; } edt(A, N); edt(B, N);
    for (let i = 0; i < A.length; i++) this.a[i] = Math.max(0, Math.min(255, 128 + (Math.min(1e3, Math.sqrt(A[i])) - Math.min(1e3, Math.sqrt(B[i]))) * S * 32)); this.t.needsUpdate = true; // 1m＝32、床がわが ＋
  }
}
