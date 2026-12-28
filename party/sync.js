// みんなの端末で 同じ 計算をする 芯。オンラインの 間だけ 働く（SY.on）。
//  1刻み＝1/60秒。同じ 種・同じ 操作なら どの端末でも 同じ 試合に なる。送るのは 操作だけ（online.js）。
//  描く時の 乱数・粒・音は ここの 乱数を つかわない（端末ごとに 描く回数が ちがうため）
(function(){'use strict';
const SY=window.SY={on:false,sim:0,t:0,rs:1,n:0,feed:null,save:null,quiet:0};
const M=Math,R0=M.random,O={};for(const k of['sin','cos','tan','atan2','hypot','pow','exp','log','atan','asin','acos'])O[k]=M[k];
// ---- 端末ごとの さいごの桁の ちがいを なくす（四則と 平方根だけ）
const P=M.PI,P2=P/2,I2=2/P,rnd=M.round,sq=M.sqrt,ab=M.abs,fl=M.floor;
const ks=x=>{const z=x*x;return x*(1+z*(-1/6+z*(1/120+z*(-1/5040+z*(1/362880+z*(-1/39916800+z/6227020800))))))},kc=x=>{const z=x*x;return 1+z*(-1/2+z*(1/24+z*(-1/720+z*(1/40320+z*(-1/3628800+z*(1/479001600-z/87178291200))))))};
const q=(x,o)=>{if(!(ab(x)<1e9))return NaN;const n=rnd(x*I2),r=x-n*P2;switch((n+o)&3){case 0:return ks(r);case 1:return kc(r);case 2:return-ks(r);default:return-kc(r)}};
const at=x=>{let k=0;while(x>.12&&k<4){x=x/(1+sq(1+x*x));k++}const z=x*x;return x*(1+z*(-1/3+z*(1/5+z*(-1/7+z*(1/9+z*(-1/11+z/13))))))*(1<<k)};
const LN2=0.6931471805599453;
const dexp=x=>{if(x!==x)return x;if(x>709)return Infinity;if(x<-745)return 0;const n=rnd(x/LN2),r=(x-n*LN2)/8;let s=1,t=1;for(let i=1;i<12;i++){t*=r/i;s+=t}s*=s;s*=s;s*=s;let e=1,b=n<0?.5:2;for(let i=ab(n);i>0;i--)e*=b;return s*e};
const dlog=x=>{if(!(x>0))return x===0?-Infinity:NaN;if(x===Infinity)return x;let n=0;while(x>1.4142135623730951){x/=2;n++}while(x<.7071067811865476){x*=2;n--}const y=(x-1)/(x+1),z=y*y;let s=0;for(let i=23;i>0;i-=2)s=s*z+1/i;return 2*y*s+n*LN2};
const D={sin:x=>q(x,0),cos:x=>q(x,1),tan:x=>q(x,0)/q(x,1),
 atan2:(y,x)=>{if(!x&&!y)return 0;const a=ab(x),b=ab(y);let r=a>=b?at(b/a):P2-at(a/b);if(x<0)r=P-r;return y<0?-r:r},
 hypot:(...v)=>{let s=0;for(const a of v)s+=a*a;return sq(s)},exp:dexp,log:dlog,atan:x=>D.atan2(x,1),asin:x=>D.atan2(x,sq(1-x*x)),acos:x=>D.atan2(sq(1-x*x),x),
 pow:(a,b)=>{if(b===0)return 1;if(b===fl(b)&&ab(b)<64){let r=1;for(let i=ab(b);i>0;i--)r*=a;return b<0?1/r:r}if(a===0)return 0;return a<0?NaN:dexp(b*dlog(a))}};
function rng(){SY.n++;let a=SY.rs=(SY.rs+0x6D2B79F5)|0;let t=M.imul(a^a>>>15,1|a);t=t+M.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
for(const k in D)M[k]=(...a)=>SY.sim?D[k](...a):O[k](...a);
{const h=O.hypot,dh=D.hypot,s=O.sin,ds=D.sin,c=O.cos,dc=D.cos;M.hypot=(a,b,...r)=>SY.sim?(r.length?dh(a,b,...r):b===undefined?ab(a):sq(a*a+b*b)):r.length?h(a,b,...r):h(a,b||0);M.sin=x=>SY.sim?ds(x):s(x);M.cos=x=>SY.sim?dc(x):c(x)}
M.random=()=>SY.sim?rng():R0.call(M);
// ---- 見た目と 音だけの 物は 芯の 乱数を つかわない
const out=f=>function(...a){const s=SY.sim;SY.sim=0;try{return f.apply(this,a)}finally{SY.sim=s}};SY.out=out;
SY.seed=s=>{SY.rs=s|0;SY.n=0};
const mute=f=>out(function(...a){if(SY.quiet)return;return f.apply(this,a)});
burst=mute(burst);floatText=mute(floatText);updateFx=out(updateFx);tone=mute(tone);noise=mute(noise);BGM.tick=mute(BGM.tick);BGM.play=out(BGM.play);THUMB.tick=out(THUMB.tick);
for(const k of['sfx','charVoice','paPlay','paDuck'])if(typeof window[k]==='function')window[k]=mute(window[k]);
// ---- 1刻み。await の つづきまで 同じ 刻みの 中で すませる
const flush=async()=>{for(let i=0;i<160;i++)await null};
SY.step=async feed=>{SY.sim=1;try{Input.feed(feed);if(scene===SETUP&&MGPICK.open){const h=SETUP.slots.find(s=>s),f=h&&feed[+h.dev[1]];MGPICK.tap=f&&f[3]>=100?f[3]:0}{const u=G.tmenu;if(u&&u.p.dev){const f=feed[+u.p.dev[1]],k=f&&f[3];if(k&&k<=20){if(k===20)u.tapB=true;else{if(k>=10)u.isel=Math.min(k-10,Math.max(0,u.p.items.length-1));else u.sel=Math.min(2,k-1);u.tapA=true}}}}const dt0=1/60;let dt=dt0;NOW+=dt;Input.poll(dt);
  FFON=isFF();const n=FFON?3:1;if(scene===BOARDSCENE&&window.comRate){talkTick(dt);if(!FFON)dt=Math.min(.09,dt*comRate())}
  for(let k=0;k<n;k++){if(k>0)Input.clearEdges();tickAsync(dt);scene.update(dt);updateUI(dt);updateFx(dt)}
  FADE+=clamp(FADET-FADE,-FADES*dt,FADES*dt);if(!SY.quiet)BGM.tick();Input.end()}catch(e){console.error(e)}
 await flush();SY.sim=0;SY.t++};
// ---- いまの ようすの 指紋（ずれを 見つける）
let h=0;const mix=v=>{h=M.imul(h^v,0x01000193);h^=h>>>13};const F=new Float64Array(1),U=new Int32Array(F.buffer);const num=v=>{F[0]=v===0?0:v;mix(U[0]);mix(U[1])};
SY.hash=()=>{h=0x811c9dc5|0;mix(SY.rs);num(NOW);const s=__kk.scene;for(let i=0;i<s.length;i++)mix(s.charCodeAt(i));mix(G.turn|0);mix(G.cur|0);for(const p of G.players||[]){mix(p.coins);mix(p.stars);mix(p.node);mix(p.items.length)}const g=scene&&scene.game;if(g&&g.actors)for(const a of g.actors){num(a.x||0);num(a.y||0)}return h>>>0};
// 試験用：中身を 全部 くらべる（ちがう 所の 名前まで 出す）
SY.deep=()=>{const L={},seen=new Set();const go=(o,p,d)=>{if(d>5||seen.has(o))return;seen.add(o);for(const k of Object.keys(o)){let v;try{v=o[k]}catch(e){continue}const n=p+'.'+k;if(typeof v==='number'||typeof v==='boolean'||typeof v==='string')L[n]=v;else if(v&&typeof v==='object'&&!(v instanceof Element)&&!(v instanceof Set))go(v,n,d+1)}};
 go({NOW,FADE,rs:SY.rs,T:TIMERS.map(t=>t.t),P:POLLS.length},'k',0);go(G,'G',0);if(scene&&scene.game)go(scene.game,'g',0);else if(scene&&scene!==BOARDSCENE)go(scene,'S',2);return L};
})();
// ================= 区切り（base）：ここから 計算し直せば 同じ 試合に なる「はじめの ようす」 =================
//  パーティは 毎ターンの はじめ、したくの 画面は もどるたび。あとから 来た人・ずれた人は、最後の 区切り＋そのあとの 操作で 追いつく
// この端末の 人か／名札（オンラインでは 名前。じぶんは「あなた」）
window.NETME=null;window.isMine=p=>!SY.on||!!p&&p.dev===NETME;window.sees=(i,teams)=>{if(!SY.on)return true;const m=G.players.find(p=>p.dev===NETME);if(!m||!m.human)return true;return i===m.i||teams&&teams.mode!=='ffa'&&teams.groups.some(q=>q.includes(i)&&q.includes(m.i))};window.pTag=p=>!SY.on?(p.i+1)+'P':!p.human?'COM':isMine(p)?'あなた':ON.nm(p.i);
(function(){'use strict';
const SY=window.SY;Object.assign(SY,{tap:0,quick:0,con:[0,0,0,0],pend:null,base:null,onbase:null,go:0,hist:[],bs:{},host:0,bot:0});
const m0h=(f=>()=>{const o=SY.on;SY.on=false;const r=f().slice(-80);SY.on=o;return r})(mgHist);const st=()=>Input.save(),clone=o=>JSON.parse(JSON.stringify(o));
SY.snapTurn=()=>{for(const p of G.players){if(p.gone){p.human=false;p.dev=null}if(p.back){p.human=true;p.dev='n'+p.i}}
 return{k:'turn',v:1,board:BD.id,turn:G.turn,maxTurns:G.maxTurns,order:G.order.slice(),starNode:G.starNode,coinMul:G.coinMul,hapToChance:G.hapToChance,lastMG:G.lastMG,lastForm:G.lastForm||null,flip:G.flip,night:G.night,starPrice:G.starPrice,traps:{...G.traps},mgRule:G.mgRule|0,cpuLv:G.cpuLv,tempo:G.tempo,bonus:G.bonus,lead:PREV_LEAD,
  players:G.players.map(p=>({ci:p.ci,human:p.human,dev:p.dev,coins:p.coins,stars:p.stars,items:p.items.slice(),node:p.node,color:p.color,mgCoins:p.mgCoins,maxCoins:p.maxCoins,haps:p.haps,mgw:p.mgw|0,mgp:p.mgp|0,curse:!!p.curse}))}};
SY.snapSetup=()=>({k:'setup',slots:SETUP.slots.map(s=>s&&{...s,ready:SETUP.mode==='free'&&s.ready/* ミニゲームの あとは 一覧へ もどる */}),row:SETUP.row,opt:{...SETUP.opt},mode:SETUP.mode,fo:{...SETUP.fo},wins:SETUP.wins.slice()});
const wrap=s=>Object.assign(s,{now:NOW,rs:SY.rs,n:SY.n,con:SY.con.slice(),bs:{...SY.bs},hist:SY.hist.slice(),inp:st(),cam:[cam.x,cam.y,cam.z],chist:(CUP.hist||[]).slice()});
// 区切りを あてはめる。もとから いた人も、送られてきた人も、必ず ここを 通る（だから ずれない）
SY.apply=b=>{b=clone(b);SY.base=b;NOW=b.now;SY.rs=b.rs;SY.n=b.n;SY.con=b.con;SY.hist=b.hist;SY.bs=b.bs||{};CUP.hist=b.chist;paused=false;SY.go=0;
 G.tmenu=null;G.starFly=null;G.starGet=null;G.aim=null;SETUP.warn=0;MGPICK.open=false;V3.last=NOW;
 if(b.k==='setup'){resetAsync();DLG=null;Object.assign(G,{overlay:null,dice:null,banners:[],orderUI:null,customUI:null,junc:null,villain:false,mapView:false,stepsLeft:0,cur:-1,talk:-1,turn:0});FX.parts=[];FX.floats=[];SETUP.slots=b.slots;SETUP.row=b.row;SETUP.opt=b.opt;SETUP.mode=b.mode;SETUP.fo=b.fo;SETUP.wins=b.wins;SETUP.t=.31;SETUP.fo.s=0;SETUP.wt=1;G.players=[];
  for(let i=0;i<4;i++)seat(i,SY.con[i]);scene=SETUP;SAVE_INFO=null;FADE=0;FADET=0;BGM.play('board')}
 else{SY.quick=1;PREV_LEAD=b.lead;resumeGame(b);G.lastForm=b.lastForm;for(const p of G.players)p.tk={st:p.stars,h:0,s:0};FADE=0;FADET=0;cam.x=b.cam[0];cam.y=b.cam[1];cam.z=b.cam[2]}
 Input.load(b.inp)};
SY.turn=()=>{if(SY.quick){SY.quick=0;return false}SY.pend=wrap(SY.snapTurn());return true};
SY.toSetup=()=>{SY.pend=wrap(SY.snapSetup())};
SY.first=(mode,seed)=>{SETUP.reset(mode);SY.seed(seed);NOW=0;SY.hist=m0h();SY.bs={};try{SY.bs=JSON.parse(localStorage.getItem('kk_bseen')||'{}')||{}}catch(e){}SY.con=[1,0,0,0];Input.net(true);return wrap(SY.snapSetup())};
// ---- 席：人が 入る・ぬける（全端末で 同じ 刻みに）
function seat(i,on){const S=SETUP.slots;if(on){if(!S[i]){let ci=0;while(S.some(s=>s&&s.ci===ci))ci++;S[i]={dev:'n'+i,ci,ready:false}}}else S[i]=null}
SY.ev=e=>{if(e[0]==='s'){const i=e[1]|0,on=e[2]?1:0;if(i<0||i>3)return;SY.con[i]=on;if(scene===SETUP)seat(i,on);else{const p=G.players[i];if(p){if(on){p.gone=0;if(!p.human)p.back=1}else{p.back=0;if(p.human)p.gone=1}}}}
 else if(e[0]==='go')SY.go=1;
 else if(e[0]==='m'&&scene===SETUP&&['party','free','cup'].includes(e[1])){SETUP.mode=e[1];SETUP.row=0;for(const s of SETUP.slots)if(s)s.ready=false;MGPICK.open=false}};
const step0=SY.step;SY.step=async(feed,evs)=>{const was=scene;if(evs)for(const e of evs){SY.sim=1;SY.ev(e)}await step0(feed);
 if(scene===SETUP&&was!==SETUP&&!SY.pend)SY.toSetup();
 if(SY.pend){const b=SY.pend;SY.pend=null;b.t=SY.t;SY.sim=1;SY.apply(b);for(let i=0;i<160;i++)await null;SY.sim=0;if(SY.onbase)SY.onbase(b)}};
SY.load=async b=>{SY.sim=1;SY.t=b.t;SY.apply(b);for(let i=0;i<160;i++)await null;SY.sim=0};
// ---- 端末ごとの 記録に よって 計算が かわる所を そろえる
{const m0=mgHist,r0=mgRemember;mgHist=()=>SY.on?SY.hist:m0();mgRemember=k=>{if(!SY.on)return r0(k);SY.hist=SY.hist.filter(x=>x!==k);SY.hist.push(k);SY.hist=SY.hist.slice(-80);if(!SY.quiet)r0(k)};
 const s0=saveGame,c0=clearSave;saveGame=()=>{if(!SY.on)s0()};clearSave=()=>{if(!SY.on)c0()};const o0=saveOpt;saveOpt=o=>{if(!SY.on||SY.host&&!SY.quiet)o0(o)};
 const g0=goTitle;goTitle=function(){if(SY.on){RECO.on=false;SY.toSetup();return}g0()};
 const rm=recMe;recMe=()=>SY.on?G.players.find(p=>p.human&&p.dev===window.NETME)||null:rm();
 const mr=mgRecord;mgRecord=function(k,PL,w){if(SY.on&&(SY.quiet||!recMe()||!PL.includes(recMe().i))){recMg(PL,w);return}return mr(k,PL,w)};
 const rf=recFinish;recFinish=function(){if(!SY.on)return rf();RECO.last=null;if(!SY.quiet&&recMe())rf()}}
})();
