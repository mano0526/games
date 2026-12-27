// 十人抜きの 難しさ：自分の代わりを 強さ「腕」の COM（性格なし・頭と体は 同じ 考え）で 戦わせる：node ten.mjs 試合数 周 腕0〜3 番,…
import fs from 'fs';import {Game} from '../web/game.js';import {NIL} from '../web/chara.js';import {TEN,lvOf,GOAL,TIME,put} from '../web/ten.js';import {Tally} from '../web/tally.js';
const N=+process.argv[2]||4,lap=+(process.argv[3]||0),me=+(process.argv[4]||1),F={0:'world',1:'dock',3:'yard',4:'metro',5:'quarry',6:'slope',7:'pier',8:'funa'};let ng=0;
for(const i of(process.argv[5]||'0,1,2,3,4,5,6,7,8,9').split(',').map(Number)){const t=TEN[i];if(!t||!t.c){console.log('× いない',i);ng++;continue}const G=new Game(JSON.parse(fs.readFileSync(`/home/user/games/teccho/${F[t.map]}.json`)));const ty=new Tally();let w=0,k=0,d=0,T=0,s=[0,0,0],nm='',rl=0;
 for(let q=0;q<N;q++){const S={},v=lvOf(lap,i,0);ty.reset();G.ev=(a,e)=>ty.ev(a,e,G);G.start({n:1,mode:'kill',law:{},time:TIME,lim:GOAL,foe:t.n,lv:Math.round(v),av:v,tod:t.tod,kit:['ar','sg'],sp:'s',sup:'m'});const m=G.me;m.cpu=true;m.ch=NIL;G.cpuK(m);G.spawn(m,1);const L=G.lvl.bind(G);G.lvl=x=>x===m?me:L(x);G.lvC=undefined;delete G.lvC;nm=G.men[1].name;rl=G.men[1].ch===t.c;
  for(let j=0;j<(TIME+2)*60&&G.st!=='over';j++)G.step(1/60);if(G.st!=='over')ng++;if(G.over===0)w++;k+=G.sc[0];d+=G.sc[1];T+=G.t;put(S,lap,i,G.over,m,ty).forEach((x,a)=>s[a]+=x);delete G.lvl}
 const ok=nm===t.n&&rl;if(!ok)ng++;console.log(ok?'○':'× 相手が ちがう '+nm,i+1,t.n,F[t.map],`勝${w}/${N} ${k}対${d} 平均${(T/N).toFixed(0)}秒 ★${s.join('/')}　${t.aim[0]}`)}
console.log(ng?'だめ '+ng:'よし');process.exit(ng?1:0)
