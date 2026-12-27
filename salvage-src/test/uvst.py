# 絵が のびている所さがし（道具・部品）：python uvst.py → 部品ごとに「のびた面の 面積」が 大きい順。たて横の のびが 5倍より 大きい面を 数える
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.chdir(sys.path[0]); import numpy as np; import gear
R = []
for n, g in gear.G.items():
    V = np.vstack(g.v); k = 0; A = {}
    for f, m in zip(g.f, g.m):
        q = np.array(g.uv[k:k + len(f)]); k += len(f); p = V[f]; best = None
        for a, b, c in [(0, i, i + 1) for i in range(1, len(f) - 1)]:
            e = np.stack([p[b] - p[a], p[c] - p[a]]); u = np.stack([q[b] - q[a], q[c] - q[a]]); ar = np.linalg.norm(np.cross(e[0], e[1])) / 2
            if ar < 1e-9: continue
            x = e[0] / np.linalg.norm(e[0]); y = e[1] - x * (e[1] @ x); y /= np.linalg.norm(y); s = np.linalg.svd(np.linalg.solve(np.stack([e @ x, e @ y], 1), u), compute_uv=False); z = A.setdefault(m, [0, 0]); z[1] += ar
            if s[0] / max(s[1], 1e-9) > 5: z[0] += ar
    R += [(z[0], n, m, z[0] / z[1]) for m, z in A.items() if z[0] > .004]
for a, n, m, r in sorted(R, reverse=True)[:45]: print(f'{a*1e4:8.0f}cm2 {r*100:4.0f}% {n:10s} {m}')
