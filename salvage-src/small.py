# 軽い画質（512点）・中くらい（1024点）用に、先に 縮めた絵を tex/512・tex/1024 に 作る。絵を 作り直したら 必ず。python small.py
import glob, json, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../salvage'); L = {512: [], 1024: []}; n = 0; sz = {512: 0, 1024: 0, 0: 0}
for f in sorted(sum((glob.glob(d + 'tex/*.*') for d in ('', 's2/', 's3/', 's4/', 's5/', 's9/')), [])):
    im = Image.open(f); d, b = os.path.split(f); sz[0] += os.path.getsize(f)
    for m in L:
        if im.width <= m: sz[m] += os.path.getsize(f); continue
        o = f'{d}/{m}/{b}'; L[m].append(f); os.makedirs(f'{d}/{m}', exist_ok=True)
        if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f):
            k = dict(quality=92, subsampling=0, optimize=True) if b.endswith('jpg') else dict(quality=95, method=6) if b.endswith('webp') else {}
            im.resize((m, round(im.height * m / im.width)), Image.LANCZOS).save(o, **k); n += 1
        sz[m] += os.path.getsize(o)
open('src/small.js', 'w').write('// 自動で 作った一覧（salvage-src/small.py）：先に 縮めた絵が ある物\nexport const SMALL = ' + json.dumps({k: {f: 1 for f in v} for k, v in L.items()}, separators=(',', ':')) + ';\n')
print('作った', n, {k: f'{v / 1e6:.1f}MB' for k, v in sz.items()})
