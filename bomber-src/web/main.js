// 進行：読みこみ → 画面 → 試合。計算（sim・room）の 知らせを 絵と 音に する
import {W,H,TICK,ROUND_TK,SD_TK,SD_STEP,FUSE,T_SOFT,IT,IT_NAME,CHARS,PCOL,STAGES,DX,DY,SPIRAL,clamp} from './data.js';
import {S,G,HK,UI,DEV} from './state.js';import {gameTick,viewOf,curTick,charOf,colorOf,nameOf,openRoom,addLocal,memDB,leaveRoom,hostStart,rp} from './room.js';import {dangerMap,addEv} from './sim.js';import {readDevs,devs,devOf} from './input.js';
import {Gfx,Q,hex,now} from './gfx.js';import './world.js';import {Front} from './front.js';import * as AUD from './audio.js';import {LINES,pick} from './lines.js';import {initUI,hud,nav,lobbyInput,say,big} from './ui.js';
const cv=document.getElementById('c');const sfx=AUD.sfx;let g,fr;const pan=x=>(x-7)/9;
export const ST={load:0};
const mine=pid=>S.local[pid]&&G.me[pid]&&!G.me[pid].cpu;
HK.sfx=n=>sfx(n);HK.wake=()=>AUD.wake();
// 盤の できごと
let LB=null;
HK.ev=(k,o)=>{const E=EV[k];if(E&&g)E(o)};
const EV={
 boom({b,cells,arms}){LB=b;g.boom(b,cells,arms);const n=Math.max(...arms);sfx('boom'+(1+(Math.random()*3|0)),{x:pan(b.x),v:Math.min(1.1,.72+n*.06),r:1.08-Math.min(.22,n*.03),g:.045});AUD.duck(.45,.16);for(const pid in S.local){const p=G.me[pid];if(p&&p.al){const d=Math.hypot(p.x-b.x,p.y-b.y);rumble(pid,Math.max(.15,.8-d*.09),170)}}},
 blk({c}){g.smash(c,LB?LB.x:c%W,LB?LB.y:c/W|0);sfx('brk',{x:pan(c%W),v:.7,g:.03})},
 burnit({c}){const x=c%W-7,z=(c/W|0)-6;for(let i=0;i<10;i++)g.parts.add({x,y:.4,z,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,vz:(Math.random()-.5)*2,l:.6,s:.02,k:0,add:1,c:[3,1,.2],sw:5});sfx('burn',{x:pan(c%W),v:.5})},
 press({c}){const x=c%W,y=c/W|0;g.shk=Math.min(1,g.shk+.20);g.pr[c]=now()/1000;for(let i=0;i<10;i++){const a=i/10*6.3;g.parts.add({x:x-7+Math.cos(a)*.45,y:.1,z:y-6+Math.sin(a)*.45,vx:Math.cos(a)*2.6,vy:.5,vz:Math.sin(a)*2.6,l:.5,s:.14,s1:.42,k:6,c:[.62,.58,.50],a:.55,dr:3.5})}sfx('press',{x:pan(x),v:.8,g:.02})},
 landb({x,y,id}){const o=g.bombs.get(id);if(o)o.t=0;dust(x,y,6);sfx('land',{x:pan(x)})},
 warp({pid,x0,y0,x1,y1}){for(const[x,y]of[[x0,y0],[x1,y1]])for(let i=0;i<26;i++){const a=i/26*6.3;g.parts.add({x:x-7+Math.cos(a)*.35,y:.1+Math.random()*.2,z:y-6+Math.sin(a)*.35,vx:-Math.sin(a)*1.6,vy:2.2+Math.random()*2,vz:Math.cos(a)*1.6,l:.6,s:.05,k:i%3?1:2,st:.05,c:[1.2,1.6,3.6],dr:2})}sfx('warp',{x:pan(x1)})},
 get({pid,k,x,y}){const r=g.rigs.get(pid),C=hex({1:'#ff9d4a',2:'#5a6cff',3:'#3ec1d3',4:'#7ad04c',5:'#d0457f',6:'#ffcf3a',7:'#f2b84b',8:'#3d8be0',9:'#9a6ae0',10:'#7a5a98',11:'#c0603c'}[k]);const bad=k===IT.skull;for(let i=0;i<18;i++){const a=i/18*6.3;g.parts.add({x:x-7+Math.cos(a)*.3,y:.3,z:y-6+Math.sin(a)*.3,vx:Math.cos(a)*1.2,vy:2.4+Math.random()*1.6,vz:Math.sin(a)*1.2,l:.55,s:.07,k:2,c:C.map(v=>v*2.2+.3),dr:3,w:3})}g.parts.add({x:x-7,y:.5,z:y-6,vx:0,vy:0,vz:0,l:.32,s:.2,s1:.95,k:3,c:C.map(v=>v*1.6+.3),a:.8});
  if(r){r.fl=1;r.flc=C.map(v=>v*1.1+.4);r.expr(bad?'shock':'wow',.9);if(!r.act||r.act.n==='item')r.play(bad?'hit':'item')}
  const p=G.me[pid];if(mine(pid)||pid[0]!=='c'){}const lv=p?{1:p.fire,2:p.cap,3:p.spd+2}[k]||3:3;sfx(bad?'skull':k===IT.max?'itemx':'item',{x:pan(x),v:mine(pid)?1:.45,r:bad?1:Math.min(1.5,.94+lv*.06)});if(mine(pid)){pop(pid,k);rumble(pid,.3,90);if(Math.random()<.45)say(pid,pick(charOf(pid),'i'));}hudT=0},
 arc({pid,x0,y0,x1,y1}){sfx('throw',{x:pan(x0)})},
 dead({pid,by,x,y}){if(EV.dd[pid]===G.n)return;EV.dd[pid]=G.n;const X=x-7,Z=y-6;g.shk=Math.min(1,g.shk+.35);const C=hex(colorOf(pid));for(let i=0;i<30;i++){const a=Math.random()*6.3,s=2+Math.random()*4;g.parts.add({x:X,y:.6,z:Z,vx:Math.cos(a)*s,vy:2+Math.random()*4,vz:Math.sin(a)*s,l:.6+Math.random()*.4,s:.09,k:2,c:C.map(v=>v*1.8+.5),g:9,dr:1.5,w:5})}
  sfx('dead',{x:pan(x)});sfx('vo_d'+charOf(pid),{x:pan(x),v:AUD.AU.vo});if(mine(pid)){rumble(pid,1,420);slow=.28;g.zoomAt&&0}say(pid,pick(charOf(pid),'d'));
  if(by&&by!==pid){const r=g.rigs.get(by);if(r&&!G.dead[by]){r.expr('grin',1.6);r.play('cheer',.7)}if(mine(by)){sfx('ko');koN++;say(by,pick(charOf(by),'k'),.35)}ko(by,pid)}else ko('',pid);hudT=0},
 dd:{},
 revive({pid}){EV.dd[pid]=0;sfx('revive');hudT=0},
 count({n}){big(n===3?'3':String(n),'cnt');sfx('count',{r:1+(3-n)*.06});if(n===3&&G.n===1)for(const pid in S.local)if(mine(pid))say(pid,pick(charOf(pid),'s'))},
 go(){big('ドッカン！','go');sfx('go');g.zoom.to=0;AUD.music('b'+((STAGES[G.stage]?.song)||1))},
 round({n}){EV.dd={};g.reset();hudT=0;ko.L=[];resT=0;warned=0;UI.kos&&UI.kos();AUD.rate(1);const me=Object.keys(S.local)[0],v=me&&viewOf(me);const o=G.order.map(p=>({pid:p}));g.zoom.k=.55;g.zoom.x=0;g.zoom.y=0;g.zoom.m=.5;g.zoom.to=0;if(curTick()<-60)big(n===1?'よーい':`第${n}ラウンド`,'rdy');if(g.want!==STAGES[G.stage].look)g.stage(STAGES[G.stage].look)},
 res({w}){resT=now();const m=S.meta;const v=w&&viewOf(w);if(w){const r=g.rigs.get(w);if(v){g.zoom.x=v.x-7;g.zoom.y=v.y-6;g.zoom.m=1.5;g.zoom.oy=-.10;g.zoom.to=1}if(r){r.play(charOf(w)%2?'win2':'win');r.expr('happy',99);r.hold=1;G.winner=w}const last=(m.wins[w]||0)>=m.target;setTimeout(()=>{big(`${UI.nm(w)} の 勝ち！`,'win',colorOf(w));sfx('rwin');sfx('vo_w'+charOf(w),{v:AUD.AU.vo,d:.25});say(w,pick(charOf(w),last?'v':'w'),.5);confetti(v)},350)}else{big('ひきわけ','win','#8a86a0');sfx('draw')}AUD.duck(.7,2.2);hudT=0},
 leave(){g.zoom.to=0;AUD.music('menu')}
};
let hudT=0,slow=0,koN=0,resT=0,warned=0;
HK.me=(k,pid)=>{const r=g&&g.rigs.get(pid),p=G.me[pid];if(!p)return;const x=pan(p.x),v=mine(pid)?1:.5;const a={place:'place',kick:'kick',lift:'lift',throw:'throw',punch:'throw'}[k];if(r&&a){r.play(a);if(k!=='place')r.expr('angry',.35)}
 if(k==='place'){sfx('place',{x,v:v*.9});dust(p.x,p.y,3);rumble(pid,.12,40)}else if(k==='kick'){sfx('kick',{x,v});rumble(pid,.35,70);dust(p.x,p.y,5)}else if(k==='lift')sfx('lift',{x,v});else if(k==='throw'){sfx('throw',{x,v});rumble(pid,.3,70)}else if(k==='punch'){sfx('punch',{x,v});rumble(pid,.4,80)}else if(k==='remote')sfx('beep',{x,v});else if(k==='stop')sfx('stop',{x,v});else if(k==='no'&&mine(pid))sfx('no',{v:.5})};
