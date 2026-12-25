// ガケップチ：本体（入力・画面・進行）
import {Match,FIGHTERS,KEYS,STAGES,cpuInput,NOIN} from './sim.js';
import {Gfx} from './gfx.js';
import * as AU from './audio.js';
import {LOG} from './log.js';
const $=s=>document.querySelector(s),ui=$('#ui'),hud=$('#hud'),H=hud.getContext('2d');const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('gk_'+k));localStorage.setItem('gk_'+k,JSON.stringify(v));}catch(e){return null;}};
const MIN='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif',GO='"Hiragino Sans","Yu Gothic UI","Noto Sans JP","Noto Sans CJK JP",sans-serif';
const PC=['#f0772b','#4f9fe0','#e6c23c','#5fc487'],COARSE=matchMedia('(pointer:coarse)').matches;
const set=Object.assign({q:COARSE?0:1,auto:1,bgm:5,sfx:8,shake:1},ls('set')||{});
const G=new Gfx($('#gl'));
// ---- 入力 ----
const ACT=[['a','攻撃'],['b','必殺'],['s','つよ攻撃'],['j','ジャンプ'],['g','守り']],DIRS=[['u','上'],['d','下'],['l','左'],['r','右']];
const DEFK={kb1:{u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',a:'KeyF',b:'KeyG',s:'KeyH',j:'Space',g:'ShiftLeft'},kb2:{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',a:'KeyJ',b:'KeyK',s:'KeyL',j:'Enter',g:'KeyU'},pad:{a:[0],b:[1],s:[5,7],j:[2,3],g:[4,6]}};
let KM=Object.assign(structuredClone(DEFK),ls('keys')||{});
const down=new Set();let capture=null;
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;AU.init();if(capture){e.preventDefault();if(e.code!=='Escape'){const c=capture;capture=null;c(e.code);}else{capture=capPad=null;show();}return;}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab','Enter'].includes(e.code))e.preventDefault();if(!e.repeat)down.add(e.code);if(!e.repeat)key(e.code);});
addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>down.clear());addEventListener('pointerdown',()=>{AU.init();},true);
const T_={x:0,y:0,a:0,b:0,s:0,j:0,g:0};
const kb=k=>{const m=KM[k],d=c=>down.has(m[c])?1:0;return{x:d('r')-d('l'),y:d('u')-d('d'),a:d('a'),b:d('b'),s:d('s'),j:d('j'),g:d('g')};};
const pads=()=>[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected);
function pad(p){const b=i=>p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.4)?1:0;const o={};for(const k in KM.pad)o[k]=KM.pad[k].some(b)?1:0;let x=p.axes[0]||0,y=-(p.axes[1]||0);if(Math.abs(x)<.25)x=0;if(Math.abs(y)<.3)y=0;x+=b(15)-b(14);y+=b(12)-b(13);o.x=clamp(x,-1,1);o.y=clamp(y,-1,1);return o;}
const merge=(a,b)=>{const o={};for(const k in NOIN)o[k]=k==='x'||k==='y'?clamp(a[k]+b[k],-1,1):a[k]||b[k]?1:0;return o;};
function read(dev,solo){if(dev==='touch')return{...T_};if(dev==='kb1')return solo?merge(kb('kb1'),kb('kb2')):kb('kb1');if(dev==='kb2')return kb('kb2');if(dev.startsWith('pad')){const p=pads().find(q=>'pad'+q.index===dev);return p?pad(p):{...NOIN};}return{...NOIN};}
const devName=d=>d==='kb1'?'キーボード左':d==='kb2'?'キーボード右':d==='touch'?'タッチ':/Remote/i.test(pads().find(q=>'pad'+q.index===d)?.id||'')?'オンライン':'コントローラー'+(+d.slice(3)+1);
// タッチ
if(COARSE){const t=$('#touch');const add=(n,s,k)=>{const e=document.createElement('div');e.textContent=n;Object.assign(e.style,s);t.append(e);if(k){const f=v=>ev=>{ev.preventDefault();T_[k]=v;e.classList.toggle('on',!!v);if(v)AU.init();};e.onpointerdown=f(1);e.onpointerup=e.onpointercancel=e.onpointerleave=f(0);}return e;};
 const st=add('',{left:'5vw',bottom:'7vh',width:'34vmin',height:'34vmin'}),kn=document.createElement('div');Object.assign(kn.style,{width:'13vmin',height:'13vmin',position:'absolute',pointerEvents:'none'});st.append(kn);const mv=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}T_.x=Math.abs(x)<.22?0:x;T_.y=Math.abs(y)<.35?0:y;kn.style.transform=`translate(${x*10}vmin,${-y*10}vmin)`;};st.onpointerdown=e=>{e.preventDefault();st.setPointerCapture(e.pointerId);mv(e);};st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))mv(e);};st.onpointerup=st.onpointercancel=()=>{T_.x=T_.y=0;kn.style.transform='';};
 const B=(n,r,b,z,k)=>add(n,{right:r+'vmin',bottom:b+'vmin',width:z+'vmin',height:z+'vmin'},k);B('攻撃',24,6,17,'a');B('必殺',5,12,16,'b');B('つよ',21,25,15,'s');B('とぶ',4,30,15,'j');B('守り',42,5,13,'g');const ps=add('Ⅱ',{left:'max(3vmin,env(safe-area-inset-left))',top:'3vmin',width:'9vmin',height:'9vmin'});ps.onpointerdown=e=>{e.preventDefault();pause();};}
