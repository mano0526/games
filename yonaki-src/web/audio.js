// 音：効果音は その場で合成。曲は yonaki/m/*.mp3 が あれば ながす
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const KV=2.7;   // 曲より しっかり 聞こえる 大きさ（test/level.js で はかる）
export class Audio_{
 constructor(){this.on=false;this.vol={m:.8,b:.55,s:.9};this.loops={}}
 start(){if(this.on)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C();this.on=true;const g=()=>c.createGain();this.out=g();const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;this.out.connect(cp);cp.connect(c.destination);this.sfx=g();this.sfx.connect(this.out);this.mus=g();this.mus.connect(this.out);
  // 店の ひびき（短い残響）
  const n=c.sampleRate*.55|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*7)}this.rev=c.createConvolver();this.rev.buffer=b;const rg=g();rg.gain.value=.16;this.sfx.connect(this.rev);this.rev.connect(rg);rg.connect(this.out);
  const N=c.sampleRate*3,nb=this.nb=c.createBuffer(1,N,c.sampleRate),pb=this.pb=c.createBuffer(1,N,c.sampleRate);const a=nb.getChannelData(0),p=pb.getChannelData(0);let l=0;for(let i=0;i<N;i++){a[i]=Math.random()*2-1;l=l*.985+a[i]*.015;p[i]=l*9}this.apply();this.amb()}
 apply(){if(!this.on)return;const t=this.c.currentTime;this.out.gain.setTargetAtTime(this.vol.m,t,.05);this.mus.gain.setTargetAtTime(this.vol.b*this.vol.b,t,.05);this.sfx.gain.setTargetAtTime(this.vol.s,t,.05)}
 // 耳の場所（左右と 大きさ）
 ear(p,y){this.p=p;this.y=y}
 at(pos){const c=this.c,g=c.createGain();if(!pos||!this.p){g.connect(this.sfx);return g}const dx=pos.x-this.p.x,dz=pos.z-this.p.z,d=Math.hypot(dx,dz);g.gain.value=1/(1+d*d*.14);const pn=c.createStereoPanner();const rx=-Math.cos(this.y),rz=Math.sin(this.y);pn.pan.value=cl((dx*rx+dz*rz)/(d+.4),-1,1)*.75;g.connect(pn);pn.connect(this.sfx);return g}
 noise(o){if(!this.on)return;const c=this.c,t=c.currentTime+(o.dl||0),s=c.createBufferSource();s.buffer=o.pink?this.pb:this.nb;s.loop=true;const f=c.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.d);f.Q.value=o.q??1;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v*KV,t+(o.a??.003));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);s.connect(f);f.connect(g);g.connect(o.to||this.at(o.p));s.start(t,Math.random()*2);s.stop(t+o.d+.02)}
 tone(o){if(!this.on)return;const c=this.c,t=c.currentTime+(o.dl||0),s=c.createOscillator();s.type=o.w||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+(o.fd||o.d));const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v*KV,t+(o.a??.002));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);s.connect(g);g.connect(o.to||this.at(o.p));s.start(t);s.stop(t+o.d+.02)}
 modes(p,f,L,v,dl=0){const to=this.on&&this.at(p);for(const [r,a,d]of L)this.tone({f:f*r*(1+(Math.random()-.5)*.012),v:v*a,d,to,dl})}
 play(k,p,x=1){if(!this.on)return;const R=Math.random;switch(k){
  case'click':this.noise({f:2600,d:.03,v:.33,q:2});break;
  case'no':this.tone({f:190,f2:150,d:.14,v:.14,w:'triangle'});break;
  case'bowl':this.modes(p,1250+R()*200,[[1,.5,.22],[2.32,.3,.14],[3.9,.18,.08],[5.7,.08,.05]],.22*x);this.noise({f:900,d:.04,v:.18*x,p});break;
  case'lay':this.modes(p,980,[[1,.5,.13],[2.4,.3,.09],[4.1,.2,.05]],.20);this.noise({f:320,d:.07,v:.35,p,ft:'lowpass'});break;
  case'drop':this.noise({f:900,f2:380,d:.32,v:.55,p,q:.8});for(let i=0;i<5;i++)this.tone({f:500+R()*700,f2:900+R()*900,fd:.05,d:.07,v:.07,dl:.05+i*.05*R(),p});break;
  case'lift':this.noise({f:1500,f2:600,d:.35,v:.24,p,q:.6});break;
  case'shake':this.noise({f:3400,d:.085,v:.63,p,q:.9,a:.008});this.noise({f:900,d:.07,v:.39,p});this.modes(p,2100,[[1,.2,.06],[2.7,.1,.04]],.10);break;
  case'noodle':this.noise({f:700,f2:300,d:.22,v:.58,p,ft:'lowpass'});break;
  case'scoop':this.noise({f:600,f2:1200,d:.3,v:.26,p,q:.8});break;
  case'chop':this.modes(p,310*x,[[1,.6,.05],[2.3,.35,.035],[3.9,.15,.02]],.34);this.noise({f:1500*x,d:.028,v:.30,p,q:.8});break;
  case'top':this.noise({f:480+R()*200,d:.07,v:.54,p,ft:'lowpass'});this.tone({f:300+x*70,f2:210,d:.07,v:.15,p});break;
  case'ok':this.modes(null,880*x,[[1,.5,.35],[2,.2,.2]],.12);break;
  case'bell':this.modes(p,2350,[[1,.6,.9],[2.76,.35,.5],[5.4,.2,.25]],.16);break;
  case'perfect':for(let i=0;i<4;i++)this.modes(null,[659,784,988,1319][i]*x,[[1,.5,.7],[2,.15,.4],[3,.07,.2]],.13,i*.07);break;
  case'serve':this.play('bowl',p);this.noise({f:260,d:.09,v:.30,p,ft:'lowpass'});break;
  case'coin':for(let i=0;i<4;i++)this.modes(p,3300+R()*1500,[[1,.4,.13],[1.53,.3,.1],[2.4,.2,.06]],.14,i*.055+R()*.02);break;
  case'kaching':this.play('coin',p);this.modes(p,1760,[[1,.5,.5],[2.7,.25,.3]],.14,.16);break;
  case'ticket':this.tone({f:1980,d:.09,v:.315,w:'square',p});this.tone({f:2640,d:.16,v:.273,w:'square',dl:.1,p});for(let i=0;i<9;i++)this.noise({f:3000+R()*600,d:.025,v:.483,dl:.32+i*.035,p,q:3});break;
  case'fridge':this.noise({f:900,d:.07,v:.7,p,q:.6});this.noise({f:190,d:.12,v:1.3,p,ft:'lowpass'});this.modes(p,2100,[[1,.18,.16],[1.62,.12,.1],[2.7,.1,.08]],.05,.09);break;
  case'door':for(let i=0;i<7;i++){this.noise({f:420+R()*260,d:.10,v:.95,dl:i*.055,p,q:.5,pink:1});this.noise({f:2400+R()*900,d:.03,v:.20,dl:i*.055+.02,p,q:2})}this.noise({f:320,d:.14,v:2.2,dl:.40,p,ft:'lowpass',pink:1});this.modes(p,2900,[[1,.35,.35],[1.41,.25,.3]],.10,.05);break;
  case'thud':this.noise({f:120,d:.22,v:1.5,p,ft:'lowpass'});this.modes(p,150,[[1,.5,.35],[2.3,.35,.25],[4.1,.18,.4]],.30);this.modes(p,900,[[1,.2,.3],[1.6,.12,.2]],.10,.03);break;
  case'swd':this.noise({f:3200,d:.03,v:.4,p,q:3});this.modes(p,2100,[[1,.25,.05]],.08);break;
  case'shut':this.noise({f:900+R()*500,d:.09,v:.55,p,q:1.2});this.modes(p,430+R()*90,[[1,.35,.10],[2.76,.3,.07],[5.4,.2,.05]],.10);break;
  case'put':this.noise({f:240,d:.08,v:.7,p,ft:'lowpass'});this.modes(p,1300,[[1,.4,.12],[2.4,.2,.08]],.16);break;
  case'dish':this.play('bowl',p,1);this.modes(p,1700,[[1,.4,.2],[2.2,.2,.1]],.12,.07);break;
  case'wash':this.noise({f:2300,d:.28,v:.24,p,q:.5,a:.05});this.play('bowl',p,.5);break;
  case'momi':this.noise({f:520*x,f2:260,d:.15,v:.34,p,a:.03,ft:'lowpass'});this.noise({f:2300*x,f2:1500,d:.10,v:.07,p,a:.03,q:.8});break;
  case'scrub':this.noise({f:3400+R()*900,f2:2300,d:.11,v:.15,p,a:.03,q:.7});break;
  case'dry':this.modes(p,1500+R()*160,[[1,.4,.16],[2.4,.2,.10],[4.1,.1,.06]],.17);if(x===2)this.modes(p,2100,[[1,.6,.5],[2.0,.25,.3]],.14);break;
  case'wipe':this.noise({f:1100,f2:1900,d:.2,v:.22,p,a:.05,q:.8});break;
  case'burn':this.noise({f:3800,d:.9,v:.22,p,a:.08,q:.6});break;
  case'sizz':this.noise({f:5200,f2:2600,d:1.1,v:.34,p,a:.01,q:.4});for(let i=0;i<10;i++)this.noise({f:3600+R()*3000,d:.014,v:.30,dl:.05+R()*.8,p});break;
  case'heat':this.noise({f:300,d:.35,v:.35,p,a:.02,ft:'lowpass'});for(let i=0;i<3;i++)this.noise({f:4200,d:.012,v:.2,dl:i*.06,p});break;
  case'water':this.noise({f:1400,f2:700,d:.9,v:.26,p,a:.08,q:.5});break;
  case'slurp':{const n=5+R()*3|0;for(let i=0;i<n;i++)this.noise({f:1700+R()*1500,f2:2600+R()*1400,d:.085,v:.572,dl:i*.075,p,q:2.6,a:.02});break}
  case'step':this.noise({f:210+R()*90,d:.06,v:.17*x,p,ft:'lowpass'});break;
  case'buy':this.noise({f:240,d:.12,v:.34,ft:'lowpass'});this.modes(null,1100,[[1,.3,.12]],.08,.05);break;
  case'big':for(const [i,f]of[392,523,659,784,1047].entries())this.modes(null,f,[[1,.5,1.1],[2,.2,.6],[3,.08,.3]],.13,i*.09);break;
  case'tlit':this.noise({f:3800,d:.012,v:.5,p});this.noise({f:300,f2:1100,d:.16,v:.9,p,a:.012,dl:.05,q:.5});break;
  case'fwoom':this.noise({f:140,f2:520,d:.7,v:2.4,p,a:.05,ft:'lowpass',pink:1});this.noise({f:900,f2:300,d:.5,v:.5,p,a:.03,q:.5});break;
  case'kasa':for(let i=0;i<6;i++)this.noise({f:1700+R()*1600,d:.05,v:.34,dl:i*.09+R()*.03,p,q:1.4});this.modes(p,1500,[[1,.3,.2],[2.6,.2,.12]],.14,.5);break;
  case'hyu':this.tone({f:950,f2:2300,d:.85,v:.014*x,a:.12,p});this.noise({f:1800,f2:3600,d:.8,v:.05*x,q:3,a:.15,p});break;
  case'don':this.tone({f:92,f2:38,fd:.35,d:.95*x+.2,v:.085*x,a:.006,p,dl:.10});this.noise({f:210,f2:60,d:.9,v:.21*x,ft:'lowpass',pink:1,p,dl:.10});this.noise({f:1500,f2:420,d:.13,v:.10*x,q:.7,p,dl:.10});this.noise({f:110,d:1.9,v:.08*x,ft:'lowpass',pink:1,a:.25,p,dl:.32});break;
  case'pachi':for(let i=0;i<26;i++)this.noise({f:3200+R()*3600,d:.018+R()*.02,v:(.10+R()*.14)*x,q:2,p,dl:1.0+R()*2.2});break;
  case'fuu':this.noise({f:700,f2:2600,d:.16,v:.55,q:1.3,a:.04});break;
  case'pon':this.tone({f:560,f2:190,fd:.07,d:.16,v:.42,p});this.noise({f:1300,d:.05,v:.7,p,q:.7});break;
  case'dice':this.modes(p,2700+R()*900,[[1,.4,.05],[1.7,.25,.035],[2.9,.12,.02]],.26*x);this.noise({f:4200,d:.012,v:.22*x,p});break;
  case'sad':this.tone({f:330,f2:247,d:.5,v:.12,w:'triangle'});break}}
 // 続く音：k＝名前 v＝大きさ
 loop(k,v,p){if(!this.on)return;let l=this.loops[k];const c=this.c;if(!l){const s=c.createBufferSource(),D={boil:[this.pb,'bandpass',420,.7],pour:[this.nb,'bandpass',1150,.8],tare:[this.nb,'bandpass',1900,2.4],fan:[this.pb,'lowpass',230,.4],street:[this.pb,'bandpass',520,.3],rain:[this.nb,'bandpass',1500,.25],rush:[this.nb,'bandpass',2600,.6],gyo:[this.nb,'bandpass',3300,.35],tap:[this.nb,'bandpass',1500,1.3],ext:[this.nb,'bandpass',2100,.35],fire:[this.pb,'lowpass',420,.5],torch:[this.nb,'bandpass',980,.45],aburu:[this.nb,'bandpass',4300,.5]}[k];s.buffer=D[0];s.loop=true;const f=c.createBiquadFilter();f.type=D[1];f.frequency.value=D[2];f.Q.value=D[3];const g=c.createGain();g.gain.value=0;const pn=c.createStereoPanner();s.connect(f);f.connect(g);g.connect(pn);pn.connect(this.sfx);s.start(0,Math.random()*2);l=this.loops[k]={g,f,pn,v:0}}let a=v;if(p&&this.p){const dx=p.x-this.p.x,dz=p.z-this.p.z,d=Math.hypot(dx,dz);a/=1+d*d*.25;l.pn.pan.setTargetAtTime(cl((-dx*Math.cos(this.y)+dz*Math.sin(this.y))/(d+.4),-1,1)*.7,c.currentTime,.08)}if(Math.abs(a-l.v)>.002){l.v=a;l.g.gain.setTargetAtTime(a,c.currentTime,.05)}}
 // まつりの お囃子：通りの 奥から。戸が 閉まっていると こもる。v 0 で 止む
 async fes(v,op){if(!this.on||!v&&!this.fs)return;if(!this.fs){this.fs={};const b=await fetch('yonaki/m/matsuri.mp3').then(r=>r.arrayBuffer()).then(b=>this.c.decodeAudioData(b)).catch(()=>null);if(!b){this.fs=null;return}const s=this.c.createBufferSource(),f=this.c.createBiquadFilter(),g=this.c.createGain(),pn=this.c.createStereoPanner();s.buffer=b;s.loop=true;s.loopStart=.2;s.loopEnd=.2+34.2857;f.type='lowpass';f.frequency.value=600;g.gain.value=0;pn.pan.value=.25;s.connect(f);f.connect(g);g.connect(pn);pn.connect(this.mus);s.start();this.fs={f,g}}const q=this.fsv??[v,op];if(!this.fs.g)return;const t=this.c.currentTime;this.fs.g.gain.setTargetAtTime(q[0]*(q[1]?1:.62),t,q[0]?.25:.9);this.fs.f.frequency.setTargetAtTime(q[1]?5200:760,t,.12)}
 festa(v,op){this.fsv=[v,op];if(this.ms)this.ms.g.gain.setTargetAtTime(v?.25:1,this.c.currentTime,.6);this.fes(v,op)}
 amb(){this.loop('fan',.06);}
 async voice(n,p,v=1){if(!this.on)return;this.vb??={};const b=await(this.vb[n]??=fetch('yonaki/v/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&this.c.decodeAudioData(b)).catch(()=>null));if(!b)return 0;const s=this.c.createBufferSource();s.buffer=b;const g=this.c.createGain();g.gain.value=v*1.7;s.connect(g);g.connect(this.at(p));s.start();return b.duration}
 music(n){if(!this.on||this.cur===n)return;this.cur=n;const old=this.ms;if(old){old.g.gain.setTargetAtTime(0,this.c.currentTime,.8);setTimeout(()=>old.a.pause(),4000);this.ms=null}if(!n)return;const a=new Audio('yonaki/m/'+n+'.mp3');a.loop=true;const g=this.c.createGain();this.c.createMediaElementSource(a).connect(g);g.connect(this.mus);a.play().catch(()=>{});this.ms={a,g};if(this.fsv?.[0])g.gain.value=.25}
}
