// 動き：計算の 結果（sim の 1人）から 骨の 姿を 作る。足は 床に、手は 鎖・ふち・輪に 合わせる
import {T} from './gfx.js';import {K} from './sim.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},TAU=Math.PI*2,S=Math.sin,C=Math.cos;
const PAR={hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck',shL:'chest',uaL:'shL',laL:'uaL',haL:'laL',fgL:'haL',fhL:'fgL',thL:'haL',shR:'chest',uaR:'shR',laR:'uaR',haR:'laR',fgR:'haR',fhR:'fgR',thR:'haR',ulL:'hips',llL:'ulL',ftL:'llL',toL:'ftL',ulR:'hips',llR:'ulR',ftR:'llR',toR:'ftR',h1:'head',h2:'h1',h3:'h2',g1:'head',g2:'g1',g3:'g2',s1:'chest',s2:'s1',s3:'s2'};
const _m=new T.Matrix4(),_a=V(),_b=V(),_c=V(),_q=new T.Quaternion(),_e=new T.Euler();
const basis=(d,h,m)=>{const x=_a.copy(d).normalize(),z=_b.crossVectors(x,h);if(z.lengthSq()<1e-8)z.set(x.z,x.x,x.y).cross(x);z.normalize();const y=_c.crossVectors(z,x);return m.makeBasis(x,y,z)};
const M1=new T.Matrix4(),M2=new T.Matrix4();const aim=(d0,h0,d1,h1,q)=>{basis(d0,h0,M1);basis(d1,h1,M2);return q.setFromRotationMatrix(M2.multiply(M1.transpose()))};
export class Anim{
 constructor(ch,i,o={}){this.c=ch;this.i=i;this.o=o;const J=this.J=ch.J.map(j=>V(...j));this.ix=ch.ix;const I=this.ix;this.P=ch.B.map(n=>PAR[n]?I[PAR[n]]:-1);this.L=ch.B.map((n,k)=>this.P[k]<0?J[k].clone():J[k].clone().sub(J[this.P[k]]));this.Ql=ch.B.map(()=>new T.Quaternion());this.Qw=ch.B.map(()=>new T.Quaternion());this.Pw=ch.B.map(()=>V());
  this.ph=0;this.v={cr:0,lean:0,roll:0,run:0,air:0,grd:1,tw:0,hy:0,br:0,look:0,lookp:0,sq:0,sqv:0};this.yaw=null;this.t=Math.random()*9;this.bl=2+Math.random()*3;this.root=V();this.px=null;this.hand=[V(),V()];this.hk=[0,0];this.foot=[V(),V()];this.fk=[0,0];this.arm=J[I.laL].distanceTo(J[I.uaL]);this.far=J[I.haL].distanceTo(J[I.laL]);this.leg=J[I.llL].distanceTo(J[I.ulL]);this.shn=J[I.ftL].distanceTo(J[I.llL]);this.ankH=J[I.ftL].y;
  // ゆれる 物（髪・えり巻き・はち巻き）
  this.sw=[];for(const k of'hgs'){const a=[1,2,3].map(n=>I[k+n]);if(J[a[1]].distanceTo(J[a[0]])<.02)continue;const l=a.map((b,n)=>n<2?J[a[n+1]].distanceTo(J[b]):J[a[2]].distanceTo(J[a[1]]));this.sw.push({k,b:a,l,p:[V(),V(),V()],o:[V(),V(),V()],on:0,st:k==='s'?.10:.20,par:(k==='s'&&o.hs)?I.head:null})}if(o.hs)this.P[I.s1]=I.head,this.L[I.s1]=J[I.s1].clone().sub(J[I.head]);
  this.ex='n';this.exT=0;this.gait=0;this.say=0;this.wv=0;this.ord=ch.B.map((_,k)=>k).sort((a,b)=>this.dep(a)-this.dep(b))}
 dep(k){let n=0;while(this.P[k]>=0){k=this.P[k];n++}return n}
 face(e,t){this.ex=e;this.exT=t}
 fk_(from=0){const {P,L,Ql,Qw,Pw}=this;for(const k of this.ord){const p=P[k];if(p<0){Qw[k].copy(Ql[k]);Pw[k].copy(this.root)}else{Qw[k].copy(Qw[p]).multiply(Ql[k]);Pw[k].copy(L[k]).applyQuaternion(Qw[p]).add(Pw[p])}}}
 one(k){const p=this.P[k];this.Pw[k].copy(this.L[k]).applyQuaternion(this.Qw[p]).add(this.Pw[p])}
 // 2本の 骨で とどかせる。pole＝ひじ・ひざの 向き。返り＝先の 位置
 ik(a,b,e,l1,l2,tgt,pole,d0,h0,flip){const A=this.Pw[a],d=_d.subVectors(tgt,A);let D=d.length();const mx=(l1+l2)*.9995;if(D>mx){d.multiplyScalar(mx/D);D=mx}if(D<Math.abs(l1-l2)+.02){D=Math.abs(l1-l2)+.02;d.setLength(D)}const u=_u.copy(d).normalize();const pl=_p.copy(pole).addScaledVector(u,-pole.dot(u));if(pl.lengthSq()<1e-6)pl.set(0,0,1).addScaledVector(u,-u.z);pl.normalize();const x=(l1*l1-l2*l2+D*D)/(2*D),y=Math.sqrt(Math.max(0,l1*l1-x*x));const mid=_k.copy(A).addScaledVector(u,x).addScaledVector(pl,y),end=_n.copy(A).add(d);const hn=_h.copy(pl).multiplyScalar(flip);aim(d0,h0,_x.subVectors(mid,A),hn,this.Qw[a]);this.Pw[b].copy(mid);aim(d0,h0,_x.subVectors(end,mid),hn,this.Qw[b]);this.Pw[e].copy(end);return end}
 // s sim、p その人、dt 秒、cam カメラの 位置（目線）、al こまの 間の 割合の 位置
 step(s,p,dt,x,y,z,o={}){const {Ql,Qw,Pw,ix:I,v,J}=this;this.t+=dt;const k=r=>1-Math.exp(-r*dt);const ground=p.gr;
  const ty=p.yaw*TAU;if(this.yaw==null)this.yaw=ty;let dy=ty-this.yaw;dy-=Math.round(dy/TAU)*TAU;const ys=dy*k(16);this.yaw+=ys;const yr=ys/Math.max(dt,1e-3);const cy=C(this.yaw),sy=S(this.yaw);const L2W=(a,out)=>out.set(a.x*cy+a.z*sy,a.y,-a.x*sy+a.z*cy);const fw=V(sy,0,cy),rt=V(cy,0,-sy);// rt＝本人の 左
  const gv=p.gm>=0?s.ms[p.gm]:null;const vx=p.vx-(gv?gv.vx:0),vz=p.vz-(gv?gv.vz:0),sp=Math.hypot(vx,vz),vf=vx*sy+vz*cy;
  const st=p.st,air=!ground&&st==='air',run=ss(2.0,4.6,sp);v.run+=(run-v.run)*k(10);v.grd+=((ground?1:0)-v.grd)*k(ground?26:18);const mv=ss(.15,.9,sp)*(ground?1:0);v.mv=(v.mv||0)+(mv-(v.mv||0))*k(13);
  v.br+=((ground&&(p.brace||p.pull)&&s.chained?1:0)-v.br)*k(14);v.dn=(v.dn||0)+((p.stun&&p.dn?1:0)-(v.dn||0))*k(p.dn?16:7);
  // 着地で しずむ・とぶ前に のびる
  v.sqv+=(-v.sq*260-v.sqv*20)*dt;v.sq+=v.sqv*dt;v.sq=cl(v.sq,-.10,.30);
  // 鎖の 引く 向き
  let cx=0,cyy=0,cz=0,ct=0,near=null;if(s.chained){for(const q of[p.i-1,p.i]){if(q<0||q>=s.C.length)continue;const c=s.C[q],a=q===p.i?0:(K.cn-1);const ex=c.x[a*3]-p.x,ey=c.x[a*3+1]-p.y-K.hip,ez=c.x[a*3+2]-p.z,l=Math.hypot(ex,ey,ez)||1;const w=.05+cl(p.ten)*(Math.abs(s.P[q===p.i?q+1:q].y-p.y)>.4||1?1:0);cx+=ex/l*w;cyy+=ey/l*w;cz+=ez/l*w;ct+=w;if(!near||w>near.w)near={c,a,q,w,dir:q===p.i?1:-1}}if(ct){cx/=ct;cyy/=ct;cz/=ct}}
  const ten=cl(p.ten);v.ten=(v.ten||0)+(ten-(v.ten||0))*k(10);
  // ---- 足どり
  const cyc=mix(1.02,2.25,v.run)*mix(.75,1,cl(sp/1.6)),rate=cl(sp/cyc,0,3.4);this.ph=(this.ph+rate*dt*(vf<-.3?-1:1)+1)%1;const stn=mix(.60,.36,v.run);
  // 腰
  const hipH=J[I.hips].y;let cr=.030+v.br*.150+Math.max(0,v.sq)+.01*v.run;const bob=v.mv*(mix(-.012,.032,v.run)*C((this.ph*2+mix(0,.20,v.run))*TAU));let hy=hipH-cr+bob;const br=S(this.t*1.9)*.004*(1-v.mv);
  let pitch=v.mv*mix(.05,.26,v.run),roll=0;const ax=((vx-(this.lvx??vx))/Math.max(dt,.004)),az=((vz-(this.lvz??vz))/Math.max(dt,.004));this.lvx=vx;this.lvz=vz;v.acc=(v.acc||0)+(cl((ax*sy+az*cy)/40,-1,1)-(v.acc||0))*k(9);pitch+=v.acc*.22*v.grd;v.roll+=(cl(-yr*sp*.012,-.24,.24)-v.roll)*k(9);roll+=v.roll;
  const ltx=cx*rt.x+cz*rt.z,ltf=cx*fw.x+cz*fw.z;// 鎖へ：左右・前後
  const lean=v.ten*(.16+.30*v.br)*v.grd;pitch+=-ltf*lean;roll+=-ltx*lean;
  this.root.set(x,y,z);
  const E=(n,a,b,c,w=1)=>{Ql[I[n]].setFromEuler(_e.set(a*w,b*w,c*w,'YXZ'))};for(const q of Ql)q.identity();
  const yq=_yq.setFromAxisAngle(_Y,this.yaw);const gt=v.mv,sw=S(this.ph*TAU),tw=sw*mix(.10,.24,v.run)*gt;
  let hq={p:pitch*.55,y:tw*.6,r:roll+S(this.ph*TAU)*.03*gt},sp1={p:pitch*.25+.02,y:-tw*.7,r:0},ch1={p:pitch*.2+br*2,y:-tw*.9,r:0},hd={p:-pitch*.75,y:tw*.6,r:-roll*.6};
  let mode='g',lie=0;const vy=p.vy;
  // ---- 空中・つかまり
  let hipY=hy,armP=null;
  if(air){const up=ss(-1.5,4,vy),fl=ss(30,64,p.air)*ss(-5,-11,vy);const dg=v.ten>.3&&p.air>10?1:0;v.dg=(v.dg||0)+(dg-(v.dg||0))*k(9);hipY=hipH-.02;hq.p=mix(-.10,.22,up)*(1-fl)-.25*fl*0+v.dg*.05;sp1.p=.08*up;ch1.p=.04;hd.p=mix(.18,-.12,up);hd.p-=v.dg*.35;v.fl=fl}else{v.dg=(v.dg||0)*(1-k(12));v.fl=0}
  const hang=st==='hang'||st==='climb'||st==='hook'||st==='mant';
  if(st==='hang'){const tyy=p.ly-1.60;this.root.set(p.lx+p.wx*.27,mix(y,tyy,1),p.lz+p.wz*.27);hipY=hipH;hq.p=.06+S(this.t*1.6)*.02;hd.p=-.42;ch1.p=-.05}
  if(st==='hook'){hipY=hipH;this.root.set(x,p.ly-1.71,z);const dx=p.lx-x,dz=p.lz-z;hq.p=cl((dx*sy+dz*cy)*.5,-.6,.6);hq.r=cl(-(dx*rt.x+dz*rt.z)*.5,-.6,.6);hd.p=-.2}
  if(st==='climb'){hipY=hipH-.05+S(p.ly*5.5)*.012;hq.p=.10;hd.p=-.36;this.root.set(p.lx+p.wx*.30,y,p.lz+p.wz*.30)}
  if(st==='mant'){const u=cl(p.mt);hipY=hipH-.10*S(u*Math.PI)-.12*ss(.55,1,u);hq.p=.75*S(cl(u*1.15)*Math.PI);ch1.p=.2*S(u*Math.PI);hd.p=-.35}
  if(v.dn>.01){hipY=mix(hipY,.17,v.dn);hq.p=mix(hq.p,-.30,v.dn);sp1.p=mix(sp1.p,.20,v.dn);ch1.p=mix(ch1.p,.22,v.dn);hd.p=mix(hd.p,.22+S(this.t*9)*.04,v.dn);hd.r=mix(hd.r,S(this.t*5)*.16,v.dn)}
  // 目線
  if(o.look&&!hang){const d=_a.copy(o.look).sub(this.Pw[I.head]);const a=Math.atan2(d.x*rt.x+d.z*rt.z,d.x*fw.x+d.z*fw.z),e=Math.atan2(d.y,Math.hypot(d.x,d.z));const w=Math.abs(a)<1.9?1:0;v.look+=(cl(a,-1.0,1.0)*w-v.look)*k(6);v.lookp+=(cl(e,-.6,.6)*w-v.lookp)*k(6)}else{v.look*=1-k(6);v.lookp*=1-k(6)}hd.y+=v.look*.72;ch1.y+=v.look*.20;hd.p-=v.lookp*.8;
  if(this.nod>0){this.nod-=dt;hd.p+=S(this.nod*14)*.10}
  const T3=(n,h)=>E(n,h.p,h.y,h.r);T3('hips',hq);Ql[I.hips].premultiply(yq);T3('spine',sp1);T3('chest',ch1);E('neck',hd.p*.4,hd.y*.4,hd.r*.4);E('head',hd.p*.6,hd.y*.6,hd.r*.6);
  const rx=this.root.x,ry=this.root.y,rz=this.root.z;// 腰を 足の 上に 残す（かたむけると 足もとを 軸に）
  const off=V(0,hipY,0);const gl=_q.setFromEuler(_e.set(hq.p*.45*(ground?1:0),0,hq.r*(ground?.8:st==='hook'?1:0),'YXZ'));if(st==='hook'){off.set(0,hipY-1.71,0).applyQuaternion(_q.setFromEuler(_e.set(hq.p,0,hq.r,'YXZ')));off.y+=1.71}else off.applyQuaternion(gl);L2W(off.clone(),off);
  if(v.br>0&&ground){off.x-=(cx)*.10*v.br*v.ten;off.z-=(cz)*.10*v.br*v.ten}
  this.root.set(rx+off.x,ry+off.y,rz+off.z);this.fk_();
  const cq=Qw[I.chest];const cp=(a,b,c,out)=>out.set(a,b,c).applyQuaternion(cq).add(Pw[I.chest]);// 胸の 座標から
  // ---- 足
  for(let f=0;f<2;f++){const m=f?-1:1,n=f?'R':'L',ul=I['ul'+n],ll=I['ll'+n],ft=I['ft'+n],to=I['to'+n];const hx=J[ul].x;const tgt=V(),pole=V();let fp=0,kick=0,toe=0,fy=this.yaw+m*.12;
   if(hang||air||v.dn>.5){let a={x:hx*1.15,y:0,z:0};if(air){const up=ss(-2,4.5,vy),r=v.fl;const lead=f===(this.lf||0)?1:0;a.y=mix(mix(.20,.04,lead?0:1),mix(.42,.16,lead?0:1),up)*(1-r)+r*(.22+.12*S(this.t*17+f*3));a.z=mix(lead?.13:-.09,lead?.22:-.20,up)*(1-r)+r*.18*S(this.t*15+f*3.1);fp=mix(.35,.7,lead?0:1)*(1-r);a.x+=r*.05;
      if(v.dg>.1){a.y=mix(a.y,.06+.05*S(this.t*5+f*2.4),v.dg);a.z=mix(a.z,.10*S(this.t*4.2+f*2.6),v.dg);fp=.5}
      a.y+=-.02}
    if(st==='hang'){a.y=.05+f*.05;a.z=.07+.03*S(this.t*1.7+f*2);fp=.5}
    if(st==='hook'){a.y=.04+f*.03;a.z=-.05-hq.p*.10+f*.05;fp=.6}
    if(st==='climb'){const q=(p.ly*1.35+f*.5)%1,u=q<0?q+1:q;a.y=.16+.26*(u<.5?ss(0,.5,u):1-(u-.5)*2);a.z=.17;a.x=hx*1.5;fp=.25}
    if(st==='mant'){const u=cl(p.mt);if(f===0){a.y=.10+.46*S(cl(u*1.2)*Math.PI);a.z=.10+.20*S(cl(u*1.1)*Math.PI)}else{a.y=.03+.16*ss(.4,.8,u)*(1-ss(.8,1,u));a.z=-.10*S(u*Math.PI)}fp=.4*(1-u)}
    if(v.dn>.5){a={x:hx*1.9,y:.055,z:.40+f*.05};fp=-.30}
    L2W(V(a.x,a.y+(v.dn>.5?0:this.ankH),a.z),tgt);tgt.x+=rx;tgt.y+=ry;tgt.z+=rz;if(st==='hook'){const h=_a.copy(tgt).sub(_b.set(p.lx,p.ly,p.lz));L2W(V(0,0,0),_c);const qh=_q2.setFromEuler(_e.set(hq.p,0,hq.r,'YXZ'));const loc=V(a.x,a.y+this.ankH-1.71,a.z).applyQuaternion(qh);L2W(loc,tgt);tgt.x+=p.lx;tgt.y+=p.ly;tgt.z+=p.lz}
    this.fk[f]=0}
   else{// 地面：歩き・立ち
    const ph=(this.ph+(f?.5:0))%1,half=sp/Math.max(rate,.01)*stn*.5;let u,zf,yf=0;if(ph<stn){u=ph/stn;zf=half*(1-2*u);const hl=ss(.55,1,u);kick=hl*mix(.35,.75,v.run);yf=hl*hl*mix(.03,.075,v.run);fp=mix(.30*(1-ss(0,.18,u)),0,v.run)*-1}else{u=(ph-stn)/(1-stn);const e=u*u*(3-2*u);zf=mix(-half,half,e)*mix(1,1.0,v.run);yf=S(u*Math.PI)*mix(.055,.13,v.run)+mix(.02,.26,v.run)*S(Math.min(1,u*1.55)*Math.PI)*(u<.645?1:0);kick=mix(mix(.35,1.35,v.run),-.25,ss(0,.85,u))}
    zf*=gt;yf*=gt;kick*=gt;fp*=gt;const wide=mix(mix(1.05,.55,v.run*gt),1.75,v.br);let xx=hx*wide,zz=zf;if(v.br>.02){// 踏んばり：鎖の 方へ 片足を つっぱる
      const s1=ltf>=0?1:-1;zz+=v.br*(f===(ltx*s1>0?0:1)?.23*s1:-.13*s1);fy+=m*.35*v.br}
    else if(gt<.1){zz+=f?-.025:.03}
    // 進む 向き（横ずれ歩きも）
    const dl=sp>.3?Math.atan2(vx*rt.x+vz*rt.z,vf):0;let q=V(xx,0,zz);if(gt>.05){const a=Math.abs(dl)>Math.PI*.6?dl-Math.sign(dl)*Math.PI:dl;q.set(xx+S(a)*zz,0,C(a)*zz)}L2W(q,tgt);tgt.x+=rx;tgt.z+=rz;
    // 床の 高さ
    let gy=ry;const t=s.ray(tgt.x,ry+.45,tgt.z,tgt.x,ry-.38,tgt.z,_N);let nx=p.nx,ny=p.ny,nz=p.nz;if(t<=1&&_N[1]>.4){gy=ry+.45-.83*t;nx=_N[0];ny=_N[1];nz=_N[2]}this.fg??=[ry,ry];this.fg[f]=Math.abs(this.fg[f]-gy)>.5?gy:this.fg[f]+(gy-this.fg[f])*k(24);tgt.y=this.fg[f]+this.ankH+yf;const sl=Math.atan2(nx*fw.x+nz*fw.z,ny);fp+=sl*.8*(1-cl(yf*8));tgt.addScaledVector(fw,-kick*.02)}
   pole.copy(fw).addScaledVector(rt,m*(.16+v.br*.35+(v.dn>.5?.3:0)));if(v.dn>.5)pole.y=1.2;
   this.one(ul);this.ik(ul,ll,ft,this.leg,this.shn,tgt,pole,_D0,_Z,1);const q=Qw[ft].setFromEuler(_e.set(fp+kick,fy,0,'YXZ'));Pw[to].copy(this.L[to]).applyQuaternion(q).add(Pw[ft]);Qw[to].copy(q);if(kick>.05)Qw[to].multiply(_q.setFromAxisAngle(_X,-Math.min(kick,.7)*.8))}
  // ---- 手
  let gr=[.35,.35];for(let f=0;f<2;f++){const m=f?-1:1,n=f?'R':'L',sh=I['sh'+n],ua=I['ua'+n],la=I['la'+n],ha=I['ha'+n];const tg=V(),pole=V();let w=1,hr=null;const ph=this.ph*TAU+(f?0:Math.PI);
   // ふだん：わきに たらす／歩き・走りで ふる
   const a=S(ph)*gt,rn=v.run;const sx=mix(.215,.205,rn),wx=mix(mix(.235,.225,gt),mix(.17,.115,a>0?1:.2),rn*gt);cp(m*wx,mix(mix(-.235,-.225,gt)+Math.abs(a)*.02,mix(-.075,-.135,a*.5+.5)*-1-.12+a*.13,rn*gt),mix(.035+a*.17,.10+a*.21,rn*gt),tg);pole.set(m*.55,-.35,-1).applyQuaternion(cq);gr[f]=mix(.35,.9,rn*gt);
   if(air){const up=ss(-2,4,vy);const A=cp(m*mix(.30,.27,up),mix(.16,.10,up),mix(.10,.17,up),V());tg.lerp(A,cl(p.air/6));if(v.fl>0){cp(m*(.30+.05*S(this.t*19+f*2)),.30+.10*S(this.t*23+f*2.2),.10+.12*C(this.t*21+f*1.7),_a);tg.lerp(_a,v.fl);gr[f]=0}pole.set(m,-.2,-.6).applyQuaternion(cq);gr[f]=mix(gr[f],.15,.8)}
   // 引かれている時：鎖を にぎる
   const ci=near&&s.chained?near:null;let hold=Math.max(v.br*(ci?1:0),(air&&v.dg>.4&&(f===0||p.pull))?v.dg:0);if(ci&&hold>.02){const c=ci.c.x,at=(s_)=>{const L=[[p.x,p.y+K.hip,p.z]];for(let q=0;q<4;q++){const j=(ci.a+ci.dir*q)*3;L.push([c[j],c[j+1],c[j+2]])}let r=s_;for(let q=0;q<4;q++){const A=L[q],B=L[q+1],l=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);if(r<=l||q===3){const t=r/(l||1);return V(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t)}r-=l}};
     // たぐる時は 手を かわるがわる
     let r=air?(f?.62:.86):(f===(ltx>0?1:0)?.34:.60);if(p.pull){const q=(this.t*1.7+f*.5)%1;r=mix(.74,.30,ss(0,.7,q))+0*q;if(q>.7)r=mix(.30,.74,ss(.7,1,q))}const P=at(r);if(P){const lim=this.arm+this.far+.02;const d=P.distanceTo(Pw[ua]);if(d<lim+.35||air){tg.lerp(P,hold);w=1;gr[f]=1;hr=P}else if(!air)tg.lerp(P,hold*.8)}pole.lerp(_a.set(m*.8,-.8,-.4).applyQuaternion(cq),hold)}
   if(st==='hang'){const g=.15*m;tg.set(p.lx-p.wz*0+(-p.wz)*0,0,0);const rx_=rt.x,rz_=rt.z;tg.set(p.lx+rx_*g-p.wx*.05,p.ly+.035,p.lz+rz_*g-p.wz*.05);pole.set(m*.6,-1,-.1).applyQuaternion(yq);gr[f]=.75}
   if(st==='hook'){tg.set(p.lx+rt.x*m*.07,p.ly,p.lz+rt.z*m*.07);pole.set(m,-.3,.2).applyQuaternion(yq);gr[f]=1}
   if(st==='climb'){const q=(p.ly*1.35+(f?0:.5))%1,u=q<0?q+1:q;tg.set(p.lx+rt.x*m*.17+p.wx*.03,y+1.28+.26*(u<.5?ss(0,.5,u):1-(u-.5)*2),p.lz+rt.z*m*.17+p.wz*.03);pole.set(m,-.9,-.2).applyQuaternion(yq);gr[f]=1}
   if(st==='mant'){const u=cl(p.mt);tg.set(p.lx+rt.x*m*.17-p.wx*.07,p.ly+.03,p.lz+rt.z*m*.17-p.wz*.07);const rl=cp(m*.26,-.20,.12,V());tg.lerp(rl,ss(.72,1,u));pole.set(m*.8,.2,-1).applyQuaternion(yq);gr[f]=.3}
   if(v.dn>.3&&!hang){const A=V();L2W(V(m*.27,.05,-.13),A);A.x+=rx;A.y+=ry;A.z+=rz;tg.lerp(A,v.dn);gr[f]=.1;pole.set(m*.4,.2,-1).applyQuaternion(yq)}
   if(this.wv>0&&f===(this.i&1)&&!hang&&v.br<.3){const e=ss(0,.2,this.wv);cp(m*(.21+.06*S(this.t*15)),.40,.10,_a);tg.lerp(_a,e);pole.lerp(_a.set(m*1,-.4,-.3).applyQuaternion(cq),e);gr[f]=0}
   if(this.joy>0&&!hang){const e=ss(0,.25,this.joy);cp(m*(.17+.02*S(this.t*9)),.44+.03*S(this.t*11+f),.05,_a);tg.lerp(_a,e);pole.lerp(_a.set(m,-.2,.1).applyQuaternion(cq),e);gr[f]=1}
   // 切りかわりを なめらかに（世界では なく 体からの 差で）
   const H=this.hand[f],loc=_a.copy(tg).sub(this.root);if(this.px==null)H.copy(loc);H.lerp(loc,hang||hr?k(30):k(24));tg.copy(H).add(this.root);
   // 肩を 少し 上げる
   const dirS=_a.subVectors(tg,Pw[ua]);const upS=cl(dirS.y/.4,-.1,1);Ql[sh].setFromEuler(_e.set(0,-m*cl(_b.copy(dirS).applyQuaternion(_q.copy(cq).invert()).z/.4,-.3,1)*.22,m*upS*.42));Qw[sh].copy(cq).multiply(Ql[sh]);this.one(ua);
   const D=f?_D2:_D1;this.ik(ua,la,ha,this.arm,this.far,tg,pole,D,_Zm,1);// ひじは うしろ＝休みの姿の −z
   // 手首
   const q=Qw[ha].copy(Qw[la]);if(hr||st==='hook'||st==='climb'){}if(st==='hang'||st==='mant'){const up=st==='mant'?1.1:.55;q.multiply(_q.setFromAxisAngle(_a.copy(D).cross(_Z).normalize(),-m*up*0));}
   const fg=I['fg'+n],fh=I['fh'+n],th=I['th'+n];this.gp??=[.35,.35];this.gp[f]+=(gr[f]-this.gp[f])*k(16);const g=this.gp[f];const axf=_Zm;for(const [b,g1] of[[fg,1.25],[fh,1.35]]){const pb=this.P[b];Qw[b].copy(Qw[pb]).multiply(_q.setFromAxisAngle(_a.set(0,0,-m),(g*g1)));this.one(b)}Qw[th].copy(Qw[ha]).multiply(_q.setFromAxisAngle(_a.copy(D),-m*g*.7));this.one(th)}
  this.px=1;
  // ---- ゆれる 物
  for(const w of this.sw){const pb=this.P[w.b[0]],q=Qw[pb],r0=_a.copy(this.L[w.b[0]]).applyQuaternion(q).add(Pw[pb]);Pw[w.b[0]].copy(r0);const h=Math.min(dt,.033),n=2,hh=h/n;const rest=[w.b[1],w.b[2],w.b[2]].map((b,i)=>i<2?_r[i].copy(J[b]).sub(J[w.b[i]]).applyQuaternion(q):_r[2].copy(_r[1]));
   if(!w.on||w.p[0].distanceTo(r0)>1.2){let c=r0.clone();for(let i=0;i<3;i++){c.add(rest[i]);w.p[i].copy(c);w.o[i].copy(c)}w.on=1}
   const wd=o.wind||_W0;for(let u=0;u<n;u++)for(let i=0;i<3;i++){const P=w.p[i],O=w.o[i],par=i?w.p[i-1]:Pw[w.b[0]];const vx_=(P.x-O.x)*.955,vy_=(P.y-O.y)*.955,vz_=(P.z-O.z)*.955;O.copy(P);const g=w.k==='s'?5.5:7;P.x+=vx_+wd.x*hh*hh*(1+.4*S(this.t*7+i));P.y+=vy_-g*hh*hh+wd.y*hh*hh;P.z+=vz_+wd.z*hh*hh*(1+.4*S(this.t*6.3+i*1.3));const gx=par.x+rest[i].x,gy=par.y+rest[i].y,gz=par.z+rest[i].z,sf=w.st*(i?.55:1)*.5;P.x+=(gx-P.x)*sf;P.y+=(gy-P.y)*sf;P.z+=(gz-P.z)*sf;
     // 体に めりこまない
     if(w.k==='s'){_b.copy(P).sub(Pw[I.chest]);const ri=.155,yy=_b.y;_b.y=0;const l=_b.length();if(l<ri&&yy<.16&&yy>-.4)P.addScaledVector(_b,(ri-l)/(l||1))}else{_c.set(0,.158,-.008).applyQuaternion(Qw[I.head]).add(Pw[I.head]);_b.copy(P).sub(_c);const l=_b.length();if(l<.165)P.addScaledVector(_b,(.165-l)/l);_b.copy(P).sub(Pw[I.chest]);const yy=_b.y;_b.y=0;const l2=_b.length();if(l2<.165&&yy<.13)P.addScaledVector(_b,(.165-l2)/(l2||1))}
     _b.subVectors(P,par);const l=w.l[Math.min(i,2)];_b.setLength(l||.05);P.copy(par).add(_b)}
   for(let i=0;i<3;i++){const b=w.b[i],a=i?w.p[i-1]:Pw[b];if(i)Pw[b].copy(a);const d=_b.subVectors(w.p[i],a).normalize(),r=_c.copy(rest[i]).normalize();Qw[b].copy(_q.setFromUnitVectors(r,d)).multiply(q)}}
  for(const k3 of['h1','h2','h3','g1','g2','g3','s1','s2','s3']){const b=I[k3];if(!this.sw.some(w=>w.b.includes(b))){Qw[b].copy(Qw[this.P[b]]);this.one(b)}}
  for(let i=0;i<Qw.length;i++){this.c.W[i].makeRotationFromQuaternion(Qw[i]);this.c.W[i].setPosition(Pw[i])}this.c.upload();
  // ---- 表情
  if(this.exT>0)this.exT-=dt;if(this.wv>0)this.wv-=dt;if(this.joy>0)this.joy-=dt;this.bl-=dt;let e=this.exT>0?this.ex:v.dn>.5?'d':v.fl>.5?'y':(v.br>.5&&v.ten>.25)||(p.pull&&v.ten>.2)||st==='hang'||st==='mant'?'g':v.dg>.5?'g':'n';if(this.bl<0){if(e==='n'||e==='s')e='b';if(this.bl<-.11)this.bl=1.6+Math.random()*3.8}this.c.ex=e;this.cur=e}
 // 鎖の つけね：腰の 輪（前か 後ろか、鎖に 近い方）
 ring(dx,dz,out){const q=this.Qw[this.ix.hips],a=_a.set(dx,0,dz).applyQuaternion(_q.copy(q).invert());const s=a.z>=0?1:-1;const bw=this.o.bw||1;out.set(0,.856-this.J[this.ix.hips].y,s*(.112*bw*.84+.050)).applyQuaternion(q).add(this.Pw[this.ix.hips]);return out}
 land(f){this.v.sqv+=cl(1.2+f*1.0,0,4.2);this.lf=this.lf?0:1}
}
const _d=V(),_u=V(),_p=V(),_k=V(),_n=V(),_h=V(),_x=V(),_Y=V(0,1,0),_X=V(1,0,0),_Z=V(0,0,1),_Zm=V(0,0,-1),_D0=V(0,-1,0),_yq=new T.Quaternion(),_q2=new T.Quaternion(),_N=[0,0,0,0,0],_W0=V(),_r=[V(),V(),V()];const an=48*Math.PI/180,_D1=V(S(an),-C(an),0),_D2=V(-S(an),-C(an),0);
