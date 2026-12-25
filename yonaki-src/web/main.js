// 入力・カメラ・進行
import {Gfx,T} from './gfx.js';import {People} from './people.js';import {Kitchen,Hands,V,cl,mix,ss,SLOT,HOLE,POT,TARE,SINK,CB,LEDGE,SOUP} from './kitchen.js';import {Sim,fresh,FIRM,STR,TOP,PAN,MENU,TYPES,SX,FC,firmOf,strOf} from './sim.js';import {Audio_} from './audio.js';import {Hud} from './hud.js';
const Q_=new URLSearchParams(location.search),TEST=Q_.has('test');const $=q=>document.querySelector(q);const KEY='yonaki1',SK='yonaki_set';
const set=Object.assign({q:matchMedia('(pointer:coarse)').matches?0:1,sens:1,inv:0,mb:1,bob:1,big:0,guide:1,vm:.8,vb:.55,vs:.9,cap:1},JSON.parse(localStorage.getItem(SK)||'{}'));if(Q_.has('q'))set.q=+Q_.get('q');
const au=new Audio_();const cv=$('#c');
export const G={set,au,V,KEY};window.__y=G;
G.saveSet=()=>{localStorage.setItem(SK,JSON.stringify(set));au.vol={m:set.vm,b:set.vb,s:set.vs};au.apply();document.body.classList.toggle('big',!!set.big)};
G.save=()=>{if(!TEST||G.realSave)localStorage.setItem(KEY,JSON.stringify(G.s))};G.hasSave=()=>!!localStorage.getItem(KEY);
const P=G.P={x:.1,z:-1.14,yaw:0,pitch:-.18,tx:null,vx:0,vz:0,ty:null,tp:0,fov:66,sy:0,sp:0,ry:0,rp:-.18,ph:0};
const K={},pad={b:[],pb:[]};let mdx=0,mdy=0,fire=false,fireP=false,alt=false,lock=false,touch=false,hold=0;
let g,ppl,kit,hands,sim,hud,act=null,carry=null,tgt=null,mode='title',tt=0,shakeA=0,night=0;
G.get=()=>({g,ppl,kit,hands,sim,hud,act,carry,tgt,mode});
// ------------------------------------------------ さわれる物
const F=(b)=>b.p;
function things(){const S=sim,s=S.s,L=[];const add=(k,p,r,o)=>L.push({k,p,r,...o});const ph=S.phase,svc=!!S.svc;
 for(const c of S.cs)if(c.sit){const hd=V(c.x,1.18,.98);if(c.st==='ask')add('ask',hd,.24,{c,t:`${c.f.n}の 注文をきく`});else if(c.st==='wait'){const b=S.bowls.find(b=>S.ready(b)&&b.type===c.o.t&&!c.kaeo);if(b)add('give',hd,.24,{c,b:(S.sel&&S.ready(S.sel)&&S.sel.type===c.o.t)?S.sel:S.bowls.find(b=>S.ready(b)&&b.cid===c.id)||b,t:`${c.f.n}に 出す`})}}
 for(const x of S.seats){if(x.money&&!(x.c&&x.c.st==='pay'&&x.c.t<.9))add('money',LEDGE(x.i).add(V(.05,.02,0)),.13,{x,t:`お会計 ${x.money}円`});if(x.dish&&!x.c)add('dish',CB(x.i).add(V(0,.05,0)),.15,{x,t:'器を さげる'})}
 if(svc||ph==='close'){for(let i=0;i<S.nhole();i++){const h=S.holes[i];if(h)add('lift',HOLE(i),.11,{i,h,t:'おしつづけて 湯切り → はなす',hold:1});else add('drop',HOLE(i),.11,{i,t:s.stock.noodle>0?'麺を ゆでる':'麺が ない'})}
  s.menu.forEach(k=>{const i=TYPES.indexOf(k);add('tare',TARE(i).add(V(0,-.03,0)),.09,{type:k,t:`${MENU[k].n}だれ（おしつづける）`,hold:1})});
  for(const b of S.bowls)if(b){const rd=S.ready(b);const c=rd&&S.target(b);add('bowl',SLOT(b.i).add(V(0,.05,0)),.12,{b,t:rd?(c?`${c.f.n}に 出す`:'出す相手が いない'):b.soup<=0?'スープを 待っている':'麺を 待っている'})}
  s.tops.forEach(k=>{const q=g.J.pan[PAN.indexOf(k)];add('top',V(q[0],.88,-q[1]),.115,{top:k,t:`${TOP[k].n}　のこり${s.stock[k]}`})})}
 for(let i=0;i<2;i++){if(i&&!s.menu.includes('tonkotsu'))continue;const p=POT(i);const b=S.nextSoup(i);add(b&&svc&&!carry?'scoop':'pot',p,.20,{i,b,t:b&&svc?'スープを すくう':'寸胴を みる'})}
 if(S.dirty>0)add('wash',SINK.clone(),.26,{t:`どんぶりを 洗う（${S.dirty}）`,hold:1});add('fridge',V(-2.47,1.2,-1.75),.38,{t:'冷蔵庫（在庫と 仕入れ）'});
 if(!svc){add('book',V(2.45,1.15,-.38),.24,{t:'帳面（店を よくする）'});if(ph==='prep'||ph==='break')add('open',V(1.2,1.75,3.1),.62,{t:'のれんを 出して 店を開ける'});if(ph==='close'){for(const q of S.spots)add('spot',V(q.x,.02,q.z),q.r*1.6+.07,{q,t:'ゆかを ふく'});if(!S.spots.length||G.skipClean)add('end',V(1.2,1.75,3.1),.62,{t:'のれんを しまって 今日を おわる'})}}
 return L}
