// 新しい中身の通し：node bot2.js ch 難度 腕 ／ node bot2.js tri 難度 腕 [番号…]
const {chromium}=require('playwright');const [,,kind,lv=1,sk=.7,...ids]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:320,height:180}});const er=[];pg.on('pageerror',e=>er.push('PE '+e.stack.slice(0,400)));pg.on('console',m=>{if(m.type()==='error')er.push(m.text().slice(0,300))});
 await pg.goto('http://127.0.0.1:8899/himori.html?test=1&q=low');await pg.waitForFunction('window.ready',null,{timeout:50000}).catch(()=>{});
 const r=await pg.evaluate(async([kind,lv,skill,ids])=>{const {G,I,step,ui}=__hm;G.skip=1;const M=await import('./himori/js/game.js'),TT=await import('./himori/js/trials.js');G.lv=M.LV[lv];G.lvI=lv;const out=[];const T0=performance.now();
  const run=(lim)=>{const W=[];let sim=0,dead=0,la=-1,plan=0,lt=0,log=[],van=0,cnt=0;const B=I.tk.b,c0=G.counter;G.counter=function(...a){cnt++;return c0.apply(this,a)};let done=0;ui.triDone=(x,s)=>{done=s.t};
   while(performance.now()-T0<46000&&sim<lim){const h=G.h;for(const k in B)B[k]=0;I.tk.mx=0;I.tk.my=0;if(done){break}
    if(G.mode==='dead'){dead++;log.push('x'+G.arena+'@'+sim.toFixed(0));if(G.tri||dead>25)break;G.reset(G.arena);G.mode='play'}
    if(G.arena!==la){la=G.arena;log.push('A'+la+' '+sim.toFixed(0))}
    if(G.finish){if(G.ft>7)break}else if(!G.fight||G.over){W[G.arena]=(W[G.arena]||0)+1/60;I.tk.my=1;G.cy=0;I.tk.mx=Math.max(-1,Math.min(1,(h.pos.x-__pathX(h.pos.z+2.5))*.8))}
    else{const [e,d]=G.near();const o_=G.tri&&G.tri.only;if(e){G.cy=Math.atan2(e.c.pos.x-h.pos.x,e.c.pos.z-h.pos.z);let thr=null;for(const o of G.en)if(o.live&&o.tth<.9&&o.c.pos.distanceTo(h.pos)<(o.k==='archer'?14:5.5))if(!thr||o.tth<thr.tth)thr=o;
      if(thr&&thr!==lt){lt=thr;plan=Math.random()<skill?(o_==='iai'?1:o_==='par'?(thr.red?3:2):Math.random()<.5?1:thr.red?3:2):0}if(!thr)lt=0;
      if(plan===1&&thr){B.saya=thr.tth>.12?1:0;if(h.s!=='saya')B.saya=1}else if(plan===2&&thr){B.grd=thr.tth<.14?1:0}else if(plan===3&&thr){if(thr.tth<.16)B.dod=1}
      else if(h.hp<45&&h.ki>=1)B.heal=1;else if(G.wl.length&&h.ki>=2&&!h.fire&&d<3.2&&Math.random()<.02*skill)B.waza=1;else if(e.s==='wait'&&Math.random()<skill){}else if(d<2.6&&!(o_&&skill>.4))B.atk=(sim*60|0)%8<3?1:0;else if(o_==='iai'&&d<3.4){}else I.tk.my=d>2.4?.8:0}}
    step(1/60);sim+=1/60;if(!isFinite(h.pos.x)||!isFinite(h.c.gp[4].y)){log.push('NaN');break}}
   G.counter=c0;return{walk:W.map(x=>+x.toFixed(1)),log:log.join(' '),sim:+sim.toFixed(0),dead,cnt,done:+(+done).toFixed(1),fin:G.finish,hit:G.stat.hit,fn:G.stat.fin,wz:G.stat.wz,mk:G.stat.mikiri,par:G.stat.par,hp:G.en.map(e=>e.k+Math.round(e.hp)).join()}};
  if(kind[0]==='b'){G.ch=+kind[1];G.tri=null;G.ura=0;G.reset(4,1);G.mode='play';out.push(run(600))}else if(kind==='sh'){G.ch=1;G.tri=null;G.ura=0;G.sh=1;G.reset(4,1);G.mode='play';out.push(run(600))}else if(kind.startsWith('u')){G.ch=+kind[1];G.tri=null;G.ura=1;G.reset(0,1);G.mode='play';out.push(run(1200))}else if(kind.startsWith('ch')){G.ch=+(kind[2]??1);G.tri=null;G.reset(0,1);G.mode='play';out.push(run(1200))}
  else for(const i of ids){G.ch=0;G.tri=TT.TRI[i];G.reset(G.tri.a,1);G.mode='play';out.push([G.tri.n,run(200)])}return out},[kind,+lv,+sk,ids.map(Number)]);
 for(const x of r)console.log(JSON.stringify(x));console.log([...new Set(er)].slice(0,4).join('\n')||'エラーなし');await b.close()})()
