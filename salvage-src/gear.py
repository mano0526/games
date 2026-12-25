# ブキ・背負いタンク・納品炉・盾・機雷・脚・カモメなど：python gear.py [-s]
import sys; sys.path.insert(0, '.'); from bl import *; import bpy, bl
bl.rng = rng = np.random.default_rng(21); G = {}
def new(n): G[n] = Geo(); return G[n]
def circ(r, n=24, y=0, ax='y', c=(0, 0, 0)):
    t = np.linspace(0, 2 * math.pi, n + 1); a, b = np.cos(t) * r, np.sin(t) * r; z = np.full(n + 1, y); P = np.stack([a, z, b] if ax == 'y' else [a, b, z] if ax == 'z' else [z, a, b], 1); return P + np.array(c, float)
Zr = rotX(math.pi / 2)  # ろくろの軸 y→z
BR = (.78, .52, .2); ST = (.42, .42, .42); DK = (.14, .14, .14); RB = (.05, .05, .05); WD = (.62, .36, .2)
# --- 連射ポンプ銃（銃口 +z、握りが原点）
g = new('pump')
g.lathe([(.0, -.13), (.030, -.13), (.036, -.12), (.036, .10), (.041, .105), (.041, .125), (.030, .13), (.024, .15), (.021, .30), (.026, .305), (.026, .33), (.031, .335), (.031, .372), (.022, .38), (.017, .38), (.016, .33), (.0, .33)], 'brass', BR, n=28, scale=.4, R=Zr, T=(0, .085, .0))
g.lathe([(.0, -.12), (.022, -.12), (.026, -.11), (.026, .16), (.02, .17), (.0, .17)], 'steel', ST, n=20, scale=.4, R=Zr, T=(0, .032, .10))
for z in (-.09, .02, .19): g.box((0, .06, z), (.058, .098, .018), 'steel', DK, b=.005, scale=.4)
g.box((0, -.04, -.012), (.032, .125, .046), 'wood', WD, R=rotX(.24), b=.012, scale=.3); g.tube([(0, .018, .03), (0, -.018, .055), (0, -.03, .09), (0, .01, .115)], .005, 'steel', DK, n=8); g.box((0, -.004, .062), (.008, .038, .01), 'brass', BR, b=.002, scale=.2)
g.box((0, -.002, .20), (.034, .036, .11), 'wood', WD, b=.012, scale=.3)
g.lathe([(0, 0), (.027, 0), (.029, .004), (.029, .016), (.025, .02), (0, .02)], 'brass', BR, n=22, scale=.3, R=rotZ(-1.57), T=(.036, .11, -.055)); g.lathe([(0, .021), (.023, .021)], 'dial', (1, 1, 1), n=22, scale=.3, R=rotZ(-1.57), T=(.036, .11, -.055))
g.lathe([(0, 0), (.02, 0), (.022, .01), (.022, .085), (.02, .095), (0, .095)], 'glow', (1, 1, 1), n=18, scale=.2, T=(0, .118, .035)); g.lathe([(.024, -.004), (.026, .0), (.026, .012), (.023, .014)], 'brass', BR, n=18, T=(0, .118, .035)); g.lathe([(.023, .086), (.026, .09), (.026, .104), (.01, .112), (0, .112)], 'brass', BR, n=18, T=(0, .118, .035))
g.tube([(0, .05, -.13), (0, .02, -.17), (.01, -.03, -.19), (.03, -.07, -.18)], .011, 'rubber', RB, n=10); g.box((0, .145, .24), (.006, .022, .02), 'steel', DK, b=.002)
for a in np.linspace(0, 2 * math.pi, 8, endpoint=False): g.tube([(math.cos(a) * .038, .085 + math.sin(a) * .038, .108), (math.cos(a) * .038, .085 + math.sin(a) * .038, .131)], .0045, 'steel', ST, n=6)
# --- ローラー（柄が +z へ のび、先に 横向きのドラム）
g = new('roller'); g.tube([(0, .0, -.30), (0, .02, .1), (0, -.0, .42)], .015, 'steel', DK, n=12, scale=.4); g.tube([(0, .0, -.31), (0, .004, -.12)], .021, 'rubber', RB, n=12); g.tube([(0, .013, .02), (0, .016, .15)], .021, 'rope', (.6, .5, .4), n=12, scale=.12)
g.tube([(-.50, -.10, .62), (-.50, -.02, .52), (-.47, .0, .46), (0, .0, .42), (.47, .0, .46), (.50, -.02, .52), (.50, -.10, .62)], .014, 'steel', DK, n=10, scale=.4); g.box((0, .0, .42), (.09, .045, .05), 'brass', BR, b=.008, scale=.3)
g.tube([(0, .03, .0), (.04, .035, .2), (.02, .03, .4), (.12, .02, .44)], .009, 'rubber', RB, n=8); g.lathe([(0, 0), (.026, 0), (.028, .01), (.028, .10), (.02, .12), (0, .12)], 'glow', (1, 1, 1), n=16, R=Zr, T=(0, .045, .24))
g = new('drum')  # 回転する部分（中心が原点、軸 x）
Rx = rotZ(-math.pi / 2); g.lathe([(0, -.46), (.10, -.46), (.105, -.45), (.105, .45), (.10, .46), (0, .46)], 'steel', (.5, .3, .2), n=28, scale=.5, R=Rx)
for i in range(17): x = -.424 + i * .053; g.tube([np.array([x + .0265 * math.sin(t * .5) * .3, math.cos(t) * .125, math.sin(t) * .125]) for t in np.linspace(0, 2 * math.pi, 27)], .0265 * rng.uniform(.95, 1.06), 'rope', (.7 * rng.uniform(.8, 1.1), .62, .5), n=8, scale=.16, cap=False)
for s in (-1, 1): g.lathe([(.0, .0), (.14, 0), (.146, .006), (.146, .018), (.14, .024), (0, .024)], 'steel', ST, n=28, scale=.4, R=Rx, T=(s * .465 - .012, 0, 0)); g.lathe([(0, -.02), (.024, -.02), (.024, .02), (0, .02)], 'brass', BR, n=12, R=Rx, T=(s * .49, 0, 0))
# --- モリ撃ち（ためて撃つ長い筒）
g = new('harpoon')
g.tube([(0, .055, -.02), (0, .055, .98)], .0145, 'steel', DK, n=14, scale=.4); g.tube([(0, .086, .05), (0, .086, .80)], .008, 'brass', BR, n=10, scale=.3); g.box((0, .038, .10), (.045, .06, .36), 'wood', WD, b=.014, scale=.4); g.box((0, .01, -.22), (.036, .085, .26), 'wood', WD, R=rotX(-.12), b=.016, scale=.4); g.box((0, .002, -.355), (.04, .11, .022), 'rubber', RB, b=.008); g.box((0, -.04, -.02), (.03, .11, .042), 'wood', WD, R=rotX(.3), b=.012, scale=.3)
for i in range(16): g.tube(circ(.033 - .004 * (i % 2), 18, .36 + i * .0165, 'z', (0, .055, 0)), .0068, 'copper', (.75, .32, .16), n=6, scale=.1, cap=False)
g.lathe([(0, 0), (.024, 0), (.026, .01), (.026, .2), (.024, .21), (0, .21)], 'glow', (1, 1, 1), n=16, R=Zr, T=(0, .10, .10))
for z in (.095, .2, .31): g.lathe([(.027, -.006), (.031, -.004), (.031, .006), (.027, .008)], 'brass', BR, n=16, R=Zr, T=(0, .10, z))
for z in (.34, .66, .80, .96): g.box((0, .066, z), (.045, .055, .016), 'brass', BR, b=.005, scale=.3)
g.tube([(0, .135, -.03), (0, .135, .14)], .017, 'steel', DK, n=14, scale=.3); g.lathe([(0, .0), (.017, .0)], 'glass', n=14, R=Zr, T=(0, .135, .141)); [g.box((0, .115, z), (.012, .03, .014), 'steel', DK, b=.003) for z in (-.0, .1)]
g.tube([(0, .055, .98), (0, .055, 1.07), (0, .055, 1.12)], [.007, .006, .001], 'steel', ST, n=8, scale=.2); [g.tube([(0, .055, 1.085), (s * .016, .055, 1.055)], [.004, .001], 'steel', ST, n=6) for s in (-1, 1)]; g.tube([(0, .01, -.2), (.02, -.04, -.26), (.04, -.08, -.25)], .010, 'rubber', RB, n=8)
# --- どん筒：太く短い 真ちゅうの筒。中おれの 信号筒（銃口 +z、握りが原点）
g = new('flare')
g.lathe([(0, -.10), (.046, -.10), (.056, -.09), (.056, -.03), (.060, -.028), (.060, -.012), (.054, -.008), (.052, .16), (.058, .165), (.058, .185), (.054, .19), (.056, .25), (.070, .30), (.074, .315), (.070, .322), (.060, .312), (.048, .26), (.046, .10), (0, .10)], 'brass', BR, n=32, scale=.4, R=Zr, T=(0, .085, 0))
g.lathe([(0, .245), (.046, .245)], 'glow', (1, 1, 1), n=24, R=Zr, T=(0, .085, 0))
for z in (-.055, .075, .14): g.lathe([(.053, -.009), (.062, -.007), (.062, .007), (.053, .009)], 'steel', DK, n=30, R=Zr, T=(0, .085, z))
g.box((0, .012, .03), (.044, .05, .16), 'steel', DK, b=.010, scale=.4); g.box((0, -.05, -.022), (.036, .13, .052), 'wood', WD, R=rotX(.30), b=.014, scale=.3); g.tube([(0, -.008, .035), (0, -.045, .055), (0, -.045, .09), (0, -.005, .105)], .006, 'steel', DK, n=8); g.box((0, -.02, .062), (.009, .036, .010), 'brass', BR, b=.002)
g.box((0, -.002, .20), (.050, .040, .13), 'wood', WD, b=.015, scale=.3); g.tube([(-.034, .05, .105), (.034, .05, .105)], .011, 'steel', ST, n=12); g.tube([(.062, .10, -.04), (.082, .125, -.04), (.082, .155, -.045)], .007, 'steel', ST, n=8); g.lathe([(0, -.012), (.012, -.008), (.014, 0), (.012, .008), (0, .012)], 'wood', WD, n=12, T=(.082, .165, -.045))
for i in range(5): g.lathe([(0, 0), (.015, 0), (.016, .004), (.016, .044), (.012, .05), (0, .05)], 'brass' if i % 2 else 'copper', BR if i % 2 else (.75, .32, .16), n=12, scale=.2, R=rotX(1.35), T=(-.064, .062, -.02 + i * .036))
g.box((-.060, .075, .055), (.012, .022, .20), 'strap', (.34, .2, .11), b=.004, scale=.2)
g.tube([(0, .06, -.10), (0, .02, -.15), (.01, -.04, -.17), (.03, -.08, -.16)], .012, 'rubber', RB, n=10)
# --- 手まわし銃：6本の 束ねた筒と クランク
g = new('gatling')
for i in range(6): a = i / 6 * 2 * math.pi; g.lathe([(0, 0), (.015, 0), (.015, .50), (.018, .505), (.018, .53), (.011, .53), (.010, .49), (0, .49)], 'steel', ST, n=12, scale=.4, R=Zr, T=(math.cos(a) * .036, .075 + math.sin(a) * .036, .12))
for z in (.18, .38, .60): g.lathe([(0, -.008), (.058, -.008), (.060, -.004), (.060, .004), (.058, .008), (0, .008)], 'brass', BR, n=30, scale=.3, R=Zr, T=(0, .075, z))
g.lathe([(0, -.14), (.050, -.14), (.068, -.125), (.072, -.10), (.072, .10), (.064, .115), (.064, .13), (0, .13)], 'brass', BR, n=30, scale=.4, R=Zr, T=(0, .075, 0)); g.lathe([(0, 0), (.056, 0), (.060, .008), (.060, .12), (.054, .13), (0, .13)], 'glow', (1, 1, 1), n=24, T=(0, .135, .0)); g.lathe([(.058, -.004), (.066, 0), (.066, .02), (.060, .024)], 'brass', BR, n=24, T=(0, .137, .0)); g.lathe([(.058, .10), (.066, .104), (.066, .128), (.03, .142), (0, .142)], 'brass', BR, n=24, T=(0, .137, .0))
for i in range(4): a = i / 4 * 2 * math.pi + .4; g.tube([(math.cos(a) * .064, .15, math.sin(a) * .064), (math.cos(a) * .064, .245, math.sin(a) * .064)], .005, 'brass', BR, n=6)
g.box((0, .012, .10), (.05, .03, .30), 'steel', DK, b=.008, scale=.4); g.box((0, -.05, -.09), (.036, .12, .05), 'wood', WD, R=rotX(.25), b=.014, scale=.3); g.tube([(0, -.0, -.045), (0, -.04, -.02), (0, -.03, .02), (0, .005, .03)], .006, 'steel', DK, n=8)
g.tube([(.0, .14, .30), (.0, .185, .285), (.0, .20, .23), (.0, .16, .19)], .012, 'steel', DK, n=8); g.tube([(-.028, -.02, .24), (-.028, -.075, .24)], .008, 'steel', DK, n=8); g.lathe([(0, -.045), (.018, -.04), (.020, 0), (.018, .04), (0, .045)], 'wood', WD, n=14, R=rotZ(1.57), T=(0, -.03, .24))
g.lathe([(0, 0), (.026, 0), (.026, .02), (0, .02)], 'steel', DK, n=16, R=rotZ(-1.57), T=(.070, .075, -.02)); g.tube([(.095, .075, -.02), (.098, .14, -.02)], .008, 'steel', ST, n=8); g.tube([(.095, .138, -.02), (.145, .138, -.02)], .012, 'wood', WD, n=10)
for i in range(12): a = i / 12 * 2 * math.pi; g.lathe([(.007, 0), (.005, .006), (0, .007)], 'steel', DK, n=6, R=rotX(-1.57), T=(math.cos(a) * .058, .075 + math.sin(a) * .058, -.139))
# --- 石弓：3本 いちどに つがえる 弩
g = new('xbow')
g.box((0, .035, .14), (.052, .052, .56), 'wood', WD, b=.014, scale=.4); g.box((0, .012, -.24), (.040, .10, .24), 'wood', WD, R=rotX(-.12), b=.018, scale=.4); g.box((0, .004, -.365), (.044, .125, .020), 'brass', BR, b=.006, scale=.3); g.box((0, -.045, -.03), (.034, .12, .046), 'wood', WD, R=rotX(.28), b=.013, scale=.3); g.tube([(0, .008, .02), (0, -.03, .035), (0, -.03, .075), (0, .008, .09)], .005, 'steel', DK, n=8)
for s in (-1, 1): g.tube([(0, .050, .41), (s * .10, .052, .425), (s * .21, .052, .39), (s * .30, .054, .31), (s * .335, .058, .27)], [.024, .021, .017, .012, .010], 'steel', (.5, .34, .24), n=10, scale=.4); g.tube([(s * .335, .058, .27), (s * .02, .070, .07)], .0035, 'cable', n=5); g.tube([(s * (.05 + .02 * i), .050, .42) for i in range(5)], .027, 'rope', (.7, .55, .4), n=8, scale=.1); g.lathe([(0, -.014), (.016, -.012), (.018, 0), (.016, .012), (0, .014)], 'brass', BR, n=12, T=(s * .335, .058, .27))
for k in (-1, 0, 1): g.tube([(k * .020, .075, .06), (k * .034, .075, .44)], .0055, 'mast', (1, .85, .7), n=7, scale=.3); g.lathe([(0, 0), (.013, .0), (.016, .02), (.010, .05), (0, .075)], 'glow', (1, 1, 1), n=10, R=Zr, T=(k * .034, .075, .44))
g.box((0, .066, .10), (.075, .014, .05), 'brass', BR, b=.004); g.box((0, .066, .33), (.09, .012, .03), 'brass', BR, b=.004); g.lathe([(0, -.05), (.022, -.05), (.022, .05), (0, .05)], 'steel', DK, n=14, R=rotZ(1.57), T=(0, .06, -.05)); g.tube([(.05, .06, -.05), (.06, .11, -.07), (.085, .115, -.07)], .007, 'steel', ST, n=8); g.tube([(-.045, .0, .40), (-.045, -.055, .43), (.045, -.055, .43), (.045, .0, .40)], .009, 'steel', DK, n=8)
g.lathe([(0, 0), (.018, 0), (.020, .006), (.020, .10), (.016, .11), (0, .11)], 'glow', (1, 1, 1), n=14, R=Zr, T=(0, .085, -.19)); [g.lathe([(.019, -.005), (.024, -.003), (.024, .006), (.019, .008)], 'brass', BR, n=14, R=Zr, T=(0, .085, z)) for z in (-.19, -.09)]
# --- デッキブラシ：柄が +z、先に 横長の ブラシ
g = new('brush')
g.tube([(0, .0, -.34), (0, .012, .1), (0, .0, .60)], .0165, 'wood', WD, n=12, scale=.4); g.tube([(0, .0, -.35), (0, .002, -.26)], .021, 'brass', BR, n=12); g.tube([(0, .010, -.02), (0, .012, .13)], .0225, 'rope', (.65, .52, .4), n=12, scale=.12); g.lathe([(.017, 0), (.026, .0), (.030, .02), (.030, .06), (.024, .07)], 'brass', BR, n=18, R=Zr, T=(0, .0, .54))
g.box((0, -.005, .655), (.44, .055, .10), 'wood', WD, b=.016, scale=.4); g.box((0, .026, .655), (.30, .010, .045), 'brass', BR, b=.003, scale=.3); g.tube([(0, .02, .25), (.03, .03, .4), (.03, .035, .58), (0, .028, .65)], .008, 'rubber', RB, n=8); g.lathe([(0, 0), (.024, 0), (.026, .008), (.026, .11), (.02, .12), (0, .12)], 'glow', (1, 1, 1), n=16, R=Zr, T=(0, .040, .17)); [g.lathe([(.025, -.006), (.030, -.004), (.030, .006), (.025, .008)], 'brass', BR, n=16, R=Zr, T=(0, .040, z)) for z in (.18, .285)]
for i in range(15):
    for j in range(4): x, z = -.200 + i * .0286, .618 + j * .025; q = rng.normal(size=2) * .008; g.tube([(x, -.028, z), (x + q[0] * .5, -.075, z + q[1] * .5), (x + q[0] * 2, -.125, z + q[1] * 2 + .01)], [.0085, .0100, .0125], 'rope', tuple(np.array([.75, .62, .42]) * rng.uniform(.75, 1.1)), n=5, scale=.08)
