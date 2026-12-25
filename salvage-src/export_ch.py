# 生き物の書き出し：python export_ch.py squid|lean|hump
import sys; sys.path.insert(0, '.'); from sdf import *; from export import geom, packgeo, sv; import cv2, json
def tex(k, R, r=2048):
    C = R['C'].astype('f4') * R['A'].astype('f4') ** .8; N = R['N'].astype('f4'); M = R['M'].astype('f4'); s = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055); b = lambda x: (np.clip(x, 0, 1) * 255 + .5).astype('u1')
    print(sv(b(s(C))[..., ::-1], f'tex/{k}_c.jpg', 90), sv(b(np.dstack([M[..., 0], N[..., 1], N[..., 0]])), f'tex/{k}_n.jpg', 90)); return M, R['A'].astype('f4')
for kind in sys.argv[1:]:
    R = dict(np.load(S + f'/work/{kind}.npz')); bpy.ops.wm.open_mainfile(filepath=S + f'/work/{kind}.blend'); o = bpy.data.objects[kind]; M, A_ = tex(kind, R); b = lambda x: (np.clip(x, 0, 1) * 255 + .5).astype('u1')
    if kind != 'squid':
        sv(cv2.resize(b(np.dstack([A_[..., 0], M[..., 2], M[..., 1]])), (min(1024, A_.shape[0]),) * 2, interpolation=cv2.INTER_AREA), f'tex/{kind}_m.jpg', 88)
        g = geom(o)[0]; p = g['pos']; from kinds import KS; q_ = KS.get(kind, {}); hs = q_.get('hs', 1.); z = (p[:, 2] - .45) / hs + .45; y = (p[:, 1] + .055) / hs - .055
        jaw = np.clip((z - .44) / .1, 0, 1) * np.clip((-.055 - .02 - y + (z - .5) * -.12) / .02, 0, 1); pec = np.clip((np.abs(p[:, 0]) - .085) / .16, 0, 1) * (np.abs(p[:, 2] - .28) < .16) * (p[:, 1] < .06) * (0 if q_.get('nopec') else 1); z = p[:, 2]; y = p[:, 1]; tail = np.clip((-.1 - z) / .75, 0, 1); g['x'] = np.stack([jaw, pec, tail, np.ones(len(z))], 1); g.pop('tint', 0); packgeo([g], f'../salvage/mdl/{kind}.bin'); continue
    sv(cv2.resize(b(np.dstack([M[..., 0] * 0, M[..., 2], M[..., 1]])), (1024, 1024), interpolation=cv2.INTER_AREA), 'tex/squid_m.jpg', 90)
    J = dict(hips=(0, .60, 0), spine=(0, .74, 0), chest=(0, .92, 0), head=(0, 1.10, .01), m1=(0, 1.30, -.02), m2=(0, 1.45, -.075), m3=(0, 1.60, -.16), shL=(.155, 1.02, 0), elL=(.315, .845, -.01), haL=(.465, .69, .03), hiL=(.082, .58, 0), knL=(.095, .33, .012), anL=(.105, .095, -.01))
    B = ['hips', 'spine', 'chest', 'head', 'm1', 'm2', 'm3', 'shL', 'elL', 'haL', 'hiL', 'knL', 'anL', 'shR', 'elR', 'haR', 'hiR', 'knR', 'anR']
    for k in list(J):
        if k[-1] == 'L': J[k[:-1] + 'R'] = (-J[k][0], *J[k][1:])
    json.dump(dict(J=J, B=B), open('../salvage/mdl/rig.json', 'w')); bi = {k: i for i, k in enumerate(B)}
    # 部分ごとの番号を 頂点グループから
    names = [q.name for q in o.vertex_groups]; pid = np.array([names.index(names[v.groups[0].group]) for v in o.data.vertices]); ex = np.zeros((len(pid), 4)); ex[:, 0] = pid / 8; g = geom(o, extra=ex)[0]; g.pop('tint', 0); part = np.round(g['x'][:, 0] * 8).astype(int); P = g['pos'].copy(); Nn = g['nor'].copy(); n = len(P); I = np.zeros((n, 4), int); Wt = np.zeros((n, 4)); X = np.zeros((n, 4)); X[:, 3] = 1
    seg = lambda p, a, b_: L(p - (np.array(a) + np.clip(((p - a) @ (np.array(b_) - a)) / ((np.array(b_) - a) @ (np.array(b_) - a)), 0, 1)[:, None] * (np.array(b_) - a)))
    def assign(m, T):  # T: {骨: 重み}
        k = list(T); w = np.stack([T[q] for q in k], 1); o_ = np.argsort(-w, 1)[:, :4]; w2 = np.take_along_axis(w, o_, 1); w2 /= w2.sum(1, keepdims=True) + 1e-9; ii = np.array([bi[q] for q in k])[o_]; I[m, :w2.shape[1]] = ii; Wt[m, :w2.shape[1]] = w2
    st = lambda x, a, b_: np.clip((x - a) / (b_ - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b_ - a), 0, 1))
    m = part == names.index('head'); p = P[m]; s = p[:, 1] * .93 - p[:, 2] * .36; ax = p[:, 1] - p[:, 2] * .55; t1 = st(ax, 1.27, 1.40); t2 = st(ax, 1.42, 1.60); t3 = st(ax, 1.60, 1.80); assign(m, {'head': 1 - t1, 'm1': t1 * (1 - t2), 'm2': t2 * (1 - t3), 'm3': t3 * t2}); X[m, 0] = np.clip((1.10 - p[:, 1]) / .2, 0, 1) * (p[:, 2] > .02); X[m, 1] = 1
    m = part == names.index('coat'); p = P[m]; sd = np.where(p[:, 0] > 0, 'L', 'R'); a = np.abs(p[:, 0]); q = np.c_[a, p[:, 1:]]; arm = st(a + (p[:, 1] - 1.0) * .25, .105, .215); el = st((q - J['shL']) @ (np.array(J['elL']) - J['shL']) / (((np.array(J['elL']) - J['shL']) ** 2).sum()), .75, 1.25); wr = st((q - J['elL']) @ (np.array(J['haL']) - J['elL']) / (((np.array(J['haL']) - J['elL']) ** 2).sum()), .85, 1.1) * .5; T = dict(hips=(1 - arm) * (1 - st(p[:, 1], .62, .74)), spine=(1 - arm) * st(p[:, 1], .62, .74) * (1 - st(p[:, 1], .80, .94)), chest=(1 - arm) * st(p[:, 1], .80, .94))
    for S_ in 'LR': k = sd == S_; T['sh' + S_] = arm * (1 - el) * k; T['el' + S_] = arm * el * (1 - wr) * k; T['ha' + S_] = arm * el * wr * k
    assign(m, T); X[m, 2] = .5
    m = part == names.index('pants'); p = P[m]; T = {}; hp = st(p[:, 1], .50, .62); kn = 1 - st(p[:, 1], .27, .39); T['hips'] = hp
    for S_, g_ in (('L', 1), ('R', -1)): k = st(p[:, 0] * g_, -.018, .018); T['hi' + S_] = (1 - hp) * (1 - kn) * k; T['kn' + S_] = (1 - hp) * kn * k
    assign(m, T); X[m, 2] = .5
    # 手・長ぐつ：左を作り、右は鏡うつし
    idx = g['idx'].reshape(-1, 3); out = {k: [g[k]] for k in ('uv',)}; Ps = [P]; Ns = [Nn]; Is = [I]; Ws = [Wt]; Xs = [X]; F = [idx[~np.isin(part[idx[:, 0]], [names.index('hand'), names.index('boot')])]]; off = n
    fd = np.array(J['haL']) - J['elL']; fd = fd / np.linalg.norm(fd); yy = -fd; zz = np.array([0, 0, 1.]) - yy * yy[2]; zz /= np.linalg.norm(zz); xx = np.cross(yy, zz); Rh = np.stack([xx, yy, zz], 1)
    for nm, bone in (('hand', 'ha'), ('boot', 'an')):
        f = idx[part[idx[:, 0]] == names.index(nm)]; u, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 3); p = P[u]; nn = Nn[u]
        if nm == 'hand': p = p @ Rh.T + J['haL'] + fd * .012; nn = nn @ Rh.T
        for S_ in 'LR':
            sg = 1 if S_ == 'L' else -1; Ps.append(p * [sg, 1, 1]); Ns.append(nn * [sg, 1, 1]); out['uv'].append(g['uv'][u]); i = np.zeros((len(u), 4), int); i[:, 0] = bi[bone + S_]; w = np.zeros((len(u), 4)); w[:, 0] = 1
            if nm == 'boot': t = st(p[:, 1], .13, .20); i[:, 1] = bi['kn' + S_]; w[:, 0] = 1 - t; w[:, 1] = t
            Is.append(i); Ws.append(w); x_ = np.zeros((len(u), 4)); x_[:, 3] = 1; Xs.append(x_); F.append((f if sg > 0 else f[:, ::-1]) + off); off += len(u)
    G = dict(name='squid', mat='squid', pos=np.concatenate(Ps), nor=np.concatenate(Ns), uv=np.concatenate(out['uv']), x=np.concatenate(Xs), idx=np.concatenate(F).ravel(), tint=np.concatenate(Is) / 255., lit=np.concatenate(Ws))  # tint=骨の番号、lit=重み
    packgeo([G], '../salvage/mdl/squid.bin')
