# ランダムの 配り方・特注品・倒れた仲間の 表示：rand.py 出力の頭
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};localStorage.setItem('sv_hint','{"fire":1}');window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.PICK.all=1;__sv.title();document.querySelector('#go').click()}""")
    shot = lambda n: (g.evaluate("()=>{for(let i=0;i<3;i++){st(1);R0(1/60)}}") if n[0] != '0' else 0, g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=90, timeout=90000))
    over = "()=>{const L=[];document.querySelectorAll('#ui *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<-1))L.push(e.tagName+'.'+e.className)});return L.slice(0,4)}"
    shot('0four'); print('はみ出し', g.evaluate(over)); g.evaluate("()=>document.querySelector('[data-m=\"1\"]').click()"); shot('0rand'); print('はみ出し', g.evaluate(over)); ok('ランダムに なる', g.evaluate("__sv.PICK.sd%2===0&&__sv.PICK.md===1"))
    g.evaluate("()=>{const f=__sv.G,c=__sv.PICK.c;document.querySelector('#a').click();st(30)}"); print('はじめ', g.evaluate("__sv.sim.P.map(s=>[s.w,s.gx|0]).join(' ')"))
    r = g.evaluate("""()=>{const S=__sv.sim,L=[];for(let w=0;w<40;w++){S.wave=w;S.swapW();L.push(S.P.map(s=>s.w+(s.gx?'★':'')).join())}S.wave=0;S.swapW();return L}"""); print(r[:6], '特注', sum(x.count('★') for x in r), '／160')
    g.evaluate("()=>{const S=__sv.sim;S.spc=()=>{S.P.forEach((s,i)=>s.gx=i===__sv.PICK.c?1:0)};S.wave=1;S.swapW();S.phase='play';S.pt=60;S.sm=99;S.bg=99;st(90)}"); shot('1gx')
    g.evaluate("()=>{const S=__sv.sim,c=__sv.PICK.c,k=(c+1)%4;S.downP(S.P[k]);S.pt=50;st(30)}"); shot('2down'); ok('倒れた印', g.evaluate("document.querySelectorAll('.cr.dn').length") == 1)
    print(errs[:4]); b.close()
