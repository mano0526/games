// 相手の 考え。自分の札と、だれでも 見える物（賭けた数・交換した枚数・のこりチップ）だけで 決める。ほかの人の札は 見ない
import {judge} from './poker.js';
// 性格：bl はったり, ag 攻め, lo 参加の ゆるさ, ch こわがり
export const STYLE={towa:{bl:.10,ag:.62,lo:-.03,ch:.5},jin:{bl:.24,ag:.55,lo:.0,ch:.35},koharu:{bl:.05,ag:.28,lo:.09,ch:.45},gou:{bl:.14,ag:.88,lo:.07,ch:.15},mio:{bl:.07,ag:.50,lo:-.02,ch:.6},luka:{bl:.16,ag:.42,lo:.05,ch:.4},shino:{bl:.20,ag:.60,lo:.0,ch:.4},leo:{bl:.18,ag:.78,lo:.06,ch:.2}};
// すてる札（場所の 一覧）
export function discard(h){const j=judge(h);if([4,5,6,8,9].includes(j.c))return [];if(j.c===7)return [];if(j.c===3||j.c===2)return [0,1,2,3,4].filter(i=>!j.use.includes(i));
 const S=[0,0,0,0];h.forEach(c=>S[c&3]++);const f=S.findIndex(v=>v===4);if(f>=0)return [h.findIndex(c=>(c&3)!==f)];if(j.c===1)return [0,1,2,3,4].filter(i=>!j.use.includes(i));
 for(let i=0;i<5;i++){const r=h.filter((_,k)=>k!==i).map(c=>c>>2).sort((a,b)=>a-b);if(new Set(r).size===4&&r[3]-r[0]===3&&r[3]<12)return [i]}
 const o=[0,1,2,3,4].sort((a,b)=>(h[b]>>2)-(h[a]>>2));return (h[o[0]]>>2)>=11&&(h[o[1]]>>2)>=9?o.slice(2):o.slice((h[o[0]]>>2)>=10?1:0)}
// 勝てる 見こみ：のこりの 札を くばって ためす。drew＝相手が 交換した 枚数（−1 まだ）
export function equity(h,op,done,N,R){const used=new Set(h);const D=[];for(let c=0;c<52;c++)if(!used.has(c))D.push(c);const x=done?[]:discard(h);let w=0;for(let k=0;k<N;k++){const n=op.length*10+5;for(let i=0;i<Math.min(n,D.length-1);i++){const j=i+R.int(D.length-i);[D[i],D[j]]=[D[j],D[i]]}let q=0;const me=h.slice();for(const i of x)me[i]=D[q++];const s=judge(me).s;let win=1;for(const o of op){let y=D.slice(q,q+5);q+=5;if(q>40)q=5;
   // 参加している人は それなりの 札を 持っている：弱い札なら もう1組 ためす
   if(judge(y).c===0&&R()<.55){y=D.slice(q,q+5);q+=5;if(q>40)q=5}
   if(o===0){for(let t=0;t<3&&judge(y).c<2;t++){R.mix(y);const e=D.slice(q,q+5);q+=5;if(q>40)q=5;if(judge(e).s>judge(y).s)y=e}}else if(o<0||o>0){const z=discard(y);for(const i of z)y[i]=D[q++];if(q>40)q=5}
   const t=judge(y).s;if(t>s){win=0;break}if(t===s)win*=.5}w+=win}return w/N}
