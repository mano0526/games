// 盤の上の 物を 絵にする（gfx.js に つけ足す）
import * as T from 'three';
import {Gfx,U,Q,hex,now} from './gfx.js';import {Rig} from './rig.js';import {TU,propMats,shMat} from './toon.js';
import {halted} from './sim.js';import {W,H,TICK,FUSE,FLAME,KSTEP,SD_STEP,SD_TK,T_HARD,T_SOFT,T_PRESS,T_BURN,DX,DY,IT,ITBG,SPIRAL,CHARS,BELT_TK,BELT_REV,beltDir,clamp,lerp} from './data.js';import {G} from './state.js';
const P=Gfx.prototype;const R=Math.random,YAW=[0,Math.PI,Math.PI/2,0,-Math.PI/2];
export const TILT=-.40,CS=1.36;
const INAME={1:'i_fire',2:'i_bomb',3:'i_speed',4:'i_kick',5:'i_pierce',6:'i_max',7:'i_glove',8:'i_remote',9:'i_line',10:'i_skull',11:'i_wall'};
const vz=c=>c%W-7,vy=c=>(c/W|0)-6;
P.vari=c=>{let h=Math.imul(c*7919+13,2654435761)>>>0;return[(h>>>8)%4,(h>>>12)%4*Math.PI/2]};
// 新しい ラウンド：前の物を かたづける
P.reset=function(){this.sm.fill(0);this.em.fill(0);for(const b of this.bombs.values())b.g.removeFromParent();this.bombs.clear();for(const b of this.items.values())b.g.removeFromParent();this.items.clear();for(const b of this.brk)this.endBrk(b);this.brk=[];this.booms=[];this.wv=[];for(const r of this.rigs.values())r.free();this.rigs.clear();this.parts.L.length=0;this.pr={};this.hop={};this.zoom.to=0;this.zoom.k=0;this.cut=1;this.shk=0;this.tr={}};
P.endBrk=function(b){b.m.removeFromParent();b.m.geometry.dispose();b.m.material.dispose()};
// ブロックが こわれる：かたまりが 火の来た方と 反対へ とぶ
P.smash=function(c,x0,y0,press){const S=press?this.cur.press:this.cur.soft,[v,r]=this.vari(c),k=v%S.nv,NP=S.NP;const g=S.G[k];if(press||this.brk.length>=(Q.L>=2?12:6)){for(let i=0;i<(press?10:6);i++)this.chip(vz(c),.4,vy(c),press?[.5,.5,.52]:null);if(press||this.brk.length>=12)return}
  const q=new T.BufferGeometry();for(const n of['position','u','pi'])q.setAttribute(n,g.attributes[n]);q.setIndex(g.index);const uA=[],uB=[],uC=[],ps=[];const cc=S.b['v'+k].c.a,hh=S.b['v'+k].h.a;let dx=vz(c)-(x0-7),dz=vy(c)-(y0-6);const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const cs=Math.cos(r),sn=Math.sin(r);
  for(let i=0;i<NP;i++){const a=cc[i*3],b=cc[i*3+1],d=cc[i*3+2];uC.push(new T.Vector3(a,b,d));const px=cs*a+sn*d,pz=-sn*a+cs*d;uA.push(new T.Vector4(px,b,pz,1));const e=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r);uB.push(new T.Vector4(e.x,e.y,e.z,e.w));const s=1.5+R()*2.6;ps.push({x:px,y:b,z:pz,vx:dx*s+px*(2.2+R()*2)+(R()-.5)*1.2,vy:1.6+b*3.2+R()*2.4,vz:dz*s+pz*(2.2+R()*2)+(R()-.5)*1.2,q:e,w:new T.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(17),h:hh[i*3+1],n:0})}
  const m=new T.Mesh(q,new T.ShaderMaterial({vertexShader:S.R0().vertexShader,fragmentShader:S.R0().fragmentShader,defines:{BRK:1,NP},uniforms:Object.assign({},S.mu,{uA:{value:uA},uB4:{value:uB},uC:{value:uC},uO:{value:new T.Vector3(vz(c),0,vy(c))},uRot:{value:0},uHot:{value:1}})}));m.frustumCulled=false;this.scene.add(m);this.brk.push({m,ps,uA,uB,t:0,c});
  const X=vz(c),Z=vy(c);for(let i=0;i<9;i++)this.chip(X+(R()-.5)*.6,.2+R()*.6,Z+(R()-.5)*.6);const D=this.cur.c.dust||[.62,.40,.27];for(let i=0;i<6;i++)this.parts.add({x:X+(R()-.5)*.7,y:.2+R()*.4,z:Z+(R()-.5)*.7,vx:dx*1.0+(R()-.5)*1.6,vy:.5+R()*.8,vz:dz*1.0+(R()-.5)*1.6,l:.65+R()*.5,s:.22,s1:.62+R()*.25,k:6,c:D,a:.50,dr:2.6,w:(R()-.5)*1.5,fi:.05})};
