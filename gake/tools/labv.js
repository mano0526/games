// 練習場の絵（配信 8770 が いる。lbはば.png・b・c）： node labv.js はば 高さ [1=タッチ]
const {chromium}=require('playwright');(async()=>{const [,,w,h,t]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+w,height:+h},hasTouch:!!t,isMobile:!!t});p.on('pageerror',e=>console.log('NG',e.message));await p.route('**/gstatic.com/**',r=>r.abort());
await p.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window);let h=0,q=[];window.__hold=v=>h=v;window.requestAnimationFrame=f=>h?(q.push(f),0):R(f);window.__tick=t=>{const x=q;q=[];x.forEach(f=>f(t));};});
await p.goto('http://127.0.0.1:8770/gake.html?np=local');await p.waitForFunction(()=>window.__gk&&__gk.scr!=='load',null,{timeout:90000});
await p.evaluate(async t=>{const G=__gk.G;G.setQ(1);__hold(1);window.__T=performance.now()+1e5;__gk.setRun({mode:'train',want:0,pl:[{key:'amane',cpu:0,dev:t?'touch':'kb1'},{key:'misaki',cpu:1,dev:null}],opt:{train:1,stocks:3,items:0,seed:7}});await __gk.start();for(let i=0;i<60;i++){__T+=16.7;__tick(__T);}},t);
const T=n=>p.evaluate(n=>{for(let i=0;i<n;i++){__T+=16.7;__tick(__T);}},n);
await T(3);await p.screenshot({path:`lb${w}.png`});
await p.evaluate(()=>{const f=__gk.M.f[0];f.x=-16;f.y=-10.5;f.vy=0;f.ground=null;f.st='air';});await T(2);await p.screenshot({path:`lb${w}b.png`});
await p.evaluate(()=>{__gk.LB.drill(1);__gk.LB.show();});await p.evaluate(()=>{__gk.G.scaleK=.2;__gk.G.size();});await T(70);await p.evaluate(()=>{__gk.G.scaleK=1;__gk.G.size();});await T(3);await p.screenshot({path:`lb${w}c.png`});
console.log('ok');await b.close();})();
