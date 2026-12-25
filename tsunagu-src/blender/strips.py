# scene.py の 帯を 1枚に つなぐ： python3 strips.py 出力.png 帯の数
import sys, numpy as np
from PIL import Image
out, N = sys.argv[1], int(sys.argv[2]); acc = wt = None
for i in range(N):
    a = np.asarray(Image.open(f'{out[:-4]}_{N}_{i:02d}.png').convert('RGB')).astype(float); H, W = a.shape[:2]
    if acc is None: acc = np.zeros((H, W, 3)); wt = np.zeros((1, W, 1))
    x = np.arange(W); lo, hi = i / N * W, (i + 1) / N * W; w = np.clip(np.minimum((x - lo + 24) / 48 if i else x * 0 + 1, (hi + 24 - x) / 48 if i < N - 1 else x * 0 + 1), 0, 1)[None, :, None]; acc += a * w; wt += w
Image.fromarray((acc / wt).round().clip(0, 255).astype('uint8')).save(out); print(out, W, H)
