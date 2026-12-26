// お題を さがす：COMに 遊ばせて 連鎖の 直前の盤面を あつめ、いらない玉を 抜いて 小さくする。
// node gen.mjs 種 秒 手数,… [low=1 小さい連鎖も] > 出力（1行1つの JSON）
import{createRequire}from'module';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js'),M=rq('../../fall/js/com.js');
import{solve,simG,PLACES,put}from'./solve.mjs';
const[sd='1',sec='40',hs='1,2',low='0']=process.argv.slice(2);const DT=1/60,N=78;let s=+sd;const R=C.rng(s*7919);C.setRule({mode:'vs',time:90});C.H.t=()=>20;C.H.send=()=>{};C.H.die=()=>{};C.H.item=()=>{};
let snap=null,hist=[];C.H.ev=(o,k,v)=>{if(k==='spawn'){hist.push({g:Uint8Array.from(o.f.g),p:[o.f.cur.a,o.f.cur.b]});if(hist.length>4)hist.shift();}if(k==='chainend'&&v.n>=2)snap=v.n;};
const norm=(g,ps)=>{const m={};let k=0;const f=v=>v===9?9:v?(m[v]=m[v]||++k):0;return{g:Array.from(g,f),p:ps.map(p=>p.map(f))};};
const legal=g=>{let c=0;for(let i=0;i<N;i++)if(g[i])c++;const t=simG(Uint8Array.from(g));return t.chain===0;};
const seen=new Set();const T0=Date.now();
function shrink(g,ps,goal,keepExtra){g=Uint8Array.from(g);let cells=[...g.keys()].filter(i=>g[i]);for(let i=cells.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
  let cnt=cells.length,lim=99;for(let pass=0;pass<3;pass++)for(let k=0;k<cells.length;k++){if(cnt<=keepExtra)return g;const h=g.slice();
    // 抜くのは いま 玉がある所を でたらめに 1つ
    const live=[...h.keys()].filter(i=>h[i]);const i=live[Math.floor(R()*live.length)];h[i]=0;simSettle(h);if(!legal(h))continue;const r=solve(h,ps,goal,1);if(r.best>=goal.n&&r.best<=lim&&r.sols.length){g=h;cnt--;lim=r.best;}}
  return g;}
function simSettle(g){for(let x=0;x<6;x++){let w=N-6+x;for(let i=w;i>=0;i-=6){const v=g[i];if(!v)continue;if(w!==i){g[w]=v;g[i]=0;}w-=6;}}}
while(Date.now()-T0<+sec*1000){const o=C.newOwner('c',"p",s++*131,'vs'),ai={lv:2};hist=[];let t=0;while(o.al&&t<90&&Date.now()-T0<+sec*1000){t+=DT;C.step(o,M.input(o,ai,DT,null),DT);
    if(R()<.0004)C.receive(o,6);
    if(snap){const n=snap;snap=null;for(const hands of hs.split(',').map(Number)){const h=hist.slice(-hands);if(h.length<hands||hands>1&&n<3)continue;const g=h[0].g,ps=h.map(q=>q.p);
        for(let rep=0;rep<(hands>2?1:3);rep++){const tn=+low?2+Math.floor(R()*(n-1)):n,goal={k:'c',n:tn};let r=solve(g,ps,goal,1);if(!r.sols.length||r.best<tn)continue;const base=[...g].filter(Boolean).length;const ex=Math.floor(tn*4+R()*tn*3);const q=shrink(g,ps,goal,ex);r=solve(q,ps,goal);if(r.best!==tn||!r.sols.length)continue;const top=Math.max(...heights(q));
          const nn=norm(q,ps),key=JSON.stringify(nn);if(seen.has(key))continue;seen.add(key);console.log(JSON.stringify({n:tn,h:hands,c:[...q].filter(Boolean).length,oj:[...q].filter(v=>v===9).length,top,all:r.all,sol:r.sols.length,first:r.firsts,g:nn.g.join(''),p:nn.p}));}}hist=[];}}}
function heights(g){const o=[];for(let x=0;x<6;x++){let y=0;while(y<13&&!g[y*6+x])y++;o.push(13-y);}return o;}
