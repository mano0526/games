// 盤面の計算・自分のキャラ・コンピューターの考え（今までの しくみに 氷・ベルト・壁ぬけ・持ち上げを 足した物）
import {W,H,TICK,FUSE,FLAME,KSTEP,SD_STEP,SD_TK,T_HARD,T_SOFT,T_PRESS,T_BURN,DX,DY,IT,CURSE,SPIRAL,BELT_TK,beltDir,rng,clamp,lerp} from './data.js';
import {S,G,HK} from './state.js';import {rp,owns,viewOf,curTick} from './room.js';
// ============ 盤面の計算（全端末で同じ結果になる） ============
export function newSim(map){return{tick:0,g:map.g.slice(),it:map.it.slice(),fl:new Int32Array(W*H).fill(-1),fo:new Int8Array(W*H).fill(-1),burn:new Int32Array(W*H),bombs:[],ei:0};}
export function snap(s){return{tick:s.tick,g:s.g.slice(),it:s.it.slice(),fl:s.fl.slice(),fo:s.fo.slice(),burn:s.burn.slice(),bombs:s.bombs.map(b=>Object.assign({},b)),ei:s.ei};}
export function restore(sn){return{tick:sn.tick,g:sn.g.slice(),it:sn.it.slice(),fl:sn.fl.slice(),fo:sn.fo.slice(),burn:sn.burn.slice(),bombs:sn.bombs.map(b=>Object.assign({},b)),ei:sn.ei};}
export function evCmp(a,b){return a.tk-b.tk||(a.id<b.id?-1:a.id>b.id?1:0);}
export function addEv(e){if(G.EVID.has(e.id))return;G.EVID.add(e.id);
  if(e.k==='v'){delete G.dead[e.pid];HK.ev('revive',{pid:e.pid});return;}
  if(e.k==='d'){if(!G.dead[e.pid]){G.dead[e.pid]={tk:e.tk,by:e.by||''};HK.ev('dead',{pid:e.pid,by:e.by||'',x:e.x,y:e.y});
      // みそボン：外から なげたボムで たおしたら 復活
      const gp=G.me[e.by];if(gp&&gp.gh&&S.meta&&S.meta.ghost&&S.meta.rd&&S.meta.rd.ph==='play'&&e.x!=null)setTimeout(()=>revive(e.by,gp,e.x,e.y),0);}return;}
  let i=G.EV.length;while(i>0&&evCmp(G.EV[i-1],e)>0)i--;G.EV.splice(i,0,e);
  const s=G.sim;if(e.tk<s.tick){// 遅れて届いた → 少し前の状態から計算しなおす
    let sn=G.snaps[0];for(const q of G.snaps)if(q.tick<=e.tk)sn=q;const target=s.tick;const ns=restore(sn);let ei=0;while(ei<G.EV.length&&G.EV[ei].tk<ns.tick)ei++;ns.ei=ei;G.sim=ns;G.replay=true;while(G.sim.tick<target)simStep(G.sim);G.replay=false;
    G.snaps=G.snaps.filter(q=>q.tick<=sn.tick);}
  else{// 同じ tick より後ろに入れたので ei はそのままでよいが、ei より前に入った場合は ずらす
    if(i<s.ei)s.ei++;}}
