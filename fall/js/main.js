// 進行・部屋・入力・メニュー。ルールは core.js、絵は view.js、COM は com.js、音は audio.js、記録は rec.js
'use strict';
const C=Core,ui=document.getElementById('ui'),touchEl=document.getElementById('touch'),V=new View(document.getElementById('c'));
const clamp=C.clamp,esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COARSE=matchMedia('(pointer:coarse)').matches;
const MD={p:{short:'まる',col:'#e0559a'},t:{short:'ブロック',col:'#2f7fe0'}};
const MODES={vs:{n:'ふつう',d:'先に つぶした方の勝ち',i:'のこった方が 勝ち'},swap:{n:'スワップ',d:'25秒ごとに まると ブロックが 入れかわる',i:'25秒ごとに 盤面が 入れかわる'},item:{n:'アイテム',d:'消して ためて、じゃまや 守りの 道具を つかう',i:'ゲージを ためて 道具を つかおう'},score:{n:'スコア',d:'90秒で 多く とった方の勝ち。さいごの20秒は 2倍',i:'90秒で たくさん とろう'}};
const LVN=['弱い','普通','強い'];
const SET=Object.assign({das:1,shake:1,q:COARSE?0:1,voice:1},(()=>{try{return JSON.parse(localStorage.getItem('fb_set')||'{}');}catch(e){return{};}})());
const DAS=[[.20,.050],[.16,.033],[.12,.018]];
function applySet(){try{localStorage.setItem('fb_set',JSON.stringify(SET));}catch(e){}C.TUNE.das=DAS[SET.das][0];C.TUNE.arrT=DAS[SET.das][1];C.TUNE.arrP=DAS[SET.das][1]*1.7;V.noShake=!SET.shake;V.q=SET.q;V.nParts=[.4,1,1.3][SET.q];resize();}
const snd=(k,o)=>AUD.sfx(k,o);
// ============ 入力 ============
let scr='title';
const QS=new URLSearchParams(location.search),NET_LOCAL=NetDB.LOCAL;let MEMDB=null;const dbOnline=()=>NetDB.open('fall');
const DEV=(()=>{let p='';try{p=sessionStorage.getItem('fb_dev')||'';}catch(e){}if(!p){p='d'+Math.random().toString(36).slice(2,8);try{sessionStorage.setItem('fb_dev',p);}catch(e){}}return p;})();
const keys={},keyHit={},touchK={},touchHit={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.offsetParent!==null)return;keys[e.code]=true;if(!e.repeat)keyHit[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab','Slash','Quote'].includes(e.code))e.preventDefault();AUD.init();});
addEventListener('keyup',e=>{keys[e.code]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;for(const k in touchK)touchK[k]=0;});
addEventListener('pointerdown',()=>AUD.init());
touchEl.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;const on=e=>{e.preventDefault();AUD.init();if(k==='m'){if(OD.on)OD.list();else if(G.active&&!G.menu&&S.meta&&S.meta.st==='game')pauseMenu();return;}touchK[k]=1;touchHit[k]=1;b.classList.add('p');},off=e=>{e.preventDefault();touchK[k]=0;b.classList.remove('p');};
  b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);});
const KB={kb1:{l:['KeyA'],r:['KeyD'],u:['KeyW','Space'],d:['KeyS'],cw:['KeyE'],ccw:['KeyQ'],hold:['ShiftLeft','KeyC'],it:['KeyF'],st:['Escape','KeyP'],a:['Space','KeyE']},
  kb2:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],cw:['Slash','Enter'],ccw:['Period'],hold:['ShiftRight'],it:['Comma'],st:['Backspace'],a:['Enter','Slash']}};
const KBM={l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],u:['Space','KeyW'],d:['ArrowDown','KeyS'],cw:['KeyX','ArrowUp','KeyE','Enter'],ccw:['KeyZ','KeyQ','ControlLeft'],hold:['KeyC','ShiftLeft','ShiftRight'],it:['KeyV','KeyF'],st:['Escape','KeyP'],a:['Space','Enter','KeyX']};
const DEVNAME={kb1:'キーボード左',kb2:'キーボード右',touch:'タッチ',any:COARSE?'画面のボタン・コントローラー':'キーボード・コントローラー'};
const BTN=['l','r','u','d','cw','ccw','hold','it','st','a','b'];let devs={},devPrev={};
const kbMerged=()=>OD.on||G.active&&scr==='game'&&!Object.values(S.local).some(l=>l.dev==='kb2');
function readDevs(dt){const pl=scr==='game'||OD.on,pm=pl&&KEYC.map('gp'),out={},mg=kbMerged(),im=S.meta&&S.meta.mode==='item';
  for(const id in KB){const m=pl?KEYC.map(id==='kb1'&&mg?'km':id):id==='kb1'&&mg?KBM:KB[id],o={};for(const b of BTN){let k=m[b]||[];if(b==='u'&&scr!=='game'&&!OD.on)k=k.filter(c=>c!=='Space');/* メニューでは 決定だけ */o[b]=k.some(c=>keys[c]||keyHit[c]);o['h'+b]=k.some(c=>keyHit[c]);}if(id==='kb2'&&mg)for(const b of BTN)o[b]=o['h'+b]=false;out[id]=o;}
  const pads=navigator.getGamepads?navigator.getGamepads():[];for(const p of pads){if(!p||!p.connected)continue;const ax=Math.abs(p.axes[0])>.45?p.axes[0]:0,ay=Math.abs(p.axes[1])>.55?p.axes[1]:0,B=i=>!!(p.buttons[i]&&p.buttons[i].pressed);
    out['gp'+p.index]={l:B(14)||ax<0,r:B(15)||ax>0,u:B(12)||ay<-.85,d:B(13)||ay>0,cw:B(0),ccw:B(1),hold:im?B(2)||B(4):B(2)||B(3)||B(4)||B(5),it:im&&(B(3)||B(5)),st:B(9),a:B(0),b:B(1)};if(pl){const g=out['gp'+p.index],on=a=>pm[a].some(B);g.u=on('u')||ay<-.85;g.cw=on('cw');g.ccw=on('ccw');g.it=(im||OD.on)&&on('it');g.hold=on('hold')&&!g.it;}}
  out.touch={};for(const b of BTN){out.touch[b]=!!(touchK[b]||touchHit[b]);out.touch['h'+b]=!!touchHit[b];}out.touch.a=false;
  const all=Object.values(out);out.any={};for(const b of BTN){out.any[b]=all.some(d=>d[b]);out.any['h'+b]=all.some(d=>d['h'+b]);}
  for(const id in out){const d=out[id],p=devPrev[id]||{};for(const b of BTN)d['p'+b]=!!d[b]&&(!p[b]||!!d['h'+b]);d.x=(d.r?1:0)-(d.l?1:0);d.y=(d.d?1:0)-(d.u?1:0);
    const rep=(k,v)=>{const t=p[k+'T']||0;if(!v){d[k+'T']=0;return 0;}if(v!==p[k+'V']||d['h'+(k==='x'?(v>0?'r':'l'):(v>0?'d':'u'))]){d[k+'T']=.3;d[k+'V']=v;return v;}d[k+'V']=v;d[k+'T']=t-dt;if(d[k+'T']<=0){d[k+'T']=.09;return v;}return 0;};d.px=rep('x',d.x);d.py=rep('y',d.y);}
  for(const k in keyHit)delete keyHit[k];for(const k in touchHit)delete touchHit[k];devPrev=out;devs=out;}
// ============ 部屋 ============
const S={db:null,code:'',online:false,quick:false,host:false,meta:null,players:{},boards:{},L:[],seenMeta:false,name:'',err:'',local:{},rooms:[]};
S.name=NetDB.name.get()||(S.anon=1)&&'あなた'+(10+Math.floor(Math.random()*90));
const rp=x=>'r/'+S.code+(x?'/'+x:''),owns=pid=>!!S.local[pid]||(S.host&&pid[0]==='c');
const now=()=>S.online?S.db.now():(G.menu&&G.pzAt?G.pzAt:S.db.now())-G.pz;
let LAST={};try{LAST=JSON.parse(localStorage.getItem('fb_last')||'{}');}catch(e){}
const remember=o=>{Object.assign(LAST,o);try{localStorage.setItem('fb_last',JSON.stringify(LAST));}catch(e){}};
function offAll(){for(const f of S.L)try{f();}catch(e){}S.L=[];if(G.evOff){G.evOff();G.evOff=null;}}
function openRoom(db,code,asHost,quick){offAll();S.db=db;S.code=code;S.host=asHost;S.quick=!!quick;S.meta=null;S.players={};S.boards={};S.local={};S.seenMeta=false;S.online=db.kind!=='mem';G.seed=null;G.pz=0;nav.i=0;
  if(asHost){if(S.online)NetDB.hub.report('fall',code);const L=quick&&LAST.q||{};db.set(rp('m'),{host:DEV,hostName:S.name,st:'lobby',target:L.target||2,cpu:quick?1:0,lv:L.lv==null?0:L.lv,cmd:L.cmd||'any',mode:quick&&QS.get('mode')||L.mode||'vs',stg:-1,cs:Math.floor(Math.random()*1e9),wins:{},t:db.now()});for(const k of['m','e','b'])db.dis(rp(k));
    if(S.online)S.pub=NetDB.lobby.publish('fall',code,{host:S.name,n:0,st:'lobby'});}
  S.L.push(db.on(rp('m'),'value',(k,v)=>onMeta(v)));
  S.L.push(db.on(rp('p'),'value',(k,v)=>{S.players=v||{};if(S.host&&S.pub)S.pub.update({n:Object.values(S.players).filter(p=>!p.cpu).length});if(scr==='lobby')lobbyScreen();else if(G.active&&S.meta&&S.meta.st==='game'){const k=G.order.map(p=>S.players[p]?S.players[p].name+S.players[p].char:'').join();if(k!==G.pk&&G.order.every(p=>S.players[p])){G.pk=k;setPlayers();}}}));
  const st=(pid,v)=>{if(!v||owns(pid))return;const p=S.boards[pid];S.boards[pid]=v;if(G.active&&v.n===G.seed)diffBoard(pid,p&&p.n===v.n?p:null,v);};
  S.L.push(db.on(rp('b'),'child_added',st),db.on(rp('b'),'child_changed',st));
  if(!asHost)setTimeout(()=>{if(S.code===code&&!S.seenMeta&&scr==='lobby')leaveRoom('部屋「'+code+'」が見つかりません。コードを確かめてください。');},6000);
  scr='lobby';lobbyScreen();AUD.bgm('menu');}
