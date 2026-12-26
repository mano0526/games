# 回の合間：のりきった→塗れる→大とび→着地 を 遊ぶ目線で 撮る： python sjv.py 出力の頭 場所
import sys; from shot import *
o, st = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,0);const S=__sv.sim;for(let i=0;i<300;i++)__sv.step(1/60);S.got=S.need;S.pt=.05;__sv.bot=()=>({fire:S.phase==='rest'&&S.pt>3,mz:S.phase==='rest'&&S.pt>5?1:0})}")
    def to(c, n):
        r = g.evaluate("c=>{const S=__sv.sim,f=new Function('S','s','return '+c);for(let i=0;i<900;i++){__sv.step(1/60);if(f(S,S.P[S.me??0]))break}for(let i=0;i<2;i++){__sv.step(1/60);R0(1/60)}const s=S.P[0];return[S.phase,+S.pt.toFixed(1),s.w,[s.p.x,s.p.y,s.p.z].map(v=>+v.toFixed(1)),+s.ink.toFixed(0)]}", c); g.screenshot(path=f'{o}{st}_{n}.jpg', type='jpeg', quality=88); print(n, r, flush=True)
    to("S.phase==='rest'&&S.pt<7.2", 'a'); to("s.tb&&s.tb.t>.12", 'b'); to("s.tb&&s.tb.t>.55", 'c'); to("s.tb&&s.tb.t>.88", 'd'); to("S.phase==='ready'&&S.pt<2.2", 'e'); print(errs[:3]); b.close()
