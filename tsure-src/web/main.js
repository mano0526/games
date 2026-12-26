import {Gfx,T,gunz} from './gfx.js';import {World} from './sim.js';import {Play} from './play.js';import {Input} from './input.js';import {EX} from './face.js';
const Q=new URLSearchParams(location.search),TEST=Q.get('test');const cv=document.getElementById('c');
const g=new Gfx(cv,+(Q.get('q')??1)),inp=new Input(cv);
const J=JSON.parse(new TextDecoder().decode(await gunz('tsure/lv.json.gz')));J.L.forEach(l=>l.kit=J.kit);const L=J.L[0];
await g.load(L);const W=new World(L);g.size(innerWidth,innerHeight);
const at=(t,r,y)=>[Math.sin(t*Math.PI/180)*r,y,Math.cos(t*Math.PI/180)*r];
const t_=window.__t={g,W,L,T,at,EX,inp,async play(who,o={}){this.p?.free_();const p=this.p=new Play(g,W,{who,...o});await p.load();return p},
 // 画面を 描かずに 進める
 run(n,I){const p=this.p;for(let i=0;i<n;i++){p.step1(I||p.inputs(null));if(i>=n-40)p.view(1/60,null,1);else p.ev=[]}},
 draw(n=8){const p=this.p;for(let i=0;i<n;i++)p.draw(1/60)},
 look(p,q,fov=50){g.cam.position.set(...p);g.cam.up.set(0,1,0);g.cam.lookAt(...q);g.cam.fov=fov;g.cut=1;g.light(p[1])}};
window.__ready=1;
