// でたらめ操作：題名から 何でも 押す。エラー・値の こわれ・動かなくなる を さがす。 node g.js 出力の頭 640x360 monkey.js "s=種&n=回数"
const g=(k,d)=>+((q||'').match(new RegExp(k+'=(\\d+)'))||[0,d])[1];await p.evaluate(()=>{__f.V.q=0;__f.V.nParts=.1;});
const r=await p.evaluate(async([seed,N])=>{let a=seed*7919+1;const R=()=>(a=(a*1103515245+12345)%2147483648)/2147483648,f=__f;window.__manual=1;const t0=Date.now();window.__off=0;Date.now=()=>t0+__off;const V=f.V,D=V.draw;let last='',same=0,bad={},seen={},n=0,maxSame=0;
 const KEYS=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space','Enter','KeyX','KeyZ','KeyC','KeyV','Escape','Tab','KeyA','KeyD','KeyS','KeyW','KeyE','KeyQ','Slash','Period','Comma','ShiftLeft','ShiftRight','KeyF'];
 const ev=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true,cancelable:true}));
 for(;n<N;n++){const inGame=f.scr==='game'||f.scr==='odai',c=KEYS[Math.floor(R()*KEYS.length)];
  if(!inGame&&R()<.35){const b=[...document.querySelectorAll('#ui button,#od button')].filter(e=>!e.disabled&&e.offsetParent&&!(e.dataset.a==='online'));if(b.length)b[Math.floor(R()*b.length)].click();}
  else if(!(inGame&&c==='Escape'&&R()<.93)){ev('keydown',c);}
  if(R()<.002)dispatchEvent(new Event('blur'));
  const w=inGame?1+Math.floor(R()*10):2;const draw=n%25===0;V.draw=draw?D:function(){};for(let i=0;i<w;i++){__off+=1000/60;try{f.step(1/60);}catch(e){bad['step '+e.message]=(e.stack||'').split('\n')[1];}}ev('keyup',c);
  for(const k in f.G.me){const o=f.G.me[k],F=o.f;if([o.pend,o.score,F.g.length].some(v=>!Number.isFinite(v))||F.g.some(v=>v<0||v>9||v!==v)||o.pend<0)bad['値 '+k]=JSON.stringify([o.pend,o.score]);}
  seen[f.scr]=(seen[f.scr]||0)+1;
  if(location.pathname.indexOf('fall')<0)bad['よそへ']=location.href;const t=f.scr+(f.scr==='game'?JSON.stringify(Object.values(f.G.me).map(o=>[o.f.g.join(''),o.f.cur&&o.f.cur.y]))+(f.G.res?1:0)+Math.floor(f.elapsed()):document.querySelector('#ui').textContent.length+':'+(document.querySelector('#ui .f')||{}).textContent+OD.st+OD.i+OD.miss+(OD.o&&OD.o.f.g.join('')));if(t===last){same++;if(same>maxSame)maxSame=same;if(same===400)bad['固まり '+f.scr]=t.slice(0,200);}else{same=0;last=t;}
  if(n%60===0)await new Promise(r=>setTimeout(r));}
 return{seen,bad,maxSame,秒:Math.round(__off/1000)};},[g('s',1),g('n',3000)]);console.log(JSON.stringify(r));
