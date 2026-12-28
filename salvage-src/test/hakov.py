# ツヅラ・カラカサ・雨玉・雨の 絵：[ONE=1,2] python hakov.py 出力の頭 場所 [はば 高さ]  1〜4 近く／5〜8 遊ぶ目線
import sys, os; from shot import *
O, st = sys.argv[1], sys.argv[2]; W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (800, 500); ONE = os.environ.get('ONE', '')
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q={os.environ.get("Q", "low")}&st={st}', W, H); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,3);const S=window.S=__sv.sim;for(let i=0;i<300;i++)__sv.step(1/60);window.sp=S.spawn.bind(S);S.spawn=(k,...a)=>k===32?sp(k,...a):({p:{},hp:1,mx:1});window.U=__sv.U;const s=S.P[0];
      window.keep=()=>{S.P.forEach((q,i)=>{q.inv=1e9;q.down=false;if(i)q.ink=0});S.pt=60;for(const e of S.E)if(e.k<30)e.dead=1};
      window.put=(k,d)=>{for(const e of S.E)e.dead=1;S.S.length=0;keep();__sv.step(1/60);const G=S.goal,q=S.dry(G.x+4,G.z+3);window.E=sp(k,q.x,q.z);E.p.y=q.y+(k===31?3:0);E.gr=1;E.cd=0;E.age=10;let a=0,m=-9;for(let i=0;i<24;i++){const b=i*Math.PI/12,x=q.x+Math.sin(b)*d,z=q.z+Math.cos(b)*d,y=S.W.ground(x,z,q.y+1);if(Math.abs(y-q.y)>.6)continue;const w=S.W.ray(q.x,q.y+1.5,q.z,Math.sin(b),0,Math.cos(b),d+4.5);const v=w?w.t:d+4.5;if(v>m){m=v;a=b}}s.p.x=q.x+Math.sin(a)*d;s.p.z=q.z+Math.cos(a)*d;s.p.y=S.W.ground(s.p.x,s.p.z,q.y+1);for(let i=1;i<4;i++){S.P[i].p.x=q.x-14;S.P[i].p.z=q.z-9}E.tg=s;E.yaw=a};
      window.go=(f,n)=>{let i=0;while(i++<n){keep();s.vx=s.vz=0;__sv.cam.yaw=Math.atan2(E.p.x-s.p.x,E.p.z-s.p.z);__sv.cam.pitch=-.02+Math.atan2(E.p.y-s.p.y,8)*.7;__sv.step(1/60);if(f(E))break}return[E.k,E.st,+E.t.toFixed(2),+E.jaw.toFixed(2),[E.p.x,E.p.y,E.p.z].map(v=>+v.toFixed(1))]};
      window.near=(f,r,y,m)=>{const V=__sv.V,c=V.cam,n=Math.sin(E.yaw),q=Math.cos(E.yaw);V.cut=1;U.uNear.value=.3;U.uNr.value=0;c.position.set(E.p.x+n*f+q*r,E.p.y+y,E.p.z+q*f-n*r);c.lookAt(E.p.x,E.p.y+m,E.p.z);c.updateMatrixWorld();R0(1/60);R0(1/60);R0(1/60)};window.eye=()=>{for(let i=0;i<4;i++){__sv.step(1/60);R0(1/60)}}}""")
    def sh(n, js):
        if ONE and str(n) not in ONE.split(','): return
        print(n, g.evaluate(js), errs[:2], flush=True); g.evaluate("document.body.classList.toggle('cine',%d)" % (n < 5)); g.screenshot(path=f'{O}_{n}.jpg', type='jpeg', quality=88, timeout=60000)
    sh(1, "()=>{put(30,9);E.cd=9;const r=go(e=>0,20);near(3.6,2.4,2.4,1.2);return r}")
    sh(2, "()=>{put(30,9);const r=go(e=>e.st===1&&e.t>1.35,200);near(3.0,2.2,3.4,1.5);const m=E.f.m4.elements;return [r,'受け皿の 高さ',[.46,.368,.1].reduce((a,v,i)=>a+v*m[i*4+1],m[13])-E.p.y,'横',Math.hypot(.46*m[0],.46*m[2])]}")
    sh(3, "()=>{put(31,8);E.cd=9;const r=go(e=>0,60);near(3.4,2.4,-.6,0);return r}")
    sh(4, "()=>{put(31,8);const r=go(e=>e.st===1&&e.t>1.3,200);near(3.8,2.6,.6,.3);return r}")
    sh(5, "()=>{put(30,8);const r=go(e=>e.st===1&&e.t>1.5,200);eye();return r}")
    sh(6, "()=>{put(31,8);const r=go(e=>e.st===1&&e.t>1.9,200);eye();return r}")
    sh(7, "()=>{put(31,9);E.cd=99;go(e=>0,30);eye();return 1}")
    sh(8, "()=>{put(31,7);go(e=>e.st===1&&e.t>1.4,200);E=S.E.find(e=>e.k===32);const s=S.P[0];const r=go(e=>e.st===1&&e.t>2.2,900);const y0=S.W.ground(E.p.x,E.p.z,E.p.y);for(let i=0,m=-9;i<24;i++){const b=i*Math.PI/12,x=E.p.x+Math.sin(b)*7,z=E.p.z+Math.cos(b)*7,y=S.W.ground(x,z,y0+1);if(Math.abs(y-y0)>.6)continue;const w=S.W.ray(E.p.x,y0+1.5,E.p.z,Math.sin(b),0,Math.cos(b),11),v=w?w.t:11;if(v>m){m=v;s.p.x=x;s.p.z=z;s.p.y=y}}for(const e of S.E)if(e.k===31)e.dead=1;const Y=E;E={p:{x:Y.p.x,y:s.p.y+1.2,z:Y.p.z},k:32,st:1,t:2,jaw:0};Y.t=2.5;go(e=>0,70);eye();return r}")
    b.close()
