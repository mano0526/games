# 中断の画面の 腕だめし・ボムあらしが ボムに 数えられないか・炉のそばで 案内が 重ならないか：python udp.py 出力の頭
import sys; from shot import *
o = sys.argv[1]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};window.B_={};__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0,fire:0,swim:0,jump:0,bomb:0,sp:0,put:0,...B_});__sv.PICK.lv=[5,5,5,5];__sv.start(0,0);st(260);__sv.sim.P[0].sk=0;__sv.sim.P[0].sp=2}")
    T = "()=>{__sv.sim.P.forEach(q=>{q.hp=100;q.inv=9});dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));st(2);const t=document.querySelector('.udp')?.innerText||'';return t.replace(/\\n+/g,' ')}"
    BK = "()=>{document.querySelector('#a').click();st(2)}"
    ok('始めたばかり', 'いらず' in (t := g.evaluate(T)), t); g.evaluate(BK)
    g.evaluate("()=>{B_.sp=1;st(8);B_.sp=0;st(120);__sv.sim.P[0].su=0}"); t = g.evaluate(T); ok('必殺を 使うと「必殺いらず」が 消え、「ボムいらず」は のこる', 'ボムいらず' in t and '必殺いらず' not in t, t); g.evaluate(BK)
    g.evaluate("()=>{B_.bomb=1;st(20);B_.bomb=0;st(30)}"); t = g.evaluate(T); ok('ボムを なげると「ボムいらず」が 消える', 'ボムいらず' not in t, t); g.evaluate(BK)
    g.evaluate("()=>{const q=__sv.sim.score[0];q.d=41;q.b=19;q.r=4}"); t = g.evaluate(T); ok('近い順に 3つ', t.count('／') == 3 and t.index('41') < t.index('19'), t); g.evaluate("()=>{R0(1/60);R0(1/60)}"); g.wait_for_timeout(400); g.screenshot(path=o + '_p.jpg', type='jpeg', quality=88)
    print('はみ出し', g.evaluate("()=>{const e=document.querySelector('.pn .bx').getBoundingClientRect();return [e.top|0,e.bottom|0,innerHeight,document.querySelector('.pn .bx').scrollHeight-document.querySelector('.pn .bx').clientHeight]}")); g.evaluate(BK)
    r = g.evaluate("()=>{const M=__sv.sim,s=M.P[0],q=M.goal;for(let a=0;a<6.3;a+=.2){const x=q.x+Math.cos(a)*2.6,z=q.z+Math.sin(a)*2.6,y=M.W.ground(x,z,q.y+1.5);if(Math.abs(y-q.y)<.5){s.p.x=x;s.p.z=z;s.p.y=y;break}}s.carry=2;st(30);const v=e=>{e=document.querySelector(e);return !e.hidden&&!!e.innerText&&getComputedStyle(e).visibility==='visible'};return [v('#putp'),v('#hint')]}"); ok('炉のそばの 案内は 1つ', r == [True, False], r)
    print('エラー', errs); b.close()
