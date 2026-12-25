# cards.webp の もみの ますから、枝に つながっていない 切れはしを 消す（木の 横に 宙に 浮いて 見えていた）
# 使い方： python3 tidy.py 元.webp 出力.webp   （atlas.py・sprig.py の あとに 1回）
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); A = np.array(im); H, W = A.shape[:2]
for x, y, w, h in [(.56396, .34049, .25977, .36068)]:
    x0, y0, x1, y1 = int(x * W), int(y * H), int((x + w) * W), int((y + h) * H)
    m = A[y0:y1, x0:x1, 3] > 40; lab = np.zeros(m.shape, int); n = 0; size = [0]; left = [0]
    for sy, sx in zip(*np.nonzero(m)):
        if lab[sy, sx]: continue
        n += 1; st = [(sy, sx)]; lab[sy, sx] = n; c = 0; lx = sx
        while st:
            cy, cx = st.pop(); c += 1; lx = min(lx, cx)
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    a, b = cy + dy, cx + dx
                    if 0 <= a < m.shape[0] and 0 <= b < m.shape[1] and m[a, b] and not lab[a, b]: lab[a, b] = n; st.append((a, b))
        size.append(c); left.append(lx)
    keep = {i for i in range(1, n + 1) if left[i] < (x1 - x0) * .12 or size[i] == max(size)}
    print('かたまり', n, 'のこす', len(keep), sorted(size)[-6:])
    bad = m & ~np.isin(lab, list(keep)); g = bad.copy()
    for d in range(4): g[1:] |= g[:-1]; g[:-1] |= g[1:]; g[:, 1:] |= g[:, :-1]; g[:, :-1] |= g[:, 1:]
    A[y0:y1, x0:x1, 3][g & ~(m & ~bad)] = 0
Image.fromarray(A).save(sys.argv[2], quality=88, method=6, exact=True)
