// 長く遊んだ時に 物が たまっていかないか（形・絵・場面の物の数）
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:320,height:180}});const er=[];pg.on('pageerror',e=>er.push('PE '+e.stack.slice(0,400)));
await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=low');await pg.waitForFunction('window.ready',null,{timeout:50000});
const mode=process.argv[2];for(let r=0;r<6;r++){console.log(mode,r,JSON.stringify(await pg.evaluate(([mode,r])=>{const {G,T,step}=__hm;const kill=()=>{G.h.hp=G.h.mx;G.h.inv=9;for(const e of[...G.en])if(e.live){e.hp=1;e.s='fight';e.hurt(9999,new T.Vector3(0,0,1),{heavy:1,iai:1,par:1})}};G.skip=1;
if(mode==='night'){if(!r){G.reset(4,1,1);G.mode='play'}G.ui.pick=()=>{G.wt=.3};let rn_=0;G.ui.road=()=>{const L=G.roads();G.road(L[rn_++%3])};const w=G.wave;for(let i=0;i<2400&&G.wave<w+5;i++){if(i%20===0)kill();step(1/60)}}
else for(let n=0;n<5;n++){G.ch=n&1;G.reset(n,1);G.mode='play';for(let i=0;i<200;i++){if(i%30===29)kill();step(1/60)}}
G.skip=0;step(1/60);G.skip=1;let o=0;G.st.sc.traverse(()=>o++);const m=G.st.R.info.memory;return{wave:G.wave,obj:o,geo:m.geometries,tex:m.textures,prog:G.st.R.info.programs.length,en:G.en.length,old:(G.old||[]).length}},[mode,r])))}
console.log(er.join('\n')||'エラーなし');await b.close()})()
