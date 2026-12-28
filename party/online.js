// みんなで あそぶ：各自の端末が 自分で 計算して 自分の画面を 描く。送るのは 操作だけ。
//  部屋主＝時計。1/60秒ごとに 全員の 操作を まとめて「何刻めの 操作」として 配る。みんなは それを 順に 流す（計算の 芯は sync.js）
//  とどかなかった分は たのみ直す。ずれた人・あとから 来た人は 区切り（SY.base）＋そのあとの 操作で 追いつく
import{Net,clean,open}from'./net.js?v=1';import{Voice,voVol}from'./voice2.js?v=1';
const Q=new URLSearchParams(location.search),$=(s,e=document)=>e.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const now=()=>performance.now(),Z=Object.freeze([0,0,0])/* 共通の「何も していない」。書きかえると 送った後の 記録まで かわる */,same=(a,b)=>a===b||!!a&&!!b&&a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]&&(a[3]|0)===(b[3]|0);
const ON=window.ON={on:0,host:0,seat:0,seats:[null,null,null,null],K:0,log:[],stat:{mis:0,gap:0,fix:0},map:null,why:''};
const board=async id=>{if(window.G3&&G3.ok){await G3.chars().catch(()=>{});await G3.board(id).catch(()=>{})}};
const mine=()=>G.players.find(p=>p.dev===window.NETME)||null;
const okFeed=f=>Array.isArray(f)&&Number.isInteger(f[0])&&f[0]>=0&&f[0]<4096&&Math.abs(f[1])<=100&&Math.abs(f[2])<=100?[f[0],f[1]|0,f[2]|0,...(f[3]>0&&f[3]<=255?[f[3]|0]:[])]:Z;
// ---- 通信の うけとり
const net=new Net({join:(pid,name)=>hostJoin(pid,name),left:(pid,why)=>hostLeft(pid,why),end:why=>finish(why||'部屋が 閉じました'),msg:(pid,m)=>{try{ON.host?hostMsg(pid,m):guestMsg(m)}catch(e){console.warn(e)}}});ON.net=net;
const voice=ON.voice=new Voice({sig:(id,d)=>net.send(ON.host?id:null,['v',ON.me,id,d]),me:()=>ON.me,where:id=>{const i=ON.seats.findIndex(s=>s&&s.id===id),p=i>=0&&G.players.find(p=>p.dev==='n'+i);return p&&window.uiSpot?uiSpot(p):null},ear:()=>{const p=mine();return p&&window.uiSpot?uiSpot(p):null}});
// ================= 部屋主 =================
const GU=new Map();let evq=[],dq=[],held=[Z,Z,Z,Z],lastF='',readyB='',askGo=0;
function free(pid,tok){let i=ON.seats.findIndex(s=>s&&s.off&&s.tok===tok);if(i<0)i=ON.seats.findIndex((s,k)=>k&&!s);if(i<0)i=ON.seats.findIndex((s,k)=>k&&s.off);return i}
function hostJoin(pid,name){GU.set(pid,{q:[],seq:-1,held:Z,hear:now(),board:'',seat:-1,name:clean(name)||'プレイヤー',mis:0})}
function hostSeat(pid,tok){const g=GU.get(pid);if(!g||g.seat>=0)return;const i=free(pid,tok);if(i<0){net.kick(pid,'部屋が いっぱいです');return}g.seat=i;ON.seats[i]={id:pid,name:g.name,tok};evq.push(['s',i,1]);sendBase(pid);share();toast(g.name+' が 入りました')}
function hostLeft(pid,why){const g=GU.get(pid);GU.delete(pid);if(g&&g.seat>=0){ON.seats[g.seat].off=1;ON.seats[g.seat].id='';evq.push(['s',g.seat,0]);toast(g.name+' が ぬけました'+(G.players.length?'（COMが かわります）':''))}share()}
function hostMsg(pid,m){const g=GU.get(pid);if(!g)return;g.hear=now();const k=m[0];
 if(k==='hey')hostSeat(pid,clean(m[1],12));
 else if(k==='i'){const n=m[1]|0,L=m[2];if(!Array.isArray(L)||L.length>12)return;for(let j=0;j<L.length;j++){const s=n-L.length+1+j;if(s>g.seq){g.q.push(okFeed(L[j]));g.seq=s}}if(g.q.length>40)g.q.splice(0,g.q.length-40)}
 else if(k==='g'){ON.stat.gap++;const a=m[1]|0;if(a<ON.from)sendBase(pid);else sendLog(pid,a)}
 else if(k==='h'){const h=ON.hs.get(m[1]|0);if(h!==undefined&&h!==m[2]){ON.stat.mis++;console.warn('ずれ',m[1],pid);sendBase(pid)}}
 else if(k==='lb')g.board=clean(m[1],12);
 else if(k==='v')relayV(m,pid)}