function leaveRoom(msg){const db=S.db;if(S.online&&G.active&&S.meta&&S.meta.st==='game'&&msg==null)record(null);if(db&&S.code){for(const pid in S.local){db.remove(rp('p/'+pid));db.remove(rp('b/'+pid));db.undis(rp('p/'+pid));db.undis(rp('b/'+pid));}if(S.host){const c=rp();Promise.resolve(db.remove(c)).then(()=>{for(const k of['/m','/e','/b'])db.undis(c+k);});}}if(S.pub){S.pub.close();S.pub=null;}
  offAll();const was=S.online;S.code='';S.meta=null;S.local={};G.active=false;G.menu=false;S.err=msg||'';AUD.muffle(false);if(was)onlineScreen();else if(TB.on)TB.map();else titleScreen();}
// 部屋を しずかに かたづける（すぐ つぎの 試合を 始める時）
function leaveQuiet(){const db=S.db;offAll();if(db&&S.code)db.remove(rp());S.code='';S.meta=null;S.local={};G.active=false;}
function addLocal(dev){const db=S.db;if(!db||!S.meta||S.meta.st!=='lobby')return;const ps=Object.values(S.players).filter(p=>!p.cpu);if(ps.length>=4||Object.values(S.local).some(l=>l.dev===dev))return;let slot=0;while(S.local[DEV+'-'+slot])slot++;const pid=DEV+'-'+slot;
  const used=new Set(ps.map(p=>p.char));let ch=slot===0&&LAST.char!=null?LAST.char:slot;while(used.has(ch))ch=(ch+1)%CHARS.length;
  S.local[pid]={dev};const n=Object.keys(S.local).length;db.set(rp('p/'+pid),{name:S.online?(n===1?S.name:S.name+n):S.quick?(S.anon?'あなた':S.name):(ps.length+1)+'P',char:ch,md:slot===0&&LAST.md||(slot%2?'t':'p'),ok:false,t:db.now(),dev:DEV,fr:slot===0?TB.fr():-1});db.dis(rp('p/'+pid));db.dis(rp('b/'+pid));snd('join');}
function removeLocal(pid){const db=S.db;delete S.local[pid];db.remove(rp('p/'+pid));db.undis(rp('p/'+pid));snd('back');}
const upP=(pid,o)=>S.db.update(rp('p/'+pid),o);
// ============ 進行 ============
const G={active:false,seed:null,me:{},dead:{},EVID:new Set(),menu:false,res:null,seq:0,pz:0,order:[],mds:{},shots:[]};
function onMeta(v){S.meta=v;if(v)S.seenMeta=true;
  if(!v){if(S.seenMeta&&S.code)leaveRoom('部屋がなくなりました（ホストが退出しました）');return;}
  if(v.st==='lobby'){if(TB.on)return;if(G.active){G.active=false;AUD.bgm('menu');}if(S.quick&&!Object.keys(S.local).length&&!S.adding){S.adding=1;setTimeout(()=>{S.adding=0;addLocal('any');},0);}lobbyScreen();return;}
  if(!Object.keys(S.local).some(pid=>(v.order||[]).includes(pid))&&!S.host){lobbyScreen();return;}
  if(v.rd&&v.rd.seed!==G.seed)startRound(v);
  if(v.rd&&v.rd.ph==='res'&&(!G.res||G.res.k!==v.rd.seed))showRes(v);
  if(v.st==='end'&&scr!=='end')endScreen();}
function startRound(v){const rd=v.rd,first=rd.n===1;G.seed=rd.seed;G.n=rd.n;G.t0=rd.t0;G.res=null;G.dead={};G.EVID=new Set();G.order=v.order.slice();G.mds=Object.assign({},v.mds);G.cnt=9;G.endAt=0;G.seq=0;G.swN=0;G.fin=false;G.fv=false;G.say={};G.hur=false;G.q={};S.boards={};G.me={};G.pk="";G.mode=v.mode||'vs';if(first){G.sum={};G.recd=false;G.why=null;}
  C.setRule({mode:G.mode,time:v.time||90});
  G.order.forEach((pid,i)=>{if(!owns(pid))return;const o=C.newOwner(pid,G.mds[pid]||'t',rd.seed,G.mode);o.tg=i;o.hc=hcOf(pid);o.ai=pid[0]==='c'||window.__fAuto?{lv:pid[0]==='c'?(v.lv||0):2,P:pid[0]==='c'&&TB.on?TB.now().P:null}:null;G.me[pid]=o;});
  if(G.evOff)G.evOff();G.evOff=S.db.on(rp('e/'+rd.seed),'child_added',(k,e)=>{if(e&&!G.EVID.has(k)){G.EVID.add(k);onEv(e);}});
  if(S.host&&v.rd.prev)S.db.remove(rp('e/'+v.rd.prev));
  V.setStage(v.sg||0);setPlayers();

  AUD.bgm(STAGES[V.stage].k);
  if(!G.active||scr!=='game'){G.active=true;G.menu=false;scr='game';ui.hidden=true;ui.innerHTML='';const tc=Object.values(S.local).some(l=>l.dev==='touch'||(l.dev==='any'&&COARSE));touchEl.hidden=!tc;touchEl.classList.toggle('item',G.mode==='item');V.touch=tc;resize();}}
function setPlayers(){const v=S.meta;V.players(G.order.map((pid,i)=>{const p=S.players[pid]||{name:'?',char:0};return{pid,fr:frOf(pid),me:!!S.local[pid],name:p.name,char:(p.char||0)%CHARS.length,ci:i,md:G.mds[pid],sub:hcOf(pid)?hcTx(hcOf(pid)):pid[0]==='c'?(TB.on?TB.now().n:'COM '+LVN[v.lv||0]):S.local[pid]?(S.quick||S.online?CHARS[(p.char||0)%CHARS.length].name:DEVNAME[S.local[pid].dev]||'コントローラー'):'オンライン'};}));}
// ハンデ（0〜3）。よその端末から 来る値なので 確かめる
const hcOf=pid=>{const p=S.players[pid],v=p&&p.hc;return v===1||v===2||v===3?v:0;},hcTx=v=>S.meta&&S.meta.mode==='score'?'得点 '+C.HCS[v]+'倍':'じゃま '+C.HC[v]*100+'%';
const frOf=pid=>{if(TB.on&&pid[0]==='c')return TB.now().fr[1];const p=S.players[pid],v=p&&p.fr;return Number.isInteger(v)&&TB.col(v)||null;};
const elapsed=()=>(now()-G.t0)/1000;
function sendEv(e){const id=String(e.pid||e.from||'x').replace(/[^A-Za-z0-9-]/g,'')+'_'+(G.seq++)+Math.random().toString(36).slice(2,5);G.EVID.add(id);S.db.set(rp('e/'+G.seed+'/'+id),e);onEv(e);}
function onEv(e){const o=G.me[e.to];
  if(e.k==='a'){if(o&&o.al){const n=C.cut(o,e.n);if(n>0){if(e.dl)o.wait.push({n,t:e.dl});else C.receive(o,n);}}V.shot(e.from,e.to,e.n);snd(e.n>=30?'atk3':e.n>=12?'atk2':'atk1',{p:pan(e.from)});const s=sumOf(e.from);s.atk+=e.n;s.big=Math.max(s.big,e.n);}
  else if(e.k==='i'){if(o)C.hitItem(o,e.it);snd('itemhit',{p:pan(e.to)});if(!o)V.ev(e.to,'hititem',e.it);}
  else if(e.k==='d'&&!G.dead[e.pid]){G.dead[e.pid]=1;if(G.me[e.pid]){if(S.local[e.pid])G.why=whyLose(G.me[e.pid]);G.me[e.pid].al=false;}V.ev(e.pid,'ko');snd('ko',{p:pan(e.pid)});AUD.duck(.6,.8);say(e.pid,'lose',3);}}
