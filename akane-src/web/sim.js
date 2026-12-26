// ルールだけ（画面なし）：飛び方・武器・敵の考え・作戦の進行。node でも動く
import {T,V3,Q4,clamp,lerp,damp,rnd,sstep} from './core.js';
const AX_=new V3(1,0,0),AY=new V3(0,1,0),AZ=new V3(0,0,1),t1=new V3(),t2=new V3(),t3=new V3(),t4=new V3(),q1=new Q4(),qi=new Q4();
export const DIF=[
 {n:'やさしい',dmg:.35,tok:[9,16],mt:.70,lock:.6,ehp:.75,ag:.55,slk:1.6,aim:.25,gun:.35,heal:1.6},
 {n:'ふつう',dmg:1,tok:[4,8.5],mt:1.02,lock:1,ehp:1,ag:.70,slk:.8,aim:.55,gun:.7,heal:1},
 {n:'むずかしい',dmg:1.5,tok:[2.8,6],mt:1.32,lock:1.15,ehp:1.2,ag:.95,slk:0,aim:.85,gun:1,heal:.6}];
// 機体ごとの クセ（わざと 平らにしない）
export const PERF={
 yata:{pr:.80,rr:3.1,yr:.34,ac:105,br:120,min:62,max:640,cr:250},
 nosu:{pr:.66,rr:2.8,yr:.3,ac:60,br:70,min:80,max:430,cr:240},
 ace:{pr:.76,rr:3.2,yr:.34,ac:80,br:95,min:70,max:560,cr:290},
 taka:{pr:.05,rr:.3,yr:.1,ac:6,br:8,min:120,max:210,cr:165}};
let uid=1;
export class Craft{
 constructor(S,o){Object.assign(this,{S,id:uid++,team:1,kind:'jet',type:'nosu',perf:'nosu',name:'ノスリ',p:new V3(),q:new Q4(),d:new V3(0,0,-1),v:new V3(),sp:250,hp:100,r:11,i:{p:0,r:0,y:0,t:0,hg:0},w:new V3(),f:new V3(0,0,-1),u:new V3(0,1,0),rt:new V3(1,0,0),alive:true,ab:.3,hgT:0,stall:0,dmgT:9,flare:2,ai:{m:'',t:0,n:0,cd:rnd(2,5),gun:0},rail:0,sc:100},o);this.mhp=this.hp;this.P=PERF[this.perf];this.axes();this.d.copy(this.f);this.v.copy(this.f).multiplyScalar(this.sp)}
 axes(){this.f.set(0,0,-1).applyQuaternion(this.q);this.u.set(0,1,0).applyQuaternion(this.q);this.rt.set(1,0,0).applyQuaternion(this.q)}
 look(dir){const m=new T.Matrix4().lookAt(new V3(),dir,AY);this.q.setFromRotationMatrix(m);this.axes();this.d.copy(this.f);this.v.copy(this.f).multiplyScalar(this.sp);return this}
 fly(dt){const i=this.i,P=this.P,s=this.sp;
  if(this.stall){if(s>112)this.stall=0}else if(s<P.min+14&&this.kind==='jet'&&this.type!=='taka')this.stall=1;
  let c=clamp(s/165,.32,1)*(s>330?lerp(1,.60,clamp((s-330)/300)):1);if(this.stall)c*=.35;
  const hg=this.hg=i.hg&&Math.abs(i.p)>.3&&s>120&&!this.stall;this.hgT=hg?this.hgT+dt:Math.max(0,this.hgT-dt*2);
  const wx=i.p*(i.p>0?1:.62)*P.pr*c*(hg?1.8:1),wz=-i.r*P.rr*clamp(c+.15,0,1),wy=-i.y*P.yr*c;
  const w=this.w;w.x+=(wx-w.x)*damp(5.5,dt);w.z+=(wz-w.z)*damp(7.5,dt);w.y+=(wy-w.y)*damp(5,dt);
  q1.setFromAxisAngle(AX_,w.x*dt);this.q.multiply(q1);q1.setFromAxisAngle(AY,w.y*dt);this.q.multiply(q1);q1.setFromAxisAngle(AZ,w.z*dt);this.q.multiply(q1);
  // 傾けると 自然に そちらへ 流れる
  q1.setFromAxisAngle(AY,this.rt.y*.10*dt*(this.kind==='jet'?1:0));this.q.premultiply(q1);
  if(this.stall){t1.set(this.f.x,this.f.y-.9*dt*2,this.f.z).normalize();q1.setFromUnitVectors(this.f,t1);this.q.premultiply(q1)}
  this.q.normalize();this.axes();
  let a=i.t>0?P.ac*i.t*(1-s/P.max):i.t<0?P.br*i.t*clamp((s-P.min)/90,0,1):this===this.S.me?clamp(((this.cr??P.cr)-s)*.4,-34,34):clamp((P.cr-s)*.22,-16,16);
  a-=9.8*this.f.y*(this.type==='taka'?0:1.5);a-=Math.abs(w.x)*(hg?74:15)*clamp(s/250,0,1.4);this.sp=clamp(s+a*dt,45,P.max*1.12);
  this.d.lerp(this.f,damp(hg?2.3:4.6,dt)).normalize();this.v.copy(this.d).multiplyScalar(this.sp);this.p.addScaledVector(this.v,dt);
  this.ab+=((i.t>0?1:i.t<0?.0:.30)-this.ab)*damp(4,dt);this.dmgT+=dt}
 // 行きたい向きへ 舵を切る（人と同じ操作だけで 飛ぶ）
 steer(dir,o={}){const l=t4.copy(dir).applyQuaternion(qi.copy(this.q).invert()),i=this.i;const off=Math.acos(clamp(-l.z,-1,1)),re=Math.atan2(l.x,l.y),k=o.k??1;
  if(off>.05){i.r=clamp(re*1.7,-1,1);i.p=clamp(off*2.6,0,1)*clamp(Math.cos(re)*1.5,0,1)*k;i.y=clamp(l.x*1.5,-1,1)}else{i.r=clamp(this.rt.y*1.6+(this.u.y<0?1:0),-1,1);i.p=clamp(l.y*7,-1,1)*k;i.y=clamp(l.x*7,-1,1)}
  i.hg=o.hg?1:0;return off}
 speed(v){const e=v-this.sp;this.i.t=e>14?clamp(e/50,.3,1):e<-14?clamp(e/50,-1,-.3):0}
}
export class Ground{constructor(S,o){Object.assign(this,{S,id:uid++,team:1,kind:'gnd',type:'sam',name:'',p:new V3(),q:new Q4(),v:new V3(),hp:60,r:11,alive:true,yaw:0,t:rnd(1,4),sc:60},o);this.mhp=this.hp}}
export const GTYPE={sam:{name:'対空ミサイル',hp:45,sc:120,r:12,s:1.7},radar:{name:'レーダー',hp:60,sc:160,r:13,s:1.7},fuel:{name:'燃料タンク',hp:70,sc:120,r:15,s:1.25,boom:2.6},hangar:{name:'格納庫',hp:110,sc:180,r:24,s:1.25,boom:2.2},aagun:{name:'対空砲',hp:30,sc:80,r:10,s:1.9},hq:{name:'司令部',hp:160,sc:300,r:24,s:1.4,boom:2.4},truck:{name:'輸送車',hp:20,sc:50,r:10,s:1.7},frigate:{name:'護衛艦',hp:400,sc:0,r:45,s:1},cargo:{name:'貨物船',hp:400,sc:0,r:60,s:1}};
class Msl{constructor(S,o){Object.assign(this,{S,id:uid++,p:new V3(),d:new V3(),sp:300,max:820,tr:1.5,t:0,l:8,dmg:55,lost:false,tgt:null,team:0},o)}
 step(dt){this.t+=dt;this.sp+=(this.max-this.sp)*damp(1.5,dt);const g=this.tgt,S=this.S;if(g&&!g.alive)this.lost=true;
  if(g&&!this.lost){t1.copy(g.p).sub(this.p);const D=t1.length();t1.addScaledVector(g.v,Math.min(D/this.sp,1.3)*.92).normalize();const a=this.d.angleTo(t1);
   if(a>1.2&&this.t>.7&&D<900){this.lost=true;this.why??=this.D0>1500?'遠すぎた。もっと 近くで':'ふり切られた'}else if(a>1e-4){const k=Math.min(1,this.tr*(this.t<.25?.3:1)*dt/a);this.d.lerp(t1,k).normalize()}
   if(g===S.me&&!this.lost){this.D=D;if(D<780&&S.me.hgT>.18&&S.me.d.angleTo(this.d)>.42){this.lost=true;S.dodge(this)}}}
  t2.copy(this.p);this.p.addScaledVector(this.d,this.sp*dt);if(this.lost)this.d.y-=.12*dt;
  if(g&&g.alive){const R=(this.team===0?13:9)+(g.kind==='jet'?0:g.r*.6);if(seg(t2,this.p,g.p)<R&&(!this.lost)){S.hit(g,this.dmg,this.src,'msl',this.p);this.boom(1,0,1);return false}}
  if(this.team===0)for(const c of S.tg)if(c!==g&&c.team!==this.team&&c.alive&&!c.hide&&c.kind!=='jet'&&seg(t2,this.p,c.p)<c.r){S.hit(c,this.dmg,this.src,'msl',this.p);this.boom(1,0,1);return false}
  if(this.p.y<S.g(this.p.x,this.p.z)+1){this.boom(.8,1);return false}if(this.t>this.l){this.boom(.5);return false}return true}
 boom(s,gnd,hit){if(!hit&&this.src===this.S.me&&this.tgt&&(this.tgt.alive||this.why))this.S.ev('miss',{why:this.why||(gnd?'地面に 当たった':this.D0>1500?'遠すぎた。もっと 近くで':'ふり切られた')});this.S.ev('boom',{p:this.p.clone(),s,gnd,v:this.d.clone().multiplyScalar(60)})}}