function relayV(m,pid){const[,a,b,d]=m;if(a!==pid)return;if(b===ON.me)voice.got(a,d);else if(GU.has(b))net.send(b,['v',a,b,d])}
function share(){const s=ON.seats.map(s=>s?{id:s.id,name:s.name,off:s.off?1:0}:null);net.send(null,['n',s,ON.mode]);net.upd({n:ON.seats.filter(s=>s&&!s.off).length,st:scene===SETUP?'lobby':'play'});seen();ui()}
const cut=(a,b)=>{const L=ON.log;let i=L.length;while(i>0&&L[i-1][0]>=a)i--;const o=[];for(;i<L.length&&L[i][0]<b;i++)o.push(L[i]);return o};
function sendLog(pid,a){const b=SY.t;for(;;){const L=cut(a,b);if(L.length<=250){net.send(pid,['r',a,b,L]);return}const e=L[250][0];net.send(pid,['r',a,e,L.slice(0,250)]);a=e}}
function sendBase(pid){const g=GU.get(pid);if(!g||g.seat<0)return;net.send(pid,['b',SY.base,g.seat,ON.seats.map(s=>s?{id:s.id,name:s.name,off:s.off?1:0}:null),lastBefore(SY.base.t)]);sendLog(pid,SY.base.t)}
// 区切りの 直前の 操作（そこから 変わった分だけ 送るので）
const lastBefore=t=>{const L=ON.log;let i=L.length;while(i>0&&L[i-1][0]>=t)i--;return i>0?L[i-1][1]:[Z,0,0,0]};
const bot=t=>{const s=Math.floor(t/50)*2654435761>>>0,a=s%9;return[(t%46<4?16:0)|(a===0?1:a===2?2:a===4?4:a===6?8:0),a===6?100:a===4?-100:0,a===2?100:a===0?-100:0]};
function hostFeed(t){const D=GU.size?clamp(Math.round(Math.max(0,...[...net.L.values()].map(l=>l.rtt||0))/16.7)+2,0,6):0;dq.push(localIn());let me=dq.shift();while(dq.length>D){const n=dq.shift().slice();if(!same(n,me)&&(me[0]>>6||me[3]))n[0]|=me[0]>>6<<6;me=n}
 if(dq.length<D){dq.unshift(me);me=[me[0]&63,me[1],me[2]]}
 const F=[me,0,0,0];for(let i=1;i<4;i++){const s=ON.seats[i];if(!s)continue;if(s.off){const p=G.players[i];F[i]=p&&p.human&&scene!==SETUP?bot(t):0;continue}const g=GU.get(s.id);if(!g){F[i]=Z;continue}
  let f=g.q.shift();if(!f)f=now()-g.hear>900?Z:[g.held[0]&63,g.held[1],g.held[2]];else while(g.q.length>3&&same([f[0]&63,f[1],f[2]],[g.q[0][0],g.q[0][1],g.q[0][2]])&&!g.q[0][3])g.q.shift();g.held=f;F[i]=f}
 return F}
async function hostTick(){const t=SY.t,F=hostFeed(t),e=evq;evq=[];
 if(askGo&&(now()-askGo>25000||[...GU.values()].every(g=>g.seat<0||g.board===BD.id)&&readyB===BD.id)){askGo=0;e.push(['go'])}
 const s=JSON.stringify(F);if(s!==lastF||e.length){lastF=s;ON.log.push(e.length?[t,F,e]:[t,F])}
 await SY.step(F,e);if(SY.t%120===0){ON.hs.set(SY.t,SY.hash());ON.hs.delete(SY.t-3600)}
 if(SY.t%2===0&&GU.size){const relay=[...net.L.values()].some(l=>l.mode==='relay'),a=Math.max(ON.from,SY.t-(relay?100:36));net.send(null,['f',a,SY.t,cut(a,SY.t)],1)}}
// ================= 友だち =================
let sq=0,ring=[],gapAt=0,cur=[Z,0,0,0],ptr=0,loading=0,smp=0;
function guestMsg(m){const k=m[0];
 if(k==='f'||k==='r'){const[,a,b,L]=m;if(!Array.isArray(L)||loading===1)return;if(a>ON.K){if(now()-gapAt>260){gapAt=now();net.send(null,['g',ON.K])}return}for(const e of L)if(e[0]>=ON.K)ON.log.push(e);if(b>ON.K){ON.K=b;ON.got=now()}}
 else if(k==='b')guestBase(m);
 else if(k==='n'){ON.seats=m[1].map(s=>s?{id:String(s.id),name:clean(s.name)||'？',off:s.off?1:0}:null);seen();ui()}
 else if(k==='v'&&m[2]===ON.me)voice.got(m[1],m[3])}
let bq=Promise.resolve();
function guestBase(m){const b=m[1];ON.seat=m[2]|0;window.NETME='n'+ON.seat;ON.seats=m[3].map(s=>s?{id:String(s.id),name:clean(s.name)||'？',off:s.off?1:0}:null);seen();ON.stat.fix++;loading=2;ON.log=[];ON.K=b.t;ptr=0;cur=m[4];ON.pb=b;ui();
 bq=bq.then(async()=>{if(ON.pb!==b)return;if(b.k==='turn')await board(b.board);while(busy)await new Promise(r=>setTimeout(r,4));if(ON.pb!==b||!ON.on)return;busy=1;SY.on=true;SY.quiet=1;await SY.load(b);busy=0;ON.ptr0=0;loading=0;ON.first=1;ui()})}
async function guestTick(){const t=SY.t,L=ON.log;let e=null;while(ptr<L.length&&L[ptr][0]<=t){if(L[ptr][0]===t){cur=L[ptr][1];e=L[ptr][2]||null}ptr++}if(ptr>4000){L.splice(0,ptr);ptr=0}
 await SY.step(cur,e);cur=cur.map(f=>f?[f[0],f[1],f[2],f[3]]:0);if(SY.t%120===0)net.send(null,['h',SY.t,SY.hash()])}
