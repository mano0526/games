# 商店街の 店の中（シャッターが 開いた時に 見える）。S=作業場所 python machi.py 店 幅 サンプル 出力.jpg|.exr
# 口は 幅4.0 高さ2.42。カメラ (0,-3.6,1.45) から 口ちょうどに おさめて 描き、ゲームでは 箱の 内がわに 投影する
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
K, W, SPP, OUT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; CUR['g'] = 'm'; R = np.random.default_rng(abs(hash(K)) % 999 if 0 else sum(map(ord, K)))
mat('wd', tex='fine_grained_wood', sc=1.1, tint=(1.1, .82, .6), ro=(.8, .04), dirt=.4, gr='u'); mat('dk', tex='dark_wood', sc=1.2, tint=(.9, .7, .55), ro=(.7, .05), dirt=.3, gr='u'); mat('tw', tex='wood_table', sc=1.2, ro=(.7, .05), dirt=.3); mat('pw', tex='plywood', sc=1.6, tint=(.95, .85, .7), dirt=.4)
mat('wl', tex='plastered_wall_02', sc=2., tint=(1, .93, .8), dirt=.6, dc=(.25, .17, .09)); mat('wg', tex='painted_plaster_wall', sc=2., tint=(.85, 1, .9), dirt=.5); mat('ti', tex='long_white_tiles', sc=1.1, tint=(1, 1, .97), ro=(.4, .03), dirt=.5, dc=(.3, .24, .15)); mat('tb', tex='square_tiled_wall', sc=1.2, ro=(.4, .05), dirt=.4)
mat('fl', tex='worn_tile_floor', sc=1.8, ro=(.6, .05), dirt=.6); mat('fc', tex='concrete_floor_worn_001', sc=2., tint=(.8, .77, .72), dirt=.7); mat('ft', tex='terrazzo_tiles', sc=1.6, ro=(.5, .05), dirt=.4); mat('fw', tex='dark_wooden_planks', sc=1.6, tint=(1.2, 1, .85), ro=(.7, .05), dirt=.3)
mat('st', ct='steel', sc=1., ro=(1, .06), me=1, dirt=.1); mat('ir', tint=(.03, .03, .032), ro=(1, .5), me=.5, dirt=.3); mat('wh', tint=(.78, .77, .73), ro=(1, .35), dirt=.4); mat('bk', tint=(.02, .02, .022), ro=(1, .35), dirt=.2); mat('gl', tint=(.97, .99, 1), ro=(0, .02), alpha=2, dirt=0); mat('gt', tint=(.9, 1, .95), ro=(0, .01), alpha=2, thick=1, dirt=0); mat('brs', tint=(.7, .47, .17), ro=(1, .25), me=1, dirt=.2); mat('mir', tint=(.9, .92, .92), ro=(1, .02), me=1, dirt=0)
mat('tubE', em=16, emc=(1, .95, .86), dirt=0); mat('bulE', em=70, emc=(1, .62, .30), dirt=0); mat('pinE', em=14, emc=(1, .22, .45), dirt=0); mat('grnE', em=10, emc=(.25, 1, .55), dirt=0); mat('crtE', em=5, emc=(.55, .75, 1), dirt=0)
def cl(n, c, tex='cotton_jersey', sc=.7, ro=.9): mat(n, tex=tex, sc=sc, tint=tuple(q * 1.6 for q in c), ro=(.6, .35), dirt=.15); return n
def room(d, wall, floor, ceil='pw', w=2.25, h=2.62):
    box(floor, -w, -.3, -.10, w, d, 0, bev=0, dens=1); box(ceil, -w, 0, h, w, d, h + .05, bev=0); box(wall, -w, d, 0, w, d + .1, h, bev=0); [box(wall, *((-w - .1, 0) if s < 0 else (w, 0)), 0, *((-w, d) if s < 0 else (w + .1, d)), h, bev=0) for s in (-1, 1)]; box('dk', -w, d - .02, 0, w, d, .10, bev=.004); box(wall, -w, 0, 2.42, w, .06, h, bev=0)
