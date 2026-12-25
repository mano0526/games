// 店の 中の 場所と 通り道（画面も 通信も 知らない）
import {SX,SEAT,HD,KB} from './sim.js';
export {HD,KB};
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export const PASS=i=>[-2.10,-1.69,-1.475][i];              // 配膳台（つけ台の 左はし）の x。高さ 1.088・奥行き .02
export const inHall=z=>z>.0;
export const standX=x=>cl(x,-2.35,1.72);
// 通れる所：厨房の 通路・左の すきま・客席
export function clampPos(P){const K=P.z<-.45;if(P.x<-2.32){P.x=Math.max(P.x,-2.62);P.z=cl(P.z,-1.42-KB,2.6+HD);if(P.z>-.6&&P.z<.95)P.x=Math.min(P.x,-2.40)}else if(K){P.x=cl(P.x,-2.5,2.0);P.z=cl(P.z,-1.36-KB,-.84)}else if(P.z<1.2){P.x=-2.40}else{P.x=cl(P.x,-2.6,2.5);P.z=cl(P.z,1.45,2.75+HD)}return P}
// a から b まで（厨房⇔客席は 左の すきまを 通る）
export function route(a,b){const L=[];if(inHall(a.z)!==inHall(b.z)&&!(a.x<-2.3&&b.x<-2.3)){const q=[[-2.47,-1.05],[-2.50,1.10]];L.push(...(inHall(b.z)?q:q.reverse()))}else if(inHall(b.z)&&b.z<1.2&&a.z>1.2)L.push([-2.50,1.10]);else if(inHall(a.z)&&a.z<1.2&&b.z>1.2)L.push([-2.50,1.10]);L.push([b.x,b.z]);return L}
export const len=(a,L)=>{let d=0,x=a.x,z=a.z;for(const p of L){d+=Math.hypot(p[0]-x,p[1]-z);x=p[0];z=p[1]}return d};
// 席 i の 世話をする 立ち位置
export const atSeat=(i,hall)=>{const x=SX(i);return i>=8?{x:x+.31,z:2.12+HD}:hall?{x:cl(x+.31,-2.3,2.3),z:1.48}:{x:standX(x),z:-1.0}};
export const BEER=[-1.90,1.02,-.30],GYP=[1.50,.79,-1.93-KB],RICE=[2.68,1.08,-1.98-KB];                 // 生ビールの塔・焼き台・炊飯器
export const AT={beer:hall=>hall?{x:-2.44,z:-.10}:{x:-2.02,z:-1.0},gy:{x:1.50,z:-1.28-KB},rice:{x:1.95,z:-1.28-KB},pass:hall=>hall?{x:-2.44,z:.30}:{x:-1.75,z:-1.0},sink:{x:-1.60,z:-1.28-KB},boil:{x:-.72,z:-1.24-KB},board:x=>({x:standX(x),z:-1.0}),pot:i=>({x:[.22,.86][i],z:-1.28-KB})};
