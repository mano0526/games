# 商店街の 店先の 物。S=作業場所 FONT=字の置き場 python machif.py → S/street.glb・S/street.json（まん中が 店の口、−y が 通り）
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FD = os.environ['FONT']; F = lambda n, s: ImageFont.truetype(f'{FD}/{n}.ttf', s); C_ = f'{S}/ct/'; rg = np.random.default_rng(4)
DELA, ROCK, MIN, KLEE, GO, BRU = 'dela-gothic-one-400', 'rocknroll-one-400', 'shippori-mincho-b1-700', 'klee-one-600', 'zen-kaku-gothic-new-700', 'yuji-boku-400'
def worn(im, k=.10):   # 日やけと よごれ
    a = np.asarray(im, float) / 255; h, w = a.shape[:2]; n = np.asarray(Image.fromarray((rg.random((h // 24 + 2, w // 24 + 2)) * 255).astype('u1')).resize((w, h), Image.BICUBIC), float)[..., None] / 255; f = np.asarray(Image.fromarray((rg.random((h // 3, w // 3)) * 255).astype('u1')).resize((w, h), Image.BICUBIC), float)[..., None] / 255
    return Image.fromarray((np.clip(a * (1 - k * n - k * .4 * f) + .012, 0, 1) * 255).astype('u1'))
def sv(n, im, em=False, k=.10): im = worn(im, k); im.save(f'{C_}{n}_c.png'); em and im.save(f'{C_}{n}_e.png')
def tate(d, cx, y, t, f, s, c, gap=1.06):
    for q in t:
        if q == ' ': y += s * .4; continue
        if q == 'ー': g = Image.new('L', (s, s), 0); ImageDraw.Draw(g).text((s / 2, s / 2), q, font=F(f, s), fill=255, anchor='mm'); d._image.paste(Image.new('RGB', (s, s), c), (int(cx - s / 2), int(y)), g.rotate(-90))
        else: d.text((cx, y + s / 2), q, font=F(f, s), fill=c, anchor='mm')
        y += s * gap
ST = dict(luna=((58, 36, 26), (240, 208, 146), ROCK, '喫茶ルナ', '珈琲・軽食', 1), snack=((22, 82, 58), (255, 214, 226), ROCK, 'みどり', 'スナック', 1), toko=((236, 238, 238), (28, 58, 130), GO, '理容タカギ', '顔そり', 1), yaku=((238, 246, 240), (18, 118, 72), GO, '入船薬局', 'くすり', 1), denk=((250, 244, 226), (200, 40, 28), DELA, '田中電器', '修理いたします', 1), juku=((236, 214, 158), (56, 38, 26), KLEE, '生徒募集', 'そろばん塾', 0), futon=((214, 200, 170), (96, 26, 30), MIN, '打ち直し', 'ふとんのやまと', 0))
for k, (bg, fg, f, t, u, em) in ST.items():
    im = Image.new('RGB', (420, 1000), bg); d = ImageDraw.Draw(im); d.rectangle((16, 16, 404, 984), outline=fg, width=6); d.rectangle((16, 16, 404, 170), fill=fg); s = min(96, int(350 / len(u))); d.text((210, 92), u, font=F(f, s), fill=bg, anchor='mm'); s = int(min(230, 760 / len(t) / 1.06)); tate(d, 210, 200 + (780 - len(t) * s * 1.06) / 2, t, f, s, fg); sv('s_' + k, im, em)
im = Image.new('RGB', (360, 1400), (206, 34, 26)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 360, 190), fill=(250, 226, 70)); d.text((180, 95), '揚げたて', font=F(DELA, 80), fill=(190, 24, 20), anchor='mm'); tate(d, 180, 235, 'コロッケ', DELA, 250, (255, 250, 236)); sv('s_nobo', im)
im = Image.new('RGB', (1700, 225), (247, 240, 226)); d = ImageDraw.Draw(im); d.rectangle((10, 10, 1689, 214), outline=(176, 84, 104), width=5); d.text((850, 108), '花の みつ', font=F(MIN, 160), fill=(150, 44, 74), anchor='mm')
for x in (230, 1470): [d.ellipse((x + 44 * math.cos(a) - 28, 112 + 44 * math.sin(a) - 28, x + 44 * math.cos(a) + 28, 112 + 44 * math.sin(a) + 28), fill=(222, 120, 146)) for a in np.linspace(0, TAU, 6)[:-1]]; d.ellipse((x - 20, 92, x + 20, 132), fill=(236, 190, 70))
sv('s_hana', im)
im = Image.new('RGB', (1024, 512), (246, 226, 190)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1024, 86), fill=(206, 40, 28)); d.rectangle((0, 426, 1024, 512), fill=(206, 40, 28)); [tate(d, x, 122, '夕凪', BRU, 132, (40, 22, 18)) for x in (128, 640)]; [tate(d, x, 122, '祭', BRU, 200, (190, 30, 24)) for x in (384, 896)]; sv('s_chou', im, 1, .05)
im = Image.new('RGB', (512, 512), (240, 240, 236)); px = np.asarray(im).copy(); y, x = np.mgrid[0:512, 0:512]; q = (x / 512 + y / 512 * 2) % 1; px[(q > .05) & (q < .30)] = (200, 28, 30); px[(q > .55) & (q < .80)] = (26, 60, 160); sv('s_pole', Image.fromarray(px), 1, .03)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; CUR['g'] = 'item'; IT = {}
def item(n): L = OBJ[item.k:]; item.k = len(OBJ); IT[n] = L
item.k = 0; E_ = lambda k, em=1.2: mat('s_' + k, ct='s_' + k, ro=(1, .5), dirt=0, em=em)
mat('s_al', tint=(.42, .41, .39), ro=(1, .42), me=.8, dirt=0); mat('s_wd', tex='fine_grained_wood', sc=1.1, tint=(.62, .44, .32), ro=(.9, .04), dirt=0, gr='u'); mat('s_gl', tint=(.95, .98, 1), ro=(0, .03), alpha=2, dirt=0); mat('s_bk', tint=(.03, .03, .032), ro=(1, .5), dirt=0); mat('s_wt', tint=(.72, .71, .67), ro=(1, .35), dirt=0, coat=.3); mat('s_chr', tint=(.62, .60, .57), ro=(1, .2), me=1, dirt=0); mat('s_zi', tint=(.36, .37, .37), ro=(1, .5), me=.6, dirt=0); mat('s_conc', tint=(.36, .35, .33), ro=(1, .9), dirt=0)
G = -.06
def sash(m, kick):   # 左右に 寄せた ガラス戸（2枚ずつ 重なる）
    [box(m, s * 1.955 - .035, -.02, G, s * 1.955 + .035, .10, 2.44, bev=.004) for s in (-1, 1)]; box(m, -1.99, -.02, 2.30, 1.99, .10, 2.44, bev=.004); box(m, -1.99, -.01, G, 1.99, .10, G + .025, bev=.003)
    for s in (-1, 1):
        for j in (0, 1):
            a, b = sorted((s * (1.92 - j * .05), s * (1.10 - j * .05))); y = .02 + j * .040; [box(m, x0, y, G + .03, x0 + .05, y + .028, 2.30, bev=.003) for x0 in (a, b - .05)]; [box(m, a, y, z, b, y + .028, z + h, bev=.003) for z, h in ((2.24, .06), (kick, .05), (G + .03, .08))]; box(m, a + .05, y + .008, G + .1, b - .05, y + .02, kick, bev=.001); box('s_gl', a + .05, y + .012, kick + .05, b - .05, y + .016, 2.24, bev=0)
sash('s_al', .42); item('s_sash'); sash('s_wd', .62); item('s_sashw')
def stand(k, em):   # 立て看板（中から 光る 箱 か 木の 板）
    if em:
        E_(k); box('s_wt', -.24, -.09, .16, .24, .09, 1.24, bev=.012, seg=3); [box('s_bk', x - .02, -.13, 0, x + .02, .13, .16, bev=.004) for x in (-.17, .17)]; sheet('s_' + k, .44, 1.04, (0, -.0915, .70), curl=0, nu=2, nv=2); sheet('s_' + k, .44, 1.04, (0, .0915, .70), math.pi, curl=0, nu=2, nv=2)
    else:
        mat('s_' + k, ct='s_' + k, ro=(1, .75), dirt=0)
        for s in (-1, 1):
            with at((0, s * -.16, 0), 0 if s > 0 else math.pi, rx=-.16): [box('s_wd', x - .018, -.02, 0, x + .018, .012, 1.16, bev=.003) for x in (-.235, .235)]; box('s_wd', -.22, -.012, .10, .22, .006, 1.12, bev=.003); sheet('s_' + k, .42, 1.0, (0, -.0135, .61), curl=0, nu=2, nv=2)
for k, v in ST.items(): stand(k, v[5]); item('s_st_' + k)
box('s_conc', -.16, -.16, 0, .16, .16, .10, bev=.02, seg=3); tube('s_wt', [(0, 0, .05), (0, 0, 2.42)], .013, 10); tube('s_wt', [(0, 0, 2.34), (.50, 0, 2.34)], .008, 8); mat('s_nobo', ct='s_nobo', ro=(1, .85), dirt=0); sheet('s_nobo', .45, 1.72, (.25, -.008, 1.46), curl=.05, nu=14, nv=24); item('s_nobo')
mat('s_hana', ct='s_hana', ro=(1, .5), dirt=0); box('s_wt', -2.14, -.345, 2.64, 2.14, -.33, 3.22, bev=.004); sheet('s_hana', 4.24, .56, (0, -.347, 2.93), curl=0, nu=2, nv=2); item('s_hsign')
E_('pole', .9); lathe('s_chr', [(0, 0), (.085, 0), (.09, .02), (.09, .10), (.075, .13), (0, .13)], (0, 0, 0), 28); lathe('s_chr', [(0, .80), (.075, .80), (.09, .83), (.09, .90), (.06, .96), (.02, .985), (0, .985)], (0, 0, 0), 28); lathe('s_gl', [(.078, .13), (.078, .80)], (0, 0, 0), 28); box('s_chr', -.02, 0, .05, .02, .16, .09, bev=.004); box('s_chr', -.02, 0, .84, .02, .16, .88, bev=.004); item('s_poleo')
lathe('s_pole', [(.062, .13), (.062, .80)], (0, 0, 0), 32, uv01=True); item('s_polei')
for i, c in enumerate([(.72, .05, .07), (.85, .55, .06), (.80, .30, .42), (.82, .80, .72), (.40, .16, .55)]): mat(f'fw{i}', tint=c, ro=(1, .6), dirt=0, sss=1)
mat('yl', tint=(.7, .5, .06), ro=(1, .8), dirt=0); mat('sg', tint=(.08, .20, .04), ro=(1, .6), dirt=0)
for i, (x, y) in enumerate(((-.50, .12), (0, .10), (.50, .13), (-.26, -.24), (.27, -.22))): h = .30 if y > 0 else .22; lathe('s_zi', [(0, 0), (.11, 0), (.15, h), (.156, h + .006), (.146, h + .004), (.11, .03), (0, .03)], (x, y, 0), 24); bunch(x, y, h - .16, f'fw{i}', 13, .052, .42)
item('s_buck')
E_('chou', 1.9); n = 14; pr = [(.135 * (math.sin(math.pi * (.13 + .74 * t))) ** .55 - .006 * (1 - abs(math.sin(math.pi * t * n))) ** 1.5, (t - .5) * .40) for t in np.linspace(0, 1, n * 4 + 1)]; lathe('s_chou', pr, (0, 0, -.30), 32, uv01=True, sharp=1.2); [lathe('s_bk', [(0, a), (.076, a), (.078, (a + b) / 2), (.076, b), (0, b)], (0, 0, -.30), 24) for a, b in ((-.222, -.196), (.196, .222))]; tube('s_bk', [(0, 0, -.08), (0, 0, 0)], .004, 6); item('s_chou')
tube('s_bk', [(x, 0, 0) for x in np.linspace(-13, 13, 30)], .006, 6); item('s_wire')
for n, L in IT.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:
        o.select_set(True); k = MAT[o['mat']]
        if o.data.users > 1: o.data = o.data.copy()
        u = o.data.uv_layers['UVMap'].data; a = np.zeros(len(u) * 2, 'f4'); u.foreach_get('uv', a); u.foreach_set('uv', a if k['ct'] else a / k['sc'])
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = o.data.name = n; IT[n] = o; m = len(o.data.vertices); X = np.zeros(m * 3); o.data.vertices.foreach_get('co', X); X = X.reshape(-1, 3); q = np.ones((m, 4), 'f4'); q[:, :3] = (.62 + .38 * np.clip((X[:, 2:] + .06) / .35, 0, 1)) if n not in ('s_chou', 's_wire', 's_polei', 's_hsign') else 1; o.data.color_attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', q.ravel())
json.dump({m.name: MAT[m.name] for m in bpy.data.materials if m.name in MAT}, open(f'{S}/street.json', 'w'))
for m in bpy.data.materials: m.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=f'{S}/street.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True); print({n: len(o.data.polygons) for n, o in IT.items()}, os.path.getsize(f'{S}/street.glb') >> 10)
