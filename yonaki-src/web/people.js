// 客：姿と うごき
import {T} from './gfx.js';import {Rig,cl,mix,ss} from './body.js';import * as SK from 'three/examples/jsm/utils/SkeletonUtils.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export class People{
 constructor(g){this.g=g;this.src={};this.free={};this.live=new Map()}
 load(who){return this.src[who]??=this.g.gl.loadAsync(this.g.base+'p/'+who+'.glb').then(async m=>{const J=this.g.J.ppl[who],w=[];this.g.wait=p=>(w.push(p),p);const M={};m.scene.traverse(o=>{if(o.isMesh)M[o.material.name]??=this.mat(o.material.name,J[o.material.name]||{col:[.1,.085,.07]})});this.g.wait=null;await Promise.all(w);m.M=M;this.g.r.compile&&0;return m})}
 mat(n,k){const g=this.g,f=v=>({value:v}),d={},u={};if(k.t){d.TEXC=1;u.tC=f(g.tex(k.t,{srgb:1,rep:0,sm:1}))}if(k.n){d.TEXN=1;u.tN=f(g.tex(k.n,{rep:0,sm:1}))}
  const c=k.col||[1,1,1];const Z={skin:{ro:.50,SKN:1},hair:{ro:.55,HAIR:1,A:'(.25+.45*ign(gl_FragCoord.xy))',ds:1},brow:{ro:.8,A:'(.15+.6*ign(gl_FragCoord.xy))',ds:1},lash:{ro:.8,A:'(.15+.6*ign(gl_FragCoord.xy))',ds:1},eye:{ro:.05},teeth:{ro:.3},cloth:{ro:.86,SOFT:1,ds:1},shoe:{ro:.45},metal:{ro:.3,me:.9}}[n]||{ro:.8,SOFT:1,ds:1};
  for(const q of['SKN','HAIR','SOFT'])if(Z[q])d[q]=1;if(Z.A)d.ATEST=Z.A;u.uTint=f(n==='skin'?V(.66,.74,.78):V(...c));u.uDc=f(V());u.uWc=f(V());u.uEc=f(V());u.uEm=f(0);u.uM=f(new T.Vector4(0,Z.ro,Z.me||0,.8));u.uK=f(new T.Vector4());u.uSc=f(1);u.uFlat=f(0);u.uWet=f(0);u.uLx=f(1);u.uLy=f(1);u.uSoup=f(new T.Vector4());u.uAb=f(V());u.uSs=f(V());const m=g.shader(d,u,{side:Z.ds?T.DoubleSide:T.FrontSide});if(k.n)m.uniforms.uM.value.x=0;m.name='p_'+n;m.userData.skin=n;return m}
 async add(c){const m=await this.load(c.who);if(c.dead)return null;const f=this.free[c.who];const p=f&&f.length?f.pop():new Person(this.g,m,c.who);p.bind(c);this.live.set(c,p);this.g.dy.add(p.o);return p}
 remove(c){const p=this.live.get(c);c.dead=1;if(p){this.g.dy.remove(p.o);p.end();this.live.delete(c);(this.free[c.who]??=[]).push(p)}}
 tick(dt,cam,sim){for(const [c,p]of this.live)p.tick(dt,cam,sim)}
}
export class Person{
 constructor(g,m,who){this.g=g;this.who=who;const o=this.o=SK.clone(m.scene);this.ms=[];o.traverse(x=>{if(x.isMesh){x.material=m.M[x.material.name];x.frustumCulled=false;x.userData.cast=!/brow|lash|eye|teeth|metal/.test(x.material.name);if(x.morphTargetDictionary)this.ms.push(x)}});this.rig=new Rig(o);this.H=this.rig.R.head.y+.18;this.mo={};this.hashi=g.item('hashi');this.lift=g.item('nd_lift');this.hashi.visible=this.lift.visible=false;g.dy.add(this.hashi,this.lift);this.phone=null}
 bind(c){this.c=c;c.pv=this;this.t=Math.random()*9;this.ph=0;this.sv=0;this.bl=2;this.mt={};this.mood='';this.lk=V();this.lw=0;this.hy=0;this.hp=0;this.tk=0;this.nod=0;this.vv=0;this.lean=0;this.st0='';this.wx=0}
 end(){this.hashi.visible=this.lift.visible=false}
 morph(){for(const m of this.ms){const d=m.morphTargetDictionary;for(const k in d)m.morphTargetInfluences[d[k]]=this.mo[k]||0}}
 say(sec){this.tk=sec}
 tick(dt,cam,sim){const c=this.c,r=this.rig,o=this.o;this.t+=dt;const t=this.t;o.position.set(c.x,0,c.z);o.rotation.y=c.h;r.reset();const sc=this.H/1.7;
  this.sv=cl(this.sv+(c.sit?1:-1)*dt/.75);const s=ss(0,1,this.sv);this.vv+=((c.v||0)-this.vv)*Math.min(1,dt*9);const v=this.vv,w=cl(v/.9);
  // 顔の向き：近くの 気になる物を見る
  const st=c.st;let look=null;const eat=st==='eat',tm=c.t;if(st==='ask'||st==='pay'||(st==='wait'&&c.t<2.2)||this.tk>0)look=cam;else if(st==='wait'){const k=(t*.13+c.id*.37)%1;look=k<.42?cam:k<.6?V(c.x+.8,1.9,-2.2):k<.75?V(c.x-.1,1.0,.45):null}else if(st==='ticket')look=V(2.75,1.35,2.6);
  let hy=0,hp=0;if(look){const d=V().subVectors(look,o.position);d.y-=(this.sv>.5?1.18:this.H-.1);d.applyAxisAngle(V(0,1,0),-c.h);hy=cl(Math.atan2(d.x,d.z),-1.15,1.15);hp=cl(-Math.atan2(d.y,Math.hypot(d.x,d.z)),-.5,.6)}if(this.nod>0){this.nod-=dt;hp+=Math.sin(this.nod*9)*.13*cl(this.nod*3)}
  this.hy+=(hy-this.hy)*Math.min(1,dt*4.5);this.hp+=(hp-this.hp)*Math.min(1,dt*5);
  // 腰の高さ・歩き
  const legL=r.len.lL[0]+r.len.lL[1],hh=r.R.hips.y,ank=r.R.footL.y;const stride=.42*sc*mix(.8,1.12,cl((v-1)/.7));this.ph+=v*dt/(stride*2)*1.0;const ph=this.ph*Math.PI*2;const sitY=.672+.105*sc,bob=Math.abs(Math.sin(ph))*.028*w;const br=Math.sin(t*1.5)*.004;
  r.hips.set(Math.sin(ph)*.016*w*(1-s),mix(hh-.012-bob*1.0-.012*w,sitY,s),mix(0,-.03,s)+ (1-Math.abs(s*2-1))*-.02);
  // 食べる 動き
  let E=null;if(eat){const P=3.3*(c.f.rush?.75:c.f.v==='爺'||c.f.v==='婆'?1.25:1),k=(tm%P)/P;const end=c.ate>.90;E={k,end};}
  let lean=.05+w*.04+(v>1.5?.06:0),hp2=0;let tl=eat?(E.end?.10:.34+.06*Math.sin(E.k*6.28)):st==='ask'?.10:st==='pay'?.12:s*.10;if(st==='wait'&&c.mood<.35)tl=.06;this.lean+=(tl-this.lean)*Math.min(1,dt*4);lean=mix(lean,this.lean,s)+Math.sin(Math.PI*s)*(this.sv>0&&this.sv<1?.30:0);if(eat){hp2=E.end?-.12:.30+.14*ss(.36,.48,E.k)*(1-ss(.70,.80,E.k));this.hy*=1-dt*3}
  if(st==='ticket')hp2=.12;const sway=Math.sin(ph)*.05*w;
  r.spine({hy:-Math.sin(ph)*.10*w*(1-s),hz:Math.cos(ph)*.02*w,hx:s*-.05,lean:lean+br,tw:Math.sin(ph)*.16*w+this.hy*.12*s,side:-sway*.4,hp:this.hp*(eat?.15:.85)+hp2-lean*(eat?.2:.75),hyw:this.hy*.88-Math.sin(ph)*.05*w});
  // 足
  for(const [q,sg]of[['L',1],['R',-1]]){const p=((this.ph+(sg>0?0:.5))%1+1)%1;let z,y,pi=0;if(p<.58){z=mix(stride*.52,-stride*.52,p/.58);y=0;pi=p<.1?-.32*(1-p/.1):p>.42?(p-.42)/.16*.55:0}else{const k=(p-.58)/.42;z=mix(-stride*.52,stride*.52,ss(0,1,k));y=Math.sin(k*Math.PI)*.085*sc;pi=mix(.55,-.32,ss(.1,.95,k))}
   const pr=Math.max(0,pi);const wt=V(r.R['foot'+q].x*.86,ank+y*w+pr*.085*w,(z-.02)*w+.0-pr*.02*w);const sd=V(sg*.105*sc,.225+ank*.92,.50-.03);const sk=ss(.15,.95,this.sv);const tg=V().lerpVectors(wt,sd,sk);tg.y+=Math.sin(sk*Math.PI)*.06;const fq=new T.Quaternion().setFromEuler(new T.Euler(pi*w*(1-sk)+sk*-.05,sg*mix(.10,.16,sk),0,'YXZ'));r.leg(q,tg,V(sg*mix(.05,.22,sk),mix(0,.5,sk),1),fq)}
  // 手
  const B=V(0,1.0,.53);const M4=new T.Matrix4().makeRotationY(c.h).setPosition(c.x,0,c.z);const wm=(it,p,q)=>{it.visible=true;it.position.copy(p).applyMatrix4(M4);it.quaternion.setFromRotationMatrix(M4).multiply(q);it.updateMatrixWorld()};
  this.hashi.visible=this.lift.visible=false;const rest={L:{},R:{}};for(const [q,sg]of[['L',1],['R',-1]]){const sh=r.P['arm'+q];const sw=Math.sin(ph+(sg>0?Math.PI:0))*.20*w*cl(v/1.2);const a=V(sh.x+sg*.075*sc,sh.y-.50*sc+Math.abs(sw)*.12,sh.z+.05+sw+w*.04);const lap=V(sg*.13,sitY+.10,.27);const fo=(c.id%3!==0&&!eat)?1:0;const tab=fo?V(sg*.085,1.030+(sg<0?.020:0),.375+(sg<0?.012:0)):V(sg*.17,1.026,.36);const T_=V().lerpVectors(a,st==='wait'||st==='ask'||st==='pay'||eat?tab:lap,s);rest[q]={p:T_,pole:V(sg*mix(.35,.75,s),mix(-.2,-.5,s),mix(-1,-.6,s)),fd:V().lerpVectors(V(sg*.05,-1,.18),V(-sg*(fo?1.1:.55),-.10,fo?.55:.85),s).normalize(),pn:V().lerpVectors(V(-sg,0,-.15),V(0,-1,0),s).normalize(),f:mix(.22,fo?.42:.30,s)}}
  const set=(q,h)=>{r.arm(q,h.p,h.pole,h.fd,h.pn);r.fingers(q,h.c||[h.f*.8,h.f,h.f*1.1,h.f*1.2,h.f*1.3],h.sp||0)};let hL=rest.L,hR=rest.R;let slurp=0;
  if(st==='ticket'){const k=ss(.4,.9,tm)*(1-ss(1.7,2.2,tm%2.4+(tm>2.4?.0:0)));hR={p:V().lerpVectors(hR.p,V(-.12+.05*Math.sin(tm*3),1.28+.04*Math.sin(tm*4),.44),k),pole:V(-.6,-.9,-.3),fd:V().lerpVectors(hR.fd,V(.1,.25,1),k).normalize(),pn:V().lerpVectors(hR.pn,V(0,-1,.2),k).normalize(),c:[.3,mix(.25,.0,k),mix(.25,.75,k),mix(.25,.8,k),mix(.25,.85,k)]}}
  if(st==='ask'&&this.sv>.9){const k=ss(0,.5,tm)*(1-ss(1.2,1.7,tm));hR={...hR,p:V().lerpVectors(hR.p,V(-.05,1.10,.62),k),fd:V().lerpVectors(hR.fd,V(.05,-.1,1),k).normalize()}}
  if(eat&&s>.9){const k=E.k;const mouth=V().subVectors(r.R.head,r.R.head).set(0,.012*sc,.105*sc).applyQuaternion(r.D.head).add(r.P.head);mouth.y+=.0;const bw=V(.0+.02*Math.sin(tm*1.3),1.062,.53);
   if(!E.end){const up=ss(.20,.40,k)*(1-ss(.80,.98,k));const dip=Math.sin(cl(k/.2)*Math.PI*3)*.012*(k<.2?1:0);const tip=V().lerpVectors(bw,V(mouth.x-.005,mouth.y-.012,mouth.z+.035),up);tip.y+=Math.sin(up*Math.PI)*.02+dip;const dir=V(mix(-.45,-.66,up),mix(.74,-.10,up),mix(-.42,.56,up)).normalize();const hq=new T.Quaternion().setFromUnitVectors(V(1,0,0),dir);wm(this.hashi,tip,hq);const fd_=V(mix(.62,.72,up),mix(-.34,.28,up),mix(.70,-.10,up)).normalize(),pn_=V(mix(.30,.10,up),mix(-.80,-.55,up),mix(-.45,-.80,up)).normalize();const hp_=tip.clone().addScaledVector(dir,.150).addScaledVector(fd_,-.075).addScaledVector(pn_,-.030);hR={p:hp_,pole:V(-.75,-.85,-.1),fd:fd_,pn:pn_,c:[.62,.42,.48,.66,.72]};
    if(k>.17&&k<.80){const ln=k<.40?1:1-ss(.42,.76,k)*.94;wm(this.lift,tip,new T.Quaternion());this.lift.scale.set(1,ln,1);this.lift.rotation.y=c.id}slurp=ss(.40,.46,k)*(1-ss(.74,.80,k));if(slurp>.5&&!this.sl){this.sl=1;this.on&&this.on('slurp',this)}if(k<.3)this.sl=0;
    hL={p:V(.112,1.052,.505),pole:V(.8,-.7,-.2),fd:V(-.35,-.25,.85).normalize(),pn:V(-.80,-.1,-.35).normalize(),c:[.12,.42,.45,.48,.5]}}
   else{const q=ss(.90,.93,c.ate)*(1-ss(.985,1,c.ate));this.up=q;const by=mix(1.0,mouth.y-.085,q),bz=mix(.53,mouth.z+.085,q);this.bl_={y:by,z:bz,tilt:q*.62};for(const [n,sg]of[['L',1],['R',-1]]){const h={p:V(sg*.125,by+.040,bz-.03),pole:V(sg*.9,-.7,-.1),fd:V(-sg*.35,.10,.9).normalize(),pn:V(-sg*.85,.25,-.2).normalize(),c:[.05,.40,.42,.44,.46]};if(sg>0)hL=h;else hR=h}}}else this.bl_=null;
  if(st==='pay'&&s>.9){const k=ss(.2,.8,tm)*(1-ss(1.3,1.9,tm));hR={...hR,p:V().lerpVectors(hR.p,V(-.17,1.055,.66),k),c:[.5,.45,.5,.55,.6]}}
  set('L',hL);set('R',hR);
  // 顔
  this.bl-=dt;if(this.bl<-.16)this.bl=1.6+Math.random()*3.8;const bk=this.bl<0?Math.sin(-this.bl/.16*Math.PI):0;const T_=(k,v)=>{this.mo[k]=(this.mo[k]||0)+((v)-(this.mo[k]||0))*Math.min(1,dt*(k==='open'?18:6))};const res=c.res;const joy=res&&(eat||st==='pay'||st==='leave')?(res.perfect?1:res.s>75?.6:res.s>58?.2:-.5):0;const m=c.mood;
  this.tk=Math.max(0,this.tk-dt);const talk=this.tk>0?Math.max(0,.35+.4*Math.sin(t*17)+.25*Math.sin(t*29)):0;const sav=eat&&!E.end&&res&&res.s>72&&E.k>.80?1:0;T_('smile',cl(joy>0?joy*.85:(c.who==='mitsuko'||c.who==='tadokoro')?.25:.06));T_('frown',cl(joy<0?.75:(st==='wait'||st==='ask')&&m<.45?(.45-m)*2:0));T_('wow',res&&res.perfect&&eat&&tm<3?.9:0);T_('open',talk*.8);T_('purse',slurp*.9);this.mo.blink=cl(Math.max(bk,sav*.95,st==='wait'&&0));r.eyes((eat?.25:0)+Math.sin(t*.7)*.02,cl(this.hy*.15+Math.sin(t*.43)*.05,-.3,.3));if(r.D.jaw)r.D.jaw.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),talk*.05));
  this.morph();r.apply()}
}
