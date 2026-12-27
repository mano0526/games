// 人の 絵：骨で 動く体・アニメ調の ぬり・りんかく線
import {T} from './gfx.js';import * as G from './glsl.js';import {faceAtlas,EX} from './face.js';
const f=v=>({value:v});const h=s=>{const c=parseInt(s.slice(1),16);return [16,8,0].map(k=>((c>>k&255)/255)**2.2)};
// 色：肌 顔 髪 上着 さし色 ズボン くつ 手ぶくろ 金具 ベルト えり巻き くつ底 髪かざり めがね 髪の うら くつ下
export const PAL={
haru:['#f6d5bd','#f6d5bd','#b0633a','#a8403a','#e9dcc6','#3c3d50','#7d563c','#57402f','#c9ccd4','#4a3328','#d9a441','#2c2622','#e9dcc6','#222222','#7f3f22','#e8dcc4'],
sou:['#f3d2bb','#f3d2bb','#2c3a5e','#2f6f78','#d5dfdc','#3a3f4a','#4a4744','#2f3a44','#c9ccd4','#37312d','#d5dfdc','#23211f','#d5dfdc','#222222','#1f2944','#d5dfdc'],
yuzu:['#f8dcc6','#f8dcc6','#d9bd83','#b98a34','#efe3c8','#6b5a4a','#6f4a34','#8a6a4a','#c9ccd4','#5a4030','#efe3c8','#2f2721','#a8483c','#222222','#b2935e','#efe3c8'],
gen:['#dca883','#dca883','#4a3527','#4d6b45','#c9a24a','#4b443e','#4a3a30','#2e2a28','#c9ccd4','#3b2c22','#e8e2d4','#1f1c1a','#b23b32','#222222','#382619','#e8e2d4'],
ritsu:['#f4d6c4','#f4d6c4','#b9bccb','#5d4d85','#cfc6e2','#34333f','#4f3e38','#3a3445','#c9ccd4','#6b4a33','#cfc6e2','#22201f','#cfc6e2','#2a2430','#8d90a3','#cfc6e2'],
nana:['#f8d9c2','#f8d9c2','#b36b3c','#d8b13c','#f4ead2','#4a6a86','#a24a3a','#e9dfc8','#c9ccd4','#6b4a33','#f4ead2','#3a2a22','#f4ead2','#222222','#8a4c28','#e9e0ce']};
export const CH=[{k:'haru',n:'ハル'},{k:'sou',n:'ソウ'},{k:'yuzu',n:'ユズ'},{k:'gen',n:'ゲン'},{k:'ritsu',n:'リツ'},{k:'nana',n:'ナナ'}];
const SK=`
#define NB 36
uniform vec4 uB[NB*3];in vec4 aP;in vec4 aN;in vec2 aU;in vec4 aSI,aSW;
mat4 bm(float i){int k=int(i+.5)*3;return transpose(mat4(uB[k],uB[k+1],uB[k+2],vec4(0.,0.,0.,1.)));}
`;
const VS=`uniform vec3 uCam;uniform float uOl;out vec3 vP,vN,vR;out vec2 vU;flat out int vC;`+SK+`void main(){mat4 M=bm(aSI.x)*aSW.x+bm(aSI.y)*aSW.y+bm(aSI.z)*aSW.z+bm(aSI.w)*aSW.w;vec3 p=aP.xyz*2.;vR=p;vec4 w=M*vec4(p,1.);vN=normalize(mat3(M)*aN.xyz);vC=int(aP.w*32767.+.5);vU=aU;
#ifdef OL
 float d=distance(uCam,w.xyz);w.xyz+=vN*min(.0010*d+.0005,.010)*uOl*(vC==13?.0:vC==8?.5:1.);
#endif
 vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
#ifdef OL
 gl_Position.z+=.00002*gl_Position.w;
#endif
}`;
const FS=`uniform vec3 uPal[16];uniform sampler2D tF;uniform float uEx,uWet,uHurt,uGh;uniform vec3 uHead,uFwd;in vec3 vP,vN,vR;in vec2 vU;flat in int vC;out vec4 o;
void main(){vec3 V=uCam-vP;float D=length(V);V/=D;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 c=uPal[vC];
 vec2 hx=gl_FragCoord.xy;if(uGh<1.&&fract(52.9829189*fract(dot(hx,vec2(.06711056,.00583715))))>uGh)discard;
 float fe=0.;if(vC==1){vec3 q=c;if(vU.x>-.98&&vU.y>-.98){vec2 u=vec2(vU.x*.5+.5,.5-vU.y*.5);u=(clamp(u,.004,.996)+vec2(mod(uEx,4.),floor(uEx/4.)))/vec2(4.,2.);vec4 t=textureLod(tF,u,clamp(log2(D*.55),0.,3.));q=mix(c,pow(t.rgb/max(t.a,.01),vec3(2.2)),t.a);fe=t.a;}c=q;}
 float vs;vec3 A=amb(vP,N,vs);vec3 Au=shE(normalize(vec3(N.x*.4,1.,N.z*.4)))*vs;
 // 光：顔は 首より 上だけの やわらかい 向きで（鼻や ほほの でこぼこに 影を 落とさない）
 vec3 L=uSun;vec3 Nl=N;if(vC==1)Nl=normalize(mix(N,uFwd*dot(N,uFwd)+N*.5,.55));float nl=dot(Nl,L);float s=shw(vP,N,sat(nl))*csh(vP);float k=smoothstep(.02,.15,nl)*s;
 vec3 lit=uSunC/PI*.80+A*.95+Au*.25,shd=A*.70+Au*.55;{vec3 lm=lampL(vP,normalize(mix(N,uFwd,float(vC==1)*.5)))*.8;lit+=lm;shd+=lm;}
 // 明るさを 人用に そろえる：どの空でも 顔が 読める
 float lm=dot(lit,vec3(.33)),t=.62;float g=mix(1.,t/max(lm,.02),.55);
 vec3 sc=mix(vec3(1.),vec3(.80,.70,.86),.55);c=mix(vec3(dot(c,vec3(.30,.55,.15))),c,vC<2?.92:.80);vec3 r=c*mix(shd*sc,lit,k)*g;
 // 影の ふちに 少しだけ 赤み（肌）
 if(vC<2)r+=c*vec3(.20,.045,.02)*(k*(1.-k)*4.)*lit*g*.55;
 float nv=sat(dot(N,V));
 // 髪の つや
 if(vC==2||vC==14){vec3 up=normalize(vP-uHead);float b=dot(normalize(L+V),up);float y=dot(up,vec3(0.,1.,0.));float w=.018*sin(atan(up.x,up.z)*34.)+.012*sin(atan(up.x,up.z)*13.);float a=smoothstep(.055,.03,abs(y-.60+w));r+=(c*1.4+.10)*lit*g*a*(.18+.45*k)*sat(dot(N,V)*1.4);r*=mix(.80,1.,smoothstep(-.5,.5,y+.35));}
 if(vC==8){vec3 R=reflect(-V,N);r=c*(skyC(normalize(vec3(R.x,abs(R.y)+.1,R.z)),4.)*1.1*vs+uSunC*.05*pow(sat(dot(R,L)),20.)*s*3.)+c*A*.2;}
 if(vC==6||vC==7||vC==9){float sp=pow(sat(dot(N,normalize(L+V))),26.);r+=lit*g*smoothstep(.35,.6,sp)*.10*k;}
 // ふちの 光
 float rm=smoothstep(.62,.80,1.-nv)*(.25+.75*sat(dot(N,L)*.5+.5));r+=(uSunC/PI*.55*s+Au*.45)*rm*(c*.6+.12)*(1.-fe);
 float l=dot(r,vec3(.2126,.7152,.0722));r=max(mix(vec3(l),r,.90),0.);
 r=mix(r,r*vec3(.7,.8,.95),uWet*.4);vec4 fg=fogA(vP);r=mix(r,fg.rgb,fg.a);o=vec4(max(r,0.),0.);}`;
