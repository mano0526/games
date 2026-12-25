// 絵の試験：本物の作戦を 自動操縦で 進めて 撮る
import {T,V3,R,U,init} from './core.js';import {Post,Q,G} from './post.js';import {W} from './world.js';import {View} from './view.js';import {FX} from './fx.js';import {Sim} from './sim.js';import {STAGES} from './stages.js';import {Sky} from './sky.js';
window.V=(async()=>{const cv=document.querySelector('canvas');init(cv);return 0})().catch(e=>e).then(async()=>{await View.boot();View.size(innerWidth,innerHeight);const o={T,V3,R,U,Post,Q,G,W,View,FX,Sky,S:null,
 async st(i,ph=0,dif=1){const st=STAGES[i-1];await View.need(st);const S=o.S=new Sim({dif,env:W,stage:st,bossJ:View.boss?.j,ev(k,e){View.ev(k,e)}});W.g=W.g.bind(W);S.ev=(k,e)=>{o.log&&console.log(S.t.toFixed(1),k);if(View.S===S&&S.me)View.ev(k,e)};View.S=S;S.begin(ph);View.start(S,st);return S},
 // f(S) で 操作を返す。n コマ
 run(n,f,dt=1/60){const S=o.S;for(let i=0;i<n;i++){const c={p:0,r:0,y:0,t:0};f&&f(S,c,i);S.control(c,dt);S.step(dt);View.step(dt,dt)}},
 chase(S,c){const m=S.me,g=S.lock.t;if(!g)return;const d=g.p.clone().addScaledVector(g.v,.4).sub(m.p);const D=d.length();m.steer(d.normalize());c.p=m.i.p;c.r=m.i.r;c.y=m.i.y;c.t=D>700?1:-.3},
 shot(n=3){for(let i=0;i<n;i++)View.draw(.016)}};return o});