function sendIn(){const f=localIn();ring.push(f);if(ring.length>8)ring.shift();sq++;if(sq%2===0||f[0]>>6||f[3])net.send(null,['i',sq,ring],1)}
// ================= この端末の 操作 =================
let CARD=false,tS=0;
function localIn(){const ts=Input.touch.start;if(ts&&!tS&&!CARD)setTimeout(menu,0);tS=ts;let f=Input.local();if(SY.tap){f=[f[0],f[1],f[2],SY.tap];SY.tap=0}ON.raw=f;if(CARD)return Z;if(ON.map){mapIn(f);return Z}return f}
// ================= 毎コマ =================
let busy=0,last=0,acc=0,sacc=0;ON.fps=60;
const frame0=frame;frame=function(ts){if(!ON.on)return frame0(ts);requestAnimationFrame(frame);loop(ts)};
async function loop(ts){const dt=Math.min(.5,Math.max(0,(ts-last)/1000));last=ts;if(busy)return;if(!ON.on)return;busy=1;try{
 if(ON.host){acc+=dt*60*(ON.spd||1);let n=Math.min(Math.floor(acc),45);acc-=n;if(acc>60)acc=0;SY.quiet=0;while(n-->0&&ON.on)await hostTick();if(ON.bd!==BD.id&&BD.v3&&scene===BOARDSCENE&&!SY.go&&G.players.length&&FADE>.99)loadB()}
 else if(!loading){sacc+=dt*60;let k=Math.min(6,Math.floor(sacc));sacc-=Math.floor(sacc);while(k-->0)sendIn();
  const lag=ON.K-SY.t,J=ON.J=clamp((ON.J||3)+((lag<1?.25:-.004)),2,9);acc+=dt*60*(ON.spd||1)*clamp(1+(lag-J)*.03,.8,1.35);let n=Math.min(Math.floor(acc),lag);acc=Math.min(acc-Math.floor(acc),1);
  if(lag>70*(ON.spd||1)){const t0=now();SY.quiet=1;while(ON.K>SY.t&&now()-t0<(document.hidden?200:ON.first?120:26)&&!ON.pbNew)await guestTick();if(ON.K-SY.t<20){SY.quiet=0;ON.first=0}}else{SY.quiet=0;ON.first=0;while(n-->0)await guestTick()}
  if(scene===BOARDSCENE&&!SY.go&&ON.bd!==BD.id&&FADE>.99)loadB()}
 }catch(e){console.error(e)}busy=0;if(!ON.on)return;
 if(document.hidden)return;try{draw(dt)}catch(e){console.error(e)}}
async function loadB(){const id=ON.bd=BD.id;readyB='';if(ON.host)askGo=now();await board(id);if(ON.host)readyB=id;else net.send(null,['lb',id])}
const goto0=SY.apply;SY.apply=b=>{ON.bd='';ON.map=null;goto0(b)};
SY.onbase=()=>{if(!ON.host)return;const b=SY.base;ON.from=ON.bt|0;ON.bt=b.t;let i=0;while(i<ON.log.length&&ON.log[i][0]<ON.from)i++;if(i>1)ON.log.splice(0,i-1);net.upd({n:ON.seats.filter(s=>s&&!s.off).length,st:scene===SETUP?'lobby':'play'})};
// 画面が かくれている間も 部屋主の 時計を 止めない（止まると 全員 止まる）
let W_=null;try{W_=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));W_.onmessage=()=>{if(ON.on&&document.hidden)loop(now())}}catch(e){}
// ================= 自分だけの 画面 =================
//  すごろく：ほかの人の番の 間、自分だけ 地図を 見て回れる（M／コントローラーの Y／「マップ」）。見せ場と 自分の番は 全員 同じ 場面に もどる
const busyMe=()=>{const p=mine();if(!p)return false;return G.tmenu&&G.tmenu.p===p||G.dice&&G.dice.p===p||G.junc&&G.cur===p.i||G.customUI&&G.customUI.p===p||DLG&&DLG.need&&DLG.owner===p.i||G.cur===p.i};
const show=()=>scene!==BOARDSCENE||G.overlay||G.orderUI||G.starFly||G.starGet||G.villain||G.cur<0||FADE>.05;
ON.canMap=()=>ON.on&&!loading&&!show()&&!busyMe();
ON.toggleMap=()=>{if(ON.map){ON.map=null;sfx('back');return}if(!ON.canMap())return;const p=mine()||P(0);ON.map={x:p.wx,y:p.wy,z:.86,tx:p.wx,ty:p.wy,tz:.86,k:0,pm:255};sfx('ok');ui()};
function mapIn(f){const m=ON.map;m.tx+=f[1]/100*13;m.ty+=f[2]/100*13;const hit=f[0]&63&~m.pm|f[0]>>6;m.pm=f[0]&63;if(hit&32||!ON.canMap()){ON.map=null;return}
 if(hit&16){m.k=(m.k+1)%3;const p=mine()||P(0),n=m.k===1&&G.starNode>=0?NODE(G.starNode):null;sfx('blip');if(m.k===2){m.tx=WW/2;m.ty=WH/2-10;m.tz=.62}else{m.tz=.95;m.tx=n?n.x:p.wx;m.ty=n?n.y:p.wy}}
 const z=V3Z(m.tz),hw=W/2/z*.55,hh=H/2/z*.5;m.tx=clamp(m.tx,hw,WW-hw);m.ty=clamp(m.ty,hh,WH-hh)}
