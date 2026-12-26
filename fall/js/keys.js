// 操作の わりあて。設定 → 操作を 変える。localStorage fb_key＝{km 1人・kb1 左・kb2 右・gp コントローラー:{動作:キー}}
// 遊んでいる間だけ きく（メニューは いつも もとの キー＝変えまちがえても 直しに 来られる）
'use strict';
const KEYC=(()=>{const KEY='fb_key',ID=['km','kb1','kb2','gp'],TN={km:'1人の とき',kb1:'左の人',kb2:'右の人',gp:'コントローラー'};
const ACT=[['l','左へ'],['r','右へ'],['d','はやく 落とす'],['u','一気に 落とす'],['cw','右まわし'],['ccw','左まわし'],['hold','ホールド'],['it','アイテム']];
const NG=['Escape','KeyP','Backspace','Tab','MetaLeft','MetaRight','ContextMenu','PrintScreen'];
const PADK={u:[12],cw:[0],ccw:[1],hold:[2,3,4,5],it:[3,5]};const PADN=['下の ボタン','右の ボタン','左の ボタン','上の ボタン','L','R','L2','R2','SELECT','START','左スティック 押す','右スティック 押す','十字 上'];
let D={};try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');for(const i of ID)if(v&&v[i]&&typeof v[i]==='object'){D[i]={};for(const[a]of ACT){const c=v[i][a];if(i==='gp'?Number.isInteger(c)&&c>=0&&c<PADN.length&&c!==9:typeof c==='string'&&/^\w{1,24}$/.test(c)&&!NG.includes(c))D[i][a]=c;}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){}};
const base=i=>i==='km'?KBM:i==='gp'?PADK:KB[i];let memo={};
// じっさいに きく キー：えらんだ物は それ1つだけ。もとの キーは、ほかの 動作に とられた分を のぞく
function map(i){if(memo[i])return memo[i];const b=base(i),c=D[i]||{},used=new Set(Object.values(c)),o={};for(const k in b)o[k]=b[k];for(const[a]of ACT)if(b[a])o[a]=c[a]!=null?[c[a]]:b[a].filter(x=>!used.has(x));return memo[i]=o;}
const N={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'左Shift',ShiftRight:'右Shift',ControlLeft:'左Ctrl',ControlRight:'右Ctrl',AltLeft:'左Alt',AltRight:'右Alt',Slash:'/',Period:'.',Comma:',',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',Backquote:'`',Backslash:'\\',IntlRo:'ろ',IntlYen:'￥',Convert:'変換',NonConvert:'無変換'};
const nm=(i,c)=>i==='gp'?PADN[c]||'ボタン'+c:N[c]||String(c).replace(/^Key|^Digit/,'').replace(/^Numpad/,'テンキー');
const name=(i,a)=>{const l=map(i)[a]||[];return l.length?nm(i,l[0]):'—';},names=(i,a)=>(map(i)[a]||[]).map(c=>nm(i,c));
let tab='km',cap=null,msg='';
function set(a,c){const i=tab,m=map(i);
  if(i==='kb1'||i==='kb2'){const o=map(i==='kb1'?'kb2':'kb1');if(ACT.some(([k])=>(o[k]||[]).includes(c))){msg='「'+nm(i,c)+'」は '+TN[i==='kb1'?'kb2':'kb1']+'が 使って います';return false;}}
  const d=D[i]=D[i]||{},mine=(m[a]||[])[0],other=ACT.find(([k])=>k!==a&&base(i)[k]&&(m[k]||[]).includes(c)&&!(i==='gp'&&(k==='it'||a==='it')));
  if(other&&(m[other[0]].length===1||d[other[0]]===c)){d[other[0]]=mine;msg='「'+other[1]+'」と 入れかえました';}else msg='';
  d[a]=c;memo={};save();return true;}
function stop(){cap=null;}
addEventListener('keydown',e=>{if(!cap||cap.i==='gp'&&e.code!=='Escape')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'){stop();msg='';snd('back');screen();return;}if(cap.i==='gp')return;if(!e.code||NG.includes(e.code)||/^F\d/.test(e.code)){msg='その キーは 使えません';snd('no');screen();return;}const a=cap.a;if(set(a,e.code)){stop();snd('ok');}else snd('no');screen();},true);
// コントローラーの ボタン待ち（毎コマ main.js から）。true＝メニューを うごかさない
let held=true;function tick(){if(!cap)return false;if(cap.i!=='gp')return true;const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected):[];let hit=-1;for(const p of ps)p.buttons.forEach((b,k)=>{if(b.pressed&&k<PADN.length&&k!==9)hit=k;});if(held){if(hit<0)held=false;return true;}if(hit>=0){set(cap.a,hit);stop();snd('ok');screen();held=true;}return true;}
function screen(){scr='keys';const L=ACT.filter(([a])=>base(tab)[a]);
  h(`<div class="wrap nar keycf"><h2>操作を 変える</h2><div class="lk-seg">${ID.map(i=>`<button data-nav data-t="${i}" class="${i===tab?'on':''}" style="${i===tab?'background:#7a5be0':''}">${TN[i]}</button>`).join('')}</div><section class="panel">${L.map(([a,n])=>`<button class="kr${cap&&cap.a===a?' cap':''}" data-nav data-k="${a}"><span>${n}</span><b>${cap&&cap.a===a?(tab==='gp'?'ボタンを おしてね':'キーを おしてね'):names(tab,a).slice(0,tab==='gp'?1:2).join(' ／ ')||'—'}</b></button>`).join('')}</section><p class="hint">${msg||(cap?'やめる時は Esc':tab==='gp'?'左右と 下は 十字ボタン・スティックの ままです':'変えた 操作は 遊んでいる間だけ ききます')}</p><div class="row"><button class="btn s" data-nav data-back>もどる</button><button class="btn s" data-nav data-rs>はじめに もどす</button></div></div>`);
  ui.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;cap=null;msg='';screen();});ui.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{cap={i:tab,a:b.dataset.k};held=true;msg='';screen();});
  ui.querySelector('[data-rs]').onclick=()=>{delete D[tab];memo={};save();cap=null;msg='もとの 操作に もどしました';screen();};ui.querySelector('[data-back]').onclick=()=>{cap=null;msg='';setScreen();};}
return{map,name,names,tick,screen:()=>{nav.i=0;msg='';if(COARSE)tab='gp';screen();},get wait(){return!!cap;}};})();
