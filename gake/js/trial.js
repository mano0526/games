// 試練：1つに つき 1つの技術が 身につく 短い課題。画面は 知らない（node でも 動く）
// foes 相手／need 達成の数／lim 制限（秒）／star [★3,★2]（秒。これより早ければ）／ev(出来事, T) で 数える／own この闘士だけの 試練
import {NOIN,KEYS,DZ,FL,VENT,ventAt,FLD,floodAt} from './sim.js';
const me=T=>T.M.f[0],edgeSpot=(M,f,x)=>Object.assign(f,{x,y:0,vx:0,vy:0,kx:0,ky:0,ground:'main',st:'idle',t:0,inv:0,stun:0,move:null,jumps:0});
// 立つだけの相手：場外から すぐ もどる
const quick=f=>{if(f.st==='respawn'&&f.t>24)f.t=171;};
export const TRIALS=[
 {k:'edge',n:'崖ぎわの一撃',d:'床が 赤く光る 崖ぎわから つよ攻撃で 3回 場外へ',tip:'崖ぎわで！',unit:'回',need:3,lim:60,star:[14,26],st:0,foes:[{cpu:0}],
  tick(T){const M=T.M,f=M.f[1];quick(f);if(f.st==='respawn')T.w=1;if(!T.w0||T.w&&f.st==='air'){T.w0=1;T.w=0;const s=T.s=-(T.s||-1);edgeSpot(M,f,s*(M.S.half-1.1));f.dir=-s;}f.hibi=Math.max(f.hibi,95);},
  ev(e,T){if(e.k==='hit'&&e.f===0)T.e=e.edge;if(e.k==='ko'&&e.f===1){if(T.e>.25)T.add();else T.say();}}},
 {k:'grab',n:'つかんで投げる',d:'守りつづける相手を「守り＋攻撃」で つかんで 5回 投げる',unit:'回',need:5,lim:60,star:[13,22],st:0,foes:[{cpu:0}],
  tick(T){const f=T.M.f[1];quick(f);f.guard=100;f.hibi=0;f.gstun=0;},foe:(T,f)=>({...NOIN,g:f.st==='held'?0:1}),
  ev(e,T){if(e.k==='swing'&&e.f===0&&/^t[fbud]$/.test(e.m))T.add();}},
 {k:'parry',n:'見切り',d:'つよ攻撃が 当たる直前に「守り」を おして 5回 はじき返す',tip:'当たる直前に！',unit:'回',need:5,lim:75,star:[18,32],st:0,foes:[{cpu:0,key:'kurogane'}],
  tick(T){const M=T.M,a=M.f[0],f=M.f[1];quick(f);a.hibi=0;a.guard=Math.max(a.guard,60);},
  foe(T,f){const a=me(T),d=a.x-f.x,o={...NOIN};T.c=(T.c||60)-1;if(a.st==='respawn'||a.st==='hit')return o;if(f.st==='idle'||f.st==='run'){if(Math.abs(d)>1.9){o.x=Math.sign(d);if(Math.abs(d)<2.6)o.x*=.6;}else if(Math.sign(d)!==f.dir&&Math.abs(d)>.2)o.x=Math.sign(d)*.5;else if(T.c<=0){o.s=1;T.c=70;}}return o;},
  ev(e,T){if(e.k==='parry'&&e.f===0)T.add();if(e.k==='hit'&&e.o===0)T.say();}},
 {k:'uke',n:'受け身',d:'とばされて 床や壁に ぶつかる直前に「守り」。6回 立て直す（あとの 2回は 壁）',tip:'ぶつかる 直前に「守り」！　早すぎても だめ',unit:'回',need:6,lim:50,star:[10,16],st:2,foes:[],
  tick(T){const M=T.M,f=me(T);f.hibi=60;if(T.g){if(T.g>1&&(f.st!=='hit'||++T.g>200)){T.g=0;T.p=f.st==='respawn'?1:44;T.say();}else T.g=Math.max(2,T.g);}
   else if((T.p=(T.p??40)-1)<=0&&f.st!=='out'){const s=T.s=-(T.s||-1),w=T.n>=4,q=T.n%3;T.g=1;Object.assign(f,{x:w?s*(M.S.half+7):-s*4,y:w?-.6:2.5+q*.8,vx:0,vy:0,kx:w?-s*23:s*5,ky:w?5:9+q*1.5,ground:null,st:'hit',t:0,stun:150,kpow:15,uk:0,ukc:0,jumps:1,free:false,airdodge:false,inv:0,ledgeCd:0,move:null,dir:s,charging:false,buf:{},dead:0});M.ev.push({k:'launch',f:0,x:f.x,y:f.y});}},
  ev(e,T){if(!T.g)return;if(e.k==='uke'&&!e.f){T.g=0;T.p=e.wall?60:34;T.add();}else if(e.k==='bounce'||e.k==='wall'){T.g=0;T.p=50;T.say();}}},
 {k:'combo',n:'つなげて 3連',d:'間を あけずに 3回つづけて当てる。それを 4回',unit:'回',need:4,lim:60,star:[14,26],st:2,foes:[{cpu:0}],
  tick(T){const f=T.M.f[1];quick(f);f.hibi=Math.min(f.hibi,12);},ev(e,T){if(e.k==='hit'&&e.f===0&&e.combo===3){T.add();me(T).combo=0;}}},
 {k:'back',n:'崖っぷちの帰還',d:'外へ とばされた所から 6回 もどる。だんだん 遠くなる',unit:'回',need:6,lim:50,star:[14,20],st:0,foes:[],
  tick(T){const M=T.M,f=me(T);if(T.g){const ok=f.ground!==null||f.st==='ledge';if(ok&&f.t>6){T.add();T.g=0;T.p=T.n>=6?999:22;}else if(f.st==='respawn'){T.g=0;T.p=10;T.say('もういちど');}}
   else if((T.p=(T.p??1)-1)<=0){const s=T.s=-(T.s||-1);T.g=1;Object.assign(f,{x:s*(M.S.half+3.4+T.n*.55),y:2.4,vx:s*3,vy:3,kx:0,ky:0,ground:null,st:'air',t:0,jumps:1,free:false,airdodge:false,inv:0,ledgeCd:0,move:null,dir:-s,charging:false,buf:{}});M.ev.push({k:'launch',f:0,x:f.x,y:f.y});}},ev(){}},
 {k:'bell',n:'大鐘を鳴らせ',d:'灯った鐘を たたいて、相手を 合わせて 5人 おし出す',unit:'人',need:5,lim:60,star:[15,26],st:1,foes:[{cpu:1},{cpu:1},{cpu:1}],team:1,
  tick(T){const M=T.M;for(const f of M.f)if(f.i)quick(f);if(M.bell.cd>150)M.bell.cd=150;},ev(e,T){if(e.k==='bell')T.by=e.f;if(e.k==='bellhit'&&e.f&&T.by===0)T.add();}},
 {k:'dare',n:'崖ぎわの挑発',d:'守り中に 上で 挑発。左右の 崖で かわるがわる 4回',tip:'反対の 崖ぎわで！',unit:'回',need:4,lim:60,star:[17,28],st:2,foes:[{cpu:2}],
  tick(T){quick(T.M.f[1]);},ev(e,T){if(e.k==='taunt'&&e.f===0&&e.ok){const s=Math.sign(e.x);if(e.edge>.25&&s!==T.sd){T.sd=s;T.add();}else T.say();}}},
 {k:'wind',n:'谷風のり',d:'赤い布が はためく側の 崖の外で 風に のり、台へ もどる。左右で 5回',tip:'赤い布が はためく側へ！',unit:'回',need:5,lim:60,star:[20,32],st:3,foes:[],
  tick(T){const M=T.M,f=me(T),h=M.S.wind.per/2;if(f.st==='respawn'||f.st==='out')T.r=0;if(T.r&&f.ground!==null){T.r=0;T.add();M.t+=Math.max(0,h-1-M.t%h);}},ev(e,T){if(e.k==='ride'&&!e.f)T.r=1;}},
 {k:'shaku',n:'灼熱の一撃',d:'床の すきまが 赤く 光っている間、その上から 攻撃を 当てる。左右で 4回',tip:'光っている 床の 上から！',unit:'回',need:4,lim:60,star:[17,28],st:5,foes:[{cpu:0}],
  tick(T){const M=T.M,f=M.f[1],S=M.S;quick(f);const w=ventAt(S,M.t+M.vo),h=S.vent.per/2;/* 待ち時間は とばす */if(w.b>=VENT.ac)M.vo+=h-w.p;else if(w.p<VENT.on-50)M.vo+=VENT.on-50-w.p;/* その側へ 着くまで 待つ */if(w.p===VENT.on-1&&me(T).x*w.side<S.vent.x-1.4)M.vo--;if(w.side!==T.s&&w.p>VENT.on-60){T.s=w.side;T.h=0;edgeSpot(M,f,w.side*(S.half-.8));f.dir=-w.side;}f.hibi=Math.min(f.hibi,25);},
  foe(T,f){const x=(T.s||-1)*(T.M.S.half-.8)-f.x;return{...NOIN,x:f.ground!==null&&f.st!=='hit'&&Math.abs(x)>.5?Math.sign(x)*.7:0};},
  ev(e,T){if(e.k==='hit'&&e.f===0&&!T.h){if(T.M.hot(me(T))){T.h=1;T.add();}else T.say();}}},
 {k:'mizu',n:'水ごもり',d:'水が あふれている間に 崖ぎわで 覚悟を ため、奥義を 放つ。3回',tip:'水の中の 崖ぎわで ためて 奥義！',unit:'回',need:3,lim:60,star:[25,36],st:6,foes:[{cpu:0}],
  tick(T){const M=T.M,f=M.f[1],m=me(T),w=floodAt(M.S,M.t);quick(f);f.hibi=Math.min(f.hibi,20);if(!T.r){T.r=1;m.gauge=78;}/* 待ち時間は とばす */if(w.b>=FLD.ac)M.t+=M.S.flood.per-w.p+FLD.on-20;else if(w.p<FLD.on-20)M.t+=FLD.on-20-w.p;if(!w.k&&m.gauge<100)m.gauge=78;},
  foe(T,f){const x=(Math.sign(me(T).x)||1)*5.6-f.x;return{...NOIN,x:f.ground!==null&&f.st!=='hit'&&Math.abs(x)>.4?Math.sign(x):0};},
  ev(e,T){if(e.k==='super'&&e.f===0){T.add();me(T).gauge=78;}}},
 {k:'crowd',n:'3人がかり',d:'手を組んだ3人を 合わせて 5回 場外へ',unit:'人',need:5,lim:120,star:[45,75],st:0,foes:[{cpu:1},{cpu:1},{cpu:1}],team:1,items:1,
  tick(T){for(const f of T.M.f)if(f.i){quick(f);if(f.st!=='respawn')f.hibi=Math.max(f.hibi,55);}},ev(e,T){if(e.k==='ko'&&e.f&&e.by===0)T.add();}},
 {k:'nori',n:'三つのり',own:'tsuzumi',d:'輪が とじる瞬間に 攻撃して のりを 3つ ため、必殺を 当てる。3回',tip:'輪が とじる瞬間に！',unit:'回',need:3,lim:60,star:[14,26],st:2,foes:[{cpu:0}],
  tick(T){const f=T.M.f[1];quick(f);f.hibi=Math.min(f.hibi,20);},ev(e,T){if(e.k==='hit'&&e.f===0&&e.id==='N'){if(me(T).move?.bt===3)T.add();else T.say('のりを 3つ ためてから！');}if(e.k==='beatx'&&!e.f)T.say();}},
 {k:'dohyo',n:'土俵で 押し出し',own:'iwao',d:'下＋必殺で 土俵を つくり、その中から 4回 場外へ',tip:'土俵の中から！',unit:'回',need:4,lim:60,star:[20,34],st:0,foes:[{cpu:0}],
  tick(T){const M=T.M,f=M.f[1];quick(f);if(f.st==='respawn')T.w=1;if(T.w&&f.st==='air'){T.w=0;const a=me(T);edgeSpot(M,f,(a.dzt>0?a.dzx:a.x)>0?-3:3);}if(f.st!=='respawn')f.hibi=Math.max(f.hibi,120);},
  foe(T,f){const a=me(T),x=(a.dzx||0)-f.x;return{...NOIN,x:a.dzt>0&&f.st!=='hit'&&f.ground==='main'&&Math.abs(x)>1.5?Math.sign(x)*.7:0};},
  ev(e,T){const f=me(T);if(e.k==='hit'&&e.f===0)T.e=f.dzt>0&&Math.abs(f.x-f.dzx)<DZ.r;if(e.k==='ko'&&e.f===1){if(T.e)T.add();else T.say();T.e=0;}}},
 {k:'yuka',n:'床ぬけ',d:'はしの床に 立つ相手へ 技を当てて 床を外し、3回 落とす',tip:'とばさずに、床を 外して！',unit:'回',need:3,lim:90,star:[30,48],st:4,foes:[{cpu:0,key:'kurogane'}],
  tick(T){const M=T.M,f=M.f[1];if(f.st==='respawn')T.w=1;quick(f);if(!T.w0||T.w&&f.st==='air'){T.w0=1;T.w=T.dr=0;T.s=-(T.s||-1);edgeSpot(M,f,T.s*(M.S.flap+1.4));f.dir=-T.s;}f.hibi=Math.min(f.hibi,4);/* 合図の間は ふんばる（押し出してしまわない） */if(M.fl[T.s>0?1:0].t>0&&f.ground==='main'&&f.x*T.s>M.S.flap-.4&&f.x*T.s<M.S.flap+.5)f.x=T.s*(M.S.flap+.5);for(const q of M.fl)if(q.t>FL.warn+50&&q.t<FL.warn+FL.dn&&f.ground!==null)q.t=FL.warn+FL.dn-1;/* 落とせなかったら すぐ もどす */},
  foe(T,f){const x=(T.s||1)*(T.M.S.flap+1.4)-f.x;return{...NOIN,x:f.ground!==null&&f.st!=='hit'&&Math.abs(x)>.5?Math.sign(x)*.6:0};},
  ev(e,T){const f=T.M.f[1];if(e.k==='flset'&&f.ground!==null&&f.x*T.s<T.M.S.flap+.3)edgeSpot(T.M,f,T.s*(T.M.S.flap+1.4));if(e.k==='fldrop'&&f.x*(e.s?1:-1)>T.M.S.flap&&f.y>-1)T.dr=1;if(e.k==='ko'&&e.f===1){if(T.dr)T.add();else T.say();}}},
 {k:'watari',n:'灯わたり',own:'touma',d:'灯籠の そばへ 来た 相手へ 入れかわって 打つ。4回',tip:'灯籠の そばへ 来た時に！',unit:'回',need:4,lim:60,star:[16,30],st:0,foes:[{cpu:0}],
  tick(T){const f=T.M.f[1];quick(f);f.hibi=Math.min(f.hibi,20);},foe(T,f){const a=me(T),x=(a.tn>0?a.tx:a.x)-f.x;const w=f.st!=='hit'&&Math.abs(x)>.9?Math.sign(x):0,bl=a.tn>0&&w&&Math.abs(a.x-f.x)<1.5&&(a.x-f.x)*w>0;/* 間に 立たれたら とびこえる */if(bl&&f.ground!==null&&T.t%24===0)T.hp=10;if(T.hp>0)T.hp--;return{...NOIN,x:w*(bl||f.ground===null?1:.6),j:T.hp>0?1:0};},
  ev(e,T){if(e.k==='hit'&&e.f===0){if(e.id==='B2')T.add();else T.say();}}},
 {k:'enishi',n:'縁むすび',own:'yosuga',d:'必殺で つなぎ、もう一度 必殺で 引き、下＋必殺で 断ち切る。4回',tip:'つなぐ → 引く → 下＋必殺！',unit:'回',need:4,lim:60,star:[18,32],st:0,foes:[{cpu:0}],
  tick(T){const f=T.M.f[1];quick(f);f.hibi=Math.min(f.hibi,20);},foe(T,f){const d=me(T).x-f.x;return{...NOIN,x:f.st!=='hit'&&f.ground!==null&&me(T).ln<0&&Math.abs(d)>4.2?Math.sign(d)*.6:0};},
  ev(e,T){if(e.k==='link'&&e.f===0)T.pl=0;if(e.k==='lpull'&&e.f===0)T.pl=1;if(e.k==='hit'&&e.f===0&&e.id==='B2'){if(T.pl)T.add();else T.say();T.pl=0;}}}];
