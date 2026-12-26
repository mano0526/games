// 階段づみ（まるの お題 21〜25）：本物の キー、まちがい→1手 もどる、Cで 1手 もどす。 node g.js 出力の頭 1280x720 odst.js "shot=1&only=21"
const SH=/shot=1/.test(q||''),one=+((q||'').match(/only=(\d+)/)||[0,0])[1],ok=(n,c)=>console.log(c?'○':'×',n),st=()=>p.evaluate(()=>({st:OD.st,c:OD.o&&OD.o.f.cur&&{x:OD.o.f.cur.x,r:OD.o.f.cur.r},h:OD.o.f.g.filter(v=>v).length,i:OD.i})),key=async k=>{await p.keyboard.press(k);await p.waitForTimeout(60);};
await p.click('[data-a=od]');await p.waitForTimeout(300);if(!SH)await p.evaluate(()=>{__f.V.q=0;__f.V.nParts=.1;__f.V.resize(480,270,1,false);});
const wait=h=>p.waitForFunction(h=>OD.o&&OD.st==='play'&&OD.o.f.cur&&OD.o.f.g.filter(v=>v).length===h,h,{timeout:9000});
const put=async(x,r,h)=>{for(let k=0;k<8;k++){const c=(await st()).c;if(!c||c.r===r)break;await key('x');}for(let k=0;k<12;k++){const c=(await st()).c;if(!c||c.x===x)break;await key(c.x<x?'ArrowRight':'ArrowLeft');}await key('Space');};
for(let i=one?one-1:20;i<(one||25);i++){await p.evaluate(i=>OD.start(i),i);await p.waitForTimeout(250);if(!SH)await p.evaluate(()=>__f.V.resize(480,270,1,false));const S=await p.evaluate(i=>({s:ODAI[i].s,tu:ODAI[i].tu,n:ODAI[i].n}),i);let h=0;await wait(0);
 for(let k=0;k<S.s.length;k++){if(k===2){if(S.tu){await put(S.s[0][0]===5?0:5,0);await p.waitForTimeout(700);await wait(4);ok((i+1)+' まちがい → 1手だけ もどる',(await st()).h===4);}else{await put(...S.s[k]);await wait(6);await key('c');await wait(4);ok((i+1)+' Cで 1手 もどす',true);}}
  if(SH&&k===S.s.length-3){await p.waitForTimeout(200);await shot('m'+(i+1));}await put(...S.s[k]);h+=2;if(k<S.s.length-1)await wait(h);}
 await p.waitForFunction(()=>OD.st==='win',null,{timeout:15000});ok((i+1)+' '+S.n+'れんさ で とけた',true);if(SH){await p.waitForTimeout(300);await shot('w'+(i+1));}}
await p.evaluate(()=>OD.list());await p.waitForTimeout(200);if(SH)await shot('list');
