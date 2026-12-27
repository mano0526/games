import {T,U,Gfx,cl,lerp,damp} from './gfx.js';import {World} from './world.js';import {peopleInit,Person,CAST,EX} from './people.js';import * as PO from './pose.js';import {Rides} from './rides.js';import {Grass,Sea} from './nature.js';import {Game} from './game.js';
const Q=new URLSearchParams(location.search),TEST=Q.get('test')==='1';
const QL=[{tex:512,an:2,ao:0,cs:0,sc:.75,crowd:24,com:8,far:55},{tex:1024,an:4,ao:1,cs:1,sc:.85,crowd:44,com:12,far:80},{tex:1024,an:8,ao:1,cs:1,sc:1,crowd:64,com:16,far:100}];
const coarse=matchMedia('(pointer:coarse)').matches;let q0=1;try{const s=JSON.parse(localStorage.yuuen_set||'{}').q;q0=typeof s==='number'?s:+(localStorage.yuuen_aq??(coarse?0:2))}catch(e){}
const cv=document.getElementById('c');const G=new Gfx(cv,{...QL[Q.get('q')??q0]});const W=new World(G);const A=window.__y={G,W,U,T,ready:0,h:15.5,ql:+(Q.get('q')??q0)};
let rs=1;const fit=()=>{const d=TEST?1:devicePixelRatio||1,s=Math.min(d,1440/innerHeight)*rs;G.size(Math.round(innerWidth*s),Math.round(innerHeight*s));G.cam.aspect=innerWidth/innerHeight;G.re=1};
(async()=>{fit();const ld=k=>{const e=document.getElementById('ld');if(e)e.textContent=Math.round(k*100)+'%'};ld(0);await Promise.all([G.load('yuuen/',k=>ld(k*.9)),W.load('yuuen/'),peopleInit('yuuen/'),document.fonts?.load('20px D','しおあかり遊園').catch(()=>{}),document.fonts?.load('900 20px Z','あ').catch(()=>{})]);A.Person=Person;A.CAST=CAST;A.PO=PO;if(W.J.lit)await G.light(W.J.lit);ld(.95);A.R=new Rides(A);A.gr=new Grass(A);A.sea=new Sea(A);const g=new Game(A,TEST);await Promise.all([A.me.av.p.ready,...A.crowd.L.map(a=>a.p.ready),...A.com.P.map(a=>a.p.ready)]);G.time(A.h);addEventListener('resize',fit);
 A.view=(p,t,f=55)=>{A.free=[p,t,f];G.re=1;G.cam.position.set(...p);G.cam.up.set(0,1,0);G.cam.lookAt(...t);G.cam.fov=f};
 A.step=dt=>{g.tick(dt);if(A.free){const[p,t,f]=A.free;G.cam.position.set(...p);G.cam.up.set(0,1,0);G.cam.lookAt(...t);G.cam.fov=f}};A.frame=dt=>{A.step(dt);G.draw(dt)};
 g.title();document.getElementById('ld')?.remove();A.ready=1;
 // 本物の ループ：重ければ 細かさを 下げる
 if(!TEST||Q.get('live')==='1'){let l=performance.now(),n=0,s=0;const f=t=>{requestAnimationFrame(f);const r=(t-l)/1000;l=t;if(document.hidden)return;const dt=Math.min(.05,r);A.frame(dt);if(r<.5){s+=r;n++}if(s>2.5&&n>8){const a=s/n;A.fps=1/a;s=n=0;if(A.set.q==='auto'){if(a>1/42&&rs>.5){rs=Math.max(.5,rs*.86);fit()}else if(a>1/30&&rs<=.5&&A.ql>0){try{localStorage.yuuen_aq=A.ql-1}catch(e){}}else if(a<1/75&&rs<1&&!A.rsu){rs=Math.min(1,rs*1.08);A.rsu=1;setTimeout(()=>A.rsu=0,15000);fit()}}}};requestAnimationFrame(f)
  // 画面を 見ていない 間も、友だちとの 部屋は 進める
  let h=0;setInterval(()=>{const t=performance.now();if(document.hidden&&A.room?.on&&h){let r=Math.min(1.5,(t-h)/1000);while(r>0){A.step(Math.min(.05,r));r-=.05}}h=t},100)}
})().catch(e=>{console.error(e);document.body.dataset.err=e.message});
