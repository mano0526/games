/* 効果音（その場で合成）。当たりは「アタック」を強く、大事な音のとき ほかを下げる */
/* 保存が使えない所（埋めこみ表示など）でも 止まらないように */
export const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let ac,master,noise;export const snd={on:LS.get('fg_snd')!=='0'};
export function unlock(){if(ac){if(ac.state!=='running')ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();const v=parseFloat(LS.get('gm_vol')??'1');master.gain.value=.55*(isNaN(v)?1:v);const c=ac.createDynamicsCompressor();master.connect(c);c.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}
const N=(t,d,f,q,g,ty='bandpass',f2)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;b.type=ty;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(master);s.start(t,Math.random()*.8);s.stop(t+d+.02)};
const O=(t,d,f,f2,g,ty='sine')=>{const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(master);o.start(t);o.stop(t+d+.02)};
const F={
 sw:(t,b)=>N(t,b?.2:.11,b?500:900,1.2,b?.35:.2,'bandpass',b?1500:2400),
 hit1:t=>{N(t,.05,2600,.6,.7);O(t,.1,240,70,.7,'triangle');N(t+.01,.09,700,.8,.4)},
 hit2:t=>{N(t,.05,3400,.5,1);O(t,.2,190,42,1.1,'triangle');N(t+.01,.2,500,.7,.8,'lowpass',120)},
 hit3:t=>{N(t,.07,4200,.4,1.2);O(t,.42,170,28,1.4,'triangle');N(t+.02,.45,900,.5,1,'lowpass',90);O(t,.12,900,120,.4,'square')},
 block:t=>{N(t,.06,1300,2.5,.6);O(t,.08,420,210,.3,'square')},
 parry:t=>{O(t,.35,1500,1480,.3);O(t,.3,2250,2230,.18);N(t,.04,5000,1,.4)},
 just:t=>{O(t,.7,1760,1750,.4);O(t+.03,.7,2640,2630,.3);O(t,.25,90,40,.9);N(t,.05,6000,.8,.6)},
 armor:t=>{O(t,.18,130,60,.9,'square');N(t,.12,350,1,.7)},
 sp:t=>{O(t,.25,180,720,.3,'sawtooth');N(t,.3,700,1.5,.35,'bandpass',2800)},
 im:t=>{O(t,.42,60,190,.7,'sawtooth');N(t,.42,200,1,.5,'bandpass',1400)},
 rush:t=>{N(t,.35,900,1.3,.5,'bandpass',4200);O(t,.25,300,900,.2,'triangle')},
 super:t=>{O(t,.7,110,880,.5,'sawtooth');O(t,.8,55,440,.5,'square');N(t+.55,.4,3000,.5,.7,'lowpass',200)},
 grab:t=>{N(t,.06,900,1,.7);O(t,.07,300,160,.4,'square')},
 fall:t=>{O(t,.2,110,35,1.1);N(t,.2,350,.6,.7,'lowpass',90)},
 jump:t=>N(t,.12,600,1,.18,'bandpass',1400),land:t=>{O(t,.08,120,60,.35);N(t,.07,400,.8,.2)},
 burn:t=>{O(t,.6,500,60,.6,'sawtooth');N(t,.5,1500,.6,.5,'lowpass',150)},
 go:t=>{for(const f of[392,523,784])O(t,.5,f,f,.22,'square');N(t,.25,3000,.4,.5)},
 ready:t=>{O(t,.25,262,262,.25,'square');O(t+.3,.25,262,262,.25,'square')},
 ko:t=>{F.hit3(t);O(t+.05,1.4,95,26,1.3,'sawtooth');N(t+.05,1.2,1800,.4,.8,'lowpass',60)},
 win:t=>[523,659,784,1047,784,1047].forEach((f,i)=>O(t+i*.11,i===5?.6:.16,f,f,.22,'square')),
 ui:t=>O(t,.06,660,880,.2,'square'),ok:t=>{O(t,.07,660,660,.22,'square');O(t+.07,.14,990,990,.22,'square')}};
let last={};export function play(k,...a){if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime;if(t-(last[k]||0)<.03)return;last[k]=t;F[k](t+.001,...a)}
export const setSnd=v=>{snd.on=v;LS.set('fg_snd',v?'1':'0')};