def tubeL(x, y, z, l=1.2, e=55, c=(1, .94, .84)): box('wh', x - l / 2, y - .06, z, x + l / 2, y + .06, z + .06, bev=.01); lathe('tubE', [(0, 0), (.016, 0), (.016, l), (0, l)], (0, 0, 0), 12).matrix_world = Matrix.Translation((x - l / 2, y, z - .03)) @ Euler((0, math.pi / 2, 0)).to_matrix().to_4x4(); light('AREA', (x, y, z - .06), e, c, size=(l, .1))
def pend(x, y, z, c='bk', e=26, r=.15, col=(1, .72, .44)): tube('bk', [(x, y, 2.62), (x, y, z + .16)], .004, 6); lathe(c, [(r, 0), (r + .003, .003), (r * .7, .09), (.03, .14), (.02, .17), (0, .17)], (x, y, z), 28); lathe('bulE', [(0, -.01), (.028, .01), (.03, .04), (0, .07)], (x, y, z), 14); light('POINT', (x, y, z - .05), e, col, .04)
def boxes(x0, x1, y, z, mats, hmin=.08, hmax=.2, d=.16, wmin=.05, wmax=.13):   # 棚の 箱を ならべる
    x = x0
    while x < x1 - wmin:
        w = min(R.uniform(wmin, wmax), x1 - x); h = R.uniform(hmin, hmax)
        for q in range(1 if h > .13 else 2): box(mats[R.integers(len(mats))], x + .002, y + R.uniform(0, .02), z + q * h, x + w - .002, y + d, z + (q + 1) * h - .002, bev=.002, seg=1)
        x += w + (R.random() < .12) * .06
def bottles(x0, x1, y, z, n):
    for x in np.linspace(x0, x1, n):
        c = ['bo%d' % i for i in range(6)][R.integers(6)]; h = R.uniform(.22, .31); r = R.uniform(.030, .040); s = lathe(c, [(0, 0), (r, 0), (r, h * .55), (r * .38, h * .75), (r * .36, h), (0, h)], (x, y + R.uniform(-.02, .02), z), 14); lathe('lab', [(r + .001, h * .12), (r + .001, h * .42)], (x, y, z), 14); lathe('brs' if R.random() < .5 else 'bk', [(r * .42, h * .93), (r * .42, h * 1.03), (0, h * 1.03)], (x, y, z), 10)
