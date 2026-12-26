# 大出刃・番傘：持った姿・ふる・ためる・切る・開く・うけ止める（絵）と、効きめの 数：newt.py 出力の頭 [12|13]
import sys, glob, os; from shot import *
o = sys.argv[1]; W = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else '12,13').split(',')]; [os.remove(f) for w in W for f in glob.glob(f'{o}_{w}*.jpg')]
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=' + os.environ.get('Q', 'mid'), 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};localStorage.setItem('sv_hint','{\"fire\":1}');window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.title();document.querySelector('#ot').click();document.querySelector('#tr').click()}"); g.wait_for_function("__sv.state==='play'", timeout=100000); g.add_style_tag(content='#hud{display:none!important}'); g.evaluate("st(40)"); g.wait_for_timeout(3000); g.evaluate("st(60)")
    def put(w): g.evaluate("w=>{const S=__sv.sim,s=S.P[S.me];s.p={x:0,y:1.4,z:6};s.vx=s.vz=0;s.ink=100;S.setTool(s,w,0);s.yaw=__sv.cam.yaw=Math.PI;__sv.cam.pit=-.02;st(50)}", w)
    def back(n): g.evaluate("()=>{const U=__sv.U;U.uNr.value=1;for(let i=0;i<2;i++){st(1);R0(1/60)}}"); g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=90, timeout=90000)
    def side(n, k=1): g.evaluate("""k=>{const V=__sv.V,U=__sv.U,s=__sv.sim.P[__sv.sim.me];U.uNr.value=0;U.uNear.value=.3;const f=[Math.sin(s.yaw),Math.cos(s.yaw)];V.cam.position.set(s.p.x+f[0]*1.5*k-f[1]*1.7,s.p.y+1.35,s.p.z+f[1]*1.5*k+f[0]*1.7);V.cam.lookAt(s.p.x+f[0]*.35,s.p.y+.9,s.p.z+f[1]*.35);V.cam.updateMatrixWorld();for(let i=0;i<6;i++)R0(1/60)}""", k); g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=92, timeout=90000)
    dn = lambda: g.mouse.down(); up = lambda: g.mouse.up(); g.mouse.move(640, 360)
    if 12 in W:
        put(12); back('12a'); side('12b'); dn(); g.evaluate('st(4)'); up(); side('12c'); g.evaluate('st(8)'); back('12d'); g.evaluate('st(40)'); dn(); g.evaluate('st(62)'); print('ため', g.evaluate('__sv.sim.P[__sv.sim.me].ch')); side('12e'); up(); g.evaluate('st(3)'); side('12f'); g.evaluate('st(14)'); back('12g')
    if 13 in W:
        put(13); back('13a'); side('13b'); dn(); g.evaluate('st(34)'); back('13c'); side('13d'); side('13e', -1); r = g.evaluate("()=>{const S=__sv.sim,s=S.P[S.me],h=s.hp,f=[Math.sin(s.yaw),Math.cos(s.yaw)];S.phase='play';s.inv=0;const a=S.hurt(s,60,s.p.x+f[0]*2,s.p.z+f[1]*2,0),h1=s.hp;const u=s.uh;const b=S.hurt(s,20,s.p.x-f[0]*2,s.p.z-f[1]*2,0);return ['前',a,h-h1,'のこり',u,'後ろ',b,h1-s.hp]}"); print(r); back('13f'); up(); g.evaluate('st(3)'); back('13g')
    print(errs[:4]); b.close()
