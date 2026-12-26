# 練習場の 台帳：敵を よぶ・帰す・塗りを 消す・ポーズと 台帳から タイトルへ もどれるか：drill.py 出力の頭
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?q=low&manual=1', 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};localStorage.setItem('sv_hint','{\"fire\":1,\"tut\":1}');localStorage.setItem('sv_rec',JSON.stringify({best:{L5_0:80},clear:{L5_0:2},hz:44}));window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}"); g.reload(); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}")
    def go(): g.evaluate("()=>{document.querySelector('#ot').click()}"); g.wait_for_selector('#tr'); g.click('#tr'); g.wait_for_function("__sv.state==='play'&&__sv.sim.L.tgt", timeout=100000); g.evaluate("st(60)")
    back = lambda n: (g.wait_for_timeout(400), g.evaluate("st(30)"), ok(n, g.evaluate("__sv.state") == 'title' and bool(g.query_selector('#ui #go')), g.evaluate("[__sv.state,__sv.place,document.querySelector('#ui').innerText.slice(0,30)]")))
    go(); g.keyboard.press('Escape'); g.wait_for_timeout(300); g.evaluate("st(3)"); print('ポーズ', g.evaluate("__sv.state"))
    if not g.query_selector('#ui #d'): g.keyboard.press('Escape'); g.wait_for_timeout(300)
    print(g.evaluate("(()=>{const u=document.querySelector('#ui'),d=u.querySelector('#d');if(!d)return u.innerText;const r=d.getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [q.id,q.className,q.tagName,r.x,r.y]})()"), flush=True); g.evaluate("document.querySelector('#ui #d').click()"); back('ポーズから タイトルへ'); print(errs)
    go(); N = "__sv.sim.E.filter(e=>e.k!==16&&!e.dead).length"; g.keyboard.down('e'); g.wait_for_timeout(100); g.evaluate("st(3)"); g.keyboard.up('e'); g.wait_for_timeout(200); ok('Eで 台帳が 開く', bool(g.query_selector('.dri'))); g.screenshot(path=o + '_0.jpg', type='jpeg', timeout=90000)
    g.evaluate("document.querySelector('[data-c=\"4\"]').click()"); g.evaluate("st(30)"); ok('えらんだ敵（タテ）だけ 来る', g.evaluate("__sv.sim.E.filter(e=>e.k!==16).map(e=>e.k).join()") == '4', g.evaluate("__sv.state"))
    c = "(()=>{const T=__sv.sim.paint.T;let n=0;for(const v of T)if(v)n++;return n})()"; g.evaluate("()=>{const s=__sv.sim.P[__sv.sim.me];for(let i=0;i<9;i++)__sv.sim.ink(s.p.x+i-4,s.p.y,s.p.z,2,1)}"); a = g.evaluate(c); g.keyboard.press('r'); ok('Rで 塗りが 消える', a > 50 and g.evaluate(c) == 0, f'{a}→{g.evaluate(c)}')
    g.evaluate("st(20)"); g.keyboard.down('e'); g.wait_for_timeout(100); g.evaluate("st(3)"); g.keyboard.up('e'); g.evaluate("document.querySelector('#ce').click()"); g.evaluate("st(10)"); ok('敵を 帰す', g.evaluate(N) == 0)
    g.evaluate("st(20)"); g.keyboard.down('e'); g.wait_for_timeout(100); g.evaluate("st(3)"); g.keyboard.up('e'); g.evaluate("document.querySelector('.dri #d').click()"); back('台帳から タイトルへ')
    print(errs[:4]); b.close()
