// まつりの 花火の 見た目：玉ごとに 1つの 形。星の 動きは 全部 シェーダーの 式（時間だけで 決まる）。決まりは machi.js
import {T} from './gfx.js';import * as G from './glsl.js';import {V,cl,ss} from './kitchen.js';import {HD} from './geo.js';import {HB,hbOn} from './machi.js';
// 尾を ひく 星：頭 a と、すこし 前の a を むすぶ 細い 板。i 0 は まん中の 光
const VS=/*glsl*/`in vec4 aV,aW;uniform vec3 uC;uniform vec4 uA,uB;out vec2 vU;out vec4 vC;uniform vec3 uC1,uC2;out float vG;
vec3 at(float t){if(uB.w>.5){float q=1.-clamp(t/uA.w,0.,1.);return uC+vec3(sin(t*9.+aW.x*6.)*.05*q+aV.x*.10,-uB.y*q*q,aV.z*.10);}t=max(t,0.);float e=(1.-exp(-uB.x*t))/uB.x;return uC+aV.xyz*aV.w*uA.y*uB.x*e-vec3(0.,uA.z*(t-e)/uB.x,0.);}
void main(){float t=uA.x-aW.w;vG=step(9.,aW.z);vU=position.xy;vec3 p,q;vC=vec4(0.);
 if(vG>.5){vec4 v=viewMatrix*vec4(uC,1.);float I=(exp(-uA.x*9.)*.9+exp(-uA.x*2.2)*.07)*step(uB.w,.5);v.xy+=position.xy*uA.y*1.9;vC=vec4(mix(uC1,vec3(1.5),.35)*I*.16,1.);gl_Position=projectionMatrix*v;return;}
 p=at(t);q=at(t-uB.z*min(1.,t*3.));vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(q,1.);vec2 d=a.xy-b.xy;float l=length(d);d=l>1e-4?d/l:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);float w=aW.z*(uB.w>.5?.7:1.);
 float s=position.y*.5+.5;vec4 v=mix(b,a,s);v.xy+=n*position.x*w+d*position.y*w;
 float L=uA.w*(.78+.30*aW.x),k=clamp(t/L,0.,1.);float tw=mix(1.,step(.35,fract(sin(floor(uA.x*17.)+aW.x*91.7)*43.7)),smoothstep(.62,.85,k)*.8);
 float I=t<0.||k>=1.?0.:(1.-pow(k,2.6))*tw;if(uB.w>.5)I=(1.-k)*.8+.2*step(k,.99);
 vC=vec4(mix(uC1,uC2,smoothstep(.34,.52,k+aW.y*.10))*I,1.);gl_Position=I<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v;}`;
const FS=/*glsl*/`layout(location=0) out vec4 o0;in vec2 vU;in vec4 vC;in float vG;`+G.DTEST+/*glsl*/`
void main(){if(fragZ()>sceneZ()+.02)discard;if(vG>.5){float r=dot(vU,vU);if(r>1.)discard;float g=exp(-r*5.5)-.0041;o0=vec4(vC.rgb*g,0.);return;}
 float s=vU.y*.5+.5,x=abs(vU.x);float c=smoothstep(1.,.0,x);c*=c;float h=smoothstep(.86,.97,s)*smoothstep(1.,.985,s);vec3 k=vC.rgb*c*(pow(s,1.7)*2.2+h*4.2);k+=vec3(1.)*dot(vC.rgb,vec3(.33))*c*h*1.1;o0=vec4(k,0.);}`;