const eye=()=>V(P.x,1.585,P.z),dir=()=>V(Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),Math.cos(P.yaw)*Math.cos(P.pitch));
function pick(L){const e=g.cam.position,d=dir();let B=null,bs=1;for(const t of L){const v=V().subVectors(t.p,e),l=v.length();const a=Math.acos(cl(v.dot(d)/l,-1,1));const w=Math.atan(t.r/l);const as=(touch||pad.on)?1.45:1.12;const k=a/(w*as+.012);if(k<bs){bs=k;B=t}}return B}
// 立つ場所。遠い物は 自分で 歩いて行く
const standX=x=>cl(x,-2.35,1.72);
function reach(p){if(inHall(P.z)||p.z>.9&&sim.phase==='close'){P.path=route(p);return}P.tx=Math.abs(P.x-p.x)>.55?standX(p.x+Math.sign(P.x-p.x)*.30):null}
const inHall=z=>z>.0;function route(p){const L=[];const hall=p.z>.75;if(hall!==inHall(P.z)){L.push([-2.5,-1.05],[-2.55,1.05]);if(!hall)L.reverse()}L.push(hall?[cl(p.x-.35,-2.4,2.2),cl(p.z-.55,1.55,2.4)]:[standX(p.x),-1.14]);return L}
function face(p,k=9){const e=eye(),v=V().subVectors(p,e);P.ty=Math.atan2(v.x,v.z);P.tp=Math.atan2(v.y,Math.hypot(v.x,v.z));P.tk=k;P.tl=.55;P.fp=p.clone()}
// ------------------------------------------------ 手の動き
const say=(t,k)=>hud.toast(t,k);
const DOWN=V(0,-1,0);
function go(t){if(!t){au.play('click');return}const S=sim,s=S.s;reach(t.p);switch(t.k){
 case'ask':S.take(t.c);break;
 case'money':{const v=S.collect(t.x);hands.to('R',t.p.clone().add(V(.03,.05,-.03)),{hold:.35,c:[.5,.5,.55,.6,.65]});break}
 case'dish':{const i=t.x.i;const v=[...kit.cb.values()].find(v=>v.sb===t.x.dish.b);hands.to('R',CB(i).add(V(-.10,.06,-.05)),{hold:.35});S.clear(t.x);if(v){v.fly=1;const o=v.o;kit.flyTo(o,o.position,SINK.clone().add(V(0,.02,0)),.62,.35,()=>{v.fly=0;au.play('dish',SINK)})}break}
 case'drop':{const r=S.drop(t.i);if(r==='none'){au.play('no');say('麺が もう ない！')}else if(!r){const w=kit.tb[t.i];hands.to('R',t.p.clone().add(V(0,.12,.05)),{hold:.3,k:18});au.play('drop',t.p);for(let i=0;i<9;i++)kit.pf.drop(t.p,V((Math.random()-.5)*.8,1.1+Math.random()*.9,(Math.random()-.5)*.8),[.8,.8,.72],.0035)}break}
 case'lift':act=A_lift(t.i);break;
 case'tare':{const b=S.newBowl(t.type);if(typeof b==='string'){au.play('no');say(b==='nobowl'?'きれいな どんぶりが ない。洗おう':'板の上が いっぱい');return}au.play('lay',SLOT(b.i));act=A_tare(b,t.type);break}
 case'scoop':act=A_scoop(t.i,t.b);break;
 case'pot':hud.pot(t.i);break;
 case'top':{const r=S.top(t.top);if(typeof r==='string'){au.play('no');say(r==='none'?`${TOP[t.top].n}が 切れた！`:r==='nobowl'?'先に 麺を 入れよう':r==='max'?'もう のらない':'まだ 置いていない');return}const v=kit.view(r),n=r.tops[t.top];const it=v.top(t.top,n);au.play('top',SLOT(r.i),n);const a=t.p.clone(),b=SLOT(r.i).add(V(0,.12,0));act={k:'top',t:0,d:.26,f(dt){const k=this.t/this.d;hands.to('R',V().lerpVectors(a,b,ss(.2,.9,k)).add(V(0,.05+.05*Math.sin(k*3.14),-.03)),{hold:.15,k:26,fd:V(0,-.8,.6),c:[.55,.55,.6,.65,.7]})}};break}
 case'bowl':{const b=t.b;if(S.ready(b)&&S.target(b))serve(b,S.target(b));else{S.sel=b;au.play('click');say(S.ready(b)?'この品を たのんだ人が いない（Xで すてる）':t.t)}break}
 case'give':serve(t.b,t.c);break;
 case'wash':act=A_wash();break;case'fridge':hud.shop();break;case'book':hud.book();break;
 case'open':openShop();break;case'end':hud.ledger();break;
 case'spot':S.wipe(t.q);act={k:'wipe',t:0,d:.30,f(){const a=this.t/this.d*6.28;const p=t.p.clone().add(V(Math.cos(a)*t.q.r*.7,.03,Math.sin(a)*t.q.r*.7));kit.tow.visible=true;kit.tow.position.copy(p);hands.to('R',p.clone().add(V(0,.035,-.02)),{hold:.2,k:22,fd:V(0,-.25,1),c:[.1,.1,.1,.1,.1]})},end(){kit.tow.visible=false}};au.play('wipe',t.p);break}}
