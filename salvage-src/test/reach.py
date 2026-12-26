# 十字ボタンだけで 全部の画面の 全部のボタンへ 行けるか・B（もどる）で もどれるか：python reach.py [はば 高さ]
import sys; from shot import *
W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (1280, 720); src = open(ROOT + '/salvage-src/test/allsave.py').read()
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low', W, H); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000); bad = 0
    # 画面の中の どれを えらんでいる時も、そこから 上下左右で 動いてみて、はじめの所から たどれる物を 数える
    R = """()=>{const I=[...document.querySelectorAll('#ui button')],nm=q=>(q.innerText||q.id).replace(/\\s+/g,' ').slice(0,14),V=I.filter(q=>q.offsetParent&&!q.disabled);if(!V.length)return ['ボタンなし'];
      const k=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c,bubbles:true})),st=I.find(q=>q.classList.contains('go')||q.dataset.def)||I[0],S=new Set([st]),Q=[st];
      while(Q.length){const a=Q.pop();for(const c of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){if(a.dataset.adj&&(c==='ArrowLeft'||c==='ArrowRight'))continue;if(!a.isConnected)return ['画面が かわった '+nm(a)];a.onmousemove&&a.onmousemove({movementX:9});const G=a.closest('.tb,.hmd,.hlm,#hs');if(G&&(c==='ArrowLeft'||c==='ArrowRight')){[...G.querySelectorAll('button')].forEach(q=>{if(!q.disabled&&!S.has(q)){S.add(q);Q.push(q)}});continue}k(c);const n=document.querySelector('#ui button.f');if(n&&!S.has(n)){S.add(n);Q.push(n)}}}
      return [V.length,...V.filter(q=>!S.has(q)).map(nm)]}"""
    def look(n):
        global bad; g.wait_for_timeout(120); r = g.evaluate(R); bad += len(r) > 1 or isinstance(r[0], str); print('○' if len(r) == 1 and not isinstance(r[0], str) else '×', n, *r, flush=True)
    t = lambda: g.evaluate("document.querySelector('#ui').innerText.slice(0,40)")
    def esc(n=''):
        global bad; a = t(); g.keyboard.press('Escape'); g.wait_for_timeout(80)
        if t() == a: bad += 1; print('× もどれない', n, a[:20].replace('\n', ' '))
    look('題名')
    for q, n in (('pr', 'したく'), ('ot', 'ほかの遊び方'), ('bk', '記録帳')):
        g.click('#' + q); look(n)
        for i in range(g.evaluate("document.querySelectorAll('.tb button').length")): g.evaluate("i=>document.querySelectorAll('.tb button')[i].click()", i); look(f'{n} 札{i}')
        if q == 'pr':
            g.evaluate("()=>document.querySelectorAll('.tb button')[0].click()"); g.click('#wr'); look('きがえ'); esc('きがえ')
            g.evaluate("()=>document.querySelectorAll('.tb button')[3].click()"); g.click('#df'); look('難しさ 自由'); g.click('#dm'); look('こまかく'); esc('こまかく')
        if q == 'ot':
            for k in ('les1',): g.click('#' + k); look(k); esc(k)
        esc(n)
    ids = g.evaluate("[...document.querySelectorAll('#ui button')].map(b=>[b.id,b.innerText.slice(0,8)])"); print(ids)
    for i, n in ids:
        if n.strip() in ('あそびかた', '設定'): g.click('#' + i); look(n.strip()); esc(n)
    g.evaluate("()=>{__sv.start(0,0);for(let i=0;i<20;i++)__sv.step(1/60)}"); g.keyboard.press('Escape'); look('中断')
    g.click('#a'); g.evaluate("()=>{const s=__sv.sim;for(let i=0;i<3;i++)__sv.step(1/60);s.res=[{got:9,need:9,ok:true}];s.total=9;s.fin(false,'quota');const V=__sv.V;V.render=()=>{};for(let i=0;i<200;i++)__sv.step(1/60)}"); g.wait_for_timeout(3500); look('結果')
    print('だめ', bad, 'エラー', errs[:3]); b.close()
