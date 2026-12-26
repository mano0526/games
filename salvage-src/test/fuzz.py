# でたらめ操作：fuzz.py 種 場所 秒（画面も 描く所まで通す。メニューと ポーズも まぜる）
import sys; sys.path.insert(0,'/home/user/games/salvage-src/test'); from shot import *
sd,st,sec=int(sys.argv[1]),sys.argv[2],int(sys.argv[3])
with sync_playwright() as p:
    b,g,errs=open_page(p,f'salvage.html?manual=1&q=low&st={st}',640,360); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=40000)
    g.evaluate("""([sd,sec])=>{let r=sd*7919;const R=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff;const V=__sv.V;V.render=()=>{};let o={},n=0;window.C={bad:[],t:0,sp:0,dn:0,wv:0,st:{}};
      __sv.bot=()=>{if(n--<=0){n=4+R()*40|0;o={mx:R()*2-1,mz:R()*2-1,lx:(R()-.5)*.12,ly:(R()-.5)*.03,fire:R()<.6?1:0,swim:R()<.3?1:0,jump:R()<.25?1:0,bomb:R()<.2?1:0,sp:R()<.06?1:0,put:R()<.3?1:0,sig:R()<.2?1:0,fe:0}}return o};
      window.run=(k)=>{for(let i=0;i<k;i++){__sv.step(1/60);C.t++;const M=__sv.sim;C.wv=Math.max(C.wv,M.wave);if(C.t%30===0){const s=M.P[0];C.st[M.phase]=(C.st[M.phase]||0)+1;if(s.down)C.dn++;for(const q of [...M.P,...M.E]){if(![q.p.x,q.p.y,q.p.z].every(isFinite)||Math.abs(q.p.x)>60||Math.abs(q.p.z)>60||q.p.y<-12)C.bad.push([C.t,q.k,q.p.x|0,q.p.y|0,q.p.z|0,q.st])}for(const q of document.querySelectorAll('#hud *'))if(/NaN|undefined/.test(q.textContent)&&!q.children.length)C.bad.push([C.t,q.id||q.className,q.textContent])}}}
      window.nx=w=>{__sv.start(w,sd%4===3?1:0)}}""",[sd,sec])
    for w in range(3):
        g.evaluate("w=>nx(w)",w)
        for i in range(sec//3): g.evaluate("()=>run(60)")
    print('種',sd,'場所',st,g.evaluate("()=>JSON.stringify({bad:C.bad.slice(0,5),n:C.bad.length,t:C.t,dn:C.dn,wv:C.wv,st:C.st})"),errs[:3]); b.close()
