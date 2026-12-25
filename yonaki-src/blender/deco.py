# 店に 自由に 置ける 飾り：Poly Haven（CC0）の 写し取りモデルを 軽くして yonaki/d/ へ
# python deco.py モデル置き場 出力先 nodeの置き場     置き場は 名前/名前.gltf（1k）
import sys, json, os, subprocess, numpy as np
from PIL import Image
S, D, N = sys.argv[1:4]; os.makedirs(f'{D}/d', exist_ok=True)
MAXT = {'potted_plant_01': 26000, 'pachira_aquatica_01': 26000, 'horse_statue_01': 7000}; PM, SZ = {}, {}
for n in 'concrete_cat_statue potted_plant_01 pachira_aquatica_01 wine_barrel_01 vintage_grandfather_clock_01 katana_stand_01 boombox vintage_oil_lamp ceramic_vase_01 horse_statue_01 carved_wooden_elephant rubber_duck_toy dartboard lifebuoy vintage_telephone_wall_clock wooden_bookshelf_worn'.split():
    p = f'{S}/{n}'; G = json.load(open(f'{p}/{n}.gltf')); img = lambda t: f"{p}/{G['images'][G['textures'][t['index']]['source']]['uri']}" if t else None
    tri = sum(G['accessors'][q['indices']]['count'] // 3 for m in G['meshes'] for q in m['primitives'])
    for i, m in enumerate(G.get('materials', [])):
        b = m.get('pbrMetallicRoughness', {}); c, no, r = img(b.get('baseColorTexture')), img(m.get('normalTexture')), img(b.get('metallicRoughnessTexture')); k = f'{n}_{i}'; R = 1024 if n in ('vintage_grandfather_clock_01', 'wooden_bookshelf_worn', 'boombox', 'concrete_cat_statue') else 640
        rs = lambda f: Image.open(f).convert('RGB').resize((R, R), Image.LANCZOS)
        if c: rs(c).save(f'{D}/t/d_{k}_c.webp', quality=86, method=5)
        a = np.asarray(rs(no)).copy() if no else np.full((R, R, 3), 128, 'u1'); q = np.asarray(rs(r)) if r else None; a[..., 2] = q[..., 1] if r else 128; Image.fromarray(a).save(f'{D}/t/d_{k}_n.webp', quality=84, method=5)
        PM['deco_' + k] = dict(t='d_' + k, n=True, me=False, **({'skip': 1} if m.get('alphaMode') == 'BLEND' else {})); print(n, i, m.get('alphaMode'), 'me', q[..., 2].mean() / 255 if r else 0, 'tr', m.get('extensions', {}).keys(), c and os.path.basename(c)); G['materials'][i] = dict(name='deco_' + k, doubleSided=True)
    for k in ('images', 'textures', 'samplers', 'extensionsUsed', 'extensionsRequired'): G.pop(k, None)
    json.dump(G, open(f'{p}/_.gltf', 'w')); t = MAXT.get(n, 9000); run = lambda *a: subprocess.run(['npx', 'gltf-transform', *a], cwd=N, check=True, capture_output=True); run('weld', f'{p}/_.gltf', f'{p}/a.glb')
    if tri > t: run('simplify', f'{p}/a.glb', f'{p}/b.glb', '--ratio', str(t / tri), '--error', '.004')
    else: os.replace(f'{p}/a.glb', f'{p}/b.glb')
    run('meshopt', f'{p}/b.glb', f'{D}/d/{n}.glb', '--level', 'medium', '--quantize-texcoord', '14')
json.dump(PM, open(f'{D}/d/deco.json', 'w')); print(sum(os.path.getsize(f'{D}/d/{f}') for f in os.listdir(f'{D}/d')) >> 10, 'KB 形')
