// 爆破の 偏り：試合と 回の 勝ちを、組・攻め守り・性格の組べつに（使い方：node siege.mjs 戦場 試合数 [x=性格の組を 入れかえる]）
import fs from 'fs';import {Game} from '../web/game.js';import {CH,ENE,FRI} from '../web/chara.js';const mp=process.argv[2]||'world',N=+process.argv[3]||6,X=process.argv[4]==='x';const G=new Game(JSON.parse(fs.readFileSync((process.env.TC||"/home/user/games/teccho")+`/${mp}.json`)));
let w=[0,0],r=[0,0],a=[0,0],R=0;G.ev=(k,e)=>{if(k==='rend'){R++;r[e.t]++;a[e.t===G.siege.atk?0:1]++}};for(let i=0;i<N;i++){G.start({n:3,mode:'bomb',lv:2,time:0,lim:0,demo:1});if(X)G.men.forEach((m,j)=>{const L=m.team?FRI:ENE;m.ch=CH[L[(j+i)%5]]});for(let j=0;j<900*60&&G.st!=='over';j++)G.step(1/60);w[G.over]++}
console.log(mp,X?'性格 入れかえ':'',`試合 青${w[0]} 赤${w[1]}／回 青${r[0]} 赤${r[1]}／攻め${a[0]} 守り${a[1]}`);process.exit()
