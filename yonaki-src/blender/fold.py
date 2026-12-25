# 服の しわ：すわって 腕を出した 姿勢まで 布の計算で 動かし、できた しわを 服の 絵（法線）に 写す
# S=作業場所 python fold.py 名前 [view]  → S/fold/名前.npz（uv の 絵：法線の かたむき2・くぼみ1）
import bpy, sys, os, numpy as np, math, time; from mathutils import Matrix, Vector
S = os.environ['S']; who = sys.argv[1]; VIEW = 'view' in sys.argv; T0 = time.time(); os.makedirs(S + '/fold', exist_ok=True)
G = lambda k, d: float(os.environ.get(k, d)); N1, N2 = 26, int(G('END', 36)); RES = 1024
bpy.ops.wm.open_mainfile(filepath=f'{S}/ppl/{who}.blend'); sc = bpy.context.scene; o = bpy.data.objects['cloth']; rig = bpy.data.objects['rig']; sc.frame_start = 1; sc.frame_end = N2
for x in list(bpy.data.objects):
    if x.type == 'MESH' and x.name not in ('cloth', 'skin'): bpy.data.objects.remove(x)
if o.data.shape_keys: o.shape_key_clear()
bpy.context.view_layer.objects.active = o; o.select_set(True)
nb = len(o.data.vertices); lv = 2 if len(o.data.polygons) < 6000 else 1; m = o.modifiers.new('s', 'SUBSURF'); m.levels = lv; m.render_levels = lv; o.modifiers.move(1, 0); bpy.ops.object.modifier_apply(modifier='s'); n = len(o.data.vertices)
# 姿勢：骨の 向きを 決めて 上から 順に まわす
D = {}
for s, g in (('L', 1), ('R', -1)): D['thigh' + s] = (g * .16, -1, -.05); D['shin' + s] = (g * .02, .12, -1); D['foot' + s] = (0, -1, -.4); D['arm' + s] = (g * .22, -.50, -.84); D['fore' + s] = (-g * .45, -.88, .16)
D['spine'] = (0, -.10, 1); D['chest'] = (0, -.16, 1)
B = rig.data.bones; Rr = {}; hd = {}
for b in B:   # 親から 順
    p = b.parent; R0 = Rr[p.name] if p else Matrix.Identity(3); hd[b.name] = hd[p.name] + R0 @ (b.head_local - p.head_local) if p else b.head_local.copy(); d = (R0 @ (b.tail_local - b.head_local)).normalized(); Rr[b.name] = (d.rotation_difference(Vector(D[b.name]).normalized()).to_matrix() @ R0) if b.name in D else R0
def pose(k):
    for b in B:
        q = Matrix.Identity(3).to_quaternion().slerp(Rr[b.name].to_quaternion(), k).to_matrix(); p = b.parent
        # k の時の 頭の 位置も 順に
        H[b.name] = (H[p.name] + Q[p.name] @ (b.head_local - p.head_local)) if p else b.head_local.copy(); Q[b.name] = q; M = Matrix.Translation(H[b.name]) @ (q @ b.matrix_local.to_3x3()).to_4x4(); pb = rig.pose.bones[b.name]; pb.matrix_basis = b.convert_local_to_pose(M, b.matrix_local, parent_matrix=PM[p.name] if p else Matrix.Identity(4), parent_matrix_local=p.matrix_local if p else Matrix.Identity(4), invert=True); PM[b.name] = M
