// 人数に 合わせて せまくした時の「しきり」。通れない 壁を、歩ける所が 外へ つづいている 所だけに 立てる
// plan＝どこに 何を 立てるか（画面なし。どの端末でも 同じ 答え）／FenceView は gear.js
const HT=3.2,ST=.5;
// 戦場ごとの 物：c コンテナ／h 鉄板の 仮囲い／s 切り石
export const KD={port:'c',dock:'h',yard:'c',quarry:'s',slope:'h',pier:'c',funa:'h'};
const TH={c:.24,h:.16,s:.62},LN={c:6.06,h:1.8,s:1.7};
// 返り値：[{x,z,a 向き(外が +z'), w はば, lo, hi, d 厚み, k 種類, n 番号}]（x,z＝内がわの 面の まん中）
export function plan(ph,nav,A){const K=KD[ph.C.map]||'h',out=[];if(!A)return out;const [x0,x1,z0,z1]=A,N=nav.N.filter(n=>n.ok);let id=0;
 // o 始まり・t 進む向き・n 外の向き
 for(const [o,t,n,L] of[[[x0,z1],[1,0],[0,1],x1-x0],[[x1,z0],[-1,0],[0,-1],x1-x0],[[x1,z1],[0,-1],[1,0],z1-z0],[[x0,z0],[0,1],[-1,0],z1-z0]]){
  const I=new Map(),O=new Map();for(const p of N){const u=(p.x-o[0])*t[0]+(p.z-o[1])*t[1],v=(p.x-o[0])*n[0]+(p.z-o[1])*n[1];if(u<-.6||u>L+.6||Math.abs(v)>2)continue;const M=v>0?O:I,c=Math.floor(u/ST);let l=M.get(c);if(!l)M.set(c,l=[]);l.push(p.y)}
  const get=(M,c,r)=>{const q=[];for(let i=-r;i<=r;i++){const l=M.get(c+i);if(l)q.push(...l)}return q};
  let run=[];const done=[];const nc=Math.ceil(L/ST-1e-6);
  for(let c=0;c<nc;c++){const a=get(O,c,1),b=get(I,c,2);let lv=[];if(a.length&&b.length&&a.some(y=>b.some(z=>Math.abs(y-z)<3))){const ys=[...a,...b].sort((p,q)=>p-q);let g=[ys[0],ys[0]];for(const y of ys){if(y-g[1]>2){lv.push(g);g=[y,y]}g[1]=y}lv.push(g)}
   const u=Math.min(L,(c+.5)*ST),px=o[0]+t[0]*u,pz=o[1]+t[1]*u;lv=lv.map(([lo,hi])=>{let top=hi+HT;for(const q of ph.near(px,pz)){if(q.fc||q.lo<hi+1.6||q.lo>=top||q.hi<top)continue;const [e,f]=ph.loc(q,px,pz);if(Math.abs(e)<q.hx&&Math.abs(f)<q.hz)top=q.lo}return [lo,top]}).filter(([lo,h])=>h>lo+.9);
   const nx=[];for(const [lo,hi] of lv){const r=run.find(r=>Math.abs(r.lo-lo)<.3&&Math.abs(r.hi-hi)<.45&&!nx.includes(r));if(r){r.b=c+1;r.lo=Math.min(r.lo,lo);r.hi=Math.max(r.hi,hi);nx.push(r)}else{const q={a:c,b:c+1,lo,hi};done.push(q);nx.push(q)}}run=nx}
  // 上下に 重なる分は 下を けずる（同じ 面が 2重だと ちらつく）
  for(const r of done)for(const q of done)if(q.lo>r.lo+.9&&q.lo<r.hi-.05&&q.a<=r.a+1&&q.b>=r.b-1)r.hi=q.lo+.02;
  let ri=0;for(const r of done){const of=(ri++%3)*.035;const s=Math.max(0,r.a*ST-.2),e=Math.min(L,r.b*ST+.2),l=e-s,k=K==='c'&&l/Math.max(1,Math.round(l/6.06))<3.2?'h':K,m=Math.max(1,Math.round(l/LN[k])),w=l/m;for(let i=0;i<m;i++){const u=s+(i+.5)*w,x=o[0]+t[0]*u+n[0]*of,z=o[1]+t[1]*u+n[1]*of;let d=TH[k];
    // 後ろが あいていれば 本物の コンテナの 奥行き
    if(k==='c'&&w>3.6&&r.hi-r.lo>2.9){let ok=1;for(const q of ph.B){if(q.fc||q.hi<r.lo+.12||q.lo>r.lo+2.9)continue;for(let a=-w/2;a<=w/2+.01&&ok;a+=w/12)for(let b=.1;b<=2.45;b+=.33){const [e,f]=ph.loc(q,x+t[0]*a+n[0]*b,z+t[1]*a+n[1]*b);if(Math.abs(e)<q.hx+.1&&Math.abs(f)<q.hz+.1){ok=0;break}}if(!ok)break}if(ok)d=2.44}
    out.push({x,z,tx:t[0],tz:t[1],nx:n[0],nz:n[1],w,lo:r.lo,hi:k==='c'?Math.min(r.hi,r.lo+2.9+(r.hi-r.lo>3.21?r.hi-r.lo-HT:0)):r.hi,d,k,n:id++})}}
 }return out}
// 当たり（人・弾・見通し）。軸に そった 箱だけ
export const boxes=P=>P.map(p=>{const cx=p.x+p.nx*p.d/2,cz=p.z+p.nz*p.d/2,hx=Math.abs(p.tx)*p.w/2+Math.abs(p.nx)*p.d/2,hz=Math.abs(p.tz)*p.w/2+Math.abs(p.nz)*p.d/2;return {i:-2,x:cx,y:(p.lo+p.hi)/2,z:cz,hx:hx+.01,hy:(p.hi-p.lo)/2+.03,hz:hz+.01,c:1,s:0,k:0,lo:p.lo-.03,hi:p.hi,r:Math.hypot(hx,hz)+.02,on:1,fc:1,st:p.k==='s'?1:0}});
