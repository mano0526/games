// 村：配置・地面・草木・雨・落ち葉・灯り
import * as T from 'three';
import {TRK,mat,U,tex,Q,HEAD,path} from './gfx.js';
export function rngF(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hs=(x,y)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fb=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1)*.28+vn(x*4.3,y*4.3+3)*.17;
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const X0=-52,X1=52,Z0=-34,Z1=182,ST=.5,STAIR=116;
// 場所は2つ：0 村、1 竹の道（二の巻・百鬼の夜）。setMap で道と地形の式が切りかわる
export let MAP=0;export const setMap=i=>{const o=MAP;MAP=i;return o};
export const pathX=z=>MAP===2?(3.6*Math.sin(z*.052+2.2)+1.6*Math.sin(z*.023))*ss(-12,14,z)*(1-ss(92,110,z)):MAP?(4.6*Math.sin(z*.062+.5)+1.8*Math.sin(z*.027+2))*ss(-12,14,z)*(1-ss(92,110,z)):3.0*Math.sin(z*.047)*ss(-10,20,z)*(1-ss(92,112,z))+1.4*Math.sin(z*.021+1)*(1-ss(92,112,z));
export const ARENA=[{z:15,r:7},{z:47,r:9},{z:79,r:8},{z:104,r:8},{z:136,r:11}];
const arenaK=(x,z)=>{let k=0;for(const a of ARENA)k=Math.max(k,1-ss(a.r*.55,a.r*1.05,Math.hypot(x-pathX(a.z),z-a.z)));return k};
export const pathW=(x,z)=>Math.max(1-ss(1.5,2.9,Math.abs(x-pathX(z))+(fb(x*.7,z*.7)-.5)*1.4),arenaK(x,z)*.92);
// 竹の道：小川（z113）と、社をかこむ池。1 で水
const BRZ=113.2,strm=(x,z)=>1-ss(1.5,2.7,Math.abs(z-BRZ-.7*Math.sin(x*.16))),pond=(x,z)=>{const q=Math.hypot(x,z-136);return ss(12.4,14,q)*(1-ss(27,30,q))*ss(4.6,6.2,Math.abs(x))*ss(121,125,z)*(1-ss(160,163,z))};
export const waterK=(x,z)=>MAP===1?Math.max(strm(x,z)*ss(1.8,2.5,Math.abs(x)),pond(x,z)):0;
function groundB(x,z){const d=Math.abs(x-pathX(z)),p=pathW(x,z),aw=arenaK(x,z);let h=(fb(x*.13+3,z*.13)-.5)*.75*ss(2,9,d)*(1-aw*.9)+(fb(x*.9,z*.9)-.5)*.10*(1-p*.6)-p*.07;h+=ss(6.5,26,d)*(3.6+4.5*fb(x*.06+9,z*.06))*(1-ss(104,118,z)*.75)+ss(158,176,z)*6+ss(-14,-32,z)*4;
  const bk=1-ss(1.8,2.5,Math.abs(x)),s=strm(x,z);h+=(Math.min(h,.15)-h)*(1-ss(3,7,Math.abs(z-BRZ)));h+=(-.95-h)*s*(1-bk)+.34*bk*(1-ss(1.6,4,Math.abs(z-BRZ)));const w=pond(x,z);return h+(-.50-h)*w}
// 雪の峠：右は岩の壁、左は谷。道は 戦いのあいだごとに登る。z113 は深い谷で、板橋をわたる
const riseC=z=>1.9*ss(22,38,z)+2.2*ss(56,70,z)+1.7*ss(87,96,z),deckC=z=>riseC(z)-.02-.30*Math.max(0,1-((z-BRZ)/5)**2);
function groundC(x,z){const s=x-pathX(z),d=Math.abs(s),p=pathW(x,z),aw=arenaK(x,z),o=6.4*ss(112,122,z);let h=riseC(z)+(fb(x*.13+3,z*.13)-.5)*.75*ss(2,9,d)*(1-aw*.9)+(fb(x*.9,z*.9)-.5)*.10*(1-p*.6)-p*.07;
  const n=fb(x*.16,z*.13+5);h+=ss(6.6+o,14.5+o,s+(n-.5)*3)*(9+7*fb(3,z*.05))*(.75+.5*n)+ss(14+o,46,s)*7*n;const v=-s;h-=ss(6.8+o,21+o,v+(n-.5)*2.5)*(15+3*n);h+=ss(27,50,-x)*(23+12*fb(z*.045,7));
  h+=ss(158.5,166,z)*(13+5*fb(x*.09,2))+ss(-14,-32,z)*6;{const q=h-riseC(z),k=ss(1.2,3.2,Math.abs(q));if(k>0){const st=2.3+.9*fb(x*.05,z*.05),t=q/st+(fb(x*.22+4,z*.22)-.5)*1.5,f=t-Math.floor(t);const icy=z>157.5&&(Math.abs(x-8.6)<5||Math.abs(x+10.5)<3)?.15:1;h+=st*(ss(.30,.72,f)-f)*.85*k*icy+(fb(x*.8,z*.8)-.5)*1.1*k*icy}}const g=(1-ss(2.6,4.6,Math.abs(z-BRZ-.5*Math.sin(x*.3))));return h-g*(11+Math.max(0,h-riseC(z))*.8)}
export function groundH(x,z){if(MAP===2)return groundC(x,z);if(MAP)return groundB(x,z);const d=Math.abs(x-pathX(z)),p=pathW(x,z);let h=(fb(x*.13+3,z*.13)-.5)*.75*ss(2,9,d)*(1-arenaK(x,z)*.9)+(fb(x*.9,z*.9)-.5)*.10*(1-p*.6)-p*.07;
  h+=ss(15,46,d)*(6.5+5*fb(x*.05,z*.05));
  const up=d<2.45?Math.min(1,Math.max(0,(z-STAIR)/2.1)):ss(STAIR+1.2,STAIR+2.6,z);h+=1.26*up;
  h+=ss(158,176,z)*6+ss(-14,-32,z)*4;return h}
export function layout(){const r=rngF(77),I={},L=[],C=[],K=[];
  const put=(n,x,z,ry=0,s=1,dy=0)=>{(I[n]=I[n]||[]).push([x,groundH(x,z)+dy,z,ry,s])};
  const box=(x,z,hx,hz,ry)=>C.push({x,z,hx,hz,c:Math.cos(ry),s:Math.sin(ry)}),cir=(x,z,q)=>C.push({x,z,r:q});
  const occ=(x,z,m)=>{for(const c of C){if(c.r!==undefined){if(Math.hypot(x-c.x,z-c.z)<c.r+m)return 1}else{const a=x-c.x,b=z-c.z,u=a*c.c-b*c.s,v=a*c.s+b*c.c;if(Math.abs(u)<c.hx+m&&Math.abs(v)<c.hz+m)return 1}}return 0};
  if(MAP===2)return layoutC({r,I,L,C,K,put,box,cir,occ});if(MAP)return layoutB({r,I,L,C,K,put,box,cir,occ});
  const SZ={minkaA:[4.4,3.2,1],minkaB:[3.8,2.9,1],minkaC:[5,3.4,1],kura:[2.8,2.3,0],shed:[2.1,1.6,0]};
  const H=[['minkaA',14,1,10.2],['kura',21,-1,9.2],['shed',31,1,8],['minkaB',35,-1,10.6],['minkaC',55,1,12],['shed',49,-1,10.8],['minkaA',63,-1,10.2],['kura',69,1,8.8],['shed',80,-1,9.6],['minkaB',85,1,10.4],['minkaC',94,-1,11.6],['minkaA',104,1,12]];
  for(const [n,z,s,o] of H){const x=pathX(z)+s*o,ry=-s*Math.PI/2+(r()-.5)*.22,[hx,hz,eg]=SZ[n];put(n,x,z,ry);box(x,z,hx,hz,ry);if(eg){const f=hz+.6;box(x+Math.sin(ry)*f,z+Math.cos(ry)*f,hx-.4,.55,ry)}
    // 家のまわりの道具
    for(let i=0;i<3;i++){const a=(r()<.5?-1:1)*(hx+.55+r()*.4),b=(r()-.3)*hz,px=x+Math.cos(ry)*a+Math.sin(ry)*b,pz=z-Math.sin(ry)*a+Math.cos(ry)*b;if(r()<.75){put('barrel',px,pz,r()*6,.85+r()*.25);cir(px,pz,.36)}}
    const fx=x-s*(hz+3.0);if(Math.abs(fx-pathX(z))>3.4&&n!=='shed')for(const e of[-1,1]){const zz=z+e*(hx+1.7);const q=pathX(zz)+s*(o-hz-2.2);put(r()<.5?'fence':'bfence',q,zz,-s*Math.PI/2+(r()-.5)*.1);box(q,zz,1.55,.1,-s*Math.PI/2)}}
  put('torii',pathX(-3),-3,0,1);for(const s of[-1,1])cir(pathX(-3)+s*2.62,-3,.36);
  put('torii',0,112.5,0,1.12);for(const s of[-1,1])cir(s*2.94,112.5,.4);
  put('stepst',0,STAIR+.25,Math.PI,1,0);I.stepst[0][1]=groundH(0,STAIR-.6)-.03;
  for(const s of[-1,1])for(let i=0;i<7;i++){const x=s*(4.1+i*2.9),z=STAIR+1.5+Math.sin(i*2)*.12;(I.swall=I.swall||[]).push([x,groundH(x,STAIR-1)-.05,z,Math.PI,1.18])}for(const s of[-1,1])box(s*13,STAIR+1.75,10.4,.5,0);
  put('shrine',0,153,Math.PI,1);box(0,153,3.2,2.9,0);
  put('well',pathX(47)-5.6,50,.4);cir(pathX(47)-5.6,50,1.05);put('cart',pathX(41)+4.7,40.5,2.5);box(pathX(41)+4.7,40.5,.8,1.5,2.5);put('cart',pathX(88)-4.9,87,.5);box(pathX(88)-4.9,87,.8,1.5,.5);
  for(let i=0;i<3;i++){const x=pathX(3)+4.0+i*.5,z=3+i*.62;put('jizo',x,z,-1.5+r()*.3,.95+r()*.3);cir(x,z,.25)}
  for(const [z,s] of[[6,1],[9.5,1],[27,-1],[42,1],[72,-1],[100,-1],[121.5,1],[121.5,-1],[126,1],[126,-1],[131,-1],[131,1]]){const x=pathX(z)+s*(z>118?9:4.2);put('nobori',x,z,(r()-.5)*.8,1);cir(x,z,.1)}
  // 灯り：g=何番目の戦いのあとに灯るか（-1 は最初から）
  const lamp=(n,x,z,ry,g)=>{L.push({n,x,y:groundH(x,z),z,ry,g});cir(x,z,n==='toro'?.42:.16)};
  lamp('lampost',pathX(1)-3.0,1,0,-1);lamp('lampost',pathX(10)+3.5,9.5,Math.PI,-1);lamp('lampost',pathX(19)-6.2,17.5,0,0);lamp('lampost',pathX(24)+3.6,24.5,Math.PI,0);lamp('lampost',pathX(33)-3.4,33,0,0);lamp('lampost',pathX(41)-6.5,42.5,0,-1);lamp('lampost',pathX(47)+7.4,47,Math.PI,1);lamp('lampost',pathX(55)-6.6,55,0,1);lamp('lampost',pathX(64)+3.5,64,Math.PI,1);lamp('lampost',pathX(73)-4.0,73.5,0,-1);lamp('lampost',pathX(81)+6.4,82,Math.PI,2);lamp('lampost',pathX(91)+3.6,91.5,Math.PI,2);lamp('lampost',pathX(99)-6.4,101,0,-1);lamp('lampost',7.4,107,Math.PI,3);
  for(const z of[110,114.6])for(const s of[-1,1])lamp('toro',s*3.9,z,0,3);for(const z of[123,129,143,148])for(const s of[-1,1])lamp('toro',s*(z<130?4.6:z>145?4:9.5),z,0,z===123?-1:4);
  // もみじ
  for(const [z,o,n,s] of[[4,6.6,'mapleA',1],[8.5,-6.2,'mapleB',1.05],[27,6.4,'mapleB',1.1],[29,-6.8,'mapleA',1.1],[42,-11.5,'mapleA',1.2],[58,-6.4,'mapleB',1.1],[74,5.4,'mapleB',1.15],[73,-9.6,'mapleA',1.1],[97,5.8,'mapleA',1.0],[110,-8.5,'mapleA',1.2],[110,9,'mapleB',1.3],[122,-12,'mapleB',1.3],[146,-11.5,'mapleA',1.4],[128,14.5,'mapleA',1.3]]){const x=pathX(z)+o;if(occ(x,z,.4))continue;put(n,x,z,r()*6.28,s);cir(x,z,.34*s);K.push([x,z,s])}
  put('mapleBig',9.8,140,.6,1.05);cir(9.8,140,.75);K.push([9.8,140,2]);
  // 竹やぶ（入口）と杉の森
  const sc=(n,cnt,f,tr=9)=>{for(let i=0,t=0;i<cnt&&t<cnt*tr;t++){const x=X0+4+r()*(X1-X0-8),z=Z0+3+r()*(Z1-Z0-6);const q=f(x,z,Math.abs(x-pathX(z)));if(!q||r()>q)continue;const nm=Array.isArray(n)?n[r()*n.length|0]:n;put(nm,x,z,r()*6.28,.8+r()*.5);i++;if(/bam/.test(nm))cir(x,z,.8);if(/cedar/.test(nm))cir(x,z,.42);if(/rockA/.test(nm))cir(x,z,.7);if(/rockB/.test(nm))cir(x,z,.55)}};
  sc(['bambooA','bambooB'],95,(x,z,d)=>z<38&&d>5.2&&d<24&&!occ(x,z,1.7)?(z<8?1:.45)*(d<13?1:.6):0,60);
  sc(['cedarA','cedarB'],250,(x,z,d)=>{if(d<(z>118?14:12.5)||(z<30&&d<20)||occ(x,z,1.5))return 0;return .4+.6*(d>18)},30);
  sc(['mapleA','mapleB'],16,(x,z,d)=>d>12&&d<24&&z>30&&!occ(x,z,2)?1:0,40);
  sc(['rockA','rockB'],60,(x,z,d)=>d>4.6&&d<26&&!occ(x,z,.8)&&pathW(x,z)<.05?.6:0);sc('rockC',150,(x,z,d)=>d>2.6&&d<20&&!occ(x,z,.3)&&pathW(x,z)<.35?1:0);sc('log',12,(x,z,d)=>d>8&&d<24&&!occ(x,z,1.6)?1:0);
  sc(['shrubA','shrubB'],330,(x,z,d)=>d>3.6&&d<26&&!occ(x,z,.55)&&pathW(x,z)<.08?(d<11?1:.5):0);
  for(const c of C.slice(0,40))if(c.hx>1.8&&c.hz>1)for(let i=0;i<7;i++){const a=(r()<.5?-1:1)*(c.hx+.35),b=(r()*2-1)*c.hz;const x=c.x+c.c*a+c.s*b,z=c.z-c.s*a+c.c*b;if(pathW(x,z)<.3)put(r()<.5?'fern':'shrubB',x,z,r()*6,.7+r()*.4)}
  sc('fern',420,(x,z,d)=>d>3.4&&d<28&&!occ(x,z,.2)&&pathW(x,z)<.1?.8:0);
  sc('susuki',300,(x,z,d)=>d>3.0&&d<15&&z>24&&!occ(x,z,.4)&&pathW(x,z)<.12&&fb(x*.12+9,z*.12)>.48?1:0,40);
  // 敷石：道のまん中に、半分うまった平石
  for(let z=-12;z<111;z+=.62){const ak=arenaK(pathX(z),z);for(let k=-1;k<=1;k++){if(r()<.20+ak*.5+(k?.15:0))continue;const x=pathX(z)+k*.86+(r()-.5)*.26,zz=z+(r()-.5)*.2;put(['slabA','slabB','slabC'][r()*3|0],x,zz,r()*6.28,.78+r()*.35,-.055-r()*.03)}}
  for(let z=119;z<149;z+=.74)for(let k=-1;k<=1;k++){if(r()<.08)continue;put(['slabA','slabB','slabC'][r()*3|0],k*.95+(r()-.5)*.16,z+(r()-.5)*.14,r()*6.28,.9+r()*.25,-.05-r()*.02)}
  sc('pebble',900,(x,z,d)=>d<6&&!occ(x,z,0)?.8:0);
  // 寄り道の地蔵：道からそれた、空いている所に置く（乱数は使わない＝ほかの物の場所は変わらない）
  const J=[];for(const [z0,s0] of[[26,1],[62,1],[70,-1],[94,-1],[122,1]]){let ok=0;for(let i=0;i<40&&!ok;i++){const z=z0+(i>>2)*.8*(i&1?-1:1),s=i&2?-s0:s0,o=z>118?7.4:6.1,x=pathX(z)+s*o;if(occ(x,z,.75)||occ(x-s*1.6,z,.5))continue;ok=1;put('jizo',x,z,-s*Math.PI/2,1.35);cir(x,z,.3);J.push({x,z,s})}if(!ok)console.warn('地蔵の場所なし',z0)}
  for(const n of['shrubA','shrubB','fern','susuki','rockC'])if(I[n])I[n]=I[n].filter(p=>!J.some(j=>Math.hypot(p[0]-j.x+j.s*.7,p[2]-j.z)<1.25));
  return{I,L,C,K,J}}