for i, c in enumerate([(.10, .03, .01), (.02, .10, .03), (.25, .12, .02), (.05, .05, .06), (.30, .22, .10), (.02, .05, .12)]): mat(f'bo{i}', tint=c, ro=(1, .06), dirt=0, coat=.6)
mat('lab', tint=(.72, .62, .42), ro=(1, .6), dirt=.2); PX = []
def shelf(m, x0, x1, y, zs, d=.3, up=None): [box(m, x0, y, z - .022, x1, y + d, z, bev=.003) for z in zs]; [box(m, x, y, up or 0, x + .025, y + d, zs[-1] + .3, bev=.003) for x in (x0 - .025, x1)]
D = 2.5
if K == 'niku':   # 精肉店：冷蔵の ガラスケース・枝肉の 代わりに ソーセージ・フライヤー
    D = 2.3; room(D, 'ti', 'fl', 'wl'); mat('mt', tint=(.42, .045, .04), ro=(1, .28), dirt=0, sss=1); mat('ft_', tint=(.80, .66, .55), ro=(1, .35), dirt=0, sss=1); mat('pk', tint=(.62, .22, .18), ro=(1, .3), dirt=0, sss=1); mat('fry', tint=(.40, .18, .045), ro=(1, .75), dirt=.4, dc=(.12, .04, .01)); mat('gn', tint=(.05, .22, .05), ro=(1, .5), dirt=.2); mat('ps', tint=(.85, .80, .62), ro=(1, .6), dirt=0); mat('rd', tint=(.55, .04, .03), ro=(1, .4), dirt=.2)
    x0, x1, y0, y1 = -1.85, 1.05, .42, 1.05; box('wh', x0, y0, 0, x1, y1, .50, bev=.01); box('st', x0 - .01, y0 - .01, .10, x1 + .01, y0 + .01, .16, bev=.003); box('st', x0, y0, .50, x1, y1, .53, bev=.003); box('st', x0 - .02, y0 + .1, 1.22, x1 + .02, y1, 1.26, bev=.006); box('gl', x0, y0, .53, x1, y0 + .008, 1.18, bev=0); [box('st', x - .012, y0, .53, x + .012, y1, 1.24, bev=.002) for x in (x0, (x0 + x1) / 2, x1)]; box('gl', x0, y0 + .15, .86, x1, y1, .866, bev=0)
    light('AREA', (-.4, y0 + .1, 1.20), 26, (1, .80, .74), size=(2.7, .05))
    for lv, z in ((0, .535), (1, .872)):
        for i in range(7):
            X = x0 + .22 + i * .40; box('st' if lv else 'wh', X - .17, y0 + .14 + lv * .06, z, X + .17, y1 - .06, z + .018, bev=.004); m = ('mt', 'pk', 'mt', 'fry', 'mt', 'pk', 'fry')[(i + lv * 3) % 7]
            for a in range(3):
                for b in range(4 if m != 'fry' else 3):
                    p = (X - .12 + a * .115, y0 + .24 + b * .105 + lv * .05, z + .026)
                    if m == 'fry': lathe('fry', [(0, 0), (.042, .002), (.050, .014), (.044, .030), (0, .036)], p, 12, wob=.004)
                    else:
                        with at(p, R.uniform(0, 6), rx=R.uniform(.1, .3)): lathe(m, [(0, 0), (.055, .002), (.062, .010), (.055, .018), (0, .020)], (0, 0, 0), 14, wob=.008); lathe('ft_', [(.050, .003), (.0635, .010), (.050, .0185)], (0, 0, 0), 14, wob=.006)
            box('gn', X - .17, y0 + .125 + lv * .06, z + .015, X + .17, y0 + .14 + lv * .06, z + .05, bev=.006); box('ps', X - .05, y0 + .10 + lv * .06, z + .05, X + .05, y0 + .104 + lv * .06, z + .12, bev=0); box('rd', X - .042, y0 + .098 + lv * .06, z + .058, X + .042, y0 + .1 + lv * .06, z + .083, bev=0)
    ph('CashRegister_01', (.72, .82, 1.26), math.pi, 1); box('st', 1.25, .5, 0, 2.0, 1.1, .85, bev=.01); box('bk', 1.32, .56, .83, 1.93, 1.04, .86, bev=.004)
    for a in range(3):
        for b in range(2): lathe('fry', [(0, 0), (.042, .002), (.050, .014), (.044, .030), (0, .036)], (1.42 + a * .2, .68 + b * .2, .865), 12, wob=.004)
    box('st', 1.2, .9, 1.75, 2.2, 1.5, 2.1, bev=.02); tube('st', [(-1.9, 1.9, 2.02), (.9, 1.9, 2.02)], .014, 10)
    for x in np.arange(-1.75, .85, .26):
        tube('ir', [(x, 1.9, 2.02), (x, 1.9, 1.9)], .004, 6)
        for q in range(3): lathe('pk', [(0, 0), (.022, .012), (.026, .07), (.022, .128), (0, .14)], (x + (q % 2) * .02, 1.9, 1.74 - q * .15), 12)
    box('st', -1.9, 1.95, .84, .9, 2.28, .88, bev=.004); box('wh', -1.9, 1.98, 0, .9, 2.28, .84, bev=.004); ph('wooden_cutting_board', (-1.2, 2.1, .88), 0, 1.6); ph('fish_knife', (-.8, 2.1, .88), .3, 1); ph('steel_frame_shelves_02', (1.75, 2.02, 0), 0, .85); tubeL(-.9, .9, 2.50); tubeL(.9, 1.2, 2.50)
    for i in range(5): box('ps', -1.7 + i * .5, 2.285, 1.35, -1.36 + i * .5, 2.29, 1.80, bev=0); box('rd', -1.68 + i * .5, 2.28, 1.66, -1.38 + i * .5, 2.286, 1.77, bev=0); [box('bk', -1.64 + i * .5, 2.28, 1.42 + q * .07, -1.64 + i * .5 + R.uniform(.12, .24), 2.286, 1.445 + q * .07, bev=0) for q in range(3)]
    PX = [(x0, y0, 0, x1, y1, 1.26), (1.25, .5, 0, 2.0, 1.1, .86)]
