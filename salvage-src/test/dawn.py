# 夜通しの めあてと 夜明け： python dawn.py 出力の頭（回を こえた時の 知らせ・灯り・必殺・記録・結果の画面）
import sys; from shot import *
o = sys.argv[1]
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720)
    g.evaluate("()=>{localStorage.setItem('sv_rec',JSON.stringify({best:{N0:6,N1:9,MN2:19,N3:9,N4:10},clear:{L4_0:3},al:1,e:5000,light:1}))}"); g.reload()
    g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.start(0,1);st(200)}")
    T = lambda s: g.evaluate("""s=>{const S=__sv.sim;if(!S.o.end)return '夜通しでない';for(const q of S.P)q.sp=0;const w=S.wave;S.phase='play';S.nx=0;S.got=S.need+3;S.pt=.01;st(6);const t=document.querySelector('#ban').innerText.replace(/\\n+/g,'｜');if(s)return t;let n=0;while(S.wave===w&&n++<900)st(1);return (w+1)+'回：'+t+' 必殺'+S.P.map(q=>q.sp)+' 記録'+__sv.rec().best.N0}""", s)
    for i in range(8): print(T(0), flush=True)
    print(T(1)); g.evaluate("()=>{st(20);for(let i=0;i<4;i++){st(1);R0(1/60)}}"); g.screenshot(path=o + '_dawn.jpg', type='jpeg', quality=85, timeout=90000)
    print(g.evaluate("()=>{const S=__sv.sim;let n=0;while(S.wave===8&&n++<900)st(1);return ['必殺',S.P.map(q=>q.sp),'回',S.wave,'灯り',__sv.rec().e]}"))
    g.evaluate("()=>{const S=__sv.sim;S.fin(false,'quota');st(200)}"); g.wait_for_timeout(2500); g.screenshot(path=o + '_res.jpg', type='jpeg', quality=85, timeout=90000)
    print(g.evaluate("()=>[__sv.state,__sv.rec().e,__sv.sim.total,(document.querySelector('.rz')||{}).innerText]")); print('エラー', errs[:4]); b.close()