const OF=`uniform vec3 uPal[16];uniform float uGh;in vec3 vP,vN,vR;in vec2 vU;flat in int vC;out vec4 o;void main(){if(uGh<1.)discard;vec3 c=uPal[vC];float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.5)*vec3(.16,.13,.18)*(vC<2?vec3(1.6,.8,.6):vec3(1.));vec3 r=max(c,0.)*(shE(vec3(0.,1.,0.))+uSunC*.12);vec4 f=fogA(vP);o=vec4(mix(r,f.rgb,f.a),0.);}`;
const cache={};
export async function loadChar(base,k,gunz){return cache[k]??=(async()=>{const b=await gunz(base+'p/'+k+'.bin.gz');const n=new Uint32Array(b,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const g=new T.BufferGeometry(),v=H.v;const at=(nm,C,k,sz,nz)=>{g.setAttribute(nm,new T.BufferAttribute(new C(b.slice(o,o+v*k*sz)),k,nz));o+=v*k*sz};at('aP',Int16Array,4,2,true);at('aN',Int8Array,4,1,true);at('aU',Int16Array,2,2,true);at('aSI',Uint8Array,4,1,false);at('aSW',Uint8Array,4,1,true);g.setIndex(new T.BufferAttribute(H.i32?new Uint32Array(b.slice(o)):new Uint16Array(b.slice(o,o+H.f*2)),1));return {H,g}})()}
const EB={};
export class Char{
 constructor(gx,D,k,pal){this.gx=gx;this.k=k;const H=D.H;this.B=H.B;this.J=H.J;this.ix=Object.fromEntries(H.B.map((n,i)=>[n,i]));this.uB=f(new Float32Array(H.B.length*12));const at=EB[k]??=(()=>{const t=new T.CanvasTexture(faceAtlas(k));t.colorSpace=T.NoColorSpace;t.flipY=false;t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.premultiplyAlpha=true;return t})();
  const P=(pal||PAL[k]).map(c=>new T.Vector3(...h(c.length<7?'#222222':c)));const U=this.u={...gx.U,uB:this.uB,uPal:f(P),tF:f(at),uEx:f(0),uWet:f(0),uHurt:f(0),uGh:f(1),uHead:f(new T.Vector3()),uFwd:f(new T.Vector3(0,0,1)),uOl:f(1)};const M=(d,fs,side)=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:d+VS,fragmentShader:fs,side});
  const HD=gx.HD;this.m=[new T.Mesh(D.g,M('',HD+`#define SHN ${gx.q.shn}\n`+G.COM+G.LIT+FS,T.DoubleSide)),new T.Mesh(D.g,M('#define OL\n',HD+G.COM+OF,T.BackSide)),new T.Mesh(D.g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:SK+'void main(){mat4 M=bm(aSI.x)*aSW.x+bm(aSI.y)*aSW.y+bm(aSI.z)*aSW.z+bm(aSI.w)*aSW.w;gl_Position=projectionMatrix*viewMatrix*(M*vec4(aP.xyz*2.,1.));}',fragmentShader:HD+G.SF,side:T.DoubleSide,colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:3}))];for(const m of this.m)m.frustumCulled=false;this.m[2].layers.enable(1);this.m[2].layers.enable(2);gx.sc.add(this.m[0],this.m[1]);gx.ss.add(this.m[2]);
  this.Q=H.B.map(()=>new T.Quaternion());this.W=H.B.map(()=>new T.Matrix4());this.root=new T.Vector3();this.mat=new T.Matrix4();this.ex='n'}
 set ex(e){this.u.uEx.value=EX.indexOf(e)}
 vis(v){this.m.forEach(m=>m.visible=v)}
 free(){this.gx.sc.remove(this.m[0],this.m[1]);this.gx.ss.remove(this.m[2]);this.m.forEach(m=>m.material.dispose())}
 // 世界での 骨の 行列 W（位置と 向き）→ 皮の 行列
 upload(){const a=this.uB.value;for(let i=0;i<this.B.length;i++){const e=this.W[i].elements,j=this.J[i],o=i*12;for(let r=0;r<3;r++){a[o+r*4]=e[r];a[o+r*4+1]=e[4+r];a[o+r*4+2]=e[8+r];a[o+r*4+3]=e[12+r]-(e[r]*j[0]+e[4+r]*j[1]+e[8+r]*j[2])}}const hd=this.W[this.ix.head].elements;this.u.uHead.value.set(hd[12]+hd[4]*.16,hd[13]+hd[5]*.16,hd[14]+hd[6]*.16);this.u.uFwd.value.set(hd[8],hd[9],hd[10])}
 rest(x,y,z,ry=0){const R=new T.Matrix4().makeRotationY(ry);for(let i=0;i<this.B.length;i++){const j=this.J[i];this.W[i].copy(R);const p=new T.Vector3(...j).applyMatrix4(R);this.W[i].setPosition(p.x+x,p.y+y,p.z+z)}this.upload()}
}
