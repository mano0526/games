// オンラインの 部屋：人の出入り・組分け・きまり・開始。通信は net.js、試合の中は netgame.js
import {FLD} from './fields.js';import {Net} from './net.js';import {ORD,ALL,kit3} from './game.js';import {atts} from './feat.js';import {NetGame,clean} from './netgame.js';
import {HERO} from './hero.js';
export const MAXN=6,RGN='みんなで 訓練場',OM=['kill','zone','hill','flag','bomb','duel','tag','ffa','arms'];const BOTN=['クロダ','ミナト','セト','ヴォルク','シュタール','ガイスト'];
export class Room{
 // c：{S,place(場所,空),begin(o,men,pid,NetGame),ng(),paint,to(画面),msg,end(わけ),kit(),pick(rule)}
 constructor(c){this.c=c;this.pl=[];this.st='';this.rl={};this.late=new Map();this.net=new Net({msg:(p,m)=>this.got(p,m),join:(p,n)=>this.join(p,n),left:(p,w)=>this.left(p,w),end:w=>this.end(w)})}
 get on(){return this.net.live}get host(){return this.net.host}get code(){return this.net.code}get me(){return this.host?'H':this.net.me}get mine(){return this.pl.find(p=>p.id===this.me)}
 get name(){const S=this.c.S;if(!S.nm){let n='';try{n=localStorage.gm_name||''}catch(e){}S.nm=clean(n)||'隊員'+(100+Math.random()*900|0)}return S.nm}
 async make(pub,ro){this.ro=ro?1:0;this.pl=[{id:'H',n:this.name,t:0,ok:1,...this.c.kit()}];this.st='lobby';this.rl=this.c.rule();const c=await this.net.make({host:this.name,n:1,max:this.mx,st:'lobby',mode:this.rl.mn,pub});try{NetDB.hub.report('teccho',c)}catch(e){}return c}
 async join_(code){this.pl=[];this.st='';await this.net.join(code,this.name);this.net.send('H',['I',this.name,this.c.kit()])}
 // 役割戦の 部屋は 2対2 まで
 get mx(){return this.ro?4:MAXN}get tmx(){return (this.host?this.ro:this.rl.ro)?2:3}
 sig(id,m){this.net.send(this.host?id:'H',['V',this.host?'H':id,m])}
 leave(){this.c.vo.end();this.net.leave();this.pl=[];this.st='';this.wait=null}
 end(w){this.c.vo.end();this.pl=[];this.st='';this.wait=null;this.c.end(w)}
 cnt(t){return this.pl.filter(p=>p.t===t).length}
 join(pid,n){if(this.pl.length>=this.mx){this.net.kick(pid,'部屋が いっぱい');return}this.pl.push({id:pid,n:clean(n)||'隊員',t:this.cnt(0)>this.cnt(1)?1:0,ok:0,kit:['ar','sg'],sp:'s',sup:'m',att:{}});this.c.msg(`${clean(n)} が 入った`);this.share()}
 left(pid,w){const p=this.pl.find(p=>p.id===pid);this.pl=this.pl.filter(q=>q!==p);const g=this.c.ng();if(g&&this.st==='play')g.left(pid,this.rl.bot);if(p)this.c.msg(`${p.n} が ぬけた`);if(this.wait){this.wait.delete(pid);this.chk()}this.late.delete(pid);this.share()}
 share(){if(!this.host)return;this.net.upd({n:this.pl.length,st:this.st==='lobby'?'lobby':'play',mode:this.rl.mn});for(const p of this.pl){const l=this.net.L.get(p.id);p.rt=l?Math.round(l.rtt):0;p.md=l?l.mode:''}this.net.send(null,['L',{st:this.st,rl:this.rl,pl:this.pl.map(p=>({id:p.id,n:p.n,t:p.t,ok:p.ok,rt:p.rt,md:p.md,in:p.in?1:0,w:this.ro?p.rw:p.kit&&p.kit[0],h:p.hr|0}))}]);this.c.vo.sync();this.c.paint()}
 rule(){if(!this.host)return;this.rl=this.c.rule();for(const p of this.pl)if(p.id!=='H')p.ok=0;this.share()}
 // 組を かわる・準備
 team(id=this.me){if(this.host){const p=this.pl.find(p=>p.id===id);if(!p||this.st!=='lobby')return;if(this.cnt(1-p.t)>=this.tmx){this.c.msg('その組は いっぱい');return}p.t=1-p.t;this.share()}else this.net.send('H',['T'])}
 rdy(){const p=this.mine;if(this.host||!p)return;this.net.send('H',['R',p.ok?0:1])}
 kit(){const k=this.c.kit();if(this.host){Object.assign(this.pl[0]||{},k);this.share()}else if(this.on)this.net.send('H',['I',this.name,k])}
 why(){if(this.st!=='lobby')return '試合中';const n=this.pl.filter(p=>!p.ok).length;if(n)return `準備待ち：あと${n}人`;if(!this.rl.bot&&this.rl.mode==='ffa'&&this.pl.length<2)return '2人は いる';if(!this.rl.bot&&this.rl.mode!=='ffa'&&(!this.cnt(0)||!this.cnt(1)))return '両方の組に 1人は いる';return ''}
 got(pid,m){const g=this.c.ng();const k=m[0];
  // 声の つなぎ：参加者どうしの 文は 部屋主が とりつぐ
  if(k==='V'){if(this.host){if(m[1]==='H')this.c.vo.got(pid,m[2]);else if(this.pl.some(p=>p.id===m[1]))this.net.send(m[1],['V',pid,m[2]])}else this.c.vo.got(m[1],m[2]);return}
  if(this.host){const p=this.pl.find(p=>p.id===pid);if(!p)return;
   if(k==='I'){p.n=clean(m[1])||p.n;const q=m[2]||{};if(Array.isArray(q.kit))p.kit=kit3(q.kit);p.hr=HERO[q.hr]?q.hr|0:0;p.rw=ORD.includes(q.rw)?q.rw:'ar';p.sp=q.sp==='b'?'b':'s';p.sup=['u','h','m'].includes(q.sup)?q.sup:'m';p.att={};if(q.att&&typeof q.att==='object')for(const x of ALL)if(atts(x).includes(q.att[x]))p.att[x]=q.att[x];this.share()}
   else if(k==='T'){if(this.st==='lobby'){if(this.cnt(1-p.t)<this.tmx){p.t=1-p.t;p.ok=0}this.share()}}else if(k==='R'&&this.st==='play'&&this.rl.rg){if(m[1]===2)this.add(pid)}else if(k==='B'){if(this.st==='play'&&this.rl.rg&&g){g.left(pid,0);p.in=0;this.share()}}else if(k==='R'){p.ok=m[1]?1:0;this.share()}else if(k==='N'){const q=this.late.get(pid);if(q){this.late.delete(pid);if(g&&this.st==='play'&&g.G.range&&!g.pm.has(pid)){g.add(q);p.in=1;this.c.msg(p.n+' が 訓練場に 来た');this.share()}}else if(this.wait){this.wait.delete(pid);this.chk()}}
   else if(g&&this.st==='play'&&/^[a-z]$/.test(k))g.got(pid,m);return}
  if(k==='L'){const s=m[1]||{},was=this.st;this.st=s.st;this.rl=s.rl||{};this.pl=(Array.isArray(s.pl)?s.pl:[]).slice(0,MAXN).map(p=>({id:String(p.id),n:clean(p.n)||'？',t:p.t?1:0,ok:p.ok?1:0,rt:p.rt|0,in:p.in?1:0,md:p.md==='relay'?'relay':'p2p',w:ORD.includes(p.w)?p.w:'ar',hr:HERO[p.h]?p.h|0:0}));if(was==='play'&&this.st==='lobby'){if(this.load)this.stop=1;if(g&&g.G.range)this.c.toRoom()}this.c.vo.sync();this.c.paint();return}
  if(k==='S'){this.begin(m[1],m[2]);return}
  if(g&&!this.load&&/^[a-z]$/.test(k))g.got(pid,m);else if(this.load&&/^[a-z]$/.test(k)&&k!=='w')this.load.push(m)}
 // 部屋主：始める
 // rg：みんなで 訓練場（準備は いらない・いつでも 出入りできる）
 async go(rg){if(!this.host||(rg?this.st!=='lobby':this.why()))return;this.rl=rg?{...this.c.rule(),rg:1,mn:RGN,mode:'range',map:2,tod:0,n:1,bot:0,law:{},lim:0}:this.c.rule(1);this.late.clear();for(const p of this.pl)p.in=rg?1:0;const R=this.rl,men=[];const n=Math.max(R.n,this.cnt(0),this.cnt(1));let id=0;const L=[0,1].map(t=>this.pl.filter(p=>p.t===t));const nm=BOTN.filter(b=>!this.pl.some(p=>p.n===b));if(R.mode==='ffa'&&!rg){const T=Math.max(R.bot?R.n:0,this.pl.length);for(let i=0;i<T;i++){const p=this.pl[i];men.push(p?{nid:id++,team:i,name:p.n,pid:p.id,kit:p.kit,sp:p.sp,sup:p.sup,att:p.att}:{nid:id++,team:i,name:nm.shift()||'COM',pid:null})}}else for(let i=0;i<n;i++)for(const t of[0,1]){const p=L[t][i];if(p)men.push({nid:id++,team:t,name:p.n,pid:p.id,kit:p.kit,sp:p.sp,sup:p.sup,att:p.att});else if(R.bot)men.push({nid:id++,team:t,name:nm.shift()||'COM',pid:null})}
  const o={n,mode:R.mode,lv:R.lv,time:R.mode==='bomb'||R.mode==='duel'?0:R.time,lim:R.lim||0,...(this.ro&&!rg?{ro:1}:{}),win:R.mode==='duel'?5:4,tod:R.tod,map:R.map,law:R.law||{}};if(rg){o.rk='lane';o.time=0;o.n=1;men.forEach((m,i)=>{m.team=0;m.nid=i})}else if(this.ro){/* 役割戦：人ごとの 役と 銃。コンピューターは 組の中で かぶらない役 */for(const m of men){const p=m.pid&&this.pl.find(p=>p.id===m.pid);if(p){m.hr=p.hr|0;m.kit=[p.rw||'ar','pi']}}for(const m of men)if(!m.pid){const us=men.filter(o=>o.team===m.team&&o.hr!==undefined).map(o=>o.hr),L=HERO.map((_,i)=>i).filter(i=>!us.includes(i));m.hr=L[Math.random()*L.length|0]}}this.st='play';this.men=men;this.share();this.net.send(null,['S',o,men]);const w=this.wait=new Set(this.pl.filter(p=>p.id!=='H').map(p=>p.id));w.add('H');this.cur=[o,men];
  try{await this.c.place(o.map,o.tod)}catch(e){this.wait=null;this.st='lobby';this.share();this.c.msg('読みこめなかった');return}if(this.wait!==w)return;w.delete('H');this.c.waitS(w.size);clearTimeout(this.wt);this.wt=setTimeout(()=>{if(this.wait===w&&w.size){const late=[...w];w.clear();this.chk();for(const p of late)this.net.kick(p,'読みこみが 間に合わなかった')}},40000);this.chk()}
 chk(){const w=this.wait;if(!w)return;this.c.waitS(w.size);if(w.size)return;this.wait=null;clearTimeout(this.wt);const [o,men]=this.cur;for(const m of men)if(m.pid&&!this.pl.some(p=>p.id===m.pid))m.pid=null;this.c.begin(o,o.mode==='range'?men.filter(m=>m.pid):men,'H');for(const id of[...this.wq||[]])this.add(id);this.wq=null}
 // 訓練場へ 途中から：いまいる人の 一覧を 送って 場所を 読んでもらい、返事（N）が来たら 立たせる
 add(pid){const g=this.c.ng(),p=this.pl.find(p=>p.id===pid);if(this.wait){if(!this.wait.has(pid))(this.wq=this.wq||new Set()).add(pid);return}if(!p||!g||!g.nid||!g.G.range||g.pm.has(pid)||this.late.has(pid))return;const q={nid:this.nx=Math.max(this.nx||0,...g.G.men.map(m=>m.nid))+1,team:0,name:p.n,pid,kit:p.kit,sp:p.sp,att:p.att};this.late.set(pid,q);const o={...this.cur[0]};this.net.send(pid,['S',o,[...g.G.men.filter(m=>!m.gone).map(m=>({nid:m.nid,team:0,name:m.name,pid:m.pid,kit:m.nq&&m.nq.kit,sp:m.spk,att:m.att})),q]])}
 // 訓練場から 部屋へ：部屋主なら 全員、ほかの人は 自分だけ
 back(){if(this.host){this.st='lobby';this.wait=null;this.late.clear();clearTimeout(this.wt);this.rl=this.c.rule();for(const p of this.pl){p.in=0;if(p.id!=='H')p.ok=0}this.share()}else this.net.send('H',['B']);this.c.toRoom()}
 enter(){this.net.send('H',['R',2])}
 async begin(o,men){this.load=[];const me=this.net.me;if(!o||!Array.isArray(men)||!men.some(m=>m.pid===me))return;for(const m of men)m.name=clean(m.name)||'？';try{this.stop=0;await this.c.place((FLD[o.map]||o.map===2)?o.map:0,o.tod?1:0)}catch(e){this.leave();this.c.end('場所を 読みこめなかった');return}if(!this.on||this.stop){this.load=null;this.c.toRoom();return}this.c.begin(o,men,me);const L=this.load;this.load=null;for(const m of L)this.c.ng().got('H',m);this.net.send('H',['N'])}
 over(){if(this.host&&this.st==='play'){this.st='lobby';for(const p of this.pl)if(p.id!=='H')p.ok=0;this.share()}}
}
