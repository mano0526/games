// 店の 中の 場所と 通り道（画面も 通信も 知らない）
import {SX,SEAT,HD,KB,TB,TBO,OKZ,TON as T} from './sim.js';
export {HD,KB};
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export const PASS=i=>[-2.10,-1.69,-1.475][i];              // 配膳台（つけ台の 左はし）の x。高さ 1.088・奥行き .02
// 大きな卓（あるとき T.on。sim.js の TON）：人が 通れない 四角と、よけて 通る 角
const TR=[TB[0]-1.02,TB[1]-.62,TB[0]+1.02,TB[1]+.62],TC=[[-2.38,1.60],[.24,1.60],[.24,3.36],[-2.38,3.36]];
// 奥の間（T.oku）：壁の 口 z OKZ±.52、部屋 x −6.1〜−3.3。2つの 卓は 奥の 壁まで ひとつづきと みなし、間の すきまだけ 通れる
const OK0=-3.30,DW=.52,TRO=TBO.map((q,i)=>[-9,i?q[1]-.62:-9,q[0]+1.02,i?9:q[1]+.62]),TCO=[[-3.70,OKZ]];
export const inOku=x=>x<-2.95;const RS=()=>[...(T.on?[TR]:[]),...(T.oku?TRO:[])];
const hit1=(a,b,TR)=>{let t0=0,t1=1;for(const [p,d,lo,hi]of[[a[0],b[0]-a[0],TR[0],TR[2]],[a[1],b[1]-a[1],TR[1],TR[3]]]){if(Math.abs(d)<1e-6){if(p<=lo||p>=hi)return false}else{let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}}return t1-t0>.02};const hits=(a,b)=>RS().some(r=>hit1(a,b,r));
const dst=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const via=(a,b)=>{const ok=inOku(a[0]),TC_=ok?TCO:TC;if(!(ok?T.oku:T.on&&a[1]>=1&&b[1]>=1)||!hits(a,b))return [];let B=[],m=1e9;for(const p of TC_){if(!hits(a,p)&&!hits(p,b)){const d=dst(a,p)+dst(p,b);if(d<m){m=d;B=[p]}}}if(B.length)return B;for(const p of TC_)for(const q of TC_)if(p!==q&&!hits(a,p)&&!hits(p,q)&&!hits(q,b)){const d=dst(a,p)+dst(p,q)+dst(q,b);if(d<m){m=d;B=[p,q]}}return B};
export const inHall=z=>z>.0;
export const standX=x=>cl(x,-2.35,1.72);
// 通れる所：厨房の 通路・左の すきま・客席
const push=(P,R)=>{if(P.x>R[0]&&P.x<R[2]&&P.z>R[1]&&P.z<R[3]){const d=[P.x-R[0],R[2]-P.x,P.z-R[1],R[3]-P.z],k=d.indexOf(Math.min(...d));if(k===0)P.x=R[0];else if(k===1)P.x=R[2];else if(k===2)P.z=R[1];else P.z=R[3]}return P};
export function clampPos(P){const K=P.z<-.45;if(T.oku&&P.x<-2.62&&P.z>.6){const dz=Math.abs(P.z-OKZ);if(P.x<OK0||(P.x<-2.95&&dz>DW+.1)){P.x=cl(P.x,-6.1,OK0);P.z=cl(P.z,.88,3.98);for(const r of TRO)push(P,r);return P}if(dz<=DW+.1){P.z=cl(P.z,OKZ-DW,OKZ+DW);return P}}if(P.x<-2.32){P.x=Math.max(P.x,-2.62);P.z=cl(P.z,-1.42-KB,2.6+HD);if(P.z>-.6&&P.z<.95)P.x=Math.min(P.x,-2.40)}else if(K){P.x=cl(P.x,-2.5,2.0);P.z=cl(P.z,-1.36-KB,-.84)}else if(P.z<1.2){P.x=-2.40}else{P.x=cl(P.x,-2.6,2.5);P.z=cl(P.z,1.45,2.75+HD)}if(T.on)push(P,TR);return P}
// a から b まで（厨房⇔客席は 左の すきまを 通る）
export function route(a,b){const A=[],Z=[];if(T.oku){const D=[[-2.5,OKZ],[-3.5,OKZ]],p=inOku(a.x)&&a.z>.6,q=inOku(b.x)&&b.z>.6;if(p!==q){if(p){A.push(D[1],D[0]);a={x:D[0][0],z:D[0][1]}}else{Z.push(D[0],D[1])}}else if(p){const O=via([a.x,a.z],[b.x,b.z]);return [...O,[b.x,b.z]]}}const E_=b;if(Z.length)b={x:Z[0][0],z:Z[0][1]};const L=[];if(inHall(a.z)!==inHall(b.z)&&!(a.x<-2.3&&b.x<-2.3)){const q=[[-2.47,-1.05],[-2.50,1.10]];L.push(...(inHall(b.z)?q:q.reverse()))}else if(inHall(b.z)&&b.z<1.2&&a.z>1.2)L.push([-2.50,1.10]);else if(inHall(a.z)&&a.z<1.2&&b.z>1.2)L.push([-2.50,1.10]);L.push([b.x,b.z]);const F=[...A,...L];if(Z.length)F.push(Z[1],[E_.x,E_.z]);if(!T.on&&!T.oku)return F;const O=[];let p=A.length?A[0]:[a.x,a.z];for(const q of F){O.push(...via(p,q),q);p=q}return O}
export const len=(a,L)=>{let d=0,x=a.x,z=a.z;for(const p of L){d+=Math.hypot(p[0]-x,p[1]-z);x=p[0];z=p[1]}return d};
// 席 i の 世話をする 立ち位置
export const atSeat=(i,hall)=>{const x=SX(i);if(i>15)return {x:TBO[0][0]+(i%2?.36:-.36),z:OKZ};if(i>11)return {x:TB[0]+(i%2?.27:-.36),z:i<14?1.62:3.32};return i>=8?{x:x+.31,z:2.12+HD}:hall?{x:cl(x+.31,-2.3,2.3),z:1.48}:{x:standX(x),z:-1.0}};
export const BEER=[-1.90,1.02,-.30],GYP=[1.50,.79,-1.93-KB],RICE=[2.68,1.08,-1.98-KB];                 // 生ビールの塔・焼き台・炊飯器
export const AT={beer:hall=>hall?{x:-2.44,z:-.10}:{x:-2.02,z:-1.0},gy:{x:1.50,z:-1.28-KB},rice:{x:1.95,z:-1.28-KB},pass:hall=>hall?{x:-2.44,z:.30}:{x:-1.75,z:-1.0},sink:{x:-1.60,z:-1.28-KB},boil:{x:-.72,z:-1.24-KB},board:x=>({x:standX(x),z:-1.0}),pot:i=>({x:[.22,.86][i],z:-1.28-KB})};

// ゆずりあい：厨房で 立っている人どうしが 重なったら、横へ すこし よける 速さ。L＝ほかの人 [{x,z}]、sg＝ちょうど 同じ所の時の 向き
export const SIDEW=.46;
export function yuzu(x,z,L,sg=1){if(z>-.45)return 0;let v=0;for(const q of L){const dx=x-q.x;if(q.z>-.45||Math.abs(q.z-z)>.36||Math.abs(dx)>=SIDEW)continue;v+=(Math.abs(dx)<.01?sg:Math.sign(dx))*(SIDEW-Math.abs(dx))*5}return cl(v,-1.2,1.2)}
