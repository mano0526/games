# 負けた時の 助言： python yabu.py 出力の頭（倒された わけごとに 出る 文と、「練習する」→ たおす → もう一度 出港 まで）
import sys; from shot import *
o = sys.argv[1]
# [名前, 倒した相手と 人 [[番号, 人]…], 終わり方, 床の大物, 期待する 言葉]
C = [['オビナガ', [[17, 0], [1, 1], [17, 0]], 'wipe', [1, 1], 'オビナガに 2回'], ['仲間ばかり', [[1, 1], [1, 2], [6, 3]], 'wipe', [3], 'みんなで 2回'], ['雑魚', [[0, 0], [6, 0]], 'wipe', [], '雑魚の 群れに 2回'], ['海', [[99, 0], [99, 0], [4, 1]], 'wipe', [4], '海に 2回'], ['つり荷', [[97, 0]], 'wipe', [], 'つり荷に'], ['不明', [], 'wipe', [], 'ビン玉に なった'], ['時間ぎれ', [[1, 0]], 'quota', [3, 3], 'トビが 2ひき'], ['時間ぎれ 倒れすぎ', [[2, 0], [2, 0], [2, 0]], 'quota', [3], 'カカエに 3回']]
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}")
    for i, c in enumerate(C):
        g.evaluate("""([d,w,big])=>{__sv.start(0,0);st(150);const S=__sv.sim;S.phase='play';S.E.length=0;const me=S.o.human[0];for(const [k,i] of d){const s=S.P[(me+i)%4];if(s.down){s.down=0;s.hp=100}s.inv=0;S.wk=k;s.hp=1;S.hurt(s,500,s.p.x+1,s.p.z,1);S.wk=-1;s.dnW=k;st(1);s.down=0;s.hp=100}
          S.E.length=0;for(const k of big)S.spawn(k,0,0);S.eg.length=0;S.got=3;S.fin(false,w);st(200)}""", c[1:4])
        g.wait_for_selector('.wy', timeout=15000); g.wait_for_timeout(500); t = g.evaluate("()=>{const e=document.querySelector('.wy');return e?e.innerText.replace(/\\n+/g,'｜'):'なし '+__sv.state}")
        print('○' if c[4] in t else '×', c[0], '→', t, '必要', c[4], flush=True)
        if i in (0, 2, 3): g.screenshot(path=f'{o}_{i}.jpg', type='jpeg', quality=88)
        if i == 0: print('はみ出し', g.evaluate("()=>{const r=document.querySelector('.bx').getBoundingClientRect(),q=document.querySelector('#a').getBoundingClientRect();return [r.top|0,r.bottom|0,'出港',q.bottom|0,innerHeight]}"))
    g.evaluate("()=>{__sv.start(0,0);st(150);const S=__sv.sim;S.phase='play';const s=S.P[S.o.human[0]];s.inv=0;S.wk=1;S.hurt(s,500,0,0,1);S.wk=-1;st(1);S.fin(false,'wipe');st(200)}"); g.wait_for_selector('#lsn', timeout=15000)
    g.click('#lsn'); g.evaluate('()=>st(260)'); print('練習', g.evaluate("()=>[__sv.sim.o.les,__sv.state,__sv.sim.E.map(e=>e.k)]"))
    g.evaluate("()=>{const S=__sv.sim,e=S.E.find(e=>e.k===1);S.kill(e,S.o.human[0]);st(10)}"); g.wait_for_timeout(2300); print('たおした後', g.locator('.psw').inner_text().replace('\n', '｜')); g.screenshot(path=o + '_les.jpg', type='jpeg', quality=88)
    g.click('#rt'); g.wait_for_timeout(400); print('もう一度', g.evaluate("()=>[__sv.state,__sv.sim.o.les,__sv.sim.o.tr]")); print('エラー', errs[:4]); b.close()
