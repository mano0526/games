// 部屋・進行役（ホスト）・1コマの 計算
import {cpuInput} from './ai.js';import {W,H,TICK,ROUND_TK,CHARS,PCOL,SPAWN,STAGES,buildMap,setTime,clamp,lerp} from './data.js';
import {S,G,HK,UI,DEV} from './state.js';import {newSim,snap,simStep,stepMe,stepGhost,cpuGhost,ghostPos,addEv} from './sim.js';import {devOf} from './input.js';
const NetDB=globalThis.NetDB;
// ============ 部屋 ============
export const rp=x=>'r/'+S.code+(x?'/'+x:'');
export function owns(pid){return!!S.local[pid]||(S.host&&pid[0]==='c');}
export function offAll(){for(const f of S.L)try{f();}catch(e){}S.L=[];if(G.evOff){G.evOff();G.evOff=null;}}
// 1台で 遊ぶ時の 時計：メニューを 開くと 止まる
export function memDB(){const d=NetDB.mem(),n=d.now.bind(d);let off=0,f=0;d.now=()=>f||n()-off;d.hold=v=>{if(v&&!f)f=n()-off;else if(!v&&f){off=n()-f;f=0}};d.frz=()=>f>0;return d}
// 盤の 計算か 送る形を 変えたら 上げる（ちがう版どうしだと 盤面が ずれる）
export const NETV=2;
export function openRoom(db,code,asHost){offAll();S.db=db;S.code=code;S.host=asHost;S.meta=null;S.players={};S.states={};S.buf={};S.local={};S.seenMeta=false;S.online=db.kind!=='mem';G.n=-1;
  if(asHost){if(S.online)NetDB.hub.report('bomber',code);db.set(rp('m'),{v:NETV,host:DEV,hostName:S.name,st:'lobby',stage:0,target:2,time:2,cpu:S.online?0:3,lv:1,ghost:0,wins:{},t:db.now()});db.dis(rp('m'));db.dis(rp('e'));db.dis(rp('s'));
    if(S.online)S.pub=NetDB.lobby.publish('bomber',code,{host:S.name,n:0,st:'lobby'});}
  S.L.push(db.on(rp('m'),'value',(k,v)=>onMeta(v)));
  S.L.push(db.on(rp('p'),'value',(k,v)=>{S.players=v||{};if(S.host&&S.pub)S.pub.update({n:Object.values(S.players).filter(p=>!p.cpu).length});if(UI.scr==='lobby')UI.lobby();}));
  const st=(pid,v)=>{if(!v||owns(pid))return;S.states[pid]=v;const B=S.buf[pid]||(S.buf[pid]=[]);if(!B.length||B[B.length-1].t<v.t){B.push(v);if(B.length>20)B.shift();}};
  S.L.push(db.on(rp('s'),'child_added',st),db.on(rp('s'),'child_changed',st));
  if(!asHost)setTimeout(()=>{if(S.code===code&&!S.seenMeta&&UI.scr==='lobby')leaveRoom('部屋「'+code+'」が見つかりません。コードを確かめてください。');},5000);
  UI.lobby();}
export function leaveRoom(msg){const db=S.db;if(db&&S.code){for(const pid in S.local){db.remove(rp('p/'+pid));db.remove(rp('s/'+pid));db.undis(rp('p/'+pid));}if(S.host){db.remove(rp());}}if(S.pub){S.pub.close();S.pub=null;}
  offAll();const wasOnline=S.online;S.code='';S.meta=null;S.local={};G.active=false;G.menu=false;S.err=msg||'';G.res=null;HK.ev('leave',{});if(wasOnline)UI.online();else UI.title();}
