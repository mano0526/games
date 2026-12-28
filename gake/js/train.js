// ガケップチ：練習場。相手の うごき・ひびの固定・当たり判定・コマの長さ・録画・コンボ練習
import {hbOf,FIGHTERS,NOIN,cpuInput,KEYS} from './sim.js';
import {COMBOS} from './combos.js';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const LAB0={dm:0,af:0,di:0,uk:0,hb:0,hm:1,box:0,fr:1,gd:1,inp:0,kb:0,grid:0,sp:0,sup:0,edge:0};
export const LABV={dm:['立つ','しゃがむ','ジャンプし続ける','守り続ける','歩きまわる','COM よわい','COM ふつう','COM つよい','COM 最強','録画を くり返す','もう1人が 操作'],
 af:['なにもしない','すぐ 守る','すぐ ジャンプ','すぐ 攻撃','すぐ よける','ばらばら'],di:['なし','外へ','内へ','上へ','ばらばら'],uk:['しない','その場で おきる','ころがる','ばらばら'],hm:['ずっと 固定','コンボが 切れたら もどす'],sp:['ふつう','2分の1','4分の1','コマ送り'],
 on:['なし','あり']};
export const SPEED=[1,.5,.25,0];
export const HBS=[-1,0,20,40,60,80,100,120,150,200];
export const HOW={n1:['攻撃'],n2:['攻撃'],n3:['攻撃'],S2:['つよ攻撃'],s:['横','攻撃'],u:['上','攻撃'],dn:['下','攻撃'],na:['攻撃'],fa:['前','攻撃'],ba:['後ろ','攻撃'],ua:['上','攻撃'],da:['下','攻撃'],S:['横','つよ攻撃'],U:['上','つよ攻撃'],D:['下','つよ攻撃'],N:['必殺'],F:['横','必殺'],Up:['上','必殺'],B:['下','必殺'],kz:['守り','攻撃'],tf:['前'],tb:['後ろ'],tu:['上'],td:['下'],X:['守り','必殺']};
const AIR=new Set(['na','fa','ba','ua','da']);
export const mvName=(key,id)=>FIGHTERS[key]?.m[id]?.name||{n1:'よわ1',n2:'よわ2',n3:'よわ3',s:'横攻撃',u:'上攻撃',dn:'下攻撃',na:'空中攻撃',fa:'空中前',ba:'空中後ろ',ua:'空中上',da:'空中下',S:'横つよ',S2:'横つよ2',U:'上つよ',D:'下つよ',kz:'つかみ',tf:'前投げ',tb:'後ろ投げ',tu:'上投げ',td:'下投げ',cn:'受け返し'}[id]||'';
// 手順の見せ方：地上の技の次が 空中の技なら「ジャンプ」を はさむ
export function steps(seq){return seq.map((id,i)=>({id,j:AIR.has(id)&&(i===0||!AIR.has(seq[i-1])&&!['Up'].includes(seq[i-1])),air:AIR.has(id),t:HOW[id]||['?']}));}
const free=f=>f.st==='idle'||f.st==='run'||f.st==='air'||f.st==='guard'&&!(f.gstun>0)||f.st==='ledge';
export const unz=s=>{const o=[];for(const p of s.split(';')){const [n,x,y,b]=p.split(',');const v={...NOIN,x:+x||0,y:+y||0};for(const k of b||'')if(k==='J')v.j=2;else v[k]=1;for(let i=0;i<(+n||1);i++)o.push(v);}return o;};
export const zip=L=>{const o=[];let p='',n=0;const put=()=>{if(n)o.push(n+','+p);};for(const v of L){const q=`${v.x||''},${v.y||''},${'abjgs'.split('').filter(k=>v[k]).map(k=>k==='j'&&v.j===2?'J':k).join('')}`;if(q===p)n++;else{put();p=q;n=1;}}put();return o.join(';');};
export class Lab{
 constructor(M,o,done){this.M=M;this.o=o;this.done=done;this.rec=null;this.recOn=false;this.pi=0;this.rt=0;this.bar=[[],[]];this.idle=0;this.adv=null;this.hit=null;this.log=[];this.cb={n:0,d:0,max:0,maxd:0,t:0};this.dr=null;this.ad=0;this.st0='';this.adT=0;this.pathP=null;this.place();this.save=M.snap();this.s0=this.save;}
 place(){const [a,b]=this.M.f;a.x=-1;b.x=.2;a.dir=1;b.dir=-1;for(const f of [a,b]){f.y=0;f.ground='main';f.st='idle';}}
 // もどす：場所・ひび・ゲージ 全部が 覚えた時の まま
 reset(){this.M.load(this.save);this.rt=0;this.pi=0;this.ad=0;this.hit=null;this.wait=0;this.cb.t=this.cb.n=0;this.last=0;if(this.dr){this.dr.i=0;this.dr.miss=0;}this.fix(true);}
 keep(){this.save=this.M.snap();}
 fix(now){const h=HBS[this.o.hb],e=this.M.f[1];if(this.dr){if(now)e.hibi=this.dr.c.h;return;}if(h>=0&&e&&(now||this.o.hm===0||e.st!=='hit'&&e.st!=='down'&&e.st!=='held'&&this.cb.t<=0))e.hibi=h;}
 // ---- 相手の入力 ----
 input(f){const M=this.M,o=this.o,n={...NOIN},r=Math.random;if(f.i!==1)return null;f.cpu=0;if(this.recOn)return this.me;if(this.dr)return n;
  if(f.st==='hit'){const s=f.kx>0?1:-1,d=o.di===4?this.rd:o.di;if(M.stop===0&&f.t<2)this.rd=1+(r()*3|0);if(d===1)n.x=s;else if(d===2)n.x=-s;else if(d===3)n.y=1;if(o.uk&&f.t>3&&this.uh!==f.lastT&&M.ukeIn(f)){this.uh=f.lastT;const u=o.uk===3?(r()*4|0):o.uk;this.ug=u===0?0:u===1?1:2;this.ux=r()<.5?-1:1;if(this.ug)n.g=1;}if(this.uh===f.lastT&&this.ug)n.x=this.ug===2?this.ux:0;this.rt=14;this.ra=o.af===5?1+(r()*4|0):o.af;return n;}
  if(['stun','held'].includes(f.st)){this.rt=14;this.ra=o.af===5?1+(r()*4|0):o.af;return n;}
  if(f.st==='down'){if(o.af&&f.t>14)n.y=1;return n;}
  if(Math.abs(f.x)>M.S.half&&f.ground===null||f.st==='ledge'||f.st==='respawn'){if(f.st==='respawn')n.y=f.t>45?-1:0;else{f.cpu=3;const q=cpuInput(M,f);f.cpu=0;return q;}return n;}
  if(this.rt>0&&this.ra){this.rt--;const a=this.ra;if(a===1){n.g=1;this.rt=Math.max(this.rt,0);if(this.rt===1&&M.f[0].st==='attack')this.rt=6;}else if(this.rt%3===1){if(a===2)n.j=1;else if(a===3)n.a=1;else if(a===4){n.g=1;n.x=f.ground===null?(f.x>M.f[0].x?1:-1):0;n.y=f.ground===null?0:-1;}}else if(a===4)n.g=1;return n;}
  const c=o.dm;if(c===1)n.y=-1;else if(c===2){if(f.ground!==null&&f.st!=='jsq')n.j=M.t%2;else n.j=1;}else if(c===3){n.g=1;f.guard=100;}else if(c===4){const t=M.t%240;n.x=t<90?.6:t<120?0:t<210?-.6:0;if(Math.abs(f.x+n.x)>M.S.half-1)n.x=0;}
  else if(c>=5&&c<=8){f.cpu=[1,2,4,5][c-5];const q=cpuInput(M,f);f.cpu=0;return q;}else if(c===9){if(!this.rec?.length)return n;return this.rec[this.pi++%this.rec.length];}else if(c===10)return null;return n;}
 // 自分の入力：お手本の再生・録画中の 入れかわり・履歴
 self(q){this.me=q;if(this.demo){const v=this.demo[this.di_++];if(!v){if(this.di_>this.demo.length+40){this.demo=null;this.reset();}return{...NOIN};}return v;}
  if(this.recOn){this.rec.push({...q});if(this.rec.length>=600)this.record();return{...NOIN};}
  const k=[q.x>.4?'→':q.x<-.4?'←':'',q.y>.4?'↑':q.y<-.4?'↓':'',q.a?'攻':'',q.b?'必':'',q.s?'強':'',q.j?q.j===2?'小跳':'跳':'',q.g?'守':''].join('');if(k===this.lk&&this.log.length)this.log[0].n=Math.min(99,this.log[0].n+1);else{this.log.unshift({k,n:1});this.log.length=Math.min(this.log.length,14);}this.lk=k;return q;}
 record(){if(this.recOn){this.recOn=false;while(this.rec.length&&!Object.values(this.rec[this.rec.length-1]).some(v=>v))this.rec.pop();this.o.dm=9;this.pi=0;this.reset();return this.rec.length?'録画を おぼえた。くり返します':'録画は 空でした';}this.reset();this.rec=[];this.recOn=true;return'録画中：相手を 動かして もう一度おすと おわり';}
 // ---- コンボ練習 ----
 drill(i){const L=COMBOS[this.M.f[0].key]||[];if(i<0||!L[i]){this.dr=null;this.demo=null;this.save=this.s0;this.reset();return;}const c=L[i];this.dr={c,no:i,i:0,s:steps(c.q),miss:0,ok:0};this.demo=null;this.save=this.s0;this.reset();}
 show(){if(!this.dr)return;this.reset();this.demo=unz(this.dr.c.i);this.di_=0;}
 // ---- 1コマ終わるごとに（止まっている間も 呼ぶ） ----
 after(frozen){const M=this.M,[a,b]=M.f,o=this.o;for(const f of [a,b])if(f){if(o.sup)f.gauge=100;if(o.edge&&f===a)f.stone=Math.max(f.stone,2);}
  for(const e of M.ev){if(e.k==='hit'&&e.f===0&&e.o===1){this.cb.n=e.cn;this.cb.d=e.cdm;this.cb.t=70;if(e.cn>1){this.cb.max=Math.max(this.cb.max,e.cn);this.cb.maxd=Math.max(this.cb.maxd,e.cdm);}
     const m=a.c.m[e.id]||null;this.hit={id:e.id,d:e.d,pow:e.pow,m,ko:0};this.adv=null;this.adT=1;this.fa=this.fb=0;if(m){const p=M.path(b,b.x,b.y,b.kx,b.ky,b.stun);this.pathP=p;this.pathT=150;this.hit.ko=M.koAt(a,b,m,e.d,b.x,b.y,e.ang);}
     if(this.dr&&!this.demo){const d=this.dr,w=d.c.q;if(e.cn===1)d.i=e.id===w[0]?1:0;else if(e.cn===d.i+1&&e.id===w[d.i])d.i++;else if(d.i<w.length)d.i=0;if(d.i===w.length){d.ok++;d.i=w.length;this.done?.(d);this.wait=80;}}else if(this.dr&&this.demo){const w=this.dr.c.q;this.dr.i=e.cn<=w.length&&w[e.cn-1]===e.id?e.cn:this.dr.i;}}
   if(e.k==='guard'&&e.f===1){this.adv=null;this.adT=1;this.fa=this.fb=0;this.hit={id:a.move?.id,m:a.move,gd:1,d:0};}}
  if(!frozen){if(this.cb.t>0&&b.st!=='hit'&&b.st!=='down'&&--this.cb.t===0)this.cb.n=0;if(this.pathT>0)this.pathT--;
   // 有利・不利：どちらが 何コマ早く 動けるように なったか
   if(this.adT>0){this.adT++;if(!this.fa&&free(a))this.fa=this.adT;if(!this.fb&&free(b))this.fb=this.adT;if(this.fa&&this.fb){this.adv=this.fb-this.fa;this.adT=0;}else if(this.adT>200)this.adT=0;}
   const cell=f=>{const m=f.move;if(f.inv>0&&f.st!=='respawn')return'i';if(f.st==='attack'&&m)return f.t<m.st?'s':m.d&&f.t<m.st+m.ac?'a':'r';if(f.st==='hit'||f.st==='down'||f.st==='held')return'h';if(f.st==='stun')return'h';if(f.st==='guard')return'g';if(['land','jsq','getup','taunt','climb','roll','spot','throw'].includes(f.st))return'r';return'.';};
   const ca=cell(a),cb=cell(b),quiet=ca==='.'&&cb==='.';this.idle=quiet?this.idle+1:0;if(this.idle===1||!quiet){if(!quiet&&this.was>20)this.bar=[[],[]];this.bar[0].push(ca);this.bar[1].push(cb);for(const L of this.bar)if(L.length>72)L.shift();}this.was=quiet?(this.was||0)+1:0;}
  if(this.wait>0){if(--this.wait===0)this.reset();}else if(this.dr&&!this.demo){const d=this.dr;if(d.i>0&&d.i<d.c.q.length&&b.st!=='hit'&&M.stop===0){if(++d.miss>24)this.reset();}else d.miss=0;if(d.i===0&&b.hibi>d.c.h+.1&&b.st!=='hit'&&++d.miss>50)this.reset();}
  if(this.dr&&(a.st==='respawn'||b.st==='respawn')&&!this.wait)this.reset();
  this.fix(false);}
}
// ---- 画面の表示 ----
const CELL={s:'#e6b03c',a:'#e2453a',r:'#4f86c8',h:'#9a5fd0',g:'#5fc487',i:'#f3ead8','.':'rgba(233,226,212,.13)'};
export function drawLab(L,H,{txt,u,hw,hh,G,coarse,min,guide}){const M=L.M,o=L.o,[a,b]=M.f,P=(x,y)=>{const q=G.toScreen(x,y);return[q[0]*hw,q[1]*hh];},small=hw<900;H.save();
 if(o.grid){H.lineWidth=1;for(let x=-16;x<=16;x++){const p=P(x,0),q=P(x,12);H.strokeStyle=x%5?'rgba(233,226,212,.13)':'rgba(233,226,212,.38)';H.beginPath();H.moveTo(...p);H.lineTo(...q);H.stroke();}for(let y=0;y<=12;y++){const p=P(-16,y),q=P(16,y);H.strokeStyle=y%5?'rgba(233,226,212,.13)':'rgba(233,226,212,.38)';H.beginPath();H.moveTo(...p);H.lineTo(...q);H.stroke();}}
 if(o.box){const circ=(x,y,r,f,s)=>{const [cx,cy]=P(x,y),[ex]=P(x+r,y);H.beginPath();H.arc(cx,cy,Math.abs(ex-cx),0,7);if(f){H.fillStyle=f;H.fill();}H.strokeStyle=s;H.lineWidth=2;H.stroke();};
  for(const f of M.f){if(f.st==='out')continue;const h=M.hurt(f),[x0,y0]=P(h.x-h.r,h.y1),[x1,y1]=P(h.x+h.r,h.y0),R=(x1-x0)/2,ar=f.st==='attack'&&f.move?.armor&&f.t<f.move.st+f.move.ac;H.beginPath();H.arc((x0+x1)/2,y0,R,Math.PI,0);H.arc((x0+x1)/2,y1,R,0,Math.PI);H.closePath();const c=f.inv>0?'243,234,216':ar?'240,150,40':'79,159,224';H.fillStyle=`rgba(${c},.26)`;H.fill();H.strokeStyle=`rgba(${c},.95)`;H.lineWidth=2;H.stroke();
   const m=f.move;if(f.st==='attack'&&m&&m.d&&!m.shot&&f.t<m.st+m.ac){const on=f.t>=m.st;for(const q of hbOf(f,m))if(q[2])circ(f.x+f.dir*q[0]*(f.c.h/1.8)**.5,f.y+q[1]*(f.c.h/1.8),q[2],on?'rgba(226,69,58,.45)':'',on?'#ff5a48':'rgba(230,176,60,.6)');}if(f.st==='attack'&&m?.counter&&f.t>=m.st&&f.t<m.st+m.ac)circ(f.x,f.y+1,1.1,'rgba(95,196,135,.25)','#5fc487');}
  for(const s of M.shots)circ(s.x,s.y,.35,'rgba(226,69,58,.4)','#ff5a48');}
 if(o.kb&&L.pathP&&L.pathT>0){const p=L.pathP;H.globalAlpha=Math.min(1,L.pathT/30);p.P.forEach(([x,y],i)=>{const [X,Y]=P(x,y);H.beginPath();H.arc(X,Y,(i===p.P.length-1?6:3.2)*u,0,7);H.fillStyle=p.ko?'#ff5a48':'#e9e2d4';H.fill();});H.globalAlpha=1;}
 const tall=coarse&&hw<=hh,wide=coarse&&!tall,top=coarse?(wide?112*u:Math.max(50,58*u)+116*u):guide&&!small?80*u:guide?66*u:20*u,F=(s,x,y,z,c,al='left',ft)=>txt(s,x,y,z*u,c,al,ft);
 // 右上：技の数字
 if(o.fr){const h=L.hit,x=hw-16*u,w=(small?250:304)*u,R=small?21:25,y=top;H.fillStyle='rgba(16,20,24,.9)';H.fillRect(x-w,y,w,(R*6+18)*u);const r=(n,v,i,c='#f3ead8')=>{F(n,x-w+12*u,y+(25+i*R)*u,small?14:16,'#cfc7b8');F(v,x-10*u,y+(25+i*R)*u,small?15:17.5,c,'right');};
  const m=h?.m,adv=L.adv;r('技',h?mvName(a.key,h.id)+(h.gd?'（守られた）':''):'—',0);r('出る／当たる／全体',m?`${m.st}／${m.ac}／${m.st+m.ac+m.rec}`:'—',1);r('ひび',h&&!h.gd?h.d.toFixed(1)+'%':'—',2);r('当てたあと',adv==null?'—':adv>0?`+${adv} 有利`:adv<0?`${adv} 不利`:'同時',3,adv>0?'#8fe0a8':adv<0?'#ff9a8a':'#f3ead8');r('場外になる ひび',h&&!h.gd?(h.ko?h.ko+'% から':'—'):'—',4,'#ffcf8a');r('いちばん長い コンボ',L.cb.max?`${L.cb.max}連・${L.cb.maxd.toFixed(0)}%`:'—',5);
  // コマの帯
  const N=72,cw=Math.min(8.2*u,(wide?hw*.45:hw-40*u)/N),X=(wide?hw*.445:hw/2)-N*cw/2,Y=tall?top+158*u:small?hh-52*u:top+30*u;H.fillStyle='rgba(16,20,24,.9)';H.fillRect(X-8*u,Y-(small?6:30)*u,N*cw+16*u,(small?38:62)*u);L.bar.forEach((B,j)=>{for(let i=0;i<N;i++){H.fillStyle=CELL[B[i]||'.'];H.fillRect(X+i*cw,Y+j*15*u,cw-1.2,11*u);}});if(!small)[['出るまで','s'],['当たる','a'],['すき','r'],['くらい','h'],['守り','g'],['むてき','i']].forEach(([n,c],i)=>{const q=X+i*94*u;H.fillStyle=CELL[c];H.fillRect(q,Y-23*u,13*u,13*u);F(n,q+18*u,Y-11*u,15.5,'#f6efe1');});}
 // コンボの数
 if(L.cb.n>1&&!L.dr){const k=Math.min(1,L.cb.t/20);H.globalAlpha=k;const cy=hh*(tall?.36:.24);F(L.cb.n+' 連',hw/2,cy,46,'#ffcf8a','center',min);F(L.cb.d.toFixed(1)+'%',hw/2,cy+28*u,20,'#f3ead8','center');H.globalAlpha=1;}
 // 自分の入力
 if(o.inp){L.log.slice(0,11).forEach((e,i)=>{H.globalAlpha=1-i*.07;F(e.k||'・',22*u,top+(70+i*22)*u,16,'#f3ead8');F(e.n,112*u,top+(70+i*22)*u,13,'#a39b8c','right');});H.globalAlpha=1;}
 // コンボ練習の 手順
 if(L.dr){const d=L.dr,C=[];d.s.forEach((s,i)=>{if(s.j)C.push({t:'ジャンプ',i,k:1});C.push({t:(s.air?'空中 ':'')+s.t.join('＋'),n:mvName(a.key,s.id),i});});const sz=small?14:17;H.font=`700 ${sz*u}px sans-serif`;const W=C.map(c=>H.measureText(c.t).width*1.08+22*u);let tw=W.reduce((p,q)=>p+q+16*u,-16*u);const y=top+(tall?(o.fr?226:52):wide?-20:small?52:o.fr?108:44)*u,mw=hw*(wide?.47:o.fr&&!small?.56:.9),cx=hw*(wide?.25:.5),sc=Math.min(1,mw/tw);H.save();H.translate(cx,y);H.scale(sc,sc);let x=-tw/2;
  C.forEach((c,q)=>{const ok=c.i<d.i,now=c.i===d.i;H.fillStyle=ok?'#5fc487':now?'#f0772b':'rgba(10,13,16,.80)';H.fillRect(x,-19*u,W[q],28*u);if(now){H.strokeStyle='#ffd9b0';H.lineWidth=2;H.strokeRect(x,-19*u,W[q],28*u);}txt(c.t,x+W[q]/2,0,sz*u,ok?'#10161a':'#f3ead8','center',undefined,700,0);if(c.n)txt(c.n,x+W[q]/2,25*u,15*u,'#f6efe1','center');if(q<C.length-1)txt('›',x+W[q]+8*u,1*u,18*u,'#a39b8c','center');x+=W[q]+16*u;});H.restore();
  F(L.demo?'お手本を 再生中':`${d.c.n}　ひび ${d.c.h}% から　${d.ok}回 成功`,cx,y+58*u,18,L.demo?'#ffcf8a':'#e9e2d4','center');if(d.i===d.c.q.length)F(L.demo?'こう つなぐ':'成功！',hw/2,hh*.34+(o.fr&&!small?50*u:0),L.demo?40:64,'#ffcf8a','center',min);}
 // 左上：いまの状態と 近道キー
 const st=[];if(L.recOn)st.push(['● 録画中 '+(L.rec.length/60).toFixed(1)+'秒','#ff6a5a']);else if(o.dm)st.push(['相手：'+LABV.dm[o.dm],'#e9e2d4']);if(o.sp)st.push([o.sp===3?'コマ送り中':'はやさ '+LABV.sp[o.sp],'#ffcf8a']);if(HBS[o.hb]>=0&&!L.dr)st.push(['ひび '+HBS[o.hb]+'%で 固定','#e9e2d4']);st.forEach(([s,c],i)=>F(s,18*u,top+(22+(wide&&L.dr?46:0)+i*24)*u,18,c));
 if(!coarse&&guide){const z=small?12:15,h=(small?22:27)*u,f=`700 ${z*u}px sans-serif`;guide.forEach((R,r)=>{H.font=f;const W=R.map(([k,l])=>[H.measureText(k).width+12*u,H.measureText(l).width+18*u]),tw=W.reduce((p,q)=>p+q[0]+q[1]+5*u,-8*u),sc=Math.min(1,(hw-16*u)/tw);H.save();H.translate(hw/2,(small?16:21)*u+r*(small?25:31)*u);H.scale(sc,sc);H.fillStyle='rgba(16,20,24,.9)';H.fillRect(-tw/2-7*u,-h/2,tw+14*u,h);let x=-tw/2;
  R.forEach(([k,l],i)=>{const [a,b]=W[i];H.fillStyle=r?'#ffcf8a':'#e9e2d4';H.fillRect(x,-h/2+3*u,a,h-6*u);txt(k,x+a/2,z*.36*u,z*u,'#14191d','center',undefined,700,0);txt(l,x+a+5*u,z*.36*u,z*u,'#f6efe1','left',undefined,700,0);x+=a+b+5*u;});H.restore();});}
 H.restore();}
