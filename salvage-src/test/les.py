# 倒し方講座：全部 自動操作で 最後まで できるか。python les.py [番号…] [st=場所]
import sys; from shot import *
ST = next((a[3:] for a in sys.argv if a.startswith('st=')), '0'); KS = [int(x) for a in sys.argv[1:] for x in a.split(',') if x.isdigit()] or [14, 1, 4, 2, 17, 3, 7, 8, 11, 19, 9, 15, 5, 18, 21, 22, 23]
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&st='+ST+'&q=low', 640, 360, False); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    for k in KS:
        g.reload(); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
        g.evaluate("async()=>{const m=await import('./salvage/src/com.js');window.__think=m.think;__sv.V.render=()=>{}}")
        g.evaluate("()=>{document.querySelector('#ot').click();document.querySelector('#les1').click()}"); g.evaluate(f"()=>document.querySelector('#l{k}').click()")
        r = g.evaluate("""()=>{const S=__sv.sim,st=S.step.bind(S);S.step=(d,I)=>{const q=S.o.human[0];I[q]=window.__think(S,S.P[q],d);st(d,I)};
          let i=0,n=0;const t=[];for(;i<5400;i++){__sv.step(1/60);if(i%240===0){/* 仲間の考えは 遠くの宝を 追わないので、近くへ つれていく */const S=__sv.sim,e=S.E.find(e=>e.k===9),q=S.P[S.o.human[0]];if(e&&Math.hypot(e.p.x-q.p.x,e.p.z-q.p.z)>10){const l=Math.hypot(e.p.x,e.p.z)||1;q.p.x=e.p.x*(1-5/l);q.p.z=e.p.z*(1-5/l);q.p.y=Math.max(S.W.ground(q.p.x,q.p.z,6),S.water)+.1}}const m=document.querySelectorAll('#les s.y').length;if(m>n){n=m;t.push((i/60).toFixed(0)+'秒:'+m)}if(document.querySelector('#les p'))break}
          return [""+document.querySelector('#les h3').textContent,document.querySelector('#les p')?'○':'×',S.boss?'のこり'+Math.round(S.boss.hp)+' st'+S.boss.st:'',S.P[S.o.human[0]].w,t.join(' '),'次',document.querySelector('#les button')?.textContent||'']}"""); print(*r, flush=True)
    print('エラー', errs)
