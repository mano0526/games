# 照準の そばを ふさいだ 仲間が うすくなるか：mate.py 出力の頭（0・2＝切った時、1・3＝いま）
import sys; from shot import *
o=sys.argv[1]
with sync_playwright() as p:
    b,g,e=open_page(p,'salvage.html?manual=1&q=mid',960,540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=60000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,0);const S=__sv.sim;for(const s of S.P){s.c=null;if(s.i!==S.me)Object.defineProperty(s,'swim',{get:()=>false,set(){}})}S.o.human=[0,1,2,3];__sv.bot=(S,c)=>{c.yaw=0;c.pitch=.05;c.pit=-.05;return{fire:true}};for(let i=0;i<240;i++)__sv.step(1/60);
     window.PL=(mx,mz,fade)=>{const s=S.P[S.me],f=[Math.sin(__sv.cam.yaw),Math.cos(__sv.cam.yaw)],r=[-f[1],f[0]];for(let k=0;k<30;k++){S.E.forEach(e=>e.dead=1);let j=0;for(const q of S.P)if(q!==s){const a=j++?14+j:0;q.down=false;q.hp=100;q.p.x=s.p.x+(a?-r[0]*a:r[0]*mx+f[0]*mz);q.p.z=s.p.z+(a?-r[1]*a:r[1]*mx+f[1]*mz);q.p.y=s.p.y;q.yaw=__sv.cam.yaw}__sv.step(1/60);if(!fade)__sv.U.uFd.value.forEach(w=>w.z=0);if(k>24)R0(1/60)}return __sv.U.uFd.value.map(w=>+w.z.toFixed(2))}}""")
    n=0
    for a in ((.55,.3),(.45,-1.2)):
        for f in (0,1): print(a,f,g.evaluate("a=>PL(...a)",[*a,f]),flush=True); g.screenshot(path=f'{o}_{n}.jpg',type='jpeg',timeout=170000); n+=1
    print(e); b.close()
