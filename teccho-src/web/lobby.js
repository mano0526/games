// ホームと 部屋の 背景：いま えらんでいる 銃を 持った 兵士が、戦場に 立って 待っている
import * as T from 'three';import {Body,attGun,skinGun} from './rig.js';import {COL} from './feat.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
// 場所ごとの カメラ：位置・向き（度）
const CAM={harbor:[-19.4,1.5,4.9,-73,1.5],dock:[-20.9,4.95,10.9,-60,-1],hall:[-22.6,1.5,1.2,-82,0],yard:[-37.4,1.5,5.2,-84,2],metro:[-27.8,2.6,7.0,-82,-1],quarry:[-28.8,1.5,6.2,-78,3],slope:[-12,1.5,14.2,-52,4],pier:[-13.6,1.5,-3.2,-150,3],funa:[-13.2,1.5,-6.4,-60,3]};const CK=c=>CAM[c.map]?c.map:'harbor';
export class Lobby{
 constructor(g,ph){this.g=g;this.ph=ph;this.M=new Map();this.t=0;this.on=0}
 // L：[{id,name,team,w,at,col}] 先頭が 自分
 set(L){const key=L.map(m=>m.id+m.team).join();for(const [k,o] of this.M)if(!L.some(m=>m.id+'/'+m.team===k)){o.b.dispose();this.M.delete(k)}
  const n=L.length;L.forEach((m,i)=>{const k=m.id+'/'+m.team;let o=this.M.get(k);if(!o){o={b:new Body(this.g,m.team,m.w),x:null,ph:Math.random()*9,fl:0};o.b.aim=-.35;this.M.set(k,o)}if(o.b.w!==m.w){o.b.setGun(m.w);o.fl=.55}const gk=m.w+(m.at||'')+(m.col||0)+'p'+(m.pt||0);if(o.gk!==gk){o.gk=gk;const G=o.b.guns[m.w];try{attGun(G,m.at||null);skinGun(G,COL[m.col||0][1],m.pt||0)}catch(e){}}o.m=m;
   const c=Math.min(n,3);o.to=n===1?[3.15,.95]:i<3?[4.5,.05+i*(c>2?.80:.95)]:[5.7,.35+(i-3)*.80]});this.key=key}
 clear(){for(const o of this.M.values())o.b.dispose();this.M.clear();this.on=0}
 hide(){for(const o of this.M.values())o.b.show(false);this.on=0}
 cam(cam,dt,asp){this.t+=dt;const C=CAM[CK(this.ph.C)],t=this.t;const nar=Math.max(1,1.6/asp);cam.fov=36*Math.min(1.25,nar);cam.position.set(C[0]+Math.sin(t*.21)*.05,C[1]+Math.sin(t*.33)*.02,C[2]+Math.cos(t*.17)*.05);cam.rotation.set((C[4]+Math.sin(t*.27)*.15)*Math.PI/180,(C[3]+Math.sin(t*.19)*.35)*Math.PI/180,0,'YXZ')}
 // 顔と 銃が 見えるように、左の前から 灯りを 当てる
 light(F,D,tod){const C=CAM[CK(this.ph.C)],a=C[3]*Math.PI/180;const n=this.M.size,x=C[0]-Math.cos(a)*1.1,z=C[2]+Math.sin(a)*1.1,y=C[1]+1.1;F.set(x,y,z,n?(tod?34:46)*(n>1?2.2:1):0);const L=[...this.M.values()].filter(o=>o.p);if(L.length){const q=k=>L.reduce((a,o)=>a+o.p[k],0)/L.length;D.set(q('x')-x,q('y')+1.25-y,q('z')-z).normalize()}}
 step(dt,cap){this.on=1;const C=CAM[CK(this.ph.C)],a=C[3]*Math.PI/180;const f=[-Math.sin(a),-Math.cos(a)],r=[Math.cos(a),-Math.sin(a)];let i=0;for(const o of this.M.values()){const [d,s]=o.to,x=C[0]+f[0]*d+r[0]*s,z=C[2]+f[1]*d+r[1]*s,y=this.ph.ground(x,z,C[1]-1.2,.05,.9);o.p=V(x,y,z);const tc=Math.atan2(-(C[0]-x),-(C[2]-z));const t=this.t+o.ph;o.fl=Math.max(0,o.fl-dt);
   const look=Math.sin(t*.23)*.5+Math.sin(t*.61)*.18;o.b.show(true);o.b.pose({x,y,z,vx:0,vz:0,yaw:tc+.72+Math.sin(t*.31)*.05,pitch:-.05+Math.sin(t*.47)*.04-o.fl*.5,crouch:0,sprint:0,reload:0,air:0,look,gy:(a,b,c)=>this.ph.ground(a,b,c,.03,.45)},dt);const c=cap[i++];if(c)c.set(x,y,z,1.8)}for(;i<8;i++)if(cap[i])cap[i].w=0}
}
