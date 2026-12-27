// 人：骨・姿・アニメ調の 陰影と りんかく
import {T,U,mat,dmat,lerp,cl} from './gfx.js';import * as Q from './glsl.js';import {loadBin} from './world.js';import {drawFace,EX} from './face.js';
export {EX};const V3=T.Vector3,Qn=T.Quaternion,M4=T.Matrix4;const NB=22;
const VH=`${Q.CONST}in vec3 position;in vec4 aN;in vec4 aS;in vec4 aI;in vec4 aW;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec4 uBn[${NB*3}];uniform vec3 uCam;uniform float uOl;out vec3 vP,vN,vL,vF;out vec3 vS;flat out int vK;
void main(){ivec4 I=ivec4(aI+.5);vec4 r0=vec4(0.),r1=r0,r2=r0;for(int i=0;i<4;i++){float w=aW[i];if(w>0.){r0+=uBn[I[i]*3]*w;r1+=uBn[I[i]*3+1]*w;r2+=uBn[I[i]*3+2]*w;}}
 vK=int(aS.x*255.+.5);vec3 n=aN.xyz;if(vK==10)n=normalize(mix(n,normalize(vec3(position.x,(position.y-1.45)*.55,position.z+.06)),.80));vec4 p=vec4(position,1.);vec3 w=vec3(dot(r0,p),dot(r1,p),dot(r2,p));n=normalize(vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n)));vF=normalize(vec3(r0.z,r1.z,r2.z));
 vP=(modelMatrix*vec4(w,1.)).xyz;vN=normalize(mat3(modelMatrix)*n);vF=mat3(modelMatrix)*vF;if(uOl>0.){float d=length(vP-uCam);vec3 on=normalize(mat3(modelMatrix)*vec3(dot(r0.xyz,aN.xyz),dot(r1.xyz,aN.xyz),dot(r2.xyz,aN.xyz)));vP+=on*(vK==10?.55:1.)*min(.0007+d*.00042,.006);}vL=position;vS=aS.yzw;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FH=(o)=>`${Q.CONST}#define SHN 6
${Q.LIB}in vec3 vP,vN,vL,vF;in vec3 vS;flat in int vK;uniform vec3 uPa[12];uniform sampler2D tFc;uniform vec2 uFx;uniform float uNear;uniform int uPt;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
// 服の がら（立ち姿の 場所から 計算する。形を かえなくても 服ごとに ちがって 見える）
float ln_(float x,float w){float f=fwidth(x)+.0004;return 1.-smoothstep(w-f,w+f,abs(x));}
vec3 gara(int k,vec3 al){float y=vL.y,an=atan(vL.x,vL.z),ax=abs(vL.x);vec3 wh=vec3(.90,.87,.80);
 if(uPt==0){if(k==3)al=mix(al,wh,max(ln_(y-.632,.005),ln_(y-.650,.0022))*.95);if(k==9)al=mix(al,wh,ln_(y-.335,.004));}
 else if(uPt==1){if(k==2){if(y<.882&&ax<.165)al*=.80+.20*smoothstep(-.4,.4,sin(an*70.));if(ax<.150)al=mix(al,wh,max(ln_(y-1.075,.010),ln_(y-1.043,.004))*.95);}if(k==3)al=mix(al,wh,ln_(an-1.57,.05)*0.+max(ln_(y-.425,.004),0.)*.8);}
 else if(uPt==2){if(k==2){float t=max(ln_(y-.545,.007),ln_(y-.570,.0025));vec2 q=vec2(y>1.03?vL.x*24.:an*4.6,y*21.);q.x+=.5*mod(floor(q.y),2.);vec2 d=fract(q)-.5;float r=length(d*vec2(1.,1.));float f=fwidth(q.y)*.9;t=max(t,(1.-smoothstep(.15-f,.15+f,r))*step(.59,y)*.9*smoothstep(.6,.2,f));al=mix(al,wh,t);}}
 else if(uPt==3){if(k==8)al=mix(al,vec3(.045,.08,.17),ln_(fract(y*21.)-.5,.17)*step(y,1.27));if(k==2){al=mix(al,vec3(.80,.52,.10),max(ln_(y-1.150,.0)*0.,0.));}}
 else if(uPt==4){if(k==8)al=mix(al,wh,ln_(fract(y*26.)-.5,.20));if(k==3)al=mix(al,vec3(.75,.42,.10),ln_(fract(y*90.)-.5,.3)*(ln_(ax-.147,.0012)*step(y,.86)+ln_(y-1.188,.0)*0.));}
 else if(uPt==5){if(k==2&&ax<.150){float w=.010*sin(vL.x*62.);al=mix(al,wh,max(max(ln_(y-1.130-w,.009),ln_(y-1.098-w,.0045)),ln_(y-1.074-w,.002)));}if(k==3)al=mix(al,vec3(.02,.20,.28),ln_(y-.112,.004));}
 else if(uPt==6){if(k==2){vec2 q=vec2(an*1.75+(ax>.17?vL.z*9.:0.),y*9.);q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),d=(fract(q)-.5)*vec2(1.,1.);float h=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5);d-=vec2(h-.5,fract(h*7.)-.5)*.3;float a=atan(d.y,d.x)+h*6.,r=length(d);float R=.25*(.72+.28*abs(cos(a*2.5)));float f=fwidth(q.y);float t=1.-smoothstep(R-f,R+f,r);vec3 c=h>.55?wh:h>.25?vec3(.78,.28,.36):vec3(.80,.60,.20);c=mix(c,vec3(.80,.55,.12),1.-smoothstep(.05-f*.5,.05+f*.5,r));al=mix(al,c,t*smoothstep(.5,.2,f));}}
 else if(uPt==7){if(k==3){float u=an*3.4,v=y*13.;float a=ln_(fract(u)-.5,.16),b=ln_(fract(v)-.5,.16);al*=1.-.34*(a+b)*.8;al=mix(al,wh,max(ln_(fract(u)-.12,.025),ln_(fract(v)-.12,.025))*.55);}if(k==2)al*=.90+.10*smoothstep(-.6,.6,sin((ax>.17?dot(vL.xy,vec2(.55,.8)):an*.13)*620.)*smoothstep(1.,.3,fwidth(ax>.17?dot(vL.xy,vec2(.55,.8)):an*.13)*200.));}
 return al;}
