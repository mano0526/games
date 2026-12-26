// 支援：「勢い」を 貯めて よぶ。倒した時だけでなく、倒された時も 少し貯まる（負けている側にも 番が回るように）
import {rnd,cl} from './phys.js';
export const SK=['u','h','m'],SUP={
 u:{n:'索敵',c:55,ds:'9秒の間、敵全員の場所が 地図に出る。早く貯まる。'},
 h:{n:'補給',c:70,ds:'7m以内の 味方と自分の 体力・弾・投げ物を いっぱいにする。'},
 m:{n:'砲撃',c:100,ds:'ねらった所へ 迫撃砲を 6発。落ちるまで 2秒かかる。屋根の下には 落とせない。自分も 巻きこまれる。'}};
const GAIN={kill:12,head:3,as:5,die:5,cap:9};
export class Support{
 constructor(G){this.G=G;this.A=[];this.rv=[0,0];this.id=1e6}
 clear(){this.A=[];this.rv=(this.G.sc||[0,0]).map(()=>0);for(const m of this.G.men){m.mo=0;m.supL=0}}
 on(m){const G=this.G;return !G.arms&&!(G.range&&G.range.kind)&&G.law.sp&&!G.sk&&!(G.siege&&G.siege.duel)&&!m.dummy&&!(G.wave&&m.team)}
 add(m,k){if(!m||!this.on(m))return;const c=SUP[m.sup].c,o=m.mo||0;m.mo=Math.min(c,o+GAIN[k]*(this.G.wave?.45:1));if(o<c&&m.mo>=c)this.G.ev('supok',{m})}
 roof(x,y,z){return this.G.ph.ray(x,y+.4,z,x+.01,y+30,z,0)<1}
 aim(m){const G=this.G,o=[m.x,m.y+m.eye,m.z],d=m.dir();const h=G.nd.ray(o,d,60);if(!h)return null;const p={x:o[0]+d[0]*(h.d-.25),y:0,z:o[2]+d[2]*(h.d-.25)};p.y=G.ph.ground(p.x,p.z,o[1]+d[1]*h.d+.3);if(p.y<-1||this.roof(p.x,p.y,p.z))return {bad:1,...p};return p}
 use(m,at){const G=this.G,S=SUP[m.sup];if(!m.alive||G.st!=='play'||!this.on(m))return 0;if(m.mo<S.c){G.ev('supno',{m,w:'mo'});return 0}
  if(G.cl){let p=null;if(m.sup==='m'){p=at||this.aim(m);if(!p||p.bad){G.ev('supno',{m,w:p?'roof':'far'});return 0}}G.net.sup(p);m.mo=0;m.moL=G.t+1;return 1}
  if(m.sup==='u'){this.rv[m.team]=9}
  else if(m.sup==='h'){for(const o of G.men)if(o.alive&&o.team===m.team&&Math.hypot(o.x-m.x,o.z-m.z)<7&&Math.abs(o.y-m.y)<3){o.hp=o.hpM;o.gn.f=Math.max(o.gn.f,2);o.gn[o.spk]=Math.max(o.gn[o.spk]||0,2);for(const w of o.kit){const a=o.am[w],W=G.wp(o,w);a.r=Math.max(a.r,G.law.am===1?G.resN(o,w):W.res||W.mag*3)}G.ev('supply',{m:o})}}
  else{const p=at||this.aim(m);if(!p||p.bad){G.ev('supno',{m,w:p?'roof':'far'});return 0}this.A.push({id:++this.id,k:'f',team:m.team,by:m,x:p.x,y:p.y,z:p.z,age:9,t:2,n:6,all:0})}
  m.mo=0;G.ev('support',{m,k:m.sup,p:m.sup==='m'?this.A[this.A.length-1]:null});return 1}
 step(dt){const G=this.G;for(let t=0;t<this.rv.length;t++)if(this.rv[t]>0){this.rv[t]-=dt;for(const e of G.men)if(e.alive&&e.team!==t)G.know(t,e,1)}
  for(const a of this.A){a.t-=dt;a.all+=dt;if(a.t>0)continue;a.n--;a.t=a.R?rnd(.14,.34):rnd(.22,.42);const q=rnd(6.283),r=Math.sqrt(Math.random())*(a.R||3.4);let x=cl(a.x+Math.cos(q)*r,this.G.C.b[0]+.6,this.G.C.b[1]-.6),z=cl(a.z+Math.sin(q)*r,this.G.C.b[2]+.4,this.G.C.b[3]-.1);if(this.roof(x,a.y,z)){x=a.x;z=a.z}const y=Math.max(0,G.ph.ground(x,z,a.y+2.5));G.ev('mshell',{x,y,z,by:a.by});G.blast({x,y:y+.15,z},a.by,4.6,118,'m')}this.A=this.A.filter(a=>a.n>0)}
 // COMの使い方：強いCOMほど 早く気づく
 think(m,dt){if(!this.on(m)||m.mo<SUP[m.sup].c||this.G.lvl(m)<1)return;m.supT=(m.supT??rnd(1,4))-dt;if(m.supT>0)return;m.supT=rnd(.5,1.4);const G=this.G,A=m.ai;
  if(m.sup==='h'){if(m.hp<55||m.am[m.w].r<G.wp(m).mag)this.use(m);return}
  if(m.sup==='u'){if(!A.vis)this.use(m);return}
  let b=null;for(const e of G.foes(m)){const k=G.team[m.team].mem.get(e.id);if(!e.alive||!k||G.t-k.t>2.5)continue;const d=Math.hypot(k.x-m.x,k.z-m.z);if(d<9||d>45)continue;const y=Math.max(0,G.ph.ground(k.x,k.z,(k.y??e.y)+.4));if(this.roof(k.x,y,k.z))continue;b={x:k.x,y,z:k.z}}if(b)this.use(m,b)}
}