function serve(b,c){const v=kit.view(b);const from=SLOT(b.i);const r=sim.serve(b,c);if(r){au.play('no');say(r==='wrong'?'品が ちがう':'まだ 出せない');return}v.fly=1;v.keep=1;const to=CB(c.seat.i);reach(to);face(V(to.x,1.12,.75),6);act={k:'serve',t:0,d:.62,f(){const p=v.o.position;hands.to('R',p.clone().add(V(-.115,.045,-.03)),{hold:.12,k:40,fd:V(.35,.1,.9),pn:V(.85,.25,-.2),c:[.05,.4,.42,.44,.46]});hands.to('L',p.clone().add(V(.115,.045,-.03)),{hold:.12,k:40,fd:V(-.35,.1,.9),pn:V(-.85,.25,-.2),c:[.05,.4,.42,.44,.46]})}};kit.flyTo(v.o,from,to,.60,.16,()=>{v.fly=0;au.play('serve',to);v.wob=.8;shakeA=Math.max(shakeA,.25)})}
// たれ：板に どんぶりを置いて、おしている間 そそぐ
function A_tare(b,type){face(SLOT(b.i).add(V(0,.04,0)),10);const v=kit.view(b),p0=TARE(TYPES.indexOf(type)).setY(1.0);const a=SLOT(b.i);v.keep=0;return {k:'tare',b,t:0,d:99,f(dt){const S=SOUP[type].tare||{shoyu:[.045,.014,.005],miso:[.30,.12,.03],shio:[.42,.33,.16],tonkotsu:[.50,.36,.20]}[type];const k=ss(0,.22,this.t);const pos=V().lerpVectors(p0.clone().add(V(0,.05,0)),a.clone().add(V(.02,.15,0)),k);pos.y+=Math.sin(k*3.14)*.05;const on=this.t>.24&&(fire||this.t<.34)&&!this.up;kit.ladle(kit.lads,pos,on?-.75:-.1,.6,S,on?cl(1-b.amt*.4):.9);gripL(kit.lads,0);
  if(on){b.amt=Math.min(1.15,b.amt+dt*.62);kit.strOn=1;kit.stream(pos.clone().add(V(-.02,-.01,.0)),a.clone().add(V(0,.026,0)),.0032,S);au.loop('tare',.42,a);const z=strOf(b.amt);if(z!==this.z&&z>=0&&z<3){this.z=z;au.play('ok',null,[.84,1,1.26][z])}}else au.loop('tare',0);
  hud.gauge('tare',b.amt,b);if(this.t>.34&&!fire||b.amt>=1.15){if(!this.up){this.up=1;this.t2=this.t;au.loop('tare',0);if(b.amt<.12)b.amt=.13;v.wob=.5}if(this.t-this.t2>.16)this.t=99}},end(){hud.gauge(null);au.loop('tare',0);guideNow()}}}
// 右手で 立った柄を にぎる（手のひらは 柄の方。向きは 体の向き a にそろえる）
function gripL(l,big,k=30){const q=kit.hold(l,big);const Y=V(0,1,0),fd=V(.38,-.05,.92).normalize().applyAxisAngle(Y,P.yaw),pn=V(.90,-.05,-.40).normalize().applyAxisAngle(Y,P.yaw);hands.to('R',q.addScaledVector(fd,-.085).addScaledVector(pn,-.028),{hold:.15,k,fd,pn,c:[.55,.80,.85,.9,.95]})}
// スープ：すくって → どんぶりへ → おしている間 そそぐ
function A_scoop(i,b){const p=kit.ps[i];const L=kit.lad,top=()=>p.position.clone();const tg=SLOT(b.i),C=SOUP[b.type],col=()=>p.material.uniforms.uSs.value.toArray();au.play('scoop',POT(i));face(POT(i),8);return {k:'scoop',t:0,d:99,s:0,f(dt){const t=this.t;if(this.s===0){const k=ss(0,.45,t);const y=mix(.18,-.05,Math.sin(ss(0,.75,k)*3.14));const q=top().add(V(-.05+.1*k,y,.04));kit.ladle(L,q,-.05,1.2,col(),t>.24?1:0);gripL(L,1);if(t>.45){this.s=1;this.t=0;face(tg.clone().add(V(0,.05,0)),11);P.tx=Math.abs(P.x-tg.x)>.35?standX(tg.x+Math.sign(P.x-tg.x)*.2):null;p.material.uniforms.uSurf.value.z=1}return}
  const e=eye(),d=dir();const car=e.clone().addScaledVector(d,.52).add(V(-Math.cos(P.yaw)*.10,-.17,Math.sin(P.yaw)*.10));if(this.s===1){const k=ss(.12,.36,t);const q=V().lerpVectors(car,tg.clone().add(V(-.02,.19,-.01)),k);kit.ladle(L,q,0,.9+P.yaw,col(),1);gripL(L,1);if(t>.38){this.s=2;this.t=0;this.f1=0;if(!fire)hud.hint2('おしつづけて そそぐ')}return}
  if(this.s===2){const on=fire&&!this.dn;const q=tg.clone().add(V(-.03,.19,-.01));this.tl=mix(this.tl||0,on?-.95:0,Math.min(1,dt*12));kit.ladle(L,q,this.tl,.9,col(),cl(1.05-b.soup*.8));gripL(L,1);if(on){hud.hint2(null);this.f1=1;const n=dt*.80;sim.pourSoup(b,i,n);kit.strOn=1;kit.stream(q.clone().add(V(-.03,-.015,.02)),tg.clone().add(V(0,.03+.04*b.soup,0)),.0085,col());au.loop('pour',.75,tg);const v=kit.view(b);v.wob=Math.max(v.wob,.75);if(Math.random()<dt*14)kit.pf.steam(tg.clone().add(V(0,.08,0)),{w:.1,r:.04,gr:.14,a:.26,vy:.24});if(Math.random()<dt*8)kit.pf.drop(tg.clone().add(V(0,.06,0)),V((Math.random()-.5)*.5,.6,(Math.random()-.5)*.5),col().map(x=>x*1.3),.002);if(b.soup>=.9&&!this.ok){this.ok=1;au.play('ok',null,1.26)}}else au.loop('pour',0);hud.gauge('soup',b.soup,b);
   if((this.f1&&!fire&&b.soup>.12)||b.soup>=1.28||sim.s.pots[i].w<=0||t>9){this.dn=1;this.s=3;this.t=0;if(b.soup<=0)b.soup=0;if(b.soup>1.2){au.play('no');say('あふれそう…')}}return}
  if(t>.14)this.t=99},end(){hud.gauge(null);hud.hint2(null);au.loop('pour',0);guideNow()}}}