void main(){${`if(uNear>0.&&ign(gl_FragCoord.xy)<uNear)discard;`}int k=vK;vec3 al=uPa[k==10?0:min(k,11)];al*=al;${o?'':'if(k!=0&&k!=10&&k!=1)al=gara(k,al);'}al=mix(vec3(dot(al,vec3(.3,.6,.1))),al,k==10||k==0?1.:.80);vec3 V=normalize(uCam-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;vec4 va;vec3 vd;vol(vP,va,vd);
${o?` vec3 E=irr(vec3(0.,.6,0.))*va.a+uSunC*.18+va.rgb*uLa*.6;al=k==10||k==0?vec3(.30,.10,.07):al*.16+vec3(.012,.006,.010);o0=vec4(al*E/PI*1.3,0.);o1=vec4(oct(N),.9,.5);`:`
 vec3 sha=k==0||k==10?vec3(.93,.70,.66):k==1?vec3(.72,.66,.80):vec3(.74,.70,.82);float ao=vS.x;
 if(k==10&&vF.x*vF.x<2.){vec2 u=vec2(vL.x/.19+.5,1.-(vL.y-1.350)/.19);if(vL.z>.015&&u.x>.01&&u.x<.99&&u.y>.01&&u.y<.99){vec4 f=texture(tFc,(uFx+u)*.25);vec3 q=f.rgb/max(f.a,.001);q*=q;al=mix(al,q,f.a*smoothstep(.015,.03,vL.z));sha=mix(sha,vec3(.82,.78,.86),f.a);}}
 if(k==10||k==0)al*=mix(vec3(1.),vec3(1.03,.90,.87),smoothstep(.62,.25,ao)*.6);
 float nl=dot(N,uSun);float sh=shadow(vP+V*.03,N);if(k==10)sh=mix(sh,smoothstep(.0,.6,sh),1.);float hd=(k==1?(vS.y-.5)*.10+(vS.z-.5)*.10:0.)+(ao-1.)*.42;float lt=smoothstep(-.02,.10,nl+hd+.03)*sh;
 vec3 Nf=normalize(mix(N,vec3(0.,1.,0.),.55));vec3 amb=irr(Nf)*mix(.35,1.,va.a)+uBou*.35;if(k==1)al*=mix(vec3(1.),vec3(.66,.62,.74),smoothstep(.72,1.,vS.z)*.8);vec3 c=al*mix(sha,vec3(1.),lt)*(amb*.92+uSunC*lt*.62)/PI;
 float ld=clamp(length(vd),0.,1.);vec3 lq=vd/max(ld,.02);float l2=smoothstep(-.10,.22,dot(N,lq)+hd*.8+.05);vec3 lE=va.rgb*uLa;c+=al*mix(sha*.62,vec3(1.),l2)*lE*mix(.8,1.,ld)/PI*.68;
 for(int i=0;i<uDN;i++){vec4 p=uDL[i*2];vec3 q=p.xyz-vP;float r=dot(q,q);float w=clamp(1.-r/(p.w*p.w),0.,1.);if(w>0.){q/=sqrt(r);c+=al*smoothstep(-.05,.18,dot(N,q)+hd)*uDL[i*2+1].rgb*w*w/(r+.3)/PI;}}
 c+=al*uFl*(.4+.6*smoothstep(-.1,.15,dot(N,uFlD)))/PI;vec3 Et=amb+uSunC*sh*.8+lE;
 if(k==1){float an=atan(vL.x,vL.z+.012);float b=vL.y-1.530+.0045*sin(an*37.)+.0035*sin(an*71.)+(vS.z-.5)*.016-.012*dot(V,vec3(0.,1.,0.));float g=smoothstep(.011,.006,abs(b))*smoothstep(.1,.55,dot(N,V))*step(vL.y,1.60);c+=(al*1.6+.05)*g*Et*.11;}
 float fr=pow(1.-clamp(dot(N,V),0.,1.),3.2);float bk=clamp(dot(-V,uSun)*.5+.6,0.,1.);c+=(al*.7+.06)*fr*(uSunC*sh*bk*.42+lE*.22+irr(N)*.12*va.a)*smoothstep(.2,.6,ao);
 if(k==4||k==5){vec3 H=normalize(V+uSun);float sp=max(dot(N,H),0.);c+=uSunC*sh*(.035*pow(sp,26.)+.03*pow(sp,90.));}
 o0=vec4(c,0.);o1=vec4(oct(N),.75,.5);`}}`;
let BL=[],BP=[],BO=[],HD=null,BASE='';const IX={};
export async function peopleInit(base){BASE=base;const J=HD=await fetch(base+'p/ch.json').then(r=>r.json());J.bones.forEach((b,i)=>{IX[b[0]]=i;BL.push(b[0]);BP.push(b[1]);BO.push(new V3(b[2],b[3],b[4]))})}
const GC={};async function geoOf(n){return GC[n]||(GC[n]=(async()=>{const e=HD.ch[n],B=await loadBin(`${BASE}p/${n}.bin.gz`),g=new T.BufferGeometry,q=e.e;g.setAttribute('position',new T.BufferAttribute(new Float32Array(B,q[0][0],q[0][1]/4),3));g.setAttribute('aN',new T.BufferAttribute(new Int8Array(B,q[1][0],q[1][1]),4,true));g.setAttribute('aS',new T.BufferAttribute(new Uint8Array(B,q[2][0],q[2][1]),4,true));g.setAttribute('aI',new T.BufferAttribute(new Uint8Array(B,q[3][0],q[3][1]),4,false));g.setAttribute('aW',new T.BufferAttribute(new Uint8Array(B,q[4][0],q[4][1]),4,true));g.setIndex(new T.BufferAttribute(e.n>65535?new Uint32Array(B,q[5][0],e.f):new Uint16Array(B,q[5][0],e.f),1));g.boundingSphere=new T.Sphere(new V3(0,.85,0),1.3);return g})())}
// 人の 一覧：pal＝[はだ,髪,上着,下,くつ,さし色,白,髪かざり,上着の下,こい色]
export const CAST={
 nagi:{n:'ナギ',pal:['#ffe3d2','#3c4a78','#f4f1ea','#2f3f6e','#6a3a2c','#2f3f6e','#ffffff','#e2574a','#ffffff','#2a3050'],f:{eye:'#3f7fd0',brow:'#3c4a78',tilt:0}},
 riku:{n:'リク',pal:['#fbdcc6','#7a4a2e','#e0852f','#4a5568','#f2efe8','#fff1d8','#ffffff','#e0852f','#ffffff','#3a2c28'],f:{eye:'#c9782c',brow:'#7a4a2e',w:.198,h:.228,lash:10,tilt:-.03,bw:8}},
 mio:{n:'ミオ',pal:['#ffe6d8','#f0b04a','#d95a5f','#d95a5f','#7a3a34','#ffe9b0','#fff8ee','#5fb8b0','#ffffff','#5a2a28'],f:{eye:'#3aa58c',brow:'#c98a2c',w:.215,h:.268}},
 haru:{n:'ハル',pal:['#f6d6c0','#2c2a34','#3d6a5a','#39404e','#4a3328','#e6b03c','#ffffff','#d0d0d0','#f0ece2','#22202a'],f:{eye:'#7a68c0',brow:'#2c2a34',w:.200,h:.215,lash:10.5,tilt:-.10,bw:7.5}},
 kana:{n:'カナ',pal:['#f3cdb0','#8c3b2a','#f2ead8','#4f7396','#8a5a34','#e8b23c','#ffffff','#e8b23c','#e8c24a','#4a2c20'],f:{eye:'#d0603a',brow:'#8c3b2a',tilt:-.05}},
 sena:{n:'セナ',pal:['#c98f6a','#e8e0d4','#3aa0b8','#e6dcc4','#f4f2ee','#f2c23c','#ffffff','#3aa0b8','#ffffff','#4a3a30'],f:{eye:'#3a9a9a',brow:'#b8a890',w:.200,h:.230,lash:10,bw:7}},
 yuzu:{n:'ユズ',pal:['#ffe2d2','#4a2c3c','#6d86c8','#6d86c8','#8a5a3c','#d8486a','#ffffff','#f6d26a','#ffffff','#3c2434'],f:{eye:'#b04a8c',brow:'#4a2c3c',tilt:.04,h:.262}},
 shiori:{n:'シオリ',pal:['#ffe4d6','#8a7bb8','#e9dcc6','#6a4f7a','#4a3440','#b8506a','#ffffff','#b8506a','#fffaf2','#3c2c40'],f:{eye:'#8a5ac8',brow:'#6a5c98',tilt:.05,h:.246}}};
const FT={};const faceTex=(n,f)=>FT[n]||(FT[n]=(()=>{const c=drawFace(document.createElement('canvas'),f),t=new T.CanvasTexture(c);t.flipY=false;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t})());
// ---- 計算の 道具
const v=(x,y,z)=>new V3(x,y,z),q_=(x,y,z)=>new Qn().setFromEuler(new T.Euler(x,y,z,'YXZ'));
function ik(a,c,l1,l2,h){const d=c.clone().sub(a);let L=d.length();const m=(l1+l2)*.999;if(L>m){d.multiplyScalar(m/L);L=m}if(L<.06)L=.06;const u=d.clone().normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(l1*l1-x*x,0));const n=h.clone().addScaledVector(u,-h.dot(u)).normalize();const e=a.clone().addScaledVector(u,x).addScaledVector(n,y);return[e,a.clone().add(d)]}
// 骨の 元の向き a0→b0 と 曲げの 元の向き h0 を a→b, h へ
function frame(d,h){const y=d.clone().normalize(),z=h.clone().addScaledVector(y,-h.dot(y)).normalize(),x=new V3().crossVectors(y,z);return new Qn().setFromRotationMatrix(new M4().makeBasis(x,y,z))}
export class Person{
 constructor(A,key,o={}){this.A=A;this.key=key;const C=CAST[key];this.C=C;this.o=o;this.B=new Float32Array(NB*12);this.bn=Array.from({length:NB*3},()=>new T.Vector4);this.lq=Array.from({length:NB},()=>new Qn);this.wp=Array.from({length:NB},()=>new V3);this.wq=Array.from({length:NB},()=>new Qn);this.root=new T.Group;this.root.matrixAutoUpdate=false;this.pos=v(0,0,0);this.yaw=0;this.hipY=0;this.ph=0;this.t=Math.random()*9;this.ex='n';this.hw=new V3;this.hvel=[0,0,0,0];this.hang=[0,0,0,0];this.bt=1+Math.random()*3;this.talk=0;this.s=HD.ch[key].s*(o.s||1);
  const pa=(o.pal||C.pal).concat(['#ffffff','#ffffff']).map(c=>new T.Color(c).convertLinearToSRGB()).map(c=>v(c.r,c.g,c.b));pa.length=12;const u=this.u={uBn:{value:this.bn},uPa:{value:pa},tFc:{value:faceTex(key,C.f)},uFx:{value:new T.Vector2},uOl:{value:0},uPt:{value:o.pt??Object.keys(CAST).indexOf(key)},uNear:{value:0}};
  this.ready=Promise.all([geoOf(key+(o.low?'_l':'')),geoOf(key+'_l')]).then(([g,gl])=>{this.gg=[g,gl];const m=mat({vs:VH,fs:FH(0),u,side:T.DoubleSide}),d=dmat({vsd:VH,fsd:`${Q.CONST}out vec4 o;void main(){o=vec4(1.);}`,u});const a=this.mesh=new T.Mesh(g,m);A.G.add(a,{par:this.root,dm:d,sh:o.sh??1});const b=this.line=new T.Mesh(g,mat({vs:VH,fs:FH(1),u:{...u,uOl:{value:1}},side:T.BackSide}));A.G.add(b,{par:this.root,sh:0});a.frustumCulled=b.frustumCulled=false;this.dead&&this.free()});A.G.sc.add(this.root)}
 free(){this.dead=1;for(const m of[this.mesh,this.line])if(m){this.A.G.rm(m);m.material.dispose()}this.A.G.sc.remove(this.root)}
 set vis(b){this.root.visible=b}get vis(){return this.root.visible}
 // P：{hip:[x,y,z], hr:[x,y,z] 腰の向き, sp:背, ch:胸, nk:首, hd:頭, HL/HR:手の場所(腰からの 元の座標), eL/eR ひじの向き, FL/FR 足首の場所, fL/fR 足の かたむき, kn ひざの向き, g:[左,右] にぎり}
 solve(P){const w=this.wp,q=this.wq,I=IX;const set=(n,par,loc)=>{const i=I[n],p=I[par];w[i].copy(BO[i]).sub(BO[p]).applyQuaternion(q[p]).add(w[p]);q[i].copy(q[p]).multiply(loc)};const E=a=>a?q_(a[0],a[1],a[2]):new Qn;
  w[0].copy(BO[0]).add(v(...(P.hip||[0,0,0])));q[0].copy(E(P.hr));set('spine','hip',E(P.sp));set('chest','spine',E(P.ch));set('neck','chest',E(P.nk));set('head','neck',E(P.hd));
  for(const s of['L','R']){const k=s==='L'?1:-1;const a=I['arm'+s],e=I['fore'+s],h=I['hand'+s],g=I['grip'+s];set('arm'+s,'chest',new Qn);const S=w[a],t=v(...P['H'+s]);if(P.loc!==0){}
   const tw=P.hs===1?t.clone().sub(BO[I.chest]).applyQuaternion(q[I.chest]).add(w[I.chest]):t.clone().sub(BO[0]).applyQuaternion(P.hf?new Qn:q[0]).add(w[0]);const eh=v(...(P['e'+s]||[k*.5,-.6,-1]));const l1=BO[e].distanceTo(BO[a]),l2=BO[h].distanceTo(BO[e]);const[el,hp]=ik(S,tw,l1,l2,eh.applyQuaternion(q[I.chest]));const b0=BO[e].clone().sub(BO[a]),b1=BO[h].clone().sub(BO[e]);const h0=v(k*.55,.38,-1);const hh=el.clone().sub(S.clone().lerp(hp,.5));if(hh.lengthSq()<1e-5)hh.copy(eh);const f0=frame(b0,h0),f1=frame(b1,h0);q[a].copy(frame(el.clone().sub(S),hh)).multiply(f0.invert());w[e].copy(el);q[e].copy(frame(hp.clone().sub(el),hh)).multiply(f1.invert());w[h].copy(BO[h]).sub(BO[e]).applyQuaternion(q[e]).add(w[e]);q[h].copy(q[e]).multiply(E(P['w'+s]));const gr=(P.g||[.35,.35])[s==='L'?0:1];/* 指の 曲げ：手の ひらの がわへ */set('grip'+s,'hand'+s,new Qn().setFromAxisAngle(v(0,0,1),-k*gr*1.5));
   const lg=I['leg'+s],sn=I['shin'+s],ft=I['foot'+s];set('leg'+s,'hip',new Qn);const F=v(...P['F'+s]);const kh=v(...(P['k'+s]||[k*.10,.0,1]));const[kn,fp]=ik(w[lg],F,BO[sn].distanceTo(BO[lg]),BO[ft].distanceTo(BO[sn]),kh.applyQuaternion(P.kq?new Qn:q[0]));const c0=BO[sn].clone().sub(BO[lg]),c1=BO[ft].clone().sub(BO[sn]),z0=v(0,0,1);let kk=kn.clone().sub(w[lg].clone().lerp(fp,.5));if(kk.lengthSq()<1e-5)kk=kh;q[lg].copy(frame(kn.clone().sub(w[lg]),kk)).multiply(frame(c0,z0).invert());w[sn].copy(kn);q[sn].copy(frame(fp.clone().sub(kn),kk)).multiply(frame(c1,z0).invert());w[ft].copy(fp);q[ft].copy(q_(...(P['f'+s]||[0,k*.12,0])))}
  const a=this.hang;set('hairB','head',q_(a[0],0,a[1]));set('hairS','head',q_(a[2],0,a[3]));set('skirt','hip',q_(a[0]*.5+(P.sk||0),0,a[1]*.5));
  const m=new M4,o=v(1,1,1);for(let i=0;i<NB;i++){m.compose(w[i],q[i],o);const e=m.elements,b=BO[i];for(let r=0;r<3;r++){this.bn[i*3+r].set(e[r],e[r+4],e[r+8],e[r+12]-(e[r]*b.x+e[r+4]*b.y+e[r+8]*b.z))}}}
 bone(n,off){const i=IX[n];const p=off?v(...off).applyQuaternion(this.wq[i]).add(this.wp[i]):this.wp[i].clone();return p.applyMatrix4(this.root.matrix)}
 bmat(n){const i=IX[n];return new M4().multiplyMatrices(this.root.matrix,new M4().compose(this.wp[i],this.wq[i],v(1,1,1)))}
 // m：置き場所の 行列（なければ pos と yaw）
 place(m){if(m)this.root.matrix.copy(m).scale(v(this.s,this.s,this.s));else this.root.matrix.compose(this.pos,new Qn().setFromAxisAngle(v(0,1,0),this.yaw),v(this.s,this.s,this.s));this.root.matrixWorldNeedsUpdate=true;this.root.updateMatrixWorld(true)}
 face(dt){this.bt-=dt;let e=this.ex;if(this.talk>0){this.talk-=dt;const k=Math.sin(this.t*17)+Math.sin(this.t*11.3);if(['n','smile','calm','shy','go'].includes(e))e=k>.5?'a':k>-.6?'i':e==='smile'?'smile':'n'}if(this.bt<0){if(this.bt>-.05||this.bt<-.12)e=['n','smile','sad','go','a','i','wow','star','shy'].includes(e)?'half':e;else e=['joy','calm','eat','scream','wink'].includes(e)?e:'shut';if(this.bt<-.17)this.bt=1.6+Math.random()*3.6}const i=EX[e]??0;this.u.uFx.value.set(i%4,Math.floor(i/4))}
 // 遠さで 形を かえる
 lod(d){if(!this.mesh)return;const k=d>13?1:0;if(this.lk!==k){this.lk=k;this.mesh.geometry=this.line.geometry=this.gg[k]}this.line.visible=d<26}
 // 髪と すその ゆれ。a＝体の 加速（体の 向きで 前後・左右）、w＝風
 sway(dt,ax,az,w=0){const h=this.hang,g=this.hvel;const tg=[cl(-az*.06-w,-1.1,.6),cl(ax*.05,-.5,.5),cl(-az*.035-w*.5,-.7,.35),cl(ax*.05,-.5,.5)];for(let i=0;i<4;i++){const n=Math.sin(this.t*(1.7+i*.4)+i)*.018*(1+w*3);g[i]+=((tg[i]+n-h[i])*60-g[i]*7)*Math.min(dt,.033);h[i]+=g[i]*Math.min(dt,.033)}}
}
