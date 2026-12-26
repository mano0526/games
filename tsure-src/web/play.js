// 1回の 登り：計算・人・鎖・カメラ・できごと → 絵と音
import {T} from './gfx.js';import {Sim,K,HZ,B} from './sim.js';import {Com,progress} from './com.js';import {ChainV} from './chainv.js';import {Char,loadChar,CH} from './char.js';import {Anim} from './anim.js';import {gunz} from './gfx.js';import {Fx} from './fx.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const BW={haru:1,sou:1.03,yuzu:.96,gen:1.24,ritsu:.97,nana:.95};
export class Play{
 // who:[{ch:キャラの番号, ctl:'kb'|'pad0'..|'com'|'net', lv}]
 constructor(g,W,o){this.g=g;this.W=W;this.o=o;this.who=o.who;this.n=o.who.length;this.s=new Sim(W,{n:this.n,chain:o.chain!==0&&this.n>1,solo:this.n===1||o.chain===0?1:0,len:o.len||K.len});this.com=[];this.acc=0;this.pre=null;this.yaw=0;this.pit=-.12;this.dist=5.0;this.cd=5;this.cp=V();this.tg=V();this.free=0;this.t=0;this.ev=[];this.shk=0;this.me=o.me??0;this.lt=V();this.slow=0;this.hs=0;this.start()}
 async load(){const D=await Promise.all(this.who.map(w=>loadChar(this.g.base,CH[w.ch].k,gunz)));this.C=D.map((d,i)=>new Char(this.g,d,CH[this.who[i].ch].k));this.A=this.C.map((c,i)=>new Anim(c,i,{bw:BW[c.k],hs:c.k==='gen'}));this.fx=this.g.fx??=new Fx(this.g);this.cv=new ChainV(this.g,Math.max(1,this.n-1))}
 start(){const s=this.s;s.spawn(0);const p=progress(s,this.W.L.route);this.who.forEach((w,i)=>{if(w.ctl==='com'){const c=new Com(s,i,w.lv??1,this.o.seed||7);c.prog=p;this.com[i]=c}});const q=s.P[this.me];this.yaw=Math.atan2(-q.x,-q.z)-1.0;this.cutc=1}
 free_(){this.C?.forEach(c=>c.free())}
 // 入力を あつめる
 inputs(inp){const s=this.s;return s.P.map((p,i)=>{const w=this.who[i];if(this.test?.[i])return this.test[i](p);if(w.ctl==='com')return this.com[i].think(0);if(w.ctl==='net')return this.net?.[i]||NO;if(w.ctl==='none')return NO;if(!inp||this.lockin)return NO;if(w.ctl==='kb')return inp.kb(this.yaw);if(w.ctl==='touch')return inp.touch.get(this.yaw);if(w.ctl.startsWith('pad')){const g=inp.pads[+w.ctl.slice(3)];return g?inp.pad(g,this.yaw):NO}if(w.ctl==='any'){const k=inp.kb(this.yaw);const L=[k,...inp.pads.filter((g,i)=>!this.claim?.includes(i)).map(g=>inp.pad(g,this.yaw))];if(inp.touch)L.push(inp.touch.get(this.yaw));let m=k,b=0;for(const q of L){if(Math.hypot(q.x,q.z)>Math.hypot(m.x,m.z))m=q;b|=q.b&~B.run}return {x:m.x,z:m.z,b:b|(m.b&B.run)}}return NO})}
 step1(I){const s=this.s;this.pre={P:s.P.map(p=>({x:p.x,y:p.y,z:p.z,lx:p.lx,ly:p.ly,lz:p.lz})),C:s.C.map(c=>c.x.slice()),m:s.ms.map(m=>[m.x,m.y,m.z])};s.step(I);if(s.ev.length){this.ev.push(...s.ev);s.ev=[]}}
 // 実時間 dt。画面の1こま
 tick(dt,inp,ui){dt=Math.min(dt,.1);this.t+=dt;if(this.pause)dt=0;if(this.hs>0){this.hs-=dt;dt*=.12}this.acc+=dt*HZ;let n=0;while(this.acc>=1&&n++<7){this.acc--;const I=this.inputs(inp);this.sent?.(I);this.step1(I)}if(this.acc>=1)this.acc=0;this.view(dt,inp,Math.min(1,this.acc))}
 view(dt,inp,al=1){const {s,g,pre}=this;const E=this.ev;this.ev=[];for(const e of E)this.on(e);
  const L=(a,b)=>a+(b-a)*al;const pos=s.P.map((p,i)=>{const q=pre?.P[i];if(!q||Math.abs(q.y-p.y)>2||Math.hypot(q.x-p.x,q.z-p.z)>2)return [p.x,p.y+(p.sy_||0),p.z];return [L(q.x,p.x),L(q.y+(q.sy_||0),p.y+(p.sy_||0)),L(q.z,p.z)]});this.pos=pos;
  if(pre){g.movers(s.ms.map((m,j)=>{const q=pre.m[j];return Math.abs(q[1]-m.y)>1?m:{x:L(q[0],m.x),y:L(q[1],m.y),z:L(q[2],m.z),q:m.q}}))}else g.movers(s.ms);
  const wind=this.wd??=V();wind.set(1.2,0,.6);s.P.forEach((p,i)=>{const w=p.wnd?_a.set(p.wax||0,p.way||0,p.waz||0).multiplyScalar(1.4):wind;const a=this.A[i],q=s.P[i===0?1:i-1];const lk=this.n>1&&a.cur!=='d'&&(this.t*.23+i*.4)%1<.34&&q?this.A[i===0?1:i-1].Pw[a.ix.head]:null;a.step(s,p,Math.max(dt,1e-4),...pos[i],{wind:w,look:lk})});
  const C0=s.C;if(C0.length){const sv=C0.map(c=>c.x);if(pre&&pre.C.length===C0.length)C0.forEach((c,k)=>{const o=pre.C[k];if(Math.hypot(o[0]-c.x[0],o[1]-c.x[1],o[2]-c.x[2])<2){const x=new Float64Array(c.x.length);for(let i=0;i<x.length;i++)x[i]=L(o[i],c.x[i]);c.x=x}});this.cv.update(s,(i,k)=>{const c=s.C[k?i:i-1],a=k?0:(K.cn-1);const o=this.A[i].ring(c.x[a*3]-pos[i][0],c.x[a*3+2]-pos[i][2],_a);return [o.x,o.y,o.z]});C0.forEach((c,k)=>c.x=sv[k])}
  this.g.things(s,dt);this.feet(dt);this.cam(dt,inp);this.fx.step(dt,this.g.cam,this.tg)}
 // 足音・走りの 粉・鎖の 音
 feet(dt){this.s.P.forEach((p,i)=>{const a=this.A[i],h=Math.floor(a.ph*2);if(p.gr&&p.sp>1&&h!==a.h0){a.h0=h;this.hook?.({k:'foot',i,mat:p.mat,x:p.x,y:p.y,z:p.z,v:p.sp},i===this.me);if(p.sp>3.8)this.fx.dust(p.x-p.vx*.03,p.y,p.z-p.vz*.03,2,.45,p.mat)}})}
 // ---- カメラ：肩ごし より 少し 遠く。止まって いると 手で、登っていると 自分で まわる
 cam(dt,inp){const {s,g}=this,cam=g.cam;if(this.camO){this.camO(dt);this.C.forEach(c=>c.u.uGh.value=1);if(this.cutc){g.cut=1;this.cutc=0}g.light(this.camy=cam.position.y);this.cen=this.tg;return}const mine=this.shared||[this.me];let x=0,y=0,z=0,sx=0;for(const i of mine){const p=this.pos[i];x+=p[0];y+=p[1];z+=p[2]}x/=mine.length;y/=mine.length;z/=mine.length;for(const i of mine){const p=this.pos[i];sx=Math.max(sx,Math.hypot(p[0]-x,(p[1]-y)*1.3,p[2]-z))}
  // 一緒の 仲間も なるべく 入れる
  if(!this.shared&&s.C.length){let ax=0,ay=0,az=0,c=0;s.P.forEach((p,i)=>{if(i===this.me)return;const q=this.pos[i],d=Math.hypot(q[0]-x,q[1]-y,q[2]-z);if(d<7&&Math.abs(i-this.me)===1){ax+=q[0]-x;ay+=q[1]-y;az+=q[2]-z;c++}});if(c){x+=ax/c*.22;y+=ay/c*.22;z+=az/c*.22}}
  let lx=0,ly=0;if(inp&&!this.lockin){lx=-inp.mx*.0026*(this.sens||1);ly=-inp.my*.0022*(this.sens||1);for(const p of inp.pads){const [a,b]=inp.padLook(p);lx-=a*Math.abs(a)*3.0*dt*(this.sens||1);ly-=b*Math.abs(b)*2.1*dt*(this.sens||1)}if(inp.touch){lx-=inp.touch.dx*.0050;ly-=inp.touch.dy*.0042;inp.touch.dx=inp.touch.dy=0}if(inp.wh)this.dist=cl(this.dist+inp.wh*.5,3.0,9)}if(this.inv)ly=-ly;this.yaw+=lx;this.pit=cl(this.pit+ly,-1.25,.95);this.free=(lx||ly)?1.6:Math.max(0,this.free-dt);
  const p=s.P[mine[0]];// 自分で まわる：柱の 外から、進む方を ななめに
  if(this.free<=0&&this.auto!==0){const r=Math.hypot(x,z)||1;const sp=Math.hypot(p.vx,p.vz);if(sp>1.4||this.shared){const tx=z/r,tz=-x/r;const s_=(p.vx*tx+p.vz*tz)>-1.0?1:(this.shared?1:-1);const fx=tx*s_*.86-x/r*.52,fz=tz*s_*.86-z/r*.52;let d=Math.atan2(fx,fz)-this.yaw;d-=Math.round(d/6.28318)*6.28318;this.yaw+=d*(1-Math.exp(-dt*(this.shared?.9:.75)));this.pit+=(-.16-this.pit)*(1-Math.exp(-dt*.5))}}
  const fall=!p.gr&&p.st==='air'&&p.vy<-9?1:0;const k=1-Math.exp(-dt*(fall?16:11)),kv=1-Math.exp(-dt*(fall?22:p.gr?8:5));if(this.cutc){this.tg.set(x,y+1.25,z)}this.tg.x+=(x-this.tg.x)*k;this.tg.z+=(z-this.tg.z)*k;this.tg.y+=(y+1.25-this.tg.y)*kv;
  const D=this.shared?cl(this.dist+sx*1.25,5,14):this.dist;const cp=Math.cos(this.pit),fx=Math.sin(this.yaw)*cp,fy=Math.sin(this.pit),fz=Math.cos(this.yaw)*cp;const T0=this.tg;const rx=-Math.cos(this.yaw),rz=Math.sin(this.yaw);const ox=T0.x+rx*.25,oz=T0.z+rz*.25,oy=T0.y;
  let want=D;for(const [a,b] of[[0,0],[.22,.12],[-.22,.12],[0,-.2]]){const t=s.ray(ox,oy,oz,ox-fx*(D+.3)+rx*a,oy-fy*(D+.3)+b,oz-fz*(D+.3)+rz*a);if(t<=1)want=Math.min(want,Math.max(.75,t*(D+.3)-.28))}
  if(this.cutc)this.cd=want;this.cd+=(want-this.cd)*(want<this.cd?1-Math.exp(-dt*26):1-Math.exp(-dt*3.2));cam.position.set(ox-fx*this.cd,oy-fy*this.cd,oz-fz*this.cd);
  this.shk*=Math.exp(-dt*7);const q=this.shk*(this.qk??1);const t=this.t;cam.up.set(0,1,0);cam.lookAt(cam.position.x+fx+S(t*61)*q*.03,cam.position.y+fy+S(t*53+1)*q*.03,cam.position.z+fz+S(t*47+2)*q*.03);const sp=cl((-p.vy-8)/14);this.fv=(this.fv||54)+((54+sp*14+(this.fov||0))-(this.fv||54))*(1-Math.exp(-dt*5));cam.fov=g.cam.aspect<1?this.fv+14:this.fv;if(this.cutc){g.cut=1;this.cutc=0}
  this.C.forEach((c,i)=>{const d=cam.position.distanceTo(_a.set(this.pos[i][0],this.pos[i][1]+1.1,this.pos[i][2]));c.u.uGh.value=cl((d-.55)/.75,.0,1)});g.light(this.camy=cam.position.y);this.cen=T0}
 // ---- できごと
 on(e){if(this.fx){if(e.k==='crumb')this.fx.dust(e.x,e.y,e.z,14,1.3,2);if(e.k==='gate'||e.k==='thud')this.fx.dust(e.x,e.y,e.z,10,1.4,2);if(e.k==='plate'&&e.on)this.fx.ring(e.x,e.y+.12,e.z,.9,[2.4,1.7,.8])}const a=this.A?.[e.i],me=e.i===this.me||this.shared?.includes(e.i);this.hook?.(e,me);if(!a)return;
  const F=this.fx;if(e.k==='land'){a.land(Math.min(e.f,5));if(e.v>2.5)F.dust(e.x,e.y,e.z,Math.min(14,4+e.f*2.2|0),Math.min(2,.5+e.f*.22),e.mat);if(e.f>4)F.ring(e.x,e.y+.1,e.z,1.6);if(me&&e.f>2.2)this.shk=Math.min(1.6,.25+e.f*.16);if(me&&e.f>6.5)this.hs=.09}
  else if(e.k==='jump'){a.v.sqv-=1.5;F.dust(e.x,e.y,e.z,4,.55,e.mat)}
  else if(e.k==='yank'){a.face('o',.7);if(me)this.shk=Math.max(this.shk,.5)}
  else if(e.k==='dangle')a.face('y',.9);else if(e.k==='fell')a.face('d',1.4);else if(e.k==='haul'||e.k==='mant')a.face('g',.6);
  else if(e.k==='item'){F.star(e.x,e.y,e.z,14);F.ring(e.x,e.y,e.z,1,[3,2.2,.9]);a.face('w',1.4);a.joy=.9}else if(e.k==='call'){a.wv=1.1;a.face('s',1.1)}else if(e.k==='top')this.A.forEach(b=>{b.joy=6;b.face('w',8)});else if(e.k==='gate'&&e.on)this.A.forEach(b=>b.face('s',1.2));else if(e.k==='carried')this.cutc=1}
 draw(dt){this.g.draw(dt,this.cen)}
}
const NO={x:0,z:0,b:0},_a=V(),S=Math.sin;
