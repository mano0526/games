// オンライン： 部屋（12人まで・足りない分は CPU）と レースの やりとり。
// 位置は 1秒15回、できごと（アイテム）は 起きた時だけ。自分の 車は 自分の 端末が 動かし、当たったかも 自分で 決める。CPU と 進行は 部屋主
import*as S from'./sim.js';import{Net,clean}from'./net.js';import{Voice}from'./voice.js';
const{CHARS,COURSES,ARENAS,CUPS,CC,PTS,clamp}=S,MAXH=12,HZ=1/15;const lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),r2=v=>Math.round(v*100)/100,int=(v,a,b,d=0)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.round(+v))):d;
const F={gr:1,dr:2,dl:4,bo:8,st:16,sh:32,sp:64,ro:128,fi:256,tr:512,rs:1024,fa:2048,gl:4096,ho:8192,wa:16384,ou:32768,sq:65536,off:131072};
const IT=Object.keys(S.ITEMS);
export function pack(k){const f=(k.grounded?F.gr:0)|(k.drift===2?F.dr:0)|(k.ddir<0?F.dl:0)|(k.boostT>0?F.bo:0)|(k.starT>0?F.st:0)|(k.shrinkT>0?F.sh:0)|(k.spinT>0?F.sp:0)|(k.rocketT>0?F.ro:0)|(k.finished?F.fi:0)|(k.trick?F.tr:0)|(k.respawnT>0?F.rs:0)|(k.falling?F.fa:0)|(k.gl?F.gl:0)|(k.holding?F.ho:0)|(k.inWater?F.wa:0)|(k.out?F.ou:0)|(k.squashT>0?F.sq:0)|(k.offroad?F.off:0);
  const a=[k.rid,r2(k.x),r2(k.y),r2(k.z),r2(wrap(k.visYaw)),r2(k.speed),r2(k.prog),k.lapMax,f,k.finished?Math.round(k.ftime*1000)/1000:0,k.coins,k.br?Math.round(k.bi):-1,r2(k.spinA||0),k.mt,r2(k.trickT||0),r2(k.steerSm||0),k.holding&&k.item?IT.indexOf(k.item):-1,k.orb?[k.orb.ty,k.orb.n]:0,k.balloons||0];return a;}
