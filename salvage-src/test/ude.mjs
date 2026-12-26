// 腕だめしの 数に とどくか：ude.mjs 段 試合数（自動の人。1行＝1回の出港）
import { Sim, KIND } from './src/sim.js'; import { dealt, spOf } from './src/hand.js'; import fs from 'fs'; const L=JSON.parse(fs.readFileSync(new URL('./layout.json',import.meta.url))),[d,n]=process.argv.slice(2).map(Number);
for(let g=0;g<n;g++){const sd=101+g*7919+d*31,S=new Sim(L,{diff:d,human:[],wpn:dealt(sd,0),sd,sq:sd});S.P[0].pro=1;let t=0,nr=0,mx=0,sp=[0,0,0,0],n0=[0,0,0,0];
while(!S.over&&t<700){S.step(1/60,[]);for(const e of S.ev){if(e[0]==='near'&&e[1]===0)nr++;if(e[0]==='sp'){sp[e[1]]=t;n0[e[1]]=0}if(e[0]==='kill'&&e[2]>=0&&t-sp[e[2]]<7&&sp[e[2]]){n0[e[2]]++;mx=Math.max(mx,n0[e[2]])}}S.ev.length=0;t+=1/60}
const s=S.score[0],q=S.res.reduce((a,r)=>a+r.need,0);console.log('段',d,S.over&&S.over.why||S.over,'かわし',nr,'必殺',mx,'大物',s.b,'納',s.d,'最多納',Math.max(...S.score.map(x=>x.d)),'助',S.score.map(x=>x.r).join('/'),'倒',S.score.map(x=>x.dn).join('/'),'合計/ノルマ',(S.total/q).toFixed(2))}