let MK=null,mkCi=-1;{const d0=drawChar;drawChar=function(c,ci,x,y,s,o){if(ci===mkCi&&c===ctx&&s>=22&&!(MK&&MK.s0>s)){const m=c.getTransform(),k=SC*DPR,X=(m.a*x+m.c*y+m.e)/k,Y=(m.b*x+m.d*y+m.f)/k,z=Math.hypot(m.a,m.b)/k;if(Y>96)MK={x:X,y:Y,s:s*z,s0:s}}return d0.apply(this,arguments)}}
function draw(dt){MK=null;{const p=mine();mkCi=scene&&scene.game&&p&&p.human?p.ci:-1}if(scene===SETUP)THUMB.tick();const keep=[];const put=(o,k,v)=>{keep.push([o,k,o[k]]);o[k]=v};let dl=DLG,lab='';
 if(ON.map&&!ON.canMap())ON.map=null;
 if(scene===BOARDSCENE&&!loading){const m=ON.map;if(m){const k=Math.min(1,dt*9);m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k;m.z+=(m.tz-m.z)*k;for(const q of['x','y','z'])put(cam,q,m[q]);put(G,'mapView',true);if(DLG)DLG=null}
  // ほかの人の メニューや 品えらびは 出さず、「えらんでいる」だけ
  if(G.tmenu&&!isMine(G.tmenu.p)){lab=nm(G.tmenu.p.i)+' が 作戦を かんがえ中';put(G,'tmenu',null)}
  if(DLG&&DLG.choices&&DLG.need&&DLG.owner>=0&&!isMine(P(DLG.owner))){lab=nm(DLG.owner)+' が えらんでいる';DLG={...DLG,choices:null,shop:null,swap:null,ppl:null,need:false}}}
 try{mgHud();render();if(scene===BOARDSCENE)boardTop(ctx,lab);else if(scene&&scene.game)meMark(ctx);if(window.G3&&G3.ok)G3.end(dt)}finally{DLG=dl;for(const[o,k,v]of keep.reverse())o[k]=v}
 if(FADE>.5&&scene===BOARDSCENE&&!SY.go&&SY.base&&SY.base.k==='setup')loadDraw(ctx);
 if(!ON.host&&!loading&&now()-(ON.got||0)>700)pill(ctx,W/2,96,'つうしんを まっています…');if(!ON.host&&ON.first)pill(ctx,W/2,H/2,'いまの ゲームに おいついています…');
 ON.vt=(ON.vt||0)+dt;if(ON.vt>.07){ON.vt=0;voice.tick();vDraw=1}voiceMarks(ctx);chrome()}
