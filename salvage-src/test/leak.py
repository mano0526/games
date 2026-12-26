# 何回も 出港して 重くならないか：leak.py くり返し数 場所,…（形・絵・式・場の物・画面の部品・JSの MB を 1回ごとに。だんだん ふえつづけたら もれ）
import sys; from shot import *
N, PL = int(sys.argv[1]), [int(x) for x in sys.argv[2].split(',')]
with sync_playwright() as p:
    b, g, e = open_page(p, 'salvage.html?manual=1&q=low', 320, 180); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000); c = g.context.new_cdp_session(g); c.send('HeapProfiler.enable')
    g.evaluate("""async()=>{const V=__sv.V,m=await import('./salvage/src/com.js');window.V_=V;window.R0=V.render.bind(V);V.render=()=>{};
      window.go=()=>{const M=__sv.sim;__sv.bot=(S,c)=>{const s=S.P[S.me],I=m.think(S,s,1/60);return I?{mx:0,mz:I.mz||0,fire:I.fire,jump:I.jump}:{}};for(let i=0;i<900;i++){for(const q of M.P)q.hp=100;if(i%80===0)M.spawn([0,1,2,3,4,7,8,11,12,13,14,15,9,17][i/80%14|0],Math.random()*6-3,Math.random()*6-3);if(i%200===50)M.P.forEach((q,j)=>{q.sp=2;q.sk=(i/200*4+j)%11|0;M.super_&&0});__sv.step(1/60)}R0(1/60);M.fin(false,'quota');for(let i=0;i<120;i++)__sv.step(1/60)};
      window.cnt=()=>{const r=V.r||V.rd||V.gl||Object.values(V).find(x=>x&&x.info&&x.info.memory);let n=0;const sc=Object.values(V).find(x=>x&&x.isScene);sc.traverse(()=>n++);return {geo:r.info.memory.geometries,tex:r.info.memory.textures,prog:r.info.programs.length,obj:n,dom:document.querySelectorAll('*').length}}}""")
    print('はじめ', g.evaluate('cnt()'), flush=True)
    for i in range(N):
        pl = PL[i % len(PL)]
        g.evaluate('pl=>{const P=__sv.PICK;P.sr=0;P.s=pl;__sv.start(0,0)}', pl); g.wait_for_function(f'__sv.place==={pl}&&__sv.state==="play"', timeout=90000)
        g.evaluate('go()'); g.wait_for_timeout(300); c.send('HeapProfiler.collectGarbage'); m = c.send('Runtime.getHeapUsage'); q = c.send('Memory.getDOMCounters')
        print(i + 1, '場所', g.evaluate('__sv.place'), g.evaluate('cnt()'), 'JS', round(m['usedSize'] / 1e6, 1), 'MB 聞き手', q['jsEventListeners'], '部品', q['nodes'], flush=True)
    print('エラー', e[:4]); b.close()