// 負けた 時の 一言。盤面と 数から 言い切れる ことだけ（言えない時は なし）。od＝れんしゅうに なる お題
function whyLose(o){const f=o.f,g=f.g,q=sumOf(o.pid),W=f.md==='t'?C.TW:C.PW,H=g.length/W,hs=[];for(let x=0;x<W;x++){let y=0;while(y<H&&!g[y*W+x])y++;hs.push(H-y);}
  if(f.md==='p'){const oj=g.reduce((a,v)=>a+(v===C.OJ?1:0),0),rest=hs.filter((h,x)=>x!==2).reduce((a,b)=>a+b,0)/5;
    if(hs[2]>=11&&rest<=8.5)return{t:'×の 列だけ 高く なって いました。ほかの 列は まだ 平均 '+Math.max(1,Math.round(12-rest))+'だん 空いて います。'};
    if(oj>=18&&q.off<12)return{t:'じゃまが '+oj+'こ たまって いました。予告が 出ている間に 消すと、その分 へらせます。'};
    if(q.chain<=1)return{t:'この 試合は れんさが 出ませんでした。同じ色を 3つ つみ、上に となりの 色を 1つ のせる「階段づみ」なら つながります。',od:'p'};
    if(oj>=18)return{t:'さいごは じゃまが '+oj+'こ。となりで 消すと、じゃまも いっしょに 消えます。'};return null;}
  let holes=0,gr=0;for(let y=0;y<H;y++)if(g[y*W]===8||g[y*W+1]===8)gr++;for(let x=0;x<W;x++)for(let y=H-hs[x];y<H;y++)if(!g[y*W+x]&&!(g[y*W]===8||g[y*W+1]===8))holes++;
  if(gr>=7&&q.off<12)return{t:'せり上がりが '+gr+'だん。予告が 出ている間に 列を 消すと、その分 へらせます。'};
  if(holes>=8)return{t:'ふさがった すきまが '+holes+'こ ありました。まず 上から 消して、すきまを 開けましょう。'};
  if(q.tetra<1&&q.combo<3&&q.lines>=6)return{t:'1〜3列ずつの 消し方だけでした。はしを 1列 空けて 4列 まとめて 消すと、こうげきが 大きく なります。',od:'t'};return null;}
function target(o){const n=G.order.length;for(let k=1;k<=n;k++){const i=(o.tg+k)%n,q=G.order[i];if(q!==o.pid&&!G.dead[q]){o.tg=i;return q;}}return null;}
C.H.t=()=>OD.on?0:Math.max(0,elapsed());
C.H.send=(o,n)=>{if(OD.on)return;const to=target(o);if(!to)return;const tm=G.me[to]?G.me[to].md:(S.boards[to]&&S.boards[to].md)||G.mds[to];sendEv({k:'a',from:o.pid,to,n:C.conv(n,o.f.md,tm),dl:o.f.md==='t'&&tm==='p'?1:0});};
C.H.die=o=>{if(!OD.on)sendEv({k:'d',pid:o.pid});};
C.H.item=(o,k)=>{const to=target(o);if(to)sendEv({k:'i',from:o.pid,to,it:k});};
C.H.ev=(o,k,v)=>{if(OD.on){OD.ev(k,v);if(k==='allclear')return;/* 正解の 文字と 重ねない */}gameEv(o.pid,k,v,o);};
const charOf=pid=>{const p=S.players[pid];return p?(p.char||0)%CHARS.length:0;},nameOf=pid=>{const p=S.players[pid];return p?p.name:'?';};
const pan=pid=>{const l=V.loc(pid);return l&&V.wide?l.side*.38:0;};
const sumOf=pid=>G.sum[pid]=G.sum[pid]||{chain:0,combo:0,lines:0,atk:0,big:0,off:0,score:0,tetra:0};
// 声と 吹き出し。大きい順に ゆずる（pr）
function say(pid,k,pr,d){const ch=charOf(pid),i=LINES.keys.indexOf(k);if(i<0)return;if(!/^c\d/.test(k)||+k[1]>=3)V.say(pid,LINES.t[ch][i],d||(pr>=3?2.6:1.5));if(SET.voice)AUD.voice(ch,k,{id:pid,pr,p:pan(pid),g:S.local[pid]||S.quick===false?1:.8});}
function gameEv(pid,k,v,o){const me=!!S.local[pid],p=pan(pid),g=me?1:.45,s=(n,x)=>snd(n,Object.assign({p,g},x));const q=sumOf(pid);
  if(k==='move'||k==='rot'||k==='soft'||k==='no'||k==='touch'||k==='hold'){if(!me)return;if(k==='rot'&&v)return s('spin');return s(k,k==='soft'?{gap:55}:null);}
  V.ev(pid,k,v);
  if(k==='lock')s(v.hard?'hard':'lock');else if(k==='land'){if(me||Math.random()<.4)s('land',{gap:45,r:.94+Math.random()*.12});}
  else if(k==='clear'){q.lines+=v.n;q.combo=Math.max(q.combo,v.combo);if(v.n===4)q.tetra++;s('clear'+v.n);if(v.combo>0)s('combo',{r:Math.pow(2,Math.min(12,v.combo)/12),d:.04});if(v.pc){s('allclear');say(pid,'big',2);}else if(v.big&&v.n>=2)say(pid,'big',2);else if(v.combo>=2)say(pid,'c'+Math.min(7,v.combo),1);}
  else if(k==='chain'){q.chain=Math.max(q.chain,v.n);say(pid,'c'+Math.min(7,v.n),1+(v.n>=5?1:0));}
  else if(k==='burst')s('chain'+Math.min(8,Math.max(1,v.n)),{g:me?1:.7});
  else if(k==='chainend')q.lines+=0;
  else if(k==='allclear')s('allclear');else if(k==='tspin')s('tspin');
  else if(k==='warn'){if(v>=30&&me)say(pid,'wow',2);if(v>=6)s(v>=18?'warn2':'warn',{gap:300});}
  else if(k==='garb'||k==='garbfall')s(v.n>=12||v>=12?'garb2':'garb');
  else if(k==='offset'){q.off+=v;s('offset',{gap:80});}
  else if(k==='swap')s('swap');else if(k==='crash'){s('crash');say(pid,'wow',2);}
  else if(k==='getitem')s('getitem');else if(k==='useitem')s('useitem');else if(k==='guard')s('guard');
  if(o)q.score=o.score;}
// 相手の端末の 盤面：前の写しとの ちがいから 演出を 作る
function diffBoard(pid,a,b){if(!a)return;const md=b.md;if(a.md!==md){gameEv(pid,'swap');return;}
  if(b.cl&&!a.cl){const n=b.cl.length;gameEv(pid,'clear',{rows:b.cl,g:b.cl.map(y=>Array.from(b.f.slice(y*10,y*10+10),c=>parseInt(c,36))),n,ts:0,combo:b.cb||0,b2b:false,pc:false,name:['','','ダブル','トリプル','テトラ！'][n]||'',big:n>=4||(b.cb||0)>=4});}
  if(a.cl&&!b.cl)gameEv(pid,'fell',{rows:a.cl});
  const pk=s=>(s.pp||[]).join();if(b.pp&&pk(a)!==pk(b)){if(a.pp)burst(a);gameEv(pid,'chain',{n:b.ch||1,cells:b.pp,v:b.pp.map(c=>parseInt(b.f[c],36))});}else if(a.pp&&!b.pp)burst(a);
  function burst(s){gameEv(pid,'burst',{cells:s.pp,v:s.pp.map(c=>parseInt(s.f[c],36)),n:s.ch||1});}
  if(b.ac&&!a.ac)gameEv(pid,'allclear');if((b.sc||0)>(a.sc||0))gameEv(pid,'score',b.sc-a.sc);
  if(md==='t'&&!b.cl&&!a.cl){const l=b.f.slice(-10),n=[...l].filter(c=>c==='8').length;if(n>=9&&l!==a.f.slice(-10)&&(a.pd||0)>(b.pd||0))gameEv(pid,'garb',{n:a.pd-b.pd,lines:Math.max(1,Math.round((a.pd-b.pd)/4))});}
  if(md==='p'&&(a.pd||0)>(b.pd||0)&&[...b.f].filter(c=>c==='9').length>[...a.f].filter(c=>c==='9').length)gameEv(pid,'garb',{n:a.pd-b.pd,lines:0});
  const pc=s=>s.c?s.c.join():'';if(a.c&&b.c&&a.f!==b.f&&!b.cl&&!a.cl&&!a.pp&&pc(a)!==pc(b)){const cells=[];for(let i=0;i<b.f.length&&cells.length<4;i++)if(b.f[i]!=='0'&&a.f[i]==='0'&&b.f[i]!=='8'&&b.f[i]!=='9')cells.push(i);if(cells.length)gameEv(pid,'lock',{cells,hard:1,c:1});}
  if(b.it&&a.it&&b.it.length>a.it.length)V.ev(pid,'getitem',b.it[b.it.length-1]);if(b.it&&a.it&&b.it.length<a.it.length)V.ev(pid,'useitem',a.it[1]);const q=sumOf(pid);q.score=b.sc||0;if(md==='p')q.chain=Math.max(q.chain,b.mx||0);}
