// チンチロ。決まりだけ。サイコロの 目は dice.js の 物理の 計算から もらう（toss(たね) → {d:[3つ],out}）
import {rng} from './rng.js';import {fee} from './lead.js';
// 役：r 強さ（大きい方が 勝ち）, m 勝った時の 倍率, pen 負けた時の 倍率
export function me(d,out){if(out)return {k:'shon',r:-2,m:1,pen:1,name:'しょんべん',end:1};const [a,b,c]=[...d].sort((x,y)=>x-y);if(a===c)return a===1?{k:'pin',r:100,m:5,pen:1,name:'ピンゾロ',end:1}:{k:'zoro',r:50+a,m:3,pen:1,name:'アラシ '+a,end:1};if(a===4&&b===5&&c===6)return {k:'shigoro',r:40,m:2,pen:1,name:'シゴロ',end:1};if(a===1&&b===2&&c===3)return {k:'hifumi',r:-1,m:1,pen:2,name:'ヒフミ',end:1};if(a===b||b===c){const p=a===b?c:a;return {k:'me',r:p,m:1,pen:1,name:p+'の目',end:1}}return {k:'none',r:0,m:1,pen:1,name:'目なし',end:0}}
// 子から見た 勝ち負け：＋勝ち −負け、数は 倍率
export const versus=(c,o)=>c.r===o.r?0:c.r>o.r?Math.max(c.m,o.pen):-Math.max(o.m,c.pen);
export class Chin{
 constructor(seats,o={},toss){this.o={min:10,laps:2,push:1,...o};this.rnd=rng(o.seed??1);this.toss=toss;this.k='chin';this.P=seats.map(s=>({...s,start:s.chips,bet:0,me:null,n:0,d:null,mode:''}));this.oya=this.rnd.int(this.P.length)-1;this.hand=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false}
 get hands(){return this.P.length*this.o.laps}
 emit(...a){this.ev.push(a)}
 kids(){const n=this.P.length;return Array.from({length:n-1},(_,i)=>(this.oya+1+i)%n).filter(i=>!this.P[i].out)}
 cap(i){const o=this.P[this.oya];return Math.max(this.o.min,Math.min(this.P[i].chips,Math.floor(o.chips/Math.max(1,this.kids().length))))}
 lo(i){const p=this.P[i];return Math.min(p.chips,Math.max(this.o.min,Math.min(this.cap(i),fee(this,i,this.o.min))))}
 step(){if(this.over)return;switch(this.ph){case 'wait':{if(this.hand>=this.hands||this.P.filter(p=>p.chips>0).length<2){this.over=true;this.ph='over';this.emit('over');return}this.hand++;const n=this.P.length;do{this.oya=(this.oya+1+n)%n}while(!this.P[this.oya].chips);for(const p of this.P){p.out=p.chips<=0;p.bet=0;p.me=null;p.n=0;p.d=null;p.mode='';p.net=0}this.res=null;this.ph='bet';this.emit('oya',this.oya,this.hand);return}
  case 'go':{this.turn=this.oya;this.ph='roll';this.emit('turn',this.oya);return}
  case 'judge':return this.after();case 'pay':return this.pay();case 'end':this.ph='wait'}}
 waiting(){return this.ph==='bet'?this.kids().filter(i=>!this.P[i].bet):this.ph==='roll'||this.ph==='push'?[this.turn]:[]}
 act(i,a){const p=this.P[i];if(!p||!a)return 'わからない 操作';if(this.ph==='bet'){if(a.t!=='bet'||i===this.oya||p.out||p.bet)return 'いまは 賭けられない';const v=Math.floor(a.v),lo=this.lo(i);if(!Number.isFinite(v)||v<lo||v>Math.min(p.chips,this.cap(i)))return '賭ける数が はんいの外';p.bet=v;this.emit('bet',i,v);if(!this.waiting().length)this.ph='go';return ''}
  if(i!==this.turn)return 'あなたの番では ない';
  if(this.ph==='push'){if(!['fold','ride','push'].includes(a.t))return '降りる・乗る・強気 から えらぶ番';if(a.t==='fold'&&this.o.fold===0)return 'この 卓では 降りられない';if(a.t==='push'&&!this.o.push)return 'この 卓では 強気は なし';if(a.t==='push'&&!this.canPush(i))return 'チップが たりない';p.mode=a.t;if(a.t==='push')p.bet*=2;this.emit('mode',i,a.t,p.bet);if(a.t==='fold'){this.nextKid();return ''}this.ph='roll';return ''}
  if(this.ph==='roll'){if(a.t!=='roll')return 'サイコロを 振る番';const s=this.rnd.int(4294967295),r=this.toss(s);p.n++;p.d=r.d;const m=me(r.d,r.out);p.me=m;this.emit('roll',i,p.n,s,r.d,!!r.out,m);this.ph='judge';return ''}
  return 'いまは できない'}
 canPush(i){const p=this.P[i];return !!this.o.push&&p.chips>=p.bet*2}
 after(){const p=this.P[this.turn],m=p.me;if(!m.end&&p.n<3){this.ph='roll';this.emit('again',this.turn,p.n);return}
  if(this.turn===this.oya){if(m.r>=40||m.r<=0){this.emit('sudden',this.oya,m);this.turn=-1;this.ph='pay';return}this.turn=this.oya}this.nextKid()}
 nextKid(){const K=this.kids().filter(i=>!this.P[i].me&&this.P[i].mode!=='fold');if(!K.length){this.turn=-1;this.ph='pay';return}this.turn=K[0];this.ph=this.o.push||this.o.fold!==0?'push':'roll';this.emit('turn',this.turn)}
 // 精算：先に 集める → 親の左どなりから 順に 払う。親の 手もちが 尽きたら そこまで
 pay(){const o=this.P[this.oya],L=[];for(const i of this.kids()){const p=this.P[i];let k=p.mode==='fold'?-.5:p.me?versus(p.me,o.me):o.me.r>=40?-o.me.m:-(-o.me.pen);if(!p.me&&p.mode!=='fold'&&o.me.r<=0)k=o.me.pen;L.push([i,k])}
  const net=this.P.map(()=>0);for(const [i,k]of L)if(k<0){const v=Math.min(this.P[i].chips,Math.ceil(this.P[i].bet*-k));this.P[i].chips-=v;o.chips+=v;net[i]-=v;net[this.oya]+=v}let short=0;for(const [i,k]of L)if(k>0){const w=this.P[i].bet*k,v=Math.min(o.chips,w);if(v<w)short=1;this.P[i].chips+=v;o.chips-=v;net[i]+=v;net[this.oya]-=v}
  this.P.forEach((p,i)=>p.net=net[i]);this.res={net,k:Object.fromEntries(L),short};this.emit('pay',this.res);this.ph='end'}
 view(i){return {k:'chin',ph:this.ph,hand:this.hand,hands:this.hands,oya:this.oya,turn:this.turn,over:this.over,pu:this.o.push,fold:this.o.fold,min:this.o.min,lo:this.ph==='bet'&&i>=0&&i!==this.oya?this.lo(i):0,cap:this.ph==='bet'&&i>=0&&i!==this.oya?this.cap(i):0,push:this.ph==='push'&&this.turn===i?this.canPush(i):false,res:this.ph==='end'?this.res:null,wait:this.waiting(),P:this.P.map(p=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:p.bet,out:!!p.out,me:p.me,n:p.n,d:p.d,mode:p.mode}))}}
}
