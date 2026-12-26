// 1卓の 進行：人の 返事を 受けとり、相手（コンピューター）の 番を 動かし、できごとを 全員へ 配る。画面は 知らない
import {Poker} from './poker.js';import {Chin} from './chin.js';import {Yacht,yachtAI} from './yacht.js';import {Bj,bjAI} from './bj.js';import {Indian,indAI} from './ind.js';import {Roul,roulAI} from './roul.js';import {Holdem,holdAI} from './hold.js';import {Mahjong} from './mahjong.js';import {mjAI} from './mjai.js';import {toss} from './dice.js';import {pokerAI,chinAI} from './ai.js';import {rng,seed} from './rng.js';
export class Host{
 // seats：[{id,name,ch,chips,cpu,lv}]、limit＝人の 考える 時間（秒。0＝なし）、out(席,小包)
 constructor(kind,seats,o,out){this.R=rng(o.seed??seed());const q={...o,seed:(this.R()*4294967295)>>>0};this.g=kind==='mahjong'?new Mahjong(seats,q):kind==='yacht'?new Yacht(seats,q,(s,n)=>toss(s,false,n)):kind==='bj'?new Bj(seats,q):kind==='ind'?new Indian(seats,q):kind==='hold'?new Holdem(seats,q):kind==='roul'?new Roul(seats,q):kind==='chin'?new Chin(seats,q,s=>toss(s)):new Poker(seats,q);this.kind=kind;this.out=out;this.limit=o.limit||0;this.th={};this.gap=.2;this.left=0;this.away=new Set();this.n=0}
 get waiting(){const g=this.g;return this.kind!=='poker'?g.waiting():(['bet1','bet2','draw'].includes(g.ph)&&g.turn>=0?[g.turn]:[])}
 auto(i){return this.g.P[i].cpu||this.away.has(i)}
 // busy＝絵が まだ 動いている
 tick(dt,busy){const g=this.g;if(g.over)return;const w=this.waiting;if(busy)return;if(!w.length){this.gap-=dt;if(this.gap<=0){g.step();this.flush()}return}
  for(const i of w){if(!this.auto(i))continue;const t=this.th[i]??=this.think(i);if((this.th[i]=t-dt)>0)continue;delete this.th[i];this.go(i);return}
  if(this.limit&&w.some(i=>!this.auto(i))){this.left-=dt;if(this.left<=0){for(const i of w)if(!this.auto(i)){this.late=i;this.dflt(i);return}}}}
 think(i){const g=this.g,r=this.R();if(this.kind==='mahjong')return g.ph==='call'?.18+r*.25:.22+r*.45+(this.R()<.12?.6:0);if(this.kind==='yacht')return g.ph==='roll'?.12:.35+r*.4;if(this.kind==='roul')return .5+r*2.2;if(this.kind==='ind')return .30+r*.55+(g.can(i).call?.25:0);if(this.kind==='bj')return g.ph==='bet'?.2+r*.5:.30+r*.45+(g.P[i].me.s>=15&&g.P[i].me.s<=17?.35:0);if(this.kind==='chin')return g.ph==='bet'?.2+r*.5:g.ph==='push'?.4+r*.6:.3+r*.3;const c=g.ph==='draw'?0:g.can(i).call/Math.max(1,g.P[i].chips);return g.ph==='draw'?.22+r*.35:.14+r*.36+Math.min(1.1,c*2.2)}
 go(i){const g=this.g,p=g.P[i],lv=p.lv??1,q=p.lv===undefined?Object.assign(p,{lv:1}):p;let a=this.kind==='mahjong'?mjAI(g,i,this.R):this.kind==='yacht'?yachtAI(g,i,this.R):this.kind==='bj'?bjAI(g,i,this.R):this.kind==='ind'?indAI(g,i,this.R):this.kind==='hold'?holdAI(g,i,this.R):this.kind==='roul'?roulAI(g,i,this.R):this.kind==='chin'?chinAI(g,i,this.R):pokerAI(g,i,this.R);
  // くせ：はったりの 時、弱い 相手ほど 顔に 出る
  this.tell=a.b&&this.R()<[.55,.30,.12][lv]?i:-1;if(g.act(i,a))g.act(i,this.safe(i));this.flush()}
 safe(i){const g=this.g;if(this.kind==='mahjong'){if(g.ph==='call')return {t:'pass'};const p=g.P[i];return {t:'cut',id:p.d>=0?p.d:p.h.filter(x=>!p.ban.includes(x>>2)).pop()}}if(this.kind==='yacht')return g.ph==='roll'?{t:'roll'}:yachtAI({...g,P:g.P.map((p,j)=>j===i?{...p,n:3}:p),canPush:()=>false,ph:'pick',hands:g.hands},i,this.R);if(this.kind==='roul')return {t:'put',b:{red:g.lo(i)}};if(this.kind==='bj')return g.ph==='bet'?{t:'bet',v:Math.min(g.o.min,g.P[i].chips)}:{t:'stand'};return this.kind==='chin'?(g.ph==='bet'?{t:'bet',v:Math.min(g.o.min,g.P[i].chips)}:g.ph==='push'?{t:'ride'}:{t:'roll'}):g.ph==='draw'?{t:'draw',x:[]}:g.can(i).check?{t:'call'}:{t:'fold'}}
 dflt(i){const p=this.g.P[i];this.g.act(i,this.kind==='roul'&&p.bet>=this.g.lo(i)?{t:'put',b:{...p.B}}:this.safe(i));this.flush()}
 // 人の 操作。できなければ 理由の文
 input(i,a){if(this.g.over)return 'もう 終わっている';if(a?.t==='undo'&&this.kind==='roul'){const e=this.g.act(i,a);if(!e)this.flush();return e}if(a?.t==='tmp'&&!this.waiting.includes(i))return '';if(!this.waiting.includes(i))return 'あなたの番では ない';const e=this.g.act(i,a);if(!e)this.flush();return e}
 // できごとを 席ごとの 見え方で 配る
 flush(){const g=this.g,e=g.ev.splice(0);if(!(this.kind==='roul'&&e.length&&e.every(q=>['rtmp','rput','rundo'].includes(q[0]))))this.left=this.limit;this.gap={wait:.1,end:.7,show:.35,open1:.15,open2:.2,judge:.05,pay:.3,deal:.15,go:.3,next:.15,fin:.4,...(this.kind==='mahjong'?{draw:.04,auto:.28,end:.2,fin:.2}:{})}[g.ph]??.2;const t=this.tell;this.tell=-1;this.n++;g.P.forEach((p,i)=>{if(!p.cpu)this.out(i,{n:this.n,e,v:g.view(i),tell:t,away:[...this.away],lim:this.limit})})}
 leave(i){this.away.add(i);if(this.waiting.includes(i))this.th[i]=.6}
}
