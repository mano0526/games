// 道具ごとの はたらき（COM が使ったとき）。node wp.mjs 試合の番号 難しさ → 1試合ぶん
import { Sim } from './src/sim.js'; import fs from 'fs'; const L=JSON.parse(fs.readFileSync(new URL('./layout.json',import.meta.url))); const g=+process.argv[2]||0, d=+(process.argv[3]??4);
const w=[0,1,2,3].map(i=>(i*3+g)%12), S=new Sim(L,{diff:d,human:[],wpn:w}); let t=0; const T0=Date.now(), dn=[0,0,0,0]; while(!S.over&&t<420&&Date.now()-T0<50000){S.step(1/60,[]);for(const e of S.ev)if(e[0]==='down')dn[e[1]]++;S.ev.length=0;t+=1/60;}
console.log('試合',g,'結果',S.over?(S.over.ok?'成功':'失敗 '+S.over.why):'とちゅう '+t.toFixed(0)+'秒','納',S.res.map(r=>r.got).join('/'),S.P.map((p,i)=>`道具${p.w} ${JSON.stringify(S.score?.[i]??p.sc??'')} 倒れ${dn[i]}`).join(' | '),((Date.now()-T0)/1000).toFixed(0)+'秒かかった');
