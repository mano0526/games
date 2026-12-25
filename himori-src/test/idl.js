// 気づいていない敵を 近くから見る。node idl.js 章 戦い [秒]
const {chromium}=require('playwright');const [,,ch=0,ar=1,out='id']=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:640,height:400}});const er=[];pg.on('pageerror',e=>er.push('PE '+e.stack.slice(0,400)));
await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=mid');await pg.waitForFunction('window.ready',null,{timeout:50000});
await pg.evaluate(([ch,ar])=>{const {G,S,step,start}=__hm;G.ch=ch;G.skip=1;start(ar,1);for(let i=0;i<20;i++)step(1/60);for(const n of ['hud','tip','title'])if(document.getElementById(n))document.getElementById(n).style.display='none';G.en.forEach(e=>e.lt=0)},[+ch,+ar]);
for(let k=0;k<6;k++){console.log(await pg.evaluate(k=>{const {G,S,step}=__hm;G.skip=1;const h=G.h;for(let i=0;i<(k?66:30);i++){G.h.pos.z=G.h.pos.z;step(1/60)}let x=0,z=0;for(const e of G.en){x+=e.c.pos.x;z+=e.c.pos.z}x/=G.en.length;z/=G.en.length;const y=G.w.height(x,z),C=G.cam;C.position.set(x+1.6,y+1.5,z-4.6);C.lookAt(x,y+.95,z);C.fov=44;C.updateProjectionMatrix();C.updateMatrixWorld();for(let j=0;j<2;j++)S.render(1/60,G.en[0].c.pos);return G.en.map(e=>e.k+' '+e.s+' '+e.c.yaw.toFixed(1)).join('/')},k));await pg.screenshot({path:`${out}${k}.png`})}
console.log(er.join('\n')||'エラーなし');await b.close()})()