let acc=0;
function gameTick(dt){const m=S.meta;if(!m||!m.rd||G.seed==null)return;const db=S.db,t=elapsed();
  if(t<0){const c=Math.ceil(-t);if(c!==G.cnt){G.cnt=c;if(c<=3)snd('count');if(c===2&&G.n===1)for(const pid of G.order)if(S.local[pid]||G.order.length===2)say(pid,'st',2,1.8);}}else if(G.cnt!==0){G.cnt=0;snd('go');}
  const T=C.RULE.time,over=G.mode==='score'&&t>=T,playing=t>=0&&m.rd.ph==='play'&&!over;
  if(playing&&G.mode==='swap'){const n=Math.floor(t/C.SWAP_T),l=(n+1)*C.SWAP_T-t;if(l<=3&&Math.ceil(l)!==G.swC){G.swC=Math.ceil(l);snd('count');}if(n>G.swN){G.swN=n;G.swC=0;for(const p in G.me)C.swap(G.me[p]);}}
  // こうげきが 強くなり始める 知らせ（まるは 90秒＝margin、ブロックは 相手も ブロックの 時だけ 60秒＝ttm）
  if(playing&&G.mode!=='score'&&t>=C.TUNE.tt[0]){if(G.mgS!==G.seed){G.mgS=G.seed;G.mg={};}const mdOf=p=>G.me[p]?G.me[p].f.md:S.boards[p]&&S.boards[p].md||G.mds[p],al=G.order.filter(p=>!G.dead[p]);let nw=false;for(const p of al)if(!G.mg[p]&&(mdOf(p)==='p'?t>=90:al.some(q=>q!==p&&mdOf(q)==='t'))){G.mg[p]=1;nw=true;V.ev(p,'margin');}if(nw)snd('fever');}
  if(playing&&G.mode==='score'){const l=T-t;if(!G.fv&&l<=C.FEVER_T){G.fv=true;snd('fever');AUD.hurry(true);}if(l<=10&&Math.ceil(l)!==G.swC){G.swC=Math.ceil(l);snd('tick');}}
  acc+=dt;const ST=1/120,n=Math.min(document.hidden?300:14,Math.floor(acc/ST));acc=Math.min(acc-n*ST,ST);const coms=Object.values(G.me).filter(o=>o.ai&&o.al).length,bud=coms?Math.max(.25,3.2/(Math.max(1,n)*coms)):0;
  // 押した印は 使うまで とっておく（1コマに 計算が 0回の 速い画面でも 消えないように）
  G.q=G.q||{};for(const pid in S.local){const d=devOf(pid),q=G.q[pid]=G.q[pid]||{};if(d)for(const k of['pu','pcw','pccw','phold','pit'])if(d[k])q[k]=true;}
  for(let k=0;k<n;k++)for(const pid in G.me){const o=G.me[pid];if(!playing||!o.al)continue;let inp;
      if(o.ai)inp=C2(o,ST,bud);
      else{const d=devOf(pid),q=G.q[pid]||{};inp=d&&!G.menu?{x:d.x,soft:!!d.d||(o.md==='p'&&!!d.u),hard:o.md==='t'&&q.pu,cw:q.pcw,ccw:q.pccw,hold:q.phold,item:q.pit}:{x:0};G.q[pid]={};}
      C.step(o,inp,ST);}
  // ピンチの 応援・曲の速さ
  let hot=false;for(const pid of G.order){const D=V.P[pid]&&V.P[pid].danger||0;if(D>.75&&!G.dead[pid]){if(S.local[pid])hot=true;if(!G.say[pid]){G.say[pid]=1;say(pid,'go',2,1.9);}}else if(D<.1)G.say[pid]=0;}if(G.mode!=='score'&&hot!==G.hur){G.hur=hot;AUD.hurry(hot);}
  G.sendT=(G.sendT||0)-dt;const force=over&&!G.fin;if(S.online&&(G.sendT<=0||force)){G.sendT=1/8;if(force)G.fin=true;for(const pid in G.me){const o=G.me[pid],s=C.snap(o);if(over)s.fin=1;const key=JSON.stringify(s);if(key===o.sent)continue;o.sent=key;s.n=G.seed;db.set(rp('b/'+pid),s);}}
  if(S.host)hostStep(t);}
const devOf=pid=>{const l=S.local[pid];return l?devs[l.dev]||null:null;};
function C2(o,dt,b){let e=null;for(const q of G.order)if(q!==o.pid&&!G.dead[q]){e=q;break;}const f=e&&(G.me[e]?G.me[e].f:null),s=e&&S.boards[e];return Com.input(o,o.ai,dt,f?{md:f.md,h:C.stackH(f)/(f.md==='t'?20:12)}:s?{md:s.md,h:.5}:null,b);}
// ---------- ホスト：進行役 ----------
function comList(m,humans){if(TB.on)return TB.com();const n=clamp(m.cpu,0,4-humans.length),R=C.rng(m.cs||1),used=new Set(humans.map(([,p])=>p.char)),free=CHARS.map((c,i)=>i).filter(i=>!used.has(i)),out=[];for(let i=0;i<n;i++){const ch=free.splice(Math.floor(R()*free.length),1)[0],r=R();out.push({pid:'c'+(i+1),char:ch,md:m.cmd==='any'?(r<.5?'p':'t'):m.cmd});}return out;}
const humansOf=()=>Object.entries(S.players).filter(([,p])=>!p.cpu).sort((a,b)=>(a[1].t||0)-(b[1].t||0)).slice(0,4);
const newSeed=()=>1+Math.floor(Math.random()*1e9);
function hostStart(){const db=S.db,m=S.meta,hs=humansOf(),order=hs.map(([p])=>p),mds={};hs.forEach(([pid,p])=>mds[pid]=p.md||'t');for(const pid in S.players)if(S.players[pid].cpu)db.remove(rp('p/'+pid));
  for(const c of comList(m,hs)){mds[c.pid]=c.md;db.set(rp('p/'+c.pid),{name:CHARS[c.char].name,char:c.char,ok:true,cpu:true,md:c.md,t:db.now()});order.push(c.pid);}
  const wins={};order.forEach(p=>wins[p]=0);db.remove(rp('e'));db.remove(rp('b'));let sg=m.stg;if(sg==null||sg<0){do sg=Math.floor(Math.random()*STAGES.length);while(sg===LAST.sg);}remember({sg});if(S.quick&&!TB.on)remember({q:{target:m.target,lv:m.lv,cmd:m.cmd,mode:m.mode}});
  db.update(rp('m'),{st:'game',order,wins,mds,win:null,sg,time:90,rd:{n:1,ph:'play',seed:newSeed(),t0:now()+4300}});if(S.pub)S.pub.update({st:'game'});}
function hostStep(t){const db=S.db,m=S.meta;if(!m||m.st!=='game'||!m.rd)return;const rd=m.rd,n=now();
  if(rd.ph==='play'){if(rd.seed!==G.seed||n<rd.t0)return;
    for(const pid of m.order){if(pid[0]==='c'||G.dead[pid]||S.players[pid])continue;sendEv({k:'d',pid});}
    const alive=m.order.filter(p=>!G.dead[p]);let w,done=false,sc=null;
    if(G.mode==='score'&&t>=C.RULE.time){sc={};let all=true;for(const p of alive){const o=G.me[p],b=S.boards[p];sc[p]=o?o.score:b&&b.n===G.seed?b.sc||0:0;if(!o&&!(b&&b.fin))all=false;}if((all&&t>=C.RULE.time+.5)||t>=C.RULE.time+3){const s=alive.slice().sort((a,b)=>sc[b]-sc[a]);w=s.length>1&&sc[s[0]]===sc[s[1]]?null:s[0];done=true;}}
    else if(alive.length<=1){if(!G.endAt)G.endAt=n+900;if(n>=G.endAt){w=alive[0]||null;done=true;}}else G.endAt=0;
    if(done){const wins=Object.assign({},m.wins);if(w)wins[w]=(wins[w]||0)+1;db.update(rp('m'),{wins,rd:{n:rd.n,ph:'res',w:w||null,sc,seed:rd.seed,t0:rd.t0,t1:n}});}}
  else if(rd.ph==='res'&&n-rd.t1>3400){const best=m.order.find(p=>(m.wins[p]||0)>=m.target);
      if(best){db.update(rp('m'),{st:'end',win:best});if(S.pub)S.pub.update({st:'end'});return;}
      db.update(rp('m'),{rd:{n:rd.n+1,ph:'play',seed:newSeed(),prev:rd.seed,t0:n+3000}});}}
