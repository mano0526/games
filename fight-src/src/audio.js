/* 効果音（その場で合成）。当たりは「アタック」を強く、大事な音のとき ほかを下げる */
/* 保存が使えない所（埋めこみ表示など）でも 止まらないように */
export const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let ac,main,master,noise,musG,vocG;export const snd={on:true};
/* 音量 0〜10（全体・効果音・曲・声）。全体は ほかのゲームと共通の gm_vol（0〜1） */
const rd=(k,d)=>{const v=parseFloat(LS.get(k)??'');return isNaN(v)?d:v};
export const VOL={all:Math.round(rd('gm_vol',1)*10),sfx:LS.get('fg_snd')==='0'?0:rd('fg_vsfx',8),mus:rd('fg_vmus',Math.round(rd('fg_mus',.6)*10)),voc:rd('fg_vvoc',8)};
const cv=v=>(v/10)**1.6;   // 耳には 同じ間かくで 変わって聞こえるように
const applyVol=()=>{if(!ac)return;const t=ac.currentTime,s=(g,v)=>g.gain.setTargetAtTime(v,t,.02);s(main,cv(VOL.all));s(master,cv(VOL.sfx)*.8);s(musG,cv(VOL.mus)*.24);s(vocG,cv(VOL.voc)*.8)};
export const setVol=(k,v)=>{VOL[k]=Math.max(0,Math.min(10,v));if(k==='sfx')LS.set('fg_snd',VOL.sfx?'1':'0');LS.set(k==='all'?'gm_vol':'fg_v'+k,k==='all'?VOL.all/10:VOL[k]);applyVol()};
export function unlock(){if(ac){if(ac.state!=='running')ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)();[main,master,musG,vocG]=[0,0,0,0].map(()=>{const g=ac.createGain();g.gain.value=0;return g});const c=ac.createDynamicsCompressor();for(const g of[master,musG,vocG])g.connect(c);c.connect(main);main.connect(ac.destination);applyVol();mkInst();
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}
const N=(t,d,f,q,g,ty='bandpass',f2)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;b.type=ty;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(master);s.start(t,Math.random()*.8);s.stop(t+d+.02)};
const O=(t,d,f,f2,g,ty='sine')=>{const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(master);o.start(t);o.stop(t+d+.02)};
/* ── 曲（その場で演奏）：太鼓・締太鼓・三味線ふうの はじく音・低音。都節（みやこぶし）の音階 */
export const mus={cur:''};
const inst={};function mkInst(){const sr=ac.sampleRate,buf=(len,f)=>{const b=ac.createBuffer(1,len*sr|0,sr),d=b.getChannelData(0);f(d,sr);return b};
  const pluck=(hz,dec,br,snap)=>buf(1.6,(d,sr)=>{const N=Math.round(sr/hz),r=new Float32Array(N);let lp=0;for(let i=0;i<N;i++){lp+=((Math.random()*2-1)-lp)*br;r[i]=lp}for(let i=0;i<d.length;i++){const j=i%N,v=r[j];r[j]=(v*.5+r[(j+1)%N]*.5)*dec;d[i]=v+(snap?(Math.random()*2-1)*Math.exp(-i/sr*160)*.35:0)}});
  inst.sha=pluck(196,.992,.75,1);inst.bass=pluck(65.4,.9975,.25,0);
  inst.odo=buf(1.1,(d,sr)=>{let ph=0;for(let i=0;i<d.length;i++){const t=i/sr;ph+=(58+70*Math.exp(-t*22))/sr*6.283;d[i]=Math.sin(ph)*Math.exp(-t*4.6)*1.3+(Math.random()*2-1)*Math.exp(-t*70)*.5}});
  inst.shi=buf(.25,(d,sr)=>{let ph=0;for(let i=0;i<d.length;i++){const t=i/sr;ph+=(410+120*Math.exp(-t*60))/sr*6.283;d[i]=(Math.sin(ph)*.6+(Math.random()*2-1)*.5)*Math.exp(-t*30)}});
  inst.kane=buf(.8,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.sin(t*6.283*2310)+Math.sin(t*6.283*3470)*.7+Math.sin(t*6.283*5180)*.4)*Math.exp(-t*9)*.4}});
  // 観客の声「おお→わあ」：高さと 出だしの ちがう 11人ぶんの声（ホルマント合成）＋ ざわめき・拍手
  {const r=22050,L=2.3,b=ac.createBuffer(1,L*r|0,r),d=b.getChannelData(0),n=d.length;for(let v=0;v<11;v++){const f0=v%3===2?250+Math.random()*90:125+Math.random()*75,dl=Math.random()*.22,up=.10+Math.random()*.25,H=v%3===2?6:11,ln=1.1+Math.random()*.9,ph=new Float32Array(H+1),am=new Float32Array(H+1);let f=f0,e=0;for(let i=dl*r|0;i<n;i++){const t=i/r-dl;if(i%64===0){const k=Math.min(1,t/.35);f=f0*(1+up*k-.22*Math.max(0,t-.5)+.012*Math.sin(t*34+v));e=Math.min(1,t*9)*Math.exp(-Math.max(0,t-ln*.55)*3.4);const F1=480+290*k,F2=880+360*k;for(let h=1;h<=H;h++){const q=f*h;am[h]=(Math.exp(-(((q-F1)/170)**2))+.55*Math.exp(-(((q-F2)/210)**2))+.05)*e*.075}}let s=0;for(let h=1;h<=H;h++){ph[h]+=f*h/r*6.283;s+=Math.sin(ph[h])*am[h]}d[i]+=s}}
   let a=0,c=0;for(let i=0;i<n;i++){const t=i/r,w=Math.random()*2-1;a+=(w-a)*.35;c+=(a-c)*.10;d[i]+=(a-c)*.10*Math.min(1,t*6)*Math.exp(-Math.max(0,t-.8)*2.2)}
   for(let k=0;k<46;k++){const o=(.25+Math.random()*1.6)*r|0,g=.10+Math.random()*.12;for(let i=0;i<260&&o+i<n;i++)d[o+i]+=(Math.random()*2-1)*Math.exp(-i/45)*g}inst.crowd=b}
  // 息（打つ時の「シュッ」）と トラのうなり
  inst.breath=buf(.2,(d,sr)=>{let a=0,b=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;a+=(w-a)*.6;b+=(a-b)*.18;d[i]=(a-b)*Math.min(1,t*90)*Math.exp(-t*20)}});
  inst.growl=buf(1.0,(d,sr)=>{let p=0,a=0,b=0;for(let i=0;i<d.length;i++){const t=i/sr,f=70+40*Math.sin(Math.min(1,t*1.6)*3.14)+8*Math.sin(t*60);p+=f/sr;const s=(p%1)*2-1,w=(Math.random()*2-1),x=(s*.8+w*.5)*(.55+.45*Math.sin(t*6.283*27));a+=(x-a)*.16;b+=(a-b)*.5;d[i]=b*Math.min(1,t*14)*Math.exp(-Math.max(0,t-.35)*5)*2.4}})}