export function bombAt(s,c){for(const b of s.bombs)if(!b.air&&b.y*W+b.x===c)return b;return null;}
export const wrapX=x=>1+(((x-1)%(W-2))+(W-2))%(W-2),wrapY=y=>1+(((y-1)%(H-2))+(H-2))%(H-2);
export function activeOf(s,pid){let n=0;for(const b of s.bombs)if(b.pid===pid&&!b.gh)n++;return n;}
export function bombBlocked(s,x,y){if(x<0||y<0||x>=W||y>=H)return true;const c=y*W+x;return s.g[c]!==0||s.it[c]&&s.g[c]===0||!!bombAt(s,c);}
export function applyEv(s,e,t){const c=e.y*W+e.x;
  if(e.k==='b'||e.k==='t'){if(e.x<1||e.y<1||e.x>W-2||e.y>H-2)return;if(s.g[c]!==0||bombAt(s,c))return;if(e.k==='b'&&activeOf(s,e.pid)>=(e.cap||1))return;
    const oi=G.oidx[e.pid]!=null?G.oidx[e.pid]:-1;s.bombs.push({id:e.id,pid:e.pid,x:e.x,y:e.y,px:e.x,py:e.y,f:e.f||2,pc:e.pc?1:0,tk:t+(e.k==='t'?FUSE-25:e.rc?500:FUSE),rc:e.rc?1:0,mv:0,mt:t,oi,gh:e.k==='t'?1:0,born:t,air:0});if(s.it[c])s.it[c]=0;}
  else if(e.k==='k'){const b=s.bombs.find(q=>q.id===e.bid);if(b&&!b.air&&!b.mv&&b.x===e.x&&b.y===e.y){b.mv=e.dir;b.mt=t;b.kp=e.pid;}}
  else if(e.k==='s'){const b=s.bombs.find(q=>q.id===e.bid);if(b&&b.mv&&b.kp===e.pid){b.mv=0;b.mt=t;}}
  else if(e.k==='r'){const b=s.bombs.find(q=>q.id===e.bid);if(b&&b.pid===e.pid&&b.rc&&!b.air&&b.tk>t)b.tk=t;}
  else if(e.k==='p'){// パンチ：3マス先へ とんでいく（はしは 反対がわへ）
    const b=s.bombs.find(q=>q.id===e.bid);if(b&&!b.air&&b.x===e.x&&b.y===e.y){b.fx=b.x;b.fy=b.y;b.x=wrapX(b.x+DX[e.dir]*3);b.y=wrapY(b.y+DY[e.dir]*3);b.pdir=e.dir;b.mv=0;b.at0=t;b.air=t+20;b.thr=0;if(b.tk<t+45)b.tk=t+45;}}
  else if(e.k==='h'){// もちあげる：盤から はずれる（導火線は 止まる）
    const b=s.bombs.find(q=>q.id===e.bid);if(b&&!b.air&&b.x===e.x&&b.y===e.y){b.held=e.pid;b.left=Math.max(30,b.tk-t);b.air=1e9;b.tk=1e9;b.mv=0;b.ht=t;}}
  else if(e.k==='q'){// なげる：n マス先へ（0＝その場に おとす）
    const b=s.bombs.find(q=>q.id===e.bid);if(b&&b.held){b.held='';b.fx=e.x;b.fy=e.y;b.x=wrapX(e.x+DX[e.dir]*e.n);b.y=wrapY(e.y+DY[e.dir]*e.n);b.pdir=e.dir||3;b.at0=t;b.air=t+(e.n?24:8);b.thr=1;b.tk=t+Math.max(b.left,b.air-t+26);}}
  else if(e.k==='x'){// やられた人の アイテムが ちらばる
    const R0=rng(e.sd||1);const cand=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const c2=y*W+x;if(s.g[c2]===0&&!s.it[c2]&&!bombAt(s,c2)&&s.fl[c2]<=t)cand.push(c2);}
    for(const k of(e.its||[])){if(!cand.length)break;const j=Math.floor(R0()*cand.length);s.it[cand[j]]=k;cand.splice(j,1);}}
  else if(e.k==='g'){if(s.g[c]===0&&s.it[c])s.it[c]=0;}}
export function setFlame(s,c,t,oi){if(s.fl[c]<t+FLAME)s.fl[c]=t+FLAME;s.fo[c]=oi;}
export function explode(s,b,t){const i=s.bombs.indexOf(b);if(i>=0)s.bombs.splice(i,1);const c0=b.y*W+b.x;setFlame(s,c0,t,b.oi);const cells=[c0],arms=[0,0,0,0,0];
  for(let d=1;d<=4;d++){for(let r=1;r<=b.f;r++){const x=b.x+DX[d]*r,y=b.y+DY[d]*r;if(x<0||y<0||x>=W||y>=H)break;const c=y*W+x,g=s.g[c];
      if(g===T_HARD||g===T_PRESS)break;arms[d]=r;
      if(g===T_SOFT){s.g[c]=T_BURN;s.burn[c]=t+FLAME;setFlame(s,c,t,b.oi);cells.push(c);if(b.pc)continue;break;}
      if(g===T_BURN){setFlame(s,c,t,b.oi);cells.push(c);if(b.pc)continue;break;}
      const ob=bombAt(s,c);if(ob){if(ob.tk>t+1)ob.tk=t+1;setFlame(s,c,t,b.oi);cells.push(c);break;}
      if(s.it[c]){const kk=s.it[c];s.it[c]=0;setFlame(s,c,t,b.oi);cells.push(c);if(!G.replay)HK.ev('burnit',{c,k:kk});break;}
      setFlame(s,c,t,b.oi);cells.push(c);}}
  if(!G.replay&&!G.boomed.has(b.id)){G.boomed.add(b.id);HK.ev('boom',{b,cells,t,arms});for(const c of cells)if(s.g[c]===T_BURN&&s.burn[c]===t+FLAME)HK.ev('blk',{c});}}
