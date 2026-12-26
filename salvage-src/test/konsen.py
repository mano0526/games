# 混戦の中で 敵・予告・自分が 効果に 埋もれないか：konsen.py 出力の頭 場所 必殺の番号,…（雑魚7・オオグチ・カマドの前で 必殺。発動から .35／1.1／2.4秒の 3枚。-1＝必殺なし、-2＝大物が 自分と カメラの 間に 入る）
# MOD=2 霧・7 停電・9 大行進 で その海にして 撮る（夜の停電は 90コマ 待つ）
import sys, os; from shot import *
o, st, L = sys.argv[1:4]
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.B_={};window.MOD_=%s;__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0,fire:0,swim:0,jump:0,bomb:0,sp:0,put:0,...B_});
     window.st=n=>{const M=__sv.sim,s=M.P[0];for(let i=0;i<n;i++){s.hp=100;for(const c of M.P)if(c!==s)c.sp=0;__sv.step(1/60)}};
     window.go=k=>{__sv.start(0,3);const M=__sv.sim,s=M.P[0];M.mod=MOD_;M.sm=M.bg=99;st(200);M.E.length=0;if(k>=0)s.sk=k;s.sp=2;const y=__sv.cam.yaw;
      [0,0,0,12,0,0,0,1,7].forEach((k,i)=>{const e=M.spawn(k,0,0),a=y+(k===1?-.35:k===7?.38:(i%3-1)*.3),d=k===1?7:k===7?8:3.6+i*.4;e.p.x=s.p.x+Math.sin(a)*d;e.p.z=s.p.z+Math.cos(a)*d;e.p.y=M.W.ground(e.p.x,e.p.z,s.p.y+1.5);e.yaw=a+3.14;e.cd=.3});
      if(k===5||k===7){const c=M.P[1];c.inv=0;c.hp=1;M.hurt(c,99,c.p.x,c.p.z)} B_.fire=k<0?1:0;st(20);B_.sp=k>=0?1:0;st(6);B_.sp=0}}""".replace('MOD_=%s', 'MOD_=' + os.environ.get('MOD', '0')))
    for k in map(int, L.split(',')):
        g.evaluate("k=>go(k)", k)
        for i, n in enumerate([15, 45, 78]): g.evaluate("([n,k])=>{const I=()=>{if(k>-2)return;const M=__sv.sim,s=M.P[0],y=__sv.cam.yaw,e=M.E.filter(e=>!e.dead&&(e.k===1||e.k===7))[0];if(e){e.st=0;e.cd=9;e.p.x=s.p.x-Math.sin(y)*1.9;e.p.z=s.p.z-Math.cos(y)*1.9;e.p.y=s.p.y}};st(n-2);R0(1/60);for(let i=0;i<4;i++){I();st(1);R0(1/60)}}", [n, k]); g.screenshot(path=f'{o}_{st}_{k:02d}{i}.jpg', type='jpeg', quality=88)
        print(k, flush=True)
    print(e[:3]); b.close()
