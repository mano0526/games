// 続けて 場外になった人が 復活で 重ならないか（重なり 0 が 正しい）： node gake/tools/respawn.mjs [sim.jsの場所]
const {Match,FIGHTERS,cpuInput}=await import(process.argv[2]||'../js/sim.js');
const K=Object.keys(FIGHTERS);let same=0,pair=0,games=0;const T0=Date.now();
for(let g=0;g<60;g++){const M=new Match([0,1,2,3].map(i=>({key:K[(g+i*(1+g%3))%K.length],cpu:3+g%3})),{stocks:3,items:1,stage:g%5,seed:g+1});games++;const on={};while(!M.over&&M.t<60*200){M.step(M.f.map(f=>cpuInput(M,f)));M.ev.length=0;const R=M.f.filter(f=>f.st==='respawn');for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const k=R[i].i+'-'+R[j].i;if(!on[k]||M.t-on[k]>200){pair++;if(Math.abs(R[i].x-R[j].x)<1&&Math.abs(R[i].y-R[j].y)<1.3)same++;}on[k]=M.t;}}}
console.log('試合',games,'同時に復活',pair,'重なり',same,(Date.now()-T0)/1000+'秒');
