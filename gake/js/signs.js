// 「いま何をしているか」を 形と色で 見せる物：石の結界（守り）・残像（回避）・体のふち光
// 色の約束　守り＝人の色／回避＝青白／つかみ＝緑／つよ＝橙／必殺＝闘士の色／奥義＝金
import * as T from './three.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v;
export class Ward{
 constructor(scene){this.s=0;this.hitT=9;this.age=9;this.u={c:{value:new T.Color()},g:{value:1},w:{value:0},t:{value:0},h:{value:V(0,0,1)},ht:{value:9},a:{value:0}};
  this.m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:this.u,vertexShader:'varying vec3 n,o;void main(){o=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 n,o;uniform vec3 c,h;uniform float g,w,t,ht,a;
   vec3 hs(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
   void main(){float f=1.-abs(n.z);vec3 p=o*2.6;vec3 i=floor(p),q=fract(p);float a1=9.,a2=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 k=vec3(x,y,z);vec3 r=k+hs(i+k)-q;float d=dot(r,r);if(d<a1){a2=a1;a1=d;}else if(d<a2)a2=d;}float e=sqrt(a2)-sqrt(a1);
    float seam=1.-smoothstep(.0,.05,e);float ck=1.-smoothstep(.0,.02+.10*(1.-g),e);
    vec3 k=mix(c,vec3(1.,.10,.04),smoothstep(.45,.2,g));k=mix(k,vec3(1.),w);
    float rim=pow(f,2.4);float d=distance(normalize(o),h);float rip=exp(-pow((d-ht*3.2)*7.,2.))*max(0.,1.-ht*1.6);float near=exp(-d*d*5.)*max(0.,1.-ht*3.5);
    vec3 col=k*(.10+rim*1.7+seam*(.10+.35*rim))+k*rip*2.2+vec3(1.6,1.5,1.3)*near+vec3(1.)*w*(.25+rim);
    float al=.13+rim*.62+seam*.10;vec3 dark=vec3(.02);float cr=ck*(1.-g)*.95;col=mix(col,dark+k*.25,cr);al=mix(al,.80,cr);
    gl_FragColor=vec4(col*al*a,al*a*.72);}`});
  this.o=new T.Mesh(new T.SphereGeometry(1,40,28),this.m);this.o.renderOrder=6;this.o.frustumCulled=false;this.o.visible=false;scene.add(this.o);}
 hit(x,y){const p=this.o.position;this.u.h.value.set((x-p.x)/this.o.scale.x,(y-p.y)/this.o.scale.y,.55).normalize();this.hitT=0;}
 update(f,dt,col){const on=f&&f.st==='guard';if(on&&!this.on)this.age=0;this.on=on;this.age+=dt;this.hitT+=dt;const T1=on?1:0;this.s+=(T1-this.s)*(1-Math.exp(-dt*(on?38:24)));const v=this.s>.03&&f&&f.st!=='out'&&f.st!=='stun';this.o.visible=v;if(!v){this.s=on?this.s:0;return;}
  const g=cl(f.guard/100,0,1),k=f.c.h/1.8,pop=1+.22*Math.exp(-this.age*18)-.10*Math.exp(-this.hitT*14),r=(.80+.36*g)*k*pop*(.55+.45*this.s);this.o.position.set(f.x,f.y+.93*k,0);this.o.scale.set(r*.92,r*1.06,r*.92);this.o.rotation.y+=dt*.25;
  const u=this.u;u.c.value.copy(col);u.g.value=g;u.ht.value=this.hitT;u.w.value=f.st==='guard'&&f.pOk&&f.t<=6?1:Math.max(0,u.w.value-dt*7);u.a.value=this.s*(g<.35?.8+.2*Math.sin(this.age*26):1);}
 free(s){s.remove(this.o);this.o.geometry.dispose();this.m.dispose();}
}
// 残像：その瞬間の 骨の形を うつし取って うすく 残す
export class Ghosts{
 constructor(sk,scene){this.sc=scene;this.sk=sk;this.L=[];this.k=0;for(let i=0;i<5;i++){const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false});const u={ga:{value:0},gc:{value:new T.Color(.45,.85,1.5)}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 objectNormal2=normal;').replace('#include <skinning_vertex>','#include <skinning_vertex>\nmat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;gN=normalize(normalMatrix*(sm*vec4(objectNormal2,0.)).xyz);');s.fragmentShader='uniform float ga;uniform vec3 gc;varying vec3 gN;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float r=pow(1.-abs(normalize(gN).z),1.6);gl_FragColor=vec4(gc*(.16+1.5*r),ga*(.22+.78*r));');};
   const g=new T.SkinnedMesh(sk.geometry,m);g.bindMode='detached';g.bindMatrix.copy(sk.bindMatrix);g.bindMatrixInverse.identity();g.frustumCulled=false;g.matrixAutoUpdate=false;g.visible=false;g.renderOrder=2;const S=new T.Skeleton(sk.skeleton.bones,sk.skeleton.boneInverses);S.update=()=>{};S.computeBoneTexture();g.skeleton=S;g.updateMatrixWorld=()=>{};scene.add(g);this.L.push({g,u,S,t:9,life:1});}}
 snap(c,a=.8,life=.3){const q=this.L[this.k=(this.k+1)%5];this.sk.skeleton.update();q.S.boneMatrices.set(this.sk.skeleton.boneMatrices);q.S.boneTexture.needsUpdate=true;q.t=0;q.life=life;q.a=a;q.u.gc.value.setRGB(...c);q.g.visible=true;}
 update(dt){for(const q of this.L){if(!q.g.visible)continue;q.t+=dt;const k=1-q.t/q.life;if(k<=0){q.g.visible=false;continue;}q.u.ga.value=q.a*k;}}
 free(){for(const q of this.L){this.sc.remove(q.g);q.g.material.dispose();q.S.dispose();}}
}
