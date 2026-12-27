// 自分：歩く・走る・とぶ・カメラ
import {T,cl,lerp,damp,ss} from './gfx.js';import {ang} from './avatar.js';
const V3=T.Vector3;
export class Player{
 constructor(A,av){this.A=A;this.av=av;this.cy=Math.PI*.5;this.cp=.08;this.di=2.9;this.dt_=2.9;this.vy=0;this.g=1;this.st=0;this.fv=58;this.sh=0;this.cam=new V3;this.tg=new V3;this.fp={wheel:1,coaster:1,carou:0};this.bob=0;this.off=[0,0]}
 get pos(){return this.av.pos}
 warp(x,z,yaw,y){const p=this.pos;p.set(x,0,z);p.y=y??this.A.walk.floor(x,z,9);this.av.yaw=yaw;this.cy=yaw;this.vy=0;this.g=1;this.av.vx=this.av.vz=0;this.snap=1}
 tick(dt,I){const A=this.A,av=this.av,p=av.pos;this.cy-=I.lx;this.cp=cl(this.cp+I.ly,-1.15,1.25);if(av.mode!=='walk')return this.ride(dt,I);
  // 動き：カメラの 向きが 前
  const c=Math.cos(this.cy),s=Math.sin(this.cy),m=Math.hypot(I.mx,I.my);const run=I.h.run&&m>.5&&!av.slow;const sp=(run?av.sw>0?5.7:4.5:1.95)*Math.min(1,m)*(this.aim?.45:1);const wx=(I.my*s-I.mx*c),wz=(I.my*c+I.mx*s);const k=this.g?(m>.05?(run?7:11):13):2.4;const l=m>.05?m:1;av.vx=damp(av.vx,wx/l*sp,k,dt);av.vz=damp(av.vz,wz/l*sp,k,dt);
  const v=Math.hypot(av.vx,av.vz);if(this.aim)av.yaw=ang(av.yaw,this.cy,1-Math.exp(-14*dt));else if(m>.05&&v>.1)av.yaw=ang(av.yaw,Math.atan2(wx,wz),1-Math.exp(-(this.g?11:3)*dt));
  const y0=p.y;A.walk.move(p,av.vx*dt,av.vz*dt,.27);A.crowd?.push(p);A.parade?.push(p);const f=A.walk.floor(p.x,p.z,p.y);
  if(this.g){if(p.y-f>.42){this.g=0;this.vy=0}else{if(f>p.y+.001)p.y=Math.min(f,p.y+dt*3.2);else p.y=Math.max(f,p.y-dt*3.6)}this.jb=Math.max(0,(this.jb||0)-dt);if(I.d.jump||this.jb>0){this.g=0;this.vy=av.item==='balloon'?4.7:3.55;av.air=.12;A.au.play('jump',{at:p});this.jb=0}}
  else{if(I.d.jump)this.jb=.16;this.vy-=(av.item==='balloon'&&this.vy<0?5:11.5)*dt;p.y+=this.vy*dt;av.air+=dt;if(this.vy<=0&&p.y<=f){const h=this.vy;p.y=f;this.g=1;av.air=0;av.lh=.22;A.au.play('land',{at:p,v:cl(-h/6,.3,1),k:this.mat(p)});A.in.rumble(.1,.25,50)}}
  // 足音
  const ph=av.p.ph*2;if(this.g&&v>.4&&Math.floor(ph)!==Math.floor(this.lp||0))A.au.play('step',{at:p,v:run?1:.55,k:this.mat(p)});this.lp=ph;
  if(av.act&&(m>.3||!this.g)&&!['carry'].includes(av.act)&&av.at>.3)av.acd=0;
  this.follow(dt,v,run)}
 mat(p){const m=this.A.W.mask(p.x,p.z);return p.y>.3?3:m===1?1:m===2?2:m===3||(p.x<-93&&p.z<-0)?3:0}
 follow(dt,v,run){const A=this.A,p=this.pos,cam=A.G.cam;const as=innerWidth/innerHeight,want=this.aim?1.35:lerp(2.9,3.9,cl((1.2-as)/.7));this.dt_=damp(this.dt_,want,6,dt);const c=Math.cos(this.cy),s=Math.sin(this.cy),cp=Math.cos(this.cp),sp=Math.sin(this.cp);const e=this.av.p.s;
  const t=new V3(p.x,(this.sy=this.snap?p.y:damp(this.sy??p.y,p.y,14,dt))+1.42*e,p.z);if(this.snap)this.tg.copy(t);else this.tg.lerp(t,1-Math.exp(-22*dt));const sd=(this.aim?-.42:-.34)*cl(this.di/2.2);const o=this.tg.clone();o.x+=c*sd;o.z-=s*sd;o.y+=.06;
  const q=new V3(o.x-s*cp*this.dt_,o.y+sp*this.dt_,o.z-c*cp*this.dt_);const k=A.walk.ray(o,q,.16);const d=Math.max(.45,this.dt_*k-.05);this.di=this.snap?d:d<this.di?damp(this.di,d,26,dt):damp(this.di,d,3.2,dt);cam.position.set(o.x-s*cp*this.di,Math.max(o.y+sp*this.di,A.W.H?p.y+.14:.2),o.z-c*cp*this.di);
  const lk=o.clone().add(new V3(s*cp,-sp,c*cp).multiplyScalar(6));cam.up.set(0,1,0);cam.lookAt(lk);const fv=(this.aim?46:58)+(run?ss(2,4.5,v)*6:0)+(as<1?8:0);this.fv=damp(this.fv,fv,5,dt);cam.fov=this.fv;this.av.p.u.uNear.value=cl((.95-this.di)/.5);if(this.snap){A.G.re=1;this.snap=0}
  this.av.look=null;const dy=((this.cy-this.av.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;this.av.lk=Math.abs(dy)<1.9?[dy*.55,-(this.cp-.08)*-.35]:[0,0]}
 // 乗っている 時の カメラ：1人称と 後ろから
 ride(dt,I){const A=this.A,av=this.av,cam=A.G.cam;this.st+=0;const M=av.p.root.matrix;const q=new T.Quaternion().setFromRotationMatrix(M),P=new V3().setFromMatrixPosition(M);if(I.d.view){this.fp[av.mode]=!this.fp[av.mode];A.G.re=1;A.au.play('tick')}const f=this.fp[av.mode]??0;
  if(this.rm!==av.mode){this.rm=av.mode;this.cy=av.mode==='wheel'?-.75:av.mode==='carou'?.35:0;this.cp=av.mode==='wheel'?.06:0;A.G.re=1}this.cy=cl(this.cy,-2.5,2.5);
  if(f){const e=av.p.bone('head',[0,.055,.105]);this.hp=e;const back=av.mode==='coaster'&&!I.lx?1:0;if(back)this.cy=damp(this.cy,0,.7,dt);const l=new T.Quaternion().setFromEuler(new T.Euler(this.cp,this.cy+Math.PI,0,'YXZ'));const G=av.G||[0,0];const rl=A.set.roll??1;let Q=q;if(rl<1){const F=new V3(0,0,1).applyQuaternion(q),b=new T.Matrix4().lookAt(new V3(),F.clone().negate(),new V3(0,1,0));Q=new T.Quaternion().setFromRotationMatrix(b).slerp(q,rl)}cam.position.copy(e);cam.quaternion.copy(Q).multiply(l);const v=av.mode==='coaster'?A.R.coaster.v(A.R.coaster.e):0;const sk=(A.set.shake??1)*cl(v/24)*.0035;const t=A.R.t;cam.position.x+=Math.sin(t*61)*sk;cam.position.y+=Math.sin(t*47+1)*sk*1.4-cl((G[1]||0)*.012,-.02,.05);cam.fov=damp(cam.fov,66+cl(v/26)*(A.set.fov??1)*18,4,dt);av.p.u.uNear.value=0;av.p.fp=1}
  else{const up=new V3(0,1,0);const y=Math.atan2(2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y));const near=av.mode==='wheel';const a=near?y+this.cy:y+this.cy;const D=near?1.15:av.mode==='bench'?2.6:av.mode==='carou'?3.0:3.3;const t=P.clone().add(new V3(0,av.mode==='bench'?1.15:av.mode==='carou'?1.85:1.35,0));if(near)t.y-=.12;const c=cam.position;const d=new V3(Math.sin(a)*Math.cos(this.cp),-Math.sin(this.cp),Math.cos(a)*Math.cos(this.cp));if(near){c.copy(t).addScaledVector(d,-D);const mc=A.R.wheel.mat(av.seat>>2,A.R.t);const ct=new V3().setFromMatrixPosition(mc);c.x=cl(c.x,ct.x-.86,ct.x+.86);c.z=cl(c.z,ct.z-.86,ct.z+.86);c.y=cl(c.y,ct.y-1.85,ct.y-.82)}else c.copy(t).addScaledVector(d,-D);cam.up.copy(up);cam.lookAt(t.clone().addScaledVector(d,2.5));cam.fov=damp(cam.fov,near?72:60,4,dt);av.p.u.uNear.value=near?cl((.62-c.distanceTo(t))/.3):0;av.p.fp=0}
  av.lk=[cl(this.cy,-1,1),cl(this.cp,-.5,.5)]}
}
