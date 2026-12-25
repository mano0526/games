// 目標・裏の巻・先代の画面。node sh.js [縦]
const {chromium}=require('playwright');(async()=>{const t=process.argv[2]==='縦';const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:t?{width:390,height:844}:{width:960,height:540}});const er=[];pg.on('pageerror',e=>er.push(e.stack.slice(0,400)));await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=mid');await pg.waitForFunction('window.ready',null,{timeout:90000});let n=0;const sh=async(f,ms=700)=>{await pg.evaluate(f);await pg.waitForTimeout(ms);await pg.screenshot({path:`sh${n++}.png`})};
const set=(o)=>pg.evaluate(o=>{for(const k in o)localStorage.setItem(k,o[k]);__hm.toTitle();for(let i=0;i<3;i++)__hm.step(1/60)},o);const go=x=>pg.evaluate(x=>{const m=__hm.cur,i=m.rows.findIndex(r=>(r.n+'').startsWith(x));if(i<0)throw Error('行なし '+x+'：'+m.rows.map(r=>r.n));m.i=i;(m.go||m.ok||(()=>0));const r=m.rows[i];r.go()},x);
await set({});await sh(()=>{});
await set({hm_clear:'2',hm_ura:'1'});await sh(()=>{});await go('裏の巻');await sh(()=>{});
await set({hm_clear:'4',hm_ura:'15'});await sh(()=>{});await go('裏の巻');await sh(()=>{});await go('最後');
await sh(()=>{const {G,step}=__hm;G.skip=1;for(let i=0;i<30;i++)step(1/60);const h=G.h,e=G.en[0];h.pos.z=e.c.pos.z-3.4;h.pos.x=e.c.pos.x;h.c.first=1;h.c.cape.init=0;G.alert(e);for(let i=0;i<100;i++){h.inv=1;step(1/60)}G.skip=0;step(1/60);G.skip=1},900);
await sh(()=>{const {G,step}=__hm,e=G.en[0],h=G.h;for(let i=0;i<120;i++){h.inv=1;step(1/60)}e.hurt(e.max*.4,h.pos.clone().set(0,0,1),{iai:1,break_:1});for(let i=0;i<110;i++){h.inv=1;step(1/60)}G.skip=0;step(1/60);G.skip=1},1200);
await sh(()=>{const {G,step}=__hm,e=G.en[0],h=G.h;e.s='fight';e.hurt(e.max*.35,h.pos.clone().set(0,0,1),{iai:1,break_:1});for(let i=0;i<60;i++){h.inv=1;step(1/60)}e.s='fight';e.hurt(9999,h.pos.clone().set(0,0,1),{iai:1,break_:1});window.lastHp=e.hp;for(let i=0;i<60;i++){h.inv=1;step(1/60)}G.skip=0;step(1/60);G.skip=1},900);
console.log('残り体力(1のはず)',await pg.evaluate(()=>lastHp));
await sh(()=>{const {G,step}=__hm,e=G.en[0],h=G.h;e.s='fight';e.hurt(9999,h.pos.clone().set(0,0,1),{iai:1,break_:1,per:1});for(let i=0;i<220;i++){step(1/60)}G.skip=0;step(1/60);G.skip=1},1600);
await sh(()=>{const {G,step}=__hm;for(let i=0;i<330;i++)step(1/60);G.skip=0;step(1/60);G.skip=1},5200);
await set({});await sh(()=>{});console.log(er.slice(0,3),'保存',await pg.evaluate(()=>localStorage.hm_kan));await b.close()})()