if K == 'hana':   # 花屋
    room(D, 'wl', 'fc', 'pw'); mat('zi', tex='metal_plate', sc=.8, tint=(1.5, 1.6, 1.6), ro=(.7, .1), me=.3, dirt=.4)
    for y, z, h in ((.62, .0, .32), (1.15, .32, .30), (1.68, .62, .28)): box('wd', -2.1, y - .02, 0 if z else -.01, .85, y + .50, z + .01, bev=.006)
    [mat(f'fw{i}', tint=c, ro=(1, .6), dirt=0, sss=1) for i, c in enumerate([(.72, .05, .07), (.85, .55, .06), (.80, .30, .42), (.82, .80, .72), (.40, .16, .55), (.90, .32, .05)])]; mat('yl', tint=(.7, .5, .06), ro=(1, .8), dirt=0); mat('sg', tint=(.08, .20, .04), ro=(1, .6), dirt=0); P = [('flower_gazania', .62), ('flower_heliophila', .9), ('anthurium_botany_01', .85), ('calathea_orbifolia_01', 1.), ('periwinkle_plant', 1.2), ('potted_plant_04', 1.7), ('fern_02', .8), ('anthurium_botany_01', 1.)]; k = 0
    for y, z in ((.86, .33 * 0 + .01), (1.38, .33), (1.92, .63)):
        for x in np.linspace(-1.85, .60, 6): n, s = P[k % 8]; k += 1; fl_ = k % 3 != 0; lathe('zi', [(0, 0), (.10, 0), (.13, .24), (.136, .245), (.126, .245), (.10, .20), (0, .20)], (x, y, z), 24); bunch(x, y, z, f'fw{(k * 5 + int(z * 9)) % 6}') if fl_ else ph(n, (x, y, z + (.18 if n not in ('potted_plant_04',) else .2)), R.uniform(0, 6), s * .62 if n == 'flower_gazania' else s * .8)
    box('tw', 1.05, 1.35, .82, 2.15, 1.95, .87, bev=.008); box('wd', 1.1, 1.4, 0, 2.1, 1.9, .82, bev=.005); ph('watering_can_metal_01', (1.35, 1.62, .87), 2.4, 1.); ph('ceramic_vase_02', (1.85, 1.75, .87), 0, 1.); ph('wicker_basket_01', (1.75, .65, 0), .4, 1.); ph('potted_plant_01', (1.62, .75, .0), 0, 1.2); ph('pachira_aquatica_01', (2.0, 2.1, 0), 0, 1.1); ph('wooden_display_shelves_01', (1.5, 2.36, .95), math.pi / 2, .8); [ph('planter_pot_clay', (1.2 + .22 * i, 2.34, 1.30 + .0), 0, .7) for i in range(4)]
    for x in np.linspace(-1.8, .4, 5): ph('fern_02', (x, 1.7, 1.86 + R.uniform(0, .12)), R.uniform(0, 6), .8); lathe('wd', [(0, 0), (.10, .02), (.14, .10), (.12, .10), (0, .05)], (x, 1.7, 1.86), 20); tube('ir', [(x, 1.7, 1.94), (x, 1.7, 2.62)], .004, 6)
    [pend(x, 1.0, 1.98, 'zi', 30, .16) for x in (-1.3, .1, 1.45)]; light('AREA', (-.6, .3, 2.5), 34, (1, .9, .78), d=(0, .6, -1), size=(3, .3))
    PX = [(-2.1, .60, 0, .85, 2.2, .40), (-2.1, 1.13, 0, .85, 2.4, .72), (1.05, 1.35, 0, 2.15, 1.95, .87)]
if K == 'juku':   # そろばん塾
    room(D, 'wl', 'fw', 'pw'); box('dk', -1.35, 2.43, .95, 1.35, 2.49, 2.05, bev=.01); mat('bb', tint=(.028, .075, .055), ro=(1, .55), dirt=.7, dc=(.12, .15, .13)); box('bb', -1.28, 2.42, 1.0, 1.28, 2.44, 1.99, bev=0); mat('ck', tint=(.75, .76, .70), ro=(1, .9), dirt=0)
    from PIL import Image, ImageDraw, ImageFont; im = Image.new('RGBA', (1400, 540), (0, 0, 0, 0)); d = ImageDraw.Draw(im); F = ImageFont.truetype(os.path.dirname(S) + '/font/klee-one-600.ttf', 92); d.text((90, 50), 'ご破算で 願いましては', font=F, fill=(235, 238, 225, 230)); [d.text((150 + i * 330, 200 + 100 * j), f'{R.integers(12, 980)} 円', font=ImageFont.truetype(os.path.dirname(S) + '/font/klee-one-600.ttf', 76), fill=(235, 238, 225, 215)) for i in range(4) for j in range(3)]; a = np.asarray(im, float); a = (np.array([.028, .075, .055]) ** (1 / 2.2) * 255) * (1 - a[..., 3:] / 255) + a[..., :3] * a[..., 3:] / 255; Image.fromarray(a.astype('u1')).save(f'{S}/ct/m_bb.png'); mat('bbt', ct='m_bb', ro=(1, .6), dirt=.4, dc=(.10, .13, .11)); sheet('bbt', 2.5, .96, (0, 2.415, 1.495), curl=0, nu=2, nv=2)
    for i in range(3):
        for j in range(2): x, y = -1.3 + i * 1.15, .78 + j * .82; ph('SchoolDesk_01', (x, y, 0), math.pi, .95); ph('SchoolChair_01', (x + .02, y - .42, 0), math.pi + R.uniform(-.2, .2), .82); box('dk', x - .16, y - .02, .79, x + .16, y + .05, .806, bev=.002); [lathe('tw', [(0, 0), (.008, .004), (0, .010)], (x - .145 + q * .024, y + .015 * (1 if (q * 7) % 3 else -.6) + .012, .806), 8) for q in range(13)]
    box('wd', 1.72, 1.7, 0, 2.2, 2.3, 1.0, bev=.01); ph('wooden_bookshelf_worn', (1.95, 1.05, 0), -math.pi / 2, .85); ph('mantel_clock_01', (1.95, 2.0, 1.0), -.3, 1.2); ph('vintage_telephone_wall_clock', (-1.75, 2.46, 1.55), 0, .8)
    PX = [(-1.68, .5, 0, -.92, 1.85, .80), (-.53, .5, 0, .23, 1.85, .80), (.62, .5, 0, 1.38, 1.85, .80)]; tubeL(-.9, 1.1, 2.50, e=50); tubeL(.9, 1.1, 2.50, e=50)
