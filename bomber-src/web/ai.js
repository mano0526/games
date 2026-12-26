// 相手（COM）の 考え。部屋主の 端末だけで 動く
import {W,H,FUSE,FLAME,T_HARD,T_SOFT,T_PRESS,T_BURN,DX,DY,IT,SPIRAL,SD_TK} from './data.js';
import {S,G} from './state.js';import {charOf} from './room.js';
import {dangerMap,bfs,pathTo,enemyCells,activeOf,bombAt,speedOf,cellOf,setWall} from './sim.js';
// 強さ：考える間・当てに 行く・追う・追いつめる・品物・見わたす 広さ・B の 技・気まぐれ
export const LVT=[{re:.44,hit:.35,hunt:.15,trap:0,item:.7,look:7,b:0,nz:2.2,sk:0},{re:.27,hit:.75,hunt:.5,trap:.3,item:1,look:11,b:.4,nz:1.2,sk:.6},{re:.09,hit:1,hunt:1,trap:1,item:1.15,look:24,b:1,nz:.15,sk:1}];
// 人ごとの くせ：[追う, 品物, こわす]
const STY=[[1.1,1.3,1],[.8,1.1,1.1],[1,.9,1.25],[.9,1,1],[.7,1.5,1.2],[1.25,1,.8],[1.6,.8,.7],[1.4,1.1,.8]];
const IV={1:3,2:3,3:3.2,4:2,5:2.6,6:5,7:2.4,8:.3,9:1.2,10:-5,11:3};
const SI=new Int16Array(W*H).fill(999);SPIRAL.forEach((c,i)=>{SI[c]=i});
let dk='',dD=null;const danger=s=>{const k=s.tick+'|'+s.bombs.length+'|'+s.bombs.reduce((a,b)=>a+b.x*31+b.y*7+(b.held?99:0)+(b.mv?3:0),0);if(k!==dk){dk=k;dD=dangerMap(s)}return dD};
const free=(s,c)=>s.g[c]===0&&!bombAt(s,c);
// 置いたら どうなるか：自分は にげられるか・相手を とじこめられるか
function plant(s,c,p,tpc,en,tr,need=1){const b={id:'?',x:c%W,y:c/W|0,f:p.fire,pc:p.pc,tk:s.tick+FUSE,pid:'?',born:s.tick};s.bombs.push(b);const D=dangerMap(s);setWall(p.wall?1:0);let sf=0;const esc=!!bfs(s,c,D,tpc,n=>D[n]>=1e9&&++sf>=need,false);let t=0;if(tr){setWall(0);for(const e of en){if(Math.abs(e%W-c%W)+Math.abs((e/W|0)-(c/W|0))>7)continue;let k=0;bfs(s,e,D,10,n=>D[n]>=1e9&&++k>4,false);t+=D[e]<1e9?[1,.7,.45,.3,.2][k]??0:[1,.5,.3,.15,0][k]??0}setWall(p.wall?1:0)}s.bombs.pop();return{esc,t}}
function blast(s,c,p,en,own){let so=0,hit=0,burn=0;const x=c%W,y=c/W|0;if(en.includes(c))hit++;for(let d=1;d<=4;d++)for(let r=1;r<=p.fire;r++){const n=(y+DY[d]*r)*W+x+DX[d]*r,g=s.g[n];if(g===T_HARD||g===T_PRESS)break;if(en.includes(n))hit++;if(g===T_SOFT){so++;if(!p.pc)break}else if(g===T_BURN){if(!p.pc)break}else if(s.it[n]&&s.it[n]!==IT.skull)burn++;if(bombAt(s,n))break}return{so,hit,burn}}
function lineTo(s,c,d,en,a,b){const x=c%W,y=c/W|0;for(let r=1;r<=b;r++){const n=(y+DY[d]*r)*W+x+DX[d]*r;if(en.includes(n))return r>=a?r:0;if(!free(s,n))return 0}return 0}
export function cpuInput(pid,p,dt){const s=G.sim,ai=p.cpu,L=LVT[ai.lv]||LVT[1],st=STY[charOf(pid)]||STY[0];const inp={x:0,y:0,bomb:false,b:false,pref:'x'};const ic=G.map.ice&&G.map.ice.some?G.map.ice[Math.round(p.y)*W+Math.round(p.x)]:0;const tpc=Math.ceil(50/speedOf(p)*(ic?1.35:1));const cc=cellOf(p),c=cc.y*W+cc.x;
 ai.t-=dt;setWall(p.wall?1:0);const D=danger(s),inD=D[c]<1e9;const face=d=>{inp.x=DX[d];inp.y=DY[d];inp.pref=DX[d]?'x':'y'};
 // B の 技の とちゅう
 const J=ai.job;if(J){J.t-=dt;const held=s.bombs.find(b=>b.held===pid);if(J.t<=0||(inD&&!held&&J.k!=='punch'&&J.k!=='push')){ai.job=null}else if(J.k==='throw'){if(J.s===0){inp.bomb=true;J.s=1;return inp}if(J.s===1){const b=bombAt(s,c);if(b&&b.pid===pid){inp.b=true;J.s=2}return inp}if(held){if(s.tick-held.ht>10){if(p.dir===J.d){inp.b=true;ai.job=null;ai.t=.05}else face(J.d)}return inp}return inp}
  else if(J.k==='punch'){if(p.dir===J.d){inp.b=true;ai.job=null;ai.t=.05}else face(J.d);return inp}
  else if(J.k==='push'){face(J.d);return inp}}
 if(ai.t<=0||inD&&!ai.esc||(ai.path&&!ai.path.length)){ai.t=L.re*(.7+Math.random()*.6);ai.esc=false;
  if(inD){const r=bfs(s,c,D,tpc,n=>D[n]>=1e9,false);ai.path=r?pathTo(r):null;ai.esc=true;p.last=r?' 逃':' 詰'+(ai.pl&&s.tick-ai.pl<130?'自':'他');
   if(!r&&Math.random()<L.sk){// にげ道が ない：前の爆弾を なぐる・けとばす。それも だめなら いちばん おそく 燃える所へ
    for(let d=1;d<=4;d++){const n=(cc.y+DY[d])*W+cc.x+DX[d],m=n+DY[d]*W+DX[d],b=bombAt(s,n);if(!b||b.mv)continue;if(p.glove){ai.job={k:'punch',d,t:.4};return inp}if(p.kick&&free(s,m)){ai.job={k:'push',d,t:.22};return inp}}
    let best=D[c],bn=null;bfs(s,c,D,tpc,(n)=>{if(D[n]>best){best=D[n];bn=n}return false},false);if(bn!=null){const q=bfs(s,c,D,tpc,n=>n===bn,false);ai.path=q?pathTo(q):null}}}
  else{ai.path=null;const en=enemyCells(pid),fr=activeOf(s,pid)<p.cap&&!bombAt(s,c)&&s.g[c]===0;const late=s.tick>SD_TK-1300,noSoft=!s.g.some(g=>g===T_SOFT);
   if(Math.random()<L.b){for(let d=1;d<=4;d++){// けって あてる・投げて とどける
     const n=(cc.y+DY[d])*W+cc.x+DX[d],b=bombAt(s,n);if(p.kick&&b&&!b.mv&&b.tk-s.tick>28&&lineTo(s,n,d,en,2,9)){ai.job={k:'push',d,t:.2};return inp}
     if(p.glove&&fr){const x=cc.x+DX[d]*4,y=cc.y+DY[d]*4;if(x>0&&y>0&&x<W-1&&y<H-1){const q=y*W+x;if(en.some(e=>Math.abs(e%W-x)+Math.abs((e/W|0)-y)<=1)&&free(s,q)&&Math.random()<.5){ai.job={k:'throw',d,s:0,t:1.1};return inp}}}}}
   if(fr){const b=blast(s,c,p,en);let want=b.so>0&&Math.random()<.9-L.nz*.12||b.hit>0&&Math.random()<L.hit;const near=en.some(e=>Math.abs(e%W-cc.x)+Math.abs((e/W|0)-cc.y)<=5);let q=null;if(want||near&&L.trap){q=plant(s,c,p,tpc,en,near&&L.trap>0,near?[1,2,3][ai.lv]:1);if(q.t>.12&&Math.random()<L.trap*(.35+q.t))want=true;else if(want&&!b.hit&&b.burn&&ai.lv&&b.burn>=b.so)want=false}
    if(want&&q.esc){ai.pl=s.tick;inp.bomb=true;ai.t=.04;return inp}}
   // 行き先：点数の 高い ます
   const C=[];const bf=bfs(s,c,D,tpc,(n,d)=>{if(d>L.look)return true;C.push([n,d]);return false},true);let nr=1e9,bs=-1e9,bn=-1;const top=[];
   for(const[n,d]of C){const x=n%W,y=n/W|0;let v=-d*.30+(Math.random()-.5)*L.nz;const it=s.it[n];if(it&&s.g[n]===0){const k=IV[it]||1;v+=(ai.lv===0&&it===IT.skull?2:k)*1.5*L.item*st[1]}
    const b=blast(s,n,p,en);v+=Math.min(3,b.so)*1.15*st[2]-(ai.lv?b.burn*.5:0);if(b.hit)v+=2.6*L.hunt*st[0]*(noSoft?1.6:1);
    let m=99;for(const e of en)m=Math.min(m,Math.abs(e%W-x)+Math.abs((e/W|0)-y));v-=Math.min(m,14)*(noSoft?.55:s.tick>1500?.24:.13)*L.hunt*st[0];
    if(late){const i=SI[n];v+=(i>=900?1:i/SPIRAL.length)*(s.tick>SD_TK-400?9:5)*(ai.lv?1:.35)}
    if(s.g[n]===T_SOFT)v-=2;if(m<=5&&L.trap)top.push([v,n]);if(v>bs){bs=v;bn=n}}
   if(top.length&&fr){top.sort((a,b)=>b[0]-a[0]);for(const[v,n]of top.slice(0,ai.lv===2?7:3)){if(s.g[n]!==0)continue;const q=plant(s,n,p,tpc,en,true,3);const z=v+8*q.t*L.trap*st[0];if(q.t&&q.esc&&z>bs){bs=z;bn=n}}}
   if(bn>=0&&bn!==c){const r=bfs(s,c,D,tpc,n=>n===bn,true);ai.path=r?pathTo(r):null}else if(bn===c&&!fr===false&&noSoft){const r=bfs(s,c,D,tpc,(n,d)=>d>=2&&Math.random()<.3,true);ai.path=r?pathTo(r):null}}}
 // 道に そって 進む
 if(ai.path&&ai.path.length){const nc=ai.path[0],nx=nc%W,ny=nc/W|0,tol=G.map.ice[c]?.24:.08;
  if(Math.abs(p.x-nx)<tol&&Math.abs(p.y-ny)<tol)ai.path.shift();else{const dx=nx-p.x,dy=ny-p.y;if(Math.abs(dx)>Math.abs(dy)){inp.x=Math.sign(dx);if(Math.abs(dy)>.05)inp.y=Math.sign(dy);inp.pref='x'}else{inp.y=Math.sign(dy);if(Math.abs(dx)>.05)inp.x=Math.sign(dx);inp.pref='y'}
   if(!ai.esc&&D[nc]<1e9&&D[nc]-s.tick<tpc*2+FLAME){inp.x=0;inp.y=0;ai.path=null;ai.t=0}}}
 // ますの まん中に もどる（さかい目に 立つと となりの 火に ふれる）
 else{const dx=cc.x-p.x,dy=cc.y-p.y;if(Math.abs(dx)>.12){inp.x=Math.sign(dx);inp.pref='x'}else if(Math.abs(dy)>.12){inp.y=Math.sign(dy);inp.pref='y'}}
 return inp}
