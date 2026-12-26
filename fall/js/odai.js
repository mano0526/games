// お題：「あと1手で 3れんさ」を その場で ためす 練習。g＝盤面（下の段が うしろ、左上の 0 は はぶく）・p＝つぎつぎ 出る組・k＝めあて（c れんさ／a ぜんぶ消す／j じゃまを全部消す）・n＝れんさの数・s＝答え [左から何列目, 向き]
// さがす道具は fall-src/odai/gen.mjs → pick.mjs、直したら 必ず node fall-src/odai/check.mjs（ならび順は 記録と つながるので かえない）
'use strict';
const ODAI=[
{g:'111022',p:[[1,3]],k:'c',n:1,s:[[2,0]]},
{g:'002200221100',p:[[1,1]],k:'c',n:2,s:[[4,0]]},
{g:'110200132200343140',p:[[1,2]],k:'c',n:2,s:[[2,0]]},
{g:'100000220000210000121100134400211100',p:[[1,1]],k:'c',n:3,s:[[1,1]]},
{g:'000001000021003092033012099132',p:[[1,3]],k:'j',n:0,s:[[3,0]]},
{g:'000010000020000210022112023323044432',p:[[2,2]],k:'c',n:3,s:[[5,0]]},
{g:'000010000220000120000330002231023322',p:[[2,1]],k:'a',n:0,s:[[1,1]]},
{g:'000010000010000020000330003220031124033194',p:[[3,3]],k:'c',n:4,s:[[3,0]]},
{g:'000110002342002232104334',p:[[1,1],[1,2]],k:'c',n:3,s:[[1,1],[2,0]]},
{g:'000010000020000120222112313223421114',p:[[2,1]],k:'c',n:4,s:[[2,0]]},
{g:'990100120100120190131930233133124141',p:[[1,3]],k:'j',n:0,s:[[2,0]]},
{g:'011000012340321142412241',p:[[1,4],[4,1]],k:'c',n:4,s:[[4,3],[5,3]]},
{g:'000010000010000012000121020133041444142233',p:[[1,4]],k:'c',n:5,s:[[2,0]]},
{g:'100000120000120133233414211144233311',p:[[1,3],[2,3]],k:'a',n:0,s:[[3,3],[1,1]]},
{g:'100000230000230000430010414010313013444124223134',p:[[1,3],[1,3]],k:'c',n:5,s:[[2,1],[3,1]]},
{g:'010000010000213000933000411000341301114404341104334211',p:[[1,4]],k:'c',n:6,s:[[4,0]]},
{g:'000001220009230423331412911432229142191144',p:[[1,2],[1,3]],k:'j',n:0,s:[[4,3],[3,3]]},
{g:'000010220310420420940220239110234222',p:[[4,2],[3,2]],k:'c',n:6,s:[[5,3],[2,2]]},
{g:'000100020344014431022142123142112243332323',p:[[2,1],[1,2],[2,3]],k:'c',n:6,s:[[4,0],[3,0],[0,0]]},
{g:'100002300032330411420144223124443121411331333131',p:[[2,3],[4,2]],k:'a',n:0,s:[[5,3],[3,3]]}];
// ==== 進行（V・S・G・C・snd などは main.js の 物。よばれる時には ある）
const OD=(()=>{const N=ODAI.length,KEY='fb_od',el=document.getElementById('od');let D={d:{}};try{Object.assign(D,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){}};
const cnt=()=>ODAI.filter((q,i)=>D.d[i]).length,goal=q=>q.k==='a'?'ぜんぶ けそう！':q.k==='j'?'じゃまを ぜんぶ けそう！':q.n===1?'4つ つなげて けそう！':q.n+'れんさ を つくろう！',mini=q=>q.k==='a'?'ぜんぶ':q.k==='j'?'じゃま':q.n===1?'けす':q.n+'れんさ';
const O={on:false,i:0,o:null,st:'play',t:0,miss:0,hint:false,cnt,get N(){return N;}};let acc=0,q={},best=0,used=0,exp=[],bgi=-1;
// 盤面の 色は お題ごとに ずらす（いつも 同じ色に ならないように）
const col=v=>v===0||v===9?v:(v-1+O.i)%5+1;
function drop(g,x,r,a,b){const o=C.POFF[r],top=c=>{let y=12;while(y>=0&&g[y*6+c])y--;return y;},x2=x+o[0],n=Array.from(g);let c=[];if(!o[0]){const t=top(x);c=[[t*6+x,r===2?b:a],[(t-1)*6+x,r===2?a:b]];}else c=[[top(x)*6+x,a],[top(x2)*6+x2,b]];for(const[i,v]of c)n[i]=v;return{g:n,c};}
function build(){const Q=ODAI[O.i],o=C.newOwner('me','p',1,'vs'),f=o.f;C.setRule({mode:'odai',time:0});f.g.set([...Q.g.padStart(78,'0')].map(c=>col(+c)));f.q=Q.p.map(p=>p.map(col));while(f.q.length<9)f.q.push([0,0]);O.o=o;O.st='play';O.t=0;best=0;used=0;acc=0;q={};O.dropId=0;
  // 答えの とおりに すすんだ時の 盤面（ヒントを 出せるかを 見る）
  exp=[f.g.join('')];let g=Array.from(f.g);Q.s.forEach(([x,r],k)=>{const n=Uint8Array.from(drop(g,x,r,...f.q[k]).g);g=Array.from(Com.sim(n).g);exp.push(g.join(''));});
  const P=V.P.me;if(P){P.vx=null;P.wob={};P.ko=null;P.sw=.22;P.cnt=0;}hud();}
function hud(){const Q=ODAI[O.i],left=Math.max(0,Q.p.length-used),k=(a,t,key,c)=>`<button data-o="${a}" tabindex="-1" class="${c||''}">${t}${COARSE?'':`<kbd>${key}</kbd>`}</button>`;
  el.innerHTML=`<div class="odh"><span class="odno">お題 ${O.i+1}<small>/${N}</small>${D.d[O.i]?'<i>とけた</i>':''}</span><b>${goal(Q)}</b><span class="odn">${O.st==='win'?'せいかい！':`あと <em>${left}</em> 手`}</span></div><div class="odb">${O.st==='win'?k('next',O.i<N-1?'つぎの お題':'さいごの お題 クリア！','Enter','go'):COARSE?'':k('re','やり直す','C')+k('hint',O.hint?'ヒント表示中':'ヒント','V',O.miss>=3&&!O.hint?'call':'')}${COARSE?'':k('list','お題を えらぶ','Esc')}</div>`;touchEl.classList.toggle('call',O.miss>=3&&!O.hint&&O.st!=='win');}
el.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();AUD.init();const a=b.dataset.o;if(a==='re'){snd('back');build();}else if(a==='hint')hint();else if(a==='next')next();else list();});
function hint(){if(O.st!=='play')return;const f=O.o.f;if(!O.hint){O.hint=true;snd('getitem');}else snd('ui');if(f.g.join('')!==exp[used]||f.ph!=='play')build();else hud();}
O.start=(i,ch)=>{if(!O.on){O.ch=ch!=null?ch:LAST.char!=null?LAST.char:Math.floor(Math.random()*CHARS.length);}O.on=true;scr='odai';O.i=i;O.miss=0;O.hint=false;S.local={me:{dev:'any'}};S.players={me:{name:'あなた',char:O.ch}};S.quick=true;S.online=false;S.meta=null;G.active=false;G.menu=false;G.mode='vs';G.sum={};G.dead={};G.order=['me'];ui.hidden=true;ui.innerHTML='';el.hidden=false;
  const b=Math.floor(i/4)%STAGES.length;if(b!==bgi||V.stage!==b){V.setStage(b);bgi=b;AUD.bgm(STAGES[b].k);}touchEl.hidden=!COARSE;touchEl.classList.remove('item');touchEl.classList.add('od');V.touch=COARSE;V.soloTop=COARSE?76:112;V.players([{pid:'me',me:true,name:CHARS[O.ch].name,char:O.ch,ci:0,md:'p',sub:'お題に ちょうせん'}]);resize();build();};
