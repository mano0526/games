// 人のまね：目で見て 0.25秒おくれて キーを おす／はなす だけ（機械のように ぴったりは 向けられない）
// node man.mjs 作戦 むずかしさ 回数 gun|msl|both おくれ秒 [区切り]   EASY=1 らく操縦
import {Sim} from '../web/sim.js';import {STAGES} from '../web/stages.js';import {V3,clamp} from '../web/core.js';import {env,GEO} from './env.js';
const [,,si=1,dif=1,n=6,how='both',lag=.25,ph=0]=process.argv;const st=STAGES[si-1],E=env(GEO[st.env]),easy=!!process.env.EASY,T=+(process.env.T||150);
const IN=[0,0],R=[],HI=[],SP=[],MD={};for(let r=0;r<+n;r++){const cnt={};let kt=[];const S=new Sim({dif:+dif,easy,env:E,stage:st,bossJ:null,ev(k,o){cnt[k]=(cnt[k]||0)+1;if(k==='kill'&&o.me)kt.push(S.t|0)}});S.begin(+ph);const sh=S.shoot.bind(S);S.shoot=(...a)=>{const b=sh(...a);if(a[0]===S.me&&S.aim?.in){IN[1]++;b.me=1}return b};const ht=S.hit.bind(S);S.hit=(...a)=>{if(a[2]===S.me&&a[3]==='gun'&&a[0].alive&&S.bl.some(b=>b.me&&b.g===a[0]))IN[0]++;return ht(...a)};
 let sx=0,sy=0,kx=0,ky=0,hold=0,fire=0,mt=0,near=0,ov=0,tt=0;const H=[];const m0=S.me;
 for(let i=0;i<T*60;i++){const dt=1/60,m=S.me;if(!m.alive||S.over)break;m.hp=Math.max(m.hp,60);const g=S.lock.t;const c={p:0,r:0,y:0,t:0};
  if(g){const D=S.lock.D||g.p.distanceTo(m.p),a=g.p.clone();if(D<1500)a.addScaledVector(g.v,D/1250).addScaledVector(m.v,-D/1250);const l=a.sub(m.p).normalize().applyQuaternion(m.q.clone().invert());
   // らく操縦の 画面は 体が かたむくので、右・上は 空の上を もとにする
   let ex=Math.atan2(l.x,-l.z),ey=Math.atan2(l.y,Math.hypot(l.x,l.z));if(easy){const b=Math.atan2(m.rt.y,m.u.y),x=ex*Math.cos(b)-ey*Math.sin(b),y=ex*Math.sin(b)+ey*Math.cos(b);ex=x;ey=y}
   if(m.p.y-S.g(m.p.x+m.v.x*2,m.p.z+m.v.z*2)<160){if(easy)ey=.3;else{ex=.4*m.rt.y;ey=.4*m.u.y}}H.push([ex,ey,D,S.lock.on]);if(H.length>lag*60)H.shift();const[x,y,d,on]=H[0];
   if((hold-=dt)<=0){const dz=.03,p=kx,q=ky;if(easy){kx=Math.abs(x)>dz?Math.sign(x):0;ky=Math.abs(y)>dz?Math.sign(y):0}else{const re=Math.atan2(x,y);const o=Math.hypot(x,y);if(o<.12){kx=0;ky=Math.abs(y)>dz?Math.sign(y):0;c.yy=0}else{kx=Math.abs(re)>.25?Math.sign(re):0;ky=Math.abs(re)<.9?1:0}}if(kx!==p||ky!==q)hold=.08+Math.random()*.07}
   if(!easy&&Math.hypot(x,y)<.12)c.y=Math.abs(x)>.03?Math.sign(x):0;
   const e=Math.hypot(x,y);c.t=e>.7?0:d>1000?1:d<350?-1:0;if(e>.8&&(S.t%5)<2)c.hg=1;
   if(D<1500){near+=dt;const k=Math.min(9,Math.hypot(ex,ey)/.1|0);HI[k]=(HI[k]||0)+dt;SP[k]=(SP[k]||0)+dt*m.sp;MD[g.ai?.m||'-']=(MD[g.ai?.m||'-']||0)+dt}tt+=dt;if(how!=='msl'&&d<1500&&e<.09)fire=.35;if((fire-=dt)>0)c.gun=1;mt-=dt;if(how!=='gun'&&mt<=0&&(on||(e<.2&&Math.random()<dt*.15))){c.msl=1;mt=1.2+Math.random()*2}}
  const mv=(a,b)=>{const s=Math.sign(b)!==Math.sign(a)&&b?9:b?4.6:7;return a+(b-a)*Math.min(1,dt*s*1.6)};sx=mv(sx,kx);sy=mv(sy,ky);c.r=sx;c.p=sy;S.control(c,dt);S.step(dt)}
 const s=S.st;R.push([s.gunh,s.gun,s.hitm,s.shot,s.kill+s.gk,S.t,near,kt[0]??T,S.over]);if(process.env.V)console.log(kt.join(),JSON.stringify(cnt))}
const z=i=>R.reduce((a,b)=>a+b[i],0);console.log(`作戦${si} 難${dif} ${easy?'らく':'本格'} ${how} おくれ${lag}：機銃 ${(z(0)/Math.max(1,z(1))*100).toFixed(0)}%（${z(0)}/${z(1)}） 輪の中 ${(IN[0]/Math.max(1,IN[1])*100).toFixed(0)}% ミサイル ${(z(2)/Math.max(1,z(3))*100).toFixed(0)}%（${z(2)}/${z(3)}） 撃墜/分 ${(z(4)/z(5)*60).toFixed(2)} 近い時間 ${(z(6)/z(5)*100).toFixed(0)}% 最初の撃墜 ${(z(7)/R.length).toFixed(0)}秒 終わり ${R.map(r=>r[8]).join()}`);
if(process.env.V)console.log('角度0.1ごと',HI.map(x=>x|0).join(' '),'速さ',SP.map((x,i)=>x/HI[i]|0).join(' '),JSON.stringify(MD));