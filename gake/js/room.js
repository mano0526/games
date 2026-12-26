// オンラインの 部屋：人の出入り・えらんだ闘士・開始・試合中の ぬけと もどり。通信は net.js、試合の計算は roll.js
import {Net,clean,NETV} from './net.js';
import {Play} from './roll.js';
import {KEYS,STAGES,MODS} from './sim.js';
const TK=(()=>{try{return sessionStorage.gk_tk||(sessionStorage.gk_tk=Math.random().toString(36).slice(2,12));}catch(e){return Math.random().toString(36).slice(2,12);}})();
const RL=['type','stocks','mins','hp','sup','gim','edge','items','kb','mod','handi','team','ff','stage','co','bl'];
const int=(v,a,b,d=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const sqOf=v=>Array.isArray(v)?v.filter(k=>KEYS.includes(k)||k==='random').slice(0,2):[];
export class Room{
 // c：{SEL():えらぶ画面の中身, paint(), msg(文), end(わけ), load(cfg):Promise, begin(Play,cfg), lobby(), name(), nc():色の数, key():前に つかった闘士}
 constructor(c){this.c=c;this.st='';this.seats=[null,null,null,null];this.P=null;this.kv=0;this.net=new Net({msg:(p,m)=>this.got(p,m),join:p=>this.net.send(p,['w']),left:p=>this.left(p),end:w=>this.end(w)});}
 get on(){return this.net.live;}get host(){return !!this.net.host;}get code(){return this.net.code;}get me(){return this.host?'H':this.net.me;}
 get mine(){return this.seats.findIndex(s=>s&&s.id===this.me);}
 seat(o){return{id:null,n:'',key:this.c.key(),col:0,team:0,ok:false,sq:[],cpu:0,rt:0,kv:0,w:0,...o};}
 async make(pub){this.st='';this.seats=[null,null,null,null];const c=await this.net.make({host:this.c.name(),n:1,max:4,st:'lobby',pub});this.seats[0]=this.seat({id:'H',n:this.c.name(),tk:TK});this.st='lobby';try{NetDB.hub.report('gake',c);}catch(e){}this.pull();return c;}
 async join(code){this.st='';this.seats=[null,null,null,null];await this.net.join(code,this.c.name());this.last=this.code;this.hello();}
 hello(){this.net.send('H',['I',this.c.name(),TK,this.c.key(),0]);}
 leave(){this.stop();this.net.leave();this.st='';this.seats=[null,null,null,null];this.last='';}
 end(w){this.stop();this.st='';this.seats=[null,null,null,null];this.c.end(w);}
 stop(){clearInterval(this.bt);clearTimeout(this.wt);this.P=null;this.wait=null;this.cfg=null;}
 // 部屋の ようすを えらぶ画面へ（自分の 席は、送った変更が 返ってくるまで 手元を 先に 出す）
 pull(){const S=this.c.SEL();if(!S||S.mode!=='net')return;const old=S.s;S.s=this.seats.map((s,i)=>{if(!s)return null;const my=s.id===this.me,o=old[i];if(my&&o&&o.id===s.id&&!this.host&&s.kv<this.kv)return o;return{key:s.key,col:s.col,team:s.team,ok:s.ok,sq:s.sq||[],cpu:s.cpu,dev:my?this.c.dev():'net',id:s.id,n:s.n,rt:s.rt,md:s.md,w:s.w};});if(this.rl&&!this.host)for(const k of RL)if(k in this.rl)S[k]=this.rl[k];this.c.paint();}
 // えらぶ画面で 変えた物を 送る
 push(){const S=this.c.SEL();if(!S||S.mode!=='net'||!this.on)return;
  if(this.host){if(this.st!=='lobby')return;/* 試合の形が かわったら えらび直し */if(this.ty&&this.ty!==S.type)for(const s of this.seats)if(s&&s.id&&s.id!=='H'){s.ok=false;s.sq=[];}this.ty=S.type;S.s.forEach((o,i)=>{const s=this.seats[i];if(!o){if(s&&s.cpu)this.seats[i]=null;return;}if(!s&&o.cpu)this.seats[i]=this.seat({n:'COM',key:o.key,col:o.col,team:o.team,cpu:o.cpu,ok:true});else if(s&&(s.id==='H'||s.cpu))Object.assign(s,{key:o.key,col:o.col|0,team:o.team,sq:o.sq||[],ok:!!o.ok||!!s.cpu,cpu:o.cpu||0});else if(s&&o.team!==s.team)s.team=o.team;});this.share();}
  else{const i=this.mine,o=S.s[i];if(!o)return;const j=[o.key,o.col|0,o.ok?1:0,o.team,o.sq||[]].join();if(j!==this.sent){this.sent=j;this.net.send('H',['K',++this.kv,o.key,o.col|0,o.ok?1:0,o.team,o.sq||[]]);}}}
 share(f){if(!this.host)return;const S=this.c.SEL();if(S&&S.mode==='net')this.rl=Object.fromEntries(RL.map(k=>[k,S[k]]));for(const s of this.seats)if(s&&s.id&&s.id!=='H'){const l=this.net.L.get(s.id);s.rt=l?Math.round(l.rtt):0;s.md=l?l.mode:'';}
  const m=['L',{st:this.st,rl:this.rl,s:this.seats.map(s=>s&&{id:s.id,n:s.n,key:s.key,col:s.col,team:s.team,ok:s.ok,sq:s.sq,cpu:s.cpu,rt:s.rt,md:s.md,kv:s.kv,w:s.w})}],j=JSON.stringify(m);if(j===this.lastL&&!f)return;this.lastL=j;const n=this.seats.filter(s=>s&&s.id).length;if(n+this.st!==this.pubS){this.pubS=n+this.st;this.net.upd({n,st:this.st==='play'?'play':'lobby'});}this.net.send(null,m);}
 left(p){const i=this.seats.findIndex(s=>s&&s.id===p);if(i<0)return;const s=this.seats[i];this.c.msg(`${s.n} が ぬけました`);if(this.P)this.P.drop(p);if(this.cfg)(this.gone||(this.gone=new Map())).set(s.tk,p);if(this.wait){this.wait.delete(p);this.chk();}this.seats[i]=null;this.share();this.pull();}
 // 文が とどいた
 got(p,m){const k=m[0];
  if(this.host){const i=this.seats.findIndex(s=>s&&s.id===p),s=this.seats[i];
   if(k==='I'){if(s)return;const n=clean(m[1])||'客人',tk=clean(m[2],12);const key=KEYS.includes(m[3])?m[3]:KEYS[0];
     // 試合中に 切れた人が もどった
     const was=this.gone?.get(tk);let j=this.seats.indexOf(null);if(j<0)j=this.seats.findIndex(s=>s&&s.cpu&&!s.id);if(j<0){this.net.kick(p,'部屋が いっぱい');return;}
     this.seats[j]=this.seat({id:p,n,tk,key,team:j%2});this.fixCol(j);this.c.msg(`${n} が 入りました`);this.share(1);this.pull();
     if(was&&this.P){const q=this.P.P.get(was);if(q){Object.assign(this.seats[j],{key:this.cfg.pl[q.i].key,col:this.cfg.pl[q.i].col});this.P.P.delete(was);q.out=1;this.P.P.set(p,q);this.gone.delete(tk);this.net.send(p,['S',{...this.cfg,me:q.i,re:1}]);}}return;}
   if(!s)return;
   if(k==='K'){const v=int(m[1],0,1e9);if(v<=s.kv)return;s.kv=v;{s.re=1;if(KEYS.includes(m[2])||m[2]==='random')s.key=m[2];s.col=int(m[3],0,4);s.ok=!!m[4];s.team=int(m[5],0,1);s.sq=sqOf(m[6]);this.fixCol(i);}this.share();this.pull();}
   else if(k==='N'){if(this.wait){this.wait.delete(p);this.chk();}else if(this.P){const q=this.P.P.get(p);if(q&&q.out)this.back(p);}}
   else if(k==='W'){const q=this.P?.P.get(p);if(q&&q.out)this.back(p);else if(q)this.P.got(p,['r']);}
   else if(this.P)this.P.got(p,m,this.rtt(p));return;}
  if(k==='L'){const L=m[1]||{};const was=this.st;this.st=L.st==='play'?'play':'lobby';this.rl=this.rule(L.rl);this.seats=[0,1,2,3].map(i=>{const s=L.s?.[i];return s?this.seat({id:s.id==null?null:String(s.id),n:clean(s.n),key:KEYS.includes(s.key)||s.key==='random'?s.key:KEYS[0],col:int(s.col,0,4),team:int(s.team,0,1),ok:!!s.ok,sq:sqOf(s.sq),cpu:int(s.cpu,0,5),rt:s.rt|0,md:s.md==='relay'?'relay':'p2p',kv:s.kv|0,w:int(s.w,0,999)}):null;});if(was!==this.st){this.sent='';if(this.st==='lobby')this.c.lobby();}this.pull();return;}
  if(k==='S'){this.begin(m[1]);return;}
  if(k==='G'){if(this.ready){const r=this.ready;this.ready=null;r();}return;}
  if(k==='s'&&this.P&&this.resume){this.P.got('H',m);const f=this.resume;this.resume=null;f();return;}
  if(this.P)this.P.got('H',m,this.rtt('H'));}
 rtt(p){return this.net.L.get(p)?.rtt||0;}
 rule(r){r=r||{};return{type:['stock','san','time','hp'].includes(r.type)?r.type:'stock',stocks:int(r.stocks,1,9,3),mins:int(r.mins,1,9,3),hp:int(r.hp,50,300,150),sup:r.sup?1:0,gim:r.gim?1:0,edge:r.edge?1:0,items:int(r.items,0,2),kb:int(r.kb,0,2,1),handi:int(r.handi,0,3),mod:int(r.mod,0,MODS.length-1),team:r.team?1:0,ff:r.ff?1:0,stage:int(r.stage,-1,STAGES.length-1,-1),co:r.co?1:0,bl:int(r.bl,1,5,2)};}
 fixCol(i){const s=this.seats[i];let n=0;while(n++<5&&this.seats.some((q,j)=>q&&j!==i&&q.key===s.key&&q.col===s.col))s.col=(s.col+1)%4;}
 back(p){this.P.join(p);this.P.got(p,['r']);}
 // 部屋主：始める。pl は 席の順
 async go(pl,ids,opt,st){if(!this.host||this.st!=='lobby')return;this.st='play';clearInterval(this.bt);this.P=null;this.seats.forEach(s=>s&&(s.re=0));this.gone=new Map();let ow=0;const R=ids.filter(p=>p&&p!=='H').map(p=>this.rtt(p)/2).sort((a,b)=>b-a);ow=(R[0]||0)+(R[1]||0);const rel=ids.some(p=>p&&p!=='H'&&this.net.L.get(p)?.mode==='relay');if(rel)ow=Math.max(ow,260);
  const fr=ow*.06,cfg=this.cfg={v:NETV,pl,ids,opt,st,dl:rel?6:Math.max(2,Math.min(6,Math.round(fr)-3)),mx:Math.max(14,Math.min(rel?70:44,Math.round(fr*2)+10)),rel:rel?1:0};this.share(1);const w=this.wait=new Set(ids.filter(p=>p&&p!=='H'));
  for(const p of w)this.net.send(p,['S',{...cfg,me:ids.indexOf(p)}]);w.add('H');try{await this.c.load(cfg);}catch(e){this.st='lobby';this.wait=null;this.cfg=null;this.share(1);this.net.send(null,['X']);this.c.lobby();this.c.msg('場所を 読みこめませんでした');return;}if(this.wait!==w)return;w.delete('H');clearTimeout(this.wt);this.wt=setTimeout(()=>{for(const p of w)w.delete(p);this.chk();},20000);this.chk();}
 chk(){const w=this.wait;if(!w||w.size)return;this.wait=null;clearTimeout(this.wt);const cfg=this.cfg,ids=cfg.ids.map(p=>p==='H'||this.net.L.has(p)?p:null);this.net.send(null,['G']);const P=this.start(cfg,0,true);for(const [p]of [...P.P])if(!ids.includes(p))P.drop(p);this.c.begin(P,cfg);}
 start(cfg,me,host){const P=this.P=new Play({pl:cfg.pl,opt:cfg.opt,me,dl:cfg.dl,mx:cfg.mx,seats:cfg.ids,host,cap:cfg.rel?60:90,send:(to,m,f,sk)=>this.net.send(to,m,f,sk),on:(k,i)=>{if(cfg.pl[i]&&i!==me)this.c.msg(`${cfg.pl[i].n||'だれか'} が ${k==='drop'?'ぬけたので COMが かわります':'もどりました'}`);}});clearInterval(this.bt);const T=performance.now();this.bt=setInterval(()=>{if(this.P!==P)return;P.beat();if(host)this.watch(P,performance.now()-T);},cfg.rel?100:33);return P;}
 // 3秒 音さたのない人が いて 進めない時は、COM に かわってもらう
 watch(P,t){const R=P.R;if(R.lag>=R.mx&&P.stall>0&&t>4000){this.lagT=this.lagT||performance.now();if(performance.now()-this.lagT>3000){this.lagT=0;let w=null,c=Infinity;for(const [p,q]of P.P)if(!q.out&&R.conf(q.i)<c){c=R.conf(q.i);w=p;}if(w)P.drop(w);}}else this.lagT=0;}
 async begin(cfg){if(!cfg||cfg.v!==NETV||!Array.isArray(cfg.pl)||cfg.pl.length<2||cfg.pl.length>4||!cfg.pl.every(p=>p&&KEYS.includes(p.key)))return;cfg.pl=cfg.pl.map(p=>({key:p.key,col:int(p.col,0,4),cpu:int(p.cpu,0,5),handi:int(p.handi,0,3),...(p.team!=null?{team:int(p.team,0,1)}:{}),...(p.boss?{boss:1}:{}),...(Array.isArray(p.sq)&&p.sq.length===3&&p.sq.every(k=>KEYS.includes(k))?{sq:p.sq.slice()}:{}),n:clean(p.n)}));cfg.st=int(cfg.st,0,STAGES.length-1);const me=int(cfg.me,0,3);clearInterval(this.bt);this.P=null;this.cfg=cfg;this.st='play';const go=cfg.re?null:new Promise(r=>this.ready=r);try{await this.c.load(cfg);}catch(e){this.leave();this.c.end('場所を 読みこめませんでした');return;}if(this.cfg!==cfg)return;
  if(cfg.re){const P=this.start(cfg,me,false);await new Promise(r=>{this.resume=r;this.net.send('H',['N']);});if(this.P===P)this.c.begin(P,cfg,1);return;}
  this.net.send('H',['N']);await go;if(this.cfg!==cfg)return;this.c.begin(this.start(cfg,me,false),cfg);}
 // 画面を かくしていて 止まっていた 人が もどった
 wake(){if(this.P&&!this.host)this.net.send('H',['W']);}
 // 試合が おわって 部屋へ
 over(M){this.stopSoon();if(this.host&&this.st==='play'){const w=M.f.find(f=>f.rank===1);if(w&&this.cfg)M.f.forEach(f=>{if(f===w||M.opt.team&&f.team===w.team){const id=this.cfg.ids[f.i],s=id&&this.seats.find(s=>s&&s.id===id);if(s)s.w++;}});this.st='lobby';for(const s of this.seats)if(s&&s.id){s.ok=!!(s.re&&s.ok);s.re=0;}this.share(1);}}
 stopSoon(){const P=this.P;/* 次の試合が もう 始まっていたら さわらない */if(P)setTimeout(()=>{if(this.P===P){clearInterval(this.bt);this.P=null;this.cfg=null;}},1500);}
}
