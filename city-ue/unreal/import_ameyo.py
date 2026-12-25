# 雨夜便 → Unreal Engine 取りこみ
# 使い方：Unreal の「ツール > Python スクリプトを実行」でこのファイルを選ぶ。
# 必要なプラグイン：Python Editor Script Plugin、Editor Scripting Utilities
# 作る物：/Game/Ameyo の下に、絵・材質・形・人と動き・地図 L_Ameyo
# 途中で1つ失敗しても残りを続け、最後に「失敗の一覧」を出力ログに書く。
import json, math, os, traceback
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..'))
ROOT = '/Game/Ameyo'
EAL = unreal.EditorAssetLibrary
MEL = unreal.MaterialEditingLibrary
TOOLS = unreal.AssetToolsHelpers.get_asset_tools()
FAIL = []


def enum(cls_name, name):
    """MP_BASECOLOR / MP_BASE_COLOR のように、版でつづりが違っても見つける"""
    c = need(cls_name)
    key = name.replace('_', '').lower()
    for n in dir(c):
        if n.replace('_', '').lower() == key:
            return getattr(c, n)
    raise RuntimeError('%s に %s がありません' % (cls_name, name))


class _Prop:
    def __getattr__(self, n):
        return enum('MaterialProperty', n)


MP = _Prop()


def load_json(name):
    with open(os.path.join(SRC, 'data', name), encoding='utf-8') as f:
        return json.load(f)


def attempt(label, fn, *a, **k):
    try:
        return fn(*a, **k)
    except Exception as e:
        FAIL.append('%s: %s' % (label, e))
        unreal.log_warning('[雨夜便] %s\n%s' % (label, traceback.format_exc()))
        return None


def need(cls_name):
    c = getattr(unreal, cls_name, None)
    if c is None:
        raise RuntimeError('この版の Unreal に %s がありません' % cls_name)
    return c


# ---------------------------------------------------------------- ファイルの取りこみ
def run_import(path, dest, name=None, options=None):
    t = unreal.AssetImportTask()
    t.set_editor_property('filename', path)
    t.set_editor_property('destination_path', dest)
    if name:
        t.set_editor_property('destination_name', name)
    t.set_editor_property('automated', True)
    t.set_editor_property('replace_existing', True)
    t.set_editor_property('save', False)
    if options is not None:
        t.set_editor_property('options', options)
    TOOLS.import_asset_tasks([t])


def find(dest, cls):
    for p in EAL.list_assets(dest, recursive=True, include_folder=False):
        a = EAL.load_asset(p)
        if isinstance(a, cls):
            return a
    return None


def import_textures():
    out = {}
    for folder, dest in (('textures', ROOT + '/Textures'), ('people/tex', ROOT + '/People/Textures')):
        d = os.path.join(SRC, *folder.split('/'))
        for f in sorted(os.listdir(d)):
            n = os.path.splitext(f)[0]
            attempt('絵 ' + f, run_import, os.path.join(d, f), dest, n)
            t = EAL.load_asset('%s/%s' % (dest, n))
            if t is None:
                FAIL.append('絵が見つからない ' + f)
                continue
            out[n] = t
            if n.endswith('_N'):
                t.set_editor_property('srgb', False)
                t.set_editor_property('compression_settings', enum('TextureCompressionSettings', 'TC_NORMALMAP'))
                t.set_editor_property('flip_green_channel', True)
            elif n.endswith(('_M', '_ORM')) or n == 'T_noise':
                t.set_editor_property('srgb', False)
                t.set_editor_property('compression_settings', enum('TextureCompressionSettings', 'TC_MASKS'))
    return out


