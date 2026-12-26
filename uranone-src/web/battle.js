// 戦闘。曲の 拍に そろえた 攻撃と 弾よけ。進行は async、弾は 拍で 待つ ジェネレーター。
import{G,I,VW,VH,wait,tween,until,shake,flash,eat}from'./core.js';import*as S from'./snd.js';import{sfx}from'./snd.js';
import{figure,POSE,mixp}from'./body.js';import{FOE}from'./foes.js';import{path,lerp,clamp,ss,al,TAU}from'./draw.js';
import{txt,panel,heart,cursor,bar,key,rr,COL,F,WHO,portrait,say,choose,wrap,note}from'./ui.js';import{HERO,MAGIC,ITEM,atkOf,defOf}from'./data.js';import{SHOT,drawShot}from'./shots.js';
export let B=null;export const RH={r:null};export const DM=()=>[.55,1,1.4][G.set.diff];const sleep=wait;
const HP_=[[250,476],[128,462],[196,402]],FP=[[[1010,470]],[[930,480],[1130,452]],[[900,486],[1050,440],[1180,484]]];
const CV=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const foes=()=>B.f.filter(f=>!f.gone);export const heroes=()=>B.h.filter(h=>h.hp>0);
export async function battle(o){
  const s=G.s;B={o,f:[],h:[],tp:Math.min(50,(s.tp0||0)),box:{x:640,y:262,w:0,h:0,a:0},ht:null,b:[],gen:[],ring:[],pop:[],msg:'',mn:0,ph:'in',t:0,turn:0,menu:null,cam:0,dim:0,slow:1,res:{killed:[],spared:[]},key:0,note:null,bub:null,big:null,sel:null,graz:0,hits:0,dark:0,used:{}};
  s.party.forEach((k,i)=>{const d=HERO[k];B.h.push({k,d,i,n:d.n,hp:Math.max(1,Math.min(s.hp[k],d.hp)),mx:d.hp,x:-260,y:HP_[i][1],hx:HP_[i][0],p:{...POSE.idle},to:'idle',ex:'n',c:CV(360,420),ct:-i*.03,hit:0,a:1,ox:0,cmd:null,tk:0})});
  const fp=FP[o.foes.length-1];o.foes.forEach((D,i)=>{B.f.push({D,k:D.k,n:D.n+(o.foes.filter(q=>q.k===D.k).length>1?'ＡＢＣ'[o.foes.slice(0,i).filter(q=>q.k===D.k).length]:''),hp:D.hp,mx:D.hp,mood:0,x:VW+300,hx:(D.x||fp[i][0]),y:D.y||fp[i][1],sc:D.sc||.82,s:{hurt:0,mood:0,atk:0,ph:0,open:0},c:CV(D.cw||400,D.ch||460),ct:-i*.02,st:{},i,atkm:1,gone:0,a:1,seen:0})});
  S.play(o.bgm||'battle',{fade:.25,sync:0,b:1});await tween(.55,k=>{B.h.forEach(h=>h.x=lerp(-260,h.hx,ss(k)));B.f.forEach(f=>f.x=lerp(VW+300,f.hx,ss(k)));B.dark=k});
  if(o.start)await o.start(B);let r=null;
  while(!r){B.turn++;r=await playerTurn();if(!r)r=check();if(r)break;r=await enemyTurn();if(!r)r=check()}
  const res=B.res;res.how=r;if(r==='lose'){return{how:'lose'}}
  B.menu=null;if(r==='win'){if(o.onwin)await o.onwin(B);if(!o.nofan){S.play('win',{sync:0,fade:.15});B.h.forEach(h=>{if(h.hp<=0)h.hp=1;pose(h,'win','happy')});const g=res.gold||0;s.gold+=g;await line(o.wintxt||(res.killed.length&&!res.spared.length?`しずかに なった。 音符玉を ${g}こ ひろった。`:res.spared.length&&!res.killed.length?`だれも きずつけずに おわった。 音符玉を ${g}こ もらった。`:`戦いが おわった。 音符玉 ${g}こ。`));await sleep(.9)}}
  s.party.forEach((k,i)=>{s.hp[k]=Math.max(1,B.h[i].hp)});if(o.keep)return res;await tween(.4,k=>{B.dark=1-k;B.h.forEach(h=>h.a=1-k);B.f.forEach(f=>f.a=Math.min(f.a,1-k));B.pa=1-k});B=null;return res}
// 始まりの 夢：暗やみで 旋律を 受けとる
export async function dream(N,texts){B={o:{},f:[],h:[],tp:0,box:{x:640,y:330,w:420,h:380,a:0},ht:{x:640,y:430,inv:0},b:[],gen:[],ring:[],pop:[],msg:'',mn:0,ph:'dream',t:0,cam:0,dim:0,slow:1,dark:1,pa:0,graz:0,hits:0,used:{},tg:[],got:0,boxc:'rgba(0,0,0,0)',free:1};await tween(1.4,k=>{B.box.a=k});
  const c=ctx({D:{atk:0},atkm:0,s:{}});B.tx=texts;B.gen=[{g:N(c),nb:Math.ceil(S.beat())+1}];await until(()=>B.gen.every(q=>q.done)&&!B.b.length);await sleep(.6);const g=B.got;await tween(1,k=>{B.box.a=1-k});B=null;return g}
