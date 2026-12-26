# 夜鳴き軒：店と 夜の商店街。 S=作業場所 python shop.py → shop.blend・lights.json
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
# ---------------- 材質 ----------------
GR = (.085, .052, .024)   # 油やけの色
mat('floor', tex='concrete_floor_worn_001', sc=2.2, tint=(.62, .56, .50), ro=(.62, 0), dirt=.8, dc=(.035, .028, .022), ns=.8)
mat('kfloor', tex='dirty_tiles', sc=1.9, tint=(.95, .80, .72), ro=(.55, .05), dirt=.7, dc=(.03, .022, .018))
mat('plaster', tex='plastered_wall_02', sc=2.4, tint=(.93, .80, .60), ro=(1, 0), dirt=.75, dc=(.22, .13, .055), ns=1.3)
mat('ceil', tex='plywood', sc=1.83, tint=(.62, .47, .34), ro=(.9, .05), dirt=.6, dc=GR, gr='u')
mat('tile', tex='long_white_tiles', sc=1.15, tint=(.96, .90, .78), ro=(.45, .02), dirt=1., dc=(.21, .125, .05), ns=1.)
mat('dwood', tex='fine_grained_wood', sc=1.0, tint=(1.25, 1.0, .82), ro=(.85, .02), dirt=.5, wear=.55, wc=(.30, .19, .11), gr='v')
mat('beam', tex='fine_grained_wood', sc=1.3, tint=(.80, .62, .50), ro=(.9, .04), dirt=.5, wear=.35, wc=(.22, .14, .08), gr='v')
mat('counter', tex='wood_table_worn', sc=1.25, tint=(1.18, .98, .82), ro=(.62, .02), dirt=.3, wear=.6, wc=(.50, .33, .19), gr='u', ns=.9)
mat('ctop', ct='ctop', ro=(1, 0), dirt=.12, dc=(.05, .03, .015), ns=1., wear=.5, wc=(.42, .27, .15)); mat('cledge', ct='cledge', ro=(1, 0), dirt=.12, dc=(.05, .03, .015), ns=1., wear=.5, wc=(.42, .27, .15)); mat('board', tex='kitchen_wood', sc=1.0, tint=(.72, .62, .50), ro=(.9, .05), dirt=.45, wear=.3, wc=(.5, .4, .28), gr='v')
mat('lwood', tex='oak_veneer_01', sc=1.1, tint=(.90, .74, .56), ro=(.8, .08), dirt=.6, wear=.4, wc=(.62, .46, .30), gr='v')
mat('steel', ct='steel', sc=1.0, tint=(1, 1, 1), ro=(1, .02), me=1, dirt=.10, dc=(.20, .15, .10), wear=0)
mat('steeld', ct='steel', sc=.8, tint=(.55, .52, .48), ro=(1, .14), me=1, dirt=.6, dc=(.08, .05, .03))
mat('iron', tint=(.035, .033, .032), ro=(1, .52), me=.6, dirt=.7, dc=(.10, .055, .03), wear=.4, wc=(.20, .17, .14))
mat('chrome', tint=(.62, .60, .57), ro=(1, .16), me=1, dirt=.35, dc=(.12, .08, .05))
mat('vinyl', tex='fabric_leather_02', sc=.55, tint=(.78, .085, .06), ro=(.55, .08), dirt=.5, dc=(.06, .02, .015), wear=.5, wc=(.45, .20, .15))
mat('enam', tint=(.045, .10, .075), ro=(1, .22), dirt=.5, dc=(.10, .065, .035), wear=.5, wc=(.05, .035, .03))
mat('enamw', tint=(.80, .74, .62), ro=(1, .30), dirt=.4, dc=GR)
mat('bulb', tint=(1, .8, .5), em=60, emc=(1, .60, .28), dirt=0)
mat('tubeL', tint=(1, .95, .85), em=9, emc=(1, .86, .66), dirt=0)
mat('white', tint=(.72, .70, .65), ro=(1, .42), dirt=.6, dc=(.16, .11, .06))
mat('black', tint=(.020, .020, .021), ro=(1, .42), dirt=.4)
mat('rubber', tint=(.03, .03, .032), ro=(1, .8), dirt=.4)
mat('cream', tint=(.62, .58, .48), ro=(1, .38), dirt=.7, dc=(.16, .10, .05))
mat('glass', tint=(.95, .98, 1), ro=(0, .02), alpha=2, dirt=0); mat('frost', tint=(.85, .9, .95), ro=(0, .45), alpha=2, dirt=0)
mat('porc', tint=(.78, .74, .66), ro=(1, .12), dirt=.15, coat=.4); mat('porcr', tint=(.42, .035, .025), ro=(1, .14), dirt=.15, coat=.4); mat('porcb', tint=(.030, .055, .14), ro=(1, .14), dirt=.15, coat=.4)
mat('asphalt', tex='worn_asphalt', sc=2.6, tint=(.42, .44, .50), ro=(.36, -.06), dirt=.5, dc=(.012, .012, .014), ns=1.); mat('pave', tex='concrete_pavement', sc=1.9, tint=(.55, .56, .60), ro=(.6, 0), dirt=.6, dc=(.02, .02, .02))
mat('mortar', tex='concrete_wall_008', sc=2.6, tint=(.72, .70, .70), dirt=.8, dc=(.05, .045, .04)); mat('siding', tex='exterior_wall_cladding', sc=2.1, tint=(.85, .85, .85), dirt=.8, dc=(.05, .045, .04)); mat('stile', tex='rectangular_facade_tiles', sc=2.0, tint=(.9, .62, .5), dirt=.7, dc=(.04, .035, .03)); mat('exwood', tex='wood_plank_wall', sc=2.0, tint=(1, .92, .85), dirt=.6, gr='u')
mat('shut0', tex='painted_metal_shutter', sc=1.7, tint=(.80, .84, .90), ro=(.8, 0), dirt=.8, dc=(.06, .045, .035)); mat('shut1', tex='worn_shutter', sc=1.9, tint=(1.3, 1.25, 1.2), dirt=.7); mat('shut2', tex='rusted_shutter', sc=2.0, tint=(1, 1, 1), dirt=.5); mat('zinc', tex='corrugated_iron_02', sc=1.6, tint=(.8, .8, .82), dirt=.7)
mat('winw', tint=(1, .8, .55), em=1.1, emc=(1, .62, .30), dirt=0); mat('winb', tint=(.02, .03, .05), ro=(0, .08), dirt=.2); mat('glob', tint=(1, 1, 1), em=9, emc=(.62, .80, 1.), dirt=0); mat('neon', tint=(1, .3, .5), em=14, emc=(1, .12, .30), dirt=0); mat('neong', tint=(.3, 1, .7), em=9, emc=(.10, 1, .55), dirt=0)
for i in range(8): mat(f'sign{i}', ct=f'sign{i}', ro=(1, .45), dirt=.4)
for n in ('kanban', 'poster0', 'poster1', 'poster2', 'shikishi0', 'shikishi1', 'shikishi2', 'kyoka', 'koshou', 'banner'): mat(n, ct=n, ro=(1, .7 if n[0] in 'pks' else .5), dirt=.35, dc=GR)
mat('kenbaiki', ct='kenbaiki', ro=(1, .32), dirt=.3, em=2.2); mat('vend', ct='vend', ro=(1, .25), dirt=.2, em=1.1)
HD, KB = 1.70, .80   # 客席と 厨房の 奥行きを のばした分（ゲーム側は web/geo.js の HD・KB と 同じ）
X0, X1, Y0, Y1, H = -2.9, 2.9, -3.30 - HD, 2.30 + KB, 2.72
# ---------------- 床・壁・天井 ----------------
def plane(m, a, b, c, d, nu=2, nv=2, **k):   # 4すみ（m単位の座標が そのまま絵の座標）
    a, b, c, d = map(lambda p: np.array(p, float), (a, b, c, d)); u = np.linspace(0, 1, nu)[None, :, None]; v = np.linspace(0, 1, nv)[:, None, None]; P = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v; o = rng.random(2) * 4; W = np.linalg.norm(b - a); Hh = np.linalg.norm(d - a); return grid(P, np.stack(np.broadcast_arrays(u[..., 0] * W + o[0], v[..., 0] * Hh + o[1]), -1), m, **k)
