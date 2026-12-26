# しぶきと 爆発の 煙の 見え方：python spk.py 出力の頭 場所（味方・敵・海の しぶきを ならべて 2枚、目の前の 爆発 1枚、カメラの すぐ前の しぶき 1枚）
import sys; from shot import *
o, st = sys.argv[1:3]
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=mid&st={st}', 960, 540); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,0);for(let i=0;i<200;i++)__sv.step(1/60);window.Q=(d,x,y)=>{const s=__sv.sim.P[0],w=__sv.cam.yaw,f=Math.sin(w),c=Math.cos(w);return[s.p.x+f*d-c*x,s.p.y+y,s.p.z+c*d+f*x]};window.sn=(n)=>{for(let i=0;i<n;i++)__sv.step(1/60);R0(1/60)}}")
    def sh(n, js, k): g.evaluate("a=>{const F=__sv.FX;(new Function('F','Q',a[0]))(F,Q);sn(a[1]);__sv.step(1/60);R0(1/60)}", [js, k]); g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=90)
    D = "for(const[t,x]of[[1,-1.6],[2,0],[0,1.6]])F.drop(...Q(2.6,x,1.1),70,2.2,.045,t,{up:2});"
    sh('a', D, 9); sh('b', "for(let i=0;i<26;i++)F.puff(...Q(1.2,0,.6),{s:.7,g:2.6,l:.6,c:i%3?[.42,.85,.08]:[2.2,1.2,.4],a:.6,sp:7,dr:3.4,up:1});", 10); sh('c', "F.drop(...Q(-2.0,.5,1.7),60,1.2,.05,1,{up:1.5});", 5); print(e[:3]); b.close()
