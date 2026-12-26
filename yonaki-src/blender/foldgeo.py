# すわった形を 客の glb へ 足す（fold.py の あと）。 S=… python foldgeo.py 名前
# 重なった布（上着と シャツ）が 別々に 動くと 突きぬけるので、近くの 布は まとめて 動かし、体の 内がわへは 沈めない
import bpy, sys, os, json, numpy as np; from scipy.spatial import cKDTree
S = os.environ['S']; who = sys.argv[1]; d = np.load(f'{S}/fold/{who}_d.npy').astype(float)
bpy.ops.wm.open_mainfile(filepath=f'{S}/ppl/{who}.blend'); o = bpy.data.objects['cloth']; me = o.data; K = o.shape_key_clear() if me.shape_keys else 0
n = len(me.vertices); X = np.zeros(n * 3); me.vertices.foreach_get('co', X); X = X.reshape(-1, 3); N = np.zeros(n * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3)
sk = bpy.data.objects['skin'].data; Y = np.zeros(len(sk.vertices) * 3); sk.vertices.foreach_get('co', Y); Y = Y.reshape(-1, 3); T = cKDTree(X)
r = .030; D = np.zeros_like(d); M = np.zeros_like(d)
for i, L in enumerate(T.query_ball_point(X, r * 2)): w = np.exp(-((X[L] - X[i]) ** 2).sum(1) / (2 * (r * .5) ** 2)); D[i] = (d[L] * w[:, None]).sum(0) / w.sum(); q = N[L] * w[:, None]; q = q[(N[L] @ N[i]) > -.2].sum(0); M[i] = q / (np.linalg.norm(q) + 1e-9)
k = (D * M).sum(1); D -= np.minimum(k, 0)[:, None] * M; dn = cKDTree(Y).query(X)[0]; top = X[:, 2] > np.percentile(X[:, 2], 99.5) - .10; f = np.where(top, np.clip((dn - .010) / .03, .15, 1), 1); D *= f[:, None]   # えり元は 動かしすぎない
o.shape_key_add(name='Basis'); s = o.shape_key_add(name='sit', from_mix=False); s.value = 0; s.data.foreach_set('co', (X + D).astype(np.float32).ravel()); print(who, 'mm', np.percentile(np.linalg.norm(D, axis=1) * 1000, [50, 90, 99]).round(1))
# 服の 下の 肌を 1cm 引っこめる（しわで 布が 動いても 突きぬけない ように）
so = bpy.data.objects['skin']; ny = np.zeros(len(Y) * 3); so.data.vertices.foreach_get('normal', ny); ny = ny.reshape(-1, 3); Yc = cKDTree(np.concatenate([X, X + D])); XX = np.concatenate([X, X + D]); cv = np.zeros(len(Y))
for i, L in enumerate(Yc.query_ball_point(Y, .035)):
    if L: v = XX[L] - Y[i]; h = v @ ny[i]; lt = np.linalg.norm(v - h[:, None] * ny[i], axis=1); cv[i] = np.any((h > -.012) & (h < .034) & (lt < .016))
# 手と 顔は さわらない
gn = {g.index: g.name for g in so.vertex_groups}; hs = np.array([sum(g.weight for g in v.groups if gn[g.group] == 'head' or gn[g.group][:2] in ('ey', 'ja', 'f1', 'f2', 'f3', 'f4', 'f5')) for v in so.data.vertices]); cv *= hs < .3; off = -ny * (cv * .010)[:, None]
for kb in ([k for k in so.data.shape_keys.key_blocks] if so.data.shape_keys else [None]):
    t_ = kb.data if kb else so.data.vertices; a_ = np.zeros(len(Y) * 3); t_.foreach_get('co', a_); t_.foreach_set('co', (a_.reshape(-1, 3) + off).astype('f4').ravel())
so.data.update(); print(who, '肌を 引っこめた', int(cv.sum()), '/', len(Y))
# ---- 顔と 目の 影（焼きこみ）
import cv2; from PIL import Image
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.light_settings.distance = .10; sc.render.bake.margin = 12
B_ = bpy.data.objects; skn, eye = B_['skin'], B_.get('eye'); im = bpy.data.images.new('ao', 1024, 1024, float_buffer=True); nt = skn.data.materials[0].node_tree; nd = nt.nodes.new('ShaderNodeTexImage'); nd.image = im; nt.nodes.active = nd
def pick(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
if eye: eye.hide_render = True
pick(skn); bpy.ops.object.bake(type='AO'); q = np.zeros(1024 * 1024 * 4, 'f4'); im.pixels.foreach_get(q); np.save(f'{S}/fold/{who}_ao.npy', q.reshape(1024, 1024, 4)[::-1, :, 0].astype('f2'))
if eye:
    eye.hide_render = False; c = eye.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); eye.data.color_attributes.active_color = c; pick(eye); la = [B_[n] for n in ('lash', 'brow') if n in B_]; [setattr(x, 'hide_render', True) for x in la]; sc.world.light_settings.distance = .03; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
