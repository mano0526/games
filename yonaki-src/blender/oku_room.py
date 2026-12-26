# 奥の間の 形（oku.py geo から よばれる）。もとは ふとん屋の 物置。はりと 柱が むき出しの 小さな 客間
def plane(m, a, b, c, d, nu=2, nv=2, flip=False, **k):
    a, b, c, d = map(lambda p: np.array(p, float), (a, b, c, d)); u = np.linspace(0, 1, nu)[None, :, None]; v = np.linspace(0, 1, nv)[:, None, None]; P = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v; o = rng.random(2) * 4; w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); U = np.stack(np.broadcast_arrays(u[..., 0] * w + o[0], v[..., 0] * h + o[1]), -1); return grid(P, U, m, flip=flip, **k)
n = 26
for i in range(n):   # ゆか：古い 板（向きは 奥へ）
    a = RY0 + (RY1 - RY0) * i / n; b = a + (RY1 - RY0) / n; c = RX0 + rnd.uniform(.6, 2.6)
    for p, q in ((RX0, c), (c, RX1 + .02)): box('exwood', p + .001, a + .0012, -.05, q - .001, b - .0012, rnd.uniform(-.0015, .0005), bev=.0025, seg=1, grain=0, dens=1.5)
box('beam', RX1 - .02, OY0, -.03, RX1 + .175, OY1, .012, bev=.005)   # しきい
def wall(p, q, z0=0, z1=H, **k): plane('plaster', (*p, z0), (*q, z0), (*q, z1), (*p, z1), 10, 8, **k)
wall((RX0, RY1), (RX0, RY0), flip=True); wall((RX0, RY0), (RX1, RY0), flip=True); wall((RX1, RY1), (RX0, RY1), flip=True)
for a, b, z0, z1 in ((RY0, OY0, 0, H), (OY1, RY1, 0, H), (OY0, OY1, OH, H)): wall((RX1, a), (RX1, b), z0, z1, flip=True)
box('black', RX0 - .12, RY0 - .1, H + .10, -2.98, RY1 + .1, H + .16, bev=0, dens=.1); box('black', RX0 - .12, RY0 - .1, -.1, RX0 - .06, RY1 + .1, H + .1, bev=0, dens=.1); box('black', RX0, RY0 - .1, -.1, -2.98, RY0 - .04, H + .1, bev=0, dens=.1); box('black', RX0, RY1 + .04, -.1, -2.98, RY1 + .1, H + .1, bev=0, dens=.1)
for i in range(7): a = RX0 + (RX1 - RX0) * i / 7; box('ceil', a + .003, RY0, H, a + (RX1 - RX0) / 7 - .003, RY1, H + .03, bev=.003, grain=1, dens=.8)
def wains(axis, c, a, b, h=.98, s=1):
    n = int(abs(b - a) / .118); w = (b - a) / n
    for i in range(n):
        u, v = sorted((a + i * w, a + (i + 1) * w)); z = rnd.uniform(-.003, .003); t = .016 + rnd.uniform(0, .004)
        if axis == 'x': box('dwood', min(c, c + s * t), u + .0015, .06, max(c, c + s * t), v - .0015, h + z, bev=.003, grain=2)
        else: box('dwood', u + .0015, min(c, c + s * t), .06, v - .0015, max(c, c + s * t), h + z, bev=.003, grain=2)
    q = sorted((c, c + s * .034)); r = sorted((a, b))
    for z0, z1 in ((0, .10), (h - .01, h + .045)): box('beam', *((q[0], r[0], z0, q[1], r[1], z1) if axis == 'x' else (r[0], q[0], z0, r[1], q[1], z1)), bev=.005)
wains('x', RX0, RY0, RY1); wains('y', RY0, RX0, RX1); wains('y', RY1, RX0, RX1, s=-1); wains('x', RX1, RY0, OY0, s=-1); wains('x', RX1, OY1, RY1, s=-1)
# 柱と はり（むき出し）
for x in (RX0 + .055, RX1 - .055):
    for y in (RY0 + .055, RY1 - .055): box('beam', x - .055, y - .055, 0, x + .055, y + .055, H, bev=.007, wob=.002)
for y in (RY0 + .09, -2.42, RY1 - .09): box('beam', RX0, y - .07, H - .20, RX1, y + .07, H - .01, bev=.010, wob=.004, dens=1.1)
box('beam', RX0 + 1.4 - .06, RY0, H - .09, RX0 + 1.4 + .06, RY1, H - .005, bev=.008, wob=.003)
# 口の わく（店の 側まで 見える）：太い 柱 2本と まぐさ
for y, s in ((OY0, 1), (OY1, -1)): box('beam', RX1 - .035, min(y, y + s * .10), 0, -2.862, max(y, y + s * .10), OH + .02, bev=.009, wob=.002, dens=1.3)
box('beam', RX1 - .05, OY0 - .10, OH - .10, -2.850, OY1 + .10, OH + .12, bev=.010, wob=.003, dens=1.3)
# まる窓：しょうじの うしろが ほんのり 明るい
CY, CZ, R_ = -2.42, 1.56, .47; th = np.linspace(0, TAU, 65)
tube('beam', [(RX0 + .020, CY + math.cos(a) * R_, CZ + math.sin(a) * R_) for a in th], .034, 10, caps=False, dens=1.3)
grid(np.array([[(RX0 + .004, CY + math.cos(a) * r, CZ + math.sin(a) * r) for a in th] for r in (.001, R_)]), np.zeros((2, 65, 2)), 'winw', flip=True)
for d in (-.28, -.14, 0, .14, .28): h = math.sqrt(R_ ** 2 - d * d) - .01; box('dwood', RX0 + .008, CY + d - .006, CZ - h, RX0 + .022, CY + d + .006, CZ + h, bev=.0015, grain=2); box('dwood', RX0 + .008, CY - h, CZ + d - .006, RX0 + .0215, CY + h, CZ + d + .006, bev=.0015, grain=1)
# 厨房がわの 壁：1枚板の 棚に 酒びんと 茶器
for z in (1.42, 1.80):
    box('counter', -5.75, RY1 - .22, z - .032, -3.75, RY1 - .002, z, bev=.005, wob=.0015, dens=1.6)
    for x in (-5.45, -4.05): box('iron', x - .012, RY1 - .19, z - .044, x + .012, RY1 - .004, z - .032, bev=.002); box('iron', x - .012, RY1 - .016, z - .17, x + .012, RY1 - .004, z - .032, bev=.002)
