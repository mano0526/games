# 連打の 道具：本物の マウスで、ブラシ（連打・おしっぱなし）・二丁ポンプの ころがりが 思った数だけ 出るか。python mash.py
from shot import *
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 844, 390, False); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate("()=>{__sv.V.render=()=>{};__sv.start(0);const s=__sv.sim;s.flow=()=>{};s.phase='play';s.pt=60;s.stepE=()=>{};window.N=[];const e=s.e.bind(s);s.e=(...a)=>{if(a[0]==='fire'&&a[1]===0)N.push(a[5]);if(a[0]==='roll'&&a[1]===0)N.push('r');e(...a)};window.adv=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}"); adv = lambda n: g.evaluate(f'adv({n})')
    tool = lambda w: g.evaluate(f"()=>{{const s=__sv.sim;s.setTool(s.P[0],{w});s.P[0].ink=100;N.length=0}}"); num = lambda: g.evaluate('JSON.stringify(N)'); g.mouse.move(400, 200); adv(5)
    tool(7)
    for i in range(6): g.mouse.down(); adv(3); g.mouse.up(); adv(5)
    adv(20); print('ブラシ 6回 おした（ふつうの連打）', num())
    tool(7); g.mouse.down(); adv(7)
    for i in range(4): g.mouse.up(); g.mouse.down(); adv(8)
    g.mouse.up(); adv(20); print('1コマの中で はなして おす 5回', num())
    tool(7); g.mouse.down(); g.keyboard.down('w'); adv(60); a = g.evaluate('+__sv.sim.P[0].spd.toFixed(1)'); g.mouse.up(); g.keyboard.up('w'); adv(20); print('おしたまま 前へ 1秒', num(), '速さ', a)
    tool(11); g.evaluate("()=>{const s=__sv.sim.P[0],q=__sv.sim.goal;s.p.x=q.x;s.p.z=q.z+3;s.p.y=q.y;window.T=[];const e=__sv.sim.e;__sv.sim.e=(...a)=>{if(a[0]==='tumb'||a[0]==='jump')T.push(a[0]);e(...a)};window.ps=()=>[+s.p.x.toFixed(1),+s.p.z.toFixed(1),+(s.fix||0).toFixed(2)]}")
    a = g.evaluate('ps()'); g.mouse.down(); g.keyboard.down('a'); adv(10)
    for i in range(3): g.keyboard.down(' '); adv(4); g.keyboard.up(' '); adv(15)
    g.keyboard.up('a'); adv(30); print('二丁 うちながら 横＋とぶ 3回（tumb が 2つ・jump なし・さいごの fix が .5）', g.evaluate('T'), a, g.evaluate('ps()'))
    g.mouse.up(); adv(30); g.evaluate('T.length=0'); g.keyboard.down('d'); adv(5); g.keyboard.down(' '); adv(4); g.keyboard.up(' '); g.keyboard.up('d'); print('うっていない時は ふつうに とぶ', g.evaluate('T'), 'エラー', errs[:3]); b.close()
