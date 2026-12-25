// 射撃場：試し撃ち（紙の的に 穴が 残る）と 早撃ち（20人を 何秒で）。画面を 知らない（ルールだけ）
import {cl,mix} from './phys.js';
// 立つ所：撃つ台の 5つの しきりに 1人ずつ（6人目は まん中の うしろ）
const SLOT=[[0,0],[1.9,0],[-1.9,0],[3.8,0],[-3.8,0],[0,-1.1]];
export const BW=.56,BH=1.15,BY=.62; // 的の はば・高さ・下のふちの 高さ
export const QN=20;
// 早撃ち競争：的が 1つずつ 出る。1人 1つの的に 1回だけ 点（体1・頭3、いちばん 早い人に +1、さいごの RL つは 2倍）。
// 早さは「自分の画面に 出てから」で くらべるので、回線の おそい人も 損を しない
export const RN=12,RL=3;const RG=.35;
// 的の 絵と 当たり方は 同じ形：頭は 本物の敵の 当たりと 同じ大きさ
export const part=(u,v)=>(u/.13)**2+((v-.97)/.155)**2<1?'h':Math.abs(u)<.225-(v>.70?((v-.70)/.12)**2*.12:0)&&v>.10&&v<.84?'b':'';
// いちばん 長く まっすぐ 見通せる 平らな所（場所ごとに 1回だけ さがす）。見通しは 本当に 弾が 通るかで 調べる
// 目から そこまで、見えて しかも 弾が 通るか（手すりや 金網は 見えても 弾が 止まる）
const open_=(G,o,p)=>{const d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]],l=Math.hypot(...d);if(!G.ph.los(o,p))return 0;const h=G.nd.ray(o,d.map(v=>v/l),l);return !h||h.d>l-.05};
const LB=[[7,-1.5],[14,-.6],[22,.55],[30,1.6]];
export function findLane(G){const C=G.C||G;if(C.lane_)return C.lane_;if(C.lane){const l=C.lane;return C.lane_={x:l.x,y:0,z:l.z,d:[1,0],s:[0,1],L:l.L,b:l.b}}const ph=G.ph;let b=null;const D=[31,23,15];
 const cl_=(o,p)=>open_(G,o,p);const flat=(x,z,y)=>Math.abs(ph.ground(x,z,y+.6,.2,.4)-y)<.08;
 // 点：長さ × 戦場の まん中を 通る × 立つ所の まわりが 開けている（はしの 路地を えらばない）
 for(let i=0;i<G.all.length;i+=2){const n=G.all[i];if(Math.min(...[[1,0],[-1,0],[0,1],[0,-1]].map(q=>ph.ray(n.x,n.y+1.3,n.z,n.x+q[0]*3,n.y+1.3,n.z+q[1]*3)))<.45)continue;for(let a=0;a<16;a++){const d=[Math.sin(a*Math.PI/8),Math.cos(a*Math.PI/8)];for(const L of D){const mx=n.x+d[0]*L*.55,mz=n.z+d[1]*L*.55,sc=L*2-Math.abs(mx)*.7-Math.abs(mz)*1.6-(ph.ray(n.x,n.y+2,n.z,n.x+.01,n.y+9,n.z)<1?14:0);if(b&&sc<=b.sc)continue;if(!ph.los([n.x,n.y+1.6,n.z],[n.x+d[0]*L,n.y+1.2,n.z+d[1]*L]))continue;let hit=0;for(const g of[1,-1]){const s=[d[1]*g,-d[0]*g];let ok=1;for(let q=0;q<=6&&ok;q+=1.5)if(!flat(n.x+d[0]*q,n.z+d[1]*q,n.y))ok=0;if(ok)ok=LB.every(([d2,o])=>{if(d2>L)return 1;const x=n.x+d[0]*d2+s[0]*o,z=n.z+d[1]*d2+s[1]*o;if(!flat(x,z,n.y)||!flat(x+d[0]*.3,z+d[1]*.3,n.y))return 0;return [[0,.5],[0,.97],[0,.15],[.24,.5],[-.24,.5],[.25,1.1],[-.25,1.1]].every(([u,v])=>[1.64,1.15].every(e=>cl_([n.x,n.y+e,n.z],[x+s[0]*u,n.y+BY+v,z+s[1]*u])))});if(ok){b={x:n.x,y:n.y,z:n.z,d,s,L,sc};hit=1;break}}if(hit)break}}}
 return C.lane_=b||{x:G.all[0].x,y:G.all[0].y,z:G.all[0].z,d:[0,-1],s:[-1,0],L:8}}