# ---------------------------------------------------------------- 材質の元（マスター）
class Graph:
    """材質の配線を短く書くための入れ物"""

    def __init__(self, name, tex):
        path = ROOT + '/Materials/' + name
        if EAL.does_asset_exist(path):
            EAL.delete_asset(path)
        self.m = TOOLS.create_asset(name, ROOT + '/Materials', unreal.Material, unreal.MaterialFactoryNew())
        self.tex = tex
        self.y = 0

    def node(self, cls, **props):
        self.y += 140
        e = MEL.create_material_expression(self.m, need('MaterialExpression' + cls), -900, self.y)
        for k, v in props.items():
            e.set_editor_property(k, v)
        return e

    def link(self, a, b, pin='', out=''):
        if not MEL.connect_material_expressions(a, out, b, pin):
            raise RuntimeError('線がつながらない: %s の %s' % (type(b).__name__, pin))

    def out(self, a, prop, out=''):
        if not MEL.connect_material_property(a, out, prop):
            raise RuntimeError('出力につながらない: %s' % prop)

    def scalar(self, n, v):
        return self.node('ScalarParameter', parameter_name=n, default_value=float(v))

    def vector(self, n, c):
        return self.node('VectorParameter', parameter_name=n, default_value=unreal.LinearColor(c[0], c[1], c[2], 1.0))

    def const(self, v):
        return self.node('Constant', r=float(v))

    def op(self, cls, a, b, ao='', bo=''):
        e = self.node(cls)
        self.link(a, e, 'A', ao)
        self.link(b, e, 'B', bo)
        return e

    def mul(self, a, b, ao='', bo=''):
        return self.op('Multiply', a, b, ao, bo)

    def lerp(self, a, b, t, ao='', bo='', to=''):
        e = self.op('LinearInterpolate', a, b, ao, bo)
        self.link(t, e, 'Alpha', to)
        return e

    def sample(self, n, uv, default, kind='COLOR'):
        e = self.node('TextureSampleParameter2D', parameter_name=n, texture=self.tex[default])
        e.set_editor_property('sampler_type', enum('MaterialSamplerType', 'SAMPLERTYPE_' + kind))
        if uv is not None:
            self.link(uv, e, 'UVs')
        return e

    def custom(self, code, inputs, size):
        e = self.node('Custom')
        e.set_editor_property('code', code)
        e.set_editor_property('output_type', enum('CustomMaterialOutputType', 'CMOT_FLOAT%d' % size))
        pins = []
        for n, _, _ in inputs:
            i = unreal.CustomInput()
            i.set_editor_property('input_name', n)
            pins.append(i)
        e.set_editor_property('inputs', pins)
        for n, a, o in inputs:
            self.link(a, e, n, o)
        return e

    def uv(self, index):
        return self.mul(self.node('TextureCoordinate', coordinate_index=index), self.scalar('UVScale', 1))

    def done(self):
        MEL.recompile_material(self.m)
        return self.m


def master_surface(tex, name, uvi):
    g = Graph(name, tex)
    uv = g.uv(uvi)
    g.out(g.mul(g.sample('TexC', uv, 'T_white'), g.vector('Tint', (1, 1, 1)), 'RGB'), MP.MP_BASE_COLOR)
    g.out(g.sample('TexN', uv, 'T_flat_N', 'NORMAL'), MP.MP_NORMAL, 'RGB')
    g.out(g.scalar('Rough', .6), MP.MP_ROUGHNESS)
    g.out(g.scalar('Metal', 0), MP.MP_METALLIC)
    e = g.mul(g.sample('TexE', uv, 'T_white'), g.vector('EmisTint', (1, 1, 1)), 'RGB')
    g.out(g.mul(e, g.scalar('Emis', 0)), MP.MP_EMISSIVE_COLOR)
    return g.done()


def master_ground(tex):
    """濡れた地面：大きなむらで、水たまり（平らで鏡のよう）と湿った所を分ける"""
    g = Graph('M_Ameyo_Ground', tex)
    uv = g.uv(1)
    wp = g.custom('return P.xy * 0.01;', [('P', g.node('WorldPosition'), '')], 2)
    big = g.sample('TexNoise', g.mul(wp, g.const(.021)), 'T_noise', 'MASKS')
    mid = g.sample('TexNoise2', g.mul(wp, g.const(.13)), 'T_noise', 'MASKS')
    wet = g.custom('return saturate(Z * 1.1 + Z2 * 0.35 - 0.12) * W;',
                   [('Z', big, 'R'), ('Z2', mid, 'R'), ('W', g.scalar('Wet', 1), '')], 1)
    pud = g.custom('return smoothstep(0.70, 0.77, W);', [('W', wet, '')], 1)
    base = g.mul(g.sample('TexC', uv, 'T_white'), g.vector('Tint', (1, 1, 1)), 'RGB')
    g.out(g.mul(base, g.lerp(g.const(1), g.const(.45), wet)), MP.MP_BASE_COLOR)
    r = g.lerp(g.scalar('Rough', .55), g.const(.2), wet)
    g.out(g.lerp(r, g.const(.02), pud), MP.MP_ROUGHNESS)
    n = g.sample('TexN', uv, 'T_flat_N', 'NORMAL')
    g.out(g.lerp(n, g.node('Constant3Vector', constant=unreal.LinearColor(0, 0, 1, 1)), pud, 'RGB'), MP.MP_NORMAL)
    return g.done()


