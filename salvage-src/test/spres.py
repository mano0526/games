# 使った後の 結果が 出るか：全部の必殺を コマ送りで
import sys; sys.path.insert(0,__import__('os').path.dirname(__file__)); from shot import *
S=(sys.argv[2] if len(sys.argv)>2 else '/tmp/')+'res_'
with sync_playwright() as p:
    b,g,errs=open_page(p,'salvage.html?manual=1&q=low',1280,720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=40000)
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.B_={};__sv.bot=()=>({mx:0,mz:0,lx:0,ly:0,fire:0,swim:0,jump:0,bomb:0,sp:0,put:0,...B_});
      window.FAR=1;window.go=k=>{__sv.start(0,0);const M=__sv.sim,s=M.P[0],q=document.querySelector('#spb');M.mod=0;s.sk=k;s.sp=2;const st=n=>{for(let i=0;i<n;i++){s.hp=100;for(const c of M.P)if(c!==s){c.sp=0;c.p.x=s.p.x+c.i*1.4-3;c.p.z=s.p.z+7;if(window.FAR)c.cd=9,c.ink=0}__sv.step(1/60)}};st(200);M.E.length=0;M.sm=M.bg=99;const y=__sv.cam.yaw;
       for(let i=0;i<9;i++){const e=M.spawn(0,0,0);e.p.x=s.p.x+Math.sin(y+(i%3-1)*.3)*(4+i%3);e.p.z=s.p.z+Math.cos(y+(i%3-1)*.3)*(4+i%3);e.p.y=M.W.ground(e.p.x,e.p.z,9);e.cd=9}
       if(k===5||k===7){const c=M.P[1];c.inv=0;c.hp=1;M.hurt(c,99,c.p.x,c.p.z)} if(k===7)for(let i=0;i<4;i++)M.egg(s.p.x+i-2,s.p.y+1,s.p.z+3,1);
       B_.sp=1;st(6);B_.sp=0;const L=[];for(let i=0;i<900;i++){st(1);const t=q.hidden?'':q.innerText.replace(/\\n/g,' ').replace(/ \\d$/,'');if(t&&L[L.length-1]!==t)L.push(t);if(q.querySelector('.r')){st(10);R0(1/60);R0(1/60);return L}}return L.concat('×結果なし')}}""")
    for k in map(int,sys.argv[1].split(',')): print(k,g.evaluate("k=>go(k)",k),flush=True); g.wait_for_timeout(40); g.screenshot(path=f'{S}{k}.jpg',type='jpeg',quality=88)
    print(errs[:3]); b.close()