// 竹の道：竹やぶ・並び鳥居・小川の橋・池にうかぶ社
function layoutB({r,I,L,C,K,put,box,cir,occ}){const wet=(x,z)=>waterK(x,z)>.02||pond(x,z)>.02||strm(x,z)>.02;
  const dirY=z=>Math.atan2(pathX(z+.5)-pathX(z-.5),1);
  const gate=(z,s)=>{const x=pathX(z),y=dirY(z);put('torii',x,z,y,s);for(const e of[-1,1])cir(x+Math.cos(y)*e*2.62*s,z-Math.sin(y)*e*2.62*s,.34*s)};
  gate(-3,1);for(let i=0;i<8;i++)gate(57.5+i*1.75,.80);gate(108,1.02);
  const house=(n,z,s,o,hx,hz)=>{const x=pathX(z)+s*o,ry=-s*Math.PI/2+.15;put(n,x,z,ry);box(x,z,hx,hz,ry)};house('minkaC',84,1,13,5,3.4);house('shed',30,-1,9.2,2.1,1.6);house('shed',74,-1,11,2.1,1.6);
  put('cart',pathX(80)-7.2,78,.5);box(pathX(80)-7.2,78,.8,1.5,.5);
  put('shrine',0,153,Math.PI,1);box(0,153,3.2,2.9,0);
  for(const [x,z] of[[-5.4,44.5],[6.6,50.5],[-6.8,51]]){put('rockA',pathX(z)+x,z,r()*6,1.3+r()*.5);cir(pathX(z)+x,z,1)}
  for(let i=0;i<5;i++){const z=3+i*.62,x=pathX(z)+3.7+(i%2)*.5;put('jizo',x,z,-1.5+r()*.3,.95+r()*.3);cir(x,z,.25)}
  for(const [z,s] of[[42,1],[98,-1],[98,1],[119.6,1],[119.6,-1]]){const x=pathX(z)+s*(z>118?3.4:5.2);put('nobori',x,z,(r()-.5)*.8,1);cir(x,z,.1)}
  const lamp=(n,x,z,ry,g)=>{L.push({n,x,y:groundH(x,z),z,ry,g});cir(x,z,n==='toro'?.42:.16)};
  for(const [z,s,g] of[[1.5,-1,-1],[10,1,-1],[17,-1,0],[25,1,0],[33,-1,0],[42,-1,-1],[49,1,1],[73,1,-1],[79,-1,2],[84.5,1,2],[92,-1,2]])lamp('toro',pathX(z)+s*(z>70&&z<90?5.6:3.6),z,s>0?Math.PI:0,g);
  for(const [z,s,g] of[[55.8,1,1],[71.6,-1,1],[100,-1,-1],[106,1,3]])lamp('lampost',pathX(z)+s*4.0,z,s>0?Math.PI:0,g);
  for(const [x,z,g] of[[-3.0,109.6,3],[3.0,109.6,3],[-3.1,117.4,3],[3.1,117.4,3],[-4.6,124,-1],[4.6,124,-1],[-10.6,131,4],[10.6,131,4],[-10.2,142,4],[10.2,142,4],[-4,148,4],[4,148,4]])lamp('toro',x,z,0,g);
  for(const [x,z,n,s] of[[-7.4,20,'mapleA',1.05],[8.4,47,'mapleB',1.1],[-9.4,82,'mapleA',1.2],[7.4,95,'mapleB',1.0],[-7.2,120.5,'mapleB',1.2]]){const X=pathX(z)+x;if(occ(X,z,.4))continue;put(n,X,z,r()*6.28,s);cir(X,z,.34*s);K.push([X,z,s])}
  put('mapleBig',-9.6,146,2.4,1.05);cir(-9.6,146,.75);K.push([-9.6,146,2]);
  // 池の中の石
  for(const [x,z,s] of[[-16.5,131,1.5],[17,139,1.8],[15.4,128,1.1],[-18.5,143,1.3],[19,133,1.0]]){put('rockA',x,z,r()*6,s,-.12);cir(x,z,s*.7)}
  for(let i=0;i<9;i++){const x=(i%2?1:-1)*(3.2+r()*9);put(r()<.5?'rockA':'rockB',x,BRZ+(r()-.5)*2.6,r()*6,.5+r()*.6,-.1)}
  const sc=(n,cnt,f,tr=9)=>{for(let i=0,t=0;i<cnt&&t<cnt*tr;t++){const x=X0+4+r()*(X1-X0-8),z=Z0+3+r()*(Z1-Z0-6);const q=f(x,z,Math.abs(x-pathX(z)));if(!q||r()>q||wet(x,z))continue;const nm=Array.isArray(n)?n[r()*n.length|0]:n;put(nm,x,z,r()*6.28,/bam/.test(nm)?.85+r()*.6:.8+r()*.5);i++;if(/bam/.test(nm))cir(x,z,.45);if(/cedar/.test(nm))cir(x,z,.42);if(/rockA/.test(nm))cir(x,z,.7);if(/rockB/.test(nm))cir(x,z,.55)}};
  sc(['bambooA','bambooB'],560,(x,z,d)=>d>4.3&&d<27&&arenaK(x,z)<.02&&!(z>116&&Math.hypot(x,z-136)<(Math.abs(x)<7?99:30)&&z<166)&&!occ(x,z,.75)?(d<12?1:.55):0,40);
  sc(['cedarA','cedarB'],110,(x,z,d)=>d>(z>116?22:20)&&!occ(x,z,1.5)?1:0,30);
  sc(['rockA','rockB'],50,(x,z,d)=>d>4.2&&d<22&&!occ(x,z,.8)&&pathW(x,z)<.05?.6:0);sc('rockC',150,(x,z,d)=>d>2.6&&d<18&&!occ(x,z,.3)&&pathW(x,z)<.35?1:0);sc('log',12,(x,z,d)=>d>6&&d<20&&!occ(x,z,1.2)?1:0);
  sc(['shrubA','shrubB'],190,(x,z,d)=>d>3.4&&d<20&&!occ(x,z,.4)&&pathW(x,z)<.08?(d<9?1:.4):0);
  for(let i=0,t=0;i<130&&t<4000;t++){const a=r()*6.283,q=(r()<.45?13.6:27.6)+(r()-.5)*1.6,x=Math.cos(a)*q,z=136+Math.sin(a)*q;if(Math.abs(x)<5||waterK(x,z)>.45||occ(x,z,.2)||z>166||z<116)continue;put(r()<.62?'susuki':r()<.5?'shrubA':'fern',x,z,r()*6.28,.8+r()*.55);i++}
  sc('fern',620,(x,z,d)=>d>3.0&&d<20&&!occ(x,z,.1)&&pathW(x,z)<.1?.9:0);
  sc('susuki',210,(x,z,d)=>z>86&&d>2.8&&d<17&&!occ(x,z,.3)&&pathW(x,z)<.12&&fb(x*.12+9,z*.12)>.44?1:0,40);
  for(let z=-12;z<149;z+=.62){if(Math.abs(z-BRZ)<3.4)continue;const ak=arenaK(pathX(z),z);for(let k=-1;k<=1;k++){if(r()<.26+ak*.5+(k?.22:0))continue;const x=pathX(z)+k*.80+(r()-.5)*.3,zz=z+(r()-.5)*.2;put(['slabA','slabB','slabC'][r()*3|0],x,zz,r()*6.28,.74+r()*.35,-.055-r()*.03)}}
  sc('pebble',700,(x,z,d)=>d<6&&!occ(x,z,0)?.8:0);
  const J=[];for(const [z0,s0] of[[27,1],[53,-1],[74,1],[95,1],[121,1]]){let ok=0;for(let i=0;i<60&&!ok;i++){const z=z0+(i>>2)*.7*(i&1?-1:1),s=i&2?-s0:s0,o=z>118?6.6:5.9,x=pathX(z)+s*o;if(wet(x,z)||occ(x,z,.45)||occ(x-s*1.4,z,.35))continue;ok=1;put('jizo',x,z,-s*Math.PI/2,1.35);cir(x,z,.3);J.push({x,z,s})}if(!ok)console.warn('地蔵の場所なし',z0)}
  for(const n of['shrubA','shrubB','fern','susuki','rockC'])if(I[n])I[n]=I[n].filter(p=>!J.some(j=>Math.hypot(p[0]-j.x+j.s*.7,p[2]-j.z)<1.25));
  return{I,L,C,K,J}}
