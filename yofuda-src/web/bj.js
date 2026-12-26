// 親が まわる ブラックジャック。決まりと 相手の 考えだけ。画面は 知らない
// 札＝0〜51（数 = c>>2 → 0が2、8が10、12がA）。親の 伏せ札は 本人にしか 送らない（view では −1）
import {rng} from './rng.js';import {fee} from './lead.js';import {STYLE} from './ai.js';
export const val=r=>r===12?11:Math.min(10,r+2);
export function total(c){let s=0,a=0;for(const x of c){const v=val(x>>2);s+=v;if(v===11)a++}while(s>21&&a){s-=10;a--}return {s,soft:a>0}}
// 手の 強さ：r 大きい方が 勝ち、m＝その手で 勝った時の 倍率
export function hv(c){const {s,soft}=total(c);if(s>21)return {k:'bust',s,r:0,m:1,name:`${s} こえた`,end:1};if(c.length===3&&c.every(x=>x>>2===5))return {k:'sev',s,r:24,m:3,name:'スリーセブン',end:1};if(c.length===2&&s===21)return {k:'nat',s,r:23,m:2,name:'ブラックジャック',end:1};if(c.length>=5)return {k:'five',s,r:22,m:2,name:'5枚 できた',end:1};return {k:'n',s,soft,r:s,m:1,name:String(s),end:s===21?1:0}}
// 子から見た 勝ち負け（倍率）。こえた人は 親が こえても 負け
export const vs=(c,o)=>c.r===0?-1:o.r===0?c.m:c.r===o.r?0:c.r>o.r?c.m:-o.m;
export class Bj{
 constructor(seats,o={}){this.o={min:10,laps:2,...o};this.rnd=rng(o.seed??1);this.k='bj';this.P=seats.map(s=>({...s,start:s.chips,bet:0,cards:[],me:null,st:0,mode:''}));this.oya=this.rnd.int(this.P.length)-1;this.hand=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false;this.open=false}
 get hands(){return this.P.length*this.o.laps}
 hv(c){const h=hv(c);return this.o.sp===0?{...h,m:1}:h}
 emit(...a){this.ev.push(a)}
 kids(){const n=this.P.length;return Array.from({length:n-1},(_,i)=>(this.oya+1+i)%n).filter(i=>!this.P[i].out)}
 cap(i){return Math.max(this.o.min,Math.min(this.P[i].chips,Math.floor(this.P[this.oya].chips/Math.max(1,this.kids().length)/2)))}
 lo(i){const p=this.P[i];return Math.min(p.chips,Math.max(this.o.min,Math.min(this.cap(i),fee(this,i,this.o.min))))}
 step(){if(this.over)return;switch(this.ph){case 'wait':{if(this.hand>=this.hands||this.P.filter(p=>p.chips>0).length<2){this.over=true;this.ph='over';this.emit('over');return}this.hand++;const n=this.P.length;do{this.oya=(this.oya+1+n)%n}while(!this.P[this.oya].chips);for(const p of this.P){p.out=p.chips<=0;p.bet=0;p.cards=[];p.me=null;p.st=0;p.mode=''}this.res=null;this.open=false;this.turn=-1;this.deck=this.rnd.mix([...Array(52).keys()]);this.ph='bet';this.emit('oya',this.oya,this.hand);return}
  case 'deal':{const L=[...this.kids(),this.oya];for(let r=0;r<2;r++)for(const i of L)this.P[i].cards.push(this.deck.pop());for(const i of L)this.P[i].me=this.hv(this.P[i].cards);const o=this.P[this.oya];this.emit('bdeal',L,L.map(i=>i===this.oya?[o.cards[0],-1]:this.P[i].cards.slice()));if(o.me.k==='nat'){this.ph='show';return}this.ph='next';return}
  case 'next':return this.next();case 'show':this.open=true;this.emit('bopen',this.oya,this.P[this.oya].cards.slice(),this.P[this.oya].me);if(this.P[this.oya].me.k==='nat'||!this.live().length||this.P[this.oya].me.end){this.ph='pay';return}this.turn=this.oya;this.ph='play';this.emit('turn',this.oya);return;
  case 'pay':return this.pay();case 'end':this.ph='wait'}}
 live(){return this.kids().filter(i=>this.P[i].me.r>0)}
 next(){for(const i of this.kids()){const p=this.P[i];if(!p.st&&!p.me.end){this.turn=i;this.ph='play';this.emit('turn',i);return}}this.turn=-1;this.ph='show'}
 waiting(){return this.ph==='bet'?this.kids().filter(i=>!this.P[i].bet):this.ph==='play'?[this.turn]:[]}
 canDbl(i){const p=this.P[i];return this.o.dbl!==0&&this.ph==='play'&&i===this.turn&&i!==this.oya&&p.cards.length===2&&p.chips>=p.bet*2}
 act(i,a){const p=this.P[i];if(!p||!a)return 'わからない 操作';if(this.ph==='bet'){if(a.t!=='bet'||i===this.oya||p.out||p.bet)return 'いまは 賭けられない';const v=Math.floor(a.v),lo=this.lo(i);if(typeof a.v!=='number'||!Number.isFinite(v)||v<lo||v>Math.min(p.chips,this.cap(i)))return '賭ける数が はんいの外';p.bet=v;this.emit('bet',i,v);if(!this.waiting().length)this.ph='deal';return ''}
  if(this.ph!=='play'||i!==this.turn)return 'あなたの番では ない';const o=i===this.oya;
  if(a.t==='stand'){p.st=1;this.emit('bstand',i,p.me);this.turn=-1;this.ph=o?'pay':'next';return ''}
  if(a.t!=='hit'&&a.t!=='dbl')return '引く・止める から えらぶ番';
  if(a.t==='dbl'){if(!this.canDbl(i))return 'いまは 倍に できない';p.bet*=2;p.mode='dbl';p.st=1;this.emit('bdbl',i,p.bet)}
  const c=this.deck.pop();p.cards.push(c);p.me=this.hv(p.cards);this.emit('bhit',i,p.cards.length-1,c,p.me);if(p.me.end||p.st){this.turn=-1;this.ph=o?'pay':'next'}return ''}
 // 精算：先に 集める → 親の 左どなりから 払う。親の 手もちが 尽きたら そこまで
 pay(){this.turn=-1;const o=this.P[this.oya],L=this.kids().map(i=>[i,vs(this.P[i].me,o.me)]),net=this.P.map(()=>0);let short=0;for(const [i,k]of L)if(k<0){const v=Math.min(this.P[i].chips,this.P[i].bet*-k);this.P[i].chips-=v;o.chips+=v;net[i]-=v;net[this.oya]+=v}for(const [i,k]of L)if(k>0){const w=this.P[i].bet*k,v=Math.min(o.chips,w);if(v<w)short=1;this.P[i].chips+=v;o.chips-=v;net[i]+=v;net[this.oya]-=v}
  this.res={net,k:Object.fromEntries(L),short};this.emit('pay',this.res);this.ph='end'}
 view(i){const hide=j=>j===this.oya&&!this.open&&i!==j;return {k:'bj',ph:this.ph,hand:this.hand,hands:this.hands,oya:this.oya,turn:this.turn,over:this.over,sp:this.o.sp,dblr:this.o.dbl,min:this.o.min,lo:this.ph==='bet'&&i>=0&&i!==this.oya?this.lo(i):0,open:this.open,cap:this.ph==='bet'&&i>=0&&i!==this.oya?this.cap(i):0,dbl:this.canDbl(i),res:this.ph==='end'?this.res:null,wait:this.waiting(),P:this.P.map((p,j)=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:p.bet,out:!!p.out,cards:hide(j)?p.cards.map((c,k)=>k?-1:c):p.cards.slice(),me:hide(j)?null:p.me,mode:p.mode,st:p.st}))}}
}
// ---------------------------------------------------------------- 見こみ
// 見えていない札の のこり枚数（点数ごと。2〜11）
export function rest(seen){const n=Array(12).fill(0);for(let c=0;c<52;c++)n[val(c>>2)]++;for(const c of seen)if(c>=0)n[val(c>>2)]--;return n}
const add=(s,a,v)=>{s+=v;if(v===11)a++;while(s>21&&a){s-=10;a--}return [s,a]};
const sa=c=>{const t=total(c);return [t.s,t.soft?1:0]};
export const bustP=(c,seen)=>{const n=rest(seen),T=n.reduce((a,b)=>a+b,0),[s,a]=sa(c);let b=0;for(let v=2;v<12;v++)if(add(s,a,v)[0]>21)b+=n[v];return b/T};
// 親の さいごの 手の 散らばり（親は 17まで 引く と 見る）：[こえる,17以下…21, 5枚] を r の 値で
function dealer(up,n){const T=n.reduce((a,b)=>a+b,0),D=new Map(),put=(r,p)=>D.set(r,(D.get(r)||0)+p);const go=(s,a,k,p)=>{if(s>21)return put(0,p);if(k>=5)return put(22,p);if(s>=17&&k>1)return put(s,p);for(let v=2;v<12;v++){if(!n[v])continue;let q=n[v]/T;if(k===1&&(s===10&&v===11||s===11&&v===10))continue;const [x,y]=add(s,a,v);go(x,y,k+1,p*q)}};const v=val(up>>2);go(v,v===11?1:0,1,1);let t=0;for(const p of D.values())t+=p;for(const [r,p]of D)D.set(r,p/t);return D}
// 子の それぞれの 手の 見こみ（賭けた数 1に つき）
export function kidEV(c,up,seen){const n=rest(seen),T=n.reduce((a,b)=>a+b,0),D=dealer(up,n);const st=(r,m)=>{let e=0;for(const [o,p]of D)e+=p*(o===0?m:o===r?0:r>o?m:-(o===22?2:1));return e};const memo=new Map();const best=(s,a,k)=>{if(s>21)return -1;if(k>=5)return st(22,2);const q=s*20+a*10+k;if(memo.has(q))return memo.get(q);const r=Math.max(st(s,1),s>=21?-9:hit(s,a,k));memo.set(q,r);return r};const hit=(s,a,k)=>{let e=0;for(let v=2;v<12;v++)if(n[v]){const [x,y]=add(s,a,v);e+=n[v]/T*best(x,y,k+1)}return e};const [s,a]=sa(c),k=c.length;let d=0;for(let v=2;v<12;v++)if(n[v]){const [x]=add(s,a,v);d+=n[v]/T*(x>21?-1:st(x,1))}return {stand:st(s,1),hit:hit(s,a,k),dbl:d*2}}
// 親の 見こみ：子の 手は 全部 見えている。W＝[手の強さ,倍率,賭け]
export function oyaEV(c,W,seen){const n=rest(seen),T=n.reduce((a,b)=>a+b,0);const st=(r,m)=>W.reduce((e,[q,k,b])=>e+(r===0?-k*b:q===r?0:q>r?-k*b:m*b),0);const best=(s,a,k)=>s>21?st(0,1):k>=5?st(22,2):Math.max(st(s,1),s>=21?-1e9:hit(s,a,k));const hit=(s,a,k)=>{let e=0;for(let v=2;v<12;v++)if(n[v]){const [x,y]=add(s,a,v);e+=n[v]/T*best(x,y,k+1)}return e};const [s,a]=sa(c);return {stand:st(s,1),hit:hit(s,a,c.length)}}
export function bjAI(g,i,R){const p=g.P[i],S=STYLE[p.ch]||STYLE.towa,lv=p.lv??1;
 if(g.ph==='bet'){const k=[.08+.20*R(),.08+.09*S.ag+.07*R(),.035+.06*S.ag][lv]*(p.chips>p.start*1.3?1.3:p.chips<p.start*.45?.7:1),st=g.o.min>=100?50:g.o.min>=50?10:5;return {t:'bet',v:Math.max(g.lo(i),Math.min(p.chips,g.cap(i),Math.round(p.chips*k/st)*st))}}
 const {s,soft}=total(p.cards),up=g.P[g.oya].cards[0],o=i===g.oya;
 // 見えている札だけを 数える（親の 伏せ札は 親しか 知らない）
 const seen=g.P.flatMap((q,j)=>j===g.oya&&!o&&!g.open?q.cards.slice(0,1):q.cards);
 if(lv===0){if(o){const to=Math.max(...g.live().map(j=>g.P[j].me.r));if(s>to)return {t:'stand'}}const lim=(o?16:14.5)+(S.ag-.5)*3+(R()-.5)*3;return {t:s<lim?'hit':'stand'}}
 if(o){const W=g.live().map(j=>[g.P[j].me.r,g.P[j].me.m,g.P[j].bet]),e=oyaEV(p.cards,W,seen),B=W.reduce((a,w)=>a+w[2],0);return {t:e.hit+(R()-.5)*(lv===1?.4:0)*B>e.stand?'hit':'stand'}}
 const e=kidEV(p.cards,up,seen),z=lv===1?.5:0,h=e.hit+(R()-.5)*z,d=e.dbl+(R()-.5)*z-(lv===1?.08*(1-S.ag):0);if(g.canDbl(i)&&d>h&&d>e.stand)return {t:'dbl',b:s<9};return {t:h>e.stand?'hit':'stand',b:h>e.stand&&s>=16&&!soft}}
