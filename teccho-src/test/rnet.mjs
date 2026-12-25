// みんなで 訓練場：穴・動き・命中率が 全員で そろうか、途中から はいる・ぬける、仲間の弾で 傷つかないか（画面なし・にせの遅れ80ms・抜け3%）
import fs from 'fs';import {Game} from '../web/game.js';import {NetGame} from '../web/netgame.js';
const W=JSON.parse(fs.readFileSync('/home/user/games/teccho/hall.json'));let T=0,bad=0;const Q=[],ord={};const ck=(n,v,x='')=>{console.log((v?'○ ':'× ')+n,x);if(!v)bad++};
const N={};const wire=(to,from,m,f)=>{const s=JSON.stringify(m);if(s.includes('NaN')||s.includes('null,null'))throw Error(s.slice(0,200));if(f&&Math.random()<.03)return;let t=T+.04+Math.random()*.03;const k=to+from+!!f;if(!f){t=Math.max(t,(ord[k]||0)+1e-6);ord[k]=t}Q.push({t,to,from,s})};
const mk=p=>{const G=new Game(structuredClone(W));const n=new NetGame(G,{host:p==='H',now:()=>T+p.charCodeAt(1)*3||T,send:(to,m,f,sk)=>{if(p==='H'){for(const q in N)if(q!=='H'&&(!to||q===to)&&q!==sk)wire(q,'H',m,f)}else wire('H',p,m,f)}});G.ev=(k,e)=>{n.ev(k,e);(G.log[k]=(G.log[k]||0)+1);if(k==='hurt')G.hurtN=(G.hurtN||0)+1};G.log={};return N[p]={G,n}};
const D=(i,p)=>({nid:i,team:0,name:p,pid:p,kit:['ar','sg'],sp:'s',sup:'m',att:{}});const o={n:1,mode:'range',rk:'lane',lv:2,time:0,lim:0,win:3,map:2,tod:0,law:{}};
const run=(s,f)=>{for(let i=0;i<s*60;i++){T+=1/60;Q.sort((a,b)=>a.t-b.t);while(Q.length&&Q[0].t<=T){const q=Q.shift();if(N[q.to])N[q.to].n.got(q.from,JSON.parse(q.s))}for(const p in N){f&&f(p,N[p].G,i);N[p].G.step(1/60)}}};
for(const p of['H','c1','c2'])mk(p);const men=[D(0,'H'),D(1,'c1'),D(2,'c2')];for(const p of['c1','c2','H'])N[p].n.begin(o,men,p);run(1);
const pos=()=>Object.fromEntries(Object.entries(N).map(([p,{G}])=>[p,G.men.filter(m=>!m.gone).map(m=>[m.nid,+m.x.toFixed(1),+m.z.toFixed(1),m.alive]).sort((a,b)=>a[0]-b[0])]));
const same=()=>{const v=Object.values(pos()).map(x=>JSON.stringify(x));return v.every(x=>x===v[0])};
ck('全員 立っている・場所が 全員の画面で 同じ',same()&&pos().H.every(m=>m[3]),JSON.stringify(pos().H));const ds=()=>{const L=pos().H;let d=9;for(const a of L)for(const b of L)if(a!==b)d=Math.min(d,Math.hypot(a[1]-b[1],a[2]-b[2]));return d};ck('となりと 1m以上 はなれている',ds()>=1,ds().toFixed(2));ck('銃は ぜんぶ 持っている',Object.values(N).every(({G})=>G.men.every(m=>m.kit.length>=7)));
// 1人ずつ ちがう的を ねらって 撃つ
const aim=(G,b)=>{const m=G.me,e=[m.x,m.y+m.ht-.12,m.z];const x=b.x-m.x,z=b.z-m.z;m.yaw=Math.atan2(-x,-z);const ey=(m.y+1.6);m.pitch=Math.atan2(b.y+.62+.5-ey,Math.hypot(x,z))};
const shoot=(p,G,i)=>{const k=Object.keys(N).indexOf(p);const m=G.me;aim(G,G.range.B[k%3]);m.in.ads=1;m.in.fire=i%14<3&&i<420?1:0};run(9,shoot);run(1,(p,G)=>{G.me.in.fire=0});
const HC=()=>{const L=Object.values(N).map(({G})=>G.range.B);return L.every(B=>B.every((b,i)=>b.H.length===L[0][i].H.length&&b.H.every(h=>L[0][i].H.some(q=>Math.hypot(q[0]-h[0],q[1]-h[1])<.002))))};
const rs=()=>Object.values(N).map(({G})=>JSON.stringify(G.men.filter(m=>!m.gone).map(m=>[m.nid,...(m.rs||[])]).sort((a,b)=>a[0]-b[0])));
ck('紙の穴が 全員 同じ',HC(),N.H.G.range.B.map(b=>b.H.length).join(','));ck('命中の数が 全員 同じ',new Set(rs()).size===1,rs()[0]);ck('みんな 当たっている',JSON.parse(rs()[0]).every(r=>r[2]>5));ck('断られていない',!N.H.n.rej,JSON.stringify(N.H.n.why));
// 仲間を 撃つ・爆発
run(2,(p,G,i)=>{if(p==='c1'){const v=G.men.find(m=>m.pid==='H'),m=G.me;m.yaw=Math.atan2(-(v.x-m.x),-(v.z-m.z));m.pitch=-.05;m.in.fire=i%14<3?1:0}else if(p==='H')G.me.in.fire=0;if(p==='c2'){G.me.pitch=-1.2;G.me.in.gr=i<20?1:0}});run(4,(p,G)=>{G.me.in.fire=0;G.me.in.gr=0});ck('仲間の弾でも 自分の手榴弾でも 傷つかない',Object.values(N).every(({G})=>G.men.every(m=>m.alive&&m.hp>=99)),'爆発 '+(N.H.G.log.pop||0));
// 的の動きを 参加者が かえる
N.c1.G.me.in.sk=1;run(.1);N.c1.G.me.in.sk=0;run(1.5);const B=Object.values(N).map(({G})=>G.range.B.map(b=>b.x+b.z));let dz=0;for(const b of B)b.forEach((v,i)=>dz=Math.max(dz,Math.abs(v-B[0][i])));ck('的が 左右に 動く・全員 同じ場所',Object.values(N).every(({G})=>G.range.mv===1)&&dz<.12,dz.toFixed(3)+'m');ck('紙と 命中率が 新しくなる',Object.values(N).every(({G})=>!G.range.B.some(b=>b.H.length)&&!G.range.sh));
N.H.G.me.in.sk=1;run(.1);N.H.G.me.in.sk=0;run(1);ck('部屋主が かえても 同じ',Object.values(N).every(({G})=>G.range.mv===2));
// 付属品
N.c2.G.me.in.li=1;run(.1);N.c2.G.me.in.li=0;run(.6);ck('付属品が 全員に 伝わる',Object.values(N).every(({G})=>(G.men.find(m=>m.pid==='c2').att.ar||'')===N.c2.G.me.att.ar&&N.c2.G.me.att.ar),N.c2.G.me.att.ar);
// 途中から 1人
{mk('c3');const q=D(3,'c3');N.c3.n.begin(o,[...N.H.G.men.map(m=>({nid:m.nid,team:0,name:m.name,pid:m.pid,kit:m.nq.kit,sp:'s'})),q],'c3');const a=[N.H.G.me.x,N.H.G.me.z];N.H.n.add(q);run(1);ck('途中参加：4人とも 全員に 見える',same()&&pos().H.length===4&&pos().H.every(m=>m[3]),JSON.stringify(pos().H));ck('先に いた人は 動かされない',Math.hypot(N.H.G.me.x-a[0],N.H.G.me.z-a[1])<.01);ck('となりと 1m以上',ds()>=1,ds().toFixed(2));ck('途中参加の 的の動きも 同じ',N.c3.G.range.mv===2&&Math.abs(N.c3.G.range.tm-N.H.G.range.tm)<.2);N.H.G.range.sk(N.H.G.me);run(.5);run(6,shoot);run(1,(p,G)=>{G.me.in.fire=0});ck('4人の 穴が 同じ',HC(),N.H.G.range.B.map(b=>b.H.length).join(','));ck('4人の 命中の数が 同じ',new Set(rs()).size===1,rs()[0])}
// 的の ふちばかり 2000発：当たり・外れが 全員 同じか（丸めの ちがい）
{const G=N.H.G,m=G.me,b0=G.range.B[0],b1=N.c2.G.range.B[0],m2=N.c2.G.men.find(q=>q.nid===m.nid);let bad2=0;for(let i=0;i<2000;i++){const a=Math.random()*6.2832,h={d:5,p:[b0.x,1,b0.z],n:[0,0,1],w:{bd:b0,k:'wood',n:{x:0,y:0,z:1},u:Math.cos(a)*(.13+(Math.random()-.5)*.002),v:.97+Math.sin(a)*(.155+(Math.random()-.5)*.002)}};const x=m.rs.slice();G.range.fired(m,G.wp(m),[h]);const y=m2.rs.slice();N.c2.G.range.tally(m2,[{w:{bd:b1,u:Math.round(h.w.u*1e3)/1e3,v:Math.round(h.w.v*1e3)/1e3}}],1);if(m.rs[1]-x[1]!==m2.rs[1]-y[1]||m.rs[2]-x[2]!==m2.rs[2]-y[2])bad2++}ck('ふちの 2000発でも 判定が 同じ',!bad2,bad2);G.range.put(0);N.c2.G.range.put(0);if(N.c3)N.c3.G.range.put(0);if(N.c1)N.c1.G.range.put(0)}
// ぬけて、また 来る
delete N.c1;N.H.n.left('c1',0);run(1.5);ck('ぬけた人が 全員から 消える',Object.values(N).every(({G})=>G.men.filter(m=>!m.gone&&m.alive).length===3));mk('c1');const q=D(4,'c1');N.c1.n.begin(o,[...N.H.G.men.filter(m=>!m.gone).map(m=>({nid:m.nid,team:0,name:m.name,pid:m.pid,kit:m.nq.kit,sp:'s'})),q],'c1');N.H.n.add(q);run(1);ck('もどって来られる',same()&&pos().H.length===4,JSON.stringify(pos().c1));
// 悪い 文
const h0=N.H.G.range.B[0].H.length;for(const m of[['q',9],['q'],['a','zz','su'],['a','ar',{}],['f',{w:'ar',o:[N.c2.G.me.x,1.6,N.c2.G.me.z],h:[[1,1,1,5,'b',77,0,0],[1,1,1,5,'b',0,9,0],[1,1,1,5,'b',0,'x',0]]}],['n',D(9,'x')]])N.H.n.got('c2',m);run(.5);ck('おかしな 文で こわれない',N.H.G.range.mv===0&&N.H.G.range.B[0].H.length===h0&&!N.H.n.nid.has(9),JSON.stringify(N.H.n.why));
console.log(bad?'だめ '+bad:'よし 全部');process.exit(bad?1:0);
