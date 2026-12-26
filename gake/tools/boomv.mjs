// 爆発の中の 闘士が 見えるか：配信 8770 が いる。NODE_PATH=$(npm root -g) node boomv.mjs 出力.jpg（行＝種類、列＝1・4・8・14・24コマ目）
import {createRequire} from 'module';import fs from 'fs';import {execFileSync} from 'child_process';const {chromium}=createRequire(process.env.NODE_PATH+'/')('playwright');const [,,out]=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('NG',e.message));await p.route('**/gstatic.com/**',r=>r.abort());
await p.goto('http://127.0.0.1:8770/gake.html?np=local');await p.waitForFunction(()=>window.__gk&&__gk.scr!=='load',null,{timeout:90000});
const r=await p.evaluate(async()=>{const G=__gk.G;await G.loadStage(0);G.setQ(1);__gk.setRun({mode:'train',st:0,want:0,pl:[{key:'shigure',dev:'none'},{key:'hibana',dev:'none'}],opt:{train:true}});await __gk.start(true);window.requestAnimationFrame=()=>0;const M=__gk.M,O=[],NO={x:0,y:0,a:0,b:0,j:0,g:0,s:0};
M.f[0].x=-.8;M.f[1].x=.9;M.f[0].dir=1;M.f[1].dir=-1;const cam={x:0,y:2.2,d:14};for(let i=0;i<14;i++){M.step([NO,NO]);G.frame(M,1/60,{cam,snap:i<2});}
const T=[['rocket',{k:'boom',r:.85,sk:'rocket'}],['bomb',{k:'boom',r:1.7,sk:'bomb'}],['tama',{k:'boom',r:2.4,sk:'tama'}],['shell',{k:'boom',r:3,sk:'shell'}],['oni',{k:'boom',r:1,sk:'oni'}],['fire',{k:'burst',fx:'fire',r:1.5}],['toss',{k:'burst',fx:'',r:1.2}],['hit',{k:'hit',d:20,k_:1.6,ang:.6,strong:1,f:0}]];
for(const [n,e] of T){G.fx.L.length=0;G.event({...e,x:0,y:1,f:e.f??0},M);let t=0;for(const at of[1,4,8,14,24]){while(t<at){G.frame(M,1/60,{cam});t++;}const c=document.createElement('canvas');c.width=480;c.height=270;const x=c.getContext('2d');x.drawImage(G.cv,0,0,480,270);x.fillStyle='#fff';x.font='20px sans-serif';x.fillText(n+' '+at,8,22);O.push(c.toDataURL('image/jpeg',.85));}for(let i=0;i<70;i++)G.fx.update(1/60);G.flashA=0;G.dark=0;}return O;});
r.forEach((u,i)=>fs.writeFileSync('bm_'+i+'.jpg',Buffer.from(u.split(',')[1],'base64')));
execFileSync('python3',['-c',`from PIL import Image
n=${r.length}
o=Image.new('RGB',(480*5,270*(n//5)))
for i in range(n):o.paste(Image.open('bm_%d.jpg'%i),(i%5*480,i//5*270))
o.save('${out}',quality=85)`]);console.log('ok');await b.close();