export function addLocal(dev){const db=S.db;if(!db||!S.meta||S.meta.st!=='lobby')return;const humans=Object.values(S.players).filter(p=>!p.cpu).length;if(humans>=4){return;}
  if(Object.values(S.local).some(l=>l.dev===dev))return;let slot=0;while(S.local[DEV+'-'+slot])slot++;const pid=DEV+'-'+slot;
  const used=new Set(Object.values(S.players).map(p=>p.char));let ch=0;while(used.has(ch)&&ch<CHARS.length-1)ch++;
  S.local[pid]={dev};const n=Object.keys(S.local).length;db.set(rp('p/'+pid),{name:S.online&&n===1?S.name:(S.online?S.name+n:S.solo?'あなた':'P'+(slot+1)),char:ch,ok:false,t:db.now(),dev:DEV});db.dis(rp('p/'+pid));db.dis(rp('s/'+pid));HK.sfx('ok');}
export function removeLocal(pid){const db=S.db;delete S.local[pid];db.remove(rp('p/'+pid));db.undis(rp('p/'+pid));HK.sfx('bad');}
// ============ 進行 ============
export function onMeta(v){if(v&&S.code&&!S.host&&v.v!==NETV){S.seenMeta=false;S.meta=null;leaveRoom('ゲームの 版が ちがいます。2人とも ページを 開き直してください。');return}S.meta=v;if(v)S.seenMeta=true;
  if(!v){if(S.seenMeta&&S.code)leaveRoom('部屋がなくなりました（ホストが退出しました）');return;}
  if(v.st==='lobby'){G.active=false;UI.lobby();return;}
  if(v.st==='game'||v.st==='end'){const mineIn=Object.keys(S.local).some(pid=>(v.order||[]).includes(pid));
    if(!mineIn&&!S.host){UI.lobby();return;}
    if(v.rd&&v.rd.n!==G.n)startRound(v);
    if(!G.active){G.active=true;UI.game();}
    if(v.rd&&v.rd.ph==='res'&&(!G.res||G.res.n!==v.rd.n)){G.res={n:v.rd.n,w:v.rd.w,t:performance.now()};HK.ev('res',{w:v.rd.w});}
    if(v.st==='end'&&UI.scr!=='end')UI.end();}}
export function startRound(v){const rd=v.rd;setTime(v.time||2);G.n=rd.n;G.t0=rd.t0;G.seed=rd.seed;G.map=buildMap(v.stage,rd.seed);G.map.hasBelt=G.map.belt.some(k=>k);G.stage=v.stage;G.bg=null;G.res=null;
  G.got={};G.EV=[];G.EVID=new Set();G.sim=newSim(G.map);G.snaps=[snap(G.sim)];G.boomed=new Set();G.dead={};G.parts=[];G.fx=[];G.seq=0;G.cnt=-1;G.endAt=0;G.order=v.order.slice();
  G.oidx={};v.order.forEach((p,i)=>G.oidx[p]=i);S.buf={};S.states={};
  G.me={};const rich=STAGES[v.stage]&&STAGES[v.stage].rich;v.order.forEach((pid,i)=>{if(!owns(pid))return;const[sx,sy]=SPAWN[v.order.length===2&&i===1?1:i];
    G.me[pid]={x:sx,y:sy,al:1,gh:0,base:rich?3:2,bcap:rich?3:1,fire:rich?3:2,cap:rich?3:1,spd:0,kick:0,pc:0,glove:0,remote:0,line:0,wall:0,carry:0,curse:null,inv:0,dir:3,an:0,mv:0,pass:new Set(),wcd:0,sent:'',cpu:pid[0]==='c'?{t:0,path:null,goal:null,lv:v.lv}:null,gp:0,gcd:0,kills:0};});
  if(G.evOff)G.evOff();G.evOff=S.db.on(rp('e/'+rd.n),'child_added',(k,e)=>{if(e&&!G.EVID.has(k)){e.id=k;addEv(e);}});
  HK.ev('round',{n:rd.n});
  if(S.host&&rd.n>1)S.db.remove(rp('e/'+(rd.n-1)));}
