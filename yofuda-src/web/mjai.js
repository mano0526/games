// 麻雀の 相手の 考え。見えている 物だけで 決める（ほかの人の 手牌は 見ない）
// 弱い＝手なり・守らない・役の ない 鳴きも する／普通＝受け入れと ドラ・危ない時は 安全な牌／強い＝おし引き・役の 見こみ・点の じょうきょう
import {RED,cnt,sh,shN,waits,yao,nextT} from './mjcalc.js';
const suitOK=(c,s)=>c.map((v,t)=>t>26||(t/9|0)===s?v:0),simp=c=>c.map((v,t)=>yao(t)?0:v);
// 鳴いた手：役が つく 道の うち いちばん 近い 数と、その道
export function plan(c,m,sw,rw){const k=m.length;let b=[9,''];const up=(v,n)=>{if(v<b[0])b=[v,n]};const yh=t=>t>30||t===sw||t===rw;
 if(m.some(x=>x.k!=='chi'&&yh(x.b)))up(shN(c,k),'役牌');for(let t=27;t<34;t++)if(yh(t)&&c[t]>1&&k<4){const v=c[t];c[t]=Math.max(0,v-3);up(shN(c,k+1)+(v>2?0:1),'役牌');c[t]=v}
 if(m.every(x=>x.k==='chi'?x.b%9>0&&x.b%9<6:!yao(x.b)))up(shN(simp(c),k),'断幺九');
 for(let s=0;s<3;s++)if(m.every(x=>x.b>26||(x.b/9|0)===s))up(shN(suitOK(c,s),k),'混一色');
 if(m.every(x=>x.k!=='chi')){let n=4-k,d=-1,pr=0;const q=c.filter(Boolean).sort((a,b)=>b-a);for(const v of q){if(n>0){d+=Math.max(0,3-v);n--}else if(!pr){d+=v>1?0:1;pr=1}}d+=n*3+(pr?0:2);up(d,'対々和')}return b}
const eff=(c,m,sw,rw,cl)=>cl?sh(c,m.length):plan(c,m,sw,rw)[0];
// 見えた 枚数
export function seen(g,i){const s=new Array(34).fill(0);const p=g.P[i];for(const x of p.h)s[x>>2]++;if(p.d>=0)s[p.d>>2]++;for(const q of g.P){for(const r of q.r)if(r.by<0)s[r.id>>2]++;for(const m of q.m)for(const x of m.ids)s[x>>2]++}for(const d of g.dora)s[d>>2]++;return s}
// t を その人に 切る 危なさ 0〜12
function risk(t,q,s,left){if(q.sf?.has(t)||q.r.some(r=>r.id>>2===t))return 0;if(t>26)return [5,4,2,.4,0][Math.min(4,s[t])];const v=t%9,f=t-v,gen=x=>x<0||x>8?1:q.sf.has(f+x);const lo=v-3>=0?gen(v-3):1,hi=v+3<9?gen(v+3):1;const base=v===0||v===8?4:v===1||v===7?6.5:9;let r=lo&&hi?(v===0||v===8?1.4:2.6):(v>2&&v<6&&(lo||hi))?base*.62:base;
 // 両がわの 牌が 4枚 見えていれば 両面は ない
 const w=x=>x>=0&&x<9&&s[f+x]>=4;if(w(v-1)||w(v+1))r*=.55;return r+(s[t]?-.2*s[t]:0)}