// 雪の峠
function layoutC({r,I,L,C,K,put,box,cir,occ}){const slope=(x,z)=>Math.hypot(groundH(x+.6,z)-groundH(x-.6,z),groundH(x,z+.6)-groundH(x,z-.6))/1.2,gap=z=>Math.abs(z-BRZ)<5.4;
  put('torii',pathX(-3),-3,0,1);for(const s of[-1,1])cir(pathX(-3)+s*2.62,-3,.36);put('torii',0,106.2,0,1.05);for(const s of[-1,1])cir(s*2.76,106.2,.36);put('torii',0,121,0,.95);for(const s of[-1,1])cir(s*2.5,121,.34);
  const hut=(n,z,o,hx,hz)=>{const x=pathX(z)+o,ry=-Math.PI/2;put(n,x,z,ry);box(x,z,hx,hz,ry)};hut('shed',27.5,7.0,2.1,1.6);hut('shed',72.5,7.2,2.1,1.6);
  put('shrine',0,152.5,Math.PI,1);box(0,152.5,3.2,2.9,0);
  // 道ばたの 石仏の列（寄り道の地蔵とは別の、小さいもの）
  for(const [z0,n] of[[33,7],[60,9],[90,6]])for(let i=0;i<n;i++){const z=z0+i*.62,x=pathX(z)+4.3+(r()-.5)*.25;put('jizo',x,z,-Math.PI/2+(r()-.5)*.3,.72+r()*.3);cir(x,z,.2)}
  const lamp=(n,x,z,ry,g)=>{L.push({n,x,y:groundH(x,z),z,ry,g});cir(x,z,n==='toro'?.42:.16)};
  for(const [z,s,g] of[[1.5,1,-1],[10.5,-1,-1],[18.5,1,0],[29,-1,0],[41,1,0],[52,-1,1],[57.5,1,1],[69,1,-1],[86.5,1,2],[96,-1,2]])lamp('toro',pathX(z)+s*3.7,z,s>0?Math.PI:0,g);
  for(const [z,s,g] of[[24,1,0],[46,1,-1],[63.5,-1,1],[79,1,2],[100,1,-1]])lamp('lampost',pathX(z)+s*(z===46||z===79?6.2:3.7),z,s>0?Math.PI:0,g);
  for(const [x,z,g] of[[-3,108,3],[3,108,3],[-3.1,119,3],[3.1,119,3],[-8.8,130,-1],[8.8,130,4],[-9.4,143,4],[9.4,143,4],[-3.8,147.6,4],[3.8,147.6,4]])lamp('toro',x,z,0,g);
  for(const [z,s] of[[6,-1],[43,-1],[75,-1],[98,1],[124,1],[124,-1]]){const x=pathX(z)+s*(z>118?5.4:5.0);put('nobori',x,z,(r()-.5)*.8,1);cir(x,z,.1)}
  for(const [x,z,n,s] of[[-5.8,21,'mapleA',.9],[6.2,51,'mapleB',1.0],[-6,87,'mapleB',.95],[-9.6,136,'mapleA',1.15]]){const X=pathX(z)+x;if(occ(X,z,.4))continue;put(n,X,z,r()*6.28,s,-.1);cir(X,z,.34*s);K.push([X,z,s])}
  put('cart',pathX(82)-6.2,82,1.1);box(pathX(82)-6.2,82,.8,1.5,1.1);
  const sc=(n,cnt,f,dy=0,k=1,tr=30)=>{for(let i=0,t=0;i<cnt&&t<cnt*tr;t++){const x=X0+3+r()*(X1-X0-6),z=Z0+3+r()*(Z1-Z0-6);const s=x-pathX(z),q=f(x,z,Math.abs(s),s);if(!q||r()>q||gap(z)&&Math.abs(s)<9)continue;const nm=Array.isArray(n)?n[r()*n.length|0]:n;put(nm,x,z,r()*6.28,(.8+r()*.5)*k,dy);i++;if(/cedar/.test(nm))cir(x,z,.42);if(/rockA/.test(nm)&&Math.abs(s)<12)cir(x,z,.7*k);if(/rockB/.test(nm)&&Math.abs(s)<12)cir(x,z,.55*k)}};
  // 壁と谷の岩：急な所ほど 岩が出る
  sc(['rockA','rockB'],230,(x,z,d,s)=>d>7.6&&!occ(x,z,1)&&z<148&&slope(x,z)<.8&&slope(x,z)>.2?1:0,-.55,1.7);
  sc(['rockA','rockB'],46,(x,z,d)=>d>4.6&&d<8.5&&!occ(x,z,.8)&&pathW(x,z)<.05?.6:0,-.1);
  sc(['cedarA','cedarB'],235,(x,z,d,s)=>(s>13||s<-13)&&!occ(x,z,1.6)&&slope(x,z)<1.5&&!(z>150&&Math.abs(x)<17)?1:0,-.3);
  sc('rockC',170,(x,z,d)=>d>2.6&&d<9&&!occ(x,z,.3)&&pathW(x,z)<.35?1:0);sc('susuki',170,(x,z,d)=>d>3&&d<8.4&&!occ(x,z,.35)&&pathW(x,z)<.12?1:0);sc(['shrubA','shrubB'],90,(x,z,d)=>d>3.6&&d<9&&!occ(x,z,.5)&&pathW(x,z)<.08?.8:0);sc('log',7,(x,z,d)=>d>4.6&&d<7&&!occ(x,z,1.2)?1:0);
  for(let z=-12;z<147;z+=.62){if(gap(z))continue;const ak=arenaK(pathX(z),z);for(let k=-1;k<=1;k++){if(r()<.30+ak*.5+(k?.2:0))continue;const x=pathX(z)+k*.82+(r()-.5)*.28,zz=z+(r()-.5)*.2;put(['slabA','slabB','slabC'][r()*3|0],x,zz,r()*6.28,.76+r()*.35,-.05-r()*.03)}}
  sc('pebble',420,(x,z,d)=>d<6&&!occ(x,z,0)?.8:0);
  const J=[];for(const [z0,s0] of[[21,-1],[38,1],[66,1],[92,-1],[127,-1]]){let ok=0;for(let i=0;i<60&&!ok;i++){const z=z0+(i>>2)*.7*(i&1?-1:1),s=i&2?-s0:s0,o=z>118?7.0:5.4,x=pathX(z)+s*o;if(gap(z)||occ(x,z,.4)||occ(x-s*1.4,z,.35))continue;ok=1;put('jizo',x,z,-s*Math.PI/2,1.35);cir(x,z,.3);J.push({x,z,s})}if(!ok)console.warn('地蔵の場所なし',z0)}
  for(const n of['shrubA','shrubB','susuki','rockC'])if(I[n])I[n]=I[n].filter(p=>!J.some(j=>Math.hypot(p[0]-j.x+j.s*.7,p[2]-j.z)<1.25));
  return{I,L,C,K,J}}
// ---------- 素材 ----------
export function materials(){const W=0x8d8478,m={};
  m.wood=mat({tex:'wood',s:.55,wear:0xa39a8b,wk:.55,moss:.85,vary:.5,ns:1.1});m.beam=mat({tex:'beam',s:.6,wear:0x8a7660,wk:.7,moss:.6,vary:.4});m.endgrain=mat({tex:'beam',s:2.2,wear:0x9a8568,wk:.6,moss:.3,tint:0xd8c8b0});
  m.verm=mat({tex:'beam',s:.6,tint:0xffffff,wear:0x5a4636,wk:1,moss:.5,vary:.3,map:tex('plaster_d.webp',1),color:0xc4301a,rough:.95});
  m.thatch=mat({tex:'thatch',s:.42,moss:1,vary:.35,ns:1.3,wet:.65});m.thatchend=mat({tex:'thatch',s:.6,moss:.4,vary:.5,double:1,wet:.55});m.plaster=mat({tex:'wall',s:.30,moss:.35,wear:0x7d6c55,wk:.5,vary:.3,wet:.6});
  m.paper=mat({tex:'plaster',s:.8,tint:0xd8cdb4,double:1,vary:.2,wet:.2,ns:.3});m.paperlit=mat({tex:'plaster',s:.8,tint:0xffe2b0,double:1,vary:.1,wet:.1,ns:.3,emissive:0xff9a45,ei:.75});
  m.stone=mat({tex:'stone',s:.85,tint:0xeadfcb,wear:0xa8a598,wk:.6,moss:1.3,vary:.5,ns:2.6,wet:.52});m.tile=mat({tex:'stone',s:1.3,tint:0x6d7480,wear:0x8d9094,wk:.5,moss:.75,vary:.35,ns:.6});m.dark=mat({color:0x050403,wet:0});
  m.bamboo=mat({tex:'beam',s:.4,tint:0xffffff,map:tex('plaster_d.webp',1),color:0x7d8a45,ns:.35,rough:.6,vary:.6,moss:.25});m.rope=mat({tex:'rope',s:4,vary:.2});m.iron=mat({tex:'metal',s:1,tint:0x4a4744,metal:.8,rough:1.3});m.metal=m.iron;m.bark=mat({tex:'bark',s:.75,moss:1.05,vary:.25,ns:1.4});m.redcloth=mat({tex:'fabric',s:4,tint:0x8a1a12,double:1});
  m.banner=mat({tex:'banner',double:1,sway:1,vary:.12,wet:.7});m.lantern=mat({tex:'plaster',s:2,tint:0xffd9a0,emissive:0xff8a30,ei:0,ns:.3,vary:0,wet:.1,lantern:1});m.flame=new T.MeshBasicMaterial({color:0x000000});
  m.leaf=mat({map:tex('leaf_d.webp',1,false),nmap:tex('leaf_n.webp',0,false),leaf:1,double:1,vary:.35,trans:1});m.blade=mat({color:0x6d7034,leaf:0,double:1,vary:.5,sway:0});m.blade=mat({map:tex('leaf_d.webp',1,false),leaf:1,double:1,vary:.5,tint:0xe8d8a0});m.stalk=mat({color:0x9a8452,double:1});return m}
function arr(names,suf,size,srgb,R){const cv=document.createElement('canvas');cv.width=cv.height=size;const c=cv.getContext('2d',{willReadFrequently:true});const d=new Uint8Array(size*size*4*names.length);const t=new T.DataArrayTexture(d,size,size,names.length);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;
  return Promise.all(names.map((n,i)=>new Promise(ok=>{const im=new Image();im.onload=()=>{c.save();c.translate(0,size);c.scale(1,-1);c.drawImage(im,0,0,size,size);c.restore();d.set(c.getImageData(0,0,size,size).data,i*size*size*4);ok()};im.onerror=ok;im.src=path(n+suf,2)}))).then(()=>{t.needsUpdate=true;return t})}
