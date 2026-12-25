# 部品の 寄せ集め → 1つの 体： python sculpt.py parts.json 出力の置き場 [名前…]
from lib import *
import sys, json, bmesh, os
from mathutils.kdtree import KDTree
def fuse_mesh(V, F, vox, smooth, tris):
    o = mesh_obj('f', V, F); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = smooth; apply_mods(o); n = len(o.data.polygons) * 2
    if n > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n; m.use_symmetry = False; apply_mods(o)
    m = o.modifiers.new('t', 'TRIANGULATE'); apply_mods(o); v, nn, _ = npmesh(o); f = np.empty(len(o.data.polygons) * 3, 'i'); o.data.polygons.foreach_get('vertices', f); D.objects.remove(o); return v, nn, f.reshape(-1, 3)
def pack(v, n, c, k, si, sw, f):
    s = float(np.abs(v).max()) or 1; q = lambda a, m, t: np.clip(np.round(a * m), -m if t[0] == 'i' else 0, m).astype(t).tobytes(); w = np.round(sw / sw.sum(1, keepdims=True) * 255).astype(int); w[:, 0] += 255 - w.sum(1)
    parts = [q(v / s, 32767, 'i2'), f.astype('u2').tobytes()]; parts[1] += b'\0' * (-(len(parts[0]) + len(parts[1])) % 4); parts += [q(n, 127, 'i1'), q(np.sqrt(np.clip(c, 0, 1)), 255, 'u1'), q(k, 255, 'u1'), si.astype('u1').tobytes(), w.clip(0, 255).astype('u1').tobytes()]; b = b''.join(parts); return b + b'\0' * (-len(b) % 4), dict(n=len(v), f=len(f), s=round(s, 5))
def natural(c, k, n):   # 絵の具の 色を 動物の 色へ：あざやかさを おさえ、まぶしい 白を なくし、背中を こく 腹を うすく
    e = (k[:, 1:2] > .5); l = c @ np.array([.3, .59, .11]); l = l[:, None]; mx = c.max(1, keepdims=True); s = (mx - c.min(1, keepdims=True)) / (mx + 1e-4); q = l + (c - l) * (1 - .3 * s); q = q * np.array([1.03, .98, .9]); q = q * (.62 / np.maximum(q.max(1, keepdims=True), .62)); q *= 1 - .22 * np.clip(n[:, 1:2], 0, 1) + .06 * np.clip(-n[:, 1:2], 0, 1); return np.where(e, c, np.clip(q, 0, 1))
def weld(v, n, c, k, si, f):  # 使っていない点を のぞく
    u, inv = np.unique(f.ravel(), return_inverse=True); return v[u], n[u], c[u], k[u], si[u], inv.reshape(-1, 3)
