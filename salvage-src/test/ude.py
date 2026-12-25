# 腕だめしが 本当の 流れで つくか：python ude.py（必殺あり・なしで 3回 こえる）
from shot import *
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 480, 270)
    for sp in (1, 0):
        g.evaluate("()=>{localStorage.clear()}"); g.reload(); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
        g.evaluate("()=>{__sv.PICK.lv=[5,5,5,5];__sv.PICK.s=0;__sv.start(0,0)}"); r = None
        for i in range(60):
            r = g.evaluate("""([sp,i])=>{const s=__sv.sim;s.need=0;s.o.bo=0;for(const q of s.P){q.hp=100;q.inv=1}for(let k=0;k<30;k++){if(!s.over)s.pt=Math.min(s.pt,2);const I=[];if(sp&&s.phase==='play'&&s.P[0].sp>1)I[0]={mx:0,mz:0,sp:1};s.step(1/30,I)}__sv.step(1/60);return [s.P[0].sp,s.wave,s.phase,!!s.over,__sv.rec().u,s.score.map(x=>x.dn).join()]}""", [sp, i])
            if r[3]: break
        g.wait_for_timeout(4000); g.evaluate("()=>{for(let i=0;i<4;i++)__sv.step(1/20)}"); print('必殺', sp, r, g.evaluate("()=>document.querySelector('.unw')?.innerText||''"))
    print('エラー', errs)
