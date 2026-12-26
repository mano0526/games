// 思いがけない できごと：泥棒・火事・目利きの客。決まりだけ（画面は jikenv.js）
import * as RL from './kimari.js';
// どれも 先に 気づけて、手を打てば 取りもどせる。ほうっておいた時だけ 損をする。
export const EXTRA={
 doro:{n:'？',k:'',x:1,pat:999,eat:1,w:[1,1,1,1],v:'無',tip:0},
 hyo:{n:'白洲さん',k:'目利きの客',x:1,pat:100,eat:30,w:[1.4,1.4,1.2,1.6],hard:1,v:'渋',tip:0,rep:1,pf:[1,3,4,2]}};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ON=1;
export const REG=[2.13,.94];                                  // 金庫の 前（客席がわ、つけ台の 右はし）
const DOORX=1.62;
export function plan(S,k,len){const s=S.s;S.jk={};if(!ON||k!=='night'||s.day<4)return;const r=S.R(),q=s.jd||0;   // 1晩に 多くて 1つ。3晩 なければ 必ず
 if(r<.30||s.day-q>=4){const L=['doro','hyo','fire'].filter(x=>x!==s.jl&&!(x==='doro'&&!RL.get(s,'d'))&&!(x==='fire'&&!RL.get(s,'h')));if(!L.length)return;const w=L[S.R()*L.length|0];S.jk={w,at:len*(w==='hyo'?.25+.3*S.R():.35+.35*S.R())};s.jd=s.day;s.jl=w}}
export function jstep(S,dt,HD){const V=S.svc,J=S.jk;if(V&&J&&J.w&&!J.on&&V.t>=J.at){
  if(J.w==='fire'){J.on=1;if(!S.fire)ignite(S,'pot')}
  else if(!V.closed&&!S.cs.some(c=>c.who===J.w)){J.on=1;const c=S.spawn(J.w);if(J.w==='doro'){c.st='thin';c.sp=1.05;c.hp=2;c.loot=0;c.path=[[DOORX,4.55+HD],[DOORX,2.75+HD],[2.13,1.95],REG]}}}
 // 火の元：こげきった 餃子・水の ない 強火の 寸胴
 if(ON&&!S.fire&&V&&V.t>1&&RL.get(S.s,'h')){if(S.pan&&S.pan.t>38){S.pan=null;ignite(S,'pan')}else{const p=S.s.pots[0];if(p.heat===3&&p.w<.6){S.dry=(S.dry||0)+dt;if(S.dry>9){S.dry=0;p.heat=0;ignite(S,'pot')}}else S.dry=0}}
 const f=S.fire;if(f){f.t+=dt;if(f.t>3)f.v=Math.min(1,f.v+dt*.032);if(f.wet>0)f.wet-=dt;if(f.v>=1){S.fire=null;const c=Math.min(3000,Math.max(0,S.s.money));S.s.money-=c;S.day.cost+=c;S.rep(-.15);S.e('burnt',{v:c})}
  else if(f.v>.35)for(const c of S.cs)if(c.st==='wait'||c.st==='ask')c.wait+=dt*.6}}
export function ignite(S,at){S.fire={at,v:.06,t:0,wet:0};S.e('fire',{at})}
// 消火器：a＝かけた 秒
export function spray(S,a){const f=S.fire;if(!f)return 'gone';f.v-=cl(a,0,.5)*.42;f.wet=.3;if(f.v<=0){const q=f.t<14;S.fire=null;if(q)S.rep(.04);S.e('out',{q:q?1:0});}return 0}
// なると手裏剣。ねらった 相手に 当たる（ねらうのが 腕前）
export function toss(S,id){const c=S.cs.find(c=>c.id===id);if(!c||c.who!=='doro'||c.hp<=0||c.st==='gone')return 'gone';if(S.s.stock.naruto>0)S.s.stock.naruto--;c.hp--;S.e('hit',{c,n:c.hp});
 if(c.hp<=0){const v=c.loot;S.s.money+=v;c.loot=0;S.s.money+=1000;S.day.tips+=1000;S.rep(.06);c.st='thout';c.t=0;c.path=[];S.e('caught',{c,v})}else{c.stn=.8}return 0}
export function tstep(S,c,dt,HD){if(c.stn>0){c.stn-=dt;c.v=0;return}const out=()=>[[2.13,2.0],[DOORX,2.8+HD],[DOORX,4.2+HD],[-7.5,5.2+HD]];switch(c.st){
 case'thin':if(S.walk(c,dt)){c.st='thgrab';c.t=0;c.h=Math.PI;S.e('grabbing',{c})}break;
 case'thgrab':if(c.t>3){const v=Math.max(500,Math.min(6000,Math.round(S.s.money*.18/100)*100));c.loot=Math.min(v,Math.max(0,S.s.money));S.s.money-=c.loot;c.st='thrun';c.sp=2.5;c.path=out();S.e('stole',{c,v:c.loot})}break;
 case'thrun':if(c.z>4.2+HD){S.day.cost+=c.loot;S.e('away',{c,v:c.loot});c.st='gone';c.t=0;break}S.walk(c,dt);break;
 case'thout':if(c.t<1.6){c.v=0;break}if(!c.path.length&&!c.ru){c.ru=1;c.sp=1.7;c.path=out().slice(c.z<2.4?0:1)}if(c.path.length)S.walk(c,dt);else{c.st='gone';c.t=0}}}
// 目利きの客が 帰る時：点で 評判が 動く。良ければ 2日 客が ふえる
export function review(S,c,r){const s=S.s,q=r.s>=84?2:r.s>=66?1:0;if(q===2){S.rep(.28);s.buzz=2}else if(q===1)S.rep(.08);else S.rep(-.12);S.day.rv={q,s:Math.round(r.s)};S.e('review',{c,q})}