const LV=[{n:24,no:.17,aw:0,bl:1.5},{n:80,no:.07,aw:.5,bl:.9},{n:200,no:.02,aw:1,bl:1}];
export function pokerAI(g,i,R){const p=g.P[i],L=LV[p.lv??1],S=STYLE[p.ch]||STYLE.towa;
 if(g.ph==='draw'){let x=discard(p.cards);if(p.lv===0&&R()<.3&&x.length)x=x.slice(0,Math.max(1,x.length-1));else if(p.lv===2&&p.bluff&&judge(p.cards).c===0)x=[];return {t:'draw',x}}
 const c=g.can(i),op=g.P.filter((q,j)=>j!==i&&!q.fold).map(q=>g.ph==='bet2'?q.drew:-1);let eq=equity(p.cards,op,g.ph==='bet2',L.n,R)+(R()-.5)*2*L.no;const fair=1/(op.length+1),pot=g.pot,odd=c.call/(pot+c.call||1);
 // 相手の 強気を 読む：上のせした人が いれば 見こみを 下げる
 if(g.last>=0&&g.last!==i&&L.aw){const q=g.P[g.last],size=q.bet/Math.max(1,pot-q.bet);eq-=L.aw*(.05+.09*Math.min(1.5,size))*(1-(STYLE[q.ch]?.bl||.12)*1.5)}
 if(g.ph==='bet1')p.bluff=0;const all=p.chips+p.bet,risk=c.call/Math.max(1,p.chips),short=p.chips<g.ante*6; // のこりが 少ない＝勝負か 降りるか
 const bl=R()<S.bl*L.bl*(op.length<3?1:.45)&&risk<.35;if(bl&&g.ph==='bet1')p.bluff=1;
 const to=f=>{const v=Math.round((g.high+f*(pot+c.call))/5)*5;return Math.max(c.lo,Math.min(c.hi,v))};const strong=eq>fair+.24+.10*(1-S.ag)||eq>.72,good=eq>fair+.09;
 if(c.check){if(c.raise&&(strong||good&&R()<S.ag||bl||p.bluff&&g.ph==='bet2'&&R()<.8))return {t:'raise',to:strong&&short?c.hi:to(strong?.55+R()*.35:.35+R()*.25),b:!good};return {t:'call'}}
 const need=odd+.03+S.ch*.10*Math.min(1,risk*1.4)-S.lo;
 if(c.raise&&(eq>need+.22&&strong&&R()<.35+S.ag*.6||bl&&R()<.35))return {t:'raise',to:short||eq>.86&&risk>.4?c.hi:to(.6+R()*.5),b:!good};
 if(short&&eq>fair+.05)return {t:'call'};if(eq>need)return {t:'call'};return {t:'fold'}}
// 1回の 番（3投まで）で 目 p に 勝つ・分ける 見こみ（全部の 目を 数えた値から）
const W=(()=>{const c={};let a=0;for(let x=1;x<7;x++)for(let y=1;y<7;y++)for(let z=1;z<7;z++){const s=[x,y,z].sort();const k=s[0]===s[2]?99:s.join('')==='456'?98:s.join('')==='123'?-1:s[0]===s[1]?s[2]:s[1]===s[2]?s[0]:0;c[k]=(c[k]||0)+1/216}const n=c[0];const f=1+n+n*n;const o={0:n*n*n};for(const k in c)if(k!=='0')o[k]=c[k]*f;return o})();
export const chinOdds=p=>{let w=0,t=0;for(const k in W){if(+k>p)w+=W[k]*(+k===99?3.3:+k===98?2:1);if(+k===p)t+=W[k]}let l=0;for(const k in W)if(+k<p)l+=W[k]*(+k===-1?2:1);return {w,t,l,ev:w-l}};
export function chinAI(g,i,R){const p=g.P[i],S=STYLE[p.ch]||STYLE.towa,lv=p.lv??1;
 if(g.ph==='bet'){const cap=Math.min(p.chips,g.cap(i)),k=[.10+.22*R(),.08+.10*S.ag+.08*R(),.10+.10*S.ag][lv]*(p.chips>p.start*1.3?1.35:p.chips<p.start*.45?.7:1);return {t:'bet',v:Math.max(Math.min(g.o.min,p.chips),Math.min(cap,Math.round(p.chips*k/10)*10))}}
 if(g.ph==='push'){const o=chinOdds(g.P[g.oya].me.r);let ev=o.ev+(R()-.5)*[1.1,.35,.03][lv]+S.lo*.5;const big=p.bet/Math.max(1,p.chips);if(ev<-.5-(1-big)*.04+S.ch*.04&&g.o.fold!==0)return {t:'fold'};if(g.canPush(i)&&ev>.06+.30*(1-S.ag)*(lv===2?.3:1)+big*.2)return {t:'push'};return {t:'ride'}}
 return {t:'roll'}}
