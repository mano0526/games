// できごと（host.js の 小包）を 順番に 絵と 音に する。決まりは 知らない。見ている間も 押せば 早送り
import {T} from './gfx.js';import {pickLine,FACE} from './lines.js';import {TY} from './table.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export class Show{
 constructor(S,au,H){this.S=S;this.au=au;this.H=H;this.Q=[];this.on=0;this.id=0}
 get busy(){return !!this.on||this.Q.length>0}
 begin(kind,who,me){this.id++;this.Q=[];this.on=0;this.v=null;const S=this.S;S.tw=[];S.hd_=null;S.oya.visible=false;S.setSeats(who,me);S.mode(kind);S.setChips(who.map(w=>w.chips));this.who=who;this.me=me;this.kind=kind;S.look('table');this.said=0}
 stop(){this.id++;this.Q=[];this.on=0;this.S.tw=[];this.S.hd_=null}
 push(p){this.Q.push(p);this.run()}
 async run(){if(this.on)return;this.on=1;const id=this.id;while(this.Q.length){const p=this.Q.shift();this.v=p.v;this.p=p;for(const e of p.e){try{await this['e_'+e[0]]?.(...e.slice(1))}catch(x){console.error('演出',e[0],x.stack)}if(id!==this.id)return}this.sync(p.v)}this.on=0;this.H.ready(this.v,this.p)}
 sync(v){const S=this.S;let b=0;v.P.forEach((p,i)=>{const s=S.seat[i];if(!s)return;const bet=v.k==='chin'?(v.ph==='end'||v.ph==='over'?0:p.bet):p.bet;s.bt.n=bet;s.st.n=v.k==='chin'?p.chips-bet:p.chips;b+=bet});if(v.k==='poker')S.pot.n=Math.max(0,v.pot-b)}
 man(i){return this.S.seat[i]?.man}
 name(i){return this.who[i].name}
 // 表情＋ひとこと。pr＝しゃべる 見こみ（しゃべりすぎない）
 react(i,k,pr=1,sec=2.6,face){const m=this.man(i);m?.face(face||FACE[k]||'n',sec);if(!this.who[i].cpu&&i!==this.me&&!this.who[i].ch)return;if(i===this.me||Math.random()>pr)return;const L=pickLine(this.who[i].ch,k);if(!L)return;m?.say(Math.min(2.2,.5+L.length*.07));this.H.bub(i,L,1.6+L.length*.06)}
 lit(i){this.S.seat.forEach((s,j)=>{if(s.man)s.man.litT=i<0?1:j===i?1.12:this.v?.P[j].fold?.55:.86});this.H.turn(i)}
 // ---- ポーカー
 async e_hand(n,d,ante){const S=this.S;this.H.newHand(n,this.v);S.look('table');this.lit(-1);S.seat.forEach(s=>s.man?.face('n'));await S.sweepCards();if(n>1&&ante!==this.la)this.H.toast(`参加料が ${ante} に 上がった`);this.la=ante;const b=S.button(d);await S.shuffle();await b;if(n===1){const L=this.who.map((w,i)=>i).filter(i=>i!==this.me);const i=L[Math.random()*L.length|0];this.react(i,'hi',1,2.4)}}
 async e_ante(P){await Promise.all(P.map((v,i)=>v>0&&this.S.chip(this.S.seat[i].st,this.S.pot,v,{d:i*.06,h:.05,t:.32})))}
 async e_deal(L){const S=this.S,J=[],c=this.v.P[this.me].cards||[];for(let r=0;r<5;r++)L.forEach((i,k)=>J.push(S.deal1(i,r,i===this.me?c[r]:-1,(r*L.length+k)*.052)));S.look(L.includes(this.me)?'hand':'table');await Promise.all(J);this.H.hand(this.v)}
 async e_open(ph){await this.S.gather();this.H.phase(ph)}
 async e_turn(i){if(this.v.k==='poker'&&this.v.ph==='draw'){await this.S.gather();this.H.phase('draw')}this.lit(i);if(i!==this.me)this.man(i)?.face('think',4);else this.au.play('turn')}
 async e_check(i){this.au.play('tap',{x:this.x(i)});this.H.say(i,'見送り');this.react(i,'check',.28,1.2);await this.S.wait(.14)}
 async e_call(i,n){this.H.say(i,'乗る');this.react(i,'call',.38,1.6);await this.pay(i,n)}
 async e_bet(i,n,to){if(this.kind==='chin')return this.c_bet(i,n);return this.up(i,n,'賭ける '+num(to))}
 async e_raise(i,n,to){return this.up(i,n,'上のせ '+num(to))}
 async up(i,n,t){const tl=this.p.tell===i;this.H.say(i,t,1);this.react(i,'bold',.75,3,tl?'grit':'bold');await this.pay(i,n);if(n>this.v.ante*8)this.S.shk=1}
 async e_allin(i,n){const S=this.S;this.H.say(i,'全部',2);if(i!==this.me){S.look('seat',i);await S.wait(.3)}this.react(i,'all',1,4,this.p.tell===i?'grit':'bold');this.au.play('oh');await this.pay(i,n,1);S.shk=2.4;S.stop=.09;this.H.big('全部 賭けた',this.name(i));await S.wait(i===this.me?.5:.9);S.look(this.v.P[this.me].fold?'table':'hand')}
 pay(i,n,big){const s=this.S.seat[i];return this.S.chip(s.st,s.bt,n,{h:big?.12:.07,t:big?.42:.32,big:big?1:this.v.ante*12})}
 x(i){return (this.S.seat[i]?.p.x||0)*.45}
 async e_draw(i,x){const S=this.S,me=i===this.me,s=S.seat[i];this.H.say(i,x.length?x.length+'枚 交換':'そのまま',x.length?0:1);if(!me)this.react(i,x.length?'think':'pat',x.length?0:.8,1.4);if(!x.length){this.au.play('tap');await S.wait(.3);return}const L=x.slice().sort((a,b)=>a-b);await Promise.all(L.map((j,k)=>S.toss1(i,j,k*.06)));await Promise.all(L.map((j,k)=>S.deal1(i,j,me?this.v.P[i].cards?.[j]??-1:-1,k*.09)));if(me)this.H.hand(this.v,1)}
 async e_fold(i){this.H.say(i,'降りる');this.react(i,'fold',.45,2);const m=this.man(i);if(m)m.litT=.55;const f=this.S.fold(i);if(i===this.me){this.H.hand(null);this.S.look('table');await f}else await this.S.wait(.26)}
 async e_show(L){const S=this.S;this.lit(-1);await S.gather();S.look('show');this.H.hand(null);this.au.hush(true);this.au.duck(.6,9);await S.wait(.25);const o=L.slice().sort((a,b)=>(b[0]===this.me)-(a[0]===this.me)||a[2].s-b[2].s);const top=Math.max(...L.map(a=>a[2].s));for(let k=0;k<o.length;k++){const [i,c,r]=o[k],last=k===o.length-1;if(last&&o.length>1){this.au.play('drum',{v:.8});await S.wait(.42)}this.lit(i);await S.show(i,c);this.H.yaku(i,r.name,r.c);if(r.c>=5){this.au.play('oh');S.stop=.08;S.shk=1.4;S.spark(S.seat[i].cpos,30+r.c*8,.55+r.c*.05)}else this.au.play('turn',{r:.8+r.c*.09});S.lift(i,r.use);if(i!==this.me&&r.s===top)this.man(i)?.face('glad',4);await S.wait(last?.55:.30)}this.au.hush(false)}
 async e_pay(R){if(this.kind==='chin')return this.c_pay(R);const S=this.S,me=this.me,v=this.v;this.lit(-1);await S.gather();if(R.back)await S.chip(S.pot,S.seat[R.back[0]].st,R.back[1],{h:.03,t:.28});const win=new Set(R.win),mine=win.has(me)&&R.net[me]>0,g=R.net[me],big=g>=v.ante*14||mine&&v.P[me].res?.c>=5;
  if(R.sh){for(const i of win)if(i!==me)this.react(i,R.net[i]>v.ante*14?'big':'win',1,3.6);const L=v.P.map((p,i)=>i).filter(i=>i!==me&&!win.has(i)&&!v.P[i].fold);L.forEach((i,k)=>this.react(i,k===0&&!win.has(i)?mine&&v.P[me].res.c>=4?'cheer':v.P[i].chips===0?'hurt':'lose':'lose',win.size===1&&[...win][0]!==me?.0:k?.0:.9,3.4,v.P[i].chips===0?'lose':undefined))}
  else for(const i of win)if(i!==me)this.react(i,'win',.5,2.4);
  if(mine){this.au.jingle(big?'big':'win');S.spark(S.pot.p.clone().setY(TY),big?120:40,big?.9:.6)}else if(R.sh&&!v.P[me].fold&&!v.P[me].out&&g<0)this.au.jingle('lose',.8);
  const J=[];for(const q of R.pots){let r=q.amt;q.win.forEach((i,k)=>{const e=k===q.win.length-1?r:Math.floor(q.amt/q.win.length);r-=e;J.push(S.chip(S.pot,S.seat[i].st,e,{h:.05,t:.55,d:.1+k*.08,heap:1,big:v.ante*20}))})}this.H.net(R.net,v);if(big&&mine)this.H.big('+'+num(g),v.P[me].res?.name||'総取り',1);await Promise.all(J);await S.wait(R.sh?big&&mine?1.7:1.15:.45)}
 async e_over(){this.lit(-1);await this.S.wait(.5);this.H.over(this.v)}
 // ---- チンチロ
 async e_oya(o,h){const S=this.S;this.H.newHand(h,this.v);S.look('table');S.di.forEach(d=>d.visible=false);S.seat.forEach(s=>s.man?.face('n'));this.lit(-1);await S.button(o);this.H.oya(o);if(h===1){const L=this.who.map((w,i)=>i).filter(i=>i!==this.me);this.react(L[Math.random()*L.length|0],'hi',1,2.2)}else this.react(o,'oya',.7,2);if(o===this.me)this.H.big('あなたが 親','');await S.wait(.25)}
 async c_bet(i,n){const s=this.S.seat[i];this.H.say(i,num(n)+' 賭け');await this.S.chip(s.st,s.bt,n,{h:.06,t:.30})}
 async e_mode(i,t,b){const s=this.S.seat[i];if(t==='push'){this.H.say(i,'強気 2倍',2);this.react(i,'bold',1,3);await this.S.chip(s.st,s.bt,b/2,{h:.10,t:.34,big:1})}else if(t==='fold'){this.H.say(i,'降りる');this.react(i,'fold',.6,2);this.au.play('tap');const m=this.man(i);if(m)m.litT=.55;await this.S.wait(.3)}else{this.H.say(i,'乗る');this.react(i,'call',.3,1.6);this.au.play('tap');await this.S.wait(.12)}}
 async e_roll(i,n,sd,d,out,m){const S=this.S,me=i===this.me;S.look('bowl');if(!S.hd_){S.hold(i);if(!me){this.au.play('grab');S.hd_.go=1;await S.wait(.30+Math.random()*.2)}}await S.roll(i,sd);S.stop=0;await S.wait(.10);const k=m.k,g=['pin','zoro','shigoro'].includes(k),bad=['hifumi','shon'].includes(k);this.H.dice(i,m,d,n);if(g){this.au.play('oh');S.stop=.09;S.shk=1.6;S.spark(V(0,TY+.07,0),k==='pin'?150:80,k==='pin'?1.1:.8);if(me)this.au.jingle(k==='pin'?'big':'win');else this.au.play('coin')}else if(bad){this.au.play('no');S.shk=.8}else if(k==='me')this.au.play('turn',{r:.75+m.r*.07});else this.au.play('tick');
  if(me&&k==='pin')this.H.pin?.();this.react(i,k==='pin'?'pin':g||k==='me'&&m.r>=5?'good':bad||k==='me'&&m.r<=2?'bad':'think',k==='none'?0:.75,2.6);if(!me&&(g||bad)){await S.wait(.55);S.look('seat',i);await S.wait(1.0);return}await S.wait(g?1.15:k==='none'?.25:.6)}
 async e_again(i,n){this.H.toast2(`${n+1}投目`)}
 async e_sudden(o,m){this.S.look('table');this.H.big(m.r>0?'親の 総取り':'親の 総払い',m.name,m.r>0?o===this.me:o!==this.me);await this.S.wait(.5)}
 async c_pay(R){const S=this.S,me=this.me,v=this.v,o=v.oya;S.look('table');this.lit(-1);await S.wait(.12);const K=Object.entries(R.k).map(([i,k])=>[+i,k]);for(const [i,k]of K){const s=S.seat[i],n=Math.abs(R.net[i]);if(k>=0)continue;this.H.say(i,`−${num(n)}`,-1);const a=Math.min(s.bt.n,n);const J=[S.chip(s.bt,S.seat[o].st,a,{h:.05,t:.36})];if(n>a)J.push(S.chip(s.st,S.seat[o].st,n-a,{h:.08,t:.42}));if(s.bt.n>0){const r=s.bt.n;J.push(S.chip(s.bt,s.st,r,{h:.02,t:.3}))}this.react(i,n>v.P[i].chips?'hurt':'lose',.45,2.6);await Promise.all(J)}
  for(const [i,k]of K){if(k<0)continue;const s=S.seat[i],n=R.net[i];if(k===0)this.H.say(i,'引き分け');else{this.H.say(i,`＋${num(n)}`,3);await S.chip(S.seat[o].st,s.bt,n,{h:.06,t:.38});this.react(i,k>=3?'big':'win',.55,2.8)}await S.chip(s.bt,s.st,s.bt.n,{h:.03,t:.3})}
  const g=R.net[me];this.H.say(o,R.net[o]>=0?`＋${num(R.net[o])}`:`−${num(-R.net[o])}`,R.net[o]>0?3:-1);this.react(o,R.net[o]>0?'win':'lose',.6,2.6);if(g>0){this.au.jingle(g>=v.P[me].start*.35?'big':'win');S.spark(S.seat[me].sp.clone(),g>=v.P[me].start*.35?110:40,.7)}else if(g<0)this.au.jingle('lose',.7);this.H.net(R.net,v);if(R.short)this.H.toast('親の チップが 尽きた');await S.wait(1.0)}
}
export const num=n=>Math.round(n).toLocaleString('ja-JP');
