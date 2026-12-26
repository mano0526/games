# ゲーム用の書き出し：形（.bin）と 絵（.webp/.jpg）。python export.py stage tex props
import sys, bpy, numpy as np, json, os, math, cv2
sys.path.insert(0, '.'); from bl import S, WK, PH
from bl import STG; OUT = '../salvage/' + ('s%d/' % STG if STG > 1 else ''); os.makedirs(OUT + 'mdl', exist_ok=True); os.makedirs(OUT + 'tex', exist_ok=True)
def packgeo(groups, path):
    """groups: [dict(name, mat, pos, nor, uv, [uv2], [tint], [lit], [x], idx)] → .bin（先頭に JSON）"""
    blob = b''; meta = []
    for g in groups:
        m = dict(name=g['name'], mat=g['mat'], n=len(g['pos']), a={})
        def put(k, arr, norm=0):
            nonlocal blob
            blob += b'\0' * (-len(blob) % 4); m['a'][k] = [len(blob), arr.dtype.char, arr.shape[1] if arr.ndim > 1 else 1, norm]; blob += arr.tobytes()
        put('position', g['pos'].astype('f4')); put('normal', np.c_[np.clip(np.round(g['nor'] * 127), -127, 127), np.zeros(len(g['pos']))].astype('i1'), 1); put('uv', g['uv'].astype('f4'))
        if 'uv2' in g: put('uv2', np.clip(np.round(g['uv2'] * 65535), 0, 65535).astype('u2'), 1)
        for k in ('tint', 'lit', 'x'):
            if k in g: a = g[k]; a = a if a.shape[1] == 4 else np.c_[a, np.ones(len(a))]; put(k, np.clip(np.round(a * 255), 0, 255).astype('u1'), 1)
        i = g['idx']; put('index', i.astype('u2' if len(g['pos']) < 65536 else 'u4')); m['ni'] = int(i.size); meta.append(m)
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); open(path, 'wb').write(np.uint32(len(h)).tobytes() + h + blob); print(path, round((len(blob)) / 1e6, 2), 'MB', sum(m['ni'] // 3 for m in meta), 'tris', len(meta), 'groups')
def geom(o, lit=None, uv2=None, extra=None, tscale=1.):
    """Blender の物 → 材質ごとの 頂点・番号（three座標）"""
    me = o.data; me.calc_loop_triangles(); nl = len(me.loops); nt = len(me.loop_triangles); T = np.empty(nt * 3, 'i'); me.loop_triangles.foreach_get('loops', T); mi = np.empty(nt, 'i'); me.loop_triangles.foreach_get('material_index', mi); lv = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', lv); co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); W = np.array(o.matrix_world, 'f'); co = co @ W[:3, :3].T + W[:3, 3]; nn = np.empty(nl * 3, 'f'); me.corner_normals.foreach_get('vector', nn); nn = nn.reshape(-1, 3) @ W[:3, :3].T
    f = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); uv = np.zeros(nl * 2, 'f')
    U = [l for l in me.uv_layers if l.name != 'LM']
    if U: U[0].data.foreach_get('uv', uv)
    cols = dict(pos=f(co)[lv], nor=f(nn), uv=uv.reshape(-1, 2) * [1, 1])
    if uv2: q = np.empty(nl * 2, 'f'); me.uv_layers[uv2].data.foreach_get('uv', q); cols['uv2'] = q.reshape(-1, 2)
    if 'Col' in me.color_attributes: c = np.empty(nl * 4, 'f'); me.color_attributes['Col'].data.foreach_get('color', c); cols['tint'] = c.reshape(-1, 4)[:, :3] * tscale
    if lit is not None: cols['lit'] = np.sqrt(np.clip(lit[lv] / 4, 0, 1))
    if extra is not None: cols['x'] = extra[lv]
    out = []
    for m in np.unique(mi):
        L = T.reshape(-1, 3)[mi == m].ravel(); key = np.concatenate([np.round(cols[k][L] * (4096 if k in ('uv', 'uv2') else 1024 if k == 'pos' else 64)).astype('i4') for k in cols], 1); key = np.ascontiguousarray(key); _, first, inv = np.unique(key.view([('', key.dtype)] * key.shape[1]).ravel(), return_index=True, return_inverse=True)
        g = {k: cols[k][L][first] for k in cols}; g['idx'] = inv.reshape(-1); g['mat'] = me.materials[m].name if len(me.materials) else ''; g['name'] = o.name; out.append(g)
    return out
def sv(a, p, q=88): cv2.imwrite(OUT + p, a, [cv2.IMWRITE_JPEG_QUALITY, q] if p.endswith('jpg') else [cv2.IMWRITE_WEBP_QUALITY, q]); return os.path.getsize(OUT + p)
if __name__ == '__main__':
    if 'stage' in sys.argv or 'props' in sys.argv: bpy.ops.wm.open_mainfile(filepath=WK + '/stage_uv.blend'); vl = np.load(WK + '/vl.npz'); O = bpy.data.objects
    if 'stage' in sys.argv:
        G = geom(O['paintable'], uv2='LM', tscale=.5); [g.pop('lit', 0) for g in G]; packgeo(G, OUT + 'mdl/stage.bin')
        for n in ('detail', 'far', 'pontoon'): packgeo(geom(O[n], vl[n], tscale=.5), OUT + f'mdl/{n}.bin')
        lm = np.load(WK + '/lm.npy'); mask = lm.sum(-1) > 1e-5  # ざらつきを消す（端をまたがない ぼかし＋ OIDN のかわりの 非局所平均）
        x = np.clip(np.sqrt(lm / 4), 0, 1).astype('f4'); from scipy import ndimage as ni
        idx = ni.distance_transform_edt(~mask, return_distances=False, return_indices=True); x = x[idx[0], idx[1]]; x = cv2.medianBlur(x, 5); y = x.copy()
        for _ in range(3): y = cv2.bilateralFilter(y, 9, .055, 3.2)
        # 下が uv の 0：three は flipY しない設定で読むので そのままの行順
        print('lm', sv((np.clip(y, 0, 1)[..., ::-1] * 255 + .5).astype('u1'), 'tex/lm.webp', 95))
    if 'props' in sys.argv:
        G = []
        for o in O:
            if o.type == 'MESH' and o.name.startswith('prop_'):
                g = geom(o, vl[o.name]); G += g
        M = {}
        for g in G:
            m = bpy.data.materials[g['mat']]; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); k = g['name'][5:] + ('' if g['mat'].startswith(g['name'][5:]) else '_' + g['mat']); g['mat'] = k
            def src(inp):
                l = b.inputs[inp].links
                if not l: return None
                st = [l[0].from_node]
                while st:
                    n = st.pop()
                    if n.type == 'TEX_IMAGE': return n.image
                    st += [q.from_node for i in n.inputs for q in i.links]
            if k in M: continue
            rs = 1024 if g['name'][5:] in ('overhead_crane', 'ocean_buoy', 'Barrel_01', 'flood_lights', 'old_military_compressor', 'industrial_storage_cart', 'wooden_crate_01') else 512; e = {}
            A, Nn, Ro = src('Base Color'), src('Normal'), src('Roughness'); rd = lambda i: cv2.resize(cv2.imread(bpy.path.abspath(i.filepath)), (rs, rs), interpolation=cv2.INTER_AREA)
            if A: e['c'] = sv(rd(A), f'tex/p_{k}_c.jpg', 86)
            else: M[k] = dict(col=list(b.inputs['Base Color'].default_value)[:3], emi=list(b.inputs['Emission Color'].default_value)[:3]); print('no tex', k); continue
            if Nn is not None and Ro is not None: n = rd(Nn); r = rd(Ro); sv(np.dstack([r[..., 0] if 0 else r[..., 1], n[..., 1], n[..., 2]]), f'tex/p_{k}_n.jpg', 86); e['mt'] = float(r[..., 0].mean() / 255)
            M[k] = dict(tex=1, metal=round(e.get('mt', 0), 2))
        packgeo(G, OUT + 'mdl/props.bin'); json.dump(M, open(OUT + 'mdl/props.json', 'w')); print(M)
    if 'tex' in sys.argv:
        # 床や壁のくりかえし素材：色＝_c、（あらさ, 法線y, 法線x）＝_n（R=法線x G=法線y B=あらさ）
        T = dict(deck=('metal_plate_02', 1), checker=('metal_plate', .55), hull=('rusty_metal_04', 1), beam=('rust_coarse_01', 1), plank=('weathered_brown_planks', 1), conc=('concrete_floor_damaged_01', 1), paint=('rusty_metal_sheet', 1), tank=('rusty_metal_02', 1), mast=('rusty_painted_metal', 1), rope=('hessian_230', 1), fconc=('concrete_wall_008', 1), sand=('damp_beach_sand_02', 1), stone=('grey_stone_path', 1), swall=('japanese_stone_wall', .8), rock=('rock_face_03', .42))
        for k, (n, sat) in T.items():
            d = f'{PH}/tex/{n}/'; r = 2048 if k in ('rock', 'stone', 'swall', 'sand', 'deck', 'plank', 'hull', 'conc', 'checker') else 1024; R = lambda f: cv2.resize(cv2.imread(d + f), (r, r), interpolation=cv2.INTER_AREA); c = R('Diffuse.jpg').astype('f4'); g = c.mean(2, keepdims=True); c = g + (c - g) * sat; nn = R('nor_gl.jpg'); a = R('arm.jpg') if os.path.exists(d + 'arm.jpg') else np.full((r, r, 3), 150, 'u1'); ao = a[..., 2:3].astype('f4') / 255; print(k, 'albedo', (c.mean((0, 1)) / 255).round(2)[::-1], 'metal', a[..., 0].mean() / 255, 'rough', a[..., 1].mean() / 255, sv(np.clip(c * (.35 + .65 * ao), 0, 255).astype('u1'), f'tex/{k}_c.jpg', 85), sv(np.dstack([a[..., 1], nn[..., 1], nn[..., 2]]), f'tex/{k}_n.jpg', 85))
        net = cv2.imread(WK + '/net.png', 0); cv2.imwrite(OUT + 'tex/net.png', net)
        # 空：RGBE を PNG 2枚にせず、対数で 8bit 化した jpg（明るさの幅 0.02〜64）
        a = cv2.imread(WK + '/sky4k.hdr', -1); e = np.clip((np.log2(np.maximum(a, 1e-6)) + 6) / 12, 0, 1); sv((e * 255 + .5).astype('u1'), 'tex/sky.webp', 96)
# 1つ目の場所と 同じ絵は 置かない（ゲームは tex/ の物を 共用する）
if STG > 1:
    import filecmp
    for f in os.listdir(OUT + 'tex'):
        if os.path.exists('../salvage/tex/' + f) and filecmp.cmp(OUT + 'tex/' + f, '../salvage/tex/' + f, False): os.remove(OUT + 'tex/' + f)
