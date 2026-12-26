# 奥の間：左の 壁を ぬいて ひろげる 部屋（卓 2つ・8席）。店の 光は 焼き直さず、この部屋の 分だけ 焼いて 足す。
# S=作業場所 python oku.py geo ／ bake 大きさ サンプル [day] ／ pack yonakiの場所 ／ view 出力.png [サンプル]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import time; t0 = time.time(); W = sys.argv[1]; J = json.load(open(f'{S}/lights.json')); MAT.update({k: {**v, **{a: tuple(b) for a, b in v.items() if isinstance(b, list)}} for k, v in J['mat'].items()})
RX0, RX1, RY0, RY1, H = -6.40, -3.06, -4.28, -.56, 2.56; OY0, OY1, OH = -3.22, -1.62, 2.06   # 部屋・ぬいた 所（ゲームの z は −y）
TBL = (-1.42, -3.42); TX = -5.0
def bopen(f): bpy.ops.wm.open_mainfile(filepath=f'{S}/{f}.blend'); return bpy.context.scene
if W == 'geo':
    sc = bopen('bake'); CUR['g'] = 'oku'; CUR['dens'] = 1.; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/oku_room.py').read())
    # 店の 左の 壁に 穴を あける（この 焼きこみの 中だけ。ゲームでは glsl.js の HOLE）
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and o not in OBJ]:
        bm = bmesh.new(); bm.from_mesh(o.data); sel = lambda: [f for f in bm.faces if min(v.co.x for v in f.verts) < -2.84 and max(v.co.x for v in f.verts) < -2.80 and max(v.co.x for v in f.verts) > -3.05 and min(v.co.y for v in f.verts) < OY1 and max(v.co.y for v in f.verts) > OY0 and min(v.co.z for v in f.verts) < OH]
        if o.name.startswith('probe') or not sel(): bm.free(); continue
        for co, no in (((0, OY0, 0), (0, 1, 0)), ((0, OY1, 0), (0, 1, 0)), ((0, 0, OH), (0, 0, 1))):
            F = sel(); E_ = {e for f in F for e in f.edges}; V_ = {v for f in F for v in f.verts}; bmesh.ops.bisect_plane(bm, geom=list(V_) + list(E_) + F, plane_co=co, plane_no=no, dist=1e-5)
        D_ = [f for f in sel() if OY0 < f.calc_center_median().y < OY1 and f.calc_center_median().z < OH]; print('穴', o.name[:30], len(D_)); bmesh.ops.delete(bm, geom=D_, context='FACES'); bm.to_mesh(o.data); bm.free()
    # 材質ごと・焼き方ごとに まとめる
    M = MAT; G = {}
    for o in OBJ:
        me = o.data; m = o['mat']; me.transform(o.matrix_world); o.matrix_world.identity()
        if m == 'ph': G.setdefault(('ph:' + o['ph'], 'pv'), []).append(o); continue
        k = M[m]
        if not k['ct'] or m in ('steel', 'steeld'):
            u = me.uv_layers['UVMap'].data; a = np.zeros(len(u) * 2, np.float32); u.foreach_get('uv', a); u.foreach_set('uv', a / k['sc'])
        ar = sum(p.area for p in me.polygons); small = ar < .10 and len(me.vertices) > 60; kind = 'nb' if m in ('bulb', 'winw') else 'pv' if small else 'lm'; G.setdefault((m, kind) + ((round(o['dens'], 2),) if kind == 'lm' else ()), []).append(o)
    # uv を 大きさで 割ったので、材質の側の 倍率は 1に（bake.blend と 同じ 約束）
    for m in {m for o in OBJ for m in o.data.materials if m}:
        for n in m.node_tree.nodes:
            if n.type == 'MAPPING': n.inputs['Scale'].default_value = (1, 1, 1)
    def sel_(L): bpy.ops.object.select_all(action='DESELECT'); [(o.hide_set(False), o.select_set(True)) for o in L]; bpy.context.view_layer.objects.active = L[0]
    LM = []
    for k, L in G.items():
        for o in L: [o.data.uv_layers.remove(u) for u in [u for u in o.data.uv_layers if u.name != 'UVMap']]
        sel_(L); len(L) > 1 and bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = 'OKU|' + '|'.join(map(str, k)); o['key'] = json.dumps(list(k[:2]) + ['oku']); o['dens'] = k[2] if len(k) > 2 else 1; k[1] == 'lm' and LM.append(o)
    for o in LM:
        me = o.data; me.uv_layers.new(name='LM'); n = len(me.loops); np_ = len(me.polygons); no = np.zeros(np_ * 3); me.polygons.foreach_get('normal', no); no = no.reshape(-1, 3); lt = np.zeros(np_, int); me.polygons.foreach_get('loop_total', lt); ax = np.abs(no).argmax(1); sg = no[np.arange(np_), ax] > 0; f = np.repeat(np.arange(np_), lt); vi = np.zeros(n, int); me.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); q = co.reshape(-1, 3)[vi]; A = ax[f]; u = np.stack([np.where(A == 0, q[:, 1], q[:, 0]), np.where(A == 2, q[:, 1], q[:, 2])], 1) * o['dens']; me.uv_layers['LM'].data.foreach_set('uv', u.ravel()); at_ = me.attributes.new('dir', 'INT', 'FACE'); at_.data.foreach_set('value', (ax * 2 + sg).astype(np.int32))
    sel_(LM); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = 'OKU|LM'; o['key'] = json.dumps(['LM', 'lm', 'oku'])
    src = open(os.path.dirname(os.path.abspath(__file__)) + '/bake.py').read(); a = src.index('def pack('); b = src.index('from bake_grid'); exec(src[a:b]); pack(o, 2048)
    # 光の 格子：店の 中の 格子を 左へ 7列 のばす
    from bake_grid import GRID
    q = GRID['i']; V, F = [], []; e = .015
    for z in q['z']:
        for j in range(q['y'][2]):
            for i in range(7):
                c = np.array([q['x'][0] - q['x'][1] * (7 - i), q['y'][0] + q['y'][1] * j, z])
                for ax in range(3):
                    for s in (1, -1): nn = np.zeros(3); nn[ax] = s; a = np.roll(nn, 1) * s; b = np.cross(nn, a); p = c + nn * e; k = len(V); V += [p - (a + b) * e, p + (a - b) * e, p + (a + b) * e, p - (a - b) * e]; F.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new('oku_probe'); me.from_pydata([tuple(map(float, v)) for v in V], [], F); o = bpy.data.objects.new('oku_probe', me); sc.collection.objects.link(o); m = bpy.data.materials.get('pb') or bpy.data.materials.new('pb'); me.materials.append(m); o.hide_render = True; o['key'] = json.dumps(['probe', 'oku', 'x'])
    bpy.ops.wm.save_as_mainfile(filepath=f'{S}/oku.blend'); print('geo', len(G), round(time.time() - t0))
