# 出港まえの画面と、倒し方講座の「つぎへ」を コントローラーだけで 通す：brief.py 出力の頭
import sys, glob, os; from shot import *
o = sys.argv[1]; [os.remove(f) for f in glob.glob(o + '_*.jpg')]; ok = lambda n, v, d='': print('○' if v else '×', n, d, flush=True)
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', 1280, 720); g.wait_for_function('window.__sv&&__sv.ready', timeout=100000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};localStorage.setItem('sv_hint','{"fire":1}');window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};
      window.PD={axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),connected:true,id:'t',index:0,mapping:'standard',timestamp:1};navigator.getGamepads=()=>[PD];
      window.pr=i=>{PD.buttons[i]={pressed:true,value:1};st(3);PD.buttons[i]={pressed:false,value:0};st(3)};window.foc=()=>{const f=document.querySelector('#ui .f');return f?f.textContent.slice(0,40):''}}""")
    shot = lambda n: g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=88, timeout=90000)
    over = "()=>{const L=[];document.querySelectorAll('#ui *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<-1))L.push(e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,20))});return L.slice(0,4)}"
    g.evaluate("()=>{const q=JSON.parse(localStorage.sv_rec||'{}');__sv.title();document.querySelector('#go').click()}"); print('題名→', g.evaluate("[__sv.state,document.querySelector('#ui h2')&&document.querySelector('#ui h2').textContent]"))
    if g.evaluate("__sv.state") == 'play': g.evaluate("()=>{__sv.PICK.all=1}"); g.evaluate("()=>{st(5);pr(9);}"); g.evaluate("()=>document.querySelector('#d').click()"); g.evaluate("()=>document.querySelector('#go').click()")
    ok('出港まえが 出る', g.evaluate("!!document.querySelector('.bf')")); shot('0brief'); print('はみ出し', g.evaluate(over)); g.evaluate("pr(12)"); print('上', g.evaluate("foc()"))
    g.evaluate("()=>document.querySelector('.hcs [data-s=\"0\"]').click()"); shot('1sp'); print('はみ出し', g.evaluate(over)); g.evaluate("()=>document.querySelector('[data-v=\"4\"]').click()")
    g.evaluate("()=>document.querySelector('.hcs [data-w=\"1\"]').click()"); shot('2w'); print('はみ出し', g.evaluate(over)); g.evaluate("()=>document.querySelector('[data-v=\"7\"]').click()"); shot('3cust')
    g.evaluate("()=>{const a=document.querySelector('#a');a.click();st(100)}"); q = g.evaluate("()=>{const S=__sv.sim,c=__sv.PICK.c,a=[S.P[c].sk,S.P.map(p=>p.w).join()];S.setW(1);S.swapW();return [...a,S.P[c].w,new Set(S.P.map(p=>p.w)).size,new Set(S.P.map(p=>p.sk)).size,S.P.map(p=>p.sk)]}"); ok('えらんだ物で はじまる', 4 in q[5] and '7' in q[1].split(',') and q[3] == 4 and q[4] == 4, q); shot('4play')
    # ひとやすみ → タイトル → くじ引き直しで もどる
    g.evaluate("()=>{pr(9);document.querySelector('#d').click();document.querySelector('#go').click();document.querySelector('#rr').click()}"); ok('引き直しで くじに もどる', g.evaluate("__sv.PICK.cw.join()+'/'+__sv.PICK.ss.join()") == '-1,-1,-1,-1/-1,-1,-1,-1'); g.evaluate("()=>document.querySelector('#b').click()")
    g.evaluate("()=>{document.querySelector('#ot').click();document.querySelector('#ng').click()}"); shot('5night'); print('はみ出し', g.evaluate(over)); g.evaluate("()=>document.querySelector('#b').click()"); g.evaluate("()=>document.querySelector('#pr').click()"); g.evaluate("()=>document.querySelectorAll('.tb button')[1].click()"); shot('6prep'); print('はみ出し', g.evaluate(over)); g.evaluate("()=>document.querySelector('#b').click()")
    # 倒し方：たおす → 画面 → Ａで つぎ
    g.evaluate("()=>{document.querySelector('#ot').click();document.querySelector('#les1').click();document.querySelector('#l14').click();for(let i=0;i<900&&!__sv.sim.E.some(e=>e.k===14);i++)st(1)}"); g.evaluate("()=>{const S=__sv.sim,e=S.E.find(e=>e.k===14);S.kill(e,__sv.PICK.c);st(150)}"); g.wait_for_timeout(2300); g.evaluate("st(2)"); shot('7les'); ok('できたら 画面が 出る', 'たおした' in g.inner_text('#ui'), g.evaluate('foc()')); g.wait_for_timeout(500); g.evaluate("()=>{pr(0);st(60)}"); ok('Ａで つぎの 大物', g.evaluate("[__sv.state,__sv.sim.o.les]") == ['play', 1], g.evaluate("[__sv.state,__sv.sim.o.les]"))
    g.evaluate("pr(9)"); shot('8les'); print('ひとやすみ', g.evaluate("[...document.querySelectorAll('#ui button')].map(b=>b.textContent)")); g.evaluate("()=>{const b=document.querySelector('#ln');b.click();st(30)}"); ok('ひとやすみから つぎへ', g.evaluate("__sv.sim.o.les") == 4); g.evaluate("()=>{pr(9);document.querySelector('#lp').click()}"); ok('えらび直し', '大物の 倒し方' in g.inner_text('#ui'))
    print(errs[:4]); b.close()
