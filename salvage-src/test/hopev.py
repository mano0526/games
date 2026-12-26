# 全員 倒れても 雨が 残っている時の 画面：hopev.py 出力.jpg
import sys; from shot import *
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,4);const S=__sv.sim;for(let i=0;i<700;i++)__sv.step(1/60);const s=S.P[S.me],q=S.goal;S.E=[];S.pt=60;S.P.forEach((m,i)=>{m.inv=0;m.sp=0;m.p.x=q.x+2+i;m.p.z=q.z+(i%2?2.4:-2.4);m.p.y=q.y+.1});S.whirl(0,q.x+11,S.W.ground(q.x+11,q.z,q.y+2),q.z,4,1,0);__sv.cam.yaw=Math.PI/2;S.P.forEach(m=>S.downP(m));for(let i=0;i<9;i++)__sv.step(1/60);for(let i=0;i<3;i++){__sv.step(1/60);R0(1/60)}const gl=document.querySelector('canvas').getContext('webgl2');gl&&gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}""")
    print(g.evaluate("[__sv.sim.P.map(s=>s.down),!!__sv.sim.over,document.querySelector('#sos').innerText]")); g.screenshot(path=sys.argv[1], type='jpeg', quality=88); print(errs[:3]); b.close()