if K == 'denk':   # 電器屋：古い テレビの 壁
    room(D, 'wg', 'fl', 'wl')
    from PIL import Image, ImageDraw, ImageFilter
    for q in range(4):   # ブラウン管の 絵：カラーバー・野球・天気図・夕日
        im = Image.new('RGB', (320, 256), (40, 60, 90)); d = ImageDraw.Draw(im)
        if q == 0: [d.rectangle((i * 46, 0, i * 46 + 46, 190), fill=c) for i, c in enumerate([(200, 200, 200), (200, 200, 20), (20, 190, 200), (30, 190, 40), (190, 40, 190), (200, 40, 30), (40, 40, 200)])]; d.rectangle((0, 190, 320, 256), fill=(25, 25, 30))
        if q == 1: d.rectangle((0, 90, 320, 256), fill=(50, 120, 50)); d.polygon([(160, 120), (260, 190), (160, 250), (60, 190)], fill=(160, 110, 70)); d.rectangle((0, 0, 320, 90), fill=(30, 40, 70)); [d.ellipse((x, y, x + 5, y + 5), fill=(210, 190, 170)) for x, y in R.integers(0, (320, 85), (160, 2))]; d.ellipse((150, 165, 164, 200), fill=(240, 240, 240))
        if q == 2: d.rectangle((0, 0, 320, 256), fill=(40, 90, 150)); d.polygon([(200, 30), (240, 60), (215, 110), (180, 150), (120, 190), (90, 200), (130, 150), (175, 110)], fill=(70, 150, 70)); [d.ellipse((160 - r, 110 - r * .7, 160 + r, 110 + r * .7), outline=(230, 230, 240), width=2) for r in (40, 75, 115)]
        if q == 3: [d.rectangle((0, y, 320, y + 4), fill=(int(240 - y * .5), int(150 - y * .4), int(60 + y * .3))) for y in range(0, 170, 4)]; d.ellipse((130, 90, 200, 160), fill=(255, 230, 160)); d.rectangle((0, 150, 320, 256), fill=(40, 40, 70))
        a = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2)), float); a *= (.72 + .28 * (np.arange(256) % 4 < 2))[:, None, None]; yy, xx = np.mgrid[-1:1:256j, -1:1:320j]; a *= np.clip(1.25 - .5 * (xx ** 2 + yy ** 2), 0, 1)[..., None]; Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'{S}/ct/m_tv{q}.png'); mat(f'tv{q}', ct=f'm_tv{q}', em=2.2, ro=(1, .12), dirt=0)
    shelf('st', -2.05, .95, 1.75, (.42, 1.02, 1.62), .55)
    for z in (.42, 1.02, 1.62):
        for i, x in enumerate(np.linspace(-1.72, .62, 5)):
            if (i + int(z * 10)) % 3 == 2: ph('boombox', (x, 1.95, z), math.pi * 0 + R.uniform(-.15, .15), .8)
            else: ph('Television_01', (x, 1.98, z), R.uniform(-.1, .1), .92); c = [(.4, .6, 1), (.9, .85, .7), (.5, .9, .7), (1, .5, .4)][R.integers(4)]; sheet(f'tv{R.integers(4)}', .335, .27, (x - .068, 1.735, z + .235), curl=0, nu=2, nv=2)
    ph('television_02', (1.55, 1.9, .55), -.25, 1.05); box('dk', 1.15, 1.6, 0, 2.05, 2.3, .55, bev=.01); ph('vintage_microwave', (-1.55, .95, .72), .2, .9); box('wh', -2.0, .7, 0, -.55, 1.25, .72, bev=.01); ph('portable_cassette_player', (-.85, .95, .72), .3, 1.4); ph('vintage_radio_transceiver', (-1.05, 1.02, .83), 0, .55); ph('ceiling_fan', (.2, 1.1, 2.12), 0, .95); ph('desk_lamp_arm_01', (1.5, .85, .8), 2.6, 1); box('wh', 1.0, .62, 0, 2.0, 1.15, .8, bev=.01); ph('CashRegister_01', (1.25, .88, .8), math.pi, .9); ph('cardboard_box_01', (.45, .85, 0), .3, .9)
    [light('AREA', (x, 1.5, z), 1.6, (.5, .7, 1), d=(0, -1, -.1), size=(.4, .3)) for x in (-1.6, -.5, .5) for z in (.7, 1.3, 1.9)]; tubeL(-1., .9, 2.50, c=(.92, .97, 1)); tubeL(1., .9, 2.50, c=(.92, .97, 1)); PX = [(-2.07, 1.72, 0, .97, 2.4, 2.2), (-2., .7, 0, -.55, 1.25, .72), (1., .62, 0, 2., 1.15, .8), (1.15, 1.6, 0, 2.05, 2.3, 1.2)]