export async function groundMat(size){const L=['mud','gravel','litter','moss'];const [D,N,R]=await Promise.all([arr(L,'_d.webp',size,true),arr(L,'_n.webp',size),arr(L,'_r.webp',size)]);
  const m=new T.MeshStandardMaterial({roughness:1,metalness:0});m.userData.u={gD:{value:D},gN:{value:N},gR:{value:R},uPom:{value:8}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 sp;varying vec4 vS;varying vec3 vW,vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=sp;vW=position;vWN=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      precision highp sampler2DArray;uniform sampler2DArray gD,gN,gR;uniform sampler2D uNoise,uTrk;uniform float uT,uWet,uRain,uSSR,uPom,uSnow;uniform sampler2D uPrev;uniform highp sampler2D uPrevD;uniform mat4 uPrevVP,uPrevInvP;varying vec4 vS;varying vec3 vW,vWN;
      vec3 gHR,gNm;float water;
      const vec4 SC=vec4(.36,.55,.50,.62);
      // くり返しを消す：場所ごとにずらした2枚をまぜる
      void smp(float l,vec2 uv,vec2 dx,vec2 dy,out vec3 d,out vec3 n,out vec3 r){float k=texture2D(uNoise,uv*.045).r*8.;float i=floor(k),f=fract(k);vec2 o1=sin(vec2(3.,7.)*i),o2=sin(vec2(3.,7.)*(i+1.));f=smoothstep(.25,.75,f);
        d=mix(textureGrad(gD,vec3(uv+o1,l),dx,dy).rgb,textureGrad(gD,vec3(uv+o2,l),dx,dy).rgb,f);n=mix(textureGrad(gN,vec3(uv+o1,l),dx,dy).rgb,textureGrad(gN,vec3(uv+o2,l),dx,dy).rgb,f)*2.-1.;r=mix(textureGrad(gR,vec3(uv+o1,l),dx,dy).rgb,textureGrad(gR,vec3(uv+o2,l),dx,dy).rgb,f);}
      vec2 ring(vec2 p,float sc,float t){p*=sc;vec2 c=floor(p),n=vec2(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 q=c+vec2(x,y);vec3 h=fract(sin(vec3(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3)),dot(q,vec2(419.2,371.9))))*43758.5);float a=fract(t+h.z);vec2 d=p-q-.25-.5*h.xy;float l=length(d);float w=l-a*1.15;n+=d/max(l,.02)*sin(w*34.)*smoothstep(.13,.0,abs(w))*(1.-a)*(1.-a);}return n;}
      vec4 ssr(vec3 P,vec3 R,float j){float t=.12;vec3 q;for(int i=0;i<36;i++){if(float(i)>=uSSR)break;float st=.12+t*.20;t+=st*(i==0?j:1.);q=P+R*t;vec4 h=uPrevVP*vec4(q,1.);if(h.w<=0.)break;vec3 n=h.xyz/h.w*.5+.5;if(n.x<0.||n.x>1.||n.y<0.||n.y>1.)break;float d=texture2D(uPrevD,n.xy).r;vec4 a=uPrevInvP*vec4(n.xy*2.-1.,d*2.-1.,1.);float z=-a.z/a.w,df=h.w-z;if(df>0.&&df<st*1.6+.12&&d<1.){float t0=t-st;for(int k=0;k<4;k++){float tm=(t0+t)*.5;h=uPrevVP*vec4(P+R*tm,1.);n=h.xyz/h.w*.5+.5;a=uPrevInvP*vec4(n.xy*2.-1.,texture2D(uPrevD,n.xy).r*2.-1.,1.);if(h.w>-a.z/a.w)t=tm;else t0=tm;}
          vec2 e=smoothstep(vec2(0.),vec2(.12),n.xy)*smoothstep(vec2(0.),vec2(.06),1.-n.xy);return vec4(min(texture2D(uPrev,n.xy).rgb,vec3(14.)),e.x*e.y);}}return vec4(0.);}`)
    .replace('#include <map_fragment>',`{
      vec2 p=vW.xz;float stp=1.-smoothstep(.50,.72,vWN.y);if(vWN.y<.66)p=abs(vWN.x)>abs(vWN.z)?vW.zy:vW.xy;vec3 V=normalize(cameraPosition-vW);vec4 nz=texture2D(uNoise,p*.037),nf=texture2D(uNoise,p*.29+.3),nq=texture2D(uNoise,p*1.7);float dist=length(cameraPosition-vW);
      vec4 w;w.x=vS.x*(.55+.6*nz.g);w.y=vS.x*smoothstep(.40,.62,nz.b+nf.r*.25-.10)*1.1;w.z=vS.z*(.45+.9*nf.g)+smoothstep(.52,.7,nz.r+nf.b*.2)*.35;w.w=vS.w*(.35+.9*nz.a+.4*nf.b)*(1.-vS.x*.75);
      w=mix(w,vec4(0.,1.,0.,.12),stp);vec2 dx=dFdx(p),dy=dFdy(p);if(vWN.y<.66){float m=length(fwidth(vW))*.8;dx=vec2(m,0.);dy=vec2(0.,m);}
      if(uPom>0.&&dist<9.&&stp<.1){float l=w.y>w.x&&w.y>w.z&&w.y>w.w?1.:w.z>w.x&&w.z>w.w?2.:w.w>w.x?3.:0.;float sc=l<.5?SC.x:l<1.5?SC.y:l<2.5?SC.z:SC.w;vec2 st=-V.xz/max(V.y,.22)*.045*smoothstep(9.,5.,dist)/uPom;float H=1.,h=0.;vec2 q=p;for(int i=0;i<14;i++){if(float(i)>=uPom)break;h=textureGrad(gR,vec3(q*sc,l),dx*sc,dy*sc).b;if(h>H)break;q+=st;H-=1./uPom;}p=q;}
      vec3 D=vec3(0.),Nn=vec3(0.),R=vec3(0.);float S=0.;vec3 a,b,c;
      #define LY(i,W) if(W>.03){smp(float(i),p*SC[i],dx*SC[i],dy*SC[i],a,b,c);float k=pow(W*(.18+c.b),3.);D+=a*k;Nn+=b*k;R+=c*k;S+=k;}
      LY(0,w.x) LY(1,w.y) LY(2,w.z) LY(3,w.w)
      if(S<1e-5){smp(2.,p*SC.z,dx*SC.z,dy*SC.z,D,Nn,R);S=1.;}
      D/=S;Nn/=S;R/=S;gHR=R;
      D*=.72+.55*nz.r+.25*(nf.a-.5);
      if(stp>0.){float l=dot(D,vec3(.3,.5,.2));vec2 wp=vec2(p.x+.6*nf.r,p.y+.25*p.x+.5*nz.g);float bd=texture2D(uNoise,wp*vec2(.035,.42)).r,cr=texture2D(uNoise,wp*vec2(.9,.22)).g,fi=texture2D(uNoise,p*1.1).b;float ck=smoothstep(.0,.07,abs(cr-.5))*smoothstep(.0,.05,abs(bd-.47));D=mix(D,mix(vec3(l),D,.35)*vec3(.86,.88,.94)*(.62+.5*bd)*(.72+.5*fi)*mix(.45,1.,ck),stp);Nn.xy+=stp*vec2(cr-.5,bd-.5)*1.6;}
      // 水たまり：低い所に、凸凹に沿ってたまる
      float lv=vS.y+(nz.a-.5)*.9+(nf.g-.5)*.30;water=smoothstep(.02,.16,lv*uWet-(R.b-.45)*.34-.05);
      float damp=clamp(uWet*(.72+.3*nf.b)+water,0.,1.);D*=mix(1.,.46,damp*R.g);D=mix(D,D*vec3(.50,.46,.40),water*.75);float deep=smoothstep(1.5,2.8,vS.y)*water;D=mix(D,vec3(.010,.017,.022),deep*.92);
      float sn=0.;vec2 sg=vec2(0.);if(uSnow>0.){// 雪：道は踏まれて うすい。足あとは へこむ
        vec2 tu=vW.xz/${TRK.toFixed(1)};float e=.9/2048.,k0=texture2D(uTrk,tu).r;sg=vec2(texture2D(uTrk,tu+vec2(e,0.)).r-texture2D(uTrk,tu-vec2(e,0.)).r,texture2D(uTrk,tu+vec2(0.,e)).r-texture2D(uTrk,tu-vec2(0.,e)).r);
        sn=smoothstep(.20,.62,1.30-vS.x*.38+(nz.g-.5)*1.1+(nf.r-.5)*.55-R.b*.45)*uSnow;sn*=1.-.62*k0;sn*=1.-smoothstep(0.,.75,stp+(nq.g-.5)*.5+(nf.g-.5)*.35);sn=max(sn,stp*.16*uSnow*nq.a);
        vec3 sc=vec3(.76,.81,.89)*(.88+.18*nf.a+.10*(nq.r-.5));sc*=1.-vec3(.46,.40,.32)*k0;D=mix(D,sc,sn);water*=1.-sn;damp*=1.-sn;Nn.xy=mix(Nn.xy,(texture2D(uNoise,p*.9).rg-.5)*.55+(texture2D(uNoise,p*.23).rg-.5)*.5,sn*.85);}
      diffuseColor.rgb=D;gHR.g=mix(R.g,mix(.32,.55,R.b),damp*.62);gHR.g=mix(gHR.g,.035,water);gHR.g=mix(gHR.g,.9,sn);
      vec2 rp=(ring(vW.xz,1.6,uT*1.15)+ring(vW.xz+3.7,2.7,uT*1.5+.4)*.7)*uRain*smoothstep(22.,8.,dist);
      vec2 wv=(texture2D(uNoise,vW.xz*.20+uT*.012).rg-.5)*.035;
      vec2 nn=mix(Nn.xy*1.15,wv+rp*.16,water);nn+=rp*.05*(1.-water)*damp*step(.6,R.b);nn+=vec2(sg.x,-sg.y)*1.7*sn;
      gNm=normalize(vWN+vec3(nn.x,0.,-nn.y));if(stp>0.){vec3 tw=normalize(cross(vec3(0.,1.,0.),vWN)+vec3(1e-4,0.,0.));gNm=normalize(mix(gNm,normalize(vWN+tw*nn.x*.8+vec3(0.,nn.y*.8,0.)),stp));}
      gHR.r=mix(R.r,1.,water)*vS.a*0.+mix(R.r,1.,water);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gHR.g;')
    .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gNm,0.)).xyz);')
    .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=gHR.r;reflectedLight.indirectSpecular*=mix(gHR.r,1.,water);
      if(uSSR>0.&&gHR.g<.42){vec3 V=normalize(vW-cameraPosition);vec3 rn=normalize(mix(vec3(0.,1.,0.),gNm,mix(.35,1.,water)));vec3 r=reflect(V,rn);if(r.y>.0){float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec4 h=ssr(vW+rn*.02,r,.75+j*.3);float F=.02+.98*pow(1.-max(dot(-V,rn),0.),mix(5.,3.2,smoothstep(1.5,2.8,vS.y)));float k=h.a*smoothstep(.42,.08,gHR.g);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,h.rgb*F,k);}}`)};
  return m}
// ---------- 組み立て ----------
export class World{
  constructor(scene,env,q,cam,mi=0,sh=null){const o=setMap(mi);this.mi=mi;this.sh=sh;this.sc=new T.Group();scene.add(this.sc);this.q=q;this.cam=cam;this.lay=layout();this.kuAt();this.tameAt();this.C=this.lay.C;this.m=sh?sh.m:materials();this.env=env;this.cells=[];this.bam=[];this.fal=[];this.stp=[];this.build();if(mi)this.bridge();if(mi===2)this.ice();setMap(o)}
  use(){setMap(this.mi);U.uTrk.value=this.trk.texture;this.clr=1;this.sc.visible=true}
  // 小川の橋：土の土手に 板をわたす
  bridge(){const g=(w,h,d,x,y,z,m,rx=0,rz=0)=>{const b=new T.BoxGeometry(w,h,d),n=b.attributes.position.count;b.setAttribute('col',new T.BufferAttribute(new Float32Array(n*4).map((v,i)=>[1,.45,.5,0][i%4]),4));const e=new T.Mesh(b,m);e.position.set(x,y,z);e.rotation.set(rx,0,rz);e.castShadow=e.receiveShadow=true;this.sc.add(e)};const r=rngF(3),dk=this.mi===2?deckC:z=>groundH(0,z);if(this.mi===2){for(let i=0;i<23;i++){const z=BRZ-4.95+i*.45;g(4.2+r()*.2,.08,.40,(r()-.5)*.08,dk(z)-.04,z,this.m.wood,-Math.atan2(dk(z+.2)-dk(z-.2),.4),(r()-.5)*.014)}for(const s of[-1,1]){for(const e of[-1,1])g(.24,2.0,.24,s*2.18,dk(BRZ+e*5)+.62,BRZ+e*5,this.m.beam,0,s*.05);const n=12;for(let i=0;i<n;i++){const a=BRZ-5+i*10/n,b=a+10/n,L=10/n+.05;for(const [h,w] of[[.52,.045],[1.12,.06]]){const q=z=>dk(z)+h+.34*((z-BRZ)/5)**2,t=Math.atan2(q(b)-q(a),10/n);g(w,w,L,s*2.14,(q(a)+q(b))/2,(a+b)/2,this.m.rope,-t)}if(i)g(.03,1.12,.03,s*2.14,dk(a)+.52,a,this.m.rope)}g(.16,.18,10.4,s*1.7,dk(BRZ)-.20,BRZ,this.m.beam)}return}
    for(let i=0;i<17;i++){const z=BRZ-3.5+i*.44,y=groundH(0,z),t=Math.atan2(groundH(0,z+.2)-groundH(0,z-.2),.4);g(4.3+r()*.16,.075,.40,(r()-.5)*.08,y+.015,z,this.m.wood,-t,(r()-.5)*.012)}
    for(const s of[-1,1]){for(let i=0;i<5;i++){const z=BRZ-3.3+i*1.65;g(.13,1.45,.13,s*2.12,groundH(0,z)+.30,z,this.m.beam)}for(let i=0;i<4;i++){const a=BRZ-3.3+i*1.65,y0=groundH(0,a),y1=groundH(0,a+1.65),t=Math.atan2(y1-y0,1.65);for(const h of[.55,.95])g(.075,.10,1.74,s*2.12,(y0+y1)/2+h,a+.825,this.m.beam,-t)}g(.22,.26,6.8,s*1.95,groundH(0,BRZ)-.22,BRZ,this.m.beam)}}
  // 句を詠む所：道ばたの 腰かけ丸太。まわりの やぶは どける
  kuAt(){const L=this.lay,mi=this.mi;let best=null;for(let i=0;i<120&&!best;i++){const z=61.5+(i>>1)*.35*((i>>1)&1?-1:1),s=(mi===2?-1:1)*(i&1?-1:1),x=pathX(z)+s*(mi===2?5.0:4.6);if(z<57||z>69||L.J.some(j=>Math.hypot(j.x-x,j.z-z)<3)||L.L.some(l=>Math.hypot(l.x-x,l.z-z)<1.6)||Math.abs(groundH(x+.7,z)-groundH(x-.7,z))>.5)continue;if(L.C.some(c=>{const a=x-c.x,b=z-c.z;if(c.r!==undefined)return Math.hypot(a,b)<c.r+1.1;return Math.abs(a*c.c-b*c.s)<c.hx+1.3&&Math.abs(a*c.s+b*c.c)<c.hz+1.3}))continue;best={x,z,s}}
    if(!best){console.warn('句の場所なし',mi);best={x:pathX(62)+4.2,z:62,s:1}}L.KU=best;for(const n in L.I)if(/shrub|susuki|fern|rock|bamboo|pebble|log|slab/.test(n))L.I[n]=L.I[n].filter(p=>Math.hypot(p[0]-best.x,p[2]-best.z)>(/bamboo/.test(n)?2.4:1.35));(L.I.log=L.I.log||[]).push([best.x,groundH(best.x,best.z)-.02,best.z,Math.PI/2+.12,.62])}
  // 竹を斬る：形を ななめの面で 上下に切り分ける（1種類1回だけ計算）。面は y=H+K*x
  split(n){const o=(this.env._sp=this.env._sp||{});if(o[n])return o[n];const g=this.env[n],H=1.08,K=.75,A=g.attributes,nm=Object.keys(A),ix=g.index,out=[0,1].map(()=>({d:Object.fromEntries(nm.map(k=>[k,[]])),gr:[]}));const cp=[];
    const side=v=>v.position[1]-H-K*v.position[0],get=i=>{const v={};for(const k of nm){const a=A[k],q=[];for(let j=0;j<a.itemSize;j++)q.push(a.getComponent(i,j));v[k]=q}return v},mix=(a,b,t)=>{const v={};for(const k of nm)v[k]=a[k].map((x,j)=>x+(b[k][j]-x)*t);return v};
    for(const G of g.groups.length?g.groups:[{start:0,count:ix?ix.count:A.position.count,materialIndex:0}]){const st=out.map(o=>o.d.position.length/3);for(let t=G.start;t<G.start+G.count;t+=3){const T3=[0,1,2].map(j=>get(ix?ix.getX(t+j):t+j)),s=T3.map(side);for(const u of[0,1]){const sg=u?1:-1,P=[];for(let j=0;j<3;j++){const a=T3[j],b=T3[(j+1)%3],sa=s[j]*sg,sb=s[(j+1)%3]*sg;if(sa>=0)P.push(a);if(sa>=0!==sb>=0){const m=mix(a,b,sa/(sa-sb));P.push(m);if(!u)cp.push(m.position)}}
          for(let j=1;j+1<P.length;j++)for(const v of[P[0],P[j],P[j+1]])for(const k of nm)out[u].d[k].push(...v[k])}}out.forEach((o,u)=>{const e=o.d.position.length/3;if(e>st[u])o.gr.push([st[u],e-st[u],G.materialIndex])})}
    const r=out.map(o_=>{const q=new T.BufferGeometry();for(const k of nm)q.setAttribute(k,new T.Float32BufferAttribute(o_.d[k],A[k].itemSize));for(const x of o_.gr)q.addGroup(...x);q.userData=g.userData;return q});// 切り口：近い点どうしを ひとかたまり（1株に 幹が何本かある時も それぞれに ふた）
    const cl=[];for(const p of cp){let q=cl.find(q=>Math.hypot(q[0][0]-p[0],q[0][2]-p[2])<.16);if(!q)cl.push(q=[]);q.push(p)}const cs=cl.filter(q=>q.length>5).map(q=>{const a=[0,2].map(j=>(Math.min(...q.map(p=>p[j]))+Math.max(...q.map(p=>p[j])))/2);return[a[0],a[1],(Math.max(...q.map(p=>p[2]))-Math.min(...q.map(p=>p[2])))/2*.97]});const c=new T.CircleGeometry(1,14);c.rotateX(-Math.PI/2);{const p=c.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getX(i)*K)}c.computeVertexNormals();return o[n]={lo:r[0],hi:r[1],cap:c,cs,H,K}}
  bamNear(p,yaw,r,arc,max){const o=[];for(const b of this.bam){if(b.cut)continue;const x=b.p[0]-p.x,z=b.p[2]-p.z,d=Math.hypot(x,z);if(d<r&&Math.abs(Math.atan2(Math.sin(Math.atan2(x,z)-yaw),Math.cos(Math.atan2(x,z)-yaw)))<arc+(d<.7?.6:0))o.push([d,b])}return o.sort((a,b)=>a[0]-b[0]).slice(0,max).map(x=>x[1])}
  bamCut(b,dir){const s=this.split(b.n),[x,y,z,ry,k]=b.p;b.cut=1;const Z=new T.Matrix4().makeScale(0,0,0);for(const im of b.im)if(im){im.setMatrixAt(b.i,Z);im.instanceMatrix.needsUpdate=true}
    const cm=this.capM=this.capM||new T.MeshStandardMaterial({color:0x8f8a5c,roughness:.7,side:T.DoubleSide}),mk=(g,up)=>{const G=new T.Group(),m=new T.Mesh(g,this.mats(g));m.castShadow=m.receiveShadow=true;G.add(m);for(const q of s.cs){const c=new T.Mesh(s.cap,cm);c.position.set(q[0],s.H+s.K*q[0]+(up?-.002:.002),q[1]);c.scale.setScalar(q[2]);c.receiveShadow=true;G.add(c)}G.scale.setScalar(k);this.sc.add(G);return G};
    const lo=mk(s.lo,0);lo.position.set(x,y,z);lo.rotation.y=ry;this.stp.push(lo);const G=mk(s.hi,1);G.children.forEach(c=>c.position.y-=s.H);const f={G,b,x,z,y0:y+s.H*k,a:.03,v:.35,t:0,dir,ax:new T.Vector3(dir.z,0,-dir.x),q:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),land:0};this.fal.push(f);this.bamPose(f);while(this.fal.length>12)this.sc.remove(this.fal.shift().G);while(this.stp.length>60)this.sc.remove(this.stp.shift());return f}
  bamPose(f){const s=Math.min(1,f.t/.16),d=.10*s+.55*Math.sin(f.a),x=f.x+f.dir.x*d,z=f.z+f.dir.z*d,g=this.height(x,z)+.07,u=Math.min(1,f.a/1.45);f.G.position.set(x,(f.y0-.13*s)*(1-u*u)+g*u*u-(f.sk||0),z);f.G.quaternion.setFromAxisAngle(f.ax,f.a).multiply(f.q)}
  // 倒れる：重さで だんだん速く。地面で小さくはねて、しばらくして沈む。落ちた瞬間に on(f)
  bamStep(dt,on){for(let i=this.fal.length-1;i>=0;i--){const f=this.fal[i];f.t+=dt;if(f.t>9){this.sc.remove(f.G);this.fal.splice(i,1);continue}if(f.t>7)f.sk=(f.sk||0)+dt*.25;if(f.land<3){const L=4,gx=f.x+f.dir.x*L,gz=f.z+f.dir.z*L,lim=1.50-Math.max(-.3,Math.min(.5,(this.height(gx,gz)-this.height(f.x,f.z))/L));f.v+=(1.2+6.2*Math.sin(f.a))*dt;f.a+=f.v*dt;if(f.a>=lim){f.a=lim;if(!f.land)on(f);f.v*=-.16;f.land++}}this.bamPose(f)}}
  // 試練「竹たおし」：近くの竹を 戦いの場の中へ 植えかえる。bamHome で もとの場所へ
  bamPut(b,p){b.p=p;b.cut=0;const D=new T.Object3D();D.position.set(p[0],p[1],p[2]);D.rotation.set(0,p[3],0);D.scale.setScalar(p[4]);D.updateMatrix();for(const im of b.im)if(im){im.setMatrixAt(b.i,D.matrix);im.instanceMatrix.needsUpdate=true;if(im.boundingSphere&&!im.userData.wd){im.userData.wd=1;im.boundingSphere.radius+=14}}}
  bamHome(){for(const b of this.bam)if(b.p0){this.bamPut(b,b.p0);b.p0=null}}
  // 試し斬り：道ばたに 竹を五株 扇に植える（立つ所 TM.x,z、向き TM.y、まん中から順の TM.P）
  tameAt(){const L=this.lay;let k=null;const Z=[];for(const [m,w] of[[31.5,3.5],[91.5,4]])for(let d=0;d<=w;d+=.25)Z.push(m+d,m-d);const bm=[...(L.I.bambooA||[]),...(L.I.bambooB||[])],isB=c=>c.r!==undefined&&c.r<.8&&bm.some(p=>Math.hypot(p[0]-c.x,p[2]-c.z)<.3);
    for(const z of Z){for(const s of[1,-1]){const x=pathX(z)+s*2.7,mx=x+s*1.7;if(this.mi===2&&Math.abs(groundH(x+s*2.3,z)-groundH(x,z))>.7||L.KU&&Math.hypot(L.KU.x-mx,L.KU.z-z)<4||L.J.some(j=>Math.hypot(j.x-mx,j.z-z)<2.9)||L.L.some(l=>Math.hypot(l.x-mx,l.z-z)<2.1)||L.C.some(c=>{const a=mx-c.x,b=z-c.z;if(c.r!==undefined)return Math.hypot(a,b)<c.r+1.9&&!isB(c);return Math.abs(a*c.c-b*c.s)<c.hx+1.9&&Math.abs(a*c.s+b*c.c)<c.hz+1.9}))continue;k={x,z,s};break}if(k)break}
    if(!k){console.warn('試し斬りの場所なし',this.mi);return}k.y=k.s*Math.PI/2;for(let i=L.C.length;i--;)if(isB(L.C[i])&&Math.hypot(L.C[i].x-k.x-k.s*1.5,L.C[i].z-k.z)<3.6)L.C.splice(i,1);for(const n in L.I)if(/shrub|susuki|fern|rock|bamboo|log/.test(n))L.I[n]=L.I[n].filter(p=>Math.hypot(p[0]-k.x-k.s*1.5,p[2]-k.z)>(/bamboo/.test(n)?3.6:2.7));
    k.P=[0,-1,1,-2,2].map((q,i)=>{const a=k.y+q*.42,x=k.x+Math.sin(a)*2.3,z=k.z+Math.cos(a)*2.3,p=[x,groundH(x,z)-.03,z,i*1.3,.74+.03*(i%3)];(L.I.bamboo1=L.I.bamboo1||[]).push(p);return p});L.TM=k}
  // 一本立ちの竹：株の形から 幹を一本と、その近くの葉だけを 抜き出す
  one(g){const P=g.attributes.position,ix=g.index,N=ix?ix.count:P.count,at=t=>ix?ix.getX(t):t,id=new Map(),par=[],key=[];const fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};
    for(let t=0;t<N;t++){const i=at(t),k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*2000)).join();let q=id.get(k);if(q===undefined){q=par.length;par.push(q);id.set(k,q)}key.push(q);if(t%3)par[fd(q)]=fd(key[t-t%3])}
    const C=new Map();for(let t=0;t<N;t++){const r=fd(key[t]),i=at(t),x=P.getX(i),y=P.getY(i),z=P.getZ(i);let c=C.get(r);if(!c)C.set(r,c={r,lo:9,hi:-9,n:0,x:0,y:0,z:0,p:[]});c.lo=Math.min(c.lo,y);c.hi=Math.max(c.hi,y);c.n++;c.x+=x;c.y+=y;c.z+=z;c.p.push([y,x,z])}
    const S=[...C.values()].filter(c=>c.lo<.4).sort((a,b)=>(b.hi-b.lo)-(a.hi-a.lo))[0],ax=y=>{let b=S.p[0];for(const p of S.p)if(Math.abs(p[0]-y)<Math.abs(b[0]-y))b=p;return b},a0=ax(0);const ok=new Set([S.r]);for(const c of C.values()){if(c.r===S.r)continue;const x=c.x/c.n,y=c.y/c.n,z=c.z/c.n,a=ax(y);if(Math.hypot(a[1]-x,a[2]-z)<(c.lo<1?.12:.75))ok.add(c.r)}
    const nm=Object.keys(g.attributes),d=Object.fromEntries(nm.map(k=>[k,[]])),o=new T.BufferGeometry(),gr=g.groups.length?g.groups:[{start:0,count:N,materialIndex:0}];let n=0;for(const G of gr){const st=n;for(let t=G.start;t<G.start+G.count;t++){if(!ok.has(fd(key[t])))continue;const i=at(t);for(const k of nm){const A=g.attributes[k];for(let j=0;j<A.itemSize;j++)d[k].push(A.getComponent(i,j)-(k==='position'?j===0?a0[1]:j===2?a0[2]:0:0))}n++}if(n>st)o.addGroup(st,n-st,G.materialIndex)}
    for(const k of nm)o.setAttribute(k,new T.Float32BufferAttribute(d[k],g.attributes[k].itemSize));o.userData=g.userData;return o}
  bamGrove(A){const cx=pathX(A.z),r=rngF(77),P=[];for(let i=0;i<400&&P.length<8;i++){const a=r()*6.283,q=4.7+r()*(A.r-6.2),x=cx+Math.cos(a)*q,z=A.z+Math.sin(a)*q;if(P.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.1)||this.C.some(c=>Math.hypot(c.x-x,c.z-z)<(c.r??Math.hypot(c.hx,c.hz))+.8)||z<A.z-A.r+2.6&&Math.abs(x-cx)<3.4)continue;P.push([x,z])}
    const L=this.bam.map(b=>[Math.hypot(b.p[0]-cx,b.p[2]-A.z),b]).filter(q=>q[0]>A.r+3).sort((a,b)=>a[0]-b[0]);P.forEach(([x,z],i)=>{const b=L[i]&&L[i][1];if(!b)return;b.p0=b.p;this.bamPut(b,[x,groundH(x,z)-.03,z,b.p[3],b.p[4]*.86])})}
  bamReset(){for(const f of this.fal)this.sc.remove(f.G);for(const s of this.stp)this.sc.remove(s);this.fal=[];this.stp=[];const D=new T.Object3D();for(const b of this.bam)if(b.cut){b.cut=0;const p=b.p;D.position.set(p[0],p[1],p[2]);D.rotation.set(0,p[3],0);D.scale.setScalar(p[4]);D.updateMatrix();for(const im of b.im)if(im){im.setMatrixAt(b.i,D.matrix);im.instanceMatrix.needsUpdate=true}}}
  mats(g){return g.userData.m.map(k=>this.m[k]||(console.warn('素材なし',k),this.m.dark))}
  build(){const {I}=this.lay,q=this.q,D=new T.Object3D(),CS=26;if(I.bamboo1&&!this.env.bamboo1)this.env.bamboo1=this.one(this.env.bambooB);const L1={};
    for(const n in I){const g=this.env[n];if(!g){console.warn('形なし',n);continue}const lod=this.env[n+'_l'];const cs={},dn=this.mi&&/bamboo/.test(n);for(const p of I[n]){const k=dn?Math.floor((p[2]+60)/11)+'_'+Math.floor((p[0]+60)/12):Math.floor((p[2]+60)/CS)+'_'+(Math.abs(p[0])>18?(p[0]>0?1:2):0);(cs[k]=cs[k]||[]).push(p)}
      for(const k in cs){const a=cs[k];const mk=(geo)=>{const im=new T.InstancedMesh(geo,this.mats(geo),a.length);a.forEach((p,i)=>{D.position.set(p[0],p[1],p[2]);D.rotation.set(0,p[3],0);D.scale.setScalar(p[4]);D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.computeBoundingSphere();im.castShadow=!/pebble|slab|fern|swall/.test(n);im.receiveShadow=true;im.customDepthMaterial=undefined;this.leafDepth(im,geo);this.sc.add(im);return im};
        const c=new T.Vector3();a.forEach(p=>c.add(new T.Vector3(p[0],p[1],p[2])));c.divideScalar(a.length);let rad=0;a.forEach(p=>rad=Math.max(rad,Math.hypot(p[0]-c.x,p[2]-c.z)));
        const sm=/pebble|slab|fern|shrub|susuki|rockC|barrel|jizo|fence|log/.test(n);const A_=mk(g),B_=lod?mk(lod):null;if(/bamboo/.test(n))a.forEach((p,i)=>this.bam.push({n,p,i,im:[A_,B_],cut:0}));this.cells.push({n,c,rad,a:A_,b:B_,far:sm?48:200,sm,near:dn?7:/maple|cedar|bamboo/.test(n)?20:/shrub/.test(n)?14:34})}}
    this.snowFx();this.fires();this.grass();this.lamps();if(!this.sh)this.ground();this.rainFx();this.leaves();if(this.sh)this.ground()}
  leafDepth(im,geo){ // 影を落とすときの葉の抜き。素材ごとに深さ素材が要るので、three の既定(alphaTest+map)に任せる
  }
  grass(){const r=rngF(5),q=this.q,cs={},N=15000*q.grass|0;const occ=(x,z)=>{for(const c of this.C)if(c.hx!==undefined){const a=x-c.x,b=z-c.z,u=a*c.c-b*c.s,v=a*c.s+b*c.c;if(Math.abs(u)<c.hx&&Math.abs(v)<c.hz)return 1}return 0};
    for(let i=0,t=0;i<N&&t<N*8;t++){const z=Z0+4+r()*(Z1-Z0-24),d=2.0+Math.pow(r(),1.7)*17,x=pathX(z)+(r()<.5?-d:d);const p=pathW(x,z);if(waterK(x,z)>.02||r()<p*1.35||fb(x*.22,z*.22+40)<.36||occ(x,z))continue;const k=Math.floor((z+60)/18)+(x>pathX(z)?'a':'b')+(r()<.6?'A':'B');(cs[k]=cs[k]||[]).push([x,z,r()*6.28,.55+r()*.75]);i++}
    const D=new T.Object3D();for(const k in cs){const a=cs[k],g=this.env[k.endsWith('A')?'grassA':'grassB'],im=new T.InstancedMesh(g,this.m.leaf,a.length);const c=new T.Vector3();a.forEach((p,i)=>{const y=groundH(p[0],p[1]);D.position.set(p[0],y-.02,p[1]);D.rotation.set(0,p[2],0);D.scale.set(p[3]*1.1,p[3],p[3]*1.1);D.updateMatrix();im.setMatrixAt(i,D.matrix);c.add(D.position)});c.divideScalar(a.length);im.computeBoundingSphere();im.receiveShadow=true;im.castShadow=false;this.sc.add(im);this.cells.push({n:'grass',c,rad:11,a:im,b:null,far:46,near:99})}}
  // 灯籠：動かない部分は 種類ごとに1回でまとめて描き、光る紙と火だけ 1本ずつ
  lamps(){const pt={},part=(g,w)=>{const c=pt[g.uuid]||(pt[g.uuid]=[0,1].map(v=>{const n=new T.BufferGeometry();for(const a in g.attributes)n.setAttribute(a,g.attributes[a]);n.setIndex(g.index);n.boundingSphere=g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere);g.userData.m.forEach((k,i)=>{const q=g.groups[i];if((k==='lantern'||k==='flame')==!!v)n.addGroup(q.start,q.count,i)});return n}));return c[w]};
    for(const n of new Set(this.lay.L.map(l=>l.n))){const A=this.lay.L.filter(l=>l.n===n),g=this.env[n],im=new T.InstancedMesh(part(g,0),this.mats(g),A.length),D=new T.Object3D();A.forEach((l,i)=>{D.position.set(l.x,l.y,l.z);D.rotation.y=l.ry;D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;this.sc.add(im)}
    this.L=this.lay.L.map(l=>{const g=this.env[l.n];const ms=this.mats(g).slice();const em={};g.userData.m.forEach((k,i)=>{if(k==='lantern'){ms[i]=mat({tex:'plaster',s:2,tint:0xffd9a0,emissive:0xff7a24,ei:0,ns:.3,vary:0,wet:.1,lantern:1});em.l=ms[i]}if(k==='flame'){ms[i]=new T.MeshBasicMaterial({color:0});em.f=ms[i]}});
      const o=new T.Mesh(part(g,1),ms);o.position.set(l.x,l.y,l.z);o.rotation.y=l.ry;o.castShadow=o.receiveShadow=true;this.sc.add(o);const p=l.n==='toro'?new T.Vector3(l.x,l.y+1.74,l.z):new T.Vector3(l.x+Math.cos(l.ry)*.6,l.y+2.14,l.z-Math.sin(l.ry)*.6);return{...l,o,em,p,on:l.g<0?1:0,tg:l.g<0?1:0,sd:Math.random()*9,big:l.n==='toro'?.55:1}});
    this.pl=[];for(let i=0;i<this.q.lights;i++){const p=new T.PointLight(0xff8c3a,0,13,1.8);this.sc.add(p);this.pl.push(p)}}
  light(g,instant){this.L.forEach((l,i)=>{if(l.g===g){l.tg=1;l.dl=instant?0:.3+((i*7)%5)*.28;if(instant)l.on=1}})}
  lightsFrom(n){this.L.forEach(l=>{l.tg=l.on=l.g<n?1:0;l.dl=0;l.cap=1})}
  async ground(){const nx=Math.round((X1-X0)/ST)+1,nz=Math.round((Z1-Z0)/ST)+1;this.gnx=nx;this.gnz=nz;const H=this.H=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)H[j*nx+i]=groundH(X0+i*ST,Z0+j*ST);
    const hd=new Uint16Array(nx*nz);for(let i=0;i<hd.length;i++)hd[i]=T.DataUtils.toHalfFloat(H[i]);const ht=this.hT=new T.DataTexture(hd,nx,nz,T.RedFormat,T.HalfFloatType);ht.minFilter=ht.magFilter=T.LinearFilter;ht.needsUpdate=true;U.uH={value:ht};
    const gm=this.gm=this.sh?this.sh.gm||await this.sh.gp:await(this.gp=groundMat(this.q.shadow>=3072?2048:this.q.px<.7?512:1024));gm.userData.u.uPom.value=this.q.pom;const ch=54;this.gr=[];const mo=setMap(this.mi);
    const at=(i,j)=>H[Math.min(nz-1,Math.max(0,j))*nx+Math.min(nx-1,Math.max(0,i))];
    for(let j0=0;j0<nz-1;j0+=ch){const j1=Math.min(nz-1,j0+ch),h=j1-j0+1,P=new Float32Array(nx*h*3),N=new Float32Array(nx*h*3),S=new Float32Array(nx*h*4),ix=[];const v=new T.Vector3();
      for(let j=0;j<h;j++)for(let i=0;i<nx;i++){const k=j*nx+i,x=X0+i*ST,z=Z0+(j+j0)*ST;P[k*3]=x;P[k*3+1]=at(i,j+j0);P[k*3+2]=z;v.set(at(i-1,j+j0)-at(i+1,j+j0),2*ST,at(i,j+j0-1)-at(i,j+j0+1)).normalize();N.set([v.x,v.y,v.z],k*3);
        const p=pathW(x,z),d=Math.abs(x-pathX(z));let li=0;for(const m of this.lay.K)li=Math.max(li,1-ss(1.5*m[2],4.6*m[2],Math.hypot(x-m[0],z-m[1])));
        S[k*4]=p;S[k*4+1]=(fb(x*.33+5,z*.33)-.52)*1.6*Math.max(p,.25)-(1-p)*.12+arenaK(x,z)*.08-ss(.02,.12,1-v.y)*.8;S[k*4+2]=Math.min(1,.25+li*.9+ss(8,16,d)*.5)*(1-p*.45);S[k*4+3]=.75*(1-ss(12,24,d)*.4)*(1-li*.4);const wk=waterK(x,z);if(wk>.5){S[k*4]=.35;S[k*4+1]=3.2;S[k*4+2]=.2;S[k*4+3]=0}}
      for(let j=0;j<h-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('sp',new T.BufferAttribute(S,4));g.setIndex(ix);g.computeBoundingSphere();const m=new T.Mesh(g,gm);m.receiveShadow=true;this.sc.add(m);this.gr.push(m)}
    this.fxH();setMap(mo)}
  height(x,z){if(this.mi===2&&Math.abs(z-BRZ)<5.2&&Math.abs(x)<2.3)return deckC(z);const nx=this.gnx,fx=Math.min(nx-1.001,Math.max(0,(x-X0)/ST)),fz=Math.min(this.gnz-1.001,Math.max(0,(z-Z0)/ST)),i=fx|0,j=fz|0,u=fx-i,v=fz-j,H=this.H,k=j*nx+i;return(H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+nx]*(1-u)+H[k+nx+1]*u)*v}
  // ---- 雨・しぶき・舞う葉・落ち葉 ----
  rainFx(){const n=this.nR=7000*this.q.rain|0,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=Math.random();g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
    this.lpu=this.sh?this.sh.lpu:{value:Array.from({length:8},()=>new T.Vector4())};this.sm.uniforms.lp=this.lpu;
    this.rm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uC:{value:new T.Vector3()},uRain:U.uRain,uSunC:U.uSunC,uSun:U.uSun,lp:this.lpu,amb:{value:new T.Color(.30,.36,.44)}},vertexShader:`attribute vec4 a;uniform float uT,uRain;uniform vec3 uC,uSunC,uSun,amb;uniform vec4 lp[8];varying vec2 v;varying vec3 c;varying float al;
      void main(){vec3 B=vec3(22.,15.,22.);vec3 vel=vec3(1.3,-13.5-a.w*4.,.9);vec3 p=a.xyz*B+vel*uT;p=mod(p-uC+B*.5,B)-B*.5+uC;vec3 d=normalize(vel);vec3 e=normalize(cameraPosition-p);vec3 s=normalize(cross(d,e));float L=.30+a.w*.34;float D=length(cameraPosition-p);p+=s*position.x*(.0013+.0006*D*.35)-d*position.y*L;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);v=vec2(position.x,position.y);
      float ph=pow(max(dot(-e,uSun),0.),8.);c=amb*.75+uSunC*(.06+.5*ph);for(int i=0;i<8;i++){vec3 q=lp[i].xyz-p;c+=vec3(1.,.5,.2)*lp[i].w*.35/(1.+dot(q,q)*1.4);}al=(a.w*.6+.4)*step(a.x*.999,uRain)*smoothstep(.6,2.,D)*smoothstep(12.,7.,D);}`,
      fragmentShader:`varying vec2 v;varying vec3 c;varying float al;void main(){float s=(1.-abs(v.x))*smoothstep(0.,.25,v.y)*smoothstep(1.,.6,v.y);gl_FragColor=vec4(c,s*al*.46);}`});
    this.rain=new T.Mesh(g,this.rm);this.rain.frustumCulled=false;this.rain.renderOrder=5;this.sc.add(this.rain)}
  fxH(){const V=`uniform sampler2D uH;float gh(vec2 p){return texture2D(uH,(p-vec2(${X0}.,${Z0}.))/${ST.toFixed(2)}/vec2(${this.gnx}.,${this.gnz}.)+.5/vec2(${this.gnx}.,${this.gnz}.)).r;}`;
    const n=900*this.q.rain|0,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*3).map(()=>Math.random());g.setAttribute('a',new T.InstancedBufferAttribute(a,3));g.instanceCount=n;
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uC:this.rm.uniforms.uC,uRain:U.uRain,uH:{value:this.hT},uSunC:U.uSunC,lp:this.lpu},vertexShader:V+`attribute vec3 a;uniform float uT,uRain;uniform vec3 uC,uSunC;uniform vec4 lp[8];varying vec2 v;varying float t;varying vec3 c;void main(){float k=uT*2.6+a.z*9.;float n=floor(k);t=fract(k);vec2 h=fract(sin(vec2(dot(vec3(a.xy,n),vec3(12.9,78.2,37.7)),dot(vec3(a.yx,n),vec3(39.3,11.1,83.1))))*43758.5);vec2 p=uC.xz+(h-.5)*17.;vec3 w=vec3(p.x,gh(p)+.012,p.y);vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float s=.012+.026*a.z;w+=r*position.x*s*(.5+t)+vec3(0.,position.y*s*2.*(1.-(1.-t)*(1.-t)*.4),0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);v=position.xy;c=vec3(.30,.35,.42)+uSunC*.13;for(int i=0;i<8;i++){vec3 q=lp[i].xyz-w;c+=vec3(1.,.5,.2)*lp[i].w*.3/(1.+dot(q,q));}c*=step(a.x,uRain);}`,
      fragmentShader:`varying vec2 v;varying float t;varying vec3 c;void main(){float a=0.;for(int i=0;i<5;i++){float f=float(i);vec2 h=fract(sin(vec2(f*12.9+c.r*9.,f*78.2+c.b*7.))*437.5);float k=h.y*.7+.35;vec2 q=vec2((h.x*2.-1.)*(.15+.8*t),k*4.*t*(1.-t)*.8);a+=smoothstep(.13,.02,length((v-q)*vec2(1.,.6)));}a+=smoothstep(.12,.0,v.y)*smoothstep(1.,.0,abs(v.x))*.5*(1.-t);gl_FragColor=vec4(c,a*.30*(1.-t));}`});
    const s=this.splash=new T.Mesh(g,m);s.frustumCulled=false;s.renderOrder=4;this.sc.add(s);
    // 落ち葉（地面）
    const r=rngF(9),K=this.lay.K,pts=[];const N=5200*this.q.grass|0;while(pts.length<N){const m2=K[r()*K.length|0],an=r()*6.28,d=Math.pow(r(),.6)*6.2*m2[2]**.6,x=r()<.75?m2[0]+Math.cos(an)*d:pathX(m2[1])+(r()-.5)*12,z=r()<.75?m2[1]+Math.sin(an)*d:m2[1]+(r()-.5)*34;if(z<Z0+2||z>160)continue;pts.push([x,z])}
    const pg=new T.PlaneGeometry(.13,.13,2,2);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x,.006+Math.abs(x)*.28+Math.max(0,y)*.18,y)}pg.computeVertexNormals();const u=pg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/4+(i%1),.25+u.getY(i)/4)}const col=new Uint8Array(pg.attributes.position.count*4);for(let i=0;i<col.length;i+=4){col[i]=255;col[i+2]=128;col[i+3]=0}pg.setAttribute('col',new T.BufferAttribute(col,4,true));
    const lm=mat({map:tex('leaf_d.webp',1,false),leaf:1,double:1,vary:.8,trans:.2,tint:0xc8a898});const byZ={};pts.forEach(p=>{const k=Math.floor(p[1]/30);(byZ[k]=byZ[k]||[]).push(p)});const D=new T.Object3D();for(const k in byZ){const a=byZ[k],im=new T.InstancedMesh(pg,lm,a.length);a.forEach((p,i)=>{D.position.set(p[0],groundH(p[0],p[1])+.008,p[1]);D.rotation.set((r()-.5)*.35,r()*6.28,(r()-.5)*.35);D.scale.setScalar(.6+r()*.75);D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.computeBoundingSphere();im.receiveShadow=true;this.sc.add(im);this.cells.push({n:'litter',c:im.boundingSphere.center.clone(),rad:16,a:im,b:null,far:40,near:99})}
  }
  // ---- 炎とけむり（終の巻）。後ろの12枠は 戦いの中で地面に残る火 ----
  fires(){const r=rngF(41),A=[],B=[];const add=(x,y,z,h,w,s=0)=>{A.push(x,y,z,h);B.push(r(),w,s,1)};this.FL=[];const I=this.lay.I;
    for(const n of['minkaA','minkaB','minkaC','kura','shed','shrine']){const g=this.env[n];if(!g)continue;g.computeBoundingBox();const b=g.boundingBox,W=(b.max.x-b.min.x)/2,D=(b.max.z-b.min.z)/2,H=b.max.y;
      (I[n]||[]).forEach((p,i)=>{const c=Math.cos(p[3]),s=Math.sin(p[3]),at=(u,v)=>[p[0]+c*u+s*v,p[2]-s*u+c*v],big=n==='shed'?.65:1;if(n!=='shrine'&&(i*7+n.length)%4===3)return;
        for(let k=0;k<7;k++){const u=(r()*2-1)*W*.62,q=at(u,(r()-.5)*D*.35);add(q[0],p[1]+H*(.70+.12*r()),q[1],(1.5+r()*1.9)*big,(.8+r()*.8)*big)}
        for(let k=0;k<4;k++){const q=at((r()*2-1)*W*.72,D*(.70+.1*r()));add(q[0],p[1]+.1+(r()<.4?1.6:0),q[1],(1.4+r()*1.2)*big,(.6+r()*.6)*big)}
        for(let k=0;k<2;k++){const q=at((r()-.5)*W,(r()-.5)*D*.4);add(q[0],p[1]+H*.80,q[1],13+r()*8,4.6+r()*2.2,1)}
        const q=at(0,D+.7);this.FL.push({p:new T.Vector3(q[0],p[1]+2.5,q[1]),big:1.9*big,sd:r()*9})})}
    for(const n of['fence','bfence'])(I[n]||[]).forEach((p,i)=>{if(i%3===2)return;for(let k=0;k<3;k++){const u=(k-1)*.95+(r()-.5)*.4;add(p[0]+Math.cos(p[3])*u,p[1]+.05+r()*.3,p[2]-Math.sin(p[3])*u,.9+r()*.9,.45+r()*.4)}if(i%2===0)this.FL.push({p:new T.Vector3(p[0],p[1]+1.2,p[2]),big:1.0,sd:r()*9})});
    // 社の庭：まわりに燃えのこり
    for(const [x,z] of[[-10.2,131],[10.6,133],[-11,139],[-8.6,146],[8.4,147.5],[11.4,127]]){const y=groundH(x,z);for(let k=0;k<4;k++)add(x+(r()-.5)*1.3,y,z+(r()-.5)*1.3,1.1+r()*1.5,.6+r()*.5);this.FL.push({p:new T.Vector3(x,y+1.4,z),big:1.7,sd:r()*9})}
    this.fd0=A.length/4;for(let i=0;i<72;i++)add(0,-50,0,0,.62);
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a=this.fA=new T.InstancedBufferAttribute(new Float32Array(A),4),b=new T.InstancedBufferAttribute(new Float32Array(B),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute('a',a);g.setAttribute('b',b);g.instanceCount=A.length/4;
    const vs=(sm)=>`attribute vec4 a,b;uniform float uT,uFire;varying vec2 v;varying vec4 k;void main(){float i=float(gl_InstanceID),dy=step(${this.fd0}.,i),f=max(dy,uFire);k=b;v=position.xy;float on=${sm?'step(.5,b.z)*(1.-dy)':'step(b.z,.5)'}*step(.001,a.w*f);vec3 p=a.xyz;vec3 e=cameraPosition-p;e.y=0.;e=normalize(e);vec3 s=vec3(e.z,0.,-e.x);p+=s*position.x*b.y*(${sm?'.45+1.1*position.y':'1.'})+vec3(${sm?'2.6*position.y*position.y':'.12*position.y'},1.,${sm?'1.3*position.y*position.y':'0.'})*vec3(1.,position.y*a.w*(${sm?'1.':'(.35+.65*f)'}),1.)+e*.12;gl_Position=on>.5?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`;
    const mk=(fs,sm)=>{const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uFire:U.uFire,uNoise:U.uNoise},vertexShader:vs(sm),fragmentShader:fs}));m.frustumCulled=false;m.renderOrder=sm?2:3;m.visible=false;this.sc.add(m);return m};
    this.fsm=mk(`varying vec2 v;varying vec4 k;uniform float uT,uFire;uniform sampler2D uNoise;void main(){float t=uT*.07+k.x*7.;float n=texture2D(uNoise,vec2(v.x*.16+k.x*3.,v.y*.34-t)).r*.6+texture2D(uNoise,vec2(v.x*.4-k.x,v.y*.8-t*1.7)).g*.4;float d=(1.-abs(v.x))*smoothstep(0.,.12,v.y)*smoothstep(1.,.35,v.y);float o=smoothstep(.12,.62,d*(.55+n));vec3 c=mix(vec3(.70,.20,.05),vec3(.060,.034,.028),smoothstep(.0,.42,v.y+n*.2));gl_FragColor=vec4(c,o*.80*uFire);}`,1);
    this.ffm=mk(`varying vec2 v;varying vec4 k;uniform float uT;uniform sampler2D uNoise;void main(){float t=uT*(.62+.2*k.x)+k.x*9.;float n=texture2D(uNoise,vec2(v.x*.13*k.y+k.x*5.,v.y*.20-t*.32)).r,m=texture2D(uNoise,vec2(v.x*.34*k.y-k.x*3.,v.y*.42-t*.62)).g;float y=v.y;float x=v.x+(n-.5)*1.5*y;float d=(1.-abs(x)*(1.+.7*y))-y*.78+(m-.5)*1.15*(.25+y);float f=smoothstep(.02,.34,d)*smoothstep(0.,.13,y-.10*x*x*(.4+m))*smoothstep(1.,.72,y+(m-.5)*.3);float h=clamp(d*1.25-y*.18,0.,1.);vec3 c=mix(vec3(1.5,.18,.02),vec3(5.2,1.5,.20),smoothstep(.0,.42,h));c=mix(c,vec3(9.,4.8,1.3),smoothstep(.42,.95,h));gl_FragColor=vec4(c,f*.94);}`,0)}
  // 地面に残る火：i 0〜11、h=0 で消える（1つの火＝炎3本）
  fireAt(i,x,y,z,h,r=1){const a=this.fA,o=this.fd0+i*3;for(let k=0;k<3;k++){const an=k*2.09+i;a.setXYZW(o+k,x+Math.cos(an)*r*.42,h>0?y-.03:-50,z+Math.sin(an)*r*.42,h*(k?.8:1.15))}a.needsUpdate=true;this.fdy=1}
  // 雪ふり・足あと
  snowFx(){const n=5200*this.q.rain|0,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4).map(()=>Math.random());g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
    this.sm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uFire:U.uFire,uFly:{value:0},uC:{value:new T.Vector3()},amt:{value:1},wd:{value:1},uSunC:U.uSunC,uSun:U.uSun,amb:{value:new T.Color(.62,.70,.82)},lp:{value:null}},vertexShader:`attribute vec4 a;uniform float uT,amt,wd,uFire,uFly;uniform vec3 uC,uSunC,uSun,amb;uniform vec4 lp[8];varying vec2 v;varying vec3 c;varying float al;
      void main(){vec3 B=vec3(24.,13.,24.);vec3 p=a.xyz*B+vec3(1.5*wd,uFire>0.?.7+a.w*1.5:-(1.0+a.w*.9),.8*wd)*uT*(1.-uFly);p+=uFly*vec3(sin(uT*.31+a.x*60.),.5*sin(uT*.43+a.y*50.),cos(uT*.27+a.z*60.))*1.6;p+=vec3(sin(uT*1.1+a.w*40.),0.,cos(uT*.9+a.x*40.))*.35;p=mod(p-uC+B*.5,B)-B*.5+uC;float D=length(cameraPosition-p);vec4 q=viewMatrix*vec4(p,1.);float s=(.009+.017*a.w*a.w)*(1.+.05*D);q.xy+=position.xy*s;gl_Position=projectionMatrix*q;v=position.xy;vec3 e=normalize(cameraPosition-p);
      c=amb+uSunC*(.10+.45*pow(max(dot(-e,uSun),0.),6.));for(int i=0;i<8;i++){vec3 r=lp[i].xyz-p;c+=vec3(1.,.5,.2)*lp[i].w*.5/(1.+dot(r,r)*1.2);}if(uFly>0.){c=vec3(2.2,3.4,.55)*pow(max(0.,sin(uT*(.7+a.x*.7)+a.w*40.)),3.);q.xy-=position.xy*s*(1.-min(1.25,.30+.16*D));gl_Position=projectionMatrix*q;}if(uFire>0.){q.xy-=position.xy*s*(.45+.3*a.y);gl_Position=projectionMatrix*q;c=vec3(7.,2.1+a.y*1.5,.35)*(.45+.55*sin(uT*(5.+a.x*9.)+a.w*40.));}al=step(a.x*.999,amt)*smoothstep(.5,1.6,D)*smoothstep(13.,8.,D);}`,fragmentShader:`varying vec2 v;varying vec3 c;varying float al;void main(){float r=length(v);gl_FragColor=vec4(c,smoothstep(1.,.25,r)*al*.85);}`});
    this.snow=new T.Mesh(g,this.sm);this.snow.frustumCulled=false;this.snow.renderOrder=5;this.snow.visible=false;this.sc.add(this.snow);
    const rt=this.trk=new T.WebGLRenderTarget(2048,2048,{depthBuffer:false,format:T.RedFormat,type:T.UnsignedByteType});rt.texture.wrapS=rt.texture.wrapT=T.RepeatWrapping;U.uTrk.value=rt.texture;this.st_=[];
    this.tsc=new T.Scene();this.tcam=new T.OrthographicCamera(0,1,1,0,-1,1);this.tq=Array.from({length:24},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{k:{value:1},f:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k,f;void main(){float r=length(v);gl_FragColor=vec4(smoothstep(1.,f,r)*k);}'}));m.visible=false;m.frustumCulled=false;this.tsc.add(m);return m});
    const fd=this.tfd=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.012,depthTest:false}));fd.position.set(.5,.5,0);fd.renderOrder=-1;fd.frustumCulled=false;this.tsc.add(fd)}
  // 凍った滝：社の後ろの がけに そわせた 氷の柱
  ice(){const M=new T.MeshPhysicalMaterial({color:0xa9cfe6,roughness:.16,metalness:0,clearcoat:.6,clearcoatRoughness:.12,emissive:0x16324a,emissiveIntensity:.55});const nx=64,ny=52;
    for(const [cx,w] of[[8.6,3.6],[-10.5,1.7]]){const P=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/ny,z=158.3+v*8.4,x=cx+u*w*(1+.35*(1-v)*(1-v))+.18*Math.sin(v*7+u*3);const c=Math.abs(Math.sin(u*w*5.1+Math.sin(v*5+u*6)*.5))*.34+vn(x*3.1,v*4.5)*.42,e=1-Math.abs(u)**5;P.push(x,groundH(x,z)+.10+c*.35*e-(1-e)*.7,z-(.35+c*1.15)*e+(1-e)*.4)}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,M);M.side=T.DoubleSide;m.receiveShadow=true;this.sc.add(m)}}
  // x,z 場所 / yaw 向き / w はば l ながさ(m) / k 深さ
  stamp(x,z,yaw=0,w=.20,l=.40,k=1,f=.6){if(U.uSnow.value>.05&&this.st_.length<60)this.st_.push([x,z,yaw,w,l,k,f])}
  stampUp(R){if(U.uSnow.value<.05)return;const fade=(this.fdn=(this.fdn||0)+1)%240===0||this.clr;if(!this.st_.length&&!fade)return;this.tfd.visible=!!fade;this.tfd.material.opacity=this.clr?1:.012;this.clr=0;const L=this.st_.splice(0,24);this.tq.forEach((m,i)=>{const s=L[i];m.visible=!!s;if(!s)return;const f=v=>v/TRK-Math.floor(v/TRK);m.position.set(f(s[0]),f(s[1]),0);m.rotation.z=-s[2];m.scale.set(s[3]/TRK,s[4]/TRK,1);m.material.uniforms.k.value=s[5];m.material.uniforms.f.value=s[6]});const o=R.getRenderTarget(),ac=R.autoClear;R.autoClear=false;R.setRenderTarget(this.trk);R.render(this.tsc,this.tcam);R.setRenderTarget(o);R.autoClear=ac}
  leaves(){const n=this.nL=420,g=new T.InstancedBufferGeometry();const pg=new T.PlaneGeometry(1,1,2,2);g.setAttribute('position',pg.attributes.position);g.setAttribute('uv',pg.attributes.uv);g.setIndex(pg.index);const a=new Float32Array(n*4).map(()=>Math.random());g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
    this.lm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uT:U.uT,uC:this.rm.uniforms.uC,m:{value:tex('leaf_d.webp',1,false)},uSunC:U.uSunC,uSun:U.uSun,lp:this.lpu,amt:{value:.5},uWind:U.uWind},vertexShader:`attribute vec4 a;uniform float uT,amt;uniform vec3 uC;uniform vec4 uWind;varying vec2 v;varying vec3 N,W;void main(){vec3 B=vec3(26.,11.,26.);float sp=.75+a.w*.6;vec3 p=a.xyz*B+vec3(uWind.x*uT*1.5+sin(uT*.9+a.w*20.)*.8,-uT*sp,uWind.z*uT*1.5+cos(uT*.8+a.x*20.)*.8);p=mod(p-uC+B*.5,B)-B*.5+uC;p.y+=1.5;vec3 q=vec3(position.x,position.y,abs(position.x)*.35)*(.075+.05*a.w)*step(a.z,amt);float t=uT*(2.+a.w*3.)+a.x*9.;float c=cos(t),s=sin(t);q.xz=mat2(c,-s,s,c)*q.xz;float u=t*.73+a.y*6.;c=cos(u);s=sin(u);q.yz=mat2(c,-s,s,c)*q.yz;N=normalize(vec3(s*.6,c,sin(t)*.7));W=p+q;v=vec2(uv.x*.25+(a.w>.72?.25:0.),.25+uv.y*.25);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
      fragmentShader:`uniform sampler2D m;uniform vec3 uSunC,uSun;uniform vec4 lp[8];varying vec2 v;varying vec3 N,W;void main(){vec4 c=texture2D(m,v);if(c.a<.4)discard;vec3 n=normalize(N);vec3 V=normalize(W-cameraPosition);float d=dot(n,uSun);vec3 l=vec3(.42,.50,.62)*.8+uSunC*(max(abs(d),.0)*.30+pow(max(dot(V,uSun),0.),4.)*.5);for(int i=0;i<8;i++){vec3 q=lp[i].xyz-W;l+=vec3(1.,.5,.2)*lp[i].w*.8/(1.+dot(q,q));}gl_FragColor=vec4(c.rgb*l*.62,1.);}`});
    this.fall=new T.Mesh(g,this.lm);this.fall.frustumCulled=false;this.sc.add(this.fall)}
  update(dt,hero,vol){const cam=this.cam,cp=cam.position;U.uHero.value.copy(hero);const f=new T.Vector3();cam.getWorldDirection(f);this.rm.uniforms.uC.value.set(cp.x+f.x*6,cp.y,cp.z+f.z*6);const sw=U.uSnow.value;this.snow.visible=(sw>.05||U.uFire.value>.02||this.sm.uniforms.uFly.value>0)&&this.sm.uniforms.amt.value>.01;this.rain.visible=U.uRain.value>.01;this.splash&&(this.splash.visible=this.rain.visible);this.sm.uniforms.uC.value.copy(this.rm.uniforms.uC.value);
    for(const c of this.cells){const d=Math.max(0,Math.hypot(c.c.x-cp.x,c.c.z-cp.z)-c.rad);const far=Math.min(c.far,this.q.far);const v=d<far;c.k??=c.a.castShadow;const sh=c.k&&d<(c.sm?Math.min(12,this.q.sd):this.q.sd);
      // 近い木は 細かい形で見せて、影だけ 粗い形で描く（粗い方は 影の時だけ 数をもどす）
      if(c.b){const n=d<c.near;if(!c.w){c.w=1;const b=c.b,m=b.count;b.onBeforeShadow=()=>{b.count=m};b.onAfterShadow=()=>{if(c.so)b.count=0};c.m=m}c.so=v&&n&&sh;c.a.visible=v&&n;c.b.visible=v&&!n||c.so;c.b.count=c.so?0:c.m;c.b.castShadow=sh;c.a.castShadow=false}else{c.a.visible=v;c.a.castShadow=sh}}
    const ls=[];for(const l of this.L){if(l.tg&&l.on<(l.cap??1)){if((l.dl=(l.dl||0)-dt)<=0){if(l.on===0&&this.onLight)this.onLight(l);l.on=Math.min(l.cap??1,l.on+dt*1.4)}}const t=U.uT.value,fl=l.on*(.86+.09*Math.sin(t*7+l.sd)+.05*Math.sin(t*17.3+l.sd*3));l.i=fl*l.big;if(l.em.l)l.em.l.emissiveIntensity=fl*4.2;if(l.em.f)l.em.f.color.setRGB(9*fl,3.6*fl,.9*fl);const d=(l.p.x-hero.x)**2+(l.p.z-hero.z)**2-((l.p.x-cp.x)*f.x+(l.p.z-cp.z)*f.z)*6;if(l.on>0)ls.push([d,l])}
    const fr=U.uFire.value;this.fsm.visible=fr>.02;this.ffm.visible=fr>.02||!!this.fdy;if(fr>.05){const t=U.uT.value;for(const l of this.FL){l.i=fr*l.big*(.80+.14*Math.sin(t*9.1+l.sd)+.10*Math.sin(t*21.7+l.sd*3));ls.push([(l.p.x-hero.x)**2+(l.p.z-hero.z)**2-((l.p.x-cp.x)*f.x+(l.p.z-cp.z)*f.z)*6,l])}}
    ls.sort((a,b)=>a[0]-b[0]);this.pl.forEach((p,i)=>{const l=ls[i]&&ls[i][1];if(l){p.position.copy(l.p);p.intensity=l.i*17}else p.intensity=0});
    for(let i=0;i<8;i++){const l=ls[i]&&ls[i][1];const u=this.lpu.value[i];if(l)u.set(l.p.x,l.p.y,l.p.z,l.i);else u.w=0;if(vol)vol[i].copy(u)}}
  collide(p,r){for(const c of this.C){if(c.r!==undefined){const dx=p.x-c.x,dz=p.z-c.z,R=c.r+r,d=dx*dx+dz*dz;if(d<R*R&&d>1e-6){const l=Math.sqrt(d);p.x=c.x+dx/l*R;p.z=c.z+dz/l*R}}else{const a=p.x-c.x,b=p.z-c.z;let u=a*c.c-b*c.s,v=a*c.s+b*c.c;const ex=c.hx+r-Math.abs(u),ez=c.hz+r-Math.abs(v);if(ex>0&&ez>0){if(ex<ez)u+=Math.sign(u)*ex;else v+=Math.sign(v)*ez;p.x=c.x+u*c.c+v*c.s;p.z=c.z-u*c.s+v*c.c}}}}
}
// ---------- 空 ----------
export function sky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uT:U.uT,uSun:U.uSun,uNoise:U.uNoise,uSnow:U.uSnow,uFire:U.uFire,clr:{value:0},k:{value:1}},vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 d;uniform vec3 uSun;uniform float uT,clr,k,uSnow,uFire;uniform sampler2D uNoise;
  void main(){vec3 D=normalize(d);float h=max(D.y,0.);float s=max(dot(D,normalize(uSun)),0.);vec2 p=D.xz/(h+.22);float a=texture2D(uNoise,p*.045+uT*.0006).r*.6+texture2D(uNoise,p*.13+uT*.0011).g*.28+texture2D(uNoise,p*.41).b*.12;float cl=smoothstep(.34+.26*clr,.70+.12*clr,a);
  vec3 up=mix(vec3(.080,.125,.160),vec3(.07,.15,.30),clr),ho=mix(vec3(.36,.42,.41),vec3(.66,.52,.32),clr);ho=mix(ho,mix(vec3(.42,.47,.54),vec3(.50,.62,.80),clr),uSnow*.85);up=mix(up,mix(up,vec3(.10,.24,.50),clr),uSnow);vec3 c=mix(ho,up,pow(h,.42));c+=vec3(1.,.67,.40)*(pow(s,6.)*.50+pow(s,48.)*1.1)*(1.-h*.4);
  vec3 cc=mix(vec3(.10,.115,.14),vec3(.44,.42,.42),pow(1.-a,1.4)*(1.-h*.5));cc+=vec3(1.,.62,.38)*pow(s,4.)*(1.-a)*1.0;c=mix(c,cc,cl*.88);c+=vec3(1.,.72,.46)*smoothstep(.9985,.9996,s)*8.*(1.-cl*.8);
  c=mix(c,vec3(.075,.030,.026)*(.5+1.1*a)+vec3(1.25,.34,.08)*pow(1.-h,5.)*(.65+.7*a),uFire*.94);if(D.y<0.)c=mix(c,vec3(.05,.045,.04),smoothstep(0.,-.12,D.y));gl_FragColor=vec4(c*k,1.);}`});const s=new T.Mesh(new T.SphereGeometry(100,32,20),m);s.frustumCulled=false;s.renderOrder=-10;return s}
