// 見た目の試験: node view.js 出力の頭 幅 高さ "JS"（V が使える。snap(名前) で撮る）
const {chromium}=require('playwright');const [,,pre,w,h,js,page='t_view']=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--in-process-gpu']});const p=await b.newPage({viewport:{width:+w,height:+h}});let n=0;
p.on('pageerror',e=>console.log('PE',String(e.stack).slice(0,600)));p.on('console',m=>{const t=m.text();if(n++<14&&!/GPU stall|fonts/.test(t))console.log(m.type(),t.slice(0,1400))});
await p.exposeFunction('snap',async k=>{await p.screenshot({path:pre+k+'.png',timeout:90000})});
await p.route('**/t.html',r=>r.fulfill({contentType:'text/html',body:`<style>*{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script type=module src="akane/${page}.js"></script>`}));
await p.goto('http://127.0.0.1:8777/t.html');const t=Date.now();try{console.log(await p.evaluate(`(async()=>{for(let i=0;i<200&&!window.V;i++)await new Promise(r=>setTimeout(r,50));const V=await window.V;window.VV=V;const T0=performance.now();${js}})()`))}catch(e){console.log('EV',String(e).slice(0,800))}console.log('秒',(Date.now()-t)/1e3);await b.close()})()
