// 麺の 売り切れ：店が 止まらず 早く しまるか（1人・本物のページ）。 node test/sold.js [絵の頭]
const {chromium}=require('playwright');(async()=>{const o=process.argv[2];const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});const er=[];p.on('pageerror',e=>er.push(e.message));const ok=(n,v)=>console.log(v?'○':'×',n);
await p.goto('http://127.0.0.1:8779/yonaki.html?test=1&std=1&q=0&np=local');await p.waitForFunction(()=>window.__ready,null,{timeout:90000});
const S=n=>p.evaluate(n=>{const f=__y.g.frame;__y.g.frame=()=>{};for(let i=0;i<n;i++)__y.step(1/30);__y.g.frame=f},n);
await p.evaluate(async()=>{__y.newGame(0);await new Promise(r=>setTimeout(r,700));__y.hud.open&&__y.hud.shut();__y.sim.s.stock.noodle=0});
ok('麺が 無いと 開かない',await p.evaluate(()=>{__y.openShop();return !__y.sim.svc}));
await p.evaluate(()=>{const s=__y.sim.s;s.stock.noodle=2;__y.openShop()});for(let i=0;i<30;i++){await S(60);await p.evaluate(()=>{for(const c of __y.sim.cs)if(c.st==='ask')__y.sim.take(c)});if(await p.evaluate(()=>__y.sim.cs.filter(c=>c.st==='wait').length>=2))break}
await p.evaluate(()=>{__y.sim.op('me','drop',[0]);__y.sim.op('me','drop',[1])});await S(10);
ok('売り切れに なる',await p.evaluate(()=>!!__y.sim.svc.sold));if(o){await p.evaluate(()=>{for(let i=0;i<16;i++)__y.step(1/30)});await p.screenshot({path:o+'_1.png'})}
const w=await p.evaluate(()=>__y.sim.cs.filter(c=>c.st==='wait').map(c=>c.id));await S(150);ok('作れる分の 客は 待っている '+w,await p.evaluate(w=>w.slice(0,2).every(i=>__y.sim.cust(i)?.st==='wait'),w));
await p.evaluate(()=>{__y.sim.holes.fill(null)});await S(30*25);ok('麺を すてても 夜は おわる',await p.evaluate(()=>!__y.sim.svc&&__y.sim.phase==='close'));if(o){await p.evaluate(()=>{for(let i=0;i<16;i++)__y.step(1/30)});await p.screenshot({path:o+'_2.png'})}
ok('エラーなし '+er,!er.length);await b.close()})();