def master_facade(tex):
    """窓のある壁：UV1 で壁、UV0 で窓（4×4窓の絵）を重ねる"""
    g = Graph('M_Ameyo_Facade', tex)
    uv, w = g.uv(1), g.node('TextureCoordinate', coordinate_index=0)
    k = g.sample('TexM', w, 'T_window0_M', 'MASKS')
    wall = g.mul(g.sample('TexC', uv, 'T_white'), g.vector('Tint', (1, 1, 1)), 'RGB')
    g.out(g.lerp(wall, g.sample('TexW', w, 'T_window0_C'), k, '', 'RGB', 'R'), MP.MP_BASE_COLOR)
    g.out(g.lerp(g.scalar('Rough', .75), k, k, '', 'G', 'R'), MP.MP_ROUGHNESS)
    n = g.sample('TexN', uv, 'T_flat_N', 'NORMAL')
    g.out(g.lerp(n, g.node('Constant3Vector', constant=unreal.LinearColor(0, 0, 1, 1)), k, 'RGB', '', 'R'), MP.MP_NORMAL)
    g.out(g.mul(g.sample('TexE', w, 'T_window0_E'), g.scalar('Emis', 3), 'RGB'), MP.MP_EMISSIVE_COLOR)
    return g.done()


def master_shop(tex):
    """店のガラス：奥（3.3m）と手前（1.35m）の2枚を、見る向きに合わせてずらす。幅16m・高さ4.1m"""
    g = Graph('M_Ameyo_Shop', tex)
    uv = g.node('TextureCoordinate', coordinate_index=0)
    cam = g.node('CameraVectorWS')
    t = g.node('Transform')
    t.set_editor_property('transform_source_type', enum('MaterialVectorCoordTransformSource', 'TRANSFORMSOURCE_WORLD'))
    t.set_editor_property('transform_type', enum('MaterialVectorCoordTransform', 'TRANSFORM_TANGENT'))
    g.link(cam, t)
    pins = [('UV', uv, ''), ('V', t, '')]
    back = g.custom('float2 o = -V.xy / max(abs(V.z), 0.25) * 3.3 / float2(16.0, 4.1); float2 u = UV + o; '
                    'return float2(u.x, clamp(u.y, 0.004, 0.996));', pins, 2)
    front = g.custom('float2 o = -V.xy / max(abs(V.z), 0.25) * 1.35 / float2(16.0, 4.1); float2 u = UV + o; '
                     'return float2(u.x, 1.0 - (1.0 - u.y) * 2.0);', pins, 2)
    inside = g.custom('return step(0.004, F.y) * step(F.y, 0.996);', [('F', front, '')], 1)
    b, f = g.sample('TexC', back, 'T_shop_0'), g.sample('TexF', front, 'T_shop_0_front')
    c = g.lerp(b, f, g.mul(inside, f, '', 'A'), 'RGB', 'RGB')
    g.out(g.mul(c, g.scalar('Emis', 2.5)), MP.MP_EMISSIVE_COLOR)
    g.out(g.const(.01), MP.MP_BASE_COLOR)
    g.out(g.scalar('Rough', .05), MP.MP_ROUGHNESS)
    return g.done()


def master_masked(tex):
    g = Graph('M_Ameyo_Masked', tex)
    g.m.set_editor_property('blend_mode', enum('BlendMode', 'BLEND_MASKED'))
    g.m.set_editor_property('two_sided', True)
    s = g.sample('TexC', g.node('TextureCoordinate', coordinate_index=0), 'T_leaf')
    g.out(g.mul(s, g.vector('Tint', (1, 1, 1)), 'RGB'), MP.MP_BASE_COLOR)
    g.out(s, MP.MP_OPACITY_MASK, 'A')
    g.out(g.scalar('Rough', .5), MP.MP_ROUGHNESS)
    return g.done()


def master_glass(tex):
    g = Graph('M_Ameyo_Glass', tex)
    g.m.set_editor_property('blend_mode', enum('BlendMode', 'BLEND_TRANSLUCENT'))
    attempt('ガラスの光り方', lambda: g.m.set_editor_property('translucency_lighting_mode', enum('TranslucencyLightingMode', 'TLM_SURFACE_PER_PIXEL_LIGHTING')))
    g.out(g.vector('Tint', (.02, .025, .025)), MP.MP_BASE_COLOR)
    g.out(g.scalar('Rough', .03), MP.MP_ROUGHNESS)
    g.out(g.scalar('Opacity', .55), MP.MP_OPACITY)
    return g.done()


