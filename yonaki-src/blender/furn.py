# 家具（動く物・あとから 置く物）。 S=… python furn.py → S/furn.glb・S/furn.json
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; CUR['g'] = 'item'; IT = {}
mat('f_counter', tex='wood_table_worn', sc=1.25, tint=(1.18, .98, .82), ro=(.62, .02), dirt=0, gr='u', ns=.9); mat('f_beam', tex='fine_grained_wood', sc=1.3, tint=(.80, .62, .50), ro=(.9, .04), dirt=0, gr='v')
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
OUT = {}; g_ = np.random.default_rng(2)
for n, L in IT.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:
        o.select_set(True); k = MAT[o['mat']]
        if o.data.users > 1: o.data = o.data.copy()
        u = o.data.uv_layers['UVMap'].data; a = np.zeros(len(u) * 2, 'f4'); u.foreach_get('uv', a); u.foreach_set('uv', a / k['sc']); c = o.data.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.ones(len(o.data.vertices) * 4, 'f4'))
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = o.data.name = n; OUT[n] = o
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .16; sc.render.bake.use_clear = False
for n, o in OUT.items():
    for q in OUT.values(): q.hide_render = q is not o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; a = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); m = len(o.data.vertices) * 4; v = np.zeros(m, 'f4'); a.data.foreach_get('color', v); v = v.reshape(-1, 4); X = np.zeros(m // 4 * 3); o.data.vertices.foreach_get('co', X); X = X.reshape(-1, 3)
    d = np.clip(v[:, :1], .10, 1) * (1 - .22 * (np.sin(X[:, :1] * 9.1 + 1) * np.sin(X[:, 1:2] * 13 + X[:, 2:3] * 7) * .5 + .5)); u = np.ones((m // 4, 4), 'f4'); u[:, :3] = d; c = o.data.color_attributes['col']; c.data.foreach_set('color', u.ravel()); o.data.color_attributes.remove(a); o.data.color_attributes.active_color = c   # 使いこんだ むら
json.dump({m.name: MAT[m.name] for m in bpy.data.materials if m.name in MAT}, open(f'{S}/furn.json', 'w'))
for m in bpy.data.materials: m.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=f'{S}/furn.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True); print({n: len(o.data.polygons) for n, o in OUT.items()}, os.path.getsize(f'{S}/furn.glb') >> 10)