# --- 背負いタンク（せなか側 +z が体）
g = new('tank'); g.lathe([(0, -.17), (.055, -.17), (.078, -.155), (.080, -.115), (.072, -.108)], 'brass', BR, n=30, scale=.4); g.lathe([(.072, .108), (.080, .115), (.078, .15), (.05, .175), (.026, .18), (.026, .205), (.034, .207), (.034, .225), (0, .23)], 'brass', BR, n=30, scale=.4); g.lathe([(.071, -.112), (.071, .112)], 'tankglass', n=30, scale=.4)
for a in (.6, 2.2, 3.9, 5.5): g.tube([(math.cos(a) * .077, -.115, math.sin(a) * .077), (math.cos(a) * .077, .115, math.sin(a) * .077)], .0045, 'brass', BR, n=8, scale=.2)
g.box((0, 0, .088), (.15, .27, .018), 'steel', DK, b=.008, scale=.4); g.tube([(.02, .2, 0), (.09, .20, .0), (.12, .12, .03), (.12, -.05, .08), (.13, -.12, .13)], .011, 'rubber', RB, n=10)
for s in (-1, 1): g.tube([(s * .06, .115, .095), (s * .085, .165, .15), (s * .10, .14, .245), (s * .105, .02, .29), (s * .10, -.10, .25), (s * .075, -.13, .10)], .012, 'strap', (.30, .18, .10), n=6, scale=.2)
# --- 腰のベルト・ヘッドランプ・ゴーグル・えりまき
g = new('belt'); E = [np.array([math.cos(t) * .150, .0, math.sin(t) * .124]) for t in np.linspace(0, 2 * math.pi, 37)]
for k in (-.013, 0, .013): g.tube([p + [0, k, 0] for p in E], .0095, 'strap', (.26, .16, .09), n=6, scale=.2, cap=False)
g.box((0, 0, .132), (.05, .045, .014), 'brass', BR, b=.004, scale=.2)
for s, w in ((1, .07), (-1, .055)): g.box((s * .118, -.035, .075), (w, .075, .04), 'strap', (.34, .2, .11), R=rotY(s * .9), b=.01, scale=.25); g.box((s * .124, -.008, .080), (w + .005, .03, .046), 'strap', (.28, .16, .09), R=rotY(s * .9), b=.008, scale=.25)
g.tube([(-.13, -.02, -.06), (-.15, -.07, -.05), (-.135, -.12, -.06), (-.12, -.07, -.07), (-.13, -.02, -.06)], .008, 'rope', (.6, .52, .4), n=6, scale=.1)
g = new('lamp'); g.lathe([(0, -.02), (.026, -.02), (.034, -.006), (.036, .02), (.040, .024), (.040, .032), (.034, .034)], 'brass', BR, n=22, scale=.3, R=Zr); g.lathe([(0, .026), (.034, .030)], 'lamp', n=22, R=Zr); g.box((0, 0, -.022), (.05, .04, .012), 'strap', (.3, .18, .1), b=.004)
g = new('ring'); g.tube(circ(1., 40), .055, 'strap', (.3, .18, .1), n=8, scale=.5, cap=False)  # 帯（のび縮みさせて使う）
# --- 納品炉「灯り炉」：鉄のかごに ガラス窓、上は じょうご
g = new('furnace'); W, D, H = 1.9, 1.35, 1.05
for s in (-1, 1):
    for t in (-1, 1): g.beam((s * W / 2, .1, t * D / 2), (s * W / 2, H, t * D / 2), .11, .11, 'beam', (1, 1, 1), kind='box', bev=.015); g.lathe([(0, 0), (.09, 0), (.09, .03), (.05, .05), (.05, .1)], 'beam', n=12, T=(s * W / 2, 0, t * D / 2))
    g.beam((s * W / 2, .14, -D / 2), (s * W / 2, .14, D / 2), .1, .1, 'beam', bev=.012); g.beam((s * W / 2, H, -D / 2 - .05), (s * W / 2, H, D / 2 + .05), .13, .13, 'mast', (.9, .9, .9), bev=.015); g.beam((-W / 2, .14, s * D / 2), (W / 2, .14, s * D / 2), .1, .1, 'beam', bev=.012); g.beam((-W / 2 - .05, H, s * D / 2), (W / 2 + .05, H, s * D / 2), .13, .13, 'mast', (.9, .9, .9), bev=.015)
