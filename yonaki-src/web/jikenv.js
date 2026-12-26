// 思いがけない できごとの 画面：炎・煙・消火器・なると手裏剣・泥棒と 目利きの 動き（決まりは jiken.js）
import {GIFT} from './jiken.js';import {T} from './gfx.js';import {V,cl,mix,ss} from './kitchen.js';import {KB,GYP} from './geo.js';
const FP=at=>at==='pan'?V(GYP[0],GYP[1]+.01,GYP[2]):V(.22,.93,-1.94-KB);
// 評判を 書く人の ことば（0 からい・1 まずまず・2 絶賛）
const RV={hyo:[['「また 出直して 来る」','「わるくない」','「この一杯、人に 教えたい」'],['雑誌に からい 記事が のった','雑誌に 小さく のった','雑誌に のった。2日間、お客さんが ふえる']],
 haya:[['「時間、切れました」','「まあまあの 早さ」','「早い！ いま 書きます」'],['速報に「おそい 店」と 出た','速報に ひとこと 出た','速報を 見た人が、すぐ 2人 来る']],
 ooyama:[['「まだ 入るんだけどな」','「うん、腹 八分目」','「まいった！ 満腹だ」'],['替え玉が 出せずに 帰った','替え玉の 話が 広まった','見物していた みんなから ご祝儀 1,500円']]};
