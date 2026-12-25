# クマデ：毛・つめ・目まで つくった 1匹。向きは −Y が 前
from lib import *
def build(at=(0, 0, 0), yaw=0, furn=260000, turn=.0):
    root = link(D.objects.new('kumade', None))
    S = lambda s, p: [((s * p[0][0], *p[0][1:]), p[1], tuple(v * (s if i else 1) for i, v in enumerate(p[2])) if len(p) > 2 else (0, 0, 0))]
    P = [((0, .55, .98), (.44, .56, .45)), ((0, .05, 1.05), (.43, .5, .47)), ((0, .92, .92), (.42, .36, .42)), ((0, -.2, 1.24), (.33, .36, .3)), ((0, .2, .82), (.37, .62, .3)), ((0, -.46, 1.24), (.27, .34, .29), (.35, 0, 0)), ((0, 1.26, 1.0), (.1, .1, .1))]
    for s in (1, -1):
        for p in [((.27, -.14, .92), (.2, .23, .36)), ((.31, -.17, .56), (.145, .16, .32), (.05, .05, 0)), ((.32, -.21, .28), (.125, .135, .24)), ((.325, -.27, .1), (.15, .2, .095)), ((.27, .92, .76), (.22, .3, .38)), ((.3, 1.02, .42), (.135, .17, .28), (.3, 0, 0)), ((.31, 1.0, .2), (.115, .12, .2)), ((.315, .9, .085), (.14, .24, .085))]: P += S(s, p)
        for k in range(5):
            x = .325 + (k - 2) * .058; P += S(s, ((x, -.44 + abs(k - 2) * .018, .07), (.036, .06, .05))); P += S(s, ((x - .01, .69 + abs(k - 2) * .018, .06), (.034, .055, .045)))
    body = blob('kumade_body', P, .014, 9); body.parent = root
    # 頭（べつに つくって 首で つなぐ。向きを 変えられる）
    hc = Vector((0, -.74, 1.36)); hr = Euler((.12, 0, turn)); hd = link(D.objects.new('kumade_head', None)); hd.location = hc; hd.rotation_euler = hr; hd.parent = root
    H = [((0, .1, .0), (.25, .24, .225)), ((0, -.02, .06), (.235, .2, .18)), ((0, .22, -.04), (.25, .24, .24)), ((0, -.2, -.055), (.118, .17, .095)), ((0, -.31, -.045), (.082, .075, .068)), ((0, -.17, -.125), (.085, .15, .05)), ((0, -.1, .075), (.085, .12, .075))]
    for s in (1, -1): H += [((s * .15, .02, -.075), (.12, .15, .12)), ((s * .1, -.1, .115), (.062, .055, .035)), ((s * .05, -.27, -.075), (.055, .075, .048)), ((s * .205, .13, .205), (.082, .038, .09), (0, s * .5, 0))]
    head = blob('kumade_headm', H, .0085, 5); head.parent = hd
    # 耳の くぼみ・目の くぼみ
    v, no, t = npmesh(head)
    EY = {}
    for s in (1, -1):   # 目の 位置は じっさいの 表面から 決める
        q = np.hypot(v[:, 0] - s * .098, v[:, 2] - .052); k = np.where((q < .02) & (v[:, 1] < 0))[0]; EY[s] = np.array([s * .098, v[k, 1].min() + .013, .052])
    for s in (1, -1):
        d = np.linalg.norm((v - np.array([s * .21, .085, .215])) / np.array([.052, .05, .062]), axis=1); k = np.clip(1 - d, 0, 1)[:, None]; v = v + np.array([0, .03, 0]) * k
        d = np.linalg.norm(v - EY[s], axis=1); k = np.clip(1 - d / .042, 0, 1)[:, None]; v = v - no * .03 * k ** .6
    d = np.abs(v[:, 0]); k = (np.clip(1 - d / .006, 0, 1) * np.clip((-.29 - v[:, 1]) / .03, 0, 1) * np.clip((-.06 - v[:, 2]) / .01, 0, 1))[:, None]; v = v - no * .008 * k
    m = np.clip(1 - np.abs(v[:, 2] + .105 + np.abs(v[:, 0]) * .22) / .007, 0, 1) * np.clip((-.08 - v[:, 1]) / .05, 0, 1); v = v - no * .012 * m[:, None]
    head.data.vertices.foreach_set('co', v.reshape(-1)); head.data.update()
    skin = mat('kmd_skin', lambda t, b: (t.set(b.inputs['Base Color'], t.mix(t.noise(t.co.outputs['Object'], 30), (.03, .016, .01), (.07, .035, .02))), t.set(b.inputs['Roughness'], .7)))
    body.data.materials.append(skin); head.data.materials.append(skin)
    for s in (1, -1): eye(f'kmd_eye{s}', tuple(EY[s]), .0265, (s * .38, -1, .02), (.075, .028, .008), hd)
    lid = mat('kmd_lid', lambda t, b: (t.set(b.inputs['Base Color'], (.018, .01, .007)), t.set(b.inputs['Roughness'], .38)))
    for s in (1, -1):   # まぶた：上は ふかく、下は うすく
        for up in (1, 0):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, location=tuple(EY[s])); q = bpy.context.object; q.scale = (.0292, .0292, .0292); q.parent = hd; me = q.data
            import bmesh; bm = bmesh.new(); bm.from_mesh(me); lim = .30 if up else -.62; kill = [x for x in bm.verts if (x.co.z - lim + abs(x.co.x) * .35 * (1 if up else -1) < 0) == bool(up)]; bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); so = q.modifiers.new('s', 'SOLIDIFY'); so.thickness = .09; q.data.materials.append(lid)
    def nosem(t, b):
        o = t.co.outputs['Object']; vv = t.vor(o, 130, 'DISTANCE_TO_EDGE'); t.set(b.inputs['Base Color'], t.mix(t.ramp(vv, [(0, 0), (.12, 1)]), (.004, .003, .003), (.022, .015, .014))); t.set(b.inputs['Roughness'], t.ramp(t.noise(o, 60), [(.3, .16), (.7, .42)])); b.inputs['Coat Weight'].default_value = .7; b.inputs['Coat Roughness'].default_value = .12; t.set(b.inputs['Normal'], t.bump(t.ramp(vv, [(0, 0), (.15, 1)]), .55, .002))
    n = blob('kmd_nose', [((0, -.372, -.012), (.05, .03, .03)), ((.027, -.362, -.02), (.028, .026, .026)), ((-.027, -.362, -.02), (.028, .026, .026)), ((0, -.37, -.045), (.012, .018, .03))], .0032, 3); n.parent = hd; n.data.materials.append(mat('kmd_nose', nosem))
    for s in (1, -1): bpy.ops.mesh.primitive_uv_sphere_add(location=(s * .024, -.392, -.018), scale=(.011, .008, .008)); q = bpy.context.object; q.parent = hd; q.data.materials.append(mat('nostril', lambda t, b: b.inputs['Base Color'].__setattr__('default_value', (.001, .001, .001, 1))))
    # つめ：熊手の ような 長い つめ。すりへり・すじ・土よごれ
    def clawm(t, b):
        o = t.co.outputs['Object']; g = t.co.outputs['Generated']; st = t.noise(t.add('ShaderNodeMapping', {'Vector': o, 'Scale': (260, 22, 60)}), 1.0, 5); x = t.add('ShaderNodeSeparateXYZ', {0: g}); base = t.mix(st, (.19, .125, .065), (.48, .37, .23)); dirt = t.ramp(t.noise(o, 38, 8, .7), [(.42, 0), (.62, 1)]); t.set(b.inputs['Base Color'], t.mix(t.math('MULTIPLY', dirt, .75), base, (.035, .022, .012))); t.set(b.inputs['Roughness'], t.ramp(st, [(.3, .28), (.7, .58)])); b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Radius'].default_value = (.01, .006, .003); t.set(b.inputs['Normal'], t.bump(st, .35, .002))
    cm = mat('kmd_claw', clawm)
    for s in (1, -1):
        for k in range(5):
            x = s * (.325 + (k - 2) * .06); y = -.485 + abs(k - 2) * .018; c = tube('claw', [(x, y + .03, .085), (x, y - .05, .1), (x + s * (k - 2) * .008, y - .13, .075), (x + s * (k - 2) * .012, y - .18, .012)], [.021, .02, .0135, .0025], cm, 20, 10); c.scale = (1, 1, 1); c.parent = root
            x = s * (.315 + (k - 2) * .056); y = .645 + abs(k - 2) * .018; c = tube('claw', [(x, y + .03, .07), (x, y - .03, .075), (x, y - .085, .015)], [.017, .015, .0025], cm, 16, 8); c.parent = root
    # 毛
    hm = hair_mat('kmd_fur', .34); dk, md, lt, ti = (np.array(srgb(c)) for c in ('#3a2114', '#6a4024', '#b98a55', '#8d5e35')); G = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
    def colb(p):
        z, y, x = p[:, 2], p[:, 1], np.abs(p[:, 0]); c = md + (ti - md) * G(z, .95, 1.4)[:, None] * .7; low = G(z, .55, .15)[:, None]; c = c * (1 - low) + dk * low; bib = (np.exp(-((x / .2) ** 2)) * G(y, -.15, -.42) * G(z, .75, 1.0))[:, None]; c = c * (1 - bib) + lt * bib; mud = G(z, .22, .02)[:, None] * .6; return c * (1 - mud) + np.array([.05, .032, .018]) * mud
    def lenb(p): z, y = p[:, 2], p[:, 1]; return .03 + .055 * G(z, .12, .7) + .035 * np.exp(-((y + .25) / .3) ** 2) * G(z, .9, 1.2) + .03 * G(z, .8, .6) * G(np.abs(p[:, 0]), .3, .1)
    def combb(p): x, y, z = p.T; f = G(z, .8, .5); return np.stack([np.sign(x) * .1, 1 - f * .85, -.35 - f * .9], 1)
    fur('kmd_fur_b', body, int(furn * .72), lenb, combb, colb, hm, .0021, 7, .62, .3, .42)
    ey = [EY[1], EY[-1]]
    def denh(p): d = np.minimum(*[np.linalg.norm(p - e, axis=1) for e in ey]); n = np.linalg.norm((p - np.array([0, -.372, -.02])) / np.array([.056, .045, .045]), axis=1); return np.where(d < .0295, 0, 1.) * np.where(n < 1, 0, 1.)
    def lenh(p): x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; return .0145 + .046 * G(y, -.2, .1) * (1 - .55 * G(z, .1, .24)) + .028 * G(x, .1, .2) * G(z, .06, -.08)
    def combh(p): x, y, z = p.T; return np.stack([x * 2.2, np.full(len(x), 1.0), z * 1.2 - .12], 1)
    def colh(p):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; c = np.tile(md, (len(p), 1)); mz = (G(y, -.12, -.24) * G(z, .07, -.02))[:, None]; c = c * (1 - mz) + lt * mz; br = np.exp(-(np.linalg.norm(np.stack([x - .1, (y + .13), z - .125], 1), axis=1) / .035) ** 2)[:, None]; c = c * (1 - br * .75) + ti * 1.2 * br * .75; eb = np.exp(-(np.minimum(*[np.linalg.norm(p - e, axis=1) for e in ey]) / .045) ** 2)[:, None]; c = c * (1 - eb * .8) + dk * .5 * eb * .8; er = (np.exp(-((x - .21) / .045) ** 2 - ((z - .215) / .05) ** 2) * G(y, .13, .08))[:, None]; return c * (1 - er * .7) + lt * .55 * er * .7
    fur('kmd_fur_h', head, int(furn * .28), lenh, combh, colh, hm, .00125, 6, .45, .28, .3, denh)
    root.location = at; root.rotation_euler = (0, 0, yaw); return root
