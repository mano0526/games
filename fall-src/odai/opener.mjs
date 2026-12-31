// 定番の組み方が できるか：空の盤面から、本物の 7種1巡の くじと 本物の操作（1こまずつ）で 組んで 確かめる。 node opener.mjs 種の数 種のはじめ
import{createRequire}from'module';import{reach,place,show}from'./tsolve.mjs';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js');
const N=+process.argv[2]||10,S0=+process.argv[3]||1,W=10,H=22;C.setRule({mode:'vs',time:0});C.H.send=()=>{};
// めざす形：Tが 入る穴 T、うまっているべき所 F、あいているべき所 O（段は 下から 0）。n=2 は 屋根 1つ
const id=(x,r)=>(H-1-r)*W+x,GO={2:[],3:[]};for(let c=0;c<W;c++)for(const d of[-1,1]){const mk=(n,T,F,O)=>{const t=new Set(T.map(p=>id(...p))),f=F.map(p=>id(...p));for(let r=0;r<n;r++)for(let x=0;x<W;x++)if(!t.has(id(x,r)))f.push(id(x,r));GO[n].push({T:[...t,...O.map(p=>id(...p))],F:f});};
  if(c>0&&c<9)mk(2,[[c,0],[c-1,1],[c,1],[c+1,1]],[[c+d,2]],[[c,2],[c-d,2],[c,3],[c-d,3]]);
  if(c+d>=0&&c+d<W&&c-d>=0&&c-d<W)for(const u of[-1,1])if(c+u>=0&&c+u<W&&c+2*u>=0&&c+2*u<W)mk(3,[[c,0],[c,1],[c,2],[c+d,1]],[],[[c,3],[c+u,3],[c+2*u,3],[c+u,4]]);}
const cost=(g,n)=>{let m=99;for(const q of GO[n]){let k=0;for(const i of q.T)if(g[i]){k=99;break;}if(k)continue;for(const i of q.F)if(!g[i]){k+=1;const u=i-W;if(u>=0&&g[u])k+=2.5;}if(k<m)m=k;}return m;};
// Tは ホールドに 入れて さいごに 使う。ほかは 来た順
function find(g0,seq,n,B){let L=[{g:g0,P:[]}];for(let i=0;i<=seq.length;i++){for(const s of L){const p=reach(s.g,'T').find(p=>p.ts===2&&place(s.g,'T',p)?.n===n);if(p)return{P:[...s.P,['T',p]],pre:s.g,g:place(s.g,'T',p).g,used:i};}
    if(i===seq.length)break;const M=new Map();for(const s of L)for(const p of reach(s.g,seq[i])){const r=place(s.g,seq[i],p);if(!r||r.n)continue;const k=r.g.map(v=>v?1:0).join('');if(!M.has(k))M.set(k,{g:r.g,P:[...s.P,[seq[i],p]],c:cost(r.g,n)});}L=[...M.values()].sort((a,b)=>a.c-b.c).slice(0,B);}return null;}
// 見つけた手を 本物の ルールで 動かす
function play(seed,P){const E=[];C.H.t=()=>0;C.H.ev=(o,k,v)=>{if(k==='clear')E.push([v.n,v.ts,v.name]);};const o=C.newOwner('a','t',seed,'vs'),f=o.f,st=i=>C.step(o,i,1/120);
  for(const[k,p]of P){st({});if(f.cur.k!==k){st({hold:true});st({});}if(f.cur.k!==k)return['ちがうブロック '+f.cur.k+'≠'+k];const c=f.cur;for(const m of p.path()){const y=c.y;if(m==='D'){let n=0;while(c.y===y&&n++<40)st({soft:true});}else{st(m==='L'?{x:-1}:m==='R'?{x:1}:m==='X'?{cw:true}:{ccw:true});st({});}}if(c.x!==p.x||c.y!==p.y||c.r!==p.r)return['ずれた'];st({hard:true});let n=0;while(f.ph!=='play'&&n++<400)st({});}return E;}
let ok=0,ex='';for(let s=S0;s<S0+N;s++){const o=C.newOwner('a','t',s,'vs');const q=[];const f=o.f;while(q.length<14){q.push(f.q.shift());while(f.q.length<7){if(!f.bag.length){f.bag=C.PK.split('');for(let i=6;i>0;i--){const j=Math.floor(f.R()*(i+1));[f.bag[i],f.bag[j]]=[f.bag[j],f.bag[i]];}}f.q.push(f.bag.shift());}}
  const a=find(new Int8Array(W*H),q.slice(0,7).filter(k=>k!=='T'),2,400);if(!a){console.log(s,q.join(''),'開幕Tスピン 見つからず');continue;}
  // ホールドの Tの あと、のこりの1巡目 → 2巡目の Tも ホールド
  const i1=q.indexOf('T'),used=a.P.length;const rest=q.slice(0,7).filter(k=>k!=='T').slice(a.used).concat(q.slice(7).filter(k=>k!=='T'));const b=rest.length<=7?find(a.g,rest,3,250):null;
  const E=play(s,a.P);if(E.some(e=>e[0]===2&&e[1]===2))ok++;let T='';if(b){T=play(s,[...a.P,...b.P]).map(e=>e[2]||e[0]).join('→');}
  console.log(s,q.join(''),a.used+'手で',E.map(e=>e[2]).join(),b?'／つづけて '+T:'／トリプルは 見つからず');if(!ex&&b&&/トリプル/.test(T))ex=show(a.pre)+'\n--\n'+show(b.pre);}
console.log('開幕Tスピンダブル '+ok+'/'+N);if(ex)console.log(ex);
