# 地面などの スキャン画像を ゲーム用に まとめる： python3 ground.py 置き場 出力先
import sys, os, json, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
out, dst = sys.argv[1:3]; os.makedirs(out + '/g', exist_ok=True)
L = ['leafy_grass', 'forest_leaves_03', 'rock_face_03', 'coast_sand_01', 'snow_02', 'terrain_red_01', 'pine_bark', 'weathered_brown_planks', 'rocks_ground_09']  # 5＝赤い 噴石 8＝灰と 小石（火の島）
H = {'User-Agent': 'game-asset-fetch/1.0'}; get = lambda u: U.urlopen(U.Request(u, headers=H), timeout=90).read()
def one(a):
    d = json.loads(get('https://api.polyhaven.com/files/' + a))
    for m, s in (('Diffuse', 'd'), ('nor_gl', 'n'), ('Rough', 'r')):
        f = f'{out}/g/{a}_{s}.jpg'
        if not os.path.exists(f): open(f, 'wb').write(get(d[m]['2k']['jpg']['url']))
with ThreadPoolExecutor(8) as e: list(e.map(one, L))
N = 1024; A = Image.new('RGB', (N, N * len(L))); B = Image.new('RGB', (N, N * len(L)))
for i, a in enumerate(L):
    o = lambda s: Image.open(f'{out}/g/{a}_{s}.jpg').convert('RGB').resize((N, N), Image.LANCZOS)
    A.paste(o('d'), (0, i * N)); r, g, _ = o('n').split(); B.paste(Image.merge('RGB', (r, g, o('r').split()[0])), (0, i * N)); print(a, o('d').resize((1, 1), Image.BOX).getpixel((0, 0)))
A.save(dst + '/ground_d.webp', quality=76, method=6); B.save(dst + '/ground_n.webp', quality=74, method=6); print(os.path.getsize(dst + '/ground_d.webp') >> 10, os.path.getsize(dst + '/ground_n.webp') >> 10, 'KB')