const dust=(x,y,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.3;g.parts.add({x:x-7+Math.cos(a)*.3,y:.06,z:y-6+Math.sin(a)*.3,vx:Math.cos(a)*1.1,vy:.3,vz:Math.sin(a)*1.1,l:.4,s:.08,s1:.24,k:6,c:[.66,.60,.46],a:.4,dr:3})}};
const confetti=v=>{const x=v?v.x-7:0,z=v?v.y-6:0;const C=[[1.6,.35,.3],[.3,.7,1.6],[1.6,1.2,.25],[.4,1.4,.5],[1.4,.5,1.2]];for(let i=0;i<90;i++){const a=Math.random()*6.3,s=1+Math.random()*3;g.parts.add({x,y:.8,z,vx:Math.cos(a)*s,vy:5+Math.random()*4,vz:Math.sin(a)*s,l:1.8+Math.random(),s:.05+Math.random()*.03,k:4,c:C[i%5],g:6,dr:1.1,sw:5,w:4,fl:9,fo:6})}};
function rumble(pid,k,ms){const l=S.local[pid];if(!l||UI.set&&!UI.set.rum)return;const ps=navigator.getGamepads?navigator.getGamepads():[];for(const p of ps){if(!p||!(l.dev==='gp'+p.index||l.dev==='any'))continue;const v=p.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:k,weakMagnitude:Math.min(1,k*1.3)}).catch(()=>{})}}
const pop=(pid,k)=>{const el=document.createElement('b');el.className='pop';const p=G.me[pid];el.innerHTML=`<img src="${fr.icon(ICN[k])}">${{1:'火力',2:'ボム',3:'はやさ',4:'キック',5:'つらぬき',6:'火力 さいだい',7:'なげる・パンチ',8:'リモコン',9:'ラインボム',10:'のろい…',11:'かべぬけ'}[k]}${k<4?'<i>＋1</i>':''}`;const q=g.scr(p.x-7,1.7,p.y-6);el.style.left=q[0]+'px';el.style.top=q[1]+'px';document.getElementById('fxl').append(el);setTimeout(()=>el.remove(),1100)};
export const ICN={1:'i_fire',2:'i_bomb',3:'i_speed',4:'i_kick',5:'i_pierce',6:'i_max',7:'i_glove',8:'i_remote',9:'i_line',10:'i_skull',11:'i_wall'};
const ko=(by,pid)=>{UI.ko&&UI.ko(by,pid)};ko.L=[];
// 絵に わたす 今の ようす
function chars(){const o=[];const s=G.sim,ft=G.ft;for(const pid of G.order){const v=viewOf(pid);if(!v)continue;const p=G.me[pid];const cx=Math.round(v.x),cy=Math.round(v.y),c=cy*W+cx;const danger=v.al&&!v.gh&&G.dm&&G.dm[c]<ft+42;o.push({pid,who:charOf(pid),x:v.x,y:v.y,d:v.d,mv:v.m,al:v.al&&!G.dead[pid],gh:v.gh,cu:v.cu,iv:v.iv,carry:s.bombs.some(b=>b.held===pid),slip:p?p.slip:0,ice:G.map.ice[c],spd:p?p.spd:2,col:colorOf(pid),me:!!mine(pid),danger,win:G.res&&G.res.w===pid})}return o}
let lt=0,dmT=0;
export function frame(ts,dtx){let dt=dtx??Math.min(.1,(ts-lt)/1000||0);lt=ts;readDevs();const play=G.active&&S.meta&&(S.meta.st==='game');
 if(play){if(!G.menu)for(const pid in S.local){const d=devOf(pid);if(d&&d.pst){UI.pause();break}}if(G.menuGuard&&performance.now()<G.menuGuard)for(const k in devs){devs[k].pa=false;devs[k].pbb=false}if(S.db.hold)S.db.hold(UI.scr==='pause'||UI.scr==='game'&&document.hidden);gameTick(dt);if(S.db.frz&&S.db.frz())dt=0}
 if(UI.scr==='lobby')lobbyInput();if(UI.scr!=='game')nav();
 if(slow>0){slow-=dt;dt*=.35}
 if(UI.stop===2)return;if(G.sim&&G.active&&g.cur){G.ft=(S.db.now()-G.t0)/TICK;if((dmT-=dt)<0){dmT=.1;G.dm=dangerMap(G.sim)}g.sync({s:G.sim,ft:G.ft},dt===0?0:dt,g.V_=chars());
  // せまってくる 前ぶれ
  if(!warned&&G.ft>SD_TK-150&&G.ft<SD_TK+50&&play){warned=1;big('石が ふってくる！','warn');sfx('siren');AUD.rate(1.12)}}
 if((hudT-=dt)<0){hudT=.1;hud()}UI.tick&&UI.tick(dt);if(UI.stop)return;g.draw(dt)}