def master_carpaint(tex):
    g = Graph('M_Ameyo_CarPaint', tex)
    g.m.set_editor_property('shading_model', enum('MaterialShadingModel', 'MSM_CLEAR_COAT'))
    g.out(g.vector('Tint', (.3, .01, .01)), MP.MP_BASE_COLOR)
    g.out(g.scalar('Rough', .35), MP.MP_ROUGHNESS)
    g.out(g.scalar('Metal', .4), MP.MP_METALLIC)
    g.out(g.const(1), MP.MP_CUSTOM_DATA0)
    g.out(g.const(.04), MP.MP_CUSTOM_DATA1)
    return g.done()


def master_person(tex, skin):
    g = Graph('M_Ameyo_' + ('Skin' if skin else 'Cloth'), tex)
    s = g.sample('TexC', None, 'T_white')
    g.out(s, MP.MP_BASE_COLOR, 'RGB')
    g.out(g.sample('TexN', None, 'T_flat_N', 'NORMAL'), MP.MP_NORMAL, 'RGB')
    g.out(g.scalar('Rough', .45 if skin else .75), MP.MP_ROUGHNESS)
    if skin:
        g.m.set_editor_property('shading_model', enum('MaterialShadingModel', 'MSM_PREINTEGRATED_SKIN'))
        g.out(g.node('Constant3Vector', constant=unreal.LinearColor(.6, .12, .06, 1)), MP.MP_SUBSURFACE_COLOR)
    return g.done()


def make_masters(tex):
    jobs = dict(uv0=lambda: master_surface(tex, 'M_Ameyo_Surface0', 0), uv1=lambda: master_surface(tex, 'M_Ameyo_Surface1', 1),
                ground=lambda: master_ground(tex), facade=lambda: master_facade(tex), shop=lambda: master_shop(tex),
                masked=lambda: master_masked(tex), glass=lambda: master_glass(tex), carpaint=lambda: master_carpaint(tex),
                skin=lambda: master_person(tex, True), cloth=lambda: master_person(tex, False))
    out = {}
    for k, fn in jobs.items():
        out[k] = attempt('材質の元 ' + k, fn)
    # 人の形に使う印
    for k in ('skin', 'cloth', 'masked'):
        if out.get(k):
            attempt('人に使う印 ' + k, MEL.set_material_usage, out[k], enum('MaterialUsage', 'MATUSAGE_SKELETAL_MESH'))
    return out


def instance(name, parent, tex=None, scalars=None, colors=None, folder='/Materials/Inst'):
    path = ROOT + folder + '/' + name
    if EAL.does_asset_exist(path):
        EAL.delete_asset(path)
    m = TOOLS.create_asset(name, ROOT + folder, unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
    MEL.set_material_instance_parent(m, parent)
    for k, v in (scalars or {}).items():
        MEL.set_material_instance_scalar_parameter_value(m, k, float(v))
    for k, v in (colors or {}).items():
        MEL.set_material_instance_vector_parameter_value(m, k, unreal.LinearColor(v[0], v[1], v[2], 1.0))
    for k, v in (tex or {}).items():
        if v is not None:
            MEL.set_material_instance_texture_parameter_value(m, k, v)
    MEL.update_material_instance(m)
    return m


def make_materials(masters, T):
    out = {}
    for n, r in load_json('materials.json').items():
        k = r['kind']
        sc = dict(Rough=r['rough'], Metal=r['metal'], Emis=r['emis'], UVScale=r['scale'])
        col = dict(Tint=r['color'])
        tx = {}
        if r.get('c'):
            tx['TexC'] = T.get(r['c'])
        if r.get('n'):
            tx['TexN'] = T.get(r['n'])
        if k == 'surface':
            p = 'uv1' if r['uv'] else 'uv0'
            if r.get('e'):
                tx['TexE'] = T.get(r['e'])
            elif r['emis']:
                col['EmisTint'] = r['color']
        elif k == 'facade':
            p, w = 'facade', r['win']
            tx.update(TexW=T.get(w + '_C'), TexM=T.get(w + '_M'), TexE=T.get(w + '_E'))
            del sc['Metal']
        elif k == 'shop':
            p = 'shop'
            tx['TexF'] = T.get(r['front'])
            sc, col = dict(Emis=r['emis'], Rough=r['rough']), {}
        elif k == 'ground':
            p, sc = 'ground', dict(Rough=r['rough'], UVScale=r['scale'])
        elif k == 'masked':
            p, sc = 'masked', dict(Rough=r['rough'])
        elif k in ('glass', 'carglass'):
            lens = n.endswith('_lens')
            p, sc = 'glass', dict(Rough=r['rough'], Opacity=.15 if lens else .30 if k == 'glass' else .82)
        else:
            p, sc = 'carpaint', dict(Rough=r['rough'], Metal=r['metal'])
        if masters.get(p) is None:
            FAIL.append('元がないので作れない材質 ' + n)
            continue
        out[n] = attempt('材質 ' + n, instance, 'MI' + n[1:], masters[p], tx, sc, col)
    return out


# ---------------------------------------------------------------- 形
def slot_names(mesh, prop):
    out = []
    for s in mesh.get_editor_property(prop):
        a = str(s.get_editor_property('material_slot_name'))
        b = str(s.get_editor_property('imported_material_slot_name'))
        out.append((a, b))
    return out


def pick(names, table):
    for n in names:
        if n in table:
            return table[n]
        for k in sorted(table, key=len, reverse=True):
            if n.endswith(k) or n.startswith(k + '_') or n.startswith(k + '.'):
                return table[k]
    return None


def set_materials(mesh, mats):
    for i, n in enumerate(slot_names(mesh, 'static_materials')):
        m = pick(n, mats)
        if m:
            mesh.set_material(i, m)
        else:
            FAIL.append('材質が決まらない %s の %s' % (mesh.get_name(), n[0]))


def import_static(sub, mats, nanite):
    out = {}
    d = os.path.join(SRC, sub)
    sms = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)
    for f in sorted(os.listdir(d)):
        if not f.endswith('.glb'):
            continue
        n = f[:-4]
        dest = '%s/Meshes/%s/%s' % (ROOT, sub, n)
        attempt('形 ' + f, run_import, os.path.join(d, f), dest)
        m = find(dest, unreal.StaticMesh)
        if m is None:
            FAIL.append('形が見つからない ' + f)
            continue
        attempt('材質の割り当て ' + n, set_materials, m, mats)
        body = m.get_editor_property('body_setup')
        if body:
            attempt('当たり ' + n, body.set_editor_property, 'collision_trace_flag', enum('CollisionTraceFlag', 'CTF_USE_COMPLEX_AS_SIMPLE'))
        if nanite(n):
            def on():
                s = sms.get_nanite_settings(m)
                s.set_editor_property('enabled', True)
                sms.set_nanite_settings(m, s, True)
            attempt('Nanite ' + n, on)
        out[n] = m
    return out