if K == 'toko':   # 理容室
    room(D, 'ti', 'ft', 'wl'); mat('sk', tint=(.12, .30, .34), ro=(1, .3), dirt=.1)
    for x in (-1.25, .15, 1.45): box('dk', x - .47, 2.42, .92, x + .47, 2.49, 2.05, bev=.012, seg=3); box('mir', x - .43, 2.405, .96, x + .43, 2.425, 2.01, bev=0); [lathe('bulE', [(0, 0), (.022, .01), (.024, .03), (0, .05)], (x + s * .47, 2.40, z), 12) for s in (-1, 1) for z in (1.15, 1.45, 1.75)]; light('AREA', (x, 2.32, 1.5), 12, (1, .82, .62), d=(0, -1, 0), size=(.9, .9))
    box('wh', -2.1, 2.05, .74, 2.1, 2.42, .79, bev=.006); [box('sk', -2.05 + i * .70, 2.1, .08, -1.38 + i * .70, 2.42, .74, bev=.008) for i in range(6)]; [lathe(['bo1', 'bo4', 'wh', 'sk'][R.integers(4)], [(0, 0), (.026, 0), (.026, .11), (.010, .14), (.010, .18), (0, .18)], (x, 2.28 + R.uniform(-.05, .05), .79), 12) for x in np.arange(-1.95, 2, .13) if R.random() < .75]
    [ph('BarberShopChair_01', (x, 1.42, 0), math.pi + r, .95) for x, r in ((-1.25, .25), (.15, -.1), (1.45, -.35))]; ph('GreenChair_01', (-1.85, .42, 0), math.pi / 2, .85); ph('potted_plant_02', (2.0, .4, 0), 0, 1.3); tubeL(-.9, 1.0, 2.50, e=44); tubeL(.9, 1.0, 2.50, e=44); PX = [(-2.1, 2.05, 0, 2.1, 2.45, .80), (-1.6, 1.0, 0, -.9, 1.9, 1.05), (-.2, 1.0, 0, .5, 1.9, 1.05), (1.1, 1.0, 0, 1.8, 1.9, 1.05)]
