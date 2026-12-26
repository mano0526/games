// 10番勝負：10ぴきと 順番に 戦う 一人用。相手ごとに くせ（P は com.js の 数字の 上書き）が ちがう。進みぐあいは localStorage fb_tb
// ならび順は 記録と つながるので かえない
'use strict';
const TABI=[
{ch:8,md:'p',n:'のんびり屋',d:'ゆっくり つむ。あわてなくて だいじょうぶ',lv:0,P:{think:1.15,key:.2},fr:['もこもこ桃','#ffc4d4']},
{ch:0,md:'t',n:'こつこつ型',d:'1列ずつ こまめに 消してくる',lv:0,P:{tt:.72,key:.17,one:1},fr:['はっぱ緑','#a8e08a']},
{ch:2,md:'p',n:'せっかち',d:'2れんさで すぐ うつ。小さいけど 休まない',lv:1,P:{think:.62,key:.13,want:2,noise:9,beam:0},fr:['あまがえる','#6fdcae']},
{ch:5,md:'t',mode:'item',n:'いたずら好き',d:'アイテム勝負！ 消して ためて つかおう',lv:1,P:{tt:.85,key:.14,tn:1.5},fr:['きつね色','#ffb060']},
{ch:3,md:'p',n:'返し上手',d:'ためて 待つ。こちらが うつと 大きく 返してくる',lv:1,P:{think:.6,key:.12,want:5,cnt:1},fr:['こおり水','#9fd4ff']},
{ch:6,md:'t',n:'一発ねらい',d:'テトラを ねらって じっくり つむ。先に せめよう',lv:1,P:{tt:.5,key:.1,tn:.6},fr:['よるの紫','#b9a0f0']},
{ch:4,md:'p',mode:'score',n:'ほりだし名人',d:'スコア勝負！ 90秒で 多く とった方が 勝ち',lv:1,P:{think:.36,key:.08,want:4},fr:['つち色','#d2a684']},
{ch:7,md:'t',n:'もうダッシュ',d:'とにかく 速い。でも つみ方は ざつ',lv:1,P:{tt:.27,key:.06,tn:3.4,one:1},fr:['ほのお赤','#ff8a70']},
{ch:1,md:'p',n:'大れんさ型',d:'おっとり 大きく 組みあげる。できる前に くずせ',lv:2,P:{think:.32,key:.065,want:7,beam:14},fr:['つきの銀','#dfe8f6']},
{ch:9,md:'t',target:2,n:'一匹狼',d:'さいごの 相手。2本 先取',lv:2,P:{tt:.25,key:.045},fr:['おうごん','#ffd34a']}];
if(typeof module!=='undefined')module.exports=TABI;
// ==== 進行（S・G・V などは main.js の 物。よばれる時には ある）
else window.TB=(()=>{const N=TABI.length,KEY='fb_tb';let D={w:{},l:{},fr:-1};try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(v&&typeof v==='object')D={w:v.w||{},l:v.l||{},fr:Number.isInteger(v.fr)?v.fr:-1};}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){}};const O={on:false,i:0,hc:0};
const cnt=()=>TABI.filter((q,i)=>D.w[i]).length,next=()=>{for(let i=0;i<N;i++)if(!D.w[i])return i;return-1;};
O.cnt=cnt;O.N=N;O.now=()=>O.on?TABI[O.i]:null;
// 勝った 相手の わくの色。-1＝もとの色
O.fr=()=>D.fr>=0&&D.w[D.fr]?D.fr:-1;O.col=i=>TABI[i]?TABI[i].fr[1]:null;
O.fight=(i,hc)=>{O.on=true;O.i=i;O.hc=hc||0;const e=TABI[i];openRoom(MEMDB||(MEMDB=NetDB.mem()),'T'+Math.random().toString(36).slice(2,6),true,true);const pid=DEV+'-0',ch=LAST.char!=null?LAST.char:0;S.local[pid]={dev:'any'};
  S.db.set(rp('p/'+pid),{name:S.anon?'あなた':S.name,char:ch,md:LAST.md||'p',ok:true,t:S.db.now(),dev:DEV,hc:O.hc,fr:O.fr()});S.db.update(rp('m'),{target:e.target||1,cpu:1,lv:e.lv,mode:e.mode||'vs',stg:i%STAGES.length});
  // 部屋の 情報が とどいてから 始める
  ui.innerHTML='';scr='wait';const c=S.code,go=()=>{if(!O.on||S.code!==c||scr!=='wait')return;if(S.meta&&S.meta.stg===i%STAGES.length&&S.players[pid])hostStart();else setTimeout(go,8);};go();};
