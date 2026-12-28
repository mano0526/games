// 描く道具：画面いっぱいの 1枚・3次元の むら模様・粒
import * as T from 'three';
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
export const VQ='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export class Quad{constructor(fs,u,o){this.m=new T.ShaderMaterial(Object.assign({vertexShader:VQ,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false},o||{}));this.q=new T.Mesh(tri,this.m);this.q.frustumCulled=false;this.s=new T.Scene();this.s.add(this.q);this.c=new T.Camera()}
  draw(r,t){r.setRenderTarget(t||null);r.render(this.s,this.c)}}
// くり返せる 3次元の むら（R＝もくもく・G＝こまかい もくもく）
export function noise3(N=32){const R=(s=>()=>(s=Math.imul(s^s>>>15,2246822519)+1|0,(s>>>0)/4294967296))(7),mk=k=>Array.from({length:k*k*k},()=>[R(),R(),R()]);const G=[4,8,16].map(k=>[k,mk(k)]);const wo=(x,y,z,[k,P])=>{x*=k;y*=k;z*=k;const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const p=P[(((Z+c+k)%k)*k+(Y+b+k)%k)*k+(X+a+k)%k];const d=(X+a+p[0]-x)**2+(Y+b+p[1]-y)**2+(Z+c+p[2]-z)**2;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))};
  const d=new Uint8Array(N*N*N*2);let i=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=wo(x/N,y/N,z/N,G[0]),b=wo(x/N,y/N,z/N,G[1]),c=N>=32?wo(x/N,y/N,z/N,G[2]):b;d[i++]=255*Math.min(1,a*.62+b*.38);d[i++]=255*Math.min(1,b*.55+c*.45)}
  const t=new T.Data3DTexture(d,N,N,N);t.format=T.RGFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
// 粒：1回で 全部 描く
const VP=`attribute vec3 ip;attribute vec4 iq;attribute vec4 ic;attribute vec4 iv;varying vec2 vU;varying vec4 vC;varying vec2 vK;
void main(){vec4 v=viewMatrix*vec4(ip,1.);vec2 p=position.xy;vU=p;vC=ic;vK=vec2(iq.z,iq.w);vec3 d=mat3(viewMatrix)*iv.xyz;float s=iq.x;
 if(iq.z>.5&&iq.z<1.5){float l=length(d.xy);vec2 a=l>1e-4?d.xy/l:vec2(0.,1.);v.xy+=(a*p.y*(s+l*iv.w)+vec2(-a.y,a.x)*p.x*s);}
 else{float c=cos(iq.y),q=sin(iq.y);p=vec2(p.x*(iq.z>3.5?iv.w:1.),p.y);v.xy+=mat2(c,q,-q,c)*p*s;}
 v.z+=.25;gl_Position=projectionMatrix*v;}`;
const FP=`varying vec2 vU;varying vec4 vC;varying vec2 vK;uniform sampler2D uSm;
void main(){float r=length(vU),a=0.;float k=vK.x;vec3 c=vC.rgb;
 if(k<.5)a=smoothstep(1.,.0,r);// やわらかい 丸
 else if(k<1.5){a=pow(max(1.-abs(vU.x),0.),1.6)*smoothstep(1.,.2,abs(vU.y));c*=1.+1.5*smoothstep(.5,0.,abs(vU.x));}// 火花の すじ
 else if(k<2.5){vec2 q=abs(vU);a=smoothstep(.30,.24,pow(q.x,.62)*pow(q.y,.62)+max(q.x,q.y)*.20-.0);a=max(a,smoothstep(.5,0.,r)*.8);}// きらめき
 else if(k<3.5)a=smoothstep(1.,.93,r)*smoothstep(.70,.80,r);// 輪
 else if(k<4.5)a=step(max(abs(vU.x),abs(vU.y)),.8);// 紙ふぶき
 else if(k<5.5){a=smoothstep(1.,.9,length(vU*vec2(1.6,1.)+vec2(0.,0.)));c*=.8+.3*vU.x;}// 花びら
 else{vec4 s=texture2D(uSm,(vU*.5+.5)*.5+vec2(floor(mod(vK.y,2.)),floor(vK.y/2.))*.5);a=s.r;c*=mix(.55,1.15,s.g);}// けむり
 a*=vC.a;if(a<.004)discard;float ad=k<2.5&&k>.5||(k<.5&&vK.y>.5)?0.:1.;gl_FragColor=vec4(c*a,a*ad);}`;
