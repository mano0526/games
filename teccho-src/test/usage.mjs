// 場所の 使われ方：COM同士で、ある四角に いた時間・撃破の 割合。TC=置き場 node usage.mjs 戦場 試合数 人数 x0,x1,z0,z1,y0,y1 [もう1つ…]
import {Game} from '../web/game.js';import fs from 'fs';const [mp,N,n,...B]=process.argv.slice(2);const G=new Game(JSON.parse(fs.readFileSync((process.env.TC||'/home/user/games/teccho')+`/${mp}.json`)));const R=B.map(b=>b.split(',').map(Number)),T=R.map(()=>0),K=R.map(()=>[0,0]);let t=0,k=0;const in_=(m,r)=>m.x>r[0]&&m.x<r[1]&&m.z>r[2]&&m.z<r[3]&&m.y>=r[4]&&m.y<r[5];
G.ev=(q,e)=>{if(q==='kill'&&e.by&&e.by!==e.e){k++;R.forEach((r,i)=>{if(in_(e.by,r))K[i][0]++;if(in_(e.e,r))K[i][1]++})}};
for(let i=0;i<N;i++){G.start({n:+n,mode:['kill','zone','tag'][i%3],lv:1+(i&1),time:180,lim:0,demo:1});for(let j=0;j<180*60&&G.st!=='over';j++){G.step(1/60);if(j%15===0)for(const m of G.men)if(m.alive){t++;R.forEach((r,i)=>{if(in_(m,r))T[i]++})}}}
R.forEach((r,i)=>console.log(mp,B[i],`いた時間 ${(100*T[i]/t).toFixed(1)}%　そこから 倒した ${(100*K[i][0]/k).toFixed(1)}%・そこで やられた ${(100*K[i][1]/k).toFixed(1)}%`));
