# 札（設定・したく）：にせの コントローラーで 右を 0.2秒 たおす＝1つだけ 動く、たおしたまま 2秒＝走りすぎない：tabs.py
import sys; from shot import *
ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.evaluate("()=>{localStorage.setItem('sv_hint','{\"fire\":1,\"tut\":1}')}"); g.reload(); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("()=>{const V=__sv.V;V.render=()=>{};window.PD={connected:true,id:'t',index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[PD];window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};st(5)}")
    cur = lambda: g.evaluate("(document.querySelector('.tb .s')||{}).textContent")
    for q, L in (('st', ['操作', '画面', '音', 'キー']), ('pr', ['だれで 出る', '道具', '場所', '難しさ'])):
        g.evaluate("q=>{__sv.title();document.querySelector('#'+q).click();st(3)}", q)
        for _ in range(8):
            if g.evaluate("!!document.querySelector('.tb .f')"): break
            g.evaluate("()=>{PD.axes[1]=-1;st(6);PD.axes[1]=0;st(6)}")
        g.evaluate("()=>{for(let i=0;i<4;i++){PD.axes[0]=-1;st(6);PD.axes[0]=0;st(6)}}"); w = [cur()]
        for _ in range(3): g.evaluate("()=>{PD.axes[0]=1;st(12);PD.axes[0]=0;st(8)}"); w.append(cur())
        ok('1回で 1つずつ', w == L, w)
        g.evaluate("()=>{for(let i=0;i<4;i++){PD.axes[0]=-1;st(6);PD.axes[0]=0;st(6)}PD.axes[0]=1;st(24);}"); ok('0.4秒 たおしたままでも 1つ', cur() == L[1], cur()); g.evaluate("()=>{PD.axes[0]=0;st(5)}")
    print(errs[:3]); b.close()