P.chip=function(x,y,z,c){c=c||this.cur.c.chip||[.58,.27,.15];const k=.6+R()*.6;this.parts.add({x,y,z,vx:(R()-.5)*7,vy:2+R()*4.5,vz:(R()-.5)*7,l:.5+R()*.5,s:.025+R()*.045,k:4,c:c.map(v=>v*k),g:15,b:.35,w:(R()-.5)*20,fl:14,f:1,fo:4})};
P.updBrk=function(dt){const q=new T.Quaternion(),ax=new T.Vector3();for(let j=this.brk.length-1;j>=0;j--){const b=this.brk[j];b.t+=dt;b.m.material.uniforms.uHot.value=Math.max(0,1-b.t*1.9);const fade=1-clamp((b.t-.75)/.45,0,1);if(fade<=0){this.endBrk(b);this.brk.splice(j,1);continue}b.ps.forEach((p,i)=>{p.vy-=16*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const fl=p.h*.9;if(p.y<fl){p.y=fl;if(p.vy<0)p.vy*=-.32;p.vx*=.72;p.vz*=.72;p.w.multiplyScalar(.62)}const w=p.w.length();if(w>.01){q.setFromAxisAngle(ax.copy(p.w).divideScalar(w),w*dt);p.q.premultiply(q)}b.uA[i].set(p.x,p.y,p.z,fade);b.uB[i].set(p.q.x,p.q.y,p.q.z,p.q.w)})}};
// ばくはつ
P.boom=function(b,cells,arms){const t=now();this.booms.push({x:b.x,y:b.y,arms,t,p:b.p,sd:R()*9});const X=b.x-7,Z=b.y-6;const f=Math.max(...arms);const near=clamp(.42+f*.05,0,.75);this.shk=Math.min(1,this.shk+near);this.flash=Math.min(1,this.flash+.34);this.wave(X,Z,Math.min(5,1.6+f*.6));
  const P_=this.parts,n=Q.L>=2?1:.55;for(let i=0;i<26*n;i++){const a=R()*6.3,s=3+R()*8;P_.add({x:X,y:.4,z:Z,vx:Math.cos(a)*s,vy:2+R()*7,vz:Math.sin(a)*s,l:.35+R()*.5,s:.018+R()*.02,k:1,st:.045,c:[6,2.6+R()*1.5,.6],g:13,dr:1.4,b:.4})}
  for(let d=1;d<5;d++)for(let r=1;r<=arms[d];r++)for(let i=0;i<4*n;i++){const v=2+R()*5;P_.add({x:X+DX[d]*r+(R()-.5)*.6,y:.2+R()*.5,z:Z+DY[d]*r+(R()-.5)*.6,vx:DX[d]*v+(R()-.5)*1.5,vy:1+R()*4,vz:DY[d]*v+(R()-.5)*1.5,l:.4+R()*.7,s:.014+R()*.02,k:1,st:.04,c:[5,1.7+R(),.35],g:7,dr:1.6,t0:0})}
  for(const c of cells){this.sm[c]=Math.min(1,this.sm[c]+.72);this.em[c]=1;for(let i=0;i<2*n;i++)P_.add({x:vz(c)+(R()-.5)*.8,y:.3+R()*.4,z:vy(c)+(R()-.5)*.8,vx:(R()-.5)*.5,vy:.7+R()*1.1,vz:(R()-.5)*.5,l:.8+R()*.9,s:.012+R()*.012,k:0,add:1,c:[4,1.1,.2],a:1,sw:6,dr:.4})}};