export const beltAt=(s,c,t)=>G.map.belt[c]?beltDir(G.map.belt[c],t):0;
export function simStep(s){const t=s.tick;
  while(s.ei<G.EV.length&&G.EV[s.ei].tk<=t){applyEv(s,G.EV[s.ei],t);s.ei++;}
  for(const b of s.bombs){if(!b.mv||t-b.mt<KSTEP)continue;const nx=b.x+DX[b.mv],ny=b.y+DY[b.mv];b.px=b.x;b.py=b.y;
    if(bombBlocked(s,nx,ny)){b.mv=0;b.mt=t;continue;}b.x=nx;b.y=ny;b.mt=t;}
  // ベルトの上の ボム
  if(G.map.hasBelt)for(const b of s.bombs){if(b.mv||b.air)continue;const d=beltAt(s,b.y*W+b.x,t);if(!d){b.bt=0;continue;}if(!b.bt){b.bt=t;b.px=b.x;b.py=b.y;continue;}if(t-b.bt<BELT_TK)continue;b.bt=t;b.px=b.x;b.py=b.y;const nx=b.x+DX[d],ny=b.y+DY[d];if(bombBlocked(s,nx,ny))continue;b.x=nx;b.y=ny;}
  for(let i=s.bombs.length-1;i>=0;i--){const b=s.bombs[i];if(b.held&&t-b.ht>400)s.bombs.splice(i,1);}
  for(const b of s.bombs){if(!b.air||t<b.air)continue;const c=b.y*W+b.x;if(s.g[c]!==0||bombAt(s,c)){b.fx=b.x;b.fy=b.y;b.x=wrapX(b.x+DX[b.pdir]);b.y=wrapY(b.y+DY[b.pdir]);b.at0=t;b.air=t+6;if(b.tk<t+12)b.tk=t+12;}else{b.air=0;if(s.it[c])s.it[c]=0;if(!G.replay)HK.ev('landb',{x:b.x,y:b.y,id:b.id});}}
  for(const b of s.bombs){if(b.air)continue;const c=b.y*W+b.x;if(s.fl[c]>t&&b.tk>t)b.tk=t;}
  const due=s.bombs.filter(b=>!b.air&&b.tk<=t).sort((a,b)=>a.id<b.id?-1:1);for(const b of due)explode(s,b,t);
  for(let c=0;c<W*H;c++)if(s.g[c]===T_BURN&&s.burn[c]<=t)s.g[c]=0;
  if(t>=SD_TK&&(t-SD_TK)%SD_STEP===0){const k=(t-SD_TK)/SD_STEP;if(k<SPIRAL.length){const c=SPIRAL[k];if(s.g[c]!==T_HARD){s.g[c]=T_PRESS;s.it[c]=0;s.fl[c]=-1;s.bombs=s.bombs.filter(b=>b.y*W+b.x!==c);if(!G.replay){HK.ev('press',{c});}}}}
  s.tick=t+1;if(s.tick%25===0){G.snaps.push(snap(s));if(G.snaps.length>40)G.snaps.splice(1,1);}}
// ============ 自分のキャラ（この端末で動かす） ============
export const solidAt=(s,x,y)=>x<0||y<0||x>=W||y>=H||s.g[y*W+x]!==0;
export function blocksMe(s,p,x,y){if(solidAt(s,x,y)&&!(p.wall&&x>0&&y>0&&x<W-1&&y<H-1&&s.g[y*W+x]===T_SOFT))return true;const b=bombAt(s,y*W+x);return!!(b&&!p.pass.has(b.id));}
export function speedOf(p){if(p.curse){if(p.curse.k===0)return 2;if(p.curse.k===1)return 7.5;}return 3.4+p.spd*.55;}
export function cellOf(p){return{x:Math.round(p.x),y:Math.round(p.y)};}
// 方向ごとに1マスずつ進む。曲がり角は 少しずれていても すべりこめる
export function moveAxis(s,p,ax,dir,v,pid){const ox=ax==='x'?'y':'x';const cxp=Math.round(p[ax]),cop=Math.round(p[ox]);const off=p[ox]-cop;
  const nx=ax==='x'?cxp+dir:cop,ny=ax==='x'?cop:cxp+dir;const blocked=blocksMe(s,p,nx,ny);
  if(!blocked||(p[ax]-cxp)*dir<-.02){// 進める：ずれを中心へ寄せながら
    if(Math.abs(off)>.001){const m=Math.min(Math.abs(off),v);p[ox]-=Math.sign(off)*m;if(Math.abs(off)>.3){return true;}}
    let np=p[ax]+dir*v;if(blocked)np=dir>0?Math.min(np,cxp):Math.max(np,cxp);p[ax]=np;return true;}
  // ふさがれている：横にずれていれば 角を まわる
  if(Math.abs(off)>.12){const sd=Math.sign(off);const ax2=ax==='x'?cxp+dir:cop+sd,ay2=ax==='x'?cop+sd:cxp+dir;const sx2=ax==='x'?cxp:cop+sd,sy2=ax==='x'?cop+sd:cxp;
    if(!blocksMe(s,p,ax2,ay2)&&!blocksMe(s,p,sx2,sy2)){p[ox]+=sd*Math.min(v,Math.abs(sd-off));return true;}}
  // キック
  if(p.kick&&!p.drift&&Math.abs(p[ax]-cxp)<.12){const b=bombAt(s,ny*W+nx);if(b&&!b.mv&&!b.kickSent){b.kickSent=1;sendEv({k:'k',bid:b.id,dir:ax==='x'?(dir>0?2:4):(dir>0?3:1),x:b.x,y:b.y});HK.me('kick',pid);}}
  p[ax]=dir>0?Math.min(p[ax],cxp):Math.max(p[ax],cxp);return false;}