function seg(a,b,c){t3.copy(b).sub(a);const l=t3.lengthSq();const k=l?clamp((c.x-a.x)*t3.x/l+(c.y-a.y)*t3.y/l+(c.z-a.z)*t3.z/l):0;return Math.hypot(a.x+t3.x*k-c.x,a.y+t3.y*k-c.y,a.z+t3.z*k-c.z)}
export const HQ=new V3();
// 機銃：弾の速さ・とどく距離。手助けの強さ：cone＝弾が まがってでも 当たりに行く角度、pull＝機首が よる角度、rate＝よる速さ（ラジアン/秒）
export const GUN={v:1250,r:1500};export const HELP=[{cone:.022,pull:0,rate:0,bend:0,n:'なし'},{cone:.08,pull:.17,rate:.38,bend:.10,n:'ひかえめ'},{cone:.15,pull:.36,rate:.80,bend:.30,n:'しっかり'}];const TA={d:new V3(),p:new V3(),D:0,a:0};
export class Sim{
 constructor(o){Object.assign(this,{dif:1,easy:false,help:null,env:null,ev(){},stage:null,ph:0},o);this.D=DIF[this.dif];this.help??=this.easy?2:1;this.st={score:0,shot:0,hitm:0,gun:0,gunh:0,kill:0,gk:0,dodge:0,dmg:0,close:0,t:0,best:0};this.reset()}
 g(x,z){return this.env.g(x,z)}
 reset(){this.t=0;this.cr=[];this.gr=[];this.ms=[];this.bl=[];this.tg=[];this.fl=[];this.boss=null;this.q=[];this.over=0;this.tok=rnd(5,8);this.lock={t:null,k:0,on:false,cd:0};this.aim={t:null,D:9e9,a:9,d:new V3(),p:new V3(),in:0};this.want=0;this.offT=0;this.rails=[0,0];this.gauge=0;this.sp=null;this.flares=3;this.flT=0;this.gunCd=0;this.warn=0;this.combo=0;this.comboT=0;this.radio=[];this.obj='';this.marks=[];this.left=0;this.ceil=null;this.center=new V3();this.R=10500;this.out=0;this.gunSnd=0;this.nmiss=0}
 begin(ph=0){this.reset();this.ph=ph;this.stage.setup(this);this.stage.ph[ph].go(this,true);this.count()}
 next(){this.ph++;this.ev('ckpt',{n:this.ph});this.stage.ph[this.ph].go(this,false)}
 count(){this.tg=[...this.cr,...this.gr,...(this.boss?this.boss.parts:[])]}
 add(c){(c.kind==='jet'?this.cr:this.gr).push(c);this.count();return c}
 player(p,h,sp=260){const c=this.me=new Craft(this,{team:0,type:'yata',perf:'yata',name:'ヤタ1',sp,flare:0,r:9});c.p.set(...p);c.look(new V3(Math.sin(h),0,-Math.cos(h)));this.add(c);return c}
 jet(o,p,h,sp=240){const c=new Craft(this,{sp,...o});c.hp*=c.team?this.D.ehp:1;if(c.team&&!c.lead)c.P={...c.P,pr:c.P.pr*this.D.ag};c.mhp=c.hp;c.p.set(...p);c.look(new V3(Math.sin(h),0,-Math.cos(h)));return this.add(c)}
 ground(type,x,z,yaw=0,o={}){const k=GTYPE[type];const c=new Ground(this,{type,...k,yaw,...o});c.p.set(x,(o.sea?0:this.g(x,z)),z);c.aim=c.p.clone();c.base=c.p.clone();c.q.setFromAxisAngle(AY,yaw);c.p.y+=c.r*.35;return this.add(c)}
 at(t,f){this.q.push({t:this.t+t,f})}
 say(id,d=0){d?this.at(d,()=>this.ev('say',{id})):this.ev('say',{id})}
 foes(f){return this.tg.filter(c=>c.team===1&&c.alive&&!c.hide&&(!f||f(c)))}
 dodge(m){this.st.dodge++;this.addG(20);this.ev('dodge',{m});this.score(60,'見切り')}
 addG(n){if(!this.sp){const b=this.gauge;this.gauge=Math.min(100,this.gauge+n);if(b<100&&this.gauge>=100)this.ev('gfull')}}
 score(n,why){this.st.score+=Math.round(n);if(why)this.ev('score',{n:Math.round(n),why})}
 // 命中
 hit(c,dmg,src,how,p){if(!c.alive||c.inv)return;const me=src===this.me;if(me){if(how==='msl')this.st.hitm++;else this.st.gunh++}
  if(c===this.me){dmg*=this.D.dmg;if(this.t<c.safe)dmg*=.2;this.st.dmg+=dmg;this.regT=0}
  if(c.ally){dmg*=c.ally;}
  c.hp-=dmg;c.dmgT=0;c.last=src;this.ev('hit',{c,dmg,src,how,p:p?.clone?.()||c.p.clone(),me});
  if(me&&how==='gun')this.addG(.7);
  if(c.floor&&c.hp<c.floor){c.hp=c.floor;if(c.onFloor){const f=c.onFloor;c.onFloor=null;f()}return}
  if(c.hp<=0){c.hp=0;this.kill(c,src,how)}}
 kill(c,src,how){c.alive=false;c.deadT=0;const me=src===this.me;
  if(c.team===1){if(me){const D=c.p.distanceTo(this.me.p),near=clamp((1500-D)/1300);this.combo=this.comboT>0?this.combo+1:1;this.comboT=9;this.st.best=Math.max(this.st.best,this.combo);const m=(1+near)*(1+Math.min(4,this.combo-1)*.25);this.st.close+=near;if(c.kind==='jet')this.st.kill++;else this.st.gk++;this.addG(c.kind==='jet'?16+22*near:5+5*near);this.score(c.sc*m);this.ev('kill',{c,me,near,combo:this.combo,n:Math.round(c.sc*m),how})}else this.ev('kill',{c,me:false,src})}
  else this.ev('down',{c,src});
  c.onDead?.(c);if(this.lock.t===c)this.lock.cd=.55;
  if(c===this.me)this.lose('dead')}
 lose(why){if(this.over)return;this.over=-1;this.why=why;this.ev('lose',{why})}
 win(){if(this.over)return;this.over=1;this.st.t+=0;this.ev('win')}
 // ミサイル
 fire(src,tgt,o={}){const m=new Msl(this,{src,tgt,team:src.team,...o});m.p.copy(src.p).addScaledVector(src.f||m.d,o.fw??0);if(src.kind==='jet'){m.p.addScaledVector(src.rt,(src.rail=1-src.rail)?3.2:-3.2).addScaledVector(src.u,-1.2);m.d.copy(src.f);m.sp=src.sp+60}this.ms.push(m);this.ev('launch',{m,src,tgt});return m}
 shoot(src,dir,sp,dmg,l=1.5,p){const b={p:(p||src.p).clone(),v:dir.clone().multiplyScalar(sp).add(src.v||HQ),t:0,l,dmg,team:src.team,src};this.bl.push(b);this.ev('shot',{b,src});return b}
 // 機銃の 見こし：弾と 相手が 出会う点（p＝見えている世界の点、d＝撃つ向き）
 lead(g,o){const m=this.me;let k=g.p.distanceTo(m.p)/GUN.v;for(let i=0;i<2;i++){o.d.copy(g.p).sub(m.p).addScaledVector(g.v,k).addScaledVector(m.v,-k);if(g.ac)o.d.addScaledVector(g.ac,.5*k*k);k=o.d.length()/GUN.v}o.p.copy(m.p).add(o.d);o.D=g.p.distanceTo(m.p);o.d.normalize();o.a=o.d.angleTo(m.f);return o}
 // ねらいの手助け：機首の近くに 敵がいれば 見こし点へ 機首が よる。舵を 反対に切れば はずれる。0 なし／1 ひかえめ／2 しっかり
 assist(c,dt){const m=this.me,L=this.lock,A=this.aim,K=HELP[this.help];let b=null,bs=9;
  for(const g of this.tg){if(g.team!==1||!g.alive||g.hide||g.inv)continue;const D=g.p.distanceTo(m.p);if(D>GUN.r)continue;this.lead(g,TA);const s=TA.a-(g===L.t?.07:0);if(TA.a<.6&&s<bs){bs=s;b=g}}
  A.t=b;if(!b){A.in=0;A.D=9e9;this.offT=0;return}
  this.lead(b,A);A.in=A.a<K.cone?1:0;
  // 撃っている相手を そのまま 目標にする
  if(c.gun&&A.in&&b!==L.t){this.offT+=dt;if(this.offT>.25){L.t=b;L.k=0;L.on=false;this.offT=0;this.ev('target',{sw:0})}}else this.offT=0;
  if(!K.pull||A.a>K.pull||A.D<70||m.stall||c.hg||b.kind==='gnd'&&A.D<260)return;
  // 舵の向きと くらべる（らく操縦は 空の上が 上、本格は 機体の上が 上）
  t1.copy(A.d);if(this.easy){t2.crossVectors(m.f,AY).normalize();t3.crossVectors(t2,m.f)}else{t2.copy(m.rt);t3.copy(m.u)}
  const x=t1.dot(t2),y=t1.dot(t3),l=Math.hypot(x,y)+1e-5,sl=Math.hypot(c.r,c.p),same=sl>.15?(x*c.r+y*c.p)/l/sl:1;let w=clamp((same+.35)/.7);w*=(c.gun?1:.55)*clamp((K.pull-A.a)/(K.pull*.35));
  if(w<=0)return;const turn=Math.min(A.a,Math.min(A.a*6,K.rate)*w*dt);q1.setFromAxisAngle(t3.crossVectors(m.f,A.d).normalize(),turn);m.q.premultiply(q1).normalize();m.axes();if(this.easy)m.level=clamp(Math.asin(clamp(m.f.y,-1,1)),-.9,.9);A.w=w}
 // 自分の操作 c:{p,r,y,t,gun,msl,tgt,flare,sp}
 control(c,dt){const m=this.me,i=m.i;if(!m.alive){return}
  if(this.easy){ // らくらく操縦：曲がりたい方へ 倒すだけ
   const bank=Math.asin(clamp(-m.rt.y,-1,1)),inv=m.u.y<0;const want=c.r*1.18;let r=clamp((want-bank)*2.2,-1,1);if(inv)r=bank>=0?-1:1;
   const pit=Math.asin(clamp(m.f.y,-1,1));let up=c.p;if(up>0&&pit>1.05)up*=clamp((1.3-pit)*4,0,1);if(up<0&&pit<-1.0)up*=clamp((1.25+pit)*4,0,1);
   i.r=r;i.p=clamp(up*Math.max(.35,m.u.y)+Math.abs(Math.sin(bank))*Math.abs(c.r)*.95,-1,1);if(!c.p&&!c.r)i.p=clamp((m.level??0)-pit,-.35,.35)*1.6;else m.level=clamp(pit,-.9,.9);i.y=c.r*.6}
  else{i.p=c.p;i.r=c.r;i.y=c.y}
  this.gunOn=!!c.gun;this.aim.w=0;this.assist(c,dt);
  // らく操縦：何も 押していない時は うしろを とった敵と 速さを そろえる
  m.cr=undefined;this.pace=false;{const g=this.lock.t;if(this.easy&&!c.t&&g?.alive&&g.kind==='jet'&&this.lock.D<1300&&this.lock.a<.6&&g.f?.dot(m.f)>.3){m.cr=clamp(g.sp+(this.lock.D-420)*.16,150,420);this.pace=true}}
  i.t=c.t;i.hg=c.hg??(c.accel&&c.brake?1:0);if(i.hg&&c.accel&&c.brake)i.t=-.2;
  // 機銃
  this.gunCd-=dt;const L=this.lock;if(c.gun&&this.gunCd<=0){this.gunCd=.05;this.st.gun++;const a=t1.copy(m.f),A=this.aim,g=A.t;if(g&&g.alive&&A.in){this.lead(g,A);if(A.a<HELP[this.help].cone)a.lerp(A.d,.9).normalize()}const e=.0026;a.x+=rnd(-e,e);a.y+=rnd(-e,e);a.z+=rnd(-e,e);this.gp=t2.copy(m.p).addScaledVector(m.f,5.2).addScaledVector(m.rt,.98).addScaledVector(m.u,.3);this.shoot(m,a.normalize(),GUN.v,7,1.35,this.gp).g=A.in&&A.t?.alive?A.t:null}
  // ミサイル
  for(const k of[0,1])if(this.rails[k]>0){this.rails[k]-=dt;if(this.rails[k]<=0)this.ev('reload')}
  if(c.msl&&!L.on&&(this.rails[0]<=0||this.rails[1]<=0)){c.msl=false;const g=L.t,mx=g?.kind==='jet'?3800:3200;if(g?.alive&&L.D<mx*1.1&&L.a<.5){this.want=1.6;this.ev('want')}else this.ev('nolock',{why:!g?.alive?0:L.D>=mx?1:2})}
  if(this.want>0){this.want-=dt;if(L.on&&L.t?.alive){c.msl=true;this.want=0}else if(this.want<=0)this.ev('nolock',{why:2})}
  if(c.msl){const k=this.rails[0]<=0?0:this.rails[1]<=0?1:-1;if(k<0)this.ev('empty');else{this.rails[k]=3.4;this.st.shot++;const ok=L.on&&L.t?.alive;const D=ok?L.t.p.distanceTo(m.p):0;this.fire(m,ok?L.t:null,{D0:D,tr:this.easy?2.4:1.9,dmg:ok?lerp(110,54,clamp((D-600)/1400)):90,l:7,max:880})}}
  if(c.tgt)this.pick(true);
  if(c.flare){if(this.flares>0){this.flares--;this.flT=this.flT||16;this.ev('flare',{c:m});for(const q of this.ms)if(q.tgt===m&&!q.lost&&q.p.distanceTo(m.p)<2600){q.lost=true;this.ev('decoy',{m:q})}m.safe=this.t+.8}else this.ev('empty')}
  if(this.flares<3){this.flT-=dt;if(this.flT<=0){this.flares++;this.flT=16}}else this.flT=0;
  if(c.sp){if(this.sp)this.salvo();else if(this.gauge>=100){this.sp={t:0,l:[],cd:0};this.gauge=0;this.ev('spOn')}else this.ev('empty')}
  // ねらい
  if(!L.t||!L.t.alive||L.t.hide||(L.t.kind==='gnd'&&!L.t.main&&L.D>1500&&L.a>1.6)){L.cd-=dt;if(L.cd<=0)this.pick(false)}
  if(c.tgt)L.man=7;L.man=Math.max(0,(L.man||0)-dt);if(this.easy&&!L.man&&L.t?.kind==='jet'&&L.a>1.1&&L.D>500){L.bk=(L.bk||0)+dt;if(L.bk>.8){L.bk=0;const o=this.foes(q=>q.kind==='jet'&&t1.copy(q.p).sub(m.p).angleTo(m.f)<.5&&t1.length()<2800);if(o.length)this.pick(false)}}else L.bk=0;
  const g=L.t;if(g&&g.alive){t1.copy(g.p).sub(m.p);const D=t1.length(),a=t1.angleTo(m.f),mx=g.kind==='jet'?3800:3200;L.D=D;L.a=a;if(D<mx&&a<.36){L.k=Math.min(1,L.k+dt*this.D.lock/lerp(.35,1.55,clamp(D/mx))*(this.sp?3:1)*(this.easy?1.35:1));if(L.k>=1&&!L.on){L.on=true;this.ev('lock')}}else{L.k=Math.max(0,L.k-dt*1.6);if(L.on&&L.k<.6){L.on=false}}}else{L.k=0;L.on=false}
  // 低く飛ぶほど 茜がたまる
  const alt=m.p.y-this.g(m.p.x,m.p.z);this.alt=alt;if(alt<130&&this.foes().length)this.addG(dt*4);
  this.regT=(this.regT||0)+dt;if(this.regT>7&&m.hp<m.mhp*.6)m.hp=Math.min(m.mhp*.6,m.hp+dt*2.5*this.D.heal)}
 salvo(){const s=this.sp;if(!s||s.fired)return;s.fired=true;if(!s.l.length){this.ev('empty');this.gauge=45;this.sp=null;return}s.l.forEach((g,k)=>this.at(.09*k,()=>{if(!this.me.alive)return;const m=this.fire(this.me,g,{tr:3.6,dmg:95,l:8,max:900,sp7:1});t1.randomDirection().multiplyScalar(.35);m.d.add(t1).normalize()}));this.st.shot+=s.l.length;this.ev('salvo',{n:s.l.length});s.end=.5}
 pick(sw){const m=this.me,L=this.lock;const F=this.foes().map(c=>{t1.copy(c.p).sub(m.p);const D=t1.length();return{c,s:t1.angleTo(m.f)+D/9000-(c.main?.12:0)}}).sort((a,b)=>a.s-b.s);if(!F.length){L.t=null;return}
  let g=F[0].c;if(sw){const near=F.filter(o=>o.s<1.1);const A=near.length>1?near:F;const i=A.findIndex(o=>o.c===L.t);g=A[(i+1)%A.length].c;if(i<0&&A[0].c===L.t&&A[1])g=A[1].c}
  if(g!==L.t){L.t=g;L.k=0;L.on=false;this.ev('target',{sw})}else if(sw)this.ev('target',{sw})}
 step(dt){ // 1コマ
  this.t+=dt;this.st.t+=dt;if(this.left>0&&!this.over){this.left-=dt;if(this.left<=0){this.left=0;this.stage.timeup?this.stage.timeup(this):this.lose('time')}}
  for(let i=0;i<this.q.length;i++){const o=this.q[i];if(this.t>=o.t){this.q.splice(i--,1);if(!this.over||o.always)o.f()}}
  if(this.comboT>0)this.comboT-=dt;
  if(this.sp){const s=this.sp;s.t+=dt;if(s.fired){s.end-=dt;if(s.end<=0){this.sp=null;this.ev('spOff')}}else{s.cd-=dt;if(s.cd<=0&&s.l.length<6){let b=null,bs=.62;for(const c of this.foes())if(!s.l.includes(c)||(c.hp>95&&s.l.filter(x=>x===c).length<Math.ceil(c.hp/95))){t1.copy(c.p).sub(this.me.p);const D=t1.length();if(D<4500){const a=t1.angleTo(this.me.f)+s.l.filter(x=>x===c).length*.1;if(a<bs){bs=a;b=c}}}if(b){s.l.push(b);s.cd=.075;this.ev('mlock',{c:b})}}if(s.t>1.05)this.salvo()}}
  this.tok-=dt;for(const c of this.cr){if(!c.alive){this.dying(c,dt);continue}if(c!==this.me)this.brain(c,dt);const vo=c.pv??=c.v.clone();c.fly(dt);if(c.team){c.ac??=new V3();t1.copy(c.v).sub(vo).divideScalar(dt);if(t1.lengthSq()<4e4)c.ac.lerp(t1,damp(8,dt))}vo.copy(c.v);this.bounds(c,dt)}
  for(const g of this.gr)if(g.alive)this.gthink(g,dt);if(this.boss)this.boss.step(dt);
  this.nmiss=0;this.mD=1e9;for(let i=this.ms.length-1;i>=0;i--){const m=this.ms[i];if(!m.step(dt)){m.gone=true;this.ms.splice(i,1)}else if(m.tgt===this.me&&!m.lost){this.nmiss++;this.mD=Math.min(this.mD,m.D??1e9)}}
  for(let i=this.bl.length-1;i>=0;i--){const b=this.bl[i];b.t+=dt;if(b.g?.alive){t1.copy(b.g.p).sub(b.p);const l=t1.length(),v=b.v.length();t1.addScaledVector(b.g.v,l/v).normalize();const a=t1.angleTo(t2.copy(b.v).divideScalar(v));if(a>.5)b.g=null;else if(a>1e-4)b.v.copy(t2.lerp(t1,Math.min(1,HELP[this.help].bend*dt/a)).normalize().multiplyScalar(v))}t2.copy(b.p);b.p.addScaledVector(b.v,dt);let del=b.t>b.l;if(!del){if(b.team===0){for(const c of this.tg)if(c.team===1&&c.alive&&!c.hide&&seg(t2,b.p,c.p)<(c.kind==='jet'?(b.src===this.me?13:9):c.r)){this.hit(c,b.dmg,b.src,'gun',c.kind==='jet'?t1.copy(c.p).add(t3.randomDirection().multiplyScalar(3)):b.p);del=true;break}}else for(const c of this.cr)if(c.team===0&&c.alive&&seg(t2,b.p,c.p)<(c.type==='taka'?14:7)){this.hit(c,b.dmg,b.src,'gun',t1.copy(c.p).add(t3.randomDirection().multiplyScalar(3)));del=true;break}
    if(!del&&b.p.y<this.g(b.p.x,b.p.z)){del=true;this.ev('ghit',{p:b.p.clone()})}}if(del){b.gone=true;this.bl.splice(i,1)}}
  if(this.me?.alive&&!this.over)this.stage.ph[this.ph].tick?.(this,dt);
  let ch=false;this.cr=this.cr.filter(c=>c.alive||c===this.me||c.deadT<9&&!c.gone||(ch=true,false));if(ch)this.count()}
 bounds(c,dt){const g=this.g(c.p.x,c.p.z);if(c===this.me){
   if(c.p.y<g+3.2){if((this.dif===0||this.easy)&&!this.over){this.hit(c,this.dif===0?30:45,null,'gnd');c.p.y=g+7;t1.copy(c.f);t1.y=Math.max(.32,t1.y);c.look(t1.normalize());this.ev('bump')}else if(!this.over){c.alive=false;c.hp=0;c.deadT=0;c.gone=true;this.ev('crash',{c});this.lose('crash')}}
   if(this.boss?.inside(c.p)){this.ev('bump');this.hit(c,22,null,'gnd');t1.copy(c.p).sub(this.boss.p).normalize();c.p.addScaledVector(t1,18)}
   const D=Math.hypot(c.p.x-this.center.x,c.p.z-this.center.z);if(D>this.R&&!this.over){if(!this.out)this.ev('area');this.out+=dt;if(this.out>12)this.lose('area')}else this.out=0;if(c.p.y>9000)c.p.y=9000}
  else if(c.p.y<g+6){if(c.type!=='taka'&&c.team===1){c.alive=false;c.gone=true;this.ev('gcrash',{c});this.kill(c,c.dmgT<6?c.last:null);}else c.p.y=g+40}}
 dying(c,dt){c.deadT+=dt;if(c.gone)return;c.w.z+=((c.spin??=rnd(1)<.5?rnd(2,5):-rnd(2,5))-c.w.z)*dt;q1.setFromAxisAngle(AZ,c.w.z*dt);c.q.multiply(q1);c.axes();c.v.y-=9.8*1.6*dt;c.v.multiplyScalar(Math.exp(-.10*dt));c.p.addScaledVector(c.v,dt);t1.copy(c.v).normalize();q1.setFromUnitVectors(c.f,t1);q1.slerp(HQ.q??=new Q4(),1-damp(1.2,dt));c.q.premultiply(q1).normalize();if(c.p.y<this.g(c.p.x,c.p.z)+2||c.deadT>(c.burn??=rnd(2.6,7))){c.gone=true;this.ev('gcrash',{c})}}
 // ------ 敵・仲間の考え
 brain(c,dt){const a=c.ai,S=this,me=this.me;a.t-=dt;a.cd-=dt;if(c.script){c.script(c,dt);this.avoid(c);return}
  let th=null,td=1e9;for(const m of this.ms)if(m.tgt===c&&!m.lost){const D=m.p.distanceTo(c.p);if(D<td){td=D;th=m}}
  const lv=c.lv??.5;
  if(th&&td<1500){ // ミサイルから 横へ 逃げる
   if(a.m!=='break'){a.m='break';a.t=3;t1.copy(th.d).cross(AY).normalize();if(t1.dot(c.f)<0)t1.negate();a.v=t1.clone();a.v.y=rnd(-.35,.45);a.fk=Math.random()<lv*.8}
   if(td<700&&a.fk&&c.flare>0){a.fk=false;c.flare--;this.ev('flare',{c});if(Math.random()<.75)for(const m of this.ms)if(m.tgt===c){m.lost=true;m.why='囮で よけられた'}}
   c.steer(a.v,{hg:td<900&&lv>.6});c.speed(260);this.avoid(c);return}
  if(a.m==='break'){a.m='';a.t=0}
  if(c.team===1){ // 自分が うしろを とられた
   t1.copy(c.p).sub(me.p);const D=t1.length();t1.divideScalar(D);const beh=D<1500&&t1.dot(me.f)>.93&&t1.dot(c.f)>.25;a.bh=beh?(a.bh||0)+dt:Math.max(0,(a.bh||0)-dt*.5);
   if(a.bh>1.1-lv*.6+(c.lead?0:S.D.slk)&&a.m!=='jink'&&a.t<=0&&me.alive){a.m='jink';const r=Math.random();a.k=lv>.75&&r<.22&&D<600?'over':r<.5?'turn':r<.72?'roll':r<.88?'up':'dive';a.s=Math.random()<.5?1:-1;a.t=a.k==='over'?1.6:rnd(1.7,3.2);a.n++;if(c.lead&&Math.random()<.5)this.ev('taunt',{c})}}
  if(a.m==='jink'){if(a.t<=0){a.m='';a.t=rnd(.7,1.8)}else{const i=c.i;if(a.k==='over'){i.t=-1;i.p=.7;i.r=.0;i.hg=1}else if(a.k==='roll'){i.r=a.s;i.p=.35;i.t=.4;i.hg=0}else{t1.copy(c.rt).multiplyScalar(a.s);if(a.k==='up')t1.copy(c.f).addScaledVector(AY,1.5);else if(a.k==='dive'){t1.copy(c.f).addScaledVector(c.rt,a.s*.7);t1.y=-.55}else t1.y=clamp(-c.p.y/4000+.25,-.3,.3);c.steer(t1.normalize(),{hg:lv>.6});i.t=a.k==='dive'?1:.2}this.avoid(c);return}}
  // 相手を決める
  if(!c.tgt||!c.tgt.alive||a.t<=0){c.tgt=this.choose(c);a.t=rnd(3,6);if(c.team===1&&a.m!=='flank'&&Math.random()<.45&&c.tgt===me){a.m='flank';a.s=Math.random()<.5?1:-1;a.ft=rnd(6,11)}}
  const g=c.tgt;if(!g){this.form(c,dt);return}
  t1.copy(g.p).sub(c.p);const D=t1.length();
  if(a.m==='flank'){a.ft-=dt;t2.copy(g.p).addScaledVector(g.rt||AX_,a.s*1500).addScaledVector(g.f||AZ,-700);t2.y=g.p.y+350;t2.sub(c.p);if(t2.length()<800||a.ft<0)a.m='';else{c.steer(t2.normalize());c.speed(c.P.max*.82);this.avoid(c);return}}
  if(D<330&&t1.dot(c.f)>0){a.m='pass';a.pt=1.6;a.v=c.f.clone().addScaledVector(c.rt,Math.random()<.5?.8:-.8).addScaledVector(AY,.35).normalize()}
  if(a.m==='pass'){a.pt-=dt;c.steer(a.v);c.i.t=.8;if(a.pt<0)a.m='';this.avoid(c);return}
  t2.copy(t1).addScaledVector(g.v,Math.min(D/1000,1.6)).addScaledVector(c.v,-Math.min(D/1000,1.6)*.0);const off=c.steer(t2.normalize(),{hg:lv>.7&&D<1400});c.speed(D>2200?c.P.max*.85:clamp(g.sp??200,170,400)+(D-650)*.12);
  t1.divideScalar(D);const ang=t1.angleTo(c.f);
  // うつ
  const pm=g===me;if(D<1050&&ang<.10&&g.kind!=='gnd'){a.gun-=dt;if(a.gun<=0){a.gun=.075;a.bn=(a.bn||0)+1;if(a.bn>12){a.bn=0;a.gun=rnd(.8,2)}const e=(1-(c.team?S.D.aim:.7))*.035;t2.copy(g.p).addScaledVector(g.v,D/1150).addScaledVector(c.v,-D/1150).sub(c.p).normalize();t2.x+=rnd(-e,e);t2.y+=rnd(-e,e);t2.z+=rnd(-e,e);this.shoot(c,t2.normalize(),1150,c.team?3.4*(pm?1:.6)*S.D.gun:3.2,1.2)}}
  if(D>650&&D<3000&&ang<.42){a.lk=(a.lk||0)+dt;if(a.lk>1.4&&a.cd<=0){if(c.team===1){if(pm?this.tok<=0:true){if(pm)this.tok=rnd(...this.D.tok)*(c.lead?.7:1);a.cd=pm?rnd(6,11):rnd(5,9);a.lk=0;this.fire(c,g,{tr:this.D.mt*(c.lead?1.12:1),dmg:pm?34:26,l:7.5,max:pm?540:620});if(pm)this.ev('incoming',{c})}}else{a.cd=rnd(6,10);a.lk=0;this.fire(c,g,{tr:1.5,dmg:g.main?18:42,l:7,max:800});this.ev('fox',{c})}}}else a.lk=0;
  this.avoid(c)}
 choose(c){const me=this.me;if(c.team===1){if(c.hunt&&me.alive)return me;const A=this.cr.filter(x=>x.alive&&x.team===0&&!x.hide);if(c.pref){const b=A.filter(x=>x.type===c.pref);if(b.length&&Math.random()<.75)return b[(Math.random()*b.length)|0]}
   const n=this.cr.filter(x=>x.alive&&x.team===1&&x.tgt===me).length;if(me.alive&&(n<2||Math.random()<.35))return me;const b=A.filter(x=>x!==me&&x.type!=='taka');return b[(Math.random()*b.length)|0]||me}
  // 仲間：自分を ねらっている敵を 先に。自分が ねらっている敵は ゆずる
  const F=this.foes(x=>x.kind==='jet'||(x.type!=='fuel'&&x.type!=='hangar'&&x.type!=='hq'&&x.kind!=='part'));if(!F.length)return null;let b=null,bs=1e9;for(const f of F){let s=f.p.distanceTo(c.p)+(f===this.lock.t?3500:0)-(f.tgt===me?1500:0)+(f.kind==='gnd'?1500:0);for(const o of this.cr)if(o!==c&&o.team===0&&o.tgt===f)s+=1500;if(s<bs){bs=s;b=f}}return b}
 form(c,dt){const L=c.fl?.alive?c.fl:c.team===0?this.me:null;if(!L){t1.set(this.center.x-c.p.x,0,this.center.z-c.p.z);if(t1.length()<3500)t1.copy(c.f).addScaledVector(c.rt,.4);t1.y=0;c.steer(t1.normalize(),{k:.6});c.speed(230);this.avoid(c);return}
  const o=c.slot||[40,-4,45];t1.copy(L.p).addScaledVector(L.rt,o[0]).addScaledVector(L.u,o[1]).addScaledVector(L.f,-o[2]);t2.copy(t1).sub(c.p);const D=t2.length(),al=t2.dot(L.f);
  if(D>420){c.steer(t2.normalize());c.speed(L.sp+130)}else{ // 近くでは 位置と向きを なめらかに 合わせる
   const k=damp(1.1,dt);c.p.addScaledVector(t2,k);c.q.slerp(L.q,damp(2.2,dt));c.axes();c.i.p=L.i.p*.6;c.i.r=L.i.r*.5;c.i.y=0;c.i.hg=0;c.i.t=0;c.sp+=(L.sp-c.sp)*damp(2,dt);c.w.multiplyScalar(.9);c.i.p=c.i.r=0}
  this.avoid(c)}
 avoid(c){for(const t of[1.4,3,5]){const x=c.p.x+c.v.x*t,z=c.p.z+c.v.z*t,y=c.p.y+c.v.y*t,g=this.g(x,z);if(y<g+90+t*22){t1.set(c.f.x,0,c.f.z).normalize();t1.y=t<2?1.6:.8;c.steer(t1.normalize(),{hg:t<2});c.i.t=Math.max(c.i.t,.2);return}}
  if(this.boss){t1.copy(this.boss.p).sub(c.p);if(t1.length()<430&&t1.dot(c.f)>0){t1.negate().normalize().addScaledVector(AY,.5).addScaledVector(c.f,.6);c.steer(t1.normalize());return}}
  const D=Math.hypot(c.p.x-this.center.x,c.p.z-this.center.z);if(c.type!=='taka'&&(D>this.R*.92||c.p.y>7500)){t1.set(this.center.x-c.p.x,0,this.center.z-c.p.z).normalize();t1.y=c.p.y>7000?-.4:0;c.steer(t1.normalize())}}
 gthink(g,dt){if(g.team===0||g.idle)return;g.t-=dt;if(g.type==='radar'){g.yaw+=dt*.9;return}
  const T=this.me.alive?this.me:null;if(!T)return;t1.copy(T.p).sub(g.p);const D=t1.length();
  if(g.type==='sam'){const see=this.ceil==null?true:T.p.y>this.ceil(T.p.x,T.p.z);if(D<4200&&D>600)g.yaw=turn(g.yaw,Math.atan2(-t1.x,-t1.z)-Math.PI/2,dt*.8);if(D<3200&&D>700&&t1.y>40&&see&&g.t<=0&&this.los(g.p,T.p)){const rad=this.gr.some(o=>o.type==='radar'&&o.alive&&o.team===1);if(this.tok<=0){this.tok=rnd(...this.D.tok)*1.7;g.t=rnd(9,15);const m=this.fire(g,T,{tr:this.D.mt*(rad?1.05:.6),dmg:30,l:8,max:520,sp:60});m.p.y+=5;m.d.copy(t1).normalize();m.d.y+=.5;m.d.normalize();this.ev('incoming',{c:g})}}}
  if(g.type==='aagun'){if(D<2000){g.yaw=turn(g.yaw,Math.atan2(-t1.x,-t1.z)-Math.PI/2,dt*1.8);if(g.t<=0&&this.los(g.p,T.p)){g.t=.11;g.n=(g.n||0)+1;if(g.n>14){g.n=0;g.t=rnd(1.4,3)}const e=.075*(1.2-this.D.aim);t2.copy(T.p).addScaledVector(T.v,D/900).sub(g.p).normalize();t2.x+=rnd(-e,e);t2.y+=rnd(-e,e);t2.z+=rnd(-e,e);this.shoot(g,t2.normalize(),900,1.7*this.D.gun,2.3,t3.copy(g.p).addScaledVector(AY,3))}}}}
 los(a,b){for(let i=1;i<10;i++){const k=i/10,x=lerp(a.x,b.x,k),z=lerp(a.z,b.z,k);if(lerp(a.y,b.y,k)+6<this.g(x,z))return false}return true}
}
function turn(a,b,m){let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+clamp(d,-m,m)}
// ------ 空中要塞ダイダラ
export class Boss{
 constructor(S,j,o){this.S=S;this.j=j;this.type='daidara';this.name='ダイダラ';this.p=new V3();this.q=new Q4();this.v=new V3();this.f=new V3(0,0,-1);this.u=new V3(0,1,0);this.rt=new V3(1,0,0);this.sp=115;this.a=0;this.Rr=5200;this.alive=true;this.t=0;this.deadT=0;this.can={st:0,t:14,d:new V3()};Object.assign(this,o);
  // 作った座標 → 機体の座標（右,上,後ろ）
  const K=this.K=2,L=a=>new V3(a[1]-j.com[1],a[2]-j.com[2],a[0]-j.com[0]).multiplyScalar(K);const mk=(n,name,hp,r,l,o={})=>{const c=new Ground(S,{kind:'part',type:n,name,hp:hp*S.D.ehp,r,sc:200,l,main:true,...o});return c};
  this.parts=[...j.tur.map(t=>{const l=L(t.slice(1,4));l.y+=t[4]*6;return mk('tur','砲塔',95,20,l,{up:t[4],n:t[0]})}),...j.eng.map((e,i)=>mk('eng','エンジン',190,30,L(e),{n:'eng'+i,hide:true})),mk('can','雷光砲',240,34,L(j.cannon).add(new V3(0,0,-5)),{n:'cannon',hide:true}),mk('core','炉心',420,34,L(j.core).add(new V3(0,3,3)),{n:'core',hide:true,sc:2000})];this.place(0)}
 place(dt){const a=this.a,R=this.Rr;const px=this.p.x,py=this.p.y,pz=this.p.z;this.p.set(this.c.x+Math.cos(a)*R,this.c.y+Math.sin(this.t*.13)*70-(this.sink||0),this.c.z+Math.sin(a)*R);if(dt){this.v.set(this.p.x-px,this.p.y-py,this.p.z-pz).divideScalar(dt)}t1.set(-Math.sin(a),this.nose||0,Math.cos(a)).normalize();this.q.setFromRotationMatrix(new T.Matrix4().lookAt(HQ,t1,AY));q1.setFromAxisAngle(AZ,-.10+(this.roll||0));this.q.multiply(q1);this.f.set(0,0,-1).applyQuaternion(this.q);this.u.set(0,1,0).applyQuaternion(this.q);this.rt.set(1,0,0).applyQuaternion(this.q);for(const c of this.parts){c.p.copy(c.l).applyQuaternion(this.q).add(this.p);c.v.copy(this.v);c.u=this.u}}
 inside(p){t1.copy(p).sub(this.p);if(t1.lengthSq()>84000||!this.alive)return false;t1.applyQuaternion(qi.copy(this.q).invert()).divideScalar(this.K);const x=Math.abs(t1.x),z=t1.z+this.j.com[0];const H=this.j.H;let l,r,th,y0;for(let i=1;i<H.length;i++)if(x<=H[i][0]){const a=H[i-1],b=H[i],k=(x-a[0])/(b[0]-a[0]);l=lerp(a[1],b[1],k);r=lerp(a[2],b[2],k);th=lerp(a[3],b[3],k)*(r-l)*.5;y0=lerp(a[4],b[4],k);break}if(l===undefined)return false;return z>l&&z<r&&Math.abs(t1.y-y0)<th*1.05+2}
 open(type){for(const c of this.parts)if(c.type===type){c.hide=false}}
 left(type){return this.parts.filter(c=>c.type===type&&c.alive).length}
 step(dt){this.t+=dt;const S=this.S,me=S.me;if(!this.alive){this.deadT+=dt;this.sink=(this.sink||0)+dt*(4+this.deadT*9);this.roll=(this.roll||0)+dt*.035*this.deadT*.5;this.nose=-Math.min(.5,this.deadT*.03);this.a+=this.sp/this.Rr*dt;this.place(dt);return}
  this.a+=this.sp/this.Rr*dt;this.place(dt);if(!me.alive||S.over)return;
  for(const c of this.parts){if(!c.alive||c.hide)continue;c.t-=dt;if(c.type==='tur'){t1.copy(me.p).sub(c.p);const D=t1.length();t1.divideScalar(D);c.dir=(c.dir||t1.clone()).lerp(t1,damp(2.5,dt)).normalize();if(D<2300&&t1.dot(this.u)*c.up>-.12&&c.t<=0){c.t=.12;c.n_=(c.n_||0)+1;if(c.n_>16){c.n_=0;c.t=rnd(1.8,3.6)}const e=.07*(1.2-S.D.aim);t2.copy(me.p).addScaledVector(me.v,D/950).addScaledVector(this.v,-D/950).sub(c.p).normalize();t2.x+=rnd(-e,e);t2.y+=rnd(-e,e);t2.z+=rnd(-e,e);S.shoot(c,t2.normalize(),950,1.8*S.D.gun,2.3)}}}
  // ミサイルの斉射（多いが まがりにくい）
  if((this.mT=(this.mT??12)-dt)<=0){this.mT=rnd(13,19)/(S.dif*.25+.8);const D=me.p.distanceTo(this.p);if(D<4500){const n=2+S.dif*2;S.ev('incoming',{c:this,n});for(let i=0;i<n;i++)S.at(i*.28,()=>{if(!this.alive||!me.alive)return;const m=S.fire(this,me,{tr:S.D.mt*.80,dmg:20,l:8,max:520,sp:80});m.p.copy(this.p).addScaledVector(this.rt,rnd(-100,100)).addScaledVector(this.u,24).addScaledVector(this.f,-40);m.d.copy(this.u).addScaledVector(this.rt,rnd(-.6,.6)).normalize()})}}
  // 雷光砲：ためる → 線が見える → うつ
  const k=this.can,C=this.parts.find(c=>c.type==='can');if(k.st===0&&C.alive){k.op=(k.op||0)-dt;C.hide=!(k.op>0)}if(C.alive&&this.canOn){k.t-=dt;k.p=C.p;if(k.st===0&&k.t<=0){t1.copy(me.p).sub(C.p);const D=t1.length();if(D<6500&&t1.normalize().dot(this.f)>.15){k.st=1;k.t=3.2;k.d.copy(t1);C.hide=false;S.ev('charge')}else k.t=1}
   else if(k.st===1){if(k.t>1.0){t1.copy(me.p).addScaledVector(me.v,.6).sub(C.p).normalize();k.d.lerp(t1,damp(1.8,dt)).normalize()}if(k.t<=0){k.st=2;k.t=1.5;S.ev('beam')}}
   else if(k.st===2){k.hit=(k.hit||0)-dt;t1.copy(me.p).sub(C.p);const l=t1.dot(k.d);if(l>0){const e=Math.sqrt(Math.max(0,t1.lengthSq()-l*l));if(e<26&&k.hit<=0){k.hit=.4;S.hit(me,24,this,'beam')}}if(k.t<=0){k.st=0;k.t=rnd(10,14)/(S.dif*.2+.8);k.op=6}}}else k.st=0}
}
