# 画質「軽い」（スマホの 初めの設定）用に 半分の 絵を 作る： t/ → t2/ と 一覧 t2/list.json（名前→元の絵の しるし）。変わった物だけ。build.sh が 毎回 よぶ
import glob, hashlib, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D = sys.argv[1]; os.makedirs(D + '/t2', exist_ok=True); L = D + '/t2/list.json'; old = json.load(open(L)) if os.path.exists(L) else {}
def one(f):
    n = os.path.basename(f)[:-5]
    if n.startswith(('lm_', 'env_', 'rm_')): return   # 光の絵は そのまま
    im = Image.open(f); w, h = im.size
    if w <= 512: return
    k = hashlib.md5(open(f, 'rb').read()).hexdigest()[:10]; o = f'{D}/t2/{n}.webp'
    if old.get(n) != k or not os.path.exists(o):
        # 透ける絵は 色と 透け具合を 別々に 縮める（まぜると ふちの色が こわれる）
        Image.merge(im.mode, [c.resize((w // 2, h // 2), Image.LANCZOS) for c in im.split()]).save(o, quality=84, method=5, exact=True)
        if os.path.getsize(o) > os.path.getsize(f) * .85: os.remove(o); return
    return n, k
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as e: r = dict(sorted(x for x in e.map(one, sorted(glob.glob(D + '/t/*.webp'))) if x))
    for f in glob.glob(D + '/t2/*.webp'):
        if os.path.basename(f)[:-5] not in r: os.remove(f)
    if r != old: json.dump(r, open(L, 'w'), separators=(',', ':'))
