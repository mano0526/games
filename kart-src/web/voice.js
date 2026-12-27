// 声： 端末どうしを 直接 つなぐ。走っている 場所から 聞こえる（部屋では みんな 同じ 大きさ）
import{ICE}from'./net.js';import{AU,audioInit}from'./audio.js';
export class Voice{
  constructor(o){this.o=o;this.P=new Map();this.mic=null;this.mute=false;this.st='';this.my=0;}// o.sig(id,data) o.me() o.where(id)→{x,y,z}|null o.ear()→{x,y,z,yaw}|null
  get live(){return !!this.mic&&!this.mute;}
  async use(){audioInit();if(this.mic){this.mute=!this.mute;this.mic.getAudioTracks().forEach(t=>t.enabled=!this.mute);return;}
    if(!navigator.mediaDevices){this.st='この ブラウザーでは マイクを 使えません';return;}
    try{this.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});this.mute=false;this.st='';const t=this.mic.getAudioTracks()[0];for(const p of this.P.values())if(p.tx)p.tx.sender.replaceTrack(t);this.lm=this.meter(this.mic);}catch(e){this.st=e.name==='NotAllowedError'?'マイクの 使用が 許可されていません':'マイクが 見つかりません';}}
  meter(ms){const c=AU.ctx;if(!c)return null;const s=c.createMediaStreamSource(ms),a=c.createAnalyser();a.fftSize=512;s.connect(a);return{s,a,b:new Float32Array(512),v:0};}
  lev(m){if(!m)return 0;m.a.getFloatTimeDomainData(m.b);let q=0;for(const x of m.b)q+=x*x;return m.v=Math.max(Math.sqrt(q/m.b.length),m.v*.88);}
  peer(id){let p=this.P.get(id);if(p||!window.RTCPeerConnection)return p;const me=this.o.me();p={id,q:[],v:0};this.P.set(id,p);const pc=p.pc=new RTCPeerConnection(ICE),t=this.mic&&this.mic.getAudioTracks()[0];
    pc.onicecandidate=e=>e.candidate&&this.o.sig(id,{c:e.candidate.toJSON()});pc.ontrack=e=>this.hear(p,new MediaStream([e.track]));pc.onconnectionstatechange=()=>{p.ok=pc.connectionState==='connected';if(pc.connectionState==='failed')p.bad=1;};
    if(me<id){p.tx=pc.addTransceiver('audio',{direction:'sendrecv'});if(t)p.tx.sender.replaceTrack(t);pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>this.o.sig(id,{d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})).catch(()=>{p.bad=1;});}return p;}
  async got(id,m){const p=this.peer(id);if(!p||!m)return;const pc=p.pc;try{if(m.d&&(m.d.type==='offer'||m.d.type==='answer')){await pc.setRemoteDescription(m.d);if(m.d.type==='offer'){p.tx=pc.getTransceivers()[0];p.tx.direction='sendrecv';const t=this.mic&&this.mic.getAudioTracks()[0];if(t)await p.tx.sender.replaceTrack(t);await pc.setLocalDescription(await pc.createAnswer());this.o.sig(id,{d:{type:'answer',sdp:pc.localDescription.sdp}});}for(const c of p.q)await pc.addIceCandidate(c);p.q=[];}else if(m.c){if(pc.remoteDescription)await pc.addIceCandidate(m.c);else p.q.push(m.c);}}catch(e){console.warn('声',e.message);}}
  hear(p,ms){const c=AU.ctx;if(!c){p.wait=ms;return;}p.el=new Audio();p.el.srcObject=ms;p.el.muted=true;const q=p.el.play();q&&q.catch(()=>{});const m=p.m=this.meter(ms),f=p.f=c.createBiquadFilter(),g=p.g=c.createGain(),n=p.n=c.createStereoPanner();f.type='lowpass';f.frequency.value=9000;m.s.connect(f);f.connect(g);g.connect(n);n.connect(AU.vo);}
  tick(){const c=AU.ctx;if(!c)return;const t=c.currentTime,E=this.o.ear();for(const[id,p]of this.P){if(p.wait){const w=p.wait;p.wait=null;this.hear(p,w);}if(!p.g)continue;const w=E&&this.o.where(id);let g=1,pan=0,fr=11000;
      if(w){const dx=w.x-E.x,dz=w.z-E.z,d=Math.hypot(dx,dz,(w.y-E.y)*1.5);g=Math.max(.16,1/(1+Math.max(0,d-9)/20));fr=Math.max(1700,11000/(1+d*.022));const rt=-(dx*Math.cos(E.yaw)-dz*Math.sin(E.yaw));pan=Math.max(-.85,Math.min(.85,rt/(d+5)));}
      p.g.gain.setTargetAtTime(g,t,.08);p.f.frequency.setTargetAtTime(fr,t,.08);p.n.pan.setTargetAtTime(pan,t,.08);p.v=this.lev(p.m);}
    this.my=this.live?this.lev(this.lm):0;}
  sync(ids){for(const id of ids)this.peer(id);for(const id of[...this.P.keys()])if(!ids.includes(id))this.drop(id);}
  drop(id){const p=this.P.get(id);if(!p)return;this.P.delete(id);try{p.pc.close();p.n&&p.n.disconnect();}catch(e){}}
  end(){for(const k of[...this.P.keys()])this.drop(k);if(this.mic)this.mic.getTracks().forEach(t=>t.stop());this.mic=null;this.lm=null;this.my=0;}
}
