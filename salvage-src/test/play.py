# 遊びの画面を こまを決めて進めて撮る： python play.py 出力 幅 高さ '手順の JS（配列）' [追加の?]  手順ごとに 1枚
import sys, time, json; from shot import *
out, w, h, js = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), json.loads(sys.argv[4]); q = sys.argv[5] if len(sys.argv) > 5 else 'q=mid'
T0 = time.time()
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&' + q, w, h, 'phone' in q); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000); print('load', round(time.time() - T0, 1), g.evaluate('__sv.err')); fs = []
    # adv(n): 絵は最後の1こまだけ描いて 計算を n こま進める
    g.evaluate('''()=>{ window.adv=(n,f)=>{ const V=__sv.V,r=V.render.bind(V); V.render=()=>{}; for(let i=0;i<n;i++){ f&&f(i); __sv.step(1/60); } delete V.render; V.cut=1; const N=window.NF||7; for(let i=0;i<N;i++) r(1/60); return true; } }''')
    for i, s in enumerate(js):
        t = time.time()
        try: r = g.evaluate('()=>{' + s + '}')
        except Exception as e: r = 'NG ' + str(e)[:600]
        f = f'{out}_{i}.png'; g.screenshot(path=f, timeout=80000); fs.append(f); print(i, r, round(time.time() - t, 1), flush=True)
    for e in list(dict.fromkeys(errs))[:8]: print('ERR', e)
    b.close()
from PIL import Image
A = [Image.open(f).convert('RGB') for f in fs]; I = Image.new('RGB', (w, h * len(A))); [I.paste(a, (0, h * i)) for i, a in enumerate(A)]; I.save(out + '.jpg', quality=88)
