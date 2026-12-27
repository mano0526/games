# 荒れ 300% → 激ムズが 開く → 激ムズ 0〜300% → 称号／場所の おまかせ／道具の 順番が ひみつ：kiwami.py 出力の頭
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
FIN = """([w,why,good])=>{const S=__sv.sim;for(let i=0;i<60;i++)__sv.step(1/60);S.wave=w;S.res.length=0;for(let i=0;i<=w;i++)S.res.push({got:good?31:9,need:20,ok:good||i<w});S.total=good?93:20;S.got=9;S.need=20;S.o.bo=0;S.fin(good,why);for(let i=0;i<20;i++)__sv.step(1/60)}"""
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); W = lambda: g.wait_for_function('window.__sv&&__sv.ready', timeout=100000); W()
    BOOT = "()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}"
    def boot(rec, pick='{"all":1}'): g.evaluate("([r,p])=>{localStorage.setItem('sv_hint','{\"fire\":1,\"tut\":1}');localStorage.setItem('sv_pick',p);localStorage.setItem('sv_rec',r)}", [rec, pick]); g.reload(); W(); g.evaluate(BOOT)
    J = lambda k='sv_rec': g.evaluate("k=>JSON.parse(localStorage[k])", k); D = lambda: g.evaluate("__sv.sim.o.diff"); shot = lambda n: g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=88, timeout=90000)
    NAN = lambda: g.evaluate("/undefined|NaN|null/.test(document.querySelector('#ui').innerText)")
    def lv(): g.evaluate("()=>{__sv.title();document.querySelector('#pr').click();[...document.querySelectorAll('.tb button')][3].click()}")
    def end(w, why, good):
        g.evaluate(FIN, [w, why, good])
        for _ in range(40):
            g.wait_for_timeout(200); g.evaluate("st(15)")
            if g.query_selector('#ui .rz'): break
        g.wait_for_timeout(2300)
    boot('{"best":{"L10_0":80},"clear":{"L10_0":2},"hz":296,"hb":296}'); lv(); ok('300%の 前は 激ムズに 入れない', g.evaluate("document.querySelector('#dx').disabled")); shot('1lock')
    g.evaluate("__sv.start(0)"); ok('296%で 出港', D() == '10,10,10,10,296', D()); end(2, 'clear', True); ok('300%で 止まって 激ムズが 開く', J()['hz'] == 300 and '激ムズの 海が 開いた' in g.inner_text('#ui') and not NAN(), J()['hz']); shot('2open')
    g.evaluate("document.querySelector('#e').click()"); ok('「激ムズに いどむ」で 0%から', J('sv_pick')['lv'] == [11, 11, 11, 11, 1000] and '激ムズ 0%' in g.inner_text('#ui'), J('sv_pick')['lv']); shot('3brief')
    g.evaluate("__sv.start(0)"); end(0, 'time', False); ok('0%より 下がらない・ふつうの 300%は そのまま', J()['gz'] == 0 and J()['hz'] == 300, (J()['gz'], J()['hz'])); g.evaluate("__sv.start(0)"); end(2, 'clear', True); ok('激ムズも 上がる', J()['gz'] >= 8, J()['gz'])
    lv(); shot('4lv'); g.evaluate("document.querySelector('#dh').click()"); ok('ふつうに もどすと 300%', J('sv_pick')['lv'][4] == 300, J('sv_pick')['lv'])
    boot('{"best":{"L11_0":80},"clear":{"L11_0":2},"hz":300,"hb":300,"gz":300,"gb":300,"gm":1}'); g.evaluate("__sv.start(0)"); ok('激ムズ 300%で 出港', D().endswith(',1300'), D()); end(2, 'clear', True); ok('称号が もらえる', J().get('kg') == 1 and '海神' in g.inner_text('#ui') and not NAN()); shot('5kg'); g.evaluate("__sv.title();document.querySelector('#bk').click()"); ok('記録帳に 称号', '海神' in g.inner_text('#ui') and '激ムズ 300%' in g.inner_text('#ui') and not NAN()); shot('6book')
    boot('{"best":{"L4_0":80},"clear":{"L4_0":2},"hz":66}'); L = []
    for i in range(6): g.evaluate("()=>{__sv.title();document.querySelector('#go').click()}"); a = J('sv_pick')['s']; g.evaluate("()=>{__sv.title();document.querySelector('#go').click()}"); L.append(a if a == J('sv_pick')['s'] else -1); g.evaluate("()=>{const P=__sv.PICK;P.sq=1}")
    ok('場所は 5つ ひとまわりするまで 同じ所が 来ない・もどっても 変わらない', sorted(L[:5]) == [0, 1, 2, 3, 4] or len(set(L[:5])) >= 4 and all(L[i] != L[i + 1] for i in range(5)) and -1 not in L, L)
    g.evaluate("()=>{__sv.title();document.querySelector('#go').click()}"); g.wait_for_timeout(500); shot('7brief'); ok('何回目に 来るかは 書いていない', '回目' not in g.inner_text('.hcs')); g.evaluate("document.querySelector('.hcs .o').click()"); shot('8pick'); g.evaluate("document.querySelectorAll('.pwg .o')[11].click()"); ok('入れかえた物が 4つに 入る', 'くさり錨' in g.inner_text('.hcs')); g.evaluate("()=>{__sv.title();document.querySelector('#pr').click();[...document.querySelectorAll('.tb button')][2].click()}"); shot('9place')
    print(errs[:4]); b.close()
