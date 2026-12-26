// 親玉（2 オオグチ 3 トビ 4 モグリ）の ようす：秒ごとの 状態・高さ・こうげき元。node gi.mjs 種類 段
import { Sim } from './src/sim.js'; import fs from 'fs'; const [nv,d]=process.argv.slice(2); const L=JSON.parse(fs.readFileSync((process.env.SV||'../../salvage/')+'layout.json'));
const S=new Sim(L,{diff:+d,human:[],wpn:[0,3,5,8],start:3,nv:+nv}); let t=0,l=-1,k={},p=0; const H=S.hit.bind(S); S.hit=(e,dm,by,x,y,z,dx,dz,pw,m)=>{const h=e.hp,r=H(e,dm,by,x,y,z,dx,dz,pw,m); if(e.gi){const q=(by<0?'灯':'人')+'st'+e.st+'pw'+(pw|0)+(m||'-');k[q]=(k[q]||0)+h-e.hp;} return r;};
while(!S.over&&t<120){S.step(1/60,[]);S.ev.length=0;t+=1/60;const b=S.boss;if(b&&b.st!==l){l=b.st;console.log(t.toFixed(1),'st',b.st,'n',b.n|0,'hp',(b.hp/b.mx*100).toFixed(0),'sh',b.sh|0,'y',b.p.y.toFixed(1),'wk',(b.wk||0).toFixed(1));}}
console.log(Object.entries(k).sort((a,b)=>b[1]-a[1]).map(([a,b])=>a+':'+Math.round(b)).join(' '));
