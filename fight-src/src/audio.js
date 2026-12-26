
/* 効果音（その場で合成）。当たりは「アタック」を強く、大事な音のとき ほかを下げる */
/* 保存が使えない所（埋めこみ表示など）でも 止まらないように */
export const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
import FXM from'./fxmap.js';import VOM from'./vomap.js';
let ac,main,master,noise,musG,vocG;export const snd={on:true};
/* 音量 0〜10（全体・効果音・曲・声）。全体は ほかのゲームと共通の gm_vol（0〜1） */
const rd=(k,d)=>{const v=parseFloat(LS.get(k)??'');return isNaN(v)?d:v};
export const VOL={all:Math.round(rd('gm_vol',1)*10),sfx:LS.get('fg_snd')==='0'?0:rd('fg_vsfx',8),mus:rd('fg_vmus',Math.round(rd('fg_mus',.6)*10)),voc:rd('fg_vvoc',8)};
const cv=v=>(v/10)**1.6;   // 耳には 同じ間かくで 変わって聞こえるように
const applyVol=()=>{if(!ac)return;const t=ac.currentTime,s=(g,v)=>g.gain.setTargetAtTime(v,t,.02);s(main,cv(VOL.all));s(master,cv(VOL.sfx)*.8);s(musG,cv(VOL.mus)*.24);s(vocG,cv(VOL.voc)*.8)};
export const setVol=(k,v)=>{VOL[k]=Math.max(0,Math.min(10,v));if(k==='sfx')LS.set('fg_snd',VOL.sfx?'1':'0');LS.set(k==='all'?'gm_vol':'fg_v'+k,k==='all'?VOL.all/10:VOL[k]);applyVol()};
export function unlock(){if(ac){if(ac.state!=='running')ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)();[main,master,musG,vocG]=[0,0,0,0].map(()=>{const g=ac.createGain();g.gain.value=0;return g});const c=ac.createDynamicsCompressor();for(const g of[master,musG,vocG])g.connect(c);c.connect(main);main.connect(ac.destination);applyVol();mkInst();loadFx();kick_();
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}
const N=(t,d,f,q,g,ty='bandpass',f2)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;b.type=ty;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(master);s.start(t,Math.random()*.8);s.stop(t+d+.02)};
const O=(t,d,f,f2,g,ty='sine')=>{const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(master);o.start(t);o.stop(t+d+.02)};
/* ── 曲と、録音の かわりに 計算で作る音（観客・息・うなり） */
export const mus={cur:''};
const inst={};function mkInst(){const sr=ac.sampleRate,buf=(len,f)=>{const b=ac.createBuffer(1,len*sr|0,sr),d=b.getChannelData(0);f(d,sr);return b};
  // 観客の声「おお→わあ」：高さと 出だしの ちがう 11人ぶんの声（ホルマント合成）＋ ざわめき・拍手
  {const r=22050,L=2.3,b=ac.createBuffer(1,L*r|0,r),d=b.getChannelData(0),n=d.length;for(let v=0;v<11;v++){const f0=v%3===2?250+Math.random()*90:125+Math.random()*75,dl=Math.random()*.22,up=.10+Math.random()*.25,H=v%3===2?6:11,ln=1.1+Math.random()*.9,ph=new Float32Array(H+1),am=new Float32Array(H+1);let f=f0,e=0;for(let i=dl*r|0;i<n;i++){const t=i/r-dl;if(i%64===0){const k=Math.min(1,t/.35);f=f0*(1+up*k-.22*Math.max(0,t-.5)+.012*Math.sin(t*34+v));e=Math.min(1,t*9)*Math.exp(-Math.max(0,t-ln*.55)*3.4);const F1=480+290*k,F2=880+360*k;for(let h=1;h<=H;h++){const q=f*h;am[h]=(Math.exp(-(((q-F1)/170)**2))+.55*Math.exp(-(((q-F2)/210)**2))+.05)*e*.075}}let s=0;for(let h=1;h<=H;h++){ph[h]+=f*h/r*6.283;s+=Math.sin(ph[h])*am[h]}d[i]+=s}}
   let a=0,c=0;for(let i=0;i<n;i++){const t=i/r,w=Math.random()*2-1;a+=(w-a)*.35;c+=(a-c)*.10;d[i]+=(a-c)*.10*Math.min(1,t*6)*Math.exp(-Math.max(0,t-.8)*2.2)}
   for(let k=0;k<46;k++){const o=(.25+Math.random()*1.6)*r|0,g=.10+Math.random()*.12;for(let i=0;i<260&&o+i<n;i++)d[o+i]+=(Math.random()*2-1)*Math.exp(-i/45)*g}inst.crowd=b}
  // 息（打つ時の「シュッ」）と トラのうなり
  inst.breath=buf(.2,(d,sr)=>{let a=0,b=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;a+=(w-a)*.6;b+=(a-b)*.18;d[i]=(a-b)*Math.min(1,t*90)*Math.exp(-t*20)}});
  inst.growl=buf(1.0,(d,sr)=>{let p=0,a=0,b=0;for(let i=0;i<d.length;i++){const t=i/sr,f=70+40*Math.sin(Math.min(1,t*1.6)*3.14)+8*Math.sin(t*60);p+=f/sr;const s=(p%1)*2-1,w=(Math.random()*2-1),x=(s*.8+w*.5)*(.55+.45*Math.sin(t*6.283*27));a+=(x-a)*.16;b+=(a-b)*.5;d[i]=b*Math.min(1,t*14)*Math.exp(-Math.max(0,t-.35)*5)*2.4}})}
