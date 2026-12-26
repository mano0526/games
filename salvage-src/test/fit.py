# PCの いろいろな 大きさで、題名・したく・ほかの遊び方・ポーズ・設定の ボタンが 画面の中に あるか： python fit.py（8799番の配信が いる）。設定など 中を 送る画面は、下の 段（.ft）だけを 見る
from shot import *
JS = """()=>{const o=[];for(const e of document.querySelectorAll('.tl button,.tl h1,.tl h2,.tl p,.bx>.ft button,.bx>h2')){if(!e.checkVisibility())continue;const r=e.getBoundingClientRect();if(r.top<innerHeight*.01||r.bottom>innerHeight*.995||r.left<0||r.right>innerWidth)o.push((e.innerText||'').slice(0,8).replace(/\\n/g,' ')+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))}return o}"""
bad = 0
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low&st=0', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000); g.evaluate("()=>{__sv.V.render=()=>{}}")
    SZ = ((1280, 720), (1366, 768), (1440, 900), (1920, 1080), (1920, 1200), (2560, 1080), (2560, 1440), (1024, 768))
    def look(n):
        global bad
        for w, h in SZ:
            g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(120); v = g.evaluate(JS); bad += len(v)
            if v: print('×', n, w, h, v)
        print('見た', n, flush=True)
    esc = lambda: (g.evaluate("()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));__sv.step(1/60);dispatchEvent(new KeyboardEvent('keyup',{code:'Escape',key:'Escape',bubbles:true}))}"), g.wait_for_timeout(200))
    look('題名'); g.click('#pr'); 
    for i in range(4): g.evaluate("i=>{const q=document.querySelectorAll('.tb button')[i];q&&q.click()}", i); look(f'したく{i}')
    esc(); g.click('#ot'); look('ほかの遊び方'); esc(); g.click('#st'); look('設定'); esc(); g.click('#hw'); look('あそびかた'); esc(); g.click('#bk'); look('記録帳'); esc()
    g.evaluate("()=>{__sv.start(0,0);for(let i=0;i<500;i++)__sv.step(1/60)}"); esc(); look('ポーズ'); print('はみ出し', bad, 'エラー', errs[:3]); b.close()