plane('floor', (X0, Y0, 0), (X1, Y0, 0), (X1, .12, 0), (X0, .12, 0), 24, 18, dens=1.5); plane('kfloor', (X0, .12, 0), (X1, .12, 0), (X1, Y1, 0), (X0, Y1, 0), 24, 11, dens=1.1)
plane('plaster', (X0, .0, 0), (X0, Y0, 0), (X0, Y0, H), (X0, .0, H), flip=True); plane('plaster', (X1, Y0, 0), (X1, 0, 0), (X1, 0, H), (X1, Y0, H), flip=True); plane('tile', (X0, Y1, 0), (X0, 0, 0), (X0, 0, H), (X0, Y1, H), flip=True); plane('tile', (X1, 0, 0), (X1, Y1, 0), (X1, Y1, H), (X1, 0, H), flip=True); plane('tile', (X1, Y1, 0), (X0, Y1, 0), (X0, Y1, H), (X1, Y1, H), flip=True)
for i in range(6):   # 天井：合板と はり
    a = X0 + (X1 - X0) * i / 6; b = a + (X1 - X0) / 6; box('ceil', a + .004, Y0, H + rnd.uniform(0, .006), b - .004, Y1, H + .03, bev=.003, grain=1, dens=.6)
box('black', X0 - .3, Y0 - .13, H + .035, X1 + .3, Y1 + .3, H + .06, bev=0, dens=.1); [box('beam', x - .03, Y0, H - .03, x + .03, Y1, H + .03, bev=.004, dens=.5) for x in (X0 + .02, X1 - .02)]; [box('beam', X0, y - .03, H - .03, X1, y + .03, H + .03, bev=.004, dens=.5) for y in (Y0 + .02, Y1 - .02)]
for y in (-3.55, -2.40, -1.2, .06, 1.45): box('beam', X0, y - .055, H - .14, X1, y + .055, H + .01, bev=.008, wob=.0025, dens=.8)
for x in (X0 + .05, X1 - .05): box('beam', x - .05, -.05, 0, x + .05, .06, H, bev=.007, wob=.002)
# 腰板
def wains(axis, c, a, b, h=.98, s=1):
    n = int(abs(b - a) / .118); w = (b - a) / n
    for i in range(n):
        u, v = sorted((a + i * w, a + (i + 1) * w)); z = rnd.uniform(-.003, .003); t = .016 + rnd.uniform(0, .004)
        if axis == 'x': box('dwood', *sorted((c, c + s * t))[:1], u + .0015, .06, sorted((c, c + s * t))[1], v - .0015, h + z, bev=.003, grain=2)
        else: box('dwood', u + .0015, min(c, c + s * t), .06, v - .0015, max(c, c + s * t), h + z, bev=.003, grain=2)
    q = sorted((c, c + s * .034)); r = sorted((a, b))
    for z0, z1 in ((0, .10), (h - .01, h + .045)):
        box('beam', *((q[0], r[0], z0, q[1], r[1], z1) if axis == 'x' else (r[0], q[0], z0, r[1], q[1], z1)), bev=.005)
wains('x', X0, Y0, -.05); wains('x', X1, Y0, -.05, s=-1)
# 前の壁：引き戸（x .3〜2.1）と 窓（x −2.5〜−.25）
DX0, DX1, WX0, WX1, WZ0, WZ1 = .30, 2.10, -2.50, -.25, .92, 2.02; FY = Y0
for a, b, z0, z1 in ((X0, WX0, 0, H), (WX1, DX0, 0, H), (DX1, X1, 0, H), (WX0, WX1, 0, WZ0), (WX0, WX1, WZ1, H), (DX0, DX1, 2.42, H)):
    plane('plaster', (b, FY, z0), (a, FY, z0), (a, FY, z1), (b, FY, z1)); plane('mortar', (a, FY - .12, z0), (b, FY - .12, z0), (b, FY - .12, z1), (a, FY - .12, z1), g='st')
wains('y', FY, X0, WX0 - .06, s=1); wains('y', FY, WX1 + .06, DX0 - .06, s=1); wains('y', FY, DX1 + .06, X1, s=1); wains('y', FY, WX0 - .06, WX1 + .06, h=WZ0 - .05, s=1)
def frame(x0, x1, z0, z1, t=.06, y0=FY - .14, y1=FY + .035):
    box('beam', x0 - t, y0, z0, x0, y1, z1 + t, bev=.005); box('beam', x1, y0, z0, x1 + t, y1, z1 + t, bev=.005); box('beam', x0 - t, y0, z1, x1 + t, y1, z1 + t, bev=.005)
frame(DX0, DX1, 0, 2.05); frame(DX0, DX1, 2.12, 2.42); frame(WX0, WX1, WZ0, WZ1); box('beam', WX0 - .10, FY - .17, WZ0 - .05, WX1 + .10, FY + .07, WZ0, bev=.007, wob=.0015); box('beam', DX0, FY - .13, -.012, DX1, FY + .02, .012, bev=.004)
def lattice(x0, x1, z0, z1, y, nx, nz, w=.018, st=.05, panel=0):   # 格子の戸
    box('dwood', x0, y - .015, z0, x0 + st, y + .015, z1, grain=2); box('dwood', x1 - st, y - .015, z0, x1, y + .015, z1, grain=2); box('dwood', x0, y - .0149, z1 - st, x1, y + .0149, z1, grain=0); box('dwood', x0, y - .0149, z0, x1, y + .0149, z0 + st * 1.4 + panel, grain=0)
    for i in range(1, nx): x = x0 + st + (x1 - x0 - 2 * st) * i / nx; box('dwood', x - w / 2, y - .011, z0 + st, x + w / 2, y + .011, z1 - st, bev=.002, grain=2)
    for i in range(1, nz): z = z0 + st * 1.4 + panel + (z1 - z0 - st * 2.4 - panel) * i / nz; box('dwood', x0 + st, y - .010, z - w / 2, x1 - st, y + .010, z + w / 2, bev=.002, grain=0)
    plane('glass', (x1 - st, y + .001, z0 + st), (x0 + st, y + .001, z0 + st), (x0 + st, y + .001, z1 - st), (x1 - st, y + .001, z1 - st), g='gl')
lattice(DX0, DX0 + .93, .012, 2.05, FY - .085, 4, 5, panel=.42)   # 左の戸（動かない）。右の戸は ゲームで動く
door0 = len(OBJ); lattice(DX1 - .93, DX1, .012, 2.05, FY - .045, 4, 5, panel=.42); DOOR = OBJ[door0:]
for o in DOOR: o['g'] = 'door' if o['g'] != 'gl' else 'doorgl'
lattice(DX0, DX1, 2.12, 2.42, FY - .06, 9, 1); m_ = (WX0 + WX1) / 2; lattice(WX0, m_ + .025, WZ0, WZ1, FY - .085, 3, 3); lattice(m_ - .025, WX1, WZ0, WZ1, FY - .045, 3, 3)
# ---------------- カウンター ----------------
def slab(m, o, x0, y0, W, D_):   # 上から見た 1枚の絵を はる。横の面は ふちの色を のばす
    me = o.data; me.materials.clear(); me.materials.append(build_mat(m)); o['mat'] = m; u = me.uv_layers['UVMap'].data
    for f in me.polygons:
        for li in f.loop_indices: v = me.vertices[me.loops[li].vertex_index].co; dn = max(v.co.z if hasattr(v, 'co') else v.z for v in [v]); z = max(p.co.z for p in me.vertices[:1]); u[li].uv = ((v.x - x0) / W, min(max((v.y - y0 + (0 if abs(f.normal.z) > .5 else (v.z - ZT[m]) * (1 if f.normal.y < 0 else -1) * -1 * (1 if f.normal.y < 0 else 1))) / D_, .004), .996))
