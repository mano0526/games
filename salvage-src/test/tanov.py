# 合図「玉を たのむ」の 絵：本物の F キーで。見ていない時は 集合・見ている時は たのむ。tanov.py 出力の頭
import sys, glob, os; from shot import *
O = sys.argv[1]
for f in glob.glob(O + '*.jpg'): os.remove(f)
with sync_playwright() as p:
    b, g, e = open_page(p, 'salvage.html?manual=1&q=low', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""()=>{__sv.start(0,1);const V=__sv.V,S=__sv.sim,G=S.goal;window.R0=V.render.bind(V);V.render=()=>{};window.X=[];const q=S.sig.bind(S);S.sig=(...a)=>{const r=q(...a);X.push([a[0],a[1],r]);return r};for(let i=0;i<420;i++)__sv.step(1/60);S.E.length=0;S.eg.length=0;S.egg(G.x-3,G.y+1,G.z+6.5,.1);window.PT=.12;window.st=(n,yaw)=>{for(let i=0;i<n;i++){S.phase='play';S.E.length=0;S.wt=30;const s=S.P[0];s.p.x=G.x+4;s.p.z=G.z+3;s.hp=100;if(yaw!==undefined)__sv.cam.yaw=yaw;__sv.cam.pitch=PT;if(window.HD)S.P.forEach((c,i)=>{if(i){c.p.x=G.x+7;c.p.z=G.z-4+i}});__sv.step(1/60);if(i>n-4)R0(1/60)}return S.eg.map(g=>g.st)};}""")
    def key(a, n): g.keyboard.down('f'); g.evaluate('a=>st(3,a)', a); g.keyboard.up('f'); g.evaluate('([a,n])=>st(n,a)', [a, n])
    g.evaluate("window.HD=1;st(60,1.2)"); key(1.2, 80); print('見ていない', g.evaluate("JSON.stringify(X)"))
    a = g.evaluate('''()=>{const S=__sv.sim,q=S.eg[0],c=__sv.V.cam,E=[0,0];let y=Math.atan2(q.x-S.P[0].p.x,q.z-S.P[0].p.z);for(let i=0;i<60;i++){st(1,y);c.updateMatrixWorld();const v=c.position.clone().set(q.x,q.y+.15,q.z).project(c);y-=v.x*.35;E[0]=v.x;E[1]=v.y}window.E_=E;return y}'''); print('照準との ずれ', g.evaluate('E_')); key(a, 1); g.evaluate('window.HD=0'); print('見ている', g.evaluate('a=>(st(14,a),JSON.stringify([X,__sv.sim.cmd]))', a)); g.screenshot(path=O + '0.jpg', type='jpeg', quality=88, timeout=90000)
    print('玉', g.evaluate("a=>st(150,a)", a)); g.screenshot(path=O + '1.jpg', type='jpeg', quality=88, timeout=90000); print(e[:3]); b.close()
