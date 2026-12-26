# 成功の画面を 撮る：winv.py 出力の頭 場所(0〜4) 納めた数 [はば 高さ]
import sys; from shot import *
o,st,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); W,H=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (1280,720)
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=mid&st={st}', W, H); g.wait_for_function('window.__sv&&__sv.ready', timeout=110000)
    g.evaluate("""n=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,0);const M=__sv.sim;for(let i=0;i<200;i++)__sv.step(1/60);M.total=n;(__sv.G?__sv.G.rec():__sv.rec()).e=5100;M.score.forEach((s,i)=>{s.d=n/4+3-i*2|0;s.r=i;s.b=6-i;s.k=40-i*7});M.res.push({got:17,need:15,ok:true},{got:24,need:20,ok:true},{got:31,need:25,ok:true});M.wave=2;M.fin(true,'clear');for(let i=0;i<20;i++)__sv.step(1/60)}""", n)
    g.wait_for_timeout(3200)
    for k,t in enumerate((50,60,90)):
        g.evaluate("t=>{for(let i=0;i<t;i++)__sv.step(1/60);for(let i=0;i<4;i++)R0(1/60)}",t)
        if k==2: g.wait_for_timeout(1800); g.evaluate("()=>document.getAnimations().forEach(a=>{try{a.finish()}catch{}})"); g.evaluate("()=>{for(let i=0;i<4;i++){__sv.step(1/60);R0(1/60)}}")
        g.screenshot(path=f'{o}_{k}.jpg',type='jpeg',quality=90,timeout=90000)
    print(errs[:3], g.evaluate("()=>[...document.querySelectorAll('.bx,.wcd,.bx button')].map(e=>{const r=e.getBoundingClientRect();return [e.className,r.left|0,r.top|0,r.right|0,r.bottom|0,e.scrollHeight-e.clientHeight]})")); b.close()