ZT = dict(ctop=1.0, cledge=1.087)
CX0, CX1 = -2.2, X1; slab('ctop', box('counter', CX0, -.66, .945, CX1, -.115, 1.0, bev=.009, seg=3, wob=.0018, dens=2.2), CX0, -.66, 5.12, .5625); box('beam', CX0 + .02, -.60, .90, CX1, -.18, .946, bev=.004)
n = 44
for i in range(n): a = CX0 + .02 + (CX1 - CX0 - .02) * i / n; box('dwood', a + .001, -.405 - rnd.uniform(0, .003), .05, a + (CX1 - CX0 - .02) / n - .001, -.385, .91, bev=.003, grain=2)
box('beam', CX0 + .02, -.43, 0, CX1, -.38, .09, bev=.004); tube('chrome', [(CX0 + .1, -.56, .205), (0, -.562, .203), (CX1 - .02, -.56, .205)], .019, 12)
for x in np.linspace(CX0 + .25, CX1 - .2, 6): tube('chrome', curve([(x, -.56, .205), (x, -.50, .195), (x, -.41, .20)], 8), .011, 8); lathe('chrome', [(0, 0), (.026, 0), (.026, .006), (.012, .012)], (x, -.408, .2), 12)
box('dwood', CX0, -.135, 1.0, CX1, -.105, 1.055, bev=.003); slab('cledge', box('counter', CX0 - .01, -.155, 1.055, CX1, .105, 1.087, bev=.007, seg=3, wob=.0015, dens=2.), CX0 - .01, -.155, 5.12, .2625); box('beam', CX0 - .02, -.62, 0, CX0 + .035, .60, .95, bev=.006, grain=2)
# 作業台（ステンレス）
box('steel', CX0 + .036, .105, .82, CX1, .635, .862, bev=.006, seg=3, dens=1.9); box('steel', CX0 + .036, .105, .862, CX1, .117, 1.055, bev=.002); box('steeld', CX0 + .04, .13, .10, CX1, .60, .82, bev=.004, dens=.7)
for i in range(6):   # 下の戸
    a = CX0 + .06 + i * .84; b = min(a + .82, CX1 - .01); box('steel', a, .600, .13, b, .622, .79, bev=.006, dens=.8); tube('chrome', curve([((a + b) / 2 - .09, .622, .72), ((a + b) / 2 - .088, .65, .72), ((a + b) / 2 + .088, .65, .72), ((a + b) / 2 + .09, .622, .72)], 14), .006, 8)
box('steel', .60, .135, .862, 1.98, .585, .90, bev=.004)   # 具材入れの 台
PAN = []
def pan(x, y, w, d, z=.905, dp=.075):   # 角の丸い 深い入れもの
    def ring(ww, dd, r, z, n=6):
        q = [];
        for cx, cy, a0 in ((ww / 2 - r, dd / 2 - r, 0), (-ww / 2 + r, dd / 2 - r, .25), (-ww / 2 + r, -dd / 2 + r, .5), (ww / 2 - r, -dd / 2 + r, .75)):
            for i in range(n): a = (a0 + .25 * i / (n - 1)) * TAU; q.append((x + cx + r * math.cos(a), y + cy + r * math.sin(a), z))
        return q + q[:1]
    R = [ring(w, d, .022, z - .004), ring(w, d, .022, z), ring(w - .004, d - .004, .022, z + .002), ring(w - .022, d - .022, .018, z + .001), ring(w - .026, d - .026, .018, z - .008), ring(w - .036, d - .036, .022, z - dp + .012), ring(w - .056, d - .056, .015, z - dp), ring(w * .02, d * .02, .0001, z - dp)]; P = np.array(R); U = np.stack([P[..., 0] + P[..., 2], P[..., 1] + P[..., 2] * .5], -1); PAN.append((x, y, w, d, z - dp)); return fin(grid(P, U, 'steel'), .8)
for r in range(2):
    for c in range(5): pan(.745 + c * .272 + rnd.uniform(-.003, .003), .255 + r * .215, .258, .205)
for i in range(4): x = -1.62 + i * .19; lathe('steel', [(0, .0), (.066, .0), (.072, .006), (.073, .150), (.077, .154), (.076, .157), (.070, .156), (.069, .150), (.067, .010), (0, .008)], (x, .235, .862), 36, g=('up_jar', 'up_miso', 'up_shio', 'up_tonkotsu')[i])   # たれの つぼ
box('board', -.86, .205, .862, .52, .595, .872, bev=.004, dens=1.6)   # どんぶりを ならべる 板（ふきんの下敷き）
# ---------------- 奥の台：流し・ゆで麺機・寸胴 ----------------
BY = 1.62; at.st.append(Matrix.Translation((0, KB, 0))); Y1 -= KB   # 奥の台は まるごと KB だけ 後ろへ
# 冷蔵庫
with at((-2.47, 1.92, 0)):
    box('steel', -.40, -.33, .10, .40, .37, 1.90, bev=.008, dens=.9); box('steeld', -.38, -.30, 0, .38, .35, .10, bev=.003)
    for z0, z1 in ((.12, .98), (1.0, 1.88)):
        box('steel', -.395, -.372, z0, -.004, -.332, z1, bev=.010, seg=3); box('steel', .004, -.372, z0, .395, -.332, z1, bev=.010, seg=3)
        for s in (-1, 1): z = (z0 + z1) / 2; tube('chrome', curve([(s * .055, -.372, z - .13), (s * .055, -.412, z - .115), (s * .055, -.412, z + .115), (s * .055, -.372, z + .13)], 14), .009, 10)
    box('black', .10, -.374, 1.80, .30, -.370, 1.85, bev=.001)
# 流し
with at((-1.63, 1.96, 0)):
    box('steel', -.36, -.34, .10, .36, .32, .60, bev=.004, dens=.7)
    for a in ((-.36, -.34, .58, .36, -.30, .84), (-.36, .24, .58, .36, .33, .84), (-.36, -.30, .58, -.32, .24, .84), (.32, -.30, .58, .36, .24, .84)): box('steel', *a, bev=.004)
    box('steel', -.33, -.31, .600, .33, .25, .612, bev=.002); box('steel', -.36, .315, .84, .36, .335, 1.12, bev=.003); lathe('chrome', [(0, 0), (.028, 0), (.028, .003), (.010, .004), (0, .001)], (0, -.02, .612), 20)
    tube('chrome', curve([(.0, .285, .84), (.0, .285, 1.08), (.0, .25, 1.17), (.0, .13, 1.19), (.0, .06, 1.13)], 26), .0125, 12); lathe('chrome', [(0, 0), (.03, 0), (.03, .05), (.012, .06)], (0, .285, .84), 18)
    for s in (-1, 1): tube('chrome', [(s * .02, .285, .87), (s * .08, .27, .885)], .008, 8); lathe('chrome', [(0, 0), (.016, .003), (.02, .018), (0, .022)], (s * .088, .268, .876), 12)
# ゆで麺機（6穴）
BX = -.72
with at((BX, 1.97, 0)):
    box('steel', -.47, -.35, .10, .47, .33, .56, bev=.005, dens=.9); box('steeld', -.45, -.33, 0, .45, .31, .10, bev=.003); box('steel', -.47, -.35, .56, .47, -.315, .80, bev=.004); box('steel', -.47, .27, .56, .47, .33, .80, bev=.004); box('steel', -.47, -.315, .56, -.435, .27, .80, bev=.004); box('steel', .435, -.315, .56, .47, .27, .80, bev=.004); box('steeld', -.436, -.316, .565, .436, .271, .575, bev=0); box('steel', -.47, .325, .80, .47, .335, 1.15, bev=.002)
    # 穴あきの 上板
    import bmesh as _b; bm = _b.new(); _b.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * .94, v.co.y * .68, v.co.z * .012))
    me = bpy.data.meshes.new('top'); bm.to_mesh(me); o = bpy.data.objects.new('top', me); sc.collection.objects.link(o)
    for i in range(3):
        for j in range(2):
            bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.074, depth=.1, location=(-.285 + i * .285, -.145 + j * .24, 0)); c = bpy.context.object; md = o.modifiers.new('b', 'BOOLEAN'); md.object = c; md.operation = 'DIFFERENCE'; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(c)
            lathe('steel', [(.0735, -.012), (.0735, .004), (.0765, .007), (.0795, .004), (.0795, -.004)], (-.285 + i * .285, -.145 + j * .24, .806), 48)
    me = o.data; me.uv_layers.new(name='UVMap'); me.materials.clear(); me.materials.append(build_mat('steel')); boxuv(o, 'steel', 0); me.transform(Matrix.Translation((0, -.01, .800))); o.matrix_world = at.st[-1]; o['mat'] = 'steel'; o['g'] = 'in'; o['dens'] = 1.6; fin(o); OBJ.append(o)
    for i in range(3): lathe('black', [(0, 0), (.022, 0), (.020, .018), (.012, .022), (0, .022)], (0, 0, 0), 20).matrix_world = at.st[-1] @ Matrix.Translation((-.285 + i * .285, -.35, .68)) @ Euler((math.pi / 2, 0, 0)).to_matrix().to_4x4()
    tube('chrome', curve([(.40, .30, .80), (.40, .30, .98), (.38, .24, 1.03), (.34, .12, 1.0)], 16), .010, 10)
