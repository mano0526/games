# 大行進と 据え砲：本物のキーで つく・うつ・はなれる。絵も。march.py 出力の頭 [場所] [回]
import sys, glob, os; from shot import *
o = sys.argv[1]; pl = sys.argv[2] if len(sys.argv) > 2 else '0'; w = sys.argv[3] if len(sys.argv) > 3 else '1'; [os.remove(f) for f in glob.glob(o + '_*.jpg')]
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=mid&st=' + pl, 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("([w])=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};localStorage.setItem('sv_hint','{\"fire\":1,\"del\":1,\"tut\":1}');window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};window.pic=()=>{for(let i=0;i<6;i++){st(1);R0(1/60)}};__sv.start(+w)}", [w]); g.wait_for_function("__sv.state==='play'", timeout=100000)
    g.evaluate("()=>{const S=__sv.sim;S.mod=9;st(30);S.pt=Math.min(S.pt,.1);S.P.forEach(s=>s.inv=1e9)}"); g.evaluate("st(360)")
    def shot(n): g.evaluate("pic()"); g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=90, timeout=90000)
    print('砲', g.evaluate("(__sv.sim.gn||[]).map(q=>[q.x,q.y,q.z].map(v=>+v.toFixed(1)))"))
    g.evaluate("()=>{const S=__sv.sim,s=S.P[S.me],q=S.gn[0];let b=null;for(const e of S.E)if(e.k===12&&(!b||Math.hypot(e.p.x-q.x,e.p.z-q.z)<Math.hypot(b.p.x-q.x,b.p.z-q.z)))b=e;const e=b||{p:{x:0,z:0}},a=Math.atan2(e.p.x-q.x,e.p.z-q.z);s.p={x:q.x-Math.sin(a)*1.4,y:q.y,z:q.z-Math.cos(a)*1.4};s.vx=s.vz=0;__sv.cam.yaw=a;__sv.cam.pit=-.06;st(20)}"); shot('0near'); print('案内', g.evaluate("document.querySelector('#putp').innerText"))
    g.keyboard.down('KeyE'); g.evaluate("st(4)"); g.keyboard.up('KeyE'); g.evaluate("st(10)"); print('ついた', g.evaluate("__sv.sim.P[__sv.sim.me].gn"))
    g.evaluate("()=>{window.AIM=()=>{const S=__sv.sim,q=S.gn[S.P[S.me].gn];if(!q)return;let b=null,m=99;for(const e of S.E)if(e.k===12){const d=Math.hypot(e.p.x-q.x,e.p.z-q.z);if(d>4&&d<m){m=d;b=e}}if(b){__sv.cam.yaw=Math.atan2(b.p.x-q.x,b.p.z-q.z);__sv.cam.pit=-.05}};for(let i=0;i<300;i++){AIM();st(1)}}"); shot('1gun')
    g.mouse.move(640, 360); g.mouse.down(); r = g.evaluate("()=>{const S=__sv.sim;let n=0,k0=S.kills,mx=0;for(let i=0;i<480;i++){AIM();st(1);n+=S.O.filter(b=>b.g&&b.o===S.me&&b.t<.017).length}return [n,S.kills-k0]}"); print('8秒で うった・倒した', r)
    for i in range(3): g.evaluate("()=>{const S=__sv.sim,q=S.gn[S.P[S.me].gn];for(let i=0;i<200;i++){AIM();st(1);if(q&&q.rc>.9)break}}" if i == 0 else "st(%d)" % (8 if i == 1 else 10)); g.evaluate("R0(1/60)"); g.screenshot(path=f'{o}_2f{i}.jpg', type='jpeg', quality=90, timeout=90000)
    g.mouse.up(); g.evaluate("""()=>{const V=__sv.V,U=__sv.U,s=__sv.sim.P[__sv.sim.me];U.uNr.value=0;U.uNear.value=.3;const f=[Math.sin(s.yaw),Math.cos(s.yaw)];V.cam.position.set(s.p.x+f[0]*2-f[1]*2.6,s.p.y+1.6,s.p.z+f[1]*2+f[0]*2.6);V.cam.lookAt(s.p.x+f[0]*.8,s.p.y+.9,s.p.z+f[1]*.8);V.cam.updateMatrixWorld();for(let i=0;i<8;i++)R0(1/60)}"""); g.screenshot(path=f'{o}_3side.jpg', type='jpeg', quality=92, timeout=90000)
    g.keyboard.down('KeyE'); g.evaluate("st(4)"); g.keyboard.up('KeyE'); g.evaluate("st(30)"); print('はなれた', g.evaluate("__sv.sim.P[__sv.sim.me].gn"), 'エラー', errs[:4]); b.close()
