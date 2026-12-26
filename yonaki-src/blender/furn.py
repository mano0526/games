# 家具（動く物・あとから 置く物）。 S=… python furn.py → S/furn.glb・S/furn.json
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; CUR['g'] = 'item'; IT = {}
mat('f_counter', tex='wood_table_worn', sc=1.25, tint=(1.18, .98, .82), ro=(.62, .02), dirt=0, gr='u', ns=.9); mat('f_beam', tex='fine_grained_wood', sc=1.3, tint=(.80, .62, .50), ro=(.9, .04), dirt=0, gr='v')
mat('f_wood2', tex='oak_veneer_01', sc=.4, tint=(.50, .32, .20), ro=(1, .05), dirt=0, gr='v'); mat('f_chop', tint=(.66, .47, .27), ro=(1, .55), dirt=0); mat('f_soy', tint=(.045, .018, .012), ro=(1, .10), dirt=0, coat=.5); mat('f_vine', tint=(.62, .50, .24), ro=(1, .12), dirt=0, coat=.5); mat('f_red2', tint=(.52, .04, .028), ro=(1, .30), dirt=0, coat=.4)
mat('f_iron', tint=(.035, .033, .032), ro=(1, .52), me=.6, dirt=0); mat('f_chrome', tint=(.62, .60, .57), ro=(1, .22), me=1, dirt=0); mat('f_vinyl', tex='fabric_leather_02', sc=.55, tint=(.78, .085, .06), ro=(.55, .08), dirt=0)
def item(n): L = OBJ[item.k:]; item.k = len(OBJ); IT[n] = L
item.k = 0
# 窓ぎわの 長い板（窓の 下に すえる）：厚い 一枚板・桟・鉄の 受け
x0, x1, y0, y1 = -2.03, .27, -3.235, -2.86
box('f_counter', x0, y0, .958, x1, y1, 1.0, bev=.007, seg=3, wob=.0016, dens=2.2); box('f_beam', x0 + .01, y0 + .02, .905, x1 - .01, y0 + .06, .957, bev=.004); box('f_beam', x0 + .03, y1 - .055, .925, x1 - .03, y1 - .025, .957, bev=.004)
for x in np.linspace(x0 + .16, x1 - .16, 4):
    box('f_iron', x - .016, y0 + .005, .60, x + .016, y0 + .012, .957, bev=.0015); box('f_iron', x - .016, y0 + .005, .948, x + .016, y1 - .06, .956, bev=.0015); tube('f_iron', curve([(x, y0 + .012, .64), (x, y0 + .09, .70), (x, y0 + .22, .87), (x, y1 - .08, .948)], 18), .007, 8)
    for z in (.66, .90): lathe('f_iron', [(0, 0), (.006, 0), (.0055, .003), (0, .004)], (x, y0 + .013, z), 8)
# 荷物かけ
for x in np.linspace(x0 + .31, x1 - .13, 4): tube('f_iron', curve([(x, y1 - .04, .925), (x, y1 - .04, .885), (x, y1 - .012, .872), (x, y1 + .004, .892)], 14), .0035, 7)
item('wcount')
lathe('f_iron', [(0, 0), (.165, 0), (.168, .006), (.150, .014), (.045, .030), (.030, .050)], (0, 0, 0), 36); lathe('f_chrome', [(.028, .03), (.028, .40), (.034, .402), (.034, .43), (.022, .44), (.022, .56)], (0, 0, 0), 24); lathe('f_chrome', [(.03, .56), (.10, .575), (.165, .585), (.170, .592), (.170, .606), (.162, .612)], (0, 0, 0), 40)
lathe('f_vinyl', [(.160, .606), (.176, .612), (.184, .628), (.182, .648), (.168, .664), (.120, .672), (.06, .668), (0, .664)], (0, 0, 0), 44, wob=.006, dens=1.2); tube('f_vinyl', [(math.cos(a) * .179, math.sin(a) * .179, .655) for a in np.linspace(0, TAU, 40)], .0035, 6)
lathe('f_chrome', [(.122, .215), (.128, .209), (.134, .215), (.128, .221), (.122, .215)], (0, 0, 0), 32); [tube('f_chrome', [(0, 0, .215), (math.cos(a) * .128, math.sin(a) * .128, .215)], .006, 6) for a in (0, TAU / 3, TAU * 2 / 3)]; item('wstool')
# 大きな卓（4人）：つけ台と 同じ 高さの 厚い板・鉄の 脚・足かけ・まん中に 箸と 調味料。長い方が x
box('f_counter', -.64, -.40, .955, .64, .40, 1.0, bev=.009, seg=3, wob=.0018, dens=2.2); box('f_beam', -.60, -.35, .915, .60, -.31, .955, bev=.004); box('f_beam', -.60, .31, .915, .60, .35, .955, bev=.004)
for x in (-.50, .50):
    box('f_iron', x - .022, -.30, .012, x + .022, .30, .040, bev=.004); box('f_iron', x - .022, -.022, .04, x + .022, .022, .93, bev=.003); box('f_iron', x - .022, -.30, .905, x + .022, .30, .925, bev=.003)
    for y in (-.27, .27): lathe('f_iron', [(0, 0), (.024, 0), (.024, .008), (.012, .014), (0, .014)], (x, y, 0), 16)
