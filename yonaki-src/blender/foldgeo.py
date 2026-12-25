# すわった形を 客の glb へ 足す（fold.py の あと）。 S=… python foldgeo.py 名前
# 重なった布（上着と シャツ）が 別々に 動くと 突きぬけるので、近くの 布は まとめて 動かし、体の 内がわへは 沈めない
import bpy, sys, os, numpy as np; from scipy.spatial import cKDTree
S = os.environ['S']; who = sys.argv[1]; d = np.load(f'{S}/fold/{who}_d.npy').astype(float)
bpy.ops.wm.open_mainfile(filepath=f'{S}/ppl/{who}.blend'); o = bpy.data.objects['cloth']; me = o.data; K = o.shape_key_clear() if me.shape_keys else 0
n = len(me.vertices); X = np.zeros(n * 3); me.vertices.foreach_get('co', X); X = X.reshape(-1, 3); N = np.zeros(n * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3)
sk = bpy.data.objects['skin'].data; Y = np.zeros(len(sk.vertices) * 3); sk.vertices.foreach_get('co', Y); Y = Y.reshape(-1, 3); T = cKDTree(X)
r = .030; D = np.zeros_like(d); M = np.zeros_like(d)
for i, L in enumerate(T.query_ball_point(X, r * 2)): w = np.exp(-((X[L] - X[i]) ** 2).sum(1) / (2 * (r * .5) ** 2)); D[i] = (d[L] * w[:, None]).sum(0) / w.sum(); q = N[L] * w[:, None]; q = q[(N[L] @ N[i]) > -.2].sum(0); M[i] = q / (np.linalg.norm(q) + 1e-9)
k = (D * M).sum(1); D -= np.minimum(k, 0)[:, None] * M; dn = cKDTree(Y).query(X)[0]; top = X[:, 2] > np.percentile(X[:, 2], 99.5) - .10; f = np.where(top, np.clip((dn - .010) / .03, .15, 1), 1); D *= f[:, None]   # えり元は 動かしすぎない
o.shape_key_add(name='Basis'); s = o.shape_key_add(name='sit', from_mix=False); s.value = 0; s.data.foreach_set('co', (X + D).astype(np.float32).ravel()); print(who, 'mm', np.percentile(np.linalg.norm(D, axis=1) * 1000, [50, 90, 99]).round(1))
for m in bpy.data.materials: m.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=f'{S}/ppl/{who}.glb', export_format='GLB', export_yup=True, export_morph=True, export_morph_normal=False, export_skins=True, export_apply=False, export_animations=False, export_normals=True)
