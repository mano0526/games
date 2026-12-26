# 大物を 近くから 撮る：foev.py 出力 段 "種類:状態:秒[:追加JS]" …（e＝その敵。止めた状態を 撮る）
import sys; from shot import *; from PIL import Image
o, lv = sys.argv[1:3]; A = []
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=mid&st=0', 640, 480); g.wait_for_function('window.__sv&&__sv.ready', timeout=110000)
    g.evaluate("""lv=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.PICK.lv=[lv,lv,lv,lv];__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0});__sv.start(0,0);__sv.sim.mod=0;for(let i=0;i<260;i++)__sv.step(1/60);document.querySelector('#hud').style.display='none';__sv.U.uNr.value=0;__sv.U.uNear.value=.3;
     window.go=(k,st,t,js,d)=>{const M=__sv.sim,s=M.P[0];M.E.length=0;M.S.length=0;M.sm=M.bg=99;const e=M.spawn(k,0,0),q=M.goal;const B=M.L.start[0];e.p.x=B[0]+(window.OX||0);e.p.z=B[1]+(window.OZ||0);e.p.y=M.W.ground(e.p.x,e.p.z,9)+(k===3?1.9:0);e.gr=1;e.yaw=.5;M.P.forEach((c,i)=>{c.p.x=e.p.x+9+i;c.p.z=e.p.z+7;c.hp=100;c.cd=9;c.ink=0});
      const P=[e.p.x,e.p.y,e.p.z],Y=.5;const hold=()=>{e.p.x=P[0];e.p.y=P[1];e.p.z=P[2];e.yaw=Y;e.vx=e.vz=0;e.st=st;M.P.forEach(c=>{c.hp=100;c.cd=9;c.ink=0})};e.t=0;hold();eval(js||'');for(let i=0;i<90;i++){hold();e.cd=9;e.t=Math.min(t,e.t+1/60);const T=e.t;__sv.step(1/60);e.t=T}
      hold();const c=__sv.V.cam;c.position.set(P[0]+Math.sin(Y+.55)*d,P[1]+2.1,P[2]+Math.cos(Y+.55)*d);c.lookAt(P[0],P[1]+1.1,P[2]);c.updateMatrixWorld();__sv.V.cut=1;for(let i=0;i<4;i++)R0(1/60)}}""", int(lv))
    for i, a in enumerate(sys.argv[3:]):
        q = a.split(':', 3); g.evaluate("a=>go(...a)", [int(q[0]), int(q[1]), float(q[2]), q[3] if len(q) > 3 else '', 5.2]); f = f'{o}_{i}.jpg'; g.screenshot(path=f, type='jpeg', quality=90, timeout=90000); A.append(Image.open(f))
    print(errs[:3]); b.close()
n = min(3, len(A)); I = Image.new('RGB', (640 * n, 480 * -(-len(A) // n))); [I.paste(a, (640 * (i % n), 480 * (i // n))) for i, a in enumerate(A)]; I.save(o + '.jpg', quality=88)
