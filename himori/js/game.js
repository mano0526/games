// 戦いと進行
import * as T from 'three';
import {U} from './gfx.js';
import {ARENA,pathX,STAIR} from './world.js';
import {Char,MV,arrowMesh} from './char.js';
import {Fx} from './fx.js';
import {Snd} from './audio.js';
import {WAVES2,WAVES3,TRI,FIT,WAZA,OSHI} from './trials.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=()=>Math.random(),RR=(a,b)=>a+(b-a)*Math.random(),PI=Math.PI;
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),angD=(a,b)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return d},cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// ---- 調整の数字（時間=秒、距離=m、速さ=m/秒）----
export const LV=[{n:'おだやか',dmg:.42,slow:1.28,iai:.40,par:.30,tok:1,gap:1.7,hp:.85},{n:'ふつう',dmg:1,slow:1.06,iai:.30,par:.21,tok:1,gap:.95,hp:1},{n:'きびしい',dmg:1.55,slow:.90,iai:.22,par:.15,tok:2,gap:.55,hp:1.12}];
const HD={s1:13,s2:13,s3:17,s4:30};                          // 侍の斬り
const EN={ // 敵：hp 体力, poise ひるむまで, ring 間合い, blk 受ける率, sp 歩き
 bandit:{hp:72,poise:1,ring:3.1,blk:.40,sp:2.1,wep:'katana',st:'hasso',sc:1,dmg:14},
 spear:{hp:78,poise:1,ring:4.0,blk:.34,sp:1.9,wep:'yari',st:'yari',sc:1.0,dmg:17},
 archer:{hp:54,poise:1,ring:8.2,blk:0,sp:2.2,wep:'yumi',st:'yumi',sc:.99,dmg:16},
 brute:{hp:240,poise:66,ring:3.5,blk:0,sp:1.7,wep:'kanabo',st:'club',sc:1.16,dmg:32},
 // 浪人：振りかぶって止まる。忍び：消えて背後へ。影：鞘に納めている間に斬ると、斬り返される
 ronin:{hp:88,poise:1,ring:3.0,blk:.5,sp:2.1,wep:'katana',st:'jodan',sc:1.02,dmg:17},
 shinobi:{hp:58,poise:1,ring:4.6,blk:.15,sp:3.0,wep:'katana',st:'waki',sc:.95,dmg:15},
 kage:{hp:640,poise:120,ring:3.3,blk:.55,sp:2.6,wep:'katana',st:'chudan',sc:1.0,dmg:20},
 // 僧兵：薙ぎが二度来る。双子：二人の光が続けて来る。白鬼：吹雪に消える
 sohei:{hp:120,poise:42,ring:3.9,blk:.18,sp:2.0,wep:'yari',st:'yari',sc:1.06,dmg:18},
 twin:{hp:74,poise:1,ring:3.3,blk:.42,sp:2.5,wep:'katana',st:'hasso',sc:.98,dmg:16},
 shiro:{hp:900,poise:120,ring:3.6,blk:.42,sp:2.6,wep:'nodachi',st:'jodan',sc:1.10,dmg:22},
 boss:{hp:900,poise:110,ring:3.6,blk:.45,sp:2.4,wep:'nodachi',st:'waki',sc:1.08,dmg:22}};
