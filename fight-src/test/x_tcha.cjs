// 練習場：とめたまま 相手・自分を かえられるか（キャラえらびに もどらない）。 node test/x_tcha.cjs [絵]
const{chromium}=require('playwright');let ng=0;const ok=(c,m,x='')=>{console.log(c?'OK':'NG',m,x);if(!c)ng++};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),g=await b.newPage({viewport:{width:960,height:540}});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('file://'+(process.env.FG||require('path').resolve(__dirname,'../../fight.html')));await g.waitForSelector('nav button',{timeout:60000});await g.evaluate('window.__manual=1');
await g.evaluate(async()=>{const f=__fg;f.cfg.mode=2;f.cfg.c=[0,5];await f.looks();f.startGame();for(let i=0;i<160;i++)f.tick()});await g.keyboard.press('Escape');await g.waitForSelector('[data-a="tc:1:1"]');
const st=()=>g.evaluate(()=>({c:__fg.G.f.map(p=>p.c),s:__fg.scene,p:!!document.querySelector('[data-a="tc:1:1"]'),fo:document.activeElement?.dataset?.a}));
await g.click('[data-a="tc:1:1"]');await g.waitForFunction(()=>__fg.G.f[1].c===0);let r=await st();ok(r.c[0]===0&&r.s==='pause'&&r.p,'相手を かえても とまったまま（同じキャラも）',JSON.stringify(r));
await g.click('[data-a="tc:0:-1"]');await g.waitForFunction(()=>__fg.G.f[0].c===5);r=await st();ok(r.c[1]===0&&r.s==='pause','自分を かえる',JSON.stringify(r));if(process.argv[2])await g.screenshot({path:process.argv[2]+'/tcha.jpg',type:'jpeg'});
for(let i=0;i<9;i++)g.click('[data-a="tc:1:1"]').catch(()=>{});await g.waitForTimeout(2500);r=await st();ok(r.s==='pause','つづけて おしても こわれない',JSON.stringify(r));
await g.keyboard.press('Escape');r=await g.evaluate(()=>{const f=__fg;for(let i=0;i<200;i++)f.tick();for(let i=0;i<3;i++)f.draw(.1);return[f.scene,f.G.ph,f.G.f[1].c===f.cfg.c[1]]});ok(r[0]==='game'&&r[2],'もどると その相手で 練習',r.join());
ok(!er.length,'エラーなし',er.join());await b.close();process.exit(ng?1:0)})();