const smp=(k,t,g,r=1,to=musG)=>{const s=ac.createBufferSource(),a=ac.createGain();s.buffer=inst[k];s.playbackRate.value=r;a.gain.value=g;s.connect(a);a.connect(to);s.start(t);return s};
// 曲は 本物の 楽器の 録音で 作った mp3（sound/music.py）。対戦は 2枚を 同時に 回し、_h は「あとが ない時」に 大きくする。
// 先頭の 合図（1つぶ）を さがして 頭を 合わせる（mp3は ほどくと 少し ずれるため）。長さ＝小節×4拍÷速さ
const SONG={},dcd={};let fxD=null,voD=null,voB=null,voO=0;
// 中身（mp3）は 画面側の snddata.js から わたす。ここで 直接 読みこむと、画面なしの 試験（node）が 動かなくなる
export const sndData=d=>{Object.assign(SONG,d.song);fxD=d.fx;voD=d.vo};
const load=(k,i)=>dcd[k+i]||(dcd[k+i]=SONG[k][i]().then(u=>ac.decodeAudioData(u.slice().buffer)).then(b=>({b,o:cue(b)})));
let now_=null,heat=0;const stopS=(p,f)=>{const t=ac.currentTime;for(const[s,g]of p.n){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+f);s.stop(t+f+.05)}};
export function song(k){if(mus.cur===k)return;mus.cur=k;kick_()}
// 音が 出せるように なった後（最初の ひと押し）にも 呼ばれる。ほどき終わった時に もう ちがう曲なら 鳴らさない
async function kick_(){const k=mus.cur;if(!ac||!SONG[k]||now_?.k===k)return;const old=now_;now_={k,n:[]};const me=now_;if(old)stopS(old,k==='menu'?.9:.25);
  try{const L=await Promise.all(SONG[k].slice(0,2).map((f,i)=>f&&load(k,i)));if(now_!==me)return;const t=ac.currentTime+.05;L.forEach((x,i)=>{if(!x)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=x.b;s.loop=true;s.loopStart=x.o;s.loopEnd=x.o+SONG[k][2];g.gain.value=i?heat*.9:1;s.connect(g);g.connect(musD());s.start(t,x.o);me.n.push([s,g])});mus.t0=t}catch(e){if(now_===me)now_=null}}
// とどめの瞬間は 曲を ぐっと下げて、当たりの音を 聞かせる
const mL=2.6;let mD=null;   // mL＝録音の曲を 効果音に 合わせた 大きさ
const musD=()=>{if(!mD){mD=ac.createGain();mD.gain.value=mL;mD.connect(musG)}return mD};
export function songDip(sec,lv=.12){if(!ac||!mD)return;const t=ac.currentTime,g=mD.gain;g.cancelScheduledValues(t);g.setTargetAtTime(lv*mL,t,.03);g.setTargetAtTime(mL,t+sec,.5)}
globalThis.document?.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});   // 画面を かくしている間は 鳴らさない
export function songHeat(v){if(v===heat)return;heat=v;const g=now_?.n[1]?.[1];if(g)g.gain.setTargetAtTime(v*.9,ac.currentTime,v?.5:.25)}
const VO=[[0,1],[1,1],[0,1.32],[1,.70],[1,.54],[0,.80]];   // [けものの声か, 高さ]
/* 声：録音（人＝音声合成、けもの＝ほえ声。sound/voice.py）。i＝1P/2P の席。1人に 声は 1つ：大事な声（PR が大きい）は 前の声を 止めて 出し、軽い声は 前の声が 終わるまで 出さない。
   k＝合図の名前（技の記号・a かけ声・h やられ・ko・in・win・im・ct・dv）か、前からの 0〜2。同じキャラ同士は 2P を 少し 低く */
