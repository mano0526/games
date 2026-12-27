// しきり（人数で せまくなった時の 壁）：外へ 出られないか・「見えない壁」に なっていないか・取り残されないか
// 使い方：node fence.mjs [world,dock,yard,quarry,slope]
import fs from 'fs';import {Game} from '../web/game.js';const mps=(process.argv[2]||'world,dock,yard,quarry,slope,pier,funa').split(',');let ng=0;const ok=(n,v,x='')=>{if(!v)ng++;console.log(v?'○':'×',n,x)};const D=1/60;
for(const mp of mps){const G=new Game(JSON.parse(fs.readFileSync((process.env.TC||'/home/user/games/teccho')+`/${mp}.json`)));G.ev=()=>{};const ph=G.ph;
 for(const n of[1,2,3]){G.start({n,mode:'kill',lv:0,time:900,lim:0,law:{}});if(!G.ar)continue;const A=G.ar,N=G.nav.N;
  const inn=N.filter(q=>!q.out&&q.ok),iso=N.filter(q=>q.ok&&q.out&&q.x>A[0]+.5&&q.x<A[1]-.5&&q.z>A[2]+.5&&q.z<A[3]-.5);
  // 1. ふちの 近くから 外へ まっすぐ・ななめに：走る・とぶ・よじのぼる
  const m=G.me;for(const e of G.men)if(e!==m){e.alive=false;e.resT=1e9}G.st='play';let out=0,inv=[],tr=0;
  for(const [k,s,v] of[[0,-1,A[0]],[0,1,A[1]],[1,-1,A[2]],[1,1,A[3]]])for(const q of N.filter(q=>q.ok&&Math.abs((k?q.z:q.x)-v)<1.3&&!G.outside(q,-.5))){if((q.i*7)%3)continue;tr++;m.alive=true;m.hp=100;m.inv=9;const yaw=Math.atan2(k?0:-s,k?-s:0)+((tr%3)-1)*.5;m.reset([q.x,q.y,q.z,yaw]);
    for(let i=0;i<50;i++){m.yaw=yaw;m.in.mz=1;m.in.mx=0;m.in.run=1;m.in.jump=i%14===5;m.inv=9;G.step(D);if(G.outside(m,-.2)){out++;break}}
    // ふちまで 来たのに、目の前に 何も 立っていない ＝ 見えない壁
    const p=k?m.z:m.x;if(Math.abs(p-v)<.45){const o=[m.x,m.y,m.z],a=k?[m.x,v+s*.9]:[v+s*.9,m.z];let see=0;for(const h of[.25,.6,.95])if(ph.ray(o[0],o[1]+h,o[2],a[0],o[1]+h,a[1],0)<1)see=1;
      // その先に 立てる所が ない（崖・海・動ける範囲の はし）なら 壁は いらない
      const b=ph.C.b,ox=k?m.x:v+s*.8,oz=k?v+s*.8:m.z;const g=ph.ground(ox,oz,m.y,.1,.5);const edge=ox<b[0]||ox>b[1]||oz<b[2]||oz>b[3]||g<m.y-3||ph.inSea(ox,oz)&&g<0;if(!see&&!edge)inv.push([m.x,m.y,m.z].map(v=>+v.toFixed(1)).join(' '))}}
  ok(`${mp} ${n}対${n} しきり${G.fp.length}枚`,!out&&inv.length<=tr*.01,`ためした ${tr} 外へ出た ${out} 見えない壁 ${inv.length} ${[...new Set(inv)].slice(0,8).join(' / ')} ｜使える点 ${inn.length} つながらない ${iso.length}（高さ ${[...new Set(iso.map(q=>Math.round(q.y)))].join(',')}）`);
  // 2. 弾が 止まる・外に 湧かない
  let pas=0;for(const p of G.fp){const h=(p.lo+p.hi)/2,a=[p.x-p.nx*.6,h,p.z-p.nz*.6],b=[p.x+p.nx*3,h,p.z+p.nz*3];if(ph.ray(...a,...b,0)>=1||!ph.fHit(a,[p.nx,0,p.nz],3))pas++}ok('  弾と 見通しが 止まる',!pas,pas);
  let bad=0;for(let i=0;i<200;i++){for(const t of[0,1]){const L=G.S0[t];if(!L.length)bad++;else if(L.some(q=>q.out))bad++}}ok('  出る場所',!bad,G.S0.map(l=>l.length));}
 G.start({n:1,mode:'kill',lv:0,time:300,law:{sz:1}});ok(mp+' ぜんぶ 使う時は しきりなし',!G.ar&&!ph.B.some(b=>b.fc)&&![...ph.G.values()].some(l=>l.some(b=>b.fc)));}
console.log(ng?'×'+ng:'よし 全部');process.exit(ng?1:0);