export class Parts{constructor(max=1400){this.max=max;this.L=[];const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const A=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(max*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a.array};this.p=A('ip',3);this.q=A('iq',4);this.c=A('ic',4);this.v=A('iv',4);this.g=g;
    this.m=new T.ShaderMaterial({vertexShader:VP,fragmentShader:FP,uniforms:{uSm:{value:smokeTex()}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});this.mesh=new T.Mesh(g,this.m);this.mesh.frustumCulled=false;this.mesh.renderOrder=20}
  // o:{x,y,z,vx,vy,vz,l 寿命,s 大きさ,s1 おわりの大きさ,k 種類,c [r,g,b],a こさ,g 重力,dr 空気,w 回り,add,st のび}
  add(o){if(this.L.length>=this.max)this.L.shift();o.t=0;o.r=o.r??Math.random()*6.3;o.kk=o.kk??Math.random()*4|0;this.L.push(o)}
  update(dt){const L=this.L;let n=0;for(let i=0;i<L.length;i++){const o=L[i];o.t+=dt;if(o.t<0){L[n++]=o;continue}if(o.t>=o.l)continue;const d=Math.exp(-(o.dr||0)*dt);o.vx*=d;o.vy=o.vy*d-(o.g||0)*dt;o.vz*=d;if(o.sw){o.vx+=Math.sin(o.t*o.sw+o.r)*dt*1.2}o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.y<.02&&o.b!=null){o.y=.02;o.vy=Math.abs(o.vy)*o.b;o.vx*=.6;o.vz*=.6}o.r+=(o.w||0)*dt;L[n++]=o}L.length=n;let j=0;const{p,q,c,v}=this;for(const o of L){if(o.t<0)continue;const u=o.t/o.l,i=j*4;p[j*3]=o.x;p[j*3+1]=o.y;p[j*3+2]=o.z;q[i]=o.s+((o.s1??o.s)-o.s)*(1-(1-u)*(1-u));q[i+1]=o.r;q[i+2]=o.k||0;q[i+3]=o.k===6?o.kk:(o.add?1:0);const a=(o.a??1)*Math.min(1,o.t/(o.fi||.001))*(o.f===0?1:Math.min(1,(1-u)*(o.fo||1.6)));c[i]=o.c[0];c[i+1]=o.c[1];c[i+2]=o.c[2];c[i+3]=a;v[i]=o.vx;v[i+1]=o.vy;v[i+2]=o.vz;v[i+3]=o.k===1?(o.st||.03):o.k>=4?Math.max(.12,Math.abs(Math.cos(o.t*(o.fl||7)+o.kk))):0;j++}
    this.g.instanceCount=j;for(const n of['ip','iq','ic','iv'])this.g.attributes[n].needsUpdate=true}}
function smokeTex(){const S=256,d=new Uint8Array(S*S*4),R=(s=>()=>(s=Math.imul(s^s>>>15,2246822519)+3|0,(s>>>0)/4294967296))(5);const h=S/2;for(let q=0;q<4;q++){const B=Array.from({length:26},()=>{const a=R()*6.3,r=Math.sqrt(R())*.52;return[Math.cos(a)*r,Math.sin(a)*r,.16+R()*.24]});for(let y=0;y<h;y++)for(let x=0;x<h;x++){const u=x/h*2-1,v=y/h*2-1;let a=0,l=0;for(const[bx,by,br]of B){const dx=u-bx,dy=v-by,e=1-(dx*dx+dy*dy)/(br*br);if(e>0){const k=Math.min(1,e*1.6);if(e>l*1)l=Math.max(l,Math.sqrt(e)*(.55+.45*(dy*.7-dx*.5)/br*1+.25));a=1-(1-a)*(1-k*.75)}}const i=((q>>1)*h+y)*S+(q&1)*h+x;d[i*4]=255*Math.min(1,a);d[i*4+1]=255*Math.max(0,Math.min(1,l));d[i*4+3]=255}}
  const t=new T.DataTexture(d,S,S);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
