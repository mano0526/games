# きょうの海：題名 → 札 → 出港 → 道具の入れかわり → はんこ が つながるか： python day.py 絵の出力先
import sys; from shot import *
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1000, 562, False); o = sys.argv[1]; J = lambda s: g.evaluate(s); D = J("import('./salvage/src/daily.js').then(m=>m.dayPlan())"); print('きょう', D)
    J("()=>{localStorage.removeItem('sv_rec');window.VR=__sv.V.render.bind(__sv.V);}"); g.wait_for_selector('#go'); J("()=>document.querySelector('#ot').click()"); g.screenshot(path=o + '_t.png'); g.click('#dy'); g.screenshot(path=o + '_d.png'); J("__sv.V.render=()=>{}"); g.click('#a')
    for _ in range(90):
        if J("__sv.state==='play'"): break
        g.wait_for_timeout(1000)
    st = lambda: J("(()=>{const s=__sv.sim;return {場所:__sv.place,回:s.wave,海:s.mod,道具:s.P.map(p=>p.w),予定:s.o.dy}})()"); print(st())
    run = lambda c: next((1 for _ in range(60) if J("()=>{for(let i=0;i<30;i++){for(const p of __sv.sim.P){p.hp=100;p.inv=9}__sv.step(1/60)}return !!(" + c + ")}")), 0)
    for w in (1, 2):
        run("__sv.sim.phase==='play'")
        J("()=>{const s=__sv.sim;s.got=99;s.pt=.05}"); 
        run(f"__sv.sim.phase==='play'&&__sv.sim.wave==={w}")
        r = st(); print(r, '○' if r['道具'] == r['予定']['w'][w] and r['海'] == D['m'][w] and r['場所'] == D['s'] and len(set(r['道具'])) == 4 else '×')
    J("()=>{const s=__sv.sim;s.got=99;s.pt=.05}"); run("__sv.sim.over"); g.wait_for_timeout(5000)
    print('終わり', J("__sv.sim.over"), '記録', J("JSON.parse(localStorage.sv_rec).dy")); J("__sv.V.render=VR"); g.screenshot(path=o + '_e.png'); [(g.wait_for_timeout(250), J('()=>{for(let i=0;i<20;i++)__sv.step(1/60)}')) for _ in range(16) if not g.query_selector('#ui #b')]; print('結果の ボタン', g.evaluate("()=>[...document.querySelectorAll('#ui button')].map(b=>b.id+':'+b.innerText)")); g.click('#b'); g.wait_for_timeout(500); print('題名', J("__sv.state"), 'しるし', J("document.querySelectorAll('#dy>i').length"), 'エラー', errs[:4]); b.close()
