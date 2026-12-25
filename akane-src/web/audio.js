// 音：効果音・エンジン・曲・無線の声。大きさは LV の表で そろえる
import {clamp,lerp,damp,BASE,rnd} from './core.js';import LINES from './lines.json';
const N=['boom','bigboom','far','gun','gunend','msl','flare','hit','tick','eng','ab','whine','wind','pass','buffet','seek','locked','alarm','stall','empty','reload','ui','ok','back','kill','charge','beam','slow','slowoff','zoom','crash','abon','brake'];
const LV={boom:1,bigboom:1.15,far:0.6,gun:.42,gunend:.38,msl:.8,flare:0.8,hit:.8,tick:0.95,pass:.7,seek:0.32,alarm:0.6,stall:0.55,empty:0.55,reload:0.6,ui:0.45,ok:0.65,back:0.5,kill:0.85,charge:.7,beam:.9,slow:.8,slowoff:0.7,zoom:0.5,crash:1,abon:.95,brake:.8};
const NAME={Y:'管制ヤシロ',K:'カガリ（ヤタ2）',S:'シオン（ヤタ3）',Z:'ゼーガ（敵隊長）',T:'輸送機タカ',D:'要塞ダイダラ',W:'機体'};
// 声の大きさを そろえる（無音を のぞいた 平均の大きさを 0.17 に）
function norm(b){const d=b.getChannelData(0),L=[];for(let i=0;i+1024<d.length;i+=1024){let e=0;for(let j=0;j<1024;j+=4)e+=d[i+j]**2;L.push(e/256)}const m=Math.max(...L,1e-9),q=L.filter(x=>x>m*.02);return clamp(.17/Math.sqrt(q.reduce((a,x)=>a+x,0)/q.length),.5,2.6)}
export const A={vol:{all:.8,bgm:.6,se:.9,vo:1},b:{},vb:{},q:[],ready:false,
 async boot(){if(this.c)return;const c=this.c=new (window.AudioContext||window.webkitAudioContext)();this.m=c.createGain();const k=c.createDynamicsCompressor();k.threshold.value=-9;k.ratio.value=9;k.attack.value=.002;k.release.value=.16;this.m.connect(k).connect(c.destination);const g=()=>{const x=c.createGain();x.connect(this.m);return x};this.gs=g();this.gm=g();this.gv=g();this.lpS=c.createBiquadFilter();this.lpS.type='lowpass';this.lpS.frequency.value=20000;this.lpS.connect(this.gs);this.set();
  await Promise.all(N.map(async n=>{this.b[n]=await this.dec(`snd/${n}.mp3`)}));this.ready=true;this.loops()},
 async dec(u){try{const r=await fetch(BASE+u);if(!r.ok)throw r.status;return await this.c.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn('音',u,String(e));return null}},
 set(){if(!this.c)return;const v=this.vol,f=x=>x*x,ext=clamp(+(localStorage.gm_vol??1)||0);this.m.gain.value=f(v.all)*1.5*ext;this.gs.gain.value=f(v.se);this.gm.gain.value=f(v.bgm)*(this.duck?.55:1);this.gv.gain.value=f(v.vo)*1.1},
 play(n,g=1,o={}){const b=this.b[n];if(!b||!this.c)return;const s=this.c.createBufferSource();s.buffer=b;s.playbackRate.value=(o.r||1)*(o.nr?1:rnd(.95,1.05));const a=this.c.createGain();a.gain.value=(LV[n]??.5)*g;let d=a;if(o.pan&&this.c.createStereoPanner){const p=this.c.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);a.connect(p);d=p}if(o.lp){const f=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;d.connect(f);d=f}s.connect(a);d.connect(o.ui?this.gs:this.lpS);s.start(this.c.currentTime+(o.d||0));return s},
 // 場所のある音：遠いと こもって おくれて 届く
 at(n,p,cam,g=1){const x=p.x-cam.position.x,y=p.y-cam.position.y,z=p.z-cam.position.z,D=Math.hypot(x,y,z);const e=cam.matrixWorld.elements,pan=(x*e[0]+y*e[1]+z*e[2])/(D+40);const k=1/(1+(D/420)**1.25);if(k*g<.03)return;this.play(n,g*Math.min(1,k*1.25),{pan:pan*.8,lp:lerp(900,18000,clamp(k*1.3)),d:Math.min(.9,D/900)})},
 loop(n){const b=this.b[n];const g=this.c.createGain();g.gain.value=0;g.connect(this.lpS);const s=this.c.createBufferSource();if(b){s.buffer=b;s.loop=true;s.loopStart=.13;s.loopEnd=b.duration>4?4.13:n==='gun'?.53:.63}s.connect(g);s.start();return{g:g.gain,r:s.playbackRate}},
 loops(){this.L={};for(const n of['eng','ab','whine','wind','buffet','gun','locked'])this.L[n]=this.loop(n);this.Lv={}},
 to(n,v,r){const l=this.L?.[n];if(!l)return;const t=this.c.currentTime;l.g.setTargetAtTime(v,t,n==='gun'||n==='locked'?.012:.07);if(r)l.r.setTargetAtTime(r,t,.1)},
 quiet(){if(this.L)for(const n in this.L)this.to(n,0)},
 fly(S,o,rt){if(!this.L)return;const m=S.me,on=m.alive&&!o.pause,v=clamp((m.sp-60)/520),in_=o.mode===1;const ab=clamp((m.ab-.35)/.65),bk=m.i.t<-.2&&!m.hg?1:0;
  this.to('eng',on?(.34+.2*v)*(bk?.5:1)+.1*ab:0,(.72+.5*v+.22*ab)*(bk?.78:1));this.to('ab',on?ab*.8:0,.9+.2*ab);this.to('whine',on?(.028+.05*v)*(in_?1.6:1):0,.62+.62*v+.14*ab-.2*bk);this.to('wind',on?.05+.62*v**1.5+(m.hg?.12:0):0,.75+.6*v);this.to('buffet',on?(m.hg?.55:0)+(m.stall?.6:0)+bk*.42+clamp((m.sp-470)/180)*.25:0,.8+.4*v);this.to('gun',on&&o.gun?LV.gun:0);if(this.pg&&!(on&&o.gun))this.play('gunend',.8);this.pg=on&&o.gun;this.to('locked',on&&S.lock.on&&!S.over?.055:0);
  this.lpS.frequency.setTargetAtTime(S.sp?900:in_?5200:20000,this.c.currentTime,.06);
  if(!on||S.over)return;const L=S.lock;if(L.k>0&&!L.on){this.sk=(this.sk||0)-rt;if(this.sk<0){this.sk=lerp(.34,.10,L.k);this.play('seek',1,{nr:1,r:1+L.k*.12})}}
  if(S.nmiss){this.al=(this.al||0)-rt;if(this.al<0){this.al=lerp(.27,.85,clamp((S.mD-300)/2300));this.play('alarm',1,{nr:1})}}else this.al=0;if(m.stall){this.st=(this.st||0)-rt;if(this.st<0){this.st=.3;this.play('stall',1,{nr:1})}}},
 async song(n,o={}){if(!this.c)return;if(this.sn===n)return;this.sn=n;const old=this.cur;if(old){old.g.gain.setTargetAtTime(0,this.c.currentTime,o.fast?.08:.5);setTimeout(()=>{try{old.s.stop()}catch{}},2500)}this.cur=null;if(!n)return;const b=this.b['m_'+n]??=await this.dec(`snd/${n}.mp3`);if(this.sn!==n||!b)return;const s=this.c.createBufferSource(),g=this.c.createGain();s.buffer=b;if(!o.once){s.loop=true;s.loopStart=.2;s.loopEnd=.2+Math.round((b.duration-.65)*1000)/1000;const ln={title:72,s1:68.5714286,s2:60.9523810,s3:51.8918919,s4:50.5263158,s5:80}[n];if(ln)s.loopEnd=.2+ln}g.gain.value=1;s.connect(g).connect(this.gm);s.start(0,o.once?0:.2);this.cur={s,g}},
 // 無線：順番に 話す。急ぎ(pr)は 割りこむ
 async pre(ids){if(!this.c)return;await Promise.all(ids.filter(i=>LINES[i]&&!this.vb[i]).map(async i=>{this.vb[i]=await this.dec(`snd/v/${i}.mp3`)}))},
 say(id,o={}){const l=LINES[id];if(!l)return;if(o.pr){this.q.length=0;this.stopV()}if(this.q.length>3&&!o.must)return;if(o.low&&(this.talk>0||this.q.length))return;this.q.push({id,...o,t:0})},
 stopV(){try{this.vs?.stop()}catch{}this.vs=null;this.talk=0},
 stepV(rt,hud){if(this.talk>0){this.talk-=rt;if(this.talk>0)return;if(this.duck){this.duck=false;this.c&&this.gm.gain.setTargetAtTime(this.vol.bgm**2,this.c.currentTime,.3)}}
  const o=this.q.shift();if(!o)return;const l=LINES[o.id],b=this.vb[o.id];const len=b?b.duration+.12:Math.max(1.6,l[1].length*.13);this.talk=len+.18;if(l[0]!=='W')hud.cap={w:l[0],n:NAME[l[0]],s:l[1],l:len+.7,t:0};if(this.c){if(!b)this.pre([o.id]);else{const s=this.c.createBufferSource();s.buffer=b;const vg=this.c.createGain();vg.gain.value=b.nm??=norm(b);s.connect(vg).connect(this.gv);s.start();this.vs=s}this.duck=true;this.gm.gain.setTargetAtTime(this.vol.bgm**2*.5,this.c.currentTime,.12)}},
 clearV(){this.q.length=0;this.stopV()}
};
export {LINES,NAME};
