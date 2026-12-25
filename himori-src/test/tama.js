// 玉突きを 連続コマで見る。node tama.js [縦]
const {chromium}=require('playwright');const T=process.argv[2]==='縦';
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:T?{width:390,height:844}:{width:960,height:540}});const er=[];pg.on('pageerror',e=>er.push('PE '+e.stack.slice(0,400)));
await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=mid');await pg.waitForFunction('window.ready',null,{timeout:50000});
await pg.evaluate(async()=>{const {G,I,step,goTri}=__hm;const {TRI}=await import('./himori/js/trials.js');goTri(TRI.findIndex(t=>t.k==='tamatsuki'));G.skip=1;for(let i=0;i<40;i++)step(1/60);const h=G.h,cx=__pathX(47),[a,c]=G.en;for(const e of G.en){e.s='fight';e.cool=9}
h.pos.set(cx-1.2,0,45);h.c.first=1;h.c.cape.init=0;a.c.pos.set(cx-.6,0,46.5);c.c.pos.set(cx+.5,0,49.2);h.c.yaw=G.cy=.38;for(let i=0;i<20;i++){a.c.pos.set(cx-.6,a.c.pos.y,46.5);c.c.pos.set(cx+.5,c.c.pos.y,49.2);step(1/60)}I.tk.b.atk=1;step(1/60);step(1/60);I.tk.b.atk=0});
for(let k=0;k<8;k++){console.log(await pg.evaluate(k=>{const {G,step}=__hm;G.skip=1;for(let i=0;i<(k?5:3);i++)step(1/60);G.skip=0;step(1/60);return G.en.map(e=>e.k+e.s+e.kb.length().toFixed(1)).join(' ')},k));await pg.screenshot({path:`tm${k}.png`})}
console.log(er.join('\n')||'エラーなし');await b.close()})()