const nm=i=>{const s=ON.seats[i];return s?s.name:G.players[i]?pname(G.players[i]):''};ON.nm=nm;
function pill(c,x,y,s,col='#fff'){c.setTransform(SC*DPR,0,0,SC*DPR,0,0);c.font=`800 20px ${FB}`;const w=c.measureText(s).width+44;hudPill(c,x-w/2,y-20,w,40,'rgba(38,28,66,.94)');txt(c,s,x,y+1,{s:20,col})}
function boardTop(c,lab){if(ON.map){pill(c,W/2,H-108,'じぶんだけの マップ　うごかす：矢印　'+aLabel(window.NETME)+'：じぶん・★・ぜんたい　'+bLabel(window.NETME)+'：もどる','#ffe08a')}else if(lab)pill(c,W/2,H-34,lab+'…')}
// レースだけ：自分を 追う カメラ＋右下に 全体の 図（ほかの ミニゲームは 全員が 1画面に 見えるのが 遊びの 核なので かえない）
const ZG={race:1.55};let ZM=null;ON.zc=null;ON.cam=(c,S,key)=>{const p=mine(),z=ZG[key],a=z&&p&&p.human&&(S.game.actors||[]).find(a=>a.pi===p.i);if(!a||S.phase==='finish'||S.phase==='result'||S.phase==='out'){ON.zc=null;return false}
 const q=ON.zc||(ON.zc={x:W/2,y:H/2,z:1,t:now()}),dt=Math.min(.1,(now()-q.t)/1000);q.t=now();const k=Math.min(1,dt*5),far=S.phase==='count'&&S.t<1.2||a.done;q.z+=((far?1:z)-q.z)*Math.min(1,dt*3);q.x+=((far?W/2:a.x+a.vx*.32)-q.x)*k;q.y+=((far?H/2:a.y+a.vy*.25-30)-q.y)*k;const hw=W/2/q.z,hh=H/2/q.z,x=clamp(q.x,hw,W-hw),y=clamp(q.y,hh,H-hh);
 c.save();ZM={m:c.getTransform(),x,y,z:q.z};c.translate(W/2,H/2);c.scale(q.z,q.z);c.translate(-x,-y);try{S.game.draw(c);drawFx(c,false)}finally{ZM=null;c.restore()}
 if(q.z>1.05){const w=226,h=128,X=W-w-22,Y=H-h-22;c.save();c.globalAlpha=clamp((q.z-1)*3,0,1);uiPanel(c,X,Y,w,h,18);c.lineWidth=17;c.strokeStyle='rgba(255,255,255,.28)';ell(c,X+w/2,Y+h/2+3,82,37);c.stroke();for(const b of S.game.actors.slice().sort((m,n)=>(m===a)-(n===a))){const bx=X+w/2+(b.x-640)*.174,by=Y+h/2+3+(b.y-430)*.176;circ(c,bx,by,b===a?10:7);c.fillStyle=b===a?C.gold:CHARS[b.ci].col;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke()}c.restore()}
 ON.zv={x,y,z:q.z};return true};
{const hold=f=>function(c,...a){if(!ZM)return f(c,...a);c.save();c.setTransform(ZM.m);try{return f(c,...a)}finally{c.restore()}};drawMGTop=hold(drawMGTop);mgTag=hold(mgTag)}
// ミニゲーム：じぶんの キャラの 上に 金の矢印。はじまる前は「あなたは ◯◯」
function meMark(c){const p=mine(),g=scene.game;if(!p||!p.human)return;const ph=scene.phase;c.setTransform(SC*DPR,0,0,SC*DPR,0,0);const a=(g.actors||[]).find(a=>a.pi===p.i);
 // 場所は「自分の キャラが 描かれた所」（どの ミニゲームでも 効く）。車などで 出ない時だけ 計算の 場所
 let q=MK;if(!q&&a&&a.alive!==false&&Number.isFinite(a.x)){const v=ON.zc&&ON.zv||{x:W/2,y:H/2,z:1};q={x:(a.x-v.x)*v.z+W/2,y:(a.y-v.y)*v.z+H/2,s:(a.r||20)*1.6*v.z}}
 if((ph==='play'||ph==='practice'||ph==='count')&&q&&!(a&&a.alive===false)&&q.x>0&&q.x<W&&q.y>70&&q.y<H&&!(ph==='count'&&scene.t<2.4&&Math.abs(q.x-W/2)<150&&Math.abs(q.y-H/2)<190)){const y=Math.max(88,q.y-q.s*1.62-(ON.zc?42:6))-Math.abs(Math.sin(now()/190))*7;c.beginPath();c.moveTo(q.x-13,y-15);c.lineTo(q.x+13,y-15);c.lineTo(q.x,y+3);c.closePath();c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#3a2410';c.stroke();c.fillStyle=C.gold;c.fill();if(ph==='count'||scene.t<3)txt(c,'あなた',q.x,y-28,{s:17,f:FD,w:400,col:C.gold,st:C.ink,sw:6})}
 c.setTransform(SC*DPR,0,0,SC*DPR,0,0);if(ph==='count'){hudPill(c,W/2-170,112,340,76,'rgba(38,28,66,.94)');drawChar(c,p.ci,W/2-118,146,30,{noShadow:true,mood:'happy'});txt(c,'あなたは '+pname(p)+'！',W/2+34,151,{s:25,f:FD,w:400,col:C.gold})}}
function loadDraw(c){c.setTransform(SC*DPR,0,0,SC*DPR,0,0);txt(c,'みんなの じゅんびを まっています',W/2,H/2-60,{s:34,f:FD,w:400,col:'#fff'});const n=ON.seats.filter(s=>s&&!s.off);for(let i=0;i<3;i++){circ(c,W/2-36+i*36,H/2+20+Math.sin(now()/180+i)*8,8);c.fillStyle=C.gold;c.fill()}}
// 声の 印
let vDraw=0;function voiceMarks(c){for(let i=0;i<4;i++){const s=ON.seats[i];if(!s||!s.id)continue;const p=G.players.find(p=>p.dev==='n'+i);if(!p||!window.uiSpot)continue;const v=s.id===ON.me?voice.my:(voice.P.get(s.id)||{}).v||0;if(v<.012)continue;const q=uiSpot(p);if(!q)continue;const x=clamp(q.x+46,30,W-30),y=clamp(q.y,90,H-40);c.setTransform(SC*DPR,0,0,SC*DPR,0,0);hudPill(c,x-23,y-16,46,32,'rgba(38,28,66,.92)');for(let k=0;k<4;k++){const h=5+Math.min(16,v*150*(1+.5*Math.sin(now()/60+k*1.7)));rr(c,x-13+k*7,y-h/2,4.5,h,2);c.fillStyle='#8df0a8';c.fill()}}}
// ================= はじめる・おわる =================
const tok=()=>{let t='';try{t=sessionStorage.getItem('kk_tok')||'';if(!t){t=Math.random().toString(36).slice(2,12);sessionStorage.setItem('kk_tok',t)}}catch(e){t='x'}return t};
const names=()=>{for(let i=0;i<4;i++){const s=ON.seats[i];DEVNAME['n'+i]=s?s.name+(s.off?'（ぬけた）':''):'';DEVHINT['n'+i]=i===ON.seat?(COARSE?'画面の ボタン':'矢印・WASD いどう / Space けってい / G もどる'):''}};
function seen(){names();const ids=ON.seats.filter(s=>s&&s.id&&s.id!==ON.me).map(s=>s.id);voice.sync(ids)}
function begin(host){Object.assign(ON,{on:1,host,log:[],K:0,from:0,bt:0,hs:new Map(),stat:{mis:0,gap:0,fix:0},map:null,first:0,J:3,bd:'',got:now(),pb:null});GU.clear();evq=[];dq=[];lastF='';askGo=0;sq=0;ring=[];ptr=0;loading=host?0:2;acc=0;last=now();SY.on=true;SY.host=host;SY.quiet=0;Input.net(true);if(window.__NP&&__NP.UI&&__NP.UI.fab)__NP.UI.fab.style.display='none';document.body.classList.add('onl');initAudio()}
async function make(name){const code=await net.make({host:name,n:1,max:4,st:'lobby',pub:ON.pub===0?0:1});begin(1);ON.me=net.me;ON.seat=0;window.NETME='n0';ON.seats=[{id:net.me,name},null,null,null];SY.t=0;const b=SY.first('party',crypto.getRandomValues(new Uint32Array(1))[0]);b.t=0;SY.sim=1;SY.apply(b);SY.sim=0;SY.go=0;names();if(NetDB.hub)NetDB.hub.report('party',code,2);return code}
async function join(code,name){begin(0);ON.me=net.me;try{await net.join(code,name)}catch(e){finish('',1);throw e}ON.me=net.me;net.send(null,['hey',tok()]);await new Promise((ok,no)=>{const t0=now(),f=()=>{if(ON.pb||!ON.on)ok();else if(now()-t0>12000)no(Error('部屋主から 返事がない'));else setTimeout(f,60)};f()});}
function finish(why,quiet){if(!ON.on)return;ON.on=0;const live=net.live;if(live)net.leave();voice.end();SY.on=false;SY.quiet=0;SY.sim=0;SY.pend=null;window.NETME=null;Input.net(false);document.body.classList.remove('onl');if(window.__NP&&__NP.UI&&__NP.UI.fab)__NP.UI.fab.style.display='';SETUP.reset('party');SETUP.opt=loadOpt();SWAP=SETUP.opt.swap;goTitle();LAST=now();loading=0;ui();if(why&&!quiet)openCard(why)}
ON.finish=finish;ON.draw=draw;ON.make=make;ON.join=join;addEventListener('pagehide',()=>{if(ON.on)net.leave()});
// ================= 部屋の 画面 =================
const css=document.createElement('style');css.textContent=`
.ob,.oc{font-family:"M PLUS Rounded 1c","Zen Maru Gothic",sans-serif;font-weight:800;box-sizing:border-box}.ob *,.oc *{box-sizing:border-box;font-family:inherit;font-weight:inherit}
.oc{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;background:rgba(14,8,34,.62);padding:12px;color:#fff}.oc[hidden],.ob[hidden]{display:none}
.oc .pn{width:min(620px,100%);max-height:100%;overflow:auto;background:linear-gradient(#4a3a86,#2c2058);border:3px solid rgba(255,255,255,.85);border-radius:28px;padding:22px 24px;box-shadow:0 18px 50px rgba(0,0,0,.5)}
.oc h2{margin:0 0 12px;font:400 30px "Dela Gothic One",sans-serif;color:#ffe08a}.oc h3{margin:16px 0 8px;font-size:16px;color:#d9cff5}.oc p{margin:6px 0;font-size:15px;line-height:1.55}.oc .er{color:#ffb7a6}
.oc button,.ob button{border:0;cursor:pointer;border-radius:16px;color:#2b2140;background:#f4efff;padding:12px 18px;font-size:17px;min-height:46px}.oc button:hover,.ob button:hover{filter:brightness(1.08)}.oc button:active,.ob button:active{transform:translateY(2px) scale(.98)}.oc button:focus-visible,.ob button:focus-visible{outline:4px solid #ffd23a;outline-offset:2px}
.oc button.go{background:linear-gradient(#ffe37a,#ffb52a);font:400 21px "Dela Gothic One",sans-serif;width:100%;padding:15px}.oc button.tx{background:none;color:#cfc4e8;font-size:14px;text-decoration:underline;padding:8px}.oc button[disabled]{opacity:.5}
.oc .rw{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.oc input[type=text]{flex:1;min-width:0;width:100px;border:3px solid #fff;border-radius:16px;padding:10px 14px;font-size:20px;color:#2b2140;background:#fff;min-height:50px}.oc input.cd{letter-spacing:.3em;text-transform:uppercase;text-align:center;flex:0 1 170px}
.oc .rm{display:flex;width:100%;justify-content:space-between;gap:10px;margin:6px 0;text-align:left}.oc .rm small{color:#6d6280}
.ob{position:fixed;z-index:2147482990;display:flex;gap:6px;align-items:center;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translateX(-50%)}.ob button{min-height:0;padding:.55em 1em;font-size:var(--b,14px);line-height:1.2;background:rgba(38,28,66,.94);color:#fff;border:2px solid rgba(255,255,255,.75);border-radius:999px;white-space:nowrap}.ob button.on{background:#2f9d5c}.ob .cd{font:400 calc(var(--b,14px)*1.35) "Dela Gothic One",sans-serif;line-height:1.1;color:#ffe08a;background:rgba(38,28,66,.94);border:2px solid #ffe08a;border-radius:999px;padding:.3em .8em;letter-spacing:.14em;white-space:nowrap}
.ob.pl .cd,.ob.pl .cp,.ob.pl .md{display:none}.ob:not(.pl) .mp{display:none}
.ob button[hidden]{display:none!important}.ot{position:fixed;z-index:2147483050;left:50%;top:20%;transform:translateX(-50%);background:rgba(38,28,66,.95);color:#fff;border:2px solid #fff;border-radius:999px;padding:9px 22px;font:800 17px "M PLUS Rounded 1c",sans-serif;pointer-events:none;transition:opacity .4s}
body.onl .nv-b{display:none!important}@media(max-width:700px){.oc .pn{padding:16px;border-radius:20px}.oc h2{font-size:24px}}`;document.head.appendChild(css);
const card=document.createElement('div');card.className='oc';card.hidden=true;document.body.appendChild(card);
const bar=document.createElement('div');bar.className='ob';bar.hidden=true;bar.innerHTML='<span class="cd"></span><button class="md">すごろく</button><button class="cp">しょうたい</button><button class="mp">マップ</button><button class="mc">マイク</button><button class="mn">メニュー</button>';document.body.appendChild(bar);
for(const e of['keydown','keyup','keypress'])card.addEventListener(e,v=>{if(v.key==='Escape'&&e==='keydown')close();v.stopPropagation()});
let tst=null,watch=null;function toast(s){if(tst)tst.remove();const d=tst=document.createElement('div');d.className='ot';d.textContent=s;document.body.appendChild(d);setTimeout(()=>d.style.opacity=0,2200);setTimeout(()=>d.remove(),2700)}
function close(){card.hidden=true;CARD=false;if(watch){watch();watch=null}Input.touch.a=0;try{cv.focus()}catch(e){}}
const link=()=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('room',net.code);if(NetDB.LOCAL)u.searchParams.set('np','local');return u.href};
const MODES=[['party','すごろく'],['free','ミニゲーム'],['cup','ミニゲーム大会']];
function openCard(msg,code){CARD=true;card.hidden=false;const nm0=NetDB.name.get();
 card.innerHTML=`<div class="pn"><h2>みんなで あそぶ</h2>${msg?`<p class="er">${esc(msg)}</p>`:'<p>それぞれの 画面で あそべます（4人まで。たりない分は COM）。</p>'}<div class="rw"><span>なまえ</span><input type="text" class="nm" maxlength="8" value="${esc(nm0)}" placeholder="なまえ" aria-label="なまえ"></div><h3>友だちを よぶ</h3><button class="go mk">へやを つくる</button><h3>友だちの へやに 入る</h3><div class="rw"><input type="text" class="cd" maxlength="4" placeholder="ABCD" value="${esc(code||'')}" aria-label="へやの 番号" autocapitalize="characters" autocomplete="off"><button class="jn">はいる</button></div><div class="ls"></div><p class="er st"></p><div class="rw" style="justify-content:space-between"><button class="tx vd">1台の 画面を 動画で うつす（前の やり方）</button><button class="cl">もどる</button></div></div>`;
 const st=$('.st',card),nameOf=()=>{const v=clean($('.nm',card).value,8)||'プレイヤー';NetDB.name.set(v);return v},B=[...card.querySelectorAll('button')];
 const run=async(t,f)=>{st.textContent=t;B.forEach(b=>b.disabled=true);initAudio();try{await f();close();ui()}catch(e){st.textContent=(e&&e.message)||'できませんでした';B.forEach(b=>b.disabled=false);sfx('beep')}};
 $('.mk',card).onclick=()=>{if(!(window.G3&&G3.ok)){st.textContent='この 端末は 立体が 使えないので「前の やり方」で あそんでください';return}run('へやを つくっています…',()=>make(nameOf()))};
 const jn=c=>{if(!(window.G3&&G3.ok)){st.textContent='この 端末は 立体が 使えないので、友だちに「前の やり方」で 部屋を つくってもらってください';return}run('へやに 入っています…（長くて 20秒）',()=>join(c,nameOf()))};ON.doJoin=jn;$('.jn',card).onclick=()=>jn($('.cd',card).value);$('.cl',card).onclick=close;$('.vd',card).onclick=()=>{close();if(window.__NP&&__NP.UI)__NP.UI.show()};
 net.list(L=>{const d=$('.ls',card);if(!d)return;const O=L.filter(r=>r.n<r.max);d.innerHTML=O.length?'<h3>いま あいている へや</h3>'+O.slice(0,5).map(r=>`<button class="rm" data-c="${esc(r.code)}"><span>${esc(r.host)} の へや</span><small>${r.n}/${r.max}人・${r.st==='play'?'あそんでいる':'じゅんび中'}</small></button>`).join(''):'';d.querySelectorAll('.rm').forEach(b=>b.onclick=()=>jn(b.dataset.c))}).then(f=>{if(card.hidden)f&&f();else watch=f}).catch(()=>{});
 setTimeout(()=>{const b=$('.mk',card);b&&b.focus()},30)}