# ---------------------------------------------------------------- 座標の向き
class Axis:
    """読みこみ方は Unreal の版で変わることがあるので、決めつけずに、
    街の部品の大きさを元データと比べて「どの向き・何倍で入ったか」を求める。"""
    CAND = {'x,-y': (lambda x, y: (x, -y), -1), 'x,y': (lambda x, y: (x, y), 1), '-x,y': (lambda x, y: (-x, y), -1),
            '-x,-y': (lambda x, y: (-x, -y), 1), 'y,x': (lambda x, y: (y, x), -1), '-y,x': (lambda x, y: (-y, x), 1),
            'y,-x': (lambda x, y: (y, -x), 1), '-y,-x': (lambda x, y: (-y, -x), -1)}

    def __init__(self, meshes):
        parts = load_json('city_parts.json')
        best = None
        for n, (fn, sign) in self.CAND.items():
            for k in (100.0, 1.0):
                e = c = 0
                for name, p in parts.items():
                    if name not in meshes:
                        continue
                    b = meshes[name].get_bounding_box()
                    a1, a2 = fn(p['min'][0], p['min'][1]), fn(p['max'][0], p['max'][1])
                    lo = [min(a1[i], a2[i]) * k for i in (0, 1)] + [p['min'][2] * k]
                    hi = [max(a1[i], a2[i]) * k for i in (0, 1)] + [p['max'][2] * k]
                    for v, w in zip((b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z), lo + hi):
                        e += abs(v - w) / k
                        c += 1
                if c and (best is None or e / c < best[0]):
                    best = (e / c, n, fn, sign, k)
        if best is None:
            raise RuntimeError('街の形が1つも入っていないので、向きを決められません')
        self.err, self.name, self.fn, self.sign, self.k = best
        self.fix = 100.0 / self.k
        unreal.log('[雨夜便] 向き %s、%g倍、ずれ平均 %.3fm' % (self.name, self.k, self.err))
        if self.err > .5:
            raise RuntimeError('向きが合いません（ずれ平均 %.2fm）' % self.err)

    def pos(self, x, y, z=0.0):
        a, b = self.fn(x, y)
        return unreal.Vector(a * 100, b * 100, z * 100)

    def yaw(self, rad):
        """形そのものにも同じ変換がかかっているので、回す向きだけを合わせる"""
        return self.sign * math.degrees(rad)

    def dir_yaw(self, x, y):
        a, b = self.fn(x, y)
        return math.degrees(math.atan2(b, a))


