// 遊び方ごとの きまり：渡り銃（arms）・十波の守り（wave）・練習場（range）。画面なしでも動く
import {rnd} from './phys.js';import {hero} from './hero.js';
export const LAD=['sm','ar','br','mg','dm','sg','db','sn','pi','rv','x'].map(w=>[w,1]);export const LADN=LAD.reduce((a,b)=>a+b[1],0);
export const ladAt=n=>{let i=0;for(const [,k] of LAD){if(n<k)return i;n-=k;i++}return LAD.length-1};
export const WAVES=10;
export const PERK={
 hp:['ぶあつい胸当て','体力の上限 +35'],dmg:['徹甲弾','与えるダメージ +20%'],rel:['早込め','リロードが 30% 速い'],vamp:['奪う','倒すと 体力が 30 もどる'],mag:['大きな弾倉','1度に撃てる弾 +50%'],run:['軽い靴','足の速さ +12%'],nade:['投げ物袋','手榴弾を 毎波 4つ持つ'],head:['鷹の目','頭への ダメージ +60%'],rain:['雨男','時雨の間 ダメージ 1.7倍'],edge:['背水','体力40以下の間 ダメージ 1.8倍'],mate:['号令','味方の ダメージと 体力 +50%'],mel:['銃床','なぐると 必ず1撃。体力が 全部もどる']};
