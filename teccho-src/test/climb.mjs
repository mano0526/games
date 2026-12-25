// よじのぼり：登れる高さの 境目と、それで 戦場の 外へ 出られないか・閉じこめられないか（画面なし）
//   node b_climb.mjs                高さの 境目だけ
//   TC=…/teccho node b_climb.mjs world|dock|yard   その場所で 行ける所を 全部 たどる
import fs from 'node:fs';import {Phys,Nav,HARB} from '../web/phys.js';import {Game} from '../web/game.js';
let ng=0;const ok=(n,v,x='')=>{console.log(v?'○':'×',n,x);if(!v)ng++};
const F=process.argv[2];
const mk=(W,ph)=>{const G=new Game(W,ph,new Nav(ph));G.start({mode:'kill',n:1,lv:1,time:600,score:99,demo:1});const m=G.men[0];G.men[1].alive=false;G.men[1].resT=1e9;m.cpu=false;m.alive=true;return [G,m]};
if(!F){for(const [h,air,want] of[[.9,0,1],[1.3,0,1],[1.62,0,1],[1.9,0,1],[2.04,0,1],[2.2,0,0],[2.59,0,0],[1.3,1,1],[1.9,1,1],[2.04,1,1],[2.2,1,0],[2.59,1,0]]){const col=[[0,h/2,-22,2,h/2,20,0,0]],ph=new Phys(col,[],{...HARB,nh:8,sea:[90,91,90,91,-1]}),[G,m]=mk({col,ramp:[],brk:[],lamp:[]},ph);
  Object.assign(m,{x:0,y:0,z:-1.6,vx:0,vz:0,vy:0,air:false,ldr:null,vault:null,yaw:0,jl:0});
  for(let i=0;i<90;i++){Object.assign(m.in,{mx:0,mz:1,jump:air?(i<40&&m.y<h-.05&&i%14<3?1:0):i===4?1:0,crouch:0,sprint:0,fire:0,ads:0});m.yaw=0;G.move(m,1/60)}
  ok(`高さ ${h}m ${air?'とびながら':'その場で'} → ${want?'登れる':'登れない'}`,(Math.abs(m.y-h)<.06)===!!want,m.y.toFixed(2))}
}else{const T=process.env.TC||'../teccho',W=JSON.parse(fs.readFileSync(`${T}/${F}.json`)),ph=new Phys(W.col,W.ramp,F==='world'?HARB:W.cfg),[G,m]=mk(W,ph),C=ph.C,b=C.b,seen=new Map(),q=[],par=new Map();
  const key=(x,y,z)=>Math.round(x*2)+','+Math.round(y*3)+','+Math.round(z*2),add=(x,y,z,p)=>{const k=key(x,y,z);if(seen.has(k))return;seen.set(k,[x,y,z]);par.set(k,p);q.push(k)};
  for(const n of G.nav.N)if(n.ok)add(n.x,n.y,n.z,null);const base=seen.size;let vn=0;const hi=new Map();
  while(q.length&&seen.size<200000){const k=q.pop(),[x,y,z]=seen.get(k);if(y<-2)continue;for(let a=0;a<8;a++){const dx=Math.sin(a*Math.PI/4),dz=-Math.cos(a*Math.PI/4);const o={x:x+dx*.5,y,z:z+dz*.5};ph.push(o,.32,1.75);const g=ph.ground(o.x,o.z,y);if(Math.hypot(o.x-x,o.z-z)>.2)add(o.x,g,o.z,k);
    Object.assign(m,{x,y,z,air:false,jy:y,vault:null,yaw:-a*Math.PI/4});if(G.tryVault(m,0,1)&&m.vault){const v=m.vault;const kk=key(v.x1,v.y1,v.z1);if(!seen.has(kk)){vn++;hi.set(kk,v.y1)}add(v.x1,v.y1,v.z1,k)}}}
  const out=[...seen.entries()].filter(([,p])=>p[0]<b[0]-.6||p[0]>b[1]+.6||p[2]<b[2]-.6||p[2]>b[3]+.6);const sea=[...seen.values()].filter(p=>p[1]<-2).length;
  console.log(F,'歩いて行ける 点',base,'→ よじのぼりこみ',seen.size,'新しい 登り口',vn,'落ちる所',sea);ok('外へ 出られない',!out.length,out.slice(0,6).map(([k,p])=>{let c=k,t=[];for(let i=0;i<7&&c;i++){t.push(seen.get(c).map(v=>v.toFixed(1)).join('/'));c=par.get(c)}return t.join(' ← ')}).join('\n   ')+' 計'+out.length);
  // 登った先から 地面へ もどれるか（下へは 落ちるだけで よいので、まわりを 囲まれた くぼみだけ 見る）
  const tr=[];for(const [k,p] of seen){if(p[1]<-2||G.nav.node(...p))continue;tr.push(p)}console.log('  道の点が 近くに ない所',tr.length,tr.slice(0,4).map(p=>p.map(v=>v.toFixed(1)).join('/')).join(' '))}
console.log(ng?'だめ '+ng:'よし 全部');process.exitCode=ng?1:0;