if K == 'futon':   # ふとん屋
    room(D, 'wl', 'fw', 'pw'); C = [cl('q0', (.60, .12, .10)), cl('q1', (.10, .16, .36)), cl('q2', (.62, .56, .42)), cl('q3', (.16, .30, .20)), cl('q4', (.56, .34, .12)), cl('q5', (.55, .28, .34)), cl('q6', (.66, .66, .62), 'waffle_pique_cotton')]
    def futon(x, y, z, w, d, m):
        h = R.uniform(.10, .14)
        for q in range(2): box(m, x - w / 2, y - d / 2, z + q * h / 2, x + w / 2, y + d / 2, z + (q + 1) * h / 2 + .006, bev=.030, seg=5, wob=.010)
        return h * 1.02
    for x in (-1.55, -.35, .85):
        z = .28; box('wd', x - .56, 1.55, .0, x + .56, 2.38, .28, bev=.006)
        while z < 1.75: z += futon(x + R.uniform(-.015, .015), 1.96 + R.uniform(-.01, .01), z, 1.02, .78, C[R.integers(7)])
    box('tw', -1.9, .62, .30, .55, 1.18, .36, bev=.008); box('wd', -1.85, .66, 0, .5, 1.14, .30, bev=.005); [ph('throw_pillows_01', (x, .92, .36), R.uniform(-.3, .3), .8) for x in (-1.5, -.8, -.1)]; z = .0
    for i in range(5): z += futon(1.5, 1.0, z, .72, .62, C[(i * 3) % 7])
    [lathe(C[i % 7], [(0, 0), (.085, .01), (.10, .05), (.10, .85), (.085, .89), (0, .90)], (1.72 + .22 * (i % 2), 1.75 + .2 * (i // 2), 0), 18, wob=.01) for i in range(5)]; pend(-1.2, 1.1, 2.02, 'wh', 40, .18, (1, .80, .56)); pend(.9, 1.1, 2.02, 'wh', 40, .18, (1, .80, .56)); PX = [(-1.9, .62, 0, .55, 1.18, .40), (-2.12, 1.55, 0, 1.42, 2.4, 1.80), (1.14, .69, 0, 1.86, 1.31, .62)]
if K == 'yaku':   # 薬局
    room(D, 'wl', 'ft', 'wl'); M = []
    for i, c in enumerate([(.72, .72, .68), (.55, .08, .06), (.06, .22, .42), (.10, .36, .18), (.70, .52, .10), (.62, .34, .40), (.75, .72, .60)]): mat(f'b{i}', tint=c, ro=(1, .45), dirt=.1); M.append(f'b{i}')
    zs = (.35, .72, 1.09, 1.46, 1.83); shelf('wh', -2.1, .55, 2.10, zs, .32); [boxes(-2.08, .53, 2.14, z, M, .09, .26) for z in zs]; shelf('wh', 1.0, 2.15, 2.10, zs, .32); [boxes(1.02, 2.13, 2.14, z, M, .09, .26) for z in zs]
    box('wh', -1.95, .72, 0, .55, 1.22, .86, bev=.012); box('gl', -1.96, .70, .86, .56, .708, 1.12, bev=0); box('st', -1.95, .72, .855, .55, 1.22, .875, bev=.003); boxes(-1.9, -.3, .85, .875, M, .07, .14, .12); boxes(-1.9, .5, .735, .30, M, .10, .2, .02); ph('CashRegister_01', (.22, .98, .875), math.pi, .95); ph('medical_box', (-.12, 1.0, .875), .2, .8)
    ph('potted_plant_04', (1.75, .75, .55), 0, 2.); box('tw', 1.3, .5, .0, 2.1, 1.05, .55, bev=.01); [box('grnE', *b, bev=.002) for b in ((-.95, 2.40, 2.18, -.61, 2.43, 2.27), (-.825, 2.40, 2.06, -.735, 2.43, 2.40))]; tubeL(-1., 1., 2.50, e=66, c=(.95, 1, .97)); tubeL(1., 1., 2.50, e=66, c=(.95, 1, .97)); PX = [(-1.95, .72, 0, .55, 1.22, .90), (1.3, .5, 0, 2.1, 1.05, .56), (-2.12, 2.1, 0, .57, 2.45, 2.3)]
if K == 'luna':   # 喫茶店
    room(D, 'wl', 'fw', 'dk'); box('dk', -2.25, 2.46, 0, 2.25, 2.5, 1.05, bev=0); box('dk', -2.1, 1.72, 0, .35, 2.05, 1.02, bev=.01); box('tw', -2.15, 1.66, 1.02, .40, 2.10, 1.07, bev=.01); shelf('dk', -2.0, .3, 2.24, (1.38, 1.72), .22, 1.2); bottles(-1.9, -1.1, 2.34, 1.38, 9); [ph('tea_set_01', (x, 2.33, 1.72), 0, .55) for x in (-1.4, -.4)]; [lathe('wh', [(0, 0), (.026, 0), (.040, .05), (.036, .05), (0, .01)], (x, 2.34, 1.38 + .055 * q), 16) for x in np.arange(-.95, .28, .11) for q in range(2)]
    [ph('bar_chair_round_01', (x, 1.38, 0), 0, .9) for x in (-1.7, -1.05, -.4)]; ph('vintage_electric_kettle' if 0 else 'jug_01', (-.1, 1.88, 1.07), 0, .7); ph('CashRegister_01', (.12, 1.88, 1.07), math.pi, .8)
    ph('round_wooden_table_01', (1.35, 1.25, 0), 0, .62); ph('GreenChair_01', (1.95, 1.5, 0), -2.0, .85); ph('GreenChair_01', (.85, 1.2, 0), 1.9, .85); lathe('wh', [(0, 0), (.026, 0), (.040, .05), (.036, .05), (0, .01)], (1.25, 1.15, .62), 16); ph('carrot_cake', (1.45, 1.3, .62), 0, .9); ph('potted_plant_02', (-1.95, .55, 0), 0, 1.4); ph('wooden_bookshelf_worn', (1.55, 2.32, 0), 0, .85); BK = [cl(f'bk{i}', c, 'rough_linen') for i, c in enumerate([(.28, .06, .04), (.05, .10, .16), (.10, .16, .08), (.38, .28, .14), (.20, .12, .07)])]; [boxes(1.03, 2.05, 2.16, z, BK, .16, .24, .15, .018, .045) for z in (.36, .68, 1.0, 1.31)]; ph('ceramic_vase_02', (1.3, 2.3, 1.73), 0, .9); ph('brass_vase_01', (1.75, 2.3, 1.73), 0, .5)
    [pend(x, 1.86, 1.72, 'brs', 13, .10) for x in (-1.75, -1.0, -.25)]; pend(1.35, 1.25, 1.50, 'brs', 24, .16); light('AREA', (0, .6, 2.55), 22, (1, .74, .48), size=(3, .6)); PX = [(-2.15, 1.66, 0, .40, 2.1, 1.07), (.95, .85, 0, 1.75, 1.65, .62), (.98, 2.05, 0, 2.12, 2.48, 1.75)]
if K == 'snack':   # スナック
    room(D, 'dk', 'fw', 'bk'); mat('vv', tex='fabric_leather_02', sc=.6, tint=(.5, .05, .09), ro=(.55, .08), dirt=.1); box('dk', -2.1, 1.45, 0, 1.1, 1.75, 1.0, bev=.01); box('tw', -2.15, 1.36, 1.0, 1.15, 1.80, 1.06, bev=.012, seg=3); shelf('dk', -2.0, 1.0, 2.24, (1.18, 1.55, 1.92), .22, 1.0); [bottles(-1.92, .92, 2.34, z, 26) for z in (1.18, 1.55, 1.92)]; box('mir', -2.0, 2.45, 1.2, 1.0, 2.47, 2.2, bev=0)
    [box('pinE', -1.98, 2.22, z - .032, .98, 2.225, z - .024, bev=0) for z in (1.18, 1.55, 1.92)]; [light('AREA', (-.5, 2.2, z + .3), 7, (1, .35, .5), d=(0, .5, -1), size=(2.8, .05)) for z in (1.18, 1.55, 1.92)]
    [ph('bar_chair_round_01', (x, 1.05, 0), 0, .95) for x in (-1.6, -.9, -.2, .5)]; box('vv', 1.5, 1.0, .16, 2.2, 2.4, .42, bev=.05, seg=4); box('vv', 1.98, 1.0, .40, 2.24, 2.4, .95, bev=.05, seg=4); ph('round_wooden_table_01', (1.35, .72, 0), 0, .45); [lathe('gt', [(0, 0), (.028, 0), (.034, .09), (.031, .09), (.026, .006), (0, .006)], (x, 1.5 + R.uniform(0, .15), 1.06), 16) for x in (-1.5, -1.4, -.7, .3)]; [pend(x, 1.55, 1.75, 'vv' if 0 else 'brs', 11, .09, (1, .55, .38)) for x in (-1.7, -.8, .1, .9)]; ph('television_02', (1.75, 2.25, 1.55), -.5, .7); light('POINT', (1.5, 1.4, 2.2), 14, (1, .28, .45), .1); light('POINT', (-1.2, .8, 2.3), 14, (.95, .5, .75), .1); PX = [(-2.15, 1.36, 0, 1.15, 1.80, 1.06), (1.5, 1.0, 0, 2.24, 2.4, .95)]
json.dump(dict(d=D, px=PX), open(f'{S}/m_{K}.json', 'w'))
light('AREA', (0, .12, 2.36), dict(snack=10, luna=30, denk=46, yaku=44, niku=40).get(K, 40), dict(snack=(1, .5, .6), luna=(1, .78, .54), denk=(.9, .96, 1)).get(K, (1, .88, .72)), d=(0, .75, -.6), size=(3.6, .15)); w = bpy.data.worlds.new('w'); sc.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .17, .36, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .05
k = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(k); sc.camera = k; k.location = (0, -3.6, 1.45); k.rotation_euler = (math.pi / 2, 0, 0); k.data.sensor_width = 36; k.data.lens = 36 * 3.6 / 4.0; k.data.shift_y = (1.19 - 1.45) / 4.0; sc.render.resolution_x = W; sc.render.resolution_y = round(W * 2.42 / 4)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.max_bounces = 6; c.sample_clamp_indirect = 5; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; sc.render.filepath = OUT
if OUT.endswith('.exr'): sc.render.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Raw'
else: sc.render.image_settings.file_format = 'JPEG'; sc.view_settings.view_transform = 'AgX'
bpy.ops.render.render(write_still=True)
