# はじめての人の 最初の1回を コマ送りで 撮る：first.py 出力の頭 [秒の あいだ]
import sys; from shot import *
o=sys.argv[1]; gap=float(sys.argv[2]) if len(sys.argv)>2 else 9
with sync_playwright() as p:
    b,g,errs=open_page(p,'salvage.html?manual=1&q=low',1280,720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=40000)
    g.evaluate("""async()=>{const m=await import('./salvage/src/com.js'),V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.L=[];window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};window.dr=()=>{V.cut=1;for(let i=0;i<3;i++)R0(1/60)};
      // 下手な人：考えは 仲間と同じ。0.35秒おくれで 動き、4回に1回 うち忘れる
      const Q=[];__sv.bot=(S,c)=>{const s=S.P[S.me??0],I=m.think(S,s,1/60)||{};if(I.at){const x=I.at[0]-s.p.x,z=I.at[2]-s.p.z,w=Math.atan2(x,z);c.yaw+=Math.atan2(Math.sin(w-c.yaw),Math.cos(w-c.yaw))*.08}const f=[Math.sin(c.yaw),Math.cos(c.yaw)],r={mx:-((I.mx||0)*f[1]-(I.mz||0)*f[0]),mz:(I.mx||0)*f[0]+(I.mz||0)*f[1],fire:I.fire&&(S.t%4)>1,swim:I.swim,jump:I.jump,put:1};Q.push(r);return Q.length>21?Q.shift():{}}}""")
    def sh(n): g.wait_for_timeout(40); g.screenshot(path=f'{o}_{n:02d}.jpg',type='jpeg',quality=86)
    g.evaluate("st(60);dr()"); sh(0); print('題名の 言葉',g.inner_text('#ui')[:200].replace('\n',' '))
    g.click('#go') if g.query_selector('#go') else g.evaluate("[...document.querySelectorAll('#ui button')][0].click()")
    if g.evaluate('__sv.sim.o.les===99'): g.evaluate('st(30)'); g.keyboard.press('KeyN'); g.evaluate('st(30)'); print('練習を とばした',g.evaluate('[__sv.state,document.querySelector("#ui").innerText.slice(0,60)]')); g.query_selector('#ui .go') and g.click('#ui .go') # 練習（tuto.py で 見る）は とばして 本番の1回目へ
    for i in range(1,12):
        r=g.evaluate("n=>{for(let i=0;i<n;i++){st(6);for(const q of ['#hint','#ban','#low','#msg','#putp']){const e=document.querySelector(q),t=e&&!e.hidden&&getComputedStyle(e).opacity>0?e.innerText.replace(/\\n+/g,' '):'';if(t&&window[q]!==t){window[q]=t;L.push([+__sv.sim.t.toFixed(0),q,t])}}}dr();const s=__sv.sim;return [__sv.state,s.wave,s.phase,Math.round(s.pt),s.got+'/'+s.need,s.score[0].d]}",int(gap*10) if i>1 else 15); sh(i); print(i,r,flush=True)
    for l in g.evaluate('L'): print(*l)
    print(errs[:3]); b.close()
