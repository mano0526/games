// テキサスホールデム：手札 2枚＋場の 5枚。7枚から いちばん 強い 5枚。賭けの しくみは poker.js を そのまま 使う
// 参加料の かわりに、親の 左の 2人が 始めの 賭け（小＝半分・大）を 出す
import {Poker,judge} from './poker.js';import {STYLE} from './ai.js';
// 5〜7枚の 強さ（judge の s と 同じ 物さし）を 早く
const top=(m,n,o=[])=>{for(let r=12;r>=0&&o.length<n;r--)if(m>>r&1)o.push(r);return o},st=m=>{for(let r=12;r>=4;r--)if((m>>(r-4)&31)===31)return r;return (m&0x100f)===0x100f?3:-1},pk=(c,k)=>{let s=c;for(let i=0;i<5;i++)s=s*13+(k[i]||0);return s};
export function power7(h){const n=Array(13).fill(0),S=[0,0,0,0],q=[0,0,0,0];let m=0;for(const c of h){const r=c>>2,s=c&3;n[r]++;S[s]|=1<<r;q[s]++;m|=1<<r}
 const f=q.findIndex(v=>v>=5);if(f>=0){const t=st(S[f]);if(t>=0)return pk(t===12?9:8,[t])}let a4=-1,a3=-1,b=-1,p2=-1;for(let r=12;r>=0;r--){if(n[r]===4&&a4<0)a4=r;else if(n[r]===3&&a3<0)a3=r;else if(n[r]>=2){if(b<0)b=r;else if(p2<0)p2=r}}
 const no=(x,k)=>top(m&~x.reduce((a,r)=>a|1<<r,0),k);if(a4>=0)return pk(7,[a4,...no([a4],1)]);if(a3>=0&&b>=0)return pk(6,[a3,b]);if(f>=0)return pk(5,top(S[f],5));const t=st(m);if(t>=0)return pk(4,[t]);if(a3>=0)return pk(3,[a3,...no([a3],2)]);if(b>=0&&p2>=0)return pk(2,[b,p2,...no([b,p2],1)]);if(b>=0)return pk(1,[b,...no([b],3)]);return pk(0,top(m,5))}
// いちばん 強い 5枚：{c,s,name, use 手札の 場所, ub 場の 場所}
export function best(hand,bd){const A=[...hand,...bd],n=A.length;if(n<5){const p=n===2&&A[0]>>2===A[1]>>2;return n<2?null:{c:p?1:0,s:0,name:p?'ワンペア':'ハイカード',use:[],ub:[]}}let b=null,bi;const pick=(k,s)=>{if(k.length===5){const j=judge(k.map(i=>A[i]));if(!b||j.s>b.s){b=j;bi=k}return}for(let i=s;i<n;i++)pick([...k,i],i+1)};pick([],0);const u=b.use.map(i=>bi[i]);return {...b,use:u.filter(i=>i<hand.length),ub:u.filter(i=>i>=hand.length).map(i=>i-hand.length)}}
export class Holdem extends Poker{
 constructor(s,o={}){super(s,{...o,x:0});this.k='hold';this.bd=[];this.fl=0;this.face=0}
 get bb(){return this.ante*2}
 get high(){return Math.max(this.ph==='bet1'?this.fl:0,...this.P.map(p=>p.bet))}
 waiting(){return (this.ph==='bet1'||this.ph==='bet2')&&this.turn>=0?[this.turn]:[]}
 free(){return this.P.filter(p=>!p.fold&&!p.all)}
 step(){if(this.over)return;if(this.ph==='open1'){this.ph='bet1';return this.open()}if(this.ph==='next')return this.street();return super.step()}
 begin(){this.hand++;const n=this.P.length;do{this.dealer=(this.dealer+1)%n}while(!this.P[this.dealer].chips);this.deck=this.rnd.mix([...Array(52).keys()]);this.trash=[];this.bd=[];this.face=0;this.last=-1;this.extra=0;this.gift();for(const p of this.P){p.fold=p.out=p.chips<=0;p.cards=[];p.bet=p.put=0;p.all=false;p.drew=-1;p.act=0;p.say='';p.res=null;p.rs=0}
  this.emit('hand',this.hand,this.dealer,this.bb);const L=this.seq(this.dealer).filter(i=>!this.P[i].fold);
  // 2人の 時は 親が 小さい方
  const a=L.length===2?[this.dealer,L[0]]:[L[0],L[1]];this.big=a[1];const B=a.map((i,k)=>{const p=this.P[i],v=Math.min(k?this.bb:this.ante,p.chips);p.chips-=v;p.bet=p.put=v;if(!p.chips)p.all=true;return [i,v]});this.emit('blind',B);this.give();
  for(let r=0;r<2;r++)for(const i of L)this.P[i].cards.push(this.deck.pop());for(const i of L)this.P[i].cards.sort((x,y)=>y-x);this.emit('hdeal',L);this.fl=this.free().length>1?this.bb:0;this.ph='open1'}
 open(){const f=this.ph==='bet1';if(!f)for(const p of this.P)p.bet=0;for(const p of this.P){p.act=0;if(p.say!=='fold')p.say=''}this.last=f?this.big:-1;this.min=this.bb;this.turn=f?this.big:this.dealer;this.emit('open','hold');this.pass()}
 pass(){const F=this.free(),h=this.high;if(!F.length||F.length===1&&F[0].bet>=Math.max(...this.P.map(p=>p.bet)))return this.close();super.pass()}
 close(){this.turn=-1;if(this.live()<2)return this.finish(false);this.ph=this.bd.length<5?'next':'show';if(this.ph==='next'&&this.free().length<2&&!this.face){this.face=1;this.emit('allopen',this.P.map((p,i)=>p.fold?null:[i,p.cards]).filter(Boolean))}}
 street(){this.deck.pop();const j=this.bd.length,c=[];for(let k=j?1:3;k--;)c.push(this.deck.pop());this.bd.push(...c);this.emit('board',j,c,this.face);if(this.face){for(const p of this.P)p.bet=0;if(this.bd.length===5)this.ph='show';return}this.ph='bet2';this.open()}
 act(i,a){const r=super.act(i,a);if(!r&&a.t==='raise')this.P[i].rs++;return r}
 showdown(){for(const p of this.P)if(!p.fold)p.res=best(p.cards,this.bd);this.emit('hshow',this.P.map((p,i)=>p.fold?null:[i,p.cards,p.res]).filter(Boolean),this.face);this.finish(true)}
 view(i){const v=super.view(i);v.k='hold';v.ante=this.hand?this.bb:this.o.ante*2;v.bd=this.bd.slice();v.high=this.high;v.wait=this.waiting();v.big=this.big;v.face=this.face;if(this.face)v.P.forEach((p,j)=>{if(!this.P[j].fold)p.cards=this.P[j].cards});return v}
}
// 勝てる 見こみ：のこりの 札を くばって ためす。op＝相手ごとの 強気（0〜。大きいほど 強い手を 持っていそう）
const good=(a,b)=>{const x=Math.max(a>>2,b>>2),y=Math.min(a>>2,b>>2);return x===y?.5+x*.042:x*.035+y*.018+((a&3)===(b&3)?.05:0)+(x-y<3?.04:0)};
export function eqHold(h,bd,op,N,R){const u=new Set([...h,...bd]),D=[];for(let c=0;c<52;c++)if(!u.has(c))D.push(c);let w=0;const need=5-bd.length,n=D.length;const draw=k=>{const j=k+R.int(n-k),t=D[k];D[k]=D[j];D[j]=t;return D[k]};
 for(let t=0;t<N;t++){let k=0;const O=op.map(g=>{let a=draw(k),b=draw(k+1);for(let q=0;q<4&&g>0;q++){const v=bd.length>2?(power7([a,b,...bd])/371293|0)*.28+good(a,b)*.45:good(a,b);if(v>=.22+g*.13+(R()-.5)*.16)break;a=draw(k);b=draw(k+1)}k+=2;return [a,b]});const B=bd.slice();for(let q=0;q<need;q++)B.push(draw(k++));const s=power7([...h,...B]);let r=1;for(const o of O){const e=power7([...o,...B]);if(e>s){r=0;break}if(e===s)r*=.5}w+=r}return w/N}
