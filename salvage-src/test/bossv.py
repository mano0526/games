# ぬしを 横から（自由な カメラで）：bossv.py 出力の頭 種類 '[["b.st===1&&b.t>.7",横の角度,はなれ],…]' 場所
import sys, json, glob, os; from shot import *
o, v, L = sys.argv[1], int(sys.argv[2]), json.loads(sys.argv[3]); st = sys.argv[4] if len(sys.argv) > 4 else '0'; [os.remove(f) for f in glob.glob(f'{o}{v}_*.jpg')]
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""async v=>{const m=await import('./salvage/src/com.js'),V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,4);const S=__sv.sim,s=S.P[S.me];S.o.bo=1;S.o.nv=v;S.res=[1,1,1].map(()=>({got:20,need:15,ok:true}));S.wave=2;S.setW(2);S.phase='play';S.pt=.05;S.got=S.need;
      __sv.bot=(S,c)=>{const I=m.think(S,s,1/60);for(const q of S.P)q.hp=Math.max(q.hp,80);if(S.boss)S.boss.hp=Math.max(S.boss.hp,S.boss.mx*(window.HP||.8));if(!I)return{};const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return{mx:-(I.mx*f[1]-I.mz*f[0]),mz:I.mx*f[0]+I.mz*f[1],fire:I.fire,swim:I.swim,jump:I.jump,at:I.at}}}""", v)
    g.evaluate("()=>{const S=__sv.sim;for(let i=0;i<4000&&!S.boss;i++)__sv.step(1/60)}")
    for n, (c, a, d) in enumerate(L):
        r = g.evaluate("""([c,a,d])=>{const S=__sv.sim,f=new Function('b','S','return '+c);S.pt=60;for(let i=0;i<4000;i++){__sv.step(1/60);S.pt=60;const b=S.boss;if(b&&f(b,S)){document.querySelector('#hud').hidden=true;const C=__sv.V.cam,P=()=>{const w=b.yaw+a;C.position.set(b.p.x+Math.sin(w)*d,b.p.y+d*.32+1,b.p.z+Math.cos(w)*d);C.lookAt(b.p.x,b.p.y+1.6,b.p.z);C.updateMatrixWorld()};for(let j=0;j<3;j++){__sv.step(1/240);P();R0(1/60)}document.querySelector('#hud').hidden=false;return [b.st,+b.t.toFixed(2),+(b.sh||0).toFixed(0)]}}return 'こない'}""", [c, a, d]); print(n, r, flush=True); g.evaluate("document.querySelector('#hud').hidden=true"); g.screenshot(path=f'{o}{v}_{n}.jpg', type='jpeg', quality=88, timeout=90000); g.evaluate("document.querySelector('#hud').hidden=false")
    print(errs[:3]); b.close()
