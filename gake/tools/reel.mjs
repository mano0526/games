// 「決着の もう一度」が 本当の 決着と 同じに なるか： node reel.mjs 試合数
import {Match,KEYS,cpuInput,STAGES} from '../js/sim.js';import {Reel} from '../js/last.js';
let n=0,no=0,bad=0,T=0;const ids=new Set();for(const k of KEYS)Object.keys(new Match([{key:k,cpu:1}],{}).f[0].c.m).forEach(q=>ids.add(q));console.log([...ids].join(' '));
for(let g=0;g<(+process.argv[2]||60);g++){const k=i=>KEYS[(g*3+i*7)%KEYS.length],sq=g%4===3,run={pl:[0,1,2,3].slice(0,2+g%3).map(i=>({key:k(i),cpu:1+(g+i)%5,...(sq?{sq:[k(i),k(i+1),k(i+2)]}:{})})),opt:{stocks:sq?3:1+g%2,items:g%3,seed:g+1,stage:g%STAGES.length,hp:g%7===6?100:0,san:sq?1:0}};
 const M=new Match(run.pl,run.opt),R=new Reel(run),H=[];for(let t=0;t<60*400&&!M.over;t++){const I=M.f.map(f=>cpuInput(M,f));R.before(M,I);M.step(I);R.after(M);H.push(M.f.map(f=>f.x.toFixed(6)+','+f.y.toFixed(6)+f.st+f.hibi).join('|'));M.ev.length=0;}
 if(!M.over)continue;for(let i=0;i<53;i++){const I=M.f.map(f=>cpuInput(M,f));R.before(M,I);M.step(I);M.ev.length=0;}
 R.k&&(R.n-=0);const c=R.cut();if(!c){no++;continue;}n++;let hit=0,z=0;while(z++<2000){const L=c.step();if(!L)break;hit+=L.filter(e=>e.k==='hit').length;c.cam();c.back();if(c.M.f.map(f=>f.x.toFixed(6)+','+f.y.toFixed(6)+f.st+f.hibi).join('|')!==H[c.i-1]){bad++;console.log('ちがう',g,c.i,H[c.i-1],c.M.f.map(f=>f.x.toFixed(6)+','+f.y.toFixed(6)+f.st+f.hibi).join('|'));break;}}if(!hit)console.log('当たる所が 映らない',g);T+=z;}
console.log(`見せた ${n}　なし ${no}　ちがい ${bad}　長さ 平均 ${(T/n/60).toFixed(2)}秒`);
