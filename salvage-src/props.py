# Poly Haven の小物を 置いて まとめる（stage.blend に足す）
import sys, math, numpy as np, bpy, os
sys.path.insert(0, '.'); from bl import *; import layout as LA
from mathutils import Matrix, Vector
rng = np.random.default_rng(5); BY = {b['n']: b for b in LA.B}
TRI = dict(coast_rocks_05=5000, boulder_01=1800, namaqualand_boulder_02=1600, overhead_crane=22000, ocean_buoy=6000, lateral_sea_marker=6000, lifebuoy=1500, Barrel_01=900, Barrel_02=900, barrel_03=800, old_tyre=700, portable_generator=6000, flood_lights=9000, small_lpg_tank=1600, security_light=1500, plastic_crate_01=1500, wooden_crate_01=500, propane_tank=1200, power_box_01=2500, utility_box_01=2000, old_military_compressor=8000, industrial_storage_cart=6000, hand_truck=3000, caged_hanging_light=3500)
src = {}
def load(n):
    if n in src: return src[n]
    pre = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/mdl/{n}/{n}.gltf'); new = [o for o in bpy.data.objects if o not in pre]; ms = [o for o in new if o.type == 'MESH']
    nm = [o.name for o in new]; bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = 'src_' + n
    for q in nm:
        if q in bpy.data.objects and bpy.data.objects[q] != o: bpy.data.objects.remove(bpy.data.objects[q])
    t = sum(len(p.vertices) - 2 for p in o.data.polygons); lim = TRI.get(n, 2000)
    if t > lim: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = lim / t; bpy.ops.object.modifier_apply(modifier='d')
    co = np.array([v.co for v in o.data.vertices]); lo, hi = co.min(0), co.max(0); print(n, t, 'size', np.round(hi - lo, 2), 'lo', np.round(lo, 2)); o['lo'] = lo.tolist(); o['hi'] = hi.tolist(); src[n] = o; return o
inst = {}
def put(n, x, y, z, yaw=0, s=1., pitch=0, roll=0, center=True):
    """x,y,z は three座標、yは底"""
    o = load(n); lo, hi = np.array(o['lo']), np.array(o['hi']); c = (lo + hi) / 2; off = Matrix.Translation(Vector((-c[0], -c[1], -lo[2] if not (pitch or roll) else -c[2]))) if center else Matrix.Identity(4)
    M = Matrix.Translation(Vector((x, -z, y))) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Y') @ Matrix.Scale(s, 4) @ off
    q = o.copy(); q.data = o.data.copy(); q.matrix_world = M; bpy.context.scene.collection.objects.link(q); inst.setdefault(n, []).append(q)
def at(b, dx, dz): b = BY[b]; p = rotY(math.radians(b['yaw'])) @ np.array([dx, 0, dz]); return b['c'][0] + p[0], b['c'][1] + p[2]
def crates(k):
    b = BY[k]
    for lv in range(3):
        for i in range(2):
            for j in range(3):
                if lv == 2 and rng.random() < .25: continue
                x, z = at(k, (i - .5) * .87, (j - 1) * .43); put('wooden_crate_01', x, b['y'][0] + lv * .355, z, b['yaw'] + rng.uniform(-4, 4) + (180 if rng.random() < .5 else 0))
def barrels(k, n, w, h, sp):
    b = BY[k]
    for i in range(w):
        for j in range(h): x, z = at(k, (i - (w - 1) / 2) * sp, (j - (h - 1) / 2) * sp); put(n[rng.integers(len(n))], x, b['y'][0], z, rng.uniform(0, 360))