g.box((0, .13, 0), (W - .05, .05, D - .05), 'hull', b=.01)
for s in (-1, 1):
    g.box((0, .27, s * (D / 2 - .01)), (W - .12, .24, .03), 'hull', b=.006); g.box((s * (W / 2 - .01), .27, 0), (.03, .24, D - .12), 'hull', b=.006); g.box((0, .66, s * (D / 2 - .02)), (W - .12, .56, .016), 'fglass'); g.box((s * (W / 2 - .02), .66, 0), (.016, .56, D - .12), 'fglass')
    for q in np.linspace(-.7, .7, 7): g.tube([(q, .38, s * (D / 2 + .015)), (q, .96, s * (D / 2 + .015))], .013, 'beam', n=8, scale=.5)
    for q in np.linspace(-.42, .42, 4): g.tube([(s * (W / 2 + .015), .38, q), (s * (W / 2 + .015), .96, q)], .013, 'beam', n=8, scale=.5)
P0 = [(-W / 2, H + .04, -D / 2), (W / 2, H + .04, -D / 2), (W / 2, H + .04, D / 2), (-W / 2, H + .04, D / 2)]
for i in range(4):  # じょうご
    a, b = np.array(P0[i]), np.array(P0[(i + 1) % 4]); o = np.array([a[0] + b[0], 0, a[2] + b[2]]) / 2; o /= np.linalg.norm(o); a2, b2 = a + (a * [1, 0, 1]) * .16 + [0, .22, 0], b + (b * [1, 0, 1]) * .16 + [0, .22, 0]; g.grid(8, 3, lambda u, v: (a * (1 - u) + b * u) * (1 - v) + (a2 * (1 - u) + b2 * u) * v, 'hull', (1, .9, .8), uvs=(1, .2)); g.tube([a2, b2], .024, 'beam', n=8, scale=.5)
