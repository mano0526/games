/* アーケードの「相手を弱く」：押すたびに 1段ずつ 下がり、「もう一度」でも のこり、次の相手で もどる。 node test/x_easy.cjs 出力先 */
const{chromium}=require('playwright'),P=require('path');(async()=>{let bad=0;const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)bad++};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader']}),g=await b.newPage({viewport:{width:480,height:270}});await g.addInitScript("window.__manual=1");const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('file://'+P.resolve(process.env.FG||'../fight.html')+'?test=1');await g.waitForSelector('nav button',{timeout:90000});
const lv=()=>g.evaluate('__fg.cfg.alv'),act=n=>g.evaluate(n=>__fg.act(n),n);
await g.evaluate("__fg.cfg.mode=3;__fg.cfg.c[0]=0;localStorage.setItem('fg_pre','');__fg.startGame()");
await g.evaluate('__fg.arc.n=4;__fg.startGame()');const a=await lv();await act('easy');const b1=await lv();await act('retry');const r=await lv();await act('easy');const b2=await lv();
ok(a===2,'5人目は 段2',a);ok(b1===1,'1回目で 1段',b1);ok(r===1,'もう一度でも 弱いまま',r);ok(b2===0,'2回目で もう1段',b2);
await g.evaluate('__fg.arc.n=5;__fg.startGame()');ok(await lv()===3,'次の相手で もどる',await lv());ok(!er.length,'エラーなし',er[0]||'');await b.close();process.exit(bad)})();