const FW=120,FH=104,S8=8;
P.flames=function(dt){const F=this.fl,g=this.fg;const t=now();const any=this.booms.length;let warm=0;
  if(any||this.hadF){F.fill(0);for(let i=this.booms.length-1;i>=0;i--){const b=this.booms[i],e=t-b.t;if(e>1500){this.booms.splice(i,1);continue}const L=FLAME*TICK;const env=e<60?.75+.25*e/60:e<L*.62?1:Math.max(0,1-(e-L*.62)/(L*.55));const age=clamp(1-e/(L*.95),0,1);const smk=clamp((e-140)/240,0,1)*clamp(1-(e-520)/900,0,1);
      const put=(px,py,v,s)=>{if(px<0||py<0||px>=FW||py>=FH)return;const k=(py*FW+px)*4;const a=v*env*255;if(a>F[k])F[k]=a;const q=v>.05?age*255:0;if(q>F[k+1])F[k+1]=q;const m=s*smk*255;if(m>F[k+2])F[k+2]=m};
      const cx=(b.x+.5)*S8-.5,cy=(b.y+.5)*S8-.5;const big=1+.35*Math.max(0,1-e/160);const r0=5.2*big;for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const d=Math.hypot(x,y)/r0;if(d<1.5)put(Math.round(cx+x),Math.round(cy+y),clamp((1.25-d)*1.6,0,1),clamp((1.45-d)*1.2,0,1))}
      for(let d=1;d<5;d++){const n=b.arms[d];if(!n)continue;const len=(n+.36)*S8*Math.min(1,1-Math.pow(1-Math.min(1,e/95),2.2)+.12);for(let u=2;u<len;u++){const tp=clamp((len-u)/5,0,1),wd=3.35*(.45+.55*Math.sqrt(tp))*(1+.10*Math.sin(u*.8+b.sd+t*.02));for(let v=-4;v<=4;v++){const q=Math.abs(v)/wd;if(q<1.35){const px=Math.round(cx+DX[d]*u+DY[d]*v),py=Math.round(cy+DY[d]*u+DX[d]*v);put(px,py,clamp((1.22-q)*1.7,0,1)*(.86+.14*tp),clamp((1.35-q)*1.2,0,1)*.9)}}}}}
    this.hadF=any;this.tFl.needsUpdate=true}
  // 床と 物を てらす 光
  const src=[];for(const b of this.booms){const e=t-b.t;const L=FLAME*TICK;const k=(e<40?1.5:e<L*.6?1.05:Math.max(0,1.05*(1-(e-L*.6)/(L*.7))))*(.88+.12*Math.sin(t*.05+b.sd)+.06*Math.sin(t*.13));if(k<=.01)continue;src.push([b.x,b.y,k*.80,1,.42,.11]);for(let d=1;d<5;d++)for(let r=1;r<=b.arms[d];r++)if(e>r*12)src.push([b.x+DX[d]*r,b.y+DY[d]*r,k*.42,1,.40,.10])}
  for(const b of this.bombs.values())if(b.hot>.02)src.push([b.g.position.x+7,b.g.position.z+6,b.hot*.38,1,.16,.05]);
  if(src.length||this.hadL){this.hadL=src.length;const C=this.fc||(this.fc=new Float32Array(57*51*3));C.fill(0);for(const[sx,sy,k,cr,cg,cb]of src){const x0=(sx+2.5)*3,y0=(sy+2.5)*3;const rad=k>.5?11:8;for(let y=Math.max(0,Math.ceil(y0-rad));y<=Math.min(50,y0+rad);y++)for(let x=Math.max(0,Math.ceil(x0-rad));x<=Math.min(56,x0+rad);x++){const d2=((x-x0)**2+(y-y0)**2)/9;const m=1-d2*9/(rad*rad);if(m<=0)continue;const v=k*m*m/(.35+d2*1.5);const i=(y*57+x)*3;C[i]+=v*cr;C[i+1]+=v*cg;C[i+2]+=v*cb}}for(let i=0,j=0;i<C.length;i+=3,j+=4){g[j]=Math.min(255,Math.sqrt(C[i]/6)*255);g[j+1]=Math.min(255,Math.sqrt(C[i+1]/6)*255);g[j+2]=Math.min(255,Math.sqrt(C[i+2]/6)*255)}this.tFg.needsUpdate=true}
  // こげ：ゆっくり うすれる
  let ch=0;for(let c=0;c<W*H;c++){if(this.sm[c]>0){this.sm[c]=Math.max(0,this.sm[c]-dt*.022);ch=1}if(this.em[c]>0){this.em[c]=Math.max(0,this.em[c]-dt*.6);ch=1}this.mk[c*4]=this.sm[c]*255;this.mk[c*4+1]=this.em[c]*255}if(ch)this.tMk.needsUpdate=true};