// 麺あげ：おしている間 ふる → はなすと どんぶりへ
function A_lift(i){const o=kit.tb[i],h=sim.holes[i];const p0=HOLE(i);o.held=1;let sh=0,n=0;au.play('lift',p0);face(p0.clone().add(V(0,.30,.1)),7);const want=()=>{const b=sim.nextNd();return b||sim.cs.find(c=>c.kaeo&&c.st==='wait')};const yw=-Math.PI/2;
 return {k:'lift',t:0,d:99,s:0,f(dt){const t=this.t;const hand=()=>{o.updateMatrixWorld();const g_=o.localToWorld(V(.235,.088,0)),Y=V(0,1,0),fd=V(.62,-.18,.76).normalize().applyAxisAngle(Y,P.yaw),pn=V(.10,-.97,-.16).normalize().applyAxisAngle(Y,P.yaw);hands.to('R',g_.addScaledVector(fd,-.080).addScaledVector(pn,-.030),{hold:.15,k:40,fd,pn,c:[.5,.85,.9,.95,1]})};
  if(this.s===0){const up=ss(0,.28,t);const w=9.4;const sw=t>.28?Math.sin((t-.28)*w):0;o.position.set(p0.x,p0.y+.30*up-(sw>0?sw*.10:sw*.03),p0.z+.13*up);o.quaternion.copy(o.b);hand(o.position.clone().add(V(0,.03,0)));if(t>.28){const m=Math.floor((t-.28)*w/(Math.PI*2)+.75);if(m>n){n=m;sh=1-Math.pow(.42,n);au.play('shake',p0);shakeA=Math.max(shakeA,.35);for(let j=0;j<14*(1-sh)+3;j++)kit.pf.drop(o.position.clone().add(V((Math.random()-.5)*.1,-.10,(Math.random()-.5)*.1)),V((Math.random()-.5)*.9,-1.2-Math.random(),(Math.random()-.5)*.9),[.85,.85,.78],.0035);kit.pf.steam(o.position.clone(),{w:.1,r:.05,gr:.2,a:.3,vy:.3})}}hud.gauge('shake',sh,null,h);
   if(!fire&&t>.42){if(!want()){this.s=9;this.t=0;say('スープを 入れた どんぶりが まだない');au.play('no');return}const r=sim.lift(i,sh);o.nd.visible=true;hud.gauge(null);if(r.kae){this.kae=r.kae;this.b=null;this.to=CB(r.kae.seat.i).add(V(0,.05,0))}else{this.b=r.b;this.b.hold=1;this.to=SLOT(r.b.i)}this.s=1;this.t=0;this.p1=o.position.clone();face(this.to.clone().add(V(0,.05,0)),11);P.tx=Math.abs(P.x-this.to.x)>.35?standX(this.to.x+Math.sign(P.x-this.to.x)*.2):null}return}
  if(this.s===1){const k=ss(0,.42,t);this.a=k*Math.PI;const e=eye(),d=dir();const mid=e.addScaledVector(d,.50).add(V(-Math.cos(P.yaw)*.08,-.14,Math.sin(P.yaw)*.08));const q=k<.5?V().lerpVectors(this.p1,mid,k*2):V().lerpVectors(mid,this.to.clone().add(V(0,.24,-.02)),k*2-1);o.position.copy(q);o.quaternion.setFromEuler(new T.Euler(0,yw+this.a,0));hand(q);if(t>.44){this.s=2;this.t=0}return}
  if(this.s===2){const k=ss(0,.16,t);const q=this.to.clone().add(V(0,.22-.03*k,-.02));o.position.copy(q);o.quaternion.setFromEuler(new T.Euler(k*2.0,yw+Math.PI,0,'XYZ'));hand(q);if(t>.10&&!this.dn){this.dn=1;o.nd.visible=false;const v=this.b?kit.view(this.b):kit.cb.get(this.kae);if(this.b){this.b.hold=0}if(v){v.noodle();v.st=0;v.wob=1}au.play('noodle',this.to);for(let j=0;j<8;j++)kit.pf.steam(this.to.clone().add(V(0,.08,0)),{w:.12,r:.05,gr:.2,a:.3,vy:.35});for(let j=0;j<6;j++)kit.pf.drop(this.to.clone().add(V(0,.08,0)),V((Math.random()-.5)*.7,.9,(Math.random()-.5)*.7),[.5,.25,.08],.0025)}if(t>.30)this.t=99;return}
  if(this.s===9){o.position.lerp(p0,Math.min(1,dt*14));if(t>.25)this.t=99}},end(){o.held=0;o.quaternion.copy(o.b);o.position.copy(p0);o.nd.visible=false;hud.gauge(null);guideNow()}}}
