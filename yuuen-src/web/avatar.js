// 園に いる 1人：場所・乗り物・しぐさから 姿を 作る（自分・友だち・客 どれも 同じ）
import {T,cl,lerp,damp,ss} from './gfx.js';import {Person} from './people.js';import {STAND,SIT,ACT,gait,mix,over} from './pose.js';
const ang=(a,b,k)=>{let d=(b-a+Math.PI)%(Math.PI*2);if(d<0)d+=Math.PI*2;return a+(d-Math.PI)*k};export {ang};
export class Avatar{
 constructor(A,key,o={}){this.A=A;this.p=new Person(A,key,o);this.o=o;this.key=key;this.pos=this.p.pos;this.yaw=0;this.v=0;this.vx=0;this.vz=0;this.y=0;this.mode='walk';this.seat=0;this.act='';this.at=0;this.ak=0;this.acd=0;this.sk=0;this.ex='n';this.item='';this.look=null;this.air=0;this.lh=0;this.lp=0;this.fem=!['riku','haru','sena'].includes(key);this.G=[0,0]}
 free(){this.p.free();this.hold?.free?.()}
 do(a,t=2.2){this.act=a;this.at=0;this.acd=t}
 face(e,t=2){this.fx=e;this.ft=t}
 // 毎コマ。far＝遠い人は 計算を へらす
 tick(dt,cam){const p=this.p,A=this.A;if(!p.mesh)return;const d=p.pos.distanceTo(cam.position);p.lod(d);p.t+=dt;const sk=d>40?3:d>22?2:1;this.fc=(this.fc||0)+1;let m=null,P;
  if(this.mode!=='walk'){const q=A.R.seatOf(this.mode,this.seat,this);if(q){m=q.m;P=q.P||SIT(p.t,q.y??.46);this.G=q.G||[0,0];if(q.pos)p.pos.copy(q.pos)}}
  if(this.fc%sk&&d>22&&!m)return;const ed=dt*sk;
  if(!P){const v=Math.hypot(this.vx,this.vz);this.v=v;const c=Math.cos(this.yaw),s=Math.sin(this.yaw);const fx=v>.05?(this.vx*c-this.vz*s)/v:0,fz=v>.05?(this.vx*s+this.vz*c)/v:1;p.ph+=v*ed/(lerp(lerp(.30,.60,cl(v/1.7)),1.25,ss(2.3,3.6,v))*2*p.s);this.wk=damp(this.wk||0,cl(v/.5),12,ed);P=mix(STAND(p.t),gait(p.ph,Math.max(v,.35),fx,fz,this.fem),this.wk);const tn=cl((this.yaw-(this.py??this.yaw))/Math.max(ed,.001),-4,4);this.py=this.yaw;this.ln=damp(this.ln||0,-tn*v*.012,8,ed);P.hr=[P.hr[0],P.hr[1],P.hr[2]+this.ln];
   if(this.air>0){const k=cl(this.air*8);P=mix(P,{...P,hip:[0,.0,0],hr:[.12,0,0],HL:[.34,1.16,.06],HR:[-.34,1.16,.06],FL:[.09,.26,.10],FR:[-.09,.18,-.16],fL:[.35,.1,0],fR:[.6,-.1,0]},k)}
   if(this.lh>0){this.lh-=dt;P.hip=[P.hip[0],P.hip[1]-Math.sin(cl(this.lh/.22)*Math.PI)*.10,0];}}
  // しぐさ
  const a=ACT[this.act];if(this.act&&a){this.at+=ed;this.ak=damp(this.ak,this.at>this.acd?0:1,14,ed);if(this.at>this.acd&&this.ak<.02)this.act='';else{let q=a(this.at,this.st||0);if(m&&q.hip)q={...q,hip:undefined,FL:undefined,FR:undefined,fL:undefined,fR:undefined};for(const k in q)if(!q[k])delete q[k];if(m){const o=(P.hip||[0,0,0]);for(const k of['HL','HR'])if(q[k])q[k]=[q[k][0],q[k][1],q[k][2]]}P=over(P,q,this.ak)}}else this.ak=0;
  if(this.item&&!this.act){const q=ACT[this.eat>0?'eat':'carry'](this.et=(this.et||0)+ed);P=over(P,q,1)}
  // 顔の 向き
  let ty=0,tp=0;if(this.look){const h=this.look,q=p.root.matrix,L=h.clone().applyMatrix4(q.clone().invert());ty=cl(Math.atan2(L.x,L.z),-1.1,1.1);tp=cl(-Math.atan2(L.y-1.45,Math.hypot(L.x,L.z)),-.7,.6);if(L.z<-.2)ty=tp=0}else if(this.lk){ty=this.lk[0];tp=this.lk[1]}this.lyy=damp(this.lyy||0,ty,7,ed);this.lpp=damp(this.lpp||0,tp,7,ed);const hd=P.hd||[0,0,0],nk=P.nk||[0,0,0];P.hd=[hd[0]+this.lpp*.65,hd[1]+this.lyy*.6,hd[2]];P.nk=[nk[0]+this.lpp*.35,nk[1]+this.lyy*.4,nk[2]];
  if(m){const g=this.G;P.sp=[(P.sp||[0])[0]+cl(-g[1]*.05,-.2,.25),0,cl(g[0]*.09,-.3,.3)];P.hd=[P.hd[0]+cl(g[1]*.05,-.2,.2),P.hd[1],P.hd[2]+cl(g[0]*.10,-.3,.3)]}
  p.solve(P);p.yaw=this.yaw;p.place(m);if(this.ft>0){this.ft-=ed;p.ex=this.fx}else p.ex=this.ex;p.face(ed);const wv=this.wind||0;p.sway(ed,-this.vx*.0,this.v*1.2*(this.mode==='walk'?1:0),wv);
  const h=this.hold;if(h&&h.mesh){const M=p.bmat('gripR');h.put(M)}}
}
