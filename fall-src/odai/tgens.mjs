// Tスピンの お題を さがす：入り口の 形を 先に 作って、屋根などを 手の分だけ 抜く。 node tgens.mjs 種 秒 列数(2|3) 手の数
import{createRequire}from'module';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js');import{solve}from'./tsolve.mjs';
const[sd,sec,ln,hands]=process.argv.slice(2),R=C.rng(+sd*9173),q={k:'s',n:+ln},n=+hands,T0=Date.now(),seen=new Set(),ri=k=>Math.floor(R()*k);
while(Date.now()-T0<+sec*1000){const g=new Int8Array(220),up=1+ri(2),dn=ri(2),mir=ri(2),c=1+ri(8);const set=(x,y,v)=>{x=mir?9-x:x;if(x>=0&&x<10&&y>=0)g[y*10+x]=v;};const H=q.n===3?5+dn:2+up+dn,top=22-H;
  for(let y=top;y<22;y++)for(let x=0;x<10;x++)g[y*10+x]=8;
  const b=21-dn;// 一番 下の 段
  if(q.n===2){for(const x of[c-1,c,c+1])set(x,b-1,0);set(c,b,0);const w=1+ri(3);for(let y=top;y<b-1;y++)for(let x=c;x<10;x++)if(x<c+2||y<b-2||x<c+w+1)set(x,y,0);if(up>1)for(let x=0;x<c;x++)if(x>c-2||R()<.5)set(x,b-3,0);}
  else{if(c>5)continue;for(const y of[b,b-1,b-2])set(c,y,0);set(c+1,b-1,0);for(let x=c;x<10;x++)set(x,b-3,0);for(let y=top;y<b-3;y++)for(let x=c+1;x<10;x++)set(x,y,0);for(let y=top;y<b-4;y++)for(let x=0;x<10;x++)set(x,y,0);}
  if(dn)for(let x=0;x<10;x++)g[210+x]=x===ri(10)?0:8;if(dn&&[...g.slice(210)].every(v=>v))g[210+ri(10)]=0;
  const ps=['T'];let ok=true;for(let i=1;i<n&&ok;i++){let t=0;for(;t<60;t++){const k='IJLOSTZ'[ri(7)],r=ri(4),x=ri(10)-1,y=top+ri(H)-1,cs=C.ROT[k][r].map(([a,b])=>[x+a,y+b]);if(k!=='T'&&cs.every(([a,b])=>a>=0&&a<10&&b>=top&&b<22&&g[b*10+a]===8)&&cs.some(([a,b])=>[[1,0],[-1,0],[0,-1]].some(([u,v])=>a+u>=0&&a+u<10&&g[(b+v)*10+a+u]===0))){for(const[a,b]of cs)g[b*10+a]=0;ps.unshift(k);break;}}if(t>=60)ok=false;}if(!ok)continue;
  const key=g.join('')+ps;if(seen.has(key))continue;seen.add(key);
  const see=new Set(),st=[];for(let x=0;x<10;x++)if(g[210+x]){st.push(210+x);see.add(210+x);}while(st.length){const c=st.pop(),x=c%10;for(const[m,o]of[[c-10,c>9],[c+10,c<210],[c-1,x>0],[c+1,x<9]])if(o&&g[m]&&!see.has(m)){see.add(m);st.push(m);}}if([...g].some((v,i)=>v&&!see.has(i)))continue;if([...Array(22).keys()].some(y=>[...Array(10).keys()].every(x=>g[y*10+x])))continue;
  const r=solve(g,ps,q);if(!r.n||r.n>6)continue;console.log(JSON.stringify({go:'s'+q.n,h:n,sol:r.n,all:r.all,hard:r.sols[0].slice(0,-1).filter(p=>!p.ez).length,p:ps.join(''),g:Array.from(g).join('').replace(/^0+/,'')}));}