function A_wash(){let q=.3;return {k:'wash',t:0,d:99,f(dt){q-=dt;const a=this.t*9;hands.to('L',SINK.clone().add(V(.08,.05,.05)),{hold:.2,fd:V(-.4,-.6,-.6),c:[.2,.5,.5,.5,.5]});hands.to('R',SINK.clone().add(V(-.05+Math.cos(a)*.05,.05,.02+Math.sin(a)*.05)),{hold:.2,k:24,fd:V(.3,-.7,-.6),c:[.3,.3,.3,.3,.3]});au.loop('rush',.35,SINK);if(q<=0){if(sim.wash1())au.play('wash',SINK);q=.42;for(let j=0;j<4;j++)kit.pf.drop(SINK.clone().add(V(0,.05,0)),V((Math.random()-.5),1.1,(Math.random()-.5)),[.8,.85,.9],.003)}if(!fire||sim.dirty<=0)this.t=99},end(){au.loop('rush',0)}}}
// ------------------------------------------------ 進行
function noren(on){for(const q of g.part.dyn||[])if(q.userData.m==='noren')q.visible=on}
function openShop(){sim.open(sim.phase==='break'?'night':(sim.s.day===1||!G.LUNCH)?'night':'lunch');noren(true);G.save()}
G.newGame=(cont)=>{G.s=cont?JSON.parse(localStorage.getItem(KEY)):fresh();startDay()};
// 買った物を 店に 出す
G.vis=()=>{const u=G.s.up;for(let i=0;i<8;i++){const v=i>=1&&i<=5||(i===0&&u.seat6)||(i===6&&u.seat7)||(i===7&&u.seat8);for(const q of g.part['stool'+i]||[])q.visible=!!v}for(const k in g.part){const m=/^up(0?)_(\w+)$/.exec(k);if(m)for(const q of g.part[k])q.visible=!!u[m[2]]!==!!m[1]}g.staticShadow();kit.board(G.s)};
function startDay(){for(const c of[...ppl.live.keys()])ppl.remove(c);sim=G.sim=new Sim(G.s);kit.setSim(sim);G.vis();G.skipClean=false;P.x=.1;P.z=-1.14;P.yaw=.15;P.pitch=-.12;P.ty=null;P.tx=null;P.path=null;act=null;noren(false);mode='play';G.dayW=null;light(1);hud.play();hud.day();g.re=1}
G.LUNCH=true;G.startDay=startDay;const isDay=()=>G.LUNCH&&((sim.phase==='prep'&&sim.s.day>1)||sim.phase==='lunch');function light(cut){const w=isDay();if(w===G.dayW)return;G.dayW=w;const f=()=>{g.setDay(w);au.music(w?'kaeri':'yonaki')};cut?f():hud.fade(f)}
G.endDay=()=>{const D=sim.endDay();G.save();return D};G.nextDay=()=>{hud.fade(()=>startDay())};G.openShop=openShop;
G.pause=(on)=>{if(on&&document.pointerLockElement)document.exitPointerLock();G.paused=on};
G.discard=()=>{const b=tgt&&tgt.b&&tgt.k==='bowl'?tgt.b:sim.sel;if(b&&sim.bowls.includes(b)){sim.trash(b);au.play('dish',SLOT(b.i));say('作り直そう')}};
function events(){for(const e of sim.ev){const c=e.c;const hp=c&&V(c.x,c.sit?1.2:1.5,c.z);switch(e.k){
 case'spawn':ppl.add(c).then(p=>{if(p)p.on=(k,p)=>{if(k==='slurp')au.play('slurp',V(p.c.x,1.2,p.c.z))}});break;case'despawn':ppl.remove(c);break;
 case'door':au.play('door',V(1.6,1,3.2));au.loop('street',e.o?.35:.10,V(1.4,1,3.4));break;
 case'enter':hud.bub(c,null);voice(c,'in');say2('いらっしゃい！');break;case'ticket':au.play('ticket',V(2.6,1.1,2.6));break;
 case'sit':au.play('step',hp,2);hud.bub(c,'ask');voice(c,'ask');break;
 case'order':au.play('ok');hud.order(c);{const o=c.o;hud.say(c,(o.usual?'いつもの！　':'')+orderText(o));voice(c,'o_'+o.t)}break;
 case'firm':if(e.f>=0&&e.f<4){const L=sim.cs.filter(c=>c.st==='wait'&&!sim.bowls.some(b=>b&&b.nd&&b.cid===c.id));if(sim.s.up.moni&&L.some(c=>c.o.f===e.f))au.play('bell',HOLE(e.i))}else if(e.f===4)au.play('no');break;
 case'serve':hud.order(c,1);if(e.r.perfect){au.play('perfect',null,Math.min(1.5,1+(e.combo-1)*.06));hud.flash(e.combo>1?`会心　${e.combo}連`:'会心の一杯',1)}say2('おまちどう！');break;
 case'done':hud.say(c,e.line,e.good);voice(c,e.r.perfect?'best':e.good?'good':'bad');hud.score(c,e.r);break;
 case'up':G.vis();au.play('big');break;
 case'coin':au.play('kaching',V(P.x,1,0));hud.money(e.v,e.st&&LEDGE(e.st.i));break;
 case'say':{const L={late:'まだかな…',angry:'もう いいです',full:'いっぱいか…',kae:'替え玉 ください！'};hud.say(c,L[e.kk]||'',0);break}
 case'lost':au.play('sad');hud.order(c,1);hud.flash('帰ってしまった…',0);break;case'leave':hud.order(c,1);if(c.res)say2('ありがとうございました！');break;
 case'kae':hud.say(c,'替え玉 ください！',1);hud.order(c);voice(c,'kae');break;case'kaeok':hud.order(c,1);au.play('ok',null,1.2);hud.money(e.v,CB(c.seat.i));break;
 case'last':hud.flash('のれんを しまう時間',0);break;case'closed':noren(false);hud.closed(e.svc);light();G.save();break;case'open':hud.flash(e.svc==='lunch'?'昼の部　開店':'夜の部　開店',1);au.play('big');break;
 case'burn':au.play('burn',POT(e.i));say('寸胴が こげそう！ 水を足そう');break;case'heat':au.play('heat',POT(e.i));break;case'water':au.play('water',POT(e.i));break;case'skim':au.play('scoop',POT(e.i));break;case'bone':au.play('drop',POT(e.i));break;case'buy':au.play('buy');break;case'washed':break;case'wiped':au.play('ok',null,1.2);if(!e.left)hud.flash('ぴかぴか',1);break}}sim.ev.length=0}
