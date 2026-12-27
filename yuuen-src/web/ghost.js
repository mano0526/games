// 朧館：建物の中へ 歩いて入る。中は 日の光が とどかず、灯りは 動く灯りだけ
// 遊びの 核＝「おぼろさん」は 見ている間は 動かない。灯り火は 目を そらさないと 取れない所に ある
import {T,U,cl,lerp,damp,ss} from './gfx.js';import {$} from './ui.js';
const V3=T.Vector3,M4=T.Matrix4,Q4=T.Quaternion,EU=T.Euler;const TR=(x,y,z,r=0,s=1)=>new M4().makeRotationY(r).scale(new V3(s,s,s)).setPosition(x,y,z);
const WARM=[1,.62,.28],COLD=[.45,.9,.8],RED=[1,.16,.10];
export class Ghost{
 constructor(A,g){this.A=A;this.g=g;const o=this.o=A.W.J.meta.ghost;if(!o)return;this.d=0;this.t=0;const P=A.game?.fair?.P||g.fair.P;this.P=P;const t0=A.G.time.bind(A.G);A.G.time=h=>{t0(h);this.save()};this.save();
  A.extra.push(this);this.B=[-57.7,-42.0,48.3,67.7]}
 save(){this.b={s:U.uSunC.value.clone(),k:U.uSky.value.map(v=>v.clone()),b:U.uBou.value.clone(),l:U.uLa.value,g:U.uSg.value.clone(),f:U.uFg.value.x,h:U.uHz.value.clone()};if(this.d>0)this.apply()}
 // 中の 暗さ：入口から 2.4m で なれる
 apply(){const k=1-this.d*.988,b=this.b;U.uSunC.value.copy(b.s).multiplyScalar(k);b.k.forEach((v,i)=>U.uSky.value[i].copy(v).multiplyScalar(k));U.uBou.value.copy(b.b).multiplyScalar(k);U.uLa.value=b.l*(1-this.d);U.uSg.value.copy(b.g).multiplyScalar(k);U.uFg.value.x=lerp(b.f,.012,this.d);U.uHz.value.copy(b.h).multiplyScalar(k)}
 has(p){const B=this.B;return p.x>B[0]&&p.x<B[1]&&p.z>B[2]&&p.z<B[3]&&p.y<3.2}
 begin(){const o=this.o,P=this.P;this.on=1;this.t=0;this.L={};this.n=0;this.sc=0;this.H=[];const u=(n,q)=>{const h=P.get(n,q);this.H.push(h);return h};this.dl=o.doll.map((d,i)=>({p:d,b:u('dollb'),h:u('dollh'),r:(i*37%11-5)*.07,x:0,f:0}));this.hd=o.shoji.flatMap((s,i)=>[-.45,.05,.5].map((x,j)=>({p:[s[0]+x,.75+((i*3+j*5)%4)*.33,58.1],h:u('ghand'),k:0,i})));this.ob=u('oboro');this.ob.visible=false;this.ch=[[-47.5,2.05,65.0],[-50.6,2.15,66.2],[-53.6,2.0,65.1]].map(p=>({p,h:u('chochin'),a:0,w:0}));this.tm=o.tomo.map(p=>({p,h:u('tomo'),k:1}));this.lp=o.lamp.map(p=>({p,v:1}));this.sb=null;this.z=0;this.ck=0}
 stop(){for(const h of this.H||[])this.P.put(h);this.H=[];this.on=0;const e=$('#eye');if(e)e.className=''}
 jump(k,o={}){const A=this.A;if(this.L[k])return;this.L[k]=1;this.sc++;const av=A.me.av;A.au.play(o.s||'sting',{v:o.v??.8});this.shk=o.p??1;A.in.rumble(o.p??1,.7,o.p>.6?420:180);av.face(o.p>.5?'scream':'wow',1.8);if(o.p>.5){av.do('scared',1.5);this.g.say(av,'scare')}}
 tick(t,dt){const A=this.A;if(!this.o||!A.me)return;const av=A.me.av,p=av.pos,cam=A.G.cam;const inn=A.mode==='play'&&av.mode==='walk'&&this.has(p)&&this.has(cam.position);const ex=cl(Math.min((-42-p.x)/2.4,1));this.d=inn?damp(this.d,ss(0,1,ex),9,dt):damp(this.d,0,12,dt);if(!inn&&this.d<.02)this.d=0;if(this.d>0||this.ld>0)this.apply();this.ld=this.d;
  if(this.has(p)&&!this.on&&av.mode==='walk'&&A.mode==='play'){this.begin();A.au.play('creak',{v:.7});if(p.z>62){this.z=9;}else A.ui.cap('朧館','灯り火を 五つ',2600)}else if(this.on&&!this.has(p)){const fin=p.z>62&&this.z>=4&&this.z<9;this.stop();if(fin)this.end()}
  if(!this.on)return;this.t+=dt;const T_=this.t,k=v=>v,fw=new V3(0,0,-1).applyQuaternion(cam.quaternion);const lane=p.z<53?1:p.z<58?2:p.z<63?3:4;if(lane>this.z&&this.z<9)this.z=lane;
  this.shk=damp(this.shk||0,0,3.2,dt);if(this.shk>.02){cam.rotateZ(Math.sin(T_*47)*.03*this.shk);cam.rotateX(Math.sin(T_*61)*.02*this.shk)}
  const sees=(x,y,z,c=.62)=>{const d=new V3(x,y,z).sub(cam.position),l=d.length();return d.dot(fw)/l>c&&Math.sign((z-53))===Math.sign(cam.position.z-53)};
  const F=(s,q=1)=>.86+.10*Math.sin(T_*11*q+s*3)+.06*Math.sin(T_*23*q+s*7);const add=(...a)=>A.lamps.add(...a);
  // 自分の まわりは うっすら 見える
  add(p.x-fw.x*.3,1.9,p.z-fw.z*.3,4.2,COLD,.9);
  // 1：通りすぎると うしろの 燭台から 消えていく
  this.lp.forEach((l,i)=>{const q=l.p;if(q[2]<53){if(p.x<q[0]-1.0&&lane===1&&l.v===1){l.v=.99;A.au.play('breath',{v:.4,at:{x:q[0],y:2,z:q[2]}})}if(l.v<1&&l.v>0)l.v=Math.max(0,l.v-dt*3);if(lane<=2)add(q[0],q[1],q[2]-.12,5.2,WARM,9*l.v*F(i))}else if(lane>=3){const c=this.L.ob?RED:WARM;add(q[0],q[1],q[2]-.12,5.6,c,(this.L.ob?8.5:8.5)*F(i,this.L.ob?2.2:1))}});
  if(lane===1&&p.x<-53.6&&!this.L.clock){this.jump('clock',{s:'bell',v:.7,p:.35});A.au.play('chain',{v:.4})}
  // 肖像の 目が 追う
  this.eye??=this.o.eye;
  // 2：人形が こちらを 向く。まん中を すぎると 1つ 落ちる
  if(lane<=3){const near=lane===2;if(near)add(-50,2.65,55.6,6.5,[.75,.85,1],8*(this.L.fall&&T_-this.ft<.5?Math.random():1));add(-46.4,1.1,56.6,2.6,COLD,.7);
   this.dl.forEach((d,i)=>{const q=d.p;const a=Math.atan2(p.x-q[0],p.z-q[2]);if(near){const s=sees(q[0],q[1],q[2],.8);if(!s||d.on){d.x=damp(d.x,cl(a,-1.4,1.4),d.on?3:9,dt);}if(T_%9<dt&&s)d.on=1}if(d===this.dl[7]&&near&&p.x>-50.4&&!this.L.fall){this.L.fall=1;this.sc++;this.ft=T_;d.v=-.2;d.z=.10;this.jump('fall2',{s:'knock',p:.7});A.au.play('laugh',{v:.45,at:{x:q[0],y:1,z:q[2]},r:1.3})}if(d.v!==undefined&&q[1]+d.f>.05){d.v-=9.8*dt;d.f=Math.max(.05-q[1],d.f+d.v*dt);d.z=Math.min(.75,d.z+dt*1.6);d.tl=Math.min(1.5,(d.tl||0)+dt*6);if(q[1]+d.f<=.05){A.au.play('fall',{v:.8});A.in.rumble(.6,.3,120)}}
    const B=TR(q[0],q[1]+d.f,q[2]+(d.z||0),d.r,1.25).multiply(new M4().makeRotationX(d.tl||0));A.W.set(d.b,B);A.W.set(d.h,B.clone().multiply(new M4().makeTranslation(0,.118,0)).multiply(new M4().makeRotationY(d.x-d.r)))})}
  // 3：障子から 手。井戸から おぼろさん
  if(lane>=2){const nr=lane===3;for(const h of this.hd){const w=nr&&Math.abs(p.x-h.p[0]+.4)<1.5&&this.t>1;if(w&&h.k<.05&&!h.dn){h.dn=1;A.au.play('knock',{v:.5,at:{x:h.p[0],y:1,z:58}});if(!this.L.hand)this.jump('hand',{s:'sting',v:.6,p:.75})}h.k=damp(h.k,w?1:0,w?13:3,dt);h.h.visible=h.k>.02;A.W.set(h.h,TR(h.p[0],h.p[1]+Math.sin(T_*5+h.p[0]*9)*.02,58.12-.02+.0,0).multiply(new M4().makeTranslation(0,0,-.62+h.k*.72)).multiply(new M4().makeRotationZ(Math.sin(T_*6+h.p[0])*.14)))}
   if(nr){const L=this.o.shoji;for(const i of[0,3]){const s=L[i];add(s[0],1.3,58.75,4.2,[1,.72,.42],6*F(i))}add(-52.6,1.35,61.4,4.6,COLD,8*F(3,.4))}
   const w=this.o.well;if(nr&&p.x<-49.6&&!this.L.rise){this.L.rise=1;this.rt=0;this.ob.visible=true;A.au.play('drip');A.au.play('groan',{v:.6,at:{x:w[0],y:1,z:w[2]}})}
   if(this.L.rise&&!this.L.ob){this.rt+=dt;const u=ss(0,2.6,this.rt);const y=lerp(-1.6,-.02,u);const a=Math.atan2(p.x-w[0],p.z-w[2]);A.W.set(this.ob,TR(w[0],y+.42,w[2],a));if(this.rt>1.5&&!this.L.rs)this.jump('rs',{s:'sting',v:.8,p:.9});if(lane===4&&p.x>-53.2){this.L.ob=1;this.op={x:-55.8,z:62.2};A.au.play('thud',{v:.8});A.au.play('heart',{v:.8});A.ui.cap('見ている間は','止まる',2600)}}}
  // 4：おぼろさんが 追ってくる。見ている間は 止まる
  if(this.L.ob&&lane===4){const o=this.op,dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz);const s=sees(o.x,1.4,o.z,.55)&&!this.shut;if(!s){const v=this.shut?3.0:2.15;if(d>.75){o.x+=dx/d*v*dt;o.z+=dz/d*v*dt;if(o.x<-55&&o.z<64)o.z=Math.min(65.5,o.z+v*dt)}this.sp=(this.sp||0)+dt;if(this.sp>.55){this.sp=0;A.au.play('step',{k:3,v:.8,at:{x:o.x,y:0,z:o.z}})}}else if(this.ls===0)A.au.play('creak',{v:.35,r:1.5,at:{x:o.x,y:1,z:o.z}});this.ls=s?1:0;const a=Math.atan2(dx,dz);A.W.set(this.ob,TR(o.x,0,o.z,a));add(o.x+dx/d*.5,1.2,o.z+dz/d*.5,3.2,COLD,4.5);this.hb=(this.hb||0)-dt*(1+cl(1-d/7)*1.6);if(this.hb<0){this.hb=1.15;A.au.play('heart',{v:cl(1.1-d/11,.25,1)});A.in.rumble(cl(1-d/8)*.8,0,90)}
   if(d<.85&&!this.ct){this.ct=1;this.L.gg=0;delete this.L.catch_;this.jump('catch_',{s:'sting',v:1,p:1});A.au.play('laugh',{v:.7});A.ui.fade(()=>{A.me.warp(-55.4,65.5,Math.PI/2);this.op={x:-55.8,z:61.0};const f=this.tm.find(q=>q.k===0&&q.got);if(f){f.k=1;f.got=0;this.n--;A.ui.toast('灯り火を 1つ 返された')}},220).then(()=>{this.ct=0})}
   for(const c of this.ch){const w=Math.hypot(p.x-c.p[0],p.z-c.p[2])<1.5;if(w&&!c.w){c.w=1;c.v=2.6;A.au.play('laugh',{v:.5,r:.8,at:{x:c.p[0],y:2,z:c.p[2]}});if(!this.L.cho)this.jump('cho',{s:'knock',v:.8,p:.55})}c.v=(c.v||0)-c.a*26*dt-(c.v||0)*.9*dt;c.a+=c.v*dt;A.W.set(c.h,new M4().compose(new V3(c.p[0],c.p[1]+.75-.25*(c.w?1:.0),c.p[2]),new Q4().setFromEuler(new EU(c.a*.5,Math.PI/2*(p.x>c.p[0]?1:-1),c.a,'YXZ')),new V3(1.25,1.25,1.25)).multiply(new M4().makeTranslation(0,-.75,0)));add(c.p[0],c.p[1]+.1,c.p[2],3.6,[1,.42,.14],5*F(c.p[0]))}}
  // 灯り火を ひろう
  for(const q of this.tm){const d=Math.hypot(p.x-q.p[0],p.z-q.p[2]);q.h.visible=q.k>0;if(q.k>0){if(Math.abs(q.p[2]-p.z)<4.5)add(q.p[0],q.p[1]+.12,q.p[2],2.6,COLD,3*F(q.p[0],.6));A.W.set(q.h,TR(q.p[0],q.p[1]+Math.sin(T_*2+q.p[0])*.04,q.p[2],T_,1+Math.sin(T_*3)*.05));if(d<1.05){q.k=0;q.got=1;this.n++;A.au.play('gold',{v:.8,r:.9+this.n*.06});A.in.rumble(.3,.5,120);A.ui.cap(this.n+' / 5','灯り火',1100);A.me.av.face('star',1.2)}}}
  if(this.n)add(p.x+.3,1.25,p.z,2.2+this.n*.45,COLD,.6+this.n*.4);
  // 目を とじる
  const sh=!A.ui.modal&&A.in.I.h?.hand&&!av.fd;if(sh!==!!this.shut){this.shut=sh?1:0;let e=$('#eye');if(!e){e=document.createElement('div');e.id='eye';document.body.append(e)}e.className=sh?'on':'';A.au.play('breath',{v:.3})}
  this.am=(this.am??4)-dt;if(this.am<0){this.am=5+Math.random()*7;const s=['creak','drip','chain','groan','glass'][Math.floor(Math.random()*5)];A.au.play(s,{v:.22,at:{x:p.x+(Math.random()-.5)*9,y:2,z:p.z+(Math.random()-.5)*6}})}}
 end(){const A=this.A,n=this.n,c=3+n*3;this.g.stamp('ghost','朧館');A.sv.get(c);A.sv.n('ghost');const nw=A.sv.best('ghost',n);if(n===5)A.sv.d.find.oboro=1;A.sv.put();A.au.play(n===5?'win':'top');A.ui.cap(n===5?'灯り火 五つ！':'出られた…',`灯り火 ${n}　＋${c}枚`,3000);A.me.av.face(n>=3?'joy':'cry',3);A.me.av.do(n>=4?'yay':'think',2);setTimeout(()=>this.g.say(A.me.av,'rel',{t:.8}),A.test?0:900)}
}