// 小物 1つ
P.prop=function(names){const g=new T.Group(),m=propMats();for(const n of names){const G=this.pg[n];const a=new T.Mesh(G,m.body);g.add(a);if(n!=='band'){g.add(new T.Mesh(G,m.line));const s=new T.Mesh(G,this.pshm||(this.pshm=shMat({},{STAT:1})));s.layers.set(1);g.add(s)}}for(const o of g.children)o.frustumCulled=false;this.scene.add(g);return{g,m}};
// ボムの 場所（すべる・なげられて とぶ・かつがれる）
P.bombAt=function(b,ft){if(b.held)return[b.x,b.y,0];if(b.air){const u=clamp((ft-b.at0)/Math.max(1,b.air-b.at0),0,1);let dx=b.x-b.fx,dy=b.y-b.fy;const d=b.pdir;if(DX[d]&&Math.sign(dx)!==DX[d]&&dx)dx+=DX[d]*(W-2);if(DY[d]&&Math.sign(dy)!==DY[d]&&dy)dy+=DY[d]*(H-2);let x=b.fx+dx*u,y=b.fy+dy*u;const wr=(v,n)=>v<.4?v+n-2:v>n-1.4?v-n+2:v;x=wr(x,W);y=wr(y,H);const n=Math.max(Math.abs(dx),Math.abs(dy));const h0=b.thr?1.15:0;return[x,y,Math.sin(u*Math.PI)*(.7+n*.28)+h0*(1-u)]}
  if(b.mv){const u=clamp((ft-b.mt)/KSTEP,0,1);return[lerp(b.px,b.x,u),lerp(b.py,b.y,u),0]}if(b.bt){const u=clamp((ft-b.bt)/12,0,1);return[lerp(b.px,b.x,u),lerp(b.py,b.y,u),0]}return[b.x,b.y,0]};