export class Jiken{
 constructor(g,kit,hands,au,hud){Object.assign(this,{g,kit,hands,au,hud});this.fl=[];this.sh=[];this.ext=g.item('ext');this.ext.visible=false;g.dy.add(this.ext);this.acc=0;this.lv=0;this.pw=[];
  // 泥棒が つけ台の 上に ひっぱり出した 売上（札 9まい・小銭 5まい）
  this.nt=new T.Group();this.nt.visible=false;this.nt.position.set(2.11,1.002,.40);const J=[[-.10,.04,.3],[.02,-.03,1.2],[.12,.05,-.4],[-.03,.07,.9],[.07,.0,2.1],[-.14,-.04,1.7],[.15,-.05,.6],[-.06,-.01,-.7],[.03,.03,.1]];J.forEach((q,i)=>{const o=g.item('note');o.position.set(q[0],.0012*i,q[1]);o.rotation.set((i%3-1)*.05,q[2],(i%2-.5)*.07);o.q=q;this.nt.add(o)});for(let i=0;i<5;i++){const o=g.item(i%2?'coin':'coing');o.position.set(-.18+.09*i,.003,.075-.03*(i%3));this.nt.add(o)}g.dy.add(this.nt)}
 clear(){this.pw.length=0;for(const s of this.sh)this.g.dy.remove(s.o);this.sh.length=0;this.lv=0}
 // さわれる物
 things(S,add,H){const f=S.fire;if(f)add('fire','b',FP(f.at).add(V(0,.16,0)),.42,{t:H?'先に 手の物を 置く':'消火器で 消す（おしつづける）',hold:1,big:1});for(const c of S.cs)if(c.who==='doro'&&c.hp>0&&/^th(in|grab|run)$/.test(c.st))add('doro','b',V(c.x,1.25,c.z),.34,{c,t:'なると手裏剣を 投げる',big:1})}
 // 消火器：おしている間 粉が 出る
 spray(G,ctx){const {P,face,fire}=ctx,S=()=>G.sim;const f=S().fire;if(!f)return null;const p=FP(f.at).add(V(0,.05,0));face(p,10);this.au.play('put');const me=this;let q=0,acc=0;
  return {k:'spray',t:0,d:99,f(dt){const F=S().fire,Y=V(0,1,0),y=P.yaw;const up=ss(0,.22,this.t);me.ext.visible=true;const pos=V(.10,1.00-.30*(1-up)+(P.pitch+.2)*.16,.46).applyAxisAngle(Y,y).add(V(P.x,0,P.z));pos.y+=Math.sin(me.g.time*31)*.0012*(q?1:0);me.ext.position.copy(pos);me.ext.rotation.set(cl(-P.pitch,-.3,.6)*.6,y,0,'YXZ');me.ext.updateMatrixWorld(true);
    const w=(x,y_,z)=>me.ext.localToWorld(V(x,y_,z));const fd=V(-.2,.0,1).applyAxisAngle(Y,y);me.hands.to('L',w(.015,.425,-.055),{hold:.12,k:40,fd:V(-.25,-.25,.9).applyAxisAngle(Y,y),pn:V(-.2,-.95,.1).applyAxisAngle(Y,y),c:[.6,.75,.8,.85,.9]});me.hands.to('R',w(.010,.330,.255),{hold:.12,k:40,fd:V(.45,.25,.85).applyAxisAngle(Y,y),pn:V(.85,-.2,-.35).applyAxisAngle(Y,y),c:[.5,.75,.82,.88,.92]});
    const on=fire()&&this.t>.25;q=on;me.au.loop('ext',on?.55:0,pos);if(on){const n=w(.026,.376,.415),T=(F?FP(F.at):p).clone();T.x+=(Math.random()-.5)*.16;T.y+=(Math.random()-.2)*.14;T.z+=(Math.random()-.5)*.14;const v=T.sub(n),d=v.length();v.multiplyScalar(1/d);for(let i=0;i<2;i++)me.kit.pf.puff(n.clone().addScaledVector(v,Math.random()*.10),v.clone().multiplyScalar(3.4+Math.random()),{r:.018,gr:.34,a:.85,l:.55,dr:3.2,c:[1.25,1.22,1.18]});if(Math.random()<dt*16)me.kit.pf.puff(n.clone().addScaledVector(v,d*.92),V((Math.random()-.5)*.8,.22+Math.random()*.3,(Math.random()-.5)*.6+.2),{r:.08,gr:.30,a:.42,l:1.5,dr:1.6,c:[1.2,1.17,1.12]});
      if(F){acc+=dt;if(acc>.10){G.do('spray',acc);acc=0}}}
    if(this.t>.35&&!fire()||!F&&this.t>.5&&(this.z=(this.z||0)+dt)>.5)this.d=0},end(){me.ext.visible=false;me.au.loop('ext',0)}}}
 // なると手裏剣：右手を 引いて 投げる。0.2秒で とどく
 toss(G,ctx,c){const {P,face}=ctx,me=this;let done=0;face(V(c.x,1.3,c.z),14);return {k:'toss',t:0,d:.46,f(){const t=this.t,Y=V(0,1,0),y=P.yaw;const k=t<.13?ss(0,.13,t):1-ss(.13,.22,t);const p=V(mix(-.10,-.30,k),mix(1.34,1.50,k)-(t>.22?.16*ss(.22,.40,t):0),mix(.56,.20,k)).applyAxisAngle(Y,y).add(V(P.x,0,P.z));me.hands.to('R',p,{hold:.08,k:44,fd:V(.1,mix(.1,.7,k),.8).applyAxisAngle(Y,y),pn:V(.75,-.6,.1).applyAxisAngle(Y,y),c:t<.18?[.45,.35,.75,.85,.9]:[.05,.02,.05,.08,.12]});if(t>.17&&!done){done=1;me.au.play('fuu');me.fly(p,c,()=>G.do('toss',c.id))}}}}
 fly(a,c,f){const o=this.g.item('shuri');o.position.copy(a);this.g.dy.add(o);this.sh.push({o,a:a.clone(),c,t:0,d:Math.max(.12,a.distanceTo(V(c.x,1.3,c.z))/13),f})}
 ev(e,ctx){const {au,hud}=this,{say,G,P}=ctx,c=e.c;switch(e.k){
  case'fire':au.play('fwoom',FP(e.at));hud.jk(e.at==='pan'?'餃子の 鍋から 火が 出た':'寸胴の 火が 燃えうつった','火の方を 見て、おしつづける。ほうっておくと 店が こげる','fire');break;
  case'out':au.play('ok');hud.flash(e.q?'お見事　すぐに 消えた':'消えた',0);hud.jk(null);break;
  case'burnt':au.play('sad');hud.jk(null);hud.toast(`壁が こげた。直し代 −${e.v.toLocaleString()}円`);break;
  case'grabbing':au.play('kasa',V(2.5,1,1));hud.jk('泥棒だ','レジを 見て、なると手裏剣を 投げる','doro');break;
  case'stole':au.play('coin',V(c.x,1,c.z));hud.money(-e.v);hud.jk(`${e.v.toLocaleString()}円 とられた`,'店を 出る前に 当てれば 取りもどせる','doro');break;
  case'hit':au.play('pon',V(c.x,1.3,c.z));for(let i=0;i<14;i++)this.kit.pf.drop(V(c.x,1.42,c.z),V((Math.random()-.5)*2.4,Math.random()*2,(Math.random()-.5)*2.4),i%3?[1.6,1.5,1.4]:[1.8,.5,.6],.005,.5);if(c.pv){c.pv.nod=.6;c.pv.say(.4)}ctx.shake(.5);break;
  case'caught':au.play('big');hud.jk(null);hud.flash('御用だ',1);setTimeout(()=>hud.toast(e.v?`${e.v.toLocaleString()}円を 取りもどした。お礼 1,000円`:'未然に ふせいだ。商店街から お礼 1,000円'),900);break;
  case'away':au.play('sad');hud.jk(null);hud.toast(`${e.v.toLocaleString()}円を 持って いかれた`);break;
  case'review':{const R=RV[e.w||'hyo'];setTimeout(()=>{hud.flash(R[0][e.q],e.q===2?1:0);au.play(e.q===2?'big':e.q?'ok':'sad');setTimeout(()=>hud.toast(R[1][e.q]),1500);if(e.w==='ooyama'&&e.q===2)hud.money(GIFT)},700);break}
  default:return false}return true}
 // 赤い札の 矢印：見る方を 教える
 point(S,cam){const k=this.hud.jkk;if(!k)return;let p=null;if(k==='fire'&&S.fire)p=FP(S.fire.at);else if(k==='doro'){const c=S.cs.find(c=>c.who==='doro'&&c.hp>0);if(c)p=V(c.x,1.3,c.z)}if(!p){this.hud.jk(null);return}const d=p.sub(cam.position),f=cam.getWorldDirection(V());let a=Math.atan2(d.x,d.z)-Math.atan2(f.x,f.z);while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;this.hud.jkdir(a)}
 tick(dt,S,cam){this.point(S,cam);{const c=S.cs.find(c=>c.who==='doro'),n=this.nt,on=c&&c.st==='thgrab';if(on){n.keep=c.t;n.visible=c.t>.25}else if(n.visible&&(!c||c.st!=='thout'))n.visible=false;if(n.visible)n.children.forEach((o,i)=>{if(o.q){o.visible=i<9*(1-ss(.9,2.9,n.keep))+1;if(on&&!(c.stn>0)){const k=Math.sin(c.t*13+i*1.7)*.012;o.position.x=o.q[0]+k;o.rotation.y=o.q[2]+k*9}}else o.visible=i%2>0||n.keep<2})}if(S.fire&&S.fire.wet>0&&!this.ext.visible&&Math.random()<dt*24){const p=FP(S.fire.at);this.kit.pf.puff(V(p.x+(Math.random()-.5)*.3,p.y+.1,p.z+.1),V((Math.random()-.5)*.8,.3,.2),{r:.08,gr:.3,a:.4,l:1.4,dr:1.6,c:[1.2,1.17,1.12]})}const g=this.g,pf=this.kit.pf,f=S.fire,U=g.U.uFi.value;this.lv+=((f?f.v:0)-this.lv)*Math.min(1,dt*(f?3:6));const v=this.lv;
  if(f)this.at=f.at;if(v>.01&&this.at){const p=FP(this.at),w=.10+.17*v,k=.35+v*1.1;const fk=.8+.2*Math.sin(g.time*23)+.14*Math.sin(g.time*37+1);U.set(p.x,p.y+.18+v*.25,p.z+.10,(1.1+6*v)*fk);
   this.fa=(this.fa||0)+dt*(16+26*v);while(this.fa>1){this.fa--;const a=Math.random()*6.28,r=Math.sqrt(Math.random())*w,h=(.16+.42*v)*(.65+.6*Math.random())*(1.15-r/w*.55);pf.flame(V(p.x+Math.cos(a)*r,p.y-.01,p.z+Math.sin(a)*r*.75),h)}
   if(Math.random()<dt*(4+12*v))pf.puff(V(p.x+(Math.random()-.5)*w,p.y+.30+.45*v,p.z),V((Math.random()-.5)*.15,.55+.35*v,.10),{r:.07+.07*v,gr:.20,a:.30+.30*v,l:2.2,dr:.5,c:[.10,.09,.085]});
   if(Math.random()<dt*9*k)pf.spark(V(p.x+(Math.random()-.5)*w,p.y+.15,p.z),V((Math.random()-.5)*.5,.9+Math.random()*.9,(Math.random()-.5)*.4),[7,2.2,.4],.0032,.9)}else U.w=0;
  this.au.loop('fire',v>.02?.16+.5*v:0,this.at?FP(this.at):null);
  for(let i=this.sh.length-1;i>=0;i--){const s=this.sh[i];s.t+=dt;const k=Math.min(1,s.t/s.d),b=V(s.c.x,1.34,s.c.z);s.o.position.lerpVectors(s.a,b,k);s.o.position.y+=Math.sin(k*Math.PI)*.07;s.o.rotation.set(.35,s.t*46,.25,'ZXY');if(k>=1){s.f();this.g.dy.remove(s.o);this.sh.splice(i,1)}}}
}
