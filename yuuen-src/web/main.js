import {T,U,Gfx,cl,lerp,damp} from './gfx.js';import {World} from './world.js';import {Rides} from './rides.js';import {Grass,Sea} from './nature.js';
const Q=new URLSearchParams(location.search),TEST=Q.get('test')==='1';
const QL=[{tex:512,an:2,ao:0,cs:0,sc:.75},{tex:1024,an:4,ao:1,cs:1,sc:.85},{tex:1024,an:8,ao:1,cs:1,sc:1}];
const cv=document.getElementById('c');const G=new Gfx(cv,QL[Q.get('q')??2]);const W=new World(G);const A=window.__y={G,W,U,T,ready:0,h:13};
const fit=()=>{const s=Math.min(1,1440/innerHeight/(TEST?1:devicePixelRatio||1))*(TEST?1:devicePixelRatio||1);G.size(Math.round(innerWidth*s),Math.round(innerHeight*s))};
(async()=>{fit();await Promise.all([G.load('yuuen/',k=>{const e=document.getElementById('ld');if(e)e.textContent=Math.round(k*100)+'%'}),W.load('yuuen/')]);if(W.J.lit)await G.light(W.J.lit);A.R=new Rides(A);A.gr=new Grass(A);A.sea=new Sea(A);G.time(A.h);document.getElementById('ld')?.remove();A.ready=1;
 A.view=(p,t,f=55)=>{G.cam.position.set(...p);G.cam.up.set(0,1,0);G.cam.lookAt(...t);G.cam.fov=f;G.re=1};
 A.step=(dt)=>{U.uT.value+=dt;A.R.tick(U.uT.value,dt);A.gr.tick()};A.frame=dt=>{A.step(dt);G.draw(dt)};
 if(!TEST){A.view([-30,1.7,6],[-72,20,0]);let l=performance.now();const f=t=>{const dt=Math.min(.05,(t-l)/1000);l=t;A.frame(dt);requestAnimationFrame(f)};requestAnimationFrame(f)}
})().catch(e=>{console.error(e);document.body.dataset.err=e.message});
