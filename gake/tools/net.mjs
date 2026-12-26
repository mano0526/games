// オンラインの 計算の試験（画面なし。にせの 遅れと 抜け）： node net.mjs 人数 片道ms ゆれms 抜け率 [COM数] [種] [drop|desync]
import {Play,hashM,packI} from '../js/roll.js';import {KEYS,NOIN,Rng} from '../js/sim.js';import {Reel} from '../js/last.js';
const [,,N=2,ow=60,jt=20,loss=.02,CO=0,seed=1,mode='']=process.argv;const n=+N,co=+CO,R=new Rng(+seed*77+1),r=()=>R.n();
const pl=[...Array(n+co)].map((_,i)=>({key:KEYS[(i+ +seed)%KEYS.length],col:0,cpu:i<n?0:3,...(process.env.SQ?{sq:[0,1,2].map(j=>KEYS[(i+ +seed+j*3)%KEYS.length])}:{})}));if(process.env.CO){pl.forEach(p=>p.team=0);pl.push({key:'kurogane',col:3,cpu:+process.env.CO,boss:1,team:1});}/* CO=強さ：主退治 */const opt={...(process.env.CO?{co:pl.length-1,bl:+process.env.CO,team:1}:{}),stocks:process.env.CO?2:3,items:1,seed:1000+ +seed,stage:process.env.STG?+process.env.STG:+seed%6,gim:1};
const Q=[];let now=0;const ids=['H',...[...Array(n-1)].map((_,i)=>'P'+i)];const dead=new Set(),rel={};
const P=ids.map((id,i)=>new Play({pl,opt,me:i,dl:2,mx:Math.max(14,Math.round((+ow*2+ +jt)*.06*2)+8),host:i===0,seats:[...ids,...Array(co).fill(null)],send(to,m,fast,skip){const T=i===0?(to?[to]:ids.slice(1)):['H'];for(const t of T){if(t===skip)continue;if(fast&&r()<+loss)continue;const s=JSON.stringify(m);let at=now+ +ow+r()*+jt;if(!fast){const k=id+t;at=Math.max(at,(rel[k]||0)+.01);rel[k]=at;}Q.push([at,id,t,s]);}},on(){}}));
let bytes=0,msgs=0,maxb=0,stall=0,ev={},T0=performance.now(),steps=0,big=0;
// 人のまね：向きと ボタンを ときどき かえる（崖に もどる）
const hum=ids.map(()=>({x:0,y:0,h:0,b:{}}));const hand=(p,i)=>{const f=p.R.M.f[i],h=hum[i];if(--h.h<=0){h.h=4+r()*22|0;h.x=r()<.7?Math.sign(-f.x+(r()-.5)*14):0;h.y=r()<.25?(r()<.5?1:-1):0;h.b={[r()<.75?'abjgs'[r()*5|0]:'z']:1};}const o={...NOIN,x:h.x,y:h.y};for(const k of'abjgs')o[k]=h.b[k]&&h.h>2?1:0;if(f.y<-1&&f.st==='air'){o.x=-Math.sign(f.x);o.y=1;o.b=now%200<30?1:0;}return o;};
const acc=ids.map(()=>0),sk=ids.map(()=>.98+r()*.04);let hit={};
for(;now<400000;now+=1000/60){
 Q.sort((a,b)=>a[0]-b[0]);while(Q.length&&Q[0][0]<=now){const [,a,b,s]=Q.shift();if(dead.has(a)||dead.has(b))continue;bytes+=s.length;msgs++;maxb=Math.max(maxb,s.length);P[ids.indexOf(b)].got(a,JSON.parse(s),+ow*2);}
 if(mode==='drop'&&now>15000&&now<15017){dead.add('P0');}if(mode==='drop'&&now>19000&&now<19017)P[0].drop('P0');
 if(mode==='drop'&&now>26000&&now<26017){dead.delete('P0');P[0].join('P0');P[1].send('H',['r']);}
 if(mode==='desync'&&now>12000&&now<12017)P[1].R.M.f[0].hibi+=5,P[1].R.S.forEach(s=>s.f[0].hibi+=5);
 P.forEach((p,i)=>{if(dead.has(ids[i]))return;acc[i]+=sk[i]*p.rate;let k=0;while(acc[i]>=1&&k++<30){acc[i]--;const t=performance.now(),L=p.step(hand(p,i));big=Math.max(big,performance.now()-t);steps++;if(L===null)stall++;else for(const e of L){const w=ev[i]||(ev[i]={});w[e.k]=(w[e.k]||0)+1;}}if((now/16.67|0)%2===i%2)p.beat();});
 if(P.every(p=>p.R.M.over&&p.R.end&&p.R.F>p.R.end+52&&p.R.C>=0&&p.R.M.f)&&P.every((p,i)=>p.R.kc>P[0].R.F-40))break;}
const at=Math.min(...P.map(p=>p.R.hc));const hs=P.map(p=>p.R.H.get(at));let same=new Set(hs).size===1&&hs[0]!=null;
console.log(same?'OK':'NG ずれ',`席${pl.length} ${(now/1000).toFixed(0)}秒 終${P.map(p=>+p.R.M.over)} 進み${P.map(p=>p.R.F)} 巻きもどし${P.map(p=>p.R.rb)} 最大${P.map(p=>p.R.back)}コマ 待ち${stall} ずれ直し${P.map(p=>p.des)} 1人${(bytes/n/(now/1000)/1000).toFixed(1)}KB/秒 最大${maxb}B 計算 平均${((performance.now()-T0)/steps).toFixed(2)}ms 最大${big.toFixed(0)}ms`);
// 決着の もう一度：全員の 端末で 同じ 場面に なるか（KR と 出る）
{const O=P.map(p=>{const c=Reel.of(p.R).cut();if(!c)return 'なし';let z=0,h=2166136261,hit=0;while(z++<2000){const L=c.step();if(!L)break;hit+=L.filter(e=>e.k==='hit').length;c.cam();c.back();for(const ch of c.M.f.map(f=>f.x+','+f.y+f.st+f.hibi).join('|'))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;const t=c.M.t,S=p.R.S;if(p.R.S.has(c.i)&&c.i<=p.R.kc&&hashM({...S.get(c.i),cs:0})!==hashM({...c.M.snap(),cs:0}))return 'ちがう場面 '+c.i;}return (hit?'':'当たりなし ')+z+':'+h;});console.log(new Set(O).size===1&&!/ちがう|当たりなし/.test(O[0])?'KR OK':'KR NG',O.join(' / '));}
if(process.env.EV)console.log(JSON.stringify(ev));if(!same)process.exitCode=1;
