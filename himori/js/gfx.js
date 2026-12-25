// 描画エンジン：素材（濡れ・苔・摩耗）、霧、接触影、反射、色づくり
import * as T from 'three';
export const Q={ // 画質
  low:{sd:16,px:.6,shadow:1024,ao:0,vol:0,ssr:0,grass:.35,far:55,msaa:0,lights:3,rain:.4,bloom:1,mb:0,pom:0},
  mid:{sd:20,px:.8,shadow:2048,ao:1,vol:12,ssr:14,grass:.65,far:75,msaa:2,lights:4,rain:.7,bloom:1,mb:1,pom:0},
  high:{sd:26,px:1,shadow:3072,ao:1,vol:18,ssr:24,grass:1,far:95,msaa:4,lights:6,rain:1,bloom:1,mb:1,pom:8},
  ultra:{sd:40,px:1.34,shadow:4096,ao:2,vol:28,ssr:36,grass:1.25,far:120,msaa:4,lights:8,rain:1.3,bloom:1,mb:1,pom:14}};
export const U={ // 全素材で共有する値
  uT:{value:0},uWet:{value:1},uRain:{value:1},uWind:{value:new T.Vector4(.8,0,.6,1)},uNoise:{value:null},uMossD:{value:null},uMossN:{value:null},
  uPrev:{value:null},uPrevD:{value:null},uPrevVP:{value:new T.Matrix4()},uPrevInvP:{value:new T.Matrix4()},uSSR:{value:0},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color()},uHero:{value:new T.Vector3()},uSnow:{value:0},uFire:{value:0},uTrk:{value:null},uPool:{value:new T.Vector4(0,0,8,0)}};