# ---------------------------------------------------------------- 人
def import_people(masters, T):
    attempt('FBX の読みこみ方', lambda: unreal.SystemLibrary.execute_console_command(None, 'Interchange.FeatureFlags.Import.FBX 0'))
    out, skel = {}, None
    for n in ('hero', 'p1', 'p2', 'p3'):
        dest = '%s/People/%s' % (ROOT, n)

        def mesh():
            o = unreal.FbxImportUI()
            o.set_editor_property('import_mesh', True)
            o.set_editor_property('import_as_skeletal', True)
            o.set_editor_property('mesh_type_to_import', enum('FBXImportType', 'FBXIT_SKELETAL_MESH'))
            o.set_editor_property('import_animations', False)
            o.set_editor_property('import_materials', False)
            o.set_editor_property('import_textures', False)
            o.set_editor_property('create_physics_asset', True)
            if skel:
                o.set_editor_property('skeleton', skel)
            run_import(os.path.join(SRC, 'people', 'SK_%s.fbx' % n), dest, 'SK_' + n, o)
        attempt('人 ' + n, mesh)
        sk = find(dest, unreal.SkeletalMesh)
        if sk is None:
            FAIL.append('人が見つからない ' + n)
            continue
        if n == 'hero':
            skel = sk.get_editor_property('skeleton')
        table = {}
        for p in ('body', 'outfit', 'shoes', 'hair', 'eyes', 'brows', 'lashes'):
            parent = masters.get('skin' if p == 'body' else 'masked' if p in ('hair', 'brows', 'lashes') else 'cloth')
            if parent is None:
                continue
            tx = dict(TexC=T.get('T_%s_%s' % (n, p)))
            if p in ('body', 'outfit', 'shoes', 'eyes') and T.get('T_%s_%s_N' % (n, p)):
                tx['TexN'] = T['T_%s_%s_N' % (n, p)]
            rough = dict(body=.45, outfit=.8, shoes=.4, eyes=.05).get(p, .5)
            table['M_%s_%s' % (n, p)] = attempt('人の材質 %s %s' % (n, p), instance, 'MI_%s_%s' % (n, p), parent, tx, dict(Rough=rough), None, '/People/Materials')

        def assign():
            mats = list(sk.get_editor_property('materials'))
            for s in mats:
                names = (str(s.get_editor_property('material_slot_name')), str(s.get_editor_property('imported_material_slot_name')))
                m = pick(names, table)
                if m:
                    s.set_editor_property('material_interface', m)
                else:
                    FAIL.append('人の材質が決まらない %s %s' % (n, names[0]))
            sk.set_editor_property('materials', mats)
        attempt('人の材質の割り当て ' + n, assign)
        out[n] = sk
    anims = {}
    if skel:
        d = os.path.join(SRC, 'people', 'anim')
        for f in sorted(os.listdir(d)):
            def anim():
                o = unreal.FbxImportUI()
                o.set_editor_property('import_mesh', False)
                o.set_editor_property('import_as_skeletal', True)
                o.set_editor_property('import_animations', True)
                o.set_editor_property('mesh_type_to_import', enum('FBXImportType', 'FBXIT_ANIMATION'))
                o.set_editor_property('import_materials', False)
                o.set_editor_property('import_textures', False)
                o.set_editor_property('skeleton', skel)
                run_import(os.path.join(d, f), ROOT + '/People/Anim/' + f[:-4], f[:-4], o)
            attempt('動き ' + f, anim)
            a = find(ROOT + '/People/Anim/' + f[:-4], unreal.AnimSequence)
            if a:
                anims[f[:-4].split('_')[-1]] = a
            else:
                FAIL.append('動きが見つからない ' + f)
    return out, anims


