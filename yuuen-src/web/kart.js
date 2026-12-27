// ゴーカート：自分の 車だけ 自分で 計算する。COMの 車は、いちばん 番号の 若い 人の 端末が 動かす
// 遊びの 核＝すべらせて 力を ためる。囲いに 近いほど 早く たまる（ぶつかると 消える）
import {T,cl,lerp,damp,ss} from './gfx.js';import {SIT} from './pose.js';import {Avatar} from './avatar.js';import {rnd,looks} from './crowd.js';import {$} from './ui.js';
const V3=T.Vector3,M4=T.Matrix4,TAU=Math.PI*2;const wr=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
const COL=['#d8402f','#2f8fd0','#e6b32c','#38a068','#e07fa6','#7a5fc0','#ee7a2c','#e9e4d8'];
const NM=['mio','riku','haru','sena','kana','yuzu','shiori','nagi'];
export const LAPS=3,VM=14.2;
export class Kart{
 constructor(A,o){this.A=A;this.o=o;this.N=o.X.length;this.ds=o.L/this.N;this.t0=-1e9;this.ph='free';const w=A.W;this.x=33;this.z=50;
  this.K=Array.from({length:8},(_,i)=>({i,ty:'',x:0,y:0,z:0,yaw:0,vh:0,v:0,vy:0,p:0,s:0,w:0,rl:0,pt:0,dr:0,ch:0,bo:0,lx:0,sp:0,h:[w.mk('kbod',{tint:COL[i]}),w.mk('kfix'),w.mk('krear'),w.mk('kfl'),w.mk('kfr')]}));for(const k of this.K)this.show(k,0);
  this.P=this.K.map(()=>new M4);this.free_()}
 show(k,on){for(const h of k.h)h.visible=!!on;k.on=on}
 // 道の 点 i から 左へ n の 所
 pt(i,n,q={}){const o=this.o,N=this.N,j=((Math.floor(i)%N)+N)%N,k=(j+1)%N,f=i-Math.floor(i);const tx=o.X[(j+2)%N]-o.X[(j+N-2)%N],tz=o.Z[(j+2)%N]-o.Z[(j+N-2)%N],l=Math.hypot(tx,tz);q.tx=tx/l;q.tz=tz/l;q.x=lerp(o.X[j],o.X[k],f)+q.tz*n;q.z=lerp(o.Z[j],o.Z[k],f)-q.tx*n;q.y=lerp(o.Y[j],o.Y[k],f);q.yaw=Math.atan2(q.tx,q.tz);return q}
 // 前の 番号の まわりだけ さがす（橋の 上と 下を まちがえない）
 loc(k){const o=this.o,N=this.N;let b=1e9,bi=0;const c=Math.floor(k.p);for(let d=-7;d<=9;d++){const i=((c+d)%N+N)%N,e=(o.X[i]-k.x)**2+(o.Z[i]-k.z)**2;if(e<b){b=e;bi=c+d}}const q=this.pt(bi,0,this._q||(this._q={}));const a=(k.x-q.x)*q.tx+(k.z-q.z)*q.tz;const p=bi+a/this.ds;k.n=(k.x-q.x)*q.tz-(k.z-q.z)*q.tx;k.p=p;k.tx=q.tx;k.tz=q.tz;return k}
 put(k,p,n){const q=this.pt(p,n);k.p=p;k.n=n;k.x=q.x;k.z=q.z;k.y=q.y;k.yaw=k.vh=q.yaw;k.v=k.vy=k.dr=k.ch=k.bo=k.lx=0;k.gr=1;k.tx=q.tx;k.tz=q.tz;k.fin=0}
 // 客が のんびり 走っている
 free_(){for(const k of this.K)if(k.ty==='com')this.rel(k);this.ph='free';this.R=null}
 rel(k){k.ty='';k.av?.free();k.av=null;this.show(k,0)}
 com(k,s){const r=rnd(s*31+k.i*7+3),n=NM[(k.i*3+s)%8];k.ty='com';k.av=new Avatar(this.A,n,{pal:looks(r,n)});k.av.mode='kart';k.av.seat=k.i;k.sk=.93+r()*.075;k.ln=(r()-.5)*1.5;k.wb=r()*9;this.show(k,1)}
 // だれが すわっているか
 seats(){const A=this.A,L=[];if(A.me?.av?.mode==='kart')L.push(['me',A.me.av,'']);for(const p of A.peers?.values()||[])if(p.av?.mode==='kart')L.push(['peer',p.av,p]);return L}
 free(s,used){for(let i=0;i<8;i++)if(!used(i)&&(this.K[i].ty===''||this.K[i].ty==='com'&&this.ph==='free'))return i}
 grid(k,g){this.put(k,-(4+g*2.5)/this.ds,g%2?1.35:-1.35);k.st=k.p}
 // すわった人の 車を ならべる
 sit(k,ty,av,p){if(k.ty==='com')this.rel(k);k.ty=ty;k.av=av;k.pr=p;k.g=k.i;this.grid(k,k.i);this.show(k,1)}
 start(t0){if(t0<=this.t0+1)return;this.t0=t0;this.ph='race';const S=this.seats();const n=S.length,sd=Math.floor(t0*7)%997;const m=Math.max(0,6-n);let g=0,c=0;for(let i=0;i<8;i++){const k=this.K[i];const h=S.find(s=>s[1].seat===i);if(h)continue;if(k.ty)this.rel(k);if(c<m){this.com(k,sd);this.grid(k,g++);c++}}for(const h of S.sort((a,b)=>a[1].seat-b[1].seat)){const k=this.K[h[1].seat];if(!k.ty)this.sit(k,h[0],h[1],h[2]);this.grid(k,g++)}for(const k of this.K){k.st=k.p;k.fin=0}this.last=0;this.pre=0;this.go=0}
 // この端末が COMを 動かすか
 own(){const A=this.A;if(!A.room?.on)return 1;const me=A.me.av.mode==='kart'?A.room.pid:'~';for(const p of A.peers.values())if(p.av?.mode==='kart'&&p.id<me)return 0;return me!=='~'}
 rank(){return this.K.filter(k=>k.ty).sort((a,b)=>(a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.p-a.p))}
 get time(){return this.t-this.t0}
 // ---- 走り。I＝{up,lx,br,dr}
 drive(k,I,dt){const o=this.o,W=o.W-.62;const n0=k.y;const mx=(k.vm||VM)*(k.bo>0?1.36:1);k.bo=Math.max(0,k.bo-dt);const f=I.up;
  if(f>0)k.v+=(k.v<mx?7.4*f*(1-Math.max(0,k.v/mx)**1.6)+(k.bo>0?13:0):0)*dt;else if(f<0)k.v+=(k.v>0?-15:-(3.6+k.v)*1.6)*dt;else k.v-=k.v*.55*dt;if(k.v>mx)k.v=damp(k.v,mx,1.5,dt);k.v-=k.pt*5.5*dt*0;
  k.lx=damp(k.lx,I.lx,I.lx*k.lx<0?14:9,dt);const vq=cl(Math.abs(k.v)/5)*Math.sign(k.v||1);
  if(k.gr&&I.dr&&!k.dr&&Math.abs(I.lx)>.25&&k.v>7){k.dr=-Math.sign(I.lx);k.ch=0;k.hop=.16;k.ev?.('skid')}
  if(k.dr&&(!I.dr||k.v<5.5)){if(k.ch>=1&&k.v>5.5){const l=k.ch>=2?2:1;k.bo=l>1?1.55:.8;k.ev?.('boost',l)}k.dr=0;k.ch=0}
  if(k.gr){let r;if(k.dr){r=k.dr*(1.42+(-I.lx*k.dr)*.88);k.v-=k.v*.045*dt}else r=-k.lx*2.35*(1-.30*cl(k.v/VM));k.yaw+=r*vq*dt}else k.yaw-=k.lx*.5*dt;
  k.vh+=wr(k.yaw-k.vh)*(1-Math.exp(-(k.dr?4.6:15)*dt));k.sl=damp(k.sl||0,k.dr*.34,9,dt);
  k.x+=Math.sin(k.vh)*k.v*dt;k.z+=Math.cos(k.vh)*k.v*dt;this.loc(k);
  // 囲い
  const a=Math.abs(k.n)-W;if(a>0){const s=Math.sign(k.n);k.x-=k.tz*a*s;k.z+=k.tx*a*s;k.n=W*s;const nv=(Math.sin(k.vh)*k.tz-Math.cos(k.vh)*k.tx)*s*k.v;if(nv>.05){const h=nv/Math.max(1,Math.abs(k.v));k.v*=1-cl(h*.62)*(nv>2?.75:.12);const ty=Math.atan2(k.tx,k.tz),d=wr(k.vh-ty),fw=Math.abs(d)<Math.PI/2;k.vh=fw?ty-s*.02:k.vh;if(fw)k.yaw+=wr(ty-k.yaw)*Math.min(1,.10+h*.35);if(nv>2.2){k.ev?.('bump',nv);k.dr=0;k.ch=0}else k.sc=.1}}
  k.sc=Math.max(0,(k.sc||0)-dt);
  // ためる：囲いとの すきまが 小さいほど 早い
  if(k.dr){const gap=W-Math.abs(k.n);k.nr=cl((1.25-gap)/1.0);const c0=k.ch;k.ch=Math.min(2,k.ch+dt*(.62+.95*k.nr)*(k.gr?1:0));if(c0<1&&k.ch>=1)k.ev?.('ch',1);if(c0<2&&k.ch>=2)k.ev?.('ch',2)}else k.nr=0;
  // 高さ
  const q=this.pt(k.p,0,this._r||(this._r={}));if(k.gr){const v=(q.y-n0)/dt;if(v<k.vy-6.5*dt*3&&k.vy>1.2&&k.v>9){k.gr=0;k.vy=Math.min(3.4,k.vy*1.1);k.air=0}else{k.y=q.y;k.vy=damp(k.vy,v,30,dt)}}
  if(!k.gr){k.vy-=13*dt;k.y+=k.vy*dt;k.air+=dt;if(k.y<=q.y){k.y=q.y;k.gr=1;k.ev?.('land',k.air);k.vy=0;k.sq=1}}
  // 加速の 帯
  for(const[b,o_]of o.B){const d=((k.p-b)%this.N+this.N)%this.N;if(d<11&&Math.abs(k.n-o_)<1.35&&k.gr&&k.bo<.7){k.bo=1.0;k.ev?.('boost',1)}}
  k.hop=Math.max(0,(k.hop||0)-dt);k.sq=damp(k.sq||0,0,9,dt)}
 // COMの 考え：少し 先の 点へ。人との 差で すこしだけ 速さを かえる
 think(k,hp,race){const o=this.o,v=k.v;let c=0;for(let j=6;j<30;j+=4)c+=o.K[((Math.floor(k.p)+j)%this.N+this.N)%this.N];c/=6;const n=cl(k.ln+Math.sin(this.t*.35+k.wb)*.5+cl(c*16,-1.7,1.7),-2.1,2.1);const q=this.pt(k.p+(3.2+v*.42)/this.ds,n,this._u||(this._u={}));const d=wr(Math.atan2(q.x-k.x,q.z-k.z)-k.vh);const sh=Math.abs(c);let vm=VM*k.sk*(race?1:.68);if(race&&hp!==undefined){const g=(hp-k.p)*this.ds;vm*=1+cl(g/70,-.10,.10)}k.vm=vm;const lim=race?Math.max(8.2,19.5-sh*68):7.5;return{up:v>lim?-.35:1,lx:cl(-d*3.2,-1,1),dr:0}}
 // 車どうし
 hit(a,b){const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz);if(d>1.42||d<.01||Math.abs(a.y-b.y)>1)return;const k=(1.42-d)/d;return[dx*k,dz*k,d]}
 tick(t,dt){this.t=t;const A=this.A;if(!A.me)return;const cam=A.G.cam.position,near=Math.hypot(cam.x-68,cam.z-60)<115;const S=this.seats(),e=this.time,race=this.ph==='race';
  for(const h of S){const k=this.K[h[1].seat];if(k&&(k.ty!==h[0]||k.av!==h[1]))if(!(race&&e>0&&h[0]==='me'))this.sit(k,...h)}for(const k of this.K)if((k.ty==='me'||k.ty==='peer')&&!S.some(h=>h[1]===k.av&&h[1].seat===k.i)){k.ty='';k.av=null;this.show(k,0)}
  if(race&&(!S.length||e>200))this.free_();
  if(this.ph==='free'){for(const i of[7,6,5,4]){const k=this.K[i];if(!k.ty&&near&&!S.length&&(A.G.q.com||0)>9){this.com(k,3);this.put(k,(i*157)%this.N,k.ln);k.v=6}else if(k.ty==='com'&&(!near||S.length))this.rel(k)}}
  const run=race&&e>=0,own=this.ph==='free'||this.own();let hp;for(const k of this.K)if(k.ty==='me'||k.ty==='peer')hp=Math.max(hp??-1e9,k.p);
  const st=Math.min(4,Math.max(1,Math.ceil(dt*60))),h=dt/st;
  for(const k of this.K){if(!k.ty)continue;const p0=k.p;
   if(k.ty==='com'){if(own){if(run||!race)for(let i=0;i<st;i++)this.drive(k,this.think(k,hp,race),h)}else this.net(k,this.cq?.[k.i],dt)}
   else if(k.ty==='me'){if(run&&this.I)for(let i=0;i<st;i++)this.drive(k,this.I,h)}
   else this.net(k,k.pr?.b?.[k.pr.b.length-1]?.q,dt);
   if(run&&!k.fin&&k.p>=LAPS*this.N)k.fin=e-(k.p-LAPS*this.N)*this.ds/Math.max(4,k.v)}
  // ぶつかり合い（自分の 端末で 動かす 車だけ よける）
  for(const a of this.K)if(a.ty&&(a.ty==='me'||a.ty==='com'&&own))for(const b of this.K)if(b!==a&&b.ty){const r=this.hit(a,b);if(!r)continue;const mv=b.ty==='peer'||b.ty==='com'&&!own?1:.5;a.x+=r[0]*mv;a.z+=r[1]*mv;const f=(b.v-a.v)*.25;a.v+=cl(f,-1.5,1.5)*Math.min(1,dt*20);if((a.ty==='me'||b.ty==='me')&&!(this.hc>0)){this.hc=.5;const m=a.ty==='me'?a:b;m.ev?.('kiss',Math.abs(a.v-b.v))}this.loc(a)}
  this.hc=(this.hc||0)-dt;
  for(const k of this.K)if(k.ty)this.draw(k,dt);
  for(const k of this.K)if(k.ty==='com'&&k.av){const a=k.av;a.pos.set(k.x,k.y,k.z);a.wind=k.v*.03;a.ex=race?k.bo>0?'joy':'go':'smile';a.tick(dt,A.G.cam)}}
 // よその 端末の 車：とどいた 場所へ なめらかに
 net(k,q,dt){if(!Array.isArray(q)||q.length<6||!q.slice(0,6).every(Number.isFinite))return;const[p,n,yaw,v,lx,dr]=q;if(Math.abs(p)>1e5)return;if(q!==k.lq){k.lq=q;k.la=0}k.la=Math.min(.5,(k.la||0)+dt);const T_=this.pt(p+v*k.la/this.ds,cl(n,-3,3));const f=Math.hypot(T_.x-k.x,T_.z-k.z)>6?1:1-Math.exp(-11*dt);k.x+=(T_.x-k.x)*f;k.z+=(T_.z-k.z)*f;k.y+=(T_.y-k.y)*f;k.yaw+=wr(yaw-k.yaw)*f;k.vh=k.yaw;k.v=v;k.lx=lx;k.sl=damp(k.sl||0,cl(dr,-1,1)*.34,9,dt);k.dr=dr;k.p=p+v*k.la/this.ds;k.n=n;k.gr=1}
 pack(k){const r=v=>Math.round(v*100)/100;return[r(k.p),r(k.n),r(k.yaw),r(k.v),r(k.lx),k.dr]}
 // みんなに 送る：自分の 車と、動かしている COM
 state(){const A=this.A,k=this.K[A.me.av.seat];if(A.me.av.mode!=='kart'||!k||k.ty!=='me')return;const o=this.pack(k);if(this.ph==='race'&&this.own())o.push(this.K.filter(q=>q.ty==='com').map(q=>[q.i,...this.pack(q)]));return o}
 draw(k,dt){const W=this.A.W,a=this.pt(k.p+1.6,0),b=this.pt(k.p-1.6,0);const pt=k.gr===0?damp(k.pt,-k.vy*.05,6,dt):-Math.atan2(a.y-b.y,3.2*this.ds);k.pt=damp(k.pt,pt,14,dt);k.rl=damp(k.rl,k.lx*cl(k.v/10)*.055+(k.sl||0)*-.12,9,dt);k.w+=k.v*dt/.165;const t=this.t,vb=cl(k.v/12)*.004+.0012;
  const m=new M4().makeRotationFromEuler(new T.Euler(k.pt,k.yaw+(k.sl||0),k.rl*-1,'YXZ'));m.setPosition(k.x,k.y+.03+Math.sin(t*63+k.i)*vb+Math.sin((k.hop||0)/.16*Math.PI)*.10-(k.sq||0)*.05,k.z);k.m=m;if(this.A.h>17.6&&k.on!==false&&k.ty){const y_=k.yaw+(k.sl||0),me=k.ty==='me';this.A.lamps.add(k.x+Math.sin(y_)*(me?5.2:3.4),k.y+.9,k.z+Math.cos(y_)*(me?5.2:3.4),me?11:6,[1,.93,.78],me?26:9)}W.set(k.h[0],m);W.set(k.h[1],m);const ax=(x,y,z,s)=>{const q=new M4().makeRotationFromEuler(new T.Euler(k.w,s,0,'YXZ'));q.setPosition(x,y,z);return q.premultiply(m)};W.set(k.h[2],ax(0,.165,-.62,0));const s=-k.lx*.42;W.set(k.h[3],ax(.60,.145,.66,s));W.set(k.h[4],ax(-.60,.145,.66,s))}
 seatOf(i,av){const k=this.K[i];if(!k?.m)return null;const P=SIT(av.p.t,.20);const q=k.lx*.55,c=Math.cos(q)*.135,s=Math.sin(q)*.10;P.HL=[c,.655-s,.375-s*.3];P.HR=[-c,.655+s,.375+s*.3];P.eL=[.8,-.5,-.3];P.eR=[-.8,-.5,-.3];P.g=[.9,.9];P.FL=[.11,.19,.60];P.FR=[-.11,.19,.60];P.kL=[.35,1,.2];P.kR=[-.35,1,.2];P.hd=[0,-k.lx*.18,k.lx*.05];P.sk=-1.15;return{m:k.m.clone().multiply(new M4().makeTranslation(0,.02,-.235)),P,pos:new V3(k.x,k.y,k.z),G:[-k.lx*cl(k.v/12)*1.0+(k.sl||0)*-1.2,1]}}
}
// ---- 自分が 乗っている間：操作・カメラ・表示
export class KartRide{
 constructor(A,g){this.A=A;this.g=g;const d=document.createElement('div');d.id='kt';d.innerHTML='<div id="kr"></div><div id="kl"></div><div id="kd"><i></i></div><canvas id="km" width="240" height="240"></canvas>';document.body.append(d);this.e=d}
 get K(){return this.A.R.kart}get k(){return this.K.K[this.A.me.av.seat]}
 begin(){this.q=0;this.w=0;this.end=0;this.lap=-1;this.lt=0;this.bl=0;this.map=null;this.cd=9;this.cv=null;this.top=0;this.tr=0}
 hide(){this.e.classList.remove('on')}
 // だれかが「はじめる」
 fire(t0){this.K.start(t0)}
 ev(k,n,x){const A=this.A,p={at:null};if(n==='skid'){A.au.play('skid',{v:.55});A.in.rumble(.2,.4,90)}else if(n==='boost'){A.au.play('boost',{v:x>1?1:.75,r:x>1?1:1.12});A.in.rumble(.7,.7,x>1?380:200);A.me.av.face(x>1?'star':'joy',1.2);this.fk=x>1?1:.6;if(x>1)A.ui.cap('すれすれ！','',700)}else if(n==='ch'){A.au.play('cnt',{v:.7,r:x>1?1.5:1.12});A.in.rumble(.1,.4,60)}else if(n==='bump'){A.au.play('bump',{v:cl(x/8,.35,1)});A.in.rumble(1,.6,200);this.sh=cl(x/9,.2,1);A.me.av.face('wow',.7)}else if(n==='kiss'){A.au.play('bump',{v:cl(.3+x/12),r:1.3});A.in.rumble(.5,.3,90);this.sh=.3}else if(n==='land'){A.au.play('fall',{v:cl(x)});A.in.rumble(.8,.2,130);this.sh=.35}}
 tick(dt,J){const A=this.A,ui=A.ui,K=this.K,k=this.k,av=A.me.av,g=this.g;if(!k||k.ty!=='me'){K.I=null;return}k.ev=(n,x)=>this.ev(k,n,x);const e=K.time,race=K.ph==='race';this.sh=damp(this.sh||0,0,6,dt);this.fk=damp(this.fk||0,0,2.2,dt);
  if(!race){this.hide();K.I=null;ui.prompt([['use',A.peers.size?'みんなで はじめる':'はじめる'],['back','おりる','s']]);if(J.d.use){const t0=g.t+4;this.fire(t0);A.room?.ev?.('kg',t0)}else if(J.d.back||J.d.menu)this.quit();return}
  this.e.classList.add('on');
  // 秒読み：はなした瞬間に 踏むと 飛び出せる
  if(e<0){const n=Math.ceil(-e);if(n<this.cd&&n<=3){this.cd=n;ui.cap(''+n,'',800);A.au.play('cnt',{r:1})}if(J.my>.3)this.pr=(this.pr||0)+dt;else this.pr=0;ui.prompt([['',"0の すこし前から ふむと 飛び出せる",'s']])}else if(this.cd!==0){this.cd=0;ui.cap('スタート！','',900,'r');A.au.play('go');g.say(av,'go');if(this.pr>.02&&this.pr<.55){k.bo=1.3;k.v=5;this.ev(k,'boost',2);ui.cap('飛び出し！','',900)}else if(this.pr>1.4){k.v=0;k.bo=0;A.au.play('miss',{v:.6});ui.cap('空回り','早く ふみすぎた',900)}}
  K.I=this.end||A.kbot?{up:this.end?.55:K.think({...k,sk:1,ln:0,wb:0},undefined,1).up,lx:K.think({...k,sk:1,ln:0,wb:0},undefined,1).lx,dr:0}:{up:J.my>.15?1:J.my<-.35?-1:J.h.fire?1:0,lx:cl(J.mx*1.15,-1,1),dr:J.h.jump||J.h.run};
  // 逆走・周回
  const N=K.N,lp=Math.floor(k.p/N);if(lp>this.lap&&e>0){const T_=e-this.lt;if(lp>0){this.bl=this.bl?Math.min(this.bl,T_):T_;if(lp<LAPS){A.au.play(lp===LAPS-1?'bell':'good');ui.cap(lp===LAPS-1?'さいごの 1周':`${lp+1}周目`,T_.toFixed(2)+'秒',1500)}}this.lap=lp;this.lt=e}
  const dot=Math.sin(k.yaw)*k.tx+Math.cos(k.yaw)*k.tz;this.wt=dot<-.3&&k.v>1?(this.wt||0)+dt:0;if(this.wt>1){this.wt=-1.5;ui.cap('逆向き','',900,'r');A.au.play('warn')}
  av.ex=k.bo>0?'joy':k.dr?'go':k.v>12?'star':'smile';av.wind=k.v*.03;
  if(k.fin&&!this.end){this.end=.01;const r=K.rank().indexOf(k)+1;this.rk=r;A.au.play(r===1?'win':'top');ui.cap(r===1?'1着！':r+'着',k.fin.toFixed(2)+'秒',2600);g.say(av,r<=2?'win':'lose');av.face(r<=2?'star':'cry',3);A.in.rumble(.6,.6,300)}
  if(this.end){this.end+=dt;if(this.end>3.4&&!this.sw){this.sw=1;this.result()}}else ui.prompt(e>0&&e<11?[['jump','曲がりながら 長おしで すべる'],['','囲いに 近いほど 力が 早く たまる','s']]:null);
  if(J.d.menu)this.quit();this.hud(e)}
 hud(e){const K=this.K,k=this.k,R=K.rank(),r=R.indexOf(k)+1;const h=`<b>${r}</b><i>/${R.length}</i>`;if(this.h1!==h){this.h1=h;$('#kr').innerHTML=h}const l=`${Math.max(1,Math.min(LAPS,this.lap+1))}/${LAPS}周　${Math.max(0,k.fin||e).toFixed(1)}`;if(this.h2!==l){this.h2=l;$('#kl').textContent=l}const d=$('#kd');d.className=k.dr?k.ch>=2?'on c2':k.ch>=1?'on c1':'on':'';d.firstChild.style.width=(k.ch>=1?(k.ch-1):k.ch)*100+'%';
  const c=$('#km').getContext('2d');if(!this.mp){this.mp=document.createElement('canvas');this.mp.width=this.mp.height=240;const m=this.mp.getContext('2d'),o=K.o;this.f=(x,z)=>[(x-38)*3.6+12,(z-26)*3.3+10];m.lineJoin='round';const P=(a,b)=>{m.beginPath();for(let i=a;i<=b;i+=3){const q=this.f(o.X[i%K.N],o.Z[i%K.N]);i===a?m.moveTo(...q):m.lineTo(...q)}};P(0,K.N);m.lineWidth=17;m.strokeStyle='#0b1420';m.stroke();m.lineWidth=11;m.strokeStyle='#fff';m.stroke();const u=o.Y.map((y,i)=>y>2?i:-1).filter(i=>i>=0);P(u[0]-9,u[u.length-1]+9);m.lineWidth=17;m.strokeStyle='#0b1420';m.stroke();P(u[0]-12,u[u.length-1]+12);m.lineWidth=11;m.strokeStyle='#fff';m.stroke()}
  c.clearRect(0,0,240,240);c.drawImage(this.mp,0,0);for(const q of[...R].reverse()){const[a,b]=this.f(q.x,q.z),s=q===k?11:7;c.beginPath();c.arc(a,b,s,0,7);c.fillStyle=COL[q.i];c.fill();c.lineWidth=q===k?4:2.5;c.strokeStyle='#0b1420';c.stroke()}}
 // カメラ：車の 向きに おくれて ついていく
 cam(dt){const A=this.A,av=A.me.av,k=this.k;if(av.mode!=='kart'||!k?.m)return 0;const c=A.G.cam,I=A.in.I,race=this.K.ph==='race';const mo=race?1:0;if(this.cy_===undefined||!this.cv){this.cv=1;this.cy_=k.yaw+(race?0:2.5);A.G.re=1;this.hy=k.y}const w=race?k.vh+(k.dr*.16):this.g.t*.12+k.yaw+2.5;this.cy_+=wr(w-this.cy_)*(1-Math.exp(-(race?6.5:3)*dt));this.lk_=damp(this.lk_||0,I.lx?cl((this.lk_||0)-I.lx*3,-2.6,2.6):0,I.lx?20:2,dt);const y=this.cy_+this.lk_,v=cl(k.v/19);this.hy=damp(this.hy,k.y,12,dt);const as=innerWidth/innerHeight,D=(race?3.35-.45*v:3.9)+(as<1?1.2:0)-this.fk*.0,H=race?1.42:1.5;const s=(A.set.shake??1),t=this.K.t;const jx=(Math.sin(t*71)*this.sh*.07+Math.sin(t*83)*v*.004)*s,jy=(Math.cos(t*67)*this.sh*.06+Math.sin(t*97)*v*.004)*s;c.position.set(k.x-Math.sin(y)*D+jx,this.hy+H+jy,k.z-Math.cos(y)*D);c.up.set(0,1,0);c.lookAt(k.x+Math.sin(y)*3.2,this.hy+.72,k.z+Math.cos(y)*3.2);c.rotateZ(k.lx*v*-.018);c.fov=damp(c.fov,(as<1?74:62)+(v*10+this.fk*16)*(A.set.fov??1),7,dt);av.p.u.uNear.value=0;av.p.fp=0;return 1}
 quit(){this.hide();this.K.I=null;this.g.off()}
 result(){const A=this.A,K=this.K,k=this.k,r=this.rk,co=[0,14,10,8,6,5,4,4,4][r]||4;const nw=A.sv.best('kart',Math.round(k.fin*100)/100,1);A.sv.best('lap',Math.round(this.bl*100)/100,1);A.sv.get(co);A.sv.n('kart');if(r===1)A.sv.n('kart1');this.g.stamp('kart','ゴーカート');const nm=q=>q.ty==='me'?'あなた':q.ty==='peer'?q.pr.name:A.CAST[q.av.key].n;const esc=s=>String(s).replace(/[<>&"]/g,'');const L=K.rank().map((q,i)=>`<li class="${q===k?'me':''}"><b>${i+1}</b><u style="background:${COL[q.i]}"></u><span>${esc(nm(q))}</span><em>${q.fin?q.fin.toFixed(2):'—'}</em></li>`).join('');this.hide();K.I=null;A.au.play(nw?'record':'result');const go=again=>{A.ui.clear();this.sw=0;if(again){K.free_();this.begin();this.g.rd={mode:'kart',t:0}}else this.quit()};A.ui.open(`<div class="pn" style="width:34rem"><h2>${r===1?'一番乗り':r+'着'}<small>${nw?'最高記録！':'最高 '+A.sv.d.rec.kart+'秒'}</small></h2><ol class="kl">${L}</ol><p>いちばん 速い周 ${this.bl.toFixed(2)}秒　＋${co}枚</p><div class="ft"><button class="b" data-a="q">おりる</button><button class="b m" data-a="a" data-f>もう一度</button></div></div>`,{q:()=>go(0),a:()=>go(1)})}
}
