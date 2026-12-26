// 1コマの 計算が 急に 長くなる瞬間：PC=荒れ node spike.mjs 番号 試合数
import { Sim } from './src/sim.js'; import { hz } from './src/diff.js'; import { dealt } from './src/hand.js'; import fs from 'fs'; const L=JSON.parse(fs.readFileSync(new URL('./layout.json',import.meta.url)));
const G0=+process.argv[2]||0,n=+process.argv[3]||3,DF=hz(+process.env.PC||1150).join(),A=[],TOP=[];
for(let g=G0;g<G0+n;g++){let q=g*7919+1;Math.random=()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296};const S=new Sim(L,{diff:DF,human:[],sd:g*37+11,wpn:dealt(g*37+11,0)});S.P[0].pro=1;let t=0,w=-1;
while(!S.over&&t<420){const ph=S.phase,a=performance.now();S.step(1/60,[]);const d=performance.now()-a;t+=1/60;A.push(d);if(d>2.5)TOP.push([+d.toFixed(1),g,t.toFixed(2),ph+'→'+S.phase,'敵'+S.E.length,'回'+S.wave,(S.ev||[]).slice(-6).map(e=>e[0]).join()])}}
A.sort((a,b)=>a-b);console.log('まん中',A[A.length>>1].toFixed(2),'99%',A[A.length*.99|0].toFixed(2),'99.9%',A[A.length*.999|0].toFixed(2),'最大',A.at(-1).toFixed(1),'コマ',A.length);TOP.sort((a,b)=>b[0]-a[0]);console.log(TOP.length,'回');for(const x of TOP.slice(0,22))console.log(...x);