export class Lane{
 constructor(G){this.G=G;this.kind='lane';this.done={};this.ver=0;this.B=[];this.last=null;this.sh=this.on=0;this.ai=0;this.mv=0;this.tm=0}
 did(){}
 // 出る場所（オンラインは 番号ごとに 別の しきり）
 spot(m){const l=findLane(this.G),L=this.G.men.filter(q=>!q.gone),q=SLOT[this.G.net?Math.max(0,L.indexOf(m))%6:0];let s=q;if(this.G.net){const fr=SLOT.find(q=>!L.some(o=>o!==m&&o.alive&&Math.hypot(o.x-l.x-l.s[0]*q[0]-l.d[0]*q[1],o.z-l.z-l.s[1]*q[0]-l.d[1]*q[1])<1));if(fr)s=fr}return [l.x+l.s[0]*s[0]+l.d[0]*s[1],l.y,l.z+l.s[1]*s[0]+l.d[1]*s[1],Math.atan2(-l.d[0],-l.d[1])]}
 place(me){const l=findLane(this.G);if(!this.G.net)me.reset(this.spot(me));this.B=(l.b||LB.filter(q=>q[0]<=l.L)).map(([d,o],i)=>({i,d,up:1,kn:0,x:l.x+l.d[0]*d+l.s[0]*o,y:l.y,z:l.z+l.d[1]*d+l.s[1]*o,n:[-l.d[0],-l.d[1]],t:[-l.d[1],l.d[0]],H:[],M:[]}));for(const b of this.B){b.x0=b.x;b.z0=b.z}return []}
 // 弾の線と 的の 面
 ray(o,d,mx){let r=null;for(const b of this.B){if(b.up<.75)continue;const k=d[0]*b.n[0]+d[2]*b.n[1];if(k>-.05)continue;const t=((b.x-o[0])*b.n[0]+(b.z-o[2])*b.n[1])/k;if(t<=0||t>=(r?r.d:mx))continue;const X=o[0]+d[0]*t-b.x,Z=o[2]+d[2]*t-b.z,u=X*b.t[0]+Z*b.t[1],v=o[1]+d[1]*t-b.y-BY;if(Math.abs(u)<BW/2&&v>0&&v<BH)r={d:t,b,u,v}}return r}
 // だれの 弾でも：穴と 命中率（rs＝撃った・当たった・頭）
 tally(m,hits,far){const r=m.rs||(m.rs=[0,0,0]);r[0]++;let a=0,k=0;for(const h of hits){const b=h.w&&h.w.bd;if(!b)continue;const p=part(h.w.u,h.w.v);if(p)a=1;if(p==='h')k=1;if(far){if(b.H.length>=60)b.H=[];b.H.push([h.w.u,h.w.v]);b.kn=1}}r[1]+=a;r[2]+=k;this.ver++}
 fired(m,W,hits){for(const h of hits)if(h.w&&h.w.bd){h.w.u=Math.round(h.w.u*1e3)/1e3;h.w.v=Math.round(h.w.v*1e3)/1e3}/* 通信で 送る 細かさに そろえる（ふちの 1発が 人によって 当たり・外れに 分かれていた） */this.sh++;this.tally(m,hits);if(this.R)this.rhit(m,hits,this.R.t+(this.R.q==='down'?this.R.d0||0:0));let q=null,dm=0,hd=0;for(const h of hits){const b=h.w&&h.w.bd;if(!b)continue;const p=h.w.part=part(h.w.u,h.w.v),F=W.fall;const k=mix(1,F[2],cl((h.d-F[0])/(F[1]-F[0])));if(b.H.length>=60)b.H=[];b.H.push([h.w.u,h.w.v]);b.M.push([h.w.u,h.w.v]);if(b.M.length>30)b.M.shift();b.kn=1;if(!q||b===q.b)q={b,d:h.d,k,p:q&&q.p==='h'?'h':p||q&&q.p||''};if(p){dm+=W.dmg*k*(p==='h'?W.head:1);if(p==='h')hd=1}}this.ver++;if(!q)return;if(dm)this.on++;const n1=Math.ceil(100/(W.dmg*q.k*W.pel)-1e-6),nh=Math.ceil(100/(W.dmg*q.k*W.head*W.pel)-1e-6);this.last={b:q.b,d:q.d,dm:Math.min(999,dm),p:hd?'h':q.p,n:n1,nh,ms:Math.round((n1-1)*60000/W.rpm),w:m.w,g:this.group(q.b,W.pel>1?W.pel:10),pel:W.pel}}
 // まとまり：最後の n発の いちばん はなれた 2つの 間（cm）
 group(b,n){const L=b.M.slice(-n);let g=0;for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)g=Math.max(g,Math.hypot(L[i][0]-L[j][0],L[i][1]-L[j][1]));return {n:L.length,cm:g*100}}
 // 紙を 新しくして、的の 動きを かえる：0 止まる／1 左右に 動く／2 出たり 消えたり
 get busy(){return !!(this.R&&this.R.q!=='end')}
 sk(m){if(this.busy)return;const n=(this.mv+1)%3;if(this.G.cl)this.G.net.send('H',['q',n]);else this.set(n,m)}
 set(n,m){if(this.busy)return;this.put(n);this.G.ev('lnew',{mv:n,m})}
 put(n){this.mv=n;if(n!==3)this.R=null;this.tm=0;for(const b of this.B){b.H=[];b.M=[]}this.last=null;this.sh=this.on=0;for(const m of this.G.men)m.rs=[0,0,0];this.ver++}
 li(m){const A=['','su','ex','he'].filter(a=>!(m.w==='sm'&&a==='su'));const c=m.att[m.w]||'';m.att={...m.att,[m.w]:A[(A.indexOf(c)+1)%A.length]};const W=this.G.wp(m);m.am[m.w].m=Math.min(W.mag,m.am[m.w].m);if(!m.rl)m.am[m.w].m=W.mag;this.ver++;if(this.G.cl)this.G.net.send('H',['a',m.w,m.att[m.w]]);this.G.ev('latt',{m,w:m.w,a:m.att[m.w]})}
 // 競争：始める（だれでも）→ rset が 全員の 端末で 同じ 場面に する
 rgo(m){if(this.busy)return 0;if(this.G.cl)this.G.net.send('H',['q',3]);else{this.bag=[];this.say({q:'cnt',n:0,b:-1,d:3,S:{},m})}return 1}
 say(e){this.rset(e);this.G.ev('race',e)}
 rset(e){const o=this.R;if(e.q==='cnt'){this.put(3);this.R={S:{}}}const R=this.R;if(!R)return;if(e.q==='down')R.d0=Math.min(R.t,R.d);Object.assign(R,{q:e.q,n:e.n,b:e.b,d:e.d,t:0});if(e.q==='up')R.got={};if(e.S)R.S=e.S;if(e.L)R.L=e.L;R.lc=9;this.ver++}
 // 当たった：いちばん よい所の 点。pt＝的に 出てからの 秒
 rhit(m,hits,pt){const R=this.R;if(!R||(R.q!=='up'&&R.q!=='down')||R.got[m.nid||0])return;let p=0;for(const h of hits){const b=h.w&&h.w.bd;if(!b||b.i!==R.b)continue;const q=part(h.w.u,h.w.v);p=Math.max(p,q==='h'?3:q==='b'?1:0)}if(!p)return;const T=R.q==='up'?R.t:R.d0+R.t;const g=R.got[m.nid||0]={p,t:Math.max(.05,Math.min(T,Math.max(T-.6,typeof pt==='number'&&isFinite(pt)?pt:T)))};this.ver++;if(m===this.G.me)this.G.ev('rmy',{p:p*(R.n>RN-RL?2:1),t:g.t})}
 race(dt){const R=this.R,G=this.G;if(!R)return;R.t+=dt;if(R.q==='cnt'){const c=Math.ceil(R.d-R.t);if(c!==R.lc&&c>0){R.lc=c;G.ev('count',{c})}}if(G.cl)return;
  if(R.q==='up'){const L=G.men.filter(m=>!m.gone&&m.alive);if(R.t>=R.d||L.every(m=>R.got[m.nid||0]))this.say({q:'down',n:R.n,b:R.b,d:RG})}
  else if(R.t<R.d)return;
  else if(R.q==='down'){const x=R.n>RN-RL?2:1,ids=Object.keys(R.got).sort((a,b)=>R.got[a].t-R.got[b].t),S={...R.S},L=ids.map((i,j)=>{const v=(R.got[i].p+(j?0:1))*x;S[i]=(S[i]||0)+v;return [+i,v,Math.round(R.got[i].t*100)/100,j?0:1]});this.say({q:'res',n:R.n,b:-1,d:R.n===RN-RL?1.9:.8+Math.random()*.9,L,S})}
  else if(R.q==='end')this.set(0);
  else if(R.n>=RN)this.say({q:'end',n:R.n,b:-1,d:9,S:R.S});
  else{if(!this.bag.length)this.bag=this.B.map(b=>b.i).sort(()=>Math.random()-.5);let b=this.bag.pop();if(b===R.lb&&this.bag.length){this.bag.unshift(b);b=this.bag.pop()}R.lb=b;this.say({q:'up',n:R.n+1,b,d:2.3+this.B[b].d*.02})}}
 step(dt=1/60){fill(this.G);this.tm+=dt;this.race(dt);const RC=this.R;for(const b of this.B){b.kn=Math.max(0,b.kn-dt*5);const o=this.mv===1?Math.sin(this.tm*1.9+b.i*1.7)*.6*Math.min(1,this.tm*2):0;b.x=b.x0+b.t[0]*o;b.z=b.z0+b.t[1]*o;const c=(this.tm+b.i*1.3)%3.4,w=this.mv===2&&c>2||RC&&RC.q!=='end'&&!(RC.q==='up'&&RC.b===b.i)?0:1;b.up+=Math.max(-dt*6,Math.min(dt*6,w-b.up))}}}
