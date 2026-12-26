/* コントローラーが 外れたら 中断する（使っている物だけ）。画面を かくした時も。 node test/x_pad.cjs */
const{chromium}=require('playwright'),P=require('path');(async()=>{let bad=0;const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)bad++};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader']}),g=await b.newPage({viewport:{width:480,height:270}});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.addInitScript(()=>{window.__manual=1;window.__P=[];navigator.getGamepads=()=>window.__P;window.__mk=i=>({index:i,connected:true,id:'pad'+i,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))})});
await g.goto('file://'+P.resolve(process.env.FG||'../fight.html')+'?test=1');await g.waitForSelector('nav button',{timeout:90000});
const go=()=>g.evaluate('__P=[__mk(0),__mk(1)];__fg.cfg.mode=0;__fg.startGame();for(let i=0;i<5;i++)__fg.tick()'),off=i=>g.evaluate(i=>{const q=__P[i];__P.splice(i,1);const e=new Event('gamepaddisconnected');e.gamepad=q;dispatchEvent(e)},i),sc=()=>g.evaluate('__fg.scene');
await go();ok(await sc()==='game','試合が 始まる',await sc());await off(1);ok(await sc()==='game','使っていない 物が 外れても 止まらない');
await g.evaluate('__P[0].buttons[2].pressed=true;__fg.tick();__P[0].buttons[2].pressed=false;__fg.tick()');await off(0);ok(await sc()==='pause','使っている 物が 外れたら 止まる',await sc());ok(await g.evaluate("getComputedStyle(document.querySelector('#msg')).display!=='none'&&/接続が 切れ/.test(document.querySelector('#msg').textContent)"),'知らせが 出る');
await g.evaluate("__fg.act('resume')");ok(await sc()==='game','つづけられる');await g.evaluate("__manual=0;Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))");ok(await sc()==='pause','画面を かくすと 止まる',await sc());
ok(!er.length,'エラーなし',er[0]||'');await b.close();process.exit(bad)})();
