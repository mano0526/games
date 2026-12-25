# 港町の灯りと 頼みごと：town.py 場所 はじめの灯り 出力の頭 [lose]（終わらせて、町の場面 → 結果画面 → 記録帳まで。コマ送り）
import sys; from shot import *
st,e0,o=sys.argv[1],int(sys.argv[2]),sys.argv[3]; lose=len(sys.argv)>4
with sync_playwright() as p:
    b,g,errs=open_page(p,f'salvage.html?manual=1&q=low&st={st}',1280,720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=40000)
    snap=lambda n:(g.wait_for_timeout(40),g.screenshot(path=f'{o}_{n}.jpg',type='jpeg',quality=88))
    g.evaluate("""e=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.B_={};__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0,fire:0,swim:0,jump:0,bomb:0,sp:0,put:0,...B_});
      __sv.rec().e=e;__sv.start(0,0);window.st=n=>{for(let i=0;i<n;i++){__sv.sim.P[0].hp=100;__sv.step(1/60)}};window.dr=()=>{V.cut=1;for(let i=0;i<3;i++)R0(1/60)};st(90);dr();st(200)}""",e0); snap('0start')
    # 頼みごとを「納める12こ」に 決めて、かなうところまで
    print('頼みごと',g.evaluate("""()=>{const a=__sv.ask,s=__sv.sim;Object.assign(a,{i:0,v:0,ok:0});const L=[];for(let k=0;k<21;k++){s.score[0].d++;st(3);L.push(a.v+(a.ok?'○':''))}return L.join(' ')}"""))
    g.evaluate("([l])=>{const s=__sv.sim;s.total=60;if(l)s.got=7;s.fin(!l,l?'wipe':'')}",[lose])
    cut=0
    for i in range(110):
        r=g.evaluate("()=>{st(6);return [__sv.state,document.body.classList.contains('cine'),__sv.town().v]}"); g.wait_for_timeout(35)
        if r[1]: cut+=1
        if cut in (4,16,30) and r[1]: g.evaluate("dr()"); snap(f'1cut{cut}')
        if r[0]=='end': break
    print('終わり',r,'場面のコマ',cut*6); g.wait_for_timeout(1300); g.evaluate("dr()"); snap('2res'); print(g.evaluate("[__sv.rec().e,document.querySelector('.twn')?.innerText.replace(/\\n+/g,' / ')]"))
    g.evaluate("__sv.book()"); snap('3book'); print(errs[:3]); b.close()