const okRow=d=>Array.isArray(d)&&typeof d[0]==='string'&&d[0].length<24&&d.slice(1,16).every(Number.isFinite);
const okL=L=>(Array.isArray(L)?L.slice(0,4):[]).map(p=>({char:int(p&&p.char,0,CHARS.length-1),frame:int(p&&p.frame,0,1e6)}));
export class Online{
  constructor(u){this.u=u;this.net=new Net({msg:(p,m)=>this.got(p,m),join:()=>{},left:(p,w)=>this.left(p,w),end:w=>this.over(w)});this.net.slack=()=>this.ra&&(!this.ra.at||this.now()<this.ra.at+5000);this.R=null;this.me={L:[{char:0,frame:0}],n:'プレイヤー'};this.vo=new Voice({me:()=>this.net.me,sig:(id,d)=>this.sig(id,d),where:id=>this.where(id),ear:()=>this.ear()});this.ra=null;addEventListener('pagehide',()=>this.net.leave());}
  get on(){return!!this.R;}get host(){return!!this.net.host;}get code(){return this.net.code;}get pid(){return this.net.me;}
  now(){return this.net.db.now();}
  humans(R=this.R){return Object.values(R.P).reduce((a,p)=>a+p.L.length,0);}
  // ---- 部屋
  async make(){const c=await this.net.make({host:this.me.n,n:this.me.L.length,max:MAXH,st:'lobby'});this.R={st:'lobby',host:this.pid,set:{mode:0,course:0,arena:0,cc:1,cpu:2,n:12},P:{[this.pid]:{n:this.me.n,L:this.me.L,ok:true,t:0,pts:0}},race:null,seq:0};try{NetDB.hub.report('kart',c);}catch(e){}this.u.room();return c;}
  async join(code){await this.net.join(code,this.me.n);this.net.send('H',['J',{n:this.me.n,L:this.me.L}]);await new Promise((ok,no)=>{let k=0;const t=setInterval(()=>{if(this.R){clearInterval(t);ok();}else if(++k>90){clearInterval(t);this.net.leave();no(Error('部屋の ようすが とどきません'));}},100);});}
  leave(){this.vo.end();this.net.leave();this.R=null;this.ra=null;if(S.race)S.race.net=null;}
  over(w){const had=this.on;this.vo.end();this.R=null;this.ra=null;if(S.race)S.race.net=null;if(had)this.u.over(w);}
  left(pid){if(!this.host||!this.R)return;const p=this.R.P[pid];delete this.R.P[pid];this.vo.drop(pid);if(p)this.u.toast(p.n+' が ぬけました');if(this.ra){for(const k of S.race.karts)if(k.rid.split('~')[0]===pid)this.adopt(k);this.ra.rdy.delete(pid);this.go();}this.share();}
  // ぬけた人の 車は 部屋主の CPU が 引きつぐ
  adopt(k){if(!k.remote)return;k.remote=false;k.auto=true;k.netHuman=false;this.ra&&delete this.ra.buf[k.rid];}
  share(){if(!this.host)return;this.R.seq++;this.net.upd({n:this.humans(),st:this.R.st==='race'?'play':'lobby'});this.net.send(null,['R',this.R]);this.u.changed();}
  set(k,v){if(!this.host||!this.R)return;this.R.set[k]=v;this.share();}
  mine(o){Object.assign(this.me,o);if(!this.R)return;if(this.host){Object.assign(this.R.P[this.pid],{n:this.me.n,L:this.me.L});this.share();}else this.net.send('H',['U',{L:this.me.L,ok:o.ok}]);}
  // ---- 届いた 物
  got(pid,m){const k=m[0];if(this.host){const R=this.R;if(!R)return;
      if(k==='J'){if(R.P[pid])return;const o=m[1]||{},L=okL(o.L);if(!L.length||this.humans()+L.length>MAXH){this.net.kick(pid,'部屋が いっぱいです（12人まで）');return;}let n=clean(o.n)||'プレイヤー';R.P[pid]={n,L,ok:false,t:R.seq+1,pts:0};this.u.toast(n+' が 来ました');this.share();return;}
      const p=R.P[pid];if(!p)return;
      if(k==='U'){const o=m[1]||{};const L=okL(o.L);if(L.length&&this.humans()-p.L.length+L.length<=MAXH)p.L=L;if(o.ok!=null)p.ok=!!o.ok;this.share();}
      else if(k==='rdy'){if(this.ra&&m[1]===this.ra.id){this.ra.rdy.add(pid);this.go();}}
      else if(k==='s')this.state(pid,m[2],m[3],m[1]);
      else if(k==='e'){if(this.ra&&m[1]===this.ra.id&&m[2]&&typeof m[2]==='object'){this.ev(m[2]);this.net.send(null,['e',m[1],m[2]],0,pid);}}
      else if(k==='v'){if(m[1]===this.pid)this.vo.got(pid,m[2]);else if(R.P[m[1]])this.net.send(m[1],['v',pid,m[2]]);}return;}
    if(k==='R'){const st=this.R&&this.R.st;this.R=m[1];const q=this.R;if(!this.R.P[this.pid])return;if(q.st==='race'&&q.race&&q.race.grid.some(g=>g.rid.split('~')[0]===this.pid)&&(!this.ra||this.ra.id!==q.race.id)&&this.lastId!==q.race.id)this.begin(q.race);else if(q.st==='lobby'&&st==='race')this.u.room();else this.u.changed();}
    else if(k==='go'){if(this.ra&&m[1]===this.ra.id)this.start(m[2]);}
    else if(k==='S'){if(Array.isArray(m[2]))for(const q of m[2])if(Array.isArray(q)&&q[0]!==this.pid)this.state(q[0],q[1],q[2],m[1]);}
    else if(k==='e'){if(this.ra&&m[1]===this.ra.id)this.ev(m[2]||{});}
    else if(k==='end'){if(this.ra&&m[1]===this.ra.id)this.end(m[2]);}
    else if(k==='v')this.vo.got(m[1],m[2]);}
  sig(id,d){if(this.host)this.net.send(id,['v',this.pid,d]);else this.net.send('H',['v',id,d]);}
  // ---- レースを 始める（部屋主）
  startRace(next){const R=this.R,s=R.set,cup=s.mode>0&&s.mode<=CUPS.length?CUPS[s.mode-1]:null,bat=s.mode>CUPS.length;let gp=null;if(cup)gp=next&&R.race&&R.race.gp?{i:R.race.gp.i+1,pts:R.gp||{}}:{i:0,pts:{}};if(!next)R.gp=null;
    const hs=[];for(const[pid,p]of Object.entries(R.P).sort((a,b)=>a[1].t-b[1].t))p.L.forEach((q,i)=>hs.push({rid:pid+(i?'~'+i:''),char:q.char,frame:q.frame,n:p.n+(p.L.length>1?' '+(i+1):'')}));
    let cp=[];const want=Math.max(0,Math.min(12,s.cpu?s.n:0)-hs.length);if(gp&&gp.i>0)cp=R.race.grid.filter(g=>g.rid[0]==='-').slice(0,Math.max(0,12-hs.length));else{const us=new Set(hs.map(h=>h.char));cp=this.u.cpu(want,us).map((c,i)=>({rid:'-c'+i,char:c.char,frame:c.frame}));}
    let grid=[...cp,...hs];if(gp&&gp.i>0)grid.sort((a,b)=>(gp.pts[b.rid]||0)-(gp.pts[a.rid]||0));else if(!gp)grid=[...cp,...hs.sort((a,b)=>this.ptOf(b.rid)-this.ptOf(a.rid))];
    R.race={id:Math.random().toString(36).slice(2,9),battle:bat,course:cup?cup.courses[gp.i]:s.course,arena:s.arena,cc:s.cc,cpuLv:Math.max(0,s.cpu-1),grid,gp};R.st='race';for(const p of Object.values(R.P))p.ok=false;R.P[this.pid].ok=true;this.share();this.begin(R.race);}
  ptOf(rid){const p=this.R.P[rid.split('~')[0]];return p?p.pts:0;}
  async begin(c){if(!COURSES[c.course])return;this.lastId=c.id;const ra=this.ra={id:c.id,c,buf:{},rdy:new Set(),t:0,at:0,dl:140,wait:0,seen:new Set(),endT:0,lat:{}};const mine=c.grid.filter(g=>g.rid.split('~')[0]===this.pid);let pi=0;const grid=c.grid.map(g=>({char:g.char,frame:g.frame,rid:g.rid,pi:mine.includes(g)?+(g.rid.split('~')[1]||0):undefined}));
    const okk=await this.u.launch({course:c.course,arena:c.arena,cc:c.cc,cpuLv:c.cpuLv,mode:c.battle?'battle':'vs',grid,n:grid.length},()=>{const r=S.race;r.net={id:c.id};S.H.pid=this.pid;for(const k of r.karts){const g=c.grid.find(q=>q.rid===k.rid),cpu=k.rid[0]==='-';k.netName=g.n||'';if(k.human)continue;k.netHuman=!cpu;if(cpu&&this.host)continue;k.remote=true;k.auto=false;}r.phase='count';r.cd=4;r.hold=1;});
    if(!okk||this.ra!==ra)return;ra.load=1;if(this.host){ra.rdy.add(this.pid);ra.dead=performance.now()+25000;this.go();}else this.net.send('H',['rdy',c.id]);this.u.waiting(true);}
  go(){const ra=this.ra;if(!ra||!ra.load||ra.at||!this.host)return;const need=new Set(ra.c.grid.filter(g=>g.rid[0]!=='-').map(g=>g.rid.split('~')[0]));for(const p of need)if(this.R.P[p]&&!ra.rdy.has(p)&&performance.now()<ra.dead)return;const at=this.now()+4300;this.net.send(null,['go',ra.id,at]);this.start(at);}
  start(at){const ra=this.ra;if(!ra||!Number.isFinite(at)||!S.race)return;ra.at=at;const r=S.race;r.hold=0;r.phase='count';r.cd=clamp((at-this.now())/1000,.2,6);r.lastBeep=5;this.u.waiting(false);}
  // ---- 位置
  state(pid,t,L,id){const ra=this.ra;if(!ra||id!==ra.id||!Number.isFinite(t)||!Array.isArray(L))return;if(this.host)ra.lat[pid]=[pid,t,L];const age=this.now()-t;if(age>-500&&age<3000)ra.dl=Math.max(ra.dl*.985,age);for(const d of L.slice(0,12)){if(!okRow(d))continue;if(this.host&&d[0].split('~')[0]!==pid)continue;const B=ra.buf[d[0]]||(ra.buf[d[0]]=[]);if(B.length&&B[B.length-1].t>=t)continue;B.push({t,d});if(B.length>20)B.shift();}}
  tick(dt){this.vt=(this.vt||0)-dt;if(this.R&&this.vt<0){this.vt=1;this.vo.sync(Object.keys(this.R.P).filter(p=>p!==this.pid));}if(this.R)this.vo.tick();
    const ra=this.ra,r=S.race;if(!ra||!r||!r.net||r.net.id!==ra.id)return;if(!ra.at){if(this.host)this.go();return;}const now=this.now();
    ra.t-=dt;if(ra.t<=0){ra.t=Math.max(ra.t+HZ,0);const L=r.karts.filter(k=>!k.remote).map(pack);if(this.host)this.net.send(null,['S',ra.id,[[this.pid,now,L],...Object.values(ra.lat)]],1);else this.net.send('H',['s',ra.id,now,L],1);}
    if(r.phase==='race')r.t=Math.max(r.t,(now-ra.at)/1000);// タイムと 仕掛けは 全員 同じ 時計
    const rt=now-clamp(ra.dl+75,110,450);for(const k of r.karts)if(k.remote)this.put(k,ra.buf[k.rid],rt,dt);
    if(this.host&&r.phase==='race'){const H=r.karts.filter(k=>k.human||k.netHuman);let done;if(r.battle){const al=r.karts.filter(k=>!k.out);done=al.length<=1||r.t>=r.timeLimit||H.every(k=>k.out);}else{if(!ra.first&&H.some(k=>k.finished))ra.first=r.t;done=H.every(k=>k.finished)||ra.first&&r.t>ra.first+30;}
      if(done){ra.endT+=dt;if(ra.endT>(r.battle?3:4)){S.computeRanks();let pt=0;const O=r.order.map(k=>[k.rid,pt=r.battle?0:k.finished?k.ftime:Math.max(pt+.12,r.t+Math.max(.3,(3*r.track.N-k.prog)*S.STEP/27)),k.out?1:0,k.balloons||0]);this.net.send(null,['end',ra.id,O]);this.end(O);}}}}
  put(k,B,rt,dt){if(!B||!B.length)return;let a=B[0],b=B[B.length-1],ex=0;if(rt>b.t){ex=Math.min(.3,(rt-b.t)/1000);a=b;}else for(let i=B.length-2;i>=0;i--)if(B[i].t<=rt){a=B[i];b=B[i+1];break;}
    const u=b.t>a.t?clamp((rt-a.t)/(b.t-a.t),0,1):1,A=a.d,D=b.d,yaw=A[4]+S.angDiff(A[4],D[4])*u,f=D[8],r=S.race,N=r.track.N,jump=Math.hypot(D[1]-A[1],D[3]-A[3])>14;const uu=jump?1:u;
    k.x=lerp(A[1],D[1],uu)+Math.sin(yaw)*D[5]*ex;k.y=lerp(A[2],D[2],uu);k.z=lerp(A[3],D[3],uu)+Math.cos(yaw)*D[5]*ex;k.visYaw=k.yaw=yaw;k.speed=D[5];k.prog=lerp(A[6],D[6],u);k.idx=((Math.round(D[6])%N)+N)%N;k.lapMax=k.lap=D[7];
    k.grounded=!!(f&F.gr);k.drift=f&F.dr?2:0;k.ddir=f&F.dl?-1:1;k.boostT=f&F.bo?.1:0;k.starT=f&F.st?.1:0;k.shrinkT=f&F.sh?.1:0;const sp=f&F.sp?.1:0;if(sp&&!(k.spinT>0))k.hitT=.4;else k.hitT=Math.max(0,(k.hitT||0)-dt);k.spinT=sp;k.rocketT=f&F.ro?.1:0;k.trick=!!(f&F.tr);k.trickT=D[14];k.respawnT=f&F.rs?.1:0;k.falling=!!(f&F.fa);k.gl=f&F.gl?1:0;k.inWater=!!(f&F.wa);k.squashT=f&F.sq?.1:0;k.offroad=!!(f&F.off);
    if(f&F.fi&&!k.finished){k.finished=true;k.ftime=D[9];}if(f&F.ou&&!k.out){k.out=true;k.outT=r.t;for(const h of r.humans)if(!h.out){h.msg=(k.netName||k.ch.name)+' 脱落！';h.msgT=1.6;}}k.coins=D[10];const bi=D[11];if(bi>=0&&r.track.br){k.br=r.track.br;k.bi=clamp(bi,0,k.br.N-1);}else k.br=null;k.spinA=D[12];k.mt=D[13];k.steerSm=D[15];
    const h=IT[D[16]];k.holding=!!(f&F.ho&&h);k.item=k.holding?h:null;const o=D[17];if(Array.isArray(o)&&S.ITEMS[o[0]]){k.orb=k.orb||{};k.orb.ty=o[0];k.orb.n=int(o[1],1,5,1);}else k.orb=null;if(r.battle)k.balloons=int(D[18],0,9);
    k._p[0]=k.x;k._p[1]=k.y;k._p[2]=k.z;k._p[3]=k.visYaw;k._p[4]=k.yaw;}
  // ---- できごと
  send(ev){const ra=this.ra;if(!ra)return;if(this.host)this.net.send(null,['e',ra.id,ev]);else this.net.send('H',['e',ra.id,ev]);}
  haz(h){this.send({ty:'hz',h:{id:h.id,ty:h.type,x:r2(h.x),y:r2(h.y),z:r2(h.z),vx:r2(h.vx||0),vy:r2(h.vy||0),vz:r2(h.vz||0),life:r2(h.life),o:h.owner?h.owner.rid:'',tg:h.target?h.target.rid:'',idx:h.idx}});}
  ev(e){const r=S.race;if(!r||!r.net||!r.track)return;const by=id=>r.karts.find(k=>k.rid===id)||null;
    if(e.ty==='hz'){const p=e.h;if(!p||typeof p.id!=='string'||!['trap','ball','homing','bomb','missile'].includes(p.ty)||![p.x,p.y,p.z,p.vx,p.vy,p.vz,p.life,p.idx].every(Number.isFinite)||r.haz.length>150||r.haz.some(h=>h.id===p.id))return;r.haz.push({id:p.id,type:p.ty,x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,life:Math.min(p.life,200),owner:by(p.o),target:by(p.tg),age:0,idx:int(p.idx,0,r.track.N-1),remote:true});}
    else if(e.ty==='hx'){for(const h of r.haz)if(h.id===e.id&&h.life>0){h.life=0;h.gone=1;if(e.b)S.explode(h.x,h.z,h.owner,h.y,1);else S.H.burst(h.x,h.y+1,h.z,[1,1,1],10,6);}}
    else if(e.ty==='th'){const src=by(e.src);r.flash=.35;S.H.sfx('thunder');for(const o of r.karts)if(!o.remote&&o!==src&&o.starT<=0){if(o.item&&o.roulT<=0){o.item=null;o.itemN=0;}o.holding=false;o.orb=null;S.hitKart(o,'thunder');o.shrinkT=5.5-(o.rank||0)*.2;}}
    else if(e.ty==='hit'){const k=by(e.v);if(k&&!k.remote)S.hitKart(k,['trap','ball','homing'].includes(e.kind)?e.kind:'ball');}}
  // ---- おわり
  end(O){const ra=this.ra,r=S.race;if(!ra||!r||ra.over||!Array.isArray(O))return;ra.over=1;const L=[];for(const o of O){const k=r.karts.find(k=>k.rid===o[0]);if(!k)continue;if(o[1]>0){k.finished=true;k.ftime=o[1];}else if(!r.battle)k.finished=false;if(r.battle){k.out=!!o[2];k.balloons=int(o[3],0,9);}L.push(k);}for(const k of r.karts)if(!L.includes(k))L.push(k);L.forEach((k,i)=>k.rank=i);r.order=L;
    if(this.host){const R=this.R;if(ra.c.gp){const g=R.gp=Object.assign({},ra.c.gp.pts);L.forEach((k,i)=>g[k.rid]=(g[k.rid]||0)+(PTS[i]||0));}else L.forEach((k,i)=>{const p=R.P[k.rid.split('~')[0]];if(p&&k.rid[0]!=='-'&&k.rid.indexOf('~')<0)p.pts+=PTS[i]||0;});this.share();}
    this.u.result(ra.c);}
  lobby(){if(!this.host)return;this.R.st='lobby';this.R.race=null;this.R.gp=null;this.ra=null;this.share();this.u.room();}
  // ---- 声の 場所
  where(id){const r=S.race;if(!this.ra||!r||!r.net)return null;return r.karts.find(k=>k.rid===id)||null;}
  ear(){const r=S.race;if(!this.ra||!r||!r.net||!r.humans[0]||this.ra.over)return null;const k=r.humans[0];return{x:k.x,y:k.y,z:k.z,yaw:k.camYaw||k.yaw};}
}
