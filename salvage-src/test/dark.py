# 遊んでいる途中の 暗い画面を さがす：dark.py 場所 段 回 コマ数 出力の頭（まん中が 暗い順に 6枚 残す）
import sys, io; from shot import *; from PIL import Image, ImageStat
st,lv,wv,n,o=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
with sync_playwright() as p:
    b,g,errs=open_page(p,f'salvage.html?manual=1&q=low&st={st}',640,360); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=60000)
    g.evaluate("""async a=>{const m=await import('./salvage/src/com.js'),V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};window.st=n=>{for(let i=0;i<n;i++)__sv.step(1/60)};window.dr=()=>{V.cut=1;for(let i=0;i<3;i++)R0(1/60)};
      __sv.PICK.lv=[a[0],a[0],a[0],a[0]];__sv.start(a[1]);__sv.bot=(S,c)=>{const s=S.P[S.me??0],I=m.think(S,s,1/60)||{};if(I.at){const x=I.at[0]-s.p.x,z=I.at[2]-s.p.z,w=Math.atan2(x,z);c.yaw+=Math.atan2(Math.sin(w-c.yaw),Math.cos(w-c.yaw))*.12;const y=I.at[1]-s.p.y-1.3;c.pit+=(Math.max(-.6,Math.min(.5,Math.atan2(y,Math.hypot(x,z))))-c.pit)*.12}const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return {mx:-((I.mx||0)*f[1]-(I.mz||0)*f[0]),mz:(I.mx||0)*f[0]+(I.mz||0)*f[1],fire:I.fire,swim:I.swim,jump:I.jump,put:I.put}};const s=document.createElement('style');s.textContent='#ui,#hud,#mk{display:none!important}';document.head.append(s)}""",[lv,wv])
    R=[]
    for i in range(n):
        q=g.evaluate("()=>{st(80);dr();const s=__sv.sim,p=s.P[s.me],c=__sv.V.cam.position;return [s.phase,+s.pt.toFixed(0),+p.p.x.toFixed(1),+p.p.y.toFixed(1),+p.p.z.toFixed(1),p.swim?1:0,p.down?1:0,+Math.hypot(c.x-p.p.x,c.y-p.p.y-1.3,c.z-p.p.z).toFixed(1),s.mod,Math.min(9,...s.E.map(e=>Math.hypot(e.p.x-c.x,e.p.z-c.z))).toFixed(1)]}")
        im=Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=80))).convert('RGB'); L=ImageStat.Stat(im.crop((120,60,520,300)).convert('L')).mean[0]; R.append((L,i,q,im))
        if q[0]=='end': break
    R.sort(key=lambda r:r[0]); print('場所',st,'明るさ まん中の値',round(R[len(R)//2][0]),'枚数',len(R),'まん中の 半分より 暗い',sum(r[0]<R[len(R)//2][0]*.5 for r in R))
    I=Image.new('RGB',(1280,1080))
    for k,r in enumerate(R[:6]): I.paste(r[3],(k%2*640,k//2*360)); print(k,round(r[0]),r[1],r[2])
    I.save(o+'.jpg',quality=85); print(errs[:3]); b.close()
