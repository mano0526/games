// 部屋の 声：みんなが 1対1で つながる（WebRTC）。試合の中では、しゃべっている 人の いる所から 聞こえる
// 味方＝離れても 聞こえる（無線の ように 小さく のこる）。敵＝12mより 近い時だけ。壁の むこうは こもる
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
const NG={NotAllowedError:'マイクが 許可されていない。番地の 横の 印から 許可して',NotReadableError:'ほかの アプリが マイクを 使っている',NotFoundError:'マイクが 見つからない'};
export const FAR=12,NEAR=2.2;
// 距離・見通し・味方か → 大きさと こもり
export function mixOf(d,mate,see){const n=Math.min(1,NEAR/Math.max(NEAR,d));if(mate)return {g:Math.max(.42,n),fc:see?9000:n>.42?2600:3800};if(d>FAR)return {g:0,fc:900};return {g:n*Math.min(1,(FAR-d)/3)*(see?1:.5),fc:see?9000:1100}}
export class Voice{
 // x：{sig(id,文), me(), ids(), snd, who(id)→{x,y,z,mate,see,on}|null, paint(), say(文)}
 constructor(x){this.x=x;this.P=new Map();this.mic=null;this.mute=false}
 get on(){return !!this.mic&&!this.mute}
 async toggle(){if(this.busy)return;const tr=this.mic&&this.mic.getAudioTracks()[0];if(tr&&tr.readyState==='ended')this.mic=null;if(this.mic){this.mute=!this.mute;for(const t of this.mic.getAudioTracks())t.enabled=!this.mute;this.x.say(this.mute?'マイク 切':'マイク 入');this.x.paint();return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){this.x.say('この 画面では マイクを 使えない');return}this.busy=1;
  try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(!this.x.live()){for(const t of s.getTracks())t.stop();return}this.mic=s;this.mute=false;this.lm=this.meter(s);for(const p of this.P.values())if(p.tx)p.tx.sender.replaceTrack(s.getAudioTracks()[0]);this.hello();this.x.say('マイク 入 ── 味方には どこでも、敵には 近い時だけ 聞こえる',3.4)}catch(e){this.x.say(NG[e.name]||'マイクを 使えない',4)}finally{this.busy=0;this.x.paint()}}
 // マイクを 入れた 人が みんなに 声を かける。あとから 来た人にも
 hello(){if(!this.mic)return;for(const id of this.x.ids())if(!this.P.has(id)){this.x.sig(id,{on:1});this.peer(id)}}
 sync(){const L=new Set(this.x.ids());for(const id of[...this.P.keys()])if(!L.has(id))this.drop(id);this.hello()}
 meter(ms){const c=this.x.snd.c;if(!c)return null;const s=c.createMediaStreamSource(ms),a=c.createAnalyser();a.fftSize=512;s.connect(a);return {s,a,b:new Float32Array(512),v:0}}
 lev(m){if(!m)return 0;m.a.getFloatTimeDomainData(m.b);let q=0;for(const v of m.b)q+=v*v;return m.v=Math.max(Math.sqrt(q/m.b.length),m.v*.86)}
 peer(id){let p=this.P.get(id);if(p||!window.RTCPeerConnection||!this.x.ids().includes(id))return p;const first=this.x.me()<id;p={id,q:[]};this.P.set(id,p);const pc=p.pc=new RTCPeerConnection(ICE),t=this.mic&&this.mic.getAudioTracks()[0],off=async o=>{await pc.setLocalDescription(await pc.createOffer(o));this.x.sig(id,{d:{type:'offer',sdp:pc.localDescription.sdp}})};
  pc.onicecandidate=e=>e.candidate&&this.x.sig(id,{c:e.candidate.toJSON()});pc.ontrack=e=>{p.ms=new MediaStream([e.track]);this.hear(p)};pc.onconnectionstatechange=()=>{const s=pc.connectionState;p.ok=s==='connected';p.bad=s==='failed';if(p.bad&&!p.re&&first){p.re=1;off({iceRestart:true}).catch(()=>{})}this.x.paint()};
  if(first){p.tx=pc.addTransceiver('audio',{direction:'sendrecv'});if(t)p.tx.sender.replaceTrack(t);off().catch(()=>{p.bad=1})}return p}
 async got(id,m){if(!m||typeof m!=='object')return;const p=this.peer(id);if(!p)return;const pc=p.pc;p.L=(p.L||Promise.resolve()).then(async()=>{if(m.d&&(m.d.type==='offer'||m.d.type==='answer')){await pc.setRemoteDescription({type:m.d.type,sdp:String(m.d.sdp)});if(m.d.type==='offer'){p.tx=pc.getTransceivers()[0];p.tx.direction='sendrecv';const t=this.mic&&this.mic.getAudioTracks()[0];if(t)await p.tx.sender.replaceTrack(t);await pc.setLocalDescription(await pc.createAnswer());this.x.sig(id,{d:{type:'answer',sdp:pc.localDescription.sdp}})}for(const c of p.q.splice(0))await pc.addIceCandidate(c)}else if(m.c){if(pc.remoteDescription)await pc.addIceCandidate(m.c);else if(p.q.length<40)p.q.push(m.c)}}).catch(e=>console.warn('声',e.message))}
 hear(p){const c=this.x.snd.c;if(!c||!p.ms||p.n)return;/* Chrome は 絵の ない 再生器に つながないと 音が 来ない */p.el=new Audio();p.el.srcObject=p.ms;p.el.muted=true;const q=p.el.play();q&&q.catch(()=>{});if(!this.out){this.out=c.createGain();this.out.connect(c.destination)}p.m=this.meter(p.ms);const f=p.f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=9000;const g=p.g=c.createGain();g.gain.value=0;const n=p.n=c.createPanner();n.panningModel='HRTF';n.distanceModel='linear';n.rolloffFactor=0;p.m.s.connect(f);f.connect(g);g.connect(n);n.connect(this.out)}
 // 毎コマ：場所と 大きさ。cam＝聞く人の 場所
 tick(cam,vol){const c=this.x.snd.c;if(!c||!this.P.size&&!this.mic)return;const at=c.currentTime,sp=(q,v)=>q.setTargetAtTime(v,at,.05);if(this.out)sp(this.out.gain,vol*1.6);
  for(const p of this.P.values()){if(p.ms&&!p.n)this.hear(p);if(!p.n)continue;const w=this.x.who(p.id);let g=1,fc=9000,x=cam.x,y=cam.y,z=cam.z-.01;if(w){const d=Math.hypot(w.x-cam.x,w.y-cam.y,w.z-cam.z);({g,fc}=mixOf(d,w.mate,w.see));x=w.x;y=w.y;z=w.z}if(p.n.positionX){sp(p.n.positionX,x);sp(p.n.positionY,y);sp(p.n.positionZ,z)}else p.n.setPosition(x,y,z);sp(p.f.frequency,fc);sp(p.g.gain,g);p.aud=g;p.v=this.lev(p.m);p.tk=p.v>.016&&g>.03?1:0}
  this.my=this.on?this.lev(this.lm):0}
 // いま しゃべっている 人
 talk(){const L=[...this.P.values()].filter(p=>p.tk).map(p=>p.id);if(this.my>.016)L.unshift('me');return L}
 how(id){const p=this.P.get(id);return !p?0:p.ok?1:p.bad?3:2}
 drop(id){const p=this.P.get(id);if(!p)return;this.P.delete(id);try{p.pc.close();p.n&&p.n.disconnect();p.el&&(p.el.srcObject=null)}catch(e){}}
 end(){for(const id of[...this.P.keys()])this.drop(id);if(this.mic)for(const t of this.mic.getTracks())t.stop();this.mic=null;this.lm=null;this.mute=false}
}