const P={beni:[6.4,.55,.42],kin:[6.0,2.7,.50],gin:[3.4,3.7,4.3],ao:[.55,1.5,6.6],midori:[.7,5.0,1.5],mura:[3.6,.75,5.6],mikan:[6.6,1.6,.25],momo:[6.0,1.4,2.7]},K=Object.keys(P);
const rnd=n=>{let a=n>>>0||1;return ()=>{a=Math.imul(a^a>>>15,0x2c1b3c6d);a=Math.imul(a^a>>>12,0x297a2d39);a^=a>>>15;return (a>>>0)/4294967296}};
// 種類：n 星の数 k 空気の 重さ g 落ち方 l 長さ（秒） tl 尾 w 太さ
const KD={botan:{n:150,k:2.5,g:1.1,l:1.9,tl:.10,w:.105},kiku:{n:170,k:1.9,g:1.0,l:2.4,tl:.34,w:.075},yanagi:{n:190,k:1.25,g:1.55,l:4.6,tl:.85,w:.070},wa:{n:60,k:2.4,g:1.0,l:1.8,tl:.12,w:.11}};
export class Hanabi{
 constructor(g,au){Object.assign(this,{g,au});this.L=[];this.geo={};this.cut=null;this.q=[];this.f=V();this.nx=6;this.n=0}
 shape(k){if(this.geo[k])return this.geo[k];const D=KD[k]||{n:14,w:.06},R=rnd(k.length*977+D.n),N=D.n+1,a=new Float32Array(N*4),b=new Float32Array(N*4);for(let i=0;i<D.n;i++){let x,y,z,s=.94+R()*.10;if(k==='up'){x=R()-.5;y=0;z=R()-.5}else if(k==='wa'){const t=i/D.n*6.2832;x=Math.cos(t);y=Math.sin(t)*.30;z=Math.sin(t)*.95}else{y=1-2*(i+.5)/D.n;const r=Math.sqrt(1-y*y),t=i*2.39996+R()*.12;x=Math.cos(t)*r;z=Math.sin(t)*r;if(k==='botan'&&i%4===0)s*=.52}a.set([x,y,z,s],i*4);b.set([R(),k==='botan'&&i%4===0?-4:R(),D.w,k==='up'?i*.018:0],i*4)}b.set([0,0,10,0],D.n*4);const p=new T.PlaneGeometry(2,2),q=new T.InstancedBufferGeometry();q.index=p.index;q.setAttribute('position',p.attributes.position);q.setAttribute('aV',new T.InstancedBufferAttribute(a,4));q.setAttribute('aW',new T.InstancedBufferAttribute(b,4));q.instanceCount=N;return this.geo[k]=q}
 add(k,c,o){const g=this.g,D=KD[k]||{},f=v=>({value:v});const m=g.shader({},{...g.D,uC:f(c.clone()),uA:f(new T.Vector4(0,o.r||1,D.g||0,o.l||D.l)),uB:f(new T.Vector4(D.k||1,o.h||0,k==='up'?.10:D.tl,k==='up'?1:0)),uC1:f(V(...P[o.c])),uC2:f(V(...P[o.c2||o.c]))},{vs:VS,fs:FS,side:T.DoubleSide,m:{transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}});const M=new T.Mesh(this.shape(k),m);M.frustumCulled=false;M.renderOrder=8;g.tr.add(M);this.L.push({M,m,t:0,d:(o.l||D.l)*1.1+(k==='up'?.3:0),k,c:P[o.c],r:o.r||0})}
 clear(){for(const b of this.L){this.g.tr.remove(b.M);b.m.dispose()}this.L.length=0;this.q.length=0}
 // 1晩の 段どり：大きい 玉ほど 数も ふえ、さいごに 1つ 決め玉
 plan(k,ok,seed=1){const R=rnd(seed*31+k*7+3),A=[],n=[7,9,12,14,16][k],T0=[7,8,9.5,10.5,11.5][k],C=()=>K[R()*K.length|0];for(let i=0;i<n;i++){const t=.9+i/n*(T0-1.4)+(R()-.5)*.35,s=[4.2,5.2,6,6.8,7.2][k]*(.62+R()*.45),q=R();A.push({t,x:(R()-.5)*1.7,y:R()*.8+.05,r:s,k:q<.42?'botan':q<.86||k<1?'kiku':q<.93?'wa':'yanagi',c:C(),c2:k>1||R()<.35?C():0})}
  // 決め玉：よろこんだ客が とどいた 夜は 金の しだれまで 上がる
  A.push({t:T0+.5,x:0,y:.62,r:[7,9,10.5,12.5,12.5][k],k:'kiku',c:'kin',c2:['beni','ao','momo','midori','gin'][k],big:1});if(ok){A.push({t:T0+1.9,x:-.45,y:.75,r:[6.5,7.5,9,11,14][k],k:'yanagi',c:'kin',big:1},{t:T0+2.25,x:.5,y:.55,r:[6,7,8.5,10,14][k],k:'yanagi',c:'kin',big:1});if(k>3)for(let i=0;i<3;i++)A.push({t:T0+3.1+i*.28,x:[-.8,0,.8][i],y:.95-.2*(i%2),r:14,k:'yanagi',c:'kin',big:1})}return {A,d:T0+(ok?(k>3?8.2:6.4):3.6)}}
 pos(x,y){const e=.46+y*.24,a=x*.11-.01;return V(-7+34*Math.cos(e)*Math.cos(a),1.6+34*Math.sin(e),7.4+34*Math.sin(a))}
 // 打ち上げの 場面
 show(e,Gm,hud,seed){this.clear();const p=this.plan(e.q,e.ok,seed);this.q=p.A.sort((a,b)=>a.t-b.t).map(a=>({...a}));const c=this.cut={t:0,d:p.d,G:Gm,hud,e};Gm.cut={p:V(-7,1.6,7.4),l:V(3,7.6,8.0),t:0,d:p.d,k:'hana',fov:innerWidth<innerHeight?78:62};return c}
 up(b){const c=this.pos(b.x,b.y),l=.75+b.y*.2;this.add('up',c,{h:c.y*.8,l,c:'kin'});if(b.big||Math.random()<.45)this.au.play('hyu',null,b.big?1:.55);b.u=1;b.at=b.t}
 open(b){const c=this.pos(b.x,b.y);this.add(b.k,c,{r:b.r,c:b.c,c2:b.c2||b.c});this.au.play('don',null,cl(b.r/13,.35,.85));if(b.k==='yanagi')this.au.play('pachi',null,b.big?1:.6);this.lit(P[b.c],b.r/7)}
 lit(c,k){this.f.x+=c[0]*k*.30;this.f.y+=c[1]*k*.30;this.f.z+=c[2]*k*.30}
 tick(dt,S){const c=this.cut;if(c){c.t+=dt;if(!c.G.cut||c.G.cut.k!=='hana'){this.cut=null;this.clear();c.hud.lit(0);c.end&&c.end()}else{for(const b of this.q){if(!b.u&&c.t>b.t-.8)this.up(b);if(!b.o&&c.t>b.t){b.o=1;this.open(b)}}if(!c.a&&c.t>1){c.a=1;c.hud.hana(c.e)}}}
  else if(hbOn(S.s)&&S.svc?.k==='night'){/* 営業中：戸の 外で ときどき 上がる（音と 通りの 色だけ） */this.nx-=dt;if(this.nx<0){const c=K[Math.random()*K.length|0];this.nx=this.n++%4===3?14+Math.random()*12:.5+Math.random()*1.4;this.au.play('don',V(-.5,2,2.5+HD),1.15);this.lit(P[c],1.1)}}
  for(let i=this.L.length;i--;){const b=this.L[i];b.t+=dt;b.m.uniforms.uA.value.x=b.t;if(b.t>b.d){this.g.tr.remove(b.M);b.m.dispose();this.L.splice(i,1)}}
  this.f.multiplyScalar(Math.exp(-dt*2.8));const q=this.g.U.uMs.value[9];q.x+=this.f.x;q.y+=this.f.y;q.z+=this.f.z;if(this.f.x+this.f.y+this.f.z>.01)this.g.U.uMo.value=1}
}
