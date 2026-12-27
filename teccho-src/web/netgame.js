// オンラインの 試合：ホストの端末だけが 体力・撃破・得点・時間を 決める。自分の動きと 銃は 自分の端末で すぐ動く。
// 画面も 通信の方法も 知らない（send(相手,文,速い?) だけ 使う）ので、node だけで 試せる
import {cl,mix} from './phys.js';import {atts} from './feat.js';import {Man,WP,ALL,ORD,kit3,rpmE} from './game.js';import {GR} from './gear.js';import {BW,BH} from './range.js';import {Tags,Siege} from './modes.js';import {hero,UG} from './hero.js';
export const NETV=23;
const wrap=a=>{while(a>Math.PI)a-=6.2831853;while(a<-Math.PI)a+=6.2831853;return a};const R2=v=>Math.round(v*100)/100,R3=v=>Math.round(v*1000)/1000;const num=(v,d=0,m=1e4)=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<=m?v:d;const vec=(a,m=200)=>Array.isArray(a)&&a.length>=3&&a.slice(0,3).every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<=m)?a.slice(0,3):null;
export const clean=(s,n=10)=>String(s??'').replace(/[<>&"'`\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,n);
// 姿を 数の列に
const row=m=>[m.nid,m.ls||0,Math.round(m.x*100),Math.round(m.y*100),Math.round(m.z*100),Math.round(m.vx*20),Math.round(m.vz*20),Math.round(wrap(m.yaw)*2000),Math.round(m.pitch*2000),(m.alive?1:0)|(m.crouch?2:0)|(m.sprint?4:0)|(m.air?8:0)|(m.adsK>.5||m.in.ads&&m.rl<=0?16:0)|(m.rl>0?32:0)|(m.gh?64:0)|(m.gT>0?128:0)|(m.mlT>.04?256:0)|(m.li?512:0)|(m.vault?1024:0)|(m.ldr?32768:0)|(m.in.fire?2048:0)|(m.sl>0?4096:0)|(m.inv>0?8192:0)|(m.gh&&m.gh.k!=='f'?16384:0)|(m.tlt>.5?65536:m.tlt<-.5?131072:0),ALL.indexOf(m.w),Math.ceil(m.hp),Math.round((m.blind||0)*10)];
class Track{ // 届いた姿を ためて、少し前の 時刻を なめらかに 見せる
 constructor(d){this.L=[];this.off=null;this.d=d}
 clear(){this.L=[]}
 push(t,now,r){const o=now-t;if(this.off===null||o<this.off||o>this.off+1.5)this.off=o;else this.off+=(o-this.off)*.004;const L=this.L;if(L.length&&t<=L[L.length-1].t){if(t<L[L.length-1].t-3)this.L=[];else return}this.L.push({t,r});if(this.L.length>40)this.L.shift()}
 at(now){const L=this.L;if(!L.length)return null;const t=now-this.off-this.d;let i=L.length-1;while(i>0&&L[i].t>t)i--;if(i>0)L.splice(0,i);const a=L[0].r,b=L[1]&&L[1].r;const u=b&&t>L[0].t?cl((t-L[0].t)/(L[1].t-L[0].t)):0;const ex=b||t<L[0].t?0:Math.min(.15,t-L[0].t);return {a,b:b||a,u,ex}}
}
function pose(G,m,q,dt){ // 列を 人に あてはめる。はじまりの 瞬間には 音などの 出来事も 起こす
 const {a,b,u,ex}=q;const far=Math.hypot(a[2]-b[2],a[4]-b[4])>300||a[1]!==b[1];const k=far?0:u;const lp=i=>a[i]+(b[i]-a[i])*k;const f=(k>.5?b:a)[9],p=m.nf||0;m.nf=f;
 m.vx=lp(5)/20;m.vz=lp(6)/20;m.x=lp(2)/100+m.vx*ex;m.y=lp(3)/100;m.z=lp(4)/100+m.vz*ex;m.yaw=a[7]/2000+wrap((b[7]-a[7])/2000)*k;m.pitch=lp(8)/2000;
 m.crouch=!!(f&2);m.cr+=((m.crouch?1:0)-m.cr)*(1-Math.exp(-14*dt));m.sprint=!!(f&4);m.air=!!(f&8);m.in.ads=f&16?1:0;m.in.fire=f&2048?1:0;m.li=f&512?1:0;m.vault=f&1024?{}:null;m.ldr=f&32768?{}:null;m.sl=f&4096?.3:0;const w=ALL[a[10]]||'ar';if(w!==m.w){m.w=w;if(!m.am[w])m.am[w]={m:0,r:0};G.ev('switch',{m,w})}const W=G.wp(m);
 m.adsK=cl(m.adsK+(f&16?dt:-dt*1.25)/W.adsT);m.tlt+=((f&65536?1:f&131072?-1:0)-m.tlt)*(1-Math.exp(-13*dt));const on=n=>f&n&&!(p&n);if(on(32)){m.rl=m.rd=w==='sg'?1:W.rel;G.ev('reload',{m,shell:w==='sg'?1:0,emp:0})}else if(f&32){m.rl-=dt;if(m.rl<.02){m.rl=w==='sg'?.5:.02;if(w==='sg')G.ev('shell',{m})}}else m.rl=0;
 if(f&64){const kk=f&16384?m.spk:'f';if(!m.gh){m.gh={k:kk,t:0};G.ev('pin',{m,k:kk})}else m.gh.t+=dt}else m.gh=null;if(on(128)){m.gT=.44;G.ev('swing',{m})}else m.gT=f&128?Math.max(.05,m.gT-dt):0;if(on(256)){m.mlT=.58;G.ev('swing',{m,ml:1})}else m.mlT=f&256?Math.max(.05,m.mlT-dt):0;
 if(on(4096))G.ev('slide',{m});if(on(1024))G.ev('vault',{m});else if(on(8)&&!m.vault)G.ev('jump',{m});if(p&8&&!(f&8)&&!m.vault)G.ev('land',{m,v:3});m.wd=G.deep(m);G.foot(m,dt)}
// ホストから みんなへ 知らせる 出来事と、その中身
const g3=g=>({id:g.id,k:g.k,x:R2(g.x),y:R2(g.y),z:R2(g.z)});
const FW={hurt:e=>({e:e.e,by:e.by,d:Math.round(e.d),head:e.head?1:0,kill:e.kill?1:0,boom:e.boom,h:e.h&&e.h.p?{p:e.h.p.map(R2)}:null}),kill:e=>({e:e.e,by:e.by,head:e.head?1:0,w:e.w,boom:e.boom,train:e.train,melee:e.melee,back:e.back,d:e.d&&R2(e.d),dir:e.dir&&e.dir.map(R2),p:e.p&&e.p.map(R2),lad:e.by?e.by.lad:0}),
 tag:e=>({m:e.m,g:{x:R2(e.g.x),y:R2(e.g.y),z:R2(e.g.z),team:e.g.team},ok:e.ok}),zone:e=>({z:e.z,t:e.t,was:e.was}),round:e=>({r:e.r,atk:e.atk}),work:e=>({s:e.s,m:e.m}),plant:e=>({s:e.s,m:e.m}),defuse:e=>({s:e.s,m:e.m}),blow:e=>({s:e.s}),rend:e=>({t:e.t,why:e.why}),
 squall:e=>e,tide:e=>e,train:e=>({k:e.k?1:0}),hap:e=>({p:e.p,k:e.k?1:0}),lamp:e=>({i:e.i,p:e.p,d:e.d.map(R2)}),throw:e=>({m:e.m,g:{...g3(e.g),vx:R2(e.g.vx),vy:R2(e.g.vy),vz:R2(e.g.vz),t:R2(e.g.t),team:e.g.team}}),pop:e=>({g:g3(e.g)}),blind:e=>({m:e.m,t:R2(e.t),by:e.by}),support:e=>({m:e.m,k:e.k,p:e.p&&{id:e.p.id,x:R2(e.p.x),y:R2(e.p.y),z:R2(e.p.z)}}),supply:e=>({m:e.m}),hill:e=>({i:e.i}),open:e=>({s:e.s}),supok:e=>({m:e.m}),mshell:e=>({x:R2(e.x),y:R2(e.y),z:R2(e.z),by:e.by}),
 smack:e=>({m:e.m,man:e.man,p:e.p&&e.p.map(R2)}),ladder:e=>({m:e.m,r:e.r,lad:e.m.lad}),steal:e=>({m:e.m,e:e.e}),over:e=>({win:e.win,sc:e.sc}),count:e=>e,go:e=>({}),law:e=>e};
FW.lnew=e=>({mv:e.mv,m:e.m});FW.race=e=>({q:e.q,n:e.n,b:e.b,d:e.d,S:e.S,L:e.L,m:e.m});FW.latt=e=>({m:e.m,w:e.w,a:e.a});
FW.cart=e=>({q:e.q,t:e.t});FW.flag=e=>({q:e.q,m:e.m,t:e.t});FW.ping=e=>({m:e.m,p:e.p.map(R2),e:e.e});
/* 役割戦 */const f3=f=>({id:f.id,k:f.k,w:f.w,team:f.team,x:R2(f.x),y:R2(f.y),z:R2(f.z),yaw:R2(f.yaw||0)});
FW.skill=e=>({m:e.m,sl:e.s,k:e.k});FW.ult=e=>({m:e.m,sl:e.s,k:e.k,p:e.k==='guns'&&e.m.gnP?{x:R2(e.m.gnP.x),y:R2(e.m.gnP.y),z:R2(e.m.gnP.z)}:null});FW.down=e=>({...FW.hurt({...e,d:e.d||0}),w:e.w,melee:e.melee});FW.raise=e=>({m:e.m,by:e.by});FW.rvgo=FW.raise;FW.ulok=e=>({m:e.m});FW.found=e=>({m:e.m,by:e.by,k:e.k});FW.trapd=e=>({m:e.m,by:e.by,g:f3(e.f)});FW.wbrk=e=>({by:e.by,g:f3(e.f)});FW.noeff=e=>({e:e.e,by:e.by});
const ONLY={noeff:e=>[e.by],ulok:e=>e.m.G.men.filter(o=>o.team===e.m.team),ping:e=>e.m.G.men.filter(o=>o.team===e.m.team&&o!==e.m),hurt:e=>[e.e,e.by],supok:e=>[e.m],supply:e=>[e.m]};
export class NetGame{
 // o：{host, send(pid|null, 文, 速い), now()秒, B:()=>壊れる物の列, glass(番号,向き)}
 constructor(G,o){this.G=G;Object.assign(this,o);G.net=this;this.fl=0;this.T=new Map();this.tU=this.tS=0;this.gl=[];this.rej=0;this.why={};this.by=new Map()}
 off(){const G=this.G;if(G.net===this){G.net=null;G.cl=0}}
 // men：[{nid,team,name,pid|null(COM),kit,sp,sup,att}]。自分を 先頭に・自分の組を 0に して 渡す（ホストは そのまま）
 begin(o,men,pid){const G=this.G;this.pid=pid;const me=men.find(m=>m.pid===pid);this.fl=this.host?0:me.team;const L=this.host?[...men].sort((a,b)=>(b.pid===pid)-(a.pid===pid)):[me,...men.filter(m=>m!==me)];if(this.host)this.fl=me.team;G.cl=this.host?0:1;this.T.clear();this.last={};this.seq=0;
  G.start({...o,men:L.map(m=>({...m,team:this.ft(m.team),me:m.pid===pid,net:!!m.pid&&m.pid!==pid}))});this.nid=new Map(G.men.map(m=>[m.nid,m]));this.pm=new Map(G.men.filter(m=>m.pid).map(m=>[m.pid,m]));for(const m of G.men)if(m.net||G.cl&&m!==G.me)this.T.set(m,new Track(this.host?.07:.10));G.nd.id=G.me.nid*1e5;for(const m of G.men){m.hist=[];m.fb=4;m.fbT=0}}
 // どの端末でも 自分の組は 0。0 と 自分の番号を 入れかえる（2組でも、全員が敵でも 同じ式）
 ft(t){return t===0?this.fl:t===this.fl?0:t}
 fa(a){return a.map((_,i)=>a[this.ft(i)])}
 // ---- 書き方・読み方（人は 番号で、組は「はじめの 組」で 送る）
 enc(e){const G=this.G,o={};for(const k in e){const v=e[k];if(v===undefined||v===null)continue;if(v instanceof Man)o[k]={_:v.nid};else if(k==='z')o[k]=G.Z.indexOf(v);else if(k==='s')o[k]=G.siege.S.indexOf(v);else if(k==='g')o[k]=v.team===undefined?v:{...v,team:this.ft(v.team)};else o[k]=v}return o}
 dec(e){const G=this.G,o={};for(const k in e){const v=e[k];if(v&&typeof v==='object'&&v._!==undefined)o[k]=this.nid.get(v._);else if(k==='z')o[k]=G.Z[v];else if(k==='s')o[k]=G.siege&&G.siege.S[v];else if(k==='g')o[k]=v.team===undefined?v:{...v,team:this.ft(v.team)};else o[k]=v}return o}
 tk(k,e){const o={...e};if(k==='zone'||k==='rend')o.t=this.ft(e.t);if(k==='cart'&&e.t!==undefined)o.t=this.ft(e.t);if(k==='zone')o.was=this.ft(e.was);if(k==='round')o.atk=this.ft(e.atk);if(k==='over')o.win=this.ft(e.win);return o}
 // 試合の中で 出来事が 起きた時（ホスト）。org＝その出来事を 起こした人の 端末（自分では もう 見ている）
 ev(k,e){if(!this.host)return;const G=this.G;
  if(k==='spawn'){const m=e.m;m.ls=(m.ls||0)+1;const T=this.T.get(m);T&&T.clear();m.hist=[];this.send(null,['s',m.nid,m.ls,R2(m.x),R2(m.y),R2(m.z),R3(m.yaw),m.kit,m.w,m.hpM,m.big?1:0,m.name,m.hr|0]);return}
  if(k==='fire'){this.send(null,['f',this.encF(e)],0,this.org);return}
  const f=FW[k];if(!f)return;if(k==='smack'&&!e.man&&!e.p)return;const d=['e',k,this.enc(this.tk(k,f(e)))];const q=ONLY[k];if(q){for(const m of q(e))if(m&&m.net)this.send(m.pid,d);return}this.send(null,d,0,(k==='throw'||k==='smack'||k==='skill')?this.org:null)}
 encF(e){const B=this.B?this.B():[];const gl=this.gl;this.gl=[];const rc=this.G.range&&this.G.range.R;const tr=this.tr;this.tr=null;return {m:e.m.nid,w:e.w,o:e.o.map(R2),t:tr||undefined,r:rc&&rc.q==='up'?R3(rc.t):undefined,g:gl.length?gl:undefined,h:e.hits.map(h=>{const r=[...h.p.map(R2),R2(h.d)];if(h.man)r.push('m',h.man.nid);else if(h.w&&h.w.bd)r.push('b',h.w.bd.i,R3(h.w.u),R3(h.w.v));else if(h.w&&h.w.wl)r.push('p',h.w.wl.id,...['x','y','z'].map(k=>R2(h.w.n[k])));else if(h.w)r.push(h.w.k[0],h.w.brk?B.indexOf(h.w.brk):-1,...['x','y','z'].map(k=>R2(h.w.n[k])));return r})}}
 decF(f){const G=this.G,B=this.B?this.B():[];const K={m:'metal',s:'stone',w:'wood'};const o=vec(f.o);const m=this.nid.get(f.m);if(!o||!m||!Array.isArray(f.h)||!WP[f.w])return null;const hits=[];for(const r of f.h.slice(0,12)){const p=vec(r);if(!p)continue;const d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]],l=Math.hypot(...d)||1;const h={p,d:num(r[3],l,300),dir:d.map(v=>v/l),man:null,w:null};if(r[4]==='m'&&r.length===6)h.man=this.nid.get(r[5])||null;else if(r[4]==='b'){const b=G.range&&G.range.B&&G.range.B[r[5]],u=num(r[6],9),v=num(r[7],9);if(!b||Math.abs(u)>BW/2||v<0||v>BH)continue;h.w={n:this.v3?this.v3(b.n[0],0,b.n[1]):{x:b.n[0],y:0,z:b.n[1]},k:'wood',bd:b,u,v}}else if(r[4]==='p'){const n=[num(r[6]),num(r[7]),num(r[8])];h.w={n:this.v3?this.v3(...n):{x:n[0],y:n[1],z:n[2]},k:'metal',wl:G.sk&&G.sk.F.find(q=>q.id===r[5]&&q.bx)||0}}else if(r.length>=9){const n=[num(r[6]),num(r[7]),num(r[8])];h.w={n:this.v3?this.v3(...n):{x:n[0],y:n[1],z:n[2]},k:r[4]==='w'&&r[5]<0&&n[1]>.99&&p[1]<0?'water':K[r[4]]||'stone',brk:B[r[5]]&&B[r[5]].on?B[r[5]]:undefined}}hits.push(h)}if(Array.isArray(f.g)&&this.glass)for(const i of f.g.slice(0,8))this.glass(i,hits[0]?hits[0].dir:[0,0,1]);return {m,w:f.w,o,hits}}
 // ---- 毎コマ
 step(dt){const G=this.G,now=this.now();
  if(this.host){for(const m of G.men){if(m.alive){m.hist.push([now,m.x,m.y,m.z]);while(m.hist.length>1&&m.hist[0][0]<now-.7)m.hist.shift()}}
   if(now-this.tU>=.05){this.tU=now;this.send(null,['w',R3(now),G.men.map(row)],1)}if(now-this.tS>=.25){this.tS=now;this.state()}if(G.sk){let h=G.sk.F.length;for(const f of G.sk.F)h=(h*31+f.id)%1e9;if(h!==this.fH){this.fH=h;this.send(null,['y',G.sk.packF()])}}}
  else if(now-this.tU>=1/30){this.tU=now;const m=G.me;if(m.alive)this.send('H',['u',R3(now),row(m)],1)}}
 state(to=null){const G=this.G,s=G.siege,ft=t=>this.ft(t);const sn=[];for(let t=0;t<G.team.length;t++)for(const k of G.team[t].mem.values())if(k.s>=1&&G.t-k.t<.6&&k.m.alive&&k.m.team!==t)sn.push([ft(t),k.m.nid]);
  this.send(to,['g',{hk:G.sk?[G.sk.packM(),G.sk.packF()]:0,rg:G.range&&G.range.B?[G.range.mv,R2(G.range.tm),G.men.map(m=>[m.nid,...(m.rs||[0,0,0])]),(r=>r?[r.q,r.n,r.b,R2(r.t),r.d,r.S]:0)(G.range.R)]:0,st:G.st,cnt:R2(G.cnt||0),left:R2(G.left),sc:this.fa(G.sc),ov:G.over===null||G.over===undefined?null:ft(G.over),sq:[G.sqOn?1:0,R2(G.sq)],td:[R2(G.tide),G.tdP,R2(G.tdT),G.trK],on:G.on,rv:this.fa(G.sup.rv).map(R2),sn,
   M:G.men.map(m=>[m.nid,m.k,m.a,m.d,m.cap,m.hs,Math.round(m.mo||0),m.lad,m.tg||0,m.alive?1:0,Math.ceil(m.hp),R2(m.resT||0),m.gone?1:0,m.streak]),hl:G.hill?[G.hill.i,R2(G.hill.t)]:0,ct:G.cart?G.cart.pack():0,Z:G.Z.map(z=>[ft(z.own),R2(this.fl?-z.v:z.v),z.con]),
   F:G.flags?G.flags.F.map(f=>[ft(f.team),f.st,f.by?f.by.nid:-1,R2(f.x),R2(f.y),R2(f.z),R2(f.t),R2(f.hx),R2(f.hy),R2(f.hz)]):0,T:G.tags?G.tags.L.map(q=>[q.id,ft(q.team),R2(q.x),R2(q.y),R2(q.z),R2(q.t)]):0,S:s?[s.r,s.ph,R2(s.t),R2(s.fuse),s.on?s.S.indexOf(s.on):-1,s.hist.map(ft),s.S.map(q=>[R2(q.p),R2(q.d),q.w?q.w.nid:-1])]:0}])}
 // ---- 届いた 文
 got(from,m){if(!Array.isArray(m))return;const G=this.G;if(!this.nid)return;if(this.host)this.gotH(from,m);else this.gotC(m)}
 no(w){this.rej++;this.why[w]=(this.why[w]||0)+1}
 gotH(pid,d){const G=this.G,m=this.pm.get(pid);if(!m||!m.net)return;const now=this.now(),k=d[0];
  if(k==='u'){const r=d[2];if(!Array.isArray(r)||r.length<13||!r.every(v=>typeof v==='number'&&isFinite(v)))return this.no('形');if(r[1]!==m.ls||!m.alive)return;if(Math.abs(r[2])>4500||Math.abs(r[4])>4000||r[3]<-600||r[3]>1500)return this.no('場所');r[0]=m.nid;const kw=ALL[r[10]];if(!kw||!m.kit.includes(kw))r[10]=ALL.indexOf(m.w);{const a=m.ok_,x=r[2]/100,z=r[4]/100;if(a&&a[3]===r[1]){const go=Math.hypot(x-a[1],z-a[2]);if(go>3+11*Math.max(1,G.law.mv)*Math.max(0,Math.min(3,num(d[1],0,1e9)-a[0]))){this.no('動きが 速すぎる');m.bad_=(m.bad_||0)+1;if(m.bad_%15===1)this.send(pid,['b',m.ls,R2(a[1]),R2(a[4]),R2(a[2])]);return}}m.ok_=[num(d[1],0,1e9),x,z,r[1],r[3]/100]}this.T.get(m).push(num(d[1],0,1e9),now,r);return}
  if(k==='f'){const f=d[1]||{},w=f.w,W=WP[w]&&G.wp(m,w);if(!W||!m.kit.includes(w))return this.no('銃');if(!m.alive&&!(m.dt&&now-m.dt<.25)||m.dn)return;if(G.st!=='play')return;const el=Math.min(3,now-m.fbT);m.fbT=now;m.fb=Math.min(5,m.fb+el*rpmE(W)/60*1.12);if(m.fb<1)return this.no('速すぎる');m.fb--;f.m=m.nid;const e=this.decF(f);if(!e)return this.no('形');if(Math.hypot(e.o[0]-m.x,e.o[2]-m.z)>4)return this.no('撃った場所');m.inv=0;m.fl=W.qt?.12:.4;m.seen=G.t;
   if(G.range&&G.range.tally){G.range.tally(m,e.hits,1);G.range.rhit(m,e.hits,f.r)}this.org=pid;this.gl=Array.isArray(f.g)?f.g.slice(0,8):[];try{G.ev('fire',e);if(Array.isArray(f.l))for(const i of f.l.slice(0,3))if(G.on[i]&&G.L[i]){G.on[i]=0;G.ev('lamp',{i,p:G.L[i].p,d:e.hits[0]?e.hits[0].dir:[0,-1,0]})}}finally{this.org=null}G.noise(m,W.snd);
   if(G.sk){for(const h of e.hits)if(h.w&&h.w.wl)G.sk.hitW(h.w.wl,W.dmg,m);if(Array.isArray(f.t))for(const i of f.t.slice(0,2)){const q=G.sk.F.find(q=>q.id===i&&q.k==='trap'&&q.team!==m.team);if(q&&e.hits.some(h=>{const dx=q.x-e.o[0],dz=q.z-e.o[2],t=dx*h.dir[0]+(q.y+.14-e.o[1])*h.dir[1]+dz*h.dir[2];return t>0&&t<h.d+1&&Math.hypot(dx-h.dir[0]*t,q.y+.14-e.o[1]-h.dir[1]*t,dz-h.dir[2]*t)<.6})){G.sk.rm(q);G.ev('wbrk',{f:q,by:m})}}}
   let left=W.pel;for(const c of (Array.isArray(d[2])?d[2]:[]).slice(0,6)){const v=this.nid.get(c[0]);if(!v||!v.alive||!G.foe(m,v))continue;const n=[1,2,3].map(i=>Math.max(0,Math.min(left,num(c[i],0,20)|0)));if(n[0]+n[1]+n[2]>left||!(n[0]+n[1]+n[2])){this.no('数');continue}left-=n[0]+n[1]+n[2];const p=vec(c[4]);if(!p||!this.near(v,p,1.5)){this.no('当たった場所');continue}const ds=Math.hypot(p[0]-e.o[0],p[1]-e.o[1],p[2]-e.o[2]),F=W.fall;const dm=W.dmg*(n[0]+n[1]*W.head+n[2]*.8)*mix(1,F[2],cl((ds-F[0])/(F[1]-F[0])));const l=ds||1;G.hurt(v,dm,m,{head:n[1]>0?1:0,h:{p,d:ds,dir:[(p[0]-e.o[0])/l,(p[1]-e.o[1])/l,(p[2]-e.o[2])/l]}})}
   if((w==='sg'||w==='sn'))G.ev('cycle',{m,w});return}
  if(k==='l'){const v=this.nid.get(d[1]),p=vec(d[3]),q=vec(d[4],2);if(!m.alive||m.dn||G.st!=='play'||now-(m.mlN||-9)<.4)return;m.mlN=now;if(!v||!v.alive||!G.foe(m,v)||!p||!q)return;if(!this.near(v,p,1.7)||Math.hypot(v.x-m.x,v.z-m.z)>3.6)return this.no('なぐる距離');const bx=v.x-m.x,bz=v.z-m.z,l=Math.hypot(bx,bz)||1;const back=!!d[2]&&(-Math.sin(v.yaw)*bx-Math.cos(v.yaw)*bz)/l>.1;this.org=pid;G.ev('smack',{m,man:v});this.org=null;G.hurt(v,back||m.knife?200:62,m,{melee:1,back,h:{dir:q,p,d:l}});return}
  if(k==='t'){const q=d[1],p=vec(d[3]),v=vec(d[4],40);if(!GR[q]||!p||!v||!(m.alive||now-(m.dt||0)<.5)||G.st!=='play')return this.no('投げ物');if(now-(m.thN||-9)<.35)return this.no('投げ物の速さ');m.thN=now;if(Math.hypot(p[0]-m.x,p[2]-m.z)>4||Math.hypot(...v)>28)return this.no('投げた場所');const g={id:num(d[5],0,1e9),k:q,x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],t:cl(num(d[2],2),.2,GR[q].fuse),by:m,team:m.team,age:0};if(!G.law.nd)return this.no('投げ物なし');if(G.sk){if(m.dn)return;const a=hero(m.hr).a;if(!(m.gn[q]>0)){if(!(a.th===q&&m.sk1<.6))return this.no('投げ物の数');m.sk1=a.cd}else m.gn[q]--}G.nd.L.push(g);this.org=pid;G.ev('throw',{m,g});this.org=null;return}
  if(k==='q'){if(!G.range||!G.range.set||![0,1,2,3].includes(d[1])||now-(m.qT||-9)<.25)return;m.qT=now;if(d[1]===3)G.range.rgo(m);else G.range.set(d[1],m);return}
  if(k==='a'){if(!G.range||!ALL.includes(d[1])||!(d[2]===''||d[2]!=='lt'&&atts(d[1]).includes(d[2])))return;m.att={...m.att,[d[1]]:d[2]};G.ev('latt',{m,w:d[1],a:d[2]});return}
  if(k==='d'){if(m.alive)G.hurt(m,Math.max(0,num(d[1],0,999)),null,null);return}
  if(k==='m'){const p=vec(d[1],200),v=this.nid.get(d[2]);if(!p||Math.hypot(p[0]-m.x,p[2]-m.z)>95)return this.no('しるし');G.ping(m,v&&v.alive&&G.foe(m,v)&&v.team!==m.team&&G.pgSee(m,v)?{p:[v.x,v.y,v.z],e:v}:{p,e:null});return}
  if(k==='z'){/* わざ・ウルト：使えるかは ここで 決める */const S=G.sk,s=d[1];if(!S||!['a','b','u'].includes(s))return;const q=hero(m.hr)[s];if(q.k==='th')return;if(s==='a'&&m.sk1<.6)m.sk1=0;if(s==='u'&&m.ug>UG.max-1.5)m.ug=UG.max;if(S.no(m,s))return this.no('わざ');const a=m.yaw,b=m.pitch;m.yaw=num(d[3],m.yaw,9);m.pitch=cl(num(d[4],m.pitch,2),-1.55,1.55);if(q.k==='dash'){m.sk1=q.cd;m.dsX=-Math.sin(m.yaw);m.dsZ=-Math.cos(m.yaw);G.noise(m,13);this.org=pid;G.ev('skill',{m,s,k:'dash'});this.org=null}else{const p=d[2]&&vec([d[2].x,d[2].y,d[2].z]);S.use(m,s,p?{x:p[0],y:p[1],z:p[2]}:undefined)}m.yaw=a;m.pitch=b;return}
  if(k==='o'){if(G.sk&&m.dn){m.dn=.001;G.sk.end(m)}return}
  if(k==='r'){m.want=1;return}
  if(k==='k'){this.kit(m,d[1]);return}
  if(k==='p'){const p=d[1]&&{x:num(d[1].x,0,46),y:num(d[1].y,0,20),z:num(d[1].z,0,40)};if(m.sup==='m'&&(!p||G.sup.roof(p.x,p.y,p.z)||Math.hypot(p.x-m.x,p.z-m.z)>62))return;G.sup.use(m,p);return}}
 kit(m,k){if(!k||typeof k!=='object')return;if(this.G.sk){this.G.sk.later(m,k.hr,k.rw);return}if(Array.isArray(k.kit))m.nk=kit3(k.kit);m.nat=k.att&&typeof k.att==='object'?Object.fromEntries(Object.entries(k.att).filter(([w,x])=>ALL.includes(w)&&atts(w).includes(x))):{}}
 near(v,p,r){if(Math.hypot(v.x-p[0],v.z-p[2])<r)return 1;for(const h of v.hist)if(Math.hypot(h[1]-p[0],h[3]-p[2])<r&&p[1]>h[2]-.5&&p[1]<h[2]+2.4)return 1;return 0}
 gotC(d){const G=this.G,now=this.now(),k=d[0];
  if(k==='w'){for(const r of d[2]){const m=this.nid.get(r[0]);if(!m)continue;if(m===G.me){if(m.alive&&r[1]===m.ls){m.hp=r[11]}continue}if(r[1]!==m.ls)continue;m.hp=r[11];const T=this.T.get(m);T&&T.push(d[1],now,r)}return}
  if(k==='s'){const m=this.nid.get(d[1]);if(!m)return;m.kit=d[7];m.w=d[8];m.hpM=d[9];m.big=d[10];m.name=clean(d[11],14);m.ls=d[2];if(G.sk&&Number.isInteger(d[12])&&d[12]!==m.hr&&hero(d[12]).k!==hero(m.hr).k)m.hr=d[12];if(m===G.me&&m.nat)m.att=m.nat;m.reset([d[3],d[4],d[5],d[6]]);G.lawN(m);m.hpM=d[9];m.nf=0;const T=this.T.get(m);T&&T.clear();G.ev('spawn',{m});return}
  if(k==='f'){const e=this.decF(d[1]);if(!e||e.m===G.me)return;e.m.fl=G.wp(e.m,e.w).qt?.12:.4;if(!e.m.am[e.w])e.m.am[e.w]={m:0,r:0};if(G.range&&G.range.tally)G.range.tally(e.m,e.hits,1);const w=e.m.w;e.m.w=e.w;G.ev('fire',e);if(e.w==='sg'||e.w==='sn')G.ev('cycle',{m:e.m,w:e.w});e.m.w=w;return}
  if(k==='g'){this.apply(d[1]);return}
  if(k==='n'){this.add(d[1]);return}
  if(k==='y'){if(G.sk)G.sk.syncF(d[1]);return}
  if(k==='b'){const m=G.me,p=vec([d[2],d[3],d[4]]);if(p&&m.alive&&d[1]===m.ls){[m.x,m.y,m.z]=p;m.vx=m.vy=m.vz=0}return}
  if(k==='e'){const n=d[1],e=this.tk(n,this.dec(d[2])),me=G.me;if((n==='zone'&&!e.z)||(['work','plant','defuse','blow','open'].includes(n)&&!e.s))return;
   if(n==='hurt'){if(!e.e)return;if(e.e===me){me.hp=Math.max(0,me.hp-e.d);me.lastHit=G.t;me.lastBy=e.by}if(e.by===me&&!e.kill&&!e.boom)return}
   else if(['skill','ult','raise','found','trapd','wbrk','ulok','rvgo','noeff','down'].includes(n)){if(!G.sk||!(e.m||e.e||n==='wbrk'))return;const S=G.sk;if(e.sl)e.s=e.sl;if(e.g){e.f=e.g;delete e.g;if(n==='trapd'||n==='wbrk')S.F=S.F.filter(f=>f.id!==e.f.id||f.bx)}if(n==='skill'&&e.k==='dash'){const m=e.m;m.dsX=-Math.sin(m.yaw);m.dsZ=-Math.cos(m.yaw)}if(n==='ult')S.ultC(e);if(n==='down'){if(!e.by||!e.e.alive)return;S.lie(e.e,e.by,null)}if(n==='raise'){const m=e.m;m.dn=0;m.rvK=0;m.rvB=null;m.hp=Math.max(m.hp,45);m.dm_=0}if(n==='rvgo')e.m.rvB=e.by;if(n==='found')S.show(e.m,3);if(n==='trapd'&&e.f){S.show(e.m,e.f.w==='naru'?4:2);if(e.f.w==='stake')e.m.snT=2}}
   else if(n==='kill'){if(!e.e)return;e.e.dn=0;e.e.alive=false;e.e.hp=0;e.e.resT=1.6;e.e.want=0;e.e.d++;e.e.streak=0;e.e.vx=e.e.vz=0;if(e.by&&e.by!==e.e){e.by.k++;e.by.streak++;if(e.head)e.by.hs++;if(G.arms&&e.by===me&&e.lad===me.lad&&me.am[me.w]&&!me.knife)me.am[me.w].m=G.wp(me).mag}}
   else if(n==='ladder'){e.m.lad=e.lad;if(e.m===me)me.ladSet()}else if(n==='steal'){if(e.e)e.e.lad=Math.max(0,e.e.lad-1)}
   else if(n==='throw'){G.nd.L.push({...e.g,by:e.m,age:0})}else if(n==='pop'){const g=G.nd.L.find(g=>g.id===e.g.id);e.g.by=g&&g.by;e.g.team=g&&g.team;G.nd.L=G.nd.L.filter(q=>q!==g);G.nd.pop(e.g);return}
   else if(n==='blind'){e.m.blind=Math.max(e.m.blind||0,e.t)}
   else if(n==='lamp'){if(!G.on[e.i])return;G.on[e.i]=0}
   else if(n==='support'){if(e.p){e.p={...e.p,team:e.m.team,by:e.m,t:2,n:6,all:0,k:'f',age:9};G.sup.A.push(e.p)}if(e.m===me)me.mo=0}
   else if(n==='supply'){if(e.m===me){me.gn.f=Math.max(me.gn.f,2);me.gn[me.spk]=Math.max(me.gn[me.spk]||0,2);for(const w of me.kit){const a=me.am[w],W=G.wp(me,w);a.r=Math.max(a.r,W.res||W.mag*3)}}}
   else if(n==='hap'){G.trK=e.k?1:0;if(e.p===1)G.hapGo(G.trK);else G.hapBlow()}else if(n==='train'){G.trainGo(e.k?1:0)}else if(n==='round'){G.nd.clear();G.sup.A.length=0}else if(n==='hill'){if(!G.hill||!G.C.zone[e.i])return;G.hillTo(e.i);G.hill.t=40}else if(n==='squall')G.sqOn=e.on;else if(n==='tide')G.tdP=e.p;
   else if(n==='over'){if(G.over!==null&&this.ovD)return;this.ovD=1;G.st='over';if(G.ffa&&Array.isArray(e.sc)){G.sc=this.fa(e.sc);e.win=G.winOf(G.sc)}G.over=e.win}else if(n==='go'){G.st='play'}
   else if(n==='ping'){if(!e.m||!vec(e.p,200))return;G.pgPut(e)}
   else if(n==='lnew'){if(!G.range||!G.range.put||![0,1,2].includes(e.mv))return;G.range.put(e.mv)}else if(n==='race'){if(!G.range||!G.range.rset||(e.q==='up'&&!G.range.B[e.b]))return;G.range.rset(e)}else if(n==='latt'){if(!e.m||e.m===me)return;e.m.att={...e.m.att,[e.w]:e.a}}
   else if(n==='smack'&&!e.man){if(!e.p)return;e.h={k:'stone'}}
   G.ev(n,e)}}
 // ゆっくりの 全体の 状態：途中で 1つ 抜けても、これで 必ず そろう
 apply(s){const G=this.G,ft=t=>this.ft(t),fl=this.fl;if(!s||!Array.isArray(s.M))return;if(G.sk&&s.hk){G.sk.syncM(s.hk[0]);G.sk.syncF(s.hk[1])}G.st=s.st;G.cnt=s.cnt;if(s.rg&&G.range&&G.range.put){const R=G.range;if(R.mv!==s.rg[0]&&[0,1,2,3].includes(s.rg[0]))R.put(s.rg[0]);const r_=s.rg[3];if(r_&&!R.R&&(r_[2]<0||R.B[r_[2]])){R.R={S:r_[5]||{},q:r_[0],n:r_[1],b:r_[2],t:num(r_[3]),d:num(r_[4]),got:{},lc:9};R.ver++}if(Math.abs(R.tm-s.rg[1])>.12)R.tm=num(s.rg[1]);for(const r of s.rg[2]){const m=this.nid.get(r[0]);if(m&&m!==G.me)m.rs=r.slice(1,4)}}if(Math.abs(G.left-s.left)>.3||s.st!=='play')G.left=s.left;G.sc=this.fa(s.sc);G.sqOn=s.sq[0];if(Math.abs(G.sq-s.sq[1])>.2)G.sq=s.sq[1];G.tdP=s.td[1];G.tdT=s.td[2];if(s.td[3]!==undefined)G.trK=s.td[3];G.tdG=s.td[0];if(Math.abs(G.tide-s.td[0])>.25)G.tide=s.td[0];G.sup.rv=this.fa(s.rv);s.on.forEach((v,i)=>{if(!v&&G.on[i]){G.on[i]=0;G.ev('lampoff',{i})}});
  for(const [t,n] of s.sn){const m=this.nid.get(n);if(m&&ft(t)===0)G.know(0,m,1)}
  for(const r of s.M){const m=this.nid.get(r[0]);if(!m)continue;m.k=r[1];m.a=r[2];m.d=r[3];m.cap=r[4];m.hs=r[5];if(!(m===G.me&&m.moL>G.t))m.mo=r[6];if(m===G.me&&G.arms&&m.lad!==r[7]){m.lad=r[7];m.ladSet()}m.lad=r[7];m.tg=r[8];m.gone=r[12];if(m.streak<r[13])m.streak=r[13];if(!r[9]&&m.alive&&s.st!=='over'){m.dg=(m.dg||0)+1;if(m.dg>1){m.alive=false;m.hp=0;m.resT=r[11];G.ev('gone',{m})}}else m.dg=0;if(!r[9])m.resT=r[11]}
  if(s.ct&&G.cart)G.cart.sync(s.ct,fl);
  if(s.hl&&G.hill){if(G.hill.i!==s.hl[0]&&G.C.zone[s.hl[0]])G.hillTo(s.hl[0]);G.hill.t=s.hl[1]}
  s.Z.forEach((z,i)=>{const q=G.Z[i];if(!q||q.cart)return;q.own=ft(z[0]);q.v=fl?-z[1]:z[1];q.con=z[2]});
  if(s.F&&G.flags)for(const q of s.F){const f=G.flags.F[ft(q[0])];if(!f)continue;f.st=q[1];f.by=this.nid.get(q[2])||null;f.t=q[6];[f.hx,f.hy,f.hz]=q.slice(7,10);if(!f.by){f.x=q[3];f.y=q[4];f.z=q[5]}}
  if(s.T&&G.tags){const o=new Map(G.tags.L.map(q=>[q.id,q]));G.tags.L=s.T.map(q=>Object.assign(o.get(q[0])||{},{id:q[0],team:ft(q[1]),x:q[2],y:q[3],z:q[4],t:q[5]}))}
  if(s.S&&G.siege){const S=G.siege,a=s.S;S.r=a[0];S.ph=a[1];S.t=a[2];S.fuse=a[3];S.on=a[4]<0?null:S.S[a[4]];S.hist=a[5].map(ft);a[6].forEach((q,i)=>{const x=S.S[i];x.p=q[0];x.d=q[1];x.w=this.nid.get(q[2])||null})}}
 // 相手や 参加者の 姿（ホスト：ほかの人の分／参加者：自分いがい 全員）
 pup(m,dt){const q=this.T.get(m)&&this.T.get(m).at(this.now());m.blind=Math.max(0,(m.blind||0)-dt);if(q)pose(this.G,m,q,dt);else{m.vx=m.vz=0}}
 // ---- 参加者が ホストへ
 fire(e,by,lamps){this.send('H',['f',{...this.encF(e),l:lamps&&lamps.length?lamps:undefined},[...by].map(([v,q])=>[v.nid,q.n[0],q.n[1],q.n[2],q.h.p.map(R2)])])}
 melee(e,h){this.send('H',['l',e.nid,h.back?1:0,h.h.p.map(R2),h.h.dir.map(R2)])}
 nade(g){this.send('H',['t',g.k,R2(g.t),[g.x,g.y,g.z].map(R2),[g.vx,g.vy,g.vz].map(R2),g.id])}
 fall(d){this.send('H',['d',Math.round(d)])}
 skill(s,p){const m=this.G.me;this.send('H',['z',s,p?{x:R2(p.x),y:R2(p.y),z:R2(p.z)}:0,R3(wrap(m.yaw)),R3(m.pitch)]);return 1}
 giveUp(){this.send('H',['o'])}
 respawn(){this.send('H',['r'])}
 sup(p){this.send('H',['p',p&&{x:R2(p.x),y:R2(p.y),z:R2(p.z)}])}
 ping(q){this.send('H',['m',q.p.map(R2),q.e?q.e.nid:-1])}
 sendKit(k){this.G.me.nat=k.att;this.send('H',['k',k])}
 // 途中から 1人 ふえる（訓練場だけ）。ホストは ほかの人へ 知らせ、来た人へ いまの ようすを 送る
 add(q){const G=this.G;if(!q||!G.range||this.nid.has(q.nid))return;const m=new Man(G,G.men.length,0,clean(q.name)||'？',false);Object.assign(m,{nid:q.nid,pid:q.pid,net:1,nq:q,li:0,sup:'m',spk:q.sp==='b'?'b':'s',kit:[...ALL],att:{...q.att},hist:[],fb:4,fbT:0,rs:[0,0,0]});m.w=q.kit&&ORD.includes(q.kit[0])?q.kit[0]:'ar';m.reset([0,-50,0,0]);m.alive=false;m.resT=9;G.men.push(m);this.nid.set(m.nid,m);this.T.set(m,new Track(this.host?.07:.10));if(!this.host)return;this.pm.set(m.pid,m);this.send(null,['n',{nid:q.nid,name:m.name,pid:q.pid,kit:q.kit,sp:q.sp,att:q.att}],0,q.pid);for(const o of G.men)if(o!==m&&o.alive)this.send(q.pid,['s',o.nid,o.ls||0,R2(o.x),R2(o.y),R2(o.z),R3(o.yaw),o.kit,o.w,o.hpM,0,o.name]);G.spawn(m);this.state(q.pid)}
 // 人が 抜けた：COM が 引きつぐか、その席を 空ける
 left(pid,bot){const G=this.G,m=this.pm&&this.pm.get(pid);if(!m)return;this.pm.delete(pid);m.net=0;m.pid=null;this.T.delete(m);m.in={mx:0,mz:0,jump:0,crouch:0,sprint:0,fire:0,ads:0,rel:0,sw:null,gr:0,sp:0,ml:0,br:0};m.vault=null;m.ldr=null;m.gh=null;m.gT=m.mlT=m.rl=0;if(bot){m.cpu=true;m.ai={st:'go',t:0,see:{},mem:null,rt:0,path:null,pi:0,think:.2,burst:0,gap:0,err:[0,0],et:0,stuck:0,cover:null,role:'push'};m.name=m.name+'（COM）';if(m.alive)for(const w of m.kit)m.am[w]={m:G.wp(m,w).mag,r:WP[w].res}}else{m.gone=1;if(m.alive){m.alive=false;m.hp=0;G.ev('gone',{m})}m.resT=1e9}return m}
}
