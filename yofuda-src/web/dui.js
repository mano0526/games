// ダーツの 操作：マウス＝ねらう・おして はなす／指＝なぞって はなす／矢印＋Space／スティック＋Ａ
const CL=['','①','②','③'];
import {MD,CR,hname,tots} from './darts.js';
// いま ねらう物の ひとこと
const AIMT=v=>{const p=v.P[v.turn];switch(v.md){case 1:{const r=p.tot,db=v.out===1;return `のこり <b>${r}</b>${r<=40&&r>1&&r%2===0?`　<b>${r/2}の ダブル</b>で 上がり`:!db&&r<=20?`　<b>${r}</b>で 上がり`:r===50||!db&&r===25?'　<b>まん中</b>で 上がり':r<=60&&r%3===0&&!db?`　<b>${r/3}の トリプル</b>で 上がり`:''}`}case 2:{const L=CR.filter((n,k)=>p.mk[k]<3);return L.length?`まだの 数字　<b>${L.map(n=>n===25?'中':n).join('・')}</b>`:'開いた 数字で 点を のばす'}case 3:return `つぎは <b>${p.tot>=20?'まん中':p.tot+1}</b>（ダブルで 2つ・トリプルで 3つ 進む）`;case 4:return `めあて <b>${hname(v.tg)}</b>${p.ok?'':'　3本とも 外すと 半分'}`;case 5:return `陣地 <b>${p.tot}</b>　色の ない 数字は 1本で とれる`}return ''};
export class DUI{
 constructor(A){this.A=A;this.K={};this.L=[];this.src='m';this.mx=0;this.my=0}
 get D(){return this.A.S?.da}
 get on(){const A=this.A;return A.mode==='play'&&A.o?.kind==='dt'}
 get me(){return this.on&&!!this.D?.me&&!this.A.show.busy&&!this.A.ui.cur&&this.v}
 ask(v){const A=this.A,q=v.P[A.me],ti=v.md?`<div class="gu dtg">${AIMT(v)}</div>`:'',key=[v.hand,'dt',v.turn,q.n,q.go].join();A.S.look('dta');if(A.ui.key===key)return;this.v=v;this.D.lim=this.src==='t'?3.4:2.3;this.D.arm(1,A.me);const c=document.body.classList;A.ui.panel(key,`${ti}<div class="gu">${q.go?'<b>勝負の1本</b>　細い輪か まん中へ':`${CL[q.n+1]}本目　<b>おしたまま</b>で 輪が 小さくなる → <b class="gr_">緑</b>で <b>はなす</b>`}<span class="ky_">　矢印で ねらう・Space</span></div>${v.go?`<div class="rw"><button class="b r" data-a="dgo">勝負の1本<kbd>F</kbd><small>1試合に 1回・細い輪か まん中で 2倍／外せば 0点</small></button></div>`:''}`,e=>e.classList.add('dt'))}
 off(){this.v=null}
 press(){const D=this.D;if(!this.me||D.hold)return;D.hold=1;D.ht=0;this.A.au.play('grab',{v:.35});this.A.au.hush(true)}
 release(){const D=this.D;if(!D?.hold)return;D.hold=0;this.A.au.hush(false);if(!this.me)return;if(D.ht<.12)return;const a=D.cur;this.v=null;this.A.send({t:'throw',x:a.x,y:a.y})}
 down(e){if(!this.on||e.target.id!=='c')return 0;const t=e.pointerType!=='mouse';if(!this.me)return 0;this.src=t?'t':'m';this.pos(e);this.id=e.pointerId;this.lx=e.clientX;this.ly=e.clientY;this.D.lim=t?3.4:2.3;this.press();return 1}
 up(e){if(this.id===e?.pointerId){this.id=null;this.release()}}
 cancel(e){this.id=null;if(this.D?.hold){this.D.hold=0;this.A.au.hush(false)}}
 pos(e){this.mx=e.clientX/innerWidth*2-1;this.my=1-e.clientY/innerHeight*2}
 move(e){if(!this.on)return;if(e.pointerType==='mouse'){this.src='m';this.pos(e);if(e.target.id==='c')e.target.style.cursor=this.me?'none':''}else if(this.id===e.pointerId&&this.D?.me){const D=this.D,a=D.ray(0,0),b=D.ray(2/innerWidth,0),k=(b.x-a.x)*.62;this.aim((e.clientX-this.lx)*k,-(e.clientY-this.ly)*k);this.lx=e.clientX;this.ly=e.clientY}}
 aim(dx,dy){const a=this.D.aim,c=v=>Math.max(-230,Math.min(230,v));a.x=c(a.x+dx);a.y=c(a.y+dy)}
 key(k,v){this.K[k]=v;if(v&&k!=='Space')this.src='k';if(k==='Space'){if(v)this.press();else this.release()}}
 pad(g,E,rel){const x=g.axes[0],y=g.axes[1],d=v=>Math.abs(v)<.14?0:v*Math.abs(v);if(d(x)||d(y))this.src='k';if(this.src==='k')this.ax=[d(x)+(g.buttons[15]?.pressed?.35:0)-(g.buttons[14]?.pressed?.35:0),-d(y)+(g.buttons[12]?.pressed?.35:0)-(g.buttons[13]?.pressed?.35:0)];if([12,13,14,15].some(i=>g.buttons[i]?.pressed))this.src='k';if(E[0])this.press();if(rel)this.release()}
 tick(dt){const D=this.D;if(!this.on){if(this.r){this.r.remove();this.r=null}return}if(!this.r||!this.r.isConnected){this.r=document.createElement('div');this.r.id='dtr';this.A.ui.r.append(this.r);this.show()}
  this.A.ui.r.classList.toggle('dtz',/^dt[ab]$/.test(this.A.S.lk_n||''));if(!D?.me)return;if(this.src==='m'){const q=D.ray(this.mx,this.my);D.aim.x=q.x;D.aim.y=q.y}else if(this.src==='k'){const K=this.K,s=(D.hold?60:170)*dt;let x=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0),y=(K.ArrowUp?1:0)-(K.ArrowDown?1:0);if(this.ax){x+=this.ax[0];y+=this.ax[1];this.ax=null}this.aim(x*s,y*s)}}
 // 3本の 結果
 begin(i){this.i=i;this.L=[];this.show()}
 res(i,t,s,n,e){if(i!==this.i||n===1)this.begin(i);this.L.push([t,s,e]);this.show();if(i===this.A.me&&s){const d=this.A.save.d.dt;if(/まん中 50/.test(t)){d.bull++;this.A.save.put()}}}
 sum(i,t){const d=this.A.save.d.dt;if(!this.A.lv?.md&&i===this.A.me&&t>d.hi){d.hi=t;this.A.save.put()}this.t=t}
 show(){if(!this.r)return;const w=this.A.o?.who?.[this.i];this.r.innerHTML=this.L.length?`<i>${w?.name||''}</i>${[0,1,2].map(k=>{const q=this.L[k];const e=q?.[2];return `<u class="${q?e?e[1]>1?'h':e[1]<0?'z':'':q[1]>=40?'h':q[1]?'':'z':'e'}">${q?e?`<small>${q[0]}</small><b class="t">${e[0]}</b>`:`<b>${q[1]}</b><small>${q[0]}</small>`:'—'}</u>`}).join('')}${this.L[0][2]?'':`<b class="s">${this.L.reduce((s,q)=>s+q[1],0)}</b>`}`:''}
}
export const mdTable=()=>`<table class="mini">${MD.map(m=>`<tr><td>${m[0]}</td><td style="text-align:left">${m[1]}</td></tr>`).join('')}</table>`;
export const dtTable=()=>`<table class="mini">${[['白・黒の 広い所','その数字','×1'],['外の 細い輪','数字の 2倍','ダブル'],['中の 細い輪','数字の 3倍','トリプル'],['まん中','いちばん 小さい 丸','50点'],['まん中の輪','緑の 輪','25点'],['いちばん 大きい','20の トリプル','60点'],['20の となり','1 と 5（外すと 小さい）',''],['となりが 大きい所','19（3・7）、14・11・8 の あたりは 外れても 大けが しない','']].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
