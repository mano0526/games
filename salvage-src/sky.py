# 空の絵：太陽が SUND の方向に来るように 横にずらし、地平線の下を 海の色でつなぐ
import cv2, numpy as np, math, sys
sys.path.insert(0, '.'); from bl import S, WK, SUND, STG
a = cv2.imread(S + '/ph/hdr/' + {1: 'kloppenheim_06_puresky', 2: 'evening_road_01_puresky', 3: 'kloppenheim_01_puresky', 9: 'evening_road_01_puresky'}[STG] + '_4k.hdr', -1).astype('f4'); H, W = a.shape[:2]
L = a @ np.array([.0722, .7152, .2126], 'f4'); y, x = np.unravel_index(cv2.GaussianBlur(L, (0, 0), 6).argmax(), L.shape)
u = math.atan2(SUND[2], SUND[0]) / (2 * math.pi) + .5; a = np.roll(a, int(u * W) - x, 1)
print('sun was', x / W, 'el', 90 - y / H * 180, 'median', np.median(L), 'to u', u)
# 夕焼けをしっかり：太陽の近く・地平線の近くほど 暖かく。上は 深い青むらさき
v = (np.arange(H) + .5) / H; el = (90 - v * 180)[:, None]; uu = ((np.arange(W) + .5) / W)[None]; th = (uu - .5) * 2 * math.pi
d = np.stack([np.cos(np.radians(el)) * np.cos(th), np.broadcast_to(np.sin(np.radians(el)), (H, W)), np.cos(np.radians(el)) * np.sin(th)], -1); c = np.clip(d @ SUND, -1, 1)
g = np.exp(-np.degrees(np.arccos(c)) / 52.)[..., None]; h = np.exp(-np.abs(el) / 13.)[..., None] * (.45 + .55 * (c[..., None] * .5 + .5))
t = np.clip(g * 1.05 + h * .75, 0, 1); warm = np.array([.20, .55, 1.5], 'f4'); cool = np.array([1.02, .74, .72], 'f4')  # BGR
if STG == 1:
    lum = (a @ np.array([.0722, .7152, .2126], 'f4'))[..., None]; a = a * .62 + lum * .38 * np.array([1.05, .95, 1.0]); a = a * (cool * (1 - t) + warm * t) * (1 + g * .9)
elif STG == 3:  # 雪の 朝やけ：太陽の まわりは もも色と 金、反対がわは 青むらさき
    lum = (a @ np.array([.0722, .7152, .2126], 'f4'))[..., None]; b = cv2.GaussianBlur(lum, (0, 0), 90)[..., None]; a = a * np.clip(lum / b, .3, 3) ** .9; cool = np.array([1.14, 1.0, .88], 'f4'); wm = np.array([.72, .84, 1.26], 'f4'); a = a * (cool * (1 - t) + wm * t) * (1 + g * .8)
else:  # 朝：雲のこまかさを 強めて、空の青を 残す。太陽のまわりだけ うすい金色
    lum = (a @ np.array([.0722, .7152, .2126], 'f4'))[..., None]; b = cv2.GaussianBlur(lum, (0, 0), 90)[..., None]; a = a * np.clip(lum / b, .3, 3) ** .55; g2 = np.exp(-np.degrees(np.arccos(c)) / 26.)[..., None]; a = lum + (a - lum) * 1.35; a = np.maximum(a, 0) * (1 - g2 + g2 * np.array([.55, .88, 1.25], 'f4')) * (1 + g2 * 1.6)
a = np.minimum(a, 60); k = {1: .32, 2: .42, 3: .46, 9: .42}[STG] / np.median((a @ np.array([.0722, .7152, .2126]))[:H // 2]); a = (a * k).astype('f4')
cv2.imwrite(WK + '/sky.hdr', cv2.resize(a, (2048, 1024), interpolation=cv2.INTER_AREA)); cv2.imwrite(WK + '/sky4k.hdr', a)
p = a / (a + .8); cv2.imwrite(WK + '/sky.jpg', cv2.resize((np.clip(p, 0, 1) ** (1 / 2.2) * 255).astype('u1'), (1400, 700)))
