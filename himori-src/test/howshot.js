// 説明画面の4枚を 本物のゲームから撮る
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:960,height:600}});pg.on('pageerror',e=>console.log(e.stack.slice(0,300)));await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=high');await pg.waitForFunction('window.ready',null,{timeout:80000});
console.log(await pg.evaluate(()=>{const {G,I,step,start,S}=__hm;G.skip=1;start(4,1);for(let i=0;i<60;i++)step(1/60);const e=window.E=G.en.find(e=>e.big)||G.en[0];for(const o of G.en)if(0)o.c.pos.set(o.c.pos.x,0,o.c.pos.z+60);G.alert(e);for(const t of [...G.tar])G.tarOff(t);const s=document.createElement('style');s.textContent='body>*:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}';document.head.append(s);
G.h.inv=99;for(let i=0;i<150;i++){G.h.inv=99;e.cool=9;e.q=null;I.tk.b.saya=1;step(1/60)}
window.set=(d)=>{const h=G.h;G.tarReset&&0;h.c.pos.set(e.c.pos.x+d,h.c.pos.y,e.c.pos.z);h.c.yaw=Math.atan2(-1,0);h.c.first=1;h.c.cape.init=0;e.c.yaw=Math.atan2(1,0);h.kb.set(0,0,0);G.cy=h.c.yaw};
G.camera=()=>{const c=S.cam,p=e.c.pos,q=G.h.pos,x=(p.x+q.x)/2-(window.ox??.2),z=(p.z+q.z)/2;c.position.set(x,p.y+1.3,z-6.1);c.lookAt(x,p.y+1.02,z);c.fov=33;c.updateProjectionMatrix();c.updateMatrixWorld()};
E.c.pos.x-=.2;set(2.7);for(let i=0;i<60;i++){G.h.inv=99;e.cool=9;I.tk.b.saya=1;step(1/60)}return [G.h.s,e.s,e.nm]}));
const shot=async n=>{await pg.evaluate(()=>{__hm.G.skip=0;__hm.step(1/600);__hm.step(1/600);__hm.G.skip=1});await pg.waitForTimeout(200);await pg.screenshot({path:'hw'+n+'.png'});console.log(n,await pg.evaluate(()=>[__hm.G.h.s,E.s,E.nm,E.red,E.tth]))};
await shot(0);
await pg.evaluate(()=>{const {G,I,step}=__hm;E.q=[];G.tok=E;E.play('b3');E.s='atk';for(let i=0;i<200&&E.tth>.12;i++){I.tk.b.saya=1;step(1/60)}});await shot(1);
await pg.evaluate(()=>{const {G,I,step}=__hm;I.tk.b.saya=0;for(let i=0;i<7;i++)step(1/60)});await pg.evaluate(()=>{ox=0});await shot(2);await pg.evaluate(()=>{ox=.3});
await pg.evaluate(()=>{const {G,I,step}=__hm;E.hp=E.max;for(let i=0;i<90;i++){G.h.inv=99;E.cool=9;step(1/60)}set(2.7);E.s='fight';E.q=[];G.tok=E;E.play('b4');for(let i=0;i<200&&E.tth>.22;i++){G.h.inv=99;step(1/60)}});await shot(3);await b.close()})()