# ---------------------------------------------------------------- 地図
def build_level(ax, city, props, cars, people, anims, mats, masters):
    les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    path = ROOT + '/L_Ameyo'
    if EAL.does_asset_exist(path):
        if not les.load_level(path):
            raise RuntimeError('前に作った地図を開けません')
        for a in eas.get_all_level_actors():
            if 'Ameyo' in [str(t) for t in a.get_editor_property('tags')]:
                eas.destroy_actor(a)
    elif not les.new_level(path):
        raise RuntimeError('新しい地図を作れません')
    L = load_json('layout.json')
    V0 = unreal.Vector(0, 0, 0)

    def spawn(cls, loc=V0, yaw=0.0, pitch=0.0, name=None, folder='雨夜便', scale=1.0):
        r = unreal.Rotator()
        r.set_editor_property('pitch', pitch)
        r.set_editor_property('yaw', yaw)
        a = eas.spawn_actor_from_class(cls, loc, r)
        a.set_editor_property('tags', ['Ameyo'])
        if name:
            a.set_actor_label(name)
        a.set_folder_path(folder)
        a.set_actor_scale3d(unreal.Vector(scale, scale, scale))
        return a

    def put(mesh, loc=V0, yaw=0.0, name=None, folder='雨夜便', scale=1.0):
        a = spawn(unreal.StaticMeshActor, loc, yaw, 0, name, folder, scale * ax.fix)
        a.static_mesh_component.set_static_mesh(mesh)
        return a

    for n, m in city.items():
        attempt('置く ' + n, put, m, V0, 0, n, '雨夜便/街')
    for n, items in L['place'].items():
        for i, (x, y, rz, sc, var) in enumerate(items):
            m = props.get('SM_' + n + (str(int(var)) if n == 'tree' else ''))
            if m is None:
                continue
            attempt('置く ' + n, put, m, ax.pos(x, y), ax.yaw(rz), '%s_%d' % (n, i), '雨夜便/小物', sc)
            if n in ('lamp', 'plamp'):
                def light():
                    if n == 'lamp':
                        a = spawn(unreal.SpotLight, ax.pos(x + 2.6 * math.cos(rz), y + 2.6 * math.sin(rz), 8.38), 0, -90, '街灯_%d' % i, '雨夜便/光')
                        c = a.get_component_by_class(unreal.SpotLightComponent)
                        c.set_editor_property('outer_cone_angle', 68.0)
                        c.set_editor_property('inner_cone_angle', 25.0)
                    else:
                        a = spawn(unreal.PointLight, ax.pos(x, y, 3.75), 0, 0, '公園灯_%d' % i, '雨夜便/光')
                        c = a.get_component_by_class(unreal.PointLightComponent)
                    c.set_editor_property('mobility', enum('ComponentMobility', 'MOVABLE'))
                    c.set_editor_property('intensity_units', enum('LightUnits', 'LUMENS'))
                    c.set_editor_property('intensity', 9000.0 if n == 'lamp' else 2500.0)
                    c.set_editor_property('light_color', unreal.Color(r=255, g=221, b=173, a=255))
                    c.set_editor_property('attenuation_radius', 2600.0 if n == 'lamp' else 1200.0)
                attempt('街灯', light)

    # 車：車体に車輪4つを付ける。前は 元データの +y
    W = load_json('car_wheels.json')
    paint = dict(muscle=(.30, .008, .008), sedan=(.03, .06, .16), suv=(.02, .08, .05), taxi=(.75, .30, .01))
    spots = dict(muscle=(-36.35, -15.2), sedan=(-36.35, -26.0), suv=(-47.65, 24.0), taxi=(-47.65, -22.0))
    for n, (x, y) in spots.items():
        def car():
            b = put(cars['SM_car_' + n], ax.pos(x, y), 0, '車_' + n, '雨夜便/車')
            b.static_mesh_component.set_mobility(enum('ComponentMobility', 'MOVABLE'))
            if masters.get('carpaint'):
                mi = instance('MI_Paint_' + n, masters['carpaint'], None, dict(Rough=.35, Metal=.4), dict(Tint=paint[n]))
                for i, s in enumerate(slot_names(cars['SM_car_' + n], 'static_materials')):
                    if any('Car_paint' in q for q in s):
                        b.static_mesh_component.set_material(i, mi)
            for j, (wx, wy, wz) in enumerate(W[n]['wheels']):
                w = put(cars['SM_wheel_' + n], ax.pos(x + wx, y + wy, wz), 180 if wx < 0 else 0, '車輪_%s_%d' % (n, j), '雨夜便/車')
                w.static_mesh_component.set_mobility(enum('ComponentMobility', 'MOVABLE'))
                k = enum('AttachmentRule', 'KEEP_WORLD')
                w.attach_to_actor(b, '', k, k, k, False)
        attempt('車 ' + n, car)

    # 人：絵の中の人は元データで -y を向いている
    hx, hy = L['start']['hero']
    foot = load_json('people.json')
    who = [('hero', 'idle', hx, hy), ('p1', 'walk', -32.6, 14.0), ('p2', 'umb', -51.4, 9.0), ('p3', 'idle', -51.6, -20.0)]
    for n, k, x, y in who:
        if n in people:
            def person():
                a = spawn(unreal.SkeletalMeshActor, ax.pos(x, y, .15 + foot[n]), 0, 0, '人_' + n, '雨夜便/人')
                c = a.skeletal_mesh_component
                c.set_skinned_asset_and_update(people[n]) if hasattr(c, 'set_skinned_asset_and_update') else c.set_skeletal_mesh(people[n])
                if k in anims:
                    c.set_animation_mode(enum('AnimationMode', 'ANIMATION_SINGLE_NODE'))
                    d = c.get_editor_property('animation_data')
                    d.set_editor_property('anim_to_play', anims[k])
                    d.set_editor_property('saved_looping', True)
                    d.set_editor_property('saved_playing', True)
                    c.set_editor_property('animation_data', d)
            attempt('人を置く ' + n, person)

    # 夕暮れの光・空・霧・画面の調整
    def sun():
        a = spawn(unreal.DirectionalLight, unreal.Vector(0, 0, 5000), ax.dir_yaw(.9, -.45), -4, '夕日のなごり', '雨夜便/光')
        c = a.get_component_by_class(unreal.DirectionalLightComponent)
        c.set_editor_property('mobility', enum('ComponentMobility', 'MOVABLE'))
        c.set_editor_property('intensity', .35)
        c.set_editor_property('light_color', unreal.Color(r=255, g=150, b=130, a=255))
        c.set_editor_property('atmosphere_sun_light', True)

    def sky():
        spawn(unreal.SkyAtmosphere, V0, 0, 0, '空', '雨夜便/光')
        attempt('雲', spawn, need('VolumetricCloud'), V0, 0, 0, '雲', '雨夜便/光')
        a = spawn(unreal.SkyLight, unreal.Vector(0, 0, 3000), 0, 0, '空の光', '雨夜便/光')
        c = a.get_component_by_class(unreal.SkyLightComponent)
        c.set_editor_property('mobility', enum('ComponentMobility', 'MOVABLE'))
        c.set_editor_property('real_time_capture', True)
        c.set_editor_property('intensity', 1.2)

    def fog():
        a = spawn(unreal.ExponentialHeightFog, V0, 0, 0, '雨もや', '雨夜便/光')
        c = a.get_component_by_class(unreal.ExponentialHeightFogComponent)
        c.set_editor_property('fog_density', .035)
        c.set_editor_property('fog_height_falloff', .12)
        c.set_editor_property('enable_volumetric_fog', True)

    def post():
        a = spawn(unreal.PostProcessVolume, V0, 0, 0, '画面の調整', '雨夜便/光')
        a.set_editor_property('unbound', True)
        s = a.get_editor_property('settings')
        for k, v in dict(auto_exposure_min_brightness=.35, auto_exposure_max_brightness=1.2, bloom_intensity=.55, vignette_intensity=.35,
                         film_grain_intensity=.08, motion_blur_amount=.35, lumen_final_gather_quality=2.0, lumen_reflection_quality=2.0).items():
            def one():
                s.set_editor_property('override_' + k, True)
                s.set_editor_property(k, v)
            attempt('画面の設定 ' + k, one)
        a.set_editor_property('settings', s)

    for n, fn in (('太陽', sun), ('空', sky), ('霧', fog), ('画面', post)):
        attempt(n, fn)
    attempt('開始位置', spawn, unreal.PlayerStart, ax.pos(hx + 1.5, hy, 1.1), ax.dir_yaw(0, 1), 0, '開始位置', '雨夜便')
    les.save_current_level()