# 寸胴と 低いガス台
PX = (.22, .86, 1.48); PR = .225
box('steeld', -.16, BY + .02, .10, 1.74, 2.27, .16, bev=.004)
for i, px in enumerate(PX):
    with at((px, 1.93, 0), g=('up_pot0', 'up_tonkotsu', 'in')[i] if i < 2 else 'in'):
        CUR['g'] = 'in'
        for sx in (-1, 1):
            for sy in (-1, 1): box('iron', sx * .27 - .016, sy * .27 - .016, 0, sx * .27 + .016, sy * .27 + .016, .335, bev=.003)
        for s in (-1, 1): box('iron', -.285, s * .27 - .018, .30, .285, s * .27 + .018, .345, bev=.004); box('iron', s * .27 - .018, -.285, .30, s * .27 + .018, .285, .345, bev=.004)
        for a in range(8): t = a / 8 * TAU; tube('iron', [(math.cos(t) * .10, math.sin(t) * .10, .335), (math.cos(t) * .26, math.sin(t) * .26, .345)], .009, 6)
        lathe('iron', [(.05, .20), (.105, .20), (.115, .215), (.105, .235), (.08, .24), (.05, .225)], (0, 0, 0), 28); lathe('chrome', [(0, 0), (.02, 0), (.018, .02), (0, .022)], (0, 0, 0), 16).matrix_world = at.st[-1] @ Matrix.Translation((0, -.29, .322)) @ Euler((math.pi / 2, 0, 0)).to_matrix().to_4x4()
        if i < 2:
            CUR['g'] = ('up_pot0', 'up_tonkotsu')[i]; h = .46; r = PR; lathe('steel', [(0, 0), (r - .02, 0), (r - .004, .006), (r, .02), (r + .001, .15), (r - .001, .30), (r, h - .012), (r + .006, h - .004), (r + .006, h + .002), (r - .001, h + .004), (r - .004, h - .004), (r - .0045, h - .02), (r - .0045, .16)], (0, 0, .352), 64, wob=.0022, dens=1.5)
            lathe('steeld', [(r - .0045, .16), (r - .006, .03), (r - .03, .012), (0, .01)], (0, 0, .352), 48)
            for s in (-1, 1): tube('steel', curve([(s * (r), -.075, .352 + h - .09), (s * (r + .034), -.072, .352 + h - .085), (s * (r + .040), 0, .352 + h - .082), (s * (r + .034), .072, .352 + h - .085), (s * r, .075, .352 + h - .09)], 18), .0075, 8)
tube('chrome', [(-.18, 2.24, .52), (1.72, 2.24, .52)], .014, 10); tube('chrome', curve([(.54, 2.24, .52), (.54, 2.20, .85), (.54, 2.18, 1.1), (.54, 2.10, 1.18), (.54, 1.98, 1.16), (.54, 1.94, 1.10)], 24), .013, 12)
box('steel', -1.24, 2.275, .80, 1.76, 2.29, 1.62, bev=.002, dens=1.2)   # 奥の ステンレス板
for x in (-.25, .52, 1.25): box('steel', x - .012, 2.268, .80, x + .012, 2.276, 1.62, bev=.002)
# 棚と かけてある道具
box('steel', -1.20, 2.02, 1.645, 1.70, 2.285, 1.668, bev=.004); tube('chrome', [(-1.18, 2.03, 1.60), (1.68, 2.03, 1.60)], .008, 8)
for x in (-1.1, .3, 1.6): box('steel', x - .012, 2.04, 1.56, x + .012, 2.285, 1.645, bev=.002)
def ladle(x, y, z, L=.30, r=.045, rz=0, m='steel'):
    with at((x, y, z), rz, rx=rnd.uniform(-.05, .05)):
        tube(m, curve([(0, .010, .018), (0, 0, 0), (0, -.004, -.03), (0, 0, -L)], 16), .0042, 8, rad=[.0035] * 4 + [.0045] * 12); lathe(m, [(0, -r * .72), (r * .55, -r * .62), (r * .92, -r * .25), (r, 0), (r - .002, .0015), (r * .90, -r * .25), (r * .53, -r * .58), (0, -r * .68)], (0, -r * .9, -L - .005), 28)
for i, (x, L, r) in enumerate(((-.05, .30, .05), (.08, .27, .042), (.42, .30, .055), (.58, .24, .035), (1.05, .28, .045), (1.2, .26, .05))): ladle(x, 2.022, 1.60, L, r)
def strainer(x, y, z):
    with at((x, y, z)): tube('steel', [(0, 0, .02), (0, 0, -.18)], .004, 8); [lathe('steel', [(q, -.012 - (.075 - q) * .25), (q + .0018, -.012 - (.075 - q) * .25 + .002), (q + .0018, -.012 - (.075 - q) * .25)], (0, -.0, -.25), 32).__setitem__('g', 'in') for q in (.02, .04, .058, .074)]
strainer(.78, 2.022, 1.60)
# どんぶりの形（ゲームの どんぶりと 同じ）
BOWL = [(0, .012), (.030, .012), (.032, .000), (.036, .000), (.038, .014), (.060, .024), (.082, .045), (.0955, .070), (.1005, .083), (.1022, .0845), (.1005, .0855), (.0985, .083), (.093, .069), (.079, .046), (.057, .028), (.030, .0195), (0, .0185)]
for i in range(4): mat(f'bowl{i}', ct=f'bowl{i}', ro=(1, 0), dirt=.25, dc=(.20, .14, .08), coat=.35)
def bowls(x, y, z, n, m='porc', st=.021):
    for i in range(n): lathe(m, BOWL, (x + rnd.uniform(-.004, .004), y + rnd.uniform(-.004, .004), z + i * st), 40, dens=.5, uv01=True)
for q, (x, n, m) in enumerate(((-1.0, 7, 'bowl1'), (-.74, 6, 'bowl1'), (-.48, 8, 'bowl0'), (.25, 6, 'bowl0'), (.52, 7, 'bowl2'), (.80, 5, 'bowl3'))):
    with at(g=f'up_bw{q}'): bowls(x, 2.15, 1.668, n, m)
