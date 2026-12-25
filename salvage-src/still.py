# Cycles の静止画：python still.py 場面.pkl 出力.png 幅 高さ サンプル [px,py,pz,tx,ty,tz,mm] （カメラを省くと ゲームと同じ）
import warnings; warnings.filterwarnings('ignore'); import sys, pickle, base64, io, math, os, time, bpy, numpy as np; sys.path.insert(0, '.'); from bl import S; from PIL import Image; from mathutils import Vector
from shot import setup
R = pickle.load(open(sys.argv[1], 'rb')); out = sys.argv[2]; W, H, SPP = map(int, sys.argv[3:6]); cams = [list(map(float, a.split(','))) for a in sys.argv[6:]] or [None]; T0 = time.time(); TL = int(os.environ.get('TL', '2048')); fog = float(os.environ.get('FOG', '.0016'))
bpy.ops.wm.open_mainfile(filepath=S + '/work/stage_uv.blend'); s = setup(W, H, SPP); s.render.use_simplify = True; s.cycles.texture_limit_render = str(TL); s.cycles.use_auto_tile = True; s.cycles.tile_size = 1024; D = lambda b, t: np.frombuffer(base64.b64decode(b), t)
s.cycles.max_bounces = 8; s.cycles.glossy_bounces = 4; s.cycles.transmission_bounces = 6; s.cycles.volume_bounces = 0; s.cycles.transparent_max_bounces = 12; s.cycles.adaptive_threshold = .012; s.cycles.adaptive_min_samples = 32; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.render.use_persistent_data = False
O = bpy.data.objects; O['pontoon'].hide_render = True; os.makedirs(S + '/work/st', exist_ok=True); IM = {}
for i, (k, (u, fl)) in enumerate(R['tx']):
    im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); im = im if fl else im.transpose(Image.FLIP_TOP_BOTTOM); f = f'{S}/work/st/{os.path.basename(out)}_{i}.png'; im.save(f); IM[k] = f
def img(f, sr): i = bpy.data.images.load(f, check_existing=False); i.colorspace_settings.name = 'sRGB' if sr else 'Non-Color'; return i
def link(t, a, b): t.links.new(a, b)
def math_(t, op, a, b=None, c=None):
    n = t.nodes.new('ShaderNodeMath'); n.operation = op
    for i, x in enumerate((a, b, c)):
        if x is None: continue
        if isinstance(x, (int, float)): n.inputs[i].default_value = x
        else: link(t, x, n.inputs[i])
    return n.outputs[0]
def mix(t, f, a, b, bl='MIX'):
    n = t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = bl; n.clamp_result = False
    for s_, x in ((n.inputs[0], f), (n.inputs[6], a), (n.inputs[7], b)):
        if isinstance(x, (int, float)): s_.default_value = x
        elif isinstance(x, tuple): s_.default_value = (*x, 1)
        else: link(t, x, s_)
    return n.outputs[2]
def rng(t, x, a, b, c=0., d=1., smooth=True):
    n = t.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP' if smooth else 'LINEAR'; link(t, x, n.inputs[0]); [setattr(n.inputs[i + 1], 'default_value', v) for i, v in enumerate((a, b, c, d))]; return n.outputs[0]
def noise(t, sc, det=4, co=None):
    n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; link(t, co or t.nodes.new('ShaderNodeNewGeometry').outputs['Position'], n.inputs['Vector']); return n.outputs[0]