export const endBattle=async()=>{if(!B)return;await tween(.5,k=>{B.dark=1-k;B.h.forEach(h=>h.a=1-k);B.f.forEach(f=>f.a=Math.min(f.a,1-k));B.pa=1-k});B=null};
const check=()=>!heroes().length?'lose':!foes().length?'win':null;
export function pose(h,p,ex){h.to=p;if(ex)h.ex=ex}
export async function line(t,o={}){B.msg=t;B.mn=0;B.ml=t.replace(/\{[rgtvs]|\}/g,'').length;await until(()=>B.mn>=B.ml||I.p.a&&(I.p.a=0,B.mn=B.ml,1));if(o.hold!==0)await waitKey(o.hold??.7)}
const waitKey=t=>{let q=0;return until(()=>{q+=G.dt;if(I.p.a||I.p.b){I.p.a=I.p.b=0;return true}return q>t+1.3})};
export async function bubble(f,t,T){B.bub={f,t,n:0,T,age:0};await until(()=>B.bub.n>=t.length||I.p.a&&(I.p.a=0,B.bub.n=t.length,1));let q=0;await until(()=>{q+=G.dt;return q>(T??1.1)||(I.p.a&&(I.p.a=0,1))});B.bub=null}
export function pop(x,y,t,col,z=40){B.pop.push({x,y,t,col,z,a:0})}
export function mood(f,v,quiet){const o=f.mood;f.mood=clamp(f.mood+v,0,100);if(!quiet){pop(f.x,f.y-190*f.sc,(v>=0?'なごみ ＋':'なごみ －')+Math.abs(Math.round(v)),v>=0?COL.teal:COL.red,30);sfx(v>=0?'mood':'no')}if(f.mood<100)f.ready=0;if(o<100&&f.mood>=100){sfx('spare',{v:.8});f.ready=1;pop(f.x,f.y-240*f.sc,'ゆるせる！',COL.gold,34)}}
export function hurtFoe(f,d,crit){d=Math.max(1,Math.round(d));f.hp-=d;f.s.hurt=1;f.sh=.4;pop(f.x+(Math.random()*40-20),f.y-150*f.sc,d+(crit?'！':''),crit?COL.gold:'#fff',crit?64:48);sfx(crit?'crit':'hit',{jit:.06});shake(crit?9:4,.2);G.hs=crit?.09:.045;if(f.D.onhurt)f.D.onhurt(f,B)}
export function heal(h,v){v=Math.round(v);const d=h.hp<=0;h.hp=Math.min(h.mx,Math.max(0,h.hp)+v);if(d){pose(h,'idle','soft')}pop(h.x+20,h.y-200,'＋'+v,COL.teal,40);sfx('heal')}
export const tp=v=>{B.tp=clamp(B.tp+v,0,100)};
// ---------- 選ぶ
const CMD=[['atk','攻撃'],['act','行動'],['mag','魔法'],['item','道具'],['spare','ゆるす'],['guard','守る'],['flee','逃げる']];
async function pick(list,o={}){ // {n,d,off,r}
  return new Promise(r=>{B.menu={type:'list',list,i:Math.max(0,list.findIndex(q=>!q.off)),r,o,t:0}})}
const target=(l,k,o={})=>new Promise(r=>{B.menu={type:'tg',l,k,i:Math.max(0,o.i||0),r,t:0,o}});
async function playerTurn(){
  B.ph='cmd';B.box.a=0;for(const h of B.h){h.g=0;h.cv=0;if(h.hp<=0){h.hp+=Math.ceil(h.mx*.13);if(h.hp>0){pose(h,'idle','n');sfx('heal',{v:.6})}}else pose(h,'idle',h.hp<h.mx*.3?'pain':'n');h.cmd=null}
  for(const f of foes()){const L=f.ready&&f.D.lr?f.D.lr:f.D.flav;if(f===foes()[B.turn%foes().length]||!B.fl){B.fl=typeof L==='function'?L(f,B):L[(B.turn+f.i)%L.length]}}
  line(B.fl,{hold:0});B.fl=null;const Q=B.h;let i=0;const back=[];
  while(i<Q.length){const h=Q[i];if(h.hp<=0){i++;continue}B.cur=h;pose(h,'ready');const c=await command(h);if(c===null){let j=i-1;while(j>=0&&Q[j].hp<=0)j--;if(j<0)continue;pose(h,'idle');const p=Q[j].cmd;if(p){if(p.tp)tp(p.tp);if(p.item!=null)G.s.items.splice(p.item,0,p.id);if(p.c==='guard')tp(-p.g)}Q[j].cmd=null;i=j;continue}h.cmd=c;pose(h,c.c==='guard'?'guard':'idle');if(c.c==='flee')break;i++}
  B.cur=null;B.menu=null;
  // 逃げる
  if(Q.some(h=>h.cmd?.c==='flee')){sfx('flee');if(B.o.noflee){await line(B.o.noflee===1?'逃げられない！':B.o.noflee)}else if(Math.random()<.65+B.graz*.02+B.fleeN*.25||B.fleeN){Q.forEach(h=>pose(h,'wind','fear'));tween(.5,k=>Q.forEach(h=>h.x=lerp(h.hx,-260,k)));await line('みんなで いそいで 逃げだした！');return'flee'}else{B.fleeN=1;await line('回りこまれた！ （つぎは かならず 逃げられる）')}return null}
  B.ph='act';
  for(const h of Q){const c=h.cmd;if(!c||h.hp<=0)continue;if(c.c==='act'){await doAct(h,c)}if(!foes().length)return'win'}
  for(const h of Q){const c=h.cmd;if(!c||h.hp<=0)continue;if(c.c==='mag')await doMagic(h,c);if(c.c==='item')await doItem(h,c);if(c.c==='spare')await doSpare(h,c);if(!foes().length)return'win'}
  const A=Q.filter(h=>h.cmd?.c==='atk'&&h.hp>0);if(A.length)await attack(A);if(!foes().length)return'win';
  if(A.length===0)for(const f of foes())f.st.quiet=(f.st.quiet||0)+1;else for(const f of foes())f.st.quiet=0;
  for(const f of foes())if(f.D.after)await f.D.after(f,B);return null}
async function command(h){
  for(;;){const c=await new Promise(r=>{B.menu={type:'cmd',h,i:h.li||0,r,t:0}});if(c===null)return null;h.li=c;const k=CMD[c][0];
    if(k==='atk'){const t=foes().length>1?await target(foes(),'foe',{hp:1}):foes()[0];if(t)return{c:'atk',t};continue}
    if(k==='act'){const t=foes().length>1?await target(foes(),'foe',{mood:1}):foes()[0];if(!t)continue;const L=actList(h,t);const a=await pick(L.map(a=>({n:a.n,d:a.d,off:a.off&&a.off(t,B),cost:a.tp,r:a,tag:a.tag})),{title:t.n,mood:t});if(a){if(a.tp){if(B.tp<a.tp){sfx('no');continue}tp(-a.tp)}return{c:'act',t,a,tp:a.tp}}continue}
    if(k==='mag'){const m=await pick(h.d.mag.map(id=>({n:MAGIC[id].n,d:MAGIC[id].d,cost:MAGIC[id].tp,off:B.tp<MAGIC[id].tp,r:id})),{title:'余韻を つかう'});if(!m)continue;const M=MAGIC[m];let t=null;if(M.t==='foe'){t=foes().length>1?await target(foes(),'foe',{mood:M.mood,hp:!M.mood}):foes()[0];if(!t)continue}if(M.t==='ally'){t=await target(B.h,'ally');if(!t)continue}tp(-M.tp);return{c:'mag',m,t,tp:M.tp}}
    if(k==='item'){const it=G.s.items;if(!it.length){sfx('no');note('道具を 持っていない');continue}const m=await pick(it.map((id,i)=>({n:ITEM[id].n,d:ITEM[id].d,r:{i}})),{title:'道具'});if(!m)continue;const id=it[m.i],T=ITEM[id];let t=null;if(T.t!=='all'){t=await target(B.h,'ally');if(!t)continue}it.splice(m.i,1);return{c:'item',id,item:m.i,t}}
    if(k==='spare'){const t=foes().length>1?await target(foes(),'foe',{mood:1}):foes()[0];if(t)return{c:'spare',t};continue}
    if(k==='guard'){const g=Math.min(16,100-B.tp);tp(16);sfx('guard');return{c:'guard',g}}
    if(k==='flee')return{c:'flee'}}}
