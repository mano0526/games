// 大きな卓・奥の間を よけて 歩けるか（店員の道・客の道）と、立てる所が 物の中に ならないか。esbuild で まとめて node
import {TON,TB,TBO,SEATS,SEAT} from '../web/sim.js';import {route,clampPos,atSeat,inOku} from '../web/geo.js';
// 物：卓（いすは ふくまない）と 壁
const T1=[TB[0]-.38,TB[1]-.61,TB[0]+.38,TB[1]+.61],T2=TBO.map(q=>[q[0]-.38,q[1]-.61,q[0]+.38,q[1]+.61]),WL=[[-3.06,.6,-2.9,1.72],[-3.06,3.12,-2.9,4.4]];
const run=(tb,ok)=>{TON.on=tb;TON.oku=ok;const O=[...(tb?[T1]:[]),...(ok?T2:[]),...WL],In=(x,z,m)=>O.some(r=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m);let bad=0,n=0,m=0;const SS=SEATS.filter(i=>i<12||(i<16?tb:ok));
const P=[];for(const i of SS)P.push(atSeat(i,true));for(let i=0;i<60;i++)P.push(clampPos({x:(ok&&i%2?-6.3:-2.6)+Math.random()*(ok&&i%2?3.4:4.8),z:(ok&&i%2?.7:1.4)+Math.random()*(ok&&i%2?3.5:2.5)}));P.push({x:.5,z:-.9},{x:-1.5,z:-1},{x:-2.44,z:.3});
for(const p of P)if(In(p.x,p.z,0)){m++;console.log('立つ所が 物の中',p)}
for(const a of P)for(const b of P){n++;let p=[a.x,a.z];for(const q of route(a,b)){for(let t=0;t<=1;t+=.02){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;if(In(x,z,0)){bad++;if(bad<6)console.log('物の中',a,b,x.toFixed(2),z.toFixed(2));t=2}}p=q}if(Math.hypot(p[0]-b.x,p[1]-b.z)>.01)console.log('着かない',a,b,p)}
let b2=0;for(const i of SS){const S=SEAT(i);let p;for(const L of[[...S.p,[S.x,S.z]],[[S.x,S.z],...S.q]]){p=L[0];for(const q of L.slice(1)){for(let t=0;t<=1;t+=.02){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;if(In(x,z,.05)){b2++;console.log('客',i,x.toFixed(2),z.toFixed(2));break}}p=q}}}
// あるきまわる：小さく 動かし続けて、壁や 卓を 飛びこえないか
let j=0;const q={x:0,z:2};for(let i=0,a=0;i<60000;i++){if(i%40===0)a=Math.random()*6.283;const o={x:q.x,z:q.z};q.x+=Math.sin(a)*.06;q.z+=Math.cos(a)*.06;clampPos(q);if(Math.hypot(q.x-o.x,q.z-o.z)>.35&&j++<5)console.log('飛んだ',o,{...q});if(In(q.x,q.z,0)&&j++<5)console.log('入った',{...q})}
console.log(`卓${tb} 奥${ok}　店員の道 ${n}　中を通る ${bad}　立つ所 ${m}　客の道 ${b2}　飛び ${j}`)};
run(0,0);run(1,0);run(0,1);run(1,1);