// ---- 進行 ----
let scr='load',M=null,run=null,sub='',cur=0,portr={},SEL=null,intro=0,over=0,banner=null,names=[],arc=null,acc=0,lastT=0,cams=null;
const slots=()=>SEL.s.filter(s=>s);
const btn=(id,t,s='')=>`<button class="mi" data-n data-act="${id}">${t}${s?`<small>${s}</small>`:''}</button>`;
const opt=(k,l,v)=>`<div class="row" data-n data-opt="${k}"><span class="l">${l}</span><i data-d="-1">◀</i><span class="v">${v}</span><i data-d="1">▶</i></div>`;
const SCR={
 load:()=>`<div class="load"><h1 class="logo">ガケ<b>ップチ</b></h1><div><b></b></div></div>`,
 title:()=>`<div class="title"><h1 class="logo">ガケ<b>ップチ</b></h1><p class="tag">相手を場外へ ふっとばせ。<br>崖ぎわに立つほど、強くなる。</p>${btn('quick','すぐ あそぶ','COMと1対1')}${btn('vs','みんなで 対戦','4人まで・オンラインは右上')}${btn('arcade','勝ち抜き','1人で6連戦'+(ls('arc')?`　最高 ${ls('arc')}勝`:''))}${btn('train','練習')}${btn('how','あそびかた')}${btn('set','せってい')}${btn('log','更新履歴',LOG[0][0].split('　')[1])}${btn('home','ゲーム一覧へ')}</div>`,
 how:()=>`<div class="panel"><h2>あそびかた</h2><p>攻撃を当てると 相手の「ひび」がふえる。ひびが多いほど 遠くへとぶ。画面の外まで とばせば 勝ち。</p>
 <h3>崖ぎわの力</h3><p>ステージの はしに立つほど 攻撃が強くなる（最大1.35倍）。石のすきまが 赤く光ったら 合図。落ちやすいけれど、いちばん強い場所。</p>
 <h3>雪夜の鐘楼の 大鐘</h3><p>まん中の鐘が 灯っている間に たたくと、鳴らした人以外を みんな外へ おし出す（守っていれば 小さく すむ）。一度 鳴らすと 9秒 休む。</p>
 <h3>うごき</h3><ul><li>攻撃・必殺・つよ攻撃は、上下左右と組み合わせて 別の技になる</li><li>つよ攻撃は 押しっぱなしで ためられる</li><li>落ちそうなときは「上＋必殺」で とびあがる。崖の はしには つかまれる</li><li>守り中に 左右＝ころがる、下＝その場でよける、攻撃＝くずし（守っている相手に きく）</li><li><b>見切り</b>：当たる直前に守ると はじき返す。<b>崖ぎわなら 覚悟が2倍</b> たまる。連打では出ない</li><li>下で 木の台から おりる。空中で下＝はやく落ちる</li><li>白い線（覚悟）がいっぱいで「守り＋必殺」＝奥義</li></ul>
 <h3>キーボード（1人）</h3><p>移動 WASD か 矢印　攻撃 F か J　必殺 G か K　つよ H か L　ジャンプ Space　守り 左Shift か U　ポーズ Esc</p><h3>コントローラー</h3><p>攻撃 A　必殺 B　ジャンプ X・Y　つよ RB・RT　守り LB・LT　ポーズ START</p>${btn('back','もどる')}</div>`,
 log:()=>`<div class="panel"><h2>更新履歴</h2>${LOG.map(([h,l])=>`<h3>${h}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}${btn('back','もどる')}</div>`,
 set:()=>`<div class="panel"><h2>せってい</h2>${opt('q','画質',['軽い（720p）','標準（1080p）','高い（1440p）'][set.q])}${opt('auto','重いとき 自動で軽くする',set.auto?'する':'しない')}${opt('bgm','曲の大きさ',set.bgm)}${opt('sfx','効果音の大きさ',set.sfx)}${opt('shake','画面の ゆれ',set.shake?'あり':'なし')}${btn('keys','操作を かえる')}${btn('full','全画面 きりかえ')}${btn('back','もどる')}</div>`,
 keys:()=>`<div class="panel"><h2>操作を かえる</h2>${['kb1','kb2'].map(k=>`<h3>${k==='kb1'?'キーボード左':'キーボード右'}</h3>`+[...DIRS,...ACT].map(([a,l])=>`<div class="row" data-n data-key="${k}.${a}"><span class="l">${l}</span><span class="v">${KM[k][a].replace(/^Key|^Arrow/,'')}</span></div>`).join('')).join('')}<h3>コントローラー</h3>${ACT.map(([a,l])=>`<div class="row" data-n data-key="pad.${a}"><span class="l">${l}</span><span class="v">ボタン ${KM.pad[a].join('・')}</span></div>`).join('')}${btn('keyreset','はじめの設定に もどす')}${btn('back','もどる')}</div>`,
 sel:()=>{const n=slots().length,hu=SEL.s.filter(s=>s&&!s.cpu),can=n>=(SEL.mode==='vs'?2:1)&&hu.every(s=>s.ok);return`<div class="sel"><div class="cards">${SEL.s.map((s,i)=>{if(!s)return SEL.mode!=='vs'?'<div></div>':`<div class="card off" data-join="${i}"><b>あいています</b><p>攻撃ボタンで 参加<br>クリックで COM</p></div>`;const c=FIGHTERS[s.key];return`<div class="card${s.ok||s.cpu?' rdy':''}" style="--c:${PC[i]}"><div class="who"><span>${s.cpu?'COM':(i+1)+'P　'+devName(s.dev)}</span><span><em>${c.diff}　</em><button class="x" data-rm="${i}">×</button></span></div><div class="nm"><button data-ch="${i},-1">◀</button>${c.name}<button data-ch="${i},1">▶</button></div><p class="g">○ ${c.good}</p><p class="b">△ ${c.bad}</p><button class="ok" data-ok="${i}">${s.cpu?'つよさ '+s.cpu:s.ok?'決定（もどす）':'これで決定'}</button></div>`;}).join('')}</div>
  <div class="bar">${btn('back','もどる')}${SEL.mode==='vs'?`<button class="mi" data-n data-opt2="rule">${SEL.time?'時間 '+SEL.time/60+'分':'残り '+SEL.stocks+'人'}</button>${SEL.s.includes(null)?'<button class="mi" data-n data-act="addcom">COMを ふやす</button>':''}`:''}${SEL.mode!=='arcade'?`<button class="mi" data-n data-opt2="stage">場所 ${SEL.stage<0?'おまかせ':STAGES[SEL.stage].short}</button>`:''}<button class="mi" data-n data-opt2="handi">おたすけ ${['なし','小','中','大'][SEL.handi]}</button><button class="mi go${can?'':' no'}" data-n data-act="go">${can?'闘う':n<2&&SEL.mode==='vs'?'あと1人 必要':'決定まち'}</button></div></div>`;},
 pause:()=>`<div class="panel"><h2>ひとやすみ</h2>${btn('resume','つづける')}${btn('retry','さいしょから')}${run?.mode==='train'?opt('tcpu','相手の うごき',['立つだけ','よわい','ふつう','つよい'][run.tc||0])+btn('thibi','ひびを 0に もどす'):''}${run&&run.mode!=='train'?opt('phandi','おたすけ（よわくなった人を 助ける）',['なし','小','中','大'][M?.f.find(f=>!f.cpu)?.handi||0]):''}${btn('set','せってい')}${btn('how','あそびかた')}${btn('title','タイトルへ')}</div>`,
 res:()=>{const L=[...M.f].sort((a,b)=>a.rank-b.rank),w=L[0];const lose=run.mode==='arcade'&&w.cpu;return`<div class="res"><div class="win" style="color:${PC[w.i]}">${FIGHTERS[w.key].name}<br>${arc&&arc.done?'全員に 勝利':'の 勝ち'}</div><table><tr><th></th><th>場外</th><th>落ちた</th><th>与えた ひび</th></tr>${L.map(f=>`<tr><td style="color:${PC[f.i]}">${f.cpu?'COM':(f.i+1)+'P'} ${FIGHTERS[f.key].name}</td><td>${f.kos}</td><td>${f.falls}</td><td>${Math.round(f.dealt)}</td></tr>`).join('')}</table>${run.mode==='arcade'?(lose?btn('retry','もう1回')+(arc.lose>=1?btn('easier','相手を よわくして もう1回'):''):arc.done?'':btn('next','つぎの 相手へ',`${arc.n}/6 勝`)):btn('retry','もう1回')}${btn(run.mode==='vs'?'reselect':'pick','闘士を えらぶ')}${btn('title','タイトルへ')}</div>`;}
};
function show(s,keep){if(s){if(s!==scr&&!keep)cur=0;scr=s;}ui.innerHTML=SCR[scr]?SCR[scr]():'';$('#touch').classList.toggle('on',COARSE&&scr==='play');nav(0);}
function navs(){return[...ui.querySelectorAll('[data-n]')];}
function nav(d){const L=navs();if(!L.length)return;cur=(cur+d+L.length)%L.length;L.forEach((e,i)=>e.classList.toggle('f',i===cur));if(d){AU.ui('mv');L[cur].scrollIntoView({block:'nearest'});}}
const back=[];const open=s=>{back.push(scr);show(s);};
function act(a){AU.ui('ok');switch(a){
 case'quick':{const k=ls('last')||'shigure';run={mode:'quick',pl:[{key:k,dev:defDev()},{key:KEYS.filter(x=>x!==k)[Math.random()*3|0],cpu:2}],opt:{stocks:2}};start();break;}
 case'vs':SEL={mode:'vs',s:[null,null,null,null],stocks:3,time:0,handi:0,stage:-1,...(ls('rule')||{})};SEL.s=[null,null,null,null];SEL.s[0]=mk(0,lastDev);selShow();break;
 case'arcade':case'train':case'pick':{const m=a==='pick'?run.mode:a;SEL={mode:m,s:[null,null,null,null],stocks:2,time:0,handi:0,stage:-1};SEL.s[0]=mk(0,lastDev);selShow();break;}
 case'reselect':for(const s of SEL.s)if(s)s.ok=!!s.cpu;selShow();break;
 case'addcom':{const i=SEL.s.indexOf(null);if(i>=0)SEL.s[i]={key:KEYS[(i+1)%4],cpu:2};selShow();break;}
 case'go':go();break;case'how':case'log':case'set':case'keys':open(a);break;
 case'back':if(scr==='sel'){show('title');bg();break;}{const p=back.pop()||'title';show(p);}break;
 case'home':location.href=window.NetDB?NetDB.hub.home():'index.html';break;
 case'resume':show('play');break;case'retry':if(run.mode==='arcade'&&over)arc.lose++;start(true);break;case'easier':arc.ease++;start(true);break;case'next':arcNext();break;
 case'title':back.length=0;arc=null;M=null;bg();AU.music('menu');show('title');break;
 case'full':document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();break;
 case'keyreset':KM=structuredClone(DEFK);ls('keys',KM);show();break;case'thibi':for(const f of M.f)f.hibi=0;show('play');break;}}
const rule=()=>ls('rule',{stocks:SEL.stocks,time:SEL.time,stage:SEL.stage});
function change(k,d){AU.ui('mv');const cyc=(v,n)=>(v+d+n)%n;switch(k){case'q':set.q=cyc(set.q,3);G.scaleK=1;G.setQ(set.q);break;case'auto':set.auto^=1;break;case'bgm':set.bgm=clamp(set.bgm+d,0,10);break;case'sfx':set.sfx=clamp(set.sfx+d,0,10);break;case'shake':set.shake^=1;break;case'tcpu':run.tc=cyc(run.tc||0,4);for(const f of M.f)if(f.i)f.cpu=[0,1,3,5][run.tc];break;case'phandi':for(const f of M.f)if(!f.cpu)f.handi=cyc(f.handi,4);break;
 case'rule':{const R=[[2,0],[3,0],[4,0],[5,0],[3,120],[3,180]];let i=R.findIndex(r=>r[0]===SEL.stocks&&r[1]===SEL.time);i=(i+d+R.length)%R.length;[SEL.stocks,SEL.time]=R[i];rule();break;}case'stage':SEL.stage=(SEL.stage+1+d+STAGES.length+1)%(STAGES.length+1)-1;if(SEL.mode==='vs')rule();if(SEL.stage>=0)G.loadStage(SEL.stage).then(()=>{if(scr==='sel')G.setStage(SEL.stage);}).catch(()=>{});break;case'handi':SEL.handi=cyc(SEL.handi,4);break;}
 AU.vol.m=set.bgm/10;AU.vol.s=set.sfx/10;AU.apply();ls('set',set);show(null,1);}
let lastDev='';const defDev=()=>lastDev||(COARSE?'touch':'kb1');
const mk=(i,d)=>({key:ls('last')||KEYS[(i+1)%4],dev:d||defDev(),ok:false});
ui.addEventListener('click',e=>{const q=s=>e.target.closest(s);let t;if(t=q('[data-ch]')){const [i,d]=t.dataset.ch.split(',').map(Number);chr(i,d);}else if(t=q('[data-rm]')){SEL.s[+t.dataset.rm]=null;AU.ui('no');selShow();}else if(t=q('[data-ok]')){const s=SEL.s[+t.dataset.ok];if(s.cpu)s.cpu=s.cpu%5+1;else s.ok=!s.ok;AU.ui('ok');selShow();}else if(t=q('[data-join]')){SEL.s[+t.dataset.join]={key:KEYS[(+t.dataset.join+1)%4],cpu:2};AU.ui('ok');selShow();}else if(t=q('[data-act]'))act(t.dataset.act);else if(t=q('[data-opt]'))change(t.dataset.opt,+(q('[data-d]')?.dataset.d||1));else if(t=q('[data-opt2]'))change(t.dataset.opt2,1);else if(t=q('[data-key]'))keycap(t);});
ui.addEventListener('pointermove',e=>{const t=e.target.closest('[data-n]');if(t){const i=navs().indexOf(t);if(i>=0&&i!==cur){cur=i;nav(0);}}});
function keycap(t){const [d,a]=t.dataset.key.split('.');t.querySelector('.v').textContent='押してください…';const done=c=>{ // もう使われているボタンなら 入れかえる（1つのボタンで 2つの技が出ないように）
  if(d==='pad'){const old=KM.pad[a];for(const k in KM.pad)if(k!==a&&KM.pad[k].includes(c)){KM.pad[k]=KM.pad[k].filter(n=>n!==c);if(!KM.pad[k].length)KM.pad[k]=[old.find(n=>n!==c)??old[0]];}KM.pad[a]=[c];}
  else{const old=KM[d][a];for(const q of['kb1','kb2'])for(const k in KM[q])if(KM[q][k]===c&&!(q===d&&k===a))KM[q][k]=old;KM[d][a]=c;}
  ls('keys',KM);AU.ui('ok');show();};if(d==='pad'){capture=()=>{capPad=null;show();};capPad=n=>{capPad=null;capture=null;done(n);};}else capture=done;}
let capPad=null;
function chr(i,d){const s=SEL.s[i];if(!s)return;s.key=KEYS[(KEYS.indexOf(s.key)+d+KEYS.length)%KEYS.length];if(!s.cpu)s.ok=false;AU.ui('mv');selShow();}
function selShow(){const L=SEL.s.map(s=>s);const P=L.filter(Boolean);M=new Match(P.length?P.map(s=>({key:s.key})):[{key:'shigure'}],{train:true,seed:1});M.f.forEach((f,j)=>{let n=-1;for(let q=0,c=-1;q<4;q++)if(L[q]&&++c===j)n=q;f.x=-4.2+n*2.8;f.dir=1;});if(!P.length)M.f[0].st='out';if(SEL.mode!=='vs')M.f[0].x=0;const sig=P.map(s=>s.key).join();if(selShow.s!==sig||run!==null&&selShow.r!==run){G.setFighters(M.f);selShow.s=sig;selShow.r=run;}else G.act.forEach((a,i)=>a.f=M.f[i]);cams={x:0,y:SEL.mode==='vs'?(hw>hh?-.25:1.05):.95,d:SEL.mode==='vs'?12.2:7.5};show('sel');AU.music('menu');}
function go(){const P=SEL.s.filter(Boolean);if(P.length<(SEL.mode==='vs'?2:1)||P.some(s=>!s.cpu&&!s.ok)){AU.ui('no');return;}const h=SEL.s.find(s=>s&&!s.cpu);if(h)ls('last',h.key);if(SEL.mode==='arcade'){arc={n:0,lose:0,ease:0,me:{...P[0]},order:[...KEYS].sort(()=>Math.random()-.5)};arcStart();return;}
 const pl=P.map(s=>({key:s.key,dev:s.dev,cpu:s.cpu||0,handi:s.cpu?0:SEL.handi}));if(SEL.mode==='train')pl.push({key:KEYS[(KEYS.indexOf(pl[0].key)+1)%4],cpu:0,dummy:1});run={mode:SEL.mode,pl,want:SEL.stage,opt:{stocks:SEL.stocks,time:SEL.time,train:SEL.mode==='train'}};start();}
function arcStart(){const n=arc.n;const foes=n<4?[arc.order[n]]:n===4?[arc.order[0],arc.order[1]]:['kurogane'];const lv=clamp(1+n-arc.ease*2,1,5);run={mode:'arcade',want:n%STAGES.length,pl:[{key:arc.me.key,dev:arc.me.dev,handi:SEL.handi+(arc.ease>1?1:0)},...foes.map(k=>({key:k,cpu:n===4?Math.max(1,lv-2):lv,handi:n===5&&!arc.ease?1:0}))],opt:{stocks:n===4?2:2}};start();}
function arcNext(){arcStart();}
// どのステージで闘うか：want＝0,1＝指定／-1＝おまかせ（前とちがう方）。まだ読めていなければ 読み終わるのを待つ
let lastSt=1;
function pickStage(w){const n=STAGES.length;let v=w>=0?w:(lastSt+1)%n;if(w<0&&!G.sets[v])v=0;return v;}
async function start(again){const v=again===true&&run.st!=null?run.st:pickStage(run.want??-1);if(!G.sets[v]){show('load');try{await G.loadStage(v);}catch(e){console.error(e);run.want=0;return start();}}lastSt=run.st=v;run.opt={...run.opt,stage:v};G.setStage(v);begin();}
function begin(){over=0;names=[];M=new Match(run.pl,run.opt);if(M.f.length===2&&run.mode!=='train'){}G.setFighters(M.f);{const hs=M.f.filter(f=>!f.cpu);tut=hs.length===1&&!ls('tut')?{i:hs[0].i,d:{}}:null;}cams=null;intro=run.mode==='train'?1:78;banner=run.mode==='train'?null:{t:0,s:run.mode==='arcade'?`第${arc.n+1}戦`:'構え',d:48,sub:STAGES[run.st].name};acc=0;AU.music('fight');AU.setHeat(0);if(intro>1)AU.ui('count');show('play');if(window.__NP)try{__NP.onStart?.();}catch(e){}}
function bg(){ // タイトルの うしろでは COM同士が 闘う
 if(M?.demo&&G.sets[1]||run)G.setStage(G.sets[1]?1-G.sid:0);
 const a=[...KEYS].sort(()=>Math.random()-.5);M=new Match([{key:a[0],cpu:3},{key:a[1],cpu:3}],{train:true,stage:G.sid});M.demo=1;G.setFighters(M.f);cams=null;run=null;intro=0;over=0;}
function pause(){if(scr==='play'&&!over){AU.ui('ok');show('pause');}}
// ---- メニューの操作（キー・コントローラー共通） ----
function key(c){if(scr==='play'){if(c==='Escape'||c==='KeyP')pause();return;}if(scr==='load')return;const d=c==='KeyW'||c==='ArrowUp'?'u':c==='KeyS'||c==='ArrowDown'?'d':c==='KeyA'||c==='ArrowLeft'?'l':c==='KeyD'||c==='ArrowRight'?'r':c==='Enter'||c==='Space'||c===KM.kb1.a||c===KM.kb2.a?'a':c==='Escape'||c==='Backspace'||c===KM.kb1.b||c===KM.kb2.b?'b':'';if(!d)return;const dev=Object.values(KM.kb2).includes(c)&&!Object.values(KM.kb1).includes(c)?'kb2':'kb1';menu(d,dev,c);}
const ignore={};
function menu(d,dev,c){if(performance.now()<(ignore.t||0))return;if(scr==='sel'&&SEL){const hs=SEL.s.filter(s=>s&&!s.cpu),kbn=hs.filter(s=>s.dev.startsWith('kb')).length;let s=SEL.s.find(x=>x&&x.dev===dev);if(!s&&dev.startsWith('kb')&&kbn===1&&!(dev==='kb2'&&d==='a'&&c===KM.kb2.a&&SEL.mode==='vs'))s=hs.find(x=>x.dev.startsWith('kb'));
  if(!s){if(d==='a'){if(SEL.mode!=='vs'){if(SEL.s[0]){SEL.s[0].dev=dev;lastDev=dev;selShow();}return;}const i=SEL.s.indexOf(null);const j=i>=0?i:SEL.s.findIndex(x=>x.cpu);if(j>=0){SEL.s[j]={key:KEYS[(j+1)%4],dev,ok:false};AU.ui('ok');selShow();}}else if(d==='b'&&!hs.length)act('back');return;}
  lastDev=s.dev;const i=SEL.s.indexOf(s);if(!s.ok){if(d==='l'||d==='r')chr(i,d==='l'?-1:1);else if(d==='a'){s.ok=true;AU.ui('ok');selShow();cur=navs().length-1;nav(0);}else if(d==='b'){if(i===0)act('back');else{SEL.s[i]=null;selShow();}}return;}
  if(d==='b'){s.ok=false;selShow();return;}}
 if(dev)lastDev=dev;const e=navs()[cur];if(d==='u'||d==='d'){nav(d==='u'?-1:1);return;}if(d==='l'||d==='r'){const v=d==='l'?-1:1;if(e?.dataset.opt)change(e.dataset.opt,v);else nav(v);return;}
 if(d==='a'&&e){if(e.dataset.act)act(e.dataset.act);else if(e.dataset.opt)change(e.dataset.opt,1);else if(e.dataset.opt2)change(e.dataset.opt2,1);else if(e.dataset.key)keycap(e);ignore.t=performance.now()+120;}if(d==='b'){if(scr==='pause')act('resume');else if(scr==='title'||scr==='res')return;else act('back');ignore.t=performance.now()+120;}}
const pp={};
function padMenus(){for(const p of pads()){const o=pad(p),q=pp[p.index]||(pp[p.index]={}),st=p.buttons[9]?.pressed;const n={u:o.y>.5,d:o.y<-.5,l:o.x<-.5,r:o.x>.5,a:p.buttons[0]?.pressed,b:p.buttons[1]?.pressed,st};if(capPad){const i=p.buttons.findIndex(b=>b.pressed);if(i>=0&&!q.any&&i!==9){capPad(i);}q.any=i>=0;Object.assign(q,n);continue;}if(capture){Object.assign(q,n);continue;}
  if(scr==='play'){if(n.st&&!q.st)pause();}else for(const k of'udlrab')if(n[k]&&!q[k])menu(k,'pad'+p.index);else if(n[k]&&'ud'.includes(k)){q['h'+k]=(q['h'+k]||0)+1;if(q['h'+k]>24&&q['h'+k]%7===0)nav(k==='u'?-1:1);}else q['h'+k]=0;if(n.st&&!q.st&&scr!=='play'){if(scr==='pause')act('resume');else if(scr==='sel')go();else if(scr==='title')menu('a','pad'+p.index);}Object.assign(q,n);q.any=p.buttons.some(b=>b.pressed);}}
// ---- 1コマ ----
function step(){if(!M)return;let inp;if(scr==='sel'||(scr==='res'&&!M.demo)){inp=M.f.map(()=>NOIN);M.step(inp);M.ev.length=0;return;}
 if(intro>0&&!M.demo){intro--;if(intro===26){AU.ui('go');banner={t:0,s:'始め',d:36,big:1};}M.t++;if(intro>18){for(const f of M.f)f.t++;return;}}
 const kbn=run?run.pl.filter(p=>p.dev?.startsWith('kb')).length:0;const auto=window.__gkAuto;inp=M.f.map((f,i)=>{if(f.cpu)return cpuInput(M,f);if(auto){f.cpu=3;const o=cpuInput(M,f);f.cpu=0;return o;}return run?.pl[i]?.dev?read(run.pl[i].dev,kbn<2):NOIN;});if(!M.demo)tutStep(inp);if(run?.pl&&!auto)run.pl.forEach((p,i)=>{if(p.dev==='kb2'&&kbn<2)inp[i]=read('kb1',true);});M.step(inp);
 for(const e of M.ev){if(e.k==='hit')e.k_=Math.min(1.8,e.d/17);G.event(e,M);if(!M.demo||scr!=='title')AU.ev(e,M);if(M.demo)continue;if(e.k==='hit'){pop[e.o]=1;if(e.combo>2&&!M.f[e.f].cpu)names.push({f:e.f,s:e.combo+' 連',t:0});if(e.tip)names.push({f:e.f,s:'切っ先！',t:0});}if(e.k==='name'&&!M.f[e.f].cpu)names.push({f:e.f,s:e.name,t:0});if(e.k==='parry'){names.push({f:e.f,s:e.edge>.25?'崖ぎわ 見切り！！':'見切り！',t:0});pop[e.o]=1;}if(e.k==='bell')banner={t:0,s:'ごぉん',d:44,bell:1};if(e.k==='bellhit'&&!M.f[e.f].cpu)names.push({f:e.f,s:'おし出された！',t:0});if(e.k==='gbreak')names.push({f:e.f,s:'守り くずれ',t:0});if(e.k==='super')banner={t:0,s:M.f[e.f].c.m.X.name.replace('奥義・',''),d:44,sup:PC[e.f]};if(e.k==='ko'&&!M.over)banner={t:0,s:'場外',d:40,big:1};if(e.k==='over'&&!over){over=1;banner={t:0,s:'勝負あり',d:80,big:1};}}
 if(M.demo&&M.t>60*40&&M.stop===0){bg();}
 if(!M.demo){const mx=Math.max(...M.f.map(f=>f.hibi)),lo=M.f.some(f=>f.stocks===1&&!M.opt.train&&!M.opt.time);AU.setHeat(clamp(mx/150+(lo?.35:0),0,1));}
 if(over){over++;if(over===130&&scr==='play'){const w=M.f.find(f=>f.rank===1);if(run.mode==='arcade'&&!w.cpu){arc.n++;arc.lose=0;arc.done=arc.n>=6;if(arc.n>(ls('arc')||0))ls('arc',arc.n);}ignore.t=performance.now()+350;podium(w);show('res');AU.music('menu');}}}
// 結果：勝った人を 明るい場所へ 立たせて 正面から見せる
let podCam=null;
function podium(w){banner=null;names=[];M.shots.length=0;M.stop=0;for(const f of M.f){if(f===w)Object.assign(f,{x:-1.7,y:0,vx:0,vy:0,kx:0,ky:0,dir:1,st:'idle',t:0,ground:'main',move:null,inv:0,frz:0,flash:0,edge:0});else f.st='out';}podCam={x:hw>hh?-.35:-1.7,y:hw>hh?1.35:-.95,d:hw>hh?8.2:11.5,cut:1};G.cut?.();}
const pop=[0,0,0,0];
// ---- 画面の表示 ----
let hw=0,hh=0,dp=1;
function resize(){dp=Math.min(devicePixelRatio||1,2);hw=innerWidth;hh=innerHeight;hud.width=hw*dp;hud.height=hh*dp;G.size();}
addEventListener('resize',resize);
function txt(s,x,y,sz,col,al='center',ft=GO,w=700,ol=.16){H.font=`${w} ${sz}px ${ft}`;H.textAlign=al;H.textBaseline='alphabetic';if(ol){H.lineJoin='round';H.strokeStyle='rgba(8,10,13,.85)';H.lineWidth=sz*ol;H.strokeText(s,x,y);}H.fillStyle=col;H.fillText(s,x,y);}
const hot=v=>{const t=clamp(v/150,0,1);const a=[236,229,215],b=[245,160,60],c=[214,44,28];const m=(p,q,k)=>p.map((n,i)=>Math.round(n+(q[i]-n)*k));return`rgb(${t<.5?m(a,b,t*2):m(b,c,(t-.5)*2)})`;};
// 初めての人への操作案内：やった項目から消え、全部やったら 二度と出ない
const TUT=[['mv','移動'],['j','ジャンプ'],['a','攻撃'],['s','つよ攻撃'],['b','必殺'],['g','守り']];let tut=null;
const kname=c=>({Space:'空白',ShiftLeft:'左Shift',ShiftRight:'右Shift',Enter:'Enter',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'})[c]||c.replace(/^Key|^Digit/,'');
const PADN=['A','B','X','Y','LB','RB','LT','RT'];
function tutStep(inp){if(!tut)return;const o=inp[tut.i];if(!o)return;for(const [k] of TUT)if(!tut.d[k]&&(k==='mv'?Math.abs(o.x)>.4:o[k]))tut.d[k]=1;if(TUT.every(([k])=>tut.d[k])&&!tut.end){tut.end=1;ls('tut',1);AU.ui('ok');}if(tut.end&&++tut.end>90)tut=null;}
function drawTut(u){if(!tut||M.over||COARSE)return;const dv=run.pl[tut.i]?.dev||'kb1';const nm=k=>dv.startsWith('pad')?(k==='mv'?'スティック':PADN[KM.pad[k][0]]||'?'):k==='mv'?kname(KM[dv].l)+' '+kname(KM[dv].r):kname(KM[dv][k]);
 if(tut.end){txt('操作は これで全部。崖ぎわで戦うほど 強い',hw/2,hh-128*u,19*u,'#ffb27a','center',MIN);return;}
 const it=TUT.map(([k,l])=>{H.font=`700 ${15*u}px ${GO}`;const n=nm(k),a=H.measureText(n).width+16*u,b=H.measureText(l).width;return{k,l,n,a,b,w:a+b+30*u};});let W=it.reduce((q,i)=>q+i.w,0),x=hw/2-W/2,y=hh-132*u;H.fillStyle='rgba(12,16,19,.72)';H.fillRect(x-14*u,y-24*u,W+14*u,36*u);
 for(const i of it){const d=tut.d[i.k];H.globalAlpha=d?.28:1;H.fillStyle=d?'#5fc487':'#e9e2d4';H.fillRect(x,y-17*u,i.a,23*u);txt(d?'✓':i.n,x+i.a/2,y,15*u,'#14191d','center',GO,700,0);txt(i.l,x+i.a+7*u,y,15*u,'#e9e2d4','left',GO,700,0);H.globalAlpha=1;x+=i.w;}}
function drawHud(){H.setTransform(dp,0,0,dp,0,0);H.clearRect(0,0,hw,hh);if(!M||M.demo||!['play','pause','res'].includes(scr))return;const u=Math.min(hw/1280,hh/720,1.5)*(hw<900?1.25:1);
 if(scr!=='res'){const n=M.f.length,W=Math.min(228*u,(hw-20)/n-8),X0=hw/2-(W*n+12*u*(n-1))/2,Y=COARSE&&hw>hh?12*u:hh-104*u;
 M.f.forEach((f,i)=>{const x=X0+i*(W+12*u),c=PC[i];H.save();if(f.st==='out')H.globalAlpha=.3;const g=H.createLinearGradient(x,0,x+W,0);g.addColorStop(0,'rgba(10,13,16,.86)');g.addColorStop(1,'rgba(10,13,16,.30)');H.fillStyle=g;H.fillRect(x,Y+16*u,W,74*u);H.fillStyle=c;H.fillRect(x,Y+16*u,4*u,74*u);const p=portr[f.key];if(p){H.save();H.beginPath();H.rect(x+4*u,Y-2*u,80*u,92*u);H.clip();H.drawImage(p,x-2*u,Y-4*u,94*u,94*u);H.restore();}
  txt(f.cpu?'COM':(i+1)+'P',x+10*u,Y+86*u,13*u,c,'left');const v=Math.floor(f.hibi);pop[i]*=.86;const sz=(44+pop[i]*18)*u,jx=pop[i]>.05?(Math.random()-.5)*8*pop[i]*u:0;H.save();txt(v,x+W-34*u+jx,Y+62*u+jx,sz,hot(v),'right',MIN);txt('ひび',x+W-6*u,Y+62*u,12*u,'#a39b8c','right');H.restore();
  const bx=x+88*u,bw=W-96*u;H.fillStyle='rgba(233,226,212,.18)';H.fillRect(bx,Y+76*u,bw,5*u);const full=f.gauge>=100;H.fillStyle=full?`hsl(24,95%,${62+Math.sin(performance.now()/90)*16}%)`:'#e9e2d4';H.fillRect(bx,Y+76*u,bw*f.gauge/100,5*u);
  if(!M.opt.train){if(M.opt.time)txt(`${f.kos-f.falls>=0?'+':''}${f.kos-f.falls}`,bx,Y+34*u,16*u,'#e9e2d4','left');else for(let k=0;k<f.stocks;k++){H.fillStyle=c;H.beginPath();const sx=bx+5*u+k*14*u,sy=Y+28*u;H.moveTo(sx,sy-7*u);H.lineTo(sx+5*u,sy);H.lineTo(sx,sy+7*u);H.lineTo(sx-5*u,sy);H.fill();}}
  if(full&&!f.cpu)txt('奥義：守り＋必殺',x+W/2,Y+8*u,13*u,'#ffb27a');H.restore();});}
 if(M.opt.time){const s=Math.max(0,M.opt.time-Math.floor(M.t/60));txt(`${s/60|0}:${String(s%60).padStart(2,'0')}`,hw/2,44*u,s<11?46*u:32*u,s<11?'#f0772b':'#e9e2d4','center',MIN);}
 if(scr==='play')drawTut(u);
 // 名札・守りの量・画面の外の印
 if(scr==='play'&&!M.over)M.f.forEach((f,i)=>{if(f.st==='out')return;const [sx,sy]=G.toScreen(f.x,f.y+f.c.h+.42);let x=sx*hw,y=sy*hh;const [bx,by]=G.toScreen(f.x,f.y+1);if(bx<0||bx>1||by<0||by>1){const px=clamp(bx*hw,44*u,hw-44*u),py=clamp(by*hh,44*u,hh-150*u);H.fillStyle='rgba(10,13,16,.8)';H.beginPath();H.arc(px,py,31*u,0,7);H.fill();H.strokeStyle=PC[i];H.lineWidth=4*u;H.stroke();const p=portr[f.key];if(p){H.save();H.beginPath();H.arc(px,py,28*u,0,7);H.clip();H.drawImage(p,px-32*u,py-32*u,64*u,64*u);H.restore();}return;}
  txt((f.cpu?'COM':(i+1)+'P')+' ▾',x,y,14*u,PC[i]);if(f.st==='guard'||f.guard<99&&f.st!=='stun'){H.strokeStyle='rgba(10,13,16,.7)';H.lineWidth=6*u;H.beginPath();H.arc(x,y+16*u,9*u,0,7);H.stroke();H.strokeStyle=f.guard<35?'#e2453a':'#9fd0ff';H.lineWidth=4*u;H.beginPath();H.arc(x,y+16*u,9*u,-1.57,-1.57+6.283*f.guard/100);H.stroke();}
  if(f.edge>.25&&!f.cpu){txt('崖ぎわ ×'+(1+.35*f.edge).toFixed(2),x,y-18*u,15*u,'#ff9a55');}});
 for(const n of names){n.t++;const f=M.f[n.f],[sx,sy]=G.toScreen(f.x,f.y+f.c.h+.9);H.globalAlpha=clamp((46-n.t)/14,0,1);txt(n.s,sx*hw,sy*hh-n.t*.5*u-14*u,20*u,'#f3ead8','center',MIN);H.globalAlpha=1;}names=names.filter(n=>n.t<46).slice(-6);
 if(banner){const b=banner;b.t++;const q=b.t/b.d;if(q>=1)banner=null;else{const a=clamp((1-q)*4,0,1),s=1+Math.pow(1-Math.min(1,b.t/7),2)*1.1;H.save();H.globalAlpha=a;H.translate(hw/2,hh*(b.sup?.30:b.bell?.50:.40));if(b.sup){H.fillStyle='rgba(8,10,13,.72)';H.fillRect(-hw/2,-58*u,hw*Math.min(1,b.t/6),82*u);}H.scale(s,s);if(b.sub)txt(b.sub,0,50*u,26*u,'#e9e2d4','center',MIN,700,.14);txt(b.s,0,0,(b.big?104:b.sup?62:72)*u,b.sup||(b.bell?'#ffd9a0':'#f3ead8'),'center',MIN,700,.09);H.restore();}}
 if(M.opt.train&&run.pl[0].key){txt(COARSE?'練習中　左上の Ⅱ で メニュー':'練習中　Esc で メニュー',hw/2,COARSE&&hw>hh?132*u:30*u,15*u,'#e9e2d4');}}
let ft=16,slow=0;
function loop(t){requestAnimationFrame(loop);let dt=(t-lastT)/1000;lastT=t;if(!(dt>0))return;if(dt>.25)dt=.05;padMenus();
 if(scr!=='pause'&&!(back.length&&back[0]==='pause')){acc+=dt;let n=0;while(acc>=1/60-.001&&n<4){acc-=1/60;step();n++;}if(n>=4)acc=0;}
 if(scr==='load')return;G.noShake=!set.shake;if(!set.shake)G.shake=0;const paused=scr==='pause'||back[0]==='pause';G.frame(M,paused?0:Math.min(dt,.05),{cam:scr==='sel'?cams:scr==='res'&&!M?.demo?podCam:scr==='title'||M?.demo?{x:clamp((M.f[0].x+M.f[1].x)/2,-6,6)-(hw>hh?3.2:0),y:2.6,d:18.5}:null,mode:scr==='sel'?'sel':'',snap:intro===77||(scr==='res'&&podCam?.cut&&!(podCam.cut=0))});drawHud();
 // 重いときは 描く細かさを 自動で下げる
 if(set.auto&&document.visibilityState==='visible'){ft+=(dt*1000-ft)*.04;if(ft>21&&t-slow>2500&&G.scaleK>.5){G.scaleK*=.85;slow=t;G.size();}else if(ft<17.2&&t-slow>14000&&G.scaleK<1&&!loop.up){loop.up=1;G.scaleK=Math.min(1,G.scaleK/.9);slow=t;G.size();}}}
window.__gk={G,get M(){return M;},get scr(){return scr;},act,show,start,setRun(r){run=r;},step,SEL:()=>SEL,FIGHTERS};
(async()=>{show('load');AU.vol.m=set.bgm/10;AU.vol.s=set.sfx/10;const P=G.pose;G.q=set.q;try{await G.load(p=>{const b=ui.querySelector('.load b');if(b)b.style.width=p*100+'%';});}catch(e){console.error(e);ui.innerHTML=`<div class="load"><p>読みこみに 失敗しました。通信を たしかめて、もう一度 開いてください。</p></div>`;return;}
 G.setQ(set.q);resize();portr=G.portraits(KEYS);bg();show('title');AU.music('menu');setTimeout(()=>G.loadStage(1).catch(()=>{}),1500);requestAnimationFrame(t=>{lastT=t;loop(t);});if(window.NetDB&&NetDB.hub.isHost)setTimeout(()=>act('vs'),300);})();
