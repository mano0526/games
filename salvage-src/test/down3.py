# かたまって 倒れた 仲間の 名前が 重ならないか・仲間の 背負った玉が 目の前で 透けるか・宝に にげられた 知らせ：down3.py 出力の頭 場所
import sys; from shot import *
o, st = sys.argv[1:3]
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0,fire:0,swim:0,jump:0,bomb:0,sp:0,put:0});window.st=(n,f)=>{for(let i=0;i<n;i++){f&&f();__sv.step(1/60)}};
      __sv.start(0,3);const M=__sv.sim;M.sm=M.bg=99;st(200);M.E.length=0;const s=M.P[0],y=__sv.cam.yaw;for(let i=1;i<4;i++){const c=M.P[i];c.inv=0;c.hp=1;M.hurt(c,99,c.p.x,c.p.z)}
      window.F_=()=>{for(let i=1;i<4;i++){const c=M.P[i];c.p.x=s.p.x+Math.sin(y)*(3+i*.15)+Math.cos(y)*(i-2)*.25;c.p.z=s.p.z+Math.cos(y)*(3+i*.15)-Math.sin(y)*(i-2)*.25}};st(20,F_);R0(1/60);R0(1/60)}"""); g.screenshot(path=f'{o}_a.jpg', type='jpeg', quality=88)
    R = g.evaluate("[...document.querySelectorAll('#mk .m.hlp')].filter(e=>e.style.display!=='none').map(e=>{const r=e.getBoundingClientRect();return [e.textContent,r.x|0,r.y|0,r.right|0,r.bottom|0]})"); print(R)
    n = sum(1 for i in range(len(R)) for j in range(i) if min(R[i][3], R[j][3]) > max(R[i][1], R[j][1]) + 2 and min(R[i][4], R[j][4]) > max(R[i][2], R[j][2]) + 2); print('重なり', n, '○' if len(R) == 3 and not n else '×')
    g.evaluate("""()=>{const M=__sv.sim,s=M.P[0],c=M.P[1];for(let i=1;i<4;i++)if(M.P[i].down)M.revive(M.P[i],s);const q=__sv.V.cam;M.e('gone');st(12,()=>{const f=q.getWorldDirection(q.position.clone());c.carry=2;c.p.x=q.position.x+f.x*1.1;c.p.z=q.position.z+f.z*1.1;c.p.y=s.p.y});R0(1/60);R0(1/60)}"""); g.screenshot(path=f'{o}_b.jpg', type='jpeg', quality=88); print(e[:3]); b.close()
