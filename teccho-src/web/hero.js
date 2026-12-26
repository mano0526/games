// 役割戦：人ごとの わざ（ふつうの わざ 2つ＋ウルト）と、ダウン・蘇生。決まりだけ（画面なしでも 動く）
// 人を 足す時：HERO に 1行 → 新しい わざなら USE に 1つ → COM の つかい方を AI に 1つ。表の ならび順（番号）は 通信と 記録で 使うので うしろに 足す
import {cl,mix,rnd} from './phys.js';
const D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// th＝投げ物（f 手榴弾・s 煙幕・b 閃光。前からある 投げ方を そのまま 使う）／ch＝1つの 命で 使える 回数／cd＝つぎに 使えるまで 秒
export const HERO=[
 {k:'kairi',n:'カイリ',ro:'突撃',c:'#ff7a3c',rgb:[1,.42,.16],hp:100,mv:1.03,
  a:{k:'dash',n:'潮跳び',cd:7,ds:'動いている 向きへ、すばやく 4m とぶ。'},
  b:{k:'th',th:'b',n:'閃光弾',ch:2,ds:'見た人の 目を くらます。おして ねらい、はなして 投げる。'},
  u:{k:'rush',n:'荒波',t:4.5,ds:'4.5秒 銃弾が 効かず、足が 速い。その間 銃の いたみは 6割。'},
  cry:'荒波、いくぞォ！',tip:'先に 動いて 相手を くずす'},
 {k:'nagisa',n:'ナギサ',ro:'支援',c:'#3fd8c0',rgb:[.16,.85,.72],hp:100,mv:1,
  a:{k:'ring',n:'手当ての輪',cd:14,ds:'足もとに 5秒の 輪。中の 味方と 自分が 1秒に 15 なおる。'},
  b:{k:'th',th:'s',n:'煙幕',ch:2,ds:'見通しを さえぎる。おして ねらい、はなして 投げる。'},
  u:{k:'calm',n:'凪の加護',t:8,ds:'味方 全員が 全回復し、ダウンも 起きる。8秒 いたみを 3割 へらす。'},
  cry:'大丈夫、みんな立てる！',tip:'味方の そばで 立て直す'},
];
export const heroI=k=>Math.max(0,HERO.findIndex(h=>h.k===k)),hero=i=>HERO[i]||HERO[0];
// 数の表：ダウン・蘇生・ウルトの たまり方
export const DN={t:10/* 力つきるまで */,hp:55,inv:.55,v:.95/* はう 速さ */,r:1.75,up:2.4/* 起こす 秒 */,back:45,give:.9/* あきらめる：おしつづける 秒 */,rs:2.6/* 復活まで 足す 秒 */};
export const UG={max:100,sec:.38,dmg:.13,down:16,as:8,rev:24,heal:.22,die:7,cap:9};
const RING={r:3.1,t:5,v:15};
export class Skills{
 constructor(G){this.G=G;this.F=[];this.id=0;this.hot=0}
 // 試合の はじめ：だれが どの人か。o.hr＝自分・men の q.hr・COM は かぶらないように
 init(o){const G=this.G;this.F=[];for(const t of[0,1]){const M=G.men.filter(m=>m.team===t),us=new Set();for(const m of M){const h=m.nq&&!m.cpu?m.nq.hr:m===G.me?o.hr:undefined;if(h!==undefined){m.hr=HERO[h]?h|0:0;us.add(m.hr)}}for(const m of M)if(m.cpu){const q=m.nq&&m.nq.hr!==undefined&&HERO[m.nq.hr]?m.nq.hr:undefined;let L=HERO.map((_,i)=>i).filter(i=>!us.has(i));if(!L.length)L=HERO.map((_,i)=>i);m.hr=q!==undefined?q:L[Math.random()*L.length|0];us.add(m.hr)}}for(const m of G.men){m.ug=0;m.un=0;m.dns=0;m.rv=0;m.heal=0;this.clr(m)}}
 clr(m){m.dn=0;m.rvK=0;m.rvB=null;m.gvT=0;m.ul=0;m.clm=0;m.dsT=0;m.sk1=0;m.dnBy=null;m.dnH=null}
 // 命の はじめ（G.lawN の かわり）
 born(m){const h=hero(m.hr);this.clr(m);m.skN=h.b.ch||0;m.gn={f:0,s:0,b:0};for(const s of['a','b']){const q=h[s];if(q.k==='th'){if(q.th!=='f')m.spk=q.th;m.gn[q.th]=q.ch||1}}m.hpM=h.hp;m.hp=h.hp}
 spd(m){return (hero(m.hr).mv||1)*(m.ul>0&&hero(m.hr).u.k==='rush'?1.42:1)*(m.clm>0?1.08:1)}
 up(m){return m.alive&&!m.dn}
 mates(m){return this.G.men.filter(o=>o!==m&&o.team===m.team)}
 gain(m,v){if(!m||!m.alive&&v<UG.die||m.ul>0)return;const o=m.ug;m.ug=Math.min(UG.max,o+v);if(o<UG.max&&m.ug>=UG.max)this.G.ev('ulok',{m})}
 // 入力 → わざ。人だけ（COM は AI が 直接 よぶ）
 input(m){const i=m.in,h=hero(m.hr);const e=(k,v)=>{const o='q'+k+'L',r=v&&!m[o];m[o]=v?1:0;return r};const p1=e(1,i.q1),p2=e(2,i.q2),p3=e(3,i.q3);for(const [s,p,v] of[['a',p1,i.q1],['b',p2,i.q2]])if(h[s].k==='th')i[h[s].th==='f'?'gr':'sp']=v?1:0;else if(p)this.use(m,s);if(h.a.k!=='th'&&h.b.k!=='th')i.sp=0;if(p3)this.use(m,'u')}
 // 使えるか：'' よい／理由
 no(m,s){const G=this.G,h=hero(m.hr);if(!m.alive||G.st!=='play')return 'x';if(m.dn)return 'dn';if(s==='u')return m.ug<UG.max?'ug':'';const q=h[s];if(s==='a'&&m.sk1>0)return 'cd';if(q.ch&&m.skN<=0)return 'n';return ''}
 use(m,s,p){const G=this.G,h=hero(m.hr),q=h[s];if(q.k==='th')return 0;const w=this.no(m,s);if(w){if(m===G.me)G.ev('skno',{m,s,w});return 0}
  if(G.cl){if(m!==G.me)return 0;if(!this['u_'+q.k]&&q.k!=='dash')return 0;if(!G.net.skill(s,p))return 0;if(q.k!=='dash'){if(s==='u')m.ug=0;else if(q.cd)m.sk1=q.cd;return 1}}
  if(this['u_'+q.k](m,q,p)===0)return 0;if(s==='u'){m.ug=0;m.un++;m.inv=Math.max(m.inv,.1)}else{if(q.cd)m.sk1=q.cd;if(q.ch)m.skN--}G.ev(s==='u'?'ult':'skill',{m,s,k:q.k});return 1}
 u_dash(m){const G=this.G,i=m.in,s=Math.sin(m.yaw),c=Math.cos(m.yaw);let x=i.mx||0,z=i.mz||0;const l=Math.hypot(x,z);if(l<.2){x=0;z=1}else{x/=l;z/=l}if(m.vault||m.ldr)return 0;m.dsX=x*c-z*s;m.dsZ=-x*s-z*c;m.dsT=.2;m.rl=0;m.gh=null;m.sl=0;G.noise(m,13)}
 u_ring(m){this.F.push({id:++this.id,k:'ring',team:m.team,by:m,x:m.x,y:m.y,z:m.z,r:RING.r,t:RING.t,T:RING.t})}
 u_rush(m,q){m.ul=q.t;m.blind=0;this.G.noise(m,30)}
 u_calm(m,q){m.ul=q.t;for(const o of this.G.men)if(o.team===m.team&&o.alive){if(o.dn)this.raise(o,m,o.hpM);const d=o.hpM-o.hp;if(d>0&&o!==m)m.heal+=d;o.hp=o.hpM;o.clm=q.t}}
 // いたみ：0 なら 効かない
 dmg(e,d,by,h){if(e.ul>0&&hero(e.hr).u.k==='rush'&&by&&!e.dn&&!(h&&h.train)){this.G.ev('noeff',{e,by});return 0}if(e.clm>0)d*=.7;if(by&&by.ul>0&&hero(by.hr).u.k==='rush')d*=.6;return d}
 dealt(e,d,by){if(by&&by!==e&&by.team!==e.team&&!e.dn)this.gain(by,d*UG.dmg)}
 // 体力が 0に なった：1＝ダウン（まだ 終わりではない）
 fall(e,by,h){const G=this.G;if(e.dn||h&&(h.train||h.boom==='q')||!by)return 0;if(!this.mates(e).some(o=>this.up(o)))return 0;e.dn=DN.t;e.hp=DN.hp;e.inv=DN.inv;e.dnBy=by;e.dnH=h||null;e.dns++;e.rvK=0;e.gvT=0;e.rl=0;e.gh=null;e.gT=0;e.ul=0;e.clm=0;e.vault=null;e.ldr=null;e.bl=0;e.adsK=0;for(const k in e.in)if(typeof e.in[k]==='number')e.in[k]=0;if(e.ai){e.ai.path=null;e.ai.thr=null;e.ai.mode=null;e.ai.vis=null}
  if(by!==e&&by.team!==e.team){this.gain(by,UG.down);for(const [i,v] of e.assist)if(i!==by.id&&v>=30)this.gain(G.men[i],UG.as)}G.ev('down',{e,by,head:h&&h.head,w:by.w,h:h&&h.h,d:h&&h.h&&h.h.d,boom:h&&h.boom,melee:h&&h.melee});return 1}
 // 本当に たおれた時（G.hurt から）：味方が もう だれも 立っていなければ、ダウン中の 人も いっしょに 終わる
 died(e){e.ug=Math.min(UG.max,e.ug+UG.die);e.dn=0;const L=this.mates(e).filter(o=>o.alive);if(L.length&&L.every(o=>o.dn))for(const o of L)this.end(o)}
 end(m){if(!m.alive||!m.dn)return;m.inv=0;this.G.hurt(m,999,m.dnBy,{...(m.dnH||{}),out:1})}
 raise(m,by,hp){m.dn=0;m.rvK=0;m.rvB=null;m.hp=Math.min(m.hpM,hp);m.inv=1;m.lastHit=this.G.t;m.assist.clear();if(m.ai){m.ai.path=null;m.ai.mode=null}if(by){by.rv++;this.gain(by,UG.rev)}this.G.ev('raise',{m,by})}
 step(dt){const G=this.G;for(const m of G.men){if(!m.alive)continue;m.sk1=Math.max(0,(m.sk1||0)-dt);if(m.ul>0){m.ul-=dt;if(m.ul<=0){m.ul=0;G.ev('ulend',{m})}}m.clm=Math.max(0,m.clm-dt);const h=hero(m.hr);/* 秒で もどる 投げ物 */if(h.a.k==='th'){const t=h.a.th;if(m.gn[t]<m.thN)m.sk1=h.a.cd;m.thN=m.gn[t];if(m.sk1<=0&&!m.gn[t])m.gn[t]=m.thN=1}
   if(G.cl)continue;if(!m.dn){this.gain(m,UG.sec*dt);continue}
   // ダウン中：起こす人が いれば 時計は 止まる
   let b=null,bd=DN.r;for(const o of this.mates(m))if(this.up(o)&&Math.abs(o.y-m.y)<1.1&&Math.hypot(o.vx,o.vz)<.9&&!o.sprint){const d=D2(o,m);if(d<bd){bd=d;b=o}}
   if(b&&b!==m.rvB)G.ev('rvgo',{m,by:b});m.rvB=b;if(b){m.rvK+=dt/(DN.up*(hero(b.hr).k==='nagisa'?.6:1));if(m.rvK>=1){this.raise(m,b,DN.back);continue}}else{m.rvK=Math.max(0,m.rvK-dt*.8);m.dn-=dt}
   if(m.in.rel&&!m.cpu){m.gvT+=dt;if(m.gvT>=DN.give)m.dn=0}else m.gvT=0;if(m.dn<=0){m.dn=.001;this.end(m)}}
  for(const f of this.F){f.t-=dt;if(f.k==='ring')for(const m of G.men)if(this.up(m)&&m.team===f.team&&D2(m,f)<f.r&&Math.abs(m.y-f.y)<1.6&&m.hp<m.hpM){const v=Math.min(m.hpM-m.hp,RING.v*dt);m.hp+=v;m.hlT=G.t;if(!G.cl){f.by.heal+=v;if(m!==f.by)this.gain(f.by,v*UG.heal);else this.gain(m,v*UG.heal*.4)}}}this.F=this.F.filter(f=>f.t>0)}
 // 動き：すばやく とぶ 間と、はって 動く 間。1＝ここで 動かし終えた
 move(m,dt){if(!(m.dsT>0))return 0;const G=this.G,ph=G.ph;const v=20;m.dsT-=dt;for(let k=0;k<2;k++){const x0=m.x,z0=m.z,o={x:m.x+m.dsX*v*dt/2,y:m.y,z:m.z+m.dsZ*v*dt/2};if(ph.ray(x0,m.y+.6,z0,o.x+m.dsX*.3,m.y+.6,o.z+m.dsZ*.3,0)<1){m.dsT=0;break}ph.push(o,.32,m.ht);if([.55,1.2].some(q=>ph.ray(x0,m.y+q,z0,o.x,m.y+q,o.z,0)<1)){m.dsT=0;break}m.x=o.x;m.z=o.z;ph.edge(m,.32)}
  const g=ph.ground(m.x,m.z,m.y);if(g>m.y||g>m.y-.35&&!m.air)m.y+=(g-m.y)*(1-Math.exp(-24*dt));else m.air=true;m.vy=0;m.sprint=false;const w=m.dsT>0?6:4.6;m.vx=m.dsX*w;m.vz=m.dsZ*w;return 1}
 // ---- COM の つかい方
 think(m,dt){const G=this.G,A=m.ai,lv=G.lvl(m);if(m.dn){this.crawl(m,dt);return}A.skT=(A.skT??rnd(.3,1))-dt;if(A.skT>0)return;A.skT=[.55,.35,.2,.13][lv]*rnd(.8,1.3);const h=hero(m.hr),q=G.threat(m,A),d=q?D2(m,q):99,M=this.mates(m),dn=M.some(o=>o.dn),hit=G.t-m.lastHit<.8;
  // ウルト：人ごとに「いま 使うと 得か」。弱いCOM は 迷って おくれる
  if(m.ug>=UG.max&&Math.random()<[.10,.3,.6,.85][lv]){if(h.u.k==='rush'){const e=A.vis;if(e&&d<15&&(m.hp>25||hit)||dn&&q&&d<16||G.goalZone(m)&&d<13&&q&&G.t-q.t<2){if(this.use(m,'u')){A.mode=null;A.path=null}}}else if(h.u.k==='calm'){const w=M.filter(o=>o.alive).reduce((s,o)=>s+(o.dn?90:o.hpM-o.hp),m.hpM-m.hp);if(w>=(lv>1?85:60)&&(dn||m.hp<62||q&&G.t-q.t<3))this.use(m,'u')}}
  if(this.no(m,'a'))return;if(h.a.k==='dash'){/* 撃たれたら 横へ、つっこむ時は 前へ */const s=Math.sin(m.yaw),c=Math.cos(m.yaw),I=m.in;const go=(x,z)=>{const wx=x*c-z*s,wz=-x*s-z*c;if(G.ph.ray(m.x,m.y+.6,m.z,m.x+wx*3.4,m.y+.6,m.z+wz*3.4,0)<.75)return 0;const n=G.nav.node(m.x+wx*3.8,m.y,m.z+wz*3.8);if(!n||Math.abs(n.y-m.y)>.6||D2(n,{x:m.x+wx*3.8,z:m.z+wz*3.8})>.8)return 0;const a=I.mx,b=I.mz;I.mx=x;I.mz=z;const r=this.use(m,'a');I.mx=a;I.mz=b;if(r&&A.path)A.path=null;return r};if(A.vis&&hit&&Math.random()<[.1,.25,.5,.7][lv]){const e=Math.random()<.5?1:-1;go(e,m.hp<45?-.4:.2)||go(-e,.1)}else if(A.vis&&d>6&&d<12&&m.hp>55&&A.role!=='hold'&&Math.random()<.18*lv)go(0,1)}
  else if(h.a.k==='ring'){const w=o=>o.hpM-o.hp;const near=M.filter(o=>this.up(o)&&D2(o,m)<RING.r-.5).reduce((s,o)=>s+w(o),0)+w(m);if(near>=45&&(!A.vis||m.hp<35)&&Math.hypot(m.vx,m.vz)<3&&!this.F.some(f=>f.k==='ring'&&f.team===m.team&&D2(f,m)<RING.r)){if(this.use(m,'a')){A.skH=G.t+3.2}}}}
 // ダウン中の COM：味方の 方へ、いなければ 物かげへ はう
 crawl(m,dt){const G=this.G,A=m.ai,I=m.in;for(const k in I)if(typeof I[k]==='number')I[k]=0;let o=null,b=99;for(const q of this.mates(m))if(this.up(q)&&D2(q,m)<b){b=D2(q,m);o=q}if(!o||b<1.3||m.rvB)return;A.cwT=(A.cwT||0)-dt;if(A.cwT<=0){A.cwT=.8;const p=G.nav.path(G.nav.node(m.x,m.y,m.z),G.nav.node(o.x,o.y,o.z));A.cw=p&&p[Math.min(1,p.length-1)]}const n=A.cw;if(!n)return;const dx=n.x-m.x,dz=n.z-m.z,l=Math.hypot(dx,dz)||1;let a=Math.atan2(-dx,-dz)-m.yaw;while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;m.yaw+=cl(a,-dt*3,dt*3);if(Math.abs(a)<.8)I.mz=1}
 // 味方を 起こしに 行く（plan の 中）。1＝ほかの 考えより 先
 plan(m,A,q,now){const G=this.G;if(A.skH>now&&!A.vis&&!A.path&&m.hp<m.hpM-4){A.cr=1;return 1}
  // 味方の 手当ての輪が 近ければ 入る
  if(m.hp<58&&!A.vis){const f=this.F.find(f=>f.k==='ring'&&f.team===m.team&&f.t>1.6&&D2(f,m)<9);if(f){if(D2(f,m)<f.r-.6){A.cr=1;return A.path?(A.path=null,1):1}if(A.mode!=='ring'||!A.path){if(G.goto(m,A,G.nav.node(f.x,f.y,f.z),{run:1})){A.mode='ring';return 1}}else return 1}}
  let o=null,b=99;for(const x of this.mates(m))if(x.alive&&x.dn){const d=D2(x,m);if(d<b){b=d;o=x}}if(!o){if(A.mode==='rev')A.mode=null;return 0}
  const lv=G.lvl(m),e=A.vis;if(e&&!(m.ul>0)&&(D2(e,m)<14||m.hp<45))return 0;/* 目の前に 敵：まず 撃つ */if(b/3.6+DN.up>o.dn+1.2&&!o.rvB)return 0;/* まに合わない */
  if(q&&now-q.t<1.2&&D2(q,o)<6&&lv>1&&m.hp<70)return 0;if(b<DN.r-.35&&Math.abs(o.y-m.y)<1.1){A.path=null;A.mode='rev';A.cr=1;return 1}
  if(A.mode==='rev'&&A.path&&now-(A.dt||0)<1.6)return 1;const n=G.nav.node(o.x,o.y,o.z);if(n&&G.goto(m,A,n,{run:!e,dang:()=>0})){A.mode='rev';A.cr=0;return 1}return 0}
}
