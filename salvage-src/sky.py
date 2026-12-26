import os
# 空の絵：太陽が SUND の方向に来るように 横にずらし、地平線の下を 海の色でつなぐ
import cv2, numpy as np, math, sys
sys.path.insert(0, '.'); from bl import S, WK, SUND, STG
a = cv2.imread(S + '/ph/hdr/' + {1: 'kloppenheim_06_puresky', 2: 'evening_road_01_puresky', 3: 'kloppenheim_01_puresky', 9: 'evening_road_01_puresky', 4: 'qwantani_moonrise_puresky', 5: 'kloofendal_48d_partly_cloudy_puresky'}[STG] + '_4k.hdr', -1).astype('f4'); H, W = a.shape[:2]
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
elif STG == 4:  # 月夜：青みを 少し おさえ、地平線を うすく 明るく
    lum = (a @ np.array([.0722, .7152, .2126], 'f4'))[..., None]; a = lum + (a - lum) * .8; a = a * (1 + h * .35 * np.array([.8, .95, 1.1], 'f4'))
elif STG == 3:  # 雪の 朝やけ：太陽の まわりは もも色と 金、反対がわは 青むらさき
    lum = (a @ np.array([.0722, .7152, .2126], 'f4'))[..., None]; b = cv2.GaussianBlur(lum, (0, 0), 90)[..., None]; a = a * np.clip(lum / b, .3, 3) ** .9; cool = np.array([1.14, 1.0, .88], 'f4'); wm = np.array([.72, .84, 1.26], 'f4'); a = a * (cool * (1 - t) + wm * t) * (1 + g * .8)
else:  # 朝：雲のこまかさを 強めて、空の青を 残す。太陽のまわりだけ うすい金色
    lum = (a @ np.array([.0722, .7152, .2126], 'f4'))[..., None]; b = cv2.GaussianBlur(lum, (0, 0), 90)[..., None]; a = a * np.clip(lum / b, .3, 3) ** .55; g2 = np.exp(-np.degrees(np.arccos(c)) / 26.)[..., None]; a = lum + (a - lum) * 1.35; a = np.maximum(a, 0) * (1 - g2 + g2 * np.array([.55, .88, 1.25], 'f4')) * (1 + g2 * 1.6)
a = np.minimum(a, 60); k = {1: .32, 2: .42, 3: .46, 9: .42, 4: .26, 5: .55}[STG] / np.median((a @ np.array([.0722, .7152, .2126]))[:H // 2]); a = (a * k).astype('f4')
if STG == 5:  # ほら穴：口（手前）と 天井の 穴 いがいは 岩の 暗さ。海の うつりこみと 体の 明るさが 中の ように なる（背景は 岩に かくれて 見えない）
    sys.path.insert(0, '.'); from bl import noise3; q = cv2.resize(noise3(d[::16, ::16].reshape(-1, 3), 3.2, 9, 4).reshape(H // 16, W // 16).astype('f4'), (W, H), interpolation=cv2.INTER_CUBIC); fw = np.degrees(np.arctan2(d[..., 0], d[..., 2])); MW = float(os.environ.get('MW', '62')); op = np.clip((MW + q * 9 - np.abs(fw)) / 9, 0, 1) * np.clip((40 + q * 8 - el) / 8, 0, 1); hl = np.clip((24 + q * 7 - np.degrees(np.arccos(c))) / 6, 0, 1); m = np.maximum(op, hl)[..., None]; rk = np.array([.085, .085, .080], 'f4') * (1 + .9 * q[..., None]) * (1 + .8 * np.clip(d[..., 2:3], 0, 1)); a = (a * m + np.maximum(rk, .02) * (1 - m)).astype('f4')
# Blender は 左右（ゲームの 前後）が 逆に うつる。5つ目から 直した（1〜4つ目は 逆のまま 焼いてある。太陽は べつの灯りなので 正しい）
cv2.imwrite(WK + '/sky.hdr', cv2.resize(a[:, ::-1] if STG == 5 else a, (2048, 1024), interpolation=cv2.INTER_AREA)); cv2.imwrite(WK + '/sky4k.hdr', a * (.5 if STG == 5 else 1))  # 5つ目は 洞の 暗さに 明るさを 合わせるので、外の 海と空は 半分に（体の 映りこみは PLACE の ei で もどす）
p = a / (a + .8); cv2.imwrite(WK + '/sky.jpg', cv2.resize((np.clip(p, 0, 1) ** (1 / 2.2) * 255).astype('u1'), (1400, 700)))
