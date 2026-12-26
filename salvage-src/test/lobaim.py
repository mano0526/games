# 投げ入れ：炉を 画面の まん中に 見ている時、ちゃんと 入る ねらいに なるか（場所×まわり×上下の向き）： python lobaim.py [場所,…]
import sys; from shot import *
with sync_playwright() as p:
    for st in (sys.argv[1] if len(sys.argv) > 1 else '0,1,2,3,4').split(','):
        b, g, errs = open_page(p, 'salvage.html?manual=1&q=low&st=' + st, 640, 360); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
        r = g.evaluate("""()=>{__sv.V.render=()=>{};__sv.start(0,0);for(let i=0;i<430;i++)__sv.step(1/60);const S=__sv.sim;S.flow=()=>{};S.phase='play';S.pt=60;S.E.length=0;S.P.forEach((q,i)=>{if(i){q.com=false;q.p.x=S.goal.x-40}});const s=S.P[0],g=S.goal,o={};s.ink=100;let ex=[];
        for(const d of [4,6,8,10])for(const pit of [-.8,-.5,-.25,0,.25]){let n=0,ok=0,wall=0;for(let a=0;a<6.28;a+=.3){const x=g.x+Math.cos(a)*d,z=g.z+Math.sin(a)*d,y=S.W.ground(x,z,g.y+1),q={x,y,z};if(Math.abs(y-g.y)>.4||S.W.push(q,.5,1.6,.5))continue;S.pt=60;s.down=false;s.vx=s.vz=0;s.p.x=x;s.p.z=z;s.p.y=y+.02;s.carry=2;__sv.cam.yaw=Math.atan2(g.x-x,g.z-z);__sv.cam.pit=pit;for(let i=0;i<14;i++){s.p.x=x;s.p.z=z;__sv.cam.yaw=Math.atan2(g.x-x,g.z-z);__sv.step(1/60)}
          s.lh=0;const I=__sv.bot;__sv.bot=()=>({put:true});__sv.step(1/60);__sv.step(1/60);const L=S.lobT(s),dx=g.x-x,dz=g.z-z,an=Math.atan2(s.at[0]-x,s.at[2]-z)-Math.atan2(dx,dz);const w=S.W.ray(x,s.p.y+1.7,z,dx/d,.02,dz/d,d-1.6,{rail:1});n++;if(L[0])ok++;else if(w)wall++;else if(ex.length<6)ex.push([d,pit,+Math.atan2(Math.sin(an),Math.cos(an)).toFixed(2),+Math.hypot(s.at[0]-x,s.at[2]-z).toFixed(1)]);S.phase='x';__sv.bot=()=>({put:false});__sv.step(1/60);S.phase='play';__sv.bot=I}o[d+'m '+pit]=[n,ok,wall].join('/')}return[o,ex]}""")
        print('場所', st, '数/入る/壁', r[0], '\n  だめな例（きょり,上下,ずれ,見ている先まで）', r[1], errs[:2], flush=True); b.close()
