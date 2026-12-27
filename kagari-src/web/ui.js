// 画面の部品：カード・小さな絵・説明の吹き出し・ボタン・大きさ合わせ
import {BR,C,ST as SX,KW,V,cost,text,CH} from './cards.js';import {R} from './relics.js';import {PO} from './potions.js';import {ICN} from './icn.js';import {A} from './audio.js';
export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const el=(h,p)=>{const t=document.createElement('template');t.innerHTML=h.trim();const e=t.content.firstElementChild;if(p)p.append(e);return e};
export const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IX={};ICN.forEach((k,i)=>IX[k]=i);const NC=16,NR=Math.ceil(ICN.length/NC);
export const ic=(k,s=40,c='')=>{const i=IX[k]??IX['u_'+k]??0;return`<span class="ic ${c}" style="width:${s}px;height:${s}px;background-size:${NC*100}% ${NR*100}%;background-position:${(i%NC)/(NC-1)*100}% ${Math.floor(i/NC)/(NR-1)*100}%"></span>`};
// ---- 大きさ ----
export const VW={s:1,x:0,y:0,W:1920,H:1080};
export function fit(){const w=innerWidth,h=innerHeight,s=Math.min(w/1920,h/1080);VW.s=s;VW.x=(w-1920*s)/2;VW.y=(h-1080*s)/2;const e=$('#w');e.style.transform=`translate(${VW.x}px,${VW.y}px) scale(${s})`;const c=$('#gl');c.style.cssText=`left:${VW.x}px;top:${VW.y}px;width:${1920*s}px;height:${1080*s}px`;document.body.classList.toggle('port',h>w*1.05)}
export const pt=e=>[(e.clientX-VW.x)/VW.s,(e.clientY-VW.y)/VW.s];
export const at=e=>{const r=e.getBoundingClientRect();return[(r.left+r.width/2-VW.x)/VW.s,(r.top+r.height/2-VW.y)/VW.s,r.width/VW.s,r.height/VW.s]};
// ---- カード ----
const TN={a:'攻撃',s:'技',p:'型',x:'状態異常',c:'呪い'};
const fr=d=>d.ch==='x'?(d.t==='c'?'c_s':'x_s'):(d.ch==='vi'?'shikimi':d.ch)+'_'+d.t;
export const costOf=(id,up,n)=>{const c=n??cost(C[id],up);return c==='X'?'X':c<0?'':c};
// 説明文は わくに 入る いちばん 大きい字で（空白で 折り返すので、語の かたまりごとに 数える）
const FS=[32,30,28,26,24,22,20.5,19,17.5],FM=new Map();const chW=c=>/[ -~]/.test(c)?.56:/[、。（）「」]/.test(c)?.9:1;
export function fitTx(h){if(FM.has(h))return FM.get(h);const L=h.split(/<br>/).map(l=>{const w=[];let k=1,cur=0;for(const m of l.matchAll(/<(\/?)(\w+)[^>]*>|([^<])/g)){if(m[2]){if(m[2]==='small')k=m[1]?1:.78;else if(m[2]==='b')k=m[1]?1:1.12;continue}if(m[3]===' '){w.push(cur);cur=0}else cur+=chW(m[3])*k}w.push(cur);return w});let r=FS[FS.length-1];for(const s of FS){const W=252/s;let n=0,ok=1;for(const l of L){let x=0,c=1;for(const w of l){if(w>W){if(s>20){ok=0;break}c+=Math.ceil(w/W)}if(x&&x+w+.28>W){c++;x=w}else x+=(x?.28:0)+w}n+=c}if(ok&&n*s*1.34<=146){r=s;break}}FM.set(h,r);return r}
export function cardHTML(c,o={}){const d=C[c.id],up=c.up||0;const n=o.cost,br=c.br&&BR[c.br],b0=cost(d,up),base=br&&br.dc&&typeof b0==='number'?Math.max(0,b0+br.dc):b0;if(br&&br.add){const f=o.tx&&o.tx.atk;o={...o,tx:{...o.tx,atk:x=>f?f(x+br.add):x+br.add}}}const cs=costOf(c.id,up,n??base);const cc=n!=null&&base!=='X'&&n<base?'lo':n!=null&&n>base?'hi':'';const tx=text(c.id,up,o.tx||{}).replace(/<\/small>(?=ダメージ)/g,'</small> ')+(br?`<br><span class="brt">${br.a}。<i>${br.z}。</i></span>`:'');const r=d.r;
 return`<div class="cd t${d.t} r${r} ${up?'up':''}" data-id="${c.id}"><i class="ar" style="background-image:url(kagari/a/c/${d.art||c.id}.webp)"></i><i class="fr" style="background-image:url(kagari/a/u/f_${fr(d)}.webp)"></i><i class="bn" style="background-image:url(kagari/a/u/b_${r}.webp)"></i><b class="nm ${d.n.length>6?'l':''}">${d.n}${up?'<em>+</em>':''}</b><span class="ty" style="background-image:url(kagari/a/u/l_${r}.webp)">${TN[d.t]}</span>${br?`<span class="brs">${br.g||br.n[0]}</span>`:''}<div class="tx" style="font-size:${fitTx(tx)}px"><p>${tx}</p></div>${cs===''?'':`<span class="co ${cc}" style="background-image:url(kagari/a/u/o_${d.ch==='x'?'mu':d.ch==='vi'?'shikimi':d.ch}.webp)">${cs}</span>`}</div>`}