const smp=(k,t,g,r=1,to=musG)=>{const s=ac.createBufferSource(),a=ac.createGain();s.buffer=inst[k];s.playbackRate.value=r;a.gain.value=g;s.connect(a);a.connect(to);s.start(t);return s};
const SC=[0,1,5,7,8,12,13,17,19,20],hz=n=>2**(n/12);
// 1小節=16こま。[太鼓, 締太鼓, 低音, 三味線(音階の番号)]
const SONG={fight:{bpm:138,bars:[['x...x.x.x...x.xx','..x...x...x.x.x.',[0,,,0,,,0,,0,,,0,,3,,],[5,,4,5,,,3,,4,,2,,0,,,,]],['x...x.x.x...x.xx','..x...x...x.x.x.',[0,,,0,,,0,,0,,,0,,3,,],[5,,4,5,,,7,,6,,5,,4,,3,,]],['x..x..x.x..x..x.','x.x.x.xxx.x.x.xx',[4,,,4,,,4,,3,,,3,,,3,],[8,,7,,5,,7,,6,,5,,4,,5,,]],['x...x...x.x.xxxx','x.x.x.x.xxxxxxxx',[1,,,1,,,1,,0,,,0,,0,,],[4,,3,,2,,3,,5,,,,5,,5,,]]]},
 menu:{bpm:84,bars:[['x.......x.....x.','................',[0,,,,,,,,3,,,,,,,],[5,,,,4,,3,,,,2,,0,,,]],['x.......x.......','............x.x.',[4,,,,,,,,1,,,,,,,],[7,,,,6,,5,,,,4,,3,,,]]]}};