export const threats=(g,i)=>g.P.map((q,j)=>j===i?0:q.ri?1:q.m.filter(m=>m.k!=='akan').length>2?.65:0);
export function danger(g,i,t,s){let r=0;threats(g,i).forEach((k,j)=>{if(k)r=1-(1-r)*(1-Math.min(.9,k*risk(t,g.P[j],s,g.left)/14))});return r}
// 切る 牌を くらべる。{id, s あと いくつ, u 受け入れ枚数, d 危なさ, v}
export function rank(g,i,lv,R){const p=g.P[i],all=p.d>=0?[...p.h,p.d]:p.h.slice(),c=cnt(all),m=p.m,sw=g.wd(i),rw=g.rw,cl=m.every(x=>x.k==='akan'),S=seen(g,i),dr=g.dora.map(d=>nextT(d>>2)),out=[];
 for(const t of new Set(all.map(x=>x>>2))){if(p.ban?.includes(t))continue;const L=all.filter(x=>x>>2===t);const id=L.find(x=>!RED(x))??L[0];c[t]--;let s=eff(c,m,sw,rw,cl);if(!cl&&s>8)s=shN(c,m.length)+2;let u=0,sh2=0;if(lv>0||s<1)for(let x=0;x<34;x++){if(c[x]>3||S[x]>3)continue;if(x<27&&!c[x]&&!(x%9>0&&c[x-1])&&!(x%9<8&&c[x+1])&&!(x%9>1&&c[x-2])&&!(x%9<7&&c[x+2])&&s>1)continue;c[x]++;if(eff(c,m,sw,rw,cl)<s){u+=4-S[x];sh2++}c[x]--}
  c[t]++;let v=-s*100+u*(s===0?2.2:1.15);
  const yh=t>30||t===sw||t===rw;const near=t<27?(c[t-1]&&t%9>0?1:0)+(c[t+1]&&t%9<8?1:0):0;
  if(lv>0){v-=dr.filter(x=>x===t).length*(lv>1?13:9)+(RED(id)?11:0);for(const d of dr)if(d<27&&t<27&&(d/9|0)===(t/9|0)&&Math.abs(d-t)<3&&d!==t)v-=2.5;if(yh&&c[t]===1&&s>1&&S[t]<3)v-=g.left>50?5:1;if(yh&&c[t]===2)v-=9;if(t<27&&!yao(t)&&!near)v+=0;if(t<27)v-=(4-Math.abs(t%9-4))*.35;else if(!yh)v+=2}
  out.push({id,t,s,u,v,n:c[t]})}
 // 強い：あと1つの 時は、つぎの テンパイの 待ちの 広さまで 読む
 if(lv>1){const b=Math.min(...out.map(o=>o.s));if(b===1)for(const o of out.filter(o=>o.s===1).sort((a,b)=>b.v-a.v).slice(0,5)){c[o.t]--;let q=0;for(let x=0;x<34;x++){if(c[x]>3||S[x]>3)continue;c[x]++;if(eff(c,m,sw,rw,cl)<1){let w=0;for(let y=0;y<34;y++){if(!c[y]||y===x)continue;c[y]--;if(eff(c,m,sw,rw,cl)===0){const W=waits(c,m.length);let n=0;for(const z of W)n+=Math.max(0,4-S[z]);if(n>w)w=n}c[y]++}q+=(4-S[x])*Math.min(w,9)}c[x]--}c[o.t]++;o.v+=q*.32-o.u*.5}}
 const T=threats(g,i),th=Math.max(...T);if(th&&lv>0){const best=Math.min(...out.map(o=>o.s)),val=dr.reduce((a,d)=>a+(c[d]||0),0)+all.filter(RED).length+(cl?1:0);for(const o of out){o.d=danger(g,i,o.t,S);let w;if(lv===1)w=best===0?16:best===1?60:260;else{const push=(best===0?1:best===1?.36:.08)*(1+val*.16)*(g.oya===i?1.12:1)*(g.left<16&&best>0?.5:1);w=Math.min(1100,90/push);const rk=g.rank?.()[0]===i&&g.ky>=g.hands-1;if(rk)w*=1.7}o.v-=o.d*w*th}}
 if(lv===0)for(const o of out)o.v+=(R()-.5)*(o.s<1?8:26)+(o.t>26&&o.n===1?14:0)+(yao(o.t)&&o.n===1?6:0);else if(lv===1)for(const o of out)o.v+=(R()-.5)*14;return out.sort((a,b)=>b.v-a.v)}
