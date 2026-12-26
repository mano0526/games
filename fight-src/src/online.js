/* 通信対戦の つなぎ役：部屋（Firebase の np/fight/r/{コード}/）と、2台を じかにつなぐ道（WebRTC）。
   じかに つながらない回線では、同じ物を Firebase 経由で送る（遅れは ふえるが 遊べる）。試合の中身は rollback.js。
   np/fight/r/{code}/ … m{v,t,pub} 部屋、p/0・p/1{id,name,c,col,md,rdy} 2人、go{n,c,col,md,st} 試合の始まり、
                        sg/{客のid}/o・a つなぐための合図、rl/0・1 中継 */
import{LS}from'./audio.js';import{STAGES}from'./sim.js';
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',rid=n=>[...Array(n)].map(()=>AB[Math.random()*AB.length|0]).join(''),add=s=>new Promise((y,n)=>{const e=document.createElement('script');e.src=s;e.onload=y;e.onerror=()=>n(Error('読みこめない'));document.head.append(e)});
export const esc=s=>String(s??'').slice(0,10).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const esc2=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let ND=null;export async function boot(){if(ND)return ND;const L=new URLSearchParams(location.search).get('np')==='local';if(!L&&!window.firebase){const v='https://www.gstatic.com/firebasejs/10.12.2/firebase-';await add(v+'app-compat.js');await add(v+'database-compat.js')}if(!window.NetDB)await add('netdb.js');if(!NetDB.open('fight'))throw Error('使えない');return ND=NetDB}
export const rooms=cb=>ND.lobby.watch(l=>cb(l.filter(r=>r.g==='fight'&&r.st==='lobby'&&r.n<2)));
export class Room{constructor(ver,mine,cb){Object.assign(this,{ver,mine,cb,id:rid(10),db:ND.open('fight'),p:[null,null],m:null,go:null,me:0,code:'',off:[],dc:null,pc:null,rtt:0,last:0,win:[0,0],dead:'',n0:0,pub:0});this.tm=setInterval(()=>this.beat(),500)}
  path(x){return'r/'+this.code+'/'+x}
  async create(pub){this.code=rid(4);this.me=0;this.pub=pub?1:0;this.ct=this.db.now();await this.db.set(this.path('m'),{v:this.ver,t:this.ct,pub:this.pub,host:this.id});this.db.dis('r/'+this.code);this.put();if(pub){this.lb=ND.lobby.publish('fight',this.code,{host:this.mine.name,n:1,max:2,ct:this.ct});
      // 同時に 2人が さがし始めた時：あとから作ったほうが 先の部屋へ うつる
      this.off.push(rooms(l=>{if(this.p[1]||this.moving||this.dead)return;const o=l.filter(r=>r.code!==this.code&&r.ct&&(r.ct<this.ct||r.ct===this.ct&&r.code<this.code)).sort((a,b)=>a.ct-b.ct)[0];if(o){this.moving=1;this.cb('move',o.code)}}))}this.watch();ND.hub.report('fight',this.code)}
  join(code){this.code=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);this.me=1;return new Promise((y,n)=>{let got=0;const f=this.db.on('r/'+this.code,'value',async(k,v)=>{if(got)return;if(!v||!v.m)return;got=1;f();if(v.m.v!==this.ver)return n('ゲームの版が ちがいます。2人とも ページを 読みこみ直してください');if(v.p?.[1]&&v.p[1].id!==this.id)return n('その部屋は もう 2人います');
        this.put();setTimeout(()=>{const c=this.db.on(this.path('p/1'),'value',(k,q)=>{setTimeout(()=>c(),0);if(q&&q.id!==this.id)return n('その部屋は もう 2人います');this.db.dis(this.path('p/1'));this.watch();y()})},350)});setTimeout(()=>{if(!got){got=1;f();n('その部屋は 見つかりません')}},6000)})}
  put(o){if(o)Object.assign(this.mine,o);if(this.dead)return;this.db.set(this.path('p/'+this.me),{id:this.id,rdy:0,...this.mine})}
  watch(){const w=(p,f)=>this.off.push(this.db.on(this.path(p),'value',(k,v)=>{if(!this.dead)f(v)}));
    w('m',v=>{if(!v&&this.m)this.end('相手が 部屋を とじました');this.m=v});
    w('p',v=>{const o=this.p[1-this.me]?.id;v=v||{};this.p=[v[0]||null,v[1]||null];const n=this.p[1-this.me];if(n&&n.id!==o){this.win=[0,0];this.link(n.id)}if(!n&&o){this.unlink();this.cb('left')}this.lb?.update({n:this.p[1]?2:1});
      if(this.me===0&&this.p[0]?.rdy&&n?.rdy&&!this.busy){this.busy=1;const a=this.p;this.db.set(this.path('go'),{n:(this.go?.n||0)+1,c:[a[0].c,a[1].c],col:[a[0].col,a[1].col],md:[a[0].md,a[1].md],st:Math.random()*STAGES|0,fes:!this.pub&&a[0].fs?1+(Math.random()*9999|0):0})}this.cb('p')});
    w('go',v=>{if(!v||v.n===this.go?.n)return;const first=!this.go&&!this.p[this.me]?.rdy;this.go=v;if(!first){this.last=performance.now();this.cb('go',v)}});
    w('rl/'+(1-this.me),v=>{if(v)this.in(v)})}
  // じかに つなぐ：客のidごとに 1回ずつ（入れかわっても まざらない）
  async link(other){this.unlink();const g=this.me?this.id:other,K='sg/'+g+'/';this.t0=performance.now();let pc;try{pc=this.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]})}catch(e){return}
    const full=()=>new Promise(y=>{if(pc.iceGatheringState==='complete')return y();pc.onicegatheringstatechange=()=>pc.iceGatheringState==='complete'&&y();setTimeout(y,2500)}),dc=c=>{c.onopen=()=>{if(this.pc===pc){this.dc=c;this.cb('link')}};c.onclose=()=>{if(this.dc===c)this.dc=null};c.onmessage=e=>this.in(e.data)};
    try{if(this.me===0){dc(pc.createDataChannel('i',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await full();if(this.pc!==pc)return;this.db.set(this.path(K+'o'),pc.localDescription.sdp);const f=this.db.on(this.path(K+'a'),'value',async(k,v)=>{if(!v||this.pc!==pc||pc.remoteDescription)return;try{await pc.setRemoteDescription({type:'answer',sdp:v})}catch(e){}});this.off.push(f)}
      else{pc.ondatachannel=e=>dc(e.channel);const f=this.db.on(this.path(K+'o'),'value',async(k,v)=>{if(!v||this.pc!==pc||pc.remoteDescription)return;try{await pc.setRemoteDescription({type:'offer',sdp:v});await pc.setLocalDescription(await pc.createAnswer());await full();if(this.pc===pc)this.db.set(this.path(K+'a'),pc.localDescription.sdp)}catch(e){}});this.off.push(f)}}catch(e){}}
  unlink(){try{this.pc?.close()}catch(e){}this.pc=this.dc=null;this.rtt=0}
  get way(){return this.dc?.readyState==='open'?1:this.t0&&performance.now()-this.t0>6000?2:0}   // 0 つなぎ中 1 じか 2 中継
  send(o){const s=JSON.stringify(o);if(this.dc?.readyState==='open'){try{if(this.dc.bufferedAmount<6e4)this.dc.send(s)}catch(e){}return}if(this.way!==2)return;if(o.t==='i'){this.rq=s;const n=performance.now();if(n-(this.rt||0)<66)return;this.rt=n;this.db.set(this.path('rl/'+this.me),s)}else this.db.set(this.path('rl/'+this.me),s)}
  in(s){let o;try{o=JSON.parse(s)}catch(e){return}this.last=performance.now();if(o.q)this.pq=o.q;if(o.r){const r=performance.now()-o.r;if(r>0&&r<5000)this.rtt=this.rtt?this.rtt*.7+r*.3:r}if(o.t==='i')this.cb('i',o)}
  beat(){if(this.dead||!this.p[1-this.me]||!this.way)return;if(this.playing)return;this.send(this.pp({t:'p'}))}
  pp(o){const n=performance.now();if(n-(this.pt||0)>400){this.pt=n;o.q=n}if(this.pq){o.r=this.pq;this.pq=0}return o}
  finish(){this.playing=0;this.busy=0;this.put({rdy:0})}
  end(why){if(this.dead)return;this.leave();this.dead=why||'x';if(why)this.cb('end',why)}
  leave(){if(this.gone)return;this.gone=1;clearInterval(this.tm);this.off.forEach(f=>{try{f()}catch(e){}});this.unlink();this.lb?.close();if(this.code){const p=this.me?this.path('p/1'):'r/'+this.code;this.db.undis(p);this.db.remove(p)}this.dead=this.dead||'x'}}
