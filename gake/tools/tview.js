// 試練・六十秒組手・勝ち抜き・結果の絵（配信 8770 が いる。tvはば_名前.png）： node tview.js はば 高さ [1=タッチ] [名前,…]
// 名前＝t0〜t8（試練の番号）・rush・arc・boss・vs
const {chromium}=require('playwright');(async()=>{const [,,w,h,t,only]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+w,height:+h},hasTouch:!!t,isMobile:!!t});p.on('pageerror',e=>console.log('NG',e.message));await p.route('**/gstatic.com/**',r=>r.abort());
await p.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window);let h=0,q=[];window.__hold=v=>h=v;window.requestAnimationFrame=f=>h?(q.push(f),0):R(f);window.__tick=t=>{const x=q;q=[];x.forEach(f=>f(t));};localStorage.setItem('gk_tut','1');});
await p.goto('http://127.0.0.1:8770/gake.html?np=local');await p.waitForFunction(()=>window.__gk&&__gk.scr!=='load',null,{timeout:90000});
await p.evaluate(()=>{const G=__gk.G;G.setQ(1);__hold(1);window.__T=performance.now()+1e5;});
const T=(n,k=1)=>p.evaluate(([n,k])=>{const G=__gk.G;if(k<1){G.scaleK=k;G.size();}for(let i=0;i<n;i++){__T+=16.7;__tick(__T);}if(k<1){G.scaleK=1;G.size();}},[n,k]);
const S=async n=>{await T(2);await p.screenshot({path:`tv${w}_${n}.png`,animations:'disabled'});};
for(const n of (only||'t4,t6,rush,arc,boss,vs').split(',')){
 await p.evaluate(async([n,t])=>{const k=__gk,d=t?'touch':'kb1';__hold(1);
  if(n[0]==='t'){k.act('tr'+n.slice(1));}else if(n==='rush')k.act('rush');
  else if(n==='vs')k.setRun({mode:'vs',want:0,pl:[{key:'amane',cpu:0,dev:d},...['misaki','nagi','hibana'].map(key=>({key,cpu:2}))],opt:{stocks:1,items:0,seed:7}});
  if(n==='vs')await k.start();},[n,t]);
 if(n==='arc'||n==='boss'){await p.evaluate(n=>{window.__gkArcN=n==='boss'?5:0;__gk.act('arcade');},n);await T(3);await p.evaluate(()=>{__gk.SEL().s[0].ok=true;__gk.act('go');});}
 await p.waitForFunction(()=>{__T+=16.7;__tick(__T);return __gk.scr==='play';},null,{timeout:20000,polling:50}).catch(()=>console.log(n,'play に ならない'));
 await T(24,.2);await S(n+'a');await T(110,.2);await S(n+'b');
 const r=await p.evaluate(()=>{const k=__gk;if(k.T){if(k.T.d.k==='rush')k.T.n=23,k.T.ko=18,k.T.ed=5,k.T.t=k.T.d.lim*60-2;else k.T.n=k.T.d.need-1,k.T.add();}else k.M.f.forEach((f,i)=>{if(i){f.stocks=1;f.x=60;}});return k.scr;});
 await T(210,.2);await p.waitForTimeout(900);await S(n+'r');
 console.log(n,r,await p.evaluate(()=>{const W=innerWidth,H=innerHeight;return __gk.scr+' はみ出し:'+([...document.querySelectorAll('#ui *')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.left<-1||q.right>W+1||q.top<-1||q.bottom>H+1);}).map(e=>e.tagName+':'+e.textContent.slice(0,14)).slice(0,5).join(',')||'なし');}));
}
await b.close();})();
