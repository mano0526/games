// 役割戦の 段位と 記録（決まりだけ。画面なし）。S.rr に 入れる
import {HERO} from './hero.js';
export const RK=['小潮','中潮','大潮','荒潮','渦潮','鉄潮'],RC=['#8d9aa3','#6fa7c9','#4fc3b4','#e08a45','#b985e8','#e6c15a'],TOP=1800;
// 点 0〜1799 → 段（6つ×3）。鉄潮 三 の 上は 青天井
export const rk=p=>{const i=Math.min(17,Math.max(0,Math.floor(p/100)));return {t:i/3|0,s:i%3,i,n:RK[i/3|0]+' '+['一','二','三'][i%3],c:RC[i/3|0],p:i===17?p-1700:p%100}};
export const CAP=[600,1200,1e9,1e9];/* 弱い相手だけでは 荒潮へ 行けない・普通だけでは 渦潮へ 行けない */
const WN=[14,22,32,28],LS=[18,15,11,13];
export const fresh=()=>({pt:0,b:0,p:0,w:0,k:0,d:0,rv:0,un:0,ws:0,h:{},m:{}});
const num=v=>Number.isFinite(v)&&v>=0?Math.floor(v):0;
export const fix=r=>{const o=fresh();if(r&&typeof r==='object'){for(const k in o)if(typeof o[k]==='number')o[k]=num(r[k]);for(const h of HERO){const q=r.h&&r.h[h.k];if(q)o.h[h.k]={p:num(q.p),w:num(q.w),k:num(q.k),un:num(q.un),rv:num(q.rv)}}for(const i in r.m||{})if(/^\d{1,2}$/.test(i))o.m[i]={p:num(r.m[i].p),w:num(r.m[i].w)}}return o};
// 働き 0〜1：1分あたりの 撃破・手助け・起こした・ウルト
export const work=(m,min)=>Math.min(1,(m.k+m.a*.5+m.rv*1.3+m.un*.6)/Math.max(1,min)/3.4);
// w＝0 勝ち／1 負け／-1 引き分け、lv＝0〜2（3＝オンライン）
export function add(r,w,lv,m,map,min){const L=Math.max(0,Math.min(3,lv|0)),g=work(m,min),a=r.pt;let d=w===0?WN[L]+Math.round(g*8)+Math.min(9,r.ws*3):w>0?-Math.round(LS[L]*(1-g*.6)):Math.round(g*5);
 if(d>0)d=Math.max(0,Math.min(d,Math.max(0,CAP[L]-r.pt)));let p=Math.max(0,r.pt+d);if(d<0)p=Math.max(p,Math.floor(rk(r.pt).i/3)*300);/* 大きな 段からは 落ちない */
 r.pt=p;r.b=Math.max(r.b,p);r.p++;r.k+=m.k;r.d+=m.d;r.rv+=m.rv;r.un+=m.un;r.ws=w===0?r.ws+1:w>0?0:r.ws;if(w===0)r.w++;const k=HERO[m.hr].k,h=r.h[k]=r.h[k]||{p:0,w:0,k:0,un:0,rv:0};h.p++;h.k+=m.k;h.un+=m.un;h.rv+=m.rv;const q=r.m[map]=r.m[map]||{p:0,w:0};q.p++;if(w===0){h.w++;q.w++}
 return {a,b:p,d:p-a,up:rk(p).i>rk(a).i,cap:w===0&&p>=CAP[L]&&CAP[L]<1e9}}
// 段の しるし：波の数＝1〜3、形＝大きな段
export const badge=(p,c='bdg')=>{const q=rk(p),w=[];for(let i=0;i<=q.s;i++)w.push(`<path d="M13 ${43-i*8}q6.300 -7 12.600 0t12.600 0t12.600 0" stroke-width="3.600"/>`);const f=['M32 5L56 16V38Q54 54 32 60Q10 54 8 38V16Z'];return `<svg class="${c}" viewBox="0 0 64 64"><path d="${f[0]}" fill="#12171a" stroke="${q.c}" stroke-width="3.400"/><g fill="none" stroke="${q.c}" stroke-linecap="round">${w.join('')}</g>${q.t>2?`<path d="M20 14l12 -6l12 6" fill="none" stroke="${q.c}" stroke-width="2.600"/>`:''}${q.t>4?`<circle cx="32" cy="18" r="3.400" fill="${q.c}"/>`:''}</svg>`};