const actList=(h,f)=>{const A=typeof f.D.acts==='function'?f.D.acts(f,B):f.D.acts;const L=A.filter(a=>(a.by||'naru')===h.k);if(h.k==='naru')L.unshift({n:'ようすを見る',d:'相手のことを よく見る',f:async(f)=>{f.seen=1;await line(typeof f.D.look==='function'?f.D.look(f):f.D.look,{hold:1.4});mood(f,f.lk?0:8);f.lk=1}});return L};
async function doAct(h,c){let f=c.t;if(f.gone)f=foes()[0];if(!f)return;pose(h,'act','talk');B.foc=f;await c.a.f(f,h,B);B.foc=null;pose(h,'idle','n');if(f.D.phase)await f.D.phase(f,B)}
async function doMagic(h,c){const M=MAGIC[c.m];pose(h,'cast','sing');sfx('cast');B.big={t:M.n,a:0,T:.9,col:COL.vio};B.ring.push({x:h.x+30,y:h.y-130,t:0,T:.7,c:M.col||'#c9b8ff',r:220});let t=c.t;if(M.t==='foe'&&t.gone)t=foes()[0];await sleep(.5);if(t||M.t!=='foe')await M.f(h,t,B,{hurtFoe,mood,heal,line,pop,pose,foes,heroes,attack,rhythm,sleep,kill,sfx,shake,flash});pose(h,'idle','n');if(t&&t.D&&t.D.phase&&!t.gone)await t.D.phase(t,B)}
async function doItem(h,c){const T=ITEM[c.id];pose(h,'item','smile');sfx('open',{v:.6});const L=c.t?[c.t]:B.h;for(const t of L){if(T.hp)heal(t,T.hp)}if(T.tp){tp(T.tp);sfx('charge')}await line(`${h.n}は ${T.n}を つかった。`,{hold:.3});pose(h,'idle','n')}
async function doSpare(h,c){let f=c.t;if(f.gone)f=foes()[0];if(!f)return;pose(h,'act','soft');if(f.mood>=100){await spare(f)}else{sfx('spare',{v:.35,r:.8});await line(`${f.n}に 手を のばした。 …まだ 心は ひらいていない。`,{hold:.4});mood(f,5)}pose(h,'idle','n')}
export async function spare(f){f.gone=1;f.s.mood=1;f.s.atk=0;sfx('spare');B.res.spared.push(f.k);B.res.gold=(B.res.gold||0)+Math.round((f.D.gold||8)*1.2);for(let i=0;i<22;i++)B.ring.push({p:1,x:f.x+Math.random()*180-90,y:f.y-Math.random()*200*f.sc,vx:Math.random()*60-30,vy:-60-Math.random()*90,t:-Math.random()*.4,T:1.1,c:['#7fe6d2','#ffd87a','#fff'][i%3],k:i%2});await line(typeof f.D.bye==='function'?f.D.bye(f):f.D.bye||`${f.n}は 笑って 帰っていった。`,{hold:.4});if(!f.D.stay)await tween(.45,k=>{f.a=1-k;f.x=f.hx+k*120})}
export async function kill(f){f.gone=1;B.res.killed.push(f.k);B.res.gold=(B.res.gold||0)+(f.D.gold||8);f.s.hurt=1;sfx('burst');flash('#fff',.25);for(let i=0;i<34;i++)B.ring.push({p:1,x:f.x+Math.random()*160-80,y:f.y-Math.random()*210*f.sc,vx:Math.random()*320-160,vy:-Math.random()*260,g:420,t:0,T:.9+Math.random()*.4,c:['#1d1840','#5a4bb0','#fff','#ff7a80'][i%4],k:2});if(!f.D.stay)await tween(.5,k=>{f.a=1-k});if(f.D.die)await line(f.D.die,{hold:.5})}
// ---------- 拍に 合わせて 押す：notes[{b 拍, c 色, l 段}] → 0〜1 の できばえ
export async function rhythm(N,o={}){if(B)B.menu=null;const spb=S.spb(),W=[.055,.115,.19].map(v=>v*(G.set.diff===0?1.5:G.set.diff===2?.85:1));const L=o.lead??Math.max(2,Math.ceil(1.15/spb));let b0=Math.ceil(S.beat())+L;if(o.bar!==0){const m=o.bar||2;b0=Math.ceil(b0/m)*m}
  const R={N:N.map(n=>({...n,at:b0+n.b,q:null})),o,t:0,b0,a:0};RH.r=R;const last=Math.max(...R.N.map(n=>n.at));
  await until(()=>{const b=S.beat();R.a=Math.min(1,R.a+G.dt*6);if(I.p.a){const bp=S.beat(I.pt.a),n=R.N.filter(n=>n.q==null).sort((a,c)=>a.at-c.at)[0];I.p.a=0;if(n&&n.at-bp<.9/1){const d=Math.abs(n.at-bp)*spb;if(d<=W[2]||n.at-bp<.6){n.q=d<=W[0]?1:d<=W[1]?.8:d<=W[2]?.5:0;n.ht=0;sfx(n.q>=1?'shine':n.q>.6?'tick':n.q?'tock':'miss',{v:.8});if(o.on)o.on(n)}}}
    for(const n of R.N)if(n.q==null&&(b-n.at)*spb>W[2]+.02){n.q=0;n.ht=0;if(o.on)o.on(n)}
    if(G.autoR)for(const n of R.N)if(n.q==null&&b>=n.at){n.q=G.autoR;n.ht=0;if(o.on)o.on(n)}
    return R.N.every(n=>n.q!=null)&&b>last+.5});await sleep(.12);RH.r=null;return R.N.map(n=>n.q)}