// 1コマ：v={s 盤, ft 時刻（コマ・小数）, chars:[…], play}
P.sync=function(v,dt,L){v.chars=L;const s=v.s,ft=v.ft,t=now()/1000,P_=this.parts;const S=this.cur.soft,PR=this.cur.press;
  // ブロック
  S.begin();PR.begin();let oc=0;for(let c=0;c<W*H;c++){const g=s.g[c];const o=g===T_SOFT?255:0;if(this.occ[c*4]!==o){this.occ[c*4]=o;oc=1}
    if(g===T_SOFT){const[a,r]=this.vari(c);S.put(a,vz(c),vy(c),r,0,0)}else if(g===T_PRESS){const[a,r]=this.vari(c);if(this.pr[c]==null)this.pr[c]=t;const u=t-this.pr[c];PR.put(a,vz(c),vy(c),r,0,u<.22?Math.sin(u/.22*Math.PI)*.8*(1-u/.22):0)}}if(oc)this.tOcc.needsUpdate=true;
  // 仕掛け：ベルトの向き・ワープの輪
  {const M=G.map;let q='';if(M){const rv=M.hasBelt?Math.floor(Math.max(0,ft)/BELT_REV)%2:0;q=G.seed+'|'+G.stage+'|'+rv+'|'+(M.hasBelt?1:0);if(q!==this.kq){this.kq=q;const K=this.kd;K.fill(0);if(M.hasBelt)for(let c=0;c<W*H;c++)if(M.belt[c])K[c*4]=beltDir(M.belt[c],Math.max(0,ft))*63.75;for(const w of M.warps)for(const c of[w[1]*W+w[0],w[3]*W+w[2]])K[c*4+2]=255;this.tKd.needsUpdate=true}
   if(dt>0)for(const w of M.warps)for(const[x,y]of[[w[0],w[1]],[w[2],w[3]]])if(R()<dt*16){const a=R()*6.3;P_.add({x:x-7+Math.cos(a)*.36,y:.05,z:y-6+Math.sin(a)*.36,vx:-Math.sin(a)*.5,vy:.9+R()*.8,vz:Math.cos(a)*.5,l:.8+R()*.4,s:.022+R()*.02,k:0,add:1,c:[.35,1.5,3.6],a:1,dr:.3})}}}
  // 落ちてくる 石（着く前から 影と 本体が 見える）
  const k0=Math.floor((ft-SD_TK)/SD_STEP);if(!halted(s))for(let k=Math.max(0,k0);k<k0+6&&k<SPIRAL.length;k++){const c=SPIRAL[k];if(s.g[c]===T_PRESS||s.g[c]===T_HARD)continue;const u=(SD_TK+k*SD_STEP-ft)/46;if(u<0||u>1)continue;const[a,r]=this.vari(c);PR.put(a,vz(c),vy(c),r,u*u*9+u*1.5,0);this.dec(vz(c),vy(c),.62-.2*u,0,null,.75*(1-u*.8));this.dec(vz(c),vy(c),.66,1,[1.6,.25,.12],.8*(1-u)+.15)}
  S.end();PR.end();
  // ボム
  const dg=this.dg;let had=this.dgOn;const val=this.dv||(this.dv=new Float32Array(W*H*2));val.fill(0);let use=0;const seen=new Set();
  for(const b of s.bombs){seen.add(b.id);let o=this.bombs.get(b.id);const ty=(b.gh?'bombg':b.p&&b.rc?'bombpr':b.p?'bombp':b.rc?'bombr':'bomb');if(!o||o.ty!==ty){if(o)o.g.removeFromParent();o=Object.assign(this.prop(ty==='bombg'?[ty]:[ty,'band']),{ty,t:0,r:0,hot:0});this.bombs.set(b.id,o);o.pop=0}
    o.t+=dt;const left=b.held?1e3:b.tk-ft;let[x,y,h]=this.bombAt(b,ft);if(b.air&&!b.held){const q=.5+.5*Math.sin(t*26);this.dec(b.x-7,b.y-6,.50+.05*q,1,[2.6,.75+q*.5,.18],.95)}if(b.held){const c=this.rigs.get(b.held);if(c){const q=c.top;x=q.x+7;y=q.z+6;h=q.y}}const G=o.g;const px=x-7,pz=y-6;if(b.mv||b.air&&!b.held){const dx=px-G.position.x,dz=pz-G.position.z;if(Math.abs(dx)+Math.abs(dz)<1.2){G.rotation.x+=dz*2.4;G.rotation.z-=dx*2.4}if(b.mv&&R()<dt*26)P_.add({x:px-dx*4,y:.12,z:pz-dz*4+.1,vx:(R()-.5)*.6,vy:.3+R()*.4,vz:(R()-.5)*.6,l:.38,s:.10,s1:.30,k:6,c:[.62,.55,.42],a:.42,dr:2})}else{G.rotation.x*=.8;G.rotation.z*=.8}
    G.position.set(px,h,pz);
    // ちぢんで ふくらむ。のこりが 少ないほど 速く・大きく
    const u=b.rc&&!b.held?0:clamp(1-left/FUSE,0,1);o.ph=(o.ph||0)+dt*(7+u*u*17);const pop=o.t<.22?1+.32*Math.sin(o.t/.22*Math.PI)*(1-o.t/.22)-(o.t<.05?(1-o.t/.05)*.6:0):1;const w=Math.sin(o.ph)*(.035+.06*u*u);const fin=left<7&&left>=0?1+(7-left)/7*.28:1;const sc=1.12*pop*fin;G.scale.set(sc*(1+w),sc*(1-w*.8),sc*(1+w));
    const hot=b.held||b.rc?0:Math.pow(clamp(1-left/42,0,1),1.4)*(.6+.4*Math.sin(o.ph*1.4));o.hot=.10+hot*.9;o.m.u.uFlashC.value.setRGB(1.7,.34,.12);o.m.u.uFlash.value=hot*.62;
    this.dec(px,pz,.50-Math.min(.2,h*.06),0,null,.62*(1/(1+h*.8)));
    // 導火線の 火花
    if(!b.rc&&!b.held&&Q.L>0){o.sp=(o.sp||0)+dt*(26+u*40);while(o.sp>1){o.sp--;const a=R()*6.3;P_.add({x:px+.02,y:h+.80*sc,z:pz-.02,vx:Math.cos(a)*(.6+R()*1.4),vy:.8+R()*2,vz:Math.sin(a)*(.6+R()*1.4),l:.14+R()*.18,s:.012+R()*.010,k:1,st:.05,c:[5,3,.9],g:5})}if(R()<dt*6)P_.add({x:px,y:h+.8*sc,z:pz,vx:.1,vy:.6,vz:0,l:.6,s:.05,s1:.16,k:6,c:[.8,.8,.8],a:.25,dr:1})}
    // 火が とどく 所
    if(!b.held&&!b.air){const k=b.rc?.30:.22+.78*Math.pow(clamp(1-left/75,0,1),1.2)*(.78+.22*Math.sin(o.ph*1.2));const red=b.rc?0:clamp(1-left/60,0,1);const bx=b.x,by=b.y;const put=c=>{if(k>val[c*2]){val[c*2]=k;val[c*2+1]=Math.max(val[c*2+1],red)}use=1};put(by*W+bx);for(let d=1;d<5;d++)for(let r=1;r<=b.f;r++){const X=bx+DX[d]*r,Y=by+DY[d]*r;if(X<0||Y<0||X>=W||Y>=H)break;const c=Y*W+X,g=s.g[c];if(g===T_HARD||g===T_PRESS||g===T_SOFT)break;put(c);if(s.bombs.some(q=>q!==b&&!q.air&&q.x===X&&q.y===Y))break}}}
  for(const[k,o]of this.bombs)if(!seen.has(k)){o.g.removeFromParent();this.bombs.delete(k)}
  if(use||had){for(let c=0;c<W*H;c++){const a=val[c*2]*255,b=val[c*2+1]*255;dg[c*4]=a;dg[c*4+1]=b}this.tDg.needsUpdate=true}this.dgOn=use;
  // アイテム
  const li=new Set();for(let c=0;c<W*H;c++){const k=s.it[c];if(!k||s.g[c])continue;const id=c*20+k;li.add(id);let o=this.items.get(id);if(!o){o=Object.assign(this.prop([INAME[k]]),{t:0,c,k});this.items.set(id,o);const C=hex(ITBG[k]);for(let i=0;i<7;i++){const a=R()*6.3;P_.add({x:vz(c),y:.4,z:vy(c),vx:Math.cos(a)*2,vy:1+R()*2,vz:Math.sin(a)*2,l:.45,s:.07,k:2,c:C.map(v=>v*2+.4),dr:3,w:3})}}
    o.t+=dt;const u=o.t,pop=u<.32?1.18*Math.sin(Math.min(1,u/.2)*1.57)-.18*clamp((u-.2)/.12,0,1):1;const bad=k===10;o.g.position.set(vz(c),.36+.05*Math.sin(t*3+c)+(u<.4?Math.sin(u/.4*3.14)*.35:0)+((c/W|0)===H-2?.20:0),vy(c)+((c/W|0)===H-2?-.06:.10));o.g.rotation.set(-.62,.32*Math.sin(t*1.8+c),bad?.08*Math.sin(t*9):0,'XYZ');o.g.scale.setScalar(1.12*pop);const C=hex(ITBG[k]);this.dec(vz(c),vy(c),.40,0,null,.42);this.dec(vz(c),vy(c),.50+.02*Math.sin(t*4+c),1,C.map(v=>v*1.7+.1),bad?.5:.8);if(!bad&&R()<dt*1.5)P_.add({x:vz(c)+(R()-.5)*.7,y:.3+R()*.5,z:vy(c)+(R()-.5)*.6,vx:0,vy:.35,vz:0,l:.6,s:.05,k:2,c:C.map(v=>v*1.6+.7),fi:.15,w:1})}
  for(const[k,o]of this.items)if(!li.has(k)){o.g.removeFromParent();this.items.delete(k)}
  // キャラ
  const lc=new Set();for(const q of v.chars){lc.add(q.pid);this.chr(q,dt,t)}for(const[k,o]of this.rigs)if(!lc.has(k)){o.free();this.rigs.delete(k)}
  this.updBrk(dt);this.flames(dt)};
