# 本物の画面で 最後まで通す（全員自動）。 python full.py 回 難しさ 武器 — 途中の絵は撮らず エラーと進みだけ見る
import sys, time; from shot import *
w, d, wp = sys.argv[1:4]; T0 = time.time()
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low' + ('&st=1' if '--s2' in sys.argv else '&st=2' if '--s3' in sys.argv else ''), 480, 270); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate('''([w,d,wp])=>{ __sv.PICK.lv=[+d,+d,+d,+d]; __sv.PICK.w=+wp; __sv.start(+w); const S=()=>__sv.sim; __sv.V.render=()=>{}; S().P[S().me].com=true; S().P[S().me].pro=1; window.log=[]; window.n=0; const F=THREEINK=>0; }''', [w, d, wp])
    last = None
    while time.time() - T0 < 100:
        r = g.evaluate('''()=>{ const t=performance.now(); while(performance.now()-t<3000){ __sv.step(1/30); n++; if(__sv.sim.over&&__sv.sim.over.done===undefined){__sv.sim.over.done=n;} if(__sv.sim.over&&n-__sv.sim.over.done>150) break; } const s=__sv.sim; return {n,ph:s.phase,w:s.wave,pt:+s.pt.toFixed(0),got:s.got,need:s.need,E:s.E.length,over:s.over,st:__sv.state,res:s.res} }''')
        last = r
        if r['over'] and r['n'] - r['over'].get('done', 0) > 150: break
    g.wait_for_timeout(4500); last['state'] = g.evaluate('__sv.state'); print(last); print('秒', round(time.time() - T0), 'エラー', list(dict.fromkeys(errs))[:6], flush=True); g.set_viewport_size(dict(width=1120, height=630)); g.evaluate('delete __sv.V.render;__sv.step(1/60)')
    try: g.screenshot(path=f'/tmp/claude-0/s/856406335250/scratchpad/work/f{w}{d}{wp}.png', timeout=80000)
    except Exception: print('（絵は 重くて撮れず）')
    b.close()