for y in (-.20, .20): tube('f_chrome', [(-.50, y, .235), (.50, y, .235)], .011, 12); [tube('f_iron', [(x, 0, .235), (x, y, .235)], .010, 8) for x in (-.50, .50)]
box('f_wood2', -.036, -.030, 1.0, .036, .030, 1.012, bev=.002); [box('f_wood2', *q, bev=.0015) for q in ((-.036, -.030, 1.0, -.030, .030, 1.105), (.030, -.030, 1.0, .036, .030, 1.105), (-.031, -.030, 1.0, .031, -.024, 1.105), (-.031, .024, 1.0, .031, .030, 1.105))]
rg = np.random.default_rng(4)
for i in range(26): a, b = rg.uniform(-.022, .022), rg.uniform(-.017, .017); tube('f_chop', [(a, b, 1.012), (a * 1.5 + rg.normal() * .004, b * 1.5 + rg.normal() * .004, 1.205 + rg.uniform(-.006, .006))], .0024, 5)
for x, m, h in ((.10, 'f_soy', .088), (-.10, 'f_vine', .088)):
    lathe(m, [(0, 0), (.021, 0), (.024, .004), (.024, h * .62), (.017, h * .80), (.013, h * .86)], (x, 0, 1.0), 24); lathe('f_red2', [(.015, h * .84), (.016, h * .86), (.016, h), (.009, h * 1.09), (.004, h * 1.20), (0, h * 1.20)], (x, 0, 1.0), 20)