def prep(day):
    sc = bopen('oku'); K = lambda o: json.loads(o['key']); ME = [o for o in bpy.data.objects if o.type == 'MESH' and 'key' in o]; sc.render.engine = 'CYCLES'; c = sc.cycles; c.max_bounces = 7; c.diffuse_bounces = 6; c.glossy_bounces = 3; c.transmission_bounces = 6; c.sample_clamp_indirect = 5; c.use_adaptive_sampling = False; c.caustics_reflective = c.caustics_refractive = False; sc.render.bake.use_clear = False
    for o in ME:
        g = K(o)[2]
        if g in ('gl', 'doorgl'): o.visible_shadow = False
        if K(o)[0] == 'probe' or g == 'dyn' or g.startswith(('stool', 'up')): o.hide_render = True
    if day:
        bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.55, .72, 1, 1); bg.inputs[1].default_value = 5.; L = bpy.data.lights.new('sun', 'SUN'); L.energy = 26; L.color = (1, .92, .80); L.angle = .01; o = bpy.data.objects.new('sun', L); o.rotation_euler = Vector((-.45, .52, -.72)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
        for l in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.name != 'sun' and o.location.y < -5.05]: l.hide_render = True
        for n in ('glob', 'neon', 'neong'): m = bpy.data.materials.get(n); m and m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', .15)
    return sc, ME, K