const fill=G=>{G.left=0;const m=G.me;if(!m||!m.alive)return;for(const w of m.kit)m.am[w].r=Math.max(m.am[w].r,G.wp(m,w).mag*3);if(m.gn.f<2&&m.gT<=0)m.gn.f=2;if(m.gn[m.spk]<2&&m.gT<=0)m.gn[m.spk]=2};
export class Quick{
 constructor(G){this.G=G;this.kind='quick';this.done={};this.init()}
 init(){this.ph='rdy';this.t=3;this.n=0;this.cur=null;this.lc=9;this.sh=this.hd=0;this.res=null}
 did(k){if(k==='head')this.hd++}
 // 出る場所は 場所ごとに いつも 同じ（記録を くらべられるように）
 place(me){const G=this.G,l=findLane(G);this.st=[l.x,l.y,l.z,Math.atan2(-l.d[0],-l.d[1])];me.reset(this.st);const E=[l.x,l.y+1.6,l.z];const Q=G.all.filter(n=>{const x=n.x-l.x,z=n.z-l.z,d=Math.hypot(x,z);return d>5&&d<34&&(x*l.d[0]+z*l.d[1])/d>.5&&[-.35,0,.35].every(q=>[.9,1.3,1.6].every(h=>open_(G,E,[n.x+q*l.s[0],n.y+h,n.z+q*l.s[1]])))});let s=77;const R=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;this.Q=[];const wd=[8,14,20,28];let p=null;for(let i=0;i<QN;i++){let b=null,bs=1e9;for(let k=0;k<40&&Q.length;k++){const n=Q[R()*Q.length|0];const d=Math.hypot(n.x-l.x,n.z-l.z);const e=Math.abs(d-wd[(i*3+(i>>2))%4])+(p?Math.max(0,7-Math.hypot(n.x-p.x,n.z-p.z))*3:0);if(e<bs){bs=e;b=n}}this.Q.push(b||{x:l.x+l.d[0]*8,y:l.y,z:l.z+l.d[1]*8});p=this.Q[i]}return []}
 pop(){const G=this.G,D=G.men.filter(m=>m.dummy),m=D[this.n%D.length];m.spot=this.Q[this.n];G.stand(m);m.qt=0;this.cur=m;G.ev('qpop',{m})}
 fired(m,W,hits){if(this.ph==='go')this.sh++}
 sk(){const G=this.G;for(const m of G.men)if(m.dummy){m.alive=false;m.spot=null;m.resT=1e9}this.init();const m=G.me;m.reset(this.st);G.ev('spawn',{m});G.ev('qre',{})}
 step(dt){const G=this.G;fill(G);if(!G.me)return;if(this.ph==='rdy'){this.t-=dt;const c=Math.ceil(this.t);if(c!==this.lc&&c>0){this.lc=c;G.ev('count',{c})}if(this.t<=0){this.ph='go';this.t=0;G.ev('go',{});this.pop()}return}if(this.ph!=='go')return;this.t+=dt;const m=this.cur;if(m&&m.alive){/* 3人に1人は 左右に 動く */m.qt+=dt;m.in.mx=this.n%3===2?(Math.sin(m.qt*2.4)>0?.7:-.7):0;return}if(m){m.spot=null;m.resT=1e9;this.n++}if(this.n>=QN){this.ph='end';this.cur=null;this.res={t:this.t,sh:this.sh,hd:this.hd,w:G.me.w};G.ev('qend',this.res);return}this.pop()}}