export function curTick(){return Math.floor((S.db.now()-G.t0)/TICK);}
export function spawnOf(i,n){return SPAWN[n===2&&i===1?1:i];}
// ============ ホスト：進行役 ============
export function hostStart(){const db=S.db,m=S.meta;const humans=Object.entries(S.players).filter(([,p])=>!p.cpu).sort((a,b)=>(a[1].t||0)-(b[1].t||0)).slice(0,4);
  const cpuN=clamp(m.cpu,0,4-humans.length);const used=new Set(humans.map(([,p])=>p.char));const order=humans.map(([pid])=>pid);
  for(let i=0;i<cpuN;i++){let ch=0;while(used.has(ch))ch++;used.add(ch);const pid='c'+(i+1);db.set(rp('p/'+pid),{name:CHARS[ch%CHARS.length].name,char:ch%CHARS.length,ok:true,cpu:true,t:db.now()+i});order.push(pid);}
  const wins={},kills={};order.forEach(p=>{wins[p]=0;kills[p]=0;});db.remove(rp('e'));db.remove(rp('s'));
  const stage=m.rand?Math.floor(Math.random()*STAGES.length):m.stage;
  db.update(rp('m'),{st:'game',order,wins,kills,win:null,stage,rd:{n:1,ph:'play',seed:Math.floor(Math.random()*1e9),t0:db.now()+3500}});
  if(S.pub)S.pub.update({st:'game'});}
export function hostStep(){const db=S.db,m=S.meta;if(!m||m.st!=='game'||!m.rd)return;const rd=m.rd,now=db.now();const mk=rd.seed+rd.ph;if(G.hw===mk)return;// 同じ 場面で 2回 書かない（次の ラウンドの 種が 食い違う）
  if(rd.ph==='play'){const tk=curTick();if(tk<0||rd.n!==G.n)return;
    // ぬけた人は やられたことにする
    for(const pid of m.order){if(pid[0]==='c'||G.dead[pid])continue;if(!S.players[pid]){const id='x'+pid.replace(/[^A-Za-z0-9-]/g,'');if(!G.EVID.has(id)){const e={k:'d',pid,by:'',tk:G.sim.tick};db.set(rp('e/'+G.n+'/'+id),e);e.id=id;addEv(e);}}}
    const alive=m.order.filter(p=>!G.dead[p]);
    if(alive.length<=1||tk>=ROUND_TK){if(!G.endAt)G.endAt=now+(alive.length?450:900);if(now>=G.endAt){G.hw=mk;const w=alive.length===1?alive[0]:null;
        const wins=Object.assign({},m.wins);if(w)wins[w]=(wins[w]||0)+1;const kills=Object.assign({},m.kills||{});for(const pid in G.dead){const by=G.dead[pid].by;if(by&&by!==pid&&kills[by]!=null)kills[by]++;}
        db.update(rp('m'),{wins,kills,rd:{n:rd.n,ph:'res',w,seed:rd.seed,t0:rd.t0,t1:now}});}}
    else G.endAt=0;}
  else if(rd.ph==='res'){if(now-rd.t1>4200){G.hw=mk;let best=null;for(const p of m.order)if((m.wins[p]||0)>=m.target)best=p;
      if(best){db.update(rp('m'),{st:'end',win:best});if(S.pub)S.pub.update({st:'end'});return;}
      db.update(rp('m'),{rd:{n:rd.n+1,ph:'play',seed:Math.floor(Math.random()*1e9),t0:now+3500}});}}}