export function mjAI(g,i,R){const p=g.P[i],lv=p.lv??1,o=g.opt(i),sw=g.wd(i),rw=g.rw;const th=Math.max(...threats(g,i));
 if(g.ph==='call'){if(o.ron)return {t:'ron'};const c=cnt(p.h),m=p.m,cl=m.every(x=>x.k==='akan'),t=g.cl.id>>2,now=eff(c,m,sw,rw,cl),yh=t>30||t===sw||t===rw;const S=seen(g,i),dr=g.dora.map(d=>nextT(d>>2));
  const val=dr.reduce((a,d)=>a+(c[d]||0)+(d===t?1:0),0)+p.h.filter(RED).length;if(lv>0&&th&&now>1)return {t:'pass'};
  let best=null;const chk=(k,L)=>L.forEach((q,x)=>{const d=c.slice();q.forEach(y=>d[y>>2]--);const b=k==='chi'?Math.min(t,q[0]>>2,q[1]>>2):t;const m2=[...m,{k,b}];if(g.o.kui===0&&!m2.some(x=>x.k!=='chi'&&(x.b>30||x.b===sw||x.b===rw)))return;const [s,n]=plan(d,m2,sw,rw);const raw=shN(d,m2.length);const r=q.filter(RED).length;let w=-s*10+r*3+(k==='pon'?1:0);if(lv===0){if(k==='pon'&&yh&&raw<=now)w=20;else if(raw<now&&R()<.22)w=5;else return}else{
     if(s>now||s===now&&!(k==='pon'&&yh&&s<3))return;const fast=s<=1||g.left<30,han=val+r+(n==='役牌'?1:n==='混一色'?2:n==='対々和'?2:1);if(k!=='pon'||!yh){if(s>2)return;if(lv===2&&cl&&han<2&&!fast)return;if(lv===2&&cl&&now<=1&&s>0)return;if(lv===1&&s>1&&han<2&&R()<.6)return}else if(lv===2&&cl&&now>3&&val===0&&g.oya!==i&&R()<.5)return}if(!best||w>best.w)best={w,a:{t:k,x}}});
  if(o.pon?.length)chk('pon',o.pon);if(o.chi?.length)chk('chi',o.chi);return best?best.a:{t:'pass'}}
 if(o.tsumo)return {t:'tsumo'};const all=p.d>=0?[...p.h,p.d]:p.h.slice(),c=cnt(all),cl=p.m.every(x=>x.k==='akan');if(o.kyu&&sh(c,0)>(lv?3:2))return {t:'kyu'};
 if(o.kan.length&&(p.ri||lv===0&&R()<.7||!th))for(const t of o.kan){if(p.ri)return {t:'kan',y:t};const pon=p.m.some(m=>m.b===t&&m.k==='pon');const s0=eff(c,p.m,sw,rw,cl);const d=c.slice();d[t]=0;const s1=pon?(()=>{const e=c.slice();e[t]--;return eff(e,p.m,sw,rw,cl)})():eff(d,[...p.m,{k:'akan',b:t}],sw,rw,cl);if(s1<=s0&&(lv===0||s1<=(lv===2?1:2)))return {t:'kan',y:t}}
 if(p.ri)return {t:'cut',id:p.d};const L=rank(g,i,lv,R),b=L[0]||{id:p.d>=0?p.d:p.h[0]};
 if(o.riichi.includes(b.t)){c[b.t]--;const W=waits(c,p.m.length),S=seen(g,i),n=W.reduce((s,t)=>s+Math.max(0,4-S[t]),0);let go=lv===0?R()<.9:n>0;if(lv===2){if(n<1||g.left<5)go=false;const r=g.rank(),me=r.indexOf(i);if(g.ky>=g.hands-1&&me===0&&g.pt(i)-g.pt(r[1])>8000)go=false;if(th&&n<3&&g.left<30)go=false}if(go)return {t:'cut',id:b.id,ri:1}}
 return {t:'cut',id:b.id}}