let mt=null,mi=0,mtT=0;export function song(k){if(mus.cur===k)return;mus.cur=k;mi=0;mtT=0;if(!mt)mt=setInterval(()=>{const s=SONG[mus.cur];if(!s||!ac||ac.state!=='running'||!VOL.mus||document.hidden){mtT=0;return}const st=60/s.bpm/4;if(mtT<ac.currentTime)mtT=ac.currentTime+.06;while(mtT<ac.currentTime+.25){const n=s.bars.length,b=s.bars[Math.floor(mi/16)%n],i=mi%16,rd=Math.floor(mi/16/n),t=mtT;
   if(b[0][i]==='x')smp('odo',t,i%4?.55:.95,1);if(b[1][i]==='x')smp('shi',t,i%4===2?.4:.22);if(i===0&&(mi/16)%2===0)smp('kane',t,.25);if(b[2][i]!=null)smp('bass',t,1.1,hz(SC[b[2][i]]));
   if(b[3][i]!=null&&(rd%4!==3||k==='menu')){smp('sha',t,.7,hz(SC[b[3][i]]-(rd%4===2?0:0)));if(rd%4===2)smp('sha',t+st*.5,.35,hz(SC[b[3][i]]+12))}mi++;mtT+=st}},60)}
const VO=[[0,1],[1,1],[0,1.32],[1,.70],[1,.54],[0,.80]];   // [けものの声か, 高さ]
export const voice=(c,big)=>{const[tiger,vp]=VO[c]||VO[0];if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime;if(tiger){if(big)smp('growl',t,big>1?1.3:.75,vp*((big>1?.85:1.05)+Math.random()*.12),vocG)}else smp('breath',t,big?1.5:.8,vp*((big?.85:1.1)+Math.random()*.15),vocG)};
export const crowdS=(big=0)=>{if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime;if(t-(last.crowd||0)<(big?.5:1.6))return;last.crowd=t;smp('crowd',t+.06,big?.95:.42,.94+Math.random()*.12,master);if(big)smp('crowd',t+.5,.6,1.07,master)};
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
 hanabi:t=>{N(t,.07,2600,.5,.55);O(t,.4,120,34,.7,'triangle');N(t+.02,.5,900,.5,.45,'lowpass',90);for(let i=0;i<7;i++)N(t+.2+Math.random()*.5,.04,4000+Math.random()*3000,2,.13)},
 crash:t=>{N(t,.08,2600,.5,1.2);O(t,.25,150,40,1.0,'triangle');for(let i=0;i<16;i++){const u=t+.02+Math.random()**1.6*.75,f=420+Math.random()*1100;N(u,.035+Math.random()*.03,f,5,.75*(1-(u-t)*.7),'bandpass');O(u,.05,f*.8,f*.5,.20,'triangle')}},
 boom:t=>{N(t,.09,5200,.4,1.3);O(t,.6,140,26,1.5,'triangle');N(t+.02,.9,1400,.4,1.1,'lowpass',70);for(let i=0;i<9;i++)N(t+.28+Math.random()*.7,.05,3000+Math.random()*3000,2,.28)},
 wind:t=>{N(t,1.6,500,.8,.55,'bandpass',1500);N(t+.5,2.2,900,1.2,.35,'bandpass',420)},
 ko:t=>{F.hit3(t);O(t+.05,1.4,95,26,1.3,'sawtooth');N(t+.05,1.2,1800,.4,.8,'lowpass',60)},
 win:t=>[523,659,784,1047,784,1047].forEach((f,i)=>O(t+i*.11,i===5?.6:.16,f,f,.22,'square')),
 ui:t=>O(t,.06,660,880,.2,'square'),ok:t=>{O(t,.07,660,660,.22,'square');O(t+.07,.14,990,990,.22,'square')}};
let last={};export function play(k,...a){if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime;if(t-(last[k]||0)<.03)return;last[k]=t;F[k](t+.001,...a)}

/* 雨の音（ずっと鳴る。画面がうらに いる間は 音全体が止まるので そのまま）と かみなり */
let rainG=null;export const rainS=on=>{if(!ac)return;const t=ac.currentTime;if(!rainG){if(!on)return;rainG=ac.createGain();rainG.gain.value=0;rainG.connect(master);for(const[f,q,g,ty]of[[5200,.4,.030,'bandpass'],[900,.5,.022,'bandpass'],[9000,.3,.012,'highpass']]){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;a.gain.value=g;s.connect(b);b.connect(a);a.connect(rainG);s.start(t,Math.random())}}rainG.gain.setTargetAtTime(on?1:0,t,.4)};
export const thunder=()=>{if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime+.5+Math.random()*.7;N(t,1.9,190,.4,.20,'lowpass',45);N(t+.25,2.4,110,.4,.16,'lowpass',38)};