for s in (-1, 1):
    for t in (-1, 1): g.tube([(s * W / 2, H + .06, t * D / 2), (s * .1, H + 1.65, t * .08)], .016, 'cable', n=6, scale=.3)
g.lathe([(0, 0), (.09, 0), (.1, .03), (.1, .1), (.06, .16), (0, .17)], 'beam', n=14, T=(0, H + 1.6, 0)); g.tube(circ(.075, 16, 0, 'z', (0, H + 1.84, 0)), .024, 'beam', n=8, cap=False)
# --- ビン玉（たおれた仲間）：ガラスは ゲーム側、ここは あみ
g = new('floatnet')
for k in range(6): a = k / 6 * math.pi; g.tube([np.array([math.cos(a) * math.cos(t), math.sin(t), math.sin(a) * math.cos(t)]) * .345 for t in np.linspace(0, 2 * math.pi, 41)], .0085, 'rope', (.6, .5, .38), n=5, scale=.1, cap=False)
for h in (-.2, 0, .2): g.tube(circ(math.sqrt(.345 ** 2 - h * h), 40, h), .0085, 'rope', (.6, .5, .38), n=5, scale=.1, cap=False)
g.tube(circ(.05, 14, 0, 'z', (0, .385, 0)), .014, 'rope', (.55, .45, .35), n=6, scale=.1, cap=False)
# --- 船の水密とびら（盾）。中心が原点、表 +z、幅1.1 高さ1.5
g = new('shield'); hw, hh, rr = .56, .78, .2
def rr2(s, t): a = t * 2 * math.pi; c, d = math.cos(a), math.sin(a); k = 5; q = (abs(c) ** k + abs(d) ** k) ** (-1 / k); return np.array([c * q * hw * s, d * q * hh * s])
g.grid(56, 6, lambda u, v: (lambda p: (p[0], p[1], .02 + noise3(np.array([[p[0], p[1], 0]]), 2.6, 3)[0] * .035 * v))(rr2(1 - v * .999, 1 - u)), 'hull', (1.1, 1, .95), uvs=(3, .6)); g.grid(56, 6, lambda u, v: (lambda p: (p[0], p[1], -.02))(rr2(1 - v * .999, u)), 'hull', (.7, .6, .55), uvs=(3, .6))
g.tube([np.r_[rr2(1, t), 0] for t in np.linspace(0, 1, 57)], .034, 'beam', (.9, .9, .9), n=10, scale=.6, cap=False); g.tube([np.r_[rr2(.8, t), .035] for t in np.linspace(0, 1, 57)], .016, 'beam', (.8, .8, .8), n=8, scale=.6, cap=False)
g.lathe([(.0, 0), (.155, 0), (.165, .01), (.165, .035), (.135, .045), (.13, .03)], 'brass', (.6, .42, .2), n=26, scale=.5, R=Zr, T=(0, .33, .03)); g.lathe([(0, .031), (.13, .031)], 'glass', n=26, R=Zr, T=(0, .33, .03)); g.tube([p + np.array([0, -.16, .12]) for p in circ(.15, 26, 0, 'z')], .014, 'mast', (1, .4, .3), n=8, scale=.4, cap=False)
for a in (0, 2.09, 4.19): g.tube([(0, -.16, .11), (math.cos(a) * .15, -.16 + math.sin(a) * .15, .12)], .011, 'mast', (1, .4, .3), n=6)
g.lathe([(.05, 0), (.03, .02), (.025, .11), (0, .12)], 'beam', n=12, R=Zr, T=(0, -.16, .02))
for y in (-.55, -.1, .1, .55):
    for s in (-1, 1): g.box((s * .47, y, .05), (.13, .05, .04), 'steel', (.5, .3, .2), R=rotZ(rng.uniform(-.4, .4)), b=.01, scale=.3)
