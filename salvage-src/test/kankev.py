# 間欠泉の 絵（遊ぶ目線）： python kankev.py 出力の頭 場所 [はば 高さ]
import sys, glob, os; from shot import *
O, st = sys.argv[1], sys.argv[2]; ONE = os.environ.get('ONE', ''); W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (960, 540)
for f in glob.glob(f'{O}_[0-9]*.jpg'): os.remove(f)
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', W, H); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,4);const S=window.S=__sv.sim;S.mod=4;S.tide0();const s=S.P[0];window.keep=()=>{s.hp=100;s.inv=1;for(let i=1;i<4;i++)S.P[i].ink=0};
      window.look=(x,z,pt)=>{__sv.cam.yaw=Math.atan2(x-s.p.x,z-s.p.z);if(pt!==undefined)__sv.cam.pitch=pt};
      window.at=(i,d)=>{const g=S.ge[i];let b=null,m=-9;for(let k=0;k<16;k++){const a=k*Math.PI/8,x=g.x+Math.sin(a)*d,z=g.z+Math.cos(a)*d,y=S.W.ground(x,z,g.y+.6);if(!(Math.abs(y-g.y)<.3))continue;const w=S.W.ray(x,y+1.6,z,-Math.sin(a),0,-Math.cos(a),d-1);const c=S.W.ray(x,y+1.8,z,Math.sin(a),0,Math.cos(a),4);const v=(w?-5:0)+(c?-2:0);if(v>m){m=v;b=[x,y,z]}}if(b){s.p.x=b[0];s.p.y=b[1]+.02;s.p.z=b[2];s.vx=s.vz=0}return !!b};
      window.run=(n,w)=>{for(let i=0;i<n;i++){keep();if(w)w();__sv.step(1/60)}for(let i=0;i<5;i++){if(w)w();__sv.step(1/60);R0(1/60)}return [S.yH,S.ge.map(g=>g.st).join(''),S.E.filter(e=>e.k===9).map(e=>[+e.age.toFixed(1),e.st,Math.round(e.hp)])]};run(330);}""")
    def sh(n, js):
        if ONE and str(n) not in ONE: return
        print(n, g.evaluate(js)); g.screenshot(path=f'{O}_{n}.jpg', type='jpeg', quality=88, timeout=60000)
    L = "()=>{const g=S.ge[window.I];look(g.x,g.z,%s)}"
    sh(1, "()=>{window.I=S.ge.findIndex((g,i)=>i!==S.yH&&!g.st&&at(i,3.4));at(I,3.4);run(20,%s);const g=S.ge[I],a=Math.atan2(S.P[0].p.x-g.x,S.P[0].p.z-g.z)+.7,c=__sv.V.cam;for(const q of __sv.SQ||[])q.visible=false;c.position.set(g.x+Math.sin(a)*1.9,g.y+1.25,g.z+Math.cos(a)*1.9);c.lookAt(g.x,g.y+.05,g.z);c.updateMatrixWorld();__sv.U.uNear&&(__sv.U.uNear.value=.3);__sv.U.uNr&&(__sv.U.uNr.value=0);for(let i=0;i<4;i++)R0(1/60);return 1}" % (L % '-.22'))
    sh(2, "()=>{const n=[1,2,3].map(v=>S.ge.findIndex((g,i)=>i!==S.yH&&!g.st&&S.glv(g,S.ge[S.yH])===v));window.N=n;window.I=n[2];at(I,6);S.gopen(I);return run(50,%s)}" % (L % '.02'))
    sh(3, "()=>{window.I=N[0];at(I,6);S.gopen(I);return run(50,%s)}" % (L % '.0'))
    sh(4, "()=>{window.I=S.yH;at(I,6.5);S.gopen(I);return run(26,%s)}" % (L % '.0'))
    sh(5, "()=>run(50,()=>{const e=S.E.find(e=>e.k===9);if(e){look(e.p.x,e.p.z,-.02)}})")
    print(e[:3]); b.close()