const orderText=o=>{let t=`${MENU[o.t].n}、${o.f===2?'':'麺 '+FIRM[o.f]+'で'}${o.s===1?'':'、'+(o.s?'濃いめ':'うすめ')}`;for(const k in o.m)t+=`、${TOP[k].n}${o.m[k]>0?'多め':'抜き'}`;for(const k in o.ex)t+=`、${TOP[k].n}つけて`;return t.replace(/、+$/,'').replace('、、','、')};G.orderText=orderText;
let vT=0;function voice(c,k){au.voice(c.who+'_'+k,V(c.x,1.3,c.z),1).then?.(d=>{if(c.pv)c.pv.say(d||1.1)})||c.pv?.say(1.1)}function say2(t){hud.me&&hud.me(t);au.voice('me_'+({'いらっしゃい！':'in','おまちどう！':'out','ありがとうございました！':'bye'}[t]),null,.8)}
// つぎに すると良いこと（はじめの2日だけ 道しるべ）
function guide(L){const S=sim;const f=(k,q=()=>1)=>L.find(t=>t.k===k&&q(t));if(!S.svc){if(S.phase==='close')return f('money')||f('dish')||f('wash')||f('spot')||f('end');return f('open')}
 const up=S.holes.map((h,i)=>({h,i})).filter(o=>o.h).sort((a,b)=>b.h.t-a.h.t)[0];const nb=S.nextNd();if(up&&nb){const c=S.cs.find(c=>c.id===nb.cid);if(c&&up.h.t>=FC[c.o.f]-.5)return f('lift',t=>t.i===up.i)}
 const a=f('ask');if(a)return a;const wait=S.cs.filter(c=>c.st==='wait'),nd=S.holes.filter(Boolean).length+S.bowls.filter(b=>b&&b.nd).length;if(nd<wait.length)return f('drop');
 for(const b of S.bowls)if(b&&b.nd){const c=S.target(b);if(!c)continue;const n=S.need(c.o);const k=Object.keys(n).find(k=>(b.tops[k]||0)<n[k]&&S.s.stock[k]>0);return k?f('top',t=>t.top===k):f('give',t=>t.c===c)||f('bowl',t=>t.b===b)}
 const sc=f('scoop');if(sc)return sc;const o=wait.find(c=>!c.kaeo&&!S.bowls.some(b=>b&&b.cid===c.id));if(o)return f('tare',t=>t.type===o.o.t);return f('money')||f('dish')||(S.dirty?f('wash'):null)}
