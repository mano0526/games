// 音。曲は 2枚（a 土台・b 旋律）を 同じ時計で 重ね、小節の 頭で つなぎかえる。
import{G}from'./core.js';import SONG from'./songs.json';import FX from'./fx.json';
let ac=null,out,bg,sg,vg,an,fx=null,t0=0,PAD=.5;const buf={},get=new Map;export const S={cur:null,name:'',amb:null,ready:0,duck:1,mq:1};
export async function unlock(){if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A({latencyHint:'interactive'});const cp=ac.createDynamicsCompressor();cp.threshold.value=-9;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.16;cp.connect(ac.destination);out=ac.createGain();out.connect(cp);bg=ac.createGain();sg=ac.createGain();vg=ac.createGain();for(const g of[bg,sg,vg])g.connect(out);vol();S.ready=1;loadFx();if(S.want){const w=S.want;S.want=null;play(...w)}if(S.wamb){const a=S.wamb;S.wamb=null;amb(a)}}
const gv=()=>(+localStorage.getItem('gm_vol')||(localStorage.getItem('gm_vol')==='0'?0:1));
export function vol(){if(!ac)return;out.gain.value=gv();bg.gain.setTargetAtTime(G.set.bgm**1.5*1.05*S.duck*S.mq,ac.currentTime,.08);sg.gain.value=G.set.sfx**1.5*1.15;vg.gain.value=G.set.voi**1.5*1.1}
export function duck(v=1){if(S.duck===v)return;S.duck=v;vol()}
const load=u=>{if(!get.has(u))get.set(u,fetch('uranone/s/'+u+'.mp3'+(SONG[u.slice(0,-2)]?.v?'?v='+SONG[u.slice(0,-2)].v:'')).then(r=>{if(!r.ok)throw Error(u);return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>(buf[u]=b)).catch(e=>{get.delete(u);console.warn('音が 読めない',u);return null}));return get.get(u)};
export const pre=(...n)=>{if(!ac)return;for(const k of n)if(SONG[k])for(const s of SONG[k].stems)load(k+'_'+s)};
async function loadFx(){const b=await load('fx');if(!b)return;const d=b.getChannelData(0);let i=0;while(i<b.sampleRate*.4&&Math.abs(d[i])<.25)i++;t0=i/b.sampleRate;fx=b}
export const now=()=>ac?ac.currentTime:performance.now()/1000;
// 曲：n 名前、o.fade 秒、o.b 旋律の 大きさ、o.sync 前の 曲の 小節に そろえる
export async function play(n,o={}){if(!ac){S.want=[n,o];S.name=n;return}if(n===S.name&&S.cur&&S.cur.n===n&&!o.re){stem(o.b??1,.6);return}S.name=n;const old=S.cur;if(!n){S.cur=null;if(old)stop(old,o.fade??.8);return}
  const M=SONG[n],tk=S.tk=(S.tk||0)+1;const bs=await Promise.all(M.stems.map(s=>load(n+'_'+s)));if(tk!==S.tk||!bs[0])return;const U=S.use=[n,...(S.use||[]).filter(q=>q!==n)];while(U.length>8){const q=U.pop();for(const s of SONG[q].stems){delete buf[q+'_'+s];get.delete(q+'_'+s)}}
  let at=ac.currentTime+.06;const f=o.fade??.7;if(old&&o.sync!==0&&old.M.loop){const bt=60/old.M.bpm*(o.sync||old.M.bpb),p=(at-old.t)%bt;at+=bt-p;if(at-ac.currentTime>1.6)at-=Math.floor((at-ac.currentTime-.1)/(60/old.M.bpm))*(60/old.M.bpm)}
  if(old)stop(old,f,at-ac.currentTime);const c={n,M,t:at,g:ac.createGain(),st:[],v:o.v??1};if(o.lp){c.lp=ac.createBiquadFilter();c.lp.type='lowpass';c.lp.frequency.value=o.lp;c.g.connect(c.lp);c.lp.connect(bg)}else c.g.connect(bg);c.g.gain.setValueAtTime(o.in?0.0001:c.v,at);if(o.in)c.g.gain.linearRampToValueAtTime(c.v,at+o.in);
  bs.forEach((b,i)=>{if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;if(M.loop){s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+M.len;s.start(at,PAD)}else s.start(at);g.gain.value=i?(o.b??1):1;s.connect(g);g.connect(c.g);c.st.push([s,g])});c.sv=o.b??1;S.cur=c;if(!M.loop)c.st[0][0].onended=()=>{if(S.cur===c){S.cur=null;S.name='';c.end&&c.end();if(o.then)play(o.then,o.to||{sync:0,in:.4})}}}
function stop(c,f=.7,d=0){const t=ac.currentTime+Math.max(0,d);c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.v,t);c.g.gain.linearRampToValueAtTime(0.0001,t+f);for(const[s]of c.st){s.onended=null;try{s.stop(t+f+.05)}catch{}}setTimeout(()=>c.g.disconnect(),(d+f+.4)*1000)}
export function stem(v,f=1){const c=S.cur;if(c)c.sv=v;if(c&&c.st[1])c.st[1][1].gain.setTargetAtTime(v,ac.currentTime,f/3)}
// 遠くで 鳴る 曲：大きさと こもり（play で lp を 渡した 曲だけ）
export function lv(v,hz,f=.5){const c=S.cur;if(!c||!ac)return;c.v=v;c.g.gain.setTargetAtTime(v,ac.currentTime,f/3);if(c.lp)c.lp.frequency.setTargetAtTime(hz,ac.currentTime,f/3)}
export function bend(r,f=.8){const c=S.cur;if(c)for(const[s]of c.st)s.playbackRate.setTargetAtTime(r,ac.currentTime,f/3)} // 倒れる時など
// 拍：いま 何拍目か（小数）。音が 出ていない時は 時計だけで 進む
// 曲の ない 場面の 拍あそび：自分の 時計で 進む（vt）
export function clock(bpm){S.vt=bpm?{bpm,g:G.t,t:null}:null;if(bpm)S.vt.t=raw()}
const raw=tm=>{const lat=ac?(ac.outputLatency||ac.baseLatency||0):0;return(ac?ac.currentTime:performance.now()/1000)-lat-(G.set.off||0)/1000-(tm?Math.max(0,(performance.now()-tm)/1000):0)};
export function beat(tm){if(S.vt)return(G.man?G.t-S.vt.g+1e-6:raw(tm)-S.vt.t)*S.vt.bpm/60;if(G.man){const n=S.name;return(G.t+1e-6)*(SONG[n]?.bpm||120)/60}const lat=ac?(ac.outputLatency||ac.baseLatency||0):0,c=S.cur;const t=(ac?ac.currentTime:performance.now()/1000)-lat-(G.set.off||0)/1000-(tm?Math.max(0,(performance.now()-tm)/1000):0);const bpm=c?c.M.bpm:S.name&&SONG[S.name]?SONG[S.name].bpm:120;return(t-(c?c.t:0))*bpm/60}
export const bpm=()=>{if(S.vt)return S.vt.bpm;const n=S.cur?.n||S.name;return SONG[n]?.bpm||120};export const spb=()=>60/bpm();
export function amb(n){if(!ac){S.wamb=n;return}if(S.amb&&S.amb.n===n)return;if(S.amb){stop(S.amb,1.2);S.amb=null}if(!n)return;const a=S.amb={n,v:.9,st:[],g:ac.createGain()};a.g.connect(sg);a.g.gain.value=0.0001;load(n+'_a').then(b=>{if(!b||S.amb!==a)return;const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+SONG[n].len;s.connect(a.g);s.start(0,PAD);a.st.push([s]);a.g.gain.setValueAtTime(.0001,ac.currentTime);a.g.gain.linearRampToValueAtTime(a.v,ac.currentTime+1.5)})}
// いまの 曲の 決まり（sound/matome.py が songs.json に 書いた物）：小節の 拍数・はね・和音・調
const now_=()=>S.vt?{}:SONG[S.cur?.n||S.name]||{};export const meter=()=>now_().bpb||4,swing=()=>now_().sw||.5;
export const harm=b=>{const h=now_().h;if(!h)return[0,4,7];const c=h.charCodeAt(((Math.floor(b+.02)%h.length)+h.length)%h.length)-97,r=c>>1;return[r,(r+(c&1?3:4))%12,(r+7)%12]};
const SCL={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],fry:[0,1,4,5,7,8,10]};
export const deg=k=>{const q=now_(),L=SCL[q.md]||SCL.maj;let o=q.ky||0;if(o>6)o-=12;return 60+o+L[(k-1)%7]+12*Math.floor((k-1)/7)};
const PK=[[55,9],[60,1],[62,2],[64,3],[65,4],[67,5],[69,6],[71,7],[72,8]];// 効果音の ピアノの 高さ
export function pno(m,o={}){S.log&&S.log.push('♪'+m);let q=PK[0];for(const a of PK)if(Math.abs(a[0]-m)<Math.abs(q[0]-m))q=a;sfx('k'+q[1],{...o,f:1,r:2**((m-q[0])/12)})}
// うたの 音（世界の 中で ピアノが 鳴る 所）：後ろの 曲と 調が ぶつかるので、鳴っている 間だけ 曲を ほとんど 消す
let mt=0;export function mel(k,o={}){sfx('k'+k,o);if(S.mq===1){S.mq=.06;vol()}clearTimeout(mt);mt=setTimeout(()=>{S.mq=1;vol()},o.v<.3?500:1500)}
const lastT={};
export function sfx(n,o={}){S.log&&S.log.push(n);if(!ac||!fx)return;const f=FX[n];if(!f){console.warn('効果音が ない',n);return}const t=ac.currentTime+(o.d||0);if(!o.f&&lastT[n]&&t-lastT[n]<.03)return;lastT[n]=t;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=fx;s.playbackRate.value=(o.r||1)*(o.jit?1+(Math.random()-.5)*o.jit:1);g.gain.value=o.v??1;s.connect(g);let z=g;if(o.pan&&ac.createStereoPanner){z=ac.createStereoPanner();z.pan.value=o.pan;g.connect(z)}z.connect(n.startsWith('v_')?vg:sg);s.start(t,t0+f[0],f[1]+.02);s.onended=()=>z.disconnect()}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
export const running=()=>ac&&ac.state==='running'&&!!fx;
