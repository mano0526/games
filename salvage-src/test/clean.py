# 練習の画面が すっきりしているか：ためし撃ち（持ちかえた時・3秒後）・倒し方・はじめての仕事：clean.py 出力の頭
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};localStorage.setItem('sv_hint','{\"fire\":1}');__sv.PICK.all=1;window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}")
    def shot(n): g.evaluate("()=>{for(let i=0;i<3;i++){st(1);R0(1/60)}}"); g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=88, timeout=90000)
    vis = lambda: g.evaluate("()=>[...document.querySelectorAll('#trl button')].filter(b=>!b.hidden&&+getComputedStyle(b).opacity>.5&&!b.parentNode.hidden).map(b=>b.innerText)")
    go = lambda i: (g.evaluate("i=>{__sv.title();document.querySelector('#ot').click();document.querySelector('#'+i).click()}", i), g.wait_for_timeout(300))
    go('tr'); g.wait_for_function("__sv.state==='play'", timeout=100000); g.evaluate("st(30)"); g.wait_for_timeout(3500); g.evaluate("st(3)"); g.mouse.move(640, 300); g.mouse.wheel(0, 100); g.evaluate("st(3)"); g.wait_for_timeout(400); shot('0'); print('持ちかえた時', vis()); g.wait_for_timeout(3000); g.evaluate("st(420)"); g.wait_for_timeout(400); shot('1'); print('3秒後', vis())
    go('les1'); g.evaluate("()=>document.querySelector('#l1').click()"); g.wait_for_function("__sv.state==='play'", timeout=100000); g.evaluate("st(260)"); shot('2'); print('倒し方', vis()); w = g.evaluate("__sv.sim.P[__sv.sim.me].w"); g.mouse.wheel(0, 100); g.evaluate("st(3)"); print('倒し方でも 持ちかえは できる', w, g.evaluate("__sv.sim.P[__sv.sim.me].w"))
    g.evaluate('__sv.title()'); go('tu'); g.wait_for_function("__sv.sim.o.les===99&&__sv.state==='play'", timeout=60000); g.evaluate("st(200)"); shot('3'); print('はじめて', vis()); print(errs[:4]); b.close()
