// ブロックの お題を 書き出す：tlist.txt（1行＝めあて 手 盤面。# うまっている／. あき、下の段が うしろ）→ 色を つけて 答えを 計算 → fall/js/odait.js
import fs from'fs';import{createRequire}from'module';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js');import{solve,PAD}from'./tsolve.mjs';
// うまっている所を 4つずつの 形に わけて 色を つける（あまりは はい色）
function paint(g,sd){const R=C.rng(sd*331),o=Int8Array.from(g);const free=i=>g[i]&&o[i]===8;for(let i=219;i>=0;i--){if(!free(i))continue;const L=[];for(const k of'IJLOSTZ')for(let r=0;r<4;r++)for(const[ax,ay]of C.ROT[k][r]){const X=i%10-ax,Y=Math.floor(i/10)-ay,cs=C.ROT[k][r].map(([a,b])=>[X+a,Y+b]);if(cs.every(([a,b])=>a>=0&&a<10&&b>=0&&b<22&&free(b*10+a)))L.push([k,cs]);}if(!L.length)continue;const near=(k,cs)=>cs.some(([a,b])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>a+u>=0&&a+u<10&&b+v>=0&&b+v<22&&o[(b+v)*10+a+u]===C.PK.indexOf(k)+1));const M=L.filter(([k,cs])=>!near(k,cs)),[k,cs]=(M.length?M:L)[Math.floor(R()*(M.length||L.length))];for(const[a,b]of cs)o[b*10+a]=C.PK.indexOf(k)+1;}return o;}
const L=fs.readFileSync(new URL('./tlist.txt',import.meta.url),'utf8').split('\n').filter(l=>l&&!l.startsWith('//'));let bad=0;const out=L.map((l,i)=>{const[go,p,b,tu]=l.split(/\s+/),q={k:go[0],n:+go[1]||0},g=PAD(b.replace(/\//g,'').replace(/#/g,'8').replace(/\./g,'0'));const r=solve(g,p,q);if(!r.n){bad++;console.log('×',i+1,l);return'';}
  // とき方が いくつか ある時は、まっすぐ 落とせる手が 多く、操作が みじかい物
  r.sols.sort((a,b)=>{const c=s=>s.reduce((t,p)=>t+(p.ez?0:20)+p.dep,0);return c(a)-c(b);});const s=r.sols[0];console.log('○',i+1,go,p,'とき方',r.n+'/'+r.all,'もぐらせる',s.filter(p=>!p.ez).length);
  return`{g:'${Array.from(paint(g,i+3)).join('').replace(/^0+/,'')}',p:'${p}',k:'${q.k}',n:${q.n}${tu?',tu:1':''},s:${JSON.stringify(s.map(p=>p.ez&&!p.ts?[p.x,p.y,p.r]:p.prev?[p.x,p.y,p.r,p.prev]:[p.x,p.y,p.r]))}}`;});if(bad)process.exit(1);
fs.writeFileSync(new URL('../../fall/js/odait.js',import.meta.url),`// ブロックの お題（作った結果。もとは fall-src/odai/tlist.txt、作るのは tmake.mjs）。g＝盤面・p＝出る順・k＝めあて（l n列いちどに／s Tスピンで n列／a ぜんぶ消す／r n回つづけて）・tu＝はじめから お手本・s＝答え [x,y,向き,回して入れる時の まえの姿]
// ならび順は 記録と つながるので かえない
'use strict';
const ODAIT=[\n${out.join(',\n')}];\n`);
