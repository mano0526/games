// 空間ボイス：部屋主が 全員の声を うけとり、聞く人ごとに「その人の キャラから 見た 向きと きょり」で まぜて 返す。
// 声の 出口は <audio>（ctx.destination に つなぐと netplay.js が 配信の音に まぜてしまい、声が 二重に なる）
(function(){'use strict';
const V=window.NPVoice={on:false,ctx:null,mic:null,spk:{},ears:{},out:null,mode:'',lv:{},err:'',pos:null,vol:1};
try{V.vol=+(localStorage.getItem('np-vv')||1)}catch(e){}
const AC=window.AudioContext||window.webkitAudioContext;
function ctx(){if(!V.ctx&&AC){V.ctx=new AC();wake()}return V.ctx}
function wake(){if(V.ctx&&V.ctx.state==='suspended')V.ctx.resume().catch(()=>{});if(V.out&&V.out.paused)V.out.play().catch(()=>{})}
['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,wake,true));
function player(){if(!V.out){V.out=document.createElement('audio');V.out.autoplay=true;V.out.setAttribute('playsinline','');V.out.style.display='none';(document.body||document.documentElement).appendChild(V.out)}V.out.volume=V.vol;return V.out}
function getMic(){if(V.mic)return Promise.resolve(V.mic);if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject(new Error('この ブラウザでは マイクが 使えません'));
 return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(s=>V.mic=s)}
// ---- 声の 強さ（口もとの 印に 使う）
function meter(node){const a=V.ctx.createAnalyser();a.fftSize=512;a.smoothingTimeConstant=.5;node.connect(a);const d=new Float32Array(a.fftSize);return()=>{a.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i+=2)s+=d[i]*d[i];return Math.sqrt(s/(d.length/2))}}
function source(stream){const c=ctx(),src=c.createMediaStreamSource(stream),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=90;const co=c.createDynamicsCompressor();co.threshold.value=-28;co.ratio.value=4;co.attack.value=.004;co.release.value=.18;src.connect(hp);hp.connect(co);
 // Chrome は 受けとった 声を <audio> にも つながないと 流れてこない
 let el=null;if(stream.getAudioTracks()[0]&&stream!==V.mic){el=new Audio();el.muted=true;el.srcObject=stream;el.play&&el.play().catch(()=>{})}return{out:co,src,el,lev:meter(co)}}
// ---- 部屋主：話す人 k と 聞く人 l（'h'＝部屋主、ほかは 参加者の id）
function link(l,k){const e=V.ears[l],s=V.spk[k];if(!e||!s||l===k||e.pan[k])return;const c=V.ctx,p=c.createPanner(),g=c.createGain();p.panningModel='HRTF';p.distanceModel='linear';p.rolloffFactor=0;s.out.connect(p);p.connect(g);g.connect(e.dst);e.pan[k]={p,g}}
function unlink(l,k){const q=V.ears[l]&&V.ears[l].pan[k];if(q){try{V.spk[k]&&V.spk[k].out.disconnect(q.p)}catch(e){}q.p.disconnect();q.g.disconnect();delete V.ears[l].pan[k]}}
function wire(){for(const l in V.ears)for(const k in V.spk)link(l,k)}
function ear(l){if(!V.ears[l]&&ctx())V.ears[l]={dst:V.ctx.createMediaStreamDestination(),pan:{}};return V.ears[l]}
V.hostGuest=function(g,t){if(!ctx())return;V.mode='host';const e=ear(g.id);t.direction='sendrecv';t.sender.replaceTrack(e.dst.stream.getAudioTracks()[0]).catch(()=>{});
 V.spk[g.id]=source(new MediaStream([t.receiver.track]));V.spk[g.id].g=g;const h=ear('h');player().srcObject=h.dst.stream;wire();if(!V.tm)V.tm=setInterval(tick,66);wake()};
V.hostDrop=function(g){for(const l in V.ears)unlink(l,g.id);for(const k in V.spk)unlink(g.id,k);const s=V.spk[g.id];if(s){try{s.src.disconnect();s.out.disconnect();if(s.el)s.el.srcObject=null}catch(e){}delete V.spk[g.id]}delete V.ears[g.id];delete V.lv[g.id]};
// ---- 参加者
V.guest=function(pc,t){V.mode='guest';V.gt=t;if(V.on&&V.mic)t.sender.replaceTrack(V.mic.getAudioTracks()[0]).catch(()=>{});btn()};
V.play=function(track){player().srcObject=new MediaStream([track]);wake()};
// ---- マイクの 入り切り
V.toggle=function(){V.err='';if(V.on){V.on=false;if(V.mic){V.mic.getTracks().forEach(t=>t.stop());V.mic=null}if(V.mode==='guest'){if(V.gt)V.gt.sender.replaceTrack(null).catch(()=>{})}else if(V.spk.h){for(const l in V.ears)unlink(l,'h');try{V.spk.h.src.disconnect()}catch(e){}delete V.spk.h;delete V.lv.h}btn();return Promise.resolve()}
 return getMic().then(s=>{V.on=true;wake();if(V.mode==='guest'){if(V.gt)return V.gt.sender.replaceTrack(s.getAudioTracks()[0])}else if(ctx()){V.spk.h=source(s);ear('h');wire();if(!V.tm)V.tm=setInterval(tick,66)}}).catch(e=>{V.on=false;V.err=e&&e.name==='NotAllowedError'?'マイクの 使用が ゆるされていません':(e&&e.message)||'マイクを 使えません'}).then(btn)};
V.setVol=function(v){V.vol=v;if(V.out)V.out.volume=v;try{localStorage.setItem('np-vv',v)}catch(e){}};
// ---- 位置：ゲームが V.pos(だれ) → {x,y}（画面の点）を 返す。きょり 0〜900点を 0〜1に
function tick(){const P={};for(const k in V.spk){const s=V.spk[k],v=s.lev();V.lv[k]=Math.max(v,(V.lv[k]||0)*.82);P[k]=V.pos?V.pos(k,s.g):null}const t=V.ctx.currentTime;
 for(const l in V.ears){const me=P[l]||(V.pos?V.pos(l,V.spk[l]&&V.spk[l].g):null);for(const k in V.ears[l].pan){const q=V.ears[l].pan[k],a=P[k];let x=0,z=-1,g=1;if(me&&a){const dx=(a.x-me.x)/900,dy=(a.y-me.y)/900,d=Math.min(1,Math.hypot(dx,dy));x=Math.max(-1,Math.min(1,dx*1.9));z=-Math.max(.35,1-Math.abs(x)*.65);g=1-.62*d*d*(3-2*d)}
   if(q.p.positionX){q.p.positionX.setTargetAtTime(x,t,.08);q.p.positionY.setTargetAtTime(0,t,.08);q.p.positionZ.setTargetAtTime(z,t,.08)}else q.p.setPosition(x,0,z);q.g.gain.setTargetAtTime(g,t,.08);q.now=[x,z,g]}}}
// ---- ボタン（部屋の 中だけ 出る）
let B=null;function btn(){if(!B){B=document.createElement('button');B.type='button';B.className='nv-b';B.onclick=()=>{V.toggle();B.blur()};document.body.appendChild(B);const s=document.createElement('style');s.textContent='.nv-b{position:fixed;z-index:2147483001;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 6px);display:flex;align-items:center;gap:7px;min-height:34px;padding:6px 14px;border-radius:999px;border:2px solid #fff;background:#2b2140;color:#fff;font:800 14px "Zen Maru Gothic",sans-serif;cursor:pointer}.nv-b.on{background:#1f9d57}.nv-b.er{background:#b3261e}.nv-b:focus-visible{outline:3px solid #ffc531}.nv-b[hidden]{display:none}.nv-b svg{width:16px;height:16px}';document.head.appendChild(s)}
 B.hidden=!V.mode;B.classList.toggle('on',V.on);B.classList.toggle('er',!!V.err);B.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'+(V.on?'':'<path d="M4 4l16 16" stroke="#ff8a7a"/>')+'</svg><span>'+(V.err||(V.on?'マイク 入（V）':'マイク 切（V）'))+'</span>'}
V.refresh=btn;V.room=function(on){V.mode=on?(V.mode||'host'):'';if(!on&&V.on)V.toggle();btn()};
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&V.mode&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))V.toggle()},true);
})();
