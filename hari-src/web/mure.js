// むれ所：刈りたての 青い藁は 積むと むれて 熱を持つ。湯気が いちばん こくなった時に 掘ると はじける
import * as T from 'three';import {CX,CZ} from './hay.js';
const RIPE=11,END=18,NP=36;
function puffTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const a=R()*6.283,d=Math.sqrt(R())*34,r=10+R()*18,g=x.createRadialGradient(64+Math.cos(a)*d,64+Math.sin(a)*d,0,64+Math.cos(a)*d,64+Math.sin(a)*d,r);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}return new T.CanvasTexture(c)}
export function makeMure(X){const{G,scene,hay,hu,snd}=X,tx=puffTex(),S={q:null,T:9,seen:0},P=[];
  for(let i=0;i<NP;i++){const m=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,opacity:0,rotation:i*1.7}));m.visible=false;scene.add(m);P.push({m,t:9,d:1,x:0,y:0,z:0,s:.1,k:0,a:i})}
  const puff=(x,y,z,s,k,v=.34)=>{const p=P.find(p=>p.t>=p.d);if(!p)return;p.t=0;p.d=1.5+Math.random()*.9;p.x=x+(Math.random()-.5)*.16;p.y=y;p.z=z+(Math.random()-.5)*.16;p.s=s*(.8+Math.random()*.5);p.k=k;p.v=v*(.8+Math.random()*.4);p.w=(Math.random()-.5)*.9};
  S.ripe=()=>!!S.q&&S.q.t>=RIPE&&S.q.t<END;S.stop=()=>{S.q=null;S.T=9;for(const p of P){p.t=9;p.m.visible=false}};
  S.spawn=()=>{for(let n=0;n<30;n++){const a=Math.random()*6.283,d=.3+Math.sqrt(Math.random())*1.5,x=CX+Math.cos(a)*d,z=CZ+Math.sin(a)*d,l=Math.hypot(x-hu.pos.x,z-hu.pos.z);if(hay.H(x,z)>.35&&l>.7&&l<2.6){S.q={x,z,t:0,e:0};X.say(S.seen++);return true}}return false};
  const boom=(q,k)=>{const y=hay.H(q.x,q.z,hay.h);for(let i=0;i<24;i++)puff(q.x+(Math.random()-.5)*.7*k,y+Math.random()*.2,q.z+(Math.random()-.5)*.7*k,.42*k,.75,.8);hay.throwFrom(q.x,q.z,.75*k,q.x+(Math.random()-.5)*2,q.z+(Math.random()-.5)*2,Math.round(34*k),1.45)};
  S.hit=(x,z,r)=>{const q=S.q;if(!q||Math.hypot(q.x-x,q.z-z)>r+.16)return;const ripe=S.ripe();S.q=null;S.T=16+Math.random()*10;if(ripe)boom(q,1);else for(let i=0;i<5;i++)puff(q.x,hay.H(q.x,q.z),q.z,.16,.4,.6);X.pay(q,ripe)};
  S.tick=dt=>{const q=S.q;if(!q){if((S.T-=dt)<0&&!S.spawn())S.T=2}
    else{q.t+=dt;const u=Math.min(1,q.t/RIPE),rp=q.t>=RIPE,h=hay.H(q.x,q.z,hay.h);if(hay.H(q.x,q.z)<.15){S.q=null;S.T=8;return}
      if((q.e-=dt)<0){q.e=rp?.075:.30-.17*u;puff(q.x,h+.02,q.z,rp?.15:.07+.06*u,rp?.85:.22+.28*u,rp?.52:.30)}
      if((q.b=(q.b||0)-dt)<0){q.b=rp?.13:.5;const l=Math.hypot(q.x-hu.pos.x,q.z-hu.pos.z);snd.fizz((rp?1:.25+.3*u)*Math.max(.15,1-l*.28),0);if(rp)hay.throwFrom(q.x,q.z,.26,q.x+(Math.random()-.5)*.3,q.z+(Math.random()-.5)*.3,2,1.02)}
      if(rp&&!q.r){q.r=1;snd.full()}
      if(q.t>=END){S.q=null;S.T=14+Math.random()*8;for(let i=0;i<8;i++)puff(q.x,h,q.z,.20,.35,.7);X.miss()}}
    const C=G.mode==='yuu'?[1.0,.74,.50]:G.mode==='yoru'?[.42,.45,.52]:[.95,.94,.90],ex=.55/(G.ex||1);for(const p of P){if(p.t>=p.d){p.m.visible=false;continue}p.t+=dt;const u=p.t/p.d;p.y+=p.v*dt*(1-.35*u);p.x+=(p.w*.10+.05)*dt;p.m.visible=true;p.m.position.set(p.x+.03*Math.sin(G.t*1.3+p.a),p.y,p.z);p.m.scale.setScalar(p.s*(1+2.4*u));p.m.material.rotation+=p.w*dt*.5;p.m.material.opacity=p.k*Math.min(1,u*6)*Math.pow(1-u,1.3);p.m.material.color.setRGB(C[0]*ex*1.5,C[1]*ex*1.5,C[2]*ex*1.5)}};
  return S}
