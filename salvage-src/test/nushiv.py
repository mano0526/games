# ぬしの夜を 遊ぶ目線で：nushiv.py 出力の頭 荒れ% 場所 ぬし0〜6,…（自動で 戦い、技の はじまり（st が かわって .5秒）ごとに 1枚。多くて 6枚）。画面の 文字と 印の 割合も
import sys; from shot import *; import re
o, pc, st, nv = sys.argv[1], int(sys.argv[2]), sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
src = open(__file__.replace('nushiv', 'busy')).read(); AR = re.search(r'AR = """(.*?)"""', src, re.S)[1]; BOT = re.search(r"__sv\.bot=\(S,c\).*?window\.st=", src, re.S)[0][:-len('window.st=')]
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    g.evaluate("""async pc=>{const m=window.m=await import('./salvage/src/com.js'),d=await import('./salvage/src/diff.js');const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.PICK.lv=d.hz(pc);const r=__sv.rec();r.gn=40;r.sx={};for(let i=0;i<11;i++)r.sx[i]=9;""" + BOT.replace('m.think', 'window.m.think') + "}", pc)
    for v in nv:
        print('ぬし', v, g.evaluate("""v=>{__sv.start(0,0);const N=window.N=__sv.sim;N.o.bo=1;N.o.nv=v;N.res=[1,1,1].map(()=>({got:20,need:15,ok:true}));N.wave=2;N.setW(2);N.phase='play';N.pt=.05;N.got=N.need;let i=0;for(;i<3600&&!(N.boss&&N.boss.st>0&&N.phase==='play');i++){for(const q of N.P)q.hp=100;__sv.step(1/60)}return [i,N.boss&&N.boss.k,N.boss&&N.boss.st]}""", v), flush=True)
        for i in range(6):
            r = g.evaluate("""()=>{let l=N.boss&&N.boss.st,h=-1;for(let i=0;i<900;i++){__sv.step(1/60);const b=N.boss;if(!b)break;if(b.st!==l){l=b.st;h=30}if(h>0&&--h===0)break}for(let i=0;i<4;i++){__sv.step(1/60);R0(1/60)}const b=N.boss;return[N.phase,b&&b.st,b&&Math.round(b.hp/b.mx*100),__sv.state,N.E.length]}"""); f = f'{o}{v}_{i}.jpg'; g.screenshot(path=f, type='jpeg', quality=86, timeout=90000); print(' ', i, r, g.evaluate(AR), flush=True)
            if r[1] is None or r[3] != 'play': break
    print(e[:2]); b.close()
