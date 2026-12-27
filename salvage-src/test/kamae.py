# 道具を うっている時に 照準の先と 自分が 見えるか（遊ぶ目線）：kamae.py 出力の頭 [道具,…] [特注=1] [上下の向き]
import sys; from shot import *
o = sys.argv[1]; W = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else ','.join(map(str, range(14)))).split(',')]; gx = int(sys.argv[3]) if len(sys.argv) > 3 else 0; pt = float(sys.argv[4]) if len(sys.argv) > 4 else -.1
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=mid', 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.title();document.querySelector('#ot').click();document.querySelector('#tr').click()}"); g.wait_for_function("__sv.state==='play'", timeout=100000); g.wait_for_timeout(3000); g.evaluate("st(200)"); g.mouse.move(640, 360)
    for w in W:
        g.evaluate("([w,x,a])=>{const S=__sv.sim,s=S.P[S.me];S.setTool(s,w,x);s.ink=100;s.p={x:0,y:1.4,z:6};s.vx=s.vz=0;s.yaw=__sv.cam.yaw=Math.PI;__sv.cam.pit=a;st(130)}", [w, gx, pt]); g.mouse.down()
        for k, n in enumerate([5, 45]): g.evaluate("n=>{const S=__sv.sim,s=S.P[S.me];s.ink=100;st(n);for(let i=0;i<3;i++){st(1);R0(1/60)}}", n); g.screenshot(path=f'{o}_{w}_{k}.jpg', type='jpeg', quality=88, timeout=90000)
        g.mouse.up()
        g.evaluate("()=>{st(2);for(let i=0;i<3;i++){st(1);R0(1/60)}}"); g.screenshot(path=f'{o}_{w}_2.jpg', type='jpeg', quality=88, timeout=90000)
    print(errs[:3]); b.close()