# ---- 髪：絵の 毛なみを 読んで、その向きへ 細い 毛束を はやす
hr = B_['hair']; hm = hr.data; hp = json.load(open(f'{S}/ppl/{who}.json'))['hair']['tex']; TX = os.environ['MH'].rstrip('/') + '/textures/'; g = np.asarray(Image.open(TX + hp).convert('RGBA').resize((1024, 1024), 1), np.float32); al = g[..., 3] / 255; lu = g[..., :3].mean(2) * al
gx, gy = cv2.Sobel(lu, cv2.CV_32F, 1, 0), cv2.Sobel(lu, cv2.CV_32F, 0, 1); G_ = lambda x: cv2.GaussianBlur(x, (0, 0), 9); th = .5 * np.arctan2(2 * G_(gx * gy), G_(gx * gx) - G_(gy * gy)) + np.pi / 2   # 毛の 向き（絵の 中）
n = len(hm.vertices); X = np.zeros(n * 3); hm.vertices.foreach_get('co', X); X = X.reshape(-1, 3); hm.calc_loop_triangles(); m = len(hm.loop_triangles); tv = np.zeros(m * 3, int); hm.loop_triangles.foreach_get('vertices', tv); tv = tv.reshape(-1, 3); tl = np.zeros(m * 3, int); hm.loop_triangles.foreach_get('loops', tl); uv = np.zeros(len(hm.loops) * 2); hm.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)[tl.reshape(-1, 3)]
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12); e1, e2 = X[tv[:, 1]] - X[tv[:, 0]], X[tv[:, 2]] - X[tv[:, 0]]; fn = np.cross(e1, e2); ar = np.linalg.norm(fn, axis=1) / 2; vn = np.zeros_like(X); [np.add.at(vn, tv[:, i], fn) for i in range(3)]; vn = nz(vn)
d1, d2 = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; dt = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; dt = np.where(np.abs(dt) < 1e-12, 1e-12, dt); Tu = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / dt[:, None]; Tv = (e2 * d1[:, 0:1] - e1 * d2[:, 0:1]) / dt[:, None]
rg = np.random.default_rng(sum(map(ord, who))); NS = 40000; f = rg.choice(m, NS, p=ar / ar.sum()); r1, r2 = np.sqrt(rg.random(NS)), rg.random(NS); w = np.stack([1 - r1, r1 * (1 - r2), r1 * r2], 1); Pp = (X[tv[f]] * w[..., None]).sum(1); Np = nz((vn[tv[f]] * w[..., None]).sum(1)); q = (uv[f] * w[..., None]).sum(1) % 1; ix, iy = (q[:, 0] * 1023).astype(int), ((1 - q[:, 1]) * 1023).astype(int); t = th[iy, ix]; Dp = nz(Tu[f] * np.cos(t)[:, None] - Tv[f] * np.sin(t)[:, None]); ok = al[iy, ix] > .6
hc = (X[:, :3].max(0) + X.min(0)) / 2; zt = X[:, 2].max(); crown = np.array([X[:, 0].mean(), np.percentile(X[:, 1], 70), zt - .01]); Np *= np.sign(((Pp - (crown - [0, 0, .09])) * Np).sum(1))[:, None]
STY = {'short01': (.030, 1500, .0050), 'short02': (.036, 1700, .0055), 'short04': (.024, 1700, .0040), 'culturalibre_hair_02': (.045, 1500, .0060), 'ponytail01': (.070, 1100, .0022)}; key = next((k for k in STY if k in hp), None); LEN, CNT, LIFT = STY.get(key, (.110, 1500, .0020)); CNT = int(CNT * 1.8); LONG = LEN > .06
away = Pp - crown; away[:, 2] -= .02; sg = np.sign((Dp * away).sum(1)); Dp *= np.where(sg == 0, 1, sg)[:, None]; Dp = nz(Dp - Np * (Dp * Np).sum(1, keepdims=True)); Pp, Np, Dp = Pp[ok], Np[ok], Dp[ok]; T = cKDTree(Pp)
nn = T.query(Pp, 14)[1]; Dp = nz(Dp[nn].mean(1) + Dp * .3)   # まわりと そろえる
def base(P_): return T.query(P_)[1]
i0 = rg.choice(len(Pp), CNT, replace=False); P_ = Pp[i0].copy(); D_ = Dp[i0].copy(); L_ = LEN * rg.uniform(.6, 1.25, CNT); LF = LIFT * rg.uniform(.35, 1.5, CNT); tw = rg.uniform(-1, 1, CNT) * (.10 if LONG else .30); SG = 5 if LONG else 4; pts, nrs = [], []
for j in range(SG + 1):
    k = base(P_); N_ = Np[k]; u = j / SG; pts.append(Pp[k] * .0 + P_ + N_ * (LF * u ** 1.6 + .0008)[:, None]); nrs.append(N_); D_ = nz(D_ * .65 + Dp[k] * .35 + np.cross(N_, D_) * (tw * .12)[:, None]); D_ = nz(D_ - N_ * (D_ * N_).sum(1, keepdims=True)); nx = P_ + D_ * (L_ / SG)[:, None]; fr = np.linalg.norm(nx - Pp[base(nx)], axis=1); nx = np.where((fr > (.007 if LEN > .06 else .013))[:, None], P_ + (nx - P_) * .18, nx); k2 = base(nx); off = ((nx - Pp[k2]) * Np[k2]).sum(1, keepdims=True); P_ = nx - Np[k2] * np.clip(off, -.004, .004) * (np.linalg.norm(nx - Pp[k2], axis=1, keepdims=True) < .012)
