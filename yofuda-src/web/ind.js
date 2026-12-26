// インディアンポーカー：1枚だけ。自分の札だけ 見えない。賭けは 1回、いちばん 大きい数（A が 上）が 勝ち
// Aを 持って 降りると 罰金（参加料の 3つ分）を 山へ。賭けの しくみは poker.js を そのまま 使う
import {rng} from './rng.js';import {Poker,NUM} from './poker.js';import {STYLE} from './ai.js';
export const PEN=3;const SU='♠♥♦♣';export const cname=c=>NUM[c>>2]+SU[c&3];
// 札の 高さの 気もち：1 高い／-1 低い／0 まん中
export const mood=c=>c>>2>=9?1:c>>2<=3?-1:0;
// 自分の札が わからない時の 勝ち目：see＝見えている札 全部、op＝まだ 降りていない人の札
export function chance(see,op){const n=Array(13).fill(4);for(const c of see)n[c>>2]--;const T=n.reduce((a,b)=>a+b,0),m=Math.max(-1,...op.map(c=>c>>2)),k=op.filter(c=>c>>2===m).length;let w=0;for(let r=0;r<13;r++)w+=r>m?n[r]:r===m?n[r]/(k+1):0;return w/T}
export class Indian extends Poker{
 constructor(s,o={}){super(s,{up:4,...o,x:0});this.k='ind';this.extra=0}
 get pot(){return this.P.reduce((s,p)=>s+p.put,0)+(this.extra||0)}
 waiting(){return this.ph==='bet1'&&this.turn>=0?[this.turn]:[]}
 begin(){this.extra=0;super.begin();const e=this.ev.pop();for(const p of this.P){/* もとの しくみは 5枚を 強い順に ならべる。先頭を のこすと 高い札ばかりに なる */if(p.cards.length)p.cards=[this.deck.pop()];p.pen=0}this.emit('ideal',e[1],this.P.map(p=>p.cards[0]??-1));this.eyes(e[1])}
 // だれが だれの札を 見て どんな 顔を したか。強い相手ほど うその顔（.06／.24／.42）
 eyes(L){const c=L.filter(i=>this.P[i].cpu);if(!c.length)return;const h=L.filter(i=>!this.P[i].cpu),a=[],n=Math.min(c.length,L.length>3?2:1),C=this.rnd.mix(c.slice());for(let k=0;k<n;k++){const i=C[k],t=k===0&&h.length?this.rnd.pick(h):this.rnd.pick(L.filter(j=>j!==i&&!a.some(q=>q[1]===j)));if(t===undefined)continue;let m=mood(this.P[t].cards[0]);if(this.rnd()<[.06,.24,.42][this.P[i].lv??1])m=m?-m:this.rnd()<.5?1:-1;a.push([i,t,m])}this.emit('eye',a)}
 open(){for(const p of this.P){p.bet=0;p.act=0}this.last=-1;this.min=this.ante;const c=this.P.filter(p=>!p.fold&&!p.all).length;this.emit('open','ibet');if(c<2)return this.close();this.turn=this.dealer;this.pass()}
 close(){this.turn=-1;if(this.live()<2)return this.finish(false);this.ph='show'}
 act(i,a){const p=this.P[i];if(i===this.turn&&this.ph==='bet1'&&a?.t==='fold'){const top=p.cards[0]>>2===12;if(top&&this.o.pen!==0){p.pen=Math.min(p.chips,this.ante*PEN);p.chips-=p.pen;this.extra+=p.pen}this.emit('ifold',i,p.cards[0],p.pen);p.fold=true;p.say='fold';p.act=1;if(this.live()<2){this.turn=-1;this.finish(false)}else this.pass();return ''}return super.act(i,a)}
 showdown(){const L=this.P.map((p,i)=>p.fold?-1:i).filter(i=>i>=0),m=Math.max(...L.map(i=>this.P[i].cards[0]>>2));for(const i of L){const c=this.P[i].cards[0];this.P[i].res={c:0,s:c>>2,name:cname(c)}}this.emit('ishow',L.map(i=>[i,this.P[i].cards[0]]),L.filter(i=>this.P[i].cards[0]>>2===m));this.finish(true)}
 finish(sh){const x=this.extra;this.extra=0;super.finish(sh);const q=this.res.pots[0],n=q?q.win.length:0;if(x&&n){let r=x-Math.floor(x/n)*n;q.amt+=x;for(const i of q.win){const v=Math.floor(x/n)+(r-->0?1:0);const p=this.P[i];p.chips+=v;p.won+=v;p.net+=v}}else if(x)this.extra=x;for(const p of this.P)p.net-=p.pen||0;this.res.net=this.P.map(p=>p.net);this.res.card=this.P.map(p=>p.cards[0]??-1)}
 // 自分の札だけ −1。降りた人と 局の おわりは 見える
 view(i){const v=super.view(i),end=this.ph==='end';v.k='ind';v.wait=this.waiting();v.pen=this.o.pen===0?0:this.ante*PEN;v.P.forEach((p,j)=>{const q=this.P[j];p.cards=q.cards.length?[j!==i||q.fold||end?q.cards[0]:-1]:null;p.pen=q.pen|0});return v}
}
const LV=[{no:.20,k:0,bl:.9},{no:.07,k:.45,bl:1},{no:.015,k:1,bl:1.5}],sg=x=>1/(1+Math.exp(-x));
// 自分の札の 読み：数 r ごとの おもさ。ほかの人は 自分の札を 見て 動いている → その動きが 起きやすい r ほど 重い
export function read(g,i,k){const all=g.P.map((q,j)=>j!==i&&q.cards.length?j:-1).filter(j=>j>=0),n=Array(13).fill(4);for(const j of all)n[g.P[j].cards[0]>>2]--;if(!k)return n;return n.map((w,r)=>{if(!w)return 0;for(const j of all){const q=g.P[j],a=q.say;if(!a||a==='check'||a==='call')continue;const see=[...all.filter(o=>o!==j).map(o=>g.P[o].cards[0]),r*4],op=[...all.filter(o=>o!==j&&(!g.P[o].fold)).map(o=>g.P[o].cards[0]),r*4],c=chance(see,op),f=1/(op.length+1);w*=(a==='fold'?.12+.8*sg((f*.8-c)/.05):.16+.7*sg((c-f-.14)/.06))**k}return w})}
export function indAI(g,i,R){const p=g.P[i],L=LV[p.lv??1],S=STYLE[p.ch]||STYLE.towa,c=g.can(i),op=g.P.filter((q,j)=>j!==i&&q.cards.length&&!q.fold),W=read(g,i,L.k),T=W.reduce((a,b)=>a+b,0),m=Math.max(...op.map(q=>q.cards[0]>>2)),e=op.filter(q=>q.cards[0]>>2===m).length;
 let eq=0;for(let r=0;r<13;r++)eq+=W[r]/T*(r>m?1:r===m?1/(e+1):0);const pA=W[12]/T;eq+=(R()-.5)*2*L.no;const pot=g.pot,odd=c.call/(pot+c.call||1),fair=1/(op.length+1),risk=c.call/Math.max(1,p.chips);
 // はったりが きくか：いちばん 高い人から 見ても、ほかに 高い札が ある（本人は 自分の札を 知らない）
 const V=op.map(q=>q.cards[0]>>2).sort((a,b)=>b-a),hid=p.lv===2?(V[1]??-1)>=8&&g.last<0?1.5:.25:1,bl=R()<S.bl*L.bl*hid&&risk<.3,short=p.chips<g.ante*5;const to=f=>{const v=Math.round((g.high+f*(pot+c.call))/5)*5;return Math.max(c.lo,Math.min(c.hi,v))};
 if(c.check){if(c.raise&&(eq>fair+.16||eq>.62||bl))return {t:'raise',to:to(.4+R()*.35),b:eq<fair};return {t:'call'}}
 const need=odd+(p.lv===2?.02:S.ch*.10*Math.min(1,risk*1.4)-S.lo)-(g.o.pen===0?0:pA*g.ante*PEN/Math.max(1,pot));
 if(c.raise&&(eq>need+.24&&eq>fair+.18&&R()<.3+S.ag*.5||bl&&R()<.25))return {t:'raise',to:short&&eq>.5?c.hi:to(.5+R()*.4),b:eq<fair};
 return {t:eq>need||short&&eq>fair?'call':'fold'}}
