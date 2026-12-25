# Blender（bpy）で つかう 共通の 道具
import bpy, math, numpy as np
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
D = bpy.data
rng = np.random.default_rng(7)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; w = D.worlds.new('w'); s.world = w; w.use_nodes = True
    return s

def link(o, col=None):
    (col or bpy.context.scene.collection).objects.link(o); return o

class NT:
    """ノードを 短く 書くための 入れもの"""
    def __init__(self, tree): self.t = tree; self.n = tree.nodes; self.l = tree.links
    def add(self, ty, inp=None, **kw):
        n = self.n.new(ty)
        for k, v in kw.items(): setattr(n, k, v)
        for k, v in (inp or {}).items(): self.set(n.inputs[k], v)
        return n
    def set(self, sock, v):
        if isinstance(v, bpy.types.NodeSocket): self.l.new(v, sock)
        elif isinstance(v, bpy.types.Node): self.l.new(v.outputs[0], sock)
        else:
            if sock.type == 'RGBA' and len(v) == 3: v = (*v, 1)
            sock.default_value = v
    def noise(self, vec, scale, detail=6, rough=.55, dist=0, out=0):
        return self.add('ShaderNodeTexNoise', {'Vector': vec, 'Scale': scale, 'Detail': detail, 'Roughness': rough, 'Distortion': dist}).outputs[out]
    def vor(self, vec, scale, feature='F1', out='Distance', rnd=1.0):
        return self.add('ShaderNodeTexVoronoi', {'Vector': vec, 'Scale': scale, 'Randomness': rnd}, feature=feature).outputs[out]
    def ramp(self, fac, stops, interp='LINEAR'):
        n = self.add('ShaderNodeValToRGB', {'Fac': fac}); r = n.color_ramp; r.interpolation = interp
        while len(r.elements) < len(stops): r.elements.new(.5)
        for e, (p, c) in zip(r.elements, stops): e.position = p; e.color = (*c, 1) if hasattr(c, '__len__') else (c, c, c, 1)
        return n.outputs[0]
    def math(self, op, a, b=0.0, clamp=False):
        n = self.add('ShaderNodeMath', operation=op, use_clamp=clamp); self.set(n.inputs[0], a); self.set(n.inputs[1], b); return n.outputs[0]
    def mix(self, f, a, b, blend='MIX'):
        n = self.add('ShaderNodeMix', data_type='RGBA', blend_type=blend); self.set(n.inputs[0], f); self.set(n.inputs[6], a); self.set(n.inputs[7], b); return n.outputs[2]
    def bump(self, h, strength=.4, dist=.01, normal=None):
        i = {'Height': h, 'Strength': strength, 'Distance': dist}
        if normal is not None: i['Normal'] = normal
        return self.add('ShaderNodeBump', i).outputs[0]

def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)

def mat(name, fn, disp=False):
    m = D.materials.new(name); m.use_nodes = True; t = NT(m.node_tree); t.n.clear()
    out = t.add('ShaderNodeOutputMaterial'); b = t.add('ShaderNodeBsdfPrincipled'); t.l.new(b.outputs[0], out.inputs[0])
    t.co = t.add('ShaderNodeTexCoord'); t.geo = t.add('ShaderNodeNewGeometry'); t.b = b; t.out = out
    fn(t, b)
    if disp: m.displacement_method = 'BOTH'
    return m

