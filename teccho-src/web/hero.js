// 役割戦：人ごとの わざ（ふつうの わざ 2つ＋ウルト）と、ダウン・蘇生。決まりだけ（画面なしでも 動く）
// 人を 足す時：HERO に 1行 → 新しい わざなら USE に 1つ → COM の つかい方を AI に 1つ。表の ならび順（番号）は 通信と 記録で 使うので うしろに 足す
import {cl,mix,rnd} from './phys.js';import {kit2 as kit2_} from './game.js';
const D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// th＝投げ物（f 手榴弾・s 煙幕・b 閃光。前からある 投げ方を そのまま 使う）／ch＝1つの 命で 使える 回数／cd＝つぎに 使えるまで 秒
export const HERO=[
 {k:'kairi',n:'カイリ',ro:'突撃',c:'#ff7a3c',rgb:[1,.42,.16],hp:100,mv:1.03,
  a:{k:'dash',n:'潮跳び',cd:7,ds:'動いている 向きへ、すばやく 4m とぶ。'},
  b:{k:'th',th:'b',n:'閃光弾',ch:2,ds:'見た人の 目を くらます。おして ねらい、はなして 投げる。'},
  u:{k:'rush',n:'荒波',t:4.5,ds:'4.5秒 銃弾が 効かず、足が 速い。その間 銃の いたみは 6割。'},
  cry:'荒波、いくぞォ！',tip:'先に 動いて 相手を くずす'},
 {k:'nagisa',n:'ナギサ',ro:'支援',c:'#3fd8c0',rgb:[.16,.85,.72],hp:100,mv:1,
  a:{k:'ring',n:'手当ての輪',cd:17,ds:'足もとに 5秒の 輪。中の 味方と 自分が 1秒に 12 なおる。'},
  b:{k:'th',th:'s',n:'煙幕',ch:2,ds:'見通しを さえぎる。おして ねらい、はなして 投げる。'},
  u:{k:'calm',n:'凪の加護',t:5,ds:'味方 全員が 全回復し、ダウンも 起きる。5秒 いたみを 3割 へらす。'},
  cry:'大丈夫、みんな立てる！',tip:'味方の そばで 立て直す'},
 {k:'shion',n:'シオン',ro:'索敵',c:'#8f7bff',rgb:[.46,.36,1],hp:100,mv:1.01,
  a:{k:'wave',n:'聴き波',cd:11,ds:'22m 先まで 広がる 波。ふれた 敵の 居場所が 3秒 見える。敵にも 聞こえる。'},
  b:{k:'trap',w:'naru',n:'鳴子',ch:2,ds:'足もとに しかける。敵が 3mまで 近づくと 鳴って、4秒 居場所が 見える。'},
  u:{k:'beam',n:'全知の灯台',t:8,ds:'8秒の 間、敵 全員の 居場所が 壁ごしに 見える。味方にも 見える。'},
  cry:'全部聞こえてる。',tip:'先に 見つけて、味方に 撃たせる'},
 {k:'iwato',n:'イワト',ro:'防御',c:'#e6b93c',rgb:[1,.66,.16],hp:115,mv:.98,
  a:{k:'plate',n:'防ぎ板',cd:14,ds:'前に 幅3mの 鉄板を 立てる。10秒 もつ。弾を 受けつづけると 割れる。'},
  b:{k:'trap',w:'stake',n:'足止め杭',ch:2,ds:'足もとに しかける。敵が 2.6mまで 近づくと、2秒 足が 重くなる。'},
  u:{k:'gate',n:'大防壁',t:9,ds:'前に 幅9m・高さ3mの 壁を 立てて 道を ふさぐ。9秒の 間 こわれない。'},
  cry:'ここは、通さん！',tip:'道を ふさいで、有利な所で 撃つ'},
 {k:'hibari',n:'ヒバリ',ro:'砲撃',c:'#ff5c8a',rgb:[1,.26,.42],hp:100,mv:1,
  a:{k:'th',th:'f',n:'手榴弾',cd:11,ds:'隠れた 相手を 追い出す。おしている間に 短くなる。'},
  b:{k:'line',n:'火の帯',ch:1,ds:'前へ 8mの 火を 6秒 のこす。ふれると 1秒に 26 いたい。'},
  u:{k:'guns',n:'艦砲射撃',t:5,ds:'ねらった所へ 沖の船から 12発。落ちるまで 2秒。屋根の下は 安全。'},
  cry:'海から、どかんと行くよー！',tip:'物かげから 追い出して、しとめる'},
];
export const heroI=k=>Math.max(0,HERO.findIndex(h=>h.k===k)),hero=i=>HERO[i]||HERO[0];
// 数の表：ダウン・蘇生・ウルトの たまり方
export const DN={t:10/* 力つきるまで */,hp:55,inv:.55,v:.95/* はう 速さ */,r:1.75,up:2.4/* 起こす 秒 */,back:45,give:.9/* あきらめる：おしつづける 秒 */,rs:2.6/* 復活まで 足す 秒 */};
export const UG={max:100,sec:.38,dmg:.13,down:16,as:8,rev:24,heal:.15,die:7,cap:9};
const RING={r:3.1,t:5,v:12},WAVE={r:22,t:.9,s:3},TRP={naru:{r:3,s:4},stake:{r:2.6,s:2}},PLT={hx:1.5,hy:.98,hz:.07,hp:380,t:10},GAT={hx:4.5,hy:1.55,hz:.16,t:9},LINE={L:8,w:.75,t:6,v:26};
const VIS=2/* ほかの 組に 見えている 残り秒 m.svT */;
export class Skills{
 constructor(G){this.G=G;this.F=[];this.id=0;this.hot=0}
 // 試合の はじめ：だれが どの人か。o.hr＝自分・men の q.hr・COM は かぶらないように
 init(o){const G=this.G;this.clrF();for(const t of[0,1]){const M=G.men.filter(m=>m.team===t),us=new Set();for(const m of M){const h=m.nq&&!m.cpu?m.nq.hr:m===G.me?o.hr:undefined;if(h!==undefined){m.hr=HERO[h]?h|0:0;us.add(m.hr)}}for(const m of M)if(m.cpu){const q=m.nq&&m.nq.hr!==undefined&&HERO[m.nq.hr]?m.nq.hr:undefined;let L=HERO.map((_,i)=>i).filter(i=>!us.has(i));if(!L.length)L=HERO.map((_,i)=>i);m.hr=q!==undefined?q:L[Math.random()*L.length|0];us.add(m.hr)}}for(const m of G.men){m.ug=0;m.un=0;m.dns=0;m.rv=0;m.heal=0;this.clr(m)}}
 clrF(){for(const f of this.F||[])if(f.bx)this.G.ph.unwall(f.bx);this.F=[];if(this.G.nav)this.G.nav.wn=null}
 clr(m){m.svT=0;m.snT=0;m.dn=0;m.rvK=0;m.rvB=null;m.gvT=0;m.ul=0;m.clm=0;m.dsT=0;m.sk1=0;m.dnBy=null;m.dnH=null}
 // 命の はじめ（G.lawN の かわり）
 born(m){if(m.nhr!==undefined&&!this.G.cl){if(m.nhr!==m.hr){m.hr=m.nhr;m.ug*=.5}m.nhr=undefined}const h=hero(m.hr);this.clr(m);m.skN=h.b.ch||0;m.gn={f:0,s:0,b:0};for(const s of['a','b']){const q=h[s];if(q.k==='th'){if(q.th!=='f')m.spk=q.th;m.gn[q.th]=q.ch||1}}m.hpM=h.hp;m.hp=h.hp}
 spd(m){return (hero(m.hr).mv||1)*(m.ul>0&&hero(m.hr).u.k==='rush'?1.42:1)*(m.clm>0?1.08:1)*(m.snT>0?.34:1)}
 up(m){return m.alive&&!m.dn}
 mates(m){return this.G.men.filter(o=>o!==m&&o.team===m.team)}
 gain(m,v){if(this.G.cl||!m||!m.alive&&v<UG.die||m.ul>0)return;const o=m.ug;m.ug=Math.min(UG.max,o+v);if(o<UG.max&&m.ug>=UG.max)this.G.ev('ulok',{m})}
 // 人と 銃を つぎの 命から かえる（変な 値は すてる）
 later(m,hr,w){if(Number.isInteger(hr)&&HERO[hr])m.nhr=hr;m.nk=kit2_([w])}
 // 訓練場：その場で かえる・わざを 早く もどす
 swap(m,hr){for(const f of[...this.F])if(f.by===m)this.rm(f);m.hr=hr;m.nhr=undefined;this.born(m);m.ug=UG.max;const d=this.G.range.done;if(d){delete d.sa;delete d.sb;delete d.su}}
 drill(m,dt){const R=this.G.range,h=hero(m.hr),b=h.b,n=b.k==='th'?m.gn[b.th]:m.skN;if(m.un>0&&(m.ul>0||m.clm>0))R.did('su');if(m.sk1>0){R.did('sa');m.sk1=Math.min(m.sk1,3)}if(b.ch&&n<b.ch){R.did('sb');m.rgT=(m.rgT||0)+dt;if(m.rgT>3){m.rgT=0;if(b.k==='th')m.gn[b.th]=b.ch;else m.skN=b.ch}}else m.rgT=0;if(m.ul<=0&&m.clm<=0)m.ug=Math.min(UG.max,m.ug+40*dt)}
 // 入力 → わざ。人だけ（COM は AI が 直接 よぶ）
 input(m){const i=m.in,h=hero(m.hr);const e=(k,v)=>{const o='q'+k+'L',r=v&&!m[o];m[o]=v?1:0;return r};const p1=e(1,i.q1),p2=e(2,i.q2),p3=e(3,i.q3);for(const [s,p,v] of[['a',p1,i.q1],['b',p2,i.q2]])if(h[s].k==='th')i[h[s].th==='f'?'gr':'sp']=v?1:0;else if(p)this.use(m,s);if(h.a.k!=='th'&&h.b.k!=='th')i.sp=0;if(p3)this.use(m,'u')}
 // 使えるか：'' よい／理由
 no(m,s){const G=this.G,h=hero(m.hr);if(!m.alive||G.st!=='play')return 'x';if(m.dn)return 'dn';if(s==='u')return m.ug<UG.max?'ug':'';const q=h[s];if(s==='a'&&m.sk1>0)return 'cd';if(q.ch&&m.skN<=0)return 'n';return ''}
 use(m,s,p){const G=this.G,h=hero(m.hr),q=h[s];if(q.k==='th')return 0;const w=this.no(m,s);if(w){if(m===G.me)G.ev('skno',{m,s,w});return 0}
  if(G.cl){if(m!==G.me)return 0;if(q.k==='guns'&&!p&&!(p=this.aim(m)))return 0;if((q.k==='plate'||q.k==='gate')&&!this.spot(m,q.k==='gate'?GAT:PLT)){G.ev('skno',{m,s,w:'spot'});return 0}if(q.k==='line'&&this.lineL(m)<1.5||q.k==='trap'&&m.air){G.ev('skno',{m,s,w:'spot'});return 0}if(q.k==='dash'&&(m.vault||m.ldr))return 0;G.net.skill(s,p);this.lk=G.t+.6;/* 返事が 来るまで 部屋主の 古い値で もどさない */if(q.k!=='dash'){if(s==='u')m.ug=0;else{if(q.cd)m.sk1=q.cd;if(q.ch)m.skN--}return 1}}
  if(this['u_'+q.k](m,q,p)===0){if(m===G.me)G.ev('skno',{m,s,w:'spot'});return 0}if(s==='u'){m.ug=0;m.un++;m.inv=Math.max(m.inv,.1)}else{if(q.cd)m.sk1=q.cd;if(q.ch)m.skN--}G.ev(s==='u'?'ult':'skill',{m,s,k:q.k});return 1}
 u_dash(m){const G=this.G,i=m.in,s=Math.sin(m.yaw),c=Math.cos(m.yaw);let x=i.mx||0,z=i.mz||0;const l=Math.hypot(x,z);if(l<.2){x=0;z=1}else{x/=l;z/=l}if(m.vault||m.ldr)return 0;m.dsX=x*c-z*s;m.dsZ=-x*s-z*c;m.dsT=.2;m.rl=0;m.gh=null;m.sl=0;G.noise(m,13)}
 u_ring(m){this.F.push({id:++this.id,k:'ring',team:m.team,by:m,x:m.x,y:m.y,z:m.z,r:RING.r,t:RING.t,T:RING.t})}
 u_rush(m,q){m.ul=q.t;m.blind=0;this.G.noise(m,30)}
 u_calm(m,q){m.ul=q.t;for(const o of this.G.men)if(o.team===m.team&&o.alive){if(o.dn)this.raise(o,m,o.hpM);const d=o.hpM-o.hp;if(d>0&&o!==m)m.heal+=d;o.hp=o.hpM;o.clm=q.t}}
 // 敵の 居場所を 見せる（s 秒）。1＝新しく 見つけた
 show(e,s,by){const n=!(e.svT>0);e.svT=Math.max(e.svT||0,s);this.G.know(e.team?0:1,e,1);if(n&&by)this.gain(by,3);return n}
 u_wave(m){this.F.push({id:++this.id,k:'wave',team:m.team,by:m,x:m.x,y:m.y,z:m.z,r:0,t:WAVE.t,T:WAVE.t,hit:new Set()});this.G.noise(m,16)}
 u_beam(m,q){m.ul=q.t}
 u_trap(m,q){const G=this.G;if(m.air)return 0;const L=this.F.filter(f=>f.k==='trap'&&f.by===m);if(L.length>=2)this.rm(L[0]);this.F.push({id:++this.id,k:'trap',w:q.w,team:m.team,by:m,x:m.x,y:G.ph.ground(m.x,m.z,m.y+.1),z:m.z,r:TRP[q.w].r,t:90,T:90,arm:.8})}
 // 壁を 立てる所：前の 床。体や 壁に 重なるなら 手前へ、だめなら null
 spot(m,D,yaw=m.yaw){const G=this.G,ph=G.ph,s=Math.sin(yaw),c=Math.cos(yaw),big=D===GAT;for(const d of big?[4.2,3.4,2.6]:[2.1,1.7,1.35]){const x=m.x-s*d,z=m.z-c*d;if(ph.ray(m.x,m.y+1.5,m.z,x,m.y+1.5,z,0)<1||ph.inSea(x,z))continue;const y=ph.ground(x,z,m.y+.3,.1);if(Math.abs(y-m.y)>1.2)continue;let ok=1;for(const o of G.men){if(!o.alive)continue;const dx=o.x-x,dz=o.z-z,u=dx*c-dz*s,w=dx*s+dz*c;if(Math.abs(u)<D.hx+.36&&Math.abs(w)<D.hz+.40&&Math.abs(o.y-y)<2.6)ok=0}if(ok)return {x,y,z,yaw}}return null}
 put(m,D,k,hp){const p=this.spot(m,D);if(!p)return 0;const G=this.G,f={id:++this.id,k,team:m.team,by:m,x:p.x,y:p.y,z:p.z,yaw:p.yaw,r:D.hx,t:D.t,T:D.t,hp,hpM:hp};this.build(f,D);this.F.push(f)}
 build(f,D=f.k==='gate'?GAT:PLT){const G=this.G,b=f.bx={x:f.x,y:f.y+D.hy-.05,z:f.z,hx:D.hx,hy:D.hy+.05,hz:D.hz,c:Math.cos(f.yaw),s:Math.sin(f.yaw),wl:f};G.ph.wall(b);this.nv();for(const m of G.men)if(m.ai&&m.ai.path&&D2(m,f)<16)m.ai.path=null}
 nv(){const G=this.G,S=new Set();for(const f of this.F)if(f.bx)this.nvAdd(S,f.bx);for(const b of G.ph.W||[])this.nvAdd(S,b);G.nav.wn=S}
 nvAdd(S,b){const N=this.G.nav,ph=this.G.ph,R=b.r+.6;for(let i=Math.floor((b.x-R-N.X0)/N.s);i<=Math.ceil((b.x+R-N.X0)/N.s);i++)for(let j=Math.floor((b.z-R-N.Z0)/N.s);j<=Math.ceil((b.z+R-N.Z0)/N.s);j++)for(const n of N.at.get(i*1000+j)||[]){if(n.y>b.hi-.3||n.y<b.lo-1.6)continue;const [u,w]=ph.loc(b,n.x,n.z);if(Math.abs(u)<b.hx+.34&&Math.abs(w)<b.hz+.34)S.add(n.i)}}
 rm(f){const i=this.F.indexOf(f);if(i>=0)this.F.splice(i,1);if(f.bx){this.G.ph.unwall(f.bx);f.bx=null;this.nv()}}
 u_plate(m){return this.put(m,PLT,'plate',PLT.hp)}
 u_gate(m,q){if(this.put(m,GAT,'gate',1e9)===0)return 0;m.ul=q.t}
 // 弾・爆発が 板に 当たった
 hitW(f,d,by){if(!f||f.k!=='plate'||this.G.cl)return;f.hp-=d;f.hT=this.G.t;if(f.hp<=0){this.rm(f);this.G.ev('wbrk',{f,by})}}
 // しかけを 撃って こわす：線が 14cm 以内を 通ったか
 shotT(m,o,d,best){for(const f of this.F){if(f.k!=='trap'||f.team===m.team)continue;const p=[f.x-o[0],f.y+.14-o[1],f.z-o[2]],t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];if(t<0||t>best+.3)continue;if(Math.hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)<.17){if(!this.G.cl){this.rm(f);this.G.ev('wbrk',{f,by:m})}else if(m===this.G.me&&this.G.net)(this.G.net.tr=this.G.net.tr||[]).push(f.id);return 1}}return 0}
 lineL(m){const s=Math.sin(m.yaw),c=Math.cos(m.yaw);return this.G.ph.ray(m.x,m.y+.5,m.z,m.x-s*(LINE.L+1.3),m.y+.5,m.z-c*(LINE.L+1.3),0)*(LINE.L+1.3)-1.3-.15}   // 火の帯が とどく 長さ（1.5m より 短いと 出せない）
 u_line(m){const G=this.G,s=Math.sin(m.yaw),c=Math.cos(m.yaw),x0=m.x-s*1.3,z0=m.z-c*1.3,L=this.lineL(m);if(L<1.5)return 0;const y=G.ph.ground(x0,z0,m.y+.3);this.F.push({id:++this.id,k:'line',team:m.team,by:m,x:x0,y,z:z0,yaw:m.yaw,L,r:L,t:LINE.t,T:LINE.t})}
 inLine(f,m,w=LINE.w){const s=-Math.sin(f.yaw),c=-Math.cos(f.yaw),dx=m.x-f.x,dz=m.z-f.z,u=dx*s+dz*c;return u>-w&&u<f.L*Math.min(1,(f.T-f.t)*3)+w&&Math.abs(dx*c-dz*s)<w&&Math.abs(m.y-f.y)<1.3}
 aim(m){const G=this.G,o=m.eyeP,d=m.dir();let h=G.nd?G.nd.ray(o,d,60):null;if(!h){const q=G.ph.ray(o[0],o[1],o[2],o[0]+d[0]*60,o[1]+d[1]*60,o[2]+d[2]*60,0);h={d:q*60}}const p={x:o[0]+d[0]*(h.d-.3),z:o[2]+d[2]*(h.d-.3)};p.y=G.ph.ground(p.x,p.z,Math.max(0,o[1]+d[1]*h.d)+.3);return p.y<-1||G.sup.roof(p.x,p.y,p.z)?null:p}
 u_guns(m,q,p){const G=this.G;p=p||this.aim(m);if(!p||![p.x,p.y,p.z].every(Number.isFinite)||Math.hypot(p.x-m.x,p.z-m.z)>62||G.sup.roof(p.x,p.y,p.z))return 0;const b=G.C.b;p={x:cl(p.x,b[0],b[1]),y:p.y,z:cl(p.z,b[2],b[3])};G.sup.A.push({id:++G.sup.id,k:'f',team:m.team,by:m,x:p.x,y:p.y,z:p.z,age:9,t:2,n:12,all:0,R:6.2});m.gnP=p;m.ul=q.t}
 // いたみ：0 なら 効かない
 dmg(e,d,by,h){if(e.ul>0&&hero(e.hr).u.k==='rush'&&by&&!e.dn&&!(h&&h.train)){this.G.ev('noeff',{e,by});return 0}if(e.clm>0)d*=.7;if(by&&by.ul>0&&hero(by.hr).u.k==='rush')d*=.6;return d}
 dealt(e,d,by){if(by&&by!==e&&by.team!==e.team&&!e.dn)this.gain(by,d*UG.dmg)}
 // 体力が 0に なった：1＝ダウン（まだ 終わりではない）
 fall(e,by,h){const G=this.G;if(G.range||e.dn||h&&(h.train||h.boom==='q')||!by)return 0;if(!this.mates(e).some(o=>this.up(o)))return 0;this.lie(e,by,h);
  if(by!==e&&by.team!==e.team){this.gain(by,UG.down);for(const [i,v] of e.assist)if(i!==by.id&&v>=30)this.gain(G.men[i],UG.as)}G.ev('down',{e,by,head:h&&h.head,w:by.w,h:h&&h.h,d:h&&h.h&&h.h.d,boom:h&&h.boom,melee:h&&h.melee});return 1}
 lie(e,by,h){e.dn=DN.t;e.hp=DN.hp;e.inv=DN.inv;e.dnBy=by;e.dnH=h||null;e.dns++;e.rvK=0;e.gvT=0;e.rl=0;e.gh=null;e.gT=0;e.ul=0;e.clm=0;e.vault=null;e.ldr=null;e.bl=0;e.adsK=0;for(const k in e.in)if(typeof e.in[k]==='number')e.in[k]=0;if(e.ai){e.ai.path=null;e.ai.thr=null;e.ai.mode=null;e.ai.vis=null}}
 // 本当に たおれた時（G.hurt から）：味方が もう だれも 立っていなければ、ダウン中の 人も いっしょに 終わる
 died(e){e.ug=Math.min(UG.max,e.ug+UG.die);e.dn=0;const L=this.mates(e).filter(o=>o.alive);if(L.length&&L.every(o=>o.dn))for(const o of L)this.end(o)}
 end(m){if(!m.alive||!m.dn)return;m.inv=0;this.G.hurt(m,999,m.dnBy,{...(m.dnH||{}),out:1})}
 raise(m,by,hp){m.dn=0;m.rvK=0;m.rvB=null;m.hp=Math.min(m.hpM,hp);m.inv=1;m.lastHit=this.G.t;m.assist.clear();if(m.ai){m.ai.path=null;m.ai.mode=null}if(by){by.rv++;this.gain(by,UG.rev)}this.G.ev('raise',{m,by})}
 // 通信：置いた物を 数の列に（組と 人は 番号で）
 packF(){const n=this.G.net;return this.F.map(f=>[f.id,f.k,f.w||0,n.ft(f.team),f.by.nid,...[f.x,f.y,f.z,f.yaw||0,f.r,f.L||0,f.t,f.T,f.k==='plate'?f.hp:0,f.arm||0].map(v=>Math.round(v*100)/100)])}
 syncF(L){if(!Array.isArray(L))return;const G=this.G,n=G.net,S=new Set();for(const a of L.slice(0,40)){if(!Array.isArray(a)||a.length<15||!['ring','wave','trap','plate','gate','line'].includes(a[1])||!a.slice(5,15).every(Number.isFinite))continue;const by=n.nid.get(a[4]);if(!by)continue;S.add(a[0]);let f=this.F.find(f=>f.id===a[0]);if(f){if(Math.abs(f.t-a[11])>.4)f.t=a[11];if(f.k==='plate'){if(a[13]<f.hp-.5)f.hT=G.t;f.hp=a[13]}continue}if(a[11]<.12)continue;const D=a[1]==='gate'?GAT:PLT;f={id:a[0],k:a[1],w:a[2]||undefined,team:n.ft(a[3]),by,x:a[5],y:a[6],z:a[7],yaw:a[8],r:a[9],L:a[10],t:a[11],T:a[12],hp:a[13],hpM:D.hp,arm:a[14],hit:new Set()};if(f.k==='plate'||f.k==='gate')this.build(f,D);this.F.push(f)}for(const f of[...this.F])if(!S.has(f.id))this.rm(f)}
 // 通信：人の ようす。自分の わざの 残りは、使った 直後だけ 自分の 値を のこす
 packM(){return this.G.men.map(m=>[m.nid,Math.round(m.ug*10)/10,...[m.dn,m.ul,m.clm,m.svT||0,m.snT||0,m.sk1||0].map(v=>Math.round(v*100)/100),m.skN||0,Math.round(m.rvK*100)/100,m.rvB?m.rvB.nid:-1,Math.round(m.heal),m.dns,m.un,m.rv])}
 syncM(L){if(!Array.isArray(L))return;const G=this.G;for(const a of L){if(!Array.isArray(a)||a.length<15||!a.every(Number.isFinite))continue;const m=G.net.nid.get(a[0]);if(!m)continue;const mine=m===G.me&&this.lk>G.t;if(!mine){m.ug=a[1];m.skN=a[8];if(Math.abs((m.sk1||0)-a[7])>.25)m.sk1=a[7]}if(!m.alive)m.dn=0;else if(!m.dn!==!a[2]){m.dm_=(m.dm_||0)+1;if(m.dm_>1){if(a[2])this.lie(m,null,null);else m.dn=0;m.dm_=0}}else{m.dm_=0;if(Math.abs(m.dn-a[2])>.4)m.dn=a[2]}if(Math.abs(m.ul-a[3])>.35)m.ul=a[3];m.clm=a[4];if(a[5]>(m.svT||0)||a[5]<=0)m.svT=a[5];if(Math.abs((m.snT||0)-a[6])>.3)m.snT=a[6];if(Math.abs(m.rvK-a[9])>.12)m.rvK=a[9];m.rvB=G.net.nid.get(a[10])||null;m.heal=a[11];m.dns=a[12];m.un=a[13];m.rv=a[14]}}
 // 参加者：届いた ウルトの 中身（体力などは 部屋主が 決めた 値が つづいて 届く）
 ultC(e){const G=this.G,m=e.m,u=hero(m.hr).u;m.ug=0;m.ul=u.t||0;if(u.k==='rush')m.blind=0;else if(u.k==='calm'){for(const o of G.men)if(o.team===m.team&&o.alive){o.dn=0;o.rvB=null;o.hp=o.hpM;o.clm=u.t}}else if(u.k==='guns'&&e.p&&[e.p.x,e.p.y,e.p.z].every(Number.isFinite)){m.gnP=e.p;G.sup.A.push({id:++G.sup.id,k:'f',team:m.team,by:m,x:e.p.x,y:e.p.y,z:e.p.z,age:9,t:2,n:12,all:0,R:6.2})}}
 step(dt){const G=this.G;for(const m of G.men){if(!m.alive)continue;m.sk1=Math.max(0,(m.sk1||0)-dt);if(G.range&&m===G.me)this.drill(m,dt);if(m.ul>0){m.ul-=dt;if(m.ul<=0){m.ul=0;G.ev('ulend',{m})}}m.clm=Math.max(0,m.clm-dt);m.snT=Math.max(0,m.snT-dt);if(m.svT>0){m.svT=Math.max(0,m.svT-dt);if(!G.cl)G.know(m.team?0:1,m,1)}const h=hero(m.hr);if(m.ul>0&&h.u.k==='beam')for(const e of G.men)if(e.team!==m.team&&e.alive)this.show(e,.25);/* 秒で もどる 投げ物 */if(h.a.k==='th'){const t=h.a.th;if(m.gn[t]<m.thN)m.sk1=h.a.cd;m.thN=m.gn[t];if(m.sk1<=0&&!m.gn[t])m.gn[t]=m.thN=1}
   if(G.cl){if(m.dn){/* 参加者：時計だけ すすめる。決めるのは 部屋主 */if(m.rvB)m.rvK=Math.min(.99,m.rvK+dt/(DN.up*(hero(m.rvB.hr).k==='nagisa'?.7:1)));else{m.rvK=Math.max(0,m.rvK-dt*.8);m.dn=Math.max(.01,m.dn-dt)}if(m===G.me){if(m.in.rel){const o=m.gvT;m.gvT+=dt;if(o<DN.give&&m.gvT>=DN.give)G.net.giveUp()}else m.gvT=0}}continue}if(!m.dn){this.gain(m,UG.sec*dt);continue}
   // ダウン中：起こす人が いれば 時計は 止まる
   let b=null,bd=DN.r;for(const o of this.mates(m))if(this.up(o)&&Math.abs(o.y-m.y)<1.1&&Math.hypot(o.vx,o.vz)<.9&&!o.sprint){const d=D2(o,m);if(d<bd){bd=d;b=o}}
   if(b&&b!==m.rvB)G.ev('rvgo',{m,by:b});m.rvB=b;if(b){m.rvK+=dt/(DN.up*(hero(b.hr).k==='nagisa'?.7:1));if(m.rvK>=1){this.raise(m,b,DN.back);continue}}else{m.rvK=Math.max(0,m.rvK-dt*.8);m.dn-=dt}
   if(m.in.rel&&!m.cpu){m.gvT+=dt;if(m.gvT>=DN.give)m.dn=0}else m.gvT=0;if(m.dn<=0){m.dn=.001;this.end(m)}}
  for(const f of [...this.F]){f.t-=dt;if(f.arm>0)f.arm-=dt;
   if(f.k==='wave'){f.r=WAVE.r*Math.min(1,(f.T-f.t)/f.T);if(!G.cl)for(const m of G.men)if(m.alive&&m.team!==f.team&&!f.hit.has(m.id)&&D2(m,f)<f.r&&Math.abs(m.y-f.y)<7){f.hit.add(m.id);this.show(m,WAVE.s,f.by);G.ev('found',{m,by:f.by,k:'wave'})}}
   else if(f.k==='trap'&&!(f.arm>0)&&!G.cl){for(const m of G.men)if(m.alive&&!m.dn&&m.team!==f.team&&D2(m,f)<f.r&&Math.abs(m.y-f.y)<1.5&&G.ph.los([f.x,f.y+.5,f.z],[m.x,m.y+.9,m.z])){this.show(m,TRP[f.w].s,f.by);if(f.w==='stake')m.snT=TRP.stake.s;G.ev('trapd',{m,f,by:f.by});f.t=0;break}}
   else if(f.k==='line'&&!G.cl){for(const m of G.men)if(m.alive&&(m.team!==f.team||m===f.by)&&this.inLine(f,m)){m.fbT=(m.fbT||0)+dt;if(m.fbT>=.25){m.fbT=0;G.hurt(m,LINE.v*.25,f.by,{boom:'fire',h:{dir:[0,1,0],p:[m.x,m.y+.4,m.z],d:D2(m,f)}})}}}
   if(f.t<=0&&f.bx)this.rm(f);
   if(f.k==='ring')for(const m of G.men)if(this.up(m)&&m.team===f.team&&D2(m,f)<f.r&&Math.abs(m.y-f.y)<1.6&&m.hp<m.hpM){const v=Math.min(m.hpM-m.hp,RING.v*dt);m.hp+=v;m.hlT=G.t;if(!G.cl){f.by.heal+=v;if(m!==f.by)this.gain(f.by,v*UG.heal);else this.gain(m,v*UG.heal*.4)}}}this.F=this.F.filter(f=>f.t>0)}
 // 動き：すばやく とぶ 間と、はって 動く 間。1＝ここで 動かし終えた
 move(m,dt){if(!(m.dsT>0))return 0;const G=this.G,ph=G.ph;const v=20;m.dsT-=dt;for(let k=0;k<2;k++){const x0=m.x,z0=m.z,o={x:m.x+m.dsX*v*dt/2,y:m.y,z:m.z+m.dsZ*v*dt/2};if(ph.ray(x0,m.y+.6,z0,o.x+m.dsX*.3,m.y+.6,o.z+m.dsZ*.3,0)<1){m.dsT=0;break}ph.push(o,.32,m.ht);if([.55,1.2].some(q=>ph.ray(x0,m.y+q,z0,o.x,m.y+q,o.z,0)<1)){m.dsT=0;break}m.x=o.x;m.z=o.z;ph.edge(m,.32)}
  const g=ph.ground(m.x,m.z,m.y);if(g>m.y||g>m.y-.35&&!m.air)m.y+=(g-m.y)*(1-Math.exp(-24*dt));else m.air=true;m.vy=0;m.sprint=false;const w=m.dsT>0?6:4.6;m.vx=m.dsX*w;m.vz=m.dsZ*w;return 1}
 // ---- COM の つかい方
 think(m,dt){const G=this.G,A=m.ai,lv=G.lvl(m);if(m.dn){this.crawl(m,dt);return}A.skT=(A.skT??rnd(.3,1))-dt;if(A.skT>0)return;A.skT=[.55,.35,.2,.13][lv]*rnd(.8,1.3);const h=hero(m.hr),q=G.threat(m,A),d=q?D2(m,q):99,M=this.mates(m),dn=M.some(o=>o.dn),hit=G.t-m.lastHit<.8;
  // ウルト：人ごとに「いま 使うと 得か」。弱いCOM は 迷って おくれる
  if(m.ug>=UG.max&&Math.random()<[.10,.3,.6,.85][lv]){if(h.u.k==='rush'){const e=A.vis;if(e&&d<15&&(m.hp>25||hit)||dn&&q&&d<16||G.goalZone(m)&&d<13&&q&&G.t-q.t<2){if(this.use(m,'u')){A.mode=null;A.path=null}}}else if(h.u.k==='beam'){if(!A.vis&&(!q||G.t-q.t>1.5)&&M.some(o=>this.up(o))||G.goalZone(m)&&Math.random()<.4)this.use(m,'u')}
   else if(h.u.k==='gate'){if(q&&d>7&&d<24&&(dn||m.hp<55||G.goalZone(m)&&G.t-q.t<2))this.face(m,q,()=>this.use(m,'u'))}
   else if(h.u.k==='guns'){if(q&&d>9&&d<48&&G.t-q.t<1.2){const y=Math.max(0,G.ph.ground(q.x,q.z,(q.y??m.y)+.5));if(!G.sup.roof(q.x,y,q.z)&&!M.some(o=>this.up(o)&&D2(o,q)<7))this.use(m,'u',{x:q.x,y,z:q.z})}}
   else if(h.u.k==='calm'){const w=M.filter(o=>o.alive).reduce((s,o)=>s+(o.dn?90:o.hpM-o.hp),m.hpM-m.hp);if(w>=(lv>1?85:60)&&(dn||m.hp<62||q&&G.t-q.t<3))this.use(m,'u')}}
  // 2つ目の わざ：しかけは 守る所・ねらう場所へ、火の帯は 見えている 相手の 逃げ道へ
  if(!this.no(m,'b')&&Math.random()<[.15,.35,.6,.8][lv]){if(h.b.k==='trap'){const z=G.goalZone(m)||A.role==='hold';if(!A.vis&&(A.trT||0)<G.t&&(z||A.path&&Math.random()<.22)&&!this.F.some(f=>f.k==='trap'&&f.team===m.team&&D2(f,m)<7)){if(this.use(m,'b'))A.trT=G.t+7}}
   else if(h.b.k==='line'&&q&&d>3.5&&d<9.5&&G.t-q.t<1.5)this.face(m,q,()=>this.use(m,'b'))}
  if(this.no(m,'a'))return;if(h.a.k==='wave'){if(!A.vis&&(!q||G.t-q.t>2.5)&&Math.random()<.25+.2*lv){const n=G.men.some(e=>e.alive&&e.team!==m.team&&D2(e,m)<26);if(n||Math.random()<.2)this.use(m,'a')}}
  else if(h.a.k==='plate'){if(q&&d>5&&G.t-q.t<1.5&&(hit&&m.hp<75||M.some(o=>o.dn&&D2(o,m)<4)))this.face(m,q,()=>this.use(m,'a'))}
  else if(h.a.k==='dash'){/* 撃たれたら 横へ、つっこむ時は 前へ */const s=Math.sin(m.yaw),c=Math.cos(m.yaw),I=m.in;const go=(x,z)=>{const wx=x*c-z*s,wz=-x*s-z*c;if(G.ph.ray(m.x,m.y+.6,m.z,m.x+wx*3.4,m.y+.6,m.z+wz*3.4,0)<.75)return 0;const n=G.nav.node(m.x+wx*3.8,m.y,m.z+wz*3.8);if(!n||Math.abs(n.y-m.y)>.6||D2(n,{x:m.x+wx*3.8,z:m.z+wz*3.8})>.8)return 0;const a=I.mx,b=I.mz;I.mx=x;I.mz=z;const r=this.use(m,'a');I.mx=a;I.mz=b;if(r&&A.path)A.path=null;return r};if(A.vis&&hit&&Math.random()<[.1,.25,.5,.7][lv]){const e=Math.random()<.5?1:-1;go(e,m.hp<45?-.4:.2)||go(-e,.1)}else if(A.vis&&d>6&&d<12&&m.hp>55&&A.role!=='hold'&&Math.random()<.18*lv)go(0,1)}
  else if(h.a.k==='ring'){const w=o=>o.hpM-o.hp;const near=M.filter(o=>this.up(o)&&D2(o,m)<RING.r-.5).reduce((s,o)=>s+w(o),0)+w(m);if(near>=45&&(!A.vis||m.hp<35)&&Math.hypot(m.vx,m.vz)<3&&!this.F.some(f=>f.k==='ring'&&f.team===m.team&&D2(f,m)<RING.r)){if(this.use(m,'a')){A.skH=G.t+3.2}}}}
 face(m,q,f){const a=m.yaw;m.yaw=Math.atan2(-(q.x-m.x),-(q.z-m.z));f();m.yaw=a}
 // ダウン中の COM：味方の 方へ、いなければ 物かげへ はう
 crawl(m,dt){const G=this.G,A=m.ai,I=m.in;for(const k in I)if(typeof I[k]==='number')I[k]=0;let o=null,b=99;for(const q of this.mates(m))if(this.up(q)&&D2(q,m)<b){b=D2(q,m);o=q}if(!o||b<1.3||m.rvB)return;A.cwT=(A.cwT||0)-dt;if(A.cwT<=0){A.cwT=.8;const p=G.nav.path(G.nav.node(m.x,m.y,m.z),G.nav.node(o.x,o.y,o.z));A.cw=p&&p[Math.min(1,p.length-1)]}const n=A.cw;if(!n)return;const dx=n.x-m.x,dz=n.z-m.z,l=Math.hypot(dx,dz)||1;let a=Math.atan2(-dx,-dz)-m.yaw;while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;m.yaw+=cl(a,-dt*3,dt*3);if(Math.abs(a)<.8)I.mz=1}
 // 味方を 起こしに 行く（plan の 中）。1＝ほかの 考えより 先
 plan(m,A,q,now){const G=this.G;const fi=this.F.find(f=>f.k==='line'&&f.team!==m.team&&this.inLine(f,m,LINE.w+.5));if(fi&&A.mode!=='fire'){const c=Math.cos(fi.yaw),s=Math.sin(fi.yaw),e=Math.random()<.5?1:-1;for(const k of[e,-e]){const n=G.nav.node(m.x+c*k*3,m.y,m.z-s*k*3);if(n&&!this.inLine(fi,n,1.2)&&G.goto(m,A,n,{run:1})){A.mode='fire';return 1}}}if(A.mode==='fire'){if(A.path)return 1;A.mode=null}if(A.skH>now&&!A.vis&&!A.path&&m.hp<m.hpM-4){A.cr=1;return 1}
  // 味方の 手当ての輪が 近ければ 入る
  if(m.hp<58&&!A.vis){const f=this.F.find(f=>f.k==='ring'&&f.team===m.team&&f.t>1.6&&D2(f,m)<9);if(f){if(D2(f,m)<f.r-.6){A.cr=1;return A.path?(A.path=null,1):1}if(A.mode!=='ring'||!A.path){if(G.goto(m,A,G.nav.node(f.x,f.y,f.z),{run:1})){A.mode='ring';return 1}}else return 1}}
  let o=null,b=99;for(const x of this.mates(m))if(x.alive&&x.dn){const d=D2(x,m);if(d<b){b=d;o=x}}if(!o){if(A.mode==='rev')A.mode=null;return 0}
  const lv=G.lvl(m),e=A.vis;if(e&&!(m.ul>0)&&(D2(e,m)<14||m.hp<45))return 0;/* 目の前に 敵：まず 撃つ */if(b/3.6+DN.up>o.dn+1.2&&!o.rvB)return 0;/* まに合わない */
  if(q&&now-q.t<1.2&&D2(q,o)<6&&lv>1&&m.hp<70)return 0;if(b<DN.r-.35&&Math.abs(o.y-m.y)<1.1){A.path=null;A.mode='rev';A.cr=1;return 1}
  if(A.mode==='rev'&&A.path&&now-(A.dt||0)<1.6)return 1;const n=G.nav.node(o.x,o.y,o.z);if(n&&G.goto(m,A,n,{run:!e,dang:()=>0})){A.mode='rev';A.cr=0;return 1}return 0}
}