function showRes(v){const w=v.rd.w;G.res={k:v.rd.seed,w:w||null,t:0};AUD.hurry(false);if(!w){snd('draw');return;}V.ev(w,'win');const last=(v.wins[w]||0)>=v.target;const mine=Object.keys(S.local).some(p=>G.order.includes(p)),good=!mine||S.local[w];AUD.duck(.75,last?3:2);snd(good?(last?'fanfare':'win'):'lose');setTimeout(()=>say(w,'win',4,3),last?500:200);for(const p of G.order)if(p!==w&&G.mode==='score')say(p,'lose',2,2.6);}
function record(win){if(G.recd)return null;const ids=Object.keys(S.local).filter(p=>G.order.includes(p));if(ids.length!==1||window.__fAuto===1)return null;const others=G.order.filter(p=>p!==ids[0]),net=others.some(p=>p[0]!=='c');if(!S.online&&net)return null;G.recd=true;const q=sumOf(ids[0]);return REC.add({win:win===ids[0]?1:0,foe:net?'net':S.meta.lv||0,mode:G.mode,md:G.mds[ids[0]],chain:q.chain,combo:q.combo,hc:hcOf(ids[0]),off:q.off,score:G.mode==='score'?q.score:0});}
// ============ 画面（HTML） ============
const nav={i:0,show:false};
function h(html,cls){ui.hidden=false;ui.className=cls||'';ui.innerHTML=html;nav.i=Math.max(0,Math.min(nav.i,navEls().length-1));markNav();}
const navEls=()=>[...ui.querySelectorAll('[data-nav]')].filter(e=>!e.disabled&&e.offsetParent!==null);
function markNav(){navEls().forEach((e,i)=>e.classList.toggle('f',i===nav.i&&nav.show));}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&nav.show&&(e.movementX||e.movementY)){nav.show=false;markNav();}});
function navStep(){const els=navEls();if(!els.length)return;let d=devs.any;if(!d)return;if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
  if(scr==='lobby'){const allow=new Set();for(const pid in S.local){const p=S.players[pid];if(p&&p.ok){if(S.local[pid].dev==='any'){for(const k in devs)if(k!=='any')allow.add(k);}else allow.add(S.local[pid].dev);}}const none=!Object.keys(S.local).length;if(none)for(const k in devs)if(k!=='any')allow.add(k);d=LK.navDev(devs,allow);if(none)d.pa=false;if(S.okT&&performance.now()-S.okT<180)d.pa=false;}
  const cur=els[nav.i]||els[0];
  if(d.px&&!d.py&&nav.show&&(LK.navSide(cur,d.px)||sideSet(cur,d.px))){}
  else if(d.px||d.py){const first=!nav.show;nav.show=true;if(first){markNav();snd('ui');}else{const a=cur.getBoundingClientRect();let best=-1,bd=1e9;
    els.forEach((e,i)=>{if(i===nav.i)return;const b=e.getBoundingClientRect(),dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);
      if(d.px&&!d.py&&(Math.sign(dx)!==d.px||Math.abs(dx)<4)||d.py&&(Math.sign(dy)!==d.py||Math.abs(dy)<4))return;const q=d.py?Math.abs(dy)+Math.abs(dx)*2:Math.abs(dx)+Math.abs(dy)*2;if(q<bd){bd=q;best=i;}});
    if(best<0&&d.px)best=(nav.i+d.px+els.length)%els.length;if(best<0&&d.py)best=d.py>0?0:els.length-1;
    if(best>=0){nav.i=best;snd('ui');els[best].scrollIntoView({block:'nearest'});}markNav();}}
  if(d.pa){if(nav.show){const e=els[nav.i];if(e)e.click();}else{nav.show=true;markNav();snd('ui');}}
  if((d.pst&&!(scr==='lobby'&&Object.keys(S.local).length))||(d.pb&&scr!=='lobby')){const b=ui.querySelector('[data-back]');if(b)b.click();}}
ui.addEventListener('click',e=>{const b=e.target.closest('button,a');if(b&&!b.disabled)snd(b.dataset.back!=null?'back':'ok');});
const on=(a,f)=>{const e=ui.querySelector('[data-a='+a+']');if(e)e.onclick=f;};
const isTall=()=>innerHeight>innerWidth;
function rankTag(){const r=REC.rank(REC.d.rp);return`<span class="rk" style="--c:${r.c}">${r.n}</span>`;}
function titleScreen(){scr='title';G.active=false;S.online=false;touchEl.hidden=true;V.touch=false;nav.i=0;resize();if(!titleScreen.c){const a=CHARS.map((c,i)=>i).sort(()=>Math.random()-.5);titleScreen.c=a.slice(0,5);V.setStage(Math.floor(Math.random()*STAGES.length));V.preload([]);}
  const d=REC.d,r=REC.rank(d.rp);
  h(`<div class="ti"><h1 class="logo"><i>ドロップ</i><b>バトル</b></h1>
   <div class="tm"><button class="btn main" data-nav data-a="quick"><b>すぐ対戦</b><small>コンピューターと 1対1</small></button>
   <div class="t2"><button class="btn tbb" data-nav data-a="tabi"><b>10番勝負</b><small>${TB.cnt()?TB.cnt()+' / '+TB.N+' 勝ちぬいた':'10ぴきに いどむ'}</small></button><button class="btn od" data-nav data-a="od"><b>お題</b><small>${OD.cnt('p')+OD.cnt('t')?(OD.cnt('p')+OD.cnt('t'))+' / '+OD.all+' とけた':'あと1手で 3れんさ！'}</small></button></div><div class="t2"><button class="btn two" data-nav data-a="local"><b>みんなで</b><small>この画面で 2〜4人</small></button><button class="btn net" data-nav data-a="online"><b>オンライン</b><small>はなれた 友だちと</small></button></div>
   <div class="tr"><button class="btn s" data-nav data-a="rec">記録 ${rankTag()}</button><button class="btn s" data-nav data-a="help">あそびかた</button><button class="btn s" data-nav data-a="set">設定</button><a class="btn s" data-nav href="index.html">ゲーム一覧</a></div></div>
   <p class="tn">${d.n?`${d.w}勝${d.l}敗${d.st>1?`・いま ${d.st}連勝中！`:''}${r.next?`　${r.next}まで あと ${r.left}`:''}`:'すきな方を えらんで 消すだけ。先に 2本 取ったら 勝ち！'}</p></div>`,'bare');
  on('quick',()=>openRoom(MEMDB||(MEMDB=NetDB.mem()),'L'+Math.random().toString(36).slice(2,6),true,true));on('local',()=>openRoom(MEMDB||(MEMDB=NetDB.mem()),'L'+Math.random().toString(36).slice(2,6),true));
  on('online',()=>{S.err='';onlineScreen();});on('help',helpScreen);on('tabi',()=>{TB.f0=null;TB.map();});on('od',()=>OD.go(LAST.od||LAST.md||'p'));on('set',()=>setScreen());on('rec',recScreen);AUD.bgm('menu');}
const K=s=>`<kbd>${s}</kbd>`;
function helpScreen(){scr='help';nav.i=0;
  h(`<div class="wrap"><h2>あそびかた</h2><div class="g2"><section class="panel"><h3 style="color:#d0487f">まる</h3><p>同じ色を <b>4つ</b> つなげると 消える。上から 落ちて また 消えると <b>れんさ</b>。れんさが 長いほど こうげきが 大きい。</p><p>左から3列目の いちばん上（×じるし）が うまると 負け。</p></section>
  <section class="panel"><h3 style="color:#2f6fd0">ブロック</h3><p>横1列を うめると 消える。<b>4列 いっぺんに</b> 消すと 大きな こうげき。続けて 消すと コンボ。</p><p>上まで つまると 負け。</p></section></div>
  <section class="panel"><h3>こうげきと 返し</h3><p>消すと 相手の わくの上に「予告」が たまり、相手が 次に 置いたとき 落ちます。落ちる前に こちらが 消すと、その分だけ <b>はねかえせます</b>。</p></section>
  <section class="panel"><h3>あそび方は 4つ</h3><p>${Object.values(MODES).map(m=>`<b>${m.n}</b>…${m.d}`).join('<br>')}</p><p class="sub">アイテム：${Object.values(C.ITEMS).map(i=>i.n+(i.d?'（'+i.d+'）':'')).join('・')}</p></section>
  <section class="panel"><h3>うでに 差がある時は「ハンデ」</h3><p>えらぶ画面の カードで、自分に とどく じゃまを 75・50・25% に へらせます。スコア方式では 得点が ふえます。ハンデありの 試合では 段位と 連勝は うごきません。</p></section>
  <section class="panel"><h3>操作</h3><table class="key"><tr><th></th><th>1人のとき</th><th>左の人</th><th>右の人</th><th>コントローラー</th></tr>
  ${[['l','うごかす'],['d','はやく落とす'],['u','一気に落とす'],['cw','まわす'],['hold','ホールド（ブロック）'],['it','アイテム']].map(([a,n])=>`<tr><td>${n}</td>${['km','kb1','kb2'].map(i=>`<td>${K(KEYC.name(i,a))}${a==='l'?K(KEYC.name(i,'r')):a==='cw'?' ／ '+K(KEYC.name(i,'ccw')):''}</td>`).join('')}<td>${a==='l'?'十字・スティック':a==='d'?'下':a==='cw'?KEYC.name('gp','cw')+' ／ '+KEYC.name('gp','ccw'):KEYC.names('gp',a).slice(0,2).join('・')}</td></tr>`).join('')}</table></section>
  <p class="hint">操作は「設定」→「操作を 変える」で 変えられます</p>
  <section class="panel"><h3>使った素材</h3><p class="sub">声：VOICEVOX（${[...new Set(LINES.vo.map(v=>'VOICEVOX:'+v[0]))].join('、')}）<br>曲のピアノ：VSCO 2 Community Edition（Versilian Studios、CC0。ピアノの録音 Simon Dalzell）<br>字：Dela Gothic One・M PLUS Rounded 1c</p></section>
  <div class="row"><button class="btn s" data-nav data-back>もどる</button></div></div>`);ui.querySelector('[data-back]').onclick=titleScreen;}
