// 画面を ひととおり開いて撮る： node test/ui.cjs 出力の頭 menu|tr|phone
const{chromium}=require('playwright'),path=require('path');const[,,out,part='menu']=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),ph=part==='phone';
const g=await b.newPage({viewport:ph?{width:844,height:390}:{width:1280,height:720},hasTouch:ph,isMobile:ph});let bad=0;g.on('pageerror',e=>{bad++;console.log('ERR',e.stack?.slice(0,400))});
await g.goto('file://'+path.resolve(__dirname,'../../fight.html'));await g.waitForSelector('nav button',{timeout:40000});await g.evaluate('window.__manual=1');
const shot=async n=>{await g.evaluate('__fg.draw(.05)');await g.screenshot({path:out+'_'+n+'.jpg',quality:80,type:'jpeg'})},act=a=>g.evaluate(a=>__fg.act(a),a),run=n=>g.evaluate(n=>{for(let i=0;i<n;i++)__fg.tick();for(let i=0;i<4;i++)__fg.draw(.03)},n);
if(part==='menu'){await shot('menu');await act('mode:0');await shot('sel');await act('menu');await act('set');await shot('set');await act('keys:0');await shot('keys');await act('kback');await act('menu');await act('help');await shot('help');await act('hback');await act('mode:3');await act('start');await run(20);await shot('vs')}
else if(part==='tr'){await act('mode:2');await act('tr:box:1');await act('start');await run(30);await g.keyboard.down('u');await run(6);await g.keyboard.up('u');await run(2);await shot('tr');await g.keyboard.press('Escape');await shot('trset');await act('sel');await act('mode:4');await act('tri');await shot('tri');await act('tk:1');await run(10);await g.keyboard.press('2');await run(45);await shot('demo')}
else{await shot('menu');await act('mode:0');await shot('sel');await act('md0:0');await act('start');await g.evaluate("document.querySelector('#touch').classList.add('on')");await run(120);await shot('game')}
console.log(part,bad?'NG':'OK');await b.close();process.exit(bad?1:0)})();
