// お題の 点検。1) 総当たりで とけるか・とき方の数 2) 本物のルール core.js で、答えの とおりに 操作して めあてに とどくか
import{createRequire}from'module';import fs from'fs';import{solve,simG}from'./solve.mjs';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js');
const src=fs.readFileSync(new URL('../../fall/js/odai.js',import.meta.url),'utf8');const L=new Function(src.slice(0,src.indexOf('// ==== 進行'))+';return ODAI;')();const PAD=s=>Uint8Array.from(s.padStart(78,'0'));let ng=0;
const ONLY=process.argv[2];L.forEach((q,i)=>{if(ONLY&&+ONLY!==i+1)return;const g=PAD(q.g);const goal={k:q.k,n:q.n};const st=simG(g.slice());const float=st.chain>0||st.g.some((v,k)=>v!==g[k]);const r=solve(g,q.p,goal);
  C.setRule({mode:'odai',time:0});C.H.t=()=>0;let res=null;C.H.ev=(o,k,v)=>{if(k==='chainend')res=v.n;};C.H.send=()=>{};const o=C.newOwner('a','p',1,'vs');o.f.g.set(g);o.f.q=q.p.concat(Array.from({length:8},()=>[0,0]));let bad='',best=0;
  q.s.forEach(([x,r],k)=>{res=null;C.step(o,{x:0},1/60);const c=o.f.cur;if(!c){bad='出てこない';return;}let n=0;while(c.r!==r&&n++<8)C.step(o,{cw:true},1/60),C.step(o,{x:0},1/60);n=0;while(c.x!==x&&n++<12){const b=c.x;C.step(o,{x:Math.sign(x-c.x)},1/60);C.step(o,{x:0},1/60);if(c.x===b)break;}if(c.x!==x||c.r!==r)bad='とどかない '+[c.x,c.r];n=0;while(o.f.cur&&o.f.cur.id===c.id&&n++<900)C.step(o,{soft:true},1/60);n=0;while(o.f.ph!=='play'&&n++<4000)C.step(o,{},1/60);if(res)best=Math.max(best,res);});
  const e=o.f.g,ok=q.k==='c'?best>=q.n:q.k==='a'?e.every(v=>!v):!e.includes(9);if(!ok||bad||float||!r.sols.length)ng++;
  console.log(ok&&!bad&&!float&&r.sols.length?'○':'×',i+1,q.p.length+'手',q.k+q.n,'最大',r.best,'とき方',r.sols.length+'/'+r.all,'本物で',best,bad,float?'はじめから 消える・浮いている':'');});
console.log(ng?'だめ '+ng:'全部 とける');process.exit(ng?1:0);