const pct=v=>Math.round(v*10)+'';
const SETS=[['m','全体の 音量'],['b','音楽'],['s','効果音'],['o','声']];
function setRows(){return SETS.map(([k,n])=>`<div class="srow" data-nav data-set="${k}"><span>${n}</span><button data-d="-1" tabindex="-1">◀</button><b>${pct(AUD.v[k])}</b><button data-d="1" tabindex="-1">▶</button></div>`).join('')+[['das','横うごきの 速さ',['ゆっくり','ふつう','はやい']],['shake','画面の ゆれ',['ひかえめ','あり']],['q','画質',['軽い','ふつう','高い']]].map(([k,n,v])=>`<div class="srow" data-nav data-set="${k}"><span>${n}</span><button data-d="-1" tabindex="-1">◀</button><b>${v[SET[k]]}</b><button data-d="1" tabindex="-1">▶</button></div>`).join('');}
const SMAX={das:3,shake:2,q:3};
function sideSet(e,d){if(!e||!e.dataset||!e.dataset.set)return false;chSet(e.dataset.set,d);return true;}
function chSet(k,d){if(SMAX[k]){SET[k]=(SET[k]+d+SMAX[k])%SMAX[k];applySet();}else{AUD.v[k]=clamp(Math.round((AUD.v[k]+d*.1)*10)/10,0,1);AUD.apply();}if(k==='o')AUD.voice(titleScreen.c?titleScreen.c[0]:0,'sel',{id:'set',pr:5});else snd('ui');const b=ui.querySelector(`[data-set=${k}] b`);if(b)b.textContent=SMAX[k]?({das:['ゆっくり','ふつう','はやい'],shake:['ひかえめ','あり'],q:['軽い','ふつう','高い']}[k][SET[k]]):pct(AUD.v[k]);}
function bindSet(){ui.querySelectorAll('[data-set] button').forEach(b=>b.onclick=e=>{e.stopPropagation();chSet(b.parentNode.dataset.set,+b.dataset.d);});}
function setScreen(){scr='set';nav.i=0;h(`<div class="wrap nar"><h2>設定</h2><section class="panel">${setRows()}</section><div class="row"><button class="btn s" data-nav data-back>もどる</button><button class="btn s" data-nav data-a="keys">操作を 変える</button></div></div>`);bindSet();on('keys',KEYC.screen);ui.querySelector('[data-back]').onclick=titleScreen;}
function recScreen(){scr='rec';nav.i=0;const d=REC.d,r=REC.rank(d.rp),st=(n,v,u)=>`<div class="stt"><b>${v}<small>${u||''}</small></b><span>${n}</span></div>`;
  h(`<div class="wrap"><h2>記録</h2><section class="panel rkp"><div class="bigrk" style="--c:${r.c}">${r.n}</div><div class="rkb"><div class="bar"><i style="width:${Math.round(r.k*100)}%;background:${r.c}"></i></div><p>${r.next?`${r.next}まで あと ${r.left}`:'いちばん 上の 段位です'}</p><p class="sub">弱いCOMでは 六級、普通では 初段、強いでは 六段まで。その先は オンラインで。</p></div></section>
  <section class="panel stg">${st('勝ち',d.w,'勝')}${st('負け',d.l,'敗')}${st('いまの連勝',d.st)}${st('最大連勝',d.bst)}${st('最大連鎖',d.ch)}${st('最大コンボ',d.cb)}${st('スコア最高',d.sc.toLocaleString())}</section>
  <section class="panel"><h3>称号 <small>${d.ti.length}/${REC.TITLES.length}</small></h3><div class="tis">${REC.TITLES.map(([k,n,w])=>`<div class="${d.ti.includes(k)?'on':''}"><b>${d.ti.includes(k)?n:'？？？'}</b><span>${w}</span></div>`).join('')}</div></section><div class="row"><button class="btn s" data-nav data-back>もどる</button></div></div>`);ui.querySelector('[data-back]').onclick=titleScreen;}
function onlineScreen(){scr='online';G.active=false;touchEl.hidden=true;V.touch=false;const db=dbOnline(),q=QS.get('room');AUD.bgm('menu');if(!db&&!S.err)S.err='通信の部品を読み込めませんでした。ネットにつながっているか確認して、ページを開き直してください。';
  const list=(S.rooms||[]).filter(r=>r.st==='lobby'&&(r.n||0)<4).slice(0,6);
  h(`<div class="wrap"><h2>オンライン</h2>${S.err?`<div class="panel err"><b>${esc(S.err)}</b></div>`:''}
   <div class="g2"><section class="panel"><h3>部屋をつくる</h3><label class="row"><span>なまえ</span><input class="tx" id="nm" maxlength="10" value="${esc(S.name)}"></label><button class="btn main" data-nav data-a="make"><b>つくる</b><small>4文字のコードと 招待リンクが 出ます</small></button></section>
   <section class="panel"><h3>コードで 入る</h3><div class="row"><input class="tx cd" id="cd" maxlength="4" placeholder="ABCD" value="${esc(q?q.toUpperCase().slice(0,4):'')}"><button class="btn net" data-nav data-a="join"><b>参加</b></button></div></section></div>
   <section class="panel"><h3>いま 開いている部屋</h3>${list.length?`<div class="g2">${list.map(r=>`<button class="btn s" data-nav data-room="${esc(r.code)}">${esc(r.host)}さんの部屋（${r.n||0}/4人）</button>`).join('')}</div>`:`<p class="sub">${db?'いまは ありません。つくって 友だちに リンクを 送りましょう。':'通信の準備ができていません。'}</p>`}</section>
   <div class="row"><button class="btn s" data-nav data-back>もどる</button></div></div>`);
  const nm=ui.querySelector('#nm'),save=()=>{S.name=NetDB.name.set(nm.value)||S.name;};nm.onchange=save;ui.querySelector('[data-back]').onclick=()=>{S.err='';titleScreen();};
  on('make',()=>{save();if(!db)return onlineScreen();S.err='';const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<4;i++)c+=A[Math.floor(Math.random()*A.length)];openRoom(db,c,true);});
  on('join',()=>{save();if(!db)return onlineScreen();const c=(ui.querySelector('#cd').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==4){S.err='コードは4文字です。';return onlineScreen();}S.err='';openRoom(db,c,false);});
  ui.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{save();S.err='';openRoom(db,b.dataset.room,false);});
  ui.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){i.blur();if(i.id==='cd')ui.querySelector('[data-a=join]').click();}}));
  if(db&&!S.roomsOff)S.roomsOff=NetDB.lobby.watch(l=>{const p=JSON.stringify(S.rooms);S.rooms=l.filter(r=>r.g==='fall');if(p!==JSON.stringify(S.rooms)&&scr==='online'&&document.activeElement.tagName!=='INPUT')onlineScreen();});
  if(q&&!onlineScreen.auto&&db){onlineScreen.auto=true;setTimeout(()=>{if(scr==='online')ui.querySelector('[data-a=join]').click();},400);}}
function lobbyInfo(){const m=S.meta,ps=humansOf(),coms=m?comList(m,ps):[],allOk=ps.length>0&&ps.every(([,p])=>p.ok),total=ps.length+coms.length,can=S.host&&allOk&&total>=2&&m&&m.st==='lobby';
  return{ps,coms,allOk,total,can,why:!ps.length?'まず だれか 参加してね':total<2?'あと1人 参加するか、ルールで COMを 入れてね':!allOk?'全員が 決定すると はじめられます':''};}