item('gtbl')
# ---- ついでの品：餃子・丼・生ビール（2026-12-25）
mat('f_steel', ct='steel', sc=.6, ro=(1, .06), me=1, dirt=0); mat('f_cast', tint=(.030, .029, .028), ro=(1, .46), me=.5, dirt=0); mat('f_hot', tint=(.022, .020, .018), ro=(1, .20), me=.55, dirt=0); mat('f_black', tint=(.025, .024, .024), ro=(1, .34), dirt=0, coat=.3); mat('f_red', tint=(.50, .035, .025), ro=(1, .28), dirt=0, coat=.4); mat('f_white', tint=(.80, .785, .74), ro=(1, .13), dirt=0, coat=.5); mat('f_blue', tint=(.045, .085, .24), ro=(1, .14), dirt=0, coat=.5); mat('f_wood', tex='oak_veneer_01', sc=.4, tint=(.62, .42, .27), ro=(1, .05), dirt=0, gr='v'); mat('f_brass', tint=(.70, .47, .17), ro=(1, .24), me=1, dirt=0)
mat('gyb', ct='gyb', ro=(1, 0), dirt=0, sss=1); mat('gysk', tint=(1, 1, 1), ro=(1, .30), dirt=0, sss=1); mat('donb', ct='donb', ro=(1, 0), dirt=0, coat=.5); mat('rice', tint=(.86, .845, .79), ro=(1, .26), dirt=0, sss=1); mat('mugg', tint=(.92, .96, 1), ro=(0, .03), alpha=2, thick=1, dirt=0); mat('beer', ct='beer', ro=(1, .10), dirt=0, em=.10, coat=.3); mat('foam', tint=(.90, .87, .79), ro=(1, .55), dirt=0, sss=1)
def col(o, C): c = o.data.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[np.asarray(C), np.ones(len(C))].astype('f4').ravel()); return o
def ssn(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# 焼き台：ステンレスの 箱に 鋳物の 四角い鍋。ふたは 奥の ちょうつがい（別の物＝うごく）
def griddle():
    w, d = .275, .29; box('f_steel', -w, -d, .06, w, d, .742, bev=.006); [box('f_black', sx * (w - .04) - .02, sy * (d - .05) - .02, 0, sx * (w - .04) + .02, sy * (d - .05) + .02, .06, bev=.004) for sx in (-1, 1) for sy in (-1, 1)]
    box('f_steel', -w - .004, -d - .010, .60, w + .004, -d + .004, .748, bev=.004); box('f_steel', -w + .03, -d - .004, .11, w - .03, -d + .002, .565, bev=.003)
    for i in range(9): box('f_black', -w + .09, -d - .0055, .16 + i * .017, w - .09, -d - .003, .167 + i * .017, bev=.001)
    with at((.15, -d - .010, .672), rx=math.pi / 2): lathe('f_black', [(0, 0), (.030, 0), (.030, .006), (.024, .010), (.022, .030), (.018, .034), (0, .034)], seg=36); box('f_white', -.0015, .004, .034, .0015, .020, .0350, bev=.0004); lathe('f_chrome', [(.031, 0), (.036, 0), (.036, .003), (.031, .004)], seg=36)
    with at((-.02, -d - .010, .672), rx=math.pi / 2): lathe('f_chrome', [(.030, 0), (.034, 0), (.034, .009), (.030, .011)], seg=36); lathe('f_white', [(0, .004), (.030, .004)], seg=30); [box('f_black', -.0007, .021, .0045, .0007, .027, .0052, bev=0).data.transform(Matrix.Rotation(a, 4, 'Z')) for a in np.linspace(-2.2, 2.2, 9)]; tube('f_red', [(0, 0, .007), (.013, .016, .007)], .0010, 5)
    with at((-.17, -d - .010, .672), rx=math.pi / 2): lathe('f_red', [(0, 0), (.008, 0), (.007, .004), (0, .006)], seg=20)
    # 鋳物の 鍋：ふちが 立って、底は 油で てかる
    x0, x1, y0, y1, z0, z1 = -.205, .205, -.165, .165, .748, .800; t = .010
    box('f_steel', -w, -d, .742, w, d, .750, bev=.003); [box('f_cast', *b, bev=.0035, seg=3) for b in ((x0 - t, y0 - t, .746, x1 + t, y0, z1), (x0 - t, y1, .746, x1 + t, y1 + t, z1), (x0 - t, y0 - .002, .746, x0, y1 + .002, z1), (x1, y0 - .002, .746, x1 + t, y1 + .002, z1))]; box('f_hot', x0 - .002, y0 - .002, .745, x1 + .002, y1 + .002, .757, bev=.001)
    for s in (-1, 1): tube('f_cast', curve([(s * (x1 + t), -.05, .786), (s * (x1 + .042), -.045, .789), (s * (x1 + .046), 0, .790), (s * (x1 + .042), .045, .789), (s * (x1 + t), .05, .786)], 16), .0065, 8); lathe('f_steel', [(.008, 0), (.012, 0), (.012, .03), (.008, .03)], (s * .19, .185, .795), 16).data.transform(Matrix.Identity(4))
griddle(); item('gyd')
box('f_steel', -.213, -.344, 0, .213, 0, .007, bev=.003); [box('f_steel', *b, bev=.003) for b in ((-.213, -.344, -.016, .213, -.338, .004), (-.213, -.006, -.016, .213, 0, .004), (-.213, -.344, -.016, -.207, 0, .004), (.207, -.344, -.016, .213, 0, .004))]; box('f_wood', -.07, -.262, .040, .07, -.236, .062, bev=.008, seg=3)
for s in (-1, 1): tube('f_chrome', [(s * .055, -.249, .005), (s * .055, -.249, .045)], .005, 8)
item('gylid')   # ふた：原点＝奥の ちょうつがい
def dumpling(sd):   # ひだを よせて とじた 餃子。長さ .080
    g = np.random.default_rng(sd); nu, nv = 60, 26; u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, W_ = np.meshgrid(u, v); en = np.sqrt(np.clip(1 - np.abs(U) ** 2.6, 0, 1)); H = .0205 * (.35 + .65 * en) * (1 + g.normal(0, .04)); wd = .0122 * en + .0008
    x = -np.cos(np.pi * W_) * wd * (1 + .16 * np.sin(np.pi * W_)); z = np.sin(np.pi * W_) ** .72 * H; rg = np.exp(-((W_ - .5) / .055) ** 2); z = z + rg * .0062 * (.5 + .5 * en); x = x + rg * .0016 + .004 * U * U
    ph = U * 3.4 + g.normal(0, .05); saw = (ph % 1) ** 1.6; pl = ssn(.12, .44, W_) * ssn(.56, .47, W_) * (1 - np.abs(U) ** 6); x = x - pl * (saw - .4) * .0030; z = z + pl * (saw - .4) * .0016; z = z + rg * .0010 * np.sin(U * 17 + g.random() * 6); bl = np.sin(U * 5 + g.random() * 6) * np.sin(W_ * 7 + g.random() * 6); x = x + bl * .0006 * np.sin(np.pi * W_); y = U * .040
    P = np.stack([x, y, np.maximum(z, 0)], -1); o = grid(P, np.stack([U, W_], -1), 'gysk', flip=True); s_ = np.sin(np.pi * W_); n_ = .5 + .5 * np.sin(U * 9 + sd) * np.sin(W_ * 11 + sd * 2); C = np.array([.84, .735, .53]) * np.ones((nv, nu, 3)); C = C * (1 - .20 * (pl * (1 - saw))[..., None]); fl = (ssn(.45, .9, s_) * (1 - rg) * (.35 + .65 * n_) * en)[..., None] * .42; C = C * (1 - fl) + np.array([.60, .52, .30]) * fl; r_ = rg[..., None] * .55; C = C * (1 - r_) + np.array([.90, .81, .62]) * r_; b_ = ssn(.34, .02, s_)[..., None] * .8; C = C * (1 - b_) + np.array([.72, .44, .16]) * b_; return col(o, C.reshape(-1, 3))
for i in range(6):
    with at(((i - 2.5) * .0285, 0, .0004)): dumpling(20 + i)
G = np.stack(np.meshgrid(np.linspace(-1, 1, 40), np.linspace(-1, 1, 24)), -1); zz = .0009 * np.sin(G[..., 0] * 7) * np.cos(G[..., 1] * 5) * (np.abs(G).max(-1) > .8) + .0025 * ssn(.86, 1., np.abs(G).max(-1)); grid(np.stack([G[..., 0] * .095, G[..., 1] * .052, zz], -1), G * .5 + .5, 'gyb'); item('gy6')   # 6こ つながった 羽根つき。原点＝焼き面
lathe('f_white', [(0, .006), (.050, .006), (.052, 0), (.056, 0), (.058, .007), (.078, .011), (.0885, .018), (.0895, .0195), (.088, .0205), (.076, .0138), (.056, .0098), (0, .0092)], seg=64, sx=1.30, sy=.86); lathe('f_blue', [(.0815, .01735), (.0845, .0189)], seg=64, sx=1.30, sy=.86); [setattr(v.co, 'z', v.co.z + .0004) for v in OBJ[-1].data.vertices]; item('gyp')
# 丼と ご飯
BOWL = [(0, .012), (.030, .012), (.032, .000), (.036, .000), (.038, .014), (.060, .024), (.082, .045), (.0955, .070), (.1005, .083), (.1022, .0845), (.1005, .0855), (.0985, .083), (.093, .069), (.079, .046), (.057, .028), (.030, .0195), (0, .0185)]
lathe('donb', BOWL, seg=72, uv01=True); item('donb')
def rice(n, R, z0, dome, sd):
    g = np.random.default_rng(sd); q0 = lathe('rice', [(0, z0 + dome - .003), (R * .4, z0 + dome * .82 - .003), (R * .75, z0 + dome * .40 - .003), (R * .97, z0 - .003), (R * .98, z0 - .012)], seg=40, wob=.01, flip=True); col(q0, np.full((len(q0.data.vertices), 3), .80)); V, F, C = [], [], []; m = 5; an = np.arange(m) / m * TAU
    for _ in range(n):
        r = R * math.sqrt(g.random()) * .97; t = g.random() * TAU; q = np.array([r * math.cos(t), r * math.sin(t), z0 + dome * (1 - (r / R) ** 2) + g.uniform(-.0022, .0014)]); M_ = np.array(Euler((g.normal(0, .5), g.normal(0, .5), g.random() * 6.3)).to_matrix()); L_ = g.uniform(.0030, .0038); w = g.uniform(.00125, .0016); b = len(V); k = g.uniform(.90, 1.04)
        for a, rr in ((-1, .35), (-.25, 1), (.9, .50)): V += [q + M_ @ np.array([a * L_, rr * w * math.cos(c), rr * w * .85 * math.sin(c)]) for c in an]; C += [[k, k, k * .985]] * m
        for j in range(2): F += [[b + j * m + i, b + j * m + (i + 1) % m, b + (j + 1) * m + (i + 1) % m, b + (j + 1) * m + i] for i in range(m)]
        F += [[b + i for i in range(m)][::-1], [b + 2 * m + i for i in range(m)]]
    col(add('rice', V, F, 'rice', [[(0, 0)] * len(f) for f in F]), C)
rice(1750, .0885, .0560, .0130, 5); item('nd_rice'); rice(330, .040, .024, .008, 6); item('nd_ricel')
# ジョッキ：あつい ガラス、たての みぞ
p_ = [(0, .0), (.034, .0), (.0375, .003), (.0385, .012), (.0385, .112), (.0378, .122), (.0372, .130), (.0364, .1325), (.0352, .130), (.0345, .118), (.0335, .018), (.030, .012), (0, .0115)]; a_ = np.linspace(0, TAU, 97); P = np.array([[(r * (1 - .035 * ((abs(math.sin(a * 6)) ** .6) if 2 <= i <= 4 else 0)) * math.cos(a), r * (1 - .035 * ((abs(math.sin(a * 6)) ** .6) if 2 <= i <= 4 else 0)) * math.sin(a), z) for a in a_] for i, (r, z) in enumerate(p_[:3] + [(.0385, .055)] + p_[3:])]); grid(P, np.stack(np.meshgrid(a_, np.arange(len(P))), -1), 'mugg')
tube('mugg', curve([(.036, 0, .108), (.056, 0, .112), (.069, 0, .098), (.071, 0, .070), (.066, 0, .040), (.052, 0, .024), (.036, 0, .026)], 30), .0062, 12); item('mug')
q = np.linspace(0, 1, 9); lathe('beer', [(0, 0)] + [(.0331, t) for t in q] + [(.0331, 1.0), (0, 1.0)], seg=48, uv01=True); item('beerl')   # 高さ 1（ゲームで のばす）
g__ = np.random.default_rng(9); lathe('foam', [(0, 0), (.0333, 0), (.0333, .5), (.0333, 1.)], seg=48); item('foams')
G = []; n = 26
for j in range(n + 1): r = j / n; G.append([(r * .0342 * math.cos(t), r * .0342 * math.sin(t), .0042 * (1 - r ** 4) + .0011 * math.sin(r * 9 + 2 * math.cos(t * 2)) * (1 - r) + .0005 * math.sin(r * 31 + t * 5) * math.sin(t * 7 + r * 17)) for t in np.linspace(0, TAU, 49)])
grid(np.array(G), np.array(G)[..., :2] * 9, 'foam'); item('foamt')
# ビールサーバー：台の 上に 立つ 塔（細い。うしろの 配膳台が 見えるように）
lathe('f_steel', [(0, 0), (.062, 0), (.064, .004), (.062, .010), (.040, .013), (.034, .018)], seg=44, sx=1.0, sy=1.0); lathe('f_chrome', [(.034, .010), (.0300, .020), (.0290, .240), (.0335, .245), (.0345, .252), (.0335, .262), (.020, .275), (0, .279)], seg=40); lathe('f_brass', [(.0296, .030), (.0310, .033), (.0296, .036)], seg=40)
box('f_white', -.024, .0265, .092, .024, .0300, .190, bev=.004, seg=3); box('f_brass', -.0265, .0255, .0895, .0265, .0285, .1925, bev=.004, seg=3)
with at((0, .026, .222), rx=-math.pi / 2): lathe('f_chrome', [(0, 0), (.013, 0), (.013, .020), (.010, .026), (.010, .052), (0, .054)], seg=24)
tube('f_chrome', curve([(0, .066, .222), (0, .078, .218), (0, .082, .205), (0, .082, .170)], 16), .0065, 12); tube('f_chrome', [(0, .068, .226), (0, .069, .250)], .005, 10); box('f_steel', -.075, .010, 0, .075, .150, .014, bev=.004)
for i in range(11): box('f_black', -.062, .024 + i * .011, .0142, .062, .029 + i * .011, .0150, bev=0)
item('tap')
lathe('f_black', [(0, 0), (.006, 0), (.0075, .010), (.011, .050), (.0125, .085), (.010, .098), (0, .101)], seg=24); item('taph')   # 引く 取っ手（動く）
lathe('f_steel', [(0, .0), (.066, .0), (.072, .006), (.073, .150), (.077, .154), (.076, .157), (.070, .156), (.069, .150), (.067, .010), (0, .008)], (0, 0, 0), 48); item('tsubo')
# ---- 思いがけない できごと：消火器（手に 持つ。筒先は 前）・なると手裏剣
lathe('f_red', [(0, .006), (.052, .006), (.060, .014), (.0605, .30), (.056, .335), (.040, .362), (.024, .372)], (0, 0, 0), 40, wob=.0004); lathe('f_black', [(.0607, .002), (.0632, .004), (.0632, .026), (.0607, .028)], (0, 0, 0), 40)
lathe('f_white', [(.0609, .13), (.0612, .131), (.0612, .235), (.0609, .236)], (0, 0, 0), 40); lathe('f_brass', [(.024, .366), (.021, .372), (.021, .398), (.014, .402), (0, .403)], (0, 0, 0), 24)
box('f_steel', -.009, -.012, .398, .009, .085, .408, bev=.002); box('f_black', -.011, -.010, .425, .011, .100, .434, bev=.003, wob=.001); box('f_steel', -.006, -.014, .396, .006, .004, .430, bev=.002); tube('f_brass', [(math.cos(a) * .014 + .024, .02, .417 + math.sin(a) * .014) for a in np.linspace(0, TAU, 20)], .0014, 6)
lathe('f_chrome', [(0, 0), (.013, 0), (.013, .008), (0, .009)], (.0, -.021, .384), 16)
tube('f_black', curve([(.020, 0, .386), (.075, -.01, .380), (.098, -.03, .30), (.092, -.10, .24), (.070, -.20, .28), (.045, -.30, .335)], 40), .0085, 12); tube('f_black', [(.045, -.30, .335), (.036, -.345, .352), (.027, -.40, .372)], .013, 16, rad=[.010, .013, .019]); item('ext')
mat('naruto', ct='naruto', ro=(1, .34), dirt=0); mat('naruw', tint=(.80, .765, .70), ro=(1, .36), dirt=0)
n = 72; a = np.arange(n) / n * TAU; rad = .034 * (1 + .10 * np.abs(np.cos(a * 4)) ** 3); C_ = lambda z: [(r * math.cos(t), r * math.sin(t), z) for r, t in zip(rad, a)]
for s_ in (1, -1): add('n', [(0, 0, s_ * .0052)] + C_(s_ * .0046), [[0, 1 + i, 1 + (i + 1) % n][::s_] for i in range(n)], 'naruto', [[(.5, .5), (.5 + .5 * math.cos(a[i]), .5 + .5 * math.sin(a[i])), (.5 + .5 * math.cos(a[(i + 1) % n]), .5 + .5 * math.sin(a[(i + 1) % n]))][::s_] for i in range(n)])
add('n', C_(.0046) + C_(-.0046), [[i, n + i, n + (i + 1) % n, (i + 1) % n] for i in range(n)], 'naruw', [[(0, 0)] * 4] * n); item('shuri')
# サイコロ（15mm）：ほった目。上=1（赤）下=6 ＋x=2 −x=5 ＋y=3 −y=4
mat('dice', tint=(.80, .765, .68), ro=(1, .22), dirt=0, coat=.4); mat('dpip', tint=(.018, .017, .016), ro=(1, .30), dirt=0); mat('dpipr', tint=(.52, .022, .016), ro=(1, .30), dirt=0)
h_ = .0075; box('dice', -h_, -h_, -h_, h_, h_, h_, bev=.0019, seg=4)
P_ = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
for n_, (U, V, W) in {1: ((1, 0, 0), (0, 1, 0), (0, 0, 1)), 6: ((0, 1, 0), (1, 0, 0), (0, 0, -1)), 2: ((0, 1, 0), (0, 0, 1), (1, 0, 0)), 5: ((0, 0, 1), (0, 1, 0), (-1, 0, 0)), 3: ((0, 0, 1), (1, 0, 0), (0, 1, 0)), 4: ((1, 0, 0), (0, 0, 1), (0, -1, 0))}.items():
    U, V, W = map(np.array, (U, V, W)); r_ = .0023 if n_ == 1 else .00135; m_ = 18
    for a_, b_ in P_[n_]:
        c = U * a_ * .0036 + V * b_ * .0036 + W * h_; ring = lambda r, z: [tuple(c + W * z + r * (math.cos(t) * U + math.sin(t) * V)) for t in np.arange(m_) / m_ * TAU]
        add('n', ring(r_, .00006) + ring(r_ * .7, .00009) + [tuple(c + W * .0001)], [[i, (i + 1) % m_, m_ + (i + 1) % m_, m_ + i] for i in range(m_)] + [[m_ + i, m_ + (i + 1) % m_, 2 * m_] for i in range(m_)], 'dpipr' if n_ == 1 else 'dpip', None)
item('dice')
# ---- 模様がえの 設備（2026-12-25）：ドリンクの 冷蔵庫（本体・とびら・びん3種）と 注文の 大画面
from equip import art; art(S)
for n_, k_ in (('dl_cola', .10), ('dl_ram', .08), ('dl_tea', .08), ('dr_sign', .95), ('dr_side', 0), ('moni_s', .62)): mat(n_, ct=n_, ro=(1, .34), dirt=0, em=k_, coat=.3)
mat('dr_in', tint=(.80, .84, .85), ro=(1, .35), dirt=0, em=.26); mat('dr_led', tint=(.95, .98, 1), ro=(1, .5), dirt=0, em=2.6); mat('dr_cola', tint=(.045, .014, .008), ro=(1, .07), dirt=0, coat=.8); mat('dr_ram', tint=(.34, .60, .62), ro=(1, .07), dirt=0, coat=.8, em=.03); mat('dr_tea', tint=(.40, .20, .05), ro=(1, .25), dirt=0, coat=.4, em=.05); mat('f_pane', tint=(.92, .97, 1), ro=(0, .02), alpha=2, dirt=0)
def fridge():
    w, d, h = .30, .27, 1.74
    box('f_white', -w, d - .03, .10, w, d, h, bev=.004); [box('f_white', s * (w - .0175) - .0175, -d, .10, s * (w - .0175) + .0175, d, h, bev=.004) for s in (-1, 1)]; box('f_white', -w, -d, h - .20, w, d, h, bev=.005); box('f_white', -w, -d, .10, w, d, .24, bev=.005)
    box('dr_in', -w + .035, d - .05, .24, w - .035, d - .029, h - .20, bev=0); [box('dr_in', s * (w - .0385) - .0035, -d + .01, .24, s * (w - .0385) + .0035, d - .03, h - .20, bev=0) for s in (-1, 1)]; box('dr_in', -w + .035, -d + .01, .238, w - .035, d - .03, .245, bev=0); box('dr_in', -w + .035, -d + .01, h - .206, w - .035, d - .03, h - .199, bev=0)
    [box('dr_led', s * (w - .052) - .006, -d + .035, .27, s * (w - .052) + .006, -d + .047, h - .23, bev=.002) for s in (-1, 1)]
    for i in range(4):   # 針金の たな と 値札
        z = .285 + i * .318; [tube('f_chrome', [(x, -d + .06, z), (x, d - .055, z)], .0022, 6) for x in np.linspace(-w + .055, w - .055, 17)]; [tube('f_chrome', [(-w + .04, y, z - .003), (w - .04, y, z - .003)], .0032, 6) for y in (-d + .06, 0, d - .06)]; box('f_red', -w + .045, -d + .050, z - .016, w - .045, -d + .054, z + .010, bev=.001); [box('f_white', x - .026, -d + .0485, z - .012, x + .026, -d + .0502, z + .006, bev=0) for x in np.linspace(-.18, .18, 3)]
    for i in range(7): box('f_black', -w + .05, -d - .002, .118 + i * .015, w - .05, -d + .002, .126 + i * .015, bev=.001)
    [box('f_black', sx * (w - .05) - .02, sy * (d - .05) - .02, 0, sx * (w - .05) + .02, sy * (d - .05) + .02, .10, bev=.003) for sx in (-1, 1) for sy in (-1, 1)]
    sheet('dr_sign', .56, .16, (0, -d - .0015, h - .10)); [sheet('dr_side', .50, 1.10, (s * (w + .0012), 0, 1.02), rz=s * math.pi / 2) for s in (-1, 1)]
fridge(); item('drf')
def door():   # 左の ちょうつがいを もとに
    w, z0, z1 = .592, .245, 1.535
    for b in ((0, z0, .040, z1), (w - .040, z0, w, z1), (0, z0, w, z0 + .045), (0, z1 - .040, w, z1)): box('f_steel', b[0], -.030, b[1], b[2], 0, b[3], bev=.003)
    box('f_pane', .038, -.018, z0 + .043, w - .038, -.012, z1 - .038, bev=0); tube('f_black', curve([(w - .020, -.030, .78), (w - .020, -.058, .80), (w - .020, -.060, .95), (w - .020, -.058, 1.10), (w - .020, -.030, 1.12)], 20), .0085, 10); [box('f_chrome', -.004, -.034, z - .02, .012, .002, z + .02, bev=.002) for z in (.33, 1.45)]
door(); item('drd')
def bottle(m, lab, P, l0, l1, r, capm, cz):
    lathe(m, P, (0, 0, 0), 28); lathe(lab, [(r + .0004, l0), (r + .0004, l1)], (0, 0, 0), 28, uv01=True); lathe(capm, [(.0135, cz - .010), (.0145, cz - .006), (.0140, cz), (.011, cz + .003), (0, cz + .003)], (0, 0, 0), 24)
bottle('dr_cola', 'dl_cola', [(0, .002), (.022, 0), (.0265, .006), (.0275, .05), (.0255, .075), (.0275, .105), (.0235, .135), (.0145, .165), (.0125, .185), (.0125, .198)], .078 - .018, .108, .0276, 'f_red', .199); item('drk0')
lathe('dr_ram', [(0, .002), (.022, 0), (.0265, .006), (.0265, .112), (.0235, .122), (.0190, .130), (.0200, .140), (.0235, .150), (.0200, .165), (.0150, .180), (.0150, .192)], (0, 0, 0), 28); lathe('dl_ram', [(.0269, .035), (.0269, .098)], (0, 0, 0), 28, uv01=True); lathe('f_blue', [(.0165, .186), (.0175, .190), (.0175, .206), (.014, .210), (0, .210)], (0, 0, 0), 24); item('drk1')
lathe('f_steel', [(0, .003), (.024, 0), (.027, .003), (.0325, .012), (.0325, .108), (.027, .119), (.0275, .122), (.026, .122), (.025, .119), (0, .118)], (0, 0, 0), 32); lathe('dl_tea', [(.0329, .012), (.0329, .108)], (0, 0, 0), 32, uv01=True); box('f_steel', -.006, -.012, .1185, .006, .010, .1205, bev=.001); item('drk2')
box('f_black', -.49, -.050, -.285, .49, -.012, .285, bev=.006, seg=3); box('f_black', -.30, -.014, -.18, .30, -.003, .18, bev=.004); box('f_iron', -.10, -.006, -.10, .10, .0, .10, bev=.002); sheet('moni_s', .944, .531, (0, -.0508, .004)); box('f_white', .455, -.0512, -.279, .462, -.0498, -.276, bev=0); item('moni')
# モップ：柄（原点＝ゆかの 高さ・まん中）と 糸の 房（べつの物＝ふくと なびく）
mat('f_mop', tint=(.50, .475, .42), ro=(1, .92), dirt=0, sss=1); mat('f_pole', tex='oak_veneer_01', sc=.5, tint=(.86, .66, .44), ro=(1, .04), dirt=0, gr='v')
tube('f_pole', [(0, 0, z) for z in np.linspace(.115, 1.36, 14)], .0125, 16, rad=[.0125 + .0004 * math.sin(i * 2.1) for i in range(14)]); lathe('f_pole', [(.0127, 1.352), (.0127, 1.362), (.009, 1.369), (0, 1.371)], seg=16)
lathe('f_steel', [(.0132, .30), (.0150, .299), (.0155, .20), (.0175, .150), (.024, .118), (.024, .108), (0, .108)][::-1], seg=24); box('f_steel', -.062, -.0125, .088, .062, .0125, .112, bev=.004, seg=3); lathe('f_black', [(0, 0), (.008, 0), (.008, .006), (.005, .009), (0, .009)], (.044, 0, .112), 12)
item('mopp')
rg = np.random.default_rng(12)
for i in range(104):
    x = rg.uniform(-.055, .055); s_ = 1 if i % 2 else -1; a = math.atan2(s_ * .055, x * 1.1) + rg.normal() * .30; R_ = rg.uniform(.075, .140); w_ = rg.normal() * .30; q = [(x, s_ * .004, .096), (x + math.cos(a) * .018, s_ * .012 + math.sin(a) * .010, .078)]
    for t in (.36, .62, .82, 1.): b = a + w_ * t + rg.normal() * .07; q.append((x + math.cos(b) * R_ * t, math.sin(b) * R_ * t, .0075 + .055 * max(0, 1 - t * 1.45) + rg.uniform(0, .006) + .010 * (i % 3) * (1 - t)))
    tube('f_mop', curve(q, 11), .0066, 6, rad=np.linspace(.0050, .0076, 11))
item('moph')
OUT = {}; g_ = np.random.default_rng(2)
for n, L in IT.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:
        o.select_set(True); k = MAT[o['mat']]
        if o.data.users > 1: o.data = o.data.copy()
        u = o.data.uv_layers['UVMap'].data; a = np.zeros(len(u) * 2, 'f4'); u.foreach_get('uv', a); u.foreach_set('uv', a if k['ct'] in ('gyb', 'donb', 'beer') or (k['ct'] or '')[:3] in ('dl_', 'dr_', 'mon') else a / k['sc']); 'col' in o.data.color_attributes or o.data.color_attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.ones(len(o.data.vertices) * 4, 'f4'))
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = o.data.name = n; OUT[n] = o
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .16; sc.render.bake.use_clear = False
SMALL = ('shuri', 'dice', 'gy6', 'gyp', 'donb', 'nd_rice', 'nd_ricel', 'tap', 'taph', 'gyd', 'gylid', 'drk0', 'drk1', 'drk2', 'moni')
for n, o in OUT.items():
    if n in ('mug', 'beerl', 'foams', 'foamt', 'drd'): continue
    w.light_settings.distance = .02 if n in ('gy6', 'nd_rice', 'nd_ricel') else .05 if n in SMALL else .16
    for q in OUT.values(): q.hide_render = q is not o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; a = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); m = len(o.data.vertices) * 4; v = np.zeros(m, 'f4'); a.data.foreach_get('color', v); v = v.reshape(-1, 4); X = np.zeros(m // 4 * 3); o.data.vertices.foreach_get('co', X); X = X.reshape(-1, 3)
    d = np.clip(v[:, :1], .10, 1) * (1 - (0 if n in SMALL else .22) * (np.sin(X[:, :1] * 9.1 + 1) * np.sin(X[:, 1:2] * 13 + X[:, 2:3] * 7) * .5 + .5)); u = np.ones((m // 4, 4), 'f4'); c = o.data.color_attributes['col']; c0 = np.zeros(m, 'f4'); c.data.foreach_get('color', c0); u[:, :3] = c0.reshape(-1, 4)[:, :3] * d; c.data.foreach_set('color', u.ravel()); o.data.color_attributes.remove(a); o.data.color_attributes.active_color = c   # 使いこんだ むら
json.dump({m.name: MAT[m.name] for m in bpy.data.materials if m.name in MAT}, open(f'{S}/furn.json', 'w'))
for m in bpy.data.materials: m.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=f'{S}/furn.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True); print({n: len(o.data.polygons) for n, o in OUT.items()}, os.path.getsize(f'{S}/furn.glb') >> 10)
