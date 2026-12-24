/* リアルな体（model/chars.py が作った .bin）を読む。毛・布・肌の細かい凹凸は シェーダーで足す。 */
import*as T from'three';
export function parseBin(ab){const dv=new DataView(ab),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl)));let o=4+hl;const n=H.n,tk=(C,k)=>{const a=new C(ab.slice(o,o+n*k*C.BYTES_PER_ELEMENT));o+=a.byteLength;return a};
  const p=tk(Uint16Array,3),nr=tk(Int8Array,3),c=tk(Uint8Array,3),m=tk(Uint8Array,3),si=tk(Uint8Array,4),sw=tk(Uint8Array,4);o=(o-4-hl+3>>2<<2)+4+hl;const I=n>65535?new Uint32Array(ab.slice(o,o+H.t*12)):new Uint16Array(ab.slice(o,o+H.t*6));
  const P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=H.lo[i%3]+p[i]/65535*(H.hi[i%3]-H.lo[i%3]);
  const lin=new Float32Array(n*3);for(let i=0;i<n*3;i++)lin[i]=Math.pow(c[i]/255,2.2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(nr,3,true));g.setAttribute('color',new T.BufferAttribute(lin,3));g.setAttribute('mt',new T.BufferAttribute(m,3));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setIndex(new T.BufferAttribute(I,1));return{g,H}}
const NOISE=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* 共通の素材。shell>0 は 毛の層（0〜1） */
function mat(shell,tint){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,envMapIntensity:1});if(tint)m.color.set(tint);if(!shell){m.side=T.DoubleSide;m.shadowSide=T.DoubleSide}
  m.onBeforeCompile=s=>{s.uniforms.uSh={value:shell};s.uniforms.uSweat=m.userData.sweat||(m.userData.sweat={value:0});
    s.vertexShader='attribute vec3 mt;varying vec3 vR;varying vec3 vMt;varying vec3 vRn;uniform float uSh;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vR=position;vMt=vec3(mt.x/255.,mt.y/255.*.06,mt.z);vRn=normal;
      if(uSh>0.){float L=vMt.y*uSh;vec3 dir=vMt.z>3.5?normalize(vec3(0.,-.25,-.2)):vec3(0.,-.75,-.12);transformed+=normal*L*(1.-.35*uSh)+dir*L*uSh*.75;}`);
    s.fragmentShader='varying vec3 vR;varying vec3 vMt;varying vec3 vRn;uniform float uSh;uniform float uSweat;\n'+NOISE+'\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
      float kd=floor(vMt.z+.5);float bump=0.;float rg=vMt.x;
      if(uSh>0.){if(vMt.y<.0008)discard;float den=kd>3.5?620.:430.;vec3 q=vR*den+vec3(vn(vR*160.),vn(vR*160.+5.),vn(vR*160.+9.))*2.6;vec3 id=floor(q);float hh=h31(id+7.);float r=length(fract(q)-.5-(vec3(h31(id),h31(id+1.7),h31(id+4.1))-.5)*.4);float clump=.55+.45*vn(vR*70.);if(hh*clump*1.25+.12<uSh||r>.62*(1.-uSh*.75))discard;diffuseColor.rgb*=(.50+.62*uSh)*mix(1.,.84+.32*h31(id+3.),clamp(1.5-length(fwidth(vR))*260.,.25,1.));}
      else if(kd>3.5&&kd<4.5){if(vMt.y<.0020*vn(vR*520.)+.0004)discard;diffuseColor.rgb*=.6;}else if(vMt.y>.0008)diffuseColor.rgb*=.5;
      if(kd<.5){bump=vn(vR*900.)*.00016+vn(vR*260.)*.00022;float v=vn(vR*34.);diffuseColor.rgb*=.94+.12*v;diffuseColor.r*=1.+.05*(vn(vR*90.)-.5);rg=mix(rg,rg*.55,uSweat*smoothstep(.35,.7,vn(vR*26.)));}
      else if(kd<1.5){vec2 w=vec2(vR.x+vR.z*.8,vR.y)*1500.;bump=(sin(w.x+w.y)*.5+.5)*.00018+vn(vR*55.)*.0012;diffuseColor.rgb*=.86+.2*vn(vR*vec3(700.,240.,700.));}
      else if(kd>4.5){float b=fract((vR.y*.8+abs(vR.x)*.9+vR.z*.5)*62.);bump=smoothstep(0.,.12,b)*smoothstep(1.,.9,b)*.0016+vn(vR*800.)*.0003;diffuseColor.rgb*=.72+.28*smoothstep(0.,.1,b);}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rg,.05,1.);')
      .replace('#include <normal_fragment_maps>',`if(bump!=0.){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float bx=dFdx(bump),by=dFdy(bump);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(bx*r1+by*r2);float fw=length(fwidth(vR))*600.;normal=normalize(abs(dt)*normal-gr*clamp(1.6-fw,0.,1.));}`)
      // 肌：うすい所が赤く光をとおす感じ（ふちの光）
      .replace('#include <opaque_fragment>',`if(kd<.5&&uSh<=0.){float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=diffuseColor.rgb*vec3(.34,.10,.05)*fr;}
      if(uSh>0.){float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);outgoingLight*=1.+fr*.7*uSh;}\n#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'real'+(shell?1:0);return m}
export function realBody(bin,{shells=12,tint=null}={}){const{g,H}=bin,root=new T.Group(),bones=H.bones.map(b=>{const x=new T.Bone();x.name=(/^(Tail|Sway)/.test(b[0])?'':'mixamorig')+b[0];return x});
  H.bones.forEach((b,i)=>{const p=new T.Vector3(...b[2]);if(b[1]<0)root.add(bones[i]);else{p.sub(new T.Vector3(...H.bones[b[1]][2]));bones[b[1]].add(bones[i])}bones[i].position.copy(p)});root.updateMatrixWorld(true);
  const sk=new T.Skeleton(bones),mats=[],add=(geo,m,sh)=>{const s=new T.SkinnedMesh(geo,m);s.castShadow=!sh;s.receiveShadow=true;s.frustumCulled=false;if(sh)s.userData.shell=1;root.add(s);s.bind(sk,new T.Matrix4());mats.push(m)};
  add(g,mat(0,tint),0);if(H.fur){const f=g.clone();f.index=g.index;f.setDrawRange(0,H.fur*3);for(let i=1;i<=shells;i++)add(f,mat(i/shells,tint),1)}
  root.userData={tail:bones.filter(b=>/^Tail/.test(b.name)),sway:bones.filter(b=>/^Sway/.test(b.name)),mats};return root}
