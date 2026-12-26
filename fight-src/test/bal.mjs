// 総当たりの勝率。 node bal.mjs 左 右 [試合数] [強さ]
import{newMatch,step,CH}from'../src/sim.js';import{cpu,newCpu}from'../src/cpu.js';
const[a,b,N=120,lv=2]=process.argv.slice(2).map(Number);let s=7+a*31+b*97;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};let w=0,d=0,fr=0,bad=0;const u=[{},{}];
for(let n=0;n<N;n++){const f=n%2,S=newMatch(f?b:a,f?a:b),m=[newCpu(lv),newCpu(lv)];let k=0;while(S.ph!=='over'&&k++<40000){step(S,cpu(S,0,m[0],rnd),cpu(S,1,m[1],rnd));for(const e of S.ev)if(e.k==='hit'){const z=(1-e.i)^f,q=(e.base||e.mv||'?')+(e.sa?'!':'');u[z][q]=(u[z][q]||0)+(e.dmg|0)}for(const p of S.f)if(![p.x,p.y,p.hp,p.dg,p.vx,p.vy].every(Number.isInteger)||p.y<0)bad++}fr+=S.fr;if(k>40000)bad++;if(S.champ<0)d++;else if((S.champ^f)===0)w++}
const top=o=>Object.entries(o).sort((x,y)=>y[1]-x[1]).slice(0,9).map(([k,v])=>k+':'+Math.round(v/N)).join(' ');
console.log(bad?'NG':'OK',CH[a].name,'対',CH[b].name,Math.round(w/N*100)+'%',d?'引分'+d:'',(fr/N/60|0)+'秒\n   ',top(u[0]),'\n   ',top(u[1]));if(bad)process.exitCode=1;
