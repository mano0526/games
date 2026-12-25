# Poly Haven（CC0）から 素材を 取る： python3 fetch.py 置き場
import json, os, sys, hashlib, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
out = sys.argv[1]; H = {'User-Agent': 'game-asset-fetch/1.0'}
def get(u): return U.urlopen(U.Request(u, headers=H), timeout=120).read()
def files(a):
    f = f'{out}/_{a}.json'
    if not os.path.exists(f): open(f, 'wb').write(get('https://api.polyhaven.com/files/' + a))
    return json.load(open(f))
jobs = []
def job(e, path):
    path = f'{out}/{path}'
    if not (os.path.exists(path) and os.path.getsize(path) == e['size']): jobs.append((e, path))
TEX = {'ground': 'brown_mud_leaves_01', 'bank': 'forest_leaves_03', 'rock': 'mossy_rock', 'rock2': 'rock_05', 'bark': 'pine_bark', 'fabric': 'denim_fabric_04', 'linen': 'cotton_jersey'}
MOD = {'fern_02': '2k', 'grass_medium_01': '2k', 'moss_01': '2k', 'rock_moss_set_01': '4k', 'rock_moss_set_02': '4k', 'shrub_01': '2k', 'shrub_04': '2k', 'fir_sapling_medium': '2k', 'tree_small_02': '2k', 'dead_tree_trunk': '2k', 'tree_stump_01': '2k', 'root_cluster_01': '2k', 'dry_branches_medium_01': '2k', 'nettle_plant': '2k', 'island_tree_02': '2k', 'bark_debris_01': '2k'}
HDR = {'sky': 'kloofendal_misty_morning_puresky'}
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True)
    with ThreadPoolExecutor(12) as ex: list(ex.map(files, [*TEX.values(), *MOD, *HDR.values()]))
    for k, a in TEX.items():
        d = files(a)
        for m, s in (('Diffuse', 'diff'), ('Rough', 'rough'), ('Displacement', 'disp'), ('AO', 'ao'), ('nor_gl', 'nor')):
            if m in d: job(d[m]['4k' if k not in ('fabric', 'linen') else '2k']['jpg'], f'{k}_{s}.jpg')
            else: print('no', a, m, list(d))
    for a, r in MOD.items():
        g = files(a)['gltf']; g = (g.get(r) or list(g.values())[0])['gltf']; job(g, f'{a}/{a}.gltf')
        for p, e in g.get('include', {}).items(): job(e, f'{a}/{p}')
    for k, a in HDR.items(): job(files(a)['hdri']['4k']['exr'], k + '.exr')
    print(len(jobs), 'files', sum(j[0]['size'] for j in jobs) >> 20, 'MB')
    def run(j):
        e, p = j; b = get(e['url']); ok = hashlib.md5(b).hexdigest() == e['md5']; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(b); return ok or p
    with ThreadPoolExecutor(12) as ex: r = list(ex.map(run, jobs))
    print('bad', [x for x in r if x is not True])
