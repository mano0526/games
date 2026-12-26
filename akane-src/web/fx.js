// 煙・炎・飛行機雲・曳光弾・破片
import {T,V3,R,U,COMMON,DEPTH,uDz,tex,clamp,lerp,rnd} from './core.js';
import {W} from './world.js';
const MAX=5200;
const cam_=new T.PerspectiveCamera();
export const FX={P:[],beams:[],scene:new T.Scene(),rib:[],tr:[],deb:[],lights:[],
 async load(){const [ec,ea,pc,pa]=await Promise.all(['tex/exp_c.webp','tex/exp_a.webp','tex/puff_c.webp','tex/puff_a.webp'].map(u=>tex(u,{anisotropy:1})));
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  const at=(n,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array(MAX*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a.array};this.A=at('a',4);this.B=at('b',4);this.C=at('c',4);g.instanceCount=0;this.g=g;
  const dep={tDepth:{value:null},uDz,tCl:{value:null},tCd:{value:null},uTx:{value:new T.Vector2()}};this.dep=dep;
  // a=位置,大きさ  b=回転,こま(0-1),種類,濃さ  c=色,光る強さ
  const CLIP=DEPTH+`uniform sampler2D tCl,tCd;uniform vec2 uTx;float vis(float d,float soft){vec2 u=gl_FragCoord.xy*uTx;float z=viewDist(u);float s=clamp((z-d)/soft,0.,1.);float cd=texture(tCd,u).r*1000.;float t=texture(tCl,u).a;return s*mix(1.,t,smoothstep(cd*.75,cd*1.1,d));}`;
  this.m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,...dep,ec:{value:ec},ea:{value:ea},pc:{value:pc},pa:{value:pa}},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:COMMON+`in vec4 a,b,c;out vec2 vUv;flat out vec4 vB,vC;out float vD;flat out vec3 vL;flat out vec2 vS;void main(){vec4 p=viewMatrix*vec4(a.xyz,1.);float s=sin(b.x),k=cos(b.x);vec2 q=vec2(k*position.x-s*position.y,s*position.x+k*position.y)*a.w;p.xy+=q;vUv=position.xy*.5+.5;vB=b;vC=c;vD=-p.z;gl_Position=projectionMatrix*p;
    vec3 sv=(viewMatrix*vec4(uSun,0.)).xyz;vL=vec3(k*sv.x+s*sv.y,-s*sv.x+k*sv.y,sv.z);float sh=cloudShadow(a.xyz);float f=1.-exp(-fogTau(uCam,normalize(a.xyz-uCam),length(a.xyz-uCam)));vS=vec2(sh,f);}`,
   fragmentShader:COMMON+CLIP+`uniform sampler2D ec,ea,pc,pa;in vec2 vUv;flat in vec4 vB,vC;in float vD;flat in vec3 vL;flat in vec2 vS;out vec4 o;
    vec4 cell(sampler2D c,sampler2D a,float f){f=clamp(f,0.,.9999)*63.;float i=floor(f),k=f-i;vec2 u=vec2(vUv.x,1.-vUv.y);vec2 g0=vec2(mod(i,8.),floor(i/8.)),g1=vec2(mod(i+1.,8.),floor((i+1.)/8.));vec2 u0=(g0+clamp(u,.004,.996))/8.,u1=(g1+clamp(u,.004,.996))/8.;return mix(vec4(texture(c,u0).rgb,texture(a,u0).r),vec4(texture(c,u1).rgb,texture(a,u1).r),k);}
    void main(){float k=vB.z;if(k>2.5){vec2 q=vUv*2.-1.;float r=length(q);float e=k>3.5?exp(-r*r*5.)*(1.-r):smoothstep(1.,.75,r)*smoothstep(.55,.95,r);if(r>1.)discard;float v=vis(vD,k>3.5?2.:8.);o=vec4(vC.rgb*vC.a*e*vB.w*v,0.);return;}
     vec4 t=k<.5?cell(ec,ea,vB.y):cell(pc,pa,vB.y);float al=t.a*vB.w;if(al<.003)discard;
     // 光の向き：絵は 左上から 当てて 作ってあるので、裏返しと まるみの法線で 合わせる
     vec2 q=vUv*2.-1.;vec3 n=normalize(vec3(q*1.1,sqrt(max(.05,1.-dot(q,q)*.8))));float ln=dot(n,normalize(vL))*.5+.5;float back=pow(sat(-vL.z),3.);float L=mix(t.r,1.,.15)*(.30+.95*ln*ln)+back*(1.-t.a)*1.1;
     vec3 col=vC.rgb*(uSunCol/PI*L*vS.x*.95+mix(uGnd,uAmb,.72)*(.45+.65*t.g));vec3 fd=vec3(0);if(k<.5){float f=t.b;f=f/(1.001-f)*.8;fd=vec3(1.,.36,.075)*f*7.+vec3(1.,.75,.35)*f*f*5.;fd*=vC.a*smoothstep(.62,.22,vB.y)*smoothstep(.04,.55,t.a);}
     vec3 fg=skyLut(normalize(vec3(uSun.x,.05,uSun.z)))*.5+uAmb*.4;col=mix(col,fg,vS.y);float v=vis(vD,k<.5?14.:6.)*smoothstep(1.5,7.,vD);o=vec4((col*al+fd*vB.w*mix(1.,.6,vS.y))*v,al*v);}`});
  const q=new T.Mesh(g,this.m);q.frustumCulled=false;q.renderOrder=1;this.scene.add(q);
  // リボン（翼の先の すじ・弾の跡）
  const RN=6000;this.RN=RN;const rg=this.rg=new T.BufferGeometry();const ra=(n,s)=>{const a=new T.BufferAttribute(new Float32Array(RN*s),s);a.setUsage(T.DynamicDrawUsage);rg.setAttribute(n,a);return a.array};this.rp=ra('position',3);this.rt=ra('t',3);this.rc=ra('c',4);const ix=new Uint16Array(RN*3);this.ri=ix;rg.setIndex(new T.BufferAttribute(ix,1));rg.index.setUsage(T.DynamicDrawUsage);
  this.rm=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,...dep},side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:COMMON+`in vec3 t;in vec4 c;out vec4 vC;out float vX;out float vD;void main(){vec3 V=normalize(position-uCam);vec3 s=normalize(cross(t,V)+1e-6);float w=length(t);float d=length(position-uCam);w=max(w,d*.0007);vec4 p=viewMatrix*vec4(position+s*w*(gl_VertexID%2==0?1.:-1.),1.);vX=gl_VertexID%2==0?1.:-1.;vC=c;vC*=smoothstep(8.,46.,-p.z);vD=-p.z;gl_Position=projectionMatrix*p;}`,
   fragmentShader:COMMON+CLIP+`in vec4 vC;in float vX,vD;out vec4 o;void main(){float e=1.-vX*vX;float v=vis(vD,3.);if(vC.a>=0.){vec3 k=uSunCol*.16+uAmb*.9;float a=vC.a*e*v;o=vec4(k*vC.rgb*a,a);}else o=vec4(vC.rgb*pow(e,1.5)*v*-vC.a,0.);}`});
  const r=new T.Mesh(rg,this.rm);r.frustumCulled=false;this.scene.add(r);
  // 破片
  this.dg=new T.InstancedMesh(new T.TetrahedronGeometry(.5,0),new T.MeshStandardMaterial({color:0x2a2a2c,roughness:.6,metalness:.7}),220);this.dg.frustumCulled=false;this.dg.count=0},
 add(o){if(this.P.length>=MAX){let j=0;for(let i=1;i<40;i++){const k=(Math.random()*this.P.length)|0;if(this.P[k].t/this.P[k].l>this.P[j].t/this.P[j].l)j=k}this.P[j]=o;}else this.P.push(o);o.t??=0;o.rot??=rnd(6.28);o.vr??=rnd(-.2,.2);o.a??=1;o.col??=[.6,.6,.6];o.k??=1;o.e??=0;o.drag??=.6;return o},
 clear(){this.P.length=0;this.rib.length=0;this.tr.length=0;this.deb.length=0},
 // 煙ひとつ
 puff(p,v,s0,s1,l,col,a,f0=.25,f1=.95){return this.add({x:p.x,y:p.y,z:p.z,vx:v.x,vy:v.y,vz:v.z,s0,s1,l,col,a,f0,f1,k:1})},
 glow(p,v,s,l,col,e){return this.add({x:p.x,y:p.y,z:p.z,vx:v.x,vy:v.y,vz:v.z,s0:s,s1:s*.5,l,col,a:1,e,k:4,f0:0,f1:0})},
 explode(p,s=1,o={}){const v=o.v||new V3(),d=o.dark??.10;this.add({x:p.x,y:p.y,z:p.z,vx:v.x*.35,vy:v.y*.35+3,vz:v.z*.35,s0:11*s,s1:23*s,l:2.6*Math.sqrt(s),col:[d,d*.93,d*.86],a:1,e:1.5,k:0,f0:.02,f1:1,drag:1.2});
  for(let i=0;i<4;i++){const q=new V3().randomDirection();this.add({x:p.x+q.x*5*s,y:p.y+q.y*5*s,z:p.z+q.z*5*s,vx:v.x*.3+q.x*20*s,vy:v.y*.3+q.y*20*s,vz:v.z*.3+q.z*20*s,s0:5*s,s1:rnd(12,18)*s,l:rnd(1.5,2.8)*Math.sqrt(s),col:[d,d*.93,d*.86],a:.95,e:1.2,k:0,f0:.03,f1:1,drag:1.6,t:-i*.05})}
  this.add({x:p.x,y:p.y,z:p.z,vx:v.x*.3,vy:v.y*.3,vz:v.z*.3,s0:26*s,s1:50*s,l:.16,col:[1,.72,.4],a:1,e:7,k:4,f0:0,f1:0});this.add({x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,s0:6*s,s1:80*s,l:.42,col:[1,.85,.7],a:.16,e:1,k:3,f0:0,f1:0});
  for(let i=0;i<5;i++){const q=new V3().randomDirection(),c=d*rnd(.8,1.5);this.add({x:p.x+q.x*6*s,y:p.y+q.y*5*s,z:p.z+q.z*6*s,vx:v.x*.33+q.x*7*s,vy:v.y*.33+q.y*5*s+2,vz:v.z*.33+q.z*7*s,s0:7*s,s1:rnd(20,30)*s,l:rnd(4.5,7.5)*Math.sqrt(s),col:[c,c*.95,c*.9],a:.8,k:1,f0:.03,f1:.95,drag:1.4,t:-.28-i*.04})}
  for(let i=0;i<(o.n??16);i++)this.debris(p,v,s);this.lights.push({p:p.clone(),t:0,l:.5,s})},
 debris(p,v,s=1){if(this.deb.length>210)this.deb.shift();const q=new V3().randomDirection().multiplyScalar(rnd(15,75)*Math.sqrt(s));this.deb.push({p:p.clone(),v:q.addScaledVector(v,.55),s:rnd(.25,1.1)*Math.sqrt(s),t:0,l:rnd(2,5),ax:new V3().randomDirection(),w:rnd(4,18),hot:Math.random()<.45,e:0})},
 // 撃たれた時の 火花
 spark(p,v,n=8){for(let i=0;i<n;i++){const q=new V3().randomDirection().multiplyScalar(rnd(10,45));this.tr.push({p:p.clone(),v:q.addScaledVector(v,.8),t:0,l:rnd(.12,.4),w:.05,c:[1,.62,.25],e:9,k:.05,g:30})}this.glow(p,v,rnd(1.5,2.6),.09,[1,.7,.4],9)},
 tracer(p,v,l,c,own){this.tr.push({p:p.clone(),v:v.clone(),t:0,l,w:.09,c:c||[1,.55,.2],e:14,k:.028,g:0,own})},
 flare(p,v){this.tr.push({p:p.clone(),v:v,t:0,l:2.1,w:.28,c:[1,.85,.6],e:0,k:.02,g:22,fl:0})},
 ribbon(o){const r={pts:[],l:o.l||2,w0:o.w0||.05,w1:o.w1||.6,a:o.a||.5,col:o.col||[1,1,1],on:true,...o};this.rib.push(r);return r},
 step(dt){const P=this.P;for(let i=P.length-1;i>=0;i--){const o=P[i];o.t+=dt;if(o.t>=o.l){P[i]=P[P.length-1];P.pop();continue}if(o.t<0)continue;const d=Math.exp(-o.drag*dt);o.vx*=d;o.vy*=d;o.vz*=d;o.x+=(o.vx+2.5)*dt;o.y+=o.vy*dt;if(o.g)o.vy-=o.g*dt;o.z+=(o.vz-1)*dt;o.rot+=o.vr*dt}
  for(let i=this.tr.length-1;i>=0;i--){const o=this.tr[i];o.t+=dt;if(o.t>o.l){this.tr.splice(i,1);continue}if(o.b?.g)o.v.copy(o.b.v);o.v.y-=o.g*dt;o.p.addScaledVector(o.v,dt);if(o.b?.gone){o.t=o.l;continue}if(o.fl!==undefined){o.v.multiplyScalar(Math.exp(-.9*dt));this.glow(o.p,o.v,5.5*(1-o.t/o.l*.6),.05,[1,.80,.55],16);if((o.fl-=dt)<0){o.fl=.035;this.puff(o.p,new V3(),1,6,1.8,[.8,.79,.78],.5,.1,.9)}}}
  for(let i=this.deb.length-1;i>=0;i--){const o=this.deb[i];o.t+=dt;if(o.t>o.l||o.p.y<W.g(o.p.x,o.p.z)){this.deb.splice(i,1);continue}o.v.multiplyScalar(Math.exp(-.35*dt));o.v.y-=9.8*dt;o.p.addScaledVector(o.v,dt);if(o.hot&&(o.e-=dt)<0){o.e=.045;this.puff(o.p,new V3(),.5*o.s,3*o.s,1.1,[.10,.09,.085],.55*(1-o.t/o.l));if(o.t<o.l*.6)this.glow(o.p,o.v,1.3*o.s,.07,[1,.45,.12],5)}}
  for(let i=this.rib.length-1;i>=0;i--){const r=this.rib[i];for(const q of r.pts)q.t+=dt;while(r.pts.length&&r.pts[0].t>r.l)r.pts.shift();if(!r.on&&!r.pts.length)this.rib.splice(i,1)}
  for(let i=this.lights.length-1;i>=0;i--){const l=this.lights[i];l.t+=dt;if(l.t>l.l)this.lights.splice(i,1)}},
 rpt(r,p,a){const n=r.pts.length;if(n>1){const q=r.pts[n-2].p;if(q.distanceToSquared(p)<(r.gap||36)){r.pts[n-1].p.copy(p);r.pts[n-1].a=a;r.pts[n-1].t=0;return}}r.pts.push({p:p.clone(),t:0,a});if(r.pts.length>(r.max||140))r.pts.shift()},
 fill(cam){const c=cam.position,P=this.P;for(const o of P){const x=o.x-c.x,y=o.y-c.y,z=o.z-c.z;o.d=x*x+y*y+z*z}P.sort((a,b)=>b.d-a.d);let n=0;const A=this.A,B=this.B,C=this.C;for(const o of P){if(o.t<0)continue;const u=o.t/o.l,i=n*4;A[i]=o.x;A[i+1]=o.y;A[i+2]=o.z;const e=1-(1-u)**2.2;A[i+3]=o.s0+(o.s1-o.s0)*(o.k===4?u:e);B[i]=o.rot;B[i+1]=o.k===0?o.f0+(o.f1-o.f0)*u**.8:o.f0+(o.f1-o.f0)*u;B[i+2]=o.k;B[i+3]=o.a*(o.k===0?1-Math.max(0,(u-.7)/.3):o.k===1?Math.min(1,u*14+.25)*(1-u)**1.15:(1-u)**1.5);C[i]=o.col[0];C[i+1]=o.col[1];C[i+2]=o.col[2];C[i+3]=o.e;n++}
  this.g.instanceCount=n;for(const k of'abc'){const a=this.g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}
  let v=0,ix=0;const rp=this.rp,rt=this.rt,rc=this.rc,ri=this.ri,N=this.RN-4;const put=(p,tx,ty,tz,w,c,a)=>{const l=Math.hypot(tx,ty,tz)||1;for(let s=0;s<2;s++){const i=v*3;rp[i]=p.x;rp[i+1]=p.y;rp[i+2]=p.z;rt[i]=tx/l*w;rt[i+1]=ty/l*w;rt[i+2]=tz/l*w;const j=v*4;rc[j]=c[0];rc[j+1]=c[1];rc[j+2]=c[2];rc[j+3]=a;v++}};
  for(const r of this.rib){const q=r.pts,m=q.length;if(m<2)continue;for(let i=0;i<m;i++){if(v>N)break;const a=q[Math.max(0,i-1)].p,b=q[Math.min(m-1,i+1)].p,u=q[i].t/r.l;if(i){ri[ix++]=v-2;ri[ix++]=v-1;ri[ix++]=v;ri[ix++]=v-1;ri[ix++]=v+1;ri[ix++]=v}put(q[i].p,b.x-a.x,b.y-a.y,b.z-a.z,lerp(r.w0,r.w1,Math.sqrt(u)),r.col,Math.max(0,q[i].a*r.a*(1-u)**1.4))}}
  for(const b of this.beams){for(let i=0;i<=24;i++){const u=(i/24)**2;const q=new V3().copy(b.a).addScaledVector(b.d,b.l*u);if(i){ri[ix++]=v-2;ri[ix++]=v-1;ri[ix++]=v;ri[ix++]=v-1;ri[ix++]=v+1;ri[ix++]=v}put(q,b.d.x,b.d.y,b.d.z,b.w,b.c,-b.e*(1-u*.5))}}
  const e=new V3();for(const o of this.tr){if(v>N||ix>ri.length-8)break;if(o.air){const f=Math.min(1,o.t*7)*Math.min(1,(o.l-o.t)*5);const L=.026;e.copy(o.p).addScaledVector(o.air,-L);put(e,o.air.x,o.air.y,o.air.z,o.w,o.c,-.05*f);put(o.p,o.air.x,o.air.y,o.air.z,o.w,o.c,-o.e*f);ri[ix++]=v-4;ri[ix++]=v-3;ri[ix++]=v-2;ri[ix++]=v-3;ri[ix++]=v-1;ri[ix++]=v-2;continue}const k=Math.min(o.k,o.t);const f=1-o.t/o.l*.5;e.copy(o.p).addScaledVector(o.v,-k);put(e,o.v.x,o.v.y,o.v.z,o.w*.4,o.c,-o.e*f*.25);put(o.p,o.v.x,o.v.y,o.v.z,o.w,o.c,-o.e*f);ri[ix++]=v-4;ri[ix++]=v-3;ri[ix++]=v-2;ri[ix++]=v-3;ri[ix++]=v-1;ri[ix++]=v-2}
  this.rg.setDrawRange(0,ix);for(const k of['position','t','c']){const a=this.rg.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,v*a.itemSize);a.needsUpdate=true}this.rg.index.clearUpdateRanges();this.rg.index.addUpdateRange(0,ix);this.rg.index.needsUpdate=true;
  const M=new T.Matrix4(),Q=new T.Quaternion(),S=new V3();this.deb.forEach((o,i)=>{Q.setFromAxisAngle(o.ax,o.t*o.w);S.set(o.s,o.s*.18,o.s*.7);M.compose(o.p,Q,S);this.dg.setMatrixAt(i,M)});this.dg.count=this.deb.length;this.dg.instanceMatrix.needsUpdate=true},
 draw(target,depth,k,cam){const d=this.dep;d.tDepth.value=depth;d.tCl.value=k.textures[0];d.tCd.value=k.textures[1];d.uTx.value.set(1/target.width,1/target.height);R.r.setRenderTarget(target);R.r.render(this.scene,cam)}};
