// いっしょに働く人の 姿：仲間・アルバイト・（三人称の時の）自分
import {T} from './gfx.js';import {Person} from './people.js';import {cl,mix,ss} from './body.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const COL=[['藍',[.060,.085,.200],'#6f8fd8'],['柿',[.42,.115,.040],'#f08a4a'],['松',[.055,.17,.080],'#6fc07e'],['山吹',[.52,.30,.045],'#f2c14a'],['藤',[.22,.135,.36],'#b79ae8'],['紅',[.40,.045,.065],'#f0707c']];
// モップの 柄を 両手で にぎる 形：左は 横から、右は 上から。hd＝房の 場所、u＝柄の 向き、(fx,fz)＝体の 前
export function gripMop(hd,u,fx,fz,a=1.12,b=.84){const rx=-fz,rz=fx,o={};for(const [s,l]of[['R',a],['L',b]]){const R=s==='R',sg=R?-1:1,pn=V(rx*sg+fx*.35,R?-1.8:-.35,rz*sg+fz*.35);pn.addScaledVector(u,-pn.dot(u)).normalize();const fd=V().crossVectors(pn,u).normalize();if(fd.x*fx+fd.z*fz<0)fd.negate();o[s]={p:hd.clone().addScaledVector(u,l).addScaledVector(fd,-.078).addScaledVector(pn,-.030),fd,pn,c:[.95,.85,.88,.9,.92]}}return o}
// 房の なびき：上は そのまま、下だけ 動きに おくれる
export function mopHead(o,hd,u,vx,vz){const f=v=>cl(v*.085,-.7,.7),sx=f(vx),sz=f(vz);o.matrix.makeBasis(V(1,0,0),V(sx+u.x*.5,1,sz+u.z*.5),V(0,0,1)).setPosition(hd.x-sx*.1,hd.y,hd.z-sz*.1);o.matrixWorldNeedsUpdate=true}
export const MOPY=.35;   // 手の 高さが これより 低い＝モップの 房の 場所（通信の 形は そのまま）
const HOLD=V(0,1.045,.39);
export class CrewV{
 constructor(g,ppl){this.g=g;this.ppl=ppl;this.L=new Map()}
 // pid の 姿。p={x,z,yaw,pitch,R,L（世界の 手の位置）,act}
 set(pid,who,col,p,h){let q=this.L.get(pid);if(!q){q={pid,who,col,c:{id:7,who,st:'staff',f:{},x:p.x,z:p.z,h:p.yaw,v:0,mood:1,t:0,sit:0,o:{},res:null}};this.L.set(pid,q);this.ppl.load(who).then(m=>{if(this.L.get(pid)!==q)return;const v=q.v=new Person(this.g,m,who);v.o.traverse(x=>{if(x.isMesh&&x.material.name==='p_apron')x.material=q.ap??=this.ppl.mat('apron',{},who)});v.bind(q.c);const c=COL[col%6][1];q.ap&&q.ap.uniforms.uTint.value.set(...c);for(const b of v.bandM||[])b.uniforms.uTint.value.set(...c);q.c.staff=(l,r,M)=>this.hands(q,l,r,M);this.g.dy.add(v.o)}).catch(e=>console.warn(e))}q.p=p;q.h=h;q.see=1;return q}
 drop(pid){const q=this.L.get(pid);if(!q)return;this.L.delete(pid);if(q.mop)this.g.dy.remove(...q.mop);if(q.v){this.g.dy.remove(q.v.o);q.v.end();this.g.dy.remove(q.v.hashi,q.v.lift)}}
 clear(){for(const k of[...this.L.keys()])this.drop(k)}
 // 持っている物の 世界の 位置
 carry(pid){const q=this.L.get(pid);if(!q)return null;const c=q.c;return HOLD.clone().applyAxisAngle(V(0,1,0),c.h).add(V(c.x,0,c.z))}
 hands(q,l,r,M){const inv=M.clone().invert(),h=q.h,p=q.p;if(h&&(h.b||h.d)){const b=HOLD;const f=(sg)=>({p:b.clone().add(V(sg*.118,h.d?.008:.045,-.03)),pole:V(sg*.9,-.9,-.35),fd:V(-sg*.35,.1,.9).normalize(),pn:V(-sg*.85,.25,-.2).normalize(),c:[.05,.4,.42,.44,.46]});return [f(1),f(-1)]}
  const out=[l,r];if(q.mw>.02&&q.mg){const iq=new T.Quaternion().setFromRotationMatrix(inv);for(const [i,k]of[[0,'L'],[1,'R']]){const o=out[i],m=q.mg[k],w=q.mw;out[i]={p:V().lerpVectors(o.p,m.p.clone().applyMatrix4(inv),w),pole:V(i?-.95:.95,-.55,-.15),fd:V().lerpVectors(o.fd,m.fd.clone().applyQuaternion(iq),w).normalize(),pn:V().lerpVectors(o.pn,m.pn.clone().applyQuaternion(iq),w).normalize(),c:w>.5?m.c:o.c||[.3,.3,.3,.3,.3]}}q.wL=q.wR=0;q.pL=q.pR=null;return out}
  for(const [i,k]of[[0,'L'],[1,'R']]){const t=p[k];q['w'+k]=mix(q['w'+k]||0,t?1:0,.22);if(t){const a=V(...t).applyMatrix4(inv);(q['p'+k]??=a.clone()).lerp(a,.4)}const w=q['w'+k];if(w<.01||!q['p'+k])continue;const o=out[i],sg=i?-1:1,a=q['p'+k];const fd=V(a.x*.25,a.y-1.35,Math.max(.15,a.z)).normalize().multiplyScalar(.7).add(V(0,-.12,.5)).normalize();out[i]={p:V().lerpVectors(o.p,a,w),pole:V(sg*.55,-.7,-.6),fd:V().lerpVectors(o.fd,fd,w).normalize(),pn:V().lerpVectors(o.pn,V(-sg*.25,-.95,-.1),w).normalize(),c:[.35,.45,.5,.55,.6]}}return out}
 tick(dt,cam,sim){for(const [k,q]of[...this.L]){if(!q.see){this.drop(k);continue}q.see=0;const c=q.c,p=q.p,e=1-Math.exp(-dt*(p.me?60:13));const ox=c.x,oz=c.z;if(Math.hypot(p.x-c.x,p.z-c.z)>1.6){c.x=p.x;c.z=p.z}else{c.x+=(p.x-c.x)*e;c.z+=(p.z-c.z)*e}
   const vx=(c.x-ox)/Math.max(dt,1e-3),vz=(c.z-oz)/Math.max(dt,1e-3),v=Math.hypot(vx,vz);const f=vx*Math.sin(p.yaw)+vz*Math.cos(p.yaw);c.vd=f<-.25*v?-1:1;c.v=Math.min(v,3);let ty=p.yaw;if(v>.35){const m=Math.atan2(vx*c.vd,vz*c.vd);let d=(m-p.yaw)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;ty=p.yaw+cl(d,-.9,.9)*.7}let d=(ty-c.h)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;c.h+=d*(1-Math.exp(-dt*10));
   const H=1.55;c.look=V(c.x+Math.sin(p.yaw)*2,H+Math.sin(p.pitch||0)*2.2,c.z+Math.cos(p.yaw)*2);this.mop(q,p,dt);const ln=q.mw>.3?.20:p.R||p.L?.16:0,cr=0;c.cr=mix(c.cr||0,cr,1-Math.exp(-dt*6));c.ln=mix(c.ln||0,ln,1-Math.exp(-dt*6));c.t+=dt;if(q.v)q.v.tick(dt,cam,sim)}}
 mop(q,p,dt){const on=!!p.R&&p.R[1]<MOPY,c=q.c;q.mw=mix(q.mw||0,on?1:0,1-Math.exp(-dt*(on?10:7)));const vis=q.mw>.03&&!!q.v;if(!vis){if(q.mop)for(const o of q.mop)o.visible=false;q.mp=null;return}
  if(!q.mop){q.mop=[this.g.item('mopp'),this.g.item('moph')];q.mop[1].matrixAutoUpdate=false;this.g.dy.add(...q.mop)}for(const o of q.mop)o.visible=true;if(on){const a=V(p.R[0],0,p.R[2]);if(!q.mp){q.mp=a;q.mv=V()}else{const b=q.mp.clone();q.mp.lerp(a,1-Math.exp(-dt*(p.me?60:14)));q.mv.lerp(q.mp.clone().sub(b).divideScalar(Math.max(dt,1e-3)),1-Math.exp(-dt*18))}}if(!q.mp)return;
  const fx=Math.sin(c.h),fz=Math.cos(c.h),hd=q.mp.clone();hd.y-=(1-q.mw)*.4;const u=V(c.x+fx*.40-fz*.13,1.13-(1-q.mw)*.5,c.z+fz*.40+fx*.13).sub(hd).normalize();q.mop[0].position.copy(hd);q.mop[0].quaternion.setFromUnitVectors(V(0,1,0),u);mopHead(q.mop[1],hd,u,q.mv.x,q.mv.z);q.mg=gripMop(hd,u,fx,fz,1.14,.86)}
 say(pid,s){const q=this.L.get(pid);if(q&&q.v)q.v.say(s)}
 head(pid){const q=this.L.get(pid);if(!q||!q.v)return null;return q.v.rig.b.head.getWorldPosition(V())}
}
