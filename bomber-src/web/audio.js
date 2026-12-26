// 音。曲と 効果音は 作っておいた ファイル（bomber/s/）。まだ 読めていない時は 鳴らさない
const NetDB=globalThis.NetDB;let ac=null,out,bus,mus,lim,B={},IX={},want=null,cur=null,ready=false;const last={};
export const AU={bgm:+(localStorage.getItem('bb_bgm')??.7),se:+(localStorage.getItem('bb_se')??1),vo:+(localStorage.getItem('bb_vo')??1)};
const vol=()=>{try{return NetDB.vol.get()}catch(e){return 1}};
export function wake(){if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();lim=ac.createDynamicsCompressor();lim.threshold.value=-8;lim.knee.value=6;lim.ratio.value=8;lim.attack.value=.002;lim.release.value=.16;out=ac.createGain();out.connect(lim);lim.connect(ac.destination);bus=ac.createGain();bus.connect(out);mus=ac.createGain();mus.connect(out);mix();load();if(want)music(want)}
export function mix(){if(!ac)return;out.gain.value=vol();bus.gain.value=AU.se;mus.gain.setTargetAtTime(AU.bgm*.55,ac.currentTime,.05);for(const k of['bgm','se','vo'])try{localStorage.setItem('bb_'+k,AU[k])}catch(e){}}
async function buf(u){const r=await fetch('bomber/s/'+u);if(!r.ok)throw 0;return ac.decodeAudioData(await r.arrayBuffer())}
async function load(){try{IX=await(await fetch('bomber/s/fx.json')).json();B.fx=await buf('fx.mp3');ready=true}catch(e){}}
// 測って そろえた 倍率（曲より 手ごたえの音を 前に）
const GN={boom1:1.9,boom2:2.0,boom3:2.1,kick:1.9,place:1.7,punch:1.8,lift:1.6,press:1.7,land:1.7,throw:1.25,no:3,ui:1.3,brk:1.15,itemx:.8,rwin:.85,fan:.85,vo_s0:1.8,vo_s1:1.4,vo_s2:2.1,vo_s4:1.7,vo_s6:1.6,vo_w5:1.5},MG={b4:.77};
// n 名前, o {v 大きさ, x 左右 −1〜1, r 高さ, d おくれ, g 最短の 間}
export function sfx(n,o={}){if(!ac||!ready||!AU.se)return;const q=IX[n];if(!q)return;const t=ac.currentTime+(o.d||0);const gp=o.g??.035;if(last[n]&&t-last[n]<gp)return;last[n]=t;const s=ac.createBufferSource();s.buffer=B.fx;s.playbackRate.value=(o.r||1)*(q[3]?1+(Math.random()-.5)*q[3]:1);const g=ac.createGain();g.gain.value=(o.v??1)*(q[2]??1)*(GN[n]||1);s.connect(g);let e=g;if(o.x&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,o.x));g.connect(p);e=p}e.connect(bus);s.start(t,q[0],q[1])}
export function duck(k,s){if(!ac)return;const g=mus.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(AU.bgm*.55*(1-k),t,.02);g.setTargetAtTime(AU.bgm*.55,t+s,.25)}
export async function music(n){want=n;if(!ac)return;if(cur&&cur.n===n)return;if(cur){const c=cur;cur=null;c.g.gain.setTargetAtTime(0,ac.currentTime,.18);setTimeout(()=>{try{c.s.stop()}catch(e){}},900)}if(!n)return;try{if(!B[n])B[n]=await buf('m_'+n+'.mp3');if(want!==n||cur)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=B[n];const L=IX['~'+n];if(L){s.loop=true;s.loopStart=L[0];s.loopEnd=L[1]}else s.loop=true;s.connect(g);g.connect(mus);g.gain.value=MG[n]||1;s.start(0,L?L[0]:0);cur={n,s,g}}catch(e){}}
export function rate(r){if(cur&&ac)cur.s.playbackRate.setTargetAtTime(r,ac.currentTime,.3)}
export const ac_=()=>ac;
