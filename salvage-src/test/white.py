# 遊んでいる 途中で 画面が 明るく とぶ 瞬間さがし：white.py 出力の頭 場所(0〜4) 段 秒 [夜通し=1] → 明るい順に 4枚と、その前の できごと
import sys; from shot import *
o,st,w,T=sys.argv[1:5]; nt=len(sys.argv)>5 and sys.argv[5]=='1'
with sync_playwright() as p:
    b,g,e=open_page(p,f'salvage.html?manual=1&q=low&st={st}',640,360); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)',timeout=60000)
    g.evaluate("""async([w,nt])=>{const m=await import('./salvage/src/com.js');const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(nt?5:0,w);
      __sv.bot=(S,c)=>{const s=S.P[S.me],I=m.think(S,s,1/60);if(!I)return{};if(I.at){c.yaw=Math.atan2(I.at[0]-s.p.x,I.at[2]-s.p.z);c.pitch=.12}const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return{mx:-(I.mx*f[1]-I.mz*f[0]),mz:I.mx*f[0]+I.mz*f[1],fire:I.fire,swim:I.swim,jump:I.jump,at:I.at,bomb:I.bomb,sp:I.sp,put:1}};
      window.B=[];window.LG=[];const k=document.createElement('canvas');k.width=64;k.height=36;const x=k.getContext('2d',{willReadFrequently:true}),cv=V.r?.domElement||document.querySelector('canvas');
      window.go=n=>{for(let i=0;i<n&&__sv.state==='play';i++){for(let j=0;j<6;j++){__sv.step(1/60)}R0(1/60);x.drawImage(cv,0,0,64,36);const a=x.getImageData(0,0,64,36).data;let q=0;for(let j=0;j<a.length;j+=4)if(.3*a[j]+.59*a[j+1]+.11*a[j+2]>205)q++;q/=64*36;LG.push(q);if(B.length<4||q>B[B.length-1].q){B.push({q,t:__sv.sim.t,u:cv.toDataURL('image/jpeg',.85)});B.sort((a,b)=>b.q-a.q);const z=[];for(const y of B)if(!z.some(v=>Math.abs(v.t-y.t)<1))z.push(y);B=z.slice(0,4)}}return __sv.sim.t}}""",[int(w),nt])
    n=0
    while n<float(T)*10:
        g.evaluate('go(30)'); n+=30
    import base64
    for i,x in enumerate(g.evaluate('B')): open(f'{o}_{i}.jpg','wb').write(base64.b64decode(x['u'].split(',')[1])); print(i,round(x['q']*100),'%',round(x['t'],1),'秒')
    L=g.evaluate('LG'); print('1割こえ',round(100*sum(q>.1 for q in L)/len(L),1),'% 2割こえ',round(100*sum(q>.2 for q in L)/len(L),1),'%',len(L),'枚'); print(e[:3]); b.close()
