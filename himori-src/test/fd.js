// 筆の字が出る所を ひととおり撮る。node fd.js [縦]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const t=process.argv[2]==='縦';const pg=await b.newPage({viewport:t?{width:390,height:844}:{width:960,height:540}});const er=[];pg.on('pageerror',e=>er.push(e.stack.slice(0,300)));pg.on('requestfailed',r=>er.push(r.url()));await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=mid');await pg.waitForFunction('window.ready',null,{timeout:90000});await pg.evaluate(()=>{for(let i=0;i<5;i++)__hm.step(1/60)});
let n=0;const sh=async(f,ms,a)=>{await pg.evaluate(f,a);await pg.waitForTimeout(ms);await pg.screenshot({path:`fd${n++}.png`})};
await sh(()=>{},900);
await sh(()=>{const {G,ui,step,start}=__hm;G.ch=2;G.skip=1;start(1,1);for(let i=0;i<40;i++)step(1/60);document.getElementById('hud').classList.remove('off');G.skip=0;step(1/60);G.skip=1;ui.pop('見切り',2);document.querySelectorAll('.pop').forEach(e=>e.style.animationDuration='6s')},1100);
await sh(()=>{__hm.ui.pop('見切り 三連',2);document.querySelectorAll('.pop').forEach(e=>e.style.animationDuration='6s');__hm.ui.title('陣太鼓','鳴るたび 援軍が来る')},1400);
await sh(()=>{document.querySelector('#pops').innerHTML='';__hm.ui.title('鬼面の将','灯を奪った者');__hm.ui.pop('弾き',1);document.querySelectorAll('.pop').forEach(e=>e.style.animationDuration='6s')},1300);
await sh(()=>{document.querySelector('#pops').innerHTML='';document.querySelector('#ttl').classList.remove('on');__hm.ui.big('討ち取ったり')},2300);
await sh(()=>{document.querySelector('#big').classList.remove('on');__hm.ui.now()},400);
await sh(()=>{__hm.ui.nowOff();__hm.I.menu.push('pause');__hm.step(1/60)},700);
await sh(()=>{const m=document.querySelector('#menu');m.hidden=true;__hm.G.mode='dead';__hm.ui.dead()},2300);
await sh(()=>{document.querySelector('#dead').hidden=true;__hm.G.mode='end';__hm.ui.result(Object.assign({t:200,hit:3,mikiri:10,dead:0,best:4,par:5},__hm.G.stat,{t:200,hit:3,mikiri:10,dead:0}))},5200);
console.log('足りない字',await pg.evaluate(async()=>[...(await import('./himori/js/fude.js')).miss].join('')),er.slice(0,4));await b.close()})()