export class Trial{
 constructor(i,M,say){this.d=TRIALS[i];this.i=i;this.M=M;this.n=0;this.t=0;this.end=0;this.say_=say||(()=>{});}
 add(){if(!this.end){this.n++;this.pop=1;}}
 say(s){this.say_(s||this.d.tip);}
 input(f){return this.d.foe?this.d.foe(this,f):null;}
 // 試合を1コマ進めた あとに呼ぶ
 step(){if(this.end)return;for(const e of [...this.M.ev])this.d.ev(e,this);if(this.M.stop<=0)this.d.tick(this);this.t++;if(this.n>=this.d.need)this.end=1;else if(this.t>=this.d.lim*60)this.end=-1;}
 get sec(){return this.t/60;}
 stars(){return this.end<1?0:starOf(this.i,this.sec);}
}
export const starOf=(i,s)=>s==null?0:s<=TRIALS[i].star[0]?3:s<=TRIALS[i].star[1]?2:1;
export const trialRun=(i,key,o={})=>{const d=TRIALS[i],q=KEYS.filter(k=>k!==key);return{pl:[{key,team:0,...o},...d.foes.map((f,j)=>({key:f.key||q[j%3],cpu:f.cpu,col:f.key===key?1:0,team:d.team?1:j+1}))],opt:{train:true,items:d.items||0,team:0}};};

