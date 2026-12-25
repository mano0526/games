// 状態ごとに 押してから 動くまでの コマ数と、押したのに 出ない割合を 数える：node feel2.mjs [闘士,…]
import {Match,NOIN,FIGHTERS} from '../js/sim.js';const I=o=>({...NOIN,...o});const KS=(process.argv[2]||Object.keys(FIGHTERS).join()).split(',');let ng=0;
const S={ // 準備（毎コマの入力）と 準備の長さ
 立ち:[()=>({}),10],走り:[()=>({x:1}),24],守り:[()=>({g:1}),16],
 着地直前:[t=>({j:t>2&&t<9?1:0}),0],空中:[t=>({j:t>2&&t<14?1:0}),18],振りむき:[t=>({x:t<20?1:-1}),21],
 弱い攻撃の直後:[t=>({a:t===4?1:0}),0,'m']};
const P={ジャンプ:[{j:1},(f,e)=>e.some(q=>(q.k==='jump'||q.k==='djump')&&q.f===0)||f.st==='jsq'],攻撃:[{a:1},f=>f.st==='attack'],必殺:[{b:1},f=>f.st==='attack'],強:[{s:1},f=>f.st==='attack'],守り:[{g:1},f=>['guard','adodge','roll','spot'].includes(f.st)]};
for(const k of KS)for(const [sn,[pre,len,mv]] of Object.entries(S)){const row=[];for(const [pn,[inp,hit]] of Object.entries(P)){
  const mk=()=>{const M=new Match([{key:k},{key:'kurogane'}],{train:true,seed:1,stage:0});Object.assign(M.f[0],{x:-3,y:0,dir:1,st:'idle',t:0,ground:'main',inv:0});Object.assign(M.f[1],{x:7,y:0,st:'idle',ground:'main'});return M;};
  let L=len;if(!L){const M=mk();let t=0;if(mv){for(;t<120;t++){M.step([I(pre(t)),NOIN]);if(t>8&&M.f[0].st!=='attack')break;}L=t-4;}else{for(;t<200;t++){M.step([I(pre(t)),NOIN]);if(t>20&&M.f[0].ground)break;}L=t-4;}}
  let worst=0,miss=0;for(let off=0;off<6;off++){const M=mk();for(let t=0;t<L+off;t++)M.step([I(pre(t)),NOIN]);if(sn==='守り'&&pn==='守り'){continue;}const base=pre(L+off);let d=-1;const was=M.f[0].st;const id=M.f[0].move;for(let t=0;t<30;t++){M.step([I({...base,...(t<4?inp:{})}),NOIN]);const f=M.f[0];if(hit(f,M.ev)&&(f.st!=='attack'||f.move!==id||f.t<=1)){d=t+1;break;}}if(d<0)miss++;else worst=Math.max(worst,d);}
  row.push(pn+(miss?' ×'+miss:' '+worst));if(miss)ng++;}console.log(k.padEnd(9),sn,'|',row.join(' | '));}
console.log('出ない組',ng);
