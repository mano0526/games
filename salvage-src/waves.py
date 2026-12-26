# くりかえしても つぎ目の出ない さざ波（R,G=かたむき B=泡のもよう）
import numpy as np, cv2; N = 1024; rng = np.random.default_rng(3); k = np.fft.fftfreq(N) * N; kx, ky = np.meshgrid(k, k); K = np.hypot(kx, ky) + 1e-9; a = np.arctan2(ky, kx)
sp = np.where((K > 2) & (K < 180), K ** -2.1 * np.exp(-(5. / K) ** 2) * (.35 + np.cos(a - .6) ** 2), 0); h = np.fft.ifft2(np.fft.fft2(rng.normal(size=(N, N))) * sp).real; h /= h.std(); c = h + .35 * np.maximum(h, 0) ** 2
gx = np.roll(c, -1, 1) - np.roll(c, 1, 1); gy = np.roll(c, -1, 0) - np.roll(c, 1, 0); s = max(gx.std(), gy.std()) * 3.2
f = np.zeros((N, N)); pts = rng.random((900, 2)) * N; d1 = np.full((N, N), 9e9); d2 = d1.copy(); yy, xx = np.mgrid[0:N, 0:N]
for p in pts: dx = np.abs(xx - p[0]); dy = np.abs(yy - p[1]); d = np.hypot(np.minimum(dx, N - dx), np.minimum(dy, N - dy)); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.where(m, d, d1)
e = np.clip(1 - (d2 - d1) / 13, 0, 1) ** 1.6; e = e * .7 + np.clip(h * .22 + .3, 0, 1) * .5; o = lambda x: np.clip(x * 255, 0, 255).astype('u1'); cv2.imwrite('../salvage/tex/waves.jpg', np.dstack([o(e), o(gy / s * .5 + .5), o(gx / s * .5 + .5)]), [1, 90])