ON.open=openCard;
function menu(){CARD=true;card.hidden=false;const v=(()=>{try{return+(localStorage.getItem('np-vv')||1)}catch(e){return 1}})();
 card.innerHTML=`<div class="pn"><h2>メニュー</h2><p>へやの 番号　<b style="font-size:22px;color:#ffe08a;letter-spacing:.14em">${net.code}</b></p><p>${ON.seats.map((s,i)=>s?`${i+1}P ${esc(s.name)}${i===ON.seat?'（あなた）':''}${s.off?'・ぬけた':''}`:'').filter(Boolean).join('　')}</p><h3>みんなの 声の 大きさ</h3><input type="range" min="0" max="1.5" step=".05" value="${v}" style="width:100%" aria-label="声の 大きさ"><p>ゲームは 止まりません。</p><div class="rw" style="margin-top:14px"><button class="go cl">ゲームに もどる</button><button class="cp">しょうたいの リンクを コピー</button><button class="ex">${ON.host?'へやを とじる':'へやから 出る'}</button></div></div>`;
 $('input',card).oninput=e=>voVol(+e.target.value);$('.cl',card).onclick=close;$('.cp',card).onclick=copy;let sure=0;$('.ex',card).onclick=e=>{if(!sure){sure=1;e.target.textContent=ON.host?'みんなも おわります。 もう1回 おすと とじる':'もう1回 おすと 出る';return}close();finish('',1)};$('.cl',card).focus()}
