# 同士討ちの 絵：オオグチの 突進が カカエ／タテ／オオグチに 当たる 瞬間を コマ送り。clashv.py 出力の頭 番号
import sys, glob, os; from shot import *
O, k = sys.argv[1], int(sys.argv[2])
for f in glob.glob(O + '*.jpg'): os.remove(f)
with sync_playwright() as p:
    b, g, e = open_page(p, 'salvage.html?manual=1&q=low', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""k=>{__sv.start(0,1);const R=__sv.V.render;window.R_=R;__sv.V.render=()=>{};for(let i=0;i<60*7;i++)__sv.step(1/60);const S=__sv.sim,g=S.goal,s=S.P[0];S.E.length=0;const a=S.spawn(1,g.x-6.3,g.z+3),b=S.spawn(k,g.x-2,g.z+3);for(const q of[a,b]){q.p.y=S.W.ground(q.p.x,q.p.z,g.y+2);q.wet=0;q.lp=0}a.cd=0;window.H=()=>{S.phase='play';s.p.x=g.x+1.8;s.p.z=g.z+3;s.hp=100;a.tg=s;a.rt=9;S.wt=30;S.E=S.E.filter(q=>q===a||q===b);if(!window.C_)b.p.x=g.x-2,b.p.z=g.z+3;b.cd=5;__sv.cam.yaw=-1.75;__sv.cam.pitch=.12;S.P.forEach((q,i)=>{if(i){q.p.x=g.x+9;q.p.z=g.z-5}});};let i=0;const E=[];const c=S.clash.bind(S);S.clash=(...q)=>{const r=c(...q);if(r)window.C_=1;return r};for(;i<400&&!window.C_;i++){H();__sv.step(1/60)}window.N_=i;__sv.V.render=()=>{};window.R0=()=>{const V=__sv.V,c=V.cam,g=S.goal;V.cut=1;c.position.set(g.x-2.5,g.y+2.6,g.z+10.5);c.lookAt(g.x-2.6,g.y+.9,g.z+3);c.updateMatrixWorld();R_.call(V,1/60)}}""", k); g.evaluate("document.body.classList.add('cine')")
    print('当たった コマ', g.evaluate('window.N_'))
    for i, n in enumerate([1, 4, 8, 14, 20]): g.evaluate('n=>{for(let i=0;i<n;i++){H();__sv.step(1/60);if(i>n-4)R0()}}', n); g.screenshot(path=f'{O}{i}.jpg', quality=85, type='jpeg', timeout=90000)
    print(e[:3]); b.close()