export const TRK=40; // 足あとの絵が受けもつ広さ（m）。くり返して使う
const loader=new T.TextureLoader();let aniso=8;
// 実写スキャンの素材（Poly Haven）は画質で大きさを変える。無ければ一段下を使う
const PHS=/^(wood|beam|thatch|wall|stone|bark|mud|gravel|litter|moss|fabric)_/,P4=/^((wood|stone|thatch)_[dn])$/;let res=1;const SITE=/himori\.html$/.test(location.pathname);export const setRes=r=>{res=SITE?r:Math.min(r,2)}; // 単独のページ（SITE でない）には 4K と .z を置いていない
export const path=(n,mx=4)=>{const b=n.replace('.webp','');const r=!PHS.test(n)?1:res>=4&&mx>=4&&P4.test(b)?4:res>=2&&mx>=2?2:1;return 'himori/tex'+(r>1?r:res===.5&&mx>1&&/_[dnr]$/.test(b)?0:'')+'/'+n};
export const texs={};export const prog={n:0,d:0};
export function tex(n,srgb,rep=true){if(texs[n])return texs[n];prog.n++;const t=loader.load(path(n),()=>{prog.d++},undefined,()=>{const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;prog.d++};im.onerror=()=>{prog.d++;console.warn('絵なし',n)};im.src=path(n,res<1?1:2)});if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=aniso;return texs[n]=t}
const pbr=n=>({d:tex(n+'_d.webp',1),n:tex(n+'_n.webp'),r:tex(n+'_r.webp')});
// 月だまり：戦いの場にだけ 梢の切れ間から 月が落ちる（uPool＝中心x,z・半径・強さ。0 なら計算しない）
export const POOL=`uniform vec4 uPool;
vec3 pool(vec3 p,vec3 n){if(uPool.w<=0.)return vec3(0.);float d=length(p.xz-uPool.xy)/uPool.z;if(d>1.7)return vec3(0.);
#ifdef RIM
 float g=.5;/* 人には まだらを のせない（服の しみに見える） */
#else
 float g=texture2D(uNoise,p.xz*.045+vec2(.37,uT*.0015)).r*.6+texture2D(uNoise,p.xz*.14+uT*.003).g*.4;
#endif
 return vec3(.50,.68,1.)*uPool.w*smoothstep(1.45,.35,d+(g-.5)*1.3)*(.30+.70*max(dot(n,uSun),0.));}
`;
export const HEAD=`
uniform float uT,uWet,uRain,uSnow;uniform sampler2D uNoise,uMossD;uniform vec3 uSun,uSunC;
${POOL}varying vec4 vC;varying vec3 vW,vWN,vP;varying float vR;varying vec2 vB;
float wetK;`;
const VH=`attribute vec4 col;varying vec4 vC;varying vec3 vW,vWN,vP;varying float vR;varying vec2 vB;uniform float uT;uniform vec4 uWind;uniform vec3 uHero;`;
/** 共通の素材。o: tex 名, s UV倍率, tint, rough 倍率, metal, moss 苔の量, wear 角の色, wet 濡れやすさ, leaf 葉, sway 旗 */
export function mat(o){
  const t=o.tex?pbr(o.tex):{};
  const m=new T.MeshStandardMaterial({map:o.map||t.d||null,normalMap:o.nmap||t.n||null,color:o.color??0xffffff,metalness:o.metal??0,roughness:1,side:o.double?T.DoubleSide:T.FrontSide,alphaTest:o.leaf||o.cut?.42:0,envMapIntensity:o.env??1});
  if(m.normalMap)m.normalScale.set(o.ns??1,o.ns??1);if(o.leaf||o.cut)m.alphaToCoverage=true;
  if(o.emissive){m.emissive=new T.Color(o.emissive);m.emissiveIntensity=o.ei??1;}
  const un={uTR:{value:t.r||null},uRo:{value:o.rough??1},uMoss:{value:o.moss??0},uWear:{value:new T.Color(o.wear??0x000000)},uWk:{value:o.wear===undefined?0:(o.wk??1)},uWetM:{value:o.wet??1},uVar:{value:o.vary??.28},uS:{value:o.s??1},uTint:{value:new T.Color(o.tint??0xffffff)},uMask:{value:o.mask||null},uTint2:{value:new T.Color(o.tint2??0xffffff)},uGlow:{value:o.glow??0},uTr:{value:o.trans??.6},uSnM:{value:o.snow??(o.skin||o.sway||o.lantern||o.emissive?0:1)}};
  m.userData.u=un;
  m.defines={...(m.defines||{}),...(o.rim?{RIM:1}:{}),...(t.r?{HR:1}:{}),...(o.leaf?{LEAF:1}:{}),...(o.sway?{SWAY:1}:{}),...(o.mask?{MASK:1}:{}),...(o.wear!==undefined?{WEAR:1}:{}),...(o.moss?{MOSS:1}:{}),...(o.skin?{NOB:1}:{}),...(o.lantern?{LANT:1}:{}),...(o.fuzz?{FUZZ:1}:{})};
  m.customProgramCacheKey=()=>'hm'+JSON.stringify(m.defines);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,un,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VH).replace('#include <begin_vertex>',`
      vec3 transformed=position;vC=col;vP=position;vec3 io=vec3(0.);
      #ifdef USE_INSTANCING
        io=instanceMatrix[3].xyz;
      #else
        io=modelMatrix[3].xyz;
      #endif
      vR=fract(sin(dot(io.xz,vec2(12.99,78.23)))*4375.5);
      #if defined(LEAF)||defined(SWAY)
        { vec3 wp=io+position;float g=sin(uT*.55+dot(wp.xz,uWind.xz)*.12)*.5+.5;g=g*g*uWind.w+.25;
          #ifdef SWAY
            float k=(uv.x*.75+(1.-uv.y)*.35);transformed+=vec3(uWind.x,0.,uWind.z)*0.+normal*(sin(uT*5.2+uv.y*7.+uv.x*4.)*.085*k*g+sin(uT*9.1+uv.y*15.)*.02*k*g)+normal*.12*k*g;
          #else
            float k=vC.g;float ph=dot(wp,vec3(1.7,2.1,1.3));
            transformed+=(uWind.xyz*(.055*k+.0009*position.y*position.y)*g*(1.+.5*sin(uT*1.6+ph*.2))+vec3(sin(uT*6.+ph*3.),sin(uT*7.3+ph*2.3),cos(uT*5.5+ph*2.7))*.013*k*g);
            #ifdef USE_INSTANCING
              if(position.y<.9&&io.y+position.y<3.){vec3 d=wp-uHero;float q=smoothstep(.95,.15,length(d.xz))*k;transformed.xz+=normalize(d.xz+.001)*q*.22;transformed.y-=q*.18;}
            #endif
          #endif
        }
      #endif`).replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wp4=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp4=instanceMatrix*wp4;
      #endif
      vW=(modelMatrix*wp4).xyz;vWN=inverseTransformDirection(transformedNormal,viewMatrix);
      vB=uv;`);
    let f=s.fragmentShader;
    f=f.replace('#include <common>','#include <common>\n'+HEAD+`float vh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(vh(i),vh(i+vec2(1.,0.)),f.x),mix(vh(i+vec2(0.,1.)),vh(i+1.),f.x),f.y);}