MC = {}
def mat(q):
    key = (q['kind'], q['name'], q['cx'], str(q['mul']), str(q['coat']), str(q['em']), q['op']); 
    if key in MC: return MC[key]
    m = MC[key] = bpy.data.materials.new(q['name'] or q['kind']); m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); I = b.inputs; mu = tuple(min(3., c) for c in (q['mul'] or (1, 1, 1))); col = tuple(min(1., c) for c in mu)
    def tex(k, sr): n = t.nodes.new('ShaderNodeTexImage'); n.image = img(IM[k], sr); return n
    if q['cx']:
        C = tex(q['cx'], True); c = C.outputs[0]
        if q['tint']: v = t.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; c = mix(t, 1., c, v.outputs[0], 'MULTIPLY')
        if q['kind'] == 'surf': c = mix(t, 1., c, mu, 'MULTIPLY')
        ro = None
        if q['nx']:
            N = tex(q['nx'], False); sp = t.nodes.new('ShaderNodeSeparateColor'); link(t, N.outputs[0], sp.inputs[0]); cb = t.nodes.new('ShaderNodeCombineColor'); link(t, sp.outputs[0], cb.inputs[0]); link(t, sp.outputs[1], cb.inputs[1]); cb.inputs[2].default_value = 1.; nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = {'squid': .55, 'fish': 1.1}.get(q['kind'], q['p'][3] if q['p'] else 1.); link(t, cb.outputs[0], nm.inputs[1]); link(t, nm.outputs[0], I['Normal']); ro = sp.outputs[2]
        if q['mx']:
            M = tex(q['mx'], False); sm = t.nodes.new('ShaderNodeSeparateColor'); link(t, M.outputs[0], sm.inputs[0])
            if q['kind'] == 'squid':
                c = mix(t, sm.outputs[1], c, mix(t, 1., c, mu if 0 else tuple(q['coat']), 'MULTIPLY')); sk = math_(t, 'SUBTRACT', 1., sm.outputs[1]); link(t, math_(t, 'MULTIPLY', sk, .28), I['Subsurface Weight']); I['Subsurface Radius'].default_value = (1., .35, .22); I['Subsurface Scale'].default_value = .025; ro = math_(t, 'MULTIPLY', ro, rng(t, sm.outputs[1], 0, 1, .62, 1.)); link(t, math_(t, 'MULTIPLY', sk, .55), I['Coat Weight']); I['Coat Roughness'].default_value = .08
            else: link(t, math_(t, 'MULTIPLY', sm.outputs[0], .8), I['Metallic']); I['Coat Weight'].default_value = .5; I['Coat Roughness'].default_value = .07; ro = math_(t, 'MULTIPLY', ro, .85); I['Subsurface Weight'].default_value = .08; I['Subsurface Radius'].default_value = (1., .4, .25); I['Subsurface Scale'].default_value = .03
        if q.get('eye'):  # 目：光る虹彩と 黒い瞳（形の もとの座標で 位置を決める）
            ex, ey, ez, er = q['eye']; at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Ob'; sx = t.nodes.new('ShaderNodeSeparateXYZ'); link(t, at.outputs['Vector'], sx.inputs[0]); w2 = lambda a, b_: math_(t, 'POWER', math_(t, 'SUBTRACT', a, b_), 2.); d2 = math_(t, 'SQRT', math_(t, 'ADD', math_(t, 'ADD', w2(math_(t, 'ABSOLUTE', sx.outputs[0]), ex), w2(sx.outputs[1], ey)), w2(sx.outputs[2], ez))); ir = math_(t, 'MULTIPLY', rng(t, d2, er * 1.0, er * .82), rng(t, d2, er * .42, er * .55)); I['Emission Color'].default_value = (1., .42, .05, 1); link(t, math_(t, 'MULTIPLY', ir, 2.2), I['Emission Strength']); c = mix(t, rng(t, d2, er * 1.05, er * .95), c, (.02, .01, .006))
        if q['kind'] == 'surf' and ro: p = q['p']; ro = rng(t, ro, 0, 1, p[0], p[1], False); I['Metallic'].default_value = p[2]
        # 使いこんだ汚れ：くぼみを 暗く
        ao = t.nodes.new('ShaderNodeAmbientOcclusion'); ao.samples = 6; ao.inputs['Distance'].default_value = .07; c = mix(t, 1., c, mix(t, rng(t, ao.outputs[1], .25, .9), (.38, .33, .30), (1., 1., 1.)), 'MULTIPLY'); link(t, c, I['Base Color'])
        if ro: link(t, ro, I['Roughness'])
        elif q['kind'] == 'surf': I['Roughness'].default_value = .85
        if q['name'] == 'flag': I['Transmission Weight'].default_value = .0; I['Subsurface Weight'].default_value = .25; I['Subsurface Scale'].default_value = .02
    else:
        ty = q['kind']; I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = q['rough'] if q['rough'] is not None else .5; em = q['em'] or (0, 0, 0)
        if ty == 'MeshBasicMaterial': I['Emission Color'].default_value = (*[c / max(max(q['mul']), 1e-3) for c in q['mul']], 1); I['Emission Strength'].default_value = max(q['mul']) * 1.6
        elif q['op'] is not None and q['op'] < 1: I['Transmission Weight'].default_value = 1.; I['IOR'].default_value = 1.12; I['Roughness'].default_value = .03; I['Base Color'].default_value = (.82, .95, .95, 1)
        elif q['name'] == 'tankink':  # 背中のインク：あわと 濃さの むら
            tc = t.nodes.new('ShaderNodeTexCoord'); vo = t.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 62; link(t, tc.outputs['Object'], vo.inputs['Vector']); bu = rng(t, vo.outputs['Distance'], .30, .22); lw = t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; k = math_(t, 'ADD', rng(t, lw.outputs['Facing'], .05, .8, .22, .85), math_(t, 'MULTIPLY', bu, .5)); k = math_(t, 'MULTIPLY', k, rng(t, noise(t, 9., 3), .3, .7, .6, 1.25)); I['Emission Color'].default_value = (.01, .42, .66, 1); link(t, k, I['Emission Strength']); I['Base Color'].default_value = (.004, .12, .2, 1); I['Coat Weight'].default_value = 1.; I['Roughness'].default_value = .06
        elif q['name'] == 'roe' or col[0] > .9 and col[2] < .2 and col[1] < .6: I['Emission Color'].default_value = (1., .34, .04, 1); I['Emission Strength'].default_value = .85; I['Coat Weight'].default_value = 1.; I['Roughness'].default_value = .1; I['Subsurface Weight'].default_value = .5; I['Subsurface Scale'].default_value = .05
        else: I['Coat Weight'].default_value = q['clear'] or 0; I['Coat Roughness'].default_value = .03; I['Emission Color'].default_value = (*em, 1); I['Emission Strength'].default_value = (q['ei'] or 0) * .6
    return m
