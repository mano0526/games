# 書き出し。 S=… python pack.py 出力先 [geo] [lm] [tex] [env] [items] [ppl]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, json, numpy as np, cv2, glob; from PIL import Image
S = os.environ['S']; D = sys.argv[1]; W = sys.argv[2:]; os.makedirs(D + '/t', exist_ok=True)
MJ = json.load(open(f'{S}/lights.json'))['mat']; IJ = json.load(open(f'{S}/items.json')) if os.path.exists(f'{S}/items.json') else {}; IJ.update(json.load(open(f'{S}/furn.json')) if os.path.exists(f'{S}/furn.json') else {}); IJ.update(json.load(open(f'{S}/street.json')) if os.path.exists(f'{S}/street.json') else {})
def fillhole(a, ok):   # 島の外を まわりの色で うめる（引いて 押しもどす）
    L = [(a * ok[..., None], ok.astype(np.float32))]
    while min(L[-1][1].shape) > 2: x, w = L[-1]; h, k = w.shape; L.append((cv2.resize(x, (k // 2, h // 2), interpolation=cv2.INTER_AREA), cv2.resize(w, (k // 2, h // 2), interpolation=cv2.INTER_AREA)))
    x, w = L[-1]; f = x / np.maximum(w, 1e-6)[..., None]
    for x, w in L[-2::-1]: u = cv2.resize(f, w.shape[::-1], interpolation=cv2.INTER_LINEAR); t = np.clip(w * 1.0, 0, 1)[..., None]; f = np.where(w[..., None] > .999, x, x + u * (1 - t))
    return f
def exp(f, objs, **k):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.ops.export_scene.gltf(filepath=f, use_selection=True, export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_animations=False, **k)
if 'geo' in W:
    bpy.ops.wm.open_mainfile(filepath=f'{S}/bake.blend'); ME = [o for o in bpy.data.objects if o.type == 'MESH']; K = lambda o: json.loads(o['key']); P = [(t, np.load(f'{S}/pv{t}.npz')) for t in ('', 'd') if os.path.exists(f'{S}/pv{t}.npz')]; mx = {}
    for t, pv in P: mx[t] = float(np.percentile(np.concatenate([pv[k].max(1) for k in pv.files if not k.startswith('probe')]), 99.6))
    L = []
    for o in ME:
        k = K(o); me = o.data
        if k[0] == 'probe': continue
        for c in list(me.color_attributes): me.color_attributes.remove(c)
        for a in [a.name for a in me.attributes if a.name == 'dir']: me.attributes.remove(me.attributes[a])
        if k[1] == 'pv':
            for t, pv in P[:1]: q = np.ones((len(me.vertices), 4), np.float32); q[:, :3] = np.clip(pv[o.name] / mx[t], 0, 1) ** (1 / 3); c = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', q.ravel()); me.color_attributes.active_color = c
            if len(P) > 1:   # 昼の光は uv の 2・3番目へ
                q = np.clip(P[1][1][o.name] / mx['d'], 0, 1) ** (1 / 3); vi = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); a = me.uv_layers.new(name='d0'); a.data.foreach_set('uv', q[vi][:, :2].astype(np.float32).ravel()); a = me.uv_layers.new(name='d1'); a.data.foreach_set('uv', np.c_[q[vi][:, 2], q[vi][:, 2] * 0].astype(np.float32).ravel())
        o.name = '~'.join([k[0].replace(':', '_'), k[1], k[2]]); L.append(o); o.hide_set(False); o.hide_viewport = False
    ph = {}   # 写し取りモデルの 材質の 絵
    for m in bpy.data.materials:
        nt = m.node_tree
        if m.name not in MJ:
            d = {}; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
            def find(s, dep=0):
                if dep > 6 or not s.links: return None
                n = s.links[0].from_node
                if n.type == 'TEX_IMAGE': return bpy.path.abspath(n.image.filepath) or n.image.name
                return next((r for i in n.inputs for r in [find(i, dep + 1)] if r), None)
            if b: d = dict(c=find(b.inputs['Base Color']), n=find(b.inputs['Normal']), r=find(b.inputs['Roughness']), me=find(b.inputs['Metallic']), a=find(b.inputs['Alpha']))
            ph[m.name] = d
    json.dump(ph, open(f'{S}/phm.json', 'w')); [m.node_tree.nodes.clear() for m in bpy.data.materials]
    exp(f'{S}/world.glb', L, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True); print('world', len(L), os.path.getsize(f'{S}/world.glb') >> 20, 'MB', mx, len(ph))
    g = {}
    from bake_grid import GRID
    for t, pv in P:
        for n, q in GRID.items():
            a = pv['probe_' + n].reshape(len(q['z']), q['y'][2], q['x'][2], 6, 4, 3).mean(4); d = a.sum((3, 4)); bad = d < np.median(d) * .05
            for _ in range(5):
                w = (~bad).astype(float); s = np.zeros_like(a); c = np.zeros_like(w)
                for ax in (0, 1, 2):
                    for sh in (1, -1): r = np.roll(a * w[..., None, None], sh, ax); v = np.roll(w, sh, ax); s += r; c += v
                ok = bad & (c > 0); a[ok] = s[ok] / c[ok][:, None, None]; bad &= ~ok
            g[n + t] = dict(dim=[q['x'][2], q['y'][2], len(q['z'])], **q); np.moveaxis(np.concatenate([a, np.ones((*a.shape[:-1], 1))], -1), 3, 0).astype('f2').tofile(f'{D}/pb_{n}{t}.bin'); print(n, t, a.mean((0, 1, 2)).round(3).tolist(), bad.sum())
    json.dump(dict(mx=mx, grid=g), open(f'{S}/geo.json', 'w'))
if 'op' in W:   # 商店街の 灯り：R 向かい・G ならび・B 提灯。と、店の 中の 絵
    from dn import oidn; L = []
    ok = np.load(f'{S}/lm_st.npy').sum(-1) > 0
    for i in range(3): a = np.load(f'{S}/lm_stop{i}.npy'); a = oidn(fillhole(a, ok).astype(np.float32)); L.append(a.mean(-1))
    a = np.stack(L, -1); print([float(np.percentile(a[ok][:, i], 99.8)) for i in range(3)]); m = float(np.percentile(a[ok].max(-1), 99.8)); Image.fromarray((np.clip(a / m, 0, 1) ** (1 / 3) * 255 + .5).astype('u1')[::-1]).save(f'{D}/t/lm_sto.webp', quality=92, method=5); q = json.load(open(f'{S}/lm.json')); q['sto'] = m; json.dump(q, open(f'{S}/lm.json', 'w'))
if 'rm' in W:
    os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'; import OpenEXR; Q = {}
    for f in sorted(glob.glob(f'{S}/m_*.exr')):
        k = os.path.basename(f)[2:-4]; e = OpenEXR.File(f).channels(); a = (e['RGB'].pixels if 'RGB' in e else e['RGBA'].pixels[..., :3] if 'RGBA' in e else np.stack([e[c].pixels for c in 'RGB'], -1)).astype('f4'); l = a.mean(-1); m = float(np.median(l)) * 5.5 + 1e-4; a = a / m; a = np.where(a > .6, .6 + .4 * (1 - np.exp(-(a - .6) / .4)), a); Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255 + .5).astype('u1')).save(f'{D}/t/rm_{k}.webp', quality=88, method=5); Q[k] = json.load(open(f'{S}/m_{k}.json')); print(k, round(m, 3))
    json.dump(Q, open(f'{S}/rm.json', 'w'))
if 'lm' in W:
    from dn import oidn; Q = {}
    for g in ('in', 'st'):
        for t in ('', 'd'):
            f = f'{S}/lm_{g}{t}.npy'
            if not os.path.exists(f): continue
            a = np.load(f); ok = a.sum(-1) > 0; a = fillhole(a, ok).astype(np.float32); a = oidn(a); m = float(np.percentile(a[ok].max(-1), 99.8)); im = (np.clip(a / m, 0, 1) ** (1 / 3) * 255 + .5).astype('u1'); Image.fromarray(im[::-1]).save(f'{D}/t/lm_{g}{t}.webp', quality=93, method=5); Q[g + t] = m
        a = np.load(f'{S}/mask_{g}.npy'); ok = np.load(f'{S}/lm_{g}.npy').sum(-1) > 0; a = fillhole(a.astype(np.float32), cv2.resize(ok.astype('u1'), a.shape[1::-1], interpolation=0) > 0); Image.fromarray(np.clip(a, 0, 255).astype('u1')[::-1]).save(f'{D}/t/mask_{g}.webp', quality=86, method=5)
    if os.path.exists(f'{S}/lm.json'): Q = {**json.load(open(f'{S}/lm.json')), **Q}   # sto（店の灯り）を けさない
    json.dump(Q, open(f'{S}/lm.json', 'w')); print('lm', Q)
def nr(n, r, R, out):   # 向き（赤緑）＋粗さ（青）
    g = lambda p: np.asarray(Image.open(p).convert('RGB').resize((R, R) if np.isscalar(R) else R, Image.LANCZOS)); a = g(n).copy() if n else None
    if a is None: a = np.full((*g(r).shape[:2], 3), 128, 'u1')
    a[..., 2] = g(r)[..., 0 if len(r) else 0] if r else 128; Image.fromarray(a).save(out, quality=88, method=5)
BIG = {'concrete_floor_worn_001', 'plastered_wall_02', 'long_white_tiles', 'dirty_tiles', 'plywood'}
if 'tex' in W:
    A = {**MJ, **IJ}; done = set(); T = {}; ONLY = os.environ.get('NEW', '').split(',') if os.environ.get('NEW') else None   # NEW=名前,… で その絵だけ
    if ONLY: A = {m: k for m, k in A.items() if k['ct'] in ONLY or k['tex'] in ONLY}; T = json.load(open(f'{S}/tex.json'))
    for m, k in A.items():
        if k['tex'] and k['tex'] not in done: t = k['tex']; done.add(t); p = f'{S}/tex/{t}/'; R = 2048 if t in BIG else 1024; Image.open(p + 'c_2k.jpg').convert('RGB').resize((R, R), Image.LANCZOS).save(f'{D}/t/{t}_c.webp', quality=86, method=5); nr(p + 'n_2k.jpg', p + 'r_2k.jpg', R, f'{D}/t/{t}_n.webp'); T[t] = 2
        c = k['ct']
        if c and c not in done:
            done.add(c); p = f'{S}/ct/{c}'; f = p + '.png' if os.path.exists(p + '.png') else p + '_c.png'
            if not os.path.exists(f): print('ない', c); continue
            im = Image.open(f); w, h = im.size; s = min(1, (4096 if c in ('ctop', 'cledge') else 1024) / max(w, h)); R = (max(1, round(w * s)), max(1, round(h * s))); im = im.convert('RGBA' if im.mode == 'RGBA' else 'RGB').resize(R, Image.LANCZOS); im.save(f'{D}/t/{c}_c.webp', quality=88, method=5); v = 1; n, r, e = [p + q if os.path.exists(p + q) else None for q in ('_n.png', '_r.png', '_e.png')]
            if n or r: nr(n, r, R, f'{D}/t/{c}_n.webp'); v |= 2
            if e: Image.open(e).convert('RGB').resize(R, Image.LANCZOS).save(f'{D}/t/{c}_e.webp', quality=86, method=5); v |= 4
            if n: v |= 8
            if r: v |= 16
            T[c] = v
    if os.path.exists(f'{S}/phm.json'):
        PM = {}
        for m, d in json.load(open(f'{S}/phm.json')).items():
            if not d.get('c'): continue
            q = ''.join(x if x.isalnum() else '_' for x in m); f = lambda x: x if x and os.path.exists(x) else None; c = f(d['c'])
            if not c: print('絵なし', m, d); continue
            im = Image.open(c).convert('RGB').resize((512, 512), Image.LANCZOS)
            im.save(f'{D}/t/ph_{q}_c.webp', quality=88, method=5); n, r = f(d['n']), f(d['r'])
            if n or r:
                a = np.asarray(Image.open(n).convert('RGB').resize((512, 512), Image.LANCZOS)).copy() if n else np.full((512, 512, 3), 128, 'u1'); a[..., 2] = np.asarray(Image.open(r).convert('RGB').resize((512, 512), Image.LANCZOS))[..., 1] if r else 128; Image.fromarray(a).save(f'{D}/t/ph_{q}_n.webp', quality=86, method=5)
            PM[m] = dict(t='ph_' + q, n=bool(n or r), me=bool(d['me']))
        json.dump(PM, open(f'{S}/pm.json', 'w')); print('写し取り', len(PM))
    json.dump(T, open(f'{S}/tex.json', 'w')); print('絵', len(T), sum(os.path.getsize(f) for f in glob.glob(D + '/t/*')) >> 20, 'MB')
if 'env' in W:   # 映りこみ（RGBE を そのまま PNG ではなく、3乗根の webp に）
    E = {}
    for f in sorted(glob.glob(f'{S}/env_*.hdr')): a = cv2.imread(f, -1)[..., ::-1]; m = float(np.percentile(a, 99.95)); n = os.path.basename(f)[4:-4]; E[n] = m; Image.fromarray((np.clip(a / m, 0, 1) ** (1 / 3) * 255 + .5).astype('u1')).save(f'{D}/t/env_{n}.webp', quality=92, method=5)
    json.dump(E, open(f'{S}/env.json', 'w')); print('env', E)
if 'ppl' in W:   # 客の 絵（同じ物は 1まい）
    TX = os.environ['MH'].rstrip('/') + '/textures/'; A = {}; done = {}
    for f in sorted(glob.glob(f'{S}/ppl/*.json')):
        w = os.path.basename(f)[:-5]; q = json.load(open(f)); A[w] = {}
        for m, k in q.items():
            r = dict(col=[round(c, 3) for c in k['col']])
            for a, t in (('t', k['tex']), ('n', k['nt'])):
                if not t or not os.path.exists(TX + t): continue
                b = 'p_' + t.rsplit('.', 1)[0].replace('-', '_') + ('' if a == 't' else '')
                if b not in done:
                    im = Image.open(TX + t); im = im.convert('RGBA') if im.mode == 'P' else im; al = m in ('hair', 'brow', 'lash') or m == 'eye'; im = im.convert('RGBA' if al and im.mode == 'RGBA' else 'RGB'); R = dict(skin=2048, cloth=1024, hair=1024).get(m, 512)
                    if t == 'outfit_female_casualsuit01.jpg':   # 胸の しるしを消し、無地の 編み物に
                        im = im.resize((1024, 1024), Image.LANCZOS); q_ = np.asarray(im).astype(float); q_[150:330, 725:900] = q_[150:330, 545:720]; l = q_ @ [.3, .5, .2]; hsv = cv2.cvtColor(q_.astype('u1'), cv2.COLOR_RGB2HSV); yy, xx = np.mgrid[0:1024, 0:1024]; sh = (yy < 425) | ((xx > 735) & (yy > 570) & (yy < 880)); og = sh & (hsv[..., 0] < 25) & (hsv[..., 1] > 90); og = cv2.dilate(og.astype('u1'), np.ones((5, 5))) > 0; l = np.where(og, 78, l); l = np.clip(l, 40, 120) / 85; q_ = np.where(sh[..., None], l[..., None] * np.array([168, 128, 82]), q_ * [.55, .56, .62]); im = Image.fromarray(np.clip(q_, 0, 255).astype('u1'))
                    if max(im.size) > R: im = im.resize((R, round(R * im.size[1] / im.size[0])), Image.LANCZOS)
                    if im.mode == 'RGBA': x = np.asarray(im).copy(); ok = x[..., 3] > 100; x[..., :3] = np.clip(fillhole(x[..., :3].astype(np.float32), ok) if x.shape[0] == x.shape[1] else x[..., :3], 0, 255); im = Image.fromarray(x)
                    im.save(f'{D}/t/{b}.webp', quality=88, method=5, exact=True); done[b] = 1
                r[a] = b
            A[w][m] = r
    json.dump(A, open(f'{S}/pp.json', 'w')); print('客', len(A), '絵', len(done))
if 'json' in W:
    r = lambda f: json.load(open(f'{S}/{f}.json')) if os.path.exists(f'{S}/{f}.json') else {}; keep = ('tex', 'ct', 'tint', 'ro', 'me', 'ns', 'dirt', 'dc', 'wear', 'wc', 'em', 'emc', 'alpha', 'coat', 'sss', 'thick'); DEF = dict(me=0, ns=1., wear=0, em=0, alpha=0, coat=0, sss=0, tex=None, ct=None)
    J = dict(mat={m: {a: v for a, v in k.items() if a in keep and DEF.get(a, '') != v} for m, k in {**MJ, **{'i_' + a: b for a, b in IJ.items()}}.items()}, light=[l for l in json.load(open(f'{S}/lights.json'))['light']], geo=r('geo'), lm=r('lm'), rm=r('rm'), tex=r('tex'), pm=r('pm'), env=r('env'), ppl=r('pp'), pan=json.load(open(f'{S}/lights.json'))['pan']); json.dump(J, open(f'{D}/world.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('json', os.path.getsize(f'{D}/world.json') >> 10, 'KB')
