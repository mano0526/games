// 味方の道さがし：0.8m のます目。坂はのぼり、段は とびおりる
export const NN = 98; const N = NN, S = .8, O = -39.2, K8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
export class Nav {
  constructor(w) { this.w = w; this.h = new Float32Array(N * N).fill(-99); this.b = new Uint8Array(N * N); this.near = new Uint8Array(N * N); this.g = new Float32Array(N * N); this.f = new Int32Array(N * N); this.hp = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = this.c(i), z = this.c(j); let h = -99, bl = 0; for (const b of w.near(x, z)) { const [a, c] = w.loc(b, x, z), m = ['container', 'tank', 'crate', 'prop', 'mast', 'rail'].includes(b.kind) ? (b.kind === 'rail' ? .5 : .36) : 0; if (b.kind === 'pont') continue; if (b.t === 'cyl' ? a * a + c * c < (b.r + m) ** 2 : Math.abs(a) <= b.hx + m + .002 && Math.abs(c) <= b.hz + m + .002) { if (m) bl = Math.max(bl, b.y[0]); else h = Math.max(h, w.top(b, a, c)); } } this.h[i * N + j] = h; this.b[i * N + j] = bl && bl > h - .5 ? 1 : 0; } }
  c(i) { return O + (i + .5) * S; } i(x) { return Math.max(0, Math.min(N - 1, Math.floor((x - O) / S))); }
  ok(k, wt) { return !this.b[k] && this.h[k] > -5 && this.h[k] > wt - .42; }
  free(x, z, wt) { const a = this.i(x), c = this.i(z); if (this.ok(a * N + c, wt)) return a * N + c; let bk = -1, bd = 99; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const p = a + i, q = c + j; if (p < 0 || q < 0 || p >= N || q >= N) continue; const d = i * i + j * j; if (d < bd && this.ok(p * N + q, wt)) { bd = d; bk = p * N + q; } } return bk; }
  // 道の点を返す [[x,z]…]（なければ null）
  path(x0, z0, x1, z1, wt) {
    const G = this.goal;
    const a = this.free(x0, z0, wt), b = this.free(x1, z1, wt); if (a < 0 || b < 0) return null; if (a === b) return [[x1, z1]]; const { g, f, h } = this; g.fill(1e9); const bi = b / N | 0, bj = b % N, q = []; const push = (k, v) => { let i = q.length; q.push([v, k]); while (i) { const p = (i - 1) >> 1; if (q[p][0] <= q[i][0]) break; [q[p], q[i]] = [q[i], q[p]]; i = p; } }, pop = () => { const r = q[0], l = q.pop(); if (q.length) { q[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[i][0] <= q[c][0]) break; [q[c], q[i]] = [q[i], q[c]]; i = c; } } return r; }; g[a] = 0; f[a] = -1; push(a, 0); let n = 0;
    while (q.length && n++ < 40000) { const k = pop()[1]; if (k === b) break; const i = k / N | 0, j = k % N; for (const [di, dj, c] of K8) { const p = i + di, r = j + dj; if (p < 0 || r < 0 || p >= N || r >= N) continue; const m = p * N + r; if (!this.ok(m, wt)) continue; const gb = G && Math.abs(this.c(p) - G.x) < 1.42 && Math.abs(this.c(r) - G.z) < 1.1 && Math.abs(h[m] - G.y) < 1 ? 7 : 0; const dh = h[m] - h[k]; if (dh > (di && dj ? .36 : .41)) continue; if (di && dj && (!this.ok(i * N + r, wt) || !this.ok(p * N + j, wt) || Math.abs(h[i * N + r] - h[k]) > .41 || Math.abs(h[p * N + j] - h[k]) > .41)) continue; const v = g[k] + gb + c * (h[m] < wt ? 1.8 : 1) + (dh < -.62 ? .8 : 0); if (v < g[m]) { g[m] = v; f[m] = k; push(m, v + Math.hypot(p - bi, r - bj)); } } }
    if (g[b] > 1e8) return null; const o = []; let k = b; while (k >= 0 && o.length < 400) { o.push([this.c(k / N | 0), this.c(k % N)]); k = f[k]; } o.reverse(); o[o.length - 1] = [x1, z1]; o.len = g[b] * S; return o;
  }
}
// 敵の追いかけ道：相手の場所から 全部のますへ「あと どれくらい」を広げておき、敵は 数の小さい方へ進む。
// 段は よじ登れる（遠回りより 少し高いだけ）。箱・タンク・コンテナは 体の太さぶん よける
const BIN = 256, KI = Int8Array.from(K8, a => a[0]), KJ = Int8Array.from(K8, a => a[1]), KC = Int8Array.from(K8, a => a[2] * 10 | 0);
export class Chase {
  constructor(w) {
    this.w = w; const nk = ['container', 'tank', 'crate', 'prop', 'mast']; this.h = new Float32Array(N * N).fill(-9); this.lv = new Float32Array(N * N); this.core = [0, 1].map(() => new Uint8Array(N * N)); this.edge = [0, 1].map(() => new Uint8Array(N * N)); this.F = new Map(); this.b = Array.from({ length: BIN }, () => []);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = c0(i), z = c0(j), k = i * N + j; for (const b of w.near(x, z)) { if (b.kind === 'pont' || b.kind === 'rail') continue; const [a, c] = w.loc(b, x, z), D = b.t === 'cyl' ? Math.hypot(a, c) - b.r : Math.hypot(Math.max(0, Math.abs(a) - b.hx), Math.max(0, Math.abs(c) - b.hz)); if (nk.includes(b.kind)) { [.34, .80].forEach((r, q) => { if (D < r) this.core[q][k] = 1; else if (D < r + .75) this.edge[q][k] = 1; }); } else if (D <= .002) this.h[k] = Math.max(this.h[k], w.top(b, a, c)); } }
  }
  cell(x, z) { const i = Math.floor((x - O) / S), j = Math.floor((z - O) / S); return i < 0 || j < 0 || i >= N || j >= N ? -1 : i * N + j; }
  // 相手 id ごとに 0.5秒に1回だけ 作り直す。1コマに 作り直すのは 1つまで（重なったら 前の道を もう少し 使う）
  // （前は 作り直した時刻 f.t を 先へ ずらしていたので、その時刻に なるまで 敵1ぴきごとに 毎回 作り直していた＝激ムズで 1コマ 20〜48ミリ秒）
  get(id, x, z, big, t, water, goal) {
    const key = id * 2 + big; let f = this.F.get(key); if (f) { const a = t - f.t; if (a > -.2 && a < .5 || a >= .5 && a < 1.2 && this.mt === t) return f; } else this.F.set(key, f = { d: new Int32Array(N * N), t: 0 }); this.mt = t; f.t = t + (id % 4) * .03;
    const d = f.d, C = this.core[big], E = this.edge[big], lv = this.lv, B = this.b, H = this.h, X = this.x ||= new Uint8Array(N * N), wl = water - .32; d.fill(1e9); X.set(C); for (let k = 0; k < N * N; k++) lv[k] = H[k] > wl ? H[k] : wl;
    const gx = goal ? goal.x : 1e3, gz = goal ? goal.z : 1e3, gr = big ? .75 : .35; f.g = [gx, gz, 1.06 + gr, .74 + gr]; if (goal) for (let i = 0; i < N; i++) if (Math.abs(c0(i) - gx) < 1.06 + gr) for (let j = 0; j < N; j++) { const k = i * N + j; if (Math.abs(c0(j) - gz) < .74 + gr && Math.abs(lv[k] - goal.y) < 1) X[k] = 1; }
    let s = this.cell(x, z); if (s < 0) { s = this.cell(Math.max(-39, Math.min(39, x)), Math.max(-39, Math.min(39, z))); } const q0 = []; if (X[s]) { const i = s / N | 0, j = s % N; let m = 99; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const p = i + a, r = j + b; if (p < 0 || r < 0 || p >= N || r >= N || X[p * N + r]) continue; const l = a * a + b * b; if (l < m - .01) { m = l; q0.length = 0; } if (l < m + .01) { m = l; q0.push(p * N + r); } } } else q0.push(s); for (const k of q0) { d[k] = 0; B[0].push(k); }
    let left = q0.length, v = 0; while (left > 0 && v < 1e5) {
      const L = B[v % BIN]; while (L.length) {
        const k = L.pop(); left--; if (d[k] !== v) continue; const i = k / N | 0, j = k - i * N, lk = lv[k];
        for (let q = 0; q < 8; q++) {
          const di = KI[q], dj = KJ[q], p = i + di, r = j + dj; if (p < 0 || r < 0 || p >= N || r >= N) continue; const m = p * N + r; if (X[m] || d[m] <= v) continue; if (q > 3 && (X[i * N + r] || X[p * N + j])) continue;
          const dh = lk - lv[m], w = v + KC[q] + (E[m] ? 7 : 0) + (dh > .55 ? 22 + dh * 11 | 0 : dh < -.6 ? 5 : 0); if (w < d[m]) { d[m] = w; B[w % BIN].push(m); left++; }
        }
      } v++;
    } for (const L of B) L.length = 0; return f;
  }
  // つぎに めざす点：道を 数ます先まで 見て、まっすぐ行ける いちばん遠い所
  next(f, x, z, big, n = 7) { let k = this.cell(x, z); if (k < 0) return null; const d = f.d, C = this.core[big]; if (d[k] > 1e8) { const i = k / N | 0, j = k % N; let b = -1, m = 1e9; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { const p = i + a, r = j + c; if (p < 0 || r < 0 || p >= N || r >= N) continue; const v = d[p * N + r] + (a * a + c * c) * 30; if (v < m) { m = v; b = p * N + r; } } return b < 0 ? null : [c0(b / N | 0), c0(b % N)]; }
    if (d[k] === 0) return null; const P = []; while (P.length < n) { const i = k / N | 0, j = k % N; let b = -1, m = d[k]; for (const [di, dj] of K8) { const p = i + di, r = j + dj; if (p < 0 || r < 0 || p >= N || r >= N) continue; if (di && dj && (d[i * N + r] > 1e8 || d[p * N + j] > 1e8)) continue; const v = d[p * N + r]; if (v < m) { m = v; b = p * N + r; } } if (b < 0) break; P.push(b); k = b; if (m === 0) break; } if (!P.length) return null;
    for (let q = P.length - 1; q > 0; q--) { const tx = c0(P[q] / N | 0), tz = c0(P[q] % N), l = Math.hypot(tx - x, tz - z), m = Math.ceil(l / .35); let ok = true; const y0 = this.lv[this.cell(x, z)]; for (let u = 1; u <= m && ok; u++) { const c = this.cell(x + (tx - x) * u / m, z + (tz - z) * u / m); if (c < 0 || d[c] > 1e8 || C[c] || Math.abs(this.lv[c] - y0) > 1.2 && u < m && q > 2) ok = false; } if (ok) return [tx, tz]; } return [c0(P[0] / N | 0), c0(P[0] % N)]; }
}
const c0 = i => O + (i + .5) * S;