def bottle(x, y, z, h=.27, r=.036, m='black', cap='porcr'): lathe(m, [(0, 0), (r * .95, 0), (r, .006), (r, h * .60), (r * .88, h * .70), (r * .42, h * .84), (r * .40, h * .94)], (x, y, z), 24); lathe(cap, [(r * .44, h * .93), (r * .46, h * .94), (r * .46, h), (r * .40, h * 1.01), (0, h * 1.01)], (x, y, z), 20)
mat('soyb', tint=(.045, .012, .005), ro=(1, .08), dirt=.1, coat=.5); mat('oilb', tint=(.55, .32, .05), ro=(1, .10), dirt=.1, coat=.5); mat('greenb', tint=(.02, .08, .03), ro=(1, .07), dirt=.1, coat=.5); mat('brownb', tint=(.09, .032, .010), ro=(1, .07), dirt=.1, coat=.5)
for i, (m, h, r) in enumerate((('soyb', .29, .04), ('soyb', .29, .04), ('oilb', .26, .038), ('greenb', .30, .037), ('soyb', .22, .033))): bottle(1.06 + i * .105 + rnd.uniform(-.01, .01), 2.16 + rnd.uniform(-.03, .03), 1.668, h, r, m, ('porcr', 'porcb', 'white')[i % 3])
# 換気フード
fz0, fz1 = 2.02, 2.50
P = np.array([[(-1.30, 1.42, fz0), (1.80, 1.42, fz0)], [(-1.30, 1.42, fz0 + .09), (1.80, 1.42, fz0 + .09)], [(-1.05, 1.86, fz1), (1.55, 1.86, fz1)]]); U = np.stack([P[..., 0], P[..., 2] * 1.4], -1); grid(P, U, 'steel', dens=1.1)
for x, s in ((-1.30, 1), (1.80, -1)): V = [(x, 1.42, fz0), (x, 2.29, fz0), (x, 2.29, fz1), (x + s * .25, 1.86, fz1), (x, 1.42, fz0 + .09)]; add('side', V, [(0, 1, 2, 3, 4) if s < 0 else (4, 3, 2, 1, 0)], 'steel', [[(v[1], v[2]) for v in (V if s < 0 else V[::-1])]], smooth=False)
box('steel', -1.31, 1.41, fz0 - .022, 1.81, 1.44, fz0 + .004, bev=.004); plane('steeld', (-1.30, 1.44, fz0 + .30), (1.80, 1.44, fz0 + .30), (1.80, 2.28, fz0 + .30), (-1.30, 2.28, fz0 + .30), dens=.4)
for i in range(5): box('steeld', -1.18 + i * .60, 1.60, fz0 + .12, -.64 + i * .60, 2.10, fz0 + .135, bev=.003)
for x in (-.95, .25): box('white', x, 1.50, fz0 + .055, x + 1.0, 1.58, fz0 + .09, bev=.006); tube('tubeL', [(x + .04, 1.54, fz0 + .035), (x + .96, 1.54, fz0 + .035)], .013, 12)
box('steel', -.05, 1.90, fz1, .55, 2.29, H, bev=.003)
# 右奥：粉と 麺箱・炊飯器
box('steel', 1.86, 1.68, .82, X1, Y1 - .01, .86, bev=.005); box('steeld', 1.88, 1.72, .30, X1, Y1 - .02, .33, bev=.003)
for x in (1.89, 2.86): [box('steel', x - .017, y - .017, 0, x + .017, y + .017, .82, bev=.003) for y in (1.72, 2.25)]
for j, (x, y, n) in enumerate(((2.16, 1.98, 2),)):
    for i in range(n):   # 麺箱
        with at((x + rnd.uniform(-.008, .008), y, .86 + i * .105), rnd.uniform(-.02, .02)): box('lwood', -.27, -.20, 0, .27, .20, .010, bev=.002); box('lwood', -.27, -.20, .01, .27, -.186, .10, bev=.003); box('lwood', -.27, .186, .01, .27, .20, .10, bev=.003); box('lwood', -.27, -.186, .01, -.256, .186, .10, bev=.003); box('lwood', .256, -.186, .01, .27, .186, .10, bev=.003)
RC0 = len(OBJ); lathe('steel', [(0, 0), (.15, 0), (.165, .01), (.17, .20), (.175, .215), (.16, .235), (.10, .262), (0, .268)], (2.68, 1.98, .86), 44); lathe('black', [(0, 0), (.02, 0), (.026, .02), (.014, .03), (0, .03)], (2.68, 1.98, 1.127), 20); box('white', 2.60, 1.795, .90, 2.76, 1.815, 1.0, bev=.004)
for o in OBJ[RC0:]: o['g'] = 'up_don'
for z in (1.42, 1.80):
    box('steel', 1.88, 2.0, z, X1 - .01, 2.28, z + .022, bev=.004)
    for x in (1.95, 2.8): box('steel', x - .01, 2.03, z - .10, x + .01, 2.285, z, bev=.002)
ph('cardboard_box_01', (2.12, 2.13, 1.822), .1, .42); ph('plastic_container', (2.62, 2.12, 1.822), 0, .55); ph('metal_jug', (2.02, 2.14, 1.442), .5, .62)
mat('tin', tint=(.60, .52, .30), ro=(1, .30), me=.8, dirt=.6)
for i in range(3): lathe(('tin', 'white', 'tin')[i], [(0, 0), (.055, 0), (.058, .004), (.056, .008), (.056, .142), (.058, .146), (.055, .15), (0, .149)], (2.30 + i * .135, 2.13, 1.442), 32)
ph('plastic_crate_01', (2.18, 1.97, .33), 0, .72); ph('cardboard_box_01', (2.62, 1.98, .33), 1.6, .62); mat('riceb', tex='rough_linen', sc=.5, tint=(1.35, 1.0, .62), dirt=.5)
at.st.pop(); Y1 += KB
# ---------------- 客席の 小物 ----------------
def shaker(x, y, z, m='porcr', h=.075): lathe('glass' if m == 'glass' else m, [(0, 0), (.020, 0), (.022, .004), (.019, h * .75), (.016, h)], (x, y, z), 20); lathe('chrome', [(.017, h - .002), (.0185, h), (.0175, h + .014), (.008, h + .019), (0, h + .019)], (x, y, z), 20)
mat('spice', tint=(.42, .06, .02), ro=(1, .25), dirt=.1, coat=.5); mat('pepper', tint=(.62, .58, .48), ro=(1, .25), dirt=.1, coat=.4); mat('hashi', tex='oak_veneer_01', sc=.3, tint=(1.0, .82, .58), ro=(1, .1), dirt=.2, gr='v')
for x in (-1.60, -.35, .88, 2.13):   # 卓上：箸立て・こしょう・七味・酢
    y = -.215; w = .036
    for a in ((-w, -w, 0, w, -w + .005, .10), (-w, w - .005, 0, w, w, .10), (-w, -w + .005, 0, -w + .005, w - .005, .10), (w - .005, -w + .005, 0, w, w - .005, .10), (-w, -w, 0, w, w, .006)): box('dwood', x + a[0], y + a[1], 1.0 + a[2], x + a[3], y + a[4], 1.0 + a[5], bev=.0015, grain=2)
    for i in range(16): a, b = rnd.uniform(-.026, .026), rnd.uniform(-.026, .026); t, u = rnd.uniform(-.10, .10), rnd.uniform(-.10, .10); tube('hashi', [(x + a, y + b, 1.012), (x + a + t * .20, y + b + u * .20, 1.012 + .205)], .0033, 6, rad=[.0026, .0036])
    shaker(x + .085, y + .012, 1.0, 'spice'); shaker(x + .135, y - .006, 1.0, 'pepper', .085); bottle(x - .085, y + .008, 1.0, .125, .023, 'soyb', 'porcr'); bottle(x - .138, y - .004, 1.0, .125, .023, 'oilb', 'white')
ph('CashRegister_01', (2.55, .0, .862), math.pi, .78); [o.matrix_world.translation.__setattr__('y', o.matrix_world.translation.y + .36) for o in OBJ[-1:]]
ph('television_02', (-2.62, -2.92 - HD, 2.08), math.pi * .78 + math.pi, .92); box('beam', X0, Y0, 2.05, -2.38, Y0 + .62, 2.08, bev=.004); ph('wall_clock', (0, 0, 0), 0, 1.05)
for o in [q for q in OBJ if q.get('ph') == 'wall_clock']: o.matrix_world = Matrix.Translation((.03, FY + .03, 2.28)) @ Euler((0, 0, math.pi)).to_matrix().to_4x4() @ Matrix.Translation((0, 0, -.16)); o['g'] = 'in'
# 貼り紙
sheet('poster0', .44, .62, (X0 + .013, -2.75, 1.52), math.pi / 2, curl=.012); sheet('poster1', .40, .565, (X1 - .013, -1.75, 1.50), -math.pi / 2, curl=.010); sheet('poster2', .30, .41, (X0 + .012, -1.75, 1.55), math.pi / 2, curl=.016)
for i, y in enumerate((-.72, -.42)): sheet(f'shikishi{i}', .24, .27, (X1 - .012, y, 1.98 + .02 * i), -math.pi / 2, curl=.002, ry=.03 * (i - .5))
sheet('shikishi2', .24, .27, (X1 - .012, -1.02, 1.99), -math.pi / 2, curl=.002, ry=-.02); box('dwood', X0, -.99, 1.40, X0 + .018, -.51, 1.75, bev=.004); sheet('kyoka', .43, .31, (X0 + .020, -.75, 1.575), math.pi / 2, curl=0)
# 券売機（入って 右のかべ）
with at((X1 - .22, -2.62 - HD, 0), -math.pi / 2):
    box('cream', -.27, -.20, .10, .27, .20, 1.62, bev=.012, seg=3); box('black', -.25, -.18, 0, .25, .18, .10, bev=.003); sheet('kenbaiki', .50, .75, (0, -.2025, 1.20), curl=0); box('cream', -.262, -.215, 1.585, .262, -.198, 1.605, bev=.003); box('black', -.16, -.212, .62, .16, -.20, .76, bev=.004); box('chrome', -.17, -.226, .60, .17, -.198, .622, bev=.004); sheet('koshou', .20, .142, (.115, -.2065, .905), curl=.004, ry=.05, g='up0_pay'); lathe('chrome', [(0, 0), (.014, 0), (.014, .006), (.006, .008), (0, .006)], (0, 0, 0), 18).matrix_world = at.st[-1] @ Matrix.Translation((.20, -.201, .50)) @ Euler((math.pi / 2, 0, 0)).to_matrix().to_4x4()
