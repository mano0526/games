// オンラインの 通信：部屋・部屋の一覧・端末どうしを つなぐ（WebRTC）。直接 つながらない時は 中継（Firebase）に 切りかえる
// 中身（店の計算）は coop.js、部屋と 声は coopui の Coop。中継サーバーの 置き場は np/yonaki/r/{コード}/ の下だけ
import {Host,Client,COPV as NETV} from './coop.js';import {Sim,fresh} from './sim.js';import {T} from './gfx.js';
export const clean=(s,n=10)=>String(s??'').replace(/[<>&"'`\\\u0000-\u001f]/g,'').trim().slice(0,n);
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};const Q=new URLSearchParams(location.search);const AB='ABCDEFGHJKLMNPQRSTUVWXYZ';const rid=n=>{const a=crypto.getRandomValues(new Uint8Array(n));return [...a].map(v=>AB[v%AB.length]).join('')};
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('読みこめない'));document.head.append(s)});
const NOPE='中継サーバーに 断られた（使える期限が 切れている 可能性がある）';let ready=null;export function open(){return ready||(ready=(async()=>{if(!window.NetDB)await script('netdb.js');if(!NetDB.LOCAL&&!window.firebase){await script('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');await script('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js')}const db=NetDB.open('yonaki');if(!db)throw Error('中継サーバーに つながらない');return db})().catch(e=>{ready=null;throw e}))}
const lim=(p,ms,t)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error(t)),ms))]);
class Link{ // 1人との つながり。rel＝必ず 順番に とどく／fast＝速さ優先（抜けてもよい）
 constructor(net,pid){this.net=net;this.pid=pid;this.last=performance.now();this.rtt=0;this.mode='';this.q=[];this.sn=0}
 get ok(){return !!this.mode}
 use(rel,fast){this.rel=rel;this.fast=fast;const f=e=>{this.last=performance.now();if(typeof e.data!=='string'||e.data.length>200000)return;let m;try{m=JSON.parse(e.data)}catch(x){return}this.net.recv(this,m)};rel.onmessage=fast.onmessage=f;const up=()=>{if(rel.readyState==='open'&&fast.readyState==='open'&&!this.mode){this.mode='p2p';this.up()}};rel.onopen=fast.onopen=up;rel.onclose=()=>{if(this.mode==='p2p')this.net.lost(this,'つながりが 切れた')};up()}
 up(){this.last=performance.now();const q=this.q;this.q=[];for(const m of q)this.send(m);this.net.linked(this)}
 send(m,fast){if(!this.mode){if(!fast)this.q.push(m);return}if(this.mode==='p2p'){const c=fast?this.fast:this.rel;if(c.readyState!=='open')return;if(fast&&c.bufferedAmount>30000)return;try{c.send(JSON.stringify(m))}catch(e){}}else if(fast){this.fm=m}else this.q.push(m)}
 // 中継：まとめて 書く（速い方は 最新の1つだけ）
 relay(){if(this.mode)return;this.mode='relay';const net=this.net,db=net.db,b=`r/${net.code}/x/`,me=net.host?'H'+this.pid:this.pid,yo=net.host?this.pid:'H'+this.pid;const rx=(k,v)=>{if(v===null||v===undefined)return;this.last=performance.now();let L;try{L=JSON.parse(v)}catch(e){return}if(!Array.isArray(L))return;for(const m of L)net.recv(this,m)};
  this.offs=[db.on(b+yo+'/q','child_added',(k,v)=>{rx(k,v);db.remove(b+yo+'/q/'+k)}),db.on(b+yo+'/f','value',rx)];db.dis(b+me);this.rm=()=>{db.remove(b+me);db.undis(b+me)};
  this.tm=setInterval(()=>{if(this.q.length){const s=JSON.stringify(this.q);this.q=[];db.set(b+me+'/q/'+String(++this.sn).padStart(7,'0'),s)}if(this.fm){db.set(b+me+'/f',JSON.stringify([this.fm]));this.fm=null}},100);this.up()}
 close(){this.mode='';clearInterval(this.tm);if(this.rm){this.rm();this.rm=null}clearTimeout(this.to);(this.offs||[]).forEach(f=>f());this.offs=[];try{this.pc&&this.pc.close()}catch(e){}}
}
export class Net{
 // on：{msg(pid,文), join(pid), left(pid,わけ), end(わけ), list(部屋たち)}
 constructor(on){this.on=on;this.L=new Map();this.host=0;this.code='';this.offs=[];this.me=rid(8)}
 get live(){return !!this.code}
 async list(cb){await open();return NetDB.lobby.watch(l=>cb(l.filter(r=>r.g==='yonaki').map(r=>({code:clean(r.code,4),host:clean(r.host),n:r.n|0,max:r.max|0,st:r.st==='play'?'play':'lobby',v:r.v|0,mode:clean(r.mode,12)}))))}
 async make(info){this.leave();const db=this.db=await lim(open(),15000,'中継サーバーに つながらない');this.host=1;for(let i=0;;i++){const c=rid(4);const v=await lim(new Promise((ok,no)=>{let f=null,d=0;f=db.on(`r/${c}/m`,'value',(k,v)=>{if(d)return;d=1;setTimeout(()=>f&&f(),0);ok(v)},()=>no(Error(NOPE)))}),10000,'中継サーバーから 返事がない');if(!v||db.now()-(v.t||0)>4*3600e3){this.code=c;if(v)await db.remove('r/'+c);break}if(i>5)throw Error('部屋を 作れなかった')}
  const b='r/'+this.code;db.dis(b);await lim(Promise.resolve(db.set(b+'/m',{t:db.now(),v:NETV})),10000,'部屋を 作れなかった。中継サーバーの 決まりで 断られた 可能性がある');this.info=info;if(info.pub!==0)this.pub=NetDB.lobby.publish('yonaki',this.code,{...info,v:NETV});
  this.offs.push(db.on(b+'/s','child_added',(pid,v)=>this.offer(pid,v)));this.beat();return this.code}
 upd(o){Object.assign(this.info,o);if(this.pub)this.pub.update(o)}
 // 部屋主：入りたい人の 申しこみに 返事をする
 async offer(pid,v){if(!v||typeof v!=='object'||this.L.has(pid)||!/^[A-Z]{8}$/.test(pid)||this.L.size>=8)return;const l=new Link(this,pid);l.name=clean(v.n)||'新人';this.L.set(pid,l);const b=`r/${this.code}/s/${pid}`;
  l.offR=this.db.on(b+'/r','value',(k,r)=>{if(r&&!l.mode)l.relay()});l.to=setTimeout(()=>{if(!l.mode)this.lost(l,'つながらなかった')},26000);
  if(v.o&&window.RTCPeerConnection)try{const pc=l.pc=new RTCPeerConnection(ICE);const C={},early=[];/* 2本 そろう前に 来た 連絡も 捨てない（捨てると 入れないまま 止まる） */pc.ondatachannel=e=>{const h=e.channel;C[h.label]=h;h.onmessage=v=>early.push([h,v]);if(C.rel&&C.fast){l.use(C.rel,C.fast);for(const [q,v]of early.splice(0))q.onmessage(v)}};await pc.setRemoteDescription({type:'offer',sdp:String(v.o)});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);if(this.L.get(pid)===l)this.db.set(b+'/a',pc.localDescription.sdp)}catch(e){console.warn('つなぐ',e.message)}}
 async join(code,name){this.leave();code=clean(code,4).toUpperCase();if(!/^[A-Z]{4}$/.test(code))throw Error('部屋の番号は 英字4文字');const db=this.db=await lim(open(),15000,'中継サーバーに つながらない');const m=await lim(new Promise((ok,no)=>{let f,d=0;f=db.on(`r/${code}/m`,'value',(k,v)=>{if(d||!v)return;d=1;setTimeout(()=>f&&f(),0);ok(v)},()=>no(Error(NOPE)));this.offs.push(()=>f())}),9000,'その番号の 部屋が 見つからない');if(m.v!==NETV)throw Error('版が ちがう。ページを 読みこみ直して');
  this.code=code;this.host=0;const l=new Link(this,this.me);this.L.set('H',l);const b=`r/${code}/s/${this.me}`;db.dis(b);let sdp='';if(window.RTCPeerConnection&&Q.get('relay')!=='1')try{const pc=l.pc=new RTCPeerConnection(ICE);const rel=pc.createDataChannel('rel',{ordered:true}),fast=pc.createDataChannel('fast',{ordered:false,maxRetransmits:0});l.use(rel,fast);await pc.setLocalDescription(await pc.createOffer());await gather(pc);sdp=pc.localDescription.sdp}catch(e){sdp=''}
  if(this.L.get('H')!==l)throw Error('やめた');await db.set(b,{n:clean(name),o:sdp||null,t:db.now()});this.offs.push(db.on(b+'/a','value',async(k,v)=>{if(v&&l.pc&&!l.an){l.an=1;try{await l.pc.setRemoteDescription({type:'answer',sdp:String(v)})}catch(e){}}}));
  return new Promise((ok,no)=>{const go=()=>{if(!l.mode){db.set(b+'/r',1);l.relay()}};l.rt=setTimeout(go,sdp?9000:100);this.okJ=()=>{clearTimeout(l.rt);clearTimeout(l.to);this.beat();ok()};l.to=setTimeout(()=>{this.leave();no(Error('部屋主から 返事がない'))},24000)})}
 linked(l){clearTimeout(l.to);if(this.host){this.on.join(l.pid,l.name,l.mode)}else{l.send(['hi']);if(l.mode==='p2p'){this.okJ&&this.okJ();this.okJ=null}}}
 recv(l,m){if(!Array.isArray(m))return;if(m[0]==='P'){l.send(['O',m[1]],1);return}if(m[0]==='O'){const d=performance.now()-m[1];if(d>=0&&d<9000)l.rtt=l.rtt?l.rtt*.7+d*.3:d;return}if(m[0]==='hi'){if(this.host)l.send(['hi']);else if(this.okJ){this.okJ();this.okJ=null}return}if(this.okJ){this.okJ();this.okJ=null}if(m[0]==='bye'){this.lost(l,this.host?'出ていった':clean(m[1],40)||'部屋が 閉じた');return}this.on.msg(this.host?l.pid:'H',m)}
 beat(){clearInterval(this.bt);let a=performance.now();this.bt=setInterval(()=>{const n=performance.now();const nap=n-a>4000;a=n;for(const l of [...this.L.values()])if(l.mode){if(nap)l.last=n;l.send(['P',n],1);if(n-l.last>9000)this.lost(l,'返事が なくなった')}},1000)}
 lost(l,why){const k=this.host?l.pid:'H';if(this.L.get(k)!==l)return;this.L.delete(k);const had=l.mode;l.close();l.offR&&l.offR();if(this.host){this.db.remove(`r/${this.code}/s/${l.pid}`);this.db.remove(`r/${this.code}/x/H${l.pid}`);this.db.remove(`r/${this.code}/x/${l.pid}`);if(had)this.on.left(l.pid,why)}else{this.leave();this.on.end(why)}}
 send(to,m,fast,skip){if(this.host){for(const l of this.L.values())if((!to||l.pid===to)&&l.pid!==skip)l.send(m,fast)}else{const l=this.L.get('H');l&&l.send(m,fast)}}
 kick(pid,why){const l=this.L.get(pid);if(l){l.send(['bye',why]);setTimeout(()=>this.lost(l,why),300)}}
 leave(){if(!this.code&&!this.L.size)return;clearInterval(this.bt);const c=this.code,h=this.host,db=this.db;for(const l of this.L.values()){l.send(['bye']);const x=l;setTimeout(()=>x.close(),250);clearTimeout(x.to);clearTimeout(x.rt);x.offR&&x.offR()}this.L.clear();this.offs.forEach(f=>f());this.offs=[];if(this.pub){this.pub.close();this.pub=null}this.code='';this.host=0;this.okJ=null;if(c&&db){const b=h?'r/'+c:`r/${c}/s/${this.me}`;setTimeout(()=>Promise.resolve(db.remove(b)).then(()=>db.undis(b),()=>{}),400)}this.me=rid(8)}
}
// 道の候補が 出そろうのを 待つ（長くて 2.5秒）
const gather=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});