function guideNow(){}
G.t={things,go:t=>go(t),guide,K,face,P,tgt:()=>tgt,act:()=>act,setAct:a=>act=a};
// ------------------------------------------------ 1コマ
function input(dt){pad.pb=pad.b;pad.b=[];pad.on=0;let lx=0,ly=0;for(const p of navigator.getGamepads?.()||[])if(p&&p.connected){const d=x=>Math.abs(x)<.16?0:x;lx+=d(p.axes[0]||0);ly+=d(p.axes[1]||0);mdx+=d(p.axes[2]||0)*Math.abs(d(p.axes[2]||0))*1500*dt;mdy+=d(p.axes[3]||0)*Math.abs(d(p.axes[3]||0))*950*dt;p.buttons.forEach((b,i)=>{if(b.pressed)pad.b[i]=1});if(p.buttons.some(b=>b.pressed)||Math.abs(p.axes[2]||0)>.3)G.pad=1}if(G.pad&&!lock)pad.on=1;const pr=i=>pad.b[i]&&!pad.pb[i];
 if(hud.busy()){if(pr(12)||pr(4))hud.nav(-1);if(pr(13)||pr(5))hud.nav(1);if(pr(14))hud.side(-1);if(pr(15))hud.side(1);if(pr(0)){hud.press()}if(pr(1)||pr(9))hud.back();mdx=mdy=0;fire=false;return}
 if(pr(9))hud.menu();if(pr(3))turnBack();if(pr(2))G.discard();const f0=fire;fire=!!(K.mouse||K.Space||K.KeyE||pad.b[0]||pad.b[7]||K.tap);if(K.tap>0)K.tap--;
 let f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-ly,r=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+lx;const m=Math.hypot(f,r);if(m>.1){P.tx=null;P.path=null;if(m>1){f/=m;r/=m}}const sp=2.2;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);const wx=(s*f-c*r)*sp,wz=(c*f+s*r)*sp;
 let ax=wx,az=wz;if(P.path&&P.path.length){const [x,z]=P.path[0],dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<.10)P.path.shift();else{const v=Math.min(3.1,d*7);ax=dx/d*v;az=dz/d*v}}else if(P.tx!==null){const d=P.tx-P.x;if(Math.abs(d)<.02)P.tx=null;else ax=cl(d*7,-3,3)}
 P.vx+=(ax-P.vx)*Math.min(1,dt*11);P.vz+=(az-P.vz)*Math.min(1,dt*11);P.x+=P.vx*dt;P.z+=P.vz*dt;
 // 通れる所：厨房の 通路・左の すきま・客席
 const hallOk=!sim.svc;const inK=P.z<-.45;if(P.x<-2.32&&hallOk){P.x=Math.max(P.x,-2.62);P.z=cl(P.z,-1.42,2.6);if(P.z>-.6&&P.z<.95)P.x=Math.min(P.x,-2.42)}else if(inK||!hallOk){P.x=cl(P.x,-2.5,2.0);P.z=cl(P.z,-1.36,-.84)}else{P.x=cl(P.x,-2.6,2.5);P.z=cl(P.z,1.5,2.75)}
 if(P.ty!==null&&P.fp&&(P.tx!==null||P.path?.length))P.tl=Math.max(P.tl,.25);if(P.ty!==null&&(P.tl-=dt)>0){if(P.fp){const e=g.cam.position,v=V().subVectors(P.fp,e);P.ty=Math.atan2(v.x,v.z);P.tp=Math.atan2(v.y,Math.hypot(v.x,v.z))}let d=(P.ty-P.yaw)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;const k=1-Math.exp(-dt*P.tk);P.ry=P.yaw=P.yaw+d*k;P.rp=P.pitch=P.pitch+(P.tp-P.pitch)*k;P.sy=P.sp=0;if(Math.hypot(mdx,mdy)>26)P.ty=null}else P.ty=null;
 // わずかな 慣性
 const kS=.0021*set.sens;P.sy+=(-mdx*kS/dt-P.sy)*(1-Math.exp(-dt*34));P.sp+=(-mdy*kS*(set.inv?-1:1)/dt-P.sp)*(1-Math.exp(-dt*34));mdx=mdy=0;P.yaw+=P.sy*dt;P.pitch=cl(P.pitch+P.sp*dt,-1.32,.9);
 if(fire&&!f0&&!act)go(tgt)}
function turnBack(){P.fp=null;P.ty=Math.cos(P.yaw)>0?Math.PI:0;P.tp=Math.cos(P.yaw)>0?-.62:-.30;P.tk=12;P.tl=.5}
function camera(dt){const c=g.cam;const v=Math.hypot(P.vx,P.vz);P.ph+=v*dt*2.4;const b=set.bob?cl(v/2)*.010:0;const e=eye();const ln=act&&(act.k==='serve'||act.k==='wipe')?.12:0;P.ln=mix(P.ln||0,ln,1-Math.exp(-dt*8));const d=dir();shakeA*=Math.exp(-dt*9);if(act&&act.k==='wipe'||tgt&&tgt.k==='spot'&&sim.phase==='close')P.cr=mix(P.cr||0,.45,Math.min(1,dt*5));else P.cr=mix(P.cr||0,0,Math.min(1,dt*5));
 // 下を 見る時は すこし のりだす
 const fw=cl(-P.pitch-.25)*.16;c.position.set(e.x+Math.sin(P.yaw)*(P.ln+fw)+Math.cos(P.ph*Math.PI)*b*.6,e.y-P.cr+Math.sin(P.ph*Math.PI*2)*b+Math.sin(g.time*1.3)*.0016-shakeA*.012*Math.cos(g.time*70),e.z+Math.cos(P.yaw)*(P.ln+fw));if(P.z<0)c.position.z=cl(c.position.z,-1.50,-.66);c.lookAt(c.position.x+d.x,c.position.y+d.y,c.position.z+d.z);c.fov=g.cw<g.ch?82:P.fov;au.ear(c.position,P.yaw);const sf=Math.floor(P.ph*1.0);if(sf!==P.sf){P.sf=sf;if(v>.5)au.play('step',null,1)}}
function titleCam(dt){tt+=dt;const k=ss(0,1,cl(tt/9));const c=g.cam;c.position.set(mix(-2.3,-.55,k)+Math.sin(tt*.12)*.10,1.62+Math.sin(tt*.17)*.02,mix(8.2,6.4,k));c.lookAt(mix(.5,.35,k),1.62,2.2);c.fov=mix(44,40,k)}
let fT=16,slow=0;
export function step(dt){if(!g.ready)return;if(mode==='title'){input(dt);if(mode!=='title')return;titleCam(dt);hands.o.visible=false;kit.tick(dt,g.cam.position);g.frame(dt,{mb:.3,ex:1.0});return}
 const frozen=hud.freeze();input(dt);if(!frozen){sim.step(dt);if(act){act.t+=dt;const a=act;a.f&&a.f(dt);if(act===a&&a.t>=a.d){act=null;a.end&&a.end()}}events()}camera(dt);const L=things();tgt=act||hud.busy()?null:pick(L);hud.tick(dt,tgt,set.guide&&sim.s.day<=2&&!act&&!hud.busy()?guide(L):null,g.cam);const d2=frozen?0:dt;hands.tick(dt,g.cam.position.x-Math.sin(P.yaw)*.06,g.cam.position.z-Math.cos(P.yaw)*.06,P.yaw);ppl.tick(d2,g.cam.position,sim);kit.tick(d2,g.cam.position);g.door(-.92*ss(0,1,sim.door)*1);au.loop('boil',.42,V(-.72,.8,-1.95));
 const foc=tgt?g.cam.position.distanceTo(tgt.p):act?.75:2.2;P.fo=mix(P.fo||1.5,foc,1-Math.exp(-dt*6));g.frame(dt,{mb:set.mb?.40:0,dof:[P.fo,.004],ex:1,fade:hud.fadeV??1})}
