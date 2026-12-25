// node seq.js 出力 幅 高さ 画質 "用意JS" "コマの間JS;;…" ： 1つのページで続けて撮る
const {chromium}=require('playwright');const [,,out,w,h,q,js,steps]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});const pg=await b.newPage({viewport:{width:+w,height:+h}});
pg.on('pageerror',e=>console.log('PE',String(e.stack).slice(0,400)));
await pg.goto(`http://127.0.0.1:8777/hari.html?test=1&q=${q}`);await pg.waitForFunction('window.__h&&__h.ready',null,{timeout:60000});
const pre='const g=window.__h;const S=(n,d=1/30)=>{for(let i=0;i<n;i++)g.step(d)};';
await pg.evaluate(`(async()=>{${pre}${js.replace(/const it=/,'const it=window.__it=')}})()`);await pg.addStyleTag({content:'#load{display:none!important}'});
let i=0;for(const s of steps.split(';;')){const r=await pg.evaluate(`(async()=>{${pre}const it=window.__it;let r;${s};g.draw();return [r,document.querySelector('#c').toDataURL('image/png').slice(22)]})()`);if(r[0]!==undefined&&r[0]!==null)console.log(i,r[0]);require('fs').writeFileSync(`${out}${i++}.png`,Buffer.from(r[1],'base64'))}
await b.close()})()
