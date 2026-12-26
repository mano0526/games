/* リアルな体（model/chars.py が作った .bin）を読む。毛・布・肌の細かい凹凸は シェーダーで足す。 */
import*as T from'three';
export function parseBin(ab){const dv=new DataView(ab),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl)));let o=4+hl;const n=H.n,tk=(C,k)=>{const a=new C(ab.slice(o,o+n*k*C.BYTES_PER_ELEMENT));o+=a.byteLength;return a};
  const p=tk(Uint16Array,3),nr=tk(Int8Array,3),c=tk(Uint8Array,3),m=tk(Uint8Array,3),si=tk(Uint8Array,4),sw=tk(Uint8Array,4),uv=H.uv?tk(Uint16Array,2):null;o=(o-4-hl+3>>2<<2)+4+hl;const I=n>65535?new Uint32Array(ab.slice(o,o+H.t*12)):new Uint16Array(ab.slice(o,o+H.t*6));
  const P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=H.lo[i%3]+p[i]/65535*(H.hi[i%3]-H.lo[i%3]);
  const lin=new Float32Array(n*3);for(let i=0;i<n*3;i++)lin[i]=Math.pow(c[i]/255,2.2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(nr,3,true));g.setAttribute('color',new T.BufferAttribute(lin,3));g.setAttribute('mt',new T.BufferAttribute(m,3));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setIndex(new T.BufferAttribute(I,1));return{g,H}}
