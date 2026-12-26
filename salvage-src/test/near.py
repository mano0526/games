# 大物を すぐ近くから（前ななめ・後ろななめ）： python near.py 出力の頭 番号,… [場所]（30＋n＝n番の ぬし、雑魚は 寄って 撮る。ANG='{"c":[前,横,高さ]}' で 角度を かえる）
import sys; from shot import *
o, L, st = sys.argv[1], [int(x) for x in sys.argv[2].split(',')], sys.argv[3] if len(sys.argv) > 3 else '0'
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=mid&st={st}', 960, 600); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,3);const S=__sv.sim;for(let i=0;i<420;i++)__sv.step(1/60);S.spawn0=S.spawn.bind(S);S.spawn=()=>({p:{},hp:1,mx:1});S.P.forEach(s=>s.inv=1e9);window.U=__sv.U;window.BT=" + os.environ.get('BT', '.5') + "}")
    for k in L:
        r = g.evaluate("""k=>{const S=__sv.sim;for(const e of S.E)e.dead=1;for(let i=0;i<40;i++)__sv.step(1/60);const G=S.goal,q=S.dry(G.x+4,G.z+2),e=k>=30?(S.spawn=S.spawn0,S.king(k-30),S.spawn=()=>({p:{},hp:1,mx:1}),S.boss):S.spawn0(k,q.x,q.z);if(k<30)e.p.y=q.y;window.EE=e;S.P.forEach((s,i)=>{s.p.x=q.x-9+i;s.p.z=q.z-6});for(let i=0;i<(k===31?3000:k>=30?200:26);i++){__sv.step(1/60);if(k===31&&e.st===3&&e.t>(window.BT||.5))break}return[e.k,e.st,e.p.x,e.p.y,e.p.z].map(v=>+v.toFixed(1))}""", k)
        for n, a in (__import__('json').loads(os.environ['ANG']) if os.environ.get('ANG') else dict(a=(3.4, 2.6, 2.0), b=(-3.2, 2.8, 2.6))).items():
            g.evaluate("a=>{const V=__sv.V,c=V.cam,b=EE,n=Math.sin(b.yaw),q=Math.cos(b.yaw);V.cut=1;U.uNear.value=.3;U.uNr.value=0;const m=a[3];c.position.set(b.p.x+(n*a[0]+q*a[1])*m,b.p.y+a[2],b.p.z+(q*a[0]-n*a[1])*m);c.lookAt(b.p.x,b.p.y+a[3]*1.1,b.p.z);c.updateMatrixWorld();R0(1/60);R0(1/60);R0(1/60)}", [*a[:2], a[2] * (1.7 if k >= 30 else .5 if k in (0, 6, 12, 13) else 1), 2.4 if k >= 30 else .5 if k in (0, 6, 12, 13) else 1]); g.evaluate("document.body.classList.add('cine')"); g.screenshot(path=f'{o}_{k}{n}.jpg', type='jpeg', quality=88)
        print(k, r, errs[:2], flush=True)
    b.close()