def bottle(x, y, z, m, h=.30, r=.037): lathe(m, [(0, 0), (r * .96, 0), (r, .006), (r, h * .56), (r * .88, h * .64), (r * .42, h * .78), (r * .36, h * .95), (r * .42, h * .955), (r * .42, h * .98), (0, h * .98)], (x, y, z), 22); lathe('cream', [(r + .0008, h * .14), (r + .0008, h * .46)], (x, y, z), 22); lathe('tin', [(r * .44, h * .92), (r * .44, h * 1.0), (0, h * 1.005)], (x, y, z), 14)
x = -5.66; i = 0
while x < -4.35: bottle(x, RY1 - .11 + rnd.uniform(-.02, .02), 1.42, ('greenb', 'brownb', 'greenb', 'soyb', 'greenb', 'brownb')[i % 6], rnd.uniform(.27, .32), rnd.uniform(.034, .041)); x += rnd.uniform(.092, .125); i += 1
ph('tea_set_01', (-4.02, RY1 - .11, 1.42), .3, .62)
for j, x in enumerate((-5.6, -5.42, -5.24, -4.62, -4.44)): lathe(('porc', 'porcb', 'porcr', 'porcb', 'porc')[j], [(0, 0), (.030, 0), (.030, .010), (.048, .034), (.056, .062), (.054, .063), (.045, .034), (0, .014)], (x, RY1 - .11, 1.80), 30)
for j, x in enumerate((-4.98, -4.86)): lathe('porc', [(0, 0), (.034, 0), (.044, .03), (.042, .075), (.018, .115), (.015, .135), (.021, .155), (.018, .155), (.011, .135), (0, .13)], (x, RY1 - .11 + j * .02, 1.80), 28)
bottle(-4.10, RY1 - .11, 1.80, 'greenb', .36, .05); bottle(-3.96, RY1 - .11, 1.80, 'brownb', .33, .045)
# 通りがわの 壁：ポスター・色紙・上着かけ
sheet('poster1', .40, .565, (-5.55, RY0 + .012, 1.52), math.pi, curl=.010); sheet('poster0', .44, .62, (-4.45, RY0 + .013, 1.54), math.pi, curl=.012); sheet('shikishi0', .24, .27, (-5.05, RY0 + .012, 1.66), math.pi, curl=.002, ry=.03); sheet('shikishi1', .24, .27, (-5.02, RY0 + .012, 1.33), math.pi, curl=.002, ry=-.03)
box('dwood', -4.05, RY0, 1.62, -3.25, RY0 + .022, 1.70, bev=.004, grain=0)
for x in np.linspace(-3.95, -3.35, 5): tube('iron', curve([(x, RY0 + .02, 1.66), (x, RY0 + .055, 1.645), (x, RY0 + .075, 1.665), (x, RY0 + .078, 1.69)], 10), .0055, 8)
ph('potted_plant_01', (RX1 - .32, RY1 - .33, 0), 1.2, .9)
# 灯り：卓ごとに 1つ 低く つるす。まるい 紙の 灯りではなく、店と 同じ ほうろうの 笠（ひと回り 大きい）
for y in TBL:
    with at((TX, y, 1.80), 0):
        tube('black', [(0, 0, .19), (0, 0, H - 1.80)], .0035, 6); lathe('enam', [(.200, 0), (.204, .002), (.200, .012), (.168, .055), (.105, .100), (.050, .128), (.038, .165), (.022, .185), (0, .188)], (0, 0, 0), 56); lathe('enamw', [(.199, .001), (.165, .053), (.102, .097), (.045, .123), (0, .126)], (0, 0, 0), 56, flip=True); lathe('bulb', [(0, .010), (.020, .016), (.030, .036), (.027, .062), (.014, .090)], (0, 0, 0), 24)
        light('SPOT', (0, 0, -.004), 120, (1, .62, .32), .03, ang=2.62, blend=.55)
light('POINT', (RX0 + .30, CY, CZ), 9, (1, .66, .36), .25)   # まる窓の にじみ
light('SPOT', (-3.45, -2.42, 2.34), 26, (1, .68, .40), .05, ang=2.4, blend=.8)   # 口の 足もと
