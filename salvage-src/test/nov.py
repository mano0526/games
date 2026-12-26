# 下手な人（0.35秒おくれ・ときどき うち忘れ）が 1回目に 何回 倒れるか：nov.py 段（first.py の 人のまねを 使う。約1分）
import sys; from shot import *
lv=int(sys.argv[1])
with sync_playwright() as p:
    b,g,errs=open_page(p,'salvage.html?manual=1&q=low',320,200); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=40000); g.evaluate("l=>localStorage.setItem('sv_pick',JSON.stringify({lv:[l,l,l,l]}))",lv); g.reload(); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=40000)
    src=open('first.py').read(); js=src[src.index('"""async')+3:src.index('}}""")')+2]
    g.evaluate(js); o=[]
    for k in range(3):
        g.evaluate("([l])=>{__sv.start(0,0);const s=__sv.sim;window.D=0;window.X=0;const d=s.downP;s.downP=function(q,w){if(!q.down&&q.i===s.me)window.D++;else if(!q.down)window.X++;return d.call(this,q,w)}}",[lv])
        for _ in range(100):
            r=g.evaluate("()=>{for(let i=0;i<60;i++){__sv.step(1/60);if(__sv.sim.phase==='rest'||__sv.sim.over)return [D,X,__sv.sim.res[0]&&__sv.sim.res[0].got]}}")
            if r: break
        o.append(r)
    print('段',lv,'[自分が倒れた,仲間,納めた]',o,g.evaluate('__sv.sim.D.v'),errs[:1]); b.close()