for f in range(1, N1 + 1, 5): k = (f - 1) / (N1 - 1); k = k * k * (3 - 2 * k); H, Q, PM = {}, {}, {}; pose(k); [(pb.keyframe_insert('location', frame=f), pb.keyframe_insert('rotation_quaternion', frame=f)) for pb in rig.pose.bones]
vg = o.vertex_groups.new(name='pin'); vg.add(list(range(n)), G('PIN', .25), 'REPLACE')
c = o.modifiers.new('c', 'CLOTH'); t = c.settings; t.quality = int(G('QU', 4)); t.mass = .25; t.tension_stiffness = t.compression_stiffness = G('TEN', 18); t.shear_stiffness = G('SHE', 6); t.bending_stiffness = G('BEN', 15); t.vertex_group_mass = 'pin'; t.pin_stiffness = 1; t.shrink_min = -G('GROW', .033); t.tension_damping = t.compression_damping = 8; t.air_damping = 2; c.collision_settings.use_collision = False; c.point_cache.frame_start = 1; c.point_cache.frame_end = N2
dg = bpy.context.evaluated_depsgraph_get()
def co(): dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).data; a = np.zeros(n * 3); e.vertices.foreach_get('co', a); return a.reshape(-1, 3)
for f in range(1, N2 + 1): sc.frame_set(f)
P1 = co(); c.show_viewport = False; bpy.context.view_layer.update(); P0 = co(); print(who, n, '計算', round(time.time() - T0), '秒 ずれ mm', np.percentile(np.linalg.norm(P1 - P0, axis=1) * 1000, [50, 90, 99]).round(1))
me = o.data; me.calc_loop_triangles(); nt = len(me.loop_triangles); tr = np.zeros(nt * 3, int); me.loop_triangles.foreach_get('vertices', tr); tr = tr.reshape(-1, 3); tl = np.zeros(nt * 3, int); me.loop_triangles.foreach_get('loops', tl); tl = tl.reshape(-1, 3); uv = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)[tl]
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def vn(P): f = np.cross(P[tr[:, 1]] - P[tr[:, 0]], P[tr[:, 2]] - P[tr[:, 0]]); a = np.zeros_like(P); [np.add.at(a, tr[:, i], f) for i in range(3)]; return nz(a)
A0, A1 = vn(P0), vn(P1); e1, e2 = P0[tr[:, 1]] - P0[tr[:, 0]], P0[tr[:, 2]] - P0[tr[:, 0]]; d1, d2 = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; dt = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; ok = np.abs(dt) > 1e-12; r = np.where(ok, 1 / np.where(ok, dt, 1), 0)[:, None]; Tg = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) * r; Bg = (e2 * d1[:, 0:1] - e1 * d2[:, 0:1]) * r
hgt = ((P1 - P0) * A0).sum(1)   # くぼみ：まわりの 平均より 低い所
lo = hgt.copy()
for _ in range(14): s = np.zeros(n); k = np.zeros(n); [(np.add.at(s, tr[:, i], lo[tr[:, (i + 1) % 3]]), np.add.at(k, tr[:, i], 1)) for i in range(3)]; lo = s / np.maximum(k, 1)
cav = (hgt - lo) * 1000
acc = np.zeros((RES, RES, 3)); wt = np.zeros((RES, RES)); area = np.abs(dt) / 2 * RES * RES; K = [2, 4, 8, 16, 40]; done = np.zeros(nt, bool)
for q in K:
    use = ~done & ((area < q * q * .30) | (q == K[-1])); done |= use; ix = np.nonzero(use)[0]
    if not len(ix): continue
    g = [((i + 1 / 3) / q, (j + 1 / 3) / q) for i in range(q) for j in range(q - i)]
    for a, b in g:
        w = np.array([1 - a - b, a, b]); p = (uv[ix] * w[None, :, None]).sum(1) * RES; n0 = nz((A0[tr[ix]] * w[None, :, None]).sum(1)); n1 = nz((A1[tr[ix]] * w[None, :, None]).sum(1)); cv = (cav[tr[ix]] * w).sum(1); tt = nz(Tg[ix] - n0 * (Tg[ix] * n0).sum(1, keepdims=True)); bb = nz(Bg[ix] - n0 * (Bg[ix] * n0).sum(1, keepdims=True)); z = np.maximum((n1 * n0).sum(1), .25); v = np.stack([(n1 * tt).sum(1) / z, (n1 * bb).sum(1) / z, cv], 1); x = p[:, 0].astype(int) % RES; y = p[:, 1].astype(int) % RES; np.add.at(acc, (y, x), v); np.add.at(wt, (y, x), 1)
a3 = np.linalg.norm(np.cross(e1, e2), axis=1) / 2; au = np.abs(dt) / 2; den = float(np.sqrt(a3.sum() / au.sum())); np.savez_compressed(f'{S}/fold/{who}.npz', a=acc.astype('f4'), w=wt.astype('f4'), den=den); print(who, 'uv1あたり', round(den, 2), 'm 埋まり', round(float((wt > 0).mean()), 3), 'かたむき', np.percentile(np.hypot(acc[..., 0], acc[..., 1])[wt > 0] / wt[wt > 0], [50, 90, 99]).round(2), round(time.time() - T0), '秒')
# 形の 変化（すわった時の しわ）を 元の姿勢へ もどして とっておく
bw = np.zeros((nb, len(B))); bi = {b.name: i for i, b in enumerate(B)}; gi = [bi.get(g.name, -1) for g in o.vertex_groups]
for v in o.data.vertices[:nb]:
    for g in v.groups:
        if gi[g.group] >= 0: bw[v.index, gi[g.group]] += g.weight
bw /= np.maximum(bw.sum(1, keepdims=True), 1e-9); RM = np.array([np.array(Rr[b.name]) for b in B]); Rv = np.einsum('vb,bij->vij', bw, RM); u_, _, vt = np.linalg.svd(Rv); Rv = u_ @ vt; d = np.einsum('vji,vj->vi', Rv, (P1 - P0)[:nb]); l = np.linalg.norm(d, axis=1, keepdims=True); d *= np.minimum(1, .022 / np.maximum(l, 1e-6)) ; np.save(f'{S}/fold/{who}_d.npy', d.astype('f4'))
if VIEW:
    c.show_viewport = True; W, H_ = 420, 520; out = []
    for P_ in (P0, P1):
        x = bpy.data.meshes.new('v'); x.from_pydata(P_.tolist(), [], tr.tolist()); x.shade_smooth(); q = bpy.data.objects.new('v', x); sc.collection.objects.link(q); q.location.x = 1.0 * len(out); out.append(q)
    mt = bpy.data.materials.new('k'); mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.3, .3, .28, 1); [q.data.materials.append(mt) for q in out]
    o.hide_render = True; [setattr(x, 'hide_render', True) for x in bpy.data.objects if x.name in ('skin', 'cloth')]
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); cam.location = (.5 + G('CX', -.9), G('CY', -2.3), 1.7); cam.rotation_euler = (Vector((.5, -.15, 1.0)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 48; sc.camera = cam
    L = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); sc.collection.objects.link(L); L.data.energy = 90; L.data.size = .5; L.location = (-1.2, -.8, 2.6); L.rotation_euler = (Vector((.5, 0, 1)) - L.location).to_track_quat('-Z', 'Y').to_euler(); sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.color = (.05, .05, .05)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.render.resolution_x = 900; sc.render.resolution_y = 560; sc.render.filepath = f'{S}/fold/{who}.png'; bpy.ops.render.render(write_still=True)
