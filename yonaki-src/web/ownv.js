// 自家の 一杯を 作る時に、手元に 本物の どんぶりを 置いて 見せる
import {T} from './gfx.js';import {BowlV,V,CB,mix,ss,ownLook} from './kitchen.js';
export class OwnV{
 constructor(g,kit){this.g=g;this.kit=kit;this.ck=0;this.pos=CB(3).add(V(0,0,-.02))}
 show(o){this.on=1;const k=[o.t,o.o,o.bw,...o.b].join();ownLook(o);const old=new Set(this.v?this.tp:[]);if(!this.v||k!==this.k){const y=this.v?.o.rotation.y??.5;this.drop();const v=this.v=new BowlV(this.g,'jika',{n:o.bw});v.o.rotation.y=y;v.set(this.pos);v.lv=1;v.amt=.62;v.wob=this.k?1:.2;v.noodle();for(const t of o.tp)v.top(t,1);for(const t in v.tops)if(old.has(t)||!this.k)for(const q of v.tops[t])q.userData.dy=0;this.k=k}
  else{const v=this.v;for(const t in v.tops)if(!o.tp.includes(t)){for(const q of v.tops[t])v.o.remove(q);delete v.tops[t]}for(const t of o.tp)if(!v.tops[t])v.top(t,1)}this.tp=[...o.tp]}
 drop(){if(this.v){this.v.dispose();this.v=null}}
 hide(s){if(!this.on)return;this.on=0;this.k=null;this.drop();ownLook(s.own)}
 tick(dt){const v=this.v;if(!v)return;v.o.rotation.y+=dt*.07;v.tick(dt);if(Math.random()<dt*7)this.kit.pf.steam(this.pos.clone().add(V(0,.09,0)),{w:.13,r:.035,gr:.08,a:.15,vy:.14,l:1.9})}
 cam(c,dt){this.ck+=((this.on?1:0)-this.ck)*(1-Math.exp(-dt*7));if(this.ck<.004)return;const p=this.pos,q=c.quaternion.clone(),L=innerWidth>innerHeight,k=ss(0,1,this.ck),d=L?.66:.92,a=p.clone().add(V(0,d*.80,-d*.60)),t=p.clone().add(V(0,.045,0)),f0=c.position.clone();c.position.copy(a);c.lookAt(t);const th=Math.tan(c.fov*Math.PI/360),r=V(1,0,0).applyQuaternion(c.quaternion),u=V(0,1,0).applyQuaternion(c.quaternion);if(L)a.addScaledVector(r,-.62*d*th*innerWidth/innerHeight);else a.addScaledVector(u,-.50*d*th);c.position.lerpVectors(f0,a,k);c.quaternion.slerp(q,1-k)}
}
