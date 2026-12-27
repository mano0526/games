# 重なる海の 絵：kasv.py 出力の頭 場所 海,重なり … （はじまりの 名前と、12秒後の 遊ぶ目線）
import sys, glob, os; from shot import *
O, st, L = sys.argv[1], sys.argv[2], sys.argv[3:]
for f in glob.glob(O + '_*.jpg'): os.remove(f)
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""async()=>{const m=await import('./salvage/src/com.js'),V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.bot=(S,c)=>{const s=S.P[S.me??0],I=m.think(S,s,1/60)||{};if(I.at){const q=Math.atan2(I.at[0]-s.p.x,I.at[2]-s.p.z);c.yaw+=Math.atan2(Math.sin(q-c.yaw),Math.cos(q-c.yaw))*.12}const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return{...I,mx:-((I.mx||0)*f[1]-(I.mz||0)*f[0]),mz:(I.mx||0)*f[0]+(I.mz||0)*f[1]}};
      window.go=(m,v)=>{__sv.start(0,1);const S=__sv.sim;S.o.end=1;S.wave=4;S.modW=()=>{S.sm2=v;return m};S.phase='rest';S.pt=5;S.nx=0;let i=0;for(;i<1500&&S.phase!=='play';i++)__sv.step(1/60);return[S.wave,S.mod,S.sm2,S.phase]};window.st=n=>{for(let i=0;i<n;i++){__sv.sim.P[0].hp=100;__sv.step(1/60);if(i>n-4)R0(1/60)}}}""")
    for q in L:
        m, v = map(int, q.split(',')); print(q, g.evaluate('a=>go(...a)', [m, v]))
        for i, n in enumerate([40, 720]): g.evaluate('n=>st(n)', n); g.screenshot(path=f'{O}_{m}{v}{i}.jpg', type='jpeg', quality=88, timeout=60000)
    print(e[:3]); b.close()
