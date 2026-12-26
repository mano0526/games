// 粗さがし：闘士を 4人ずつ 場所に 立たせ、技の 途中を 遊ぶ時の カメラで 撮る（配信 8770）：NODE_PATH=$(npm root -g) node crowdv.mjs 出力の頭 場所,… [技の番号 0〜4]
import {createRequire} from 'module';const {chromium}=createRequire(process.env.NODE_PATH+'/')('playwright');const [,,out='cw',st='0,1,2,3,4,5',mv='0']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('NG',e.message));await p.route('**/gstatic.com/**',r=>r.abort());
await p.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window);let h=0,q=[];window.__hold=v=>h=v;window.requestAnimationFrame=f=>h?(q.push(f),0):R(f);window.__tick=t=>{const x=q;q=[];x.forEach(f=>f(t));};localStorage.setItem('gk_tut','1');});
await p.goto('http://127.0.0.1:8770/gake.html?np=local');await p.waitForFunction(()=>window.__gk&&__gk.scr!=='load',null,{timeout:90000});
const K=await p.evaluate(()=>Object.keys(__gk.FIGHTERS));let n=+mv;
for(const s of st.split(',').map(Number)){const ks=[0,1,2,3].map(i=>K[(s*4+i+ +mv*3)%K.length]);
 await p.evaluate(async([s,ks])=>{const k=__gk;__hold(0);await k.G.loadStage(s);__hold(1);window.__T=performance.now()+1e5;k.setRun({mode:'vs',want:s,pl:ks.map((key,i)=>({key,cpu:0,dev:'kb1'})),opt:{stocks:3,items:0,seed:7,gim:1}});await k.start();},[s,ks]);
 await p.waitForFunction(()=>{__T+=16.7;__tick(__T);return __gk.scr==='play';},null,{timeout:30000,polling:50});
 await p.evaluate(m=>{const k=__gk,M=k.M,G=k.G;G.scaleK=.2;G.size();const Z=()=>M.f.map(()=>({x:0,y:0,a:0,b:0,j:0,g:0,s:0}));while(M.t<40)M.step(Z());M.f.forEach((f,i)=>{f.x=[-6,-2,2,6][i]*.95;f.inv=0;f.dir=i%2?-1:1;});M.ev.length=0;
  for(let i=0;i<30;i++){__T+=16.7;__tick(__T);}const q=Z();q.forEach((o,i)=>{const w=(m+i)%5;if(w===0)o.s=1;if(w===1)o.b=1;if(w===2){o.a=1;o.y=1;}if(w===3){o.b=1;o.x=M.f[i].dir;}if(w===4)o.g=1;});M.step(q);M.step(q);for(let i=0;i<13;i++){if(i===10){G.scaleK=1;G.size();}M.step(q.map(o=>({...o,a:0,b:0,s:0,x:0,y:0})));__T+=.01;__tick(__T);G.frame(M,.0167,{});}},+mv);
 await p.screenshot({path:`${out}_${s}.png`});console.log(s,ks.join());}
await b.close();
