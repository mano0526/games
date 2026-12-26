const g=k=>+((q||'').match(new RegExp(k+'=(\\d+)'))||[0,0])[1];const A={sg:g('sg'),ch:g('ch'),a:g('a')?'t':'p',b:g('b')?'t':'p',md:['vs','swap','item','score'][g('m')]};
await p.click('[data-a=quick]');await p.waitForTimeout(400);
await p.evaluate(A=>{const f=__f;f.S.db.update(f.rp('m'),{lv:2,cmd:A.b,stg:A.sg,mode:A.md,cs:A.ch+5});for(const x in f.S.local)f.S.db.update(f.rp('p/'+x),{md:A.a,ok:true,char:A.ch});__fAuto=2;},A);await p.waitForTimeout(200);
await p.evaluate(()=>{const f=__f;f.hostStart();__manual=1;});await p.waitForTimeout(100);
// 出来事を 待って その瞬間を 撮る
await p.evaluate(()=>{window.__log=[];const V=__f.V,e=V.ev.bind(V);V.ev=(a,k,v)=>{__log.push([k,v&&v.n]);e(a,k,v);};});
const until=(k,n,lim)=>p.evaluate(async([k,n,lim])=>{const f=__f;if(!window.__od){window.__od=1;window.__off=0;const t0=Date.now();Date.now=()=>t0+__off;}const D=V2=>0;const V=f.V,dr=View.prototype.draw;__log.length=0;let t=0;for(;t<lim*60;t++){V.draw=function(){};__off+=1000/60;f.step(1/60);if(__log.some(l=>l[0]===k&&(l[1]||0)>=n))break;if(t%60===0)await new Promise(r=>setTimeout(r));}delete V.draw;for(let i=0;i<9;i++){__off+=33;f.step(.033);}return Math.round(t/60);},[k,n,lim]);
console.log('4秒',await until('zz',0,16));await shot('m1');console.log('連鎖',await until('burst',3,60));await shot('m2');console.log('ライン',await until('clear',2,60));await shot('m3');console.log('弾',await until('garb',1,60));await shot('m4');