async function copy(){const u=link();try{if(navigator.share&&COARSE)await navigator.share({title:'コロコロ島パーティ',text:'いっしょに あそぼう！ へやの番号 '+net.code,url:u});else{await navigator.clipboard.writeText(u);toast('リンクを コピーしました。友だちに 送ってください')}}catch(e){if(e&&e.name==='AbortError')return;prompt('この リンクを 友だちに 送ってください',u)}try{cv.focus()}catch(e){}}
$('.cp',bar).onclick=copy;$('.mn',bar).onclick=menu;$('.mp',bar).onclick=()=>{ON.toggleMap();try{cv.focus()}catch(e){}};$('.mc',bar).onclick=async()=>{await voice.use();if(voice.st)toast(voice.st);ui();try{cv.focus()}catch(e){}};
$('.md',bar).onclick=()=>{const i=MODES.findIndex(m=>m[0]===SETUP.mode);evq.push(['m',MODES[(i+1)%3][0]]);sfx('ok');try{cv.focus()}catch(e){}};
let hud='';function chrome(){const S=scene===SETUP;const key=[S,S&&MGPICK.open,scene===BOARDSCENE,SETUP.mode,voice.live,ON.canMap(),!!ON.map,innerWidth,innerHeight,SC].join();if(key!==hud){hud=key;ui()}}
function ui(){bar.hidden=!ON.on;if(!ON.on)return;const S=scene===SETUP;bar.classList.toggle('pl',!S);$('.cd',bar).textContent=net.code;$('.md',bar).hidden=!ON.host;$('.md',bar).textContent='あそび：'+(MODES.find(m=>m[0]===SETUP.mode)||MODES[0])[1]+' ▶';$('.mc',bar).classList.toggle('on',voice.live);$('.mc',bar).textContent=voice.live?'マイク 入':'マイク 切';$('.mp',bar).hidden=!(ON.canMap()||ON.map);$('.mp',bar).textContent=ON.map?'もどる':'マップ';
 // 置き場所：横に すきまが あれば 左の ふち、上に あれば 画面の上、なければ 画面の中（札と「ターン」の あいだ）。大きさは 画面に あわせる
 const r=cv.getBoundingClientRect(),u=r.width/1280,z=bar.style,mgIs=scene!==BOARDSCENE;z.transform='none';z.right='auto';if(S&&r.top<44){z.flexDirection='row';z.top=r.top+(MGPICK.open?10:18)*u+'px';z.left=r.left+(MGPICK.open?36:r.left>80?160:190)*u+'px';z.setProperty('--b',Math.max(10.5,16*u)+'px')}
 else if(!S&&r.left>=78){z.flexDirection='column';z.alignItems='stretch';z.left='6px';z.top=Math.max(8,r.top)+'px';z.setProperty('--b','12px')}
 else if(r.top>=44){z.flexDirection='row';z.alignItems='center';z.left=r.left+6+'px';z.top=r.top-44+'px';z.setProperty('--b',innerWidth<500?'12px':'14px')}
 else{z.flexDirection='column';z.alignItems='flex-start';z.left=r.left+(mgIs?18:262)*u+'px';z.top=r.top+(mgIs?72:14)*u+'px';z.setProperty('--b',Math.max(11,15*u)+'px')}}