export function stepMe(pid,p,inp,dt){const s=G.sim;if(!p.al)return;
  if(p.inv>0)p.inv-=dt;if(p.curse){p.curse.t-=dt;if(p.curse.t<=0)p.curse=null;else if(p.curse.k===4)inp={x:-inp.x,y:-inp.y,pref:inp.pref,bomb:inp.bomb,b:inp.b};}
  const v=speedOf(p)*dt;
  // 足元のボムは すりぬけ可。はなれたら かたくなる
  for(const b of s.bombs){if(Math.abs(p.x-b.x)<.9&&Math.abs(p.y-b.y)<.9){p.pass.add(b.id);}}
  for(const id of[...p.pass]){const b=s.bombs.find(q=>q.id===id);if(!b||Math.abs(p.x-b.x)>=.9||Math.abs(p.y-b.y)>=.9)p.pass.delete(id);}
  if(p.kb){inp={...inp,x:0,y:0}}
  const c0=cellOf(p),ci=c0.y*W+c0.x;const ice=G.map.ice[ci]&&!solidAt(s,c0.x,c0.y);
  // ベルト：立っていても 流される
  if(G.map.hasBelt){const bd=beltAt(s,ci,s.tick);if(bd){p.drift=1;const bv=1000/TICK/BELT_TK*dt;if(DX[bd])moveAxis(s,p,'x',DX[bd],bv,pid);else moveAxis(s,p,'y',DY[bd],bv,pid);p.drift=0;p.bd=bd;}else p.bd=0;}
  let moved=false;let x=inp.x,y=inp.y;p.slip=0;
  if(ice){// 氷：はなしても すべる・急には 曲がれない
    if(!p.sl)p.sl={x:0,y:0,m:0};const q=p.sl;const wx=x&&y?(inp.pref==='x'?x:0):x,wy=x&&y?(inp.pref==='x'?0:y):y;
    if(wx||wy){if(wx===q.x&&wy===q.y||q.m<=.02){q.x=wx;q.y=wy;q.m=Math.min(1.12,q.m+dt*4.2);}else if(wx===-q.x&&wy===-q.y){q.m-=dt*3.4;p.slip=1;if(q.m<=0){q.x=wx;q.y=wy;q.m=.05;}}
      else{const k=q.x?Math.abs(p.y-c0.y)+Math.abs(p.x-c0.x):Math.abs(p.x-c0.x)+Math.abs(p.y-c0.y);if(k<.14||q.m<.3){q.x=wx;q.y=wy;q.m=Math.max(.45,q.m*.75);}else p.slip=1;}}
    else{q.m-=dt*.95;p.slip=q.m>.1?1:0;}
    if(q.m>.02){const w=v*q.m;const o=q.x?moveAxis(s,p,'x',q.x,w,pid):moveAxis(s,p,'y',q.y,w,pid);if(!o)q.m=0;moved=o;p.dir=q.x?(q.x>0?2:4):(q.y>0?3:1);if(wx||wy)p.dir=wx?(wx>0?2:4):(wy>0?3:1);}else q.m=0;
    if(!moved&&(wx||wy)){p.dir=wx?(wx>0?2:4):(wy>0?3:1);if(q.m<=0){q.x=wx;q.y=wy;}}x=y=0;p.mvIce=1;}
  else{p.mvIce=0;if(p.sl){if(p.sl.m>.3&&!x&&!y){x=p.sl.x;y=p.sl.y;p.sl.m-=dt*5;}else p.sl.m=0;}}
  if(x||y){const first=x&&y?(inp.pref==='x'?'x':'y'):(x?'x':'y');
    if(first==='x'){moved=moveAxis(s,p,'x',x,v,pid);if(!moved&&y)moved=moveAxis(s,p,'y',y,v,pid);}
    else{moved=moveAxis(s,p,'y',y,v,pid);if(!moved&&x)moved=moveAxis(s,p,'x',x,v,pid);}
    p.dir=(first==='x'?(x>0?2:4):(y>0?3:1));if(!moved)p.dir=x&&!y?(x>0?2:4):y&&!x?(y>0?3:1):p.dir;}
  p.mv=moved;if(moved)p.an+=dt*speedOf(p);
  p.x=clamp(p.x,1,W-2);p.y=clamp(p.y,1,H-2);
  const cc=cellOf(p),c=cc.y*W+cc.x;
  // ワープ
  if(p.wcd>0){if(!G.map.warps.some(w=>(w[0]===cc.x&&w[1]===cc.y)||(w[2]===cc.x&&w[3]===cc.y)))p.wcd=0;}
  else for(const w of G.map.warps){let to=null;if(w[0]===cc.x&&w[1]===cc.y&&Math.abs(p.x-cc.x)<.2&&Math.abs(p.y-cc.y)<.2)to=[w[2],w[3]];else if(w[2]===cc.x&&w[3]===cc.y&&Math.abs(p.x-cc.x)<.2&&Math.abs(p.y-cc.y)<.2)to=[w[0],w[1]];
    if(to&&!bombAt(s,to[1]*W+to[0])){p.x=to[0];p.y=to[1];p.wcd=1;HK.ev('warp',{pid,x0:cc.x,y0:cc.y,x1:to[0],y1:to[1]});break;}}
  // アイテム
  if(s.g[c]===0&&s.it[c]){const k=s.it[c];s.it[c]=0;sendEv({k:'g',x:cc.x,y:cc.y});giveItem(p,k);HK.ev('get',{pid,k,x:cc.x,y:cc.y});}
  // ボム
  const cu=p.curse?p.curse.k:-1;const fire=cu===5?1:p.fire;if(cu===2)inp.bomb=true;if(cu===3)inp.bomb=false;
  if(inp.bomb){const here=bombAt(s,c);
    if(here&&here.pid===pid&&p.line&&!p.cpu){// ラインボム：向いている方向に ならべて置く
      let left=p.cap-activeOf(s,pid)-(G.pendB[pid]||0);let x0=cc.x,y0=cc.y,n=0;while(left>0){x0+=DX[p.dir];y0+=DY[p.dir];const c2=y0*W+x0;if(solidAt(s,x0,y0)||bombAt(s,c2)||s.it[c2])break;sendEv({k:'b',x:x0,y:y0,f:fire,pc:p.pc,cap:p.cap,rc:p.remote?1:0},pid);left--;n++;}if(n)HK.me('place',pid);}
    else if(s.g[c]===0&&!here&&activeOf(s,pid)<p.cap&&s.fl[c]<=s.tick){sendEv({k:'b',x:cc.x,y:cc.y,f:fire,pc:p.pc,cap:p.cap,rc:p.remote&&!p.cpu?1:0},pid);p.pass.add(lastBombId);HK.me('place',pid);}else if(!p.cpu&&inp.press)HK.me('no',pid);}
  // Bボタン：もっていれば なげる → 足元・前のボムを もちあげる／パンチ → リモコン → けったボムを止める
  p.carry=s.bombs.some(b=>b.held===pid)?1:0;
  if(inp.b){const held=s.bombs.find(b=>b.held===pid);
    if(held){if(s.tick-held.ht>8){sendEv({k:'q',bid:held.id,x:cc.x,y:cc.y,dir:p.dir,n:4},pid);HK.me('throw',pid);p.carry=0;}}
    else{const fx=cc.x+DX[p.dir],fy=cc.y+DY[p.dir];const ub=p.glove?bombAt(s,c):null,fb=p.glove?bombAt(s,fy*W+fx):null;
      const mine=s.bombs.filter(b=>b.pid===pid&&b.rc&&!b.air).sort((a,b)=>a.born-b.born);
      if(ub&&!ub.mv){sendEv({k:'h',bid:ub.id,x:ub.x,y:ub.y},pid);HK.me('lift',pid);p.carry=1;}
      else if(fb&&!fb.mv){sendEv({k:'p',bid:fb.id,dir:p.dir,x:fb.x,y:fb.y},pid);HK.me('punch',pid);}
      else if(mine.length){sendEv({k:'r',bid:mine[0].id},pid);HK.me('remote',pid);}
      else{const kb=s.bombs.find(b=>b.mv&&b.kp===pid);if(kb){sendEv({k:'s',bid:kb.id},pid);HK.me('stop',pid);}else if(!p.cpu)HK.me('no',pid);}}}
  // やられたか（この端末が決める）
  const fl=s.fl[c]>s.tick-1;const pr=s.g[c]===T_PRESS;if((fl&&!(p.inv>0))||pr){const oi=s.fo[c];const by=fl&&oi>=0?G.order[oi]||'':'';die(pid,p,by);}}
