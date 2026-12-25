# ボム・必殺・差し入れが 本物の 操作で 出るか： python act.py kb|pad|touch
import sys; from shot import *
m = sys.argv[1]; R = []
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low' + ('&st=1' if '--s2' in sys.argv else '&st=2' if '--s3' in sys.argv else '') + ('&phone=1' if m == 'touch' else ''), 844, 390, m == 'touch'); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    if m == 'pad': g.evaluate("()=>{window.PB=Array.from({length:17},()=>({pressed:false,value:0}));const P={axes:[0,0,0,0],buttons:PB,connected:true,index:0,id:'t',mapping:'standard'};navigator.getGamepads=()=>[P];window.pb=(i,v)=>{PB[i].pressed=v;PB[i].value=v?1:0}}")
    g.evaluate("()=>{__sv.V.render=()=>{};__sv.PICK.c=0;__sv.PICK.w=0;__sv.start(0);const s=__sv.sim;s.flow=()=>{};s.phase='play';s.pt=60;s.stepE=()=>{};window.N={};const e=s.e.bind(s);s.e=(...a)=>{if(a[1]===0||a[0]==='blast')N[a[0]]=(N[a[0]]||0)+1;e(...a)};window.adv=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}"); adv = lambda n: g.evaluate(f'adv({n})')
    def hold(what, on):
        if m == 'kb': (g.mouse.down if on else g.mouse.up)(button='right') if what == 'bomb' else (g.keyboard.down if on else g.keyboard.up)('q')
        elif m == 'pad': g.evaluate(f"pb({5 if what == 'bomb' else 3},{'true' if on else 'false'})")
        else:
            r = g.evaluate(f"(()=>{{const r=document.querySelector('#tch [data-b={what}]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()"); g.evaluate("([x,y,on])=>{const t=document.elementFromPoint(x,y),o={bubbles:true,cancelable:true,changedTouches:[new Touch({identifier:5,target:t,clientX:x,clientY:y})]};t.dispatchEvent(new TouchEvent(on?'touchstart':'touchend',o))}", [r[0], r[1], on])
    if m == 'pad': g.evaluate('pb(0,true)'); adv(3); g.evaluate('pb(0,false)')
    adv(20); g.evaluate('__sv.sim.P[0].ink=100'); hold('bomb', True); adv(20); a = g.evaluate('__sv.sim.P[0].bh'); hold('bomb', False); adv(120); print('構え', a, 'ボム', g.evaluate('N.toss|0'), 'はじけた', g.evaluate('N.blast|0'))
    g.evaluate('__sv.sim.P[0].sp=100'); hold('sp', True); adv(3); hold('sp', False); adv(30); print('必殺', g.evaluate('N.sp|0'))
    g.evaluate("()=>{const s=__sv.sim;s.P[0].su=0;s.phase='rest';s.pt=9;s.ev.push(['clear',0])}"); adv(3); n = g.evaluate("document.querySelectorAll('#gift button').length")
    if m == 'kb': g.keyboard.press('3')
    elif m == 'pad': g.evaluate('pb(15,true)'); adv(3); g.evaluate('pb(15,false)')
    else: g.locator('#gift button').nth(2).tap(force=True)
    adv(3); print('差し入れの札', n, 'えらんだ', g.evaluate('__sv.sim.P[0].gf'), 'エラー', errs[:3]); b.close()
