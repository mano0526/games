# 長く遊んで 全部 そろった記録で 画面が こわれないか： python allsave.py 出力の頭 [はば 高さ]
import sys, json; from shot import *
o = sys.argv[1]; W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1280, 720)
R = dict(best={}, clear={}, light=48250, e=48250, f={k: 1234 for k in range(16) if k != 10}, m={i: 345 for i in range(12)}, t={k: 97 for k in ('大物しとめ', '炉の番人', '命の恩人', '群れつぶし', 'たおれ知らず')}, k=99999, op=[], l={k: 1 for k in range(1, 16)}, nb=0, dy=dict(n=120, c='', b=0), al=1, u={i: 1 for i in range(13)})
for s in range(3):
    R['best'][f'N{s}'] = 28; R['best'][f'MN{s}'] = 24; R['best'][f'ML4_{s}'] = 172
    for l in range(1, 12): R['best'][f'L{l}_{s}'] = 188; R['clear'][f'L{l}_{s}'] = 124
JS = """()=>{const o=[];for(const e of document.querySelectorAll('.tl *,.bx *')){if(!e.checkVisibility()||e.closest('svg'))continue;const r=e.getBoundingClientRect(),n=(e.innerText||'').slice(0,14).replace(/\\n/g,' ');if(!r.width)continue;if(r.left<-1||r.right>innerWidth+1)o.push('外 '+n);if(e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).display!=='inline'&&getComputedStyle(e).overflowX!=='auto')o.push('横あふれ '+e.tagName+'.'+e.className+' '+n+' '+e.scrollWidth+'>'+e.clientWidth);const s=e.children.length?'':e.textContent;if(/NaN|undefined|null|Infinity/.test(s))o.push('値 '+s.slice(0,40))}for(const e of document.querySelectorAll('.bx,.bkm'))if(e.scrollHeight>e.clientHeight+2)o.push('縦に送る '+e.className+' '+e.scrollHeight+'>'+e.clientHeight);return [...new Set(o)]}"""
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', W, H)
    g.evaluate("([r])=>{localStorage.setItem('sv_rec',JSON.stringify(r));localStorage.setItem('sv_pick',JSON.stringify({lv:[11,11,11,11],s:2,k:12,h:11}))}", [R]); g.reload()
    g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000); print('t の名前', g.evaluate("()=>{const r=__sv.rec();return JSON.stringify(Object.keys(r))}"))
    def look(n):
        g.wait_for_timeout(150); g.screenshot(path=f'{o}_{n}.jpg', type='jpeg', quality=85); print(n, g.evaluate(JS), flush=True)
    esc = lambda: (g.evaluate("()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));__sv.step(1/60);dispatchEvent(new KeyboardEvent('keyup',{code:'Escape',key:'Escape',bubbles:true}))}"), g.wait_for_timeout(200))
    g.evaluate("()=>{for(let i=0;i<4;i++)__sv.step(1/60)}"); look('0title'); g.click('#pr')
    for i in range(4): g.evaluate("i=>{const q=document.querySelectorAll('.tb button')[i];q&&q.click()}", i); look(f'1prep{i}')
    esc(); g.click('#ot'); look('2other'); esc()
    for q, n in (('les1', '2les'),):
        g.click('#ot'); g.click('#' + q); look(n); esc(); esc()
    g.click('#pr'); g.click('#wr'); look('1wear'); esc(); esc(); g.click('#bk')
    for i in range(4): g.evaluate("i=>document.querySelectorAll('.tb button')[i].click()", i); look(f'3book{i}')
    g.evaluate("()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};__sv.start(0,0);st(120);const s=__sv.sim;s.total=188;s.res=[{got:62,need:42,ok:true},{got:68,need:46,ok:true},{got:75,need:50,ok:true}];s.score.forEach((q,i)=>{q.d=39+i;q.b=25+i;q.k=140;q.r=i});s.fin(true,'')}")
    for i in range(80):
        g.evaluate('st(6)'); g.wait_for_timeout(60)
        if g.evaluate('__sv.state') == 'end': break
    g.wait_for_timeout(1500); look('4res')
    g.evaluate("()=>{__sv.start(0,1);st(120);const s=__sv.sim;s.wave=28;s.total=1450;s.res=[...Array(28)].map((_,i)=>({got:60+i,need:42+i,ok:true})).concat({got:21,need:70,ok:false});s.score.forEach((q,i)=>{q.d=360+i;q.b=225+i;q.k=1840;q.r=130+i;q.dn=9});const r=__sv.rec();for(const w of [0,4,6])r.m[w]+=30;s.fin(false,'quota')}"); g.evaluate('()=>st(200)'); g.wait_for_timeout(2500); look('5night'); print('エラー', errs[:4]); b.close()