export function giveItem(p,k){if(k===IT.skull){p.curse={k:Math.floor(Math.random()*CURSE.length),t:10};p.msg={t:CURSE[p.curse.k],a:2};return;}if(k===IT.glove)p.glove=1;else if(k===IT.wall)p.wall=1;else if(k===IT.remote){if(!p.cpu)p.remote=1;}else if(k===IT.line)p.line=1;else if(k===IT.fire)p.fire=Math.min(8,p.fire+1);else if(k===IT.bomb)p.cap=Math.min(8,p.cap+1);else if(k===IT.speed)p.spd=Math.min(5,p.spd+1);else if(k===IT.kick)p.kick=1;else if(k===IT.pierce)p.pc=1;else if(k===IT.max)p.fire=8;}
export let lastBombId='';G.pendB={};
export function sendEv(e,pid){const s=G.sim;const owner=pid||e.pid||G.curPid;e.pid=owner;e.tk=Math.max(s.tick,curTick()+1);const id=owner.replace(/[^A-Za-z0-9-]/g,'')+'_'+(G.seq++)+Math.random().toString(36).slice(2,5);if(e.k==='b'||e.k==='t')lastBombId=id;
  const w=Object.assign({},e);S.db.set(rp('e/'+G.n+'/'+id),w);e.id=id;addEv(e);}