for q in R['M']:
    n, k = q['n'], q['cnt']; P = D(q['P'], 'f4').reshape(-1, 3); f = D(q['I'], 'u4').reshape(-1, 3); F = np.concatenate([f + i * n for i in range(k)]); ok = np.isfinite(P).all(1); P = np.where(ok[:, None], P, 0)
    if np.ptp(P, 0).max() < 1e-4 or len(F) == 0: continue
    # 同じ位置の点を まとめて なめらかに
    if k == 1:  # 点の まとめは numpy で 先に（bmesh の まとめは つぶれた面のある 敵の形で 終わらなくなった）
        _, i0, iv = np.unique(np.round(P / .0004).astype('i8'), axis=0, return_index=True, return_inverse=True); iv = iv.ravel(); F0 = iv[F]; ok = (F0[:, 0] != F0[:, 1]) & (F0[:, 1] != F0[:, 2]) & (F0[:, 0] != F0[:, 2]); ok[ok] = np.isin(np.arange(ok.sum()), np.unique(np.sort(F0[ok], 1), axis=0, return_index=True)[1]); UF = F[ok]; F = F0[ok]; P = P[i0]
    else: i0 = np.arange(len(P)); UF = F
    me = bpy.data.meshes.new(q['name'] or q['kind']); me.from_pydata(np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).tolist(), [], F.tolist()); ob = bpy.data.objects.new(me.name, me); s.collection.objects.link(ob)
    if q['uv'] and q['name'] == 'flag' and (cams[0] or R['pos'])[2] < P[:, 2].mean(): u_ = D(q['uv'], 'f4').reshape(-1, 2).copy(); u_[:, 0] = 1 - u_[:, 0]; q['uv'] = base64.b64encode(u_.tobytes())  # うらから見る旗：字が読める向きに
    if q['uv']: uv = np.tile(D(q['uv'], 'f4').reshape(-1, 2), (k, 1))[UF.ravel()]; l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', uv.astype('f4').ravel())
    if q['tint']: c = np.tile(D(q['tint'], 'f4').reshape(-1, 3), (k, 1))[i0]; a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f4').ravel())
    if q.get('ob'): a = me.attributes.new('Ob', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.tile(D(q['ob'], 'f4').reshape(-1, 3), (k, 1))[i0].astype('f4').ravel())
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004) if k > 1 else 0; bmesh.ops.recalc_face_normals(bm, faces=bm.faces) if q['kind'] in ('surf',) else 0; bm.to_mesh(me); bm.free(); me.shade_smooth()
    if q['kind'] == 'surf' or 'Mesh' in q['kind']: me.set_sharp_from_angle(angle=math.radians({'g_chitin': 180, 'g_hull': 62, 'skirt': 180, 'flag': 180}.get(q['name'], 38)))
    me.materials.append(mat(q))
    if q['name'] in ('g_chitin', 'skirt', 'flag'): sb = ob.modifiers.new('s', 'SUBSURF'); sb.levels = sb.render_levels = 2
    if q['kind'] in ('squid', 'fish') and not os.environ.get('LITE'): sb = ob.modifiers.new('s', 'SUBSURF'); sb.levels = sb.render_levels = 1