def mesh_obj(name, v, f, smooth=True, col=None):
    me = D.meshes.new(name); me.from_pydata([tuple(x) for x in v], [], [tuple(x) for x in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return link(D.objects.new(name, me), col)

def apply_mods(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = D.meshes.new_from_object(o.evaluated_get(dg)); old = o.data; o.modifiers.clear()
    mats = [m for m in old.materials]; o.data = me
    if hasattr(me, 'materials') and not len(me.materials):
        for m in mats: me.materials.append(m)
    return o

def blob(name, parts, voxel=.012, smooth=12, res=.03):
    """楕円の 集まりを なめらかに つないで 1つの 体に する。parts=[(中心,(rx,ry,rz),(回転),...)]"""
    objs = []
    for i, p in enumerate(parts):
        c, r = p[0], p[1]; rot = p[2] if len(p) > 2 else (0, 0, 0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, location=c, rotation=rot); o = bpy.context.object; o.scale = r; objs.append(o)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o = bpy.context.object; o.name = name
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = smooth
    apply_mods(o); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o

def npmesh(o):
    me = o.data; n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); no = np.empty(n * 3); me.vertices.foreach_get('normal', no); me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t)
    return v.reshape(-1, 3), no.reshape(-1, 3), t.reshape(-1, 3)

def sample(o, n, dens=None):
    v, no, t = npmesh(o); a = v[t]; cr = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); ar = np.linalg.norm(cr, axis=1)
    if dens is not None: ar = ar * dens(a.mean(1))
    i = rng.choice(len(t), n, p=ar / ar.sum()); r1, r2 = np.sqrt(rng.random(n)), rng.random(n); w = np.stack([1 - r1, r1 * (1 - r2), r1 * r2], 1)[:, :, None]
    N = (no[t[i]] * w).sum(1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    return (a[i] * w).sum(1), N

def vnoise3(p, s):
    return np.array([noise.noise_vector(Vector(x * s)) for x in p])

def fur(name, o, n, length, comb, color, mt, width=.0011, seg=6, clump=.55, wild=.25, lift=.45, dens=None, ncl=None):
    """毛：表面の点から 1本ずつ のばす。length(p)=長さ comb(p)=ねかせる向き color(p)=色（どれも 配列）"""
    P, N = sample(o, n, dens); L = length(P) * (.7 + .6 * rng.random(n)); C = comb(P); C = C - N * (C * N).sum(1)[:, None]; C /= np.linalg.norm(C, axis=1)[:, None] + 1e-9
    ncl = ncl or n // 45; cp = P[rng.choice(n, ncl)]
    from mathutils.kdtree import KDTree
    kd = KDTree(ncl); [kd.insert(c, i) for i, c in enumerate(cp)]; kd.balance(); ci = np.array([kd.find(p)[1] for p in P]); ck = rng.normal(size=(ncl, 3)) * .28
    nz = vnoise3(cp, 5)[ci] * .7; dirs = N * lift + C + ck[ci] + nz * .45 + rng.normal(size=(n, 3)) * wild * .5; dirs /= np.linalg.norm(dirs, axis=1)[:, None]
    pts = np.empty((n, seg, 3)); cur = P - N * .001; d = N * .9 + dirs * .5; d /= np.linalg.norm(d, axis=1)[:, None]; tgt = cp[ci] + dirs * L[:, None]
    for k in range(seg):
        pts[:, k] = cur; t = (k + 1) / seg; d = d * .55 + dirs * .5 + np.array([0, 0, -.16 * t]) ; d /= np.linalg.norm(d, axis=1)[:, None]; cur = cur + d * (L / seg)[:, None]
        cur = cur + (tgt - cur) * (clump * t * t * .5)
    cu = D.hair_curves.new(name); cu.add_curves([seg] * n); cu.attributes['position'].data.foreach_set('vector', pts.reshape(-1).astype('f'))
    r = np.tile(np.linspace(1, .12, seg) * width * .5, n) * np.repeat(.7 + .6 * rng.random(n), seg); a = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', r.astype('f'))
    col = np.clip(color(P) * (1 + (rng.random((n, 1)) - .5) * .5) * (.85 + .3 * rng.random((ncl, 1)))[ci], 0, 1); a = cu.attributes.new('hc', 'FLOAT_COLOR', 'CURVE'); a.data.foreach_set('color', np.concatenate([col, np.ones((n, 1))], 1).reshape(-1).astype('f'))
    cu.materials.append(mt); h = link(D.objects.new(name, cu)); h.parent = o.parent; return h

def hair_mat(name, rough=.32, random=.25, wet=0):
    m = D.materials.new(name); m.use_nodes = True; t = NT(m.node_tree); t.n.clear(); out = t.add('ShaderNodeOutputMaterial'); a = t.add('ShaderNodeAttribute', attribute_name='hc')
    b = t.add('ShaderNodeBsdfHairPrincipled', model='CHIANG', parametrization='COLOR'); t.set(b.inputs['Color'], a.outputs['Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Radial Roughness'].default_value = .45; b.inputs['Random Roughness'].default_value = random; b.inputs['Coat'].default_value = wet; t.l.new(b.outputs[0], out.inputs[0]); return m

def eye(name, c, r, look, iris=(.16, .06, .015), parent=None):
    """目：ぬれた 角膜＋こうさい＋ひとみ"""
    q = Vector(look).normalized().to_track_quat('Z', 'Y')
    def f(t, b):
        o = t.co.outputs['Object']; s = t.add('ShaderNodeSeparateXYZ', {0: o}); an = t.math('ARCTAN2', s.outputs[1], s.outputs[0]); rr = t.add('ShaderNodeVectorMath', {0: t.add('ShaderNodeCombineXYZ', {0: s.outputs[0], 1: s.outputs[1]})}, operation='LENGTH').outputs['Value']
        fib = t.noise(t.add('ShaderNodeCombineXYZ', {0: t.math('MULTIPLY', an, 6.0), 1: t.math('MULTIPLY', rr, 2.0)}), 3.0, 4); irisc = t.mix(fib, tuple(x * .35 for x in iris), tuple(min(1, x * 2.2) for x in iris))
        c = t.mix(t.ramp(rr, [(.40, 0), (.46, 1)]), (.002, .002, .002), irisc); c = t.mix(t.ramp(rr, [(.74, 0), (.82, 1)]), c, (.012, .006, .004)); front = t.ramp(s.outputs[2], [(.0, 0), (.05, 1)]); t.set(b.inputs['Base Color'], t.mix(front, (.02, .01, .01), c)); b.inputs['Roughness'].default_value = .25; b.inputs['Coat Weight'].default_value = .3; b.inputs['Specular IOR Level'].default_value = .25; b.inputs['Coat Roughness'].default_value = .03; b.inputs['Coat IOR'].default_value = 1.45
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, location=c); o = bpy.context.object; o.name = name; o.scale = (r, r, r); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; bpy.ops.object.shade_smooth(); o.data.materials.append(mat(name, f)); o.parent = parent; return o

def tube(name, pts, rad, mt=None, seg=16, res=8):
    cu = D.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = seg // 4; cu.resolution_u = res; cu.use_fill_caps = True; s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = min(4, len(pts))
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = rad[i] if hasattr(rad, '__len__') else rad
    o = link(D.objects.new(name, cu)); 
    if mt: cu.materials.append(mt)
    return o

def rope(name, path, r, mt, twist=7.0, strands=3, samples=None):
    """本物と 同じ 3つよりの 綱（より糸 1本ずつを 立体で つくる）"""
    path = np.array(path, float); seg = np.linalg.norm(np.diff(path, axis=0), axis=1); s = np.concatenate([[0], np.cumsum(seg)]); n = samples or max(12, int(s[-1] / (r * .55))); u = np.linspace(0, s[-1], n); P = np.stack([np.interp(u, s, path[:, k]) for k in range(3)], 1)
    for _ in range(3): P[1:-1] = (P[:-2] + P[1:-1] * 2 + P[2:]) / 4
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; up = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([1., 0, 0]); A = np.empty_like(P); a = np.cross(T[0], up); a /= np.linalg.norm(a)
    for i in range(n): a = a - T[i] * a.dot(T[i]); a /= np.linalg.norm(a) + 1e-9; A[i] = a
    B = np.cross(T, A); out = []
    for k in range(strands):
        ph = u / r * (TAU / twist) + k * TAU / strands; Q = P + (A * np.cos(ph)[:, None] + B * np.sin(ph)[:, None]) * r * .52; out.append(tube(f'{name}{k}', Q, r * .56, mt, seg=12, res=2))
    return out
TAU = math.tau

def render(path, w, h, spp, thr=.012, look='AgX - Medium High Contrast', exposure=0, blur=False):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = thr; c.use_denoising = True
    try: c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    except Exception as e: print('OIDN?', e)
    c.max_bounces = 10; c.diffuse_bounces = 4; c.glossy_bounces = 4; c.transmission_bounces = 8; c.transparent_max_bounces = 16; c.volume_bounces = 0; c.sample_clamp_indirect = 8; c.caustics_reflective = False; c.caustics_refractive = False
    r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 100; s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = look
    except Exception as e: print('look?', e)
    s.view_settings.exposure = exposure; r.use_motion_blur = blur; r.filepath = path; r.use_persistent_data = False; r.hair_type = 'STRAND' if hasattr(r, 'hair_type') and 0 else getattr(r, 'hair_type', 'STRAND')
    bpy.ops.render.render(write_still=True)
