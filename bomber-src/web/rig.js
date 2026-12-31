// 骨と 動き。姿勢は「目標の角度」を 出し、ばねで 追いかける（切りかえで カクつかない）
import * as T from 'three';
import {NB,toonMats,charGeo,faceGeo,shMat} from './toon.js';
import {drawFace,EX} from './face.js';
const B={root:0,hips:1,chest:2,head:3,uaL:4,laL:5,haL:6,uaR:7,laR:8,haR:9,thL:10,shL:11,ftL:12,thR:13,shR:14,ftR:15,a1:16,a2:17,b1:18,b2:19,t1:20,t2:21};
const S=Math.sin,C=Math.cos,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const key=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0]){const u=(t-K[i-1][0])/(K[i][0]-K[i-1][0]);return mix(K[i-1][1],K[i][1],u*u*(3-2*u))}return K[K.length-1][1]};
const GC={};let FACES={};const faceTex=(who,k)=>{const id=who+k;if(!FACES[id]){const c=document.createElement('canvas');c.width=c.height=faceTex.S||512;drawFace(c.getContext('2d'),who,k,c.width);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;FACES[id]=t}return FACES[id]};
export {faceTex};
export class Rig{
  constructor(bin,who,lo){const n=bin._.names[who]+(lo?'_l':'');this.who=who;this.g=new T.Group();this.m=toonMats();const G=GC[n]||(GC[n]=charGeo(bin[n]));G.boundingSphere=new T.Sphere(new T.Vector3(0,.6,0),1.6);this.body=new T.Mesh(G,this.m.body);this.line=new T.Mesh(G,this.m.line);const X=bin._.posx&&bin._.posx[bin._.names[who]],fk=X?'face_'+bin._.names[who]:'face';if(X)this.m.u.uHead.value.fromArray(bin._.headx[bin._.names[who]]);const fg=GC[fk]||(GC[fk]=faceGeo(bin[fk]));fg.boundingSphere=G.boundingSphere;this.face=new T.Mesh(fg,this.m.face);this.face.renderOrder=2;this.sh=new T.Mesh(G,shMat({uB:this.m.u.uB}));this.sh.layers.set(1);this.g.add(this.body,this.line,this.face,this.sh);for(const o of this.g.children)o.frustumCulled=false;
    this.pos=X||bin._.pos;this.am=X?1.42:0;this.par=bin._.par;this.R=Array.from({length:NB},()=>[0,0,0]);this.r=Array.from({length:NB},()=>[0,0,0]);this.v=Array.from({length:NB},()=>[0,0,0]);this.off=[0,0,0];this.o=[0,0,0];this.sc=1;this.sq=0;this.W=Array.from({length:NB},()=>new T.Matrix4());this.t=Math.random()*9;this.bl=2;this.act=null;this.ex='n';this.exT=0;this.run=0;this.ph=0;this.sway=[0,0];this.lp=null;this.yaw=0;this.carry=0;this.mode='idle';this.setFace('n')}
  free(){this.m.body.dispose();this.m.line.dispose();this.m.face.dispose();this.sh.material.dispose();this.g.removeFromParent()}
  setFace(k){if(k!==this.fk){this.fk=k;this.m.u.uF.value=faceTex(this.who,k)}}
  play(n,d){this.act={n,t:0,d:d||ACT[n]}}
  expr(k,t){this.ex=k;this.exT=t||0}
  update(dt,o={}){// o.speed 0〜1 走り
    this.t+=dt;const R=this.R,t=this.t;for(const q of R)q[0]=q[1]=q[2]=0;let ox=0,oy=0,oz=0,sq=0;const z=(b,x,y,w)=>{R[B[b]][0]+=x;R[B[b]][1]+=y;R[B[b]][2]+=w};
    const sp=o.speed||0;this.run+=(sp-this.run)*Math.min(1,dt*14);const r=this.run;this.ph+=dt*(o.cad||13)*(.35+.65*sp);const p=this.ph;
    // 立つ
    const i=1-r;const br=S(t*2.3);z('chest',.02*br*i,0,0);z('head',-.02*br*i+.03*S(t*1.1)*i,.05*S(t*.7)*i,.03*S(t*.9)*i);z('uaL',0,0,(-.42+.03*br)*i);z('uaR',0,0,(.42-.03*br)*i);z('laL',-.25*i,0,-.1*i);z('laR',-.25*i,0,.1*i);oy+=-.004*i+.004*br*i;
    // 走る：足を 大きく、体は はずむ
    if(r>.01){const a=S(p),b=C(p);z('thL',-.95*a*r-.15*r,0,.0);z('thR',.95*a*r-.15*r,0,.0);z('shL',(.55+.75*Math.max(0,b))*r,0,0);z('shR',(.55+.75*Math.max(0,-b))*r,0,0);z('ftL',(-.2+.3*a)*r,0,0);z('ftR',(-.2-.3*a)*r,0,0);z('hips',.10*r,.20*a*r,.05*b*r);z('chest',.14*r,-.38*a*r,0);z('head',-.16*r+.05*S(p*2)*r,.18*a*r,.03*b*r);
      z('uaL',1.05*a*r,0,-.30*r);z('uaR',-1.05*a*r,0,.30*r);z('laL',-1.15*r,0,-.25*r);z('laR',-1.15*r,0,.25*r);oy+=(.050*Math.abs(C(p))-.012)*r;sq+=.05*S(p*2+.6)*r}
    // かついで いる
    this.carry+=((o.carry?1:0)-this.carry)*Math.min(1,dt*16);if(this.carry>.01){const k=this.carry;for(const s of['L','R']){const m=s==='L'?1:-1;R[B['ua'+s]]=[mix(R[B['ua'+s]][0],-.25,k),mix(R[B['ua'+s]][1],0,k),mix(R[B['ua'+s]][2],1.95*m,k)];R[B['la'+s]]=[mix(R[B['la'+s]][0],0,k),0,mix(R[B['la'+s]][2],.55*m,k)]}z('head',-.12*k,0,0)}
    if(o.slide){const k=o.slide;z('uaL',0,0,1.2*k+.3*S(t*14)*k);z('uaR',0,0,-1.2*k+.3*S(t*14)*k);z('hips',-.18*k,0,.08*S(t*11)*k);z('thL',-.25*k,0,.18*k);z('thR',.2*k,0,-.18*k)}
    // ひとつの 動作
    const A=this.act;let hard=0;if(A){A.t+=dt;const u=A.t,d=A.d;const f=MOVE[A.n];if(f){const q=f(u,z,R,this);ox+=q&&q.x||0;oy+=q&&q.y||0;oz+=q&&q.z||0;sq+=q&&q.s||0;hard=1}if(u>=d)this.act=null}
    if(this.am)R[3][0]-=.75*Math.max(0,R[1][0]+R[2][0]+R[3][0])+(o.up||0);// 額の ゴーグルで 目が かくれないように 顔を 起こす
    // ばねで 追う
    const kk=hard?26:18;for(let b=0;b<16;b++)for(let c=0;c<3;c++)this.r[b][c]+=(R[b][c]-this.r[b][c])*Math.min(1,dt*kk);const k3=Math.min(1,dt*24);this.o[0]+=(ox-this.o[0])*k3;this.o[1]+=(oy-this.o[1])*k3;this.o[2]+=(oz-this.o[2])*k3;this.sq+=(sq-this.sq)*k3;
    // ゆれる 物（耳・しっぽ・髪）：動きに おくれて ついてくる
    const g=this.g.position,vx=this.lp?(g.x-this.lp[0])/Math.max(dt,1e-3):0,vz=this.lp?(g.z-this.lp[2])/Math.max(dt,1e-3):0,vy=this.lp?(this.o[1]-this.lp[1])/Math.max(dt,1e-3):0;this.lp=[g.x,this.o[1],g.z];const yw=this.g.rotation.y,fw=cl(vx*S(yw)+vz*C(yw),-6,6),sd=cl(vx*C(yw)-vz*S(yw),-6,6);
    const tgt=[[16,-fw*.05-vy*.35,sd*.03,.05*S(t*2.1)],[17,-fw*.09-vy*.5,0,.07*S(t*2.1-.6)],[18,-fw*.05-vy*.35,sd*.03,-.05*S(t*2.0+.3)],[19,-fw*.09-vy*.5,0,-.07*S(t*2-.4)],[20,fw*.09+vy*.3,.16*S(t*2.6)+.35*S(p)*r,0],[21,fw*.13+vy*.4,.22*S(t*2.6-.9)+.45*S(p-.8)*r,0]];
    for(const[b,x,y,w]of tgt){const q=[x,y,w];for(let c=0;c<3;c++){this.v[b][c]+=((q[c]-this.r[b][c])*190-this.v[b][c]*13)*Math.min(dt,.02);this.r[b][c]=cl(this.r[b][c]+this.v[b][c]*Math.min(dt,.02),-1.3,1.3)}}
    this.solve();
    // 表情
    if(this.exT>0){this.exT-=dt;if(this.exT<=0)this.ex='n'}this.bl-=dt;let k=this.ex;if(this.bl<.11&&!EX[k].e&&(k==='n'||k==='focus'||k==='smug'||k==='grin'))k='blink';if(this.bl<=0)this.bl=1.6+Math.random()*3.4;this.setFace(k)}
  solve(){const e=new T.Euler(),q=new T.Quaternion(),s=new T.Vector3(),p=new T.Vector3();for(let b=0;b<NB;b++){const P=this.par[b],a=this.pos[b],r=this.r[b];let rz=r[2];if(this.am&&(b===4||b===7))rz=cl(rz,-this.am,this.am);e.set(r[0],r[1],rz,'YXZ');q.setFromEuler(e);if(P<0){p.set(this.o[0],this.o[1],this.o[2]);s.set(1-this.sq*.5,1+this.sq,1-this.sq*.5)}else{const c=this.pos[P];p.set(a[0]-c[0],a[1]-c[1],a[2]-c[2]);s.set(1,1,1)}M.compose(p,q,s);if(P<0)this.W[b].copy(M);else this.W[b].multiplyMatrices(this.W[P],M);this.m.u.uB.value[b].copy(this.W[b]).multiply(I.makeTranslation(-a[0],-a[1],-a[2]))}
    this.m.u.uUp.value.set(0,1,0).transformDirection(this.W[3]);}
  bone(n,v){return v.setFromMatrixPosition(this.W[B[n]]).applyMatrix4(this.g.matrixWorld)}
}
const M=new T.Matrix4(),I=new T.Matrix4();
export const ACT={place:.30,kick:.34,lift:.24,throw:.36,item:.62,win:99,win2:99,lose:99,die:99,hit:.3,cheer:1.4,taunt:1.4,land:.22,drop:.5};
const set=(R,b,x,y,z)=>{R[B[b]]=[x,y,z]};
const MOVE={
  place(u,z,R){const k=key(u,[[0,0],[.06,1],[.15,1],[.30,0]]);set(R,'uaL',-1.0*k,0,-.75*k);set(R,'uaR',-1.0*k,0,.75*k);set(R,'laL',-.25*k,0,-.25*k);set(R,'laR',-.25*k,0,.25*k);z('hips',.42*k,0,0);z('chest',.30*k,0,0);z('head',-.35*k,0,0);z('thL',-.7*k,0,.1*k);z('thR',-.7*k,0,-.1*k);z('shL',.75*k,0,0);z('shR',.75*k,0,0);return{y:-.06*k,s:-.10*key(u,[[.08,0],[.14,1],[.28,0]])}},
  kick(u,z,R){const a=key(u,[[0,0],[.05,-1],[.12,1.25],[.20,1.1],[.34,0]]),k=key(u,[[0,0],[.06,1],[.24,1],[.34,0]]);z('thR',-1.35*a,0,0);z('shR',a<0?1.1:.05,0,0);z('hips',-.22*a,.35*a,0);z('uaL',-.9*a,0,.6*k);z('uaR',.8*a,0,-.6*k);z('head',.12*a,0,0);return{y:.03*k,s:.06*a}},
  lift(u,z,R){const k=key(u,[[0,1],[.12,.6],[.24,0]]);z('hips',.55*k,0,0);z('head',-.3*k,0,0);z('thL',-.7*k,0,0);z('thR',-.7*k,0,0);z('shL',.8*k,0,0);z('shR',.8*k,0,0);return{y:-.07*k,s:.10*key(u,[[.08,0],[.16,1],[.24,0]])}},
  throw(u,z,R){const a=key(u,[[0,-.6],[.05,-1],[.13,1],[.36,0]]),k=key(u,[[0,1],[.2,1],[.36,0]]);for(const s of['L','R']){const m=s==='L'?1:-1;set(R,'ua'+s,mix(-3.0,-1.15,(a+1)/2)*k,0,-.45*m*k);set(R,'la'+s,mix(-.7,0,(a+1)/2)*k,0,0)}z('hips',.34*a,0,0);z('chest',.34*a,0,0);z('head',-.25*a,0,0);z('thL',-.7*Math.max(0,a),0,0);z('shL',.5*Math.max(0,a),0,0);z('thR',.6*Math.max(0,a),0,0);return{y:.04*k,z:.06*a,s:.07*a}},
  item(u,z,R){const h=key(u,[[0,0],[.07,-.25],[.24,1],[.42,0],[.5,-.15],[.62,0]]),k=key(u,[[0,0],[.10,1],[.46,1],[.62,0]]);set(R,'uaR',-.3*k,0,-2.45*k+.42*(1-k));set(R,'laR',0,0,-.35*k);set(R,'uaL',0,0,-.2*k);set(R,'laL',-1.5*k,0,0);z('head',-.22*k,-.2*k,.10*k);z('thL',-.8*Math.max(0,h),0,0);z('shL',1.3*Math.max(0,h),0,0);z('thR',.2*Math.max(0,h),0,0);return{y:.24*Math.max(0,h),s:.12*h}},
  win(u,z,R){const p=u*7.2,h=Math.max(0,S(p)),l=S(p)<-.55?1:0;const w=S(u*14);set(R,'uaL',-.15,0,2.30+.18*w);set(R,'uaR',-.15,0,-2.30-.18*w);set(R,'laL',0,0,.25);set(R,'laR',0,0,-.25);z('head',-.16,.14*S(p*.5),.10*S(p*.5));z('thL',-.55*h,0,.18*h);z('thR',-.55*h,0,-.18*h);z('shL',1.0*h,0,0);z('shR',1.0*h,0,0);return{y:.20*h,s:.10*S(p)-.04}},
  win2(u,z,R){const k=sm(0,.25,u),b=S(u*3.2);set(R,'uaR',-.2*k,0,-2.5*k);set(R,'laR',0,0,-.25*k);set(R,'uaL',.35*k,0,.35*k);set(R,'laL',-.2*k,0,-1.75*k);z('hips',0,-.18*k,.08*k);z('head',-.10+.03*b,.12*k,-.10*k);z('thL',0,0,.24*k);z('thR',0,0,-.14*k);return{y:.012*b}},
  lose(u,z,R){const k=sm(0,.35,u),b=S(u*5);z('hips',.30*k,0,0);z('chest',.20*k+.03*b*k,0,0);z('head',-.12*k,.05*S(u*2.2)*k,0);set(R,'uaL',-.30*k,0,-.72*k);set(R,'uaR',-.30*k,0,.72*k);z('thL',-1.35*k,0,.22*k);z('thR',-1.35*k,0,-.22*k);z('shL',1.2*k,0,0);z('shR',1.2*k,0,0);return{y:-.115*k,s:-.02*b*k}},
  die(u,z,R,g){const k=sm(0,.10,u),h=u<.75?S(u/.75*PI)*.75:0,l=sm(.62,.8,u);z('hips',-1.35*l-(1-l)*.6*k,0,0);z('uaL',-.4,0,1.5*k);z('uaR',-.4,0,-1.5*k);z('thL',-.5*k,0,.45*k);z('thR',-.5*k,0,-.45*k);z('shL',.4*k,0,0);z('shR',.4*k,0,0);z('head',-.25*k,0,.2*S(u*30)*(1-l));return{y:h-.10*l,s:key(u,[[0,-.25],[.08,.18],[.3,0],[.74,0],[.80,-.2],[.95,0]])}},
  hit(u,z,R){const k=1-u/.3;z('head',-.5*k,0,0);z('uaL',0,0,1.4*k);z('uaR',0,0,-1.4*k);return{s:.14*S(u*30)*k}},
  cheer(u,z,R){return MOVE.win(u,z,R)},
  land(u){return{s:-.18*(1-u/.22)}},
  drop(u,z,R){const k=1-sm(.25,.5,u);z('uaL',0,0,1.8*k);z('uaR',0,0,-1.8*k);z('thL',-.5*k,0,.2);z('thR',-.5*k,0,-.2);return{s:u<.12?.2:-.22*k}},
  taunt(u,z,R){const k=key(u,[[0,0],[.12,1],[1.15,1],[1.4,0]]),b=S(u*16);set(R,'uaR',-1.45*k,0,.25*k);set(R,'laR',(-.35-.35*Math.max(0,b))*k,0,0);set(R,'uaL',.35*k,0,.35*k);set(R,'laL',-.2*k,0,-1.7*k);z('hips',0,.12*k,.06*k);z('head',.05,-.12*k,.14*k);return{y:.012*b*k}}
};
