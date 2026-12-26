# 荒れが 高い時の 画面の 混みぐあい：busy.py 出力の頭 荒れ%（激ムズは 1000を足す） 場所 [回 0〜2]。自動で 遊び、9秒ごとに 撮る。画面の 文字と 印の 数・うまった 割合も
import sys; from shot import *
o, pc, st = sys.argv[1], int(sys.argv[2]), sys.argv[3]; w = sys.argv[4] if len(sys.argv) > 4 else '1'
AR = """()=>{const L=[...document.querySelectorAll('#hud *, #mk .m')].filter(e=>e.checkVisibility()&&!e.children.length||e.matches('#mk .m')&&e.checkVisibility()),G=new Set();let t=0,m=0;for(const e of L){const r=e.getBoundingClientRect();if(!r.width||r.width>900||+getComputedStyle(e).opacity<.1)continue;if(e.matches('#mk .m'))m++;for(let x=Math.max(0,r.left/16|0);x<=Math.min(79,r.right/16|0);x++)for(let y=Math.max(0,r.top/16|0);y<=Math.min(44,r.bottom/16|0);y++)G.add(x+','+y)}return '印 '+m+'・うまり '+(G.size/36).toFixed(1)+'%'}"""
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""async([pc,w])=>{const m=await import('./salvage/src/com.js'),d=await import('./salvage/src/diff.js');const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.PICK.lv=d.hz(pc);const r=__sv.rec();r.gn=40;r.sx={};for(let i=0;i<11;i++)r.sx[i]=9;__sv.start(0,w);
      __sv.bot=(S,c)=>{const s=S.P[S.me??0],I=m.think(S,s,1/60)||{};if(I.at){const q=Math.atan2(I.at[0]-s.p.x,I.at[2]-s.p.z);c.yaw+=Math.atan2(Math.sin(q-c.yaw),Math.cos(q-c.yaw))*.12}const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return{...I,mx:-((I.mx||0)*f[1]-(I.mz||0)*f[0]),mz:(I.mx||0)*f[0]+(I.mz||0)*f[1]}};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)}}""", [pc, int(w)])
    print('荒れ', g.evaluate("[__sv.sim.o.diff,__sv.sim.D.cap].join(' ')"))
    for i in range(9):
        r = g.evaluate("()=>{st(537);for(let i=0;i<3;i++){st(1);R0(1/60)}const S=__sv.sim;return [S.wave,S.phase,S.E.length,__sv.state]}"); g.screenshot(path=f'{o}_{i}.jpg', type='jpeg', quality=86); print(i, r, g.evaluate(AR), flush=True)
        if r[3] != 'play': break
    print(e[:2]); b.close()
