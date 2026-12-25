# 自分を 見失う割合：cam.py 場所 段 種 秒（自動の人の後ろを 本物のカメラが 追う。絵は 描かない）
import sys, json; sys.path.insert(0, '/home/user/games/salvage-src/test'); from shot import *
st, lv, sd, sec = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 480, 270); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""([lv,sd])=>{let r=sd*7919+1;Math.random=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff;__sv.PICK.lv=[lv,lv,lv,lv];__sv.V.render=()=>{};
      __sv.bot=(S,cam)=>{const s=S.P[S.me];let t=s.yaw,pt=-.12;let e=null,bd=12;for(const q of S.E){const d=Math.hypot(q.p.x-s.p.x,q.p.z-s.p.z);if(d<bd){bd=d;e=q}}if(e){t=Math.atan2(e.p.x-s.p.x,e.p.z-s.p.z);pt=-Math.atan2(s.p.y+1.4-e.p.y-1,Math.max(bd,1.5))}
        const w=Math.atan2(Math.sin(t-cam.yaw),Math.cos(t-cam.yaw));cam.yaw+=w*.14;cam.pit+=(pt-cam.pit)*.1;const k=cam.ca|0;if(k!==C.ca){C.ca=k;C.sw++}return{}};
      window.C={n:0,near:0,hid:0,run:0,mx:0,ca:0,sw:0,at:[]};window.go=w=>{__sv.start(w);const S=__sv.sim;S.P[S.me].com=true;S.P[S.me].pro=1};
      window.run=k=>{for(let i=0;i<k;i++){__sv.step(1/30);const S=__sv.sim,s=S.P[S.me];if(!S||s.down||S.over||__sv.state!=='play'||s.swim)continue;const c=__sv.V.cam.position;C.n++;const L=[[.35],[.95],[1.4]].map(([h])=>{const x=s.p.x-c.x,y=s.p.y+h-c.y,z=s.p.z-c.z,l=Math.hypot(x,y,z);return[l,S.W.ray(c.x,c.y,c.z,x/l,y/l,z/l,l-.05,{rail:1})?1:0]});const d=L[1][0],h=L[0][1]+L[1][1]+L[2][1];const bad=d<1.35?1:h>=3?2:0;if(bad===1)C.near++;if(bad===2)C.hid++;if(bad){C.run++;C.mx=Math.max(C.mx,C.run);if(C.run===9)C.at.push([bad,+s.p.x.toFixed(1),+s.p.y.toFixed(1),+s.p.z.toFixed(1),+cam_().toFixed(1)])}else C.run=0}};window.cam_=()=>{let y=0;const f=__sv.V.cam.getWorldDirection(__sv.V.cam.position.clone());return Math.atan2(f.x,f.z)}}""", [lv, sd])
    for w in range(3):
        g.evaluate('w=>go(w)', w)
        for i in range(sec // 3): g.evaluate('()=>run(30)')
    r = g.evaluate('C'); n = max(1, r['n']); print(f"場所{st} 種{sd} {n}コマ 近すぎて 消える {r['near']/n*100:.1f}% かくれる {r['hid']/n*100:.1f}% いちばん長く {r['mx']/30:.1f}秒 カメラの切りかえ 1分に {r['sw']/n*1800:.1f}回", json.dumps(r['at'][:14]), errs[:3]); b.close()
