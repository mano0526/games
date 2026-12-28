# 26〜29・金の雑魚を すぐ近くから： python uminr.py 出力の頭 [場所] [番号,…]（場面を 書きかえて 止めて 撮る）
import sys; from shot import *
o = sys.argv[1]; st = sys.argv[2] if len(sys.argv) > 2 else '0'; L = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '26,27,28,29,0').split(',')]
A = {26: (2.6, 1.5, 1.7), 27: (4.2, 3.0, 1.2), 28: (2.6, 1.6, .5), 29: (2.8, 1.8, 2.6), 0: (1.9, 1.3, 1.0)}
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=mid&st={st}', 760, 560); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,3);const S=__sv.sim;for(let i=0;i<300;i++)__sv.step(1/60);S.mod=0;S.spawn0=S.spawn.bind(S);S.spawn=()=>({p:{},hp:1,mx:1});S.P.forEach(s=>{s.inv=1e9;s.com=null});}")
    for k in L:
        g.evaluate("""([k,a])=>{const S=__sv.sim,V=__sv.V;for(const e of S.E)e.dead=1;for(let i=0;i<20;i++)__sv.step(1/60);const G=S.goal,q=S.dry(G.x+4,G.z+2),e=S.spawn0(k,q.x,q.z,1);window.EE=e;if(!k){e.gd=1;e.z0=1.12}e.hm={x:q.x,y:q.y,z:q.z};e.p.x=q.x;e.p.z=q.z;const pin=()=>{e.p.x=q.x;e.p.z=q.z;e.vx=e.vz=0;e.yaw=0;S.P.forEach((s,i)=>{s.p.x=G.x-9-i;s.p.z=G.z-6;s.hp=100});if(k===26&&e.st||k===29)e.p.y=q.y;if(k===27){e.st=2;e.t=1;e.p.y=q.y+2.2;e.sh=3}if(k===28){e.st=0;e.p.y=q.y+1.3}if(k===29&&e.t>2)e.t=.2;if(!k){e.p.y=q.y;e.vy=0;e.gr=1}};
          for(let i=0;i<130;i++){pin();__sv.step(1/60)}pin();const c=V.cam;V.cut=1;__sv.U.uNear.value=.3;__sv.U.uNr.value=0;const y=k===27?2.6:k===28?1.5:k===29?1:.7;c.position.set(q.x+a[1],q.y+a[2]+(k===27?1.8:k===28?1.2:0),q.z+a[0]);c.lookAt(q.x,q.y+y,q.z);c.updateMatrixWorld();for(let i=0;i<5;i++)R0(1/60)}""", [k, A[k]])
        g.screenshot(path=f'{o}_{k}.jpg', type='jpeg', quality=90); print(k, errs[:2], flush=True)
    b.close()