const HIT=[[0],[0,.5],[0]];
async function attack(A){B.ph='atk';B.msg='';const N=[];let b=0;for(const h of A){for(const d of h.d.beat){N.push({b:b+d,h,c:h.d.col})}b+=Math.ceil(h.d.beat[h.d.beat.length-1]+.01)||1;if(b%1)b=Math.ceil(b)}
  A.forEach(h=>pose(h,'wind','angry'));const Q=new Map(A.map(h=>[h,[]]));let run=[];
  await rhythm(N,{title:'拍に 合わせて！',bar:2,on:n=>{const h=n.h;Q.get(h).push(n.q);if(Q.get(h).length===h.d.beat.length)run.push(strike(h,Q.get(h)))}});await Promise.all(run);await sleep(.25)}
async function strike(h,q){let f=h.cmd.t;if(!f||f.gone)f=foes().find(x=>x.hp>0);const v=q.reduce((a,b)=>a+b,0)/q.length;if(!f||f.hp<=0)return;const x0=h.hx,x1=Math.min(f.x-190,h.hx+470);pose(h,'hit','mad');sfx('swing');h.snap=1;await tween(.09,k=>{h.x=lerp(x0,x1,k)});if(v<=.05){pop(f.x,f.y-170*f.sc,'はずれ','#9c93c4',36);sfx('miss')}else{const at=atkOf(h.k)*(v>=.99?1.55:.55+v*.6)*(f.st.weak?1.4:1);hurtFoe(f,at*2.1*(.94+Math.random()*.12)-(f.D.df||0)*(f.st.soft?.4:1),v>=.99);tp(v>=.99?6:3);B.ring.push({x:f.x-20,y:f.y-110*f.sc,t:0,T:.3,c:h.d.col,r:130,sl:1})}
  await sleep(.12);pose(h,'follow');await sleep(.1);if(f.hp<=0&&!f.gone){if(f.D.phase&&await f.D.phase(f,B)){}else if(!f.D.nokill)await kill(f)}else if(f.D.phase)await f.D.phase(f,B);await tween(.2,k=>{h.x=lerp(x1,x0,ss(k))});pose(h,'idle','n')}
// ---------- 敵の 番
async function enemyTurn(){B.ph='en';B.msg='';const A=foes();const al_=heroes();B.tg=A[0].D.boss?al_:[al_[Math.random()*al_.length|0]];const cv=al_.find(h=>h.cv);if(cv)B.tg=[cv];
  const T=[];for(const f of A){const t=f.D.turn(f,B);if(t)T.push([f,t])}const sayer=A[(B.turn)%A.length],ln=sayer.D.say&&(typeof sayer.D.say==='function'?sayer.D.say(sayer,B):sayer.D.say[(B.turn+sayer.i)%sayer.D.say.length]);
  const main=T[0]?.[1]||{},bx=main.box||[290,220];B.box={x:640,y:main.by||258,w:20,h:20,a:0};B.ht={x:640,y:(main.by||258)+20,inv:0,vx:0,vy:0,mode:main.mode||0};sfx('open',{v:.5});B.h.forEach(h=>h.hp>0&&h.cmd?.c==='guard'&&pose(h,'guard','angry'));
  const op=tween(.3,k=>{B.dim=k;B.box.a=k;B.box.w=lerp(20,bx[0],ss(k));B.box.h=lerp(20,bx[1],ss(k))});if(ln)await Promise.all([op,bubble(sayer,ln,.9)]);else await op;
  B.b=[];B.gen=[];const b0=Math.ceil(S.beat()+.35);let len=0;for(const[f,t]of T){f.s.atk=.5;B.gen.push({f,g:t.g(f,B,ctx(f)),nb:b0});len=Math.max(len,t.len||12)}B.end=b0+len*(T.length>1?.85:1);B.wt=0;B.lose=0;
  await until(()=>B.lose||S.beat()>=B.end||(B.gen.every(q=>q.done)&&!B.b.length&&S.beat()>b0+4));B.gen=[];for(const b of B.b){b.die=1}for(const f of A)f.s.atk=0;const lost=B.lose;await tween(.22,k=>{B.dim=1-k;B.box.a=1-k});B.b=[];B.ht=null;B.box.a=0;B.slow=1;
  if(lost)return'lose';for(const f of foes())if(f.D.afterE)await f.D.afterE(f,B);return null}
// 弾の 台本に わたす 道具。拍で 待つ：yield 拍数
const ctx=f=>({get x0(){return B.box.x-B.box.w/2},get x1(){return B.box.x+B.box.w/2},get y0(){return B.box.y-B.box.h/2},get y1(){return B.box.y+B.box.h/2},get cx(){return B.box.x},get cy(){return B.box.y},get H(){return B.ht},r:(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a),pk:a=>a[Math.random()*a.length|0],spb:S.spb(),sfx,shake,
  add(k,x,y,vx=0,vy=0,o={}){const b={k,x,y,vx,vy,r:SHOT[k]?.r||8,t:0,a:0,s:1,rot:0,p:f.D.atk*f.atkm,f,...o};B.b.push(b);return b},
  aim(x,y,v,o=0){const a=Math.atan2(B.ht.y-y,B.ht.x-x)+o;return[Math.cos(a)*v,Math.sin(a)*v]},
  gold(x,y,o={}){return this.add('gold',x,y,0,0,{good:1,life:3,...o})},box(w,h,s=.4){const a=B.box.w,b=B.box.h;return tween(s,k=>{B.box.w=lerp(a,w,k);B.box.h=lerp(b,h,k)})}});
