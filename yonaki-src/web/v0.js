// 仮：店だけ見る
import {Gfx,T} from './gfx.js';
(async()=>{const g=new Gfx(document.getElementById('c'),+(new URLSearchParams(location.search).get('q')||2));window.__g=g;window.T=T;await g.load('yonaki/',()=>{});g.ex=2.2;g.look=(a,b,f=62)=>{g.cam.position.set(...a);g.cam.fov=f;g.cam.lookAt(...b)};g.shot=(n=12)=>{g.size(innerWidth,innerHeight);for(let i=0;i<n;i++)g.frame(1/30,{cut:i==0,mb:0})};window.__ready=1})().catch(e=>console.error(e.stack));
