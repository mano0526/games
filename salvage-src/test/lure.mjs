// 同士討ちの 誘い：人を まん中の 大物の 向こうに 立たせ、オオグチ・カマド・モグリの 攻撃が 当たるかと いたみ。 node lure.mjs
import { Sim, KIND } from './src/sim.js'; import fs from 'fs'; const L=JSON.parse(fs.readFileSync(new URL('./layout.json',import.meta.url)));
for(const A of [1,11,7]){const o=[];for(const B of [1,2,3,4,7,8,11,12,14,15,17,0]){let hit=0,dmg=0,dead=0;for(let r=0;r<4;r++){const S=new Sim(L,{diff:4,human:[0,1,2,3],sd:r+1,wpn:[0,0,0,0]});S.step(1/60,[{mx:0,mz:0}]);S.phase='play';S.E.length=0;const g=S.goal;const a=S.spawn(A,g.x-5.5,g.z+3),b=S.spawn(B,g.x-2,g.z+3);const s=S.P[0];
for(let i=1;i<4;i++){S.P[i].p.x=g.x-14;S.P[i].p.z=g.z-9}
for(const e of [a,b]){e.p.y=S.W.ground(e.p.x,e.p.z,g.y+2);e.wet=0;e.lp=0}const bx=b.p.x,h0=b.hp,sh0=b.sh,m0=b.mine;let c=0;a.cd=0;a.p.x=g.x-6.3;
for(let i=0;i<60*9;i++){s.p.x=g.x+1.5;s.p.z=g.z+3;if(A===7)s.p.x=bx+1.6;if(A===11){s.p.x=bx;s.p.z=g.z+4}s.hp=100;s.inv=9;S.phase='play';S.over=null;S.wt=9;S.t0=0;if(!b.dead&&B!==11){b.p.x=bx;b.p.z=g.z+3;b.tg=S.P[3];b.rt=9;}a.tg=s;a.rt=9;S.step(1/60,[{mx:0,mz:0}]);S.E=S.E.filter(e=>e===a||e===b);for(const e of S.ev)if(e[0]==='clash')c++;S.ev.length=0;if(c||b.dead)break}
if(c||b.dead){hit++;dmg+=(h0-b.hp)/h0;if(b.dead)dead++}}o.push(`${KIND[B].n} ${hit}/4 ${(dmg/4*100).toFixed(0)}% 倒${dead}`)}console.log(KIND[A].n+'→ '+o.join('　'))}