ph('potted_plant_02', (-2.55, -2.85 - HD, 0), .6, 1.0); ph('trashbag', (-2.60, 1.42, 0), .4, .55); ph('korean_fire_extinguisher_01', (X0 + .17, -1.40, 0), 1.2, 1.0, g='up_ext')
box('steel', X0 + .01, .35, 1.30, X0 + .24, 1.25, 1.322, bev=.004); [ph(n, (X0 + .13, y, 1.322), r, s) for n, y, r, s in (('all_purpose_cleaner', .50, 1.4, .8), ('bleach_bottle', .68, 1.2, .85), ('tea_set_01', .98, 1.5, .55))]
# 傘立て
with at((.02, -3.10 - HD, 0)):
    for z in (.06, .30, .48): tube('iron', [(-.11, -.09, z), (.11, -.09, z), (.11, .09, z), (-.11, .09, z), (-.11, -.09, z)], .005, 6)
    for a in (-1, 1): [tube('iron', [(a * .11, b * .09, 0), (a * .11, b * .09, .48)], .006, 6) for b in (-1, 1)]
    mat('umb', tint=(.03, .045, .08), ro=(1, .55), dirt=.3); tube('umb', [(.03, 0, .05), (.055, .02, .66)], .02, 12, rad=[.006, .026]); tube('lwood', curve([(.055, .02, .66), (.063, .026, .84), (.05, .03, .87), (.025, .03, .86)], 12), .008, 8)
# 丸いす：赤いビニール張り（はじめは 5席。のこり 3席は ゲームで ふやす）
SEATX = [-1.9 + .62 * i for i in range(8)]; SEATY = -1.02
def stool(x, y, g, k):
    with at((x, y, 0), rnd.uniform(0, 6), g=g):
        lathe('iron', [(0, 0), (.165, 0), (.168, .006), (.150, .014), (.045, .030), (.030, .050)], (0, 0, 0), 36); lathe('chrome', [(.028, .03), (.028, .40), (.034, .402), (.034, .43), (.022, .44), (.022, .56)], (0, 0, 0), 24); lathe('chrome', [(.03, .56), (.10, .575), (.165, .585), (.170, .592), (.170, .606), (.162, .612)], (0, 0, 0), 40)
        lathe('vinyl', [(.160, .606), (.176, .612), (.184, .628), (.182, .648), (.168, .664), (.120, .672), (.06, .668), (0, .664)], (0, 0, 0), 44, wob=.006, dens=1.2); tube('vinyl', [(math.cos(a) * .179, math.sin(a) * .179, .655) for a in np.linspace(0, TAU, 40)], .0035, 6)
        lathe('chrome', [(.122, .215), (.128, .209), (.134, .215), (.128, .221), (.122, .215)], (0, 0, 0), 32); [tube('chrome', [(0, 0, .215), (math.cos(a) * .128, math.sin(a) * .128, .215)], .006, 6) for a in (0, TAU / 3, TAU * 2 / 3)]
for i, x in enumerate(SEATX): stool(x + rnd.uniform(-.012, .012), SEATY + rnd.uniform(-.02, .02), 'in' if 1 <= i <= 5 else f'stool{i}', i)
for LX_ in (-1.15, 1.25): light('SPOT', (LX_, -2.95, 2.60), 78, (1, .70, .42), .05, ang=2.5, blend=.8); lathe('enamw', [(.11, 0), (.112, .004), (.10, .05), (.03, .075), (0, .076)], (LX_, -2.95, 2.60), 36); lathe('bulb', [(0, 0), (.03, .008), (.035, .03), (.02, .05)], (LX_, -2.95, 2.60), 20, g='em')
# つりさげ灯（3つ）：ほうろうの かさ
LP = (-1.28, .32, 1.92); LY, LZ = -.40, 1.93
for i, x in enumerate(LP):
    with at((x, LY, LZ), rx=.02 * (i - 1), ry=.015 * (1 - i)):
        lathe('enam', [(.150, 0), (.153, .002), (.150, .010), (.125, .045), (.080, .085), (.042, .105), (.035, .135), (.020, .150), (0, .152)], (0, 0, 0), 48); lathe('enamw', [(.149, .001), (.122, .043), (.077, .082), (.036, .101), (0, .103)], (0, 0, 0), 48, flip=True); lathe('bulb', [(0, .010), (.018, .015), (.027, .032), (.024, .055), (.013, .080)], (0, 0, 0), 24, g='em')
    tube('black', curve([(x, LY, LZ + .15), (x + .004, LY + .003, 2.4), (x, LY, H)], 14), .0035, 6); lathe('black', [(0, 0), (.035, 0), (.03, -.02), (.008, -.03)], (x, LY, H - .0), 20, flip=True)
    light('SPOT', (x, LY, LZ + .03), 120, (1, .60, .29), .028, ang=2.55, blend=.55, rt=1)
light('SPOT', (-.15, .95 + (KB - .45) / 2, 2.52), 78, (1, .78, .53), .05, d=(0, -.35, -1), ang=2.3, blend=.8, rt=1); lathe('enamw', [(.11, 0), (.112, .004), (.10, .05), (.03, .075), (0, .076)], (-.15, .95 + (KB - .45) / 2, 2.53), 36); lathe('bulb', [(0, -.0), (.03, .008), (.035, .03), (.02, .05)], (-.15, .95 + (KB - .45) / 2, 2.53), 20, g='em')
light('AREA', (.0, 1.54 + KB - .45, 2.03), 62, (1, .84, .62), d=(0, .1, -1), size=(2.2, .05))
# ---------------- 店の外 ----------------
CUR['g'] = 'st'; at.st.append(Matrix.Translation((0, -HD, 0))); FY += HD; SY = FY - .12; GZ = -.06   # 通りは まるごと HD だけ 前へ
box('pave', -13, SY - .62, GZ - .1, 13, SY, GZ + .05, bev=.01, grain=0, dens=1.); plane('asphalt', (-13, -8.6, GZ), (13, -8.6, GZ), (13, SY - .62, GZ), (-13, SY - .62, GZ), 60, 14, dens=1.6); box('pave', -13, -8.9, GZ - .1, 13, -8.0, GZ + .06, bev=.01, dens=.8)
ph('water_manhole_cover', (-1.6, -5.6, GZ - .058), .3, 1.0)
kx0, kx1 = -2.55, 2.55; box('beam', kx0 - .05, SY - .10, 2.60, kx1 + .05, SY, 3.30, bev=.01); sheet('kanban', kx1 - kx0, .60, (0, SY - .105, 2.95), curl=0, nu=2, nv=2, dens=1.6); box('zinc', kx0 - .3, SY - .85, 2.50, kx1 + .3, SY + .02, 2.53, bev=.004); [box('beam', x - .03, SY - .80, 2.44, x + .03, SY, 2.50, bev=.004) for x in np.linspace(kx0, kx1, 5)]
plane('exwood', (-2.95, SY, 3.3), (2.95, SY, 3.3), (2.95, SY, 6.2), (-2.95, SY, 6.2))
for x in (-1.4, 1.4): box('beam', x - .75, SY - .06, 3.85, x + .75, SY + .02, 5.05, bev=.006); plane('winw' if x < 0 else 'winb', (x - .68, SY - .065, 3.92), (x + .68, SY - .065, 3.92), (x + .68, SY - .065, 4.98), (x - .68, SY - .065, 4.98)); [box('beam', x + d - .02, SY - .08, 3.9, x + d + .02, SY - .05, 5.0, bev=.003) for d in (-.23, .23)]
ph('exterior_aircon_unit', (-3.4, SY - .33, .0), 0, 1.0, pick=[0]) if False else None
for x in (-1.7, 0, 1.7):   # 看板の あかり
    tube('iron', curve([(x, SY - .1, 3.36), (x, SY - .35, 3.50), (x, SY - .50, 3.42)], 12), .010, 8); lathe('enam', [(.075, 0), (.078, .003), (.05, .05), (.02, .07), (0, .072)], (x, SY - .50, 3.36), 24); light('SPOT', (x, SY - .50, 3.35), 60, (1, .72, .42), .04, d=(0, .75, -1), ang=1.9)
