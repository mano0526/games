// 弾き par・受け blk・被弾 hurt・とどめ fin の連続コマ（当たった瞬間から）。node act.js 種類
const {chromium}=require('playwright');(async()=>{const k=process.argv[2],N=6,D=[0,3,4,6,8,12];const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:640,height:360}});const er=[];pg.on('pageerror',e=>er.push(e.stack.slice(0,300)));await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=mid');await pg.waitForFunction('window.ready',null,{timeout:90000});
console.log(k,await pg.evaluate(k=>{const {G,I,step,start}=__hm;G.ch=0;G.skip=1;start(1,1);G.mkN=2;for(let j=0;j<4;j++)step(1/60);const h=G.h,e=G.en.find(e=>!e.d.bow);G.alert(e);const B=I.tk.b;for(let j=0;j<150;j++){h.inv=1;step(1/60)}for(const o of G.en)if(o!==e){o.c.pos.z=h.pos.z+12;o.cool=99}
 e.c.pos.set(h.pos.x+.1,e.c.pos.y,h.pos.z+1.9);h.c.yaw=0;G.cy=0;for(let j=0;j<20;j++){h.inv=1;e.cool=9;step(1/60)}h.inv=0;h.hp=100;const s0=JSON.stringify(G.stat);
 if(k==='fin'){e.open();for(let j=0;j<20;j++){h.inv=1;step(1/60)}B.atk=1;let j=0;while(j++<200&&!(h.s==='fin')){step(1/60);B.atk=j%8<3?1:0}window.adv=n=>{B.atk=0;for(let i=0;i<n*4;i++){h.inv=1;step(1/60)}};return h.s+j}
 if(/^(dod|kabu|getsu|ama|tomoshi|shizu|hiba)$/.test(k)){e.hp=e.max=400;e.cool=9;const far=k==='ama'||k==='hiba'?4.5:1.9;e.c.pos.z=h.pos.z+far;let j=0;const c=h.c;
  if(k==='dod'){e.s='fight';G.tok=e;e.play('e1');while(j++<200&&e.tth>.16)step(1/60);B.dod=1;I.tk.mx=1;step(1/60)}
  else if(k==='kabu'){B.atk=1;while(j++<200&&!(c.at&&c.at.n==='kabu')){h.inv=1;step(1/60)}while(j++<300&&c.at&&c.at.t<c.at.w*.55){h.inv=1;step(1/60)}}
  else{h.ki=3;G.wl=[0,1,2,3,4];for(let i=0;i<5;i++){G.wi=i;if(G.wz.k===k)break}B.waza=1;while(j++<60&&h.s!=='waza')step(1/60);B.waza=0;while(j++<200&&c.at&&c.at.t<c.at.w*.6)step(1/60)}
  window.adv=n=>{if(n)for(const q in B)B[q]=0;I.tk.mx=0;for(let i=0;i<n;i++)step(1/60)};return h.s+' '+h.n+' '+(c.at&&c.at.n)+' '+j}
 e.s='fight';G.tok=e;e.play('e1');let j=0;const p0=G.stat.par,hp0=h.hp;while(j++<200){B.grd=k==='blk'?1:k==='par'&&e.tth<.1?1:0;step(1/60);if(G.stat.par>p0||h.hp<hp0||k==='blk'&&(e.tth>5&&j>10&&!e.live||e.c.at&&e.c.at.t>e.c.at.w+e.c.at.a*.6))break}
 window.adv=n=>{B.grd=k==='blk'?1:0;for(let i=0;i<n;i++)step(1/60)};return j+' '+JSON.stringify(G.stat)+' hp'+h.hp},k));
for(let i=0;i<N;i++){await pg.evaluate(d=>{const {G,step}=__hm;G.skip=1;adv(d);G.skip=0;step(1/240)},D[i]);await pg.waitForTimeout(120);await pg.screenshot({path:`ac_${k}${i}.png`})}console.log(er.join()||'エラーなし');await b.close()})()
