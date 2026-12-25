// 夜通しを 長く 続けた時に 物が たまらないか・遅く ならないか：node --expose-gc longnight.mjs 回数（負けないように ノルマ0・体力を もどし続ける）
import { Sim } from './src/sim.js'; import fs from 'fs'; const L=JSON.parse(fs.readFileSync(new URL('./layout.json',import.meta.url))),N=+process.argv[2]||14;
const S=new Sim(L,{diff:4,human:[],wpn:[0,1,4,6],end:1,sd:5});S.P[0].pro=1;let w=0,t=0,T0=performance.now(),k=0,mx=0;
const size=()=>{const o={};for(const k in S){const v=S[k];if(k==='ev')continue;if(Array.isArray(v)&&v.length>4)o[k]=v.length;else if(v instanceof Map||v instanceof Set)o[k]=v.size}return JSON.stringify(o)};
while(S.wave<N&&t<4000&&!S.over){S.need=0;S.rope=undefined;for(const p of S.P)if(p.hp>0&&p.hp<60)p.hp=100;const a=performance.now();S.step(1/60,[]);mx=Math.max(mx,performance.now()-a);S.ev.length=0;t+=1/60;k++;if(S.wave!==w){w=S.wave;globalThis.gc&&gc();const n=performance.now();console.log(w,'回 1コマ',((n-T0)/k).toFixed(2),'最大',mx.toFixed(0),'ms',size(),'MB',(process.memoryUsage().heapUsed/1e6).toFixed(0));T0=n;k=0;mx=0}}
console.log('おわり',S.wave,S.over&&S.over.why);