# --- 機雷
g = new('mine'); g.lathe([(max(.0, .36 * math.cos(t)), .36 * math.sin(t)) for t in np.linspace(-math.pi / 2, math.pi / 2, 19)], 'hull', (.62, .55, .5), n=30, scale=1.1); g.lathe([(.355, -.02), (.385, -.016), (.385, .016), (.355, .02)], 'beam', n=30)
for i in range(13):
    y = 1 - 2 * (i + .5) / 13; a = i * 2.39996; q = math.sqrt(1 - y * y); d = np.array([q * math.cos(a), y, q * math.sin(a)]); g.tube([d * .34, d * .375, d * .38, d * .46, d * .475], [.05, .05, .024, .02, .006], 'beam', (1, .9, .8), n=10, scale=.4)
for i in range(20): a = i / 20 * 2 * math.pi; g.lathe([(.016, 0), (.012, .012), (0, .014)], 'steel', ST, n=6, R=rotZ(-math.pi / 2) if 0 else np.array([[0, math.cos(a), -math.sin(a)], [0, 0, 1], [0, math.sin(a), math.cos(a)]]) @ np.eye(3) if 0 else None, T=(math.cos(a) * .37, .017, math.sin(a) * .37))
# --- カニの脚（もも +z へ長さ1、すね +z へ長さ1。太さは長さ比）
g = new('femur'); q = np.linspace(0, 1, 12); g.tube([(0, .10 * math.sin(t * math.pi) * .6, t) for t in q], np.interp(q, [0, .08, .3, .7, .93, 1], [.055, .085, .10, .078, .088, .05]), 'chitin', (.62, .22, .13), n=10, scale=.5)
for i in range(9): t = .12 + i * .09; g.tube([(0, .055 + .06 * math.sin(t * math.pi) + .03, t), (rng.uniform(-.02, .02), .055 + .06 * math.sin(t * math.pi) + .09, t + .03)], [.018, .002], 'chitin', (.4, .14, .09), n=5)
for i in range(7): a = rng.uniform(0, 6.28); t = rng.uniform(.1, .9); g.lathe([(.022, 0), (.012, .02), (.007, .016)], 'barn', (1, .95, .85), n=7, scale=.1, R=rotZ(a), T=(-math.sin(a) * .08, .06 * math.sin(t * math.pi) + math.cos(a) * .08, t))
g = new('tibia'); g.tube([(0, -.05 * math.sin(t * math.pi), t) for t in q], np.interp(q, [0, .06, .25, .6, .9, 1], [.045, .072, .066, .045, .02, .003]), 'chitin', (.52, .17, .10), n=9, scale=.5)
for i in range(6): t = .15 + i * .12; g.tube([(0, .04 - .05 * math.sin(t * math.pi), t), (0, .085 - .05 * math.sin(t * math.pi), t + .03)], [.012, .002], 'chitin', (.3, .1, .07), n=5)
# --- 灯り玉（ともしイクラ）の房：ゲームでは 中身が光る
g = new('roe')
for c, r_ in (((0, 0, 0), .115), ((.12, -.02, .05), .075), ((-.09, .01, .09), .08), ((.02, .11, -.03), .07), ((-.05, -.05, -.11), .078), ((.08, .06, -.09), .06), ((.03, -.09, .06), .062), ((-.11, .06, -.02), .055)): g.lathe([(max(0, r_ * math.cos(t)), r_ * math.sin(t)) for t in np.linspace(-math.pi / 2, math.pi / 2, 13)], 'roe', n=18, scale=.3, T=c)
# --- カモメ：胴と つばさ（x の外側ほど はばたく）
g = new('gull'); zz = np.linspace(-.26, .20, 12); g.tube([(0, .012 * math.sin(i * .3), z) for i, z in enumerate(zz)], np.interp(zz, [-.26, -.18, -.05, .08, .14, .18, .20], [.004, .028, .055, .042, .036, .026, .006]), 'gull', (1, 1, 1), n=10); g.tube([(0, .02, .19), (0, .012, .25)], [.011, .002], 'gull', (1, .62, .12), n=6)
for s in (-1, 1):
    def wing(u, v, s=s): c = np.interp(u, [0, .35, .75, 1], [.16, .15, .10, .012]); z = np.interp(u, [0, .35, .75, 1], [.09, .13, .06, -.06]); return (s * (.03 + u * .58), .02 + .05 * math.sin(u * 2.4) + .012 * math.sin(v * math.pi) * (1 - u), z - v * c)
    g.grid(10, 4, (lambda u, v: wing(u, v)) if s > 0 else (lambda u, v: wing(1 - u, v)), 'gull', (.62, .64, .68)); g.grid(10, 4, (lambda u, v: wing(1 - u, v)) if s > 0 else (lambda u, v: wing(u, v)), 'gull', (.95, .95, .95))