export const nb=()=>S.beat();
function hitHero(b){const H=B.ht;if(H.inv>0||G.god)return;H.inv=1.15;B.hits++;G.s.st.hit=(G.s.st.hit||0)+1;let L=B.tg.filter(h=>h.hp>0);if(!L.length)L=heroes();const n=L.length;for(const h of(n>1?[L[Math.random()*n|0]]:L)){let d=b.p*DM()*(h.cmd?.c==='guard'?.5:1)*(h.cv?.5:1)*(B.used.barrier?.6:1)-defOf(h.k);d=Math.max(2,Math.round(d*(.92+Math.random()*.16)));h.hp-=d;pop(h.x,h.y-170,'-'+d,COL.red,44);pose(h,'hurt','pain');h.hit=.45;if(h.hp<=0){h.hp=-Math.round(h.mx*.35);pose(h,'down','close');sfx('down');pop(h.x,h.y-120,'たおれた',COL.red,34)}}sfx('hurt');shake(8,.25);flash('#ff2a4a',.22);G.hs=.07;if(!heroes().length)B.lose=1}
function stepShots(dt){const H=B.ht,bx=B.box;const sl=B.slow*(G.set.diff===0?.82:G.set.diff===2?1.1:1);
  const nbv=S.beat();for(const q of B.gen){let k=0;while(!q.done&&nbv>=q.nb&&k++<40){const r=q.g.next();if(r.done)q.done=1;else{q.nb+=Math.max(.0625,(r.value||.25)/(B.slow<1?.8:1))}}if(nbv>q.nb+3)q.nb=nbv}
  if(H){H.inv=Math.max(0,H.inv-dt);const v=(I.h.b?105:215)*dt;H.x+=I.x*v;H.y+=I.y*v;if(H.push){H.x+=H.push[0]*dt;H.y+=H.push[1]*dt}H.x=clamp(H.x,bx.x-bx.w/2+13,bx.x+bx.w/2-13);H.y=clamp(H.y,bx.y-bx.h/2+13,bx.y+bx.h/2-13)}
  for(let i=B.b.length-1;i>=0;i--){const b=B.b[i];const d=dt*sl;b.t+=d;b.a=Math.min(1,b.a+dt*8);if(b.die){b.a-=dt*16;if(b.a<=0){B.b.splice(i,1)}continue}
    if(b.upd)b.upd(b,d,B);b.vx+=(b.ax||0)*d;b.vy+=(b.ay||0)*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.spin)b.rot+=b.spin*d;else if(b.face)b.rot=Math.atan2(b.vy,b.vx);
    if((b.life&&b.t>b.life)||b.x<-60||b.x>VW+60||b.y<-90||b.y>VH){B.b.splice(i,1);continue}
    if(b.warn&&b.t<b.warn)continue;if(b.end&&b.t>b.end)continue;if(!H||b.nohit)continue;if(B.free&&!b.good)continue;
    let D;if(b.seg){const[ax,ay,cx_,cy_]=b.seg(b),vx=cx_-ax,vy=cy_-ay,L=vx*vx+vy*vy||1,u=clamp(((H.x-ax)*vx+(H.y-ay)*vy)/L);D=Math.hypot(H.x-ax-vx*u,H.y-ay-vy*u)-(b.w||6)}else if(b.rc){const[w_,h_]=b.rc;D=Math.hypot(Math.max(0,Math.abs(H.x-b.x)-w_/2),Math.max(0,Math.abs(H.y-b.y)-h_/2))}else D=Math.hypot(H.x-b.x,H.y-b.y)-b.r*b.s;
    if(b.good){if(D<(B.free?30:13)){B.b.splice(i,1);if(b.get)b.get(b,B);else{tp(7);sfx('shine',{v:.6});pop(b.x,b.y-10,'＋余韻',COL.gold,22)}}continue}
    if(D<6&&H.inv<=0){hitHero(b);if(!b.stay)b.die=1}else if(D<24&&!b.gz&&H.inv<=0){b.gz=1;tp(b.stay?1.6:2.4);B.graz++;G.s.st.graze=(G.s.st.graze||0)+1;sfx('graze',{v:.42,jit:.1});B.ring.push({x:H.x,y:H.y,t:0,T:.28,c:'#fff',r:30,th:2})}}}
// ---------- 毎コマ
export function tick(dt){if(!B)return;B.t+=dt;const fr=G.hs>0;if(B.mn<B.ml){B.mn+=dt*60;}if(B.bub){const o=B.bub.n|0;B.bub.n+=dt*28;B.bub.age+=dt;if((B.bub.n|0)>o&&(B.bub.n|0)%2&&B.bub.n<B.bub.t.length)sfx(WHO[B.bub.f.k]?.[2]||'v_dark',{v:.45,jit:.08,r:B.bub.f.D.vr||1})}
  G.beatK=Math.max(0,1-((S.beat()%1+1)%1)*3);
  for(const h of B.h){const T=POSE[h.to];h.p=mixp(h.p,T,h.snap?1:1-Math.exp(-dt*16));h.snap=0;h.hit=Math.max(0,h.hit-dt);if(h.hit===0&&h.to==='hurt'&&B.ph==='en')pose(h,h.cmd?.c==='guard'?'guard':'idle',h.hp<h.mx*.3?'pain':'n')}
  for(const f of B.f){f.s.hurt=Math.max(0,f.s.hurt-dt*(f.gone?0:2.2));f.s.mood=f.mood/100;f.sh=Math.max(0,(f.sh||0)-dt);f.s.open=lerp(f.s.open,f.s.ph>0?1:0,1-Math.exp(-dt*2))}
  for(let i=B.pop.length-1;i>=0;i--){B.pop[i].a+=dt;if(B.pop[i].a>1.05)B.pop.splice(i,1)}for(let i=B.ring.length-1;i>=0;i--){const r=B.ring[i];r.t+=dt;if(r.p&&r.t>0){r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=(r.g||0)*dt}if(r.t>r.T)B.ring.splice(i,1)}if(B.big){B.big.a+=dt;if(B.big.a>B.big.T)B.big=null}
  if(!fr)stepShots(dt);menuTick(dt)}
function menuTick(dt){const m=B.menu;if(!m)return;m.t+=dt;const mv=(n,c)=>{let i=m.i;const o=i;if(I.n.r)i++;if(I.n.l)i--;if(I.n.d)i+=c;if(I.n.u)i-=c;if(c===1||Math.abs(i-o)===1)i=(i+n)%n;else if(i<0||i>=n)i=o;if(i!==o){m.i=i;sfx('move')}};
  if(m.t<.07)return;const done=v=>{B.menu=null;I.p.a=I.p.b=0;m.r(v)};
  if(m.type==='cmd'){mv(7,99);if(I.p.a){sfx('ok');done(m.i)}else if(I.p.b){sfx('back');done(null)}}
  else if(m.type==='list'){mv(m.list.length,2);if(I.p.a){const q=m.list[m.i];if(q.off){sfx('no');I.p.a=0}else{sfx('ok');done(q.r)}}else if(I.p.b){sfx('back');done(null)}}
  else if(m.type==='tg'){mv(m.l.length,1);if(I.p.a){sfx('ok');done(m.l[m.i])}else if(I.p.b){sfx('back');done(null)}}}
