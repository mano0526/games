// 大きな卓を よけて 歩けるか（店員の道・客の道）。esbuild で まとめて node
import {TON,TB,SEATS,SEAT} from '../web/sim.js';import {route,clampPos,atSeat} from '../web/geo.js';
TON.on=1;let bad=0,n=0;const In=(x,z,m)=>Math.abs(x-TB[0])<1.02-m&&Math.abs(z-TB[1])<.62-m;
const P=[];for(const i of SEATS)P.push(atSeat(i,true));for(let i=0;i<40;i++)P.push(clampPos({x:-2.6+Math.random()*4.8,z:1.4+Math.random()*2.5}));P.push({x:.5,z:-.9},{x:-1.5,z:-1});
for(const a of P)for(const b of P){n++;let p=[a.x,a.z];for(const q of route(a,b)){for(let t=0;t<=1;t+=.05){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;if(In(x,z,.05)){bad++;if(bad<6)console.log('卓の中',a,b,x.toFixed(2),z.toFixed(2));t=2}}p=q}}
console.log('店員の道',n,'中を通る',bad);let b2=0;for(const i of SEATS){const S=SEAT(i);let p=[1.95,3.6];for(const L of[[...S.p,[S.x,S.z]],[[S.x,S.z],...S.q]]){p=L[0];for(const q of L.slice(1)){for(let t=0;t<=1;t+=.05){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;if(Math.abs(x-TB[0])<.42&&Math.abs(z-TB[1])<.66||i<12&&Math.abs(x-TB[0])<.92&&Math.abs(z-TB[1])<.5){b2++;console.log('客',i,x.toFixed(2),z.toFixed(2));break}}p=q}}}console.log('客の道 中を通る',b2);
