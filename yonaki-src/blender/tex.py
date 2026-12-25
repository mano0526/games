# 自作の絵：暖簾・提灯・看板・品書き・貼り紙・券売機・ステンレスなど（字は SIL OFL の字体）。 S=作業場所 python tex.py
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S = os.environ['S']; O = S + '/ct/'; os.makedirs(O, exist_ok=True); FD = S + '/../font/'
rng = np.random.default_rng(7)
def F(n, s): return ImageFont.truetype(FD + n + '.ttf', s)
BOKU, SYU, MIN, GO, GO5, KLEE, DELA, ROCK = 'yuji-boku-400', 'yuji-syuku-400', 'shippori-mincho-b1-700', 'zen-kaku-gothic-new-700', 'zen-kaku-gothic-new-500', 'klee-one-600', 'dela-gothic-one-400', 'rocknroll-one-400'
def noise(w, h, b=1.8, sx=1., sy=1., seed=0):   # つなぎ目のない むら（平均0・ばらつき1）
    r = np.random.default_rng(seed); fx = np.fft.fftfreq(w) * w * sx; fy = np.fft.fftfreq(h) * h * sy * (w / h if False else 1)
    k = np.sqrt(fx[None] ** 2 + fy[:, None] ** 2); k[0, 0] = 1; a = k ** (-b); a[0, 0] = 0; s = np.fft.ifft2(np.fft.fft2(r.standard_normal((h, w))) * a).real; return (s - s.mean()) / s.std()
