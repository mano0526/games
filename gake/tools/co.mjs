// 主退治（みんなで 炉の主）の むずかしさ：node co.mjs 主の強さ 仲間の強さ 人数 試合数 [主の残り] [仲間の残り]
import {Match,KEYS,cpuInput,Rng,CO} from '../js/sim.js';
const [,,bl='3',pl='3',n='3',N='40',bs=n>1?'3':'2',ps='2']=process.argv;if(process.env.CO)Object.assign(CO,JSON.parse(process.env.CO));const r=new Rng(+(process.env.SEED||1)*999);let w=0,T=0,cr=0,cb=0,to=0,fl=0;
for(let g=0;g<+N;g++){const P=[...Array(+n)].map(()=>({key:KEYS[r.n()*KEYS.length|0],cpu:+pl,team:0,stocks:+ps}));P.push({key:'kurogane',cpu:+bl,boss:1,team:1,stocks:+bs});const M=new Match(P,{co:+n,bl:+bl,team:1,ff:0,items:1,seed:g*77+5+ +(process.env.SEED||0)*1e5,stage:+(process.env.ST||5)});let t=0;
 while(!M.over&&t++<60*400){const I=M.f.map(f=>cpuInput(M,f));M.step(I);for(const e of M.ev){if(e.k==='crack')cr++;if(e.k==='comeback')cb++;}}if(!M.over)to++;T+=t/60;if(M.f.find(f=>f.rank===1&&!f.boss))w++;fl+=M.f.slice(0,-1).reduce((a,f)=>a+f.falls,0);}
console.log(`主${bl} 仲間${pl} ${n}人 残り 主${bs} 仲間${ps}：勝ち ${(w/N*100).toFixed(0)}% ${(T/N).toFixed(0)}秒 割れ${(cr/N).toFixed(1)} もどり${(cb/N).toFixed(1)} 落ち${(fl/N).toFixed(1)} 終わらない${to}`);