def sel(L): bpy.ops.object.select_all(action='DESELECT'); [(o.hide_set(False), o.select_set(True)) for o in L]; bpy.context.view_layer.objects.active = L[0]
if W == 'bake':
    R, spp = int(sys.argv[2]), int(sys.argv[3]); TOD = 'd' if 'day' in sys.argv else ''; sc, ME, K = prep(TOD); c = sc.cycles; o = bpy.data.objects['OKU|LM']
    def tgt(a):
        for m in o.data.materials: nt = m.node_tree; n = nt.nodes.get('BT') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BT'; n.image = a; nt.nodes.active = n
        o.data.uv_layers.active = o.data.uv_layers['LM']; o.data.uv_layers['UVMap'].active_render = True; sel([o])
    def img_(R): a = bpy.data.images.new('b', R, R, float_buffer=True, alpha=False); a.pixels.foreach_set(np.zeros(R * R * 4, np.float32)); return a
    def rd(a): q = np.zeros(R * R * 4, np.float32); a.pixels.foreach_get(q); return q.reshape(R, R, 4)[..., :3]
    a = img_(R); tgt(a); c.samples = spp; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, uv_layer='LM', margin=0, use_clear=False); q = rd(a); np.save(f'{S}/lm_oku{TOD}.npy', q); k = q.sum(-1) > 0; print('lm', k.mean().round(3), np.percentile(q[k].max(-1), [50, 90, 99]), round(time.time() - t0), flush=True)
    P = [o for o in ME if o.name.startswith('OKU|') and K(o)[1] == 'pv']; B = bpy.data.objects['oku_probe']; c.samples = 48
    def bk(L, f):
        r = {}
        for o in L:
            if 'bk' not in o.data.color_attributes: o.data.color_attributes.new('bk', 'FLOAT_COLOR', 'POINT')
            o.data.color_attributes.active_color = o.data.color_attributes['bk']; o.hide_render = False
        sel(L); bpy.ops.object.bake(type='DIFFUSE', pass_filter=f, target='VERTEX_COLORS')
        for o in L: q = np.zeros(len(o.data.vertices) * 4, np.float32); o.data.color_attributes['bk'].data.foreach_get('color', q); r[o.name] = q.reshape(-1, 4)[:, :3].copy()
        return r
    res = bk(P, {'DIRECT', 'INDIRECT'}); I = bk([B], {'INDIRECT'}); [setattr(l, 'hide_render', True) for l in bpy.data.objects if l.type == 'LIGHT' and l.get('rt')]; D = bk([B], {'DIRECT'}); res['probe'] = I[B.name] + D[B.name]; np.savez(f'{S}/pvoku{TOD}.npz', **res); print('格子', round(time.time() - t0), flush=True)
    if not TOD:   # よごれ・すれ
        a = img_(R); tgt(a); ng = bpy.data.node_groups['dirt']
        for m in o.data.materials:
            nt = m.node_tree; N = nt.nodes; d = N.new('ShaderNodeGroup'); d.node_tree = ng; cb = N.new('ShaderNodeCombineColor'); [nt.links.new(d.outputs[i], cb.inputs[i]) for i in range(3)]; e = N.new('ShaderNodeEmission'); nt.links.new(cb.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], [n for n in N if n.type == 'OUTPUT_MATERIAL'][0].inputs[0])
        sel([o]); c.samples = 6; bpy.ops.object.bake(type='EMIT', uv_layer='LM', margin=0, use_clear=False); np.save(f'{S}/mask_oku.npy', (np.clip(rd(a), 0, 1) * 255).astype(np.uint8)); print('mask', round(time.time() - t0))