const MIX=[['sm','ar'],['ar','sm','sg'],['sg','sg','sm'],['ar','sn','dm'],['mg','br','sg'],['sm','db','sm','sn']];
export class Wave{ // 波：敵は 人数の決まった席を 使い回して 出てくる
 constructor(G){this.G=G;this.n=G.o.wv||0;this.up=1;this.from=[];this.left=0;this.ph='rest';this.t=5;this.offer=null;this.took=[]}
 init(){for(const k of this.G.o.took||[]){this.offer=[k];this.pick(0)}this.from=[...this.took]}
 get alive(){return this.G.men.filter(m=>m.team===1&&m.alive).length}get rem(){return this.left+this.alive}
 next(){const G=this.G;this.offer&&this.pick(Math.random()*3|0);this.n++;this.left=3+Math.round(this.n*1.3)+(G.o.n-1)*2;this.big=this.n%5===0?this.n/5:0;this.ph='fight';this.t=0;this.from=[...this.took];this.cap=Math.min(5,1+Math.ceil(this.n/3)+(G.o.n-1));let i=0;for(const m of G.men)if(m.team===1){m.resT=.2+i*1.1;i++}if(this.n%3===0&&G.rain){G.sqOn=1;G.sqT=90;G.ev('squall',{on:1})}G.ev('wave',{n:this.n,big:this.big})}
 step(dt){const G=this.G;if(this.ph==='rest'){const o=Math.ceil(this.t);this.t-=dt;if(Math.ceil(this.t)!==o&&this.t<3&&this.t>0)G.ev('count',{c:Math.ceil(this.t)});if(this.t<=0)this.next();return}this.t+=dt;
  this.kn=(this.kn||0)-dt;if(this.kn<=0){this.kn=3.5;const c=G.men.filter(m=>m.team===0&&m.alive);if(c.length)G.know(1,c[Math.random()*c.length|0],.45,this.rem<=2?1.5:7)}
  if(this.rem<=2)for(const m of G.men)if(m.team===1&&m.alive&&G.me)seenAll(G,m);
  if(this.rem<=0){if(G.sqOn){G.sqOn=0;G.ev('squall',{on:0})}if(G.tdP){G.tdP=0;G.ev('tide',{p:0})}G.sqT=1e9;if(this.n>=WAVES){G.end(0);return}this.ph='rest';this.t=14;this.up=1;G.ev('clear',{n:this.n});for(const m of G.men)if(m.team===0){if(!m.alive)G.spawn(m);else{m.hp=m.hpM;for(const w of m.kit){m.am[w].r=G.wp(m,w).res}m.gn.f=m.pk.nade?4:2;m.gn[m.spk]=m.cpu?1:2}}this.offer=this.deal()}}
 deal(){const m=this.G.me||{};const K=Object.keys(PERK).filter(k=>!(m.pk&&m.pk[k])&&(k!=='mate'||this.G.o.n>1)&&(k!=='rain'||this.G.rain));const o=[];while(o.length<3&&K.length)o.push(K.splice(Math.random()*K.length|0,1)[0]);return o}
 pick(i){const G=this.G,k=this.offer&&this.offer[i];if(!k)return;this.offer=null;this.took.push(k);const L=k==='mate'?G.men.filter(m=>m.team===0&&m!==G.me):G.me?[G.me]:[];for(const m of L){m.pk[k]=1;if(k==='mate'){m.hpM=150;m.hp=150}if(k==='hp'){m.hpM+=35;m.hp=m.hpM}if(k==='nade')m.gn.f=4;if(k==='mag')for(const w of m.kit)m.am[w].m=G.wp(m,w).mag}G.ev('perk',{k})}
 can(m){return this.ph==='fight'&&(m.team===1?this.left>0&&this.alive<this.cap:false)}
 make(m){ // つぎの敵を 決める
  this.left--;const M=MIX[(this.n-1)%MIX.length];const b=this.big>0;if(b)this.big--;m.big=b?1:0;const w=b?'mg':M[Math.random()*M.length|0];m.kit=[w,'pi'];m.w=w;m.hpM=b?360:100;m.name=b?'重装兵':m.nm}
}
const seenAll=(G,m)=>{const k=G.team[0].mem.get(m.id);if(!k||G.t-k.t>.8)G.team[0].mem.set(m.id,{x:m.x,y:m.y,z:m.z,t:G.t,s:1,m})};
// 練習場：的になる兵士。撃ってこない。倒すと すぐ立ち直る
// 役割戦の 人で 練習する時は、手榴弾の かわりに わざ2つと ウルト
export const drills=G=>{if(!G.sk)return DRILL;const h=hero(G.me?G.me.hr:0);return [['sa','わざ「'+h.a.n+'」'],['sb','わざ「'+h.b.n+'」'],['su','ウルト「'+h.u.n+'」'],...DRILL.filter(d=>d[0]!=='gr')]};
export const DRILL=[['move','歩いてみる'],['sprint','走る'],['ads','のぞいて 当てる'],['head','頭に 当てる'],['rel','弾を こめ直す'],['gr','手榴弾を 投げる'],['slide','走りながら しゃがんで 滑りこむ'],['vault','低い物に よじのぼる'],['ml','なぐって 倒す'],['sw','ちがう銃に 持ちかえる']];
// 認識票（tag）：倒した所に 札が落ち、拾って はじめて 点。味方の札を 拾えば 点を ふせげる
export class Tags{
 constructor(G){this.G=G;this.L=[];this.id=0;this.ds=[0,0]}
 drop(e,by){const G=this.G;this.L.push({id:++this.id,team:e.team,x:e.x,z:e.z,y:Math.max(0,G.ph.ground(e.x,e.z,e.y+.4)),t:0,by});if(this.L.length>14)this.L.shift()}
 step(dt){const G=this.G;for(const g of this.L){g.t+=dt;if(g.t<.45)continue;let b=null,bd=1.2;for(const m of G.men)if(m.alive&&Math.abs(m.y-g.y)<1.5){const d=Math.hypot(m.x-g.x,m.z-g.z);if(d<bd){bd=d;b=m}}if(!b)continue;g.got=1;const ok=b.team!==g.team;if(ok){G.sc[b.team]++;b.tg=(b.tg||0)+1}else{this.ds[b.team]++;b.td=(b.td||0)+1}G.sup.add(b,'as');G.ev('tag',{m:b,g,ok});if(ok&&G.o.lim&&G.sc[b.team]>=G.o.lim){G.end();break}}this.L=this.L.filter(g=>!g.got&&g.t<28)}
 best(m){const G=this.G;let b=null,bs=-26;for(const g of this.L){const d=Math.hypot(g.x-m.x,g.z-m.z)+Math.abs(g.y-m.y)*3;if(g.team===m.team&&d>8)continue;let s=-d*(g.by===m?.6:1)+(g.team===m.team?-7:3)-(28-g.t<d/4?30:0);for(const o of G.men)if(o!==m&&o.alive&&o.team===m.team&&Math.hypot(o.x-g.x,o.z-g.z)<d&&(!o.cpu||o.ai.tgo===g.id))s-=14;if(s>bs){bs=s;b=g}}return b}
}
// 旗取り：相手の 旗を 自分の 陣へ 持ち帰ると 1点。旗を 持つと 足が おそくなり、場所が 全員に 見える（欲ばるほど あぶない）
export const FLT=20,FLK=globalThis.FLK_??.22,FLR=globalThis.FLR_??1;   // 落ちた旗が 帰る秒・旗を 前へ 出す 割合・自分の旗を もどすのに 立つ秒
export class Flags{
 constructor(G){this.G=G;this.F=[];this.kT=0;this.tk=[0,0]}
 // 陣：出る場所の まん中に いちばん 近い、広い 所
 init(){const G=this.G,nav=G.nav,mid=L=>{let x=0,y=0,z=0;for(const n of L){x+=n.x;y+=n.y;z+=n.z}return [x/L.length,y/L.length,z/L.length]},C=[mid(G.S0[0]),mid(G.S0[1])],pit=G.C.blast?G.C.blast.p:[];
  // 復活する 所の まん中に 置くと、取っても すぐ 囲まれて 点が 入らない。相手の方へ FLK だけ 前に 出す
  this.F=[0,1].map(t=>{const c=C[t],e=C[1-t],fk=globalThis.FLK_??G.C.flk??FLK,x=c[0]+(e[0]-c[0])*fk,z=c[2]+(e[2]-c[2])*fk;const Q=[];for(const n of nav.N){if(n.out||n.lad||Math.hypot(n.x-x,n.z-z)>8||Math.abs(n.y-c[1])>1.2||G.C.train&&n.y<.5||pit.some(q=>Math.hypot(n.x-q[0],n.z-q[1])<G.C.blast.r+1))continue;let s=Math.hypot(n.x-x,n.z-z);for(let k=0;k<8;k++){const a=k*Math.PI/4;s+=(1-G.ph.ray(n.x,n.y+.7,n.z,n.x+Math.cos(a)*1.6,n.y+.7,n.z+Math.sin(a)*1.6))*3}Q.push([s,n])}
   Q.sort((a,b)=>a[0]-b[0]);const b=(Q.find(q=>nav.path(G.S0[t][0],q[1]))||[0,G.S0[t][0]])[1];return {i:t,team:t,hx:b.x,hy:b.y,hz:b.z,x:b.x,y:b.y,z:b.z,by:null,st:0,t:0}})}
 home(f){f.st=0;f.by=null;f.t=0;f.x=f.hx;f.y=f.hy;f.z=f.hz}
 has(m){return this.F.find(f=>f.by===m)}
 // 参加者の 端末でも 毎コマ：持っている人に ついて いく
 follow(){for(const f of this.F)if(f.by){f.x=f.by.x;f.y=f.by.y;f.z=f.by.z}for(const m of this.G.men)m.flg=0;for(const f of this.F)if(f.by)f.by.flg=1}
 step(dt){const G=this.G;for(const f of this.F){if(f.by&&(!f.by.alive||f.by.gone)){const g=G.ph.ground(f.x,f.z,f.y+.5);const n=G.nav.node(f.x,isFinite(g)?g:f.y,f.z);if(n){f.x=n.x;f.y=n.y;f.z=n.z}const m=f.by;f.by=null;f.st=2;f.t=0;G.ev('flag',{q:'drop',m,t:f.team})}
   if(f.by){const m=f.by,h=this.F[m.team];if(Math.hypot(m.x-h.hx,m.z-h.hz)<1.9&&Math.abs(m.y-h.hy)<1.5){G.sc[m.team]++;m.cap++;G.sup.add(m,'cap');G.sup.add(m,'kill');this.home(f);G.ev('flag',{q:'cap',m,t:f.team});if(G.o.lim&&G.sc[m.team]>=G.o.lim){G.end();return}}continue}
   if(f.st===2&&(f.t+=dt)>FLT){this.home(f);G.ev('flag',{q:'home',m:null,t:f.team});continue}
   let b=null,bd=1.35;for(const m of G.men){if(!m.alive||Math.abs(m.y-f.y)>1.5||m.team===f.team&&f.st===0)continue;const d=Math.hypot(m.x-f.x,m.z-f.z);if(d<bd){bd=d;b=m}}
   if(!b||b.team!==f.team)f.r=0;if(b){if(b.team===f.team){if((f.r=(f.r||0)+dt)<FLR)continue;f.r=0;this.home(f);b.cap++;G.sup.add(b,'as');G.ev('flag',{q:'ret',m:b,t:f.team})}else{f.by=b;f.st=1;this.tk[b.team]++;G.ev('flag',{q:'take',m:b,t:f.team});b.ai&&(b.ai.path=null);for(const m of G.men)if(m.cpu&&m.alive&&m.ai.mode==='flag')m.ai.path=null}}}
  this.follow();if((this.kT-=dt)<=0){this.kT=.6;for(const f of this.F)if(f.by)G.know(f.team,f.by,.9)}}
 // COM：持っていたら 帰る。取られたら 追う。あとは 攻めと 守りに 分かれる
 aim(m){const G=this.G,me=this.F[m.team],en=this.F[1-m.team];if(this.has(m))return {x:me.hx,y:me.hy,z:me.hz,run:2};const mt=G.men.filter(o=>o.alive&&o.team===m.team&&!this.has(o)),i=mt.indexOf(m);
  if(me.st){const o=[...mt].filter(q=>q.cpu).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z));const k=en.by?o.length:Math.ceil(o.length/2);if(o.indexOf(m)<k)return {x:me.x,y:me.y,z:me.z,run:1}}
  if(en.by)return {x:en.by.x,y:en.by.y,z:en.by.z,run:0,r:5};if(mt.length>2&&i===mt.length-1)return {x:me.hx,y:me.hy,z:me.hz,run:0,r:8};return {x:en.x,y:en.y,z:en.z,run:1}}
 plan(m,A,q,hurt,now){const G=this.G,own=this.has(m);if(!own&&(A.vis||hurt&&q&&now-q.t<3))return 0;const g=this.aim(m),d=Math.hypot(g.x-m.x,g.z-m.z);if(g.r&&d<g.r){if(A.mode==='flag'&&A.path)A.path=null;return 0}
  if(A.mode==='flag'&&A.path&&now-(A.fgT||-9)<(own?6:2.2))return 1;if(now-(A.fgT||-9)<.35)return A.mode==='flag'&&A.path?1:0;A.fgT=now;const n=G.nav.node(g.x+(g.r?rnd(-2,2):0),g.y,g.z+(g.r?rnd(-2,2):0));if(n&&G.goto(m,A,n,{run:g.run?1:0})){A.mode='flag';A.cr=0;return 1}return 0}
}
export class Range{
 constructor(G){this.G=G;this.done={};this.mv=0}
 did(k){if(this.done[k]||!drills(this.G).some(([q])=>q===k))return;this.done[k]=1;this.G.ev('drill',{k,all:drills(this.G).every(([q])=>this.done[q])})}
 place(me){const G=this.G,f=me.dir();let L=[];const Q=G.all.filter(n=>{const d=Math.hypot(n.x-me.x,n.z-me.z);return d>4&&d<42&&(n.x-me.x)*f[0]+(n.z-me.z)*f[2]>d*.72&&G.ph.los([me.x,me.y+1.6,me.z],[n.x,n.y+1.0,n.z])});for(const d of[7,12,18,26,38]){let b=null,bs=9;for(const n of Q){const l=Math.hypot(n.x-me.x,n.z-me.z);if(L.some(o=>Math.hypot(o.x-n.x,o.z-n.z)<2.2))continue;const s=Math.abs(l-d)+rnd(.8);if(s<bs){bs=s;b=n}}if(b)L.push(b)}return L}
 step(dt){const G=this.G,m=G.me;G.left=0;if(!m||!m.alive)return;const v=Math.hypot(m.vx,m.vz);if(v>1&&(this.mv+=dt)>.8)this.did('move');if(m.sprint&&v>4)this.did('sprint');if(m.sl>0)this.did('slide');if(m.vault)this.did('vault');for(const w of m.kit)m.am[w].r=Math.max(m.am[w].r,WPR(G,w));if(G.sk)return;if(m.gn.f<2&&m.gT<=0)m.gn.f=2;if(m.gn[m.spk]<2&&m.gT<=0)m.gn[m.spk]=2}
}
const WPR=(G,w)=>G.WP[w].res;
// 爆破（bomb）：1人1命。攻めは 2か所の どちらかに 爆薬を しかけ、守りは ふせぐか 止める。
// そばで 立ち止まっている間だけ 進む（動く・撃つ と 止まる）＝ しかけている間は 無防備
// 決闘で くばる 銃（2回ごとに かわる。全員 同じ）
export const DK=[['ar','pi'],['sm','pi'],['sn','pi'],['sg','pi'],['mg','pi'],['dm','pi'],['br','pi'],['db','rv'],['rv'],['pi'],['sn','sg'],['ar','sg']],DT={time:55,open:25,hold:3};
export const SG={time:60,plant:2.6,fuse:26,defuse:4.2,r:1.9};
export class Siege{
 constructor(G,win){this.G=G;this.win=win||4;this.r=0;this.S=G.C.site.map(([n,x,y,z])=>({n,x,y,z,r:SG.r,p:0,d:0,w:null}));this.hist=[];this.pick=this.S[0];this.sw=30;this.ph='end';this.t=0;this.fuse=0;this.on=null}
 get atk(){const h=this.win-1;return (this.r<h?0:this.r<h*2?1:this.r%2)^(this.fl||0)}
 begin(){const G=this.G;for(const s of this.S){s.p=s.d=0;s.w=null;s.boom=0}this.on=null;this.fuse=0;this.ph='go';this.t=0;G.left=SG.time;G.nd.clear();G.sup.A.length=0;for(const t of[0,1]){const T=G.team[t];T.mem.clear();T.alarm=null}
  this.pick=this.S[Math.random()*this.S.length|0];this.sw=rnd(22,40);G.st='count';G.cnt=2.2;G.lc=0;for(const m of G.men)m.alive=false;for(const m of G.men){G.spawn(m,1);m.inv=0;m.ai&&(m.ai.gd=null)}G.ev('round',{r:this.r+1,atk:this.atk})}
 fin(t,why){if(this.ph!=='go')return;const G=this.G;this.ph='end';this.t=0;G.sc[t]++;this.hist.push(t);this.r++;G.ev('rend',{t,why})}
 // その人が いま できること（しかける・止める）
 can(m,s){if(!m.alive||m.air||m.vault||Math.abs(m.y-s.y)>1.1||Math.hypot(m.x-s.x,m.z-s.z)>s.r)return 0;return m.team===this.atk?(this.on?0:1):this.on===s?2:0}
 busy(m){return Math.hypot(m.vx,m.vz)>.45||m.in.fire||m.gh||m.gT>0||m.mlT>0||m.in.ads}
 step(dt){const G=this.G;this.t+=dt;if(this.ph==='end'){if(this.t>2.6){if(Math.max(...G.sc)>=this.win){G.end();return}this.begin()}return}
  G.left-=dt;for(const m of G.men)m.wk=0;
  for(const s of this.S){let w=null,k=0;for(const m of G.men){const c=this.can(m,s);if(!c)continue;m.at=G.t;if(this.busy(m))continue;if(!w||m===s.w){w=m;k=c}}
   if(w!==s.w){if(w){s.nz=0}s.w=w}const f=k===2?'d':'p';if(w){const o=s[f];s[f]+=dt/(k===2?SG.defuse:SG.plant);w.wk=s[f];if(o===0||(s.nz-=dt)<=0){s.nz=.55;G.ev('work',{s,m:w,k});if(k===1){const T=G.team[1-this.atk];T.alarm={s,t:G.t};G.know(1-this.atk,w,.45,2)}else G.know(this.atk,w,.45,2)}
    if(s[f]>=1){if(k===1){s.p=1;this.on=s;this.fuse=SG.fuse;this.by=w;G.sup.add(w,'cap');w.cap++;G.ev('plant',{s,m:w});for(const m of G.men)if(m.cpu&&m.alive){m.ai.gd=null;m.ai.path=null;m.ai.mode=null}}else{G.sup.add(w,'cap');w.cap++;G.ev('defuse',{s,m:w});this.on=null;this.fin(1-this.atk,'defuse');return}}}
   else if(this.on!==s)s.p=Math.max(0,s.p-dt*1.2);if(!w||k!==2)s.d=Math.max(0,s.d-dt*.5)}
  const n=[0,0];for(const m of G.men)if(m.alive)n[m.team]++;const A=this.atk,D=1-A;
  if(this.on){G.left=this.fuse-=dt;if(this.fuse<=0){const s=this.on;this.on=null;s.boom=1;G.ev('blow',{s});G.blast({x:s.x,y:s.y+.6,z:s.z},null,9.5,420,1);this.fin(A,'blow');return}if(!n[D]){this.fin(A,'kill');return}}
  else if(!n[D]){this.fin(A,'kill');return}else if(!n[A]){this.fin(D,'kill');return}else if(G.left<=0){this.fin(D,'time');return}}
 // ---- 考え
 near(m,s){return Math.hypot(m.x-s.x,m.z-s.z)<s.r-.35&&Math.abs(m.y-s.y)<1}
 at(s){const N=this.G.nav;for(let i=0;i<14;i++){const a=rnd(6.283),r=Math.sqrt(Math.random())*(s.r-.7),n=N.node(s.x+Math.cos(a)*r,s.y,s.z+Math.sin(a)*r);if(n&&Math.hypot(n.x-s.x,n.z-s.z)<s.r-.45&&Math.abs(n.y-s.y)<.6)return n}return N.node(s.x,s.y,s.z)}
 // s を 見はれる場所：近すぎず、s が見えて、味方と はなれている
 post(m,s,lo=3.5,hi=10){const G=this.G;let b=null,bs=-1e9;const NC=G.nearBy(G.nav.cov,s,1),NA=G.nearBy(G.all,s,1);for(let i=0;i<70;i++){const L=i%3?NC:NA,n=L[Math.random()*L.length|0],d=Math.hypot(n.x-s.x,n.z-s.z);if(d<lo||d>hi)continue;if(!G.ph.los([s.x,s.y+1,s.z],[n.x,n.y+1.3,n.z]))continue;let q=rnd(2.5)+(i%3?2.5:0)-Math.hypot(n.x-m.x,n.z-m.z)*.16;for(const o of G.men)if(o!==m&&o.alive&&o.team===m.team){const p=o.ai&&o.ai.gd||o;if(Math.hypot(p.x-n.x,p.z-n.z)<3.5)q-=6}if(q>bs){bs=q;b=n}}return b}
 plan(m,A,q,hurt,now){const G=this.G,vis=A.vis,atk=m.team===this.atk,on=this.on;if(vis)return 0;const fr=q&&now-q.t<1.6;
  let s;if(on)s=on;else if(atk){s=this.pick;if(this.t>this.sw&&G.left>12){this.sw=1e9;if(Math.random()<.45)this.pick=this.S[(this.S.indexOf(s)+1)%this.S.length]}}
  else{const mt=G.men.filter(o=>o.team===m.team&&o.alive),al=G.team[m.team].alarm;if(al&&now-al.t<4)s=al.s;else{if(A.gs===undefined||now>(A.gst||0)){A.gst=now+rnd(14,26);A.gs=mt.length>1?mt.indexOf(m)%this.S.length:Math.random()*this.S.length|0;A.gd=null}s=this.S[A.gs]}}
  const job=atk?!on:on===s;const near=this.near(m,s);
  if(job){const o=G.men.find(o=>o!==m&&o.alive&&o.team===m.team&&(s.w===o||o.ai&&o.ai.mode==='site'&&o.id<m.id&&Math.hypot(o.x-s.x,o.z-s.z)<6)||o!==m&&!o.cpu&&o.alive&&o.team===m.team&&this.near(o,s));
   if(!o){if(near){A.path=null;A.mode='site';A.cr=1;A.scan=A.scan??rnd(6.283);if(now-(A.sc||-9)>1.3){A.sc=now;A.scan=rnd(6.283)}return 1}
    if(fr&&Math.hypot(q.x-m.x,q.z-m.z)<16&&(atk?G.left>30&&m.id%2===0:this.fuse>15))return 0;if(A.mode==='site'&&A.path&&A.dest&&Math.hypot(A.dest.x-s.x,A.dest.z-s.z)<s.r)return 1;if(hurt&&(atk?G.left>25:this.fuse>16))return 0;
    if(G.goto(m,A,this.at(s),{run:1})){A.mode='site';A.cr=0;return 1}return 0}}
  // 見はる
  if(q&&now-q.t<4&&Math.hypot(q.x-s.x,q.z-s.z)<(atk?13:8)&&!on)return 0;if(A.gd&&A.gp===s){if(A.mode==='post'&&A.path)return 1;if(Math.hypot(m.x-A.gd.x,m.z-A.gd.z)<1){A.cr=(now*.13+m.id*.3)%1<.6?1:0;if(now-(A.sc||-9)>1.5){A.sc=now;A.scan=on||Math.random()<.4?Math.atan2(-(s.x-m.x),-(s.z-m.z)):rnd(6.283)}if(now>(A.gx||0)){A.gd=null}return 1}}
  const n=this.post(m,s);if(n&&G.goto(m,A,n,{run:Math.hypot(n.x-m.x,n.z-m.z)>5})){A.gd=n;A.gp=s;A.gx=now+rnd(9,17);A.mode='post';return 1}return 0}
}