def main():
    with unreal.ScopedSlowTask(7, '雨夜便を取りこんでいます') as bar:
        bar.make_dialog(True)

        def step(t):
            bar.enter_progress_frame(1, t)
            unreal.log('[雨夜便] ' + t)
        step('絵')
        T = import_textures()
        step('材質')
        masters = make_masters(T)
        mats = make_materials(masters, T)
        step('街')
        city = import_static('city', mats, lambda n: n not in ('SM_markings', 'SM_ground'))
        ax = Axis(city)
        step('小物')
        props = import_static('props', mats, lambda n: not n.startswith('SM_tree'))
        step('車')
        cars = import_static('cars', mats, lambda n: False)
        step('人と動き')
        people, anims = import_people(masters, T)
        step('地図')
        build_level(ax, city, props, cars, people, anims, mats, masters)
    EAL.save_directory(ROOT, only_if_is_dirty=False, recursive=True)
    unreal.log('[雨夜便] 終わり。街%d 小物%d 車%d 人%d 動き%d 材質%d' % (len(city), len(props), len(cars), len(people), len(anims), len(mats)))
    if FAIL:
        unreal.log_warning('[雨夜便] 失敗の一覧（%d件）\n' % len(FAIL) + '\n'.join(FAIL))
    else:
        unreal.log('[雨夜便] 失敗なし')


if __name__ == '__main__':
    main()
