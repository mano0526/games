// 絵の試験だけの 入口：部屋・卓・札などを ならべて 1枚 撮る
import {Gfx,T} from '../web/gfx.js';import * as B from '../web/table.js';
const Q=new URLSearchParams(location.search),q=+(Q.get('q')||1),k=+(Q.get('k')||0),d=+(Q.get('d')||0),v=Q.get('v')||'seat';
(async()=>{await document.fonts?.ready;const G=new Gfx(c,q);G.base='/yofuda/';window.G=G;const R=await G.loadRoom(k);G.jobs=[];G.useRoom(R);G.tex('felt_d',{srgb:1});await Promise.all(G.jobs);G.dy.add(B.desk(G,d),B.lamp());const ch=new B.Chips(G,G.dy),cd=new B.Cards(G,G.dy);
const p=(x,z,n,o)=>Object.assign(ch.pile(new T.Vector3(x,B.TY,z),n),o);p(0,-.12,1870,{heap:1});p(.42,.36,3260);p(-.5,-.42,1450);p(.5,-.45,820);p(-.2,.28,150);
[48,44,40,36,33].forEach((x,i)=>{const g=cd.make(x);g.position.set(-.18+i*.088,B.TY+.0015+i*.0002,.50);g.rotation.y=(2-i)*.03});for(let i=0;i<5;i++){const g=cd.make();g.position.set(-.1+i*.03,B.TY+.001+i*.0006,-.55);g.rotation.y=.1*i}
if(Q.get('bowl')){const b=B.bowl(G);b.position.x=.0;b.position.z=-.05;G.dy.add(b);B.dice(b).forEach((o,i)=>{o.position.set(Math.cos(i*2.1)*.017,.0115,Math.sin(i*2.1)*.017);o.rotation.set(0,i,0)})}
await Promise.all(G.jobs);const V={seat:[[0,1.34,1.42],[0,.86,-.2],46],top:[[0,2.,.75],[0,.76,0],46],card:[[0,1.02,.80],[0,.76,.42],40],chip:[[.75,.93,.72],[.4,.78,.34],32],bowl:[[0,1.05,.35],[0,.79,-.05],36],wide:[[2.6,1.6,2.6],[-.4,.9,-.4],58],rail:[[.5,1.12,1.25],[.2,.76,.75],40],left:[[0,1.34,1.42],[-2.4,1.1,-.6],50],back:[[-1,1.5,-1.6],[1.4,1.,1.6],56]}[v];
G.size(innerWidth,innerHeight);G.cam.position.set(...V[0]);G.cam.lookAt(...V[1]);G.cam.fov=V[2];G.focus=new T.Vector3(...V[0]).distanceTo(new T.Vector3(...V[1]));G.cam.updateProjectionMatrix();G.fade=1;ch.update();for(let i=0;i<14;i++)G.draw(1/60);document.title='ok'})().catch(e=>{console.error(e.stack);document.title='ok'})