const NOISE=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
// うろこ：粒の集まり。返すのは x＝ふちまでの近さ（0 みぞ〜1 まん中）、y＝粒ごとの乱数
vec2 scl(vec3 p){vec3 i=floor(p),f=fract(p)-.5;vec3 s=step(vec3(0.),f)*2.-1.;float a=9.,b=9.,id=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1)*s;vec3 c=i+o;float r=h31(c+3.);vec3 q=o+(vec3(r,h31(c+11.),h31(c+23.))-.5)*.55-f;float d=dot(q,q);if(d<a){b=a;a=d;id=r;}else b=min(b,d);}return vec2(clamp((sqrt(b)-sqrt(a))*2.2,0.,1.),id);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* 共通の素材。shell>0 は 毛の層（0〜1） */
function mat(shell,tint,skin){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,envMapIntensity:1});m.userData.sweat={value:0};m.userData.flex={value:0};m.userData.bo={value:0};m.userData.kg={value:0};m.userData.dm={value:0};if(shell)m.alphaToCoverage=true;if(tint)m.color.set(tint);if(!shell){m.side=T.DoubleSide;m.shadowSide=T.DoubleSide}
  m.onBeforeCompile=s=>{s.uniforms.uSh={value:shell};s.uniforms.uDm=m.userData.dm;s.uniforms.uFlex=m.userData.flex||(m.userData.flex={value:0});if(skin){s.uniforms.tSk={value:skin[0]};s.uniforms.tSh={value:skin[1]};s.uniforms.tHr={value:skin[2]}}const SK=skin?'#define SKIN\n':'';s.uniforms.uKg=m.userData.kg||(m.userData.kg={value:0});s.uniforms.uBo=m.userData.bo||(m.userData.bo={value:0});s.uniforms.uSweat=m.userData.sweat||(m.userData.sweat={value:0});
    s.vertexShader=SK+'uniform float uFlex;\n#ifdef SKIN\nvarying vec2 vS;\n#endif\nattribute vec3 mt;varying vec3 vR;varying vec3 vMt;varying vec3 vRn;uniform float uSh;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vR=position;vMt=vec3(mt.x/255.,mt.y/255.*.06,mt.z);vRn=normal;
      #ifdef SKIN
      vS=uv;if(mt.z<.5&&position.y<1.5){float ax=abs(position.x);transformed+=normal*uFlex*(.0055*smoothstep(.20,.27,ax)*smoothstep(.44,.34,ax)+.0030*smoothstep(.21,.12,ax)*smoothstep(1.12,1.3,position.y));}
      #endif
      if(uSh>0.){float L=vMt.y*uSh;vec3 dir=vMt.z>3.5?normalize(vec3(0.,-.25,-.2)):vec3(0.,-.75,-.12);transformed+=normal*L*(1.-.35*uSh)+dir*L*uSh*.75;}`);
    s.fragmentShader=SK+'uniform float uFlex;\n#ifdef SKIN\nuniform sampler2D tSk,tSh,tHr;varying vec2 vS;\n#endif\nvarying vec3 vR;varying vec3 vMt;varying vec3 vRn;uniform float uSh;uniform float uSweat,uBo,uKg,uDm;\n'+NOISE+'\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
      float kd=floor(vMt.z+.5);float bump=0.;float rg=vMt.x;
      if(uSh>0.){if(vMt.y<.0008)discard;float den=kd>3.5?620.:460.,px=length(fwidth(vR));for(int i=0;i<3;i++)if(px*den>1.15)den*=.5;   // 1本が 画面の点より細くならないように（ざらつき防止）
        // 毛は 下へ ねているので たてに長い すじにする
        vec3 fl=vec3(vn(vR*38.),vn(vR*38.+5.),vn(vR*38.+9.))-.5;vec3 q=(vR+fl*.010+vec3(0.,uSh*vMt.y*.5,0.))*den*vec3(1.,.30,1.);vec3 id=floor(q);float hh=h31(id+7.);float r=length((fract(q)-.5-(vec3(h31(id),h31(id+1.7),h31(id+4.1))-.5)*.4)*vec3(1.,.55,1.));float clump=.60+.40*vn(vR*vec3(75.,30.,75.));
        float a1=(hh*clump*1.25+.12-uSh)*6.,a2=(.62*(1.-uSh*.72)-r)*5.;diffuseColor.a=clamp(min(a1,a2)+.5,0.,1.);if(diffuseColor.a<.04)discard;diffuseColor.rgb*=(.42+.72*uSh)*(.86+.28*h31(id+3.))*(.82+.36*vn(vR*vec3(60.,22.,60.)));}
      else if(kd>3.5&&kd<4.5){if(vMt.y<.0020*vn(vR*520.)+.0004)discard;diffuseColor.rgb*=.6;}else if(vMt.y>.0008)diffuseColor.rgb*=.5;
      #ifdef SKIN
      if(kd>5.5){vec4 q=texture2D(tHr,vS);if(q.a<.42)discard;float gl=dot(q.rgb,vec3(.33));diffuseColor.rgb=vec3(.020,.016,.015)+vec3(.62,.48,.40)*gl*gl*2.2;float st=vn(vec3(vS*vec2(900.,900.),3.));diffuseColor.rgb*=.55+.9*st;rg=.86-.15*gl;bump=gl*.005+st*.0005;}else
      #endif
      if(kd>6.5){ // うろこ：腹（明るい所）は 横ならびの板、ほかは 粒
        float lm=dot(diffuseColor.rgb,vec3(.3,.59,.11)),be=smoothstep(.16,.26,lm);vec2 a=scl(vR*vec3(46.,40.,46.)),b=scl(vR*118.+7.);float big=smoothstep(.0,.35,a.x),sm=smoothstep(.0,.45,b.x);
        vec2 g=vec2(vR.x*24.,vR.y*30.);g.x+=.5*mod(floor(g.y),2.);vec2 gf=abs(fract(g)-.5);float pl=smoothstep(.5,.42,gf.x)*smoothstep(.5,.40,gf.y);
        float ht=mix(big*.88+sm*.12,pl,be);bump=ht*mix(.0024,.0016,be)+vn(vR*300.)*.00010;
        diffuseColor.rgb*=mix(.40,1.10,smoothstep(0.,.5,mix(big*(.7+.3*sm),pl*.6+.4,be)))*(.80+.40*mix(a.y,.5,be*.6));rg=mix(.78,.44,ht)-.10*a.y;rg=mix(rg,rg*.6,uSweat*.5);
      }else if(kd<.5){
        #ifdef SKIN
        vec3 sh=texture2D(tSh,vS).rgb;diffuseColor.rgb*=2.*texture2D(tSk,vS).rgb;float hd=smoothstep(1.52,1.56,vR.y);
        // 力を入れると 血管が うき、筋肉の みぞが 深くなる
        bump=(sh.r-.5)*.0011+sh.g*.0016*(.45+uFlex)*(1.-hd)+(sh.b-.5)*(.0050+.0040*uFlex)*(1.-hd);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,.86,.82),uSweat*.35);
        rg=clamp(rg-.04+(.5-sh.r)*.6,.34,.85);
        // 汗：しめった つや と、つぶ（上から下へ すじ）
        float wt=uSweat*smoothstep(.30,.62,vn(vR*vec3(17.,9.,17.))+.12*sh.r);rg=mix(rg,.33,wt*.7);
        vec3 dq=vR*vec3(150.,120.,150.);vec3 di=floor(dq);float dn=h31(di);vec3 dc=fract(dq)-.5-(vec3(h31(di+3.),h31(di+5.),h31(di+8.))-.5)*.5;float dr=smoothstep(.30,.05,length(dc))*step(1.-.30*uSweat,dn);bump+=dr*.0012;rg=mix(rg,.18,dr);
        if(vR.y<1.012&&vR.y>.50){diffuseColor.rgb=vec3(.012,.013,.020);rg=.9;bump=0.;}   // ズボンの中は 黒い 下ばき（腰を ひねると すき間から 肌が 見えていた）
        #else
        bump=vn(vR*900.)*.00016+vn(vR*260.)*.00022;float v=vn(vR*34.);diffuseColor.rgb*=.94+.12*v;diffuseColor.r*=1.+.05*(vn(vR*90.)-.5);rg=mix(rg,rg*.55,uSweat*smoothstep(.35,.7,vn(vR*26.)));
        #endif
      }
      else if(kd<1.5){vec2 w=vec2(vR.x+vR.z*.8,vR.y)*1500.;bump=(sin(w.x+w.y)*.5+.5)*.00018+vn(vR*55.)*.0012;diffuseColor.rgb*=.86+.2*vn(vR*vec3(700.,240.,700.));}
      else if(kd>4.5&&kd<5.5){float b=fract((vR.y*.8+abs(vR.x)*.9+vR.z*.5)*62.);bump=smoothstep(0.,.12,b)*smoothstep(1.,.9,b)*.0016+vn(vR*800.)*.0003;diffuseColor.rgb*=.72+.28*smoothstep(0.,.1,b);}
      // 戦った あと：体力が へるほど、肌に 赤み・あざ・すり傷、体じゅうに 土ぼこり（uDm 0〜1）
      if(uDm>0.){
        #ifdef SKIN
        if(kd<.5&&(vR.y>1.012||vR.y<.5)){float fc=smoothstep(1.5,1.56,vR.y),nb=vn(vR*vec3(13.,10.,13.)+17.)*.62+vn(vR*34.+3.)*.38,br=smoothstep(.66-.10*fc-.14*uDm,.80-.12*uDm,nb)*uDm;
          diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.02,.62,.58),vec3(.66,.46,.56),smoothstep(.70,.86,nb)),br*.85);
          float su=dot(vR,vec3(.62,.76,.2)),sv=dot(vR,vec3(.76,-.62,.15)),sc=smoothstep(.66,.80,vn(vec3(su*26.,sv*340.,vR.z*14.))*.8+vn(vR*420.)*.2)*smoothstep(.62-.08*uDm,.70-.08*uDm,vn(vR*vec3(17.,14.,17.)+41.))*smoothstep(.25,.6,uDm);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.040,.030),sc*.75);rg=mix(rg,.42,sc*.6);}
        #endif
        if(kd<2.5||kd>3.5){float du=smoothstep(.46,.74,vn(vR*vec3(8.,7.,8.)+5.)*.40+vn(vR*27.)*.28+vn(vR*95.)*.18+vn(vR*330.)*.14+.08*smoothstep(1.,.2,vR.y))*uDm;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.19,.155),du*(kd>1.5&&kd<2.5?.62:.40));rg=mix(rg,.92,du*.5);}}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rg,.05,1.);')
      .replace('#include <normal_fragment_maps>',`if(bump!=0.){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float bx=dFdx(bump),by=dFdy(bump);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(bx*r1+by*r2);float fw=length(fwidth(vR))*600.;vec3 nn=normal*1.-gr/max(abs(dt),1e-12)*clamp(1.6-fw,0.,1.);float nl=dot(nn,nn);if(abs(dt)>1e-12&&nl>1e-6&&nl<1e6)normal=nn*inversesqrt(nl);}`)
      // 肌：うすい所が赤く光をとおす感じ（ふちの光）
      .replace('#include <opaque_fragment>',`if(kd<.5&&uSh<=0.){float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=diffuseColor.rgb*vec3(.34,.10,.05)*fr;}
      if(uSh>0.){float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);outgoingLight*=1.+fr*.7*uSh;}
      /* 影：すみのように黒く、ふちだけ 赤むらさきに もえる */if(uKg>0.){float kf=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.8);outgoingLight=vec3(dot(outgoingLight,vec3(.3,.59,.11)))*vec3(.12,.105,.15)+vec3(.95,.07,.16)*kf*(uSh>0.?.13:.50);}
      /* 息切れ：体の色が ぬけて 灰色に。ふちだけ あやしく赤い */if(uBo>0.){float bl=dot(outgoingLight,vec3(.3,.59,.11));float bf=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.5);outgoingLight=mix(outgoingLight,vec3(bl)*vec3(.92,.90,1.02),uBo*.88)+vec3(.55,.06,.03)*bf*uBo*.55;}\n#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'real'+(shell?1:0)+(skin?'s':'');return m}