print('物', len(MC), round(time.time() - T0, 1), flush=True)
# うき玉：ゲーム用の 角ばった形を 丸くする
for o in [o for o in O if o.type == 'MESH' and any(m and m.name == 'float' for m in o.data.materials)]:
    import bmesh; i = [m.name if m else '' for m in o.data.materials].index('float'); bm = bmesh.new(); bm.from_mesh(o.data); F1 = [f for f in bm.faces if f.material_index == i]; b2 = bm.copy(); bmesh.ops.delete(bm, geom=F1, context='FACES'); bmesh.ops.delete(b2, geom=[f for f in b2.faces if f.material_index != i], context='FACES'); bmesh.ops.remove_doubles(b2, verts=b2.verts, dist=.001); me = o.data.copy(); bm.to_mesh(o.data); b2.to_mesh(me); me.shade_smooth(); n = bpy.data.objects.new('floats', me); n.matrix_world = o.matrix_world; s.collection.objects.link(n); sb = n.modifiers.new('s', 'SUBSURF'); sb.levels = sb.render_levels = 2; print('うき玉', len(F1), '面', flush=True)
# ── インク：塗った所は ぬれた厚みのある膜。乾くほど ざらつく
w = R['iw']; ink = D(R['ink'], 'u1').reshape(w, w, 3)[::-1]; Image.fromarray(ink).save(S + f'/work/st/{os.path.basename(out)}_ink.png'); iim = img(S + f'/work/st/{os.path.basename(out)}_ink.png', False)
for m in O['paintable'].data.materials:
    t = m.node_tree; b = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not b: continue
    uv = t.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'LM'; x = t.nodes.new('ShaderNodeTexImage'); x.image = iim; x.interpolation = 'Cubic'; link(t, uv.outputs[0], x.inputs[0]); sp = t.nodes.new('ShaderNodeSeparateColor'); link(t, x.outputs[0], sp.inputs[0])
    nz = math_(t, 'MULTIPLY', math_(t, 'SUBTRACT', noise(t, 5.5, 5), .5), .55); A = math_(t, 'ADD', sp.outputs[0], math_(t, 'MULTIPLY', nz, rng(t, sp.outputs[0], .02, .3))); B = math_(t, 'ADD', sp.outputs[1], math_(t, 'MULTIPLY', nz, rng(t, sp.outputs[1], .02, .3))); a = rng(t, A, .45, .50); c_ = math_(t, 'MAXIMUM', a, rng(t, B, .45, .50)); I = b.inputs
    ls = I['Base Color'].links; base = ls[0].from_socket if ls else tuple(I['Base Color'].default_value)[:3]; sw = noise(t, 1.7, 3); ci = mix(t, sw, (.004, .15, .30), (.012, .42, .62)); cb = mix(t, sw, (.020, .010, .014), (.075, .024, .020)); link(t, mix(t, c_, base, mix(t, a, cb, ci)), I['Base Color'])
    rl = I['Roughness'].links; r0 = rl[0].from_socket if rl else I['Roughness'].default_value; rm = t.nodes.new('ShaderNodeMix'); rm.data_type = 'FLOAT'; link(t, c_, rm.inputs[0]); (link(t, r0, rm.inputs[2]) if rl else setattr(rm.inputs[2], 'default_value', r0)); link(t, rng(t, sp.outputs[2], .45, .9, .26, .07), rm.inputs[3]); link(t, rm.outputs[0], I['Roughness'])
    me_ = I['Metallic'].default_value; link(t, math_(t, 'MULTIPLY', math_(t, 'SUBTRACT', 1., c_), me_), I['Metallic']); link(t, math_(t, 'MULTIPLY', c_, .8), I['Coat Weight']); I['Coat Roughness'].default_value = .035
    h = math_(t, 'ADD', math_(t, 'MULTIPLY', rng(t, math_(t, 'MAXIMUM', A, B), .44, .72), 1.), math_(t, 'MULTIPLY', noise(t, 6., 2), .35)); bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .018; link(t, h, bp.inputs['Height']); nl = I['Normal'].links
    nx = t.nodes.new('ShaderNodeMix'); nx.data_type = 'VECTOR'; link(t, c_, nx.inputs[0]); link(t, nl[0].from_socket if nl else t.nodes.new('ShaderNodeNewGeometry').outputs['Normal'], nx.inputs[4]); link(t, bp.outputs[0], nx.inputs[5]); vn = t.nodes.new('ShaderNodeVectorMath'); vn.operation = 'NORMALIZE'; link(t, nx.outputs[1], vn.inputs[0]); link(t, vn.outputs[0], I['Normal'])
    # 雨上がりの 水たまり（床だけ・インクの無い所）
    if m.name in ('deck', 'conc', 'plank', 'checker'):
        g = t.nodes.new('ShaderNodeNewGeometry'); sx = t.nodes.new('ShaderNodeSeparateXYZ'); link(t, g.outputs['Normal'], sx.inputs[0]); pu = math_(t, 'MULTIPLY', rng(t, noise(t, .42, 5), .56, .62), math_(t, 'MULTIPLY', rng(t, sx.outputs[2], .95, .99), math_(t, 'SUBTRACT', 1., c_))); q0 = I['Roughness'].links[0].from_socket; r2 = t.nodes.new('ShaderNodeMix'); r2.data_type = 'FLOAT'; link(t, pu, r2.inputs[0]); link(t, q0, r2.inputs[2]); r2.inputs[3].default_value = .02; link(t, r2.outputs[0], I['Roughness'])
        c0 = I['Base Color'].links[0].from_socket; link(t, mix(t, pu, c0, mix(t, 1., c0, (.42, .42, .44), 'MULTIPLY')), I['Base Color']); n0 = I['Normal'].links[0].from_socket; n2 = t.nodes.new('ShaderNodeMix'); n2.data_type = 'VECTOR'; link(t, math_(t, 'MULTIPLY', pu, .96), n2.inputs[0]); link(t, n0, n2.inputs[4]); link(t, g.outputs['True Normal'], n2.inputs[5]); v2 = t.nodes.new('ShaderNodeVectorMath'); v2.operation = 'NORMALIZE'; link(t, n2.outputs[1], v2.inputs[0]); link(t, v2.outputs[0], I['Normal'])