function lobbyGo(){if(lobbyInfo().can)hostStart();}
const mdSeg=(pid,md,on)=>`<div class="lk-seg">${['p','t'].map(k=>`<button ${on?`data-lkmd="${pid}" data-v="${k}"`:'disabled'} class="${md===k?'on':''}" style="${md===k?'background:'+MD[k].col:''}">${MD[k].short}</button>`).join('')}</div>`;
const hcBtn=(pid,mine)=>{const v=hcOf(pid);return mine?`<button class="hc${v?' on':''}" data-nav data-hc="${pid}">ハンデ <b>${v?hcTx(v):'なし'}</b></button>`:v?`<div class="hc on">ハンデ <b>${hcTx(v)}</b></div>`:'';};
function setOk(pid,v){upP(pid,{ok:v});if(v){const p=S.players[pid];S.okT=performance.now();remember({char:p.char,md:p.md});AUD.voice(p.char||0,'sel',{id:pid,pr:4});}}
function lobbyScreen(){if(!S.db)return;scr='lobby';G.active=false;touchEl.hidden=true;const m=S.meta,db=S.db,host=S.host,L=lobbyInfo(),url=location.origin+location.pathname+'?room='+S.code+(NET_LOCAL?'&np=local':'');if(!m){h('<div class="wrap nar"><h2>つないでいます…</h2><div class="row"><button class="btn s" data-nav data-back>やめる</button></div></div>');ui.querySelector('[data-back]').onclick=()=>leaveRoom('');return;}
  const cards=[],max=S.quick?L.ps.length+L.coms.length:4;for(let i=0;i<max;i++){const e=L.ps[i];if(e){const[pid,p]=e,mine=!!S.local[pid];cards.push({type:'p',pid,name:p.name,mine,ok:!!p.ok,online:S.online,color:PCOLR[i],char:p.char||0,charName:CHARS[p.char||0].name+'（'+CHARS[p.char||0].en+'）',dev:mine?(DEVNAME[S.local[pid].dev]||'コントローラー'):'ほかの端末',extra:`<div class="rd">${CHARS[p.char||0].read}</div>`+mdSeg(pid,p.md||'t',mine&&!p.ok)+hcBtn(pid,mine)});}
    else if(L.coms[i-L.ps.length]){const c=L.coms[i-L.ps.length];cards.push({type:'cpu',name:CHARS[c.char].name,sub:'COM・'+LVN[m.lv||0],color:PCOLR[i],char:c.char,extra:`<div class="rd">${CHARS[c.char].read}</div>`+mdSeg('',c.md,false)});}else cards.push({type:'empty',touch:COARSE});}
  const st=[{k:'mode',label:'あそび方',note:MODES[m.mode].d,vals:Object.keys(MODES),labels:Object.values(MODES).map(v=>v.n),cur:m.mode},{k:'target',label:'何本 先取',vals:[1,2,3,5],labels:['1本','2本','3本','5本'],cur:m.target},
    {k:'cpu',label:'COMの人数',vals:S.quick?[1,2,3]:[0,1,2,3],labels:S.quick?['1','2','3']:['なし','1','2','3'],cur:m.cpu},{k:'lv',label:'COMの強さ',vals:[0,1,2],labels:LVN,cur:m.lv||0},{k:'cmd',label:'COMが 使うもの',vals:['any','p','t'],labels:['おまかせ','まる','ブロック'],cur:m.cmd},{k:'stg',label:'場所',vals:[-1,0,1,2,3,4],labels:['おまかせ',...STAGES.map(s=>s.n)],cur:m.stg}].filter(s=>m.cpu>0||!['lv','cmd'].includes(s.k)).map(s=>Object.assign(s,{dis:!host}));
  const share=S.online?`<button class="btn s" data-nav data-a="copy">招待リンクを コピー</button><a class="btn s" data-nav target="_blank" rel="noopener" href="https://line.me/R/msg/text/?${encodeURIComponent('ドロップ・バトルで遊ぼう！ '+url)}">LINEで 送る</a><span class="hint" id="cpm">${host?'あなたが ホスト':'ホスト：'+esc(m.hostName)+'さん'}</span>`:'';
  const o={title:S.online?`部屋 <span class="code">${esc(S.code)}</span>`:S.quick?'すぐ対戦':'みんなで',online:S.online,share,cards,settings:st,host,can:L.can,why:L.why,goLabel:'対戦 スタート',back:S.online?'部屋を出る':'もどる',note:m.st!=='lobby'?'いま 対戦中です。終わると 参加できます。':'',startKey:' ',
    drawCh:(c,ch)=>{const n=Object.values(S.players).find(p=>p.char===ch);c.save();c.translate(120,114);c.scale(.36,.36);drawChar2(c,ch,n&&n.ok&&!n.cpu?'c':'n');c.restore();},
    on:{join:()=>{const u=new Set(Object.values(S.local).map(l=>l.dev));addLocal(COARSE?'touch':S.online?(u.size?'kb2':'any'):u.has('kb1')?'kb2':'kb1');},char:(pid,d)=>{const p=S.players[pid];if(p&&!p.ok){upP(pid,{char:((p.char||0)+d+CHARS.length)%CHARS.length});snd('ui');}},ok:pid=>{const p=S.players[pid];if(p)setOk(pid,!p.ok);},rm:pid=>S.quick?leaveRoom(''):removeLocal(pid),
      sel:(k,d)=>{if(!host)return;const s=st.find(q=>q.k===k);snd('ui');db.update(rp('m'),{[k]:LK.step(s.vals,s.cur,d)});},go:lobbyGo}};
  const sc=ui.scrollTop;h(LK.html(o),'lob'+(S.quick?' quick':'')+(cards.length>2?' many':''));LK.bind(ui,o);ui.scrollTop=sc;const all=L.allOk&&L.can;if(all&&!lobbyScreen.was){LK.focusGo(ui,navEls,nav);markNav();}lobbyScreen.was=all;
  ui.querySelectorAll('[data-lkmd]').forEach(b=>b.onclick=()=>{const p=S.players[b.dataset.lkmd];if(p&&!p.ok)upP(b.dataset.lkmd,{md:b.dataset.v});});
  ui.querySelectorAll('button[data-hc]').forEach(b=>b.onclick=()=>upP(b.dataset.hc,{hc:(hcOf(b.dataset.hc)+1)%4}));
  on('copy',()=>{const ok=()=>{const e=ui.querySelector('#cpm');if(e)e.textContent='コピーしました';};try{navigator.clipboard.writeText(url).then(ok,()=>prompt('このリンクを送ってください',url));}catch(e){prompt('このリンクを送ってください',url);}});ui.querySelector('[data-back]').onclick=()=>leaveRoom('');}
function lobbyInput(){if(!S.meta||S.meta.st!=='lobby')return;for(const id in devs){if(id==='any'||id==='touch')continue;const d=devs[id],L=Object.keys(S.local),any=L.find(p=>S.local[p].dev==='any'),pid=any||L.find(p=>S.local[p].dev===id);
    if(!pid){if(d.pa&&!S.quick)addLocal(id);continue;}const p=S.players[pid];if(!p)continue;const gp=id.startsWith('gp'),back=gp?d.pb:d.pst;if(gp&&d.pst&&S.host&&lobbyInfo().can){lobbyGo();return;}
    if(p.ok){if(back){upP(pid,{ok:false});snd('back');}continue;}
    if(d.px){upP(pid,{char:((p.char||0)+d.px+CHARS.length)%CHARS.length});snd('ui');}if(d.py&&!d.a){upP(pid,{md:(p.md||'t')==='t'?'p':'t'});snd('ui');}
    if(d.pa){setOk(pid,true);snd('ok');}else if(back){if(S.quick)leaveRoom('');else removeLocal(pid);return;}}}
// 助言の 札（1人で COMに 負けた 時だけ）
const tipBox=(w)=>{const L=Object.keys(S.local);if(S.online||L.length!==1||L[0]===w||!G.why||G.mode==='score')return'';return`<section class="panel tip"><p>${G.why.t}</p>${G.why.od?`<button class="btn s" data-nav data-a="tipod">${G.why.od==='p'?'階段づみを れんしゅう':'お題で れんしゅう'}</button>`:''}</section>`;};
const tipOnClick=()=>{if(!ui.querySelector('[data-a=tipod]'))return;const E=navEls(),i=E.findIndex(e=>e.classList.contains('main'));if(i>=0){nav.i=i;markNav();}/* 連打で お題へ とばない */on('tipod',()=>{const m=G.why.od;TB.stop();leaveQuiet();if(m==='p')OD.start(20,null,'p');/* 階段づみから */else OD.go(m);});};
function endScreen(){scr='end';nav.i=0;nav.show=true;if(TB.on){G.active=false;touchEl.hidden=true;S.win=S.meta.win;TB.end(S.win);return;}const m=S.meta,w=m.win,ord=m.order.slice().sort((a,b)=>(m.wins[b]||0)-(m.wins[a]||0)),r=record(w);G.active=false;touchEl.hidden=true;S.win=w;V.confetti();
  const rk=r?`<section class="panel rkp${r.up?' up':''}"><div class="bigrk" style="--c:${r.ra.c}">${r.ra.n}</div><div class="rkb"><div class="bar"><i style="width:${Math.round(r.rb.i===r.ra.i?r.rb.k*100:0)}%;background:${r.ra.c}" data-w="${Math.round(r.ra.k*100)}"></i></div><p>${r.up?'<b class="upn">昇段！</b> ':''}${r.after>r.before?'＋'+(r.after-r.before):r.after<r.before?'−'+(r.before-r.after):r.hc?'ハンデありの 試合は 段位が うごきません':r.capped?'この強さで 上がれるのは ここまで':'±0'}${r.ra.next&&!r.hc?`　${r.ra.next}まで あと ${r.ra.left}`:''}</p></div></section>${r.news.length?`<div class="news">${r.news.map(n=>`<span>${n}</span>`).join('')}</div>`:''}${REC.d.st>1?`<div class="streak">${REC.d.st}連勝中！</div>`:''}`:'';
  h(`<div class="en"><h2>${esc(nameOf(w))}の 勝ち！</h2><p class="said">「${LINES.t[charOf(w)][LINES.keys.indexOf('win')]}」</p>
   <section class="panel"><table class="sc"><tr><th></th><th>勝ち</th><th>最大連鎖</th><th>コンボ</th><th>${G.mode==='score'?'スコア':'こうげき'}</th></tr>${ord.map(p=>{const q=sumOf(p);return`<tr class="${p===w?'w':''}"><td><i style="background:${PCOLR[m.order.indexOf(p)]}"></i>${esc(nameOf(p))}</td><td>${m.wins[p]||0}</td><td>${q.chain}</td><td>${q.combo}</td><td>${(G.mode==='score'?q.score:q.atk).toLocaleString()}</td></tr>`;}).join('')}</table></section>${tipBox(w)}${rk}
   <div class="row">${S.host?'<button class="btn main" data-nav data-a="again"><b>もう1戦！</b></button><button class="btn s" data-nav data-a="sel">えらび直す</button>':'<span class="hint">ホストが 次を えらんでいます…</span>'}<button class="btn s" data-nav data-back>${S.online?'部屋を出る':'おわる'}</button></div></div>`,'bare');
  setTimeout(()=>{const b=ui.querySelector('.bar i');if(b)b.style.width=b.dataset.w+'%';if(r&&r.up)snd('rankup');},500);
  tipOnClick();on('again',()=>{if(performance.now()-G.endT>350)hostStart();});on('sel',()=>{for(const pid in S.players){if(S.players[pid].cpu)S.db.remove(rp('p/'+pid));else upP(pid,{ok:false});}S.db.update(rp('m'),{st:'lobby',rd:null,win:null,cs:newSeed()});if(S.pub)S.pub.update({st:'lobby'});});G.endT=performance.now();ui.querySelector('[data-back]').onclick=()=>leaveRoom('');}
