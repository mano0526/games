// 使いこなしの 伸びる速さ：masn.mjs 段 試合数（1回の出港で、1人が 自分で たおす 大物の数。0番＝戦う人の まね pro、ほか＝仲間）
import { Sim, KIND } from './src/sim.js'; import { dealt } from './src/hand.js'; import fs from 'fs';
const L=JSON.parse(fs.readFileSync(new URL('./layout.json',import.meta.url))),[d,n]=process.argv.slice(2).map(Number),A=[],W={};
for(let g=0;g<n;g++){const sd=g*53+7,S=new Sim(L,{diff:d,human:[],sd,wpn:dealt(sd,0)});S.P[0].pro=1;const c=[0,0,0,0];let t=0,all=0;while(!S.over&&t<420){S.step(1/60,[]);for(const e of S.ev)if(e[0]==='kill'&&KIND[e[1].k].big){all++;const i=e[2];if(i>=0&&i<4){c[i]++;if(!i){const w=S.P[0].w;W[w]=(W[w]||0)+1}}}S.ev.length=0;t+=1/60}A.push(c);console.log('段',d,'大物',all,'自分',c[0],'仲間',c.slice(1).join('/'),S.over?.ok?'○':'×')}
console.log('平均 自分',(A.reduce((s,c)=>s+c[0],0)/n).toFixed(1),'仲間',(A.reduce((s,c)=>s+c[1]+c[2]+c[3],0)/n/3).toFixed(1),JSON.stringify(W));
