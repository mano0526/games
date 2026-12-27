// node battle.mjs ひろば 強さ 台数 回数  → 決着までの 時間・割れた数・動けない車
import * as S from '../web/sim.js';
const[a,lv,n,N]=process.argv.slice(2).map(Number);const out=[];
for(let q=0;q<(N||3);q++){let end=0;Object.assign(S.H,{end:()=>{end=1;},input:()=>({steer:0,accel:true,brake:false,drift:false,item:false,aimY:0,pressed:{}})});
  S.startRace({course:0,arena:a,mode:'battle',cc:1,cpuLv:lv,players:[],n:n||8,grid:Array.from({length:n||8},(_,i)=>({char:i%12,pi:null})),noIntro:1});const r=S.race;r.humans=[{out:false,ch:{}}];let t=0,stuck=0;const L=r.karts.map(k=>[k.x,k.z,0]);
  while(!end&&t<230){S.stepRace(1/120);t+=1/120;if(Math.round(t*120)%240===0&&r.phase==='race')r.karts.forEach((k,i)=>{if(!k.out&&Math.hypot(k.x-L[i][0],k.z-L[i][1])<1.2)stuck++;L[i][0]=k.x;L[i][1]=k.z;if(!isFinite(k.x+k.z+k.y)||Math.hypot(k.x,k.z)>r.track.def.R+r.track.def.w+1)console.log('外/NaN',k.x,k.z);});}
  out.push({t:r.t.toFixed(0),のこり:r.karts.filter(k=>!k.out).length,脱落:r.outOrder.map(k=>k.outT.toFixed(0)).join(','),とまり:stuck,命中:r.karts.map(k=>k.hits||0).join('')});}
console.table(out);
