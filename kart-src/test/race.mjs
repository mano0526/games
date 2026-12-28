// CPUだけで 最後まで 走らせる：node race.mjs コース,… 強さ クラス 台数 回数
import * as G from '../web/sim.js';
const [cs='0',lv='1',cc='2',n='12',rep='1']=process.argv.slice(2);
for(const c of (cs==='all'?G.COURSES.map((_,i)=>i):cs.split(',').map(Number)))for(let r=0;r<+rep;r++){
  const st={fall:0,wall:0,hit:0,glide:0};let cnt={};G.H.sfx=(k)=>{cnt[k]=(cnt[k]||0)+1;};
  G.startRace({course:c,cc:+cc,cpuLv:+lv,players:[{dev:'x',char:0,frame:0}],mode:'vs',noIntro:true,n:+n});const R=G.race;
  R.humans.forEach(h=>h.auto=true);let ended=false;G.H.end=()=>{ended=true;};const f0=new Map();let t0=Date.now();
  for(let i=0;i<120*400&&!ended;i++){for(const k of R.karts){k._p=k.respawnT;k._g=k.gl;k._s=k.spinT;}G.stepRace(1/120);
    for(const k of R.karts){if(k.respawnT>0&&!(k._p>0)){st.fall++;const key=Math.round(k.idx/R.track.N*50)/50+(k.br?'b':'');f0.set(key,(f0.get(key)||0)+1);}if(k.gl&&!k._g)st.glide++;if(k.spinT>0&&!(k._s>0))st.hit++;if(!isFinite(k.x+k.y+k.z+k.speed))throw new Error('値が こわれた');}
    if(R.karts.every(k=>k.finished))break;}
  const ks=R.karts.filter(k=>k.finished).sort((a,b)=>a.ftime-b.ftime);
  const lens=R.track.N*2;console.log(`${c} ${R.track.def.name} 長さ${lens}m  1位${ks[0]&&G.fmtT(ks[0].ftime)} 最下位${ks.length&&G.fmtT(ks[ks.length-1].ftime)} ゴール${ks.length}/${R.karts.length} 落ちた${st.fall} 当たり${st.hit} 飛んだ${st.glide} 1周${ks[0]&&ks[0].laps.map(x=>x.toFixed(1)).join('/')} 計算${((Date.now()-t0)/(R.t*1000)*16.7).toFixed(2)}ms/コマ`,[...f0].sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x.join(':')).join(' '));}