P.rig=function(q){let r=this.rigs.get(q.pid);if(!r||r.who!==q.who){if(r)r.free();r=new Rig(this.chars,q.who,Q.L<2);r.tilt=new T.Group();r.tilt.rotation.x=TILT;r.tilt.add(r.g);r.tilt.scale.setScalar(CS);this.scene.add(r.tilt);r.m.u.uZb.value=.55;r.top=new T.Vector3();this.rigs.set(q.pid,r);r.yaw=0;r.exb='n';r.bo=0}return r};
P.chr=function(q,dt,t){const r=this.rig(q);if(q.al&&r.dd){r.dd=0;r.act=null;r.expr('happy',1.2);this.dead[q.pid]=0;r.tilt.visible=true}
  const X=q.x-7,Z=q.y-6;let y=0;const dead=!q.al;if(dead&&!q.gh){if(!r.dd){r.dd=.0001;r.play('die');r.expr('ko',99);r.dx=X;r.dz=Z}r.dd+=dt;const k=r.dd;r.tilt.position.set(r.dx,0,r.dz);const f=clamp((k-1.35)/.3,0,1);r.tilt.scale.setScalar(CS*(1-f));if(f>=1&&!r.gone){r.gone=1;for(let i=0;i<9;i++){const a=i/9*6.3;this.parts.add({x:r.dx,y:.35,z:r.dz,vx:Math.cos(a)*1.6,vy:.7,vz:Math.sin(a)*1.6,l:.55,s:.14,s1:.34,k:6,c:[.95,.95,1],a:.7,dr:3})}}if(!r.gone)this.dec(r.dx,r.dz,.44*(1-f),0,null,.5);r.tilt.visible=!r.gone;r.m.u.uFlash.value=k<.12?.9:0;r.m.u.uFlashC.value.setRGB(1.3,1.1,.8);r.g.rotation.y+=(YAW[3]-r.g.rotation.y)*Math.min(1,dt*10);r.update(dt,{});return}
  r.gone=0;const tg=q.win?0:YAW[q.d]??0;let d=tg-r.g.rotation.y;d-=Math.round(d/6.2832)*6.2832;r.g.rotation.y+=d*Math.min(1,dt*18);
  const mv=q.mv?1:0;if(q.win){r.g.rotation.y+=(0-r.g.rotation.y)*Math.min(1,dt*12)}
  const sp=q.gh?.75:1;r.tilt.scale.setScalar(CS*sp);r.tilt.position.set(X,y,Z);r.update(dt,{speed:mv&&!q.slip?1:mv*.3,cad:10+(q.spd||0)*1.1,carry:q.carry,slide:q.slip?1:0,up:.24});
  // 足あとの 土ぼこり
  if(mv&&!q.gh){r.st=(r.st||0)+dt*(q.slip?16:7);if(r.st>1){r.st=0;this.parts.add({x:X-DX[q.d]*.2+(R()-.5)*.15,y:.06,z:Z-DY[q.d]*.2+.05,vx:-DX[q.d]*.5+(R()-.5)*.3,vy:.25+R()*.25,vz:-DY[q.d]*.5,l:.4,s:.07,s1:.20,k:6,c:q.ice?[.9,.96,1]:[.66,.58,.42],a:.38,dr:2})}}
  const u=r.m.u;u.uGhost.value=q.gh?.5:(q.iv&&Math.sin(t*26)>0?.5:0);if(q.cu){u.uFlashC.value.setRGB(.42,.12,.62);u.uFlash.value=.30+.18*Math.sin(t*9);if(R()<dt*8)this.parts.add({x:X+(R()-.5)*.5,y:.7+R()*.4,z:Z,vx:(R()-.5)*.3,vy:.6,vz:0,l:.7,s:.10,s1:.24,k:6,c:[.42,.18,.62],a:.6})}else{const f=r.fl||0;r.fl=Math.max(0,f-dt*4);u.uFlashC.value.setRGB(...(r.flc||[1.3,1.2,1]));u.uFlash.value=f*.75}
  // 今の ようすに 合う 顔
  const base=q.cu?'angry':q.danger?'shock':q.carry?'grin':'n';if(r.exT<=0&&r.ex!==base&&!r.hold)r.expr(base,0);if(r.exb!==base&&r.exT>50){}r.exb=base;
  r.top.set(X,.98*CS*sp,Z-.42);if(q.gh){return}
  this.dec(X,Z,.44,0,null,.55);this.dec(X,Z,q.me?.56:.47,q.me?2:1,hex(q.col).map(v=>v*1.7+.03),q.me?1:.55)};
