# さそう 瞬間の 絵（遊ぶ目線）：オオグチの 構え→突進。手前の 自分との 間に 大物 番号 が いる。lurev.py 出力の頭 番号
import sys, glob, os; from shot import *
O, k = sys.argv[1], int(sys.argv[2])
for f in glob.glob(O + '*.jpg'): os.remove(f)
with sync_playwright() as p:
    b, g, e = open_page(p, 'salvage.html?manual=1&q=low', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    r = g.evaluate("""k=>{__sv.start(0,1);const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};for(let i=0;i<420;i++)__sv.step(1/60);const S=__sv.sim,g=S.goal,s=S.P[0];S.E.length=0;const a=S.spawn(1,g.x-6.3,g.z+3),b=S.spawn(k,g.x-2,g.z+3);for(const q of[a,b]){q.p.y=S.W.ground(q.p.x,q.p.z,g.y+2);q.wet=0;q.lp=0}a.cd=0;let L=[];window.st=(n,d)=>{for(let i=0;i<n;i++){S.phase='play';s.p.x=g.x+1.8;s.p.z=g.z+3;s.hp=100;s.down=false;a.tg=s;a.rt=9;S.wt=30;S.E=S.E.filter(q=>q===a||q===b);if(a.st<2)b.p.x=g.x-2,b.p.z=g.z+3;b.cd=5;__sv.cam.yaw=-1.75;__sv.cam.pitch=.12;S.P.forEach((q,i)=>{if(i){q.p.x=g.x+9;q.p.z=g.z-5}});__sv.step(1/60);if(d&&i>n-4)R0(1/60)}return[a.st,+a.t.toFixed(2),a.p.x-g.x,b.hp]};let i=0;for(;i<600&&a.st!==1;i++)st(1);return i}""", k); print(r)
    for i, n in enumerate([34, 22, 30, 20]): print(g.evaluate('n=>st(n,1)', n)); g.screenshot(path=f'{O}{i}.jpg', quality=88, type='jpeg', timeout=90000)
    print(e[:3]); b.close()
