// 音：ぜんぶその場で作る。大事な音（見切りの合図・当たり）を大きく、まわりの音は控えめに
import {U} from './gfx.js';
let A=null,kg=1,cue=0,out,cb,mas,nb,rev,amb={},mus={},pan;const now=()=>A.currentTime;
export const Snd={vol:.8,mute:0,
 init(){if(A){A.state==='suspended'&&A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  mas=A.createGain();const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.002;c.release.value=.16;mas.connect(c).connect(A.destination);out=A.createGain();out.connect(mas);cb=A.createGain();cb.connect(mas);
  nb=A.createBuffer(1,A.sampleRate*3,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // 山あいの響き
  const n=A.sampleRate*2.4,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const e=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=((Math.random()*2-1)-l)*(.55-.45*t);e[i]=l*Math.pow(1-t,3.2)*(i<900?i/900:1)}}rev=A.createConvolver();rev.buffer=b;const rg=A.createGain();rg.gain.value=.55;rev.connect(rg).connect(mas);
  // 雨・風
  const lp=(type,f,q,g)=>{const s=A.createBufferSource();s.buffer=nb;s.loop=true;s.loopStart=Math.random();const F=A.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const G=A.createGain();G.gain.value=0;s.connect(F).connect(G).connect(mas);s.start();return{f:F,g:G,b:g}};
  amb.r1=lp('highpass',2600,.3,.042);amb.r2=lp('bandpass',620,.5,.062);amb.w=lp('bandpass',260,1.1,.14);amb.w2=lp('bandpass',900,3,.02);this.setVol();this.amb(1)},
 setVol(v){if(v!==undefined)this.vol=v;if(A)mas.gain.setTargetAtTime(this.mute?0:this.vol*1.15,now(),.03)},
 amb(r){if(U.uSnow.value>.4)r=0;this.rain=r; // 雪の時は 雨の音を出さない
  if(!A)return;const t=now();amb.r1.g.gain.setTargetAtTime(amb.r1.b*r,t,.8);amb.r2.g.gain.setTargetAtTime(amb.r2.b*r,t,.8)},
 tick(dt,o){if(!A||A.state!=='running')return;const t=now();this.tt=(this.tt||0)+dt;const g=.55+.45*Math.sin(this.tt*.31)*Math.sin(this.tt*.17+1);amb.w.g.gain.setTargetAtTime(amb.w.b*(.35+g),t,.5);amb.w.f.frequency.setTargetAtTime(200+230*g,t,.6);amb.w2.g.gain.setTargetAtTime(amb.w2.b*g*g,t,.6);this.duck=Math.max(0,(this.duck||0)-dt*2);
  this.mh=(this.mh||0)+((o.h||0)-(this.mh||0))*Math.min(1,dt*1.2);if(this.rain>.3&&Math.random()<dt*2.2)this.drip();this.music(o)},
 n(f0,f1,d,g,o={}){if(!A)return;g*=kg;const t=now()+(o.at||0),s=A.createBufferSource();s.buffer=nb;const F=A.createBiquadFilter();F.type=o.type||'bandpass';F.Q.value=o.q??1;F.frequency.setValueAtTime(f0,t);F.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);const G=A.createGain();const a=o.a??.002;G.gain.setValueAtTime(0.0001,t);G.gain.linearRampToValueAtTime(g,t+a);G.gain.exponentialRampToValueAtTime(.0001,t+a+d);s.connect(F).connect(G);this.dst(G,o);s.start(t,Math.random()*2);s.stop(t+d+a+.05)},
 o(f0,f1,d,g,o={}){if(!A)return;g*=kg;const t=now()+(o.at||0),s=A.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+(o.sw||d));const G=A.createGain();const a=o.a??.002;G.gain.setValueAtTime(.0001,t);G.gain.linearRampToValueAtTime(g,t+a);G.gain.exponentialRampToValueAtTime(.0001,t+a+d);s.connect(G);this.dst(G,o);s.start(t);s.stop(t+d+a+.05)},
 dst(G,o){let x=G;if(o.pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=Math.max(-.85,Math.min(.85,o.pan));G.connect(p);x=p}x.connect(cue?cb:out);if(o.rv){const r=A.createGain();r.gain.value=o.rv;x.connect(r).connect(rev)}},
 swing(k=1,p=0){this.n(700*k+300,3600*k,.10,.20,{q:1.4,a:.03,pan:p,rv:.1});this.n(2600,900,.14,.10,{q:.8,a:.05,pan:p})},
 iai(){this.n(900,7000,.09,.42,{q:1.1,a:.012,rv:.5});this.n(5200,1100,.42,.18,{q:.7,a:.05,rv:.7});this.o(2900,3100,.55,.05,{rv:.8});this.o(4370,4400,.42,.03,{rv:.8})},
 hit(k=1,p=0){this.n(1500,260,.12,.55*k,{q:.6,pan:p});this.n(4200,900,.07,.40*k,{q:.8,pan:p});this.o(170,48,.16,.62*k,{pan:p});this.n(420,140,.22,.24*k,{q:.9,pan:p,a:.01,rv:.15})},
 clang(k=1,p=0){for(const [f,g,d] of[[2380,.17,.7],[3170,.12,.55],[4630,.08,.4],[6020,.05,.3],[1290,.09,.35]])this.o(f*(1+Math.random()*.02),f*.995,d,g*k,{type:'triangle',pan:p,rv:.55,a:.0008});this.n(6000,2500,.05,.45*k,{q:.4,pan:p});this.o(230,90,.08,.3*k,{pan:p})},
 valley(){this.n(900,180,1.3,.20,{q:.6,a:.05,rv:.6});this.taiko(.9,.05);this.o(196,98,1.1,.10,{a:.02,rv:.8})},
 jizo(){[523,659,784,1047].forEach((f,i)=>this.o(f,f,1.8,.07,{at:i*.13,rv:.95,type:'sine',a:.01}));this.o(1568,1560,2.4,.04,{rv:.95,at:.5})},
 notice(p=0){this.o(740,1180,.12,.13,{type:'triangle',pan:p,rv:.3})},
 quiet(){[1568,2093,2637,3136].forEach((f,i)=>this.o(f,f*.5,1.9,.045,{at:i*.05,rv:.95,a:.02}));this.n(3200,200,.9,.16,{q:.6,a:.03,rv:.7})},
 breeze(){this.n(500,1100,1.3,.10,{q:1.1,a:.5,rv:.3})},
 wind(){this.n(300,900,2.6,.30,{q:.8,a:.9,rv:.4});this.n(1400,500,3.0,.12,{q:1.4,a:1.1,rv:.4})},
 broke(p=0){this.clang(.8,p);this.taiko(1.1,.02);this.o(140,38,.5,.5,{pan:p,rv:.4});this.n(2600,240,.34,.34,{q:.5,pan:p,rv:.4})},
 waza(k){this.n(300,1600,.40,.26,{q:.8,a:.06,rv:.4});this.o(k==='getsu'?196:k==='ama'?262:147,k==='getsu'?392:k==='ama'?523:294,.45,.16,{type:'triangle',rv:.7});this.taiko(.8)},
 block(p=0){this.clang(.42,p);this.n(800,300,.08,.3,{pan:p})},
 glint(red,p=0){if(red){this.o(196,185,.55,.20,{type:'sawtooth',pan:p,rv:.4});this.o(98,92,.6,.28,{type:'triangle',pan:p});this.o(1244,1230,.3,.09,{type:'triangle',pan:p,rv:.5});return}this.o(3520,3560,.34,.13,{pan:p,rv:.5,a:.001});this.o(5274,5290,.24,.07,{pan:p,rv:.5,a:.001})},
 bow(p=0){this.o(210,95,.16,.34,{type:'triangle',pan:p,rv:.3});this.n(1800,5200,.22,.20,{q:1.6,a:.01,pan:p});this.n(900,300,.05,.4,{pan:p})},
 pluck(f,g,at=0){this.o(f*1.012,f,.34,g,{type:'sawtooth',at,a:.0015,rv:.18});this.o(f*2,f*2,.12,g*.5,{type:'square',at,a:.001});this.n(2600,900,.035,g*2.2,{q:.9,at})}, // 三味線
 bell(f,g,at=0){this.o(f,f,2.6,g,{at,a:.003,rv:.9});this.o(f*2.76,f*2.75,1.5,g*.35,{at,a:.002,rv:.9})},
 low(f,d,g,at=0){this.o(f,f*.995,d,g,{type:'triangle',at,a:d*.3,rv:.4});this.o(f*1.5,f*1.495,d,g*.4,{type:'sine',at,a:d*.4,rv:.5})},
 music2(o){const k=o.nt,D=[0, // 音階（Hz）
   [220,233.1,293.7,329.6,349.2,440,466.2,587.3],[246.9,293.7,329.6,370,440,493.9,587.3,659.3],[146.8,155.6,196,220,233.1,293.7,311.1,392]][k];mus.m=o.mode;const t=now(),H=this.mh||0;if(!mus.nx||mus.nx<t-.5)mus.nx=t+.1;while(mus.nx<t+.12){const at=Math.max(0,mus.nx-t),i=mus.i=((mus.i??-1)+1),B=o.mode==='boss',q=i%16,bar=(i>>4)%4;
   if(o.mode==='fight'||B){
    if(k===1){const P=B?'O..o..O.o..O..o.':'O.....o...O...o.',c=P[q];if(c==='O')this.taiko(.40,at);else if(c==='o')this.taiko(.18,at,1);const a=[0,2,4,2,5,4,2,1];if(q%2===0)this.koto(D[(a[(q>>1)%8]+bar*(bar&1))%8]*(q===8?.5:1),.075,at);if(H>.45&&q%4===3)this.koto(D[(i*3)%8]*2,.030,at);if((B||H>.6)&&q===0&&bar%2===0)this.flute([440,349.2,466.2,329.6][(i>>5)%4],1.9,.042,at);if(q===0)this.low([110,116.5,73.4,82.4][bar],2.2,.05,at);mus.nx+=B?.150:.170}
    else if(k===2){const P=B?'O...O.o.O...o.oo':'O.......O.....o.',c=P[q];if(c==='O')this.taiko(.52,at);else if(c==='o')this.taiko(.22,at,1);if(q===0)this.low([61.7,73.4,82.4,61.7][bar],2.6,.10,at);if(q%4===0)this.bell(D[[4,6,3,5][(q>>2)]]*2,.030,at);if(H>.4&&q%2)this.koto(D[(i*5+bar)%8],.034,at);if(q===4&&bar%2===(B?0:1))this.flute([493.9,587.3,440,370][(i>>5)%4],2.2,.046,at);mus.nx+=B?.158:.182}
    else{const P=B?'Oo.oO.ooOo.oOoOo':(bar===3?'O.o.O.o.O.O.oooo':'O.oOo.O.O.oOo.o.'),c=P[q];if(c==='O')this.taiko(.52,at);else if(c==='o')this.taiko(.24,at,1);const a=[0,0,3,0,4,3,1,0,0,0,5,4,3,4,1,0];if(q%2===0||H>.35)this.pluck(D[(a[q]+(bar===2?1:0))%8],q%4===0?.050:.032,at);if(H>.55&&q%8===6)this.pluck(D[(i*3)%8]*2,.030,at);if((B||H>.6)&&q===0&&bar%2===0)this.flute([587.3,622.2,440,466.2][(i>>5)%4],1.5,.050,at);if(q===0)this.low([73.4,73.4,77.8,58.3][bar],1.9,.09,at);mus.nx+=B?.126:.136}}
   else if(o.mode==='calm'){const r=Math.random();if(k===1){if(i%2===0&&r<.55)this.koto(D[Math.random()*8|0]*(r<.2?1:2),.045,at);if(i%16===6)this.flute(D[[2,4,3,1][(i>>4)%4]],3.2,.034,at);mus.nx+=.66}else if(k===2){if(i%3===0&&r<.6)this.bell(D[Math.random()*8|0]*2,.032,at);if(i%12===0)this.low([61.7,73.4][(i/12|0)%2],5,.05,at);if(i%18===9)this.flute(D[[4,3,5][(i/18|0)%3]],3.4,.030,at);mus.nx+=.70}else{if(i%8===0)this.low([73.4,77.8][(i>>3)%2],3.8,.075,at);if(i%8===0)this.taiko(.24,at);if(i%8===3)this.taiko(.12,at,1);if(r<.22)this.pluck(D[Math.random()*5|0],.026,at);mus.nx+=.52}}else mus.nx+=.4}},
 fire(p=0){this.n(300,1500,.55,.42,{q:.5,a:.05,pan:p,rv:.3});this.n(2400,500,.7,.16,{q:.6,a:.08,pan:p});this.o(90,45,.4,.30,{pan:p})},
 burn(){this.n(1800,700,.16,.24,{q:.7,a:.01});this.n(4200,2000,.10,.12,{q:.8})},
 van(p=0,b=0){this.n(b?400:2600,b?2600:300,.30,.22,{q:.8,a:.02,rv:.5});this.o(b?620:240,b?900:120,.16,.10,{type:'triangle',rv:.6})},
 // 竹：斬った時の 高く うつろな音、倒れた時の ざわめきと 打つ音
 bam(p){this.n(2600,900,.05,.30,{q:1.2,pan:p});this.o(620,540,.10,.20,{type:'triangle',rv:.3,pan:p});this.o(1130,980,.06,.12,{type:'triangle',pan:p})},
 bamF(p){this.n(3200,1500,.42,.16,{q:.7,a:.06,rv:.3,pan:p});this.o(240,170,.13,.24,{type:'triangle',rv:.4,pan:p});this.o(330,300,.08,.12,{type:'triangle',at:.09,rv:.3,pan:p})},
 sheath(){this.n(2400,5200,.16,.10,{q:2,a:.05});this.o(2100,2050,.10,.09,{type:'triangle',at:.17,rv:.4});this.n(3800,1800,.03,.26,{at:.17,rv:.3})},
 draw(){this.n(3000,7200,.16,.12,{q:2.5,a:.03,rv:.4});this.o(3300,3500,.4,.03,{rv:.6})},
 ready(){this.o(1760,1760,.5,.06,{rv:.7});this.o(2637,2637,.4,.04,{rv:.7})},
 step(k=1,p=0,far=1){if(U.uSnow.value>.4){this.n(2300,1100,.10,.09*k*far,{q:1.4,pan:p,a:.012});this.n(5200,3000,.06,.04*k*far,{q:1.6,pan:p,at:.03});this.o(88,50,.06,.10*k*far,{pan:p});return}const w=(this.rain||0)>.2;this.n(w?1300:900,w?500:350,.06,.10*k*far,{q:.8,pan:p,a:.004});if(w)this.n(3600,5200,.07,.035*k*far,{q:1.2,pan:p,at:.018});this.o(95,52,.06,.14*k*far,{pan:p})},
 fall(p=0){this.o(92,38,.26,.55,{pan:p,rv:.2});this.n(500,140,.24,.32,{q:.6,pan:p});this.n(2200,700,.30,.12,{at:.02,pan:p})},
 hurt(k=1){this.o(130,42,.24,.7*k);this.n(900,180,.16,.5*k,{q:.6});this.n(3000,500,.08,.26*k)},
 dodge(){this.n(480,1500,.16,.16,{q:.8,a:.04});this.n(1500,500,.15,.08,{at:.1})},
 heal(){[587,784,1175].forEach((f,i)=>this.o(f,f,.9,.07,{at:i*.09,rv:.8,type:'triangle'}));this.n(400,900,.6,.06,{a:.25})},
 light(p=0){this.n(260,900,.35,.22,{q:.7,a:.03,pan:p,rv:.3});this.o(1568,1568,1.1,.05,{pan:p,rv:.9,at:.05});this.o(2093,2093,.9,.03,{pan:p,rv:.9,at:.12})},
 taiko(k=1,at=0,h=0){this.o(h?170:104,h?92:46,h?.22:.55,.72*k,{at,rv:.35,sw:.14});this.n(h?1400:520,h?500:120,.06,.32*k,{at,q:.5,rv:.2})},
 koto(f,g=.12,at=0){this.o(f,f*.998,1.5,g,{type:'triangle',at,rv:.7,a:.0015});this.o(f*2.005,f*2,.7,g*.42,{at,rv:.5});this.o(f*3.01,f*3,.28,g*.25,{at});this.n(2600,1500,.018,g*.8,{at,q:.8})},
 flute(f,d,g,at=0){if(!A)return;const t=now()+at,s=A.createOscillator(),v=A.createOscillator(),vg=A.createGain(),G=A.createGain();s.type='sine';s.frequency.setValueAtTime(f*.955,t);s.frequency.exponentialRampToValueAtTime(f,t+.16);v.frequency.value=5.1;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.011,t+d*.7);v.connect(vg).connect(s.frequency);G.gain.setValueAtTime(.0001,t);G.gain.linearRampToValueAtTime(g,t+.14);G.gain.setValueAtTime(g,t+d*.6);G.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(G);this.dst(G,{rv:.9});s.start(t);v.start(t);s.stop(t+d+.05);v.stop(t+d+.05);this.n(f*2,f*2,d*.8,g*.35,{q:9,a:.12,at,rv:.5})},
 drip(){this.o(900+Math.random()*1400,1900+Math.random()*900,.05,.012+Math.random()*.018,{pan:Math.random()*1.6-.8,rv:.35})},
 ui(k){if(k===1){this.koto(880,.10);this.taiko(.35,0,1)}else if(k===2)this.koto(440,.07);else this.koto(660,.05)},
 dead(){this.taiko(1,0);this.taiko(.6,.5);this.flute(293.7,2.4,.09,.25)},
 clear(){[0,.16,.32].forEach((t,i)=>this.taiko(.5+.25*i,t,i<2));[587,698,880,1175].forEach((f,i)=>this.koto(f,.13,.34+i*.085))},
 win(){[0,.4,.6,.8,.9,1.0,1.1,1.6].forEach((t,i)=>this.taiko(i===7?1.1:.45+.07*i,t,i<7&&i%2));[293.7,349.2,440,587.3,698.5,880,1174.7].forEach((f,i)=>this.koto(f,.15,1.6+i*.09));this.flute(587.3,2.6,.10,2.4);this.flute(698.5,1.3,.10,5.0);this.flute(880,3.4,.11,6.3)},
 count(){this.taiko(.4,0,1)},
 // 曲：都節の音階。歩いている間は琴をぽつり、戦いは太鼓、頭は笛が重なる
 // 巻ごとの曲：0雨 1月夜 2雪 3炎。音階・速さ・主役の楽器を変え、戦いの激しさ(mh)で 層をふやす
 music(o){if(o.nt)return this.music2(o);const S=[293.66,311.13,392,440,466.16,587.33,622.25,784,880];mus.m=o.mode;mus.t=(mus.t===undefined?0:mus.t);const t=now();if(!mus.nx||mus.nx<t-.5)mus.nx=t+.1;while(mus.nx<t+.12){const at=Math.max(0,mus.nx-t),i=mus.i=((mus.i??-1)+1);if(o.mode==='fight'||o.mode==='boss'){const B=o.mode==='boss',q=i%16,bar=(i>>4)%4;const P=B?'O..oO.o.O..oOoOo':(bar===3?'O..o..O.O.o.oooo':'O..o..o.O..o.o..');const c=P[q];if(c==='O')this.taiko(.50,at);else if(c==='o')this.taiko(.20,at,1);if(q===0||(q===10&&bar%2))this.koto([146.8,155.6,146.8,196][bar],.10,at);if(B&&q%4===2)this.koto(S[(i*5+bar*3)%6],.045,at);if((B||bar===0)&&q===0&&(i>>4)%2===0)this.flute([440,466.2,392,587.3][(i>>5)%4],B?1.7:1.2,.045,at);mus.nx+=B?.142:.156}
   else if(o.mode==='calm'){if(i%2===0&&Math.random()<.52)this.koto(S[Math.random()*S.length|0]*(Math.random()<.4?.5:1),.055+.03*Math.random(),at);if(i%14===9)this.flute(S[[3,5,2,4][(i/14|0)%4]],2.6,.035,at);mus.nx+=.62}else{mus.nx+=.4}}}
};
// 音の優先度：1 合図（光る・気づき）＞ 2 手応え（当たり・弾き・受け）＞ 3 まわりの音・曲。大きさは himori-src/test/snd2.js で測って決めた
const LV={glint:2.1,notice:3.2,hit:2.1,block:1.5,iai:1.35,swing:1.3,burn:2,bow:2.2,bam:1.6,step:1.25,koto:.85};
for(const k in LV){const f=Snd[k],v=LV[k],c=k==='glint'||k==='notice';Snd[k]=function(...a){const p=kg,q=cue;kg*=v;if(c){cue=1;this.dip(.38,.34)}f.apply(this,a);kg=p;cue=q}}
// 合図の間だけ ほかの音を引っこめる。当たった瞬間は すぐもどす
Snd.dip=function(g,d){if(!A)return;const t=now(),x=out.gain;x.cancelScheduledValues(t);x.setTargetAtTime(g,t,.012);x.setTargetAtTime(1,t+d,.09)};
for(const k of['hit','clang','iai','block','broke']){const f=Snd[k];Snd[k]=function(...a){if(A){const x=out.gain,t=now();x.cancelScheduledValues(t);x.setTargetAtTime(1,t,.004)}return f.apply(this,a)}}
