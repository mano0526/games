# 主人公（うしろ姿）：法被は 布シミュレーション、髪と 綱は 1本ずつ
from lib import *
import os
TEX = os.environ.get('TEXDIR', '')
import bmesh
def build(at, FAST=True):
    root = link(D.objects.new('hero', None)); skin = mat('skin', lambda t, b: (t.set(b.inputs['Base Color'], t.mix(t.noise(t.co.outputs['Object'], 9, 6), (.30, .135, .075), (.46, .235, .145))), t.set(b.inputs['Roughness'], t.ramp(t.noise(t.co.outputs['Object'], 90, 4), [(.3, .38), (.7, .56)])), b.inputs['Subsurface Weight'].__setattr__('default_value', .18), b.inputs['Subsurface Radius'].__setattr__('default_value', (.012, .004, .002)), t.set(b.inputs['Normal'], t.bump(t.vor(t.co.outputs['Object'], 420), .18, .0006))))
    # 体（布が 当たる 相手）
    B = [((0, 0, 1.18), (.165, .105, .2)), ((0, -.01, 1.36), (.19, .11, .12)), ((0, .01, .98), (.15, .115, .13)), ((0, .015, 1.5), (.062, .062, .1)), ((0, 0, 1.44), (.13, .07, .05))]
    AR, AL = [(.182, .0, 1.375), (.262, .03, 1.14), (.25, -.19, 1.02)], [(-.182, .0, 1.375), (-.27, .02, 1.12), (-.3, -.09, .9)]
    def limb(a, b, r0, r1, n=7): return [((tuple(np.array(a) + (np.array(b) - np.array(a)) * t)), (r0 + (r1 - r0) * t,) * 3) for t in np.linspace(0, 1, n)]
    for A in (AR, AL): B += limb((A[0][0] * .25, .012, 1.452), A[0], .05, .058) + limb(A[0], A[1], .058, .046) + limb(A[1], A[2], .043, .031)
    body = blob('hero_body', B, .012, 5); body.data.materials.append(skin); body.parent = root
    legs = blob('hero_legs', [((0, .01, .93), (.165, .125, .1))] + sum([limb((s * .09, .01, .88), (s * .105, -.01, .48), .1, .072, 9) + limb((s * .105, -.01, .48), (s * .11, .02, .14), .075, .066, 9) for s in (1, -1)], []), .012, 4); legs.parent = root
    v, n, t = npmesh(legs); w = np.sin(v[:, 2] * 62 + vnoise3(v, 6)[:, 0] * 7) * np.exp(-((v[:, 2] - .47) / .16) ** 2) + vnoise3(v, 13)[:, 1] * 1.1; v += n * (w * .0055)[:, None]; legs.data.vertices.foreach_set('co', v.ravel())
    def cloth(c1, c2, scale=950, wear=(.4, .4, .42)):
        def f(t, b):
            o = t.co.outputs['Object']; s = t.add('ShaderNodeSeparateXYZ', {0: o}); wx = t.math('SINE', t.math('MULTIPLY', t.math('ADD', s.outputs[0], s.outputs[1]), scale * 2)); wz = t.math('SINE', t.math('MULTIPLY', s.outputs[2], scale * 2)); wv = t.math('MULTIPLY', wx, wz); slub = t.noise(t.add('ShaderNodeMapping', {'Vector': o, 'Scale': (18, 18, 260)}), 1, 5, .6); c = t.mix(t.math('ADD', t.math('MULTIPLY', slub, .7), t.math('MULTIPLY', wv, .16)), c1, c2); c = t.mix(t.math('MULTIPLY', t.ramp(t.geo.outputs['Pointiness'], [(.5, 0), (.6, 1)]), t.ramp(t.noise(o, 25, 6), [(.4, .1), (.7, .75)])), c, wear); c = t.mix(t.ramp(t.noise(o, 5, 9, .7), [(.56, 0), (.8, .5)]), c, (.045, .032, .02)); 
            if TEX:   # ぬのの スキャン
                m_ = t.add('ShaderNodeMapping', {'Vector': o, 'Scale': (3.2,) * 3}); im = lambda k, cs: (lambda i: (setattr(i.colorspace_settings, 'name', 'Non-Color') if cs else None, t.add('ShaderNodeTexImage', {'Vector': m_}, image=i, projection='BOX', projection_blend=.4).outputs[0])[1])(D.images.load(f'{TEX}/{k}', check_existing=True)); lum = t.add('ShaderNodeRGBToBW', {0: im('fabric_diff.jpg', False)}).outputs[0]; c = t.mix(1.0, c, t.ramp(lum, [(.0, .3), (.32, 1.25)]), 'MULTIPLY'); slub = t.math('MULTIPLY', im('fabric_disp.jpg', True), 2.5); wv = 0.0
            t.set(b.inputs['Base Color'], c); b.inputs['Roughness'].default_value = .88; b.inputs['Sheen Weight'].default_value = .06; b.inputs['Sheen Roughness'].default_value = .5; t.set(b.inputs['Normal'], t.bump(t.math('ADD', wv, slub), .45, .0012)); return c, o, t, b
        return f
    legs.data.materials.append(mat('pants', cloth((.13, .105, .075), (.27, .225, .165))))
    # 法被：大きめの 筒を きせて 重力で 落とす
    C = [((0, 0, z), (.215 + (1.42 - z) * .09, .145 + (1.42 - z) * .1, .09)) for z in np.linspace(.84, 1.36, 12)] + [((0, 0, 1.43), (.14, .09, .045))]
    for A in (AR, AL): C += limb((A[0][0] * .3, .012, 1.448), (A[0][0], A[0][1], A[0][2] + .004), .062, .068, 7) + limb((A[0][0], A[0][1], A[0][2] + .004), A[1], .068, .09, 9) + limb(A[1], tuple(np.array(A[1]) + (np.array(A[2]) - np.array(A[1])) * .38), .09, .105, 4)
    coat = blob('happi', C, .0115 if FAST else .0095, 5); bm = bmesh.new(); bm.from_mesh(coat.data); kill = []
    for f in bm.faces:
        c = f.calc_center_median(); k = c.z < .845 or (c.z > 1.455 and abs(c.x) < .085) or (c.y < -.06 and abs(c.x) < .035 + max(0, c.z - 1.2) * .12)
        for A in (AR, AL):
            a, b_ = Vector(A[1]), Vector(A[2]); d = (b_ - a).normalized(); q = (c - a).dot(d)
            if q > .115 and ((c - a) - d * q).length < .16: k = True
        if k: kill.append(f)
    bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(coat.data); bm.free(); vg = coat.vertex_groups.new(name='pin'); v, n, t = npmesh(coat)
    for i, p in enumerate(v):
        w = 1.0 if p[2] > 1.445 - abs(p[0]) * .3 and abs(p[0]) < .15 else .0
        if 1.0 < p[2] < 1.045 and abs(p[0]) < .2: w = .85   # 帯の 所
        if w: vg.add([i], w, 'REPLACE')
    for o in (body, legs): m = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .006; o.collision.cloth_friction = 12
    m = coat.modifiers.new('cl', 'CLOTH'); s = m.settings; s.quality = 7; s.mass = .32; s.tension_stiffness = s.compression_stiffness = 22; s.shear_stiffness = 9; s.bending_stiffness = .35; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; m.collision_settings.use_collision = True; m.collision_settings.distance_min = .005; m.collision_settings.use_self_collision = False; m.point_cache.frame_end = 34; s.shrink_min = -.10
    sc = bpy.context.scene
    for fr in range(1, 33): sc.frame_set(fr)
    apply_mods(coat); sc.frame_set(1); [o.modifiers.clear() for o in (body, legs)]
    z = coat.modifiers.new('s', 'SOLIDIFY'); z.thickness = .0035; z = coat.modifiers.new('sub', 'SUBSURF'); z.levels = z.render_levels = 1; coat.data.polygons.foreach_set('use_smooth', [True] * len(coat.data.polygons)); base = cloth((.004, .007, .017), (.011, .02, .044), 700, wear=(.12, .15, .21))
    def happi(t, b):
        c, o, t, b = base(t, b); s = t.add('ShaderNodeSeparateXYZ', {0: o}); x, z = t.math('ADD', s.outputs[0], t.math('MULTIPLY', t.noise(o, 30), .004)), s.outputs[2]; r = t.add('ShaderNodeVectorMath', {0: t.add('ShaderNodeCombineXYZ', {0: x, 1: t.math('SUBTRACT', z, 1.245)})}, operation='LENGTH').outputs['Value']; back = t.math('GREATER_THAN', s.outputs[1], 0); ring = t.ramp(r, [(.0, 0), (.040, 0), (.043, 1), (.060, 1), (.063, 0), (.082, 0), (.085, 1), (.103, 1), (.106, 0)], 'LINEAR'); hem = t.ramp(z, [(.862, 1), (.866, 0)]); hem2 = t.math('MULTIPLY', t.ramp(t.math('SUBTRACT', z, .86), [(.022, 0), (.024, 1), (.038, 1), (.040, 0)]), 1); mask = t.math('MULTIPLY', t.math('MAXIMUM', t.math('MULTIPLY', ring, back), hem2), t.ramp(t.noise(o, 55, 8, .7), [(.32, .25), (.52, .95)])); t.set(b.inputs['Base Color'], t.mix(mask, c, (.58, .53, .43)))
    coat.data.materials.append(mat('happi', happi)); coat.parent = root
    # 綱の素材
    def ropem(t, b): o = t.co.outputs['Object']; n = t.noise(o, 160, 8, .75); g = t.noise(o, 14, 5); c = t.mix(n, (.17, .105, .05), (.56, .42, .24)); c = t.mix(t.ramp(g, [(.45, 0), (.75, .6)]), c, (.09, .06, .035)); t.set(b.inputs['Base Color'], c); b.inputs['Roughness'].default_value = .86; b.inputs['Sheen Weight'].default_value = .3; t.set(b.inputs['Normal'], t.bump(n, .6, .0016))
    rm = mat('rope', ropem); objs = []
    A = np.linspace(0, TAU, 90); v, n, t = npmesh(coat); ring = []
    for a in A:
        d = np.array([math.cos(a), math.sin(a)]); k = np.abs(v[:, 2] - 1.02) < .03; k &= np.abs(v[:, 0]) < .245; q = v[k][:, :2] @ d; ring.append((*(d * (q.max() + .004)), 1.02 + .012 * math.sin(a * 2)))
    objs += rope('obi', ring, .0135, rm); objs += rope('obi2', [(x * 1.02, y * 1.02, z - .025) for x, y, z in ring], .0135, rm)
    # 右肩に かけた 綱の 束
    def coil(c, ax, r1, r2, k, th):
        ax = Vector(ax).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); P = []
        for i in range(k * 40): a = i / 40 * TAU; j = i / 40; o = math.sin(j * 2.3) * .011; P.append(Vector(c) + u * (r1 + o) * math.cos(a) + w * (r2 + o * 1.4) * math.sin(a) + ax * (j - k / 2) * th * 1.35)
        return P
    objs += rope('coil', coil((-.255, .05, 1.0), (1, .25, .1), .125, .165, 5, .0135), .0115, rm)
    hand = Vector(AR[2]) + Vector((-.012, -.075, -.02)); objs += rope('coilh', coil(tuple(hand + Vector((0, 0, -.12))), (1, .1, 0), .085, .13, 4, .0115), .0095, rm); objs += rope('tail', [tuple(hand), (.2, -.36, .8), (.12, -.5, .45), (.2, -.62, .12), (.42, -.75, .035), (.62, -.6, .03), (.52, -.42, .03)], .0095, rm)
    for o in objs: o.parent = root
    # 手
    def handm(w, d, side):
        w, d = np.array(w), np.array(d, float); d /= np.linalg.norm(d); sd = np.cross(d, (0, 0, 1)); sd /= np.linalg.norm(sd); up = np.cross(sd, d); p = [(tuple(w + d * t), (.03, .03, .03)) for t in (-.02, .0, .02)] + [(tuple(w + d * .05 + sd * k), (.026, .03, .02)) for k in (-.02, 0, .02)]
        for i in range(4):
            b = w + d * .08 + sd * (i - 1.5) * .0195; q = b.copy(); dr = d.copy()
            for j in range(9): p.append((tuple(q), (.0098 - j * .00025,) * 3)); dr = dr - up * .3; dr /= np.linalg.norm(dr); q = q + dr * .0105
        q = w + d * .03 - sd * side * .032
        for j in range(8): p.append((tuple(q), (.0112,) * 3)); q = q + (d * .8 - up * .55 + sd * side * .1 * j * .3) * .0105
        o = blob('hand', p, .0045, 4); o.data.materials.append(skin); o.parent = root
    handm(AR[2], (-.02, -.6, -.35), 1); handm(AL[2], (-.02, -.3, -.8), -1)
    # 頭・髪・はちまき
    hz = 1.655; head = blob('hero_head', [((0, .012, hz), (.077, .096, .1)), ((0, -.03, hz - .035), (.064, .07, .085)), ((0, -.045, hz - .085), (.045, .045, .035)), ((0, .01, hz - .11), (.053, .055, .07)), ((0, -.102, hz - .03), (.012, .02, .02))], .007, 5); head.data.materials.append(skin); head.parent = root
    for s in (1, -1): e = blob('ear', [((s * .08, .012, hz - .022), (.009, .019, .031)), ((s * .087, .02, hz - .01), (.008, .014, .02)), ((s * .079, .002, hz - .046), (.008, .01, .013))], .0028, 3); e.data.materials.append(skin); e.parent = root
    v, n, t = npmesh(head); bz = lambda x, y: hz + .034 - (y + .02) * .16
    band = [];
    for a in np.linspace(0, TAU, 80): d = np.array([math.cos(a), math.sin(a)]); z0 = hz + .03 - math.sin(a) * .015; k = np.abs(v[:, 2] - z0) < .006; q = (v[k][:, :2] - [0, .01]) @ d; band.append((d[0] * (q.max() + .021), .01 + d[1] * (q.max() + .021), z0))
    bm_ = mat('band', cloth((.4, .36, .29), (.68, .63, .54), 1100, (.72, .68, .6))); bn = rope('band', band, .0125, bm_, 11, 2)
    bn.append(tube('knot', [(-.014, .138, hz + .013), (0, .146, hz + .016), (.014, .138, hz + .013)], [.011, .014, .011], bm_, 12))
    for s, ln in ((1, .1), (-1, .135)):   # はちまきの 端：うすい 布
        N = 14; v_, f_ = [], []
        for i in range(N + 1):
            u = i / N; cx, cy, cz = s * (.008 + .03 * u ** .7), .142 + .012 * math.sin(u * 5 + s), hz + .012 - ln * u
            for j in range(5): k = (j - 2) / 2; v_.append((cx + k * .013 * (.6 + .5 * u), cy + .004 * math.sin(k * 3 + u * 7 * s), cz + k * .004 * s))
        for i in range(N):
            for j in range(4): a = i * 5 + j; f_.append((a, a + 1, a + 6, a + 5))
        o = mesh_obj('tail', v_, f_); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .0018; o.data.materials.append(bm_); bn.append(o)
    for o in bn: o.parent = root
    hm = hair_mat('hair', .24, .15); GG = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); k1, k2 = np.array([.018, .011, .008]), np.array([.05, .028, .018])
    def dens(p): x, y, z = p.T; line = hz - .072 + GG(y, .05, -.03) * .06 + GG(y, -.03, -.08) * .055; ear = np.hypot(y - .012, z - hz + .02) < .03; return np.where((z > line) & ~((np.abs(x) > .07) & ear), 1., 0.)
    def comb(p): x, y, z = p.T; top = GG(z, hz + .05, hz + .09); return np.stack([x * 4 * top + x * .5, (y + .02) * 7 * top + .02, -1.0 + top * .8], 1)
    h = fur('hero_hair', head, 26000 if FAST else 60000, lambda p: .022 + .05 * GG(p[:, 2], hz - .05, hz + .07), comb, lambda p: k1 + (k2 - k1) * rng.random((len(p), 1)), hm, .00115 if FAST else .0009, 9, .9, .12, .16, dens, 520)
    root.location = at; root.rotation_euler = (0, 0, -.1); return root
