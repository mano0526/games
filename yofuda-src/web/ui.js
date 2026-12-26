// 画面の 文字と ボタン（HTML）。遊びの 進みは main.js、できごとは show.js から よばれる
import {num} from './show.js';import {YAKU,judge} from './poker.js';import {best} from './hold.js';import {CAT,HOW,score} from './yacht.js';import {rouHist,rouNum} from './rouui.js';import {PC} from './rstage.js';
export const $=(s,p=document)=>p.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
export const pc=(c)=>{const s=c&3;return `<span class="cd" style="color:${['#f1ead9','#ff8a86','#ffb27a','#8fd6a9'][s]}">${['2','3','4','5','6','7','8','9','10','J','Q','K','A'][c>>2]}${'♠♥♦♣'[s]}</span>`};
const SAMPLE=[[51,46,29,20,13],[48,49,34,22,9],[44,45,30,31,4],[40,41,42,24,9],[36,32,28+1,24,20],[49,37,29,17,5],[40,41,42,24,25],[36,37,38,39,9],[34,30,26,22,18],[48,44,40,36,32]];
export const yakuTable=me=>`<table class="mini">${SAMPLE.map((h,i)=>[h,i]).reverse().map(([h,i])=>`<tr${i===me?' style="background:#dcb67033"':''}><td>${YAKU[i]}</td><td>${h.map(pc).join(' ')}</td></tr>`).join('')}</table>`;
export const bjTable=()=>`<table class="mini">${[['スリーセブン','7が 3枚','3倍'],['ブラックジャック','はじめの 2枚で Aと 10・J・Q・K','2倍'],['5枚 できた','21を こえずに 5枚','2倍'],['21まで','大きい方が 勝ち。同じなら 引き分け','1倍'],['こえた','22から 上。親が こえても 負け','負け']].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}<tr><td>Aの 数</td><td>11。21を こえる時は 1</td><td></td></tr><tr><td>J・Q・K</td><td>10</td><td></td></tr></table>`;
export const chinTable=()=>`<table class="mini">${[['ピンゾロ','1・1・1','5倍もらう'],['アラシ','同じ目が 3つ','3倍もらう'],['シゴロ','4・5・6','2倍もらう'],['目あり','2つ同じ。のこりの目で くらべる','1倍'],['目なし','3回 振っても 何も出ない','負け'],['ヒフミ','1・2・3','2倍 払う'],['しょんべん','丼の 外へ 出た','負け']].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
// さいの 絵（色に たよらず 目の 数で わかる）
const PIP={1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
export const die=v=>`<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="6" fill="#f3ead6"/>${(PIP[v]||[]).map(k=>`<circle cx="${7+k%3*8}" cy="${7+(k/3|0)*8}" r="${v===1?4.2:2.7}" fill="${v===1?'#b3261e':'#241a14'}"/>`).join('')}</svg>`;
export const sheetTable=v=>`<table class="mini sh"><tr><td></td>${v.P.map(p=>`<td>${esc(p.name)}</td>`).join('')}</tr>${CAT.map((c,k)=>`<tr><td>${c}</td>${v.P.map(p=>`<td>${p.sh[k]??'・'}</td>`).join('')}</tr>`).join('')}<tr style="color:var(--g)"><td>合計</td>${v.P.map(p=>`<td>${p.tot}</td>`).join('')}</tr></table>`;
export const yachtTable=()=>`<table class="mini">${CAT.map((c,i)=>`<tr><td>${c}</td><td>${HOW[i]}</td></tr>`).join('')}</table>`;
export const yPanel=(v,q,kp)=>`<div class="ysh">${CAT.map((c,k)=>{const o=q.sh[k]===null,s=o?score(k,q.d):q.sh[k];return `<button class="b${o&&s>=(k<6?(k+1)*3:15)?' hi':''}" data-a="put" data-c="${k}"${o?'':' disabled'}><span>${c}</span><b>${s}</b></button>`}).join('')}</div>${q.n<3?`<div class="ydi">${q.d.map((d,k)=>`<button class="b" data-a="keep" data-k="${k}" aria-pressed="${!!kp[k]}">${die(d)}<i>${kp[k]?'残す':k+1}</i></button>`).join('')}</div><div class="rw">${v.push?`<button class="b r" data-a="push5">強気<kbd>R</kbd><small>${num(v.u)}枚 足す</small></button>`:''}<button class="b m" data-hold="1" id="re">振り直す<kbd>Space</kbd><small>あと ${3-q.n}回</small></button></div>`:'<div class="gu">書く 役を えらぶ</div>'}`;
export class Ui{
 constructor(root,G){this.r=root;this.G=G;this.lab=[];this.fl=[];this.key='';this.pan=null;this.scr=[]}
 // ---- 卓の 文字
 table(S,who,me,kind){this.S=S;this.who=who;this.me=me;this.kind=kind;this.offTable();const add=(id,h)=>{const e=el(h);e.id=id;this.r.append(e);return e};
  this.top=add('top','<div></div>');this.mb=add('menuB','<div><button class="b" data-a="rule">ルール<kbd>L</kbd></button><button class="b" data-a="yaku">役の表<kbd>H</kbd></button><button class="b" data-a="pause">メニュー<kbd>Esc</kbd></button></div>');this.meB=add('me','<div></div>');this.big_=add('big','<div></div>');this.ts=add('toast','<div></div>');this.on=1;
  this.lab=who.map((w,i)=>{if(i===me)return null;const e=el(`<div class="pl"><div class="n">${esc(w.name)}</div><div class="c">0</div></div>`);this.r.append(e);return e});if(kind==='roul')who.forEach((w,i)=>this.lab[i]&&$('.n',this.lab[i]).prepend(el(`<u class="pd" style="background:${PC[i%6]}"></u>`)));this.oyI=-1;this.info({});this.hv=null}
 offTable(){this.on=0;for(const e of[this.top,this.mb,this.meB,this.big_,this.ts,...this.lab,...this.fl.map(f=>f.e)])e?.remove();this.lab=[];this.fl=[];this.panel(null)}
 info(v){if(!v.k)return;this.v=v;if(v.k==='mahjong')return this.mj?.info(v);if(v.k==='yacht'){this.top.innerHTML=`<div class="x"><i>ヨット</i><b>${Math.max(1,v.hand)}<small style="font-size:.7em"> / ${v.hands} 巡</small></b></div><div class="x"><i>この巡</i><b style="color:var(--g)">${num(Math.floor(v.pot/2))}</b></div><div class="x"><i>積み立て</i><b>${num(v.bank+Math.ceil(v.pot/2))}</b></div>`;this.lab.forEach((e,i)=>e&&this.tot(i,v.P[i].tot));this.mine();return}if(v.k==='roul'){this.top.innerHTML=`<div class="x"><i>ルーレット</i><b>${Math.max(1,v.hand)}<small style="font-size:.7em"> / ${v.hands} 回</small></b></div>${rouHist(v)}`;return}const p=v.k==='poker'||v.k==='ind'||v.k==='hold';this.top.innerHTML=`<div class="x"><i>${v.k==='ind'?'インディアンポーカー':v.k==='hold'?'ホールデム':p?'5枚ポーカー':v.k==='bj'?'ブラックジャック':'チンチロ'}</i><b>${Math.max(1,v.hand)}<small style="font-size:.7em"> / ${v.hands} 局</small></b></div>`+(p?`<div class="x"><i>${v.k==='hold'?'始めの 賭け':'参加料'}</i><b>${v.k==='hold'?num(v.ante/2)+'・':''}${num(v.ante)}</b></div><div class="x"><i>山</i><b id="pot" style="color:var(--g)">0</b></div>`:`<div class="x"><i>親</i><b>${v.oya>=0?esc(this.who[v.oya]?.name||''):'―'}</b></div>`)}
 // 毎コマ：名札と ふきだしの 場所
 place(dt){if(!this.on)return;const W=innerWidth,H=innerHeight,S=this.S;const seen=S.vn!=='bowl'||1;this.lab.forEach((e,i)=>{if(!e)return;const q=S.at(i,'name');if(!q||q[2]>1){e.style.opacity=0;return}const w=e.offsetWidth/2+4;e.style.opacity='';e._x=Math.max(w,Math.min(W-w,q[0]*W));e._y=Math.max(this.kind==='roul'?this.under(e._x,w):0,Math.min(H-50,q[1]*H));e._h=e.offsetHeight;e._w=w;const t=num(S.seat[i].st.n),c=e.children[1];if(c.textContent!==t)c.textContent=t});
  // 名札どうしが 重ならないように 下へ ずらす
  const L=this.lab.filter(e=>e&&e._h&&e.style.opacity!=='0').sort((a,b)=>a._y-b._y);L.forEach((e,k)=>{for(let j=0;j<k;j++){const o=L[j];if(Math.abs(o._x-e._x)<o._w+e._w-8&&e._y<o._y+o._h+3)e._y=o._y+o._h+3}e.style.left=e._x+'px';e.style.top=e._y+'px'});
  if(this.tg){let y0=1e9;const C=S.seat[this.me]?.cards||[];[...this.tg.children].forEach((b,k)=>{if(!k)return;const q=S.cardTop(C[k-1]);if(!q){b.style.opacity=0;return}b.style.opacity='';b.style.left=q[0]*W+'px';b.style.top=q[1]*H-6+'px';y0=Math.min(y0,q[1]*H)});const h=this.tg.firstChild;h.style.top=y0-this.tg.children[1].offsetHeight-16+'px';this.tg.style.visibility=this.scr.length?'hidden':''}
  for(const f of this.fl){f.t-=dt;if(f.t<=0){f.e.remove();continue}const q=f.i===this.me&&f.w!=='cards'&&f.w!=='sum'?[.5,innerWidth<innerHeight?.60:.56,0]:S.at(f.i,f.w);if(!q)continue;const w=f.e.offsetWidth/2+6;f.e.style.left=Math.max(w,Math.min(W-w,q[0]*W))+'px';f.e.style.top=Math.max(f.h?f.e.offsetHeight+Math.max(W<H?118:12,this.under(parseFloat(f.e.style.left),w)):W<H?96:54,q[1]*H-(f.o||0))+'px';const n=W<H&&(f.w==='tag'||f.w==='sum')&&f.i!==this.me&&this.lab[f.i];if(n&&n._h){const g=n._x<W/2?1:-1;f.e.style.left=n._x+g*(n._w+w-2)+'px';f.e.style.top=n._y+n._h/2+f.e.offsetHeight/2+'px';if(Math.abs(n._x-W/2)<W*.16){f.e.style.left=n._x+'px';f.e.style.top=n._y+n._h+f.e.offsetHeight/2+3+'px'}}if(f.t<.25)f.e.style.opacity=f.t*4}
  this.fl=this.fl.filter(f=>f.t>0);const s=S.seat[this.me];if(s){const t=num(s.st.n),c=$('.c',this.meB);if(c&&c.textContent!==t)c.textContent=t}const p=$('#pot',this.top);if(p&&S.pot){const t=num(S.pot.n+S.seat.reduce((a,s)=>a+s.bt.n,0));if(p.textContent!==t)p.textContent=t}}
 // 上の札（参加料・メニュー）に 横が 重なる 吹き出しは その下から
 under(x,w){let m=0;for(const e of innerWidth<innerHeight?[this.top,this.mb,this.meB]:[this.top,this.mb]){const r=e.getBoundingClientRect();if(r.width&&x+w>r.left&&x-w<r.right)m=Math.max(m,r.bottom+7)}return m}
 float(i,h,w,t,o=0,head=0){this.fl.filter(f=>f.i===i&&f.w===w&&f.g===head).forEach(f=>f.t=0);const e=el(h);this.r.append(e);this.fl.push({i,e,w,t,o,h:head,g:head})}
 bub(i,t,s){/* 額の 札を かくさないよう 名札の 下へ */if(this.kind==='ind'||this.kind==='roul'){this.float(i,`<div class="bu dn">${esc(t)}</div>`,'talk',s);return}this.float(i,`<div class="bu">${esc(t)}</div>`,'head',s,0,1)}
 say(i,t,k=0){this.float(i,`<div class="sy k${k}">${esc(t)}</div>`,'tag',1.7)}
 yaku(i,n,c){this.float(i,`<div class="ya ${c>=4?'g':''}">${esc(n)}</div>`,'cards',60)}
 // 手の 数。k：n ふつう／bust こえた／g 特別な役
 sum(i,m,o){if(!m)return this.fl.forEach(f=>f.i===i&&f.w==='sum'&&(f.t=.2));this.float(i,`<div class="su ${m.k==='bust'?'x':m.k==='n'?'':'g'}">${m.k==='nat'?'21':m.k==='sev'?'777':m.k==='five'?'5枚':m.k==='bust'?m.s+' ×':esc(m.name)}${m.m>1?`<small>${m.m}倍</small>`:o?`<small>${esc(o)}</small>`:''}</div>`,'sum',600)}
 dice(i,m,d,n){const g=['pin','zoro','shigoro'].includes(m.k);this.float(i,`<div class="ya ${g?'g':''}">${esc(m.name)}</div>`,'dice',m.k==='none'?1:1.9)}
 big(t,s='',happy){this.big_.innerHTML='';this.big_.append(el(`<div${happy===false?' style="color:#ff9d8c"':''}>${esc(t)}${s?`<small>${esc(s)}</small>`:''}</div>`))}
 toast(t){if(!this.ts?.isConnected){this.ts=el('<div></div>');this.ts.id='toast';this.r.append(this.ts)}const e=el(`<div>${esc(t)}</div>`);this.ts.append(e);setTimeout(()=>e.remove(),2600);if(this.ts.children.length>3)this.ts.firstChild.remove()}
 toast2(t){this.toast(t)}
 turn(i){this.lab.forEach((e,j)=>e?.classList.toggle('on',i===j));this.meB?.classList.toggle('on',i===this.me)}
 oya(o){this.lab.forEach((e,j)=>{if(!e)return;$('.oy',e)?.remove();if(j===o)e.append(el('<span class="oy">親</span>'))});this.oyI=o;this.mine()}
 newHand(n,v){this.fl.forEach(f=>(f.w==='cards'||f.w==='sum')&&(f.t=.2));this.info(v);this.hv=null;$('#net',this.meB)?.remove();this.lab.forEach((e,i)=>{if(e){e.classList.toggle('off',v.P[i].out);if(v.k==='poker'||v.k==='hold')$('.oy',e)?.remove();$('.ic',e)?.remove()}});this.ic=undefined;this.mine()}
 // インディアンポーカー：名札の よこに 額の 札を 大きく。c −1＝見えない
 icard(i,c){if(i===this.me){this.ic=c;return this.mine()}const e=this.lab[i];if(!e)return;$('.ic',e)?.remove();if(c>=0)e.append(el(`<span class="ic">${pc(c)}</span>`))}
 icards(i,L){const e=this.lab[i];if(!e)return;$('.ic',e)?.remove();e.append(el(`<span class="ic two">${L.map(pc).join(' ')}</span>`))}
 spinres(n,M){this.big_.innerHTML='';this.big_.append(el(rouNum(n,M)));if(this.v?.k==='roul'){this.v={...this.v,hist:[n,...this.v.hist].slice(0,12)};this.info(this.v)}}
 // ルーレット：チップの 色の 印と「決めた」印。i −1＝全部 消す
 rdone(i,on){if(i<0){this.lab.forEach(e=>e?.classList.remove('dn'));return}this.lab[i]?.classList.toggle('dn',!!on)}
 dim(v){this.lab.forEach((e,i)=>e?.classList.toggle('off',!!(v.P[i].out||v.P[i].fold||v.P[i].mode==='fold')))}
 hand(v,b){this.bd=b;this.hv=v&&v.P[this.me].cards;this.eq=null;this.mine()}
 tot(i,t){const e=this.lab[i];if(!e)return;let q=$('.tt',e);if(!q){q=el('<div class="tt"></div>');e.append(q)}q.textContent=`合計 ${t}点`}
 put(i,c,s,t){this.float(i,`<div class="sy ${s>=28?'k3':s?'k1':'k-1'}">${CAT[c]}　${s}点</div>`,'tag',2.2);this.tot(i,t);if(i===this.me&&this.v){this.v.P[i].tot=t;this.mine()}}
 // 左下：自分の チップ・いまの役・勝ち目
 mine(){if(!this.meB||!this.v)return;const c=this.hv,j=!c?null:c.length===5?judge(c):this.v.k==='hold'?best(c,this.bd||[]):null,n=$('#net',this.meB);const s=this.S.seat[this.me];this.meB.innerHTML=`<div class="l">${this.v.k==='roul'?`<u class="pd" style="background:${PC[this.me%6]}"></u>`:''}${esc(this.who[this.me].name)}${this.oyI===this.me&&!['poker','yacht','ind','roul','hold'].includes(this.v.k)?' ・ 親':''}</div><div class="c">${num(s?s.st.n:0)}</div>${this.v.k==='yacht'?`<div class="h">合計 ${this.v.P[this.me].tot}点</div>`:this.v.k==='mahjong'?this.mj?.line()||'':''}${j?`<div class="h">${esc(j.name)}</div>`:''}${this.v.k==='ind'&&this.ic!=null?`<div class="h">あなたの 札 ${this.ic>=0?pc(this.ic):'<b>？</b>'}</div>`:''}${this.eq!=null?`<div class="od">勝ち目<u><i style="width:${Math.round(this.eq*100)}%"></i></u>${this.eq>.66?'高い':this.eq>.4?'五分':'低い'}</div>`:''}`;if(n)this.meB.append(n)}
 net(net){const g=net[this.me];$('#net',this.meB)?.remove();if(g)this.meB.append(el(`<div id="net" style="color:${g>0?'#ffd678':'#ff8f7d'}">${g>0?'＋':'−'}${num(Math.abs(g))}</div>`))}
 phase(ph){const t={draw:'札の 交換',bet2:'さいごの 賭け',betm:'つぎの 賭け',bet1:'はじめの 賭け'}[ph];if(t)this.toast(t)}
 oh(){}
 // ---- 操作の 板。key が 同じなら 作り直さない
 panel(key,html,on){if(this.tg&&this.key!==key){this.tg.remove();this.tg=null}if(!key){this.key='';this.pan?.remove();this.pan=null;return null}if(this.key===key&&this.pan)return this.pan;this.pan?.remove();this.key=key;this.pan=el(`<div id="act">${html}</div>`);this.r.append(this.pan);on?.(this.pan);return this.pan}
 // 自分の札の 上に 出す 札（残す／出す）。場所は place が 毎コマ 合わせる
 tags(t,s,n){this.tg?.remove();this.tg=el(`<div id="tg"><div class="tt_"><b>${t}</b><span>${s}</span></div>${Array.from({length:n},(_,k)=>`<button class="b" data-a="keep" data-k="${k}"></button>`).join('')}</div>`);this.r.append(this.tg)}
 tagUp(L){if(this.tg)[...this.tg.querySelectorAll('button')].forEach((b,k)=>{b.classList.toggle('y',L[k]);b.textContent=L[k]?'出す':'残す';b.setAttribute('aria-pressed',L[k])})}
 // ---- 上に かさねる 画面。しまうのは close()
 open(html,cl='k',o={}){const e=el(`<div class="sc ${cl}"><div>${html}</div></div>`);this.r.append(e);const s={e,...o};this.scr.push(s);if(this.pan)this.pan.style.visibility='hidden';requestAnimationFrame(()=>{const f=$('.b.m',e)||$('.b',e);if(this.pad&&f)this.focus(f)});return s}
 close(s=this.scr[this.scr.length-1]){if(!s)return;this.scr=this.scr.filter(q=>q!==s);s.e.remove();s.off?.();if(!this.scr.length&&this.pan)this.pan.style.visibility=''}
 closeAll(){while(this.scr.length)this.close()}
 get cur(){return this.scr[this.scr.length-1]}
 focus(b){$('.f',this.r)?.classList.remove('f');if(b){b.classList.add('f');b.scrollIntoView?.({block:'nearest'})}}
 get foc(){return $('.f',this.cur?.e||this.pan||this.r)}
 // 見た目の 位置で うごく
 nav(dx,dy){const R=this.cur?.e||this.pan;if(!R)return;const L=[...R.querySelectorAll('button:not(:disabled),input')].filter(b=>b.offsetParent);const c=this.foc;if(!c||!L.includes(c)){this.focus(L.find(b=>b.classList.contains('m'))||L[0]);return 1}if(c.type==='range'&&dx){c.value=+c.value+dx*(+c.step||1)*Math.max(1,Math.round((c.max-c.min)/(+c.step||1)/20));c.dispatchEvent(new Event('input',{bubbles:true}));return 1}const a=c.getBoundingClientRect(),X=a.left+a.width/2,Y=a.top+a.height/2;let b=null,m=1e9;for(const e of L){if(e===c)continue;const r=e.getBoundingClientRect(),x=dx?(dx>0?r.left-a.right:a.left-r.right):Math.max(0,r.left-X,X-r.right),y=dy?(dy>0?r.top-a.bottom:a.top-r.bottom):Math.abs(r.top+r.height/2-Y);if(dx&&(x<-4||y>a.height*.8)||dy&&y<-4)continue;const d=dx?x+y*4:y*3+x;if(d<m){m=d;b=e}}if(b){this.focus(b);return 1}}
}
