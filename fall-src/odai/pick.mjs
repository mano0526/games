// 候補から えらぶための 一覧。 node pick.mjs 種類(c|a|j) 手数 連鎖(cだけ) 何こ < 候補   種類 a＝ぜんぶ消す j＝じゃまを全部消す
import{solve,simG,PLACES,put}from'./solve.mjs';import fs from'fs';
const[,,k,h,n,m='6',skip='0']=process.argv;const L=fs.readFileSync(0,'utf8').trim().split('\n').map(JSON.parse);const out=[];
for(const o of L){if(o.h!=h||o.top>9||o.g[8]!=='0'||(k==='c'&&o.n!=n)||(k==='j'&&o.oj<3))continue;const g=Uint8Array.from(o.g),goal={k,n:+n};if(k==='c'&&o.oj>2)continue;const r=solve(g,o.p,goal);if(!r.sols.length)continue;if(k!=='c'&&r.best<+n)continue;
  // おとり：消えるけれど めあてに とどかない 1手目
  let decoy=0;for(const[x,q]of PLACES){const z=put(g,x,q,...o.p[0]);if(z){const s=simG(z);if(s.chain>0&&!r.sols.some(p=>p[0][0]===x&&p[0][1]===q))decoy++;}}
  out.push({o,r,decoy,sc:decoy*3-r.firsts*2-o.c*.12-o.top*.3});}
out.sort((a,b)=>b.sc-a.sc);const ch='.ABCDE...#';for(const{o,r,decoy}of out.slice(+skip,+skip+ +m)){console.log(JSON.stringify({g:o.g,p:o.p}));console.log(`玉${o.c} 最大${r.best}連鎖 とき方${r.sols.length}/${r.all} 1手目${r.firsts}とおり おとり${decoy} 答え${JSON.stringify(r.sols[0])} 組 ${o.p.map(p=>p.map(c=>ch[c]).join('')).join(' ')}`);for(let y=3;y<13;y++){const l=o.g.slice(y*6,y*6+6);if(/[1-9]/.test(l))console.log('   '+[...l].map(c=>ch[c]).join(' '));}}