addEventListener('keydown',e=>{if(!ON.on||e.repeat||CARD||/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;if(e.code==='Escape'||e.code==='KeyP')menu();else if(e.code==='KeyM')ON.toggleMap();else if(e.code==='KeyV')$('.mc',bar).click()});
let pY=0,pS=0;setInterval(()=>{if(!ON.on)return;let y=0,s=0;try{for(const g of navigator.getGamepads())if(g){if(g.buttons[3]&&g.buttons[3].pressed)y=1;if(g.buttons[9]&&g.buttons[9].pressed)s=1}}catch(e){}if(y&&!pY&&!CARD)ON.toggleMap();if(s&&!pS)CARD?close():menu();pY=y;pS=s},33);
// 題名の「オンライン」と 招待リンク・みんなの部屋から
{const u0=TITLE.update;TITLE.update=function(dt){const o=this.opts();if(this.sel<o.length&&o[this.sel][0]==='online'&&Input.anyPressed('a')){initAudio();sfx('ok');Input.clearEdges();openCard();return}u0.call(this,dt)}}
{const r=(Q.get('room')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4),h=NetDB.hub&&NetDB.hub.code;if(r.length===4)setTimeout(()=>{openCard('',r);if(h)ON.doJoin(r)},500);else if(Q.get('hh')==='1'&&h)setTimeout(()=>{openCard();$('.mk',card).click()},500)}
