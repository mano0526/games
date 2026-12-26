// 強さの段の確かめ：上の段が 下の段に 勝ちこすか。 node lv.mjs 上 下 [キャラ] [試合数]
import{newMatch,step,CH}from'../src/sim.js';import{cpu,newCpu}from'../src/cpu.js';
const[a,b,c=0,N=60]=process.argv.slice(2).map(Number);let s=11+a*7+b*3+c;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let w=0;for(let n=0;n<N;n++){const f=n%2,o=(c+(n>>1))%4,S=newMatch(f?o:c,f?c:o),m=[newCpu(f?b:a),newCpu(f?a:b)];let k=0;while(S.ph!=='over'&&k++<40000)step(S,cpu(S,0,m[0],rnd),cpu(S,1,m[1],rnd));if((S.champ^f)===0)w++}
const r=Math.round(w/N*100),need=a-b>1?70:55;console.log(r>=need?'OK':'NG',CH[c].name,'強さ'+a,'対','強さ'+b,r+'%（'+need+'%以上）');if(r<need)process.exitCode=1;