if W == 'view':
    sc, ME, K = prep(0); c = sc.cycles; c.samples = int((sys.argv + ['24'])[3] if len(sys.argv) > 3 else 24); c.use_denoising = True; k = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(k); sc.camera = k; k.data.lens_unit = 'FOV'; k.data.angle = 1.35; sc.render.resolution_x, sc.render.resolution_y = 900, 560; sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = 1.0
    for i, (p, q) in enumerate((((-1.2, -2.3, 1.6), (-5, -2.4, 1.1)), ((-3.35, -.85, 1.65), (-5.6, -4.0, 1.0)), ((-6.1, -4.0, 1.65), (-3.2, -1.2, 1.1)))): k.location = p; k.rotation_euler = (Vector(q) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = sys.argv[2].replace('.png', f'{i}.png'); bpy.ops.render.render(write_still=True)
    print(round(time.time() - t0))
if W == 'pack':
    from PIL import Image; import cv2; from dn import oidn
    src = open(os.path.dirname(os.path.abspath(__file__)) + '/pack.py').read(); a = src.index('def fillhole'); b = src.index("if 'geo' in W"); exec(src[a:b])
    D = sys.argv[2]; Q = json.load(open(f'{S}/lm.json')); ok0 = np.load(f'{S}/lm_oku.npy').sum(-1) > 0
    for t in ('', 'd'): a = np.load(f'{S}/lm_oku{t}.npy'); ok = a.sum(-1) > 0; a = oidn(fillhole(a, ok).astype(np.float32)); m = float(np.percentile(a[ok].max(-1), 99.8)); Image.fromarray((np.clip(a / m, 0, 1) ** (1 / 3) * 255 + .5).astype('u1')[::-1]).save(f'{D}/t/lm_oku{t}.webp', quality=92, method=5); Q['oku' + t] = m
    a = np.load(f'{S}/mask_oku.npy'); a = fillhole(a.astype(np.float32), ok0); Image.fromarray(np.clip(a, 0, 255).astype('u1')[::-1]).save(f'{D}/t/mask_oku.webp', quality=84, method=5); json.dump(Q, open(f'{S}/lm.json', 'w'))
    sc = bopen('oku'); K = lambda o: json.loads(o['key']); L = [o for o in bpy.data.objects if o.name.startswith('OKU|')]; mx = json.load(open(f'{S}/geo.json'))['mx']; pv = {t: np.load(f'{S}/pvoku{t}.npz') for t in ('', 'd')}
    for o in L:
        k = K(o); me = o.data; [me.color_attributes.remove(c) for c in list(me.color_attributes)]; [me.attributes.remove(me.attributes[a]) for a in [a.name for a in me.attributes if a.name == 'dir']]
        if k[1] == 'pv':
            q = np.ones((len(me.vertices), 4), np.float32); q[:, :3] = np.clip(pv[''][o.name] / mx[''], 0, 1) ** (1 / 3); c = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', q.ravel()); me.color_attributes.active_color = c
            q = np.clip(pv['d'][o.name] / mx['d'], 0, 1) ** (1 / 3); vi = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); a = me.uv_layers.new(name='d0'); a.data.foreach_set('uv', q[vi][:, :2].astype(np.float32).ravel()); a = me.uv_layers.new(name='d1'); a.data.foreach_set('uv', np.c_[q[vi][:, 2], q[vi][:, 2] * 0].astype(np.float32).ravel())
        o.name = '~'.join([k[0].replace(':', '_'), k[1], 'oku']); o.hide_viewport = False; o.hide_set(False)
    [m.node_tree.nodes.clear() for m in bpy.data.materials]; exp(f'{S}/oku.glb', L, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True); print('glb', os.path.getsize(f'{S}/oku.glb') >> 10, 'KB')
    from bake_grid import GRID
    q = GRID['i']; nz, ny = len(q['z']), q['y'][2]; ys = q['y'][0] + q['y'][1] * np.arange(ny); inr = np.flatnonzero((ys > RY0 + .05) & (ys < RY1 - .05)); xs = q['x'][0] - q['x'][1] * (7 - np.arange(7)); inx = np.flatnonzero((xs > RX0) & (xs < RX1))
    for t in ('', 'd'):
        f = f'{D}/pb_i{t}.bin'; b = np.fromfile(f, 'f2'); nx = b.size // (6 * nz * ny * 4); b = b.reshape(6, nz, ny, nx, 4)[:, :, :, -12:]; a = pv[t]['probe'].reshape(nz, ny, 7, 6, 4, 3).mean(4)
        a = a[:, np.clip(np.arange(ny), inr[0], inr[-1])][:, :, np.clip(np.arange(7), inx[0], inx[-1])]   # 部屋の 外の 点は いちばん 近い 中の 点
        a = np.moveaxis(np.concatenate([a, np.ones((*a.shape[:-1], 1))], -1), 3, 0).astype('f2'); np.concatenate([a, b], 3).astype('f2').tofile(f); print('格子', t, nx, a[..., :3].mean(), b[..., :3].mean())
    g = json.load(open(f'{S}/geo.json'))
    for t in ('i', 'id'): g['grid'][t]['x'] = [q['x'][0] - 7 * q['x'][1], q['x'][1], 19]; g['grid'][t]['dim'][0] = 19
    json.dump(g, open(f'{S}/geo.json', 'w')); w = json.load(open(f'{D}/world.json')); w['geo'] = g; w['lm'] = Q; json.dump(w, open(f'{D}/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