def arr(im): return np.asarray(im.convert('RGB'), float) / 255
def save(n, a, q=92): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(O + n + '.png', compress_level=1)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def nrm(h, s): dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * s; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * s; n = np.stack([-dx, dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * .5 + .5
def tate(d, x, y, s, font, size, fill, gap=1.0, **k):   # 縦書き（のばす棒は 回す）
    f = F(font, size)
    for c in s:
        if c in 'ー〜':
            t = Image.new('L', (size * 2, size * 2), 0); ImageDraw.Draw(t).text((size, size), c, font=f, fill=255, anchor='mm'); t = t.rotate(-90).transpose(Image.FLIP_LEFT_RIGHT); d.bitmap((int(x - size), int(y - size / 2)), t, fill=fill)
        elif c != ' ': d.text((x, y + size / 2), c, font=f, fill=fill, anchor='mm', **k)
        y += size * (gap if c != ' ' else .5)
    return y
def paper(w, h, col, seed=0, age=1.):   # 焼けて 油を吸った 紙
    n = noise(w, h, 1.5, seed=seed); f = noise(w, h, .6, seed=seed + 1); a = np.ones((h, w, 3)) * np.array(col); a *= (1 + .025 * f + .05 * age * n)[..., None]
    y, x = np.mgrid[0:h, 0:w]; e = np.minimum(np.minimum(x, w - x) / w, np.minimum(y, h - y) / h); ed = (1 - sm(0, .13, e + .02 * n)) * age; a *= 1 - ed[..., None] * np.array([.10, .20, .36]); st = sm(1.1, 2.0, noise(w, h, 1.9, seed=seed + 2)) * age; return a * (1 - st[..., None] * np.array([.10, .18, .32]))
def ink(base, im, col, wear=.0, seed=0, op=.94):   # 字を 紙・木・布に しみこませる
    m = np.asarray(im, float) / 255; h, w = m.shape; n = noise(w, h, .9, seed=seed + 9); m = m * (op - .10 * sm(-.5, 1.6, n)) * (1 - wear * sm(.15, 1.2, noise(w, h, 1.3, seed=seed + 4))); return base * (1 - m[..., None]) + np.array(col) * m[..., None] * (1 if np.ndim(col) else 1)
def L(w, h): im = Image.new('L', (w, h), 0); return im, ImageDraw.Draw(im)
def ph(n, w, h, scale=1., off=(0, 0), rot=0):   # 写し取りの 木などを 下地に
    im = Image.open(f'{S}/tex/{n}/c_2k.jpg').convert('RGB'); im = im.rotate(rot, expand=True) if rot else im; W = int(2048 / scale); a = np.asarray(im, float) / 255; ys = (np.arange(h) * W / h * (h / max(w, h)) + off[1]).astype(int) % a.shape[0]; xs = (np.arange(w) * W / w * (w / max(w, h)) + off[0]).astype(int) % a.shape[1]; return a[ys][:, xs]
RED, SUMI, GOLD = (.62, .07, .045), (.035, .028, .025), (.78, .58, .26)

def noren():
    w, h = 2400, 800; n = noise(w, h, 1.4, seed=1); wv = np.sin(np.arange(w) * 2.1)[None] * .5 + np.sin(np.arange(h) * 2.1)[:, None] * .5; a = np.ones((h, w, 3)) * np.array([.030, .050, .115]); a *= (1 + .22 * n + .10 * wv + .15 * rng.standard_normal((h, w)))[..., None]
    y = np.linspace(0, 1, h)[:, None]; fade = sm(.55, 1., y + .08 * n) * .5 + .25 * sm(.8, 2.2, noise(w, h, 1.6, .3, 2, seed=5)); a = a * (1 - fade[..., None]) + np.array([.14, .17, .24]) * fade[..., None]
    im, d = L(w, h)
    for i, c in enumerate('らーめん'): d.text((300 + i * 600, 400), c, font=F(BOKU, 500), fill=255, anchor='mm')
    a = ink(a, im, (.80, .77, .68), .35, 3); g = sm(.86, 1., y + .05 * n); a = a * (1 - .35 * g[..., None]); save('noren', a)
def lantern():
    w, h = 2048, 1024; n = noise(w, h, 1.5, seed=11); f = noise(w, h, .8, 1, .15, seed=12); a = np.ones((h, w, 3)) * np.array([.72, .075, .035]); a *= (1 + .10 * n + .08 * f)[..., None]; im, d = L(w, h)
    for k in (0, 1): tate(d, 512 + k * 1024, 74, 'ラーメン', DELA if False else BOKU, 224, 255, .98)
    a = ink(a, im, SUMI, .12, 13); st = sm(1.0, 1.9, noise(w, h, 1.8, .4, 1.6, seed=15)); a *= 1 - .35 * st[..., None]; save('lantern', a)
    w, h = 1024, 512; a = np.ones((h, w, 3)) * np.array([.86, .78, .62]) * (1 + .06 * noise(w, h, 1.5, seed=21))[..., None]; im, d = L(w, h)
    for k in (0, 1): tate(d, 256 + k * 512, 40, '夜鳴き軒', BOKU, 108, 255, 1.); 
    save('lantern2', ink(a, im, SUMI, .1, 22))
def kanban():
    w, h = 3000, 700; a = ph('wood_table_worn', w, h, .9) * np.array([.62, .55, .50]); n = noise(w, h, 1.6, seed=31); a *= (1 + .16 * n)[..., None]; y = np.linspace(0, 1, h)[:, None]; a *= (1 - .45 * sm(.4, 1.6, noise(w, h, 1.4, 3, .2, seed=33)) * sm(.1, .8, y))[..., None]
    im, d = L(w, h); f = F(BOKU, 520)
    for i, c in enumerate('夜鳴き軒'): d.text((760 + i * 540, 345), c, font=f, fill=255, anchor='mm')
    sh = np.asarray(im.filter(ImageFilter.GaussianBlur(7)), float) / 255; sh = np.roll(sh, (6, 5), (0, 1)); a *= (1 - .45 * sh)[..., None]; a = ink(a, im, (.80, .72, .55), .42, 32); im, d = L(w, h); tate(d, 260, 90, '中華そば', SYU, 130, 255); a = ink(a, im, RED, .3, 35); save('kanban', a); save('kanban_h', np.repeat((np.asarray(im, float) / 255)[..., None], 3, 2))
MENU = [('醤油ラーメン', '七百五十円'), ('味噌ラーメン', '八百五十円'), ('塩ラーメン', '七百八十円'), ('豚骨ラーメン', '八百八十円'), ('チャーシュー', '二百五十円'), ('味付玉子', '百二十円'), ('メンマ', '百五十円'), ('大盛', '百円')]
def menu():
    for i, (a_, b_) in enumerate(MENU):
        w, h = 300, 1200; a = paper(w, h, (.86, .80, .64), 40 + i, 1.3); im, d = L(w, h); s = min(150, int(760 / len(a_))); tate(d, 150, 60, a_, BOKU, s, 255, 1.02); a = ink(a, im, SUMI, .05, 50 + i); im, d = L(w, h); tate(d, 150, 890, b_, BOKU, int(250 / len(b_)), 255, 1.); a = ink(a, im, RED, .05, 60 + i); save(f'menu{i}', a)
def posters():
    w, h = 900, 1270; a = paper(w, h, (.80, .74, .60), 70, .9); y, x = np.mgrid[0:h, 0:w]; r = np.hypot(x - 450, y - 560); a = np.where((r < 300)[..., None], a * np.array([.92, .28, .16]), a); a = np.where(((r > 300) & (np.sin(np.arctan2(y - 560, x - 450) * 24) > 0))[..., None], a * np.array([.96, .72, .42]), a); im, d = L(w, h); d.text((450, 130), '夕凪商店街', font=F(MIN, 130), fill=255, anchor='mm'); d.text((450, 1010), '夜市', font=F(BOKU, 270), fill=255, anchor='mm'); d.text((450, 1195), '毎月 第三土曜  午後五時より', font=F(MIN, 48), fill=255, anchor='mm'); a = ink(a, im, (.06, .07, .16), .1, 71); im, d = L(w, h)
    for i, (px, py) in enumerate([(330, 560), (450, 500), (570, 570)]): d.ellipse((px - 48, py - 64, px + 48, py + 64), fill=255); d.line((px, py - 64, px, 300), fill=255, width=4)
    a = ink(a, im, (.88, .72, .38), .1, 72); save('poster0', a * (1 - .12 * sm(.6, 2, noise(w, h, 1.7, seed=73)))[..., None])
    w, h = 900, 1270; g = np.linspace(0, 1, h)[:, None, None]; a = np.broadcast_to(np.array([.10, .20, .36]) * (1 - g) + np.array([.03, .06, .13]) * g, (h, w, 3)).copy(); y, x = np.mgrid[0:h, 0:w]; gl = (np.abs(x - 450) < 150 - (y - 420) * .04) & (y > 420) & (y < 960); beer = np.array([.86, .56, .10]) * (1.05 - .5 * np.abs(x - 430) / 170)[..., None]; a = np.where(gl[..., None], beer, a); fo = (np.hypot((x - 450) / 1.35, (y - 420)) < 118 + 9 * np.sin(x * .05)) & (y < 500); a = np.where(fo[..., None], np.array([.90, .87, .78]) * (1 - .1 * noise(w, h, 1.2, seed=80))[..., None], a); bu = (rng.random((h // 6, w // 6)) > .97).repeat(6, 0).repeat(6, 1); bu = np.pad(bu, ((0, h - bu.shape[0]), (0, w - bu.shape[1]))); a = np.where((bu & gl)[..., None], a * 1.25, a); im, d = L(w, h); d.text((450, 160), 'つめたい', font=F(BOKU, 110), fill=255, anchor='mm'); d.text((450, 1090), '瓶ビール', font=F(DELA, 150), fill=255, anchor='mm'); d.text((450, 1205), 'あります', font=F(GO, 62), fill=255, anchor='mm'); a = ink(a, im, (.92, .89, .80), .05, 81); a = a * .9 + .035; a *= (1 - .2 * sm(.5, 2, noise(w, h, 1.6, seed=82)))[..., None]; save('poster1', a)
    w, h = 800, 1100; a = paper(w, h, (.84, .81, .72), 90, .8); im, d = L(w, h); d.text((400, 90), '十二月', font=F(MIN, 120), fill=255, anchor='mm'); b, e = L(w, h)
    for i in range(31):
        c = (i + 2) % 7; r_ = (i + 2) // 7; (e if c == 0 else d).text((100 + c * 100, 320 + r_ * 130), str(i + 1), font=F(MIN, 62), fill=255, anchor='mm')
    for c, s in enumerate('日月火水木金土'): (e if c == 0 else d).text((100 + c * 100, 210), s, font=F(MIN, 40), fill=255, anchor='mm')
    d.text((400, 1040), '夕凪信用金庫', font=F(GO5, 40), fill=255, anchor='mm'); [e.line((52 + (i % 7) * 100, 278 + (i // 7) * 130 + 10, 142 + (i % 7) * 100, 358 + (i // 7) * 130), fill=190, width=6) for i in range(2, 24)]; a = ink(a, im, (.09, .09, .11), .05, 91); save('poster2', ink(a, b, (.66, .10, .07), .1, 92))
    for k, (t, s) in enumerate((('うまい！', 'また来ます'), ('夜の一杯', '最高です'), ('ごちそうさま', '味よし 人よし'))):   # 色紙
        w, h = 700, 780; a = paper(w, h, (.88, .85, .77), 100 + k, .7); im, d = L(w, h); d.text((350, 300), t, font=F(BOKU, int(min(170, 620 / len(t)))), fill=255, anchor='mm'); d.text((420, 560), s, font=F(BOKU, 62), fill=255, anchor='mm'); im = im.rotate(6 - 5 * k, resample=Image.BICUBIC); p = np.cumsum(rng.normal(0, 14, (60, 2)), 0); e = ImageDraw.Draw(im); q = p - p.mean(0) + [330, 660]; e.line([tuple(v) for v in q], fill=230, width=7, joint='curve'); a = ink(a, im, SUMI, .02, 110 + k); y, x = np.mgrid[0:h, 0:w]; ed = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y)) < 9; a = np.where(ed[..., None], np.array([.62, .48, .22]), a); save(f'shikishi{k}', a)
    w, h = 1000, 720; a = paper(w, h, (.88, .86, .78), 120, .7); im, d = L(w, h); d.rectangle((40, 40, 960, 680), outline=255, width=8); d.rectangle((56, 56, 944, 664), outline=255, width=3); d.text((500, 150), '営業許可証', font=F(MIN, 88), fill=255, anchor='mm')
    for i, s in enumerate(('屋号  夜鳴き軒', '営業の種類  飲食店営業', '有効期限  次の更新まで', '夕凪保健所長')): d.text((130 if i < 3 else 560, 270 + i * 95), s, font=F(MIN, 48), fill=255)
    a = ink(a, im, (.12, .11, .10), 0, 121); im, d = L(w, h); d.rectangle((820, 540, 910, 630), outline=255, width=8); d.text((865, 585), '印', font=F(MIN, 60), fill=255, anchor='mm'); save('kyoka', ink(a, im, RED, .2, 122))
    w, h = 900, 640; a = paper(w, h, (.90, .88, .82), 130, .6); im, d = L(w, h); e_, e = L(w, h); e.text((450, 110), 'お金の口 故障中', font=F(KLEE, 100), fill=255, anchor='mm')
    for i, s in enumerate(('食券だけ お取りください。', 'お会計は お帰りのときに', '店主まで お願いします。')): d.text((90, 210 + i * 105), s, font=F(KLEE, 62), fill=255)
    a = ink(a, im, (.05, .05, .07), .05, 131); a = ink(a, e_, RED, .05, 132); y, x = np.mgrid[0:h, 0:w]
    for cx, an in ((60, .7), (840, -.7)): t = np.abs((x - cx) * np.cos(an) + (y - 40) * np.sin(an)) < 95; u = np.abs(-(x - cx) * np.sin(an) + (y - 40) * np.cos(an)) < 26; a = np.where((t & u)[..., None], a * .75 + np.array([.22, .19, .10]), a)
    save('koshou', a)
def ticket():   # 券売機の 表（800×1300）
    w, h = 1040, 1560; n = noise(w, h, 1.6, seed=141); a = np.ones((h, w, 3)) * np.array([.66, .64, .58]) * (1 + .03 * n)[..., None]; img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img); d.rectangle((40, 40, 1000, 200), fill=(150, 28, 20)); d.text((520, 120), '食 券', font=F(DELA, 110), fill=(245, 232, 205), anchor='mm'); d.rectangle((60, 235, 980, 1015), fill=(38, 37, 36))
    B = ['醤油\nラーメン 750', '味噌\nラーメン 850', '塩\nラーメン 780', '豚骨\nラーメン 880', 'チャーシュー\n250', '味付玉子\n120', 'メンマ\n150', 'のり\n100', '大盛\n100', 'もやし\n100', 'コーン\n100', 'バター\n80', 'ライス\n150', '餃子\n400', '瓶ビール\n600', 'ウーロン茶\n200']; C = [(236, 228, 205), (240, 205, 120), (214, 228, 232), (238, 190, 170)]; em = Image.new('L', (w, h), 0); e = ImageDraw.Draw(em)
    for i, t in enumerate(B):
        x, y = 80 + i % 4 * 226, 255 + i // 4 * 190; c = C[i] if i < 4 else (226, 222, 210); d.rounded_rectangle((x, y, x + 204, y + 168), 14, fill=(18, 18, 18)); d.rounded_rectangle((x + 8, y + 8, x + 196, y + 126), 8, fill=c); d.multiline_text((x + 102, y + 67), t, font=F(GO, 33), fill=(30, 22, 18), anchor='mm', align='center', spacing=6); on = i in (0, 1, 4, 5, 6); d.rounded_rectangle((x + 30, y + 136, x + 174, y + 160), 8, fill=(230, 60, 30) if not on else (120, 220, 110)); e.rounded_rectangle((x + 8, y + 8, x + 196, y + 126), 8, fill=70 if on else 12); e.rounded_rectangle((x + 30, y + 136, x + 174, y + 160), 8, fill=255)
    d.rectangle((90, 1060, 560, 1150), fill=(20, 20, 22)); d.text((540, 1105), '0 円', font=F(GO, 62), fill=(255, 120, 30), anchor='rm'); e.text((540, 1105), '0 円', font=F(GO, 62), fill=255, anchor='rm'); d.rounded_rectangle((640, 1060, 940, 1110), 10, fill=(30, 30, 30)); d.text((790, 1135), 'お札', font=F(GO, 36), fill=(40, 38, 35), anchor='mm'); d.ellipse((100, 1190, 190, 1280), fill=(70, 68, 62)); d.rectangle((138, 1200, 150, 1270), fill=(8, 8, 8)); d.text((240, 1235), '硬貨', font=F(GO, 36), fill=(40, 38, 35), anchor='lm'); d.rounded_rectangle((640, 1190, 930, 1270), 40, fill=(150, 145, 135)); d.text((785, 1230), '返却', font=F(GO, 36), fill=(40, 38, 35), anchor='mm'); d.rounded_rectangle((200, 1330, 840, 1500), 20, fill=(14, 14, 14)); d.text((520, 1530), '食券・おつり', font=F(GO, 34), fill=(60, 50, 45), anchor='mm'); a = arr(img)
    a = a * (1 - .10 * sm(.3, 1.8, n))[..., None]; g = sm(.3, 2., noise(w, h, 1.3, seed=143)); a = a * (1 - .16 * g[..., None] * np.array([.6, .9, 1.3])); save('kenbaiki', a); em.convert('RGB').save(O + 'kenbaiki_e.png')
def vend():   # 通りの 自動販売機
    w, h = 1000, 1800; img = Image.new('RGB', (w, h), (205, 214, 222)); d = ImageDraw.Draw(img); em = Image.new('L', (w, h), 0); e = ImageDraw.Draw(em); d.rectangle((60, 70, 940, 190), fill=(24, 62, 130)); d.text((500, 130), 'つめたい  あったか〜い', font=F(GO, 62), fill=(240, 244, 250), anchor='mm'); e.rectangle((60, 70, 940, 190), fill=170); d.rectangle((60, 210, 940, 1130), fill=(232, 238, 244)); e.rectangle((60, 210, 940, 1130), fill=215); r = np.random.default_rng(3)
    for row in range(3):
        for i in range(8):
            x, y = 82 + i * 107, 240 + row * 300; c = [(170, 30, 30), (30, 60, 130), (40, 110, 60), (200, 150, 50), (60, 40, 30), (230, 230, 225), (120, 40, 110), (30, 120, 150)][r.integers(8)]; sl = row == 0 or r.random() < .5; d.rounded_rectangle((x, y + (0 if sl else 60), x + 84, y + 200), 16, fill=c); d.rectangle((x + 8, y + 90, x + 76, y + 140), fill=tuple(int(q * .4 + 150) for q in c)); d.rectangle((x + (12 if sl else 0), y + (0 if sl else 60), x + 84 - (12 if sl else 0), y + (28 if sl else 74)), fill=(190, 190, 190) if not sl else (240, 240, 240)); hot = row == 2 and i > 3; d.rounded_rectangle((x, y + 218, x + 84, y + 248), 6, fill=(200, 60, 40) if hot else (50, 110, 190)); d.text((x + 42, y + 233), str([120, 130, 150, 160][r.integers(4)]), font=F(GO, 24), fill=(255, 255, 255), anchor='mm')
    d.rectangle((620, 1170, 940, 1420), fill=(120, 126, 134)); d.rectangle((650, 1200, 780, 1240), fill=(20, 20, 20)); d.rectangle((820, 1190, 900, 1290), fill=(40, 44, 48)); e.rectangle((652, 1202, 778, 1238), fill=60); d.rectangle((90, 1500, 910, 1700), fill=(26, 28, 32)); d.text((300, 1290), '夕凪商店街', font=F(GO, 72), fill=(24, 62, 130), anchor='mm'); a = arr(img); n = noise(w, h, 1.6, seed=151); a *= (1 - .10 * sm(.2, 1.8, n))[..., None]; save('vend', a); em.convert('RGB').save(O + 'vend_e.png')
def street():
    T = [('まつ田精肉店', DELA, (150, 28, 24), (240, 232, 215)), ('喫茶 ルナ', ROCK, (52, 34, 26), (232, 196, 130)), ('理容タカギ', GO, (226, 230, 232), (30, 58, 120)), ('田中電器', DELA, (28, 60, 120), (238, 238, 232)), ('スナック みどり', ROCK, (24, 70, 52), (246, 214, 170)), ('ふとんのやまと', MIN, (214, 204, 180), (92, 26, 30)), ('そろばん塾', GO, (236, 226, 190), (40, 40, 40)), ('入船薬局', GO, (240, 244, 240), (20, 120, 70))]
    for i, (t, f, bg, fg) in enumerate(T):
        w, h = 1600, 340; img = Image.new('RGB', (w, h), bg); d = ImageDraw.Draw(img); d.rectangle((14, 14, w - 14, h - 14), outline=fg, width=6); s = int(min(230, 1400 / len(t))); d.text((w / 2, h / 2 - 6), t, font=F(f, s), fill=fg, anchor='mm'); a = arr(img); n = noise(w, h, 1.5, seed=160 + i); dr = sm(.4, 2, noise(w, h, 1.3, 3, .25, seed=170 + i)); y = np.linspace(0, 1, h)[:, None]; a = a * (1 + .05 * n)[..., None] * (1 - .42 * dr * y)[..., None]; ru = sm(1.5, 2.2, noise(w, h, 1.4, seed=180 + i) + (np.abs(y - .5) > .42) * .7); a = a * (1 - ru[..., None]) + np.array([.22, .10, .05]) * ru[..., None]; save(f'sign{i}', a)
    w, h = 420, 1500; img = Image.new('RGB', (w, h), (238, 222, 186)); d = ImageDraw.Draw(img); d.rectangle((0, 0, w, 220), fill=(150, 30, 24)); d.text((w / 2, 110), '夕凪', font=F(MIN, 130), fill=(245, 232, 205), anchor='mm'); tate(d, w / 2, 260, '商店街', MIN, 260, (120, 24, 20), 1.05); d.text((w / 2, 1370), 'ようこそ', font=F(MIN, 74), fill=(60, 40, 30), anchor='mm'); a = arr(img) * (1 - .12 * sm(0, 2, noise(w, h, 1.5, seed=191)))[..., None]; save('banner', a)
def metal():   # ステンレス：細い みがき傷・ふき跡・指のあぶら
    n = 2048; s1 = noise(n, n, .55, .04, 6, 201); s2 = noise(n, n, .3, .02, 8, 202); big = noise(n, n, 1.7, seed=203); y, x = np.mgrid[0:n, 0:n] / n; wipe = np.zeros((n, n))
    for i in range(26):
        cx, cy, r, w = rng.random(), rng.random(), rng.uniform(.08, .35), rng.uniform(.01, .04); dx = np.abs(x - cx); dx = np.minimum(dx, 1 - dx); dy = np.abs(y - cy); dy = np.minimum(dy, 1 - dy); q = np.hypot(dx, dy); wipe += np.exp(-((q - r) / w) ** 2) * rng.uniform(.2, 1) * sm(-.4, .8, noise(n, n, 1.2, seed=210 + i % 5))
    scr = np.zeros((n, n)); im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im)
    for i in range(420): a, b = rng.random(2) * n, rng.normal(0, .5) + (rng.random() < .3) * 1.5; l = rng.exponential(120) + 12; d.line((a[0] if np.ndim(a) else a, 0, 0, 0), fill=0) if False else d.line((a[0], a[1], a[0] + l * np.cos(b), a[1] + l * np.sin(b)), fill=int(rng.uniform(60, 220)), width=1)
    scr = np.asarray(im, float) / 255; c = .82 * (1 + .035 * s1 + .025 * s2 + .02 * big - .06 * np.clip(wipe, 0, 1.4)); save('steel_c', np.stack([c * 1.0, c * .985, c * .96], -1)); ro = .30 + .035 * s1 + .05 * big + .10 * np.clip(wipe, 0, 1.4) + .20 * scr; save('steel_r', np.repeat(ro[..., None], 3, 2)); save('steel_n', nrm(s1 * .6 + s2 * .5 - scr * 3 + noise(n, n, 2.6, seed=205) * 26, .035))
if __name__ == '__main__':
    import sys
    from concurrent.futures import ProcessPoolExecutor
    fs = [noren, lantern, kanban, menu, posters, ticket, vend, street, metal]; fs = [f for f in fs if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]]
    with ProcessPoolExecutor(4) as e: [r.result() for r in [e.submit(f) for f in fs]]
