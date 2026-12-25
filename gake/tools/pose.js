// 1人の 技を コマごとに 見る：node pose.js 闘士 技:コマ,…  出力
const {chromium}=require('playwright'),fs=require('fs');const [,,key,list,out,D='7',st='2']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:560,height:420}});p.on('pageerror',e=>console.log('NG',e.message));p.on('console',m=>m.type()==='error'&&console.log('E',m.text().slice(0,300)));await p.route('**/gstatic.com/**',r=>r.abort());
await p.goto('http://127.0.0.1:8770/gake.html?np=local');await p.waitForFunction(()=>window.__gk&&__gk.scr!=='load',null,{timeout:90000});
const r=await p.evaluate(async([key,list,D,st])=>{const G=__gk.G;await G.loadStage(+st);G.setQ(1);__gk.setRun({mode:'train',st:+st,want:+st,pl:[{key,dev:'none'},{key:'shigure',dev:'none'}],opt:{train:true}});await __gk.start(true);window.requestAnimationFrame=()=>0;const M=__gk.M,NO={x:0,y:0,a:0,b:0,j:0,g:0,s:0};const O=[];const fr=(k,snap)=>G.frame(M,k,{cam:{x:M.f[0].x+.6,y:1.3,d:+D},snap});
 const S0=M.snap();for(const it of list.split(',')){const [id,at,face]=it.split(':');M.load(S0);const f=M.f[0],e=M.f[1];f.x=0;e.x=id[0]==='t'||id==='hit'?1:face==='e'?1.1:7;f.dir=1;e.dir=-1;for(let i=0;i<12;i++){M.step([NO,NO]);fr(1/60,i<2);}
  let n=+at;const inp={...NO};if(id==='run')inp.x=1;else if(id==='guard')inp.g=1;else if(id==='idle'){}else if(id==='jump')inp.j=1;else if(id==='hit'){M.start(e,'S');e.t=0;}else if(id[0]==='t'){M.hold(f,e);M.stop=0;}else M.start(f,id);
  if('na fa ba ua da'.split(' ').includes(id)){f.y=.9;f.vy=3;f.ground=null;}if(id[0]==='t'){f.st='hold';f.t=9;for(let i=0;i<1;i++){M.step([{...NO,x:id==='tf'?1:id==='tb'?-1:0,y:id==='tu'?1:id==='td'?-1:0},NO]);}}
  for(let i=0;i<n;i++){M.step([inp,NO]);for(const v of M.ev)G.event?.(v,M);fr(1/60);let g=0;while(M.stop>0&&g++<40){M.step([inp,NO]);}}
  for(let q=0;q<1;q++)fr(.0001);const c=document.createElement('canvas');c.width=560;c.height=420;const x=c.getContext('2d');x.drawImage(G.cv,0,0,560,420);x.fillStyle='#fff';x.font='22px sans-serif';x.fillText(it,8,24);O.push(c.toDataURL('image/jpeg',.85));}return O;},[key,list,D,st]);
r.forEach((u,i)=>fs.writeFileSync('iwt_'+i+'.jpg',Buffer.from(u.split(',')[1],'base64')));const n=r.length,C=Math.min(4,n);
require('child_process').execFileSync('python3',['-c',`from PIL import Image
o=Image.new('RGB',(560*${C},420*${Math.ceil(n/C)}))
for i in range(${n}):o.paste(Image.open('iwt_%d.jpg'%i),(i%${C}*560,i//${C}*420))
o.save('${out}',quality=85)`]);console.log('ok');await b.close();})();
