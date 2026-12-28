# 特別な海 10〜13 の 絵（遊ぶ目線）： [ONE=1,2] python umiv.py 出力の頭 場所 海 [はば 高さ]
import sys, glob, os; from shot import *
O, st, sea = sys.argv[1], sys.argv[2], int(sys.argv[3]); ONE = os.environ.get('ONE', ''); W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (960, 540)
for f in glob.glob(f'{O}_[0-9]*.jpg'): os.remove(f)
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', W, H); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000); print(g.evaluate('__sv.err||0'))
    g.evaluate("""(sea)=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,4);const S=window.S=__sv.sim;S.mod=sea;S.tide0();S.goal=S.gp(S.wi.tide);S.newL();window.SUN=__sv.V.sun?0:0;const s=S.P[0];window.keep=()=>{s.hp=100;s.inv=1;for(let i=1;i<4;i++)S.P[i].ink=0};
      window.look=(x,z,pt)=>{__sv.cam.yaw=Math.atan2(x-s.p.x,z-s.p.z);if(pt!==undefined)__sv.cam.pitch=pt};
      window.at=(g,d)=>{let b=null,m=-9;for(let k=0;k<24;k++){const a=k*Math.PI/12,x=g.x+Math.sin(a)*d,z=g.z+Math.cos(a)*d,y=S.W.ground(x,z,g.y+.6);if(!(Math.abs(y-g.y)<1.2)||y<S.water)continue;const w=S.W.ray(x,y+1.6,z,-Math.sin(a),0,-Math.cos(a),d-1),c=S.W.ray(x,y+1.8,z,Math.sin(a),0,Math.cos(a),4);const v=(w?-5:0)+(c?-2:0)+(window.TO?Math.cos(a-Math.atan2(g.x-TO.x,g.z-TO.z)+Math.PI):0);if(v>m){m=v;b=[x,y,z]}}if(b){s.p.x=b[0];s.p.y=b[1]+.02;s.p.z=b[2];s.vx=s.vz=0}return !!b};
      window.run=(n,w)=>{for(let i=0;i<n;i++){keep();if(w)w();__sv.step(1/60)}for(let i=0;i<5;i++){if(w)w();__sv.step(1/60);R0(1/60)}return [S.phase,S.pt|0,S.E.filter(e=>e.k>25).map(e=>[e.k,e.st,+e.t.toFixed(1),Math.round(e.hp)]).join('|').slice(0,160)]};
      window.far=(d)=>{for(const e of S.E)if(e.k<26&&Math.hypot(e.p.x-s.p.x,e.p.z-s.p.z)<d)e.dead=1};run(230);}""", sea)
    def sh(n, js):
        if ONE and str(n) not in ONE.split(','): return
        print(n, g.evaluate(js)); g.screenshot(path=f'{O}_{n}.jpg', type='jpeg', quality=88, timeout=60000)
    K = "S.E.find(e=>e.k===%d)"
    if sea == 10:
        for i, y in ((5, 0), (6, 1)): sh(i, "()=>{const T=__sv.tat;at(S.goal,3.4);S.P[0].p.x=S.goal.x+%d;const r=run(40,()=>{look(T.x,T.z,.10);document.querySelectorAll('#ban').forEach(e=>e.style.display='none')});return [r,Math.round(T.x),Math.round(T.z),T.a]}" % (0 if y == 0 else -4))
        sh(1, "()=>{const e=S.E.find(e=>e.k===26);if(!e)return [S.phase,S.pt,S.mod,S.nT,S.nn,S.nd&&S.nd.length,S.wi.tide,S.goal,S.W.water];window.N=e.hm;window.TO=N;at(S.goal,3);const t=__sv;return run(20,()=>look(__sv.V.fx?N.x*3-S.goal.x*2:0,N.z*3-S.goal.z*2,.04))}")
        sh(2, "()=>{let i=0;window.TO=null;while(!(S.E.find(e=>e.k===26)||{}).st&&i++<200){keep();__sv.step(1/60)};at(N,4.2);return run(40,()=>{far(5);look(N.x,N.z,-.05)})}")
        sh(3, "()=>{const e=S.E.find(e=>e.k===26);S.kill(e,0);return run(16,()=>{far(5);look(N.x,N.z,-.05)})}")
        sh(4, "()=>{return run(60,()=>{far(5);look(N.x,N.z,-.12)})}")
    if sea == 11:
        sh(1, "()=>{at(S.goal,3);return run(200,()=>{const f=S.E.find(e=>e.k===27);look(f.p.x,f.p.z,.16)})}")
        sh(2, "()=>{const s=S.P[0];return run(120,()=>{let b=null,m=99;for(const e of S.E)if(e.k===28){const d=Math.hypot(e.p.x-s.p.x,e.p.z-s.p.z);if(d>1.8&&d<m){m=d;b=e}}if(b)look(b.p.x,b.p.z,.12)})}")
        sh(3, "()=>{at(S.goal,6.4);S.fr=0;S.pt=Math.min(S.pt,S.wi.time*.65);let i=0;while(S.E.find(e=>e.k===27).st!==2&&i++<900){keep();far(6);S.P[0].sp=0;S.E.find(e=>e.k===27).hp=9e3;__sv.step(1/60)}return run(100,()=>{far(6);look(S.goal.x,S.goal.z,.14)})}")
        sh(4, "()=>{const e=S.E.find(e=>e.k===27);S.kill(e,0);return run(30,()=>{far(6);look(S.goal.x,S.goal.z,.14)})}")
        sh(5, "()=>{at(S.goal,6.4);S.got=12;S.fr=0;S.pt=Math.min(S.pt+20,S.wi.time*.65);let i=0;while(S.E.find(e=>e.k===27).st!==4&&i++<1500){keep();far(6);S.P[0].sp=0;S.got=12;S.E.find(e=>e.k===27).hp=9e3;__sv.step(1/60)}return run(50,()=>{far(6);const f=S.E.find(e=>e.k===27);look(f.p.x,f.p.z,.14)})}") # 玉を 抱えて 逃げる
    if sea == 12:
        M = "()=>{const e=S.E.find(e=>e.k===29%s);if(!e)return 'なし';window.M=e;at(e.p,4);%s}"
        sh(1, M % ('', "e.st=0;e.t=0;return run(80,()=>{far(4);look(M.p.x,M.p.z,-.1)})"))
        sh(2, "()=>run(70,()=>{far(4);look(M.p.x,M.p.z,-.1)})")
        sh(3, "()=>{const s=S.P[0];S.O.push({p:[M.p.x,M.p.y+3,M.p.z],v:[0,-2,0],t:0,h:0,o:0,r:2.9,dm:190});return run(20,()=>{far(4);look(M.p.x,M.p.z,-.1)})}")
        sh(4, "()=>run(26,()=>{far(4);look(M.p.x,M.p.z,-.1)})")
    if sea == 13:
        sh(1, "()=>{at(S.goal,4);S.hk=0;S.hkT=99;S.ms=S.sp();return run(420,()=>look(S.ms[0],S.ms[1],-.06))}")
        sh(2, "()=>{return run(150,()=>{const e=S.E.find(e=>e.gd);if(e)look(e.p.x,e.p.z,-.1)})}")
    print(e[:4]); b.close()
