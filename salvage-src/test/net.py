# オンライン協力の試験：同じブラウザの2ページ（?np=local）。python net.py [秒] [難しさ]
import sys, time, json; from shot import *
sec = int(sys.argv[1]) if len(sys.argv) > 1 else 40; diff = int(sys.argv[2]) if len(sys.argv) > 2 else 0; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
BOT = "(S,c)=>{const s=S.P[S.mine];const I=window.__think(S,s);if(I&&I.at){const x=I.at[0]-s.p.x,z=I.at[2]-s.p.z;c.yaw=Math.atan2(x,z)}const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return I?{mx:-(I.mx*f[1]-I.mz*f[0]),mz:I.mx*f[0]+I.mz*f[1],fire:I.fire,swim:I.swim,jump:I.jump}:{}}"
RUN = "async()=>{const m=await import('./salvage/src/com.js');const N=await import('./salvage/src/net.js');if(LAG)for(const C of [N.Host,N.Client]){const f=Object.getPrototypeOf(C.prototype).recv;let nx=0;C.prototype.recv=function(a,k){const t=Math.max(nx,performance.now()+80+Math.random()*100);nx=t+.1;setTimeout(()=>f.call(this,a,k),t-performance.now())}};window.__think=(S,s)=>{const w=S.wave;return m.think(S,s,1/60)};__sv.V.render=()=>{};let l=performance.now();setInterval(()=>{const t=performance.now(),d=Math.min(.05,(t-l)/1000);l=t;__sv.step(d)},16)}"
ST = "()=>{const S=__sv.sim;return {me:S.mine,ph:S.phase,pt:+S.pt.toFixed(1),got:S.got,E:S.E.map(e=>[e.id,e.k,+e.p.x.toFixed(1),+e.p.z.toFixed(1),Math.round(e.hp)]),P:S.P.map(s=>[+s.p.x.toFixed(1),+s.p.y.toFixed(1),+s.p.z.toFixed(1),Math.round(s.hp),s.down?1:0,s.carry,s.com?1:0]),eg:S.eg.length,sc:S.score.map(s=>[s.k,s.d,s.r]),ink:(()=>{let a=0,b=0;for(const t of S.paint.T){a+=t===1;b+=t===2}return [a,b]})(),bad:S.bad,wt:+S.water.toFixed(2)}}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=ARGS); cx = b.new_context(viewport=dict(width=640, height=360)); errs, e2 = [], []
    def pg(E): q = cx.new_page(); q.on('pageerror', lambda e: E.append(str(e))); q.on('console', lambda m: m.type == 'error' and E.append(m.text[:600])); q.goto(f'http://127.0.0.1:{srv.server_port}/salvage.html?manual=1&q=low&np=local'); return q
    g, h = pg(errs), pg(e2)
    for q in (g, h): q.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000); q.evaluate(RUN.replace('LAG', '1' if '--lag' in sys.argv else '0'))
    g.click('#nt'); g.fill('#nn', 'ぬし<b>'); g.click('#mk1'); g.wait_for_selector('#rmv', timeout=9000); code = g.inner_text('.cdx'); h.click('#nt'); h.fill('#nn', 'とも'); h.wait_for_timeout(600); ok('一覧に 出る', 'ぬし' in h.inner_text('#rl'), h.inner_text('#rl')); h.fill('#cd', code.lower()); h.click('#jn'); h.wait_for_selector('#rmv', timeout=9000); h.wait_for_timeout(500)
    ok('2人 そろう', 'とも' in g.inner_text('#rmv') and 'ぬし' in h.inner_text('#rmv')); h.click('#w2'); h.wait_for_timeout(200); g.click(f'#d{diff}'); g.wait_for_timeout(300); ok('難しさが 伝わる', 's' in h.get_attribute(f'#d{diff}', 'class').split())
    g.click('#go'); h.wait_for_function("__sv.state==='play'", timeout=5000); A, B = g.evaluate(ST), h.evaluate(ST); ok('はじまる', A['me'] != B['me'], (A['me'], B['me'])); [q.evaluate(f'()=>{{__sv.bot={BOT}}}') for q in (g, h)]; T = time.time()
    while time.time() - T < sec:
        time.sleep(min(10, sec / 3)); A, B = g.evaluate(ST), h.evaluate(ST); ids = {e[0]: e for e in A['E']}; c = [e for e in B['E'] if e[0] in ids]; dd = [round(((e[2] - ids[e[0]][2])**2 + (e[3] - ids[e[0]][3])**2)**.5, 1) for e in c]; dp = [round(((a[0] - q[0])**2 + (a[2] - q[2])**2)**.5, 1) for a, q in zip(A['P'], B['P'])]
        print(A['ph'], B['ph'], A['pt'], B['pt'], '納', A['got'], B['got'], '敵', len(A['E']), len(B['E']), 'ずれ', max(dd or [0]), '人のずれ', dp, '玉', A['eg'], B['eg'], '点', A['sc'], '塗', A['ink'], B['ink'], '潮', A['wt'], B['wt'], A['bad'] or '', B['bad'] or '', flush=True)
        if A['ph'] == 'end': break
    if A['ph'] == 'end':
        time.sleep(5); print('結果', g.evaluate('__sv.state'), h.evaluate('__sv.state'), '|', g.inner_text('#ui')[:160].replace(chr(10), ' '), '|', h.inner_text('#ui')[:160].replace(chr(10), ' ')); ok('つぎの出港は 部屋主だけ', g.is_visible('#a') and not h.is_visible('#a')); g.click('#a'); h.wait_for_timeout(1500); ok('みんな いっしょに やり直し', g.evaluate('__sv.state') == h.evaluate('__sv.state') == 'play' and h.evaluate('__sv.sim.over') is None); g.keyboard.press('Escape'); g.wait_for_timeout(600); ok('部屋主が ポーズしても 進む', g.evaluate('__sv.state') == 'pause' and abs(g.evaluate('__sv.sim.pt') - h.evaluate('__sv.sim.pt')) < .6); g.keyboard.press('Escape')
    print('通信 バイト/秒', g.evaluate("(()=>{const o=__sv.sim.pack;let n=0;const p=__sv.sim.pack.bind(__sv.sim);__sv.sim.pack=()=>{const k=p();window.__n=(window.__n||0)+JSON.stringify(k).length;return k}})()") or '', end=' '); time.sleep(3); print(g.evaluate('Math.round((window.__n||0)/3)'))
    if '--leave' in sys.argv:
        i = B['me']; h.close(); g.wait_for_timeout(1500); ok('ぬけた人は COMに', g.evaluate(f'__sv.sim.P[{i}].com'))
    elif '--host' in sys.argv:
        g.evaluate("__sv.NT.leave()"); h.wait_for_timeout(1500); ok('部屋主が ぬけたら タイトルへ', h.evaluate('__sv.state') == 'title')
    print('エラー', list(dict.fromkeys(errs))[:4], list(dict.fromkeys(e2))[:4]); b.close()
