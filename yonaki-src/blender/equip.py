# 模様がえの 設備に はる 絵：びんの ラベル・冷蔵庫の 看板。すべて この店だけの 架空の 銘柄
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SPF = os.environ.get('FONTS', '/tmp/claude-0/s/161000197169/scratchpad/font')
F = lambda n, s: ImageFont.truetype(f'{SPF}/{n}.ttf', s)
def flat(O, n, im, r=.35, noise=5):
    a = np.asarray(im.convert('RGB')).astype(float); g = np.random.default_rng(len(n)); h, w = a.shape[:2]; k = np.asarray(Image.fromarray((g.random((h // 8, w // 8)) * 255).astype('u1')).resize((w, h), 3)).astype(float) / 255
    a = a * (.93 + .09 * k[..., None]) + g.normal(0, noise * .5, (h, w, 1)); Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'{O}/{n}_c.png')
    Image.fromarray(np.clip((r + .12 * k) * 255, 0, 255).astype('u1')).convert('RGB').save(f'{O}/{n}_r.png'); Image.new('RGB', (64, 64), (128, 128, 255)).save(f'{O}/{n}_n.png')
def art(S):
    O = f'{S}/ct'
    im = Image.new('RGB', (1024, 256), (176, 22, 20)); d = ImageDraw.Draw(im)
    for x in (256, 768): d.text((x, 118), '夕凪コーラ', font=F('rocknroll-one-400', 78), fill=(250, 240, 222), anchor='mm'); d.text((x, 196), '王冠つき 190ml', font=F('zen-kaku-gothic-new-700', 26), fill=(250, 214, 170), anchor='mm')
    d.rectangle((0, 10, 1024, 18), fill=(246, 226, 190)); d.rectangle((0, 238, 1024, 246), fill=(246, 226, 190)); flat(O, 'dl_cola', im)
    im = Image.new('RGB', (1024, 384), (238, 242, 238)); d = ImageDraw.Draw(im)
    for x in (256, 768):
        for r, c in ((150, (60, 140, 178)), (118, (238, 242, 238)), (104, (196, 54, 44))): d.ellipse((x - r, 192 - r, x + r, 192 + r), fill=c)
        d.text((x, 186), 'ラムネ', font=F('dela-gothic-one-400', 72), fill=(255, 255, 250), anchor='mm', stroke_width=5, stroke_fill=(24, 70, 104))
    flat(O, 'dl_ram', im)
    im = Image.new('RGB', (1024, 460), (58, 34, 18)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1024, 60), fill=(196, 150, 70)); d.rectangle((0, 400, 1024, 460), fill=(196, 150, 70))
    for x in (256, 768):
        for i, c in enumerate('烏龍茶'): d.text((x - 60, 130 + i * 100), c, font=F('yuji-boku-400', 104), fill=(240, 214, 150), anchor='mm')
        for i, c in enumerate('香ばしい'): d.text((x + 50, 130 + i * 44), c, font=F('zen-kaku-gothic-new-700', 34), fill=(214, 170, 96), anchor='mm')
    flat(O, 'dl_tea', im, .28)
    im = Image.new('RGB', (1120, 320), (24, 92, 150)); d = ImageDraw.Draw(im)
    for y in range(320): d.line((0, y, 1120, y), fill=tuple(int(a + (b - a) * y / 320) for a, b in zip((22, 82, 142), (70, 150, 196))))
    d.rectangle((0, 288, 1120, 320), fill=(214, 236, 246)); d.text((560, 140), 'つめたい のみもの', font=F('rocknroll-one-400', 112), fill=(252, 253, 250), anchor='mm', stroke_width=4, stroke_fill=(16, 60, 106)); d.text((560, 244), '1本 220円　とびらを あけて おとりください', font=F('zen-kaku-gothic-new-700', 36), fill=(255, 246, 200), anchor='mm'); flat(O, 'dr_sign', im, .3, 2)
    im = Image.new('RGB', (720, 1584), (232, 230, 220)); d = ImageDraw.Draw(im); d.rectangle((0, 1040, 720, 1584), fill=(176, 26, 22)); d.polygon([(0, 1040), (720, 860), (720, 1040)], fill=(176, 26, 22)); d.line([(0, 1006), (720, 826)], fill=(206, 160, 70), width=14)
    for i, c in enumerate('夕凪コーラ'): d.text((190, 130 + i * 152), 'ー' if c == 'ー' else c, font=F('rocknroll-one-400', 156), fill=(170, 26, 22), anchor='mm') if c != 'ー' else d.line([(190, 130 + i * 152 - 62), (190, 130 + i * 152 + 62)], fill=(170, 26, 22), width=24)
    im = im.filter(ImageFilter.GaussianBlur(.8)); a = np.asarray(im).astype(float); g = np.random.default_rng(4); m = np.asarray(Image.fromarray((g.random((9, 5)) * 255).astype('u1')).resize((720, 1584), 3)).astype(float) / 255; e = np.linspace(0, 1, 1584)[:, None] ** 4; a = a * (1 - .07 * m - .22 * e * m)[..., None]; flat(O, 'dr_side', Image.fromarray(a.astype('u1')), .42)
    Image.new('RGB', (64, 64), (12, 16, 18)).resize((256, 144)).save(f'{O}/moni_s_c.png'); Image.new('RGB', (64, 64), (60, 60, 60)).save(f'{O}/moni_s_r.png'); Image.new('RGB', (64, 64), (128, 128, 255)).save(f'{O}/moni_s_n.png')
