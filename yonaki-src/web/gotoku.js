// 寸胴の 下：鍋底を うける 五徳と、すぐ 下まで とどく バーナー、火力で かわる 青い 火（前は 火の口が 24cm 下に あって、鍋が 浮いて 見えた）
import {T} from './gfx.js';import * as GL from './glsl.js';
const FL=/*glsl*/`layout(location=0) out vec4 o0;in vec2 vUv;in vec3 vP;uniform float uH,uSd;
float h1(float n){return fract(sin(n)*43758.5453);}
void main(){if(fragZ()>sceneZ()+.0015)discard;float a=vUv.x*36.,c=floor(a),f=fract(a)-.5,t=uT*(9.+3.*h1(c+uSd));float fl=.80+.14*sin(t+c*2.4)+.08*sin(t*2.3+c*5.1);float L=uH*fl,y=vUv.y/max(L,.02);if(y>1.)discard;
 float w=.40*(1.-y*y*.85);float b=smoothstep(w,w*.35,abs(f))*smoothstep(1.,.55,y);float in_=smoothstep(.55,.10,y)*smoothstep(w*.8,.0,abs(f));
 vec3 k=mix(vec3(.05,.22,1.5),vec3(.25,.75,1.9),in_);k=mix(k,vec3(1.5,.55,.16),smoothstep(.72,1.,y)*.55*uH);o0=vec4(k*b*(.55+.75*uH),0.);}`;
export class Gotoku{
 constructor(g,P){this.g=g;const p=[],n=[],u=[],c=[],ix=[];const tri=(a,b,d,sh)=>{const v=(q,r)=>[r[0]-q[0],r[1]-q[1],r[2]-q[2]],A=v(a,b),B=v(a,d);let N=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];const l=Math.hypot(...N)||1;N=N.map(x=>x/l);for(const q of[a,b,d]){ix.push(p.length/3);p.push(...q);n.push(...N);u.push(q[0]*3+q[2]*3,q[1]*3);const s=sh*255;c.push(s,s,s,255)}},quad=(a,b,d,e,s)=>{tri(a,b,d,s);tri(a,d,e,s)};
  // つめ 8枚：まん中が 低く、鍋底に ぴったり。外は 四角い 枠まで とどく
  for(let i=0;i<8;i++){const t=(i/8)*Math.PI*2,C=Math.cos(t),S=Math.sin(t),R=.254/Math.max(Math.abs(C),Math.abs(S)),w=.0075;const Q=[[.118,.318],[.150,.3525],[Math.min(R,.262),.3525],[R,.344],[R,.306],[.20,.300],[.125,.306]];const at=(k,s)=>[C*Q[k][0]-S*w*s,Q[k][1],S*Q[k][0]+C*w*s];
   for(const s of[-1,1])for(let k=1;k<Q.length-1;k++)s<0?tri(at(0,s),at(k,s),at(k+1,s),.5):tri(at(0,s),at(k+1,s),at(k,s),.5);for(let k=0;k<Q.length;k++){const m=(k+1)%Q.length;quad(at(k,-1),at(k,1),at(m,1),at(m,-1),k===1||k===2?.85:.45)}}
  const lat=(L,sg,sh)=>{for(let k=0;k<L.length-1;k++)for(let i=0;i<sg;i++){const a=i/sg*6.28319,b=(i+1)/sg*6.28319,q=(r,y,t)=>[Math.cos(t)*r,y,Math.sin(t)*r];const A=q(...L[k],a),B=q(...L[k],b),D=q(...L[k+1],b),E=q(...L[k+1],a);quad(A,E,D,B,sh)}};
  lat([[.158,.300],[.174,.300],[.174,.330],[.158,.330],[.158,.300]],40,.55);                             // つめを つなぐ 輪
  lat([[.046,.06],[.046,.255],[.088,.272],[.098,.284],[.098,.296],[.088,.304],[.034,.306],[.030,.292],[0,.290]],36,.42);   // 火の口
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setAttribute('color',new T.BufferAttribute(new Uint8Array(c),4,true));G.setIndex(ix);G.computeBoundingSphere();g.J.mat.i_gtk??={tint:[.050,.047,.045],ro:[1,.55],me:.5,dirt:.4,dc:[.1,.055,.03],wear:.5,wc:[.22,.19,.16]};const m=g.mat('i_gtk','dy','item');
  const F=new T.CylinderGeometry(.196,.100,.054,72,1,true);
  this.f=P.map((q,i)=>{const o=new T.Mesh(G,m);o.position.set(q.x,0,q.z);o.userData.cast=false;g.dy.add(o);const f=new T.Mesh(F,g.shader({},{...g.D,uH:{value:0},uSd:{value:i*7}},{vs:GL.VS,fs:GL.COMMON+GL.DTEST+FL,side:T.DoubleSide,m:{transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}}));f.position.set(q.x,.326,q.z);g.tr.add(f);f.visible=false;return f})}
 tick(dt,heat){this.f.forEach((f,i)=>{const u=f.material.uniforms.uH,h=[0,.58,.80,1][heat[i]||0];u.value+=(h-u.value)*Math.min(1,dt*6);f.visible=u.value>.03})}
}
// 流しの 脚と、戸棚の 下の 台輪（前は 床から 10cm 浮いたままで、支えが なかった）
export function feet(g,KB){g.J.mat.i_ft??={...g.J.mat.i_f_steel,ro:[1,.16],tint:[.62,.60,.57]};const m=g.mat('i_ft','dy','item'),add=(G,x,y,z,s)=>{const n=G.attributes.position.count,c=new Uint8Array(n*4);for(let i=0;i<n;i++){const k=(s+.25*(G.attributes.position.getY(i)<0?0:1)*-s)*255;c[i*4]=c[i*4+1]=c[i*4+2]=k;c[i*4+3]=255}G.setAttribute('color',new T.BufferAttribute(c,4,true));const o=new T.Mesh(G,m);o.position.set(x,y,z);o.userData.cast=false;g.dy.add(o)};
 for(const x of[-1.95,-1.31])for(const z of[-1.67-KB,-2.23-KB]){add(new T.CylinderGeometry(.019,.019,.10,16),x,.052,z,.8);add(new T.CylinderGeometry(.024,.028,.016,16),x,.008,z,.35)}
 add(new T.BoxGeometry(5.04,.104,.012),.37,.052,-.535,.32)}