uniform sampler2D uTR,uMask;float snK=0.,metalK=0.,ced=0.,leafL=0.;vec2 cedN=vec2(.5);float grs=0.;uniform float uSnM,uRo,uMoss,uWk,uWetM,uVar,uS,uGlow,uTr;uniform vec3 uWear,uTint,uTint2;vec2 bu;vec3 hr;float mossK;float foldK=1.;`)
    .replace('#include <map_fragment>',`
      bu=vB*uS;
      #if !defined(LEAF)&&!defined(SWAY)&&!defined(NOB)
        bu+=vec2(vC.b*7.3+vR*3.1,vC.b*3.7+vR*5.3);
      #endif
      vec4 nz=texture2D(uNoise,vW.xz*.043+vW.y*.031);vec4 nf=texture2D(uNoise,vW.xz*.37+vW.yx*.29);
      hr=vec3(1.,.8,.5);mossK=0.;
      #ifdef USE_MAP
        vec4 td=texture2D(map,bu);
        #if defined(LEAF)
          float dd=length(vW-cameraPosition);{vec2 ce=floor(bu*4.);ced=ce==vec2(3.,0.)?1.:ce==vec2(0.,1.)||ce==vec2(2.,3.)?.75:0.;grs=ce==vec2(3.,1.)||ce==vec2(3.,3.)?1.:0.;}td.a*=1.+min(dd*.013,bu.x>.74&&bu.x<1.01?.34:.62)*(1.-ced*.8)*(1.-grs*.55*uSnow);
          // 杉：1枚ごとに ちがう欠けと まだら（cedN）
          if(ced>.5){cedN=texture2D(uNoise,bu*vec2(2.3,2.9)+vec2(vC.b*5.7,vC.b*3.1+vR)).rg;td.a*=smoothstep(.16,.46,cedN.x+.22*(1.-vC.g))*1.12;}
          td.rgb*=mix(1.,mix(.42,1.12,smoothstep(.0,.8,vC.g)),grs);
          // 杉：枝の付け根は暗く、枝先は明るく（1枚まるごと同じ明るさだと 切り紙に見える）
          leafL=dot(td.rgb,vec3(.3,.6,.1));td.rgb*=mix(1.,mix(.30,1.25,smoothstep(.0,.95,vC.g))*mix(.62,1.5,smoothstep(.015,.075,leafL)),ced);
        #endif
        diffuseColor*=td;
      #endif
      #ifdef HR
        hr=texture2D(uTR,bu).rgb;
      #endif
      #ifdef MASK
        float mk=texture2D(uMask,bu).r;diffuseColor.rgb*=mix(uTint,uTint2,mk);
      #else
        diffuseColor.rgb*=uTint;
      #endif
      // 部品ごと・場所ごとの色むら（くり返しを消す）
      diffuseColor.rgb*=1.+(vC.b-.5)*uVar*1.6+(nz.r-.5)*uVar*1.5;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.04,1.,.93),clamp((nz.g-.42)*uVar*2.2,0.,.5));
      vec3 gn=normalize(vWN)*(gl_FrontFacing?1.:-1.);
      #ifdef WEAR
        float we=smoothstep(.42,.8,vC.g*(.55+.75*nf.g)+(hr.b-.5)*.25)*uWk;diffuseColor.rgb=mix(diffuseColor.rgb,uWear,we*.75);
      #endif
      #ifdef MOSS
        { float up=clamp(gn.y*.75+.25,0.,1.);mossK=smoothstep(.36,.64,vC.a*uMoss*(.35+.65*up)+(nz.b-.5)*1.05+(nf.r-.5)*.55+(.5-hr.b)*.35-(1.-vC.r)*.0)*smoothstep(-.35,.25,gn.y+.25);
          vec3 mc=texture2D(uMossD,vW.xz*.8+vW.y*.63).rgb;mossK*=min(1.,vC.a*1.8);diffuseColor.rgb=mix(diffuseColor.rgb,mc*(.65+.6*nf.g),mossK*.88);
}
      #endif
      wetK=uWet*uWetM*smoothstep(-.55,.35,gn.y+(nz.a-.5)*.7)*(1.-mossK*.55);
      #ifdef LEAF
        wetK=uWet*.6;
      #endif
      diffuseColor.rgb*=mix(1.,.52,wetK*(hr.g));
      if(uSnow*uSnM>.0){ // 雪：上を向いた面に積もる。軒の下（vC.r が暗い所）には積もらない
        #ifdef LEAF
          snK=smoothstep(.40,.62,nf.r*.55+nz.b*.35+abs(gn.y)*.30+(vR-.5)*.25)*.92;/* 草：先のほうにだけ まだらに */snK=mix(snK,smoothstep(.62,1.05,vC.g+(nf.r-.5)*1.1+(vC.b-.5)*.5)*.72,grs);snK=mix(snK,smoothstep(.55,.80,cedN.y+(vC.g-.55)*.34+(leafL-.035)*4.+(nf.r-.5)*.4)*.80,ced);
        #else
          float up2=gn.y+(nf.g-.5)*.55+(hr.b-.5)*.30;snK=smoothstep(.42,.72,up2)*smoothstep(.18,.45,vC.r);snK=max(snK,smoothstep(.62,.80,nf.b+.25*gn.y)*.35*smoothstep(-.1,.3,gn.y));
        #endif
        snK*=uSnow*uSnM;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.79,.86)*(.90+.16*nf.a)*mix(1.,mix(.34,.92,vC.g)*mix(.72,1.1,cedN.x),ced),snK);wetK*=1.-snK;mossK*=1.-snK;}
      `)
    .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(hr.g*uRo,.045,1.);
      #ifdef WEAR
        roughnessFactor=mix(roughnessFactor,.42,smoothstep(.42,.8,vC.g*(.55+.75*nf.g))*uWk*.4);
      #endif
      roughnessFactor=mix(roughnessFactor,.95,mossK*.7);
      { float film=smoothstep(.35,.75,wetK-(hr.b-.45)*.55+(nf.b-.5)*.35);roughnessFactor=mix(roughnessFactor*mix(1.,.72,wetK),.25+.14*nf.r,film*.78*(1.-mossK*.6)); }
      #ifdef LEAF
        roughnessFactor=mix(.62,.30,wetK);
      #endif
      roughnessFactor=mix(roughnessFactor,.88,snK);metalK=snK;
      #ifdef FUZZ
        roughnessFactor=clamp(.80+.18*(hr.g-.5)-.16*wetK*smoothstep(.5,.75,nf.b),.55,1.);
      #endif`)
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-metalK);')
    .replace('#include <normal_fragment_maps>',(T.ShaderChunk.normal_fragment_maps).replaceAll('vNormalMapUv','bu')+`
      #ifdef USE_NORMALMAP
        normal=normalize(mix(normal,nonPerturbedNormal,wetK*.28*step(.6,wetK)));
      #endif
      #ifdef FUZZ
        { // 布の大きなしわ：上から下へ流れる溝
          float a=atan(vP.x-sign(vP.x)*.11,vP.z+.02);vec2 q=vec2(a*2.6+vP.y*1.6,vP.y*2.7+sign(vP.x)*7.);
          vec2 wq=q+vec2(vn(q*.9+3.)*1.3,vn(q*.7+9.)*1.1);float w=vn(wq),w2=vn(vec2(wq.x*2.2+wq.y*.7,wq.y*1.5-wq.x*.4)+17.);
          float r1_=1.-sqrt((w*2.-1.)*(w*2.-1.)+.012),r2_=1.-sqrt((w2*2.-1.)*(w2*2.-1.)+.02);float h=r1_*r1_*.030+r2_*r2_*.011;
          vec3 px_=dFdx(-vViewPosition),py_=dFdy(-vViewPosition);vec3 r1=cross(py_,normal),r2=cross(normal,px_);float dt_=dot(px_,r1);
          vec2 dh=clamp(vec2(dFdx(h),dFdy(h)),-.006,.006);vec3 g_=sign(dt_)*(dh.x*r1+dh.y*r2);normal=normalize(abs(dt_)*normal-g_*1.0);foldK=smoothstep(-.004,.016,h);}
      #endif`)
    .replace('#include <aomap_fragment>',`{ float ao=vC.r*mix(1.,hr.r,.8)*mix(.55,1.,foldK);ao=mix(ao,1.,uGlow);reflectedLight.indirectDiffuse*=ao;float sN=saturate(dot(geometryNormal,geometryViewDir));reflectedLight.indirectSpecular*=saturate(pow(sN+ao,exp2(-16.*roughnessFactor-1.))-1.+ao)*smoothstep(.0,.5,vC.r);reflectedLight.directDiffuse*=mix(1.,hr.r,.45);reflectedLight.directSpecular*=mix(hr.r,1.,.4); }`)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #ifdef LEAF
        { float bk=pow(saturate(dot(-geometryViewDir,normalize((viewMatrix*vec4(uSun,0.)).xyz))*.5+.5),2.5);reflectedLight.directDiffuse+=diffuseColor.rgb*diffuseColor.rgb*uSunC*(.10+bk*.9)*uTr*(1.-snK*.85)*smoothstep(.1,.7,vC.r)*vec3(1.6,1.25,.7);float fd=smoothstep(6.,26.,length(vW-cameraPosition));reflectedLight.directSpecular*=.34*(1.-.65*fd);reflectedLight.indirectSpecular*=1.-.55*fd; }
      #endif
      #ifdef FUZZ
        reflectedLight.directDiffuse+=diffuseColor.rgb*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),2.5)*.16;reflectedLight.directSpecular*=.25;reflectedLight.indirectSpecular*=.35;
      #endif
      #ifdef RIM
        { // 人の輪郭：空からの光で ふちどる（背景に溶けこませない）
          float rm=pow(1.-saturate(dot(nonPerturbedNormal,geometryViewDir)),2.4);float up=smoothstep(-.35,.8,dot(nonPerturbedNormal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz));
          reflectedLight.directDiffuse+=(diffuseColor.rgb*.75+.045)*vec3(.80,.94,1.12)*rm*up*(.35+.65*vC.r)*(1.-.75*uSnow)*(3.4+3.2*uPool.w); }
      #endif
      if(uPool.w>0.)reflectedLight.directDiffuse+=diffuseColor.rgb*pool(vW,vWN)*(.3+.7*vC.r)
      #ifdef LEAF
        *.35
      #endif
        ;`);
    s.fragmentShader=f;m.userData.s=s};
  // 影の形にも葉の抜きと風を効かせる
  if(o.leaf||o.cut||o.sway){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:o.sway?0:.4,side:T.DoubleSide});m.userData.depth=d;}
  return m}
// ---------- 後処理 ----------
const FSV=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const DP=`uniform sampler2D tD;uniform mat4 iP,iV;uniform vec2 px;uniform vec3 cam;
float rawD(vec2 u){return texture2D(tD,u).r;}
vec3 vp(vec2 u,float d){vec4 p=iP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
export class Post{
  constructor(R){this.R=R;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s=new T.Scene();this.s.add(this.q);
    this.c={iP:{value:new T.Matrix4()},iV:{value:new T.Matrix4()},P:{value:new T.Matrix4()},px:{value:new T.Vector2()},cam:{value:new T.Vector3()},tD:{value:null}};
    const M=(f,u,d)=>new T.ShaderMaterial({vertexShader:FSV,fragmentShader:f,uniforms:u,defines:d||{},depthTest:false,depthWrite:false,blending:T.NoBlending});
    this.fr={value:0};
    // 接触影つきのAO（画面空間）
    this.ao=M(`varying vec2 v;${DP}uniform mat4 P;uniform vec3 sunV;uniform float fr;vec2 sn(vec2 q){vec2 z=vec2(textureSize(tD,0));return (floor(q*z)+.5)/z;} // 深さの画素の中心にそろえる（ずれると縞になる）
      void main(){vec2 v0=sn(v+px*.01);float d=rawD(v0);if(d>=1.){gl_FragColor=vec4(1.);return;}vec3 p=vp(v0,d);
      vec2 e=px;vec3 r=vp(v0+vec2(e.x,0.),rawD(v0+vec2(e.x,0.)))-p,l=p-vp(v0-vec2(e.x,0.),rawD(v0-vec2(e.x,0.))),u=vp(v0+vec2(0.,e.y),rawD(v0+vec2(0.,e.y)))-p,b=p-vp(v0-vec2(0.,e.y),rawD(v0-vec2(0.,e.y)));
      vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(u.z)<abs(b.z)?u:b;vec3 n=normalize(cross(dx,dy));
      float rnd=ign(gl_FragCoord.xy+fr*5.588),o=0.;float R=min(.32/-p.z*P[1][1]*.5,.14);
      for(int i=0;i<NS;i++){float a=(float(i)+rnd)*2.399963,rr=sqrt((float(i)+.5)/float(NS))*R;vec2 q=v0+vec2(cos(a)*rr*px.x/px.y,sin(a)*rr);q=sn(q);vec3 s=vp(q,rawD(q))-p;float L=dot(s,s);o+=max(0.,dot(n,s)-.012+p.z*.0006)/(L+.006)*smoothstep(.55,.10,sqrt(L))*.42;}
      float ao=clamp(1.-o*2.6/float(NS)*1.5,0.,1.);
      float c=1.;vec3 q=p+n*.012;float st=.34/float(CS);for(int i=1;i<=CS;i++){vec3 s=q+sunV*st*(float(i)-.6*rnd);vec4 h=P*vec4(s,1.);vec2 w=h.xy/h.w*.5+.5;float z=vp(w,rawD(w)).z;float df=z-s.z;if(df>.012&&df<.22){c=float(i)/float(CS)*.65;break;}}
      gl_FragColor=vec4(ao,mix(c,1.,smoothstep(14.,26.,-p.z)),-p.z,1.);}`,{...this.c,sunV:{value:new T.Vector3()},fr:this.fr},{NS:8,CS:8});
    this.aob=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform vec2 dir;void main(){vec4 c=texture2D(t,v);vec2 s=c.rg*.24;float w=.24;for(int i=1;i<4;i++){for(int k=-1;k<2;k+=2){vec4 a=texture2D(t,v+dir*px*float(i*k)*1.5);float g=exp(-abs(a.b-c.b)*7./(1.+c.b*.12))*(.24-.045*float(i));s+=a.rg*g;w+=g;}}gl_FragColor=vec4(s/w,c.b,1.);}`,{t:{value:null},px:{value:new T.Vector2()},dir:{value:new T.Vector2(1,0)}});
    // 体積の霧：影の中を進んで光の筋を作る。提灯のまわりの光もにじませる
    this.vol=M(`varying vec2 v;${DP}uniform highp sampler2DShadow tS;uniform mat4 sM;uniform vec3 sun,sunC,fogC;uniform float fr,uT,den;uniform vec4 lp[8];uniform sampler2D uNoise;uniform vec3 wind;
      void main(){float d=rawD(v);vec3 p=vp(v,min(d,.9999));vec3 W=(iV*vec4(p,1.)).xyz,D=W-cam;float L=length(D);D/=L;float E=min(L,46.);float st=E/float(VS);float j=ign(gl_FragCoord.xy+fr*7.13);
      float ph=dot(D,sun);float hg=.24/pow(1.36-1.2*ph*.98,1.5)*.55+.06;vec3 a=vec3(0.);float tr=1.;
      for(int i=0;i<VS;i++){float x=(float(i)+j);float t=E*pow(x/float(VS),1.4);float dt=E*1.4*pow(x/float(VS),.4)/float(VS);vec3 q=cam+D*t;
        vec4 s=sM*vec4(q,1.);s.xyz/=s.w;float sh=(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.)?texture(tS,vec3(s.xy,s.z-.0015)):1.;
        float n=texture2D(uNoise,q.xz*.021+wind.xz*uT*.006+q.y*.02).r;float dn=den*(exp(-max(q.y,0.)*.34)*(.30+2.1*smoothstep(.38,.78,n))+.10)*(.05+.95*smoothstep(4.,20.,t));
        a+=tr*dn*dt*(sunC*vec3(.92,1.0,1.04)*sh*hg*2.0+fogC*.42);tr*=exp(-dn*dt);}
      vec3 g=vec3(0.);for(int i=0;i<8;i++){if(lp[i].w<=0.)continue;vec3 q=cam-lp[i].xyz;float b=dot(D,q),c=dot(q,q),s=1./sqrt(max(c-b*b,.012));float I=s*(atan((L+b)*s)-atan(b*s));g+=vec3(1.,.46,.16)*I*lp[i].w*.0085;}
      gl_FragColor=vec4(a+g,tr);}`,{...this.c,tS:{value:null},sM:{value:new T.Matrix4()},sun:U.uSun,sunC:U.uSunC,fogC:{value:new T.Color()},fr:this.fr,uT:U.uT,den:{value:.03},lp:{value:Array.from({length:8},()=>new T.Vector4())},uNoise:U.uNoise,wind:{value:new T.Vector3(1,0,.6)}},{VS:16});
    this.blur=M(`varying vec2 v;uniform sampler2D t,tD;uniform mat4 iP;uniform vec2 px,dir;float Z(vec2 u){float d=texture2D(tD,u).r*2.-1.;return (iP[2][3]*d+iP[3][3]);}void main(){float z=Z(v);vec4 s=texture2D(t,v)*.26;float w=.26;for(int i=1;i<5;i++)for(int k=-1;k<2;k+=2){vec2 u=v+dir*px*float(i*k);float g=(.21-.04*float(i))*exp(-abs(Z(u)-z)/max(abs(z),1e-4)*9.);s+=texture2D(t,u)*g;w+=g;}gl_FragColor=s/w;}`,{t:{value:null},tD:this.c.tD,iP:this.c.iP,px:{value:new T.Vector2()},dir:{value:new T.Vector2(1,0)}});
    this.dn=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec3 c=texture2D(t,v+vec2(x,y)*px*1.1).rgb;c=min(c,vec3(40.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.5,th*2.,l);}float k=1./(1.+dot(c,vec3(.3)));s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{t:{value:null},px:{value:new T.Vector2()},th:{value:0}});
    this.up=M(`varying vec2 v;uniform sampler2D t,t2;uniform vec2 px;void main(){vec3 s=texture2D(t,v).rgb*4.;s+=(texture2D(t,v+px*vec2(1,0)).rgb+texture2D(t,v-px*vec2(1,0)).rgb+texture2D(t,v+px*vec2(0,1)).rgb+texture2D(t,v-px*vec2(0,1)).rgb)*2.;s+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v-px*vec2(1,-1)).rgb;gl_FragColor=vec4(s/16.*.92+texture2D(t2,v).rgb,1.);}`,{t:{value:null},t2:{value:null},px:{value:new T.Vector2()}});
    // 合成：AO・霧・モーションブラー
    this.comp=M(`varying vec2 v;${DP}uniform sampler2D tC,tA,tV,tB;uniform float mb,bl,den,hasA,hasV;uniform mat4 pVP;uniform vec3 fogC,sun,sunC;uniform vec2 full;uniform sampler2D uNoise;
      void main(){float d=rawD(v);vec3 p=vp(v,min(d,.99999));vec3 W=(iV*vec4(p,1.)).xyz;vec3 c=texture2D(tC,v).rgb;
      #ifdef MB
        vec4 h=pVP*vec4(W,1.);vec2 ve=(v-(h.xy/h.w*.5+.5))*mb;float l=length(ve*vec2(1.,.56));ve*=min(1.,.022/max(l,1e-5));if(l>.0012&&-p.z>.3){float n=ign(gl_FragCoord.xy)-.5;float w=1.;for(int i=0;i<7;i++){vec2 q=v+ve*((float(i)+n)/7.-.5);float z=vp(q,rawD(q)).z;float k=z>p.z+1.2&&-z<6.?.0:1.;c+=texture2D(tC,q).rgb*k;w+=k;}c/=w;}
      #endif
      c=min(c,vec3(60.));
      if(hasA>.5){vec2 a=texture2D(tA,v).rg;float lum=dot(c,vec3(.3,.6,.1));c*=mix(a.r*mix(1.,a.g,.62),1.,smoothstep(1.2,5.,lum));}
      vec3 D=W-cam;float L=length(D);D/=L;
      // 高さで薄くなる遠くの霧（解析式）
      float hh=.10;float Lf=L;float od=.0125*den*smoothstep(3.,26.,L)*exp(-max(cam.y,0.)*hh)*(1.-exp(-L*D.y*hh))/(D.y*hh+1e-5*sign(D.y+1e-6));od=max(od,0.)+.0012*L*den;if(d>=1.)od*=.42;
      float f=1.-exp(-od*1.15);float g=pow(max(dot(D,sun),0.),5.);vec3 fc=fogC*(.92+.28*texture2D(uNoise,D.xz*.35+.5).r)+sunC*vec3(.93,1.02,1.03)*(.02+.15*g);c=mix(c,fc,f);
      if(hasV>.5){float z0=-p.z;vec4 o=vec4(0.);float w=0.;vec2 hp=px*2.,b0=(floor(v/hp-.5)+.5)*hp,fr2=(v-b0)/hp;for(int i=0;i<4;i++){vec2 of=vec2(float(i&1),float(i>>1));vec2 u=b0+of*hp;float z=-vp(u,rawD(u)).z;vec2 e=mix(1.-fr2,fr2,of);float g=(e.x*e.y+.02)*(1./(.02+abs(z-z0)/z0));o+=texture2D(tV,u)*g;w+=g;}o/=w;c=c*o.a+o.rgb;}
      vec3 b=texture2D(tB,v).rgb;c=mix(c,b/5.,bl);gl_FragColor=vec4(c,1.);}`,{...this.c,tC:{value:null},tA:{value:null},tV:{value:null},tB:{value:null},mb:{value:.5},bl:{value:.09},den:{value:1},hasA:{value:1},hasV:{value:1},pVP:{value:new T.Matrix4()},fogC:this.vol.uniforms.fogC,sun:U.uSun,sunC:U.uSunC,full:{value:new T.Vector2()},uNoise:U.uNoise},{MB:1});
    // 仕上げ：AgX → 色づくり → 輪かくのなめらか化・粒子
    this.fin=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float ex,uT,hurt,focus,sat,fade;
      vec3 agx(vec3 c){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);c=A*max(c,0.);c=clamp(log2(max(c,1e-10)),-12.47393,4.026069);c=(c+12.47393)/16.5;vec3 x2=c*c,x4=x2*x2;return 15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;}
      vec3 agxi(vec3 c){const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return B*c;}
      vec3 g(vec2 u){vec3 c=agx(texture2D(t,u).rgb*ex);
        float l=dot(c,vec3(.2126,.7152,.0722));vec3 sl=vec3(1.05,1.02,1.10),of=vec3(-.004,.0,.006),pw=vec3(1.30,1.28,1.24);c=pow(max(c*sl+of,0.),pw);l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*1.16*sat;
        c=mix(c*vec3(.89,1.035,1.04),c*vec3(1.03,1.035,.90),smoothstep(.06,.62,l));return clamp(agxi(c),0.,1.);}
      float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
      void main(){vec2 e=px;vec3 m=g(v),a=g(v+e*vec2(-.5,-.5)),b=g(v+e*vec2(.5,-.5)),c=g(v+e*vec2(-.5,.5)),d=g(v+e*vec2(.5,.5));float la=L(a),lb=L(b),lc=L(c),ld=L(d),lm=L(m);
        vec2 D=vec2(-((la+lb)-(lc+ld)),((la+lc)-(lb+ld)));float q=1./(min(abs(D.x),abs(D.y))+max((la+lb+lc+ld)*.03,.008));D=clamp(D*q,-6.,6.)*e;float mn=min(lm,min(min(la,lb),min(lc,ld))),mx=max(lm,max(max(la,lb),max(lc,ld)));
        vec3 o=m;if(mx-mn>max(.05,mx*.13)){vec3 r=.5*(g(v+D*-.1667)+g(v+D*.1667));vec3 r2=r*.5+.25*(g(v-D*.5)+g(v+D*.5));float l2=L(r2);o=(l2<mn||l2>mx)?r:r2;}else o=clamp(m+(m*4.-a-b-c-d)*.22,0.,1.);
        vec2 u=v-.5;float vg=smoothstep(.95,.28,length(u*vec2(1.,.82)));o*=mix(.55,1.,vg);
        float gr=fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.9898,78.233)))*43758.5)-.5;o+=gr*.022*(1.-L(o)*.6);
        {float ky=smoothstep(.45,.72,(o.r-max(o.g,o.b))/(o.r+.02))*smoothstep(.10,.26,o.r);o=mix(o,vec3(L(o))*vec3(1.05,.98,.95),focus*.72*(1.-ky*.95));}/* 見切りの間 色が引いても 朱だけは残す */o=mix(o,vec3(.30,.02,.015)*(.4+L(o)),hurt*smoothstep(.25,.75,length(u)));/* 闇：暗い所は沈め、光る物（刀の光・刃すじ・火花）は そのまま残す */o*=mix(fade,1.,smoothstep(.30,.72,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`,{t:{value:null},px:{value:new T.Vector2()},ex:{value:1},uT:U.uT,hurt:{value:0},focus:{value:0},sat:{value:1},fade:{value:1}});
  }
  size(w,h,q){const H={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};(this.all||[]).forEach(r=>{r.depthTexture&&r.depthTexture.dispose();r.dispose()});this.qs=q;this.w=w;this.h=h;
    const mk=()=>{const r=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:q.msaa,minFilter:T.LinearFilter,magFilter:T.LinearFilter});r.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);r.depthTexture.minFilter=r.depthTexture.magFilter=T.NearestFilter;return r};
    this.a=mk();this.b=mk();const hw=Math.ceil(w/2),hh=Math.ceil(h/2),n=(W,h2)=>new T.WebGLRenderTarget(Math.max(1,W|0),Math.max(1,h2|0),H);
    this.A=n(hw,hh);this.A2=n(hw,hh);this.V=n(hw,hh);this.V2=n(hw,hh);this.C=n(w,h);this.B=[];this.BU=[];let x=hw,y=hh;for(let i=0;i<6;i++){this.B.push(n(x,y));if(i<5)this.BU.push(n(x,y));x/=2;y/=2}
    this.all=[this.a,this.b,this.A,this.A2,this.V,this.V2,this.C,...this.B,...this.BU];this.c.px.value.set(1/w,1/h);this.pv=false;
    this.ao.defines.NS=q.ao>1?14:8;this.ao.defines.CS=q.ao>1?12:8;this.ao.needsUpdate=true;this.vol.defines.VS=q.vol||8;this.vol.needsUpdate=true;if(q.mb)this.comp.defines.MB=1;else delete this.comp.defines.MB;this.comp.needsUpdate=true}
  pass(m,t){this.q.material=m;this.R.setRenderTarget(t);this.R.render(this.s,this.cam)}
  render(scene,cam,sunL,dt){const R=this.R,q=this.qs,c=this.c;[this.a,this.b]=[this.b,this.a];
    U.uPrev.value=this.b.texture;U.uPrevD.value=this.b.depthTexture;U.uSSR.value=this.pv?q.ssr:0;
    R.setRenderTarget(this.a);R.clear();R.render(scene,cam);this.pv=true;
    const vpM=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    c.tD.value=this.a.depthTexture;c.iP.value.copy(cam.projectionMatrixInverse);c.iV.value.copy(cam.matrixWorld);c.P.value.copy(cam.projectionMatrix);c.cam.value.setFromMatrixPosition(cam.matrixWorld);this.fr.value=0;
    if(q.ao){this.ao.uniforms.sunV.value.copy(U.uSun.value).transformDirection(cam.matrixWorldInverse);this.pass(this.ao,this.A);const u=this.aob.uniforms;u.px.value.set(1/this.A.width,1/this.A.height);u.t.value=this.A.texture;u.dir.value.set(1,0);this.pass(this.aob,this.A2);u.t.value=this.A2.texture;u.dir.value.set(0,1);this.pass(this.aob,this.A)}
    if(q.vol&&sunL.shadow.map){const u=this.vol.uniforms;u.tS.value=sunL.shadow.map.depthTexture;u.sM.value.copy(sunL.shadow.matrix);this.pass(this.vol,this.V);const b=this.blur.uniforms;b.px.value.set(1/this.V.width,1/this.V.height);b.t.value=this.V.texture;b.dir.value.set(1,0);this.pass(this.blur,this.V2);b.t.value=this.V2.texture;b.dir.value.set(0,1);this.pass(this.blur,this.V)}
    const d=this.dn.uniforms;let s=this.a.texture,sw=this.w,sh=this.h;for(let i=0;i<6;i++){d.t.value=s;d.px.value.set(1/sw,1/sh);d.th.value=0;this.pass(this.dn,this.B[i]);s=this.B[i].texture;sw=this.B[i].width;sh=this.B[i].height}
    const u=this.up.uniforms;let pr=this.B[5];for(let i=4;i>=0;i--){u.t.value=pr.texture;u.t2.value=this.B[i].texture;u.px.value.set(1/pr.width,1/pr.height);this.pass(this.up,this.BU[i]);pr=this.BU[i]}
    const m=this.comp.uniforms;m.tC.value=this.a.texture;m.tA.value=this.A.texture;m.tV.value=this.V.texture;m.tB.value=this.BU[0].texture;m.hasA.value=q.ao?1:0;m.hasV.value=q.vol&&sunL.shadow.map?1:0;m.pVP.value.copy(this.last||vpM);m.mb.value=Math.min(1.2,.5*(1/60)/Math.max(dt,1/240));this.pass(this.comp,this.C);
    this.last=vpM.clone();U.uPrevVP.value.copy(vpM);U.uPrevInvP.value.copy(cam.projectionMatrixInverse);
    const f=this.fin.uniforms;f.t.value=this.C.texture;f.px.value.set(1/this.w,1/this.h);this.pass(this.fin,null)}
}
export function setAniso(n){aniso=n}
// 造形データの読み込み
// 造形のデータ：半分の大きさに縮めた .z を先に試し、使えない時は .bin
async function bin(n){const u='himori/data/'+n;if(SITE&&self.DecompressionStream)try{const r=await fetch(u+'.z');if(r.ok){const b=new Uint8Array(await r.arrayBuffer());if(b[0]===0x1f&&b[1]===0x8b)return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}}catch(e){}
  const r=await fetch(u+'.bin');if(!r.ok)throw new Error(n+' を読みこめません（'+r.status+'）');return r.arrayBuffer()}
