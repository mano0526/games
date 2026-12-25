// ロボットの 考え（試験だけで使う）
import {V3,clamp} from '../web/core.js';import {RIVER,river} from '../web/stages.js';
export function mkThink(sk=.6){let ta=0,av=null,i=0;return(S,dt)=>{i++;const m=S.me,st=S.stage;const c={p:0,r:0,y:0,t:0};if(!m.alive||S.over)return c;
let d=null,hg=0;const g=S.lock.t;let th=null;for(const q of S.ms)if(q.tgt===m&&!q.lost&&q.p.distanceTo(m.p)<1300)th=q;
   if(th&&Math.random()<sk+.3){d=th.d.clone().cross(new V3(0,1,0));if(d.dot(m.f)<0)d.negate();d.y=.3;hg=1}
   else if(st.id===4&&S.ph<2){const k=Math.min(RIVER.length-1,river(m.p.x,m.p.z)+1),q=RIVER[k];d=new V3(q[0]-m.p.x,q[2]+190-m.p.y,q[1]-m.p.z);c.t=clamp((210-m.sp)/40,-1,1)}
   else if(g){d=g.p.clone().addScaledVector(g.v,Math.min(1.2,S.lock.D/1200)).sub(m.p);const D=d.length();c.t=g.kind==='jet'?clamp((g.sp+(D-500)*.15-m.sp)/50,-1,1):clamp((230-m.sp)/50,-1,1);if(g.kind!=='jet'&&(D<420||(D<1300&&d.angleTo(m.f)>.9)||(av&&D<2100))){av=av||m.f.clone().setY(.12);d=av.clone()}else av=null;if(d.angleTo(m.f)>1)hg=1;if(D<1300&&d.angleTo(m.f)<.06)c.gun=1;ta-=dt;if(S.lock.on&&ta<0&&D<2600-sk*800){c.msl=1;ta=1.6-sk}}
   if(!d)d=m.f.clone().setY(0);
   let up=0;for(const q of st.id===4&&S.ph<2?[2.5]:[.8,1.6,2.5,3.6,5]){const x=S.g(m.p.x+m.v.x*q,m.p.z+m.v.z*q)+(st.id===4&&S.ph<2?40:80)-(m.p.y+m.v.y*q);if(x>0)up=Math.max(up,q<3?.8:.45)}if(up){d.normalize();d.y=Math.max(d.y,up)}
   if(Math.hypot(m.p.x-S.center.x,m.p.z-S.center.z)>S.R*.93)d.set(S.center.x-m.p.x,0,S.center.z-m.p.z);
   d.normalize();d.x+=(1-sk)*.03*Math.sin(i*.03);if(S.boss&&S.boss.alive){const b=S.boss.p.clone().sub(m.p);if(b.length()<420&&b.dot(m.f)>0){d.copy(b).negate().normalize();d.y+=.6;d.add(m.f)}}
   if(S.easy){const l=d.clone().applyQuaternion(m.q.clone().invert());const fx=Math.atan2(m.f.x,-m.f.z),dx=Math.atan2(d.x,-d.z);let e=dx-fx;e=Math.atan2(Math.sin(e),Math.cos(e));c.r=clamp(e*1.6,-1,1);c.p=clamp((Math.asin(clamp(d.y,-1,1))-Math.asin(clamp(m.f.y,-1,1)))*2.5,-1,1);c.hg=hg}
   else{m.steer(d);c.p=m.i.p;c.r=m.i.r;c.y=m.i.y;c.hg=hg}
   if(S.gauge>=100&&S.foes().length>1)c.sp=1;if(th&&S.flares&&Math.random()<.01)c.flare=1;return c}}
if(typeof window!=="undefined")window.__mkThink=mkThink;
