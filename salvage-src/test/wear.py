# 豪華な きがえを、きがえの 画面で 近くから：wear.py 出力の頭 '[[上着,かぶりもの,かざり,向き],…]' [場所] [はば 高さ]
import sys, json, glob, os; from shot import *
o, L = sys.argv[1], json.loads(sys.argv[2]); st = sys.argv[3] if len(sys.argv) > 3 else '0'; W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1280, 720); [os.remove(f) for f in glob.glob(f'{o}_[0-9]*.jpg')]
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=mid&st={st}', W, H); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("()=>{const V=__sv.V;window.L_=0;window.R0=V.render.bind(V);V.render=()=>{};for(let i=0;i<5;i++)__sv.step(1/60);document.querySelector('#pr').click()}"); g.wait_for_timeout(300); g.evaluate("document.querySelector('#wr').click()"); g.wait_for_timeout(300)
    for i, (k, h, a, y) in enumerate(L):
        g.evaluate("([k,h,a,y])=>{const q=s=>document.querySelector(s).click();q('#k'+k);q('#h'+h);q('#n'+a);q('#wt'+(L_++%3));const S=__sv.sim,p=S.P[__sv.PICK.c];for(let i=0;i<50;i++){p.yaw=y;__sv.step(1/60)}for(let j=0;j<3;j++){p.yaw=y;__sv.step(1/120);R0(1/60)}}", [k, h, a, y]); g.screenshot(path=f'{o}_{i}.jpg', type='jpeg', quality=90, timeout=90000); print(i, flush=True)
    print(errs[:3], g.evaluate("()=>[...document.querySelectorAll('.dr .o,#a')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>innerHeight||r.right>innerWidth||e.scrollWidth>e.clientWidth+1}).map(e=>e.textContent)")); b.close()
