# 画面を撮る：python shot.py 出力 ページ 幅 高さ "[x,y,z,tx,ty,tz,fov]" ...
import sys, time, json, threading, http.server, functools, os
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
ROOT = '/home/user/games'; srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']
def open_page(p, page, w, h, ph=False):
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=ARGS); g = b.new_page(viewport=dict(width=w, height=h), **(dict(has_touch=True, is_mobile=True) if ph else {})); errs = []; g.on('console', lambda m: errs.append(m.text[:1500]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None); g.on('pageerror', lambda e: errs.append('PE ' + str(e)[:800])); g.goto(f'http://127.0.0.1:{srv.server_port}/{page}'); return b, g, errs
if __name__ == '__main__':
    out, page, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); t = time.time()
    with sync_playwright() as p:
        b, g, errs = open_page(p, page, w, h); g.wait_for_function('window.ok||window.err', timeout=90000); print('load', round(time.time() - t, 1), g.evaluate('window.err')); fs = []
        if not g.evaluate('window.err'):
            for i, a in enumerate(sys.argv[5:]): t = time.time(); r = g.evaluate(f'(()=>{{const r=shot({a});return [r.calls,r.triangles]}})()'); f = f'{out}_{i}.png'; g.screenshot(path=f); fs.append(f); print(r, round(time.time() - t, 1))
        for e in list(dict.fromkeys(errs))[:6]: print('ERR', e)
        b.close()
    if fs:
        from PIL import Image
        A = [Image.open(f).convert('RGB') for f in fs]; I = Image.new('RGB', (w, h * len(A))); [I.paste(a, (0, h * i)) for i, a in enumerate(A)]; I.save(out + '.jpg', quality=88)
