# はじめての仕事（チュートリアル）：はじめての人の 題名から、操作のまねだけで 最後まで 行けるか・かかる秒・各段の絵：tuto.py 出力の頭
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("""async()=>{const m=await import('./salvage/src/com.js'),V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};
      // 0.3秒おくれの 人のまね：いまの段に あわせて うごく
      const Q=[];__sv.bot=(S,c)=>{const s=S.P[S.me],n=S.ts|0;let I={},to=null,at=null;const near=L=>L.sort((a,b)=>Math.hypot(a.x-s.p.x,a.z-s.p.z)-Math.hypot(b.x-s.p.x,b.z-s.p.z))[0];
        const en=near(S.E.filter(e=>!e.dead).map(e=>({x:e.p.x,y:e.p.y+.6,z:e.p.z})));
        if(n===0){I.fire=1;c.pit=-.35;c.yaw+=.01;I.mz=.3}else if(n===1){const k=S.t%4<2.2;I.fire=k;I.swim=!k;I.mz=k?0:1;c.pit=-.4}else if(n===4&&!s.carry&&near(S.eg.filter(q=>q.st===1).map(q=>({x:q.x,y:q.y,z:q.z})))&&S.t%9<7){to=near(S.eg.filter(q=>q.st===1).map(q=>({x:q.x,y:q.y,z:q.z})))}else if(n===4){const J=m.think(S,s,1/60)||{},f=[Math.sin(c.yaw),Math.cos(c.yaw)];I={mx:-((J.mx||0)*f[1]-(J.mz||0)*f[0]),mz:(J.mx||0)*f[0]+(J.mz||0)*f[1],jump:J.jump,put:S.t%.6<.3}}
        else if(n===6){const d=S.P.find(q=>q.down);if(d){at={x:d.p.x,y:d.p.y+.4,z:d.p.z};if(Math.hypot(at.x-s.p.x,at.z-s.p.z)>6)to=at;I.fire=1}}else if(n===7&&s.su<=0){I.sp=S.t%1<.2}else if(en){at=en;const d=Math.hypot(en.x-s.p.x,en.z-s.p.z);if(d>7&&n!==5)to=en;else if(d<3)I.mz=-1;if(n===5)I.bomb=S.t%1.2<.6;else I.fire=S.t%4>.6;}
        const q=at||to;if(q){const w=Math.atan2(q.x-s.p.x,q.z-s.p.z);c.yaw+=Math.atan2(Math.sin(w-c.yaw),Math.cos(w-c.yaw))*.12;if(at)c.pit+=(Math.atan2(at.y-s.p.y-1.4,Math.hypot(q.x-s.p.x,q.z-s.p.z))-c.pit)*.1}if(to){const l=Math.hypot(to.x-s.p.x,to.z-s.p.z);const D=S.nav&&m;I.mz=l>.3?1:0;I.jump=S.t%1.5<.1&&s.spd<1}Q.push(I);return Q.length>18?Q.shift():{}}}""")
    g.evaluate("st(30)"); g.click('#go'); g.evaluate("st(60)"); ok('はじめての 出港は 練習から', g.evaluate("__sv.sim.o.les") == 99); T = 0
    seen = set()
    for i in range(400):
        n = g.evaluate("()=>{st(30);return [__sv.sim.ts|0,__sv.state,+__sv.sim.t.toFixed(0)]}")
        if n[1] != 'play': break
        if n[0] not in seen: seen.add(n[0]); print('段', n[0], '秒', n[2], g.inner_text('#les').replace('\n', ' ')); g.evaluate("()=>{st(25);for(let i=0;i<3;i++){st(1);R0(1/60)}}"); g.screenshot(path=f'{o}_{n[0]}.jpg', type='jpeg', quality=88, timeout=90000)
        if n[2] > 190: print('とまった', g.evaluate("()=>{const S=__sv.sim,s=S.P[S.me];return [S.ts,s.p,s.carry,S.eg.map(g=>[g.st,g.x,g.y,g.z]),S.E.map(e=>[e.k,e.p.x,e.p.y,e.p.z,e.st])]}")); break
        g.wait_for_timeout(20)
    if len(seen) == 8: g.wait_for_timeout(1800); g.evaluate("st(3)")
    ok('さいごまで', '一人前' in g.inner_text('#ui'), g.evaluate("+__sv.sim.t.toFixed(0)")); g.screenshot(path=f'{o}_9.jpg', type='jpeg', quality=88, timeout=90000)
    if g.query_selector('#ui #a'): g.click('#ui #a'); g.evaluate("st(10)"); ok('本番へ', g.evaluate("[__sv.state,__sv.sim.o.les|0,__sv.sim.o.tr|0,__sv.sim.P[__sv.sim.me].w]") == ['play', 0, 0, 0], g.evaluate("[__sv.state,__sv.sim.o.les,__sv.sim.P[__sv.sim.me].w]"))
    print(errs[:4]); b.close()