// ---------- 描く
const icon=(c,k,x,y,s,col)=>{c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=c.fillStyle=col;c.lineWidth=3;c.lineCap='round';c.lineJoin='round';c.beginPath();
  if(k==='atk'){c.moveTo(-9,9);c.lineTo(3,-3);c.moveTo(-10,3);c.lineTo(-3,10);c.stroke();c.beginPath();c.moveTo(-1,-1);c.lineTo(8,-11);c.lineTo(11,-11);c.lineTo(11,-8);c.lineTo(1,1);c.fill();c.stroke()}
  else if(k==='act'){c.moveTo(-11,-8);c.lineTo(11,-8);c.lineTo(11,5);c.lineTo(0,5);c.lineTo(-6,11);c.lineTo(-6,5);c.lineTo(-11,5);c.closePath();c.stroke();for(const q of[-5,0,5]){c.beginPath();c.arc(q,-1.5,1.6,0,7);c.fill()}}
  else if(k==='mag'){c.moveTo(-5,8);c.lineTo(-5,-9);c.lineTo(8,-11);c.lineTo(8,5);c.stroke();c.beginPath();c.ellipse(-8,8,4.4,3.4,-.3,0,7);c.ellipse(5,5,4.4,3.4,-.3,0,7);c.fill()}
  else if(k==='item'){c.moveTo(-8,-4);c.quadraticCurveTo(0,-9,8,-4);c.lineTo(10,10);c.lineTo(-10,10);c.closePath();c.stroke();c.beginPath();c.arc(0,-6,5,Math.PI,0);c.stroke();c.beginPath();c.moveTo(-9,2);c.lineTo(9,2);c.stroke()}
  else if(k==='spare'){heart(c,0,1,1.05,col,{e:0})}
  else if(k==='guard'){c.moveTo(0,-11);c.lineTo(10,-7);c.quadraticCurveTo(10,6,0,11);c.quadraticCurveTo(-10,6,-10,-7);c.closePath();c.stroke();c.beginPath();c.moveTo(0,-11);c.lineTo(10,-7);c.quadraticCurveTo(10,6,0,11);c.fill()}
  else if(k==='flee'){c.moveTo(-11,0);c.lineTo(6,0);c.moveTo(0,-7);c.lineTo(8,0);c.lineTo(0,7);c.moveTo(11,-10);c.lineTo(11,10);c.stroke()}c.restore()};
export {icon};
let rot=0;function redraw(){const L=[...B.h,...B.f];const n=L.length;const k=G.slowDraw?1:2;for(let q=0;q<Math.min(k,n);q++){const o=L[rot++%n];const g=o.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,o.c.width,o.c.height);if(o.d){g.translate(170,410);const s=.205;g.scale(s,s);g.translate(0,-1100);figure(g,o.k,o.p,G.t,o.ex,null)}else if(o.a>0){g.translate(o.c.width/2,o.c.height-24);g.scale(o.sc,o.sc);FOE[o.k](g,G.t+o.i*.7,o.s)}}}
export function redrawAll(){for(let i=0;i<6;i++)redraw()}
export function draw(c){if(!B)return;const D=B.dark;redraw();c.save();c.globalAlpha=D;
  // 床
  const g=c.createLinearGradient(0,330,0,520);g.addColorStop(0,'rgba(20,12,48,0)');g.addColorStop(1,'rgba(12,6,30,.82)');c.fillStyle=g;c.fillRect(0,330,VW,200);const bk=G.beatK||0;for(let i=0;i<5;i++){c.strokeStyle=`rgba(190,170,255,${.10+bk*.12})`;c.lineWidth=1.5;c.beginPath();const y=380+i*i*7+i*8;c.moveTo(0,y);c.lineTo(VW,y);c.stroke()}
  for(const f of[...B.f].sort((a,b)=>a.y-b.y)){if(f.a<=0)continue;c.globalAlpha=D*f.a*(B.dim&&!B.bub?1-.35*B.dim:1);const sx=f.sh>0?Math.sin(f.sh*90)*8*f.sh*2:0;c.save();c.translate(f.x+sx,f.y);if(f.s.hurt>.7&&!f.gone){c.filter='brightness(1.9)'}c.drawImage(f.c,-f.c.width/2,-f.c.height+24);c.restore();if(f.ready&&!f.gone){c.globalAlpha=D;heart(c,f.x,f.y-(f.D.hh||250)*f.sc-14+Math.sin(G.t*4)*4,1.1,'#ffd87a')}}
  for(const h of[...B.h].sort((a,b)=>a.y-b.y)){c.globalAlpha=D*h.a*(B.dim?1-.35*B.dim*(B.tg&&B.tg.includes(h)?0:1):1);c.save();c.translate(h.x+(h.hit>0?Math.sin(h.hit*80)*6:0),h.y);c.fillStyle='rgba(6,3,20,.4)';c.beginPath();c.ellipse(4,2,62,10,0,0,7);c.fill();c.drawImage(h.c,-170,-402);c.restore();if(B.cur===h){c.globalAlpha=D;c.fillStyle=h.d.col;const y=h.y-262+Math.sin(G.t*6)*4;c.beginPath();c.moveTo(h.x-10,y);c.lineTo(h.x+10,y);c.lineTo(h.x,y+13);c.fill()}}
  c.globalAlpha=D;for(const r of B.ring){const k=r.t/r.T;if(r.t<0)continue;if(r.p){c.globalAlpha=D*(1-k);c.fillStyle=r.c;if(r.k===1){c.beginPath();c.ellipse(r.x,r.y,7,5,-.3,0,7);c.fill();c.fillRect(r.x+5,r.y-18,2.5,18)}else{const s=r.k===2?9*(1-k):5;c.fillRect(r.x-s/2,r.y-s/2,s,s)}}else if(r.sl){c.globalAlpha=D*(1-k);c.strokeStyle='#fff';c.lineWidth=16*(1-k);c.lineCap='round';c.beginPath();c.arc(r.x-40,r.y+20,r.r,-1.7+k,.6+k*.6);c.stroke();c.strokeStyle=r.c;c.lineWidth=8*(1-k);c.stroke()}else{c.globalAlpha=D*(1-k);c.strokeStyle=r.c;c.lineWidth=(r.th||7)*(1-k)+1;c.beginPath();c.arc(r.x,r.y,r.r*ss(k)**.6,0,7);c.stroke()}}
  c.globalAlpha=D;if(B.box.a>0)drawBox(c);drawPanel(c);if(RH.r)drawRhythm(c);
  for(const p of B.pop){const k=p.a,y=p.y-46*(1-Math.exp(-k*7));c.globalAlpha=D*clamp((1.05-k)*5);const z=p.z*(k<.1?1.5-k*5:1);txt(c,p.t,clamp(p.x,90,VW-90),y,z,p.col,'center',{ol:Math.max(6,z*.24)})}
  c.globalAlpha=D;if(B.bub)drawBub(c);if(B.big){const k=B.big.a/B.big.T;c.globalAlpha=D*clamp(Math.min(k*8,(1-k)*6));txt(c,B.big.t,VW/2,150-(1-k)*0,54,'#fff','center',{oc:'#2a1a5a',ol:12})}c.restore()}
