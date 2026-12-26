# ふつうと ランダムの 切りかえ：もどすと 前と 同じ・ランダムは 道具も 必殺も 見えない・自分の えらびを 使わない：rtog.py
import sys; from shot import *
ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.evaluate("()=>{localStorage.setItem('sv_hint','{\"fire\":1,\"tut\":1}');localStorage.setItem('sv_rec',JSON.stringify({best:{L5_0:80},clear:{L5_0:2},hz:44}))}"); g.reload(); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("()=>{const V=__sv.V;V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.PICK.cw=[-1,0,-1,-1];__sv.PICK.ss=[3,-1,-1,-1];__sv.title();document.querySelector('#go').click()}")
    T=lambda: g.evaluate("[...document.querySelectorAll('.bf .hcs')].filter(e=>!e.hidden).map(e=>e.innerText).join('|').replace(/\\s+/g,' ')"); a=T(); print(a[:120])
    for i in range(3):
        g.evaluate("document.querySelector('[data-m=\"1\"]').click()"); r=T(); sd=g.evaluate("__sv.PICK.sd"); 
        if i==0: s1=sd; ok('ランダムでは 道具も 必殺も 見えない', r=='', r); g.screenshot(path='/tmp/rtog.jpg', type='jpeg', timeout=90000)
        ok('ランダムも 同じ くじの まま', sd==s1); g.evaluate("document.querySelector('[data-m=\"0\"]').click()"); ok('ふつうに もどすと 前と 同じ', T()==a)
    g.evaluate("document.querySelector('[data-m=\"1\"]').click();document.querySelector('#a').click()"); g.evaluate("st(30)"); ok('ランダムは 3回とも くじ・自分の えらびは 使わない', g.evaluate("(()=>{const o=__sv.sim.o;return !o.hw&&!o.hs&&o.sd%2===0})()"), g.evaluate("(()=>{const S=__sv.sim,r=[];for(let w=0;w<3;w++){S.wave=w;S.swapW();r.push(S.P.map(s=>s.w).join())}return r})()"))
    print(errs[:3]); b.close()
