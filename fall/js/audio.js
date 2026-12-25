// 音：効果音・声・曲。ファイルは fall/s/（fall-src/sound/ で 作る）。左右の 盤面に 合わせて 音も 左右から
(function(root){'use strict';
const A={ctx:null,b:{},map:{},v:{m:.8,b:.55,s:.9,o:.8},cur:null,last:{},vo:{}};
try{Object.assign(A.v,JSON.parse(localStorage.getItem('fb_vol')||'{}'));}catch(e){}
const crv=x=>x*x;
A.init=()=>{if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume();return;}try{const c=A.ctx=new(window.AudioContext||window.webkitAudioContext)();const g=()=>c.createGain();A.m=g();A.gs=g();A.gb=g();A.gv=g();A.lp=c.createBiquadFilter();A.lp.type='lowpass';A.lp.frequency.value=20000;const cp=c.createDynamicsCompressor();cp.threshold.value=-12;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.16;
    A.gs.connect(cp);A.gv.connect(cp);A.gb.connect(A.lp);A.lp.connect(cp);cp.connect(A.m);A.m.connect(c.destination);A.apply();A.load('fx');A.load('vo');if(A.want){const w=A.want;A.want=null;A.bgm(w);}}catch(e){}};
A.apply=()=>{try{localStorage.setItem('fb_vol',JSON.stringify(A.v));}catch(e){}if(!A.ctx)return;A.m.gain.value=crv(A.v.m)*1.5*(root.NetDB?.5+.5*NetDB.vol.get():1);A.gs.gain.value=crv(A.v.s);A.gb.gain.value=crv(A.v.b);A.gv.gain.value=crv(A.v.o);};
A.load=async n=>{try{const[j,b]=await Promise.all([fetch('fall/s/'+n+'.json').then(r=>r.json()),fetch('fall/s/'+n+'.mp3').then(r=>r.arrayBuffer())]);A.b[n]=await A.ctx.decodeAudioData(b);A.map[n]=j;}catch(e){}};
function play(bank,k,o){const c=A.ctx;if(!c||!A.b[bank])return null;let m=A.map[bank][k];if(!m)return null;o=o||{};const s=c.createBufferSource(),g=c.createGain();s.buffer=A.b[bank];s.playbackRate.value=o.r||1;g.gain.value=o.g==null?1:o.g;s.connect(g);let out=g;if(o.p&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=o.p;g.connect(p);out=p;}out.connect(bank==='vo'?A.gv:A.gs);s.start(c.currentTime+(o.d||0),m[0],m[1]);return s;}
A.sfx=(k,o)=>{const t=performance.now(),q=k+(o&&o.p?Math.sign(o.p):'');if(A.last[q]&&t-A.last[q]<((o&&o.gap)||34))return;A.last[q]=t;return play('fx',k,o);};
// 声：同じ人の 声は 重ねない（あとから来た 大事な声が 前の声を 止める）
A.voice=(ch,k,o)=>{o=o||{};const id=o.id||ch,pr=o.pr||1,v=A.vo[id],t=performance.now();if(v&&t<v.end&&v.pr>pr)return;const m=A.map.vo&&A.map.vo[ch+'_'+k];if(!m)return;if(v&&v.s&&t<v.end)try{v.s.stop();}catch(e){}const s=play('vo',ch+'_'+k,o);if(s)A.vo[id]={s,pr,end:t+m[1]*1000};};
A.bgm=async name=>{if(A.name===name&&A.cur)return;if(!A.ctx){A.want=name;return;}A.name=name;const c=A.ctx;if(A.cur){const o=A.cur;A.cur=null;o.g.gain.setTargetAtTime(0,c.currentTime,.18);setTimeout(()=>{try{o.s.stop();}catch(e){}},1200);}if(!name)return;
  try{let b=A.b['m_'+name];if(!b){const d=await fetch('fall/s/m_'+name+'.mp3').then(r=>r.arrayBuffer());b=A.b['m_'+name]=await c.decodeAudioData(d);for(const k in A.b)if(k.startsWith('m_')&&k!=='m_'+name&&k!=='m_menu')delete A.b[k];}if(A.name!==name)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;const L=A.map.fx&&A.map.fx['~'+name];if(L){s.loopStart=L[0];s.loopEnd=L[1];}s.connect(g);g.connect(A.gb);g.gain.value=1;s.start();s.playbackRate.value=1;A.cur={s,g};}catch(e){}};
// ピンチ・のこり少し：曲を 少し 速く。止めている間：こもらせる
A.hurry=on=>{if(A.cur&&A.cur.h!==on){A.cur.h=on;A.cur.s.playbackRate.setTargetAtTime(on?1.09:1,A.ctx.currentTime,.4);}};
A.muffle=on=>{if(A.ctx)A.lp.frequency.setTargetAtTime(on?500:20000,A.ctx.currentTime,.08);};
A.duck=(d,t)=>{if(!A.cur)return;const g=A.cur.g.gain,n=A.ctx.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(1-d,n,.03);g.setTargetAtTime(1,n+t,.25);};
A.unlock=()=>{if(A.ctx&&A.ctx.state==='suspended')A.ctx.resume();};
root.AUD=A;
})(window);
