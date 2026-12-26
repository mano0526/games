# 荒れ ◯%：成功で 上がる・失敗で 少し 下がる・自分で えらぶと 動かない・前の記録の 引きつぎ：hz.py 出力の頭
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
FIN = """([w,why,good])=>{const S=__sv.sim;for(let i=0;i<60;i++)__sv.step(1/60);S.wave=w;S.res.length=0;for(let i=0;i<=w;i++)S.res.push({got:good?31:9,need:20,ok:good||i<w});S.total=good?93:20;S.got=9;S.need=20;S.fin(good,why);for(let i=0;i<20;i++)__sv.step(1/60)}"""
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); W = lambda: g.wait_for_function('window.__sv&&__sv.ready', timeout=100000); W()
    g.evaluate("()=>{localStorage.setItem('sv_hint','{\"fire\":1,\"tut\":1}');localStorage.setItem('sv_pick',JSON.stringify({lv:[5,5,5,5],all:1}));localStorage.setItem('sv_rec',JSON.stringify({best:{L5_0:80},clear:{L5_0:2}}))}"); g.reload(); W()
    J = lambda k='sv_rec': g.evaluate("k=>JSON.parse(localStorage[k])", k); D = lambda: g.evaluate("__sv.sim.o.diff")
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}")
    def shot(n): g.evaluate("()=>{for(let i=0;i<3;i++){st(1);R0(1/60)}}"); g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=88, timeout=90000)
    g.evaluate("()=>{__sv.title();st(5)}"); shot('0'); ok('前の 5段は 88%から', '88%' in g.inner_text('#ui'))
    g.evaluate("()=>{document.querySelector('#pr').click();[...document.querySelectorAll('.tb button')][3].click()}"); shot('1')
    def end(w, why, good):
        g.evaluate(FIN, [w, why, good])
        for _ in range(40):
            g.wait_for_timeout(200); g.evaluate("st(15)")
            if g.query_selector('#ui .rz'): break
        g.wait_for_timeout(2300)
    g.evaluate("__sv.start(0)"); ok('88%で 出港', D().endswith(',88'), D()); end(2, 'clear', True); ok('成功で 上がる', J()['hz'] == 98, J()['hz']); shot('2')
    g.evaluate("__sv.start(0)"); ok('つぎは 98%', D().endswith(',98'), D()); end(0, 'time', False); ok('1回目の 失敗は −15', J()['hz'] == 83, J()['hz']); shot('3'); g.evaluate("()=>document.querySelector('#e').click()"); ok('おだやかに して 出港の 用意へ', J()['hz'] == 61, (J()['hz'], D())); g.evaluate("__sv.start(0)"); end(0, 'time', False); ok('1回目から やり直して 続けて 失敗は −18', J()['hz'] == 43, J()['hz'])
    g.evaluate("()=>{__sv.title();document.querySelector('#pr').click();[...document.querySelectorAll('.tb button')][3].click();document.querySelector('#df').click();document.querySelector('#d2').click()}"); z0 = J()['hz']; g.evaluate("__sv.start(0)"); ok('自分で えらべる', D() == '3,3,3,3', D()); end(2, 'clear', True); ok('自由で こえても 荒れ%は 動かない', J()['hz'] == z0 and not g.query_selector('#hzn'), J()['hz'])
    g.evaluate("()=>{__sv.title();document.querySelector('#pr').click();[...document.querySelectorAll('.tb button')][3].click();document.querySelector('#dh').click()}"); ok('数字に もどせる', J('sv_pick')['lv'] == [3, 3, 3, 3, 44] or J('sv_pick')['lv'][4] == z0, J('sv_pick')['lv']); print(errs[:4]); b.close()