pts, nrs = np.array(pts), np.array(nrs); V_, F_, U_, C_, NV = [], [], [], [], []; wd = rg.uniform(.0016, .0034, CNT) * (1.5 if LONG else 1); u0 = rg.uniform(.03, .90, CNT); sh = rg.uniform(.84, 1.10, CNT)
for j in range(SG + 1):
    tg = nz(pts[min(j + 1, SG)] - pts[max(j - 1, 0)]); sd = nz(np.cross(nrs[j], tg)); h = wd * (1 - .55 * (j / SG) ** 2)
    for s_, uu in ((-1, 0), (1, .035)): V_.append(pts[j] + sd * (s_ * h)[:, None]); U_.append(np.stack([u0 + uu, np.full(CNT, .50 - .49 * j / SG)], 1)); C_.append(np.repeat((sh * (.50 + .55 * min(1, j / 2.5)))[:, None], 3, 1)); NV.append(nz(nrs[j] + sd * s_ * .35))
Vv = np.array(V_).transpose(1, 0, 2).reshape(-1, 3); Uu = np.array(U_).transpose(1, 0, 2).reshape(-1, 2); Cc = np.array(C_).transpose(1, 0, 2).reshape(-1, 3); nv_ = np.array(NV).transpose(1, 0, 2).reshape(-1, 3); a0 = 2 * (SG + 1); F_ = np.concatenate([np.array([[a, a + 2, a + 3, a + 1] for a in range(0, 2 * SG, 2)]) + i * a0 for i in range(CNT)])
nm = bpy.data.meshes.new('lock'); nm.from_pydata(Vv.tolist(), [], F_.tolist()); lp = np.zeros(len(nm.loops), int); nm.loops.foreach_get('vertex_index', lp); ul = nm.uv_layers.new(name='UVMap'); ul.data.foreach_set('uv', Uu[lp].astype('f4').ravel()); ca = nm.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[Cc, np.ones(len(Cc))].astype('f4').ravel()); nm.color_attributes.active_color = ca; nm.shade_smooth(); nm.normals_split_custom_set_from_vertices(nv_.tolist()); mt = bpy.data.materials.new('lock'); nm.materials.append(mt); lk = bpy.data.objects.new('lock', nm); sc.collection.objects.link(lk)
W_ = np.zeros((n, len(hr.vertex_groups)))
for v in hm.vertices:
    for g_ in v.groups: W_[v.index, g_.group] = g_.weight
kk = cKDTree(X).query(Vv)[1]; [ (lambda gg, wv: [gg.add([int(i)], float(wv[i]), 'REPLACE') for i in np.nonzero(wv > .02)[0]])(lk.vertex_groups.new(name=g_.name), W_[kk, g_.index]) for g_ in hr.vertex_groups ]
rig = B_['rig']; lk.modifiers.new('a', 'ARMATURE').object = rig; lk.parent = rig; print(who, '毛束', CNT, len(nm.polygons))
if 'view' in sys.argv:
    bpy.ops.object.select_all(action='DESELECT'); sc.cycles.samples = 40; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.05, .04, .035, 1); cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); from mathutils import Vector; c0 = Vector(crown - [0, .05, .08]); cam.location = c0 + Vector((-.45, -.75, .18)); cam.rotation_euler = (c0 - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 85; sc.camera = cam; li = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); sc.collection.objects.link(li); li.data.energy = 14; li.data.size = .3; li.location = c0 + Vector((-.5, -.6, .9)); li.rotation_euler = (c0 - li.location).to_track_quat('-Z', 'Y').to_euler(); sc.world.color = (.15, .15, .15); sc.render.resolution_x = sc.render.resolution_y = 520; sc.render.filepath = f'{S}/fold/{who}_h.png'; bpy.ops.render.render(write_still=True)
for m in bpy.data.materials: m.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=f'{S}/ppl/{who}.glb', export_format='GLB', export_yup=True, export_morph=True, export_morph_normal=False, export_skins=True, export_apply=False, export_animations=False, export_normals=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
