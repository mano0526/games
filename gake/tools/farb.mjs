// 沖とばしの きょり： node farb.mjs 回数（COMの まね：攻めつづける 人・時間まで ためて 崖ぎわで 打つ 人）
import {Match,KEYS,cpuInput,NOIN} from '../js/sim.js';import {Far,farRun} from '../js/trial.js';
const N=+process.argv[2]||12;for(const key of KEYS){const R=[[],[]],W=[{},{}];for(const mode of[0,1])for(let s=1;s<=N;s++){const r=farRun(key),M=new Match(r.pl,{...r.opt,seed:s,stage:0}),T=new Far(M);let c=0;for(let t=0;t<60*30&&!T.end;t++){const f=M.f[0],o=M.f[1];f.cpu=4;let i=cpuInput(M,f);f.cpu=0;
  if(mode){const L=T.sec>10,m=f.move;if(!L){/* ためる間は 軽い技だけ・まん中へ */if(i.s||i.b){i={...i,s:0,b:0,a:1};}i.g=0;}else{const sd=Math.sign(o.x)||1,d=o.x-f.x;i={...NOIN};if(f.st==='idle'||f.st==='run'||f.charging){const at=Math.abs(d)<1.9&&d*sd>0;if(f.charging||at){if(Math.sign(d)!==f.dir&&!f.charging)i.x=Math.sign(d)*.5;else{i.s=1;i.x=f.dir;}}else i.x=Math.sign(o.x-sd*1.3-f.x);}}}
  M.step([i,T.input()]);T.step();M.ev.length=0;}
  R[mode].push(T.end>0?T.n:0);const id=T.end>0?T.h?.id:'―';W[mode][id]=(W[mode][id]||0)+1;}
 const f=a=>{a.sort((x,y)=>x-y);return`まん中 ${String(a[a.length>>1]).padStart(5)} 最高 ${String(a.at(-1)).padStart(5)}`;};console.log(key.padEnd(9),'攻めつづけ',f(R[0]),JSON.stringify(W[0]),' ためて',f(R[1]),JSON.stringify(W[1]));}