g.grid(4, 2, lambda u, v: ((u - .5) * (.05 + .13 * v), .01, -.2 - .13 * v), 'gull', (.95, .95, .95)); g.grid(4, 2, lambda u, v: ((.5 - u) * (.05 + .13 * v), .008, -.2 - .13 * v), 'gull', (.95, .95, .95))
# --- ヌシの せおい物：折れた船首・錨と鎖・マスト
g = new('wreck')
def chain_(P, s=.05):
    P = np.array(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(d[-1] / (s * 2.3))
    for i in range(n):
        t = (i + .5) / n * d[-1]; p = np.array([np.interp(t, d, P[:, k]) for k in range(3)]); p2 = np.array([np.interp(t + .01, d, P[:, k]) for k in range(3)]); f = p2 - p; f /= np.linalg.norm(f); u = np.cross(f, [0, 1, 0]); u = np.array([1., 0, 0]) if np.linalg.norm(u) < 1e-3 else u / np.linalg.norm(u); w = np.cross(f, u); a = u if i % 2 else w; g.tube([p + f * math.cos(t2) * s * 1.55 + a * math.sin(t2) * s * .85 for t2 in np.linspace(0, 2 * math.pi, 13)], s * .3, 'beam', (.9, .8, .75), n=6, scale=.3, cap=False)
for i in range(7):
    a = -1.0 + i * .33; g.box((0, 0, 0), (.32, .035, .62 + .12 * math.sin(i * 2)), 'hull', (1, .9, .85), R=rotZ(-a) @ rotX(rng.uniform(-.12, .12)), T=(math.sin(a) * .34, math.cos(a) * .335 + .02, -.02 + .05 * math.cos(i * 3)), b=.008, scale=1.2)
g.tube([(0.05, .3, .1), (.09, .75, .02), (.16, 1.18, -.1)], [.045, .04, .03], 'mast', (1, 1, 1), n=12, scale=.6); g.box((.10, .85, -.02), (.62, .035, .035), 'mast', R=rotZ(.1)); [g.tube([(s * .3, .28, -.2), (.13, 1.05, -.06)], .007, 'cable', n=5) for s in (-1, 1)]
g.tube([(-.2, .32, -.18), (-.24, .62, -.3)], .035, 'beam', n=10); g.box((-.19, .38, .12), (.26, .2, .22), 'mast', (.9, .8, .7), R=rotZ(.35) @ rotY(.2), b=.02); g.box((-.17, .40, .235), (.16, .09, .02), 'glass', R=rotZ(.35) @ rotY(.2))
chain_([(math.sin(t) * .32, math.cos(t) * .36 - .02, .26 + .03 * math.sin(t * 2)) for t in np.linspace(0, 2 * math.pi, 40)], .045); chain_([(math.sin(t) * .30, math.cos(t) * .34 - .01, -.22 - .04 * math.sin(t * 2)) for t in np.linspace(0, 2 * math.pi, 40)], .045); chain_([(.31, .0, .25), (.36, -.16, .2), (.37, -.34, .22)], .04)
g.tube([(.37, -.34, .22), (.37, -.62, .22)], .022, 'beam', n=8); g.tube([(.37 + math.sin(t) * .17, -.45 - math.cos(t) * .17, .22) for t in np.linspace(-1.5, 1.5, 15)], [.01] + [.03] * 13 + [.01], 'beam', n=8); g.box((.37, -.38, .22), (.2, .03, .03), 'beam')
# --- 灯り玉を 入れた あみ（中の玉は ゲーム側で 同じ房を ならべる）・鐘・桶
g = new('sack'); wob = lambda t: 1 + .05 * math.sin(t * 3.1)
for sg in (-1, 1):
    for i in range(7): g.tube([(math.cos(a_) * math.cos(b_) * .205 * wob(a_), .02 + math.sin(b_) * .165, math.sin(a_) * math.cos(b_) * .20 * wob(a_)) for b_ in np.linspace(-1.25, 1.3, 13) for a_ in [i / 7 * 2 * math.pi + sg * b_ * .9]], .0065, 'rope', (.75, .62, .46), n=5, scale=.1)
g.tube([(math.cos(t) * .062, .178, math.sin(t) * .06) for t in np.linspace(0, 2 * math.pi, 15)], .014, 'rope', (.8, .66, .48), n=6, scale=.1); g.tube([(0, .178, .06), (.03, .235, .05), (.0, .26, -.0), (-.04, .22, -.05)], .010, 'rope', (.8, .66, .48), n=6, scale=.1)
g = new('bell'); g.lathe([(0, 0), (.03, 0), (.050, -.008), (.066, -.03), (.080, -.075), (.088, -.13), (.100, -.18), (.112, -.205), (.140, -.25), (.142, -.262), (.128, -.262), (.096, -.20), (.080, -.14), (.066, -.05), (0, -.03)][::-1], 'brass', BR, n=30, scale=.5)
for y, r in ((-.035, .071), (-.17, .100), (-.215, .120)): g.tube(circ(r, 26, y), .006, 'brass', BR, n=6, cap=False)
g.tube([(0, -.05, 0), (.01, -.24, 0)], .009, 'steel', DK, n=8); g.lathe([(0, -.035), (.026, -.026), (.036, 0), (.026, .026), (0, .035)], 'steel', DK, n=14, T=(.01, -.262, 0)); g.tube([(.032 * math.cos(t), .018 + .032 * math.sin(t), 0) for t in np.linspace(-.5, 3.64, 13)], .010, 'steel', DK, n=8)
g = new('pail')
for i in range(14):  # 板を ならべて たがで しめる
    a = i / 14 * 2 * math.pi; w = 2 * math.pi / 14; c = rng.uniform(.75, 1.1); g.grid(3, 4, lambda u, v, a=a, w=w: ((.107 + .044 * v) * math.cos(a - (u - .5) * w * .97), -.13 + .26 * v, (.107 + .044 * v) * math.sin(a - (u - .5) * w * .97)), 'wood', tuple(np.array(WD) * c), uvs=(.12, .5)); g.grid(3, 4, lambda u, v, a=a, w=w: ((.094 + .044 * v) * math.cos(a + (u - .5) * w), -.12 + .25 * v, (.094 + .044 * v) * math.sin(a + (u - .5) * w)), 'wood', tuple(np.array(WD) * c * .7), uvs=(.12, .5))
    g.grid(3, 1, lambda u, v, a=a, w=w: ((.151 - .013 * v) * math.cos(a - (u - .5) * w), .13, (.151 - .013 * v) * math.sin(a - (u - .5) * w)), 'wood', WD, uvs=(.12, .03))
g.lathe([(0, -.13), (.107, -.13)][::-1], 'wood', WD, n=28); g.lathe([(0, .085), (.134, .085)][::-1], 'glow', (1, 1, 1), n=28)
for y, r in ((-.075, .118), (.055, .140)): g.lathe([(r - .002, y - .014), (r + .004, y - .014), (r + .009, y + .014), (r + .001, y + .014)], 'brass', BR, n=32, scale=.3)
for s in (-1, 1): g.box((s * .152, .105, 0), (.014, .07, .045), 'steel', DK, b=.004, scale=.2)
g.tube([(math.cos(t) * .155, .115 + math.sin(t) * .10, math.sin(t) * .06) for t in np.linspace(0, math.pi, 17)], .011, 'rope', (.75, .62, .46), n=8, scale=.1)
if __name__ == '__main__':
    from export import geom, packgeo; s = reset(); w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (1, 1, 1, 1)
    M = {}
    for g in G.values():
        for m in set(g.m):
            if m not in M: M[m] = bpy.data.materials.new(m)
    obs = []; x = 0
    for n, g in G.items(): o = g.obj(n, M); o.location.x = x; x += 5; obs.append(o)
    bpy.context.view_layer.update(); s.cycles.samples = 48; s.cycles.max_bounces = 1; out = []
    for o in obs:  # 白い空だけの光＝陰
        c = o.data.color_attributes.new('Li', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = c; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT'}, target='VERTEX_COLORS'); p = np.empty(len(o.data.vertices) * 4, 'f'); o.data.color_attributes['Li'].data.foreach_get('color', p); a = p.reshape(-1, 4)[:, :3]; o.location.x = 0; bpy.context.view_layer.update(); q = geom(o, a * 1., tscale=.5); o.location.x = 5 * obs.index(o); out += q; print(o.name, a.mean().round(2), sum(len(k['idx']) // 3 for k in q))
    packgeo(out, '../salvage/mdl/gear.bin')