export let acc=0;
export function gameTick(dt){const m=S.meta;if(S.db&&S.db.frz&&S.db.frz())return;if(!G.sim||!m||!m.rd)return;const db=S.db;const tk=curTick();
  let n=0;while(G.sim.tick<=tk&&n<200){simStep(G.sim);n++;}
  if(tk<0){const sec=Math.ceil(-tk*TICK/1000);if(sec!==G.cnt&&sec<=3){G.cnt=sec;HK.ev('count',{n:sec});}}
  else if(G.cnt!==0){G.cnt=0;HK.ev('go',{});}
  const playing=tk>=0&&m.rd.ph==='play'&&!G.menuBlock;
  acc+=dt;let k=0;while(acc>=1/120&&k<12){acc-=1/120;k++;
    for(const pid in G.me){const p=G.me[pid];if(!playing)continue;G.curPid=pid;let inp;if(window.__bAuto&&!p.cpu)p.cpu={t:0,path:null,lv:2,auto:1};
      if(p.cpu){inp=p.al?cpuInput(pid,p,1/120):cpuGhost(pid,p,1/120);}
      else{const d=devOf(pid);inp=d&&!G.menu?{x:d.x,y:d.y,pref:d.pref,bomb:d.pa||p.bufA>0,b:d.pbb,press:d.pa}:{x:0,y:0,bomb:false};if(d){d.pa=false;d.pbb=false;}}
      if(p.al)stepMe(pid,p,inp,1/120);else stepGhost(pid,p,inp,1/120);}}
  G.sendT=(G.sendT||0)-dt;if(G.sendT<=0){G.sendT=1/14;const r2=v=>Math.round(v*100)/100;for(const pid in G.me){const p=G.me[pid];const q=p.gh?ghostPos(p):p;const key=r2(q.x)+'|'+r2(q.y)+'|'+p.al+'|'+p.gh+'|'+p.dir+'|'+(p.curse?1:0)+'|'+(p.inv>0?1:0)+'|'+p.fire+p.cap+p.spd+p.kick+p.glove+p.wall;if(key===p.sent&&!p.mv)continue;p.sent=key;
      db.set(rp('s/'+pid),{n:G.n,t:db.now(),x:r2(q.x),y:r2(q.y),d:p.dir,m:p.mv?1:0,al:p.al,gh:p.gh?1:0,cu:p.curse?1:0,iv:p.inv>0?1:0,sl:p.slip?1:0,i:[p.fire,p.cap,p.spd+1,...[p.kick&&4,p.pc&&5,p.glove&&7,p.remote&&8,p.line&&9,p.wall&&11,p.curse&&10].filter(Boolean)]});}}
  if(S.host)hostStep();}
export function charOf(pid){const p=S.players[pid];return p?(p.char||0)%CHARS.length:0;}
export function colorOf(pid){const i=G.oidx&&G.oidx[pid]!=null?G.oidx[pid]:(S.meta&&S.meta.order||[]).indexOf(pid);return PCOL[i<0?5:i];}
export function nameOf(pid){const p=S.players[pid];return p?p.name:'?';}
export function viewOf(pid){const p=G.me[pid];if(p){if(p.gh){const q=ghostPos(p);return{x:q.x,y:q.y,d:p.dir,m:p.mv,al:0,gh:1,an:p.an};}return{x:p.x,y:p.y,d:p.dir,m:p.mv,al:p.al,gh:0,an:p.an,cu:p.curse?1:0,iv:p.inv>0?1:0};}
  const B=S.buf[pid];if(!B||!B.length){const i=G.oidx[pid];if(i==null)return null;const sp=spawnOf(i,G.order.length);return{x:sp[0],y:sp[1],d:3,m:0,al:G.dead[pid]?0:1,gh:0,an:0};}
  const rt=S.db.now()-130;let a=B[0],b=B[B.length-1];for(let i=0;i<B.length-1;i++)if(B[i].t<=rt&&B[i+1].t>=rt){a=B[i];b=B[i+1];break;}
  if(b.n!==G.n){const i=G.oidx[pid];if(i==null)return null;const sp=spawnOf(i,G.order.length);return{x:sp[0],y:sp[1],d:3,m:0,al:1,gh:0,an:0};}
  const u=b.t>a.t?clamp((rt-a.t)/(b.t-a.t),0,1):1;const jump=Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>2;
  return{x:jump?b.x:lerp(a.x,b.x,u),y:jump?b.y:lerp(a.y,b.y,u),d:b.d,m:b.m,cu:b.cu,iv:b.iv,al:G.dead[pid]?0:b.al,gh:b.gh,an:b.m?S.db.now()/1000*4:0};}