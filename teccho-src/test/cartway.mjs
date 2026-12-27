// 荷車の 通り道さがし：荷車の はば（まわり R m）が 通れて 段のない 道を、両方の 出る場所の 間で 計算する。cartway.mjs 戦場 [R] → push.js の WAY に はる
import fs from 'fs';import {Phys,Nav} from '../web/phys.js';const n=process.argv[2]||'pier',R=+(process.argv[3]||.95),J=JSON.parse(fs.readFileSync((process.env.TC||'/home/user/games/teccho')+`/${n}.json`));const ph=new Phys(J.col,J.ramp,J.cfg&&J.cfg.map?J.cfg:null),nav=new Nav(ph),C=ph.C;
const M=(process.env.VIA||'').split(';').filter(Boolean).map(s=>s.split(',').map(Number));
const c=s=>[(s[0]+s[1])/2,(s[2]+s[3])/2,s[4]],A=c(C.sp[0][0]),B=c(C.sp[1][0]);
const clr=(x,z,y,r)=>{for(const b of ph.B){if(!b.on||b.hi<=y+.12||b.lo>=y+1.9)continue;const [u,w]=ph.loc(b,x,z),du=Math.max(0,Math.abs(u)-b.hx),dw=Math.max(0,Math.abs(w)-b.hz);if(du*du+dw*dw<r*r)return 0}return !ph.ramps(x,z).some(q=>Math.abs(q-y)>.12&&q<y+1.9)&&Math.abs(ph.ground(x,z,y+.1,.05,.1)-y)<.13};
const N=nav.N.filter(q=>q.ok&&!q.lad),W=new Map();for(const q of N)W.set(q.i,clr(q.x,q.z,q.y,R)?(clr(q.x,q.z,q.y,R+.5)?1:1.6):0);console.log('点',N.length,'荷車が 通れる',[...W.values()].filter(v=>v).length);
const near=(p)=>{let b=null,d=1e9;for(const q of N)if(W.get(q.i)&&Math.abs(q.y-p[2])<1.4){const e=Math.hypot(q.x-p[0],q.z-p[1]);if(e<d){d=e;b=q}}return b};
const go=(a,b)=>{const D=new Map([[a.i,0]]),F=new Map(),Q=[[0,a.i]],S=new Set;while(Q.length){Q.sort((x,y)=>y[0]-x[0]);const [d,i]=Q.pop();if(S.has(i))continue;S.add(i);if(i===b.i)break;for(const [j,l] of nav.N[i].e){if(!W.get(j)||Math.abs(nav.N[j].y-nav.N[i].y)>.2)continue;const e=d+l*W.get(j);if(e<(D.get(j)??1e9)){D.set(j,e);F.set(j,i);Q.push([e,j])}}}if(!S.has(b.i))return null;const P=[];for(let i=b.i;i!==undefined;i=F.get(i))P.push(nav.N[i]);return P.reverse()};
const pts=[A,...M,B].map(near);let P=[];for(let i=0;i<pts.length-1;i++){const q=go(pts[i],pts[i+1]);if(!q){console.log('× 道が ない',i);process.exit(1)}P.push(...(i?q.slice(1):q))}
// まっすぐに できる所を まとめる
const ok=(a,b)=>{const d=Math.hypot(a.x-b.x,a.z-b.z),k=Math.ceil(d/.2);for(let i=0;i<=k;i++){const t=i/k;if(!clr(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,a.y+(b.y-a.y)*t,R*.97))return 0}return 1};
const O=[P[0]];let i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!ok(P[i],P[j]))j--;O.push(P[j]);i=j}let L=0;for(let i=1;i<O.length;i++)L+=Math.hypot(O[i].x-O[i-1].x,O[i].z-O[i-1].z);console.log(n,'長さ',L.toFixed(1),JSON.stringify(O.map(q=>[q.x,+q.y.toFixed(2),q.z].map(v=>Math.round(v*100)/100))));