// 決闘：1人1命。全員 同じ銃。終わりの25秒は 中央が 開き、3秒 立てば 勝ち（隠れているほど 損）
export class Duel extends Siege{
 constructor(G,win){super(G,win||5);const z=G.C.zone[1];this.S=[{n:'◎',x:z[1],y:z[2],z:z[3],r:Math.min(2.6,z[4]),p:0,d:0,w:null}];this.kit=null;this.ks=[...DK].sort(()=>Math.random()-.5);this.duel=1}
 get atk(){return (this.r%2)^(this.fl||0)}
 get open(){return this.ph==='go'&&this.G.left<=DT.open}
 begin(){this.kit=this.ks[(this.r>>1)%this.ks.length];this.op=0;super.begin();this.G.left=DT.time}
 can(m,s){return this.open&&m.alive&&!m.air&&Math.abs(m.y-s.y)<1.1&&Math.hypot(m.x-s.x,m.z-s.z)<s.r?1:0}
 step(dt){const G=this.G;this.t+=dt;if(this.ph==='end'){if(this.t>2.6){if(Math.max(...G.sc)>=this.win){G.end();return}this.begin()}return}
  G.left-=dt;for(const m of G.men)m.wk=0;const s=this.S[0];if(this.open&&!this.op){this.op=1;G.ev('open',{s});for(const m of G.men)if(m.cpu&&m.alive&&!m.ai.vis){m.ai.path=null;m.ai.mode=null}}
  const n=[0,0],q=[0,0],h=[0,0];let w=null;for(const m of G.men)if(m.alive){n[m.team]++;h[m.team]+=m.hp;if(this.can(m,s)){q[m.team]++;m.at=G.t;w=m}}s.w=q[0]&&q[1]?null:w;if(s.w){const o=s.p;if(this.pt!==w.team){this.pt=w.team;s.p=0}s.p+=dt/DT.hold;w.wk=s.p;if(o===0||(s.nz=(s.nz||0)-dt)<=0){s.nz=.55;G.ev('work',{s,m:w,k:1});G.know(1-w.team,w,.45,2)}if(s.p>=1){w.cap++;this.fin(w.team,'hold');return}}else if(!w)s.p=Math.max(0,s.p-dt*.6);
  if(!n[0]||!n[1]){if(!n[0]&&!n[1])this.draw();else this.fin(n[0]?0:1,'kill');return}if(G.left<=0){const a=n[0]!==n[1]?n:h.map(v=>Math.round(v));if(a[0]===a[1])this.draw();else this.fin(a[0]>a[1]?0:1,'more')}}
 draw(){this.ph='end';this.t=0;this.r++;this.hist.push(-1);this.G.ev('rend',{t:-1,why:'draw'})}
 plan(m,A,q,hurt,now){const G=this.G;if(A.vis)return 0;const s=this.S[0];if(!this.open&&G.left>DT.open+3)return 0;const d=Math.hypot(m.x-s.x,m.z-s.z);if(d<s.r-.4&&Math.abs(m.y-s.y)<1){A.path=null;A.mode='site';A.cr=1;if(now-(A.sc||-9)>1.2){A.sc=now;A.scan=rnd(6.283)}return 1}if(A.mode==='site'&&A.path)return 1;if(m.id%2&&d<9&&q&&now-q.t<3)return 0;if(G.goto(m,A,this.at(s),{run:1})){A.mode='site';A.cr=0;return 1}return 0}
}
