# 大ガニの海・ヤグラ・濃霧の 絵（遊ぶ目線）： python kaniv.py 出力の頭 場所 kani|yagu|kiri [荒れ%]
import sys, glob, os; from shot import *
O, st, md = sys.argv[1], sys.argv[2], sys.argv[3]; pc = int(sys.argv[4]) if len(sys.argv) > 4 else 77
for f in glob.glob(f'{O}_{md}*.jpg'): os.remove(f)
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""([md,pc])=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,4);const S=__sv.sim;S.setW(1);S.mod=md==='kani'?8:md==='kiri'?2:0;S.wave=1;const s=S.P[0];window.keep=()=>{s.hp=100;s.inv=1};
      window.look=(x,z,pt)=>{__sv.cam.yaw=Math.atan2(x-s.p.x,z-s.p.z);if(pt!==undefined)__sv.cam.pitch=pt};
      window.run=(f,n=1500,w)=>{for(let i=0;i<n;i++){keep();if(w)w();__sv.step(1/60);if(f(S))break}for(let i=0;i<4;i++){if(w)w();__sv.step(1/60);R0(1/60)}return S.E.filter(e=>e.k===15||e.k===19).map(e=>[e.k,e.st,+e.t.toFixed(1),+e.p.x.toFixed(1),+e.p.y.toFixed(1),+e.p.z.toFixed(1),e.sh])};run(S=>S.phase==='play');}""", [md, pc])
    def sh(n, js): print(n, g.evaluate(js)); g.screenshot(path=f'{O}_{md}{n}.jpg', type='jpeg', quality=88, timeout=60000)
    if md == 'kani':
        W = "()=>{const e=S.E.find(e=>e.k===15);if(e)look(e.p.x,e.p.z,-.05)}"
        g.evaluate("()=>{window.S=__sv.sim}")
        sh('1', "()=>run(S=>{const e=S.E.find(e=>e.k===15);if(e&&e.gr&&!e.wet&&e.tg!==S.P[0]&&!e.climb){e.tg=S.P[0];e.bs=1}return e&&e.st===0&&e.bs===1&&e.gr&&!e.wet&&Math.hypot(e.p.x-S.P[0].p.x,e.p.z-S.P[0].p.z)<7.5},2600," + W + ")")
        sh('2', "()=>run(S=>{const e=S.E.find(e=>e.k===15);if(e){e.tg=S.P[1];e.bs=2}return e&&e.st===0&&e.t>1.5},900," + W + ")")
        sh('3', "()=>run(S=>{const e=S.E.find(e=>e.k===15);if(e&&e.gr&&!e.wet&&e.st<3)e.mine<=0||S.topple(e);return e&&e.st===3&&e.t>.8},900," + W + ")")
    elif md == 'yagu':
        W = "()=>{const e=S.E.find(e=>e.k===19);if(e)look(e.p.x,e.p.z,-.02)}"
        g.evaluate("()=>{window.S=__sv.sim;S.spawn(19,0,20);const e=S.E.find(e=>e.k===19),q=S.P[0],h=e.hm,l=Math.hypot(h.x,h.z)||1;q.p.x=h.x*(1-7/l);q.p.z=h.z*(1-7/l);q.p.y=S.W.ground(q.p.x,q.p.z,h.y+1)+.1}")
        for i, (a, t) in enumerate((('1', 1.0), ('1', 1.6), ('2', .5))): sh(str(i + 1), "()=>run(S=>{const e=S.E.find(e=>e.k===19);if(e){e.sh=300;if(e.st===0&&!e.lp)e.cd=0;if(e.st)e.tg=S.P[0]}return e&&e.st===%s&&e.t>%s},900,%s)" % (a, t, W))
        sh('4', "()=>run(S=>{const e=S.E.find(e=>e.k===19);return e&&e.st===2&&e.t>1.2},900,()=>{const e=S.E.find(e=>e.k===19);if(e)look(e.p.x+Math.cos(e.yaw)*9,e.p.z-Math.sin(e.yaw)*9,-.02)})")
        sh('5', "()=>{const e=S.E.find(e=>e.k===19);S.hit(e,90,0,e.p.x,e.p.y+.3,e.p.z,e.p.x-S.P[0].p.x,e.p.z-S.P[0].p.z,0,'w');let n=0;return run(()=>++n>12,60,%s)}" % W)
    else:
        g.evaluate("()=>{window.S=__sv.sim}"); sh('1', "()=>{let n=0;return run(()=>++n>420,500)}"); sh('2', "()=>{let n=0;look(S.goal.x,S.goal.z,-.05);return run(()=>++n>240,500)}")
    print(e[:3]); b.close()
