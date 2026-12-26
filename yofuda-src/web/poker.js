// 5枚の ポーカー（ドロー）。決まりだけ。画面は 知らない
// 札＝0〜51（数 = c>>2 → 0が2、12がA／マーク = c&3 → 0♠ 1♥ 2♦ 3♣）
import {rng} from './rng.js';import {topOf,fee} from './lead.js';
export const YAKU=['ハイカード','ワンペア','ツーペア','スリーカード','ストレート','フラッシュ','フルハウス','フォーカード','ストレートフラッシュ','ロイヤルフラッシュ'];
export const NUM=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
// 役：{c 役の番号, s くらべる数（大きい方が 強い）, use 役に なっている札の 場所, name}
export function judge(h){const cnt=Array(13).fill(0);for(const c of h)cnt[c>>2]++;const g=[];for(let r=12;r>=0;r--)if(cnt[r])g.push([cnt[r],r]);g.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
 const fl=h.every(c=>(c&3)===(h[0]&3));let st=-1;if(g.length===5){const r=g.map(x=>x[1]);if(r[0]-r[4]===4)st=r[0];else if(r[0]===12&&r[1]===3)st=3} // A2345 は 5が いちばん上
 let c,k=g.map(x=>x[1]);if(fl&&st>=0){c=st===12?9:8;k=[st]}else if(g[0][0]===4)c=7;else if(g[0][0]===3&&g[1][0]===2)c=6;else if(fl)c=5;else if(st>=0){c=4;k=[st]}else if(g[0][0]===3)c=3;else if(g[0][0]===2)c=g[1][0]===2?2:1;else c=0;
 let s=c;for(let i=0;i<5;i++)s=s*13+(k[i]||0);const n=[0,2,4,3,5,5,5,4,5,5][c],on=c===0?[g[0][1]]:c===1||c===3||c===7?[g[0][1]]:c===2?[g[0][1],g[1][1]]:null;
 return {c,s,name:YAKU[c],use:h.map((x,i)=>on?on.includes(x>>2)?i:-1:i).filter(i=>i>=0).slice(0,n||1),hi:NUM[c===1||c===2||c===3||c===7||c===6?g[0][1]:c===4||c===8?st:g[0][1]]}}
// 点だけ 早く
export const power=h=>judge(h).s;
// かけ金の 山分け：P=[{put,fold}]、順番 ord（親の左から）。score(i) 強さ。→ {pots:[{amt,elig,win,each}],gain[]}
export function split(P,ord,score){const n=P.length,put=P.map(p=>p.put),gain=Array(n).fill(0),pots=[];let back=null;
 // だれも 受けなかった 上のせ分は もどす
 const so=[...put.keys()].sort((a,b)=>put[b]-put[a]);if(n>1&&put[so[0]]>put[so[1]]){const d=put[so[0]]-put[so[1]];back=[so[0],d];put[so[0]]-=d;gain[so[0]]+=d}
 let low=0;for(const L of[...new Set(put.filter(v=>v>0))].sort((a,b)=>a-b)){const amt=put.reduce((s,v)=>s+Math.max(0,Math.min(v,L)-low),0),elig=[...P.keys()].filter(i=>!P[i].fold&&put[i]>=L);low=L;const q=pots[pots.length-1];if(!elig.length&&q){q.amt+=amt;continue}if(q&&q.elig.length===elig.length&&q.elig.every(i=>elig.includes(i)))q.amt+=amt;else pots.push({amt,elig})}
 for(const q of pots){const b=Math.max(...q.elig.map(score));q.win=ord.filter(i=>q.elig.includes(i)&&score(i)===b);const e=Math.floor(q.amt/q.win.length);let r=q.amt-e*q.win.length;for(const i of q.win){gain[i]+=e+(r>0?1:0);if(r>0)r--}}
 return {pots,gain,back}}
