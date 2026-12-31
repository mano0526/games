# 頭上と 画面の端の 印が まぎらわしくないか・重ならないか：marks.py 出力の頭 場所,…（炉・玉・倒れた仲間・大物5種・つぎの炉を いちどに 出し、前・横・うしろを 向いて 撮る。印どうしの 重なりを 数える）
import sys; from shot import *
o, L = sys.argv[1], [int(x) for x in sys.argv[2].split(',')]
OV = """()=>{const R=[...document.querySelectorAll('#mk .m')].filter(e=>e.style.display!=='none'&&e.checkVisibility()).map(e=>{const q=e.querySelector('svg')||e,r=q.getBoundingClientRect(),t=e.getBoundingClientRect();return[e.className+' '+e.innerText.replace(/\\n/g,' ').slice(0,12),r.left,r.top,r.right,r.bottom,+getComputedStyle(e).opacity]}).filter(r=>r[3]>r[1]&&r[5]>.35),o=[];for(let i=0;i<R.length;i++)for(let j=0;j<i;j++){const a=R[i],b=R[j],w=Math.min(a[3],b[3])-Math.max(a[1],b[1]),h=Math.min(a[4],b[4])-Math.max(a[2],b[2]);if(w>3&&h>3&&w*h>.2*Math.min((a[3]-a[1])*(a[4]-a[2]),(b[3]-b[1])*(b[4]-b[2])))o.push(a[0]+'×'+b[0])}return[R.length,o]}"""
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    for st in L:
        g.goto(g.url.split('?')[0] + f'?manual=1&q=low&st={st}'); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
        g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0});window.st=n=>{for(let i=0;i<n;i++){__sv.sim.P[0].hp=100;__sv.step(1/60)}};__sv.start(0,3);const M=__sv.sim,s=M.P[0];M.mod=6;M.sm=M.bg=99;st(300);M.E.length=0;
          const y=window.Y0=__sv.cam.yaw;[[1,.5,9],[4,-.6,10],[14,1.4,7],[3,2.6,9],[8,-1.9,9]].forEach(([k,a,d])=>{const q=M.spawn(k,0,0);q.p.x=s.p.x+Math.sin(y+a)*d;q.p.z=s.p.z+Math.cos(y+a)*d;q.p.y=M.W.ground(q.p.x,q.p.z,s.p.y+1.5);q.cd=9});
          for(const a of [.25,-2.4])M.eg.push({id:M.id++,st:1,x:s.p.x+Math.sin(y+a)*5,y:s.p.y+.1,z:s.p.z+Math.cos(y+a)*5,vx:0,vy:0,vz:0,t:0});for(const i of [1,2]){const c=M.P[i];c.inv=0;M.hurt(c,999,c.p.x,c.p.z)}}""")
        for i, a in enumerate([0, 1.6, 3.14]):
            g.evaluate("a=>{for(let i=0;i<3;i++){__sv.cam.yaw=Y0+a;st(1);R0(1/60)}}", a); g.screenshot(path=f'{o}_{st}{i}.jpg', type='jpeg', quality=86); print('場所', st, '向き', i, g.evaluate(OV), flush=True)
    print(e[:2]); b.close()