# ── 海：Blender の海。近くは細かく、遠くは広く
def sea(size, rep, res, wave, ch, hole=0, seed=1, dz=0):
    bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, R['water'] + dz)); o = bpy.context.object; md = o.modifiers.new('o', 'OCEAN'); md.geometry_mode = 'GENERATE'; md.repeat_x = md.repeat_y = rep; md.resolution = md.viewport_resolution = res; md.spatial_size = int(size); md.wave_scale = wave; md.choppiness = ch; md.wind_velocity = 9; md.wave_scale_min = .02; md.random_seed = seed; md.time = 3.2; md.wave_alignment = .3; md.wave_direction = 1.1; o.location = (0, 0, R['water'] + dz); return o
o = sea(64, 3, 11, .42, 1.1); bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, R['water'] - .22)); o2 = bpy.context.object; o2.scale = (1500, 1500, 1); m = bpy.data.materials.new('sea2'); m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); I = b.inputs; I['Base Color'].default_value = (.006, .026, .030, 1); I['Roughness'].default_value = .035; I['IOR'].default_value = 1.333; I['Specular IOR Level'].default_value = .5; bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .05; link(t, math_(t, 'ADD', noise(t, 2.6, 6), math_(t, 'MULTIPLY', noise(t, 9., 4), .3)), bp.inputs['Height']); link(t, bp.outputs[0], I['Normal']); [(k.data.materials.clear(), k.data.materials.append(m)) for k in (o, o2)]
# 柱のまわりの 白い泡
g = t.nodes.new('ShaderNodeNewGeometry'); ao = t.nodes.new('ShaderNodeAmbientOcclusion'); ao.samples = 8; ao.inputs['Distance'].default_value = .5; fo = math_(t, 'MULTIPLY', rng(t, ao.outputs[1], .80, .45), rng(t, noise(t, 5., 6), .46, .60)); link(t, mix(t, fo, (.006, .026, .030), (.55, .56, .56)), I['Base Color']); link(t, rng(t, fo, 0, 1, .035, .7), I['Roughness'])
s.view_settings.exposure = float(os.environ.get('EV', '0')); O['Sun'].data.angle = math.radians(1.4)
if fog > 0:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 9)); k = bpy.context.object; k.scale = (90, 90, 24); m = bpy.data.materials.new('fog'); m.use_nodes = True; t = m.node_tree; [t.nodes.remove(n) for n in list(t.nodes) if n.type == 'BSDF_PRINCIPLED']; vs = t.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = fog; vs.inputs['Anisotropy'].default_value = .68; vs.inputs['Color'].default_value = (1, .93, .88, 1); link(t, vs.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Volume']); k.data.materials.clear(); k.data.materials.append(m)
f = lambda q: Vector((q[0], -q[2], q[1])); c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); s.collection.objects.link(co); c.clip_end = 3000; c.clip_start = .05
co.rotation_mode = 'QUATERNION'; c.dof.use_dof = True; c.dof.aperture_fstop = float(os.environ.get('FS', '4')); s.camera = co; s.render.image_settings.file_format = 'PNG'; s.render.use_persistent_data = len(cams) > 1
for i, cam in enumerate(cams):  # px,py,pz, tx,ty,tz, mm, ピントの距離
    if cam: co.location = f(cam[:3]); d = f(cam[3:6]) - co.location; c.lens = cam[6] if len(cam) > 6 else 35; c.dof.focus_distance = cam[7] if len(cam) > 7 else d.length
    else: co.location = f(R['pos']); d = f(R['dir']); c.lens = 35; c.dof.focus_distance = 5
    co.rotation_quaternion = d.to_track_quat('-Z', 'Y'); s.render.filepath = out if len(cams) == 1 else out.replace('.png', f'_{i}.png'); t1 = time.time(); bpy.ops.render.render(write_still=True); print('できた', i, round(time.time() - t1), '秒', flush=True)
