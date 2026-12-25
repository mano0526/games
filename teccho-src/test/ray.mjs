// 見通しの 速い 計算が、ぜんぶの箱を 調べた 答えと 同じか：node ray.mjs（1戦場 2万本）
import fs from 'fs';import {Phys} from '../web/phys.js';let ng=0;
for(const f of['world','dock','hall','yard','metro','quarry','slope']){const W=JSON.parse(fs.readFileSync(`/home/user/games/teccho/${f}.json`)),ph=new Phys(W.col,W.ramp,W.cfg&&W.cfg.map?W.cfg:null),b=ph.C.b,r=(a,c)=>a+Math.random()*(c-a);let bad=0,t0=0,t1=0;if(ph.tb)ph.tb.on=1;
 const P=[];for(let i=0;i<20000;i++){const x=r(b[0],b[1]),y=r(-1,7),z=r(b[2],b[3]),R=i%2?2:60;P.push([x,y,z,i%7?x+r(-R,R):x,y+r(-2,2),i%5?z+r(-R,R):z,i%3?1:0])}
 let q=performance.now();const A=P.map(p=>ph.ray(...p));t0=performance.now()-q;q=performance.now();const B=P.map(p=>{let t=1;const dx=p[3]-p[0],dy=p[4]-p[1],dz=p[5]-p[2],L=dx*dx+dz*dz;for(const b of ph.B)t=ph.ray1(b,p[0],p[1],p[2],dx,dy,dz,L,t,p[6]);return t});t1=performance.now()-q;A.forEach((a,i)=>{if(Math.abs(a-B[i])>1e-9)bad++});if(bad)ng++;console.log(bad?'×':'○',f,'ちがい',bad,`${t0|0}ms ぜんぶだと ${t1|0}ms`)}process.exit(ng?1:0)
