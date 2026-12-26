// お題を とく（総当たり）。ルールの本体 core.js とは 別に 計算して、最後は core.js でも 確かめる（check.mjs）
import{createRequire}from'module';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js'),M=rq('../../fall/js/com.js');
export const simG=g=>M.sim(g);const O=C.POFF;export const PLACES=[];for(let r=0;r<4;r++)for(let x=0;x<6;x++)if(x+O[r][0]>=0&&x+O[r][0]<6)PLACES.push([x,r]);
export function put(g,x,r,a,b){const o=O[r],top=c=>{let y=12;while(y>=0&&g[y*6+c])y--;return y;};const x2=x+o[0],n=Uint8Array.from(g);if(!o[0]){const t=top(x);if(t<2)return null;n[t*6+x]=r===2?b:a;n[(t-1)*6+x]=r===2?a:b;}else{const p=top(x),q=top(x2);if(p<2||q<2)return null;n[p*6+x]=a;n[q*6+x2]=b;}return n;}
export const met=(goal,res)=>goal.k==='c'?res.chain>=goal.n:goal.k==='a'?res.chain>0&&res.g.every(v=>!v):res.chain>0&&!res.g.includes(9);
// 戻り：best＝できる 最大の連鎖、sols＝とき方（置き方の ならび）、all＝全部の 置き方の 数、firsts＝1手目の 種類
export function solve(g,ps,goal,quick){let best=0,all=0;const sols=[],seenF=new Set();
  const rec=(g,k,path)=>{const[a,b]=ps[k],seen=new Set();for(const[x,r]of PLACES){if(a===b&&r>=2)continue;const n=put(g,x,r,a,b);if(!n)continue;const key=n.join('');if(seen.has(key))continue;seen.add(key);const res=simG(n);if(k===ps.length-1)all++;best=Math.max(best,res.chain);const p=[...path,[x,r]];
      if(met(goal,res)){sols.push(p);seenF.add(p[0].join());if(quick&&sols.length>=quick&&goal.k!=='c')return;}else if(k<ps.length-1&&!res.g[8])rec(res.g,k+1,p);}};
  rec(Uint8Array.from(g),0,[]);return{best,sols,all,firsts:seenF.size};}
