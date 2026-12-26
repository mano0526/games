// ドロップ・バトル：ルールだけ（画面も 音も 知らない。node でも 動く）
// 持ち主 O（プレイヤー）と 盤面 f（まる／ブロック）を 分ける。スワップ方式では O が 盤面を 2つ 持つ。
(function(root){'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rng(seed){let s=seed>>>0||1;return()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const OJ_LINE=4;// ブロックの1列 ＝ まるのおじゃま4こ
const TW=10,TH=22,TV=2;
const SH={I:{n:4,c:[[0,1],[1,1],[2,1],[3,1]]},J:{n:3,c:[[0,0],[0,1],[1,1],[2,1]]},L:{n:3,c:[[2,0],[0,1],[1,1],[2,1]]},O:{n:2,c:[[0,0],[1,0],[0,1],[1,1]]},S:{n:3,c:[[1,0],[2,0],[0,1],[1,1]]},T:{n:3,c:[[1,0],[0,1],[1,1],[2,1]]},Z:{n:3,c:[[0,0],[1,0],[1,1],[2,1]]}};
const PK='IJLOSTZ',ROT={};for(const k of PK){ROT[k]=[];let cs=SH[k].c;for(let r=0;r<4;r++){ROT[k].push(cs);const n=SH[k].n;cs=cs.map(([x,y])=>[n-1-y,x]);}}
const KJ={'01':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'10':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'12':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'21':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'23':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'32':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'30':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'03':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]};
const KI={'01':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'10':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'12':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'21':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'23':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'32':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'30':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'03':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
const PW=6,PHH=13,POFF=[[0,-1],[1,0],[0,1],[-1,0]],OJ=9;
const CHAIN_P=[0,8,16,32,64,96,128,160,192,224,256,288,320,352,384,416,448,480,512],COLOR_B=[0,0,3,6,12,24],GROUP_B=n=>n<=4?0:n>=11?10:n-3;
const SWAP_T=25,FEVER_T=20;
// うで前で 変わる数は ここだけ
const TUNE={/* スコア方式の まるの 得点 */sc:[14.4,.55,8.4],tt:[60,20,.5],das:.15,arrT:.033,arrP:.05,lock:.5,clear:.30,pop:.44,buf:.16,t2p:+(typeof process!=='undefined'&&process.env&&process.env.T2P)||.7};
// 画面側が さしかえる（t＝はじまってからの秒、ev＝できごと、send＝こうげき、die＝まけ）
const H={t:()=>0,ev(){},send(){},die(){},item(){}};
let RULE={mode:'vs',time:90};
// ---------- 持ち主 ----------
// ハンデ：hc 0〜3＝うけるじゃま 100/75/50/25%。スコア方式では 得点が ふえる
const HC=[1,.75,.5,.25],HCS=[1,1.2,1.5,2];
function newOwner(pid,md,seed,mode){const o={pid,al:true,hc:0,hcr:0,pend:0,wait:[],tg:0,score:0,md,
    st:{chain:0,combo:0,lines:0,pops:0,atk:0,off:0,tetra:0,ts:0,ac:0,sw:0,it:0},item:{g:0,s:[]},eff:{}};
  o.f=newField(o,md,seed);o.b=mode==='swap'?newField(o,md==='p'?'t':'p',seed^0x5a5a):null;return o;}
function newField(o,md,seed){return md==='p'?newPuyo(o,seed):newTet(o,seed);}
function swap(o){if(!o.b||!o.al)return;const a=o.f;o.f=o.b;o.b=a;o.md=o.f.md;o.st.sw++;
  if(a.cur){a.cur.y=1;a.acc=0;a.lockT=0;if(a.md==='t'){a.cur.r=0;a.cur.x=a.cur.k==='O'?4:3;a.cur.y=0;}else{a.cur.r=0;a.cur.x=2;}}
  o.f.das=a.das;o.f.dasDir=a.dasDir;if(a.gauge>0){H.send(o,a.gauge);a.gauge=0;}H.ev(o,'swap');}
function step(o,inp,dt){if(!o.al)return;
  for(const k in o.eff){o.eff[k]-=dt;if(o.eff[k]<=0)delete o.eff[k];}
  if(o.wait.length){for(const w of o.wait)w.t-=dt;const ok=o.wait.filter(w=>w.t<=0);if(ok.length){o.wait=o.wait.filter(w=>w.t>0);for(const w of ok)receive(o,w.n);}}
  if(o.down>0){o.down-=dt;return;}
  if(inp.item||(inp.hold&&o.f.md==='p'))useItem(o);
  if(o.f.md==='t')tStep(o.f,inp,dt);else pStep(o.f,inp,dt);
  // うらの盤面：れんさや 列消しの とちゅうなら さいごまで つづける（置きみやげ）
  const b=o.b;if(b&&o.al&&b.ph!=='play'){if(b.md==='t')tStep(b,{},dt);else pStep(b,{},dt);}}
// ブロックは こまめに 速く うてるので、まるへ とどく時は 半分ほどに なる（COM同士 数百試合で そろえた値）
// ブロック同士は 長びくので、60秒から 20秒ごとに 強くなる（TUNE.tt＝[始まり,間,ふえる量]）
function ttm(){const q=TUNE.tt;return Math.min(5,1+q[2]*Math.max(0,Math.floor((H.t()-q[0])/q[1])+1)*(H.t()>=q[0]));}
function conv(n,from,to){if(from==='t'&&to==='t')return Math.floor(n*ttm());return from==='t'&&to==='p'?Math.max(1,Math.round(n*TUNE.t2p)):n;}
function receive(o,n){if(o.eff.shield){delete o.eff.shield;H.ev(o,'guard',n);n=Math.max(0,n-24);if(!n)return;}o.pend+=n;H.ev(o,'warn',n);}
// 自分に とどいた時に 1回だけ へらす。はしたは つぎに くりこす（小さい こうげきが いつも 消える・ふえるを ふせぐ）
function cut(o,n){if(!o.hc)return n;const v=n*HC[o.hc]+o.hcr,r=Math.floor(v+1e-9);o.hcr=v-r;return r;}
function margin(){return 1+.25*Math.floor(Math.max(0,H.t()-90)/30);}
function fever(){return RULE.mode==='score'&&H.t()>=RULE.time-FEVER_T;}
function addScore(o,n){if(RULE.mode!=='score'||n<=0)return;n=Math.round(n*(fever()?2:1)*HCS[o.hc]/10)*10;o.score+=n;H.ev(o,'score',n);}
function offset(o,oj){let c=Math.min(o.pend,oj);o.pend-=c;oj-=c;for(const w of o.wait){const k=Math.min(w.n,oj);w.n-=k;oj-=k;c+=k;}o.wait=o.wait.filter(w=>w.n>0);if(c>0){o.st.off+=c;H.ev(o,'offset',c);}return oj;}
function attack(o,f,oj){if(RULE.mode==='score')return;if(f.md==='p')oj=Math.floor(oj*margin());if(oj<=0)return;oj=offset(o,oj);if(oj>0){o.st.atk+=oj;H.send(o,oj);}}
function topout(o,f){if(!o.al)return;
  if(RULE.mode==='score'){// スコア方式では まけにならず、盤面を かたづけて やり直し
    f.g.fill(0);if(f.off)f.off.fill(0);f.cur=null;f.ph='play';f.pop=null;f.clr=null;f.combo=-1;o.score=Math.round(o.score*.9/10)*10;o.down=1.6;H.ev(o,'crash');return;}
  o.al=false;H.die(o);}
// ---------- アイテム ----------
const ITEMS={bomb:{n:'ばくだん',d:'相手に じゃまを 12こ',to:1},fog:{n:'くも',d:'相手の「つぎ」を 7秒 かくす',to:1},heavy:{n:'おもり',d:'相手の 落ちる速さを 6秒 上げる',to:1},shield:{n:'たて',d:'つぎの こうげきを 24こまで 止める',to:0},broom:{n:'ほうき',d:'自分の 下の段を そうじ',to:0},magic:{n:'まほう',d:'つぎの 3手が そろう',to:0}};
function charge(o,n){if(RULE.mode!=='item'||o.item.s.length>=2)return;o.item.g+=n;if(o.item.g>=100){o.item.g=0;const h=stackH(o.f)/(o.f.md==='t'?20:12);
    const w=h>.6?{bomb:1,fog:1,heavy:1,shield:3,broom:5,magic:2}:{bomb:3,fog:2,heavy:2,shield:2,broom:1,magic:2};let s=0;for(const k in w)s+=w[k];let r=Math.random()*s,g='bomb';for(const k in w){r-=w[k];if(r<0){g=k;break;}}
    o.item.s.push(g);H.ev(o,'getitem',g);}}
function useItem(o){if(RULE.mode!=='item'||!o.item.s.length||(o.f.ph!=='play'))return false;const k=o.item.s.shift(),f=o.f;o.st.it++;H.ev(o,'useitem',k);
  if(ITEMS[k].to){H.item(o,k);return true;}
  if(k==='shield')o.eff.shield=10;
  else if(k==='magic'){if(f.md==='t')f.q.splice(0,3,'I','T','I');else{const c=f.cols[Math.floor(Math.random()*4)];for(let i=0;i<f.q.length;i++)f.q[i]=[c,c];}}
  else if(k==='broom'){if(f.md==='t'){const rows=[];for(let y=TH-4;y<TH;y++)rows.push(y);H.ev(o,'sweep',rows);f.clr={rows,t:.3,quiet:true};f.ph='clear';if(f.cur){f.q.unshift(f.cur.k);f.cur=null;}}
    else{const cells=[];for(let y=PHH-3;y<PHH;y++)for(let x=0;x<PW;x++)if(f.g[y*PW+x])cells.push(y*PW+x);if(cells.length){f.chain=0;f.score=0;f.pop={cells,t:.36};f.ph='pop';if(f.cur){f.q.unshift([f.cur.a,f.cur.b]);f.cur=null;}}}}
  return true;}
function hitItem(o,k){if(!o.al)return;if(o.eff.shield){delete o.eff.shield;H.ev(o,'guard',0);return;}if(k==='bomb')receive(o,cut(o,12));else o.eff[k]=k==='fog'?7:6;H.ev(o,'hititem',k);}
function stackH(f){const W=f.md==='t'?TW:PW,Hh=f.md==='t'?TH:PHH;for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)if(f.g[y*W+x])return Hh-y;return 0;}
// ---------- ブロック ----------
function newTet(o,seed){const f={md:'t',o,g:new Int8Array(TW*TH),q:[],bag:[],R:rng(seed),gr:rng(seed^0x9e37),hold:null,held:false,cur:null,combo:-1,b2b:false,ph:'play',clr:null,acc:0,lockT:0,resets:0,das:0,dasDir:0,lastRot:false,lines:0,lowest:0,gauge:0,buf:{}};fillQ(f);return f;}
function fillQ(f){if(RULE.mode==='odai')return;/* お題は 決まった物だけ */while(f.q.length<7){if(!f.bag.length){f.bag=PK.split('');for(let i=6;i>0;i--){const j=Math.floor(f.R()*(i+1));[f.bag[i],f.bag[j]]=[f.bag[j],f.bag[i]];}}f.q.push(f.bag.shift());}}
function tFits(f,k,r,x,y,g){g=g||f.g;const cs=ROT[k][r];for(let i=0;i<4;i++){const X=x+cs[i][0],Y=y+cs[i][1];if(X<0||X>=TW||Y>=TH)return false;if(Y>=0&&g[Y*TW+X])return false;}return true;}
function tSpawn(f,k){k=k||f.q.shift();fillQ(f);const x=k==='O'?4:3;f.cur={k,r:0,x,y:0,id:(f.pid=(f.pid||0)+1)};f.acc=0;f.lockT=0;f.resets=0;f.lastRot=false;f.lowest=0;
  // 先に 押していた 回転（消えている間の ひと押しを すてない）
  const b=f.buf;if(b.hold>0&&!f.held&&k!==f.hold){b.hold=0;f.cur.k=k;tHold(f);return;}
  if(b.rot>0){const r=(b.dir+4)%4;b.rot=0;if(k!=='O'&&tFits(f,k,r,x,0)){f.cur.r=r;H.ev(f.o,'rot');}}
  if(!tFits(f,k,f.cur.r,x,0)){topout(f.o,f);return;}if(tFits(f,k,f.cur.r,x,1))f.cur.y=1;H.ev(f.o,'spawn');}
function tGround(f){const c=f.cur;return!tFits(f,c.k,c.r,c.x,c.y+1);}
function tTouch(f){if(f.lockT>0&&f.resets<15){f.lockT=0;f.resets++;}}
function tMove(f,dx){const c=f.cur;if(tFits(f,c.k,c.r,c.x+dx,c.y)){c.x+=dx;f.lastRot=false;tTouch(f);H.ev(f.o,'move');return true;}return false;}
function tRot(f,dir){const c=f.cur;if(c.k==='O'){H.ev(f.o,'rot');return false;}const r2=(c.r+dir+4)%4,tb=(c.k==='I'?KI:KJ)[''+c.r+r2];
  for(let i=0;i<tb.length;i++){const[dx,dy]=tb[i];if(tFits(f,c.k,r2,c.x+dx,c.y-dy)){c.x+=dx;c.y-=dy;c.r=r2;c.rd=dir;c.rn=(c.rn||0)+1;f.lastRot=true;f.kick=i;tTouch(f);H.ev(f.o,'rot',tGround(f)&&tSpin(f)?1:0);return true;}}H.ev(f.o,'no');return false;}
function tGhostY(f){const c=f.cur;let y=c.y;while(tFits(f,c.k,c.r,c.x,y+1))y++;return y;}
function tHold(f){if(f.held){H.ev(f.o,'no');return;}const k=f.cur.k;f.held=true;const h=f.hold;f.hold=k;H.ev(f.o,'hold');if(h)tSpawn(f,h);else tSpawn(f);}
function tGrav(o){if(RULE.mode==='odai')return 0;const t=Math.max(0,H.t());return[1,1.3,1.8,2.5,3.5,5,7,10,14,20][Math.min(9,Math.floor(t/25))]*(o.eff.heavy?5:1)+(o.eff.heavy?4:0);}
function tSpin(f){const c=f.cur;if(c.k!=='T'||!f.lastRot)return 0;const occ=(x,y)=>x<0||x>=TW||y>=TH||(y>=0&&f.g[y*TW+x]);const C=[[0,0],[2,0],[2,2],[0,2]].map(([a,b])=>!!occ(c.x+a,c.y+b));if(C.filter(Boolean).length<3)return 0;
  const fr=[[0,1],[1,2],[2,3],[3,0]][c.r];return(C[fr[0]]&&C[fr[1]])||f.kick===4?2:1;}
function tLock(f,hard){const o=f.o,c=f.cur,ts=tSpin(f);let above=true;const cells=[];for(const[a,b]of ROT[c.k][c.r]){const X=c.x+a,Y=c.y+b;if(Y>=0){f.g[Y*TW+X]=PK.indexOf(c.k)+1;cells.push(Y*TW+X);}if(Y>=TV)above=false;}
  const rows=[];for(let y=0;y<TH;y++){let q=true;for(let x=0;x<TW;x++)if(!f.g[y*TW+x]){q=false;break;}if(q)rows.push(y);}
  f.cur=null;f.held=false;H.ev(o,'lock',{cells,hard:hard||0,c:PK.indexOf(c.k)+1});
  if(above&&!rows.length){topout(o,f);return;}
  const n=rows.length;let a=0,name='';
  if(n){f.combo++;const diff=n===4||ts>0,b2b=diff&&f.b2b;a=ts===2?[0,2,4,6][n]:ts===1?[0,0,1,2][n]:[0,0,1,2,4][n];if(b2b)a+=1;f.b2b=diff;a+=[0,0,1,1,2,2,3,3,4,4,4,5][Math.min(11,f.combo)];
    name=ts===2?['','Tスピン シングル','Tスピン ダブル','Tスピン トリプル'][n]:ts===1?'Tスピン ミニ':['','','ダブル','トリプル','テトラ！'][n];
    f.lines+=n;o.st.lines+=n;o.st.combo=Math.max(o.st.combo,f.combo);if(n===4)o.st.tetra++;if(ts)o.st.ts++;
    const pc=f.g.every((v,i)=>v===0||rows.includes(Math.floor(i/TW)));if(pc){a+=10;name='オールクリア！';o.st.ac++;}
    H.ev(o,'clear',{rows,g:rows.map(y=>Array.from(f.g.subarray(y*TW,y*TW+TW))),n,ts,combo:f.combo,b2b,pc,name,big:n===4||ts>0||pc||a>=4,f});
    f.clr={rows,t:TUNE.clear};f.ph='clear';
    addScore(o,(ts===2?[0,800,1500,2200][n]:ts===1?[0,250,500,900][n]:[0,120,350,700,1500][n])*(b2b?1.5:1)+f.combo*90+(pc?3000:0));charge(o,[0,12,26,42,64][n]+(ts?24:0)+f.combo*3);
    if(a>0&&RULE.mode!=='score'){const r=offset(o,a*OJ_LINE);if(r>0){f.gauge+=r;H.ev(o,'gauge',f.gauge);}}}
  else{const brk=f.combo>=0;f.combo=-1;if(ts)H.ev(o,'tspin');if(brk&&f.gauge>0){o.st.atk+=f.gauge;H.send(o,f.gauge);f.gauge=0;}if(o.f===f)tGarbage(f);}}
function tGarbage(f){const o=f.o;let lines=Math.min(8,Math.floor(o.pend/OJ_LINE));if(lines<=0)return;o.pend-=lines*OJ_LINE;const hole=Math.floor(f.gr()*TW);let dead=false;
  for(let y=0;y<lines;y++)for(let x=0;x<TW;x++)if(f.g[y*TW+x])dead=true;
  f.g.copyWithin(0,lines*TW);for(let y=TH-lines;y<TH;y++)for(let x=0;x<TW;x++)f.g[y*TW+x]=x===hole?0:8;f.rise=lines;H.ev(o,'garb',{n:lines*OJ_LINE,lines});if(dead)topout(o,f);}
function tFinishClear(f){const rows=f.clr.rows,ng=new Int8Array(TW*TH);let w=TH-1;for(let y=TH-1;y>=0;y--){if(rows.includes(y))continue;for(let x=0;x<TW;x++)ng[w*TW+x]=f.g[y*TW+x];w--;}f.g=ng;f.clr=null;f.ph='play';H.ev(f.o,'fell',{rows,f});}
function bufIn(f,inp,dt){const b=f.buf;if(inp.cw||inp.ccw){b.rot=TUNE.buf+.3;b.dir=inp.cw?1:-1;}if(inp.hold)b.hold=TUNE.buf+.3;f.dirIn=inp.x||0;if(inp.x&&inp.x===f.dasDir)f.das+=dt;else{f.dasDir=inp.x||0;f.das=0;f.pre=!!inp.x;}}
function decay(f,dt){const b=f.buf;if(b.rot>0)b.rot-=dt;if(b.hold>0)b.hold-=dt;}
function tStep(f,inp,dt){const o=f.o;decay(f,dt);
  if(f.ph==='clear'){bufIn(f,inp,dt);f.clr.t-=dt;if(f.clr.t<=0)tFinishClear(f);return;}
  if(!f.cur){if(o.f!==f)return;tSpawn(f);if(!o.al||!f.cur)return;if(f.pre&&inp.x){tMove(f,inp.x);f.pre=false;}}
  if(inp.hold){tHold(f);if(!o.al||!f.cur)return;}
  if(inp.cw)tRot(f,1);if(inp.ccw)tRot(f,-1);
  if(inp.x){if(inp.x!==f.dasDir){f.dasDir=inp.x;f.das=0;tMove(f,inp.x);}else{f.das+=dt;let k=0;while(f.das>TUNE.das+TUNE.arrT&&k<10){f.das-=TUNE.arrT;if(!tMove(f,inp.x)){f.das=TUNE.das;break;}k++;}}}else f.dasDir=0;
  const c=f.cur;
  if(inp.hard){const y=tGhostY(f),d=y-c.y;c.y=y;if(d>0)f.lastRot=false;H.ev(o,'drop',{d,k:c.k,r:c.r,x:c.x,y});tLock(f,d+1);return;}
  const g=inp.soft?Math.max(tGrav(o)*20,34):tGrav(o);f.acc+=g*dt;while(f.acc>=1){if(tFits(f,c.k,c.r,c.x,c.y+1)){c.y++;f.acc-=1;f.lastRot=false;if(inp.soft)H.ev(o,'soft');if(c.y>f.lowest){f.lowest=c.y;f.resets=0;}}else{f.acc=0;break;}}
  if(tGround(f)){if(f.lockT===0)H.ev(o,'touch');f.lockT+=dt;if(f.lockT>=TUNE.lock*(RULE.mode==='odai'?4:1))tLock(f);}else f.lockT=0;}
// ---------- まる ----------
function newPuyo(o,seed){const R=rng(seed^0x51ed),all=[1,2,3,4,5];for(let i=4;i>0;i--){const j=Math.floor(R()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
  const f={md:'p',o,g:new Int8Array(PW*PHH),off:new Float32Array(PW*PHH),vy:0,R:rng(seed^0x77),gr:rng(seed^0x1234),cols:all.slice(0,4),q:[],cur:null,ph:'play',acc:0,lockT:0,resets:0,das:0,dasDir:0,chain:0,score:0,carry:0,pop:null,garbNext:false,buf:{}};
  for(let i=0;i<2;i++)f.q.push([f.cols[Math.floor(f.R()*3)],f.cols[Math.floor(f.R()*3)]]);f.q.push(newPair(f));return f;}
function newPair(f){return[f.cols[Math.floor(f.R()*4)],f.cols[Math.floor(f.R()*4)]];}
function pFree(f,x,y,g){g=g||f.g;return x>=0&&x<PW&&y<PHH&&(y<0||!g[y*PW+x]);}
function pFits(f,x,y,r){const o=POFF[r];return y>=0&&pFree(f,x,y)&&pFree(f,x+o[0],y+o[1]);}
function pSpawn(f){if(f.g[1*PW+2]){topout(f.o,f);return;}const[a,b]=f.q.shift();while(f.q.length<3)f.q.push(newPair(f));f.cur={a,b,x:2,y:RULE.mode==='odai'&&pFits(f,2,2,0)?2:1/* お題は 止まって 考えるので、2つとも 見える所に */,r:0,id:(f.pid=(f.pid||0)+1)};f.acc=0;f.lockT=0;f.resets=0;
  if(f.buf.rot>0){f.buf.rot=0;pRot(f,f.buf.dir);}H.ev(f.o,'spawn');}
function pTouch(f){if(f.lockT>0&&f.resets<10){f.lockT=0;f.resets++;}}
function pMove(f,dx){const c=f.cur;if(pFits(f,c.x+dx,c.y,c.r)){c.x+=dx;pTouch(f);H.ev(f.o,'move');return true;}return false;}
function pRot(f,dir){const c=f.cur,r2=(c.r+dir+4)%4,o=POFF[r2],tries=[[0,0]];if(o[0]===1)tries.push([-1,0]);if(o[0]===-1)tries.push([1,0]);if(o[1]===1)tries.push([0,-1]);
  for(const[dx,dy]of tries)if(pFits(f,c.x+dx,c.y+dy,r2)){c.x+=dx;c.y+=dy;c.r=r2;c.rn=(c.rn||0)+dir;H.ev(f.o,'rot');pTouch(f);return true;}
  // せまい所では すばやく2回 押すと 上下が ひっくり返る（クイックターン）
  if(!(f.qt>0)){f.qt=.35;H.ev(f.o,'no');return false;}f.qt=0;const r3=(c.r+2)%4;for(const dy of[0,-1])if(pFits(f,c.x,c.y+dy,r3)){c.y+=dy;c.r=r3;c.rn=(c.rn||0)+2*dir;H.ev(f.o,'rot');return true;}return false;}
function pSpeed(o){if(RULE.mode==='odai')return 0;/* お題は ゆっくり 考えられる */return Math.min(4,1.1+Math.max(0,H.t())/60)*(o.eff.heavy?5:1);}
function pLock(f,fast){const c=f.cur,o=POFF[c.r],cells=[c.y*PW+c.x];f.g[c.y*PW+c.x]=c.a;const by=c.y+o[1];if(by>=0){f.g[by*PW+c.x+o[0]]=c.b;cells.push(by*PW+c.x+o[0]);}f.cur=null;f.chain=0;f.score=0;H.ev(f.o,'lock',{cells,hard:fast?2:0,c:c.a});pGravity(f);f.ph='fall';}
function pGravity(f){for(let x=0;x<PW;x++){let w=PHH-1;for(let y=PHH-1;y>=0;y--){const v=f.g[y*PW+x];if(!v)continue;if(w!==y){f.g[w*PW+x]=v;f.g[y*PW+x]=0;f.off[w*PW+x]=Math.max(f.off[y*PW+x],0)+(w-y);f.off[y*PW+x]=0;}w--;}}f.vy=5;}
function pGroups(g){const seen=new Uint8Array(PW*PHH),out=[];for(let i=PW;i<PW*PHH;i++){const v=g[i];if(!v||v===OJ||seen[i])continue;const grp=[i];seen[i]=1;
    for(let q=0;q<grp.length;q++){const c=grp[q],x=c%PW;let n;if(x<PW-1&&!seen[n=c+1]&&g[n]===v){seen[n]=1;grp.push(n);}if(x>0&&!seen[n=c-1]&&g[n]===v){seen[n]=1;grp.push(n);}if((n=c+PW)<PW*PHH&&!seen[n]&&g[n]===v){seen[n]=1;grp.push(n);}if((n=c-PW)>=PW&&!seen[n]&&g[n]===v){seen[n]=1;grp.push(n);}}
    if(grp.length>=4)out.push(grp);}return out;}
function pStepChain(f){const o=f.o,gs=pGroups(f.g);if(!gs.length)return false;f.chain++;const set=new Set(),colors=new Set(),oj=new Set();let gb=0,n=0;
  for(const grp of gs){gb+=GROUP_B(grp.length);n+=grp.length;colors.add(f.g[grp[0]]);for(const c of grp)set.add(c);}
  for(const c of set){const x=c%PW;for(const[k,ok]of[[c+1,x<PW-1],[c-1,x>0],[c+PW,c+PW<PW*PHH],[c-PW,c-PW>=PW]])if(ok&&f.g[k]===OJ)oj.add(k);}
  const mult=clamp(CHAIN_P[Math.min(CHAIN_P.length-1,f.chain-1)]+COLOR_B[colors.size]+gb,1,999),pt=10*n*mult;f.score+=pt;o.st.pops+=n;o.st.chain=Math.max(o.st.chain,f.chain);
  f.pop={cells:[...set,...oj],t:TUNE.pop};f.ph='pop';addScore(o,TUNE.sc[0]*Math.pow(pt,TUNE.sc[1])+n*TUNE.sc[2]);charge(o,n*4+f.chain*9);
  H.ev(o,'chain',{n:f.chain,cells:f.pop.cells,v:f.pop.cells.map(c=>f.g[c]),oj:Math.floor((f.score+f.carry)/70),f});return true;}
function pEndChain(f){const o=f.o;if(f.chain>0){const tot=f.score+f.carry;let oj=Math.floor(tot/70);f.carry=tot%70;if(f.acb){oj+=30;f.acb=false;addScore(o,1500);}
    if(f.g.every(v=>!v)){f.acb=true;o.st.ac++;H.ev(o,'allclear');}H.ev(o,'chainend',{n:f.chain,oj});attack(o,f,oj);}
  if(o.f===f&&o.pend>0&&!f.garbNext){f.garbNext=true;const n=Math.min(30,o.pend);o.pend-=n;pDropOj(f,n);f.ph='fall';return;}
  f.garbNext=false;f.ph='play';}
function pDropOj(f,n){const add=new Array(PW).fill(Math.floor(n/PW)),rest=n%PW,cols=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=Math.floor(f.gr()*(i+1));[cols[i],cols[j]]=[cols[j],cols[i]];}for(let i=0;i<rest;i++)add[cols[i]]++;
  for(let x=0;x<PW;x++){let top=PHH;for(let y=0;y<PHH;y++)if(f.g[y*PW+x]){top=y;break;}for(let k=0;k<add[x];k++){const y=top-1-k;if(y<0)break;f.g[y*PW+x]=OJ;f.off[y*PW+x]=top+2;}}f.vy=8;H.ev(f.o,'garbfall',n);f.gn=n;}
function pStep(f,inp,dt){const o=f.o;decay(f,dt);if(f.qt>0)f.qt-=dt;
  if(f.ph==='fall'){bufIn(f,inp,dt);let any=false;f.vy=Math.min(30,f.vy+dt*62);const d=f.vy*dt;for(let i=0;i<f.off.length;i++)if(f.off[i]>0){f.off[i]-=d;if(f.off[i]<=0){f.off[i]=0;H.ev(o,'land',{i,v:f.g[i],s:f.vy,f});}else any=true;}
    if(!any){if(f.garbNext){f.garbNext=false;f.ph='play';H.ev(o,'garb',{n:f.gn});return;}if(!pStepChain(f))pEndChain(f);}return;}
  if(f.ph==='pop'){bufIn(f,inp,dt);f.pop.t-=dt;if(f.pop.t<=0){H.ev(o,'burst',{cells:f.pop.cells,v:f.pop.cells.map(c=>f.g[c]),n:f.chain,f});for(const c of f.pop.cells)f.g[c]=0;f.pop=null;pGravity(f);f.ph='fall';}return;}
  if(!f.cur){if(o.f!==f)return;pSpawn(f);if(!o.al||!f.cur)return;if(f.pre&&inp.x){pMove(f,inp.x);f.pre=false;}}const c=f.cur;
  if(inp.cw)pRot(f,1);if(inp.ccw)pRot(f,-1);
  if(inp.x){if(inp.x!==f.dasDir){f.dasDir=inp.x;f.das=0;pMove(f,inp.x);}else{f.das+=dt;let k=0;while(f.das>TUNE.das+TUNE.arrP&&k<6){f.das-=TUNE.arrP;if(!pMove(f,inp.x)){f.das=TUNE.das;break;}k++;}}}else f.dasDir=0;
  const sp=inp.soft?22:pSpeed(o);f.acc+=sp*dt;while(f.acc>=1){if(pFits(f,c.x,c.y+1,c.r)){c.y++;f.acc-=1;if(inp.soft)H.ev(o,'soft');}else{f.acc=Math.min(f.acc,.999);break;}}
  if(!pFits(f,c.x,c.y+1,c.r)){if(f.lockT===0)H.ev(o,'touch');f.acc=0;f.lockT+=dt*(inp.soft?6:1);if(f.lockT>=TUNE.lock)pLock(f,inp.soft);}else f.lockT=0;}
function pGhost(f){// 落ちる場所（まるは 1つずつ 別々に 落ちる）
  const c=f.cur,o=POFF[c.r],top=x=>{let y=PHH-1;while(y>=0&&f.g[y*PW+x])y--;return y;};const x2=c.x+o[0];if(x2===c.x){const t=top(c.x);return c.r===0?[[c.x,t,c.a],[c.x,t-1,c.b]]:[[c.x,t-1,c.a],[c.x,t,c.b]];}return[[c.x,top(c.x),c.a],[x2,top(x2),c.b]];}
// いま 置いたら はじめに 消える まる（れんさの 先は 教えない）。[ます,色]
function pHint(f){const G=pGhost(f);if(G.some(c=>c[1]<1))return[];const g=f.g.slice(),own=new Set();for(const[x,y,c]of G){g[y*PW+x]=c;own.add(y*PW+x);}const out=[];for(const q of pGroups(g))if(q.length>=4&&q.some(i=>own.has(i)))for(const i of q)out.push([i,g[i]]);return out;}
// ---------- 送る形 ----------
function snap(o){const f=o.f,s={md:f.md,al:o.al?1:0,pd:o.pend,f:Array.from(f.g,v=>v.toString(36)).join('')};
  if(f.md==='t'){if(f.cur)s.c=[f.cur.k,f.cur.r,f.cur.x,f.cur.y];s.q=f.q.slice(0,5).join('');s.h=f.hold||'';if(f.gauge)s.ga=f.gauge;if(f.combo>0)s.cb=f.combo;if(f.clr)s.cl=f.clr.rows;}
  else{if(f.cur)s.c=[f.cur.a,f.cur.b,f.cur.x,f.cur.y,f.cur.r];s.q=f.q.slice(0,2).map(p=>p.join('')).join('');if(f.pop)s.pp=f.pop.cells;if(f.acb)s.ac=1;if(f.ph!=='play'&&f.chain)s.ch=f.chain;}
  s.ln=o.st.lines;s.mx=f.md==='t'?o.st.combo:o.st.chain;if(RULE.mode==='score')s.sc=o.score;if(RULE.mode==='item')s.it=[Math.round(o.item.g),...o.item.s];const e=Object.keys(o.eff);if(e.length)s.ef=e;
  if(o.b){s.bf=Array.from(o.b.g,v=>v.toString(36)).join('');}return s;}
const Core={clamp,rng,OJ_LINE,TW,TH,TV,PK,ROT,PW,PHH,POFF,OJ,CHAIN_P,COLOR_B,GROUP_B,SWAP_T,FEVER_T,TUNE,H,ITEMS,get RULE(){return RULE;},setRule(r){RULE=r;},newOwner,swap,step,receive,cut,HC,HCS,conv,hitItem,margin,fever,topout,stackH,ROTK:(k,a,b)=>(k==='I'?KI:KJ)[''+a+b],tFits,tGhostY,tGround,pFits,pGroups,pGhost,pHint,snap};
root.Core=Core;if(typeof module!=='undefined')module.exports=Core;
})(typeof window!=='undefined'?window:globalThis);