O.com=()=>{const e=TABI[O.i];return[{pid:'c1',char:e.ch,md:e.md}];};
O.stop=()=>{O.on=false;};
O.map=()=>{O.on=false;scr='tabi';G.active=false;touchEl.hidden=true;V.touch=false;resize();AUD.bgm('menu');const nx=next(),n=cnt(),ch=LAST.char!=null?LAST.char:0,md=LAST.md||'p',fr=O.fr(),q=TABI[nx<0?N-1:nx];
  h(`<div class="wrap tb"><h2>${n>=N?'10番 ぜんぶ 勝った！':'10番勝負'}</h2><section class="panel tbm"><div class="tbc"><button data-nav data-c="-1" aria-label="まえの キャラ">◀</button><canvas width="240" height="240" data-face="${ch}"></canvas><button data-nav data-c="1" aria-label="つぎの キャラ">▶</button></div><b class="tbn">${CHARS[ch].name}</b><div class="lk-seg">${['p','t'].map(k=>`<button data-nav data-m="${k}" class="${k===md?'on':''}" style="${k===md?'background:'+MD[k].col:''}">${MD[k].short}</button>`).join('')}</div>${n?`<button class="tbf" data-nav data-f><i style="background:${fr<0?'#fff1dc':TABI[fr].fr[1]}"></i>わく：${fr<0?'もとの色':TABI[fr].fr[0]}</button>`:''}</section>
   <div class="tbl">${TABI.map((e,i)=>{const w=D.w[i],lock=!w&&i!==nx;return`<button class="tbe${w?' ok':''}${i===nx?' nx':''}${lock?' lk':''}" ${lock?'disabled':'data-nav'} data-i="${i}"><small>${i+1}</small><canvas width="160" height="160" data-face="${e.ch}"></canvas><b>${CHARS[e.ch].name}</b><span>${e.n}</span><i style="background:${e.fr[1]}">${w?(w===1?'★':'☆'):''}</i></button>`;}).join('')}</div>
   <p class="tbd"><b>${nx<0?'どの 相手とも もう一度 戦えます':`つぎは ${CHARS[q.ch].name}（${MD[q.md].short}）`}</b>${nx<0?'':q.d}<small>勝つと、その色の わくが つかえます</small></p>
   <div class="row"><button class="btn s" data-nav data-back>もどる</button>${nx<0?'':`<button class="btn main" data-nav data-go><b>${CHARS[q.ch].name}に いどむ！</b></button>`}</div></div>`);
  ui.querySelectorAll('[data-face]').forEach(cv=>{const c=cv.getContext('2d'),k=cv.width/240;c.scale(k,k);c.translate(120,114);c.scale(.36,.36);drawChar2(c,+cv.dataset.face,'n');});
  if(O.f0!==nx){O.f0=nx;const E=navEls(),g=E.findIndex(e=>nx<0?e.dataset.i!=null:e.dataset.go!=null);if(g>=0){nav.i=g;markNav();}}
  const re=()=>{const y=ui.scrollTop;O.map();ui.scrollTop=y;};
  ui.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{remember({char:(ch+ +b.dataset.c+CHARS.length)%CHARS.length});re();});ui.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{remember({md:b.dataset.m});re();});
  const f=ui.querySelector('[data-f]');if(f)f.onclick=()=>{let k=O.fr();do k=k>=N-1?-1:k+1;while(k>=0&&!D.w[k]);D.fr=k;save();re();};
  ui.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>O.fight(+b.dataset.i));const g=ui.querySelector('[data-go]');if(g)g.onclick=()=>O.fight(nx);ui.querySelector('[data-back]').onclick=()=>{O.f0=null;titleScreen();};};
// 決着。勝ち＝つぎへ、負け＝すぐ もう1回（2回 負けたら、じゃまを へらす 道も 出す）
O.end=w=>{const me=Object.keys(S.local)[0],win=w===me,i=O.i,e=TABI[i],foe=nameOf('c1'),old=D.w[i],k=charOf(w),q=sumOf(me);let news=[];
  if(win){D.w[i]=O.hc&&old!==1?2:old||1;if(!O.hc)D.w[i]=1;D.l[i]=0;if(!old)D.fr=i;save();}else{D.l[i]=(D.l[i]||0)+1;save();}
  news=REC.tabi({w:win,n:cnt(),self:TABI.filter((t,j)=>D.w[j]===1).length,chain:q.chain,combo:q.combo});if(win)V.confetti();const nx=next(),all=win&&!old&&nx<0,ez=!win&&(D.l[i]>=2||O.hc),hc=Math.min(3,O.hc+1);if(all)snd('fanfare');
  h(`<div class="en"><h2>${all?'10番 ぜんぶ 勝ちぬいた！':win?foe+'に 勝った！':foe+'の 勝ち'}</h2><p class="said">「${LINES.t[k][LINES.keys.indexOf('win')]}」</p>
   ${win?`<section class="panel tbw"><i style="background:${e.fr[1]}"></i><div><b>${old?'わく「'+e.fr[0]+'」':'わく「'+e.fr[0]+'」を もらった！'}</b><p>${O.hc?'☆ 助けを かりて 勝利':'★ 自力で 勝利'}　${q.chain>1?'最大 '+q.chain+'れんさ':q.combo>1?'最大 '+q.combo+'コンボ':''}</p></div></section>`:`<section class="panel tbw"><div><b>${e.n}</b><p>${e.d}</p></div></section>${tipBox(w)}`}${news.length?`<div class="news">${news.map(n=>`<span>${n}</span>`).join('')}</div>`:''}
   <div class="row">${win&&nx>=0?`<button class="btn main" data-nav data-a="nx"><b>つぎは ${CHARS[TABI[nx].ch].name}！</b><small>${TABI[nx].n}</small></button>`:win?'':`<button class="btn main" data-nav data-a="again"><b>もう1回！</b></button>`}${ez?`<button class="btn two" data-nav data-a="ez"><b>じゃまを ${C.HC[hc]*100}%に へらす</b><small>もう1回。勝てば つぎへ 進めます</small></button>`:''}<button class="btn s" data-nav data-back>相手を えらぶ</button></div></div>`,'bare');
  const ok=f=>()=>{if(performance.now()-G.endT>350)f();},go=(j,c)=>ok(()=>{leaveQuiet();O.fight(j,c);});G.endT=performance.now();tipOnClick();on('nx',go(nx));on('again',go(i,O.hc));on('ez',go(i,hc));ui.querySelector('[data-back]').onclick=()=>{leaveQuiet();O.map();};};
return O;})();
