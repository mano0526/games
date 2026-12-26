# ぬし（0 灯台の墨なぎ 1 牙のおどりこえ／2 オオグチ 3 トビ 4 モグリ 5 カマド）を 遊ぶ目線で 撮る（うごき ごとに 1枚）：oya.py 出力の頭 種類 場所
import sys, glob, os; from shot import *
o, v, st = sys.argv[1], int(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else '0'; [os.remove(f) for f in glob.glob(f'{o}{v}_*.jpg')]
with sync_playwright() as p:
    b, g, errs = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""async v=>{const m=await import('./salvage/src/com.js'),V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,4);const S=__sv.sim,s=S.P[S.me];S.o.bo=1;S.o.nv=v;S.res=[1,1,1].map(()=>({got:20,need:15,ok:true}));S.wave=2;S.setW(2);S.phase='play';S.pt=.05;S.got=S.need;
      __sv.bot=(S,c)=>{const I=m.think(S,s,1/60),b=S.boss;s.hp=Math.max(s.hp,60);if(!I)return{};if(b&&S.phase==='play'){const t=Math.atan2(b.p.x-s.p.x,b.p.z-s.p.z);c.yaw+=Math.atan2(Math.sin(t-c.yaw),Math.cos(t-c.yaw))*.12;c.pitch=.05}const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return{mx:-(I.mx*f[1]-I.mz*f[0]),mz:I.mx*f[0]+I.mz*f[1],fire:I.fire,swim:I.swim,jump:I.jump,at:I.at}}}""", v)
    g.evaluate("()=>{const S=__sv.sim;for(let i=0;i<4000&&!S.boss;i++)__sv.step(1/60)}"); print('来た', g.evaluate("[__sv.sim.wave,__sv.sim.phase,__sv.sim.boss&&__sv.sim.boss.k,__sv.state]"))
    def shot(n): import time; t0 = time.time(); g.evaluate("()=>{for(let i=0;i<2;i++){__sv.step(1/60);R0(1/60)}const gl=__sv.V.r?.getContext?.()||document.querySelector('canvas').getContext('webgl2');gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}"); print('描く', round(time.time() - t0, 1), flush=True); g.screenshot(path=f'{o}{v}_{n}.jpg', type='jpeg', quality=88)
    g.evaluate("()=>{for(let i=0;i<75;i++)__sv.step(1/60)}"); shot('0in') if not os.environ.get('NOIN') else 0
    if os.environ.get('IN'): g.evaluate("()=>{for(let i=0;i<60;i++)__sv.step(1/60)}"); shot('0in2'); print(errs[:3]); b.close(); sys.exit()
    if v == 0: L = [('1warn', 'b.st===6&&b.t>1'), ('2sweep', 'b.st===6&&b.t>2')]
    elif v == 1: L = [('1warn', 'b.st===5&&b.t>1'), ('2over', 'b.st===5&&b.t>1.75')]
    elif v == 5: L = [('1line', 'b.st===1&&b.rd===0&&b.n>4'), ('2ring', 'b.st===1&&b.rd===1&&b.n>7&&b.t>2'), ('3tired', 'b.st===2&&b.t>1')]
    elif v == 6: L = [('1up', 'b.st===1&&b.t>.7'), ('2slam', 'b.st===2&&b.t>.12'), ('3tired', 'b.st===3&&b.t>1')]
    else: L = [('1st1', 'b.st===1&&b.t>.6'), ('2st2', 'b.st===2&&b.t>.12' if v != 3 else "S.S.filter(q=>!q.dud).length>4"), ('3tired', ('b.st===3' if v != 3 else 'b.st===4') + '&&b.t>1.2')]
    for n, c in L:
        r = g.evaluate("c=>{const S=__sv.sim,f=new Function('b','S','return '+c);for(let i=0;i<2600;i++){__sv.step(1/60);const b=S.boss,s=S.P[S.me];if(!b)return 'いない';if(f(b,S)&&Math.hypot(b.p.x-s.p.x,b.p.z-s.p.z)<(b.k===7||b.k===5?26:14))return [b.st,+(b.hp/b.mx).toFixed(2),+S.t.toFixed(0)]}return 'こない '+[S.boss.st,S.boss.rd,S.boss.n,S.boss.t]}", c); print(n, r); shot(n)
        if os.environ.get('NR'): # ぬしの すぐ そばから（向きに あわせた 前・横・後ろ）。FX は 手前の 透かしを 切る
            for k, (f_, s_, h_) in dict(f=(6.5, 2.5, 2.6), s=(1, 7, 2.4), b=(-6, 3, 3.6)).items(): g.evaluate("a=>{const V=__sv.V,c=V.cam,b=__sv.sim.boss,n=Math.sin(b.yaw),q=Math.cos(b.yaw);V.cut=1;__sv.U.uNear.value=.3;__sv.U.uNr.value=0;c.position.set(b.p.x+n*a[0]+q*a[1],b.p.y+a[2],b.p.z+q*a[0]-n*a[1]);c.lookAt(b.p.x,b.p.y+1.7,b.p.z);c.updateMatrixWorld();R0(1/60);R0(1/60);R0(1/60)}", [f_, s_, h_]); g.screenshot(path=f'{o}{v}_{n}{k}.jpg', type='jpeg', quality=88)
        if os.environ.get('FAR'): g.evaluate("a=>{const V=__sv.V,c=V.cam;V.cut=1;const f=V.render;__sv.U.uNear&&(0);c.position.set(a[0],a[1],a[2]);c.lookAt(a[3],a[4],a[5]);c.updateMatrixWorld();R0(1/60);R0(1/60);R0(1/60)}", __import__('json').loads(os.environ['FAR'])); g.screenshot(path=f'{o}{v}_{n}F.jpg', type='jpeg', quality=88)
    print(errs[:3]); b.close()