export function die(pid,p,by){if(!p.al)return;p.al=0;p.dt=performance.now();const cc=cellOf(p);
  // もっていた アイテムを ちらばらせる
  const its=[];for(let i=p.base;i<p.fire&&i<8;i++)its.push(IT.fire);for(let i=p.bcap;i<p.cap;i++)its.push(IT.bomb);for(let i=0;i<p.spd;i++)its.push(IT.speed);if(p.kick)its.push(IT.kick);if(p.pc)its.push(IT.pierce);if(p.glove)its.push(IT.glove);if(p.remote)its.push(IT.remote);if(p.line)its.push(IT.line);if(p.wall)its.push(IT.wall);
  if(its.length)sendEv({k:'x',its:its.slice(0,10),sd:Math.floor(Math.random()*1e9)},pid);
  const hb=G.sim.bombs.find(b=>b.held===pid);if(hb)sendEv({k:'q',bid:hb.id,x:cc.x,y:cc.y,dir:p.dir,n:0},pid);
  sendEv({k:'d',by:by===pid?'':by,x:cc.x,y:cc.y},pid);G.dead[pid]={tk:G.sim.tick,by};if(S.meta&&S.meta.ghost){p.gh=1;p.gp=perimIndex(p);p.gcd=2.5;}}
export function revive(pid,p,x,y){if(p.al||!p.gh)return;p.al=1;p.gh=0;p.x=x;p.y=y;p.fire=p.base;p.cap=p.bcap;p.spd=0;p.kick=p.pc=p.glove=p.remote=p.line=p.wall=0;p.carry=0;p.curse=null;p.inv=2;p.pass=new Set();
  sendEv({k:'v'},pid);p.msg={t:'ふっかつ！',a:2};}
// ============ やられた後：外から ボムを なげる ============
export const PERIM=(()=>{const a=[];for(let x=1;x<W-1;x++)a.push([x,0,3]);for(let y=1;y<H-1;y++)a.push([W-1,y,4]);for(let x=W-2;x>=1;x--)a.push([x,H-1,1]);for(let y=H-2;y>=1;y--)a.push([0,y,2]);return a;})();
export function perimIndex(p){let best=0,bd=1e9;PERIM.forEach((q,i)=>{const d=Math.abs(q[0]-p.x)+Math.abs(q[1]-p.y);if(d<bd){bd=d;best=i;}});return best;}
export function ghostPos(p){const n=PERIM.length;const i=((p.gp%n)+n)%n;const a=PERIM[Math.floor(i)],b=PERIM[(Math.floor(i)+1)%n];const u=i-Math.floor(i);return{x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),d:a[2]};}
export function throwTarget(p){const q=ghostPos(p);const gx=Math.round(q.x),gy=Math.round(q.y);const s=G.sim;for(let r=3;r<=6;r++){const x=gx+DX[q.d]*r,y=gy+DY[q.d]*r;if(x<1||y<1||x>W-2||y>H-2)break;const c=y*W+x;if(s.g[c]===0&&!bombAt(s,c))return{x,y};}return null;}
export function stepGhost(pid,p,inp,dt){if(!p.gh)return;p.gcd-=dt;const n=PERIM.length;const q=ghostPos(p);
  // 外周を まわる：押した向きに 近いほうへ
  let mv=0;if(inp.x||inp.y){const a=PERIM[Math.floor(((p.gp%n)+n)%n)],b=PERIM[(Math.floor(((p.gp%n)+n)%n)+1)%n];const fx=b[0]-a[0],fy=b[1]-a[1];const dot=fx*inp.x+fy*inp.y;mv=dot>0?1:dot<0?-1:(inp.x||inp.y);}
  p.gp=(p.gp+mv*dt*5+n)%n;p.mv=!!mv;if(mv)p.an+=dt*5;
  if(inp.bomb&&p.gcd<=0){const tg=throwTarget(p);if(tg){p.gcd=4;sendEv({k:'t',x:tg.x,y:tg.y,f:2},pid);HK.ev('arc',{pid,x0:q.x,y0:q.y,x1:tg.x,y1:tg.y});}}}
