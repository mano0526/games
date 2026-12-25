// 店の つりあいを測る 人のまね。node bot.js 秒数 種 作戦(machine|hand) … コマは 1/20秒
const {chromium}=require('playwright');const [,,sec,seed,mode]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:320,height:200}});pg.on('pageerror',e=>console.log('PE',String(e.stack).slice(0,300)));
await pg.goto('http://127.0.0.1:8777/hari.html?test=1&q=0');await pg.waitForFunction('window.__h&&__h.ready',null,{timeout:60000});
console.log(await pg.evaluate(`(async()=>{const g=__h;let T0=performance.now();const T1=performance.now(),out=[];localStorage.removeItem('hari_biz1');let s=${seed};const mr=Math.random;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};
await g.start('biz');g.intro=0;let B=g.bz.B;const Z=g.bz,hay=g.hay;hay.nearAt=()=>{};
const S=n=>{for(let i=0;i<n;i++)g.step(.05)};const PF=${process.argv[5]||.45};let ln=0,lb='';const log=x=>out.push((g.time/60).toFixed(1)+'分 '+x);
const walk=(x,z,r)=>{let n=0;while(n++<200){const dx=x-g.hu.pos.x,dz=z-g.hu.pos.z,d=Math.hypot(dx,dz);if(d<r)break;g.yaw=Math.atan2(dx,dz);g.pitch=.2;g.IN.gy=-1;S(1)}g.IN.gy=0;return n};
const look=(x,y,z)=>{const c=g.cam.position,dx=x-c.x,dy=y-c.y,dz=z-c.z;g.yaw=Math.atan2(dx,dz);g.pitch=-Math.atan2(dy,Math.hypot(dx,dz))};
let ls=0,lt=0;while(performance.now()-T0<${sec}*1000&&g.time<9000){if(g.st==='result'){log('=== 山'+(B.mt+1)+' おわり 針'+B.n+' のこり'+(Z.left()/1e4|0)+'万本 '+(B.yen|0)+'文 '+JSON.stringify(B.lv));if(B.mt>=4)break;await g.start('biz');g.intro=0;B=Z.B;hay.nearAt=()=>{};ln=0;lt=g.time;continue}
 if(B.sold+B.n*1000+B.load!==ls){ls=B.sold+B.n*1000+B.load;lt=g.time}else if(g.time-lt>60){{const P=g.hu.pos,rows=[];for(let a=0;a<8;a++){rows.push([.3,.6,.9,1.2,1.6].map(r=>hay.H(P.x+Math.cos(a*.785)*r,P.z+Math.sin(a*.785)*r).toFixed(2)).join(' '))}log('まわりの高さ(東から時計) ここ'+hay.H(P.x,P.z).toFixed(2)+'\\n'+rows.join('\\n'))}log('とまった '+JSON.stringify({v:g.hu.vel.length(),yaw:g.yaw,x:g.hu.pos.x,z:g.hu.pos.z,load:B.load,cap:Z.cap(),hit:g.hit,hd:g.hd,ex:g.items.filter(i=>!i.got&&(i.bent||i.ex)).map(i=>[i.kind,i.p.x,i.p.y,i.p.z,hay.H(i.p.x,i.p.z)])}));break}
 if(g.card){const pr=${mode==='hand'?"['nose','reach','fast','bag','price','luck','treat','oil']":"['oil','price','fast','bag','reach','luck','nose','treat']"};const c=[...document.querySelectorAll('#cards button')].sort((a,b)=>pr.indexOf(a.dataset.c)-pr.indexOf(b.dataset.c));log('無傷 '+B.n+' → '+c[0].dataset.c);c[0].click();await new Promise(r=>setTimeout(r,30));continue}
 if(g.hold){if(!g.card&&!g.shop)S(2);await new Promise(r=>setTimeout(r,30));continue}
 if(g.win){S(4);continue}
 if(B.n!==ln){ln=B.n;log('針'+B.n+' のこり'+(Z.left()/1e4|0)+'万本 '+(B.yen|0)+'文')}
 if(Z.NU.on){const q=Z.NU,o=q.o.position;lt=g.time;if(q.st==='stand'){const a=Math.atan2(g.hu.pos.z-o.z,g.hu.pos.x-o.x);walk(o.x+Math.cos(a)*1.4,o.z+Math.sin(a)*1.4,.5);look(o.x,o.y,o.z);S(2);if(q.ready()){g.digDown();S(1);g.digUp();log('ぬしの針を ぬいた')}S(4);continue}if(!/swim|leap|pin/.test(q.st)){S(4);continue}const x=q.p.x+(Math.random()-.5)*.6,z=q.p.z+(Math.random()-.5)*.6,a=Math.atan2(g.hu.pos.z-z,g.hu.pos.x-x);walk(x+Math.cos(a)*1.1,z+Math.sin(a)*1.1,.45);look(x,hay.H(x,z),z);S(1);g.digDown();S(20);look(q.p.x+(Math.random()-.5)*.6,hay.H(q.p.x,q.p.z),q.p.z+(Math.random()-.5)*.6);S(1);const h=q.hp;g.digUp();S(12);if(q.hp<h)log('ぬし のこり'+q.hp);continue}
 if(${mode==='hand'}&&Z.TA.on&&Z.TA.live()&&!B.egx){B.egx=1;const E=B.eg;walk(E.x+.2,E.z+.9,.45);for(const e of Z.TA.L){for(let i=0;i<8;i++){look(e.g.position.x,e.g.position.y,e.g.position.z);S(1)}if(Z.TA.near){g.digDown();S(1);g.digUp();S(10)}}log('たまご '+E.s);const it=g.items.find(i=>i.role==='needle'&&i.no===0);for(let q=0;q<14&&!it.got&&!it.ex;q++){look(it.p.x,hay.H(it.p.x,it.p.z),it.p.z);S(3);g.digDown();S(1);g.digUp();S(8)}}
 // 買い物（いちばん安い物から。考える時間 2秒）
 const u=Z.UP.filter(u=>Z.cost(u)!=null&&(!u.need||B.lv[u.need])&&!(${mode==='hand'}&&/^c/.test(u.k))).sort((a,b)=>Z.cost(a)-Z.cost(b))[0];if(u&&Z.can(u)){Z.buy(u.k);log('買 '+u.k+B.lv[u.k]);S(40)}
 const ex=g.items.filter(i=>!i.got&&(i.bent||i.ex));let t=ex.find(i=>Math.random()<(i.bent?1:.35));
 if(t){const a=Math.atan2(g.hu.pos.z-t.p.z,g.hu.pos.x-t.p.x);walk(t.p.x+Math.cos(a)*.9,t.p.z+Math.sin(a)*.9,.45);let k=0;while(!t.got&&k++<14){look(t.p.x,t.p.y+.024,t.p.z);S(3);if(g.nearIt===t){g.doDig(0);S(4)}}S(6);if(t.got)continue}
 if(B.gu>=Z.GM&&!g.win){let bx=0,bz=0,bh=0;for(let q=0;q<20;q++){const a=q*.314,h=hay.H(g.hu.pos.x+Math.sin(a)*1.4,g.hu.pos.z+Math.cos(a)*1.4);if(h>bh){bh=h;bx=a}}g.yaw=bx;S(4);Z.gust();S(20)}
 {const f=Z.F.L.find(f=>f.on&&!f.got&&f.ex>.45);if(f){const a=Math.atan2(g.hu.pos.z-f.z,g.hu.pos.x-f.x);walk(f.x+Math.cos(a)*1.2,f.z+Math.sin(a)*1.2,.4);for(let k=0;k<6&&!f.got;k++){const y=Math.max(hay.H(f.x,f.z),f.y);g.fixP=null;look(f.x,y+(f.y+f.ht-y)*.5,f.z);S(1);if(Z.near()){Z.pull();S(10);log('大物')}}if(!f.got)f.skip=(f.skip||0)+1}}
 if(Z.full()){walk(Z.SC[0]-.2,Z.SC[1]-.9,.5);S(6);continue}
 // いちばん高い所へ 手前から
 let bx=0,bz=0,bh=0;for(let q=0;q<30;q++){const x=(Math.random()-.5)*5,z=-.8+(Math.random()-.5)*5,h=hay.H(x,z)/(1+.35*Math.hypot(x-g.hu.pos.x,z-g.hu.pos.z));if(h>bh){bh=h;bx=x;bz=z}}
 {const a=Math.atan2(g.hu.pos.z-bz,g.hu.pos.x-bx);walk(bx+Math.cos(a)*1.0,bz+Math.sin(a)*1.0,.5)}
 for(let q=0;q<4&&!Z.full()&&!g.win&&!g.hold;q++){const a=g.yaw+(Math.random()-.5)*.6;look(g.hu.pos.x+Math.sin(a)*1.25,Math.max(.1,hay.H(g.hu.pos.x+Math.sin(a)*1.25,g.hu.pos.z+Math.cos(a)*1.25)),g.hu.pos.z+Math.cos(a)*1.25);S(5);if(g.hit<0||g.hd>2.5)break;g.digDown();let n=0;{const hit=Math.random()<PF;while(hit?!Z.perfect(g.ch)&&n++<60:g.ch<1.0&&n++<40)S(1)}g.digUp();S(3);n=0;while(g.actn&&n++<30)S(1)}
}
log('おわり 針'+B.n+' 無傷'+B.ok+' のこり'+(Z.left()/1e4|0)+'万本 売'+(B.sold|0)+' '+JSON.stringify(B.lv)+' '+g.st);return out.join('\\n')})()`));await b.close()})()
