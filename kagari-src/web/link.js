// 部屋と つなぐ仕組み：WebRTC（9秒で だめなら Firebase で中継）。置き場は np/kagari/r/{コード}/ の下だけ
export const NETV=2,MAXN=4;
export const clean=(s,n=10)=>String(s??'').replace(/[<>&"'`\\\u0000-\u001f]/g,'').trim().slice(0,n);
export const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
// 鍵を 先に 作っておく（混んだ機械で 用意が 間に合わず、直接 つながらないことが あった）
let cert_;export const cert=()=>cert_||=(async()=>{try{ICE.certificates=[await RTCPeerConnection.generateCertificate({name:'ECDSA',namedCurve:'P-256'})]}catch(e){}})();const Q=new URLSearchParams(location.search);const AB='ABCDEFGHJKLMNPQRSTUVWXYZ';const rid=n=>{const a=crypto.getRandomValues(new Uint8Array(n));return [...a].map(v=>AB[v%AB.length]).join('')};
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('読みこめない'));document.head.append(s)});
const NOPE='中継サーバーに 断られた（使える期限が 切れている 可能性がある）';let ready=null;export function open(){return ready||(ready=(async()=>{if(!window.NetDB)await script('netdb.js');if(!NetDB.LOCAL&&!window.firebase){await script('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');await script('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js')}const db=NetDB.open('kagari');if(!db)throw Error('中継サーバーに つながらない');return db})().catch(e=>{ready=null;throw e}))}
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
 async list(cb){await open();return NetDB.lobby.watch(l=>cb(l.filter(r=>r.g==='kagari').map(r=>({code:clean(r.code,4),host:clean(r.host),n:r.n|0,max:r.max|0,st:r.st==='play'?'play':'lobby',v:r.v|0,mode:clean(r.mode,12)}))))}
 async make(info){this.leave();const db=this.db=await lim(open(),15000,'中継サーバーに つながらない');this.host=1;for(let i=0;;i++){const c=rid(4);const v=await lim(new Promise((ok,no)=>{let f=null,d=0;f=db.on(`r/${c}/m`,'value',(k,v)=>{if(d)return;d=1;setTimeout(()=>f&&f(),0);ok(v)},()=>no(Error(NOPE)))}),10000,'中継サーバーから 返事がない');if(!v||db.now()-(v.t||0)>4*3600e3){this.code=c;if(v)await db.remove('r/'+c);break}if(i>5)throw Error('部屋を 作れなかった')}
  const b='r/'+this.code;db.dis(b);await lim(Promise.resolve(db.set(b+'/m',{t:db.now(),v:NETV})),10000,'部屋を 作れなかった。中継サーバーの 決まりで 断られた 可能性がある');this.info=info;if(info.pub!==0)this.pub=NetDB.lobby.publish('kagari',this.code,{...info,v:NETV});
  this.offs.push(db.on(b+'/s','child_added',(pid,v)=>this.offer(pid,v)));this.beat();return this.code}
 upd(o){Object.assign(this.info,o);if(this.pub)this.pub.update(o)}
 // 部屋主：入りたい人の 申しこみに 返事をする
 async offer(pid,v){if(!v||typeof v!=='object'||this.L.has(pid)||!/^[A-Z]{8}$/.test(pid)||this.L.size>=6)return;const l=new Link(this,pid);l.name=clean(v.n)||'新人';this.L.set(pid,l);const b=`r/${this.code}/s/${pid}`;
  l.offR=this.db.on(b+'/r','value',(k,r)=>{if(r&&!l.mode)l.relay()});l.to=setTimeout(()=>{if(!l.mode)this.lost(l,'つながらなかった')},26000);
  if(v.o&&window.RTCPeerConnection)try{await cert();const pc=l.pc=new RTCPeerConnection(ICE);const C={},early=[];/* 2本 そろう前に 来た 連絡も 捨てない */pc.ondatachannel=e=>{const h=e.channel;C[h.label]=h;h.onmessage=v=>early.push([h,v]);if(C.rel&&C.fast){l.use(C.rel,C.fast);for(const [q,v]of early.splice(0))q.onmessage(v)}};await pc.setRemoteDescription({type:'offer',sdp:String(v.o)});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);if(this.L.get(pid)===l)this.db.set(b+'/a',pc.localDescription.sdp)}catch(e){console.warn('つなぐ',e.message)}}
 async join(code,name){this.leave();code=clean(code,4).toUpperCase();if(!/^[A-Z]{4}$/.test(code))throw Error('部屋の番号は 英字4文字');const db=this.db=await lim(open(),15000,'中継サーバーに つながらない');const m=await lim(new Promise((ok,no)=>{let f,d=0;f=db.on(`r/${code}/m`,'value',(k,v)=>{if(d||!v)return;d=1;setTimeout(()=>f&&f(),0);ok(v)},()=>no(Error(NOPE)));this.offs.push(()=>f())}),9000,'その番号の 部屋が 見つからない');if(m.v!==NETV)throw Error('版が ちがう。ページを 読みこみ直して');
  this.code=code;this.host=0;const l=new Link(this,this.me);this.L.set('H',l);const b=`r/${code}/s/${this.me}`;db.dis(b);let sdp='';if(window.RTCPeerConnection&&Q.get('relay')!=='1')try{await cert();const pc=l.pc=new RTCPeerConnection(ICE);const rel=pc.createDataChannel('rel',{ordered:true}),fast=pc.createDataChannel('fast',{ordered:false,maxRetransmits:0});l.use(rel,fast);await pc.setLocalDescription(await pc.createOffer());await gather(pc);sdp=pc.localDescription.sdp}catch(e){sdp=''}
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
export const gather=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});

