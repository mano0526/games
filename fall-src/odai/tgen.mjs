// ブロックの お題を さがす：もう そろった段から 手の分だけ 抜いて、とき方の 少ない物を 出す。 node tgen.mjs 種 秒 めあて(l4|a|r3) 段の数 手の数
import{createRequire}from'module';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js');import{solve,PAD,show}from'./tsolve.mjs';
const[sd,sec,go,rows,hands]=process.argv.slice(2),R=C.rng(+sd*7717),q={k:go[0],n:+go[1]||0},Hh=+rows,n=+hands,T0=Date.now(),seen=new Set();const ri=k=>Math.floor(R()*k);
while(Date.now()-T0<+sec*1000){const g=new Int8Array(220);for(let y=22-Hh;y<22;y++)for(let x=0;x<10;x++)g[y*10+x]=8;const ps=[];const used=new Set();
  // うしろから：かたまりを 1つずつ くりぬく（上に かぶさっていても よい）
  let ok=true;for(let i=0;i<n&&ok;i++){let t=0;for(;t<40;t++){const k='IJLOSTZ'[ri(7)];if(used.has(k)&&t<30)continue;if(q.k==='l'&&i===0&&k!==(q.n===4?'I':k))continue;const r=ri(4),x=ri(10)-1,y=22-Hh+ri(Hh)-1;const cs=C.ROT[k][r].map(([a,b])=>[x+a,y+b]);if(cs.every(([a,b])=>a>=0&&a<10&&b>=22-Hh&&b<22&&g[b*10+a]===8)&&(i===0||cs.some(([a,b])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>g[(b+v)*10+a+u]===0&&b+v<22&&a+u>=0&&a+u<10)))){for(const[a,b]of cs)g[b*10+a]=0;ps.push(k);used.add(k);break;}}if(t>=40)ok=false;}if(!ok)continue;
  // 余りの玉を 少し けずる・色を つける
  ps.reverse();const key=Array.from(g).join('')+ps.join('');if(seen.has(key))continue;seen.add(key);
  // 宙に 浮いた 並びは はぶく（下から つながって いるか）
  const see=new Set(),st=[];for(let x=0;x<10;x++)if(g[210+x]){st.push(210+x);see.add(210+x);}while(st.length){const c=st.pop(),x=c%10;for(const[m,o]of[[c-10,c>9],[c+10,c<210],[c-1,x>0],[c+1,x<9]])if(o&&g[m]&&!see.has(m)){see.add(m);st.push(m);}}if([...g].some((v,i)=>v&&!see.has(i)))continue;if([...Array(22).keys()].some(y=>[...Array(10).keys()].every(x=>g[y*10+x])))continue;
  const r=solve(g,ps,q);if(!r.n||r.n>4)continue;const hard=r.sols[0].filter(p=>!p.ez).length;console.log(JSON.stringify({go,h:n,sol:r.n,all:r.all,hard,p:ps.join(''),g:Array.from(g).join('').replace(/^0+/,'')}));}