ph('planter_box_01', (-1.45, SY - .24, GZ + .05), 0, .8); ph('potted_plant_01', (-1.70, SY - .24, .16), 1, 1.); ph('potted_plant_02', (-1.25, SY - .24, .12), 2, 1.); ph('plastic_crate_03', (2.62, SY - .26, GZ + .05), 0, 1.); ph('plastic_crate_03', (2.63, SY - .27, GZ + .05 + .27), .08, 1.); ph('standing_chalkboard_01', (2.35, SY - .75, GZ + .05), math.pi * .06, .72)
for x, m in ((-2.72, 'winb'),): box('black', x - .02, SY - .05, 2.0, x + .2, SY, 2.2, bev=.004)
def shopf(x, w, i, side, up, sh, wl='mortar', lit=()):   # 向かいの店：シャッター・看板・2階
    y = -8.2 if side < 0 else SY; r = 0 if side > 0 else math.pi
    with at((x, y, 0), r):   # ここから −y が 通りの方
        a, b = -w / 2, w / 2; plane(wl, (a, 0, 2.55), (b, 0, 2.55), (b, 0, 6.3), (a, 0, 6.3)); [box(wl, q - .16, -.05, GZ, q + .16, .1, 2.6, bev=.01) for q in (a + .16, b - .16)]; plane(sh, (a + .3, .03, GZ), (b - .3, .03, GZ), (b - .3, .03, 2.45), (a + .3, .03, 2.45)); box('steeld', a + .3, -.02, 2.30, b - .3, .08, 2.55, bev=.01); box('steeld', a + .3, -.01, GZ, b - .3, .05, GZ + .07, bev=.005)
        box('steeld', a + .15, -.32, 2.62, b - .15, .02, 3.24, bev=.01); sheet(f'sign{i}', w - .36, .56, (0, -.325, 2.93), curl=0, nu=2, nv=2)
        if up: V = np.array([[(a, -.95, 2.52), (b, -.95, 2.52)], [(a, -.35, 2.72), (b, -.35, 2.72)]]) if False else None; box('zinc', a + .05, -.9, 2.50, b - .05, 0, 2.53, bev=.004)
        for j, q in enumerate(np.linspace(a + 1.0, b - 1.0, 2)):
            box('steeld', q - .72, -.04, 3.75, q + .72, .04, 4.95, bev=.008); m = 'winw' if j in lit else 'winb'; [plane(m, (q + s * .34 - .32, -.045 - .01 * (s > 0), 3.81), (q + s * .34 + .32, -.045 - .01 * (s > 0), 3.81), (q + s * .34 + .32, -.045 - .01 * (s > 0), 4.89), (q + s * .34 - .32, -.045 - .01 * (s > 0), 4.89)) for s in (-1, 1)]
            tube('steeld', [(q - .75, -.35, 3.95), (q + .75, -.35, 3.95)], .015, 6); [tube('steeld', [(q + t, -.35, 3.65), (q + t, -.35, 3.95)], .007, 5) for t in np.linspace(-.74, .74, 9)]; box('steeld', q - .76, -.36, 3.62, q + .76, 0, 3.655, bev=.004)
        box('mortar', a, -.10, 6.25, b, .1, 6.45, bev=.02)
W = 4.6
for j, (i, wl, sh, lit) in enumerate(((3, 'siding', 'shut1', ()), (0, 'mortar', 'shut0', (0,)), (4, 'stile', 'shut2', ()), (2, 'siding', 'shut1', (1,)), (6, 'mortar', 'shut0', ()))): shopf(-9.4 + j * W + .4, W, i, -1, j % 2, sh, wl, lit)
for j, (x, i, wl, sh, lit) in enumerate(((-5.25, 5, 'mortar', 'shut1', (1,)), (-9.85, 1, 'stile', 'shut0', ()), (5.25, 7, 'siding', 'shut0', ()), (9.85, 1, 'mortar', 'shut2', (0,)))): shopf(x, W, i, 1, 0, sh, wl, lit)
with at((-1.75, -7.72, GZ + .06), math.pi): box('white', -.50, -.0, 0, .50, .72, 1.83, bev=.02, seg=3); sheet('vend', .97, 1.76, (0, -.004, .92), curl=0, nu=2, nv=2, dens=1.5)
light('AREA', (-1.75, -7.62, 1.30), 34, (.70, .84, 1), d=(0, 1, -.25), size=(.8, 1.))
def suzuran(x, y, s):   # 商店街の 街灯
    lathe('iron', [(0, 0), (.13, 0), (.13, .10), (.07, .16), (.055, .9), (.045, 3.6), (0, 3.62)], (x, y, GZ), 20)
    for a in (-1, 0, 1): e = (x + a * .42, y, 3.50 + (.32 if a == 0 else 0)); tube('iron', curve([(x, y, 3.2), (x + a * .25, y, 3.75 - .1 * abs(a)), (e[0], e[1], e[2] + .13)], 14), .014, 8); lathe('glob', [(0, -.13), (.07, -.115), (.12, -.06), (.135, 0), (.11, .08), (.05, .125), (0, .13)], e, 24, g='em')
    sheet('banner', .42, 1.5, (x, y - .0 + s * .06, 2.35), 0 if s < 0 else math.pi, curl=.01); light('POINT', (x, y + s * .0, 3.45), 330, (.58, .76, 1), .15)
suzuran(-4.6, -7.75, 1); suzuran(4.2, -7.75, 1); suzuran(-9.6, -3.85, -1); suzuran(9.2, -3.85, -1); suzuran(12.5, -7.75, 1); suzuran(-12.5, -7.75, 1)
with at((4.62, -8.52, 3.42), math.pi): tube('neon', curve([(-.55, 0, .1), (-.2, 0, .28), (.2, 0, -.05), (.55, 0, .18)], 30), .012, 8, g='em'); tube('neong', [(-.6, 0, -.12), (.6, 0, -.12)], .010, 8, g='em')
light('POINT', (4.62, -8.1, 3.4), 24, (1, .20, .38), .1)
tube('iron', [(-3.2, -8.0, GZ), (-3.22, -8.0, 7.5)], .12, 14); box('steeld', -3.42, -8.2, 5.2, -3.02, -7.85, 5.8, bev=.02)
for z, d in ((6.6, .35), (6.3, .5), (5.9, .6), (5.6, .45)): tube('black', [(x, -7.95 + (0 if abs(x) < 20 else 0), z - d * (1 - ((x + 3.2) / 10) ** 2) * (abs(x + 3.2) < 10)) for x in np.linspace(-13, 13, 40)], .011, 5)
for a, b in (((-3.2, -8.0, 6.2), (-2.4, SY, 3.7)), ((-3.2, -8.0, 6.0), (3.1, SY, 4.2))): tube('black', [np.array(a) * (1 - t) + np.array(b) * t - np.array([0, 0, .45 * 4 * t * (1 - t)]) for t in np.linspace(0, 1, 24)], .008, 5)
ph('utility_box_01', (2.0, -8.35, GZ + .05), math.pi, .9); ph('trashbag', (-.6, -8.1, GZ + .06), .8, 1.); ph('trashbag', (-.15, -8.15, GZ + .06), 2.2, .85); ph('cardboard_box_01', (.35, -8.1, GZ + .06), .4, .9); ph('plastic_crate_02', (-4.5, SY - .3, GZ + .05), .1, 1.); ph('exterior_aircon_unit', (-3.6, SY - .35, GZ + .05), 0, 1., pick=[0])
for x in (-13.2, 13.2): box('mortar', x - .1, -9, -.2, x + .1, -3, 6.5, bev=0, dens=.2)
# ---------------- 見る用：暖簾・提灯（ゲームでは 動く物） ----------------
CUR['g'] = 'dyn'; mat('noren', ct='noren', ro=(1, .85), dirt=.2); mat('lantern', ct='lantern', ro=(1, .75), em=2.6, emc=(1, .5, .3), dirt=.2); mat('lantern2', ct='lantern2', ro=(1, .75), em=1.6, emc=(1, .72, .45), dirt=.2)
NW = 1.86; NX = 1.2; tube('lwood', [(NX - NW / 2 - .08, SY - .16, 2.10), (NX + NW / 2 + .08, SY - .16, 2.10)], .013, 10)
for i in range(4):
    u = np.linspace(0, 1, 24); v = np.linspace(0, 1, 16); U_, V_ = np.meshgrid(u, v); w = NW / 4 - .008; f = 1 - V_; P = np.stack([NX - NW / 2 + (i + U_ * (1 - .04 * f)) * NW / 4 + .003, SY - .16 - .014 * (1 - f) - f * (.022 * np.sin(U_ * 9 + i * 1.7) + .012 * np.sin(U_ * 21 + i)) - .015 * f, 2.095 - f * .56 + .006 * np.sin(U_ * 9 + i) * f], -1); grid(P, np.stack([(i + U_) / 4, V_], -1), 'noren')