const PR={a:0,h:1,im:3,ct:3,in:4,ko:6,win:5,s1:4,s2:4,s3:5},vNow=[null,null];export const vlog=[];
export const voice=(c,k,i=0,g=1,low=0)=>{if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime,M=VOM[c]||VOM[0];
  if(!voB){const[tiger,vp]=VO[c]||VO[0],b=k===0||k==='a'?0:/^(2|s\d|ko|win)$/.test(k)?2:1;if(tiger){if(b)smp('growl',t,b>1?1.3:.75,vp*((b>1?.85:1.05)+Math.random()*.12),vocG)}else smp('breath',t,b?1.5:.8,vp*((b?.85:1.1)+Math.random()*.15),vocG);return}
  const n=M[k]?k:/^s\d$/.test(k)?'s3':/^(a|h|0)$/.test(k)?'a':M.sp?'sp':'a',L=M[n],p=PR[k]??2,o=vNow[i];if(o&&t<o.e){if(p<o.p||p===o.p&&p<2)return;o.g.gain.setTargetAtTime(0,t,.015);o.s.stop(t+.09)}
  const key=c+n;let j=Math.random()*L.length|0;if(L.length>1&&j===was[key])j=(j+1)%L.length;was[key]=j;const s=ac.createBufferSource(),a=ac.createGain(),r=(low?.94:1)*(p<2?1+(Math.random()-.5)*.06:1);s.buffer=voB;s.playbackRate.value=r;a.gain.value=g*VOG;s.connect(a);a.connect(vocG);s.start(t,voO+L[j][0],L[j][1]);vNow[i]={s,g:a,p,e:t+L[j][1]/r};vlog.push(c+':'+k+'>'+n);if(vlog.length>60)vlog.shift()},VOG=.75;
export const vclr=()=>{vNow[0]=vNow[1]=null};
export const crowdS=(big=0)=>{if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime;if(t-(last.crowd||0)<(big?.5:1.6))return;last.crowd=t;smp('crowd',t+.06,big?.95:.42,.94+Math.random()*.12,master);if(big)smp('crowd',t+.5,.6,1.07,master)};
const F={
 sw:(t,b)=>N(t,b?.2:.11,b?500:900,1.2,b?.35:.2,'bandpass',b?1500:2400),
 hit1:t=>{N(t,.05,2600,.6,.7);O(t,.1,240,70,.7,'triangle');N(t+.01,.09,700,.8,.4)},
 hit2:t=>{N(t,.05,3400,.5,1);O(t,.2,190,42,1.1,'triangle');N(t+.01,.2,500,.7,.8,'lowpass',120)},
 hit3:t=>{N(t,.07,4200,.4,1.2);O(t,.42,170,28,1.4,'triangle');N(t+.02,.45,900,.5,1,'lowpass',90);O(t,.12,900,120,.4,'square')},
 no:t=>{O(t,.05,190,150,.22,'square');O(t+.07,.06,150,120,.2,'square')},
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
let last={};
// 録音の 効果音（sound/sfx.py が 1本に まとめた物）を 切り出して 鳴らす。同じ物は 続けて 選ばず、高さも 少し ゆらす。ほどき終わる前と 表に ない音は F（計算の音）
let fxB=null,fxO=0;const NM={fall:.04,step:.08,hit1:.05,hit2:.04,block:.05,sw0:.07,sw1:.06},was={};
const cue=b=>{const d=b.getChannelData(0),n=b.sampleRate*.095|0;let m=0,j=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));while(j<n&&Math.abs(d[j])<m*.6)j++;return(j+2)/b.sampleRate+.05};
const loadFx=()=>{voD&&voD().then(u=>ac.decodeAudioData(u.slice().buffer)).then(b=>{voO=cue(b)-.05;voB=b}).catch(()=>{});return fxD&&ac.decodeAudioData(fxD().slice().buffer).then(b=>{fxO=cue(b)-.05;fxB=b}).catch(()=>{})};
const rec=(k,t,g=1,r=1)=>{const L=FXM[k],n=L.length;let i=Math.random()*n|0;if(n>1&&i===was[k])i=(i+1)%n;was[k]=i;const s=ac.createBufferSource(),a=ac.createGain();s.buffer=fxB;s.playbackRate.value=r*(1+(Math.random()*2-1)*(NM[k]||0));a.gain.value=g*FXG;s.connect(a);a.connect(master);s.start(t,fxO+L[i][0],L[i][1])},FXG=1.0;
export function play(k,...a){if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime;if(t-(last[k]||0)<.03)return;last[k]=t;const q=k==='sw'?'sw'+(a[0]?1:0):k;fxB&&FXM[q]?rec(q,t+.001,k==='step'?.4:1):F[k]?.(t+.001,...a)}

/* 雨の音（ずっと鳴る。画面がうらに いる間は 音全体が止まるので そのまま）と かみなり */
let rainG=null;export const rainS=on=>{if(!ac)return;const t=ac.currentTime;if(!rainG){if(!on)return;rainG=ac.createGain();rainG.gain.value=0;rainG.connect(master);for(const[f,q,g,ty]of[[5200,.4,.030,'bandpass'],[900,.5,.022,'bandpass'],[9000,.3,.012,'highpass']]){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;a.gain.value=g;s.connect(b);b.connect(a);a.connect(rainG);s.start(t,Math.random())}}rainG.gain.setTargetAtTime(on?1:0,t,.4)};
export const thunder=()=>{if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime+.5+Math.random()*.7;N(t,1.9,190,.4,.20,'lowpass',45);N(t+.25,2.4,110,.4,.16,'lowpass',38)};
