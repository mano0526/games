// 試合中の 4場面を 1枚の絵に（配信 8770 が いる）： node look.js 場所 闘士,闘士 画質 コマ,コマ,コマ,コマ
const {chromium}=require('playwright'),fs=require('fs');const [,,st,ks,q,at]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('NG',e.message));await p.route('**/gstatic.com/**',r=>r.abort());
await p.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window);let h=0,q=[];window.__hold=v=>h=v;window.requestAnimationFrame=f=>h?(q.push(f),0):R(f);window.__tick=t=>{const x=q;q=[];x.forEach(f=>f(t));};});
await p.goto('http://127.0.0.1:8770/gake.html?np=local');await p.waitForFunction(()=>window.__gk&&__gk.scr!=='load',null,{timeout:90000});
await p.evaluate(async([st,ks,q])=>{await __gk.G.loadStage(st);__gk.G.setQ(q);__hold(1);window.__T=performance.now()+1e5;__gk.setRun({mode:'vs',want:st,pl:ks.map((k,i)=>({key:k,cpu:4,dev:null})),opt:{stocks:3,items:1,seed:7}});await __gk.start();},[+st,ks.split(','),+q||1]);
let n=0;for(const t of at.split(',').map(Number)){await p.evaluate(t=>{const M=__gk.M,G=__gk.G;while(M.t<t-100&&!M.over){__gk.step();M.ev.length=0;}G.scaleK=.2;G.size();for(let i=0;i<96;i++){__gk.step();__T+=16.7;__tick(__T);}G.scaleK=1;G.size();for(let i=0;i<4;i++){__gk.step();__T+=16.7;__tick(__T);}},t);fs.rmSync(`lk${st}_${n}.jpg`,{force:true});await p.screenshot({path:`lk${st}_${n++}.jpg`,quality:85});}
require('child_process').execFileSync('python3',['-c',`from PIL import Image
o=Image.new('RGB',(2560,720*${Math.ceil(n/2)}))
for i in range(${n}):o.paste(Image.open('lk${st}_%d.jpg'%i),(i%2*1280,i//2*720))
o.save('lk${st}.jpg',quality=85)`]);console.log('ok',st);await b.close();})();
