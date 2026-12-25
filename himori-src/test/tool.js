// 樽・竹・谷の試練を 自動で解く（手づまりが無いか・どれくらいの時間か）。node tool.js 鍵 難度 腕
const {chromium}=require('playwright');const [,,key,lv=1,sk=.7]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:960,height:540}});const er=[];pg.on('pageerror',e=>er.push('PE '+e.stack.slice(0,400)));
await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=mid');await pg.waitForFunction('window.ready',null,{timeout:50000});
console.log(key,await pg.evaluate(async([key,lv,sk])=>{const {G,I,step,ui}=__hm;const M=await import('./himori/js/game.js'),TT=await import('./himori/js/trials.js');G.lv=M.LV[lv];G.lvI=lv;const T=TT.TRI.find(t=>t.k===key),out=[];const T0=performance.now();
for(let rep=0;rep<3&&performance.now()-T0<50000;rep++){G.skip=1;G.ch=0;G.tri=T;G.reset(T.a,1);G.mode='play';let done=0,sim=0,lt=null,plan=0,wv=[],lw=-1;const od=ui.triDone;ui.triDone=(x,s)=>{done=s.t};const B=I.tk.b;const go=(x,z)=>{G.cy=Math.atan2(x-G.h.pos.x,z-G.h.pos.z);I.tk.my=1};
let hold=0;while(!done&&G.mode==='play'&&sim<150&&performance.now()-T0<50000){const h=G.h;for(const k in B)B[k]=0;I.tk.mx=I.tk.my=0;if(G.wave!==lw){lw=G.wave;wv.push(sim.toFixed(0))}
let e=null,ed=99;for(const o of G.en)if(o.live){const d=o.c.pos.distanceTo(h.pos)-(o.c.pos.x-__pathX(o.c.pos.z)<-4.8?2:0);if(d<ed){ed=d;e=o}}
let thr=null;for(const o of G.en)if(o.live&&o.tth<.5&&o.c.pos.distanceTo(h.pos)<5)if(!thr||o.tth<thr.tth)thr=o;if(thr&&thr!==lt){lt=thr;plan=Math.random()<sk?(thr.red?2:1):0}if(!thr)lt=null;
if(hold>0){hold-=1/60;B.atk=1}else if(thr&&plan){if(plan===1)B.grd=thr.tth<.14?1:0;else if(thr.tth<.16)B.dod=1}else if(e){const E=e.c.pos;
 if(key==='tanizoko'){const off=E.x-__pathX(E.z),dx=h.pos.x-E.x,d=E.distanceTo(h.pos);if(dx<.8*Math.abs(h.pos.z-E.z)||d>2.3)go(E.x+1.7,E.z);else{G.cy=Math.atan2(E.x-h.pos.x,E.z-h.pos.z);if(G.brink(e)){if(h.s==="move")hold=1.0}else B.atk=(sim*60|0)%10<3?1:0}}
 else if(key==='tamatsuki'){// 仲間と 一直線になる所へ回って 斬る
  let bs=1e9,q=null;const cx=__pathX(47);for(const e of G.en)if(e.live)for(const o of G.en)if(o!==e&&o.live){const a=e.c.pos,b=o.c.pos,l=a.distanceTo(b);if(l>4||Math.hypot(a.x-cx,a.z-47)>7.6)continue;const px=a.x-(b.x-a.x)/l*1.6,pz=a.z-(b.z-a.z)/l*1.6,c=Math.hypot(px-h.pos.x,pz-h.pos.z);if(c<bs){bs=c;q=[px,pz,a]}}
  if(q&&bs>.6)go(q[0],q[1]);else if(q){G.cy=Math.atan2(q[2].x-h.pos.x,q[2].z-h.pos.z);I.tk.my=.3;B.atk=(sim*60|0)%12<3?1:0}else go(cx,47)}
 else{const L=key==='sakagura'?G.tar.filter(t=>!t.f).map(t=>[t.x,t.z,1.25]):G.w.bam.filter(b=>!b.cut&&Math.hypot(b.p[0]-__pathX(47),b.p[2]-47)<11.8).map(b=>[b.p[0],b.p[2],1.3]);let bs=1e9,q=null;for(const t of L){const x=E.x-t[0],z=E.z-t[1],l=Math.hypot(x,z);if(l<1.6||l>(key==='sakagura'?10:6.4))continue;const px=t[0]-x/l*t[2],pz=t[1]-z/l*t[2],c=Math.hypot(px-h.pos.x,pz-h.pos.z);if(key!=='sakagura'&&Math.hypot(px-__pathX(47),pz-47)>10)continue;if(c<bs){bs=c;q=[px,pz,t,x,z]}}
 if(q){if(bs>.75){// 樽や竹を よけて回りこむ
  let gx=q[0],gz=q[1];const tx=q[2][0]-h.pos.x,tz=q[2][1]-h.pos.z,tl=Math.hypot(tx,tz);if(tl<1.9&&tx*(gx-h.pos.x)+tz*(gz-h.pos.z)>0){const s=Math.sign(tx*(gz-h.pos.z)-tz*(gx-h.pos.x))||1;gx=h.pos.x-tz*s;gz=h.pos.z+tx*s}go(gx,gz)}else{h.c.yaw=G.cy=Math.atan2(q[3],q[4]);if(h.s==='move')B.atk=(sim*60|0)%12<3?1:0}}else go(__pathX(h.pos.z),h.pos.z+(Math.sin(sim*.5)>0?2:-2))}}
step(1/60);sim+=1/60}
out.push(`${done?'おわり '+done.toFixed(0)+'秒':G.mode==='dead'?'倒れた '+sim.toFixed(0):'時間切れ'} 波[${wv}] 傷${G.stat.hit} 玉突き${G.stat.tm||0} 残り${G.en.filter(e=>e.live).map(e=>e.k+Math.round(e.hp))}`);ui.triDone=od;G.mode='play'}return '\n '+out.join('\n ')},[key,+lv,+sk]));console.log(er.join('\n')||'エラーなし');await b.close()})()