export class Poker{
 constructor(seats,o={}){this.o={ante:10,hands:8,up:3,x:1,...o};this.rd=0;this.rnd=rng(o.seed??1);this.P=seats.map(s=>({...s,start:s.chips,cards:[],bet:0,put:0,fold:true,all:false,drew:-1,act:0}));this.k='poker';this.hand=0;this.dealer=this.rnd.int(this.P.length);this.ph='wait';this.turn=-1;this.ev=[];this.over=false;this.extra=0}
 get ante(){return this.o.ante*(1+Math.floor((this.hand-1)/this.o.up))}
 get pot(){return this.P.reduce((s,p)=>s+p.put,0)+this.extra}
 // 首位の ご祝儀：山へ 足す。put には 入れない（入れると、受ける人が いない分として もどってしまう）
 gift(){const i=this.hand>1?topOf(this.P):-1,v=i<0?0:Math.min(this.P[i].chips-1,fee(this,i,this.o.ante));for(const p of this.P)p.gf=0;this.gi=v>0?[i,v]:null}
 give(){if(!this.gi)return;const [i,v]=this.gi,p=this.P[i];p.chips-=v;p.gf=v;this.extra+=v;this.emit('gift',i,v)}
 get high(){return Math.max(...this.P.map(p=>p.bet))}
 seq(from){const n=this.P.length;return Array.from({length:n},(_,i)=>(from+1+i)%n)}
 live(){return this.P.filter(p=>!p.fold).length}
 emit(t,...a){this.ev.push([t,...a])}
 // 次へ：人の返事が いらない時だけ 進む
 step(){if(this.over)return;switch(this.ph){case 'wait':return this.begin();case 'open1':this.ph='bet1';return this.open();case 'open2':this.ph='bet2';return this.open();case 'show':return this.showdown();case 'end':{this.ph='wait';const L=this.P.filter(p=>p.chips>0);if(this.hand>=this.o.hands||L.length<2){this.over=true;this.ph='over';this.emit('over')}}}}
 begin(){this.hand++;const n=this.P.length;do{this.dealer=(this.dealer+1)%n}while(!this.P[this.dealer].chips);this.deck=this.rnd.mix([...Array(52).keys()]);this.trash=[];this.rd=0;this.last=-1;this.extra=0;this.gift();for(const p of this.P){p.fold=p.chips<=0;p.out=p.fold;p.cards=[];p.bet=p.put=0;p.all=false;p.drew=-1;p.act=0;p.say='';p.res=null}
  this.emit('hand',this.hand,this.dealer,this.ante);for(const p of this.P)if(!p.fold){const a=Math.min(this.ante,p.chips);p.chips-=a;p.put=a;if(!p.chips)p.all=true}this.emit('ante',this.P.map(p=>p.put));this.give();const L=this.seq(this.dealer).filter(i=>!this.P[i].fold);for(let r=0;r<5;r++)for(const i of L)this.P[i].cards.push(this.deck.pop());for(const i of L)this.P[i].cards.sort((a,b)=>b-a);this.emit('deal',L);this.ph='open1'}
 open(){for(const p of this.P){p.bet=0;p.act=0}this.last=-1;this.min=this.ante;const c=this.P.filter(p=>!p.fold&&!p.all).length;this.emit('open',this.ph);if(c<2)return this.close();this.turn=this.dealer;this.pass()}
 pass(){const h=this.high;for(const i of this.seq(this.turn)){const p=this.P[i];if(p.fold||p.all)continue;if(!p.act||p.bet<h){this.turn=i;this.emit('turn',i);return}}this.close()}
 close(){this.turn=-1;if(this.live()<2)return this.finish(false);if((this.ph==='bet1'||this.ph==='bet2')&&this.rd<this.o.x){this.rd++;for(const p of this.P)p.drew=-1;this.ph='draw';this.turn=this.dealer;return this.nextDraw()}this.ph='show'}
 nextDraw(){for(const i of this.seq(this.turn)){const p=this.P[i];if(!p.fold&&p.drew<0){this.turn=i;this.emit('turn',i);return}}this.turn=-1;this.ph='open2'}
 can(i){const p=this.P[i],h=this.high,call=Math.min(h-p.bet,p.chips),lo=Math.min(p.chips+p.bet,h+this.min),hi=p.chips+p.bet;return {call,check:h===p.bet,lo,hi,raise:hi>h&&this.P.some((q,j)=>j!==i&&!q.fold&&!q.all)}}
 // a：{t:'fold'|'call'|'raise',to}|{t:'draw',x:[場所]}。できなければ 理由の文
 act(i,a){const p=this.P[i];if(i!==this.turn||!p||!a)return 'あなたの番では ない';
  if(this.ph==='draw'){if(a.t!=='draw'||!Array.isArray(a.x))return '交換する札を えらぶ番';const x=[...new Set(a.x)];if(x.length>5||x.some(v=>!Number.isInteger(v)||v<0||v>4))return '札の えらび方が ちがう';const old=x.map(v=>p.cards[v]);for(const v of x){if(!this.deck.length){this.deck=this.rnd.mix(this.trash);this.trash=[]}p.cards[v]=this.deck.pop()}this.trash.push(...old);p.drew=x.length;this.emit('draw',i,x);this.nextDraw();return ''}
  if(this.ph!=='bet1'&&this.ph!=='bet2')return 'いまは 賭けられない';const c=this.can(i);
  if(a.t==='fold'){p.fold=true;p.say='fold';p.act=1;this.trash.push(...p.cards);this.emit('fold',i);if(this.live()<2){this.turn=-1;this.finish(false);return ''}this.pass();return ''}
  if(a.t==='call'){p.chips-=c.call;p.bet+=c.call;p.put+=c.call;p.act=1;if(!p.chips)p.all=true;p.say=c.call?p.all?'allin':'call':'check';this.emit(p.say,i,c.call);this.pass();return ''}
  if(a.t==='raise'){if(!c.raise)return 'これ以上 上のせ できない';const to=Math.floor(a.to);if(!Number.isFinite(to)||to<c.lo||to>c.hi)return '賭ける数が はんいの外';const h=this.high,add=to-p.bet;if(to<=h)return '上のせに なっていない';if(to-h>=this.min)this.min=to-h;p.chips-=add;p.bet=to;p.put+=add;p.all=!p.chips;for(const q of this.P)if(q!==p)q.act=0;p.act=1;p.say=p.all?'allin':h?'raise':'bet';this.last=i;this.emit(p.say,i,add,to);this.pass();return ''}
  return 'わからない 操作'}
 showdown(){for(const p of this.P)if(!p.fold)p.res=judge(p.cards);this.emit('show',this.P.map((p,i)=>p.fold?null:[i,p.cards,p.res]).filter(Boolean));this.finish(true)}
 finish(sh){const r=split(this.P,this.seq(this.dealer),i=>this.P[i].res?this.P[i].res.s:0);this.P.forEach((p,i)=>{p.chips+=r.gain[i];p.won=r.gain[i]-(r.back&&r.back[0]===i?r.back[1]:0);p.net=r.gain[i]-p.put});const x=this.extra,q=r.pots[0];this.extra=0;if(x&&q){let k=x%q.win.length;q.amt+=x;for(const i of q.win){const v=Math.floor(x/q.win.length)+(k-->0?1:0),p=this.P[i];p.chips+=v;p.won+=v;p.net+=v}}for(const p of this.P)p.net-=p.gf||0;this.res={sh,pots:r.pots,gain:r.gain,net:this.P.map(p=>p.net),back:r.back,win:[...new Set(r.pots.flatMap(q=>q.win))]};for(const p of this.P){p.put=0;p.bet=0}this.turn=-1;this.emit('pay',this.res);this.ph='end'}
 // i から 見える形（ほかの人の 札は 数だけ）
 view(i){const open=this.ph==='end'&&this.res?.sh;return {k:'poker',ph:this.ph,hand:this.hand,hands:this.o.hands,ante:this.hand?this.ante:this.o.ante,gi:this.gi||null,dealer:this.dealer,turn:this.turn,pot:this.pot,min:this.min|0,over:this.over,rd:this.rd,dr:this.o.x,res:this.ph==='end'?this.res:null,P:this.P.map((p,j)=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:p.bet,put:p.put,fold:p.fold,out:!!p.out,all:p.all,drew:p.drew,say:p.say||'',n:p.cards.length,cards:j===i||open&&!p.fold?p.cards:null,res:open&&!p.fold?p.res:null}))}}
}