let rafOn=1;const loop=t=>{if(!rafOn)return;try{frame(t);perf(t)}catch(e){console.error(e);if(!loop.e){loop.e=1;setTimeout(()=>{throw e})}}requestAnimationFrame(loop)};
// 重い時は 細かさを 自動で さげる
let pt=0,pn=0,pa=0;function perf(t){if(document.hidden||!g||!g.cur||UI.set.q!=='auto'){pt=t;return}const d=t-pt;pt=t;if(d>250||d<=0)return;pa+=d;pn++;if(pn<50)return;const m=pa/pn;pa=pn=0;if(perf.skip>0){perf.skip--;return}if(m>21){if(Q.sc>.72){Q.sc=Math.max(.7,Q.sc*.86);g.size()}else if(Q.L>0){Q.sc=1;g.setQ(Q.L-1)}perf.skip=2;try{localStorage.setItem('bb_q',JSON.stringify({L:Q.L,sc:Q.sc}))}catch(e){}}}perf.skip=2;
addEventListener('resize',()=>{if(g){UI.layout();g.size()}});
async function boot(){const bar=document.getElementById('ldb');const p=k=>{bar.style.width=k*100+'%'};p(.08);UI.set=Object.assign({q:'auto',shake:1,flash:1,rum:1,rng:1},(()=>{try{return JSON.parse(localStorage.getItem('bb_set')||'{}')}catch(e){return{}}})());const qs=new URLSearchParams(location.search);
 if(UI.set.q!=='auto')Q.L=+UI.set.q;else{const sv=(()=>{try{return JSON.parse(localStorage.getItem('bb_q'))}catch(e){return null}})();const co=matchMedia('(pointer:coarse)').matches;Q.L=co?1:2;if(sv&&sv.L>=0){Q.L=sv.L;Q.sc=sv.sc}else{try{const c=document.createElement('canvas').getContext('webgl2'),x=c.getExtension('WEBGL_debug_renderer_info'),n=x?c.getParameter(x.UNMASKED_RENDERER_WEBGL):'';if(/SwiftShader|llvmpipe|Software|Basic/i.test(n)){Q.L=0;Q.sc=.7}else if(/Intel.*(HD|UHD)/i.test(n))Q.L=1;c.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}}}
 if(qs.get('q')!=null){Q.L=+qs.get('q');Q.sc=1;UI.set.q=String(Q.L)}
 try{g=new Gfx(cv)}catch(e){document.getElementById('ldt').textContent='この端末では 3Dの 表示（WebGL2）が 使えません。';return}
 g.noShake=!UI.set.shake;g.noFlash=!UI.set.flash;try{await Promise.all([g.load().then(()=>p(.6)),document.fonts.load('40px "Mochiy Pop One"','あ勝'),document.fonts.load('800 20px "M PLUS Rounded 1c"','あ')]);await g.stage(1);p(.95)}catch(e){console.error(e);document.getElementById('ldt').textContent='読みこめませんでした。通信を 確かめて、開き直してください。';return}
 fr=new Front(g);UI.g=g;UI.fr=fr;UI.AUD=AUD;initUI();p(1);document.getElementById('ld').classList.add('off');if(!qs.get('manual')){requestAnimationFrame(loop)}else rafOn=0;UI.first();window.__b={S,G,addLocal,UI,g,fr,Q,frame,openRoom,memDB,hostStart,leaveRoom,devs:()=>devs,curTick,viewOf,addEv,rp,AUD,ready:1}}
boot();