def lantern(x, y, z, s=1, m='lantern', g='dyn', n=22):
    pr = []
    for i in range(n * 4 + 1): t = i / (n * 4); r = .150 * (math.sin(math.pi * (.13 + .74 * t))) ** .55 - .010 * (1 - abs(math.sin(math.pi * t * n))) ** 1.5; pr.append((r * s, (t - .5) * .50 * s))
    lathe(m, pr, (x, y, z), 48, uv01=True, wob=.004, g=g, sharp=1.2); [lathe('black', [(0, q[0]), (.085 * s, q[0]), (.088 * s, q[1]), (.085 * s, q[2]), (0, q[2])], (x, y, z), 32, g=g) for q in ((-.275 * s, -.262 * s, -.245 * s), (.245 * s, .262 * s, .28 * s))]; tube('black', [(x, y, z + .28 * s), (x, y, z + .28 * s + .10)], .004, 6, g=g)
lantern(-.02, SY - .30, 2.02, .92); lantern(2.42, SY - .30, 2.02, .92); [light('POINT', (x, SY - .30, 2.0), 26, (1, .30, .13), .14) for x in (-.02, 2.42)]
for i, x in enumerate((-2.3, -1.65, -1.0, -.35)): lantern(x, -3.02, 2.42, .42, 'lantern2')
[light('POINT', (x, -3.02, 2.38), 14, (1, .64, .32), .07) for x in (-2.0, -.7)]
at.st.pop(); FY -= HD; SY -= HD
for i in range(8):   # 品書きの札
    mat(f'menu{i}', ct=f'menu{i}', ro=(1, .85), dirt=.2)
    if i in (0, 1, 4, 5, 6, 7): k = (0, 1, 9, 9, 4, 5, 6, 7)[i]; sheet(f'menu{i}', .135, .54, (X0 + .012, -.16 - (k if k < 2 else k - 2) * .17, 2.22), math.pi / 2, curl=.012, ry=rnd.uniform(-.02, .02))
# ---------------- 買うと 店に 見える物（ゲームで 出し入れ） ----------------
mat('led', tint=(1, .1, .05), em=5, emc=(1, .10, .04), dirt=0); mat('ledg', tint=(.1, 1, .4), em=4, emc=(.10, 1, .38), dirt=0)
with at((-1.63, 1.96 + KB, 0), g='up_wash'):   # 食器洗い機：流しの下の 扉
    box('steel', -.34, -.372, .13, .34, -.338, .57, bev=.008, seg=3); box('black', -.31, -.377, .50, .31, -.370, .55, bev=.002); tube('chrome', curve([(-.24, -.372, .46), (-.24, -.405, .455), (.24, -.405, .455), (.24, -.372, .46)], 18), .009, 10); box('ledg', .20, -.3785, .518, .225, -.376, .532, bev=0); box('led', .245, -.3785, .518, .27, -.376, .532, bev=0)
    for i in range(6): box('black', -.27 + i * .03, -.3745, .17, -.255 + i * .03, -.371, .25, bev=0)
with at((-.72, 2.255 + KB, 1.16), g='up_moni'):   # ゆで時計
    box('black', -.33, -.030, -.055, .33, .012, .055, bev=.008, seg=3); box('steel', -.34, .004, -.065, .34, .016, .065, bev=.003)
    for i in range(6):
        for d, sg in ((0, (1, 1, 1, 0, 1, 1, 1)), (1, (1, 1, 0, 1, 0, 1, 1))):   # 7本の 光る棒
            x = -.285 + i * .108 + d * .030; w, h = .009, .016
            for q, on in zip(((-w, h * 2, w, h * 2), (-w, h, -w, h), (w, h, w, h), (-w, 0, w, 0), (-w, -h, -w, -h), (w, -h, w, -h), (-w, -h * 2, w, -h * 2)), sg):
                if on: v = q[1] in (h, -h); box('led', x + q[0] - (.0016 if v else 0), -.0325, q[1] - (h * .8 if v else .0016), x + q[2] + (.0016 if v else 0), -.0295, q[3] + (h * .8 if v else .0016), bev=0)
with at((X0 + .02, .36, 0), g='up_fridge'):   # もう1台の 冷蔵庫
    box('steel', 0, 0, .09, .42, .80, .86, bev=.008, dens=.9); box('steeld', .02, .02, 0, .40, .78, .09, bev=.003)
    for a, b in ((.01, .395), (.405, .79)): box('steel', .418, a, .13, .452, b, .82, bev=.010, seg=3); tube('chrome', curve([(.452, (a + b) / 2 - .11, .74), (.488, (a + b) / 2 - .10, .74), (.488, (a + b) / 2 + .10, .74), (.452, (a + b) / 2 + .11, .74)], 14), .008, 10)
    box('ledg', .4515, .05, .795, .4535, .075, .805, bev=0)
with at((2.13, .26, .862), .10, g='up_knife'):   # まな板と 包丁
    box('lwood', -.115, -.075, 0, .115, .155, .022, bev=.004); K_ = [(-.012, -.045), (.026, -.05), (.030, -.02), (.028, .08), (.012, .125), (-.012, .135)]; add('ha', [(x, y, .0235) for x, y in K_] + [(x, y, .0250 if x < 0 else .0240) for x, y in K_], [tuple(range(6, 12)), (5, 4, 3, 2, 1, 0)] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)], 'chrome', [[(x * 4, y * 4) for x, y in K_], [(x * 4, y * 4) for x, y in K_[::-1]]] + [[(0, 0)] * 4] * 6, smooth=False); box('dwood', -.013, -.165, .023, .010, -.045, .041, bev=.006, seg=3)
lantern(-2.62, SY - .42, 1.86, 1.55, g='up_lamp')   # 大きな 赤ちょうちん
with at((X1 - .22, -2.62 - HD, 0), -math.pi / 2, g='up_pay'): box('black', .02, -.222, .82, .21, -.200, .985, bev=.006, seg=3); box('chrome', .045, -.226, .865, .185, -.220, .885, bev=.002); box('ledg', .045, -.2245, .945, .185, -.2215, .957, bev=0)
if __name__ == '__main__':
    w = bpy.data.worlds.new('w'); sc.world = w; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.10, .17, .36, 1); bg.inputs[1].default_value = .035
    json.dump(dict(light=LIGHT, pan=PAN, mat=MAT, lp=LP), open(f'{S}/lights.json', 'w')); bpy.ops.wm.save_as_mainfile(filepath=f'{S}/shop.blend'); print('物', len(OBJ), '三角', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in OBJ))
