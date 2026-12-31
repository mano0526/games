// 曲（party/s/*.mp3：オーケストラの 録音＋電子音）と 効果音（fx.mp3 の 切り出し）。読めない時は 前の 合成の音の まま
const PA={fx:null,off:0,J:null,buf:{},wait:{},src:null,name:'',want:'',bus:null,duck:null,t0:0,rate:1,V:5,HD:.06};
const PA_BD={castle:'castle',park:'castle',island:'isle',desert:'isle',snow:'snow',sky:'star',volcano:'lava',space:'star',sea:'isle'};
const PA_MIN={blip:.04,step:.05,tick:.03,coin:.045,hop:.05,hit:.05,thud:.05,boom:.07,ok:.05,roll:.12};
function paGet(u){return fetch('party/s/'+u+'?v='+PA.V).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((o,n)=>AU.c.decodeAudioData(b,o,n)))}
function paInit(){if(PA.bus||!AU.c)return;PA.bus=AU.c.createGain();PA.bus.gain.value=AU.on?.64:0;PA.duck=AU.c.createGain();PA.duck.connect(PA.bus);PA.bus.connect(AU.m);
 fetch('party/s/fx.json?v='+PA.V).then(r=>r.json()).then(j=>paGet('fx.mp3').then(b=>{const a=b.getChannelData(0),n=Math.floor(b.sampleRate*.12);let k=0,m=0;for(let i=0;i<n;i++)if(Math.abs(a[i])>m){m=Math.abs(a[i]);k=i}PA.off=k/b.sampleRate-.02;PA.J=j;PA.fx=b})).catch(()=>{})}
const paLast={},PA_G={boom:.85,thud:.8,don:.8,evil:.8,roll:.45,blip:1.25,coin:1.15,tick:1.1,swish:1.2};
function paPlay(n,g=1,rate=1,pan=0){const q=PA.J&&PA.J[n];if(!q||!AU.c)return false;const t=AU.c.currentTime;if(t-(paLast[n]||-9)<(PA_MIN[n]||.03))return true;paLast[n]=t;const s=AU.c.createBufferSource(),v=AU.c.createGain();s.buffer=PA.fx;s.playbackRate.value=rate;v.gain.value=g*1.45*(PA_G[n]||1);s.connect(v);if(pan&&AU.c.createStereoPanner){const p=AU.c.createStereoPanner();p.pan.value=pan;v.connect(p);p.connect(AU.s)}else v.connect(AU.s);s.start(t,q[0]+PA.off,q[1]);
 if(n==='star'||n==='fanfare'||n==='drum'||n==='evil')paDuck(n==='drum'?.55:.35,q[1]*.8);return true}
function paDuck(v,sec){if(!PA.duck)return;const g=PA.duck.gain,t=AU.c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.04);g.setTargetAtTime(1,t+sec,.35)}
const PA_VAR={coin:.03,hop:.08,step:.1,hit:.06,blip:.02,thud:.06,land:.1};
function sfx(n){try{if(!paPlay(n,1,1+(Math.random()*2-1)*(PA_VAR[n]||0)))SFX[n]&&SFX[n]()}catch(e){}}
// ---- 曲：のりしろ（前後 0.06秒）の 内がわを くり返す
function paStart(name,at=0){const b=PA.buf[name],t=AU.c.currentTime;if(PA.src){const o=PA.src;o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,.12);o.s.stop(t+.9)}
 const s=AU.c.createBufferSource(),g=AU.c.createGain();s.buffer=b;s.loop=true;s.loopStart=PA.HD;s.loopEnd=PA.HD+PA.len[name];s.playbackRate.value=PA.rate;g.gain.value=0;g.gain.setTargetAtTime(1,t,at?.01:.05);s.connect(g);g.connect(PA.duck);s.start(t,PA.HD+paEnc(b,name)+at);PA.src={s,g,name};PA.name=name;PA.t0=t-at}
PA.len={castle:32*4*60/118,mg:24*4*60/152,mg2:24*4*60/160,mg3:24*4*60/132,mg4:24*4*60/142,title:24*4*60/128,isle:24*4*60/112,snow:24*4*60/104,lava:24*4*60/126,star:24*4*60/116,night:16*4*60/88,rhythm:32};
// 頭の ずれ：ほどいた 長さが 本来より 長ければ、そのぶん（前がわ 約1105点）が のこっている
function paEnc(b,name){const ex=b.duration-(PA.len[name]+PA.HD*2);return ex>.03?.025:0}
function paWant(){if(!AU.c)return'';const w=PA.want;if(scene===TITLE||scene===HELP||scene===SETUP||(typeof MGPICK!=='undefined'&&scene===MGPICK))return'title';if(w==='board')return PA_BD[(BD&&BD.id)||'castle']||'castle';if(w==='night'&&scene===RESULTSCENE)return RS.mode==='line'?'night':'title';if(w==='night'&&BD&&BD.id==='snow')return'snow';return w}
BGM.play=function(n){PA.want=n||'';if(PA.src&&PA.src.name==='rhythm')PA.name=''};
const paSyn=BGM.tick;
BGM.tick=function(){if(!AU.c)return;paInit();const on=AU.on?.64:0;if(PA.on!==on){PA.on=on;PA.bus.gain.setTargetAtTime(on,AU.c.currentTime,.05)}
 const n=paWant();if(!n){if(PA.src){const t=AU.c.currentTime;PA.src.g.gain.setTargetAtTime(0,t,.2);PA.src.s.stop(t+1.2);PA.src=null;PA.name=''}return}
 const last=n!=='title'&&PA.want==='board'&&G.maxTurns-G.turn<5&&G.maxTurns>=10?1.09:1;if(last!==PA.rate){PA.rate=last;if(PA.src)PA.src.s.playbackRate.setTargetAtTime(last,AU.c.currentTime,.4)}
 if(!PA.buf[n]){if(!PA.wait[n]){PA.wait[n]=1;paGet(n+'.mp3').then(b=>{PA.buf[n]=b;const k=Object.keys(PA.buf);if(k.length>5){const d=k.find(x=>x!==n&&x!==PA.name&&x!=='title');if(d){delete PA.buf[d];delete PA.wait[d]}}}).catch(()=>{PA.wait[n]=2})}
  if(PA.wait[n]===2){if(BGM.song!==SONGS[n]&&SONGS[n==='castle'||n==='isle'||n==='title'?'board':n]){BGM.song=SONGS[n==='castle'||n==='isle'||n==='title'?'board':n];BGM.step=0}paSyn.call(BGM)}return}
 if(n==='rhythm'){const g=scene&&scene.game;const e=g&&typeof g.el==='number'?g.el:0;if(PA.name!==n||(PA.src&&Math.abs(AU.c.currentTime-PA.t0-e)>.07&&e>.2&&e<31)){if(e>0||PA.name!==n)paStart(n,e)}return}
 if(PA.name!==n)paStart(n)};