if __name__ == '__main__':
    import sys; s = reset(); k = build(furn=int(sys.argv[2]) if len(sys.argv) > 2 else 200000, turn=.25)
    nt = NT(s.world.node_tree); bg = nt.n.get('Background') or nt.add('ShaderNodeBackground'); bg.inputs[0].default_value = (.32, .42, .55, 1); bg.inputs[1].default_value = .5
    bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(mat('g', lambda t, b: t.set(b.inputs['Base Color'], (.12, .11, .09))))
    l = D.lights.new('k', 'AREA'); l.energy = 420; l.size = 2; l.color = (1, .87, .7); o = link(D.objects.new('k', l)); o.location = (3, -3.2, 4); o.rotation_euler = (Vector((0, -.2, 1)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    l = D.lights.new('r', 'AREA'); l.energy = 500; l.size = 1.5; l.color = (.7, .85, 1); o = link(D.objects.new('r', l)); o.location = (-3, 3, 3.4); o.rotation_euler = (Vector((0, 0, 1)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    c = D.cameras.new('c'); c.lens = 50; co = link(D.objects.new('c', c)); co.location = (1.7, -4.2, 1.45); co.rotation_euler = (Vector((0, -.1, .93)) - co.location).to_track_quat('-Z', 'Y').to_euler(); s.camera = co; render(sys.argv[1], 1100, 800, 48, .03)
