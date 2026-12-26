// はね床の 段階（ふだん・合図・下がった・巻き上げ）を 1枚に： node flapv.js 出力.jpg [場面の数字 w:t,…] [cam x,y,d]
const {chromium}=require('playwright'),fs=require('fs');const [,,out,sts='0:0,50:0,62:30,0:90,0:300,0:575',cm='']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('NG',e.message));p.on('console',m=>m.type()==='error'&&console.log('誤り',m.text().slice(0,300)));await p.route('**/gstatic.com/**',r=>r.abort());
await p.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window);let h=0;window.__hold=v=>h=v;window.requestAnimationFrame=f=>h?0:R(f);});
await p.goto('http://127.0.0.1:8770/gake.html?np=local');await p.waitForFunction(()=>window.__gk&&__gk.scr!=='load',null,{timeout:90000});
await p.evaluate(async()=>{await __gk.G.loadStage(4);__gk.G.setQ(1);__hold(1);__gk.setRun({mode:'train',want:4,st:4,pl:[{key:'nagi',dev:'none'},{key:'iwao',dev:'none'}],opt:{train:true,seed:3}});await __gk.start(true);const M=__gk.M;M.f[0].x=-6;M.f[1].x=5.5;});
const L=sts.split(',');for(let n=0;n<L.length;n++){const u=await p.evaluate(([w,t,cm])=>{const M=__gk.M,G=__gk.G;M.t=600;M.fl[0]={w,t};M.fl[1]={w:0,t:0};if(t===30)G.event({k:'flwarn',x:-8.7,y:0,s:0},M);if(t===90)G.event({k:'fldrop',x:-8.7,y:0,s:0},M);const c=cm?cm.split(',').map(Number):[0,2.7,22];for(let i=0;i<14;i++)G.frame(M,.03,{cam:{x:c[0],y:c[1],d:c[2]},snap:i<2});return G.cv.toDataURL('image/jpeg',.88);},[+L[n].split(':')[0],+L[n].split(':')[1],cm]);fs.writeFileSync(`flv${n}.jpg`,Buffer.from(u.split(',')[1],'base64'));}
require('child_process').execFileSync('python3',['-c',`from PIL import Image
n=${L.length};o=Image.new('RGB',(1280 if n==1 else 1920,720 if n==1 else 540*((n+1)//2)))
for i in range(n):
  a=Image.open('flv%d.jpg'%i);o.paste(a if n==1 else a.resize((960,540)),(0,0) if n==1 else (i%2*960,i//2*540))
o.save('${out}',quality=88)`]);console.log('ok');await b.close();})();
