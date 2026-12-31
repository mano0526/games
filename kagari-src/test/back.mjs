// ぬけ・もどりを でたらめな時に 何度も入れる（計算だけ）。node back.mjs 旅の数：止まり・値の壊れ・席の物の無さを数える
import {Game} from '../web/core.js';import {decide,fightTurn,moves} from './think.mjs';
const n=+(process.argv[2]||20);let ng=0,B=0,win=0;const K={};
const s0=+(process.argv[3]||1);for(let s=s0;s<s0+n;s++){let sd=s*7919;const R=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=2+s%3;const G=Game.make({asc:0,seed:s,ps:['igusa','shikimi','tobari','iwane'].slice(0,N).map((c,i)=>({ch:c,name:'n'+i}))});let t=0,idle=0;const O={P:null,rnd:R};
 while(t++<9000&&!['over','win'].includes(G.S.ph)){const S=G.S;if(s%4)for(const q of S.ps)if(!q.down&&!q.gone)q.hp=q.mhp;
  if(R()<.02){const q=S.ps[1+Math.floor(R()*(N-1))];if(q.gone?G.act(q.i,['back','x']):G.act(q.i,['gone'])){B++;const k=(q.gone?'ぬけ ':'もどり ')+S.ph;K[k]=(K[k]||0)+1;if(!q.gone&&!q.rdy){const w={reward:'rw',rest:'rs',chest:'ct',shop:'sh'}[S.ph];if(w&&(S[w]==null||S[w][q.i]==null)){ng++;console.log('席の物が無い',s,S.ph)}}}}
  let did=0;for(const q of S.ps){if(q.gone||['over','win'].includes(G.S.ph))continue;let o;try{if(G.S.ph==='fight'){const f=G.F.pl[q.i];if(f.ask)o=moves(G,q.i)[0];else if(!f.end&&!q.down&&G.F.side==='p')o=fightTurn(G,q.i,1)[0]||['end']}else if(!q.rdy||q.ask.length)o=decide(G,q.i,O)}catch(e){ng++;console.log('エラー',s,G.S.ph,e.message);t=1e9;break}if(o&&G.act(q.i,o)!==false)did=1}
  const bad=JSON.stringify(G.S).match(/NaN|"hp":-/);if(bad){ng++;console.log('値',s,G.S.ph);break}
  idle=did?0:idle+1;if(idle>60){ng++;console.log('止まった',s,G.S.ph,JSON.stringify(G.S.ps.map(q=>[q.gone,q.rdy,q.down,q.ask.length])));break}}
 if(G.S.ph==='win')win++}
console.log(ng?'× '+ng:'○','旅',n,'出入り',B,'登頂',win,JSON.stringify(K));
