// ブロックの お題を とく（総当たり）。置ける場所は 本物と 同じ 回転の表で、動かして 行ける所だけ 数える
import{createRequire}from'module';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js');const W=10,H=22,N=W*H;
const fits=(g,k,r,x,y)=>C.tFits(null,k,r,x,y,g);
// 行ける 置き方：[x,y,r,ts(0|1|2),まえの姿[x,y,r]|null（回して 入れる時）]
export function reach(g,k){const y0=fits(g,k,0,k==='O'?4:3,0)?(fits(g,k,0,k==='O'?4:3,1)?1:0):-1;if(y0<0)return[];const x0=k==='O'?4:3,Q=[[x0,y0,0,0,null,0,-1,'']],seen=new Set(),out=new Map();const id=(x,y,r,s)=>((y+3)*16+x+3)*4*6+r*6+s;seen.add(id(x0,y0,0,0));
  for(let i=0;i<Q.length;i++){const[x,y,r,rot,prev,dep]=Q[i];
    if(!fits(g,k,r,x,y+1)){let ts=0;if(k==='T'&&rot){const oc=(a,b)=>a<0||a>=W||b>=H||(b>=0&&g[b*W+a]),c=[[0,0],[2,0],[2,2],[0,2]].map(([a,b])=>!!oc(x+a,y+b));if(c.filter(Boolean).length>=3){const f=[[0,1],[1,2],[2,3],[3,0]][r];ts=(c[f[0]]&&c[f[1]])||rot===5?2:1;}}
      const cells=C.ROT[k][r].map(([a,b])=>(y+b)*W+x+a).sort((a,b)=>a-b).join(),key=cells+'/'+ts,o=out.get(key);if(!o||dep<o.dep||prev===null&&o.prev!==null)out.set(key,{x,y,r,ts,prev,dep,path:()=>{let j=i,o='';while(j>0){o=Q[j][7]+o;j=Q[j][6];}return o;},cells:cells.split(',').map(Number)});}
    const go=(a,b,c,s,pv,m)=>{const n=id(a,b,c,s?Math.min(5,s):0);if(!seen.has(n)){seen.add(n);Q.push([a,b,c,s,pv,dep+1,i,m]);}};
    if(fits(g,k,r,x-1,y))go(x-1,y,r,0,null,'L');if(fits(g,k,r,x+1,y))go(x+1,y,r,0,null,'R');if(fits(g,k,r,x,y+1))go(x,y+1,r,0,null,'D');
    if(k!=='O')for(const d of[1,3]){const r2=(r+d)%4,t=C.ROTK(k,r,r2);for(let j=0;j<5;j++)if(fits(g,k,r2,x+t[j][0],y-t[j][1])){go(x+t[j][0],y-t[j][1],r2,j+1,[x,y,r],d===1?'X':'Z');break;}}}
  // 上から まっすぐ 落として 入るか（入らない物＝もぐらせる・回して 入れる）
  const L=[...out.values()];for(const p of L){let ok=true;for(let y=p.y;y>=0&&ok;y--)ok=fits(g,k,p.r,p.x,y);p.ez=ok;}return L;}
export function place(g,k,p){const n=Int8Array.from(g);let above=true;const v=C.PK.indexOf(k)+1;for(const c of p.cells){if(c<0)return null;n[c]=v;if(c>=20)above=false;}const rows=[];for(let y=0;y<H;y++){let q=true;for(let x=0;x<W;x++)if(!n[y*W+x]){q=false;break;}if(q)rows.push(y);}if(above&&!rows.length)return null;
  const m=new Int8Array(N);let w=H-1;for(let y=H-1;y>=0;y--){if(rows.includes(y))continue;for(let x=0;x<W;x++)m[w*W+x]=n[y*W+x];w--;}return{g:m,n:rows.length,pc:rows.length>0&&m.every(v=>!v)};}
// めあて：l n列を いちどに／s Tスピンで n列／a ぜんぶ消す／r n回 つづけて 消す
export const met=(q,h)=>{const e=h[h.length-1];return q.k==='l'?e.n>=q.n:q.k==='s'?e.ts===2&&e.n>=q.n:q.k==='a'?e.pc:e.cb>=q.n;};
export function solve(g,ps,q,max=1e9){const sols=[];let all=0,easy=0;const rec=(g,i,h,path)=>{if(sols.length>=max)return;for(const p of reach(g,ps[i])){const r=place(g,ps[i],p);if(!r)continue;const e={n:r.n,ts:p.ts,pc:r.pc,cb:r.n?(h.length?h[h.length-1].cb:0)+1:0},h2=[...h,e],P=[...path,p];if(met(q,h2)){sols.push(P);continue;}
      if(i<ps.length-1){const left=ps.length-1-i;if(q.k==='r'&&e.cb+left<q.n)continue;if(q.k==='a'){let c=0;for(let y=0;y<N;y++)if(r.g[y])c++;const top=[...r.g].findIndex(v=>v),hh=top<0?0:22-Math.floor(top/10);if(hh*10-c>left*4)continue;}rec(r.g,i+1,h2,P);}else all++;}};rec(g,0,[],[]);const fin=new Set(sols.map(s=>s.map(p=>p.cells.join()+'/'+p.ts).join('|')));return{sols,all:all+sols.length,n:fin.size};}
export const PAD=s=>Int8Array.from([...s.padStart(N,'0')].map(Number));
export const show=g=>{const o=[];let on=false;for(let y=0;y<H;y++){const l=[...g.slice(y*W,y*W+W)];if(!on&&!l.some(v=>v))continue;on=true;o.push(l.map(v=>v?(v===8?'#':'IJLOSTZ'[v-1]):'.').join(''));}return o.join('\n');};