export const cardEl=(c,o,p)=>el(cardHTML(c,o),p);
// カードに出てくる言葉の説明
export function cardTips(id,up){const s=new Set(),tx=text(id,up);for(const m of tx.matchAll(/data-k="(\w+)"/g))s.add(m[1]);const L=[];for(const k of s){if(SX[k])L.push([ic('u_'+k,30),SX[k].n,SX[k].tx]);else if(KW[k])L.push(['',KW[k][0],KW[k][1]])}for(const f of C[id].fx)if(f[0]==='add'&&C[f[1]])L.push(['',C[f[1]].n,text(f[1],0).replace(/<br>/g,' ')]);return L.slice(0,5)}
// ---- 吹き出し ----
let tip,tipT=null;
export function showTip(x,y,L,side){if(!tip)tip=el('<div id="tip"></div>',$('#w'));tip.innerHTML=L.map(([i,n,t])=>`<div class="tpb">${n?`<b>${i||''}${n}</b>`:''}<p>${t}</p></div>`).join('');tip.style.display='block';const w=tip.offsetWidth,h=tip.offsetHeight;let X=side==='l'?x-w-14:side==='c'?x-w/2:x+14;if(X+w>1910)X=x-w-14;if(X<10)X=Math.min(1910-w,x+14);if(X<10)X=10;const Y=Math.max(10,Math.min(1070-h,y));tip.style.left=X+'px';tip.style.top=Y+'px'}
export function hideTip(){if(tip)tip.style.display='none';tipT=null}
const TIPF={relic:id=>[[ic('r_'+id,34),R[id].n,R[id].tx]],pot:id=>[[ic('p_'+id,34),PO[id].n,PO[id].tx]],st:(k,n)=>[[ic('u_'+k,30),SX[k].n+(n?' '+n:''),SX[k].tx]],kw:k=>[['',KW[k][0],KW[k][1]]],tx:(...a)=>[['',a[0],a.slice(1).join('|')]],card:id=>[['',C[id].n,text(id,0).replace(/<br>/g,' ')],...cardTips(id,0)]};
// 文の中の「名前」が カードなら、ふれた時に 中身を 見せる
const CN={};for(const k in C)CN[C[k].n]??=k;export const cardIn=t=>{for(const m of String(t).matchAll(/「([^」]+)」/g))if(CN[m[1]])return`data-tip="card|${CN[m[1]]}"`;return''};
export const tipOf=s=>{const[k,...a]=s.split('|');return TIPF[k](...a)};
export function bindTips(root){const f=e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){if(tipT)hideTip();return}if(t===tipT)return;tipT=t;const[x,y,w,h]=at(t);showTip(x+w/2,y+h/2+6,tipOf(t.dataset.tip))};root.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||e.pressure)f(e)});root.addEventListener('pointerdown',f);root.addEventListener('pointerup',e=>{if(e.pointerType==='touch')setTimeout(()=>{if(tipT)hideTip()},1400)});root.addEventListener('pointerleave',hideTip)}
// ---- ボタン：押したら 必ず 音と へこみ ----
export const btn=(t,c='',o='')=>`<button class="bt ${c}" ${o}><span>${t}</span></button>`;
export function bindBtn(){document.addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('button,.hv');if(b&&b!==bindBtn.l&&!b.disabled)A.s('tick',{v:.5});bindBtn.l=b});document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,.hv');if(b){A.on();A.s(b.disabled||b.classList.contains('no')?'nope':b.dataset.s||'click')}})}
// ---- 数字・文字の 飛びだし ----
export function pop(x,y,t,c='',ms=900){const e=el(`<div class="pop ${c}" style="left:${x}px;top:${y}px"><span>${t}</span></div>`,$('#pops'));setTimeout(()=>e.remove(),ms);return e}
export function banner(t,s='',c='',ms=1300){$$('.bnr').forEach(e=>e.remove());const e=el(`<div class="bnr ${c}"><i></i><b>${t}</b>${s?`<small>${s}</small>`:''}</div>`,$('#pops'));setTimeout(()=>e.remove(),ms)}
export function toast(t){const e=el(`<div class="toast">${t}</div>`,$('#toasts'));setTimeout(()=>e.classList.add('go'),2300+t.length*40);setTimeout(()=>e.remove(),2800+t.length*40)}
// ---- 重ねて出す画面 ----
export const MO=[];
export function modal(h,o={}){hideTip();const m=el(`<div class="mo ${o.c||''}"><div class="mb">${h}</div></div>`,$('#modals'));m.o=o;m.close=()=>{const i=MO.indexOf(m);if(i<0)return;MO.splice(i,1);m.classList.add('out');setTimeout(()=>m.remove(),160);o.done&&o.done();hideTip()};MO.push(m);m.addEventListener('pointerdown',e=>{if(e.target===m&&!o.must){A.s('back');m.close()}});m.addEventListener('click',e=>{if(e.target.closest('[data-x]')){A.s('back');m.close()}});return m}
// カードの一覧（見る／えらぶ）
export function cardList(title,L,o={}){const n=o.n||0;const m=modal(`<h2>${title}</h2>${o.sub?`<p class="sub">${o.sub}</p>`:''}<div class="cg">${L.length?'':'<p class="none">ありません</p>'}</div><div class="ft">${n?btn('決める','ok','disabled data-ok'):''}${o.must?'':btn(n?(o.skip||'やめる'):'とじる','sub','data-x')}</div>`,{c:'cards',must:o.must||n>0,done:o.cancel});const g=$('.cg',m),S=new Set();const pv=new Map();
 for(const c of L){const w=el('<div class="cw hv" tabindex="0"></div>',g);w.dataset.s='card';w.append(cardEl(c,o.env?o.env(c):{}));w.c=c;const f=()=>{const[x,y,W]=at(w);const t=cardTips(c.id,c.up);if(o.up&&!c.up){const u=el(`<div class="upv">${cardHTML({...c,up:1})}</div>`);pv.forEach(e=>e.remove());pv.clear();const big=el('<div class="upx"></div>',m);big.append(u);big.style.left=(x+W/2+12>1500?x-W/2-262:x+W/2+12)+'px';big.style.top=Math.max(20,Math.min(700,y-175))+'px';pv.set(c.u,big)}else if(t.length)showTip(x+W/2,y-150,t)};w.addEventListener('pointerenter',f);w.addEventListener('focus',f);w.addEventListener('pointerleave',()=>{hideTip();pv.forEach(e=>e.remove());pv.clear()});
  if(n)w.addEventListener('click',()=>{if(S.has(c)){S.delete(c);w.classList.remove('on')}else{if(n===1){S.clear();$$('.cw.on',g).forEach(e=>e.classList.remove('on'))}if(S.size>=n){A.s('nope');return}S.add(c);w.classList.add('on')}$('[data-ok]',m).dataset.w=n;$('[data-ok]',m).disabled=o.exact?S.size!==n:S.size<1})}
 if(n)$('[data-ok]',m).addEventListener('click',()=>{const r=[...S];m.o.done=null;m.close();o.pick(r)});return m}
export {A};
