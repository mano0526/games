# 必殺の 広がる輪を コマ送りで：spwave.py 出力の頭 場所 必殺の番号,…
import sys; from shot import *
o,st,ks=sys.argv[1:4]
with sync_playwright() as p:
    b,g,e=open_page(p,f'salvage.html?manual=1&q=low&st={st}',960,540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=60000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.B_={};__sv.bot=()=>({mx:0,mz:0,...B_});window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};
      window.go=k=>{__sv.start(0,4);const M=__sv.sim,s=M.P[0];M.mod=0;s.sk=k;s.sp=2;st(200);__sv.cam.pitch=.12;B_.sp=1;st(3);B_.sp=0}}""")
    for k in ks.split(','):
        g.evaluate('k=>go(k)',int(k))
        for j,n in enumerate((14,26,30)): g.evaluate('n=>{st(n);for(let i=0;i<4;i++){__sv.step(1/60);R0(1/60)}}',n); g.screenshot(path=f'{o}{st}_{k}_{j}.jpg',type='jpeg')
    print(e); b.close()