// 体崩し：たまりきる量。受けられた斬り・弾き・重い技で たまり、放っておくと もどる
const PM={bandit:1,spear:1,archer:.8,brute:1.7,ronin:1.15,shinobi:.8,kage:2.6,boss:3.0,sohei:1.4,twin:.9,shiro:3.0};
const NSC=[[1,'月が 出た'],[0,'雨が 来た'],[2,'雪が 来た']];
export const BN={boss:'鬼面の将',kage:'影',shiro:'白鬼'};
const DM={e1:1,e2:.9,e3:1.1,e4:1.5,thrust:1,sweep:.9,smash:1.15,b1:1,b2:.9,b3:1.15,b4:1.7,biai:1.8,n1:1.1,k1:1.5,sw2:.9,y4:1.5,t1:1,w1:1.6};const AV=27; // 矢の速さ m/秒
export const WAVES=[[[['bandit',0,1]],[['bandit',-1.6,3],['bandit',1.6,4]]],[[['bandit',-1.6,1],['bandit',1.8,2]],[['spear',0,6],['bandit',2.5,5]]],[[['brute',0,2]],[['bandit',-3,5],['bandit',3,5],['archer',0,8]]],[[['spear',-1.8,1],['bandit',1.5,0],['archer',0,6]],[['brute',0,6],['spear',2.5,6],['archer',-3,8]]],[[['boss',0,3]]]];
// ---- 百鬼の夜：護り札（得るものと失うものが必ず組になる）----
const M0={atk:1,hurt:1,ch:1,iai:0,spd:1,ki:1,heal:1,slash:1,eat:0,fox:0,dod:1,chain:1,chip:1,mx:0,ps:1,ki0:1,zan:0,hibi:0};
export const FUDA=[{k:'oni',n:'鬼の刃',g:'斬る力 ＋40％',l:'体力の上限 −15',f:m=>{m.atk*=1.4;m.mx-=15}},{k:'haya',n:'早鞘',g:'鞘の力が 倍の速さで たまる',l:'ふつうの斬り −20％',f:m=>{m.ch*=2;m.slash*=.8}},{k:'tsubame',n:'燕返し',g:'見切りの間が 広がる',l:'受ける傷 ＋25％',f:m=>{m.iai+=.08;m.hurt*=1.25}},{k:'shu',n:'朱の護り',g:'体力の上限 ＋35・全回復',l:'足が すこし遅くなる',f:(m,G)=>{m.mx+=35;m.spd*=.92;G.h.hp=999}},{k:'tomo',n:'灯喰い',g:'倒すたびに 体力 ＋7',l:'灯での回復が 半分',f:m=>{m.eat+=7;m.heal*=.5}},{k:'kitsune',n:'狐火',g:'弾くと 火が走り まわりも焼く',l:'受けそこねの削り 3倍',f:m=>{m.fox+=1;m.chip*=3}},{k:'kaze',n:'風足',g:'かわしが 長く遠くなる',l:'灯が たまりにくい',f:m=>{m.dod*=1.3;m.ki*=.7}},{k:'ren',n:'連ね火',g:'見切りの連が 長くつづく',l:'体力の上限 −10',f:m=>{m.chain*=1.9;m.mx-=10}}];
class En{
  constructor(G,k,x,z){this.G=G;this.k=k;const d=this.d=EN[k];this.c=new Char(k,G.st,{scale:d.sc*RR(.98,1.03),wep:d.wep});this.max=this.hp=d.hp*G.lv.hp*Math.max(.35,1-.13*Math.max(0,(G.night||G.tri?0:G.deaths||0)-1));this.c.stance=d.st;this.c.pos.set(x,G.w.height(x,z),z);this.c.yaw=PI;this.s='idle';this.t=0;this.pd=0;this.side=R()<.5?-1:1;this.cool=RR(.3,1.2);this.tr=G.fx.trail();this.phase=1;this.ai=0;this.kb=V();this.seen=0;this.st0=d.st;this.big=!!BN[k];this.hold=0;this.ps=0;this.pt=0;this.pm=PM[k];
    this.c.onStep=(p,s)=>{G.w.stamp(p.x,p.z,this.c.yaw,k==='brute'?.24:.17,k==='brute'?.44:.36);const q=p.distanceTo(G.cam.position);if(q<14)Snd.step(s*(k==='brute'?1.7:.8),G.pan(p),1-q/14);if(G.w.gm&&q<9&&U.uRain.value>.3)G.fx.water(p.clone().setY(G.w.height(p.x,p.z)+.03),k==='brute'?7:3,V(),.5)};this.c.onFall=p=>{G.w.stamp(p.x,p.z,this.c.yaw,1.2,1.7,.75,.2);Snd.fall(G.pan(p));G.fx.water(p,22,V(),1);G.shake(.16)};this.c.onClink=p=>Snd.clang(.18,G.pan(p))}
  get live(){return this.hp>0&&this.s!=='cut'&&this.s!=='van'}
  play(n){const m=this.c.play(n,1/(this.G.lv.slow*(this.big&&this.phase===2?.92:1)));this.hold=this.k==='ronin'&&R()<.62?RR(.22,.62):this.k==='shiro'&&n==='b3'&&R()<.7?RR(.2,.55):0;if(this.k==='twin'&&!this.fo){const o=this.G.en.find(o=>o!==this&&o.k==='twin'&&o.s==='fight'&&o.dist<7.5);if(o)o.fol=.92*this.G.lv.slow}this.fo=0;if(this.G.duel===this)this.hold=RR(.15,.95);this.s='atk';this.shot=0;this.hitDone=0;this.cue=0;this.red=!!MV[n].red;this.nm=n;if(this.red)Snd.glint(1,this.G.pan(this.c.pos));if(n==='biai'||n==='k1'||n==='w1'){this.c.drawn=0;this.c.stance='saya'}return m}
  // 攻撃が届くまでの時間（秒）。攻撃中でなければ大きな数
  get tth(){const a=this.c.at;if(this.k==='archer'){const w=this.arw;if(w&&w.on===1)return w.tt;return this.s==='atk'&&a&&!this.shot?a.w-a.t+this.dist/AV:9}return this.s==='atk'&&a&&!this.hitDone?a.w+a.a*.38-a.t+this.hold:9}
  next(){// つぎの攻撃をえらぶ
    const r=R(),k=this.k,D=this.dist;if(k==='archer')return['shoot'];if(k==='shinobi')return['n1'];if(k==='twin')return['t1'];if(k==='sohei')return r<.45?['sweep','sw2']:r<.62?['thrust','sweep']:r<.82?['sweep','sw2','sweep']:['y4'];if(k==='shiro')return r<.3?['b2','b1']:r<.6?['b1','b3']:r<.84?['b2','b1','b3']:['b4'];if(k==='kage')return r<.34?['k1']:r<.58?['e1','e2']:r<.8?['e1','e2','e3']:['e2','k1'];if(k==='bandit'||k==='ronin')return r<.45?['e1']:r<.75?['e1','e2']:r<.9?['e3']:['e4'];if(k==='spear')return D<2.0?['sweep']:r<.65?['thrust']:r<.85?['thrust','thrust']:['sweep'];if(k==='brute')return r<.55?['smash']:r<.85?['sweep']:['sweep','smash'];
    if(this.phase===1)return r<.32?['b1','b2']:r<.6?['b1','b2','b3']:r<.82?['b3']:['b4'];return r<.30?['biai']:r<.52?['b1','b2','b3']:r<.72?['b2','b1','b4']:r<.88?['b1','b2','b1','b3']:['b4']}
  range(n){const m=MV[n];return Math.max(1.5,m.hit+m.mv*.72-.55)}
  hurt(dmg,dir,o={}){const G=this.G,c=this.c,tr=G.tri;
    if(G.duel===this&&!o.par){G.fumble(this,dir);return'none'}
    if(this.s==='wait'&&!o.par){G.counter(this,dir);return'none'}
    if(tr){if(tr.only==='iai'&&!o.iai||tr.only==='par'&&!o.par){if(this.s==='idle')G.alert(this);if(this.s!=='atk'){this.s='block';this.t=.4;c.stance='guard'}c.hitFx(dir,.5);this.kb.copy(dir).multiplyScalar(1.6);return'block'}if(tr.one===1)dmg=9999}const from=Math.atan2(-dir.x,-dir.z);const front=Math.abs(angD(c.yaw,from))<1.35;
    if(this.s==='idle')G.alert(this);
    if(!o.iai&&!o.heavy&&front&&(this.s==='fight'||this.s==='block')&&(this.s==='block'||R()<this.d.blk)&&!(G.h.fire>0)){this.s='block';this.t=.45;c.stance='guard';c.hitFx(dir,.7);this.kb.copy(dir).multiplyScalar(2.2);this.bal(.26);return'block'}
    this.hp-=dmg;c.hitFx(dir,o.heavy||o.iai?2:1.2);this.bar=3;this.kb.copy(dir).multiplyScalar(this.k==='brute'?.7:this.big?1.1:2.6*(o.heavy?1.5:1));
    if(this.hp<=0){this.kill(dir,o);return'kill'}
    if(this.s==='open'||this.s==='fin')return'hit';this.bal(o.bal??(o.iai?.4:o.heavy?.34:.08));if(this.s==='open')return'hit';
    this.pd+=dmg;const now=G.stat.t;if(now-(this.lh||-9)>1.6)this.hc=0;this.lh=now;this.hc=(this.hc||0)+1;const p=o.break_?1:this.d.poise;
    if(!o.iai&&!o.heavy&&this.k!=='brute'&&this.hc>=(this.big?4:3)&&this.s!=='atk'){this.hc=0;this.pd=0;this.s='block';this.t=.22;c.stance='guard';c.at=null;this.q=null;this.kb.copy(dir).multiplyScalar(4.2);this.angry=1;return'hit'}
    if(this.pd>=p&&!(this.s==='atk'&&this.angry)){this.pd=0;this.stag(o.heavy||o.iai?.75:.42)}
    if(this.big&&this.phase===1&&this.hp<this.max*.5){this.phase=2;this.stag(1.1);this.ai=1.2;G.bossTurn(this)}return'hit'}
  // 体崩し
  bal(x){const G=this.G;if(!this.live||this.s==='open'||this.s==='fin'||this.s==='idle'||G.tri&&(G.tri.only||G.tri.one))return;this.ps+=x*G.M.ps;this.pt=2.8;this.bar=3;if(this.ps>=this.pm)this.open()}
  open(){const G=this.G,p=this.c.bone('chest').clone();if(G.duel===this)G.duelEnd(0);this.stag(this.big?2.6:3.0);this.s='open';this.ps=0;this.angry=0;this.c.stance='drop';this.bar=4;G.fx.sparks(p,34,V(),1.1);G.fx.cut(p,V(1,.1,0),1.5,.05);Snd.broke(G.pan(p));G.slow(.30,.34);G.shake(.3);G.inp.rumble(150,.8,.8);G.ui.pop('崩れ',1);G.ui.tip('fin')}
  // 忍び：煙にまぎれて消え、背後に出る
  vanish(){const G=this.G,p=this.c.bone('chest').clone();this.s='van';this.t=RR(.55,.8);this.c.at=null;this.q=null;this.show(false);G.fx.smoke(p,34);Snd.van(G.pan(p));if(G.lock===this)G.lock=null}
  show(v){const c=this.c;c.root.visible=v;c.sword.visible=v;if(c.cape)c.cape.m.visible=v}
  appear(){const G=this.G,h=G.h,c=this.c,wh=this.k==='shiro',y=h.c.yaw+(wh?RR(-2.6,2.6):PI+RR(-.55,.55)),q=wh?5.6:2.5;c.pos.set(h.pos.x+Math.sin(y)*q,0,h.pos.z+Math.cos(y)*q);G.w.collide(c.pos,.36);G.bound(c.pos,.3);c.pos.y=G.w.height(c.pos.x,c.pos.z);c.yaw=Math.atan2(h.pos.x-c.pos.x,h.pos.z-c.pos.z);c.vel.set(0,0,0);this.kb.set(0,0,0);c.first=1;c.gs=undefined;if(c.cape)c.cape.init=0;this.show(true);G.fx.smoke(c.pos.clone().setY(c.pos.y+1),26);Snd.van(G.pan(c.pos),1);this.dist=q;this.play(wh?'w1':this.k==='kage'?'k1':'n1')}
  stag(t){if(this.s==='van')this.show(true);this.s='stag';this.t=t;this.c.at=null;this.c.drawn=1;this.c.stance='guard';this.c.crouch=.5;this.q=null;this.red=0;if(this.G.tok===this)this.G.tok=null}
  kill(dir,o={}){const G=this.G;this.hp=0;if(o.iai){this.s='cut';this.t=o.wait??.30;this.dir=dir.clone();this.c.at=null;return}this.fallDown(dir,o.heavy?1.5:1.05)}
  fallDown(dir,p){this.s='dead';this.t=0;this.c.die(dir,p);this.G.killed(this,dir)}
  update(dt){const G=this.G,c=this.c,h=G.h,w=G.w;this.t-=dt;if(this.bar)this.bar=Math.max(0,this.bar-dt);if(this.ex>0)this.ex-=dt;if((this.pt-=dt)<0&&this.ps>0)this.ps=Math.max(0,this.ps-dt*.22);
    if(this.s==='dead'){c.update(dt,w);G.fx.trailUp(this.tr,false,null,null,dt);return}
    const dx=h.pos.x-c.pos.x,dz=h.pos.z-c.pos.z,D=this.dist=Math.hypot(dx,dz)||.01,ya=Math.atan2(dx,dz);const v=V();let turn=5;c.look=this.s==='idle'&&D>13?null:h.c.bone('head');
    if(this.s==='cut'){if(this.t<=0){this.fallDown(this.dir,1.15);return}}
    else if(this.s==='van'){turn=0;if(this.t<=0){this.appear()}else{c.pos.y=w.height(c.pos.x,c.pos.z);return}}
    // 影：鞘に納めて待つ。ここで斬ると斬り返される。待てば、むこうから来る
    else if(this.s==='wait'){turn=9;c.stance='saya';c.drawn=Math.max(0,c.drawn-dt*8);c.carry=0;c.crouch=damp(c.crouch,.5,8,dt);v.set(Math.sin(ya),0,Math.cos(ya)).multiplyScalar(D>3.6?1.5:D<2.4?-.9:0);if((this.gt_=(this.gt_||0)-dt)<=0){this.gt_=.55;G.fx.glint(p=>p.copy(c.sayaPose().p),0,.5)}if(this.t<=0){c.crouch=0;this.s='fight';G.tok=this;this.play('k1')}}
    else if(this.s==='idle'){// 見張り：正面なら見つかる。背を向けている間は、忍び足（納刀）なら気づかれない
      turn=0;const pa=G.arena>0&&!this.big&&!G.tri&&!G.night;if(pa){this.lt=(this.lt??RR(0,6.4))+dt;const u=this.lt%6.6;const y=(u<3?PI:0)+this.side*.35;c.yaw+=cl(angD(c.yaw,y),-2.6*dt,2.6*dt)}
      if(G.mode==='play'){const an=Math.abs(angD(c.yaw,ya)),sp=h.c.vel.length(),snk=h.s==='saya';const see=pa?an<1.1&&D<(snk?6:8.5)||D<(snk?1.0:sp>4.4?6:sp>1?3.3:1.6):D<8.5;if(see){this.al=(this.al||0)+(pa&&!snk?dt/.38:1);if(this.al>=1)G.alert(this)}else this.al=Math.max(0,(this.al||0)-dt*.8)}}
    else if(this.s==='open'||this.s==='fin'){turn=0;c.carry=0;c.crouch=damp(c.crouch,1.55,this.s==='fin'?4:12,dt);if(this.s==='open'&&this.t<=0){this.s='fight';c.stance=this.st0;c.crouch=0;this.cool=RR(.1,.5);G.ui.untip('fin')}}
    else if(this.s==='stag'){turn=2;if(this.t<=0){this.s='fight';c.stance=this.st0;c.crouch=0;this.cool=RR(.2,.7)}}
    else if(this.s==='block'){if(this.t<=0){this.s='fight';c.stance=this.st0;if(this.angry||R()<.45){this.cool=0;if(this.angry&&(!G.tok||!G.tok.live||G.tok.s!=='atk')){G.tok=this;this.q=this.next();this.ap=0}}}}
    else if(this.s==='atk'){const a=c.at;if(!a){// つなげる・もどる
        if(G.duel===this)G.duelEnd(0);this.s='fight';this.angry=0;c.drawn=1;c.stance=this.st0;this.cool=RR(.9,1.9)*(this.big?.6:1);if(G.tok===this){G.tok=null;G.gap=G.lv.gap*RR(.7,1.2)*(this.big?.5:1)}this.red=0}
      else{const m=a.m,tt=this.tth,ar=this.k==='archer';turn=a.t<a.w-.10?5.5:0;if(ar&&!this.shot&&a.t>=a.w){this.shot=1;G.shoot(this)}if(this.nm==='thrust'&&turn)turn=3.4;if(this.hold>0&&a.t>a.w*.70){this.hold-=dt;a.t-=dt;if(this.hold<=0)this.hold=0}
        // 合図：届く直前に刀が光る
        if(!this.cue&&tt<Math.max(.36,G.iaiW+.05)){this.cue=1;const tip=V(),b=V();G.fx.glint(p=>{if(this.arw&&this.arw.on===1){p.copy(this.arw.p);return}c.bladePts(b,tip);p.lerpVectors(b,tip,.78)},this.red,.36);Snd.glint(0,G.pan(c.pos));G.onCue(this)}
        if(a.t>=a.w&&a.t<a.w+a.a){if(this.nm==='biai'||this.nm==='k1'||this.nm==='w1')c.drawn=1;const need=cl(D-1.35,0,m.mv);v.set(Math.sin(c.yaw),0,Math.cos(c.yaw)).multiplyScalar((need/a.a)*1.0);if(!a.sn&&!ar){a.sn=1;Snd.swing(m.heavy||this.k==='brute'?.75:1,G.pan(c.pos));if(this.nm==='biai'||this.nm==='k1'||this.nm==='w1')Snd.iai()}}
        if(!ar&&!this.hitDone&&tt<=0){this.hitDone=1;const an=Math.abs(angD(c.yaw,ya));if(D<m.hit+.35&&an<Math.max(.42,m.arc*.62))G.hurtHero(this,this.d.dmg*DM[this.nm]*(G.night?1+.03*G.wave:1),V(Math.sin(ya),0,Math.cos(ya)));if(this.nm==='smash'||this.nm==='b4'||this.nm==='y4'){const p=V(c.pos.x+Math.sin(c.yaw)*1.6,0,c.pos.z+Math.cos(c.yaw)*1.6);p.y=w.height(p.x,p.z)+.05;G.fx.water(p,46,V(),1.7);G.shake(.42*ss(9,2,D));Snd.fall(G.pan(p))}}
        if(this.q&&this.q.length&&a.t>a.w+a.a+.13){const n=this.q[0];if(D<this.range(n)+1.2){this.q.shift();this.play(n)}else this.q=null}}}
    else{// 間合いをはかる
      if(this.fol>0&&(this.fol-=dt)<=0&&D<7.5){this.fo=1;this.play('t1');return}
      this.cool-=dt;const ring=this.d.ring*(G.tok===this&&this.k!=='archer'?.5:1);const fx=Math.sin(ya),fz=Math.cos(ya);
      if(G.tok===this){const n=this.q[0];if(D<this.range(n)&&Math.abs(angD(c.yaw,ya))<.5){this.q.shift();this.play(n)}else{v.set(fx,0,fz).multiplyScalar(this.d.sp*(D>4?1.75:1.25));if(this.k==='spear'&&D<1.5)v.multiplyScalar(-1);this.ap=(this.ap||0)+dt;if(this.ap>4){this.ap=0;G.tok=null}}}
      else{const e=D-ring;let f=cl(e*1.1,-1,1.5);if(Math.abs(e)<.35)f=0;v.set(fx,0,fz).multiplyScalar(f*this.d.sp*.8);const s=this.side*this.d.sp*.36;if(this.k==='archer'&&D<5)v.multiplyScalar(1.25);v.x+=fz*s;v.z-=fx*s;if(R()<dt*.25)this.side*=-1;
        if(this.cool<=0&&G.mode==='play'&&G.askTok(this)){if(this.k==='shinobi'&&R()<.72||this.k==='kage'&&this.phase===2&&R()<.34||this.k==='shiro'&&this.phase===2&&R()<.6){this.vanish();return}if(this.k==='kage'&&R()<.46){this.s='wait';this.t=RR(1.5,2.5);this.gt_=0;Snd.sheath();G.ui.note('wait');return}this.q=this.next();this.ap=0}}
      if(!c.bow)c.carry=damp(c.carry,D>6&&v.length()>2.2?1:0,8,dt)}
    if(this.s!=='idle'&&this.s!=='cut'){for(const o of G.en)if(o!==this&&o.live){const x=c.pos.x-o.c.pos.x,z=c.pos.z-o.c.pos.z,l=Math.hypot(x,z);if(l<1.25&&l>.01){v.x+=x/l*(1.25-l)*3;v.z+=z/l*(1.25-l)*3}}}
    if(turn)c.yaw+=cl(angD(c.yaw,ya),-turn*dt,turn*dt);
    this.kb.multiplyScalar(Math.exp(-7*dt));c.vel.lerp(v,1-Math.exp(-(this.s==='atk'?40:7)*dt));c.pos.addScaledVector(c.vel,dt).addScaledVector(this.kb,dt);if(D<.75&&this.s!=='cut'){c.pos.x-=dx/D*(.75-D);c.pos.z-=dz/D*(.75-D)}
    w.collide(c.pos,.36);G.bound(c.pos,.3);c.pos.y=w.height(c.pos.x,c.pos.z);c.update(dt,w);
    const a=c.at,b1=V(),b2=V(),on=a&&a.t>=a.w-.02&&a.t<a.w+a.a+.05;if(on)c.bladePts(b1,b2);this.tr.m.uniforms.c.value.setRGB(...(this.red?[1.3,.25,.12]:[.75,.78,.82]));this.tr.m.uniforms.a.value=.62;G.fx.trailUp(this.tr,on,b1,b2,dt)}
  remove(){this.c.remove();this.G.fx.drop(this.tr)}
}
export class Game{
  constructor(stage,inp,ui){this.st=stage;this.w=stage.world;this.cam=stage.cam;this.inp=inp;this.ui=ui;this.fx=new Fx(stage);this.en=[];this.lvI=1;this.lv=LV[1];this.mode='title';this.wl=[];this.os=[];this.wi=0;this.fo=0;this.ts=1;this.stop=0;this.slowT=0;this.tr=0;this.cy=0;this.cp=.10;this.camP=V(0,2,0);this.pv=V();this.pvV=V();this.dist=3.4;this.ars=[];this.M={...M0};this.night=null;this.opt={sens:1,inv:0,shake:1,assist:1};this.arena=0;this.htr=this.fx.trail();this.tt=0;
    this.w.onLight=l=>{Snd.light(this.pan(l.p));this.fx.flash(l.p,.8,0xff8a3a)};this.newHero();this.ch=0;this.tri=null;this.fit=0;this.nt=0;this.reset(0)}
  newHero(){if(this.h)this.h.c.remove();const c=new Char('hero',this.st,{fit:this.fit});const h=this.h={c,pos:c.pos,hp:100,ki:1,s:'move',t:0,inv:0,ch:0,chain:0,cn:0,kb:V(),combo:0,buf:{},gt:9,flask:0,run:0};c.onStep=(p,s,y)=>{Snd.step(s*.9,0,1);this.w.stamp(p.x,p.z,y??c.yaw);if(U.uSnow.value>.4&&s>.9)this.fx.water(V(p.x,this.w.height(p.x,p.z)+.04,p.z),3,V(),.5);if(U.uRain.value>.3)this.fx.water(V(p.x,this.w.height(p.x,p.z)+.03,p.z),4,V(),.55)};c.onFall=p=>{Snd.fall(0);this.fx.water(p,24);this.shake(.2)};c.onClink=()=>Snd.clang(.2);return h}
  pan(p){const c=this.cam;const x=p.x-c.position.x,z=p.z-c.position.z,l=Math.hypot(x,z)||1;return (-Math.cos(this.cy)*x+Math.sin(this.cy)*z)/l}
  // ---- はじめ・やりなおし ----
  reset(a,full,night){this.arena=a;for(const w of this.ars)this.st.sc.remove(w.m);this.ars=[];this.M={...M0};if(!this.tri||night)for(const o of OSHI)if(this.os.includes(o.k))o.f(this.M);this.jz=(full||!this.jz)?[]:this.jz;this.night=night?{n:0,k:0,got:[]}:null;this.pickT=0;this.sct=0;this.tdone=0;this.stk=0;this.mkT=-9;this.duel=null;this.duelW=0;if(night){this.ch=0;this.tri=null}const T=this.tri,nt=T&&T.snow?2:!T&&!night&&this.ch===2?2:night||!T&&this.ch===1||T&&T.night?1:0;for(const e of this.old||[])e.remove();this.old=[];this.wt=0;if(this.finish||this.fm){this.finish=0;this.fm=undefined;this.fe=0;this.nt=-1;this.w.lm.uniforms.amt.value=.5;Snd.amb(1)}if(this.nt!==nt){this.nt=nt;this.st.mood(0,nt);this.st.envMap();Snd.amb(1)}for(const e of this.en)e.remove();this.en=[];this.tok=null;this.gap=.6;this.wave=-1;this.fight=0;this.over=0;if(full){this.stat={t:0,hit:0,mikiri:0,par:0,kill:0,best:0,dead:0};this.deaths=0}
    if(this.h.c.rag)this.newHero();const h=this.h,A=ARENA[a],z=a===0?1.5:A.z-A.r-(a===4?5.5:6);h.pos.set(pathX(z),0,z);h.pos.y=this.w.height(h.pos.x,z);if(night||T){h.pos.z=A.z-(T?2.6:3.5);h.pos.x=pathX(h.pos.z);h.pos.y=this.w.height(h.pos.x,h.pos.z)}h.fire=0;this.qt=0;this.blz=0;h.f=null;this.fo=0;h.mx=100+this.M.mx;Object.assign(h,{hp:h.mx,ki:this.M.ki0,s:'move',t:0,inv:0,ch:0,chain:0,cn:0,combo:0,buf:{},gt:9});h.kb.set(0,0,0);h.c.at=null;h.c.vel.set(0,0,0);h.c.yaw=0;h.c.drawn=0;h.dr=0;h.hitF=null;h.c.carry=1;h.c.crouch=0;h.c.stance='chudan';h.c.first=1;h.c.gs=undefined;if(h.c.cape)h.c.cape.init=0;this.cy=0;this.cp=.09;this.lock=null;this.ts=1;this.slowT=0;this.stop=0;this.snapCam=1;
    this.w.lightsFrom(night?9:T?a+1:a);this.guard=night||T?0:Math.min(.6,Math.max(0,(this.deaths||0)-1)*.2);if(night){this.fight=1;this.wt=1.5;h.dr=0}else if(T){this.spawnWave(0);this.fight=1;h.dr=1;h.c.drawn=1;for(const e of this.en){e.cool=RR(.9,1.6);if(e.big)this.ui.boss(e)}this.gap=1}else this.spawnWave(0,true);this.ui.boss(null);this.ui.guard(this.guard>0)}
  spawnWave(i,idle){this.wave=i;this.wcl=0;const A=ARENA[this.arena],W=this.night?this.genWave(i):this.waves[i];if(this.night){this.old.push(...this.en);this.en=[];while(this.old.length>4)this.old.shift().remove()}const cx=pathX(A.z);W.forEach(([k,x,z])=>{let px=cx+x,pz=A.z+z;const e=new En(this,k,px,pz);if(!idle){const s=x<0?-1:x>0?1:R()<.5?-1:1;pz=A.z+Math.min(A.r-1,z);e.c.pos.set(cx+x*1.4,0,pz);e.s='fight';e.cool=RR(1.4,2.2);this.fx.water(V(px,this.w.height(px,pz)+.1,pz),10)}else e.c.yaw=PI+RR(-.5,.5);if(this.night){const q=k==='boss'||k==='shiro'?.42:k==='kage'?.55:1;e.max=e.hp=e.d.hp*this.lv.hp*q*(1+.045*i);if(e.big){this.ui.boss(e);this.ui.title(BN[k],'ふたたび');Snd.taiko(1.2)}}this.en.push(e)});if(this.night)this.ui.wave(i+1);if(this.tri&&i)for(const e of this.en)if(e.big&&e.s!=='dead'){this.ui.boss(e);this.ui.title(BN[e.k],'')}if(this.tri&&this.tri.hp)for(const e of this.en){e.max=e.d.hp*this.lv.hp*this.tri.hp;if(e.s!=='dead')e.hp=Math.min(e.hp,e.max)}for(const k of['ronin','shinobi','sohei','twin'])if(!this.tri&&W.some(o=>o[0]===k))this.ui.note(k)}
  // 波がすすむほど、数と組み合わせがきつくなる。五つごとに鬼面
  genWave(n){const bs=n%5===4;let b=2+n*.62;const out=[];if(bs){out.push([['boss','kage','shiro'][(n/5|0)%3],0,6]);b=Math.max(0,b-6.5)}const T_=[['bandit',1,0],['spear',1.6,1],['archer',1.7,2],['brute',3.3,3],['ronin',1.8,4],['shinobi',2.1,6],['sohei',2.6,7]];const mx=bs?2:n<3?3:4;let g=0;while(b>=1&&out.length<mx&&g++<30){const c=T_.filter(t=>t[1]<=b&&n>=t[2]&&!(t[0]!=='bandit'&&out.filter(o=>o[0]===t[0]).length>1));if(!c.length)break;const left=mx-out.length,w=c[Math.min(c.length-1,(R()*c.length+(b/left>1.6?1:0))|0)];out.push([w[0],0,0]);b-=w[1]}
    return out.map((o,i)=>BN[o[0]]?o:[o[0],(i%2?1:-1)*(1.6+1.5*(i>>1))+RR(-.4,.4),o[0]==='archer'?8.5:5+RR(0,3)])}
  get waves(){return this.tri?this.tri.w:[WAVES,WAVES2,WAVES3][this.ch][this.arena]}
  addKi(x){const h=this.h;h.ki=Math.min(3,h.ki+x*this.M.ki)}
  get iaiW(){return this.lv.iai+this.M.iai}
  picks(){const c=FUDA.filter(f=>!this.night.got.includes(f.k));for(let i=c.length-1;i>0;i--){const j=R()*(i+1)|0;[c[i],c[j]]=[c[j],c[i]]}return c.slice(0,3)}
  take(f){const h=this.h;this.night.got.push(f.k);f.f(this.M,this);h.mx=Math.max(40,100+this.M.mx);h.hp=Math.min(h.mx,h.hp+12);Snd.heal();this.fx.leaves(h.c.bone('chest'),30,V(),1);this.wt=.7}
  // ---- 矢 ----
  shoot(e){const c=e.c,p=c.sword.localToWorld(V(0,.1,.012)),t=this.h.c.bone('chest').clone();t.y+=.04;const v=t.sub(p).normalize().multiplyScalar(AV),m=arrowMesh();this.st.sc.add(m);const w={m,p,v,e,on:1,t:0,tt:e.dist/AV};e.arw=w;this.ars.push(w);Snd.bow(this.pan(p))}
  arrows(dt){const h=this.h,q=V();for(const w of this.ars){w.t+=dt;if(w.on){w.p.addScaledVector(w.v,dt);const tg=w.on===2?w.e.c.bone('chest'):h.c.bone('chest');q.subVectors(tg,w.p);const sp=w.v.length(),al=q.dot(w.v)/sp;w.tt=al/sp;const off=Math.sqrt(Math.max(0,q.lengthSq()-al*al));
          if(w.on===1&&al<.35&&!w.ps){w.ps=1;if(off<.62&&h.hp>0){if(h.inv>0)w.on=3;else{const d=V(w.v.x,0,w.v.z).normalize();this.hurtHero(w.e,w.e.d.dmg*(this.night?1+.03*this.wave:1),d,w);if(w.on===1)w.on=0,w.t=9}}else w.on=3}
          if(w.on===2&&al<.3){w.on=0;w.t=9;if(w.e.live){const d=V(w.v.x,0,w.v.z).normalize(),pp=w.e.c.bone('chest').clone();w.e.hurt(90,d,{heavy:1});this.fx.water(pp,24,d,1.2);this.fx.leaves(pp,14,d,1);Snd.hit(1.1,this.pan(pp));this.hs(90);this.shake(.2)}}
          const gy=this.w.height(w.p.x,w.p.z);if(w.on&&(w.p.y<gy+.05||w.t>1.6)){w.on=0;w.t=0;Snd.block(this.pan(w.p)*.5)}
          w.m.position.copy(w.p).addScaledVector(w.v,-.45/sp);w.m.quaternion.setFromUnitVectors(V(0,0,1),q.copy(w.v).normalize())}}
    this.ars=this.ars.filter(w=>{if(!w.on&&w.t>5){this.st.sc.remove(w.m);if(w.e.arw===w)w.e.arw=null;return false}return true})}
  // 一騎討ち：鞘に納めたまま近づくと、ひとりが進み出る。待ち切れば 灯が満ちる
  duelOn(e){this.duel=e;this.tok=e;e.s='fight';e.ap=-5;e.q=[{spear:'thrust',brute:'smash',shinobi:'e3'}[e.k]||'e4'];this.ui.title('一騎討ち','光るまで 待て');Snd.flute(392,1.6,.12,.1);Snd.taiko(1.1);this.ui.used('duel')}
  duelEnd(w){if(!this.duel)return;this.duel=null;this.gap=w?1.1:.35;if(w){this.h.ki=3;this.h.hp=Math.min(this.h.mx,this.h.hp+20);this.stat.duel=(this.stat.duel||0)+1;setTimeout(()=>this.mode==='play'&&this.ui.big('一騎討ち　勝ち'),1000);this.ui.heal();for(const o of this.en)if(o.live){o.stag(1.2);o.kb.copy(o.c.pos).sub(this.h.pos).setY(0).normalize().multiplyScalar(4)}}}
  alert(e){if(this.fight)return;this.fight=1;e.ex=.7;Snd.notice(this.pan(e.c.pos));this.gap=this.arena===0?1.1:.5;for(const o of this.en)if(o.s==='idle'){o.s='fight';o.cool=RR(.2,1)}const h=this.h;const du=h.s==='saya'&&!this.tri&&!this.night&&!e.big?[...this.en].filter(o=>o.k!=='archer').sort((a,b)=>a.c.pos.distanceTo(h.pos)-b.c.pos.distanceTo(h.pos))[0]:null;if(h.c.drawn<.5&&h.s==='move')this.draw();Snd.taiko(1);Snd.taiko(.7,.16);if(this.en[0].big){const kk=this.en[0].k;this.ui.boss(this.en[0]);this.ui.title(BN[kk],{kage:'もう一人の 灯守',shiro:'雪を呼ぶ者'}[kk]||'灯を奪った者');this.slow(.35,1.0)}else if(du)this.duelOn(du);else this.ui.tip('atk')}
  fumble(e,dir){// 一騎討ちで 早く抜いた：見透かされて、すきだらけになる
    const h=this.h;this.duelEnd(0);e.s='fight';e.c.at=null;e.kb.copy(dir).multiplyScalar(7);e.cool=0;this.fx.sparks(e.c.bone('chest').clone(),18,dir.clone().multiplyScalar(-1),.9);Snd.block(0);h.c.at=null;h.s='hit';h.t=.75;h.kb.copy(dir).multiplyScalar(-2);this.ui.pop('早い',1);this.gap=0;this.tok=e;e.q=['e1'];e.ap=0}
  counter(e,dir){// 影が鞘に納めている時に斬った：斬り返される
    const h=this.h,d=V().subVectors(h.pos,e.c.pos).setY(0).normalize();e.s='fight';e.c.drawn=1;e.play('k1');e.c.at.t=e.c.at.w;e.hitDone=1;e.cue=1;const p=h.c.bone('chest').clone();this.fx.cut(p,V(.8,.3,.4),1.8,.06);Snd.iai();h.inv=0;h.s='move';this.ui.pop('斬り返し',1);this.hurtHero(e,e.d.dmg*1.35,d)}
  bossTurn(e){if(e.k==='shiro'){this.blz=1;Snd.taiko(1.2);Snd.wind&&Snd.wind();Snd.flute(262,2.2,.12,.1);this.slow(.3,.8);this.ui.title('吹雪','姿を追うな　光を待て');this.fx.water(e.c.bone('chest').clone(),70,V(),2.2);return}if(e.k==='kage'){Snd.taiko(1.2);Snd.flute(233,2,.12,.1);this.slow(.3,.8);this.ui.title('影 二つ','消えて 後ろに立つ');this.fx.smoke(e.c.bone('chest').clone(),50);return}Snd.taiko(1.2);Snd.flute(311,2,.12,.1);this.slow(.3,.8);this.ui.title('抜刀','鬼も 鞘に納める');this.fx.leaves(e.c.bone('chest'),40,V(),1.4)}
  askTok(e){if(this.tri&&this.tri.k==='jun'&&this.gap>.35)this.gap=.35;if(this.gap>0||this.h.hp<=0)return false;const at=this.en.filter(o=>o.live&&(o.s==='atk'||this.tok===o)).length;const mx=this.arena<1?1:this.night&&this.wave>=6?2:this.lv.tok;if(this.tok||at>=mx)return false;if(R()<.2)return false;this.tok=e;return true}
  killed(e,dir){this.stat.kill++;if(this.M.eat)this.h.hp=Math.min(this.h.mx,this.h.hp+this.M.eat);if(e.arw&&e.arw.on===1)e.arw.on=3;const p=e.c.bone('chest').clone();this.fx.leaves(p,e.big?120:e.k==='brute'?52:34,dir,1);this.fx.water(p,16,dir);if(this.tok===e)this.tok=null;if(this.lock===e)this.lock=null;this.gap=Math.max(this.gap,.45);
    if(!this.wcl&&!this.en.some(o=>o.hp>0)){this.wcl=1;if(this.night){const n=this.night;n.n++;this.ui.boss(null);this.slow(.35,.5);Snd.clear();this.ui.survived(n.n);this.addKi(.5);if(n.n%2===0&&n.got.length<FUDA.length)this.pickT=1.5;else this.wt=1.6;if(n.n%5===0){this.sct=1.7;if(this.pickT)this.pickT=3.6;else this.wt=3.6}}else if(this.tri&&this.tri.dojo){if(this.wave+1>=this.waves.length)this.wave=-1;this.wt=.6;const D=this.en.filter(o=>!o.live);while(D.length>2){const o=D.shift();o.remove();this.en.splice(this.en.indexOf(o),1)}}else if(this.wave+1<this.waves.length){this.wt=this.tri?.45:.9}else if(this.tri){this.tdone=1.7;this.over=2;this.ot=-99;this.ui.boss(null);this.slow(.2,1.2);this.shake(.4);Snd.clear();this.ui.big('見事')}else this.won(e,p)}}
  won(e,p){this.over=1;this.ot=0;this.blz=0;if(e.big){this.slow(.18,2.0);this.shake(.6);Snd.iai();this.ui.boss(null);this.finish=1;this.ft=0;this.w.light(4)}else{this.slow(.30,.7);Snd.clear()}}
  // ---- 演出 ----
  slow(s,d){this.slowS=s;this.slowT=d;this.slowD=d}
  hs(ms){this.stop=Math.max(this.stop,ms/1000)}
  shake(k){this.tr=Math.min(1,this.tr+k)}
  draw(){const h=this.h;if(!h.dr){h.dr=1;Snd.draw()}}
  // ---- 侍 ----
  target(maxD=5,ang=1.5,yaw){let b=null,bs=1e9;const h=this.h;const y=yaw??h.c.yaw;for(const e of this.en){if(!e.live)continue;const x=e.c.pos.x-h.pos.x,z=e.c.pos.z-h.pos.z,d=Math.hypot(x,z);if(d>maxD)continue;const a=Math.abs(angD(y,Math.atan2(x,z)));if(a>ang)continue;const s=d+a*1.5-(e===this.lock?3:0);if(s<bs){bs=s;b=e}}return b}
  near(){let b=null,m=1e9;for(const e of this.en)if(e.live){const d=e.c.pos.distanceTo(this.h.pos);if(d<m){m=d;b=e}}return[b,m]}
  wish(){const [x,y]=this.inp.mv,c=Math.cos(this.cy),s=Math.sin(this.cy);return V(s*y-c*x,0,c*y+s*x)}
  hurtHero(e,dmg,dir,w){const h=this.h,I=this.inp;if(h.hp<=0||h.inv>0)return;dmg*=this.lv.dmg*(1-this.guard)*this.M.hurt;const c=h.c;if(w&&h.s==='guard')c.yaw=Math.atan2(-dir.x,-dir.z);const fr=Math.abs(angD(c.yaw,Math.atan2(-dir.x,-dir.z)))<1.5;const mid=c.bone('chest').clone().addScaledVector(dir,-.4);
    if(h.s==='guard'&&fr&&!(e.red&&!w)){if(h.gt<this.lv.par){// 弾き
        if(this.tri&&this.tri.dojo)this.mark(0,h.gt,this.lv.par);
        this.stat.par++;this.addKi(.7+this.M.hibi);if(w){w.on=2;w.ps=0;w.v.subVectors(e.c.bone('chest'),w.p).normalize().multiplyScalar(AV*1.35)}else{e.stag(1.15);e.bal(.58);e.kb.copy(dir).multiplyScalar(-3.2);if(this.tri&&this.tri.only==='par')e.hurt(e.max*.36,dir.clone().multiplyScalar(-1),{heavy:1,par:1})}if(this.M.fox)for(const o of[...this.en])if(o.live&&o.c.pos.distanceTo(h.pos)<4.6){const d=V().subVectors(o.c.pos,h.pos).setY(0).normalize();this.fx.sparks(o.c.bone('chest').clone(),26,d,1);o.hurt(26*this.M.fox,d,{heavy:1})}this.fx.sparks(mid,40,dir.clone().multiplyScalar(-1),1.2);Snd.clang(1,0);this.hs(95);this.slow(.35,.28);this.shake(.3);I.rumble(120,.9,.8);if(e.s!=='open')this.ui.pop(w?'射返し':'弾き',1);h.inv=.35;h.gt=9;return}
      if(this.tri&&this.tri.dojo&&h.gt<1.6)this.mark(-1,h.gt,this.lv.par);h.hp-=dmg*.12*this.M.chip;h.kb.copy(dir).multiplyScalar(3.4);c.hitFx(dir,1);this.fx.sparks(mid,14,dir.clone().multiplyScalar(-1),.8);Snd.block(0);this.hs(45);this.shake(.16);I.rumble(70,.4,.4);this.addKi(.08);if(h.hp<=0)h.hp=1;return}
    if(this.tri&&this.tri.dojo){this.mark(1,0,h.s==='guard'?this.lv.par:this.iaiW);dmg=Math.min(dmg,h.hp-1)}
    if(h.s==='saya'){dmg*=1.5;h.ch=0}
    if(this.tri&&this.tri.one)dmg=999;this.stat.hit++;h.hp=this.tri&&this.tri.dojo?Math.max(1,h.hp-dmg):h.hp-dmg;h.cn=0;h.chain=0;h.inv=.55;h.kb.copy(dir).multiplyScalar(e.red?6.5:3.8);c.at=null;c.hitFx(dir,2.2);if(h.c.drawn<.5)this.draw();h.s='hit';h.t=e.red?.62:.36;this.fx.leaves(mid,7,dir,.7);this.fx.water(mid,14,dir,1);this.fx.cut(mid,V(R()-.5,R()-.5,R()-.5),.5,.02);Snd.hurt(e.red?1.2:.9);this.hs(e.red?120:80);this.shake(e.red?.75:.45);I.rumble(e.red?260:150,1,.7);this.ui.hurt();
    if(h.hp<=0){h.hp=0;h.s='dead';h.t=0;c.die(dir,1.15);this.deaths++;this.stat.dead++;this.slow(.22,1.1);Snd.dead();this.mode='dead';this.dt0=0;this.ui.dead()}}
  strike(n,o={}){// 斬りが当たる
    const h=this.h,c=h.c,m=c.at.m,dmg0=o.dmg??HD[n];for(const e of this.en){if(!e.live||c.at.hit.has(e)||o.iai&&e===h.per&&h.hitF)continue;const x=e.c.pos.x-h.pos.x,z=e.c.pos.z-h.pos.z,d=Math.hypot(x,z);if(d>m.hit+(o.r||0)+(e.k==='brute'?.25:0)||Math.abs(angD(c.yaw,Math.atan2(x,z)))>m.arc+(d<1?.6:0))continue;c.at.hit.add(e);
      const dir=V(x/d,0,z/d),p=e.c.bone('chest').clone().addScaledVector(dir,-.12);const back=Math.abs(angD(e.c.yaw,Math.atan2(x,z)))<.9;const r=e.hurt(dmg0*(h.fire>0?1.35:1)*this.M.atk*(o.iai?1:this.M.slash)*(back?1.4:1),dir,{heavy:m.heavy,iai:o.iai,break_:o.iai,bal:o.bal});if(r==='none'||!c.at)return;const b1=V(),b2=V();c.bladePts(b1,b2);const bd=c.at.bp?b2.clone().sub(c.at.bp):V(1,.3,0);if(bd.length()<.01)bd.set(1,.3,0);
      if(r==='block'){this.fx.sparks(p,16,dir.clone().multiplyScalar(-1),.9);Snd.block(this.pan(p));this.hs(40);this.shake(.12);h.kb.copy(dir).multiplyScalar(-1.6);this.inp.rumble(50,.3,.4);continue}
      const hv=m.heavy||o.iai||r==='kill';if(!o.wz)this.addKi((o.iai?.25:.14));this.fx.cut(p,bd,hv?1.35:.85,hv?.055:.035);this.fx.leaves(p,hv?16:7,dir,.8);this.fx.water(p,hv?26:14,dir,hv?1.3:.9);if(e.k==='brute'||e.big)this.fx.sparks(p,10,dir,.7);Snd.hit(hv?1.15:.85,this.pan(p));this.hs(r==='kill'?120:hv?95:58);this.shake(hv?.34:.16);this.inp.rumble(hv?140:70,hv?.9:.5,.5);if(r==='kill'&&!o.iai)this.slow(.45,.22)}}
  // ---- とどめ：崩れた相手を 突いて 斬りぬける ----
  finish1(e){const h=this.h,c=h.c;h.s='fin';const am=e.s==='idle';h.f={e,t:0,n:0,am};c.crouch=0;h.ch=0;h.buf={};e.s='fin';e.t=9;c.yaw=Math.atan2(e.c.pos.x-h.pos.x,e.c.pos.z-h.pos.z);e.c.yaw=c.yaw+(am?0:PI);this.draw();c.drawn=1;c.play('stab');c.at.hit=new Set();this.gap=Math.max(this.gap,1.4);this.fs=R()<.5?-1:1;this.ui.untip();this.ui.used('fin');if(am)this.stat.am=(this.stat.am||0)+1;else this.stat.fin=(this.stat.fin||0)+1;Snd.swing(.8)}
  finUp(dt){const h=this.h,f=h.f,e=f.e,c=h.c;f.t+=dt;h.inv=Math.max(h.inv,.35);const d=V(Math.sin(c.yaw),0,Math.cos(c.yaw));if(e.hp<=0||e.s!=='fin'){if(f.n<2){h.s='move';return}}
    if(f.n<2){const D=e.k==='brute'?1.25:1.05,x=e.c.pos.x-d.x*D-h.pos.x,z=e.c.pos.z-d.z*D-h.pos.z,k=1-Math.exp(-22*dt);h.pos.x+=x*k;h.pos.z+=z*k}
    const p=e.c.bone('chest').clone();if(!f.n&&f.t>.17){f.n=1;if(f.am){this.fight=1;for(const o of this.en)if(o.s==='idle'){o.s='fight';o.ex=.9;o.stag(1.5)}Snd.taiko(.7,.4)}e.c.hitFx(d,2.4);this.fx.cut(p,d.clone().add(V(0,.05,0)),1.7,.07);this.fx.water(p.clone().addScaledVector(d,.25),26,d,1.3);this.fx.leaves(p,12,d,.8);Snd.hit(1.2,0);Snd.taiko(1.1);this.hs(130);this.slow(.32,.42);this.shake(.4);this.inp.rumble(180,1,.7);for(const o of this.en)if(o!==e&&o.live&&o.s!=='idle'&&!o.big&&o.c.pos.distanceTo(h.pos)<9&&o.s!=='open')o.stag(.7)}
    else if(f.n===1&&f.t>.52){f.n=2;c.play('s3',1.25);c.at.hit=new Set();c.at.done=0;Snd.swing(.7);f.t2=c.at.w+c.at.a*.5}
    else if(f.n===2&&(f.t2-=dt)<=0){f.n=3;const s=V(-Math.cos(c.yaw)*.9,.12,Math.sin(c.yaw)*.9);this.fx.cut(p,s,2.3,.08);this.fx.leaves(p,e.big?40:26,d,1.2);this.fx.water(p,28,d,1.4);Snd.hit(1.3,0);Snd.iai();this.hs(110);this.slow(.30,.45);this.shake(.45);this.inp.rumble(200,1,1);this.addKi(f.am?.7:.35);if(this.M.zan)h.hp=Math.min(h.mx,h.hp+this.M.zan);this.ui.pop(f.am?'闇討ち':'とどめ',2,1);
      if(e.big){e.s='fight';e.hurt(e.max*.16*this.M.atk,d,{iai:1,break_:1,bal:0});if(e.live&&e.s!=='open')e.stag(1.3)}else{e.hp=0;e.fallDown(d,1.5)}}
    else if(f.n===3&&(!c.at||c.at.t>c.at.w+c.at.a+.16))h.s='move'}
  // ---- 灯の技 ----
  get wz(){return WAZA[this.wl[this.wi%Math.max(1,this.wl.length)]]}
  learn(i,q){if(this.wl.includes(i))return;this.wl.push(i);this.wl.sort();this.wi=this.wl.indexOf(i);if(!q)this.ui.learn(WAZA[i],this.wl)}
  waza(){const h=this.h,c=h.c,k=this.wz.k;h.ki-=1;h.ch=0;h.combo=0;this.draw();c.drawn=1;h.s='waza';h.n=k;const tg=this.target(k==='ama'?8:4.5,k==='ama'?1.2:3.2,this.lock?undefined:this.cy);if(tg&&k!=='tomoshi'&&k!=='shizu')c.yaw=Math.atan2(tg.c.pos.x-h.pos.x,tg.c.pos.z-h.pos.z);c.play(k);c.at.hit=new Set();h.adv=k==='ama'?cl((tg?tg.c.pos.distanceTo(h.pos)+1.6:5.4),3.2,8.6):0;h.y0=c.yaw;h.inv=Math.max(h.inv,.18);this.ui.used('waza');this.stat.wz=(this.stat.wz||0)+1;Snd.waza(k);this.fx.flash(c.bone('chest'),.7,0xff9040);this.inp.rumble(90,.5,.6)}
  wazaUp(dt,v){const h=this.h,c=h.c,a=c.at;c.carry=damp(c.carry,0,30,dt);if(!a){h.s='move';c.yaw=h.y0;return}const act=a.t>=a.w&&a.t<=a.w+a.a+.02,u=cl((a.t-a.w)/a.a,0,1);
    if(h.n==='getsu'){c.yaw=h.y0-(a.t>=a.w?PI*2*(u*u*(3-2*u)):0);if(act){h.inv=Math.max(h.inv,.08);if(!a.sn){a.sn=1;Snd.swing(.6);Snd.iai();const p=h.pos.clone();p.y+=.1;this.fx.water(p,40,V(),2);this.fx.leaves(p,26,V(),1.6)}this.strike('getsu',{dmg:30,bal:.72,wz:1})}else if(a.t>a.w)c.yaw=h.y0}
    else if(h.n==='ama'){if(a.t>=a.w-.02&&a.t<a.w+a.a){v.set(Math.sin(c.yaw),0,Math.cos(c.yaw)).multiplyScalar(h.adv/(a.a+.02));h.inv=Math.max(h.inv,.1);if(!a.sn){a.sn=1;Snd.iai();Snd.dodge()}const b=c.bone('chest');this.fx.water(V(b.x,h.pos.y+.1,b.z),5,v.clone().multiplyScalar(-.02),1);this.strike('ama',{dmg:58,bal:.6,wz:1})}}
    else if(h.n==='shizu'&&a.t>=a.w&&!a.sn){a.sn=1;this.qt=4;Snd.quiet();this.fx.flash(c.bone('chest'),.8,0xbfe0ff);this.shake(.15);const p=c.bone('chest');for(let i=0;i<50;i++){const an=i/50*6.28;this.fx.add(p.clone(),V(Math.cos(an)*4.5,RR(-.2,.4),Math.sin(an)*4.5),{l:RR(.5,1),w:RR(.008,.016),g:0,k:.03,c:[2,3,4.4],a:.9,d:1.8})}}
    else if(h.n==='tomoshi'&&a.t>=a.w&&!a.sn){a.sn=1;h.fire=10;const b=V(),t=V();c.bladePts(b,t);this.fx.flame(b,t,30);this.fx.sparks(t,24,V(0,1,0),.9);this.fx.flash(t,1.2,0xff7a30);this.shake(.2)}
    const q=V();c.bladePts(V(),q);a.bp=q}
  // 稽古場の目盛り。k -1早い 0ぴったり 1遅い、t 当たるまでの秒、w 間に合う幅の秒
  mark(k,t,w){const n=this.stat.t;if(k>0&&(this.h.s!=='saya'||n-(this.mkT??-9)<1.3)){this.stk=0;return}if(k<0)this.mkT=n;this.stk=k?0:this.stk+1;this.ui.tim(k,t,w,this.stk)}
  release(){// 居合。敵の攻撃が届く直前なら「見切り」
    const h=this.h,c=h.c;const wd=this.wish();let y=c.yaw;let per=null,bt=9;for(const e of this.en){if(!e.live)continue;const t=e.tth,d=e.c.pos.distanceTo(h.pos);if(t>-.05&&t<this.iaiW&&d<(e.k==='archer'?14:5.2)&&t<bt){bt=t;per=e}}
    if(this.tri&&this.tri.dojo){let n=9;for(const e of this.en)if(e.live&&e.s==='atk')n=Math.min(n,e.tth);if(per)this.mark(0,bt,this.iaiW);else if(n>0&&n<1.6)this.mark(-1,n,this.iaiW)}
    const tg=per||this.target(5.2,wd.length()>.2?1.0:2.4,wd.length()>.2?Math.atan2(wd.x,wd.z):this.cy);if(tg)y=Math.atan2(tg.c.pos.x-h.pos.x,tg.c.pos.z-h.pos.z);else if(wd.length()>.2)y=Math.atan2(wd.x,wd.z);c.yaw=y;
    const D=tg?tg.c.pos.distanceTo(h.pos):9,full=h.ch>=1;h.s='iai';c.play('iai',1);c.at.hit=new Set();h.iaiD=per?cl(D+1.35,2.2,per.k==='archer'?14:6.2):tg?cl(D-1.0,.4,2.2+h.ch*2.2):1.2+h.ch*2.4;h.per=per;h.pw=h.ch;h.inv=per?.75:.10+.12*h.ch;h.dir=V(Math.sin(y),0,Math.cos(y));this.setDraw(1);Snd.iai();h.ch=0;
    if(per){if(per===this.duel)this.duelW=1;h.cn++;h.chain=1.7*this.M.chain;if(per.arw&&per.arw.on===1){const w=per.arw,q=h.pos.clone().addScaledVector(h.dir,.9).setY(h.pos.y+1.3);w.on=0;w.t=9;this.fx.sparks(q,22,h.dir,.9);this.fx.cut(q,V(.3,1,0),.7,.04);Snd.clang(.6,0)}this.stat.mikiri++;this.stat.best=Math.max(this.stat.best,h.cn);const dir=h.dir.clone();const p=per.c.bone('chest').clone();h.hitT=.07;h.hitF=()=>{this.fx.cut(p,V(-Math.cos(y),.22,Math.sin(y)),2.6,.085);this.fx.leaves(p,22,dir,1.2);this.fx.water(p,30,dir,1.4);this.fx.sparks(p,16,dir,1);Snd.hit(1.3,0);this.hs(150);this.slow(.20,.62);this.shake(.55);this.inp.rumble(220,1,1);c.at&&c.at.hit.add(per);per.hitDone=1;this.addKi(1);if(per.big&&!(this.tri&&this.tri.one===1)){per.hurt(per.max*(this.tri&&this.tri.one?.34:.17),dir,{iai:1,break_:1});if(per.live)per.stag(1.5)}else{per.hp=0;per.kill(dir,{iai:1,wait:.16})}this.ui.pop(h.cn>1?'見切り '+'〇一二三四五六七八九十'[Math.min(10,h.cn)]+'連':'見切り',2)}}
    else if(full&&tg)this.slow(.5,.18)}
  setDraw(v){const c=this.h.c;if(v){c.drawn=1;this.h.dr=1}else this.h.dr=0}
  hero(dt){const h=this.h,c=h.c,I=this.inp,w=this.w;h.t-=dt;h.inv=Math.max(0,h.inv-dt);h.gt+=dt;if(h.chain>0&&h.s!=='iai'){h.chain-=dt;if(h.chain<=0)h.cn=0}
    if(this.mode==='dead'){c.update(dt,w);this.fx.trailUp(this.htr,false,null,null,dt);return}
    const play=this.mode==='play'&&!this.finish;const wd=play?this.wish():this.mode==='walk'?V(0,0,.55):V();const ml=wd.length();const P=play?{...I.p}:{},H=play?{...I.h}:{},Rl=play?I.r:{};
    for(const k in h.buf)if((h.buf[k]-=dt)<=0)delete h.buf[k];for(const k of['atk','dod','heal','waza'])if(P[k])h.buf[k]=.26;if(P.wsw&&this.wl.length>1){this.wi=(this.wi+1)%this.wl.length;Snd.ui();this.ui.wz(1)}if(this.tri&&this.tri.only==='par'&&(P.saya||H.saya)){if(P.saya){Snd.block(0);this.ui.noKi()}P.saya=0;H.saya=0}if(P.saya)h.buf.saya=.3;
    if(P.lock){if(this.lock)this.lock=null;else{this.lock=this.target(16,1.2,this.cy)||this.near()[0];if(!this.lock)Snd.ui()}}
    const [nr,nd]=this.near();const comb=this.fight&&!this.over;const v=V();let turn=0,ya=c.yaw;const tg=this.lock||(comb&&nd<7?this.target(7,3.2,ml>.3?Math.atan2(wd.x,wd.z):this.cy):null);
    if(h.dr===1&&c.drawn<1)c.drawn=Math.min(1,c.drawn+dt*6);else if(h.dr===0&&c.drawn>0&&h.s!=='iai')c.drawn=Math.max(0,c.drawn-dt*7);
    const free=h.s==='move'||h.s==='guard'||h.s==='saya';let a=c.at,ft;const can=free||(h.s==='atk'&&a&&a.t>a.w+a.a+.05)||(h.s==='iai'&&a&&a.t>a.w+a.a+.10)||(h.s==='waza'&&a&&a.t>a.w+a.a+.12);
    // かわす：いちばん優先
    if(h.buf.dod&&(can||(h.s==='atk'&&a&&a.t<a.w*.7))&&h.s!=='dodge'){delete h.buf.dod;h.s='dodge';h.t=.40;h.inv=Math.max(h.inv,.30*this.M.dod);c.at=null;h.ch=0;h.dir=ml>.2?wd.clone().normalize():V(-Math.sin(c.yaw),0,-Math.cos(c.yaw));Snd.dodge();this.fx.water(V(h.pos.x,h.pos.y+.05,h.pos.z),14,h.dir.clone().multiplyScalar(-1),.8);if(ml<=.2)h.back=1;else h.back=0}
    else if(h.buf.atk&&(can||h.s==='atk'&&a&&a.t>a.w+a.a)&&(ft=this.finT(wd))){this.finish1(ft)}
    else if(can&&h.buf.waza){delete h.buf.waza;if(!this.wl.length)Snd.count();else if(h.ki<1){Snd.count();this.ui.noKi()}else this.waza()}
    else if(can&&(P.saya||h.buf.saya||(H.saya&&h.s==='move'))&&h.s!=='saya'&&!(h.s==='move'&&!H.saya)){delete h.buf.saya;h.s='saya';c.at=null;h.ch=h.chain>0?1:0;h.sh=0;h.rd=h.ch>=1;if(c.drawn>.5||h.dr===1)Snd.sheath();h.dr=0;if(h.chain>0)c.drawn=0;this.ui.used('saya')}
    else if(can&&h.buf.atk&&h.s!=='saya'){delete h.buf.atk;const ch=h.s==='atk'||(h.s==='iai'&&0);h.combo=ch?h.combo%4+1:1;const n='s'+h.combo;const t2=this.target(4.4,ml>.3?1.15:2.6,ml>.3?Math.atan2(wd.x,wd.z):tg?c.yaw:this.cy);if(t2)c.yaw=Math.atan2(t2.c.pos.x-h.pos.x,t2.c.pos.z-h.pos.z);else if(ml>.2)c.yaw=Math.atan2(wd.x,wd.z);else if(!tg)c.yaw=this.cy;this.draw();c.drawn=1;h.s='atk';c.play(n,1.06);c.at.hit=new Set();const D=t2?t2.c.pos.distanceTo(h.pos):9;h.adv=t2?cl(D-1.35,0,MV[n].mv+1.1):MV[n].mv*.8;h.n=n;this.ui.used('atk')}
    else if(can&&H.grd&&h.s!=='saya'&&h.s!=='guard'){h.s='guard';c.at=null;this.draw();c.drawn=1;h.gt=this.lg>.32?0:9;this.lg=0;this.ui.used('grd')}
    this.lg=(this.lg||0)+dt;if(H.grd)this.lg=0;
    if(h.buf.heal&&h.ki>=1&&h.hp<h.mx&&can){delete h.buf.heal;h.ki-=1;h.hp=Math.min(h.mx,h.hp+35*this.M.heal);Snd.heal();this.ui.heal();this.fx.flash(c.bone('chest'),.5,0xffb060);this.ui.used('heal')}else if(P.heal&&h.ki<1){Snd.count();this.ui.noKi()}
    a=c.at; // ここで始まった攻撃を見る（古い状態のままだと、その場で取り消されてしまう）
    // それぞれの動き
    if(h.s==='move'){h.combo=0;const run=H.run&&ml>.4;const sp=run?5.3:comb&&nd<6?2.7+.5*ml:3.7;v.copy(wd).multiplyScalar(sp*this.M.spd);if(tg&&!run&&nd<7){ya=Math.atan2(tg.c.pos.x-h.pos.x,tg.c.pos.z-h.pos.z);turn=11}else if(ml>.1){ya=Math.atan2(wd.x,wd.z);turn=10}
      const near=nr&&nd<9&&this.fight;if(near){if(h.dr!==1)this.draw();h.nd=0}else if((h.nd=(h.nd||0)+dt)>2.2&&h.dr===1){h.dr=0;Snd.sheath()}
      c.stance=c.drawn>.4?'chudan':'saya';c.carry=damp(c.carry,(run||(c.drawn<.5&&!near)||(!tg&&ml>.3))?1:0,9,dt);c.crouch=damp(c.crouch,0,8,dt)}
    else if(h.s==='saya'){// 納刀：危ないけれど、いちばん強い
      h.sh+=dt;c.stance='saya';c.carry=damp(c.carry,0,16,dt);c.crouch=damp(c.crouch,.55,9,dt);if(h.sh>.16)h.ch=Math.min(1,h.ch+dt/.95*this.M.ch);this.addKi(dt*.42);if(h.ch>=1&&!h.rd){h.rd=1;Snd.ready();const b=V(),t=V();this.fx.glint(p=>p.copy(c.sayaPose().p),0,.4)}
      v.copy(wd).multiplyScalar(this.fight?1.45:2.3);if(tg){ya=Math.atan2(tg.c.pos.x-h.pos.x,tg.c.pos.z-h.pos.z);turn=12}else if(ml>.1){ya=Math.atan2(wd.x,wd.z);turn=6}
      if(!H.saya){if((ft=this.finT(wd))&&ft.s==='idle')this.finish1(ft);else if(h.sh>.10)this.release();else h.s='move'}}
    else if(h.s==='guard'){c.stance='guard';c.carry=damp(c.carry,0,16,dt);c.crouch=damp(c.crouch,.25,9,dt);v.copy(wd).multiplyScalar(1.7);if(tg){ya=Math.atan2(tg.c.pos.x-h.pos.x,tg.c.pos.z-h.pos.z);turn=14}if(!H.grd){h.s='move'}}
    else if(h.s==='atk'){c.carry=damp(c.carry,0,30,dt);if(!a){h.s='move';h.combo=0}else{const m=a.m;if(a.t>=a.w-.04&&a.t<a.w+a.a){v.set(Math.sin(c.yaw),0,Math.cos(c.yaw)).multiplyScalar(h.adv/(a.a+.04));if(!a.sn){a.sn=1;Snd.swing(m.heavy?.7:1)}}if(a.t>=a.w+a.a*.25&&a.t<=a.w+a.a+.02)this.strike(h.n);const q=V();c.bladePts(V(),q);a.bp=q}}
    else if(h.s==='iai'){c.carry=damp(c.carry,0,30,dt);c.crouch=damp(c.crouch,0,6,dt);if(!a){h.s='move'}else{const d=a.a+.05;if(a.t<a.w+d){v.copy(h.dir).multiplyScalar(h.iaiD/(a.w+d))}if(h.hitF&&a.t>h.hitT){const f=h.hitF;h.hitF=null;f()}if(a.t>=a.w&&a.t<=a.w+a.a+.03)this.strike('iai',{dmg:25+75*h.pw,iai:1,r:.2});const q=V();c.bladePts(V(),q);a.bp=q}}
    else if(h.s==='dodge'){c.carry=damp(c.carry,0,20,dt);const u=1-h.t/.40;v.copy(h.dir).multiplyScalar(11.5*this.M.dod*Math.pow(Math.max(0,1-u),1.35)+.8);c.crouch=.9*Math.sin(Math.min(1,u*1.1)*PI);if(tg){ya=Math.atan2(tg.c.pos.x-h.pos.x,tg.c.pos.z-h.pos.z);turn=9}if(h.t<=0){h.s='move';c.crouch=0}}
    else if(h.s==='fin')this.finUp(dt);
    else if(h.s==='waza')this.wazaUp(dt,v);
    else if(h.s==='hit'){c.carry=damp(c.carry,0,20,dt);c.stance='guard';c.crouch=damp(c.crouch,.7,14,dt);if(h.t<=0)h.s='move'}
    if(turn)c.yaw+=cl(angD(c.yaw,ya),-turn*dt,turn*dt)*(1);
    h.kb.multiplyScalar(Math.exp(-8*dt));const kv=h.s==='move'||h.s==='saya'||h.s==='guard'?(ml>.1?8.5:11):60;c.vel.lerp(v,1-Math.exp(-kv*dt));h.pos.addScaledVector(c.vel,dt).addScaledVector(h.kb,dt);w.collide(h.pos,.34);this.bound(h.pos,0);
    if(h.s!=='iai'&&h.s!=='dodge'&&h.s!=='fin'&&!(h.s==='waza'&&h.n==='ama'))for(const e of this.en)if(e.live){const x=h.pos.x-e.c.pos.x,z=h.pos.z-e.c.pos.z,l=Math.hypot(x,z),m=e.k==='brute'?.85:.7;if(l<m&&l>.01){h.pos.x+=x/l*(m-l);h.pos.z+=z/l*(m-l)}}
    if(h.fire>0){h.fire-=dt;const b=V(),t=V();c.bladePts(b,t);if(dt>0&&c.drawn>.5){this.fx.flame(b,t,2);this.fx.fl.position.copy(t);this.fx.fl.color.set(0xff7a30);this.fx.fk=Math.max(this.fx.fk||0,.22+.05*Math.sin(this.tt*23))}if(h.fire<=0)Snd.dodge()}h.pos.y=w.height(h.pos.x,h.pos.z);c.look=tg&&tg.live?tg.c.bone('head'):null;c.update(dt,w);
    const b1=V(),b2=V(),a2=c.at,on=a2&&a2.t>=a2.w-.02&&a2.t<a2.w+a2.a+.06;if(on)c.bladePts(b1,b2);{const f=FIT[this.fit].tr,k=h.s==='iai'?1.55:1;this.htr.m.uniforms.c.value.setRGB(...(f?f.map(x=>x*k):h.s==='iai'?[1.5,1.55,1.7]:[.95,1.0,1.1]));if(h.fire>0||h.s==='waza')this.htr.m.uniforms.c.value.setRGB(2.4,.85,.22)};this.htr.m.uniforms.a.value=h.s==='iai'||h.s==='waza'?1.1:.8;this.fx.trailUp(this.htr,on,b1,b2,dt)}
  back(e){const h=this.h,x=h.pos.x-e.c.pos.x,z=h.pos.z-e.c.pos.z;return e.s==='idle'&&!e.big&&!this.fight&&Math.hypot(x,z)<2.5&&Math.abs(angD(e.c.yaw,Math.atan2(x,z)))>1.7}
  finT(wd){let b=null,m=3.4;const h=this.h;for(const e of this.en)if(e.s==='open'||this.back(e)){const d=e.c.pos.distanceTo(h.pos);if(d<m){m=d;b=e}}return b}
  // 寄り道の地蔵：近づくと手を合わせる。蛍の光が目印
  // 百鬼の夜：五つしのぐごとに 空が変わる（月→雨→雪）。暗くした一瞬の間に 入れかえる
  scene(dt){if(!(this.sct>0))return;const p=this.sct;this.sct-=dt;if(p>1.0&&this.sct<=1.0)this.ui.veil(1);if(p>.4&&this.sct<=.4){const i=(this.night.n/5|0)%3;this.nt=NSC[i][0];this.bz=0;this.st.mood(0,this.nt);this.st.envMap();Snd.amb(1);this.ui.veil(0);this.ui.title(NSC[i][1],this.ui.nami(this.night.n+1));Snd.taiko(.8)}}
  storm(dt){if(this.nt!==2){this.bz=0;return}const on=(this.blz||this.tri&&this.tri.snow===2)&&!this.finish&&!this.over?1:0,b=this.bz=damp(this.bz||0,on,on?1.1:.8,dt);if(this.finish||b<.002&&!on)return;const P=this.st.post;P.vol.uniforms.den.value=.011+.030*b;P.comp.uniforms.den.value=.60+(this.tri?6.5:4.2)*b;this.w.sm.uniforms.amt.value=.62+.38*b}
  // 道しるべの風：戦いの合間、しばらくすると葉と風が 次の戦いの方へ流れる
  wind(dt){const h=this.h,e=this.en[0];if(this.fight||this.over||this.finish||!e){this.gw=1.5;this.gwA=0;return}const z=h.pos.z,far=e.c.pos.distanceTo(h.pos);if(far<8){this.gwA=0;return}
    if((this.gw=(this.gw??1.5)-dt)<=0){this.gw=5.5;this.gwA=1.3;Snd.breeze()}
    if(this.gwA>0){this.gwA-=dt;const d=far<12?V().subVectors(e.c.pos,h.pos):V(pathX(z+6)-h.pos.x,0,6);d.y=0;d.normalize();const s=V(d.z,0,-d.x);for(let i=0;i<2;i++)if(R()<dt*26){const p=h.pos.clone().addScaledVector(d,RR(-1.2,5)).addScaledVector(s,RR(-2.4,2.4));p.y+=RR(.2,2.3);this.fx.add(p,d.clone().multiplyScalar(RR(6,9)).add(V(0,RR(-.2,.3),0)),{l:RR(.5,.9),w:RR(.007,.014),g:0,k:RR(.18,.32),c:[.95,1.05,1.12],a:.34,d:.3})}
      if(R()<dt*34){const p=h.pos.clone().addScaledVector(d,RR(-.5,2.5)).addScaledVector(s,RR(-1.7,1.7));p.y+=RR(.5,1.9);this.fx.leaves(p,1,d,1.7)}}}
  jizo(dt){const h=this.h;this.w.lay.J.forEach((j,i)=>{const dn=this.jz.includes(i),D=Math.hypot(h.pos.x-j.x,h.pos.z-j.z);if(D>26)return;const y=this.w.height(j.x,j.z);if(!dn&&R()<dt*18)this.fx.add(V(j.x+RR(-.6,.6),y+RR(.3,1.3),j.z+RR(-.6,.6)),V(RR(-.2,.2),RR(.05,.35),RR(-.2,.2)),{l:RR(.8,1.7),w:RR(.014,.028),g:-.05,k:.02,c:[5,3.1,.9],a:.9,d:.6});if(dn&&R()<dt*16&&D<16)this.fx.flame(V(j.x-j.s*.34,y+.06,j.z),V(j.x-j.s*.34,y+.12,j.z),1);
      if(!dn&&D<1.9&&(!this.fight||this.over)){this.jz.push(i);h.hp=Math.min(h.mx,h.hp+30);const p=V(j.x,y+.8,j.z);this.fx.flash(p,1.1,0xffb060);for(let k=0;k<40;k++)this.fx.add(p.clone(),V(RR(-1,1),RR(.2,1.8),RR(-1,1)),{l:RR(.7,1.8),w:RR(.010,.022),g:-.1,k:.02,c:[6,3.6,1],a:1,d:1.6});Snd.jizo();this.ui.heal();this.ui.jizo(this.ch,i)}})}
  // 戦いの間は、その場から出られない（道の外にも）
  bound(p,pad){const A=ARENA[this.arena];if(this.fight&&!this.over){const cx=pathX(A.z),R_=A.r+2.6-pad;const x=p.x-cx,z=p.z-A.z,l=Math.hypot(x,z);if(l>R_){p.x=cx+x/l*R_;p.z=A.z+z/l*R_}}
    const px=pathX(p.z),w=p.z>110&&p.z<STAIR+3?2.3:p.z>STAIR?12:7.2;if(Math.abs(p.x-px)>w)p.x=px+Math.sign(p.x-px)*w;p.z=cl(p.z,-1.5,149)}
  camera(dt,rdt){const h=this.h,I=this.inp,c=this.cam;
    if(this.mode==='title'){this.tt+=rdt;I.takeLook();const t=this.tt,k=c.aspect<1.35?1.5:1;const p=h.pos;c.position.set(p.x+(c.aspect>1.3?.55:.9)+Math.sin(t*.11)*.35,p.y+1.28+Math.sin(t*.17)*.08,p.z-3.4*k);c.lookAt(p.x+1.25*(c.aspect>1.3?1:.2),p.y+1.62,p.z+9);c.fov=37.8;c.updateProjectionMatrix();c.updateMatrixWorld();this.snapCam=1;return}const [lx,ly]=I.takeLook();if(this.mode==='play'){const s=this.opt.sens;this.cy-=lx*s;this.cp=cl(this.cp+ly*s*(this.opt.inv?-1:1),-.32,.72);if(Math.abs(lx)+Math.abs(ly)>.0004)this.li=0;else this.li=(this.li||0)+rdt}
    const comb=this.fight&&!this.over;const L=this.lock&&this.lock.live?this.lock:null;if(this.lock&&!this.lock.live)this.lock=comb?this.target(12,3.2,this.cy):null;const [nr,nd]=this.near();
    // 見すえている相手・いちばん近い敵がいつも画面に入るように、そっと手伝う
    const T1=L||(this.opt.assist&&comb&&(this.li>.7)&&nd<12?(this.tok&&this.tok.live&&this.tok.c.pos.distanceTo(h.pos)<9?this.tok:nr):null);
    if(T1&&this.mode==='play'){const y=Math.atan2(T1.c.pos.x-h.pos.x,T1.c.pos.z-h.pos.z)+.16,d=angD(this.cy,y),dead=L||this.duel?.02:.42;if(Math.abs(d)>dead)this.cy+=(d-Math.sign(d)*dead)*(1-Math.exp(-(L?6:2.4)*rdt));this.cp=damp(this.cp,.12,L?3:.8,rdt)}
    else if(this.mode==='play'&&this.opt.assist&&this.li>1.0&&h.c.vel.length()>1.5&&!comb){const y=Math.atan2(h.c.vel.x,h.c.vel.z),d=angD(this.cy,y);if(Math.abs(d)<2.4)this.cy+=d*(1-Math.exp(-1.1*rdt));this.cp=damp(this.cp,.09,.7,rdt)}
    if(this.finish&&this.ft>1.8){const q=ss(1.8,4,this.ft);this.cy+=angD(this.cy,-.62)*(1-Math.exp(-1.3*q*rdt));this.cp=damp(this.cp,-.03,1.1*q,rdt)}
    const fin=h.s==='fin';if(fin&&this.mode==='play')this.cy+=angD(this.cy,h.c.yaw)*(1-Math.exp(-7*rdt));this.fo=damp(this.fo,fin?this.fs*1.02:0,fin?9:4,rdt);const cy=this.cy+this.fo,cp=this.cp-Math.abs(this.fo)*.10;
    const f=V(Math.sin(cy)*Math.cos(cp),-Math.sin(cp),Math.cos(cy)*Math.cos(cp)),r=V(-Math.cos(cy),0,Math.sin(cy));
    // 肩の高さの点を、ばねで少し遅れて追う（わずかな慣性）
    const hp=h.c.rag?h.c.bone('hips'):h.pos;const tp=V(hp.x,(h.c.rag?this.w.height(hp.x,hp.z):h.pos.y)+1.46-.20*h.c.crouch*.6,hp.z);if(this.snapCam){this.pv.copy(tp);this.pvV.set(0,0,0)}const k=h.s==='iai'?60:95,dm=2*Math.sqrt(k)*.94;const n=3,q=Math.min(rdt,.05)/n;for(let i=0;i<n;i++){const ax=V().subVectors(tp,this.pv).multiplyScalar(k).addScaledVector(this.pvV,-dm);this.pvV.addScaledVector(ax,q);this.pv.addScaledVector(this.pvV,q)}
    const want=(fin?2.7:h.s==='saya'?2.75:comb?4.0:3.15)+(h.s==='iai'?.5:0);this.dist=this.snapCam?want:damp(this.dist,want,3.5,rdt);this.of=this.snapCam?.6:damp(this.of??.6,fin?.1:h.s==='saya'?(this.duel?1.25:.92):comb?.80:.56,3.5,rdt);const off=this.of;
    let D=this.dist;const piv=this.pv.clone().addScaledVector(r,off);const g=V();for(let t=.5;t<=this.dist+.01;t+=.25){g.copy(piv).addScaledVector(f,-t);if(g.y<this.w.height(g.x,g.z)+.28||this.solid(g)){D=Math.max(.9,t-.35);break}}this.cd=this.snapCam?D:D<(this.cd??D)?damp(this.cd,D,22,rdt):damp(this.cd??D,D,4,rdt);
    c.position.copy(piv).addScaledVector(f,-this.cd);const gh=this.w.height(c.position.x,c.position.z)+.25;if(c.position.y<gh)c.position.y=gh;
    this.tt+=rdt;this.tr=Math.max(0,this.tr-rdt*1.7);const s=this.tr*this.tr*this.opt.shake,tt=this.tt;const nz=(a,b)=>Math.sin(tt*a+b)*.6+Math.sin(tt*a*1.73+b*2.1)*.4;c.position.addScaledVector(r,nz(71,1)*s*.13);c.position.y+=nz(83,3)*s*.13+Math.sin(tt*.8)*.006;
    c.lookAt(g.copy(c.position).add(f));c.rotateZ(nz(64,5)*s*.035);const fv=37.8-(h.s==='saya'?4.5*h.ch:0)+(h.s==='iai'?5:0)+(h.c.vel.length()>4.6?2.5:0);c.fov=this.snapCam?37.8:damp(c.fov,fv*(c.aspect<1.35?1.25:1),7,rdt);c.updateProjectionMatrix();c.updateMatrixWorld();this.snapCam=0}
  solid(p){const w=this.w;for(const c of w.C){if(c.hx===undefined||c.hx<1.7||c.hz<.6)continue;const a=p.x-c.x,b=p.z-c.z;if(Math.abs(a)>9||Math.abs(b)>9)continue;const u=a*c.c-b*c.s,v=a*c.s+b*c.c;if(Math.abs(u)<c.hx+.7&&Math.abs(v)<c.hz+.7&&p.y<w.height(c.x,c.z)+4.2)return 1}return 0}
  onCue(e){// 1戦目だけ：光った時に時間をゆるめて、まねできるようにする
    if(this.arena===0&&this.stat.mikiri<1&&this.lvI<2&&this.h.s==='saya'&&e.dist<5.2){this.slow(.16,.55);this.ui.now(1)}}
  update(rdt){rdt=Math.min(rdt,.05);const I=this.inp;let ts=1;if(this.slowT>0){this.slowT-=rdt;const u=this.slowT/this.slowD;ts=this.slowS+(1-this.slowS)*(u<.3?1-u/.3:0);if(this.slowT<=0)ts=1}if(this.stop>0){this.stop-=rdt;ts=0}const dt=rdt*ts;this.ts=ts;U.uT.value+=dt;
    if(this.duel){this.gap=Math.max(this.gap,.6);const d=this.duel,s=this.h.s;if(d.hp<=0)this.duelEnd(this.duelW);else if(s!=='saya'&&s!=='iai'||d.s==='stag'||d.s==='block')this.duelEnd(0)}
    if(this.mode==='play'){if(!this.tdone)this.stat.t+=rdt;if(this.tri&&this.tri.dojo&&this.h.hp>0)this.h.hp=Math.min(this.h.mx,this.h.hp+dt*22);this.gap-=dt}
    this.hero(dt);if(this.qt>0&&(this.qt-=dt)<=0)Snd.dodge();const ed=this.qt>0?dt*.30:dt;for(const e of[...this.en])e.update(e.s==='dead'||e.s==='fin'||e.s==='cut'?dt:ed);if(this.ars.length)this.arrows(ed);this.storm(dt);if(this.night)this.scene(dt);if(this.pickT>0&&(this.pickT-=dt)<=0&&this.mode==='play')this.ui.pick(this.picks());
    if(this.tdone>0&&(this.tdone-=rdt)<=0&&this.mode==='play'){this.mode='done';this.ui.triDone(this.tri,this.stat)}
    if(this.wt>0&&(this.wt-=dt)<=0){this.spawnWave(this.wave+1);Snd.taiko(1);Snd.taiko(.6,.2)}
    if(this.mode==='play'&&!this.tri&&!this.night){this.jizo(dt);this.wind(dt)}
    if(this.over&&!this.finish){this.ot+=dt;if(this.over===1&&this.ot>.55){this.over=2;this.w.light(this.arena);this.h.hp=Math.min(this.h.mx,this.h.hp+30);this.h.ki=Math.min(3,this.h.ki+1);this.ui.clear(this.arena);WAZA.forEach((w,i)=>{if(w.at[0]===this.ch&&w.at[1]===this.arena)this.learn(i)});this.deaths=0;this.guard=0;this.ui.guard(false);this.ui.heal()}
      if(this.over===2&&this.ot>1.7){this.over=0;this.fight=0;this.arena++;this.wave=-1;this.old=(this.old||[]).concat(this.en);this.en=[];this.spawnWave(0,true);this.ui.save(this.arena)}}
    if(this.old){for(const e of this.old)e.update(dt);if(this.old.length&&Math.hypot(this.old[0].c.gp[0].z-this.h.pos.z)>17){this.old.shift().remove()}}
    if(this.finish){const p=this.ft;this.ft+=rdt;const k=ss(2.2,6.5,this.ft);if(this.ft>2.2&&(this.fm===undefined||k-this.fm>.02||k===1&&this.fm<1)){this.fm=k;this.st.mood(k);Snd.amb(1-k);if(Math.floor(k*4)!==Math.floor((this.fe||0)*4)){this.fe=k;this.st.envMap()}}this.w.lm.uniforms.amt.value=.5+.5*k;if(p<2.6&&this.ft>=2.6){Snd.win();this.ui.big(['灯ともる','夜が明ける','雪 やむ'][this.ch],1)}if(p<8.2&&this.ft>=8.2)this.ui.result(this.stat)}
    this.fx.update(dt,rdt,this.w);this.camera(dt,rdt);const h=this.h;Snd.tick(rdt,{mode:this.mode==='dead'?'':this.finish?'':this.fight&&!this.over?(this.night?(this.wave%5===4?'boss':'fight'):this.arena===4&&!this.tri||this.en.some(e=>e.big)?'boss':'fight'):'calm'});
    const F=this.st.post.fin.uniforms;const hurt=h.hp<30&&h.hp>0?.30+.12*Math.sin(this.tt*4.5):0;this.hu=Math.max(0,(this.hu||0)-rdt*2.4);F.hurt.value=Math.max(hurt,this.hu)+(this.mode==='dead'?.35:0);F.focus.value=damp(F.focus.value,this.qt>0&&h.s!=='saya'?.42:h.s==='saya'?.28+.3*h.ch:this.slowT>0&&h.s==='iai'?.75:this.mode==='dead'?.8:0,h.s==='iai'?14:7,rdt);
    if(this.skip)this.w.update(dt,h.pos);else this.st.render(Math.max(dt,.0005),h.pos);this.ui.frame(rdt)}
}