// ============ CPU ============
export function dangerMap(s,extra){const D=new Int32Array(W*H).fill(1e9);const t=s.tick;for(let c=0;c<W*H;c++)if(s.fl[c]>=t)D[c]=t;
  const bs=s.bombs.filter(b=>!b.held).map(b=>({x:b.x,y:b.y,f:b.f,pc:b.pc,tk:b.mv?t+8:b.rc?Math.min(b.tk,t+40):b.tk}));if(extra)bs.push(extra);bs.sort((a,b)=>a.tk-b.tk);
  for(let i=0;i<bs.length;i++){const b=bs[i];const T=b.tk;const mark=c=>{if(D[c]>T)D[c]=T;};mark(b.y*W+b.x);
    for(let d=1;d<=4;d++)for(let r=1;r<=b.f;r++){const x=b.x+DX[d]*r,y=b.y+DY[d]*r;const c=y*W+x;const g=s.g[c];if(g===T_HARD||g===T_PRESS)break;mark(c);
      const j=bs.findIndex((q,k)=>k>i&&q.x===x&&q.y===y);if(j>=0){if(bs[j].tk>T+1){bs[j].tk=T+1;bs.sort((a,b)=>a.tk-b.tk);}break;}if((g===T_SOFT||g===T_BURN)&&!b.pc)break;}}
  // ちぢむ壁
  const k0=Math.max(0,Math.floor((t-SD_TK)/SD_STEP));if(t>=SD_TK-150)for(let k=k0;k<Math.min(SPIRAL.length,k0+14);k++){const T=SD_TK+k*SD_STEP;const c=SPIRAL[k];if(D[c]>T)D[c]=T;}
  return D;}
export let WALL=0;function walk(s,c,me){return(s.g[c]===0||WALL&&s.g[c]===T_SOFT&&c%W>0&&c%W<W-1&&c>=W&&c<W*(H-1))&&(!bombAt(s,c)||c===me);}
// 安全に行ける場所を さがす（到着時に 火が出ていないマスだけ通る）
export function bfs(s,from,D,tpc,goal,avoidDanger){const prev=new Int32Array(W*H).fill(-2);const dist=new Int32Array(W*H).fill(1e9);const q=[from];prev[from]=-1;dist[from]=0;const t=s.tick;
  for(let qi=0;qi<q.length;qi++){const c=q[qi];if(goal(c,dist[c]))return{c,prev,dist};const x=c%W,y=(c/W)|0;
    for(let d=1;d<=4;d++){const n=(y+DY[d])*W+x+DX[d];if(prev[n]!==-2||!walk(s,n,from))continue;const at=t+(dist[c]+1)*tpc;
      if(D[n]<1e9){if(avoidDanger)continue;if(at+tpc>=D[n]-2&&at<=D[n]+FLAME+2)continue;}prev[n]=c;dist[n]=dist[c]+1;q.push(n);}}
  return null;}