const LV=[{n:30,no:.15,rd:0,bl:1.3},{n:110,no:.055,rd:.6,bl:.9},{n:260,no:.012,rd:1,bl:1}];
export function holdAI(g,i,R){const p=g.P[i],L=LV[p.lv??1],S=STYLE[p.ch]||STYLE.towa,c=g.can(i),O=g.P.map((q,j)=>j!==i&&!q.fold?j:-1).filter(j=>j>=0),f=g.ph==='bet1',pot=g.pot;
 // 相手の 動きから 手の 強さを 読む（弱い相手は 読まない）
 const read=O.map(j=>L.rd*Math.min(2.4,g.P[j].rs*(1-(STYLE[g.P[j].ch]?.bl||.12))+(g.P[j].say==='call'?.3:0)));let eq=eqHold(p.cards,g.bd,read,L.n,R)+(R()-.5)*2*L.no;const n=O.length,fair=1/(n+1),odd=c.call/(pot+c.call||1),risk=c.call/Math.max(1,p.chips),short=p.chips+p.bet<g.bb*7;
 const late=g.seq(g.dealer).filter(j=>!g.P[j].fold).pop()===i?1:0,bl=R()<S.bl*L.bl*(n<3?1:.35)*(late&&p.lv===2?1.5:1)&&risk<.22;
 const to=k=>{const v=Math.round((g.high+k*(pot+c.call))/5)*5;return Math.max(c.lo,Math.min(c.hi,v))},hot=eq>fair+.20+.08*(1-S.ag),fine=eq>fair+.07;
 if(short&&f&&c.raise&&eq>fair+.10)return {t:'raise',to:c.hi};
 if(c.check){if(c.raise&&(hot&&R()<.88||fine&&R()<S.ag*.55||bl))return {t:'raise',to:to(hot?.5+R()*.35:.4+R()*.2),b:!fine};return {t:'call'}}
 const need=odd+.02+S.ch*.07*Math.min(1,risk*1.6)-S.lo*.6-(f&&c.call<=g.bb?.03:0);
 if(c.raise&&p.rs<3&&(eq>need+.20&&hot&&R()<.35+S.ag*.55||bl&&R()<.35))return {t:'raise',to:eq>.8&&risk>.35?c.hi:to(.6+R()*.45),b:!fine};
 return {t:eq>need?'call':'fold'}}
