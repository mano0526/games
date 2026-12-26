# 荒れ ◯%は 1人と みんなで べつべつ：hz2.py 出力の頭（同じブラウザの2ページ）
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
FIN = "([w,good])=>{const S=__sv.sim;st(30);S.wave=w;S.res.length=0;for(let i=0;i<=w;i++)S.res.push({got:good?21:9,need:20,ok:good||i<w});S.total=good?63:20;S.fin(good,good?'clear':'time');st(20)}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=ARGS); errs = []; W = lambda q: q.wait_for_function('window.__sv&&__sv.ready', timeout=110000)
    def pg(rec, pick): # 2人は べつの 記録（合図だけ 同じ所で 交わす）
        q = cx.new_page(); q.on('pageerror', lambda e: errs.append(str(e))); q.add_init_script("(()=>{const m=JSON.parse(sessionStorage.__m||'null')||{sv_hint:'{\"fire\":1,\"tut\":1}',sv_rec:%s,sv_pick:%s},g=Storage.prototype.getItem,s=Storage.prototype.setItem;Storage.prototype.getItem=function(k){return this===localStorage&&k.startsWith('sv_')?(m[k]??null):g.call(this,k)};Storage.prototype.setItem=function(k,v){if(this===localStorage&&k.startsWith('sv_')){m[k]=String(v);s.call(sessionStorage,'__m',JSON.stringify(m))}else s.call(this,k,v)};window.J=k=>JSON.parse(m[k])})()" % (json.dumps(json.dumps(rec)), json.dumps(json.dumps(pick)))); q.goto(f'http://127.0.0.1:{srv.server_port}/salvage.html?manual=1&q=low&np=local'); return q
    import json; cx = b.new_context(viewport=dict(width=1280, height=720)); R = lambda h: dict(best={'L5_0': 80}, clear={'L5_0': 2}, hz=h, hb=h); K = lambda h: dict(lv=[5, 5, 5, 5, h], hm=1, all=1)
    g, h = pg(R(100), K(100)), pg(R(30), K(30))
    for q in (g, h): W(q); q.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.title();st(3)}")
    N = lambda q: q.evaluate("(r=>[r.hz,r.mh&&r.mh.hz,r.ws|0,r.mh&&r.mh.ws|0,r.mh&&r.mh.ls|0])(J('sv_rec'))"); shot = lambda q, n: q.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=88, timeout=90000)
    def end(q, w, good):
        q.evaluate(FIN, [w, good])
        for _ in range(60):
            q.wait_for_timeout(150); q.evaluate("st(12)")
            if q.query_selector('#ui .rz'): break
        q.wait_for_timeout(500)
    def go(q, n): q.click('#nt'); q.fill('#nn', n)
    go(g, 'ぬし'); g.click('#mk1'); g.wait_for_selector('#rmv'); code = g.inner_text('.cdx'); go(h, 'とも'); h.fill('#cd', code); h.click('#jn'); h.wait_for_selector('#rmv'); h.wait_for_timeout(500)
    ok('はじめての 部屋は 1人の数字から', '100%' in g.inner_text('#lvb') and 'みんなの' in g.inner_text('#lvb'), g.inner_text('#lvb')); shot(g, '0')
    g.click('#go')
    for q in (g, h): q.wait_for_function("__sv.sim.o.seats", timeout=60000)
    ok('部屋の 100%で はじまる', g.evaluate("__sv.sim.o.diff")[-3:] == '100', g.evaluate("__sv.sim.o.diff"))
    end(h, 0, False); ok('ずっと 荒れた 部屋で 失敗しても 友だちは 下がらない', N(h)[:2] in ([30, 30], [30, None]), N(h))
    end(g, 2, True); ok('みんなの 数字だけ 上がる', N(g) == [100, 108, 0, 1, 0], N(g)); shot(g, '1')
    g.evaluate("()=>{__sv.quit&&__sv.quit()}"); g.reload(); W(g); g.evaluate("()=>{const V=__sv.V;V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.title();st(3);__sv.start(0);st(5)}")
    ok('1人は 100%の まま', g.evaluate("__sv.sim.o.diff")[-3:] == '100', g.evaluate("__sv.sim.o.diff")); end(g, 0, False); ok('1人の 失敗は みんなの 数字に ひびかない', N(g)[:2] == [85, 108], N(g))
    g.evaluate("()=>{__sv.title();st(3)}"); go(g, 'ぬし'); g.click('#mk1'); g.wait_for_selector('#rmv'); ok('つぎの 部屋は 108%から', '108%' in g.inner_text('#lvb'), g.inner_text('#lvb')); print(errs[:4]); b.close()