// 六十秒組手：3人が つぎつぎ 来る。崖ぎわの力で 倒すと 2点。倒すほど 相手は 手ごわく、早く もどる
export const RUSH={k:'rush',n:'六十秒組手',d:'60秒で 何人 ふっとばせるか。崖ぎわの力で 倒すと 2点',unit:'点',lim:60};
export class Rush{
 constructor(M){this.d=RUSH;this.M=M;this.n=0;this.ko=0;this.ed=0;this.t=0;this.end=0;this.last=-999;}
 input(){return null;}
 step(){if(this.end)return;const M=this.M;for(const e of M.ev){if(e.k==='hit'&&e.f===0)this.e=e.edge;if(e.k==='ko'&&e.f){const by=e.by===0;if(by){const p=this.e>.25?2:1;this.n+=p;this.ko++;if(p>1)this.ed++;this.pop=1;this.big=p>1;}}if(e.k==='ko'&&!e.f){this.n=Math.max(0,this.n-1);this.pop=1;this.big=0;}}
  if(M.stop<=0)for(const f of M.f){if(f.st==='respawn'){if(f.t>(f.i?20:30))f.t=171;}else if(f.i){f.hibi=Math.max(f.hibi,this.ko<6?70:this.ko<14?55:40);f.cpu=Math.min(4,1+(this.ko/6|0));}}
  if(++this.t>=this.d.lim*60)this.end=1;}
 get sec(){return this.t/60;}
}
export const rushRun=(key,o={})=>{const q=KEYS.filter(k=>k!==key);return{pl:[{key,team:0,...o},...[0,1,2].map(j=>({key:q[(j+(Date.now()/1000|0))%q.length],cpu:1,team:1}))],opt:{train:true,items:0,gim:0,team:0}};};