function drawBox(c){const b=B.box,x=b.x-b.w/2,y=b.y-b.h/2;c.save();c.globalAlpha*=b.a;if(B.free){for(const q of B.b){const g=c.createRadialGradient(q.x,q.y,2,q.x,q.y,70);g.addColorStop(0,'rgba(255,216,122,.5)');g.addColorStop(1,'rgba(255,216,122,0)');c.fillStyle=g;c.fillRect(q.x-70,q.y-70,140,140);c.save();c.translate(q.x,q.y);c.scale(1.7,1.7);c.translate(-q.x,-q.y);drawShot(c,q,B);c.restore()}const g=c.createRadialGradient(B.ht.x,B.ht.y,4,B.ht.x,B.ht.y,150);g.addColorStop(0,'rgba(127,230,210,.42)');g.addColorStop(1,'rgba(127,230,210,0)');c.fillStyle=g;c.fillRect(B.ht.x-150,B.ht.y-150,300,300);heart(c,B.ht.x,B.ht.y,1.5,'#ff3d5e');c.restore();return}c.fillStyle='rgba(4,2,14,.45)';c.fillRect(0,0,VW,512);c.fillStyle='#07040f';c.fillRect(x,y,b.w,b.h);c.save();c.beginPath();c.rect(x,y,b.w,b.h);c.clip();for(let i=0;i<5;i++){c.fillStyle=`rgba(170,150,255,${.07+(G.beatK||0)*.10})`;c.fillRect(x,y+b.h*(i+1)/6,b.w,2)}c.restore();const p=3+(G.beatK||0)*2.4;c.strokeStyle='#0a0618';c.lineWidth=p+7;c.strokeRect(x,y,b.w,b.h);c.strokeStyle=B.boxc||'#f4efff';c.lineWidth=p;c.strokeRect(x,y,b.w,b.h);
  for(const q of B.b)if(q.under)drawShot(c,q,B);const H=B.ht;if(H){if(!(H.inv>0&&Math.floor(H.inv*14)%2)){if(I.h.b){c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(H.x,H.y,20,0,7);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.stroke()}heart(c,H.x,H.y,1.02,'#ff3d5e',{e:'#fff'})}}for(const q of B.b)if(!q.under)drawShot(c,q,B);c.restore()}
export function drawRhythm(c){const R=RH.r,b=S.beat(),cx=430,cy=250,sp=230;c.save();c.globalAlpha*=R.a;const w=760;panel(c,300,cy-62,w,124,{e:COL.vio});c.save();c.beginPath();c.rect(306,cy-58,w-12,116);c.clip();for(let i=-2;i<=2;i++){c.fillStyle='rgba(190,170,255,.35)';c.fillRect(306,cy+i*16-1,w-12,1.6)}
  const b1=Math.floor(b);for(let i=0;i<6;i++){const x=cx+(b1+i+1-b)*sp;c.fillStyle='rgba(255,255,255,.13)';c.fillRect(x-1,cy-48,2,96)}
  for(const n of R.N){const x=cx+(n.at-b)*sp;if(n.q!=null){n.ht+=G.dt;const k=n.ht*4;if(k<1){c.globalAlpha=R.a*(1-k);c.strokeStyle=n.q>=1?COL.gold:n.q?'#fff':COL.red;c.lineWidth=8*(1-k);c.beginPath();c.arc(cx,cy,30+k*60,0,7);c.stroke();c.globalAlpha=R.a}continue}if(x>1080)continue;c.fillStyle='#fff';c.beginPath();c.ellipse(x,cy,27,21,-.35,0,7);c.fill();c.fillRect(x+20,cy-56,5,54);c.fillStyle=n.c||COL.gold;c.beginPath();c.ellipse(x,cy,21,15,-.35,0,7);c.fill()}
  c.restore();const pl=1+Math.max(0,1-((b%1+1)%1)*4)*.12;c.lineWidth=6;c.strokeStyle='#0a0618';c.beginPath();c.arc(cx,cy,34*pl,0,7);c.stroke();c.lineWidth=3.5;c.strokeStyle='#fff';c.stroke();
  const n=R.N.filter(n=>n.q!=null).pop();if(n&&n.ht<.5)txt(c,n.q>=1?'ぴったり！':n.q>.6?'いい音':n.q?'おしい':'ミス',cx,cy-78-n.ht*20,34,n.q>=1?COL.gold:n.q?'#fff':COL.red,'center');if(R.o.title&&R.N.every(n=>n.q==null)){txt(c,R.o.title,700,cy-78,30,'#fff','center')}key(c,'a',cx-12,cy+86,26);c.restore()}
