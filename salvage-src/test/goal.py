# 途中まで 遊んだ人に 次の めあてが 見えるか（題名・きがえ・結果）： python goal.py 出力の頭 [段階 0〜2]
import sys, json; from shot import *
o = sys.argv[1]; W, H = 1280, 720
def rec(n, lv, e): # n 引き揚げた回数・lv こえた段・e 灯り
    return dict(best={'L4_0': 90 + n}, clear={**{f'L{l}_0': 0 for l in range(1, 12)}, f'L{lv}_0': n}, light=1 if n > 6 else 0, e=e, f={k: n * 9 for k in range(9)}, m={0: n, 1: n // 2, 3: n // 3}, t={'命の恩人': n // 4}, k=n * 40, op=[], l={k: 1 for k in range(1, 9)}, u={i: 1 for i in range(15)}, gn=n + 3, hz=20 * lv, hb=20 * lv)
L = [rec(3, 3, 300), rec(9, 5, 1900), rec(50, 8, 7200)]
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', W, H)
    for i in ([int(sys.argv[2])] if len(sys.argv) > 2 else range(3)):
        g.evaluate("r=>{localStorage.setItem('sv_rec',JSON.stringify(r));localStorage.setItem('sv_done',JSON.stringify({tut:1,del:1}))}", L[i]); g.reload(); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
        def look(n): g.wait_for_timeout(200); g.screenshot(path=f'{o}{i}_{n}.jpg', type='jpeg', quality=85)
        g.evaluate("()=>{for(let i=0;i<4;i++)__sv.step(1/60)}"); look('title'); g.click('#pr'); g.click('#wr'); look('wear'); g.click('#k14'); look('wearlk'); g.click('#a')
        g.evaluate("()=>{const V=__sv.V;const R=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.start(0,0);st(60);const s=__sv.sim;s.total=98;s.res=[{got:32,need:20,ok:true},{got:31,need:22,ok:true},{got:35,need:24,ok:true}];s.score.forEach((q,i)=>{q.d=24+i;q.b=9+i;q.k=60;q.r=i});s.fin(true,'')}")
        for _ in range(110):
            g.evaluate('st(6)'); g.wait_for_timeout(60)
            if g.evaluate('__sv.state') == 'end': break
        g.wait_for_timeout(1800); look('res')
    print('エラー', errs[:4]); b.close()