// はじめて おした時は すぐ 1問目。つづきなら まだの お題から
O.go=()=>{const i=ODAI.findIndex((q,i)=>!D.d[i]);if(i<0)list();else O.start(i);};
O.stop=()=>{O.on=false;O.o=null;el.hidden=true;el.innerHTML='';touchEl.hidden=true;touchEl.classList.remove('od','call');V.touch=false;S.local={};S.players={};S.quick=false;};
function next(){if(O.st!=='win')return;snd('ok');if(O.i<N-1)O.start(O.i+1);else list();}
function list(){O.stop();scr='odlist';const n=cnt(),nx=ODAI.findIndex((q,i)=>!D.d[i]);nav.i=nx<0?0:nx;
  h(`<div class="wrap"><h2>${n>=N?'お題 ぜんぶ とけた！':'お題'}</h2><p class="hint">${n} / ${N} とけた　・　どれからでも あそべます</p><div class="odl">${ODAI.map((q,i)=>`<button class="btn${D.d[i]?' ok':''}${i===nx?' nx':''}" data-nav data-i="${i}"><b>${i+1}</b><span>${mini(q)}</span><small>${D.d[i]?(D.d[i]===1?'★ 自力で':'☆ とけた'):q.p.length+'手'}</small></button>`).join('')}</div><div class="row"><button class="btn s" data-nav data-back>もどる</button></div></div>`);
  ui.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>O.start(+b.dataset.i));ui.querySelector('[data-back]').onclick=titleScreen;}
