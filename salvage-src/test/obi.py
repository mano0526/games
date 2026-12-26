# オビナガが 追ってくる 姿を 撮る：obi.py 出力 秒,秒,…（場所1・ふつう）
import sys; from shot import *; from PIL import Image
o, ts = sys.argv[1], [float(x) for x in sys.argv[2].split(',')]; A = []
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=mid&st=0', 960, 540); g.wait_for_function('window.__sv&&__sv.ready', timeout=110000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0});__sv.start(0,0);const M=__sv.sim;M.mod=0;for(let i=0;i<260;i++)__sv.step(1/60);document.querySelector('#hud').style.display='none';__sv.U.uNr.value=0;__sv.U.uNear.value=.3;M.E.length=0;const B=M.L.start[0];const e=window.OE=M.spawn(17,B[0]-7,B[1]-1);e.p.y=M.W.ground(e.p.x,e.p.z,9);window.T_=0;
     window.go=(t)=>{while(T_<t){M.sm=M.bg=99;M.S.length=0;M.P.forEach((c,i)=>{const a=T_*.55+i*.35;c.p.x=B[0]+Math.sin(a)*3.4;c.p.z=B[1]+Math.cos(a)*3.4;c.hp=100;c.cd=9;c.ink=0;c.down=false;c.inv=9});__sv.step(1/60);T_+=1/60}
      const h=OE.hd,q=OE.p,x=(h.x+q.x)/2,z=(h.z+q.z)/2,c=V.cam;let dx=-(q.z-h.z),dz=q.x-h.x,l=Math.hypot(dx,dz)||1;c.position.set(x+dx/l*6.4,h.y+3,z+dz/l*6.4);c.lookAt(x,h.y+.7,z);c.updateMatrixWorld();V.cut=1;for(let i=0;i<4;i++)R0(1/60);return [OE.st,OE.t,h,q]}}""")
    for i, t in enumerate(ts): print(g.evaluate("t=>go(t)", t)); f = f'{o}_{i}.jpg'; g.screenshot(path=f, type='jpeg', quality=90, timeout=90000); A.append(Image.open(f))
    print(errs[:3]); b.close()
I = Image.new('RGB', (1920, 540 * -(-len(A) // 2))); [I.paste(a, (960 * (i % 2), 540 * (i // 2))) for i, a in enumerate(A)]; I.save(o + '.jpg', quality=88)
