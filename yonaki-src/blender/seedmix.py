# 種ちがいで 焼いた 光を まぜる：S=作業場所 python seedmix.py 出力.npy 焼き1.npy 焼き2.npy …
# 外れた 粒は のぞくが、光の 量まで へらさない（のぞいた 分を 面ごとに ぼかして もどす。もどさないと 天井が まっ暗に なった）
import numpy as np, sys, cv2
a = np.stack([np.load(f) for f in sys.argv[2:]]).astype('f4'); l = a.sum(-1); ok = (l > 0).any(0); m = np.median(l, 0); w = (l <= m * 2.5 + 1e-4).astype('f4')
mean = a.mean(0); r = (a * w[..., None]).sum(0) / np.maximum(w.sum(0), 1)[..., None]; ex = mean - r; out = r.copy()
n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(ok.astype('u1'), cv2.MORPH_CLOSE, np.ones((2, 2), 'u1')), connectivity=4)
for i in range(1, n):
    x, y, W, H, A = st[i]; q = (slice(y, y + H), slice(x, x + W)); k = ((lab[q] == i) & ok[q]).astype('f4'); s = float(np.clip(np.sqrt(A) * .06, 1.5, 22)); e = cv2.GaussianBlur(ex[q] * k[..., None], (0, 0), s, borderType=cv2.BORDER_CONSTANT); d = cv2.GaussianBlur(k, (0, 0), s, borderType=cv2.BORDER_CONSTANT)
    p = k > 0; out[q][p] += (e / np.maximum(d, 1e-6)[..., None])[p]
print('面', n - 1, '明るさ', a.mean((1, 2, 3)), '→', out.mean(), 'のぞいた', (w.sum(0) < len(a)).mean()); np.save(sys.argv[1], np.maximum(out, 0))