O.list=list;
function judge(){const Q=ODAI[O.i],f=O.o.f,g=f.g,ok=Q.k==='c'?best>=Q.n:best>0&&(Q.k==='a'?g.every(v=>!v):!g.includes(9)),l=V.loc('me'),u=l.u,X=l.bx+5*u,Y=l.by+8.5*u;
  if(ok){O.st='win';O.t=0;f.cur=null;const a=cnt(),old=D.d[O.i];D.d[O.i]=O.hint&&old!==1?2:1;save();const n=cnt(),news=n>a?REC.odai(n):[];V.call(l,X,Y,n>=N&&n>a?'ぜんぶ とけた！':'せいかい！',2,news.length?news[0]:n>a?n+'問 とけた！':'',{stay:1,d:1.9});V.confetti();V.ring(X,Y,u*12,'#ffe9a0');V.shake(.45);V.zoom=1;V.P.me.cut=1;V.face('me','w',2.4);snd(news.length?'fanfare':'win');say('me',Math.random()<.5?'big':'win',4,2.2);hud();return true;}
  if(used>=Q.p.length||!O.o.al){O.st='miss';O.t=0;f.cur=null;O.miss++;const near=Q.k==='c'?best>=Math.max(1,Q.n-1):best>0;V.call(l,X,Y,near?'おしい！':'もう1かい！',1,Q.k==='c'&&best?best+'れんさ だった':'',{stay:1,d:.95,col:'#cfe6ff'});V.face('me',near?'c':'s',.9);snd('no');hud();return true;}return false;}
O.tick=dt=>{if(!O.on||!O.o)return;const d=devs.any||{};O.t+=dt;
  if(d.pst){list();return;}if(O.st==='win'){if(O.t>.5&&(d.pa||d.pcw||d.pu)||O.t>3.2)next();return;}
  if(d.phold){snd('back');build();return;}if(d.pit){hint();return;}
  if(O.st==='miss'){if(O.t>.95||O.t>.2&&(d.pa||d.pcw||d.pu||d.pccw))build();return;}
  for(const k of['pu','pcw','pccw'])if(d[k])q[k]=true;acc+=dt;const ST=1/120,o=O.o;let n=Math.min(14,Math.floor(acc/ST));acc=Math.min(acc-n*ST,ST);
  while(n-->0){const f=o.f;if(q.pu&&f.cur)O.dropId=f.cur.id;C.step(o,{x:d.x,soft:!!d.d||!!f.cur&&O.dropId===f.cur.id,cw:q.pcw,ccw:q.pccw},ST);q={};if(!o.al){judge();return;}if(f.ph==='play'&&O.wait){O.wait=false;if(judge())return;}}};
// main.js の gameEv から（れんさの 数・置いた数）
O.ev=(k,v)=>{if(k==='lock'){used++;O.wait=true;hud();}else if(k==='chainend')best=Math.max(best,v.n);};
O.vg={on:true,busy:false,calm:true,view:()=>O.o?C.snap(O.o):null,live:()=>O.o?O.o.f:null,lock:()=>{const f=O.o&&O.o.f;return f&&f.lockT?Math.min(1,f.lockT/C.TUNE.lock):0;},held:()=>false,dead:{},res:null,mode:'vs',wins:{},target:0,el:9,time:0,swapIn:null,label:'',intro:['',''],
  after:(v,l)=>{const f=O.o&&O.o.f;if(!O.hint||O.st!=='play'||!f||!f.cur||f.g.join('')!==exp[used])return;const Q=ODAI[O.i],cs=v.cs(l,'p'),R=v.R,p=.5+.5*Math.sin(v.t*6);for(const[i,c]of drop(f.g,...Q.s[used],f.cur.a,f.cur.b).c){const x=l.bx+(i%6)*cs,y=l.by+(Math.floor(i/6)-1)*cs+(l.oy||0);R.glow(x+cs/2,y+cs/2,cs*.8,PCOLS[c],.35+.3*p,1.2);R.spr(R.ring,x-cs*.1,y-cs*.1,cs*1.2,cs*1.2,{col:PCOLS[c],br:1.5,a:.7+.3*p});R.spr(v.ghost,x,y,cs,cs,{col:'#ffffff',a:.8});}}};
return O;})();