// ---------------------------------------------------------------- 声：全員が 1対1で つながる。店の中の 場所から 聞こえる
class Voice{
 constructor(co){this.co=co;this.P=new Map();this.mic=null;this.mute=false;this.st=''}
 async use(){if(this.mic){this.mute=!this.mute;this.mic.getAudioTracks().forEach(t=>t.enabled=!this.mute);return}
  try{this.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});this.mute=false;this.st='';const t=this.mic.getAudioTracks()[0];for(const p of this.P.values())p.tx&&p.tx.sender.replaceTrack(t);this.lm=this.meter(this.mic)}catch(e){this.st=e.name==='NotAllowedError'?'マイクの 使用が 許可されていない':'マイクが 見つからない'}}
 meter(ms){const c=this.co.G.au.c;if(!c)return null;const s=c.createMediaStreamSource(ms),a=c.createAnalyser();a.fftSize=512;s.connect(a);return {s,a,b:new Float32Array(512),v:0}}
 lev(m){if(!m)return 0;m.a.getFloatTimeDomainData(m.b);let q=0;for(const x of m.b)q+=x*x;m.v=Math.max(Math.sqrt(q/m.b.length),m.v*.86);return m.v}
 peer(id){let p=this.P.get(id);if(p||!window.RTCPeerConnection)return p;const me=this.co.G.pid;p={id,q:[]};this.P.set(id,p);const pc=p.pc=new RTCPeerConnection(ICE),t=this.mic?.getAudioTracks()[0];pc.onicecandidate=e=>e.candidate&&this.co.sig(id,{c:e.candidate.toJSON()});pc.ontrack=e=>this.hear(p,new MediaStream([e.track]));pc.onconnectionstatechange=()=>{p.ok=pc.connectionState==='connected';if(pc.connectionState==='failed')p.bad=1};
  if(me<id){p.tx=pc.addTransceiver('audio',{direction:'sendrecv'});if(t)p.tx.sender.replaceTrack(t);pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>this.co.sig(id,{d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})).catch(()=>p.bad=1)}return p}
 async got(id,m){const p=this.peer(id);if(!p||!m)return;const pc=p.pc;try{if(m.d&&(m.d.type==='offer'||m.d.type==='answer')){await pc.setRemoteDescription(m.d);if(m.d.type==='offer'){p.tx=pc.getTransceivers()[0];p.tx.direction='sendrecv';const t=this.mic?.getAudioTracks()[0];if(t)await p.tx.sender.replaceTrack(t);await pc.setLocalDescription(await pc.createAnswer());this.co.sig(id,{d:{type:'answer',sdp:pc.localDescription.sdp}})}for(const c of p.q)await pc.addIceCandidate(c);p.q=[]}else if(m.c){if(pc.remoteDescription)await pc.addIceCandidate(m.c);else p.q.push(m.c)}}catch(e){console.warn('声',e.message)}}
 hear(p,ms){const au=this.co.G.au,c=au.c;if(!c)return void(p.wait=ms);p.el=new Audio();p.el.srcObject=ms;p.el.muted=true;p.el.play?.().catch(()=>{});this.out??=(()=>{const g=c.createGain();g.connect(c.destination);return g})();const m=p.m=this.meter(ms);const f=p.f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=9000;const g=p.g=c.createGain(),n=p.n=c.createPanner();n.panningModel='HRTF';n.distanceModel='inverse';n.refDistance=1.1;n.rolloffFactor=1.25;m.s.connect(f);f.connect(g);g.connect(n);n.connect(this.out)}
 tick(){const G=this.co.G,c=G.au.c;if(!c)return;const at=c.currentTime,cam=G.g.cam,l=c.listener,d=cam.getWorldDirection(this.d??=new T.Vector3());const sp=(q,v)=>q&&q.setTargetAtTime(v,at,.05);if(l.positionX){sp(l.positionX,cam.position.x);sp(l.positionY,cam.position.y);sp(l.positionZ,cam.position.z);sp(l.forwardX,d.x);sp(l.forwardY,d.y);sp(l.forwardZ,d.z)}else{l.setPosition(cam.position.x,cam.position.y,cam.position.z);l.setOrientation(d.x,d.y,d.z,0,1,0)}
  this.out&&this.out.gain.setTargetAtTime((G.set.vv??1)*G.set.vm*1.5,at,.05);for(const [id,p]of this.P){if(p.wait){const w=p.wait;p.wait=null;this.hear(p,w)}if(!p.n)continue;const w=G.whereIs(id);sp(p.n.positionX,w.x);sp(p.n.positionY,1.55);sp(p.n.positionZ,w.z);
    // カウンターの 向こうは こもる・はなれるほど 高い音が へる
    const wall=(w.z>.0)!==(cam.position.z>.0),r=Math.hypot(w.x-cam.position.x,w.z-cam.position.z);sp(p.f.frequency,(wall?3600:10000)/(1+r*.10));sp(p.g.gain,wall?.72:1);p.v=this.lev(p.m);if(p.v>.018)G.crew.say(id,.2)}
  this.my=this.mic&&!this.mute?this.lev(this.lm):0}
 drop(id){const p=this.P.get(id);if(!p)return;this.P.delete(id);try{p.pc.close();p.n&&p.n.disconnect()}catch(e){}}
 end(){for(const k of[...this.P.keys()])this.drop(k);this.mic?.getTracks().forEach(t=>t.stop());this.mic=null;this.lm=null}
}
// ---------------------------------------------------------------- 部屋：営業の とちゅうでも 出入りできる
export const MAXN=6;const WHO=['ten_m','ten_f'];
const packP=p=>{const r=v=>Math.round(v*100)/100,h=a=>a?a.map(r):0;return [r(p.x),r(p.z),r(p.yaw%(Math.PI*2)),r(p.pitch),h(p.R),h(p.L)]};const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)?a:null;const unpP=a=>Array.isArray(a)&&a.slice(0,4).every(Number.isFinite)?{x:a[0],z:a[1],yaw:a[2],pitch:a[3],R:vec(a[4]),L:vec(a[5])}:null;
export class Coop{
 constructor(G){this.G=G;this.pose=new Map();this.t=0;this.host=null;this.cli=null;let L={};try{L=JSON.parse(localStorage.yonaki_me||'{}')}catch(e){}this.my={who:WHO.includes(L.who)?L.who:'ten_m',col:L.col|0,n:L.n||''};this.net=new Net({msg:(p,m)=>this.got(p,m),join:(p,n,md)=>{},left:(p,w)=>this.left(p),end:w=>this.over(w)});this.vo=new Voice(this);addEventListener('pagehide',()=>this.net.leave())}
 get on(){return !!(this.host||this.cli)}get code(){return this.net.code}get name(){return this.my.n||clean(localStorage.gm_name||'')||'店員'}
 saveMe(){try{localStorage.yonaki_me=JSON.stringify(this.my);if(this.my.n)localStorage.gm_name=this.my.n}catch(e){}}
 // 自分の店に 呼ぶ
 async make(pub=1){const c=await this.net.make({host:this.name,n:1,max:MAXN,st:'lobby',mode:`${this.G.s.day}日目`,pub});const S=this.G.sim;Object.assign(S.crew.me,{n:this.name,...this.look()});this.host=new Host(S,(to,m)=>this.net.send(to,m));try{NetDB.hub.report('yonaki',c)}catch(e){}return c}
 look(){return {who:this.my.who,col:this.my.col}}
 async join(code){const S=new Sim(fresh());await this.net.join(code,this.name);this.G.pid=this.net.me;this.cli=new Client(S,this.net.me,m=>this.net.send('H',m));this.net.send('H',['J',{n:this.name,...this.look()}]);return new Promise((ok,no)=>{let k=0;const t=setInterval(()=>{if(!this.cli){clearInterval(t);no(Error('入れなかった'))}else if(this.cli.ready){clearInterval(t);ok(S)}else if(++k>100){clearInterval(t);this.net.leave();this.cli=null;this.G.pid='me';no(Error('店の ようすが とどかない'))}},100)})}
 leave(){this.vo.end();this.net.leave();this.host=null;if(this.cli){this.cli=null;location.href=location.pathname+(NetDB.LOCAL?'?np=local':'')}}
 over(w){if(!this.cli)return;this.vo.end();this.cli=null;this.G.hud.over(w)}
 left(pid){if(!this.host)return;const n=this.host.P.get(pid)?.name;this.host.leave(pid);this.pose.delete(pid);this.vo.drop(pid);if(n)this.G.hud.toast(`${n}が 帰った`);this.upd()}
 upd(){this.net.upd({n:1+this.host.P.size,mode:`${this.G.s.day}日目`})}
 newDay(S){if(!this.host)return;Object.assign(S.crew.me,{n:this.name,...this.look()});this.host.reset(S);this.upd()}
 got(pid,m){const k=m[0];if(this.host){const h=this.host;if(k==='J'){if(h.P.has(pid))return;if(h.P.size>=MAXN-1){this.net.kick(pid,'店が いっぱい（6人まで）');return}const o=m[1]||{};h.join(pid,{n:clean(o.n)||'新人',who:WHO.includes(o.who)?o.who:'ten_m',col:Math.max(0,Math.min(5,o.col|0))});this.G.hud.toast(`${clean(o.n)||'新人'}が 手伝いに 来た`);this.G.au.play('big');this.upd()}else if(!h.P.has(pid))return;else if(k==='q'){const p=unpP(m[1]);if(p)this.pose.set(pid,p)}else if(k==='v'){if(m[1]==='me')this.vo.got(pid,m[2]);else if(h.P.has(m[1]))this.net.send(m[1],['v',pid,m[2]])}else h.msg(pid,m);return}
  if(!this.cli)return;if(k==='Q'){for(const id in m[1]){const p=unpP(m[1][id]);if(p)this.pose.set(id,p)}}else if(k==='v')this.vo.got(m[1],m[2]);else this.cli.msg(m)}
 sig(id,d){if(this.host)this.net.send(id,['v','me',d]);else this.net.send('H',['v',id,d])}
 pre(){this.host&&this.host.grab()}
 each(f){const G=this.G,C=G.sim.crew;for(const id in C){if(id===G.pid||G.bots.has(id))continue;const p=this.pose.get(id);if(p)f(id,{who:C[id].who||'ten_m',col:C[id].col|0,n:C[id].n,p})}}
 tick(dt){if(!this.on)return;const G=this.G;if(this.host)this.host.tick(dt);if((this.t+=dt)>.08){this.t=0;if(this.host){const o={me:packP(G.pose())};for(const [id,b]of G.bots)o[id]=packP(G.botPose(b));for(const [id,p]of this.pose)o[id]=packP(p);if(this.host.P.size)this.net.send(null,['Q',o],1)}else this.net.send('H',['q',packP(G.pose())],1)}
  if((this.vt=(this.vt||0)-dt)<0){this.vt=1;const C=G.sim.crew;for(const id in C)if(id!==G.pid&&!C[id].npc)this.vo.peer(id);for(const id of[...this.vo.P.keys()])if(!C[id])this.vo.drop(id)}this.vo.tick()}
 async mute(){if(!this.on)return;await this.vo.use();this.G.hud.toast(this.vo.st||(this.vo.mute?'マイクを 切った':'マイクが 入った'));this.G.hud.mic?.()}
}