// ------------------------------------------------ 入力の うけとり
addEventListener('keydown',e=>{if(e.repeat)return;K[e.code]=1;if(!g||mode==='load')return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();if(hud.key(e))return;if(e.code==='Space'||e.code==='KeyE')K.tap=1;if(e.code==='KeyQ')turnBack();if(e.code==='KeyX')G.discard();if(e.code==='Escape'||e.code==='KeyP')hud.menu()});
addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
cv.addEventListener('mousedown',e=>{if(touch||mode!=='play')return;if(!document.pointerLockElement&&!TEST){if(!hud.busy())cv.requestPointerLock?.()?.catch?.(()=>{});return}if(e.button===0){K.mouse=1;K.tap=1}if(e.button===2)turnBack()});addEventListener('mouseup',e=>{if(e.button===0)K.mouse=0});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv){if(Math.abs(e.movementX)<400){mdx+=e.movementX;mdy+=e.movementY}}});
document.addEventListener('pointerlockchange',()=>{const w=lock;lock=document.pointerLockElement===cv;G.pad=0;if(w&&!lock&&mode==='play'&&!hud.busy()&&!G.paused)hud.menu()});G.lock=()=>{if(!touch&&!TEST)cv.requestPointerLock?.()?.catch?.(()=>{})};
// 指：なぞると 見まわす・軽くタップ＝その場所の物を さわる・おしつづけ＝長おし
addEventListener('pointerdown',e=>{const t=e.pointerType==='touch';if(t!==touch&&(t||e.pointerType==='mouse')){touch=t;document.body.classList.toggle('touch',t)}},true);const tch=new Map();cv.addEventListener('touchstart',e=>{e.preventDefault();touch=true;document.body.classList.add('touch');for(const t of e.changedTouches){tch.set(t.identifier,{x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY,t:performance.now(),mv:0});if(mode==='play'&&!hud.busy()){const id=t.identifier;setTimeout(()=>{const q=tch.get(id);if(q&&q.mv<14&&!act){aimAt(q.x,q.y);if(tgt){K.mouse=1;q.hold=1}}},130)}}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){const q=tch.get(t.identifier);if(!q)continue;const dx=t.clientX-q.x,dy=t.clientY-q.y;q.mv+=Math.hypot(dx,dy);q.x=t.clientX;q.y=t.clientY;if(!q.hold||q.mv>40){mdx-=dx*2.1;mdy-=dy*2.1}}},{passive:false});
const te=e=>{for(const t of e.changedTouches){const q=tch.get(t.identifier);tch.delete(t.identifier);if(!q)continue;if(q.hold)K.mouse=0;else if(q.mv<14&&mode==='play'&&!hud.busy()&&!act){aimAt(q.x,q.y);K.tap=3}}};cv.addEventListener('touchend',te);cv.addEventListener('touchcancel',te);
function aimAt(x,y){const v=V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(g.cam).sub(g.cam.position).normalize();const s=[P.yaw,P.pitch];P.yaw=Math.atan2(v.x,v.z);P.pitch=Math.asin(v.y);tgt=pick(things());P.yaw=s[0];P.pitch=s[1];if(tgt)face(tgt.p,12)}
// ------------------------------------------------ はじまり
(async()=>{hud=G.hud=new Hud(G);G.saveSet();g=G.g=new Gfx(cv,set.q);const bar=$('#load i');await g.load('yonaki/',k=>bar.style.width=k*100+'%');ppl=G.ppl=new People(g);sim=G.sim=new Sim(fresh());kit=G.kit=new Kitchen(g,sim);const me=await g.gl.loadAsync('yonaki/p/me.glb');const w=[];g.wait=p=>(w.push(p),p);hands=G.hands=new Hands(g,me,g.J);g.wait=null;await Promise.all([...w,...Object.values(g.tx).map(t=>t.ready)]);g.ex=2.5;g.ready=1;const rs=()=>{g.size(innerWidth,innerHeight);g.re=1};addEventListener('resize',rs);rs();G.step=step;hud.title();$('#load').remove();
 for(const w of['tadokoro','haruka','mori','gouda','mitsuko'])ppl.load(w);window.__ready=1;if(TEST)return;setTimeout(()=>g.loadDay(),20000);document.addEventListener('visibilitychange',()=>au.c&&(document.hidden?au.c.suspend():au.c.resume()));let L=performance.now();const loop=n=>{requestAnimationFrame(loop);const d=(n-L)/1e3;L=n;if(document.hidden)return;fT+=(d*1000-fT)*.04;if(d<.2&&fT>21){if(++slow>90&&g.dyn>.62){g.dyn=Math.max(.6,g.dyn-.07);slow=0;rs()}}else slow=0;step(Math.min(d,.05)||.016)};requestAnimationFrame(loop)})().catch(e=>{console.error(e.stack);const l=$('#load');if(l)l.innerHTML='<p>読みこめませんでした。もう一度 開いてください。</p>'});
