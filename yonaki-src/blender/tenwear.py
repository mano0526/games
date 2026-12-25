# 店員の 服の 絵：黒い Tシャツ（背中に 店の名）と こい藍の ズボン。 MH= FONT=筆の字 python tenwear.py
import os, numpy as np, cv2; from PIL import Image, ImageDraw, ImageFont
T = os.environ['MH'].rstrip('/') + '/textures/'; F = os.environ['FONT']; R = 1024; rg = np.random.default_rng(4)
def nz(s): a = cv2.resize(rg.random((s, s)).astype('f4'), (R, R), interpolation=cv2.INTER_CUBIC); return a - .5
def text(im, t, x, y, h, rot, a):   # たて書き。(x,y)は まん中
    n = len(t); L = Image.new('L', (h * 2, h * n + h)); d = ImageDraw.Draw(L); f = ImageFont.truetype(F, h)
    for i, c in enumerate(t): d.text((h, h // 2 + i * h * .98 + h / 2), c, font=f, fill=255, anchor='mm')
    L = L.rotate(rot, expand=True, resample=3); m = np.zeros((R, R), 'f4'); q = np.asarray(L, 'f4') / 255; hh, ww = q.shape; x0, y0 = int(x - ww / 2), int(y - hh / 2); m[y0:y0 + hh, x0:x0 + ww] = q; m *= np.clip(.90 + nz(200) * .9, .55, 1); im[:] = im * (1 - m[..., None] * a) + np.array([.80, .78, .72]) * m[..., None] * a   # 洗って すこし うすれた 刷り
for src, out, fem in (('outfit_male_casualsuit04', 'outfit_ten_m', 0), ('outfit_female_casualsuit01', 'outfit_ten_f', 1)):
    s = cv2.resize(np.asarray(Image.open(T + src + '_solid.jpg').convert('L'), 'f4') / 255, (R, R), interpolation=cv2.INTER_CUBIC); yy, xx = np.mgrid[:R, :R] / R
    pant = (yy > .425) & (xx < (.80 if not fem else .765)); im = np.zeros((R, R, 3), 'f4')
    im[:] = np.array([.115, .112, .115]) * (1 + nz(9) * .10 + nz(40) * .08)[..., None]   # 洗いざらしの 黒
    j = np.where(s > .895, 0, (s - .84) / .06); w = np.clip(cv2.GaussianBlur(j, (0, 0), 1.2), -1.2, .9); im[pant] = (np.array([.135, .15, .205]) * (1 + .26 * w + nz(60) * .12)[..., None])[pant]
    if not fem: text(im, '夜鳴き軒', .175 * R, .160 * R, 37, 0, .9); text(im, '夜鳴き軒', .615 * R, .165 * R, 17, 0, .85)
    else: text(im, '夜鳴き軒', .298 * R, .215 * R, 37, -90, .9); text(im, '夜鳴き軒', .855 * R, .165 * R, 17, -90, .85)
    Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1')).save(T + out + '.jpg', quality=94); n = Image.open(T + src + '_normal.jpg'); n.save(T + out + '_normal.jpg', quality=95); Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1')).save(f'/tmp/claude-0/s/161000197169/scratchpad/o/{out}.png')
