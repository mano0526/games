// 盗っ人船へ 道具ごとに 1秒 いくつ 入るか（仲間4人とも 同じ道具・雑魚なし・もち 無限）。 node funaw.mjs 場所 道具,…
import { Sim } from './src/sim.js'; import { hz } from './src/diff.js'; import fs from 'fs';
const [pl='1',ws='0,2,3,4,5,6,8,9,10,11,12,13,1,7']=process.argv.slice(2),p=+pl-1,J=()=>JSON.parse(fs.readFileSync(`/home/user/games/salvage/${p?'s'+(p+1)+'/':''}layout.json`)),D=hz(88).join();
for(const w of ws.split(',').map(Number)){let q=7;Math.random=()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296};const S=new Sim(J(),{diff:D,human:[],sea:11,start:1,sd:11,wpn:[w,w,w,w]});let t=0,T=0,d=0,a=0;const by=[0,0,0,0],h0=S.hitE.bind(S);
while(t<110&&T<16){S.step(1/60,[]);S.ev.length=0;t+=1/60;for(const s of S.P)s.wpn=s.w=w;for(const x of S.E)if(x.k===28||!x.k||x.k===6)x.dead=1;const e=S.E.find(e=>e.k===27);if(!e)continue;const l=1e6-e.hp;if(e.st===1)a+=e.mx===1e6?l:0;if(e.st===2){T+=1/60;if(e.mx===1e6)d+=l;}e.hp=e.mx=1e6;if(S.over)break;}
console.log('道具',w,'炉の上で 1秒',(d/T).toFixed(0),' 来る途中の 合計',a.toFixed(0),'（',T.toFixed(0),'秒）');}