function pauseMenu(){G.menu=true;scr='pause';nav.i=0;nav.show=true;if(!S.online){G.pzAt=S.db.now();AUD.muffle(true);}for(const k in devs)devs[k].pst=devs[k].pa=devs[k].pb=false;
  h(`<div class="wrap nar"><h2>${S.online?'メニュー':'ひとやすみ'}</h2>${S.online?'<p class="hint">オンラインの間は 対戦は 止まりません</p>':''}<button class="btn main" data-nav data-back><b>つづける</b></button><section class="panel">${setRows()}</section><div class="row">${S.online?'':'<button class="btn s" data-nav data-a="re">はじめから</button>'}<button class="btn s" data-nav data-a="q">${S.online?'部屋を出る（負けになります）':'やめる'}</button></div></div>`,'dim');bindSet();
  const go=()=>{if(!S.online){G.pz+=S.db.now()-G.pzAt;AUD.muffle(false);}G.menu=false;scr='game';ui.hidden=true;ui.innerHTML='';G.guard=performance.now()+150;};ui.querySelector('[data-back]').onclick=go;on('re',()=>{go();hostStart();});on('q',()=>{G.menu=false;leaveRoom(null);});}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.active&&!S.online&&!G.menu&&scr==='game')pauseMenu();if(!document.hidden)AUD.unlock();});
// 画面を 見ていない間も オンラインの 対戦は すすめる
let awT=performance.now();setInterval(()=>{const t=performance.now(),d=Math.min(2.5,(t-awT)/1000);awT=t;if(document.hidden&&S.online&&G.active&&S.meta&&S.meta.st==='game')try{gameTick(d);}catch(e){console.error(e);}},250);
// ============ ループ ============
function resize(){V.resize(innerWidth,innerHeight,Math.min(3,devicePixelRatio||1),V.touch);}
addEventListener('resize',resize);
const VG={get on(){return G.active&&(scr==='game'||scr==='pause');},get busy(){return G.active&&elapsed()>0;},view:pid=>{const o=G.me[pid];if(o)return C.snap(o);const b=S.boards[pid];return b&&b.n===G.seed?b:{md:G.mds[pid]||'t',al:1,pd:0,f:'0'.repeat(G.mds[pid]==='p'?78:220),q:''};},live:pid=>{const o=G.me[pid];return o?o.f:null;},lock:pid=>{const o=G.me[pid];return o&&o.f.lockT?Math.min(1,o.f.lockT/C.TUNE.lock):0;},held:pid=>!!(G.me[pid]&&G.me[pid].f.held),get dead(){return G.dead;},get res(){return G.res;},get mode(){return G.mode;},get wins(){return S.meta&&S.meta.wins||{};},get target(){return S.meta&&S.meta.target||2;},
  get el(){return elapsed();},get time(){const t=Math.max(0,elapsed());return G.mode==='score'?Math.max(0,C.RULE.time-t):t;},get swapIn(){return G.mode==='swap'?C.SWAP_T-(Math.max(0,elapsed())%C.SWAP_T):null;},get label(){return G.mode==='score'?(C.fever()?'2倍タイム！':'のこり'):TB.on&&!TB.now().target?(TB.i+1)+'番 勝負':MODES[G.mode].n+' '+G.n+'本目';},get intro(){const m=S.meta;const lead=m&&m.order.some(p=>m.wins[p]===m.target-1)&&G.n>1;return[TB.on&&!TB.now().target?(TB.i+1)+'番 勝負':lead&&G.n>=m.target*2-1?'さいごの 1本！':G.n+'本目',TB.on?TB.now().n+'！':MODES[G.mode].i];},
  arrive:s=>snd(s.n>=30?'hit3':s.n>=12?'hit2':'hit1',{p:pan(s.to)}),
  scene:(v,R,dt)=>{const W=R.W,H=R.H,t=v.t;if(scr==='title'&&titleScreen.c){const tall=W<H*1.1,L=titleScreen.c,hh=tall?H*.30:H*.60;const spot=tall?[[.5,1,1],[.2,.985,.8],[.8,.985,.8]]:[[.52,1.0,1],[.70,1.02,1.04],[.88,1.0,.96],[.61,.86,.62],[.79,.86,.62]];for(const k of spot.map((s,i)=>i).sort((a,b)=>spot[a][1]-spot[b][1])){const[x,y,z]=spot[k],bl=(t*.7+k*1.7)%4.1<.13,j=Math.max(0,Math.sin(t*2.2+k*1.3))*H*.008;R.spr(R.soft,W*x-hh*z*.34,H*y-hh*z*.10,hh*z*.68,hh*z*.13,{col:'#140a28',a:.4});v.stand(L[k],bl?'b':(Math.floor(t/3.2+k*.37)%5===k?'c':'n'),W*x,H*y-j,hh*z);}}
    if(scr==='end'&&S.win){const tall=W<H*1.1,hh=tall?H*.34:H*.78;v.chS=Math.min(1.25,hh/770);const j=Math.abs(Math.sin(t*5))*H*.02;const x=tall?W*.5:W*.25,y=tall?H*.36:H*.99;R.glow(x,y-hh*.5,hh*.8,'#ffcf70',.5,1);R.spr(R.soft,x-hh*.34,y-hh*.12,hh*.68,hh*.14,{col:'#140a28',a:.45});v.stand(charOf(S.win),'w',x,y-j,hh);}}};
let lastTs=0;
function frame1(ts,dt){readDevs(dt);if(G.active&&S.meta&&S.meta.st==='game'){if(!G.menu&&scr==='game')for(const pid in S.local){const d=devOf(pid);if(d&&d.pst){pauseMenu();break;}}
    if(G.guard&&performance.now()<G.guard)for(const k in devs){const d=devs[k];d.pu=d.pcw=d.pccw=d.phold=d.pit=false;}
    if(!G.menu||S.online)gameTick(dt);if(G.res&&!(G.menu&&!S.online))G.res.t+=dt;}
  if(scr==='lobby')lobbyInput();if(OD.on)OD.tick(dt);else if(scr!=='game'&&!KEYC.tick())navStep();V.draw(G.menu&&!S.online?0:dt,OD.on?OD.vg:VG);}
function frame(ts){const dt=Math.min(.1,(ts-lastTs)/1000||0);lastTs=ts;if(!window.__manual)try{frame1(ts,dt);}catch(e){console.error(e);if(!frame.err){frame.err=1;setTimeout(()=>{throw e;});}}requestAnimationFrame(frame);}
// 絵の中で 使う字の 書体を 先に 読む（読めたら 字を 作り直す）
(()=>{const f=document.fonts;if(!f||!f.load)return;const big='0123456789+−-勝ち負けまけ引き分け本目さいごのスタートれんさコンボテトラダブルトリプルＴTスピンぜんけしはねかえし！つぶれたガードせいかい！ぜんぶとけた！おしい！もう1かい！'+Object.values(C.ITEMS).map(i=>i.n).join(''),all=[...new Set(big+LINES.t.flat().join('')+CHARS.map(c=>c.name+c.en).join('')+Object.values(MODES).map(m=>m.n+m.i).join('')+'つぎ最大こうげきアップだんだん強くなるよ数列連問お題に ちょうせん列いちどに回つづけてまわして入れよう番勝負型屋相手'+TABI.map(e=>e.n).join('')+'うけるじゃま%得点倍称号「」だったけしたライン弱い普通強オンラインあなたキーボード左右コントローラー先取')].join('');
  Promise.all([f.load('400 40px "Dela Gothic One"',big),f.load('800 40px "M PLUS Rounded 1c"',all)]).then(()=>{for(const v of V.R.txc.values())V.R.del(v.t);V.R.txc.clear();}).catch(()=>{});})();
applySet();titleScreen();if(QS.get('room'))onlineScreen();else if(NetDB.hub.isHost&&NetDB.hub.code)setTimeout(()=>{onlineScreen();const b=ui.querySelector('[data-a=make]');if(b)b.click();},300);requestAnimationFrame(frame);
window.__f={S,G,V,openRoom,hostStart,get scr(){return scr;},rp,elapsed,step:(dt,n)=>{for(let i=0;i<(n||1);i++)frame1(performance.now(),dt);},SET};