export function realBody(bin,{shells=12,tint=null,skin=null,col=null,kage=0}={}){const{H}=bin,g=col?col(bin.g):bin.g,root=new T.Group(),bones=H.bones.map(b=>{const x=new T.Bone();x.name=(/^(Tail|Sway)/.test(b[0])?'':'mixamorig')+b[0];return x});
  H.bones.forEach((b,i)=>{const p=new T.Vector3(...b[2]);if(b[1]<0)root.add(bones[i]);else{p.sub(new T.Vector3(...H.bones[b[1]][2]));bones[b[1]].add(bones[i])}bones[i].position.copy(p)});root.updateMatrixWorld(true);
  const sk=new T.Skeleton(bones),mats=[],add=(geo,m,sh)=>{const s=new T.SkinnedMesh(geo,m);s.castShadow=!sh;s.receiveShadow=true;s.frustumCulled=false;if(sh){s.userData.shell=1;s.layers.set(1)}root.add(s);s.bind(sk,new T.Matrix4());if(!geo.boundingBox)geo.computeBoundingBox();s.boundingBox=geo.boundingBox.clone();s.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.6);mats.push(m)},own=g===bin.g?[]:[g];
  add(g,mat(0,tint,skin),0);if(H.fur){const f=g.clone();f.index=g.index;f.setDrawRange(0,H.fur*3);own.push(f);for(let i=1;i<=shells;i++)add(f,mat(i/shells,tint),1)}
  mats.forEach(m=>m.userData.kg.value=kage?1:0);root.userData={jaw:bones.find(b=>b.name==='mixamorigJaw'),tail:bones.filter(b=>/^Tail/.test(b.name)),sway:bones.filter(b=>/^Sway/.test(b.name)),mats,/* 片づけ：この体だけの 形と 骨の表を 記憶から のぞく。元の体 bin.g と 同じ入れ物を 使っている分は 残す */free(){sk.dispose();const B=Object.values(bin.g.attributes);for(const q of own){for(const k in q.attributes)if(B.includes(q.attributes[k]))q.deleteAttribute(k);if(q.index===bin.g.index)q.index=null;q.dispose()}}};return root}
