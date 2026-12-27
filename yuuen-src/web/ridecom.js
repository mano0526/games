// 乗り物に 乗っている お客さん：観覧車は 1周ごと、コースターは 1回ごとに 顔ぶれが かわる（たねだけで 決まる）
import {Avatar} from './avatar.js';import {rnd,looks} from './crowd.js';import {CAST} from './people.js';
const KEYS=Object.keys(CAST);
export class RideCom{
 constructor(A,n=16){this.A=A;this.P=[];for(let i=0;i<n;i++){const r=rnd(5000+i*77),k=KEYS[i%8];const a=new Avatar(A,k,{pal:looks(r,k),s:.95+r()*.08});a.p.vis=false;a.job=null;this.P.push(a)}}
 // だれか（人）が 使っている席
 used(mode,s){const A=this.A;if(A.me.av.mode===mode&&A.me.av.seat===s)return 1;for(const p of A.peers?.values()||[])if(p.av&&p.av.mode===mode&&p.av.seat===s)return 1;return 0}
 party(mode,s){const A=this.A;const f=a=>a.mode===mode&&(a.seat>>2)===s;if(f(A.me.av))return 1;for(const p of A.peers?.values()||[])if(p.av&&f(p.av))return 1;return 0}
 tick(t,dt){const A=this.A,cam=A.G.cam,c=cam.position,W=[],R=A.R;const w=R.wheel;
  if(w)for(let i=0;i<w.o.n;i++){const m=w.mat(i,t).elements,d=Math.hypot(m[12]-c.x,m[13]-1.6-c.y,m[14]-c.z);if(d>42||this.party('wheel',i))continue;const k=Math.floor(t/w.o.T+i/w.o.n+.25),r=rnd(i*131+k*977),q=r();const n=q<.25?0:q<.40?1:q<.82?2:3;for(let j=0;j<n;j++)W.push({d:d+j*.1,mode:'wheel',s:i*4+[0,2,1][j],id:'w'+i+'_'+k+'_'+j,r:r()})}
  const co=R.coaster;if(co&&co.cm){const k=Math.round(co.t0>-1e8?(co.on?co.t0:co.t0+co.dur)*10:0);for(let s=0;s<co.o.n*4;s++){const m=co.cm[s>>2].elements,d=Math.hypot(m[12]-c.x,m[13]-c.y,m[14]-c.z);if(d>70||this.used('coaster',s))continue;const r=rnd(s*31+k*7+3);if(r()<(co.on?.72:.45))W.push({d,mode:'coaster',s,id:'c'+s+'_'+k,r:r()})}}
  const ca=R.carou;if(ca&&Math.hypot(c.x-ca.x,c.z-ca.z)<48){const lap=Math.floor(t/90);for(let i=0;i<ca.o.S.length;i++){const m=ca.mat(i,t).elements,d=Math.hypot(m[12]-c.x,m[13]-c.y,m[14]-c.z),ch=ca.o.S[i][2]<0,r=rnd(i*53+Math.floor(t/90+i*.37)*11+9);if(ch){if(this.party('carou',i))continue;const n=1+Math.floor(r()*2);for(let j=0;j<n;j++)W.push({d:d+3,mode:'carou',s:i*4+j,id:'m'+i+'_'+Math.floor(t/90+i*.37)+'_'+j,r:r()})}else if(!this.used('carou',i*4)&&r()<.42)W.push({d:d+2,mode:'carou',s:i*4,id:'m'+i+'_'+Math.floor(t/90+i*.37),r:r()})}}
  W.sort((a,b)=>a.d-b.d);W.length=Math.min(W.length,this.P.length);const by=new Map(W.map(x=>[x.id,x]));for(const a of this.P)if(a.job&&!by.has(a.job)){a.job=null;a.p.vis=false}const have=new Set(this.P.map(a=>a.job));for(const x of W){let a=this.P.find(a=>a.job===x.id);if(!a){a=this.P.find(a=>!a.job);if(!a)continue;a.job=x.id;a.r=x.r;a.act='';a.p.vis=true}a.mode=x.mode;a.seat=x.s;
   if(x.mode==='coaster'){if(co.on){const e=co.e,v=co.v(e),dn=co.s(e)>150&&v>9;a.wind=v*.035;const up=dn&&a.r<.62&&!co.Z.some(z=>e>z[0]-.6&&e<z[1]);if(up){if(a.act!=='up')a.do('up',99)}else if(a.act==='up')a.acd=0;a.ex=v>9?(a.r<.3?'joy':a.r<.75?'scream':'shut'):a.r<.5?'smile':'wow'}else{a.act='';a.ex='smile';a.wind=0}}
   else{a.wind=0;a.ex=a.r<.6?'smile':'n';a.lk=[Math.sin(t*.3+a.r*9)*.9,.1];if(!a.act&&Math.random()<dt*.05)a.do(['wave','point','photo'][Math.floor(Math.random()*3)],2)}a.tick(dt,cam)}}
}