function drawBub(c){const b=B.bub,f=b.f,z=26;const L=wrap(c,b.t,300,z);const w=Math.max(...L.map(l=>(c.font=`${z}px ${F}`,c.measureText(l).width)))+44,h=L.length*36+26;let x=clamp(f.x-(f.D.bx??150)-w,20,VW-w-20),y=clamp(f.y-(f.D.hh||250)*f.sc-6,24,400);const k=ss(clamp(b.age*8));c.save();c.globalAlpha*=k;c.fillStyle='#fff';c.strokeStyle='#1b1433';c.lineWidth=4;rr(c,x,y,w,h,14);c.fill();c.stroke();c.beginPath();const ty=y+h*.55;c.moveTo(x+w-3,ty-12);c.lineTo(x+w+26,ty+4);c.lineTo(x+w-3,ty+12);c.fill();c.stroke();c.fillRect(x+w-8,ty-11,8,22);let n=b.n|0;L.forEach((l,i)=>{txt(c,l.slice(0,Math.max(0,n)),x+22,y+42+i*36,z,'#1b1433','left',{ol:0});n-=l.length});c.restore()}
function drawPanel(c){const a=B.pa??1;c.save();c.globalAlpha*=a;const y0=524;c.fillStyle='rgba(8,4,24,.94)';c.fillRect(0,y0-8,VW,VH);c.fillStyle='#e9e2ff';c.fillRect(0,y0-10,VW,3);
  // 余韻
  bar(c,20,y0-2,VW-40,12,B.tp/100,B.tp>=100?'#ffd87a':'#8f7bff');const mk=B.menu;let cost=0;if(mk?.type==='list'){cost=mk.list[mk.i]?.cost||0;if(cost){c.fillStyle=B.tp>=cost?'#fff':COL.red;c.globalAlpha*=.6+Math.sin(G.t*8)*.3;const w=(VW-40)*Math.min(B.tp,cost)/100;c.fillRect(20+(VW-40)*B.tp/100-w,y0-2,w,12);c.globalAlpha=a*B.dark}}
  txt(c,`余韻 ${Math.floor(B.tp)}`,VW-24,y0+33,22,B.tp>=100?COL.gold:'#c3b6ff','right');
  // 仲間の 札
  B.h.forEach((h,i)=>{const x=20+i*370,y=y0+18,w=356,cur=B.cur===h;c.fillStyle=cur?'#2b2153':'#1a1236';rr(c,x,y,w,58,10);c.fill();c.strokeStyle=cur?h.d.col:'rgba(200,190,255,.28)';c.lineWidth=cur?3:1.5;c.stroke();c.save();c.beginPath();rr(c,x+5,y+4,58,50,8);c.clip();c.restore();portraitMini(c,h,x+5,y+4);txt(c,h.n,x+72,y+27,23,h.d.col,'left',{ol:0});const hp=Math.max(0,h.hp);bar(c,x+74,y+38,w-92,9,hp/h.mx,h.hp<=0?'#666':h.hp<h.mx*.3?'#ff5a6a':'#7fe6a8');txt(c,h.hp<=0?'たおれている':`${h.hp} / ${h.mx}`,x+w-16,y+27,20,h.hp<h.mx*.3?COL.red:'#fff','right',{ol:0});if(h.cmd){const k=CMD.find(q=>q[0]===h.cmd.c);icon(c,k[0],x+178,y+20,.72,h.d.col)}if(B.ph==='en'&&B.tg&&B.tg.includes(h)&&B.tg.length<3){heart(c,x+w-6,y+4,.9)}});
  const y=y0+92;const m=B.menu;c.fillStyle='rgba(200,190,255,.2)';c.fillRect(20,y-6,VW-40,1.5);
  if(m?.type==='cmd'){CMD.forEach((q,i)=>{const x=34+i*98,on=m.i===i;const col=on?m.h.d.col:'#9c93c4';c.fillStyle=on?'#33285e':'#171031';rr(c,x,y+4,88,84,10);c.fill();c.strokeStyle=on?m.h.d.col:'rgba(200,190,255,.3)';c.lineWidth=on?3.5:1.5;c.stroke();icon(c,q[0],x+44,y+34,on?1.3+Math.sin(G.t*7)*.05:1.15,q[0]==='spare'&&foes().some(f=>f.ready)?COL.gold:col);txt(c,q[1],x+44,y+76,20,on?'#fff':'#9c93c4','center',{ol:0})});const L=wrap(c,B.msg.replace(/\{[rgtvs]|\}/g,''),510,23);let n=B.mn|0;L.slice(0,3).forEach((l,i)=>{txt(c,l.slice(0,Math.max(0,n)),738,y+30+i*31,23,'#efe8ff','left',{ol:0});n-=l.length})}
  else if(m?.type==='list'){const n=m.list.length,pg=Math.floor(m.i/4),v=m.list.slice(pg*4,pg*4+4);v.forEach((q,i)=>{const on=pg*4+i===m.i,x=60+(i%2)*330,yy=y+36+(i/2|0)*44;if(on){c.fillStyle='rgba(255,216,122,.15)';c.fillRect(x-22,yy-29,322,40);cursor(c,x-6,yy-8)}txt(c,q.n,x+14,yy,24,q.off?'#6f6790':on?COL.gold:'#fff','left',{ol:0});if(q.cost)txt(c,q.cost+'',x+286,yy,20,q.off?COL.red:'#c3b6ff','right',{ol:0})});if(n>4)txt(c,`${pg+1}/${Math.ceil(n/4)} ▼`,690,y+100,18,COL.dim,'right',{ol:0});const q=m.list[m.i];if(m.o.title)txt(c,m.o.title,738,y+24,20,COL.dim,'left',{ol:0});if(m.o.mood)moodBar(c,m.o.mood,1000,y+10,230);wrap(c,q.d||'',500,22).slice(0,2).forEach((l,i)=>txt(c,l,738,y+56+i*30,22,'#efe8ff','left',{ol:0}))}
  else if(m?.type==='tg'){m.l.forEach((q,i)=>{const on=m.i===i,yy=y+34+i*32;if(on){cursor(c,54,yy-8)}txt(c,q.n,76,yy,24,on?COL.gold:'#fff','left',{ol:0});if(m.k==='foe'){if(q.seen||q.D.boss)bar(c,360,yy-14,200,11,q.hp/q.mx,'#7fe6a8');else txt(c,'体力 ？',360,yy,20,COL.dim,'left',{ol:0});moodBar(c,q,640,yy-15,220);txt(c,'なごみ',600,yy,18,COL.teal,'right',{ol:0})}else bar(c,360,yy-14,200,11,Math.max(0,q.hp)/q.mx,'#7fe6a8')});const q=m.l[m.i];c.fillStyle=COL.gold;const X=q.x,Y=q.y-(m.k==='foe'?(q.D.hh||250)*q.sc+34:290)+Math.sin(G.t*7)*5;c.beginPath();c.moveTo(X-16,Y);c.lineTo(X+16,Y);c.lineTo(X,Y+20);c.fill();c.strokeStyle='#1b1433';c.lineWidth=3;c.stroke()}
  else if(B.ph==='en'){key(c,'b',50,y+44,24);txt(c,'おしている間 ゆっくり　　弾の すぐそばを 通ると 余韻が たまる',92,y+54,22,COL.dim,'left',{ol:0})}
  else{const L=wrap(c,B.msg.replace(/\{[rgtvs]|\}/g,''),1160,27);let n=B.mn|0;L.slice(0,3).forEach((l,i)=>{txt(c,l.slice(0,Math.max(0,n)),56,y+36+i*37,27,'#fff','left',{ol:0});n-=l.length})}
  c.restore()}
function moodBar(c,f,x,y,w){bar(c,x,y,w,11,f.mood/100,f.mood>=100?'#ffd87a':'#7fe6d2')}
const PMC={};function portraitMini(c,h,x,y){const k=h.k+(h.hp<=0?'close':h.hp<h.mx*.3?'pain':'n');if(!PMC[k]){const q=CV(116,100),g=q.getContext('2d');g.scale(2,2);const id=h.k==='naru'?'naru2':h.k==='hibiki'?'hibiki2':h.k;g.save();g.beginPath();g.rect(0,0,58,50);g.clip();portrait(g,id,h.hp<=0?'close':h.hp<h.mx*.3?'pain':'n',-7,-6,72,null,1);g.restore();PMC[k]=q}c.drawImage(PMC[k],x,y,58,50)}