// 沖とばし：15秒 たたいて ひびを ため、さいごの 一撃で どこまで とばせるか。崖ぎわほど 強いが、早まると あまり とばず、自分が 落ちると 時間が へる
export const FAR={k:'far',n:'沖とばし',d:'15秒のうちに 1回だけ、沖へ ふっとばす。ひびを ためて、崖ぎわから！',unit:'m',lim:15,fall:3};
export const FARS=[[0,'岸の すぐ そば'],[80,'岸の 沖'],[200,'水道橋の あたり'],[350,'入り江の 口'],[600,'外海'],[900,'水平線の むこう']];
// とんだ 強さと 角度（ラジアン）から メートルへ。45度が いちばん とぶ。真上や 真下は あまり とばない
export const farM=(pow,ang)=>{const s=Math.abs(Math.cos(ang)),q=Math.sin(ang);return Math.round(pow*pow*.42*Math.max(.12,Math.min(1,.35+1.3*s*Math.max(0,q)))*10)/10;};
export class Far{
 constructor(M){this.d=FAR;this.M=M;this.n=0;this.t=0;this.end=0;this.h=null;M.f[0].x=-2.4;M.f[1].x=1.6;}
 input(){return{...NOIN};}
 step(){if(this.end)return;const M=this.M,o=M.f[1];for(const e of M.ev){if(e.k==='hit'&&e.o===1)this.h={pow:e.pow,ang:e.ang,edge:e.edge,id:e.id,hibi:Math.floor(o.hibi)};
   else if(e.k==='ko'&&e.f===1){this.n=this.h?farM(this.h.pow,this.h.ang):0;this.side=e.x<0?-1:1;this.end=1;return;}
   else if(e.k==='ko'&&!e.f){this.t+=FAR.fall*60;this.pop=1;}}
  const f=M.f[0];if(f.st==='respawn'&&f.t>20)f.t=171;if(M.stop<=0)this.t++;
  // 時間切れでも、とんでいる 間は 見とどける
  if(this.t>=FAR.lim*60&&!(o.st==='hit'||M.stop>0||o.y<-1.5&&o.st!=='ledge'))this.end=-1;}
 get sec(){return Math.min(FAR.lim,this.t/60);}
}
export const farRun=(key,o={})=>({pl:[{key,team:0,...o},{key:'kurogane',col:key==='kurogane'?1:0,cpu:0,team:1}],opt:{train:true,items:0,gim:0,team:0}});