def model(name, M):
    P = np.array(M['pos']).reshape(-1, 3); N = np.array(M['nor']).reshape(-1, 3); C = np.array(M['col']).reshape(-1, 3); K = np.array([x or 0 for x in M['fr']], float).reshape(-1, 2); B = np.array(M['si']); I = np.array(M['idx']).reshape(-1, 3); size = float((P.max(0) - P.min(0)).max()); lum = C @ [.3, .6, .1]; fv, ff, src, rest, nb = [], [], [], [], 0
    for p in M['pr']:
        a, b = p['v']; i0, i1 = p['i']; s = p['s']; ink = lum[a:b].mean() < .02 or p.get('g'); mn, mx = min(s), max(s); ext = P[a:b].max(0) - P[a:b].min(0)
        ok = not ink and ((p['k'] == 's' and mn > .032 * min(size, 1.6) and mx > .07 * min(size, 1.6)) or (p['k'] == 'c' and s[0] > .036 * min(size, 1.6) and ext.max() > .1) or (p['k'] == 'tube' and p.get('r') and p['r'] > .035))
        if name in ('kinobou', 'saborou', 'danroton', 'hotabi') and p['k'] == 'c': ok = ok and s[0] > .05
        tri = I[i0 // 3:i1 // 3]
        if ok:
            q, tr = P[a:b], tri - a
            if p['k'] == 'tube': m = b - a; q = np.concatenate([q, q[:6].mean(0, keepdims=True), q[-7:-1].mean(0, keepdims=True)]); tr = np.concatenate([tr, [[m, i + 1, i] for i in range(6)], [[m + 1, m - 7 + i, m - 6 + i] for i in range(6)]])
            fv.append(q); ff.append(tr + nb); nb += len(q); src.append((a, b))
        else: rest.append(tri)
    furry = any(p.get('f') and p['k'] == 's' for p in M['pr'])
    for p in M['pr']:
        if furry and p['k'] in ('c', 'tube') and p['s'][0] > .04 and not (p['k'] == 'tube' and M['bones'][p['b']] == 'head'):   # 角と きばに 毛は はえない
            K[p['v'][0]:p['v'][1], 0] = 1
    outs = []; sig = .035 * size
    if fv:
        vox = size / 100; v, n, f = fuse_mesh(np.concatenate(fv), np.concatenate(ff), vox, 7, 4200 if size > 2.2 else 3000); ix = np.concatenate([np.arange(a, b) for a, b in src]); pt = P[ix]; # 面の 内がわに ある 点は 見ない
        kd = KDTree(len(pt)); [kd.insert(p, i) for i, p in enumerate(pt)]; kd.balance(); c = np.zeros((len(v), 3)); k = np.zeros((len(v), 2)); nbn = B.max() + 1; W = np.zeros((len(v), nbn))
        for i, p in enumerate(v):
            q = kd.find_n(p, 26); j = np.array([ix[h[1]] for h in q]); d = np.array([h[2] for h in q]); al = np.clip(N[j] @ n[i], .02, 1); w = np.exp(-((d - d[0]) / (sig * .45)) ** 2) * al; w /= w.sum(); c[i] = w @ C[j]; k[i, 0] = w @ K[j, 0]; w2 = np.exp(-((d - d[0]) / sig) ** 2); np.add.at(W[i], B[j], w2)
        # となりと ならして 関節を なめらかに
        E = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); dg = np.bincount(E.ravel(), minlength=len(v))[:, None]
        W /= W.sum(1, keepdims=True)
        for _ in range(5): A = np.zeros_like(W); np.add.at(A, E[:, 0], W[E[:, 1]]); np.add.at(A, E[:, 1], W[E[:, 0]]); W = W * .5 + A / dg * .5
        for _ in range(1): A = np.zeros_like(c); np.add.at(A, E[:, 0], c[E[:, 1]]); np.add.at(A, E[:, 1], c[E[:, 0]]); c = c * .6 + A / dg * .4
        nz = vnoise3(v / size, 7); v = v + n * ((nz[:, 0] * .6) * .014 * size)[:, None]; c *= (1 + vnoise3(v / size, 9)[:, 1:2] * .22); si = np.argsort(-W, 1)[:, :4]
        if si.shape[1] < 4: si = np.pad(si, ((0, 0), (0, 4 - si.shape[1])))
        sw = np.take_along_axis(W, np.minimum(si, nbn - 1), 1)
        if nbn < 4: sw[:, nbn:] = 0
        k[:, 0] = np.where(k[:, 0] > .4, 1, 0); outs.append((v, n, c, k, si, sw, f))
    if rest: v, n, c, k, si, f = weld(P, N, C, K, B, np.concatenate(rest)); s4 = np.zeros((len(v), 4), int); s4[:, 0] = si; w = np.zeros((len(v), 4)); w[:, 0] = 1; outs.append((v, n, c, k, s4, w, f))
    o, out = 0, [[] for _ in range(7)]
    for t in outs:
        for i in range(7): out[i].append(t[i] + (o if i == 6 else 0))
        o += len(t[0])
    v, n, c, k, si, sw, f = [np.concatenate(x) for x in out]; n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6); c = natural(c, k, n); print(name, 'fuse', len(src), '/', len(M['pr']), 'v', len(v), 'f', len(f)); return pack(v, n, c, k, si, sw, f)
if __name__ == '__main__':
    reset(); A = json.load(open(sys.argv[1])); head, blob_, off = {}, [], 0
    for k in (sys.argv[3:] or A): b, h = model(k, A[k]); h['o'] = off; head[k] = h; off += len(b); blob_.append(b)
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[2] + '/body.bin', 'wb').write(len(j).to_bytes(4, 'little') + j + b''.join(blob_)); print('KB', (len(j) + off) >> 10)
