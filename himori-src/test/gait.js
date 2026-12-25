// 歩く・走る・構えて歩く・横歩きを 横から連続コマで見る。node gait.js 種類(run|walk|saya|guard|side|enemy) 絵の頭文字。DA=カメラの向き(0=後ろ 1.57=横 3.1=前)
const {chromium}=require('playwright');const [,,kind='run',out='ga']=process.argv,DA=+(process.env.DA||1.57);
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:480,height:540}});const er=[];pg.on('pageerror',e=>er.push('PE '+e.stack.slice(0,400)));
await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=mid');await pg.waitForFunction('window.ready',null,{timeout:50000});
await pg.evaluate(kind=>{const {G,I,S,step,start}=__hm;G.ch=0;G.skip=1;start(0,1);for(let i=0;i<5;i++)step(1/60);S.mood(.75,0);S.envMap();document.getElementById('hud').style.display='none';for(const n of ['tip','title'])if(document.getElementById(n))document.getElementById(n).style.display='none';for(const e of G.en)e.remove();G.en=[];G.wt=99;
window.sw=n=>{const h=G.h,B=I.tk.b;for(let i=0;i<n;i++){G.wt=99;for(const k in B)B[k]=0;I.tk.mx=0;I.tk.my=1;G.cy=0;if(kind==='walk')I.tk.my=.45;if(kind==='saya')B.saya=1;if(kind==='guard')B.grd=1;if(kind==='side'){B.saya=1;I.tk.my=0;I.tk.mx=1}step(1/60)}}
;sw(80)},kind);
const o=[];for(let k=0;k<8;k++){o.push(await pg.evaluate(([k,DA])=>{const {G,S}=__hm;G.skip=1;sw(k?5:1);const p=G.h.pos,a=Math.PI+DA+G.h.c.yaw,C=G.cam;C.position.set(p.x+Math.sin(a)*3.1,p.y+1.15,p.z+Math.cos(a)*3.1);C.lookAt(p.x,p.y+.92,p.z);C.fov=42;C.updateProjectionMatrix();C.updateMatrixWorld();for(let j=0;j<2;j++)S.render(1/60,p);return G.h.s+' '+G.h.c.vel.length().toFixed(2)+' 刀'+G.h.c.carry.toFixed(1)},[k,DA]));await pg.screenshot({path:`${out}${k}.png`})}
console.log(kind,o.join(' / '));console.log(er.join('\n')||'エラーなし');await b.close()})()
