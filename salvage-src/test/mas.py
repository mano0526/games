# 道具の 使いこなし：mas.py 出力の頭（たおす→段が 上がる→結果画面→記録帳3枚。金具の色 4段を ならべた絵も）
import sys; from shot import *; from PIL import Image
o=sys.argv[1]
with sync_playwright() as p:
    b,g,errs=open_page(p,'salvage.html?manual=1&q=mid&st=0',1280,720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=60000)
    snap=lambda n:(g.wait_for_timeout(60),g.screenshot(path=f'{o}_{n}.jpg',type='jpeg',quality=90))
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++){__sv.sim.P[0].hp=100;__sv.step(1/60)}};window.dr=()=>{V.cut=1;for(let i=0;i<3;i++)R0(1/60)};__sv.rec().m={0:4,1:22,2:70,5:19};__sv.PICK.hw=1;__sv.PICK.w=0;__sv.start(0,0);st(120)}""")
    A=[]
    for w in map(int,(sys.argv[2] if len(sys.argv)>2 else '0,2,4,5').split(',')):
        for n in (0,5,20,60):
            g.evaluate("""([w,n])=>{const s=__sv.sim,q=s.P[0];__sv.rec().m={[w]:n};q.w=w;st(8);const V=__sv.V,c=V.cam,h=q.yaw;__sv.U.uNear.value=.3;__sv.U.uNr.value=0;c.fov=30;c.updateProjectionMatrix();const p=q.p,sx=Math.cos(h),sz=-Math.sin(h);c.position.set(p.x-sx*1.5+Math.sin(h)*.9,p.y+1.25,p.z-sz*1.5+Math.cos(h)*.9);c.lookAt(p.x+Math.sin(h)*.35,p.y+.85,p.z+Math.cos(h)*.35);c.updateMatrixWorld();document.querySelector('#hud').hidden=true;dr()}""",[w,n]); g.wait_for_timeout(50); g.screenshot(path=o+'_t.jpg',type='jpeg',quality=92); A.append(Image.open(o+'_t.jpg').convert('RGB').crop((320,120,960,600)))
    k=len(A)//4; I=Image.new('RGB',(640*4,480*k)); [I.paste(a,(640*(i%4),480*(i//4))) for i,a in enumerate(A)]; I.save(o+'_0tool.jpg',quality=88)
    print('段が 上がる',g.evaluate("""()=>{const s=__sv.sim;document.querySelector('#hud').hidden=false;__sv.rec().m={0:4,1:22,2:70,5:19};s.P[0].w=0;st(5);const a=__sv.SQ?__sv.SQ[0].mv:null;const e=s.spawn?null:null;s.e('kill',{k:1,p:{x:s.P[0].p.x+3,y:s.P[0].p.y,z:s.P[0].p.z},vx:0,vz:0,id:99999,yaw:0},0);st(6);return [__sv.rec().m[0],document.querySelector('#low').textContent]}""")); g.evaluate('dr()'); snap('1up')
    g.evaluate("()=>{const s=__sv.sim;s.total=60;s.res=[{got:22,need:12,ok:true},{got:28,need:16,ok:true},{got:25,need:20,ok:true}];s.score.forEach((q,i)=>{q.d=9+i;q.b=5+i;q.k=40;q.r=i});const m=__sv.rec().m;m[2]=74;m[5]=25;s.fin(true,'');for(let i=0;i<60;i++)st(6)}"); 
    for i in range(170):
        g.evaluate('st(6)'); g.wait_for_timeout(90)
        if g.evaluate('__sv.state')=='end': break
    g.wait_for_timeout(1300); snap('2res'); print(g.evaluate("[...document.querySelectorAll('.bx')].map(e=>[e.scrollHeight,e.clientHeight,e.getBoundingClientRect().bottom,innerHeight])"))
    for i in range(4): g.evaluate("i=>{__sv.book();document.querySelectorAll('.tb button')[i].click()}",i); snap(f'3book{i}'); print(g.evaluate("[...document.querySelectorAll('.bx,.bkm')].map(e=>[e.scrollHeight,e.clientHeight])"))
    print(errs[:4]); b.close()