export async function loadPack(n){const [j,b]=await Promise.all([fetch('himori/data/'+n+'.json').then(r=>r.json()),bin(n)]);const o={};
  for(const k in j){const e=j[k],v=e.v,g=new T.BufferGeometry(),q=new Int16Array(b,e.p,v*4),p=new Float32Array(v*3);for(let i=0;i<v;i++)for(let a=0;a<3;a++)p[i*3+a]=q[i*4+a]/32767*e.h[a]+e.c[a];
    g.setAttribute('position',new T.BufferAttribute(p,3));const n8=new Int8Array(b,e.n,v*4),n3=new Int8Array(v*4);n3.set(n8);g.setAttribute('normal',new T.BufferAttribute(n3,4,true));
    {const h=new Uint16Array(b,e.uv,v*2),f=new Float32Array(v*2);for(let i=0;i<v*2;i++)f[i]=T.DataUtils.fromHalfFloat(h[i]);g.setAttribute('uv',new T.BufferAttribute(f,2))}g.setAttribute('col',new T.BufferAttribute(new Uint8Array(b,e.col,v*4),4,true));
    if(e.j){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,e.j,v*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,e.w,v*4),4,true))}
    const cnt=e.g.reduce((a,x)=>a+x[2],0);g.setIndex(new T.BufferAttribute(e.i32?new Uint32Array(b,e.i,cnt):new Uint16Array(b,e.i,cnt),1));e.g.forEach((x,i)=>g.addGroup(x[1],x[2],i));g.userData.m=e.g.map(x=>x[0]);g.computeBoundingSphere();g.computeBoundingBox();o[k]=g}
  return o}