export function pathTo(r){const out=[];let c=r.c;while(r.prev[c]>=0){out.unshift(c);c=r.prev[c];}return out;}
export function enemyCells(pid){const out=[];for(const q of G.order){if(q===pid||G.dead[q])continue;const v=viewOf(q);if(v&&!v.gh)out.push(Math.round(v.y)*W+Math.round(v.x));}return out;}
export function inBlast(s,bx,by,f,c){const x=c%W,y=(c/W)|0;if(x!==bx&&y!==by)return false;if(x===bx&&y===by)return true;const d=x===bx?(y>by?3:1):(x>bx?2:4);for(let r=1;r<=f;r++){const xx=bx+DX[d]*r,yy=by+DY[d]*r;const g=s.g[yy*W+xx];if(g!==0)return false;if(xx===x&&yy===y)return true;}return false;}
export function cpuInput(pid,p,dt){const s=G.sim,ai=p.cpu,lv=ai.lv;const inp={x:0,y:0,bomb:false,pref:'x'};const tpc=Math.ceil(50/speedOf(p));const cc=cellOf(p),c=cc.y*W+cc.x;
  ai.t-=dt;const react=[.45,.22,.1][lv];
  WALL=p.wall?1:0;const D=dangerMap(s);const inDanger=D[c]<1e9;
  if(ai.t<=0||inDanger&&!ai.esc||(ai.path&&!ai.path.length)){ai.t=react*(.7+Math.random()*.6);ai.esc=false;
    if(inDanger){const r=bfs(s,c,D,tpc,(n)=>D[n]>=1e9,false);ai.path=r?pathTo(r):null;ai.esc=true;}
    else{ai.path=null;
      // ボムを おくか
      const en=enemyCells(pid);const canEsc=()=>{const D2=dangerMap(s,{x:cc.x,y:cc.y,f:p.fire,pc:p.pc,tk:s.tick+FUSE});return!!bfs(s,c,D2,tpc,n=>D2[n]>=1e9,false);};
      const freeB=activeOf(s,pid)<p.cap&&!bombAt(s,c);
      let want=false;if(freeB){const nearSoft=[1,2,3,4].some(d=>{const n=(cc.y+DY[d])*W+cc.x+DX[d];return s.g[n]===T_SOFT;});const hitEn=en.some(e=>inBlast(s,cc.x,cc.y,p.fire,e));
        if(hitEn&&Math.random()<[.35,.75,.95][lv])want=true;else if(nearSoft&&Math.random()<[.5,.8,.9][lv])want=true;}
      if(want&&canEsc()){inp.bomb=true;ai.t=.05;}
      else{// 行き先：アイテム → ブロックのそば → 相手
        let r=bfs(s,c,D,tpc,n=>n!==c&&s.it[n]&&s.g[n]===0&&s.it[n]!==0,true);
        if(r&&r.dist[r.c]>[5,9,14][lv])r=null;
        const huntP=[.15,.4,.7][lv];
        if(!r&&(Math.random()<huntP||!G.sim.g.some(g=>g===T_SOFT))&&en.length){r=bfs(s,c,D,tpc,n=>en.some(e=>inBlast(s,n%W,(n/W)|0,Math.min(p.fire,3),e))&&n!==c,true);}
        if(!r)r=bfs(s,c,D,tpc,n=>n!==c&&[1,2,3,4].some(d=>s.g[n+DY[d]*W+DX[d]]===T_SOFT),true);
        if(!r&&en.length)r=bfs(s,c,D,tpc,n=>n!==c&&en.includes(n),true);
        if(!r)r=bfs(s,c,D,tpc,(n,d)=>d>=2&&Math.random()<.3,true);
        ai.path=r?pathTo(r):null;}}}
  // 道にそって進む
  if(ai.path&&ai.path.length){const nc=ai.path[0];const nx=nc%W,ny=(nc/W)|0;
    if(Math.abs(p.x-nx)<.08&&Math.abs(p.y-ny)<.08){ai.path.shift();}
    else{const dx=nx-p.x,dy=ny-p.y;if(Math.abs(dx)>Math.abs(dy)){inp.x=Math.sign(dx);if(Math.abs(dy)>.05)inp.y=Math.sign(dy);inp.pref='x';}else{inp.y=Math.sign(dy);if(Math.abs(dx)>.05)inp.x=Math.sign(dx);inp.pref='y';}
      // 次のマスが あぶなくなったら 止まって 考えなおす
      if(!ai.esc&&D[nc]<1e9&&D[nc]-s.tick<tpc*2+FLAME){inp.x=0;inp.y=0;ai.path=null;ai.t=0;}}}
  return inp;}
export function cpuGhost(pid,p,dt){const inp={x:0,y:0,bomb:false};p.cpuT=(p.cpuT||0)-dt;if(p.cpuT<=0){p.cpuT=.6+Math.random();p.cmv=Math.random()<.5?1:-1;}
  const q=ghostPos(p);const tg=throwTarget(p);const en=enemyCells(pid);if(tg&&en.some(e=>Math.abs(e%W-tg.x)+Math.abs(((e/W)|0)-tg.y)<=2)&&Math.random()<.5)inp.bomb=true;
  const a=PERIM[Math.floor(p.gp)%PERIM.length],b=PERIM[(Math.floor(p.gp)+1)%PERIM.length];inp.x=(b[0]-a[0])*p.cmv;inp.y=(b[1]-a[1])*p.cmv;return inp;}