if LA.ID == 1:
    crates('K1'); crates('K3'); barrels('K2', ['Barrel_01', 'Barrel_02'], 2, 3, .6); barrels('K4', ['barrel_03', 'Barrel_01'], 2, 2, .67)
    put('industrial_storage_cart', -4.2, 0, 19.6, -24); put('old_military_compressor', -4, 0, -13.4, 31 + 90); put('overhead_crane', -2, 3.55, 12.3, 0); put('ocean_buoy', -13.6, 1.4, 10.4, 40); put('flood_lights', -10.6, 3.4, 1.2, 30, .62); put('portable_generator', 11.1, 3.4, 1.6, 15); put('utility_box_01', 12.4, 1.4, -.4, 90)
    for x, z, y, yaw in ((-3.2, -6.35, 3.4, 0), (-3.65, -6.2, 3.4, 40), (12.2, -8.6, 3.4, 0)): put('small_lpg_tank', x, y, z, yaw)
    for x, y, z, yaw in ((-20.2, 1.4, 1.9, 20), (-20.25, 1.68, 1.95, 32), (13.9, 1.4, 10.1, 60), (13.95, 1.68, 10.1, 66), (14.4, 1.4, 10.35, 20), (.4, 0, 20.9, 15), (6.2, 3.4, -9.3, 45), (-13.1, 0, -15.8, 12)): put('plastic_crate_01', x, y, z, yaw)
    put('power_box_01', 10.2, 4.7, -4.25, 180); put('hand_truck', -11.2, 3.4, -5.6, 70); put('propane_tank', 11.4, 3.4, .7, 0); put('propane_tank', 11.6, 3.4, .25, 70)
    for x, y, z, yaw in ((-1.4, 3.95, 6.13, 0), (12.1, 3.95, -4.6, 90), (-13.6, 1.95, 15.02, 0), (21.1, 1.95, 6.2, 90)): put('lifebuoy', x, y, z, yaw)
    for x, z, yaw, y in ((-9, 6.09, 0, 2.55), (3.2, 6.1, 0, 2.5), (-12.1, 2.6, 90, 2.5), (12.1, -1.9, 90, 2.4), (-21.1, 4.2, 90, .75), (-21.1, 6.9, 90, .7), (21.1, -2, 90, .75), (21.1, -4.2, 90, .7), (9.6, 15.1, 0, .7), (12.2, 15.1, 0, .75), (13.1, -10.4, 90, 2.4), (13.1, -12.9, 90, 2.3), (-6, 22.08, 0, -.3), (3, 22.08, 0, -.35), (26.08, 6, 90, -.3)): put('old_tyre', x, y - .3, z, yaw + rng.uniform(-6, 6), 1.15, roll=rng.uniform(0, 360) * 0 + .01)
    put('old_tyre', -12.4, 1.41, 12.2, 0, 1, pitch=0); put('old_tyre', -1.4, .1, -15.9, 30, 1.1, pitch=90); put('old_tyre', -1.36, .28, -15.85, 80, 1.1, pitch=88)
    for x, y, z, yaw in ((-12, 7.9, -8.2, 180), (-20.5, 6.2, 8.4, 160), (20.7, 6.2, 8.6, 200), (0, 5.2, 15.1, 180)): put('security_light', x, y, z, yaw)
else: exec(compile(open('props%d.py' % LA.ID).read(), 'props%d.py' % LA.ID, 'exec'))
for i, b in enumerate(q for q in LA.B if q.get('rock')):  # 干潟の 岩
    x, z = b['c']; big = b['r'] > 1.5; n = 'coast_rocks_05' if big else ('boulder_01', 'namaqualand_boulder_02')[i % 2]
    if big: put(n, x, b['y'][0] + 1.35, z, i * 77, 1.05)
    elif n == 'boulder_01': put(n, x, b['y'][0] - .12, z, i * 61, b['r'] * 1.5)
    else: put(n, x, b['y'][0] - .15, z, i * 61 + 20, b['r'] * 1.12); put(n, x + .1, b['y'][0] - .2, z - .15, i * 61 + 115, b['r'] * 1.0)
for n in list(src): bpy.data.objects.remove(src[n])
for n, L in inst.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(L) > 1: bpy.ops.object.join()
    bpy.context.view_layer.objects.active.name = 'prop_' + n
