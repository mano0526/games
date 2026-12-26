# 記録（localStorage）が 壊れていても 題名〜結果まで 動くか： python badsave.py
import json; from shot import *
B=[dict(best=None,clear=3,f=[],m='x',t=1,l=5,dy=None,op=4,light='a',e=None,k={},u=7),[],5,None,'x']
with sync_playwright() as p:
    b,g,errs=open_page(p,'salvage.html?manual=1&q=low',1280,720)
    for r in B:
        for pk in (None,dict(lv='zz',s=9,k=99,h=-1,c=7,w=50),7):
            g.evaluate("([r,p])=>{localStorage.setItem('sv_rec',JSON.stringify(r));localStorage.setItem('sv_pick',JSON.stringify(p))}",[r,pk]); errs.clear(); g.reload()
            try:
                g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=30000)
                v=g.evaluate("()=>{__sv.V.render=()=>{};document.querySelector('#pr').click();for(let i=0;i<4;i++)document.querySelectorAll('.tb button')[i].click();__sv.book();for(let i=0;i<4;i++)document.querySelectorAll('.tb button')[i].click();__sv.start(0,0);for(let i=0;i<60;i++)__sv.step(1/60);__sv.sim.fin(true,'');for(let i=0;i<9;i++)__sv.step(1/60);return 'ok'}")
            except Exception as e: v=str(e)[:400]
            print(json.dumps(r)[:30],json.dumps(pk)[:20],v,errs[:2],flush=True)
    b.close()
