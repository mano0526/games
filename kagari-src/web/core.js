// 進行のすべて。画面も通信も知らない。状態 S は ただの入れ物（JSON）なので、そのまま 保存・送信できる。
// 同じ S に 同じ操作を 同じ順で わたせば どの端末でも 同じ結果に なる（くじは S.r の種だけを使う）
import {C,V,ST,CH,BR,brOk,hs,val,cost,has} from './cards.js';import {E,ENC} from './foes.js';import {R} from './relics.js';import {PO} from './potions.js';import {EV} from './events.js';
export const VER=1,ROWS=13,COLS=6,HANDMAX=10,EMBMAX=5;
export const HPX=[0,1,2.3,3.6,5];
const TIMED=Object.keys(ST).filter(k=>ST[k].t),BAD=Object.keys(ST).filter(k=>ST[k].d);
const J=x=>JSON.parse(JSON.stringify(x));
export class Game{
 constructor(S){this.S=S;this.ev=[]}
 static make(o){ // o={seed,asc,ps:[{ch,name,un:[解放ずみ]}]}
  const s=o.seed>>>0;const S={v:VER,seed:s,asc:o.asc||0,act:0,floor:0,uid:1,r:{m:s^0x51f1,f:s^0xa7c3,c:s^0x3b29,x:s^0x9d17},ph:'map',ps:[],vote:{},seen:[],stat:{kill:0,elite:0,boss:0},pool:o.pool||null};
  const G=new Game(S);
  S.ps=o.ps.map((p,i)=>{const c=CH[p.ch];const q={i,ch:p.ch,name:p.name||c.n,hp:c.hp,mhp:c.hp,gold:99,deck:[],rl:[],po:[],pm:3,emb:3,en:3,rare:-3,rm:0,ask:[],st:{dmg:0,cards:0,kube:0,taken:0}};if(S.asc<0)q.emb=5;if(S.asc>=2)q.hp=Math.floor(q.hp*.9);if(S.asc>=6)q.pm=2;for(const id of c.deck)q.deck.push({u:S.uid++,id,up:0});if(S.asc>=9)q.deck.push({u:S.uid++,id:'kizu',up:0});q.rl.push({id:c.relic,n:0});if(p.lk&&p.lk.length)q.lk=p.lk;return q});
  G.mkmap();if(o.gift){S.ph='event';S.eq={id:'okuri',d:{}};for(const q of S.ps)S.eq.d[q.i]={s:0,o:null,r:G.ri('c',0,9999)}}return G}
 // ---- くじ ----
 rnd(s){let t=S_add(this.S.r,s);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
 ri(s,a,b){return a+Math.floor(this.rnd(s)*(b-a+1))}
 pick(s,a){return a[Math.floor(this.rnd(s)*a.length)]}
 mix(s,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.rnd(s)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 wpick(s,w){const k=Object.keys(w);let t=0;for(const x of k)t+=w[x];let r=this.rnd(s)*t;for(const x of k){r-=w[x];if(r<0)return x}return k[k.length-1]}
 e(k,o){this.ev.push({k,...o})}
 get F(){return this.S.F}
 q(p){return this.S.ps[p.i]}
 n(){return this.S.ps.length}
 // ---- 地図 ----
 mkmap(){const S=this.S,N={},ed=[];const id=(r,c)=>r*10+c;
  for(let k=0;k<6;k++){let c=k<2?[0,COLS-1][k]===undefined?0:this.ri('m',k*3,Math.min(COLS-1,k*3+2)):this.ri('m',0,COLS-1);for(let r=0;r<ROWS;r++){N[id(r,c)]=N[id(r,c)]||{r,c,to:[]};if(r===ROWS-1)break;let o=[c-1,c,c+1].filter(x=>x>=0&&x<COLS);o=o.filter(x=>!(N[id(r,x)]&&x!==c&&N[id(r,x)].to.includes(id(r+1,c))));const x=this.pick('m',o);const t=id(r+1,x);if(!N[id(r,c)].to.includes(t))N[id(r,c)].to.push(t);c=x}}
  const boss={r:ROWS,c:(COLS-1)/2,to:[],k:'b'};const B=ROWS*10;N[B]=boss;
  const ks=Object.keys(N).map(Number).sort((a,b)=>a-b);const par=t=>ks.filter(k=>N[k].to.includes(t)).map(k=>N[k]);
  const el=S.asc>=1?.2:.13;
  for(const k of ks){const n=N[k];if(k===B)continue;n.x=Math.round((this.rnd('m')-.5)*36);n.y=Math.round((this.rnd('m')-.5)*26);if(n.r===ROWS-1){n.to=[B];n.k='r';continue}if(n.r===0){n.k='m';continue}if(n.r===6){n.k='t';continue}
   for(let t=0;t<30;t++){const w={m:.42,q:.24,e:el,r:.12,s:.07};const x=this.wpick('m',w);if((x==='e'||x==='r')&&n.r<4)continue;if(x==='r'&&n.r===ROWS-2)continue;const ps=par(k);if((x==='e'||x==='r'||x==='s')&&ps.some(p=>p.k===x))continue;if(x!=='m'&&ps.some(p=>p.to.some(o=>o<k&&N[o].k===x&&p.to.length>1&&t<20)))continue;n.k=x;break}n.k=n.k||'m'}
  // 店と強敵は どの塔にも 必ずある
  for(const [kk,min,lo] of [['s',2,2],['e',2,4]]){let have=ks.filter(k=>N[k].k===kk).length;const cand=this.mix('m',ks.filter(k=>N[k].k==='m'&&N[k].r>=lo&&N[k].r<ROWS-1));while(have<min&&cand.length){const c=cand.pop();N[c].k=kk;have++}}
  const enc=ENC[S.act];S.map={N,at:null,path:[],boss:this.pick('m',enc.b)[0],nm:0,ne:0,le:[],lk:[]};S.vote={};S.ph='map'}
 nexts(){const M=this.S.map;return M.at===null?Object.keys(M.N).map(Number).filter(k=>M.N[k].r===0):M.N[M.at].to}
 // ---- 操作の入口。だめなら false ----
 act(pid,a){const S=this.S,q=S.ps[pid];if(!q||!Array.isArray(a))return false;const m=this['a_'+a[0]];if(!m||!Object.hasOwn(Game.prototype,'a_'+a[0]))return false;if(q.ask.length&&!['ans','emote'].includes(a[0]))return false;const ok=m.call(this,q,...a.slice(1))!==false;/* 番の途中で だれかが倒れて、のこり全員が 終わっている時 */if(ok&&S.ph==='fight'&&S.F&&!S.F.fin&&S.F.side==='p'&&this.live().length&&this.live().every(p=>p.end))this.tryEnd();return ok}
 a_go(q,k){const S=this.S;if(S.ph!=='map'||!this.nexts().includes(k))return false;S.vote[q.i]=k;this.e('vote',{i:q.i,n:k});this.voted()}
 voted(){const S=this.S;const L=S.ps.filter(p=>!p.gone);if(L.some(p=>S.vote[p.i]==null))return;const v=L.map(p=>S.vote[p.i]);const k=v.every(x=>x===v[0])?v[0]:this.pick('m',v);S.vote={};this.enter(k)}
 enter(k){const S=this.S,M=S.map,n=M.N[k];M.at=k;M.path.push(k);S.floor++;let kind=n.k;this.e('enter',{n:k,kind});
  for(const q of S.ps)q.rdy=0;
  if(kind==='q'){for(const q of S.ps)if(!q.gone)this.trig('unk',q);const w={m:.1+.06*(S.qm||0),s:.03,t:.02,q:0};w.q=1-w.m-w.s-w.t;kind=this.wpick('m',w);if(kind==='m')S.qm=0;else S.qm=(S.qm||0)+1;if(kind==='q')return this.event();n.was=kind}
  if(kind==='m'){const enc=ENC[S.act],easy=M.nm<(S.act?2:3);const L=(easy?enc.e:enc.h);let o;for(let i=0;i<9;i++){o=this.ri('m',0,L.length-1);if(!M.le.includes((easy?'e':'h')+o))break}M.le.push((easy?'e':'h')+o);if(M.le.length>3)M.le.shift();M.nm++;this.fight(L[o],'m')}
  else if(kind==='e'){const L=ENC[S.act].k;let o=this.ri('m',0,L.length-1);if(M.lk.includes(o))o=(o+1)%L.length;M.lk=[o];this.fight(L[o],'e')}
  else if(kind==='b')this.fight(ENC[S.act].b.find(b=>b[0]===M.boss),'b');
  else if(kind==='r'){S.ph='rest';S.rs={};S.bo={};for(const q of S.ps){S.bo[q.i]=this.mix('c',Object.keys(BR).filter(b=>q.deck.some(c=>brOk(b,c)))).slice(0,3);S.rs[q.i]=0;this.trig('rest',q)}}
  else if(kind==='s')this.shop();
  else if(kind==='t'){S.ph='chest';S.ct={};for(const q of S.ps)S.ct[q.i]={r:this.relic(q),g:this.ri('c',22,34),op:0}}}
 back(){const S=this.S;delete S.F;S.rw=S.sh=S.ct=S.rs=S.eq=S.bo=null;if(S.map.N[S.map.at]&&S.map.N[S.map.at].k==='b'){S.act++;if(S.act>=ENC.length){S.ph='win';this.e('win');return}for(const q of S.ps){q.hp=S.asc>=5?Math.min(q.mhp,q.hp+Math.ceil((q.mhp-q.hp)*.75)):q.mhp;q.emb=Math.max(q.emb,3)}this.mkmap();this.e('act',{n:S.act});return}S.ph='map';S.vote={}}
 ready(q){const S=this.S;q.rdy=1;this.e('rdy',{i:q.i});if(S.ps.every(p=>p.rdy||p.gone)){for(const p of S.ps)p.rdy=0;this.back()}}
 // ---- 戦闘 ----
 fight(L,kind){const S=this.S;S.ph='fight';S.F={t:0,kind,es:[],pl:[],n:0,side:'p'};const F=S.F;this.e('fight',{kind});for(const id of L)this.spawn(id,1);
  const al=S.ps.filter(q=>!q.gone);for(const q of S.ps){const p={i:q.i,e:0,block:0,st:{},hand:[],draw:this.mix('f',q.deck.map(c=>(c.br?{u:c.u,id:c.id,up:c.up,br:c.br}:{u:c.u,id:c.id,up:c.up}))),disc:[],exh:[],kub:0,nk:0,cnt:0,na:0,vial:0,lost:0,pw:[],end:0,ask:null};if(q.gone)p.out=1;q.down=0;if(q.hp<=0)q.hp=1;p.draw.sort((a,b)=>(hs(a,'inn')?1:0)-(hs(b,'inn')?1:0));if(CH[q.ch].st0)for(const k in CH[q.ch].st0)p.st[k]=CH[q.ch].st0[k];F.pl.push(p)}
  for(const e of F.es)this.plan(e);for(const p of this.live())this.trig('fs',this.q(p),p);this.turn()}
 spawn(id,first){const S=this.S,F=S.F,d=E[id];let h=this.ri('f',d.hp[0],d.hp[1]);const k=d.k||0;if(S.asc>=[3,4,7][k])h=Math.round(h*1.08);for(const q of S.ps)if(q.rl.some(r=>r.id==='oni'))h=Math.round(h*1.1);h=Math.round(h*HPX[Math.max(1,S.ps.filter(q=>!q.gone).length)]);const e={E:1,i:F.n++,id,hp:h,mhp:h,block:0,st:{},mv:null,hs:[],lp:0};for(const [s,n] of d.st||[])e.st[s]=n;F.es.push(e);if(!first){this.e('sum',{i:e.i,id});this.plan(e)}return e}
 live(){return this.F.pl.filter(p=>!p.out&&!this.q(p).down)}
 foes(){return this.F?this.F.es.filter(e=>e.hp>0):[]}
 plan(e){const d=E[e.id];let k;if(e.st.intan){e.mv='z';return}
  const go=e.fm&&d.form?d.form.mv:e.go2?d.rage.go:e.go3?d.rg2:d.go;if(!e.hs.length&&d.first)k=d.first;else if(e.nx){k=e.nx;e.nx=null}else if(go.startsWith('loop:')){const L=go.slice(5).split(',');k=L[e.lp++%L.length]}else{const w={};for(const t of go.slice(2).split(',')){const m=t.match(/([a-z]+)(\d+)/);w[m[1]]=+m[2]}const n=e.hs.length;for(const x in w){if(n>1&&e.hs[n-1]===x&&e.hs[n-2]===x)delete w[x];const mv=d.mv[x];if(mv&&mv.sum&&this.foes().length>=(d.max||4))delete w[x];if(mv&&mv.once&&e.hs.includes(x))delete w[x];if(mv&&mv.nr&&e.hs[n-1]===x)delete w[x]}k=Object.keys(w).length?this.wpick('f',w):Object.keys(d.mv)[0]}
  const mv=d.mv[k];if(mv.sum&&this.foes().length>=(d.max||4)&&d.mv.a)k='a';e.mv=k;e.hs.push(k);if(e.hs.length>4)e.hs.shift()}
 turn(){const F=this.F;F.t++;F.side='p';this.e('turn',{t:F.t});const nt=F.kind==='b'?15:12;if(F.t>=nt){if(F.t===nt)this.e('night',{});for(const e of this.foes())this.st(e,'str',F.t-nt>8?5:2,e)}for(const p of F.pl){const q=this.q(p);p.end=0;if(p.out||q.down)continue;if(!p.st.keep)p.block=F.t===1?p.block:q.ch==='iwane'?Math.min(p.block,Math.max(12,Math.floor(p.block/2))):0;delete p.st.thornT;p.cnt=0;p.na=0;p.kub=0;p.free=[];
   const old=p.e;p.e=(q.en||3)+this.sum(q,'en')+(q.rl.some(r=>r.id==='ooban')?old:0);let n=5+this.sum(q,'dr');
   if(p.st.eNext){p.e+=p.st.eNext;delete p.st.eNext}if(p.st.dNext){n+=p.st.dNext;delete p.st.dNext}if(p.st.bNext){this.block(p,p.st.bNext,1);delete p.st.bNext}if(p.st.bind){n=Math.max(1,n-p.st.bind);delete p.st.bind}if(p.st.pHeat)this.st(p,'heat',p.st.pHeat);if(p.st.pVial)this.vial(p,p.st.pVial);if(p.st.pDraw)n+=p.st.pDraw;if(p.st.pEn)p.e+=p.st.pEn;if(p.st.pPoi)this.foes().forEach(e=>this.st(e,'poi',p.st.pPoi,p));if(p.st.pTh)this.st(p,'thorn',p.st.pTh);
   if(p.st.poi){const x=p.st.poi;this.lose(p,x,{poi:1});p.st.poi--;if(p.st.poi<=0)delete p.st.poi;if(q.down)continue}
   this.draw(p,n);this.trig('ts',q,p)}this.over()}
 sum(q,k){let n=0;for(const r of q.rl)n+=(R[r.id]&&R[r.id][k])||0;return n}
 trig(k,q,p,o){for(const r of q.rl.slice()){const f=R[r.id]&&R[r.id].on&&R[r.id].on[k];if(!f)continue;const n=this.ev.length,c=r.n;f(this,p,q,o||{},r);if(this.ev.length>n)this.ev.splice(n,0,{k:'relic',i:q.i,id:r.id});else if(r.n!==c)this.e('rct',{i:q.i,id:r.id,n:r.n})}}
 // ---- 基本の動き ----
 st(t,k,n,src){if(!n)return;if(t.E&&t.hp<=0)return;if(!t.E&&this.q(t).down)return;const bad=ST[k].d?n>0:n<0;if(bad&&t.st.art&&src!==t){t.st.art--;if(!t.st.art)delete t.st.art;this.e('nega',{t:tr(t)});return}
  if(k==='poi'&&n>0&&t.E&&src&&!src.E&&this.q(src).rl.some(r=>r.id==='kumo'))n++;
  t.st[k]=(t.st[k]||0)+n;if(ST[k].t&&this.F.side==='e'&&!t.E&&n>0){t.nw=t.nw||{};if(t.st[k]===n)t.nw[k]=1}if(!t.st[k])delete t.st[k];else if(t.st[k]<0&&k!=='str'&&k!=='dex')delete t.st[k];this.e('st',{t:tr(t),s:k,n,v:t.st[k]||0});
  if(t.E&&bad&&src&&!src.E&&t.hp>0)this.trig('deb',this.q(src),src,{e:t});if(k==='poi'&&t.E&&src&&!src.E&&src.st.pPoiB)this.block(src,src.st.pPoiB,1);if(k==='heat'&&n>0&&t.st.pHeatB)this.block(t,t.st.pHeatB,1)}
 block(t,n,raw){if(!raw){n+=t.st.dex||0;if(t.st.frail)n=n*.75}n=Math.max(0,Math.floor(n));if(!n)return;t.block=Math.min(999,t.block+n);this.e('blk',{t:tr(t),n});if(!t.E&&t.st.pBlkA){const f=this.foes();if(f.length)this.hurt(this.pick('f',f),t.st.pBlkA,t,{th:1})}}
 atk(src,n){n+=(src.st.str||0)+(src.st.heat||0);if(src.st.weak)n*=.75;return n}
 calc(src,t,n){n=this.atk(src,n);if(t&&t.st.vuln)n*=1.5;if(t&&t.st.ghost)n=Math.min(n,1);return Math.max(0,Math.floor(n))}
 strike(src,t,n,o={}){const d=this.calc(src,t,n);this.hurt(t,d,src,{at:1,...o});}
 hurt(t,d,src,o={}){if(t.E){if(t.hp<=0)return 0}else if(this.q(t).down)return 0;const q=t.E?t:this.q(t);if(t.st.ghost)d=Math.min(d,1);if(!t.E&&d>0&&q.rl.some(r=>r.id==='kabuto'))d=Math.max(0,d-1);
  const b=Math.min(t.block,d);t.block-=b;const h=d-b;if(!t.E&&o.at&&d>0&&!h)o.full=1;this.e('hit',{t:tr(t),n:h,b,s:src?tr(src):null,at:o.at?1:0,th:o.th?1:0,big:d>=20?1:0});
  if(h>0)this.lose(t,h,{src,quiet:1});if(src&&!src.E)this.q(src).st.dmg+=d;
  if(o.at){const alive=t.E?t.hp>0:!q.down;if(alive){if(t.st.intan){delete t.st.intan;const D=E[t.id];t.nx=null;if(D.wake){t.mv=D.wake;this.e('wake',{t:tr(t)})}}if(t.st.curl){const c=t.st.curl;delete t.st.curl;this.block(t,c,1)}if(t.st.angry&&src)this.st(t,'str',t.st.angry)}
   const th=(t.st.thorn||0)+(t.st.thornT||0);if(th&&src&&(src.E?src.hp>0:!this.q(src).down))this.hurt(src,th,t,{th:1});
   if(!t.E&&b>0&&h===0&&t.st.pGrd)this.st(t,'str',t.st.pGrd);if(o.full)this.trig('full',q,t)}return h}
 lose(t,n,o={}){const q=t.E?t:this.q(t);if(q.hp<=0)return;q.hp-=n;if(!o.quiet)this.e('lose',{t:tr(t),n,poi:o.poi?1:0});if(!t.E){t.lost+=n;q.st.taken+=n;if(t.st.plate){t.st.plate--;if(!t.st.plate)delete t.st.plate}if(this.F.side==='p'&&t.st.pSelf)this.st(t,'str',t.st.pSelf);this.trig('hurt',q,t,{n});
   if(q.hp<=0){const f=q.rl.find(r=>r.id==='fushi'&&!r.n);if(f){f.n=1;q.hp=Math.ceil(q.mhp*.4);this.e('relic',{i:q.i,id:'fushi'});this.e('heal',{t:tr(t),n:q.hp});return}q.hp=0;this.fall(t)}}
  else{if(t.st.plate&&o.src){t.st.plate--;if(!t.st.plate)delete t.st.plate}if(q.hp<=0){q.hp=0;this.die(t,o.src)}else{const D=E[t.id];if(t.st.split&&q.hp<=q.mhp/2&&D.split){delete t.st.split;t.nx=t.mv='split';this.e('plan',{i:t.i})}if(D.form&&!t.fm&&t.cg!=null){t.cg-=n;if(t.cg<=0){const f=D.form;t.fm=1;t.ph=(t.ph||0)+1;t.lp=0;const L=f.mv.slice(5).split(',');t.mv=L[t.lp++];this.e('form',{i:t.i,on:1});this.e('plan',{i:t.i})}}
    if(D.rage&&!t.rg&&q.hp<=q.mhp*D.rage.at){t.rg=1;for(const [s,x] of D.rage.m||[])this.st(t,s,x);if(D.rage.mv){t.mv=D.rage.mv}if(D.rage.go){t.go2=1;t.lp=0;t.nx=null}this.e('form',{i:t.i,on:1,rage:1});this.e('plan',{i:t.i})}}}}
 fall(p){const q=this.q(p);q.down=1;p.end=1;p.ask=null;p.st={};p.block=0;p.disc.push(...p.hand.splice(0));this.e('fall',{i:q.i});if(!this.live().length){this.S.ph='over';this.e('over')}}
 die(e,src){this.S.stat.kill++;const D=E[e.id];if(D.k===1)this.S.stat.elite++;if(D.k===2&&!this.foes().some(o=>o!==e&&E[o.id].twin&&D.twin))this.S.stat.boss++;const pz=e.st.poi||0;e.st={};e.block=0;this.e('die',{i:e.i});if(D.twin)for(const o of this.foes())if(o!==e&&E[o.id].twin&&!o.rg){o.rg=1;o.go3=1;o.lp=0;o.nx=null;o.mv='x';this.e('form',{i:o.i,on:1,rage:1});this.e('plan',{i:o.i})}
  if(D.die){for(const [k,...a] of D.die){if(k==='s')for(const p of this.live())this.st(p,a[0],a[1],e);if(k==='boom')for(const p of this.live())this.hurt(p,a[0],e,{th:1});if(k==='sum')for(const id of a)this.spawn(id)}}
  if(pz>1){const f=this.foes();if(f.length&&this.S.ps.some(q=>q.ch==='shikimi')){this.st(this.pick('f',f),'poi',Math.ceil(pz/2))}}
  if(D.lead)for(const x of this.foes())if(E[x.id].min){x.hp=0;this.e('die',{i:x.i})}
  for(const p of this.live())this.trig('kill',this.q(p),p,{e})}
 heal(q,n){if(q.hp<=0)return;const h=Math.min(q.mhp-q.hp,Math.max(0,Math.floor(n)));if(h<=0)return;q.hp+=h;this.e('heal',{t:'p'+q.i,n:h})}
 maxhp(q,n){q.mhp=Math.max(1,q.mhp+n);if(n>0)q.hp+=n;q.hp=Math.min(q.hp,q.mhp);this.e('mhp',{i:q.i,n})}
 gold(q,n){q.gold=Math.max(0,q.gold+n);this.e('gold',{i:q.i,n})}
 ember(q,n){const b=q.emb;q.emb=Math.max(0,Math.min(this.embmax(q),q.emb+n));if(q.emb!==b)this.e('emb',{i:q.i,n:q.emb-b})}
 embmax(q){return EMBMAX+this.sum(q,'emx')}
 base(id){return Object.values(CH).some(c=>c.deck.includes(id))}
 resale(q){const w=this.S.sh&&this.S.sh[q.i];if(w){for(const x of w.L)x.g=Math.round(x.g*.8);w.rm=Math.round(w.rm*.8)}}
 energy(p,n){p.e+=n;this.e('en',{i:p.i,n})}
 draw(p,n){if(p.st.nodraw)return;let g=0;for(;n>0;n--){if(p.hand.length>=HANDMAX)break;if(!p.draw.length){if(!p.disc.length)break;p.draw=this.mix('f',p.disc.splice(0));this.e('shuf',{i:p.i});this.trig('shuf',this.q(p),p)}const c=p.draw.pop();p.hand.push(c);g++;this.e('draw',{i:p.i,u:c.u});if(C[c.id].r===9)this.trig('drw',this.q(p),p,{c,bad:1})}return g}
 addCard(p,id,n,w){for(let i=0;i<n;i++){const c={u:this.S.uid++,id,up:0,tmp:1};let to=w;if(to==='h'&&p.hand.length>=HANDMAX)to='c';if(to==='h')p.hand.push(c);else if(to==='p')p.draw.splice(this.ri('f',0,p.draw.length),0,c);else p.disc.push(c);this.e('add',{i:p.i,u:c.u,id,w:to})}}
 exh(p,c){p.exh.push(c);this.e('exh',{i:p.i,u:c.u,id:c.id});if(p.st.pExB)this.block(p,p.st.pExB,1);if(p.st.pExA)this.foes().forEach(e=>this.hurt(e,p.st.pExA,p,{th:1}));this.trig('ex',this.q(p),p,{c})}
 vial(p,n){for(let i=0;i<n;i++)this.addCard(p,this.pick('f',['vi_doku','vi_kemu','vi_kitsu']),1,'h')}
 // ---- カード ----
 env(p,t){return k=>({heat:p.st.heat||0,blk:p.block,cnt:p.cnt,exh:p.exh.length,xn:p.xn||0,hand:p.hand.length,poi:t?t.st.poi||0:0,disc:p.disc.length,deb:t?Object.keys(t.st).filter(x=>ST[x].d).length:0,thorn:(p.st.thorn||0)+(p.st.thornT||0),kub:p.nk,lost:p.lost,vial:p.vial})[k]||0}
 cst(p,c){const d=C[c.id];let n=cost(d,c.up);if(n==='X'||n<0)return n;if(c.z||(p.free||[]).includes(c.u))return 0;if(c.br&&BR[c.br].dc)n+=BR[c.br].dc;if(d.t==='a'&&p.st.pCheapA&&p.na===0)n--;if(d.less)n-=d.less==='cnt'?p.cnt:d.less==='lost'?(p.lost>0?1:0):0;return Math.max(0,n)}
 can(p,c,){const d=C[c.id];if(V(d.un||0,c.up))return false;const n=this.cst(p,c);if(n!=='X'&&n>p.e)return false;if(p.st.slow&&p.cnt>=p.st.slow)return false;return true}
 a_card(q,u,ti,ai){const S=this.S,F=S.F;if(S.ph!=='fight'||F.side!=='p'||q.down)return false;const p=F.pl[q.i];if(p.end||p.ask||p.out)return false;const ix=p.hand.findIndex(c=>c.u===u);if(ix<0)return false;const c=p.hand[ix],d=C[c.id];if(!this.can(p,c))return false;let t=null;if(d.tg==='e'){t=F.es.find(e=>e.i===ti&&e.hp>0);if(!t)return false}if(d.tg==='f'){const f=F.pl[ai];if(!f||f.out||S.ps[ai].down)return false}
  const n=this.cst(p,c),X=n==='X'?p.e:0;p.e-=n==='X'?p.e:n;p.hand.splice(ix,1);p.cnt++;q.st.cards++;if(d.t==='a')p.na++;
  this.e('play',{i:q.i,u,id:c.id,up:c.up,t:t?t.i:null,a:d.tg==='f'?ai:null});let rep=1;if(d.t==='a'&&p.st.twice){p.st.twice--;if(!p.st.twice)delete p.st.twice;rep++}if(d.t==='s'&&p.st.twiceS){p.st.twiceS--;if(!p.st.twiceS)delete p.st.twiceS;rep++}
  const br=c.br&&BR[c.br];if(br&&br.rep)rep+=br.rep;let ops=[];for(let i=0;i<rep;i++)ops.push(...d.fx,['_rep']);if(br&&br.post)ops.push(...br.post);p.xn=0;p.lim={c,t:t?t.i:null,a:ai==null?null:ai,X,ops};this.run(p)}
 run(p){const S=this.S,L=p.lim;while(p.lim&&L.ops.length){if(S.ph!=='fight'||this.q(p).down)break;const o=L.ops.shift();if(o[0]==='if'){if(this.cond(p,L,o[1]))L.ops.unshift(...o[2])}else this.op(p,L,o);if(p.ask)return}if(p.lim)this.done(p)}
 cond(p,L,o){const n=V(o.n,L.c.up),t=L.t!=null?this.F.es.find(e=>e.i===L.t):null,q=this.q(p);switch(o.k){case'heat':return(p.st.heat||0)>=n;case'half':return q.hp<=q.mhp/2;case'ren':return p.cnt>=n;case'poi':return!!(t&&(t.st.poi||(t.hp<=0&&L.wp)));case'vuln':return!!(t&&t.st.vuln);case'weak':return!!(t&&t.st.weak);case'blk':return p.block>=n;case'atk':return!!(t&&t.hp>0&&E[t.id].mv[t.mv]&&E[t.id].mv[t.mv].a);case'kill':return!!(t&&t.hp<=0);case'noa':return!p.hand.some(c=>C[c.id].t==='a');case'ally':return this.n()>1;case'first':return p.cnt===1;case'deb':return!!(t&&Object.keys(t.st).filter(x=>ST[x].d).length>=n)}return false}
 tgs(p,L){const d=C[L.c.id];if(d.tg==='all')return this.foes();if(d.tg==='r'){const f=this.foes();return f.length?[this.pick('f',f)]:[]}const t=L.t!=null&&this.F.es.find(e=>e.i===L.t);return t&&t.hp>0?[t]:[]}
 op(p,L,o){const up=L.c.up,q=this.q(p),[k,a,b,c]=o;const t0=L.t!=null?this.F.es.find(e=>e.i===L.t):null,ev=this.env(p,t0),nm=x=>val(x,up,ev);const mates=()=>this.live(),al=()=>L.a!=null?this.F.pl[L.a]:p;
  switch(k){
   case'a':{const x=b?V(b,up):1,n=nm(a)+(L.c.br&&BR[L.c.br].add||0),d=C[L.c.id];if(t0&&t0.st.poi)L.wp=1;for(let i=0;i<x;i++){const T=this.tgs(p,L);if(!T.length)break;this.e('swing',{i:p.i,n:i,all:d.tg==='all'?1:0});for(const t of T)this.strike(p,t,n);if(q.down)return}break}
   case'ax':{const n=nm(a)+(L.c.br&&BR[L.c.br].add||0);for(let i=0;i<L.X;i++){this.e('swing',{i:p.i,n:i,all:1});for(const t of this.tgs(p,L))this.strike(p,t,n);if(q.down)return}break}
   case'b':this.block(p,nm(a));break;case'b0':this.block(p,nm(a),1);break;case'ba':for(const x of mates())this.block(x,nm(a)+(x===p?0:0));break;case'bf':this.block(al(),nm(a)+(p.st.dex||0),1);break;
   case's':for(const t of this.tgs(p,L))this.st(t,a,nm(b),p);break;case'sa':for(const t of this.foes())this.st(t,a,nm(b),p);break;
   case'm':this.st(p,a,nm(b),p);break;case'ma':for(const x of mates())this.st(x,a,nm(b),x);break;case'mf':this.st(al(),a,nm(b),al());break;
   case'd':this.draw(p,nm(a));break;case'da':for(const x of mates())this.draw(x,nm(a));break;case'df':this.draw(al(),nm(a));break;case'e':this.energy(p,nm(a));break;case'ef':this.energy(al(),nm(a));break;case'ea':for(const x of mates())this.energy(x,nm(a));break;
   case'h':this.heal(q,nm(a));break;case'hp':this.heal(q,q.mhp*a/100);break;case'ha':for(const x of mates())this.heal(this.q(x),nm(a));break;case'lose':this.lose(p,nm(a));break;
   case'zero':delete p.st[a];this.e('st',{t:tr(p),s:a,n:0,v:0});break;case'dbl':{const x=b==='t'?t0:p;if(x&&x.hp!==0&&x.st[a])this.st(x,a,x.st[a]*(V(c||2,up)-1),x.E?p:x);break}
   case'add':this.addCard(p,a,nm(b),c);break;case'emb':this.ember(q,nm(a));break;case'mhp':this.maxhp(q,nm(a));break;case'gold':this.gold(q,nm(a));break;case'vial':this.vial(p,nm(a));break;
   case'boil':for(const t of this.tgs(p,L))for(let i=0;i<nm(a);i++)if(t.hp>0&&t.st.poi)this.lose(t,t.st.poi,{poi:1,src:null});break;
   case'cure':for(const x of BAD)if(p.st[x])delete p.st[x];for(const x of['str','dex'])if(p.st[x]<0)delete p.st[x];this.e('st',{t:tr(p),s:'art',n:0,v:p.st.art||0});break;
   case'xall':{const h=p.hand.splice(0);p.xn=h.length;for(const x of h)this.exh(p,x);break}
   case'pull':{for(let i=nm(a);i>0&&p.hand.length<HANDMAX;i--){const j=p.draw.map((x,n)=>C[x.id].t==='a'?n:-1).filter(n=>n>=0);if(!j.length)break;const x=p.draw.splice(this.pick('f',j),1)[0];p.hand.push(x);this.e('draw',{i:p.i,u:x.u})}break}
   case'upr':if(nm(a)==='99'||nm(a)===99){for(const x of p.hand)if(!x.up&&C[x.id].r<9)x.up=1;this.e('upd',{i:p.i})}else this.want(p,'upr',nm(a),'hand',x=>!x.up&&C[x.id].r<9);break;
   case'taunt':this.F.taunt=p.i;this.e('taunt',{i:p.i});break;
   case'x':this.want(p,'x',nm(a),'hand');break;case'dis':this.want(p,'dis',nm(a),'hand');break;case'cp':this.want(p,'cp',1,'hand');break;case'free':this.want(p,'free',nm(a),'hand',x=>this.cst(p,x)>0);break;
   case'xr':this.want(p,'xr',nm(a),'disc');break;case'back':this.want(p,'back',nm(a),'disc');break;case'top':this.want(p,'top',nm(a),'disc');break;
   case'p':for(const t of this.tgs2(L))this.hurt(t,a,p,{});break;case'pa':for(const t of this.foes())this.hurt(t,a,p,{});break;
   case'_rep':if(L.ops.length)this.e('again',{i:p.i});break}
  this.over(1)}
 tgs2(L){const t=this.F.es.find(e=>e.i===L.t);return t&&t.hp>0?[t]:[]}
 want(p,k,n,from,flt){const L=p[from].filter(flt||(()=>true));if(!L.length)return;if(L.length<=n&&k!=='free'){for(const c of L.slice())this.give(p,k,c,from);return}p.ask={k,n,from,ok:L.map(c=>c.u)};this.e('ask',{i:p.i,k,n})}
 give(p,k,c,from){const L=p[from];const ix=L.indexOf(c);if(ix<0)return;if(k==='upr'){c.up=1;this.e('upd',{i:p.i});return}if(k==='free'){(p.free=p.free||[]).push(c.u);return}if(k==='cp'){this.addCard(p,c.id,1,'h');const h=p.hand[p.hand.length-1];if(h.id===c.id)h.up=c.up;return}L.splice(ix,1);if(k==='x'||k==='xr'){p.xn=(p.xn||0)+1;this.exh(p,c)}else if(k==='dis'){p.disc.push(c);this.e('disc',{i:p.i,u:c.u});if(p.st.pDisB)this.block(p,p.st.pDisB,1)}else if(k==='back'){if(p.hand.length<HANDMAX){p.hand.push(c);this.e('draw',{i:p.i,u:c.u,b:1})}else p.disc.push(c)}else if(k==='top')p.draw.push(c)}
 a_pick(q,us){const F=this.F;if(this.S.ph!=='fight'||!F)return false;const p=F.pl[q.i],A=p.ask;if(!A||!Array.isArray(us))return false;us=[...new Set(us)];const need=Math.min(A.n,A.ok.length);if(us.length!==need||us.some(u=>!A.ok.includes(u)))return false;p.ask=null;for(const u of us){const c=p[A.from].find(x=>x.u===u);if(c)this.give(p,A.k,c,A.from)}this.e('picked',{i:q.i});if(p.lim)this.run(p);this.over()}
 done(p){const {c,X}=p.lim,d=C[c.id];p.lim=null;const q=this.q(p);if(d.po)return;if(d.t==='p'){p.pw.push(c.id);this.e('gonep',{i:p.i,u:c.u})}else if(hs(c,'ex')||c.xx)this.exh(p,c);else{p.disc.push(c);this.e('todisc',{i:p.i,u:c.u})}
  if(q.down||this.S.ph!=='fight')return;if(d.vial){p.vial++;if(p.st.pVialA)this.foes().forEach(e=>this.hurt(e,p.st.pVialA,p,{th:1}))}
  if(d.t==='a'){if(q.ch==='igusa')this.st(p,'heat',1,p);this.trig('atk',q,p,{c})}else if(d.t==='s')this.trig('skl',q,p,{c});else if(d.t==='p')this.trig('pwr',q,p,{c});this.trig('card',q,p,{c});
  if(p.st.pCardB)this.block(p,p.st.pCardB,1);if(p.st.pCardA){const f=this.foes();if(f.length)this.hurt(this.pick('f',f),p.st.pCardA,p,{th:1})}
  if(q.ch==='shikimi'&&d.t==='s'&&!d.vial){p.mix=(p.mix||0)+1;if(p.mix>=3){p.mix=0;this.vial(p,1)}this.e('mix',{i:p.i,n:p.mix})}
  if(q.ch==='tobari'&&p.cnt%3===0){this.e('ren',{i:p.i,n:p.cnt});this.draw(p,1);this.trig('ren',q,p);if(p.st.pRenE)this.energy(p,p.st.pRenE)}
  this.over()}
 a_kube(q,u){const F=this.F;if(this.S.ph!=='fight'||F.side!=='p'||q.down)return false;const p=F.pl[q.i];if(p.end||p.ask||p.kub>=(1+(p.st.pKube||0))||q.emb<1)return false;const ix=p.hand.findIndex(c=>c.u===u);if(ix<0)return false;const c=p.hand.splice(ix,1)[0];p.kub++;p.nk++;q.st.kube++;q.emb--;this.e('kube',{i:q.i,u,id:c.id});this.energy(p,1);const bad=C[c.id].r===9;if(bad)this.draw(p,1);this.exh(p,c);this.trig('kube',q,p,{c});this.over()}
 a_aid(q,j){const F=this.F;if(this.S.ph!=='fight'||F.side!=='p'||q.down)return false;const p=F.pl[q.i],o=this.S.ps[j];const sk=q.rl.some(r=>r.id==='sakazuki');if(p.end||p.ask||!o||!o.down||o.gone||p.e<1||(!sk&&q.emb<1))return false;p.e--;if(!sk)q.emb--;this.up(o,sk?.55:.3);this.e('aid',{i:q.i,j})}
 up(o,r){o.down=0;o.hp=Math.max(1,Math.ceil(o.mhp*r));const p=this.F.pl[o.i];p.st={};if(CH[o.ch].st0)Object.assign(p.st,CH[o.ch].st0);p.end=1;p.block=0;this.e('heal',{t:'p'+o.i,n:o.hp})}
 a_pot(q,s,ti,ai){const S=this.S,x=q.po[s];if(!x)return false;const d=PO[x];if(S.ph!=='fight'){if(!d.any||['over','win'].includes(S.ph))return false;q.po.splice(s,1);this.e('pot',{i:q.i,id:x});for(const o of d.fx){if(o[0]==='hp')this.heal(q,q.mhp*o[1]/100);if(o[0]==='emb')this.ember(q,o[1]);if(o[0]==='mhp')this.maxhp(q,o[1])}this.trig('pot',q,null);return}
  const F=S.F,p=F.pl[q.i];if(F.side!=='p'||q.down||p.end||p.ask)return false;let t=null;if(d.tg==='e'){t=F.es.find(e=>e.i===ti&&e.hp>0);if(!t)return false}q.po.splice(s,1);this.e('pot',{i:q.i,id:x,t:t?t.i:null});p.lim={c:{u:0,id:'_po',up:0},t:t?t.i:null,a:null,X:0,ops:J(d.fx)};this.run(p);if(S.ph==='fight')this.trig('pot',q,p);this.over()}
 a_toss(q,s){if(!q.po[s])return false;q.po.splice(s,1)}
 a_end(q){const F=this.F;if(this.S.ph!=='fight'||F.side!=='p'||q.down)return false;const p=F.pl[q.i];if(p.ask||p.end)return false;p.end=1;this.e('end',{i:q.i});this.tryEnd()}
 a_unend(q){const F=this.F;if(this.S.ph!=='fight'||F.side!=='p'||q.down)return false;const p=F.pl[q.i];if(!p.end)return false;p.end=0;this.e('unend',{i:q.i})}
 tryEnd(){const F=this.F;if(this.S.ph!=='fight'||F.side!=='p')return;if(this.live().every(p=>p.end))this.enemy()}
 enemy(){const S=this.S,F=S.F;F.side='e';
  for(const p of this.live()){const q=this.q(p);this.trig('te',q,p);
   for(const c of p.hand.slice()){const d=C[c.id];if(d.end){this.hurt(p,d.end[1],null,{});if(q.down)break}}if(q.down)continue;
   if(p.st.regen){this.heal(q,p.st.regen);p.st.regen--;if(!p.st.regen)delete p.st.regen}if(p.st.plate)this.block(p,p.st.plate,1);if(p.st.rit)this.st(p,'str',p.st.rit);if(p.st.strT){p.st.str=(p.st.str||0)-p.st.strT;if(!p.st.str)delete p.st.str;delete p.st.strT}
   if(p.st.heat&&!p.st.pKeep){const h=Math.floor(p.st.heat/2);if(h)p.st.heat=h;else delete p.st.heat;this.e('st',{t:tr(p),s:'heat',n:0,v:h})}delete p.st.nodraw;delete p.st.slow;
   const keep=[];for(const c of p.hand){const d=C[c.id];if(hs(c,'eth')){this.exh(p,c)}else if(has(d,c.up,'ret')||p.st.pRet)keep.push(c);else p.disc.push(c)}p.hand=keep;this.e('dhand',{i:p.i})}
  if(this.over())return;
  this.e('eturn',{});
  for(const e of F.es.slice()){if(e.hp<=0||S.ph!=='fight')continue;e.block=0;if(e.st.poi){const x=e.st.poi;e.st.poi--;if(!e.st.poi)delete e.st.poi;this.lose(e,x,{poi:1});if(e.hp<=0)continue}
   this.emove(e);if(S.ph!=='fight')return}
  for(const e of this.foes()){if(e.st.regen){const h=Math.min(e.st.regen,e.mhp-e.hp);if(h>0){e.hp+=h;this.e('heal',{t:tr(e),n:h})}}if(e.st.plate)this.block(e,e.st.plate,1);if(e.st.rit&&!e.rn)this.st(e,'str',e.st.rit);e.rn=0;if(e.st.strDn){this.st(e,'str',e.st.strDn,e);delete e.st.strDn}
   for(const k of TIMED)if(e.st[k]){e.st[k]--;if(!e.st[k])delete e.st[k]}}
  for(const p of this.live())for(const k of TIMED)if(p.st[k]){if(p.nw&&p.nw[k])continue;p.st[k]--;if(!p.st[k])delete p.st[k]}for(const p of F.pl)p.nw=null;
  delete F.taunt;if(this.over())return;for(const e of this.foes())this.plan(e);this.turn()}
 emove(e){const d=E[e.id],k=e.mv,m=d.mv[k];if(!m)return;const F=this.F;this.e('emv',{i:e.i,m:k});
  if(m.zz){if(e.st.intan){e.st.intan--;if(!e.st.intan){delete e.st.intan;e.nx=d.wake}}return}
  if(m.a){const n=this.dmg(e,k);for(let j=0;j<n[1];j++){if(e.hp<=0)break;this.e('eswing',{i:e.i,n:j});const L=F.taunt!=null&&!this.S.ps[F.taunt].down?this.live().flatMap(p=>[F.pl[F.taunt]]):this.live();let h=0;for(const p of L){h+=this.strike(e,p,n[0])||0;if(this.S.ph!=='fight')return}if(m.drain&&h>0&&e.hp>0){e.hp=Math.min(e.mhp,e.hp+h);this.e('heal',{t:tr(e),n:h})}}}
  if(e.hp<=0)return;if(m.grow)e.gw=(e.gw||0)+1;
  if(m.b)(m.all?this.foes():[e]).forEach(x=>this.block(x,m.b,1));for(const [s,n] of m.m||[])(m.all?this.foes():[e]).forEach(x=>{if(s==='rit')x.rn=1;if(s!=='charge')this.st(x,s,n,x)});
  for(const [s,n] of m.s||[])for(const p of this.live())this.st(p,s,n,e);if(m.add)for(const p of this.live())this.addCard(p,m.add[0],m.add[1],m.add[2]||'c');
  if(m.h){const w=this.foes().sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];const h=Math.min(w.mhp-w.hp,m.h);if(h>0){w.hp+=h;this.e('heal',{t:tr(w),n:h})}}
  if(m.steal)for(const p of this.live()){const q=this.q(p),g=Math.min(q.gold,m.steal);if(g){this.gold(q,-g);e.st_g=(e.st_g||0)+g}}
  if(m.burn)for(const p of this.live())this.ember(this.q(p),-m.burn);
  if(m.run){e.hp=0;e.ran=1;this.e('flee',{i:e.i})}
  if(k==='split'){const h=e.hp;e.hp=0;this.e('die',{i:e.i,sp:1});for(const id of d.split){const x=this.spawn(id);x.hp=x.mhp=Math.max(1,h)}}else if(m.sum)for(const id of m.sum)if(this.foes().length<(d.max||4))this.spawn(id);
  if(d.form&&!e.fm&&k===d.form.arm||(d.form&&e.cg==null))e.cg=Math.round((d.form.need+(e.ph||0)*d.form.plus)*HPX[Math.max(1,this.S.ps.filter(q=>!q.gone).length)]);
  if(e.fm){const L=d.form.mv.slice(5).split(',');if(e.lp>=L.length){e.fm=0;e.lp=0;e.cg=null;delete e.st.thorn;this.e('form',{i:e.i,on:0})}}}
 dmg(e,k){const m=E[e.id].mv[k];if(!m||!m.a)return null;let [n,x]=m.a;const d=E[e.id];const kk=d.k||0;if(this.S.asc>=[8,8,10][kk])n=Math.round(n*1.12);if(this.S.asc<0)n=Math.max(1,Math.round(n*.65));if(m.grow)n+=m.grow*(e.gw||0);return [n,x||1]}
 intent(e,p){const m=E[e.id].mv[e.mv];if(!m)return {};const o={k:[]};if(m.a){const [n,x]=this.dmg(e,e.mv);o.d=this.calc(e,p,n);o.x=x;o.k.push('atk')}if(m.zz)o.k.push('zz');if(m.b)o.k.push('blk');if(m.m)o.k.push('buf');if(m.s||m.add||m.burn||m.steal)o.k.push('deb');if(m.sum||m.split)o.k.push('sum');if(m.h)o.k.push('heal');if(m.run)o.k.push('run');o.tx=m.tx;return o}
 over(mid){const S=this.S;if(S.ph!=='fight')return true;if(this.foes().length)return false;if(mid)return true;const F=S.F;if(F.fin)return true;if(F.pl.some(p=>p.lim&&p.ask)){for(const p of F.pl){p.ask=null}}F.fin=1;
  for(const q of S.ps)if(q.down&&!q.gone){q.down=0;q.hp=Math.max(1,Math.ceil(q.mhp*.15));this.e('heal',{t:'p'+q.i,n:q.hp})}
  for(const p of F.pl)if(!p.out)this.trig('fe',this.q(p),p);this.reward(F.kind);this.e('won',{kind:F.kind});return true}
 // ---- ごほうび ----
 pool(ch,r,q){const lk=q&&q.lk||this.S.lk||[];return Object.values(C).filter(c=>c.ch===ch&&c.r===r&&!lk.includes(c.id)&&(!c.co||this.n()>1)).map(c=>c.id)}
 cards(q,n,kind){const out=[];for(let t=0;out.length<n&&t<60;t++){let r;if(kind==='b')r=3;else{const x=this.rnd('c')*100,ra=(kind==='e'?10:3)+q.rare;r=x<ra?3:x<ra+(kind==='e'?40:37)?2:1;if(r===3)q.rare=-3;else if(r===1)q.rare=Math.min(35,q.rare+1)}const L=this.pool(q.ch,r,q).filter(id=>!out.some(o=>o.id===id));if(!L.length)continue;const id=this.pick('c',L);out.push({id,up:r<3&&this.rnd('c')<[0,.2,.4][this.S.act]?1:0})}return out}
 relic(q,r){const S=this.S;for(let t=0;t<60;t++){const x=r||(()=>{const y=this.rnd('c');return y<.5?1:y<.83?2:3})();const L=Object.keys(R).filter(id=>R[id].r===x&&(!R[id].ch||R[id].ch===q.ch)&&!q.rl.some(o=>o.id===id)&&!(q.sn||[]).includes(id)&&!(q.lk||[]).includes(id)&&(!R[id].co||this.n()>1));if(L.length){const id=this.pick('c',L);(q.sn=q.sn||[]).push(id);return id}if(r)return null}return 'mame'}
 potion(){const y=this.rnd('c'),r=y<.65?1:y<.9?2:3;return this.pick('c',Object.keys(PO).filter(k=>PO[k].r===r&&(!PO[k].co||this.n()>1)))}
 addRelic(q,id){if(!id)return;const r={id,n:0};q.rl.push(r);this.e('getr',{i:q.i,id});const f=R[id].on&&R[id].on.get;if(f)f(this,null,q,{},r)}
 addDeck(q,id,up){q.deck.push({u:this.S.uid++,id,up:up||0});this.e('getc',{i:q.i,id});this.trig('getc',q)}
 reward(kind){const S=this.S;S.ph='reward';S.rw={};const ran=S.F.es.every(e=>e.ran);for(const q of S.ps){if(q.gone)continue;const g=kind==='b'?this.ri('c',90,105):kind==='e'?this.ri('c',26,36):this.ri('c',11,20);let stolen=0;const w={g:ran||q.rl.some(r=>r.id==='hyakki')?0:Math.round(g*(S.asc>=3?.8:1)*(q.rl.some(r=>r.id==='kozuchi')?2:1)),c:[this.cards(q,3+(q.rl.some(r=>r.id==='kashi')?1:0)-(q.rl.some(r=>r.id==='ou')?1:0),kind)]};if(kind==='e')w.r=[this.relic(q)];if(kind==='b'&&S.act<ENC.length-1){w.br=[];for(let i=0;i<3;i++){const x=this.relic(q,4);if(x)w.br.push(x)}if(!w.br.length)w.br=null}q.pc=(q.pc==null?40:q.pc);if(this.rnd('c')*100<q.pc){w.p=this.potion();q.pc-=10}else q.pc+=10;S.rw[q.i]=w;this.ember(q,kind==='m'?1:2)}
  for(const q of S.ps){const w=S.rw[q.i];if(w&&w.g){this.gold(q,w.g)}}}
 a_rw(q,k,n){const S=this.S,w=S.rw&&S.rw[q.i];if(S.ph!=='reward'||!w||q.rdy)return false;
  if(k==='c'){const L=w.c[0];if(!L)return false;if(n===-1){w.c.shift();return}if(!L[n])return false;this.addDeck(q,L[n].id,L[n].up);w.c.shift();return}
  if(k==='r'){if(!w.r||!w.r.length)return false;const id=w.r.shift();if(id)this.addRelic(q,id);return}
  if(k==='br'){if(!w.br||!w.br[n])return false;const id=w.br[n];w.br=null;this.addRelic(q,id);return}
  if(k==='p'){if(!w.p||q.po.length>=q.pm)return false;q.po.push(w.p);w.p=null;return}
  if(k==='ok'){this.ready(q);return}return false}
 // ---- 宝箱・休憩・店 ----
 a_chest(q,k){const S=this.S,c=S.ct&&S.ct[q.i];if(S.ph!=='chest'||!c)return false;if(k==='open'){if(c.op)return false;c.op=1;this.gold(q,c.g);this.addRelic(q,c.r);return}if(k==='ok'){this.ready(q);return}return false}
 a_rest(q,k,x,b){const S=this.S;if(S.ph!=='rest')return false;if(k==='ok'){if(!S.rs[q.i]&&!q.rl.every(()=>false)&&0)return false;this.ready(q);return}if(S.rs[q.i])return false;
  if(k==='heal'){if(q.rl.some(r=>r.id==='juuji'))return false;this.heal(q,q.mhp*.3)}
  else if(k==='up'){const c=q.deck.find(c=>c.u===x);if(!c||c.up||C[c.id].r===9)return false;c.up=1;this.e('upg',{i:q.i,id:c.id})}
  else if(k==='br'){const c=q.deck.find(c=>c.u===x);if(!c||!S.bo||!(S.bo[q.i]||[]).includes(b)||!brOk(b,c))return false;c.br=b;this.e('brand',{i:q.i,id:c.id,b})}
  else if(k==='fire'){if(q.emb>=this.embmax(q))return false;this.ember(q,3)}
  else if(k==='care'){const o=S.ps[x];if(!o||o===q||o.gone)return false;this.heal(o,o.mhp*.25);this.heal(q,q.mhp*.1);this.e('care',{i:q.i,j:x})}
  else return false;S.rs[q.i]=k}
 shop(){const S=this.S;S.ph='shop';S.sh={};for(const q of S.ps){const k=S.asc>=8?1.15:1,pr=(b)=>Math.round(b*k*(.9+this.rnd('c')*.2));const L=[];const got=[];const cd=(ch,r)=>{const p=this.pool(ch,r,q).filter(id=>!got.includes(id));if(!p.length)return;const id=this.pick('c',p);got.push(id);L.push({k:'c',id,g:pr([0,50,75,150][r])})};
   for(let i=0;i<5;i++){const x=this.rnd('c');cd(q.ch,x<.09?3:x<.46?2:1)}cd('mu',2);cd('mu',3);if(L.length){const s=this.ri('c',0,Math.min(4,L.length-1));L[s].g=Math.round(L[s].g/2);L[s].sale=1}
   for(let i=0;i<3;i++){const id=i===2?this.relic(q,5)||this.relic(q):this.relic(q);L.push({k:'r',id,g:pr([0,150,230,290,300,160][R[id].r]||150)})}
   for(let i=0;i<3;i++){const id=this.potion();L.push({k:'p',id,g:pr([0,50,75,100][PO[id].r])})}S.sh[q.i]={L,rm:75+25*q.rm,rmd:0};if(q.rl.some(r=>r.id==='tegata'))this.resale(q)}}
 a_buy(q,n){const S=this.S,w=S.sh&&S.sh[q.i];if(S.ph!=='shop'||!w)return false;const x=w.L[n];if(!x||x.sold||q.gold<x.g)return false;if(x.k==='p'&&q.po.length>=q.pm)return false;x.sold=1;this.gold(q,-x.g);this.e('buy',{i:q.i});if(x.k==='c')this.addDeck(q,x.id,0);else if(x.k==='r')this.addRelic(q,x.id);else q.po.push(x.id)}
 a_rm(q,u){const S=this.S,w=S.sh&&S.sh[q.i];if(S.ph!=='shop'||!w||w.rmd||q.gold<w.rm)return false;const ix=q.deck.findIndex(c=>c.u===u);if(ix<0)return false;this.gold(q,-w.rm);w.rmd=1;q.rm++;const c=q.deck.splice(ix,1)[0];this.e('rmc',{i:q.i,id:c.id})}
 a_ok(q){if(this.S.ph!=='shop')return false;this.ready(q)}
 // ---- デッキからえらぶ（出来事・遺物） ----
 ask(q,k,n){q.ask.push({k,n})}
 askL(q){const a=q.ask[0];if(!a)return[];return q.deck.filter(c=>a.k==='up'?!c.up&&C[c.id].r!==9:a.k==='rm'||a.k==='tf'?!C[c.id].stay:true)}
 a_ans(q,us){const a=q.ask[0];if(!a||!Array.isArray(us))return false;us=[...new Set(us)];const L=this.askL(q);if(us.length>a.n||us.some(u=>!L.some(c=>c.u===u)))return false;if(a.must&&us.length<Math.min(a.n,L.length))return false;q.ask.shift();for(const u of us){const ix=q.deck.findIndex(c=>c.u===u),c=q.deck[ix];if(a.k==='up'){c.up=1;this.e('upg',{i:q.i,id:c.id})}else if(a.k==='rm'){q.deck.splice(ix,1);this.e('rmc',{i:q.i,id:c.id})}else if(a.k==='tf'){q.deck.splice(ix,1);this.e('rmc',{i:q.i,id:c.id});const r=[1,2,3][Math.min(2,Math.max(0,(C[c.id].r||1)-1))]||1;const L2=[1,2,3].flatMap(r=>this.pool(q.ch,r,q)).filter(x=>x!==c.id);this.addDeck(q,this.pick('c',L2),0)}else if(a.k==='dup'){this.addDeck(q,c.id,c.up)}}}
 // ---- 出来事 ----
 event(){const S=this.S;const L=Object.keys(EV).filter(k=>!S.seen.includes(k)&&(EV[k].act==null||EV[k].act.includes(S.act))&&(!EV[k].if||EV[k].if(S)));if(!L.length)S.seen=[];const k=this.pick('m',L.length?L:Object.keys(EV).filter(k=>EV[k].act==null));S.seen.push(k);S.ph='event';S.eq={id:k,d:{}};for(const q of S.ps)S.eq.d[q.i]={s:0,o:null,r:this.ri('c',0,9999)}}
 evOpts(q){const S=this.S,d=S.eq.d[q.i];return EV[S.eq.id].op.map(o=>({n:typeof o.n==='function'?o.n(q,S):o.n,tx:typeof o.tx==='function'?o.tx(q,S):o.tx,ok:!o.if||!!o.if(q,S)}))}
 a_ev(q,n){const S=this.S;if(S.ph!=='event')return false;const d=S.eq.d[q.i];if(d.o!=null)return false;const o=EV[S.eq.id].op[n];if(!o||(o.if&&!o.if(q,S)))return false;d.t=o.go(this,q)||o.af||'';if(d.t[0]==='↻')d.t=d.t.slice(1);else d.o=n;this.e('evd',{i:q.i,n});if(q.hp<=0){q.hp=1}}
 a_evok(q){const S=this.S;if(S.ph!=='event'||S.eq.d[q.i].o==null)return false;this.ready(q)}
 hpl(q,n){q.hp=Math.max(1,q.hp-n);this.e('lose',{t:'p'+q.i,n})}
 a_emote(q,n){this.e('emote',{i:q.i,n:n|0})}
 // もどった人・空いた席に ついた人（部屋主だけが送る）
 a_back(q,name){if(!q.gone)return false;const S=this.S;q.gone=0;if(typeof name==='string'&&name)q.name=name.replace(/[<>&"'`]/g,'').slice(0,10);q.ask=[];if(q.hp<=0)q.hp=1;q.down=0;if(S.ph==='fight'){const p=S.F.pl[q.i];p.out=0;p.ask=null;p.st={};p.block=0;p.end=0;p.disc.push(...p.hand.splice(0));this.e('back',{i:q.i});if(S.F.side==='p'){p.e=q.en||3;p.cnt=p.na=p.kub=0;p.free=[];this.draw(p,5)}}else if(S.ph==='map')delete S.vote[q.i];else q.rdy=1}
 // 抜けた人・もどった人（部屋主だけが送る）
 a_gone(q){if(q.gone)return false;q.gone=1;const S=this.S;q.ask=[];if(S.ph==='fight'){const p=S.F.pl[q.i];p.ask=null;p.lim=null;p.out=1;p.end=1;this.e('fall',{i:q.i});if(!this.live().length){S.ph='over';this.e('over')}else{const k=this.live().length;this.tryEnd()}}else if(S.ph==='map'){delete S.vote[q.i];if(S.ps.some(p=>!p.gone))this.voted()}else if(S.ps.some(p=>!p.gone)&&S.ps.every(p=>p.rdy||p.gone)){for(const p of S.ps)p.rdy=0;this.back()}}
}
const tr=t=>t.E?'e'+t.i:'p'+t.i;
function S_add(r,s){r[s]=(r[s]+0x6D2B79F5)>>>0;return r[s]}
C._po={id:'_po',ch:'x',n:'',r:9,t:'s',c:0,tg:'e',fx:[],po:1,hide:1};
