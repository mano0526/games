// 材質：表面の写し取り素材＋（よごれ・こけ・すれ・ぬれ）の重ね。間接光は Cycles で焼いた絵を使う
import * as T from 'three';
const SC=T.ShaderChunk;
// 太陽の影：近い物（1.2m以内）の影は くっきり、遠い物（窓わく・板・はり）の影は 太陽の大きさの分だけ ぼかす
SC.shadowmap_pars_fragment+=`
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0&&defined(SHADOWMAP_TYPE_PCF)
// 藁は 細かくて もようが見えないので 見本点を へらす
#ifdef SOFT_LITE
#define PN 8
#define KN 2
#define KS 1.5
#else
#define PN 22
#define KN 4
#define KS 1.
#endif
float sunSoft(sampler2DShadow m,vec2 ms,float it,float bias,float r,vec4 c){
 c.xyz/=c.w;c.z+=bias;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
 const float F=.036;vec2 tx=r/ms;float a=0.,b=0.,w=0.;
 for(int i=0;i<4;i++){float k=float(i),q=sqrt((k+.5)/4.),t=k*2.399963;vec2 u=c.xy+vec2(cos(t),sin(t))*q*tx;a+=texture(m,vec3(u,c.z));b+=texture(m,vec3(u,c.z-F));}
 // 下しらべ：外がわと まん中の 二重の輪（細い日の すじを 見落とすと 端が ほつれる）
 for(int i=0;i<PN;i++){float t=float(i)*6.2831853/float(PN);w+=texture(m,vec3(c.xy+vec2(cos(t),sin(t))*(i%2==0?.0025:.0012),c.z-F));}
 w+=b*.25;if(w<.004)w=0.;else if(w>float(PN)+.996)w=1.;   // 境目でなければ ここで おわり
 // 影の地図の ますの角に そろえて ならべる（角で読むと 4ますの平均が ぴったり出る）。ばらばらの点だと 細い光のすじが もようになる
 else{float st=(ms.x>3000.?3.:2.)*KS,R=ms.x>3000.?12.6:7.6;vec2 g0=floor(c.xy*ms/st+.5)*st;w=0.;float ws=0.;
  for(int y=-KN;y<=KN;y++)for(int x=-KN;x<=KN;x++){vec2 g=g0+vec2(x,y)*st,d=(g-c.xy*ms)/R;float k=1.-dot(d,d);if(k<=0.)continue;k*=k;w+=k*texture(m,vec3(g/ms,c.z-F));ws+=k;}w/=ws;}
 float s=min(w,clamp(1.+(a-b)*.25,0.,1.));return mix(1.,s,it);}
#endif`;
export const softSun=()=>{SC.lights_fragment_begin=SC.lights_fragment_begin.replace('getShadow( directionalShadowMap','sunSoft( directionalShadowMap')};
export const U={uWet:{value:0},uTime:{value:0},uTrans:{value:.55},uLmA:{value:null},uLmK:{value:1},uBk:{value:1},uAmb:{value:new T.Color},uGl:{value:0}};
const noiseGL=`
float hN(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y);}
float fN(vec2 p){return vN(p)*.5+vN(p*2.03+7.)*.26+vN(p*4.1+3.)*.14+vN(p*8.3)*.10;}`;
const LM=SC.lights_fragment_maps
 .replace('irradiance += getIBLIrradiance( geometryNormal );','')
 .replace('irradiance += lightMapIrradiance;','\n#ifdef K_stone\n{vec3 m=uAmb*(.10+.17*smoothstep(.0,.55,vW.y))*(.72+.5*vWN.y);float l=dot(lightMapIrradiance,vec3(.3,.6,.1)),q=dot(m,vec3(.3,.6,.1));vec3 a=lightMapIrradiance*min(1.,1.3*q/max(l,1e-5));lightMapIrradiance=mix(m,a,.28);}\n#endif\n#ifdef K_floor\nlightMapIrradiance=mix(lightMapIrradiance,max(lightMapIrradiance,uAmb),smoothstep(3.1,2.3,length(vW.xz-vec2(0.,-.8))));\n#endif\nirradiance += lightMapIrradiance; lmL = dot(lightMapIrradiance,vec3(.3,.6,.1));')
 .replace('radiance += iblRadiance;','radiance += iblRadiance*clamp(lmL*uLmK,.0,1.6);');
export function barnMat(tx,o){
  const m=new T.MeshStandardMaterial({map:tx.map,normalMap:tx.n,roughnessMap:tx.r||null,color:o.color||0xffffff,roughness:o.rough??1,metalness:o.metal||0,lightMap:o.lm,lightMapIntensity:1,envMapIntensity:o.env??1,side:o.side||T.FrontSide});
  if(o.ns)m.normalScale.set(o.ns,o.ns);m.vertexColors=false;m.defines={...m.defines,['K_'+o.kind]:1};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 color;varying vec3 vK;varying vec3 vW;varying vec3 vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=color.rgb;vW=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vK;varying vec3 vW;varying vec3 vWN;uniform vec3 uAmb;uniform float uWet,uTime,uLmK;float gWet=0.,gMoss=0.,gPud=0.,lmL=1.;'+noiseGL)
     .replace('#include <map_fragment>',`#include <map_fragment>
      {vec2 q=abs(vWN.y)>.6?vW.xz:(abs(vWN.x)>.6?vW.zy:vW.xy);float n1=fN(q*1.3+3.),n2=fN(q*6.);
      #ifdef K_floor
        {float ed=min(FZ-vW.z,FX-abs(vW.x));if(vW.z>6.45&&ed<.75*fN(vW.xz*3.1)+.55*fN(vW.xz*17.)-.18)discard;}   // 戸口の外は 草と まだらに まざる
        float pud=smoothstep(.22,.55,vK.g+(n2-.5)*.22);float damp=smoothstep(.02,.45,vK.g+(n1-.5)*.25);gPud=pud;gWet=max(damp*.75,uWet*(.35+.5*smoothstep(.45,.62,n1)));
        diffuseColor.rgb*=mix(1.12,.72,smoothstep(.3,.75,n1));float ms=vK.b*smoothstep(.42,.62,n2+n1*.4-.1);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.66,.32),ms*.75);
        diffuseColor.rgb*=mix(1.,.42,max(gWet,pud));
      #else
        diffuseColor.rgb*=vK.r*1.5;diffuseColor.rgb*=mix(.74,1.16,smoothstep(.28,.72,n1));
        #if defined(K_plank)||defined(K_beam)
          float dirt=smoothstep(1.15,.15,vW.y+(n1-.5)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.45,.38),dirt*.8);
          float wear=vK.g*smoothstep(.52,.75,n2);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+vec3(.022,.018,.013),wear*.5);
          float drip=smoothstep(.62,.8,fN(vec2(q.x*9.,q.y*.5)))*smoothstep(1.,3.5,vW.y);diffuseColor.rgb*=1.-drip*.35;
          gMoss=smoothstep(.5,.12,vW.y)*smoothstep(.54,.68,n2)*.7;
        #endif
        #ifdef K_stone
          gMoss=vK.b*smoothstep(.40,.62,n1*.6+n2*.5)*smoothstep(-.35,.55,vWN.y+(n2-.4));
        #endif
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.071,.018)*(.55+1.1*fN(q*38.)),gMoss*.86);
        gWet=uWet*smoothstep(.45,.7,n1)*.7;diffuseColor.rgb*=1.-gWet*.4;
      #endif
      }`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,gMoss);roughnessFactor=mix(roughnessFactor,.34,gWet);roughnessFactor=mix(roughnessFactor,.045,gPud);')
     .replace('#include <normal_fragment_maps>',`vec3 gN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,gN,max(gPud*.985,gWet*.45)));
      #ifdef K_floor
      if(uWet>.5&&gPud>.1){vec2 r=vec2(0.);for(int i=0;i<4;i++){vec2 c=floor(vW.xz*3.+float(i)*.37);vec2 o=vec2(hN(c+float(i)*7.),hN(c+float(i)*3.+9.));float ph=fract(uTime*.9+hN(c+float(i)));vec2 d=fract(vW.xz*3.+float(i)*.37)-.2-.6*o;float l=length(d);r+=d/max(l,.01)*sin((l-ph*.42)*55.)*exp(-abs(l-ph*.42)*28.)*(1.-ph);}normal=normalize(normal+(viewMatrix*vec4(r.x,0.,r.y,0.)).xyz*.22*gPud);}
      #endif`)
     .replace('#include <lights_fragment_maps>',LM);};
  m.customProgramCacheKey=()=>'b'+o.kind;return m}
// 写し取りモデル：頂点に焼いた 回りこみの光を使う
export function propMat(t,b){const m=new T.MeshStandardMaterial({map:t.c,normalMap:t.n,roughnessMap:t.r,metalnessMap:t.r,aoMap:t.r,roughness:1,metalness:1,envMapIntensity:b?1.1:1.3,side:T.DoubleSide});
  if(b)m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 bk;varying vec3 vB;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=pow(bk.rgb,vec3(2.2));vW=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;varying vec3 vW;uniform float uBk,uLmK,uWet;'+noiseGL)
    .replace('#include <map_fragment>',`#include <map_fragment>\n{float n=fN(vW.xz*7.+vW.y*5.);float du=smoothstep(.42,.75,n);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.090,.066),du*.38*smoothstep(1.1,.0,vW.y)+.05);}`)
    .replace('#include <lights_fragment_maps>',SC.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );','vec3 bI=vB*uBk;irradiance+=bI;float bL=dot(bI,vec3(.3,.6,.1));').replace('radiance += iblRadiance;','radiance += iblRadiance*clamp(bL*uLmK,0.,1.6);'))};
  m.customProgramCacheKey=()=>'ph'+b;return m}
const PH=SC.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',`reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
 { float bk = saturate( dot( -geometryNormal, directLight.direction ) ); float vl = pow( saturate( dot( -geometryViewDir, directLight.direction ) ), 3. ); reflectedLight.directDiffuse += directLight.color * diffuseBRDF * vec3(1.05,.86,.52) * ( bk * .62 + vl * .55 ) * uTrans; }`);
const LAYC=`\nvec3 layC(float d,float n){d+=(n-.5)*.16;return mix(mix(vec3(1.),vec3(.80,.90,.60),smoothstep(.30,.42,d)),vec3(.62,.42,.27),smoothstep(.88,1.02,d));}\n`;
export function hayBase(tx){const m=new T.MeshStandardMaterial({map:tx.map,normalMap:tx.n,roughness:.78,envMapIntensity:1});m.normalScale.set(1.1,1.1);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float hao;attribute float dep;varying float vDp;varying float vA;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvA=hao;vDp=dep;vW=transformed;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vA;varying float vDp;varying vec3 vW;uniform float uTrans,uWet;'+noiseGL+LAYC).replace('#include <lights_physical_pars_fragment>',PH)
    .replace('#include <map_fragment>',`if(vW.y<.004)discard;
      vec2 e=vMapUv+vec2(fN(vW.xz*1.7),fN(vW.zx*1.7+5.))*.5;vec4 a=texture2D(map,vMapUv),b=texture2D(map,e.yx*.93+.37);diffuseColor*=mix(a,b,smoothstep(.46,.54,fN(vW.xz*2.3+9.)+(b.g-a.g)*.5));
      {vec3 f1=texture2D(map,vMapUv.yx*2.7+.13).rgb;float nr=smoothstep(3.4,1.2,length(vViewPosition));diffuseColor.rgb*=mix(vec3(1.),.25+f1/vec3(.339,.232,.10)*.75,.75*nr);}
      diffuseColor.rgb*=.80*vA*(.75+.5*fN(vW.xz*3.));diffuseColor.rgb*=layC(vDp,fN(vW.xz*6.));diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.56,.48),uWet*.7);`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.5,uWet*.7);')
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=pow(vA,1.3)*vec3(1.20,1.03,.87);reflectedLight.indirectSpecular*=vA*vA*.6;')};m.customProgramCacheKey=()=>'hb';return m}
export function strawMat(tx){const m=new T.MeshStandardMaterial({map:tx.map,normalMap:tx.n,roughness:.52,vertexColors:true,side:T.DoubleSide,envMapIntensity:1});m.normalScale.set(.5,.5);m.defines={...m.defines,SOFT_LITE:1};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vA;varying float vDp;varying vec3 vT;').replace('#include <color_vertex>',`vColor=vec4(1.);vA=1.;vDp=0.;vT=color.rgb;
      #ifdef USE_INSTANCING_COLOR
      vA=instanceColor.g;vDp=(1.-instanceColor.b)*2.;vT*=instanceColor.r/max(instanceColor.g,.05);
      #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vA;varying float vDp;varying vec3 vT;uniform float uTrans,uWet;'+LAYC).replace('#include <lights_physical_pars_fragment>',PH)
    .replace('#include <color_fragment>','diffuseColor.rgb*=vT*1.18*mix(.5,1.,vA);diffuseColor.rgb*=layC(vDp,.5);diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.54,.46),uWet*.7);')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.30,uWet*.75);')
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vec3(1.20,1.03,.87)*mix(.18,1.,vA)*(.55+.45*vT.g*1.6);reflectedLight.indirectSpecular*=vA*vA;')};m.customProgramCacheKey=()=>'st';return m}
// 外の景色：360度写真を 地面（y=-.05）と 遠くの球に 投影する。歩くと 近い草と 遠い木の ずれ方が変わる
export function skyMat(){return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{map:{value:null},k:{value:1},fog:{value:new T.Vector4}},
  vertexShader:'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
  fragmentShader:`uniform sampler2D map;uniform float k;uniform vec4 fog;varying vec3 vP;
  void main(){vec3 C=vec3(0.,1.75,9.),o=cameraPosition,d=normalize(vP-o);const float R=70.,G=-.05;float t;vec3 q;
   vec3 oc=o-C;float b=dot(oc,d);t=-b+sqrt(max(b*b-dot(oc,oc)+R*R,0.));if(d.y<0.)t=min(t,(o.y-G)/-d.y);q=normalize(o+d*t-C);
   float u=atan(q.x,-q.z)/6.2831853+.5,v=acos(clamp(q.y,-1.,1.))/3.14159265,u2=fract(u+.5)-.5;   // 写真の つなぎ目で ぼけないように 変わり方の小さいほうを使う
   vec2 dx=vec2(dFdx(u),dFdx(v)),dy=vec2(dFdy(u),dFdy(v)),ex=vec2(dFdx(u2),dFdx(v)),ey=vec2(dFdy(u2),dFdy(v));if(abs(ex.x)+abs(ey.x)<abs(dx.x)+abs(dy.x)){dx=ex;dy=ey;}
   vec3 c=textureGrad(map,vec2(u,v),dx,dy).rgb*k;gl_FragColor=vec4(mix(c,fog.rgb,fog.a*smoothstep(.10,-.01,abs(q.y))),1.);}`})}
// 人の服・はだ
// はだ：休みの姿の位置 vR で もようを決める（動いても ずれない）。しわ・血の色のむら・血管・土よごれ・爪のつや
export const SKIN=`{vec3 kk=pow(K,vec3(2.2));float rd=smoothstep(.40,.62,1.-kk.g/max(kk.r,.001)*1.02);float nl=smoothstep(.27,.36,kk.b)*step(vR.y,1.35);float ax=abs(vR.x);float hd=smoothstep(.40,.45,ax);
  float n1=n3(vR*62.),n2=n3(vR*170.+9.),n4=n3(vR*vec3(520.,520.,520.)),n5=n3(vR*1100.);
  float al=dot(vec3(ax,vR.y,vR.z),vec3(.35,-.83,.44));float ln=abs(fract(al*330.+n2*1.6)-.5)*2.;float wr=(1.-smoothstep(.0,.42,ln))*rd*hd*(1.-nl);
  float cr=smoothstep(.30,.12,abs(n4-.5)*2.);float ve=(1.-smoothstep(.0,.10,abs(n3(vec3(ax*38.,al*13.,vR.z*38.)+3.)-.5)))*hd*(1.-rd)*(1.-nl);
  float px=length(fwidth(vR)),fa=1.-smoothstep(.0004,.0012,px),fb=1.-smoothstep(.0002,.0006,px);gH=(-wr*.55*fa-cr*.16*fa+n5*.20*fb+ve*.8+n2*.5)*(1.-nl);gNl=nl;
  diffuseColor.rgb*=kk;diffuseColor.rgb*=mix(1.,.80+.40*n1,1.-nl);diffuseColor.rgb*=mix(vec3(1.),vec3(1.07,.93,.90),smoothstep(.45,.75,n2)*(1.-nl)*.8);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.90,.97),ve*.45);diffuseColor.rgb*=1.-wr*.34*fa-cr*.08*fa*(1.-nl);
  float du=smoothstep(.52,.78,n3(vR*48.+20.)*.6+mix(n2,n4,fa)*.4)*hd;gDu=du;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.070,.044),clamp(du*.42+wr*.20*hd*fa+nl*smoothstep(.60,.8,n2)*.35,0.,.7));
  if(uGl>.5){float ga=dot(vec3(ax,vR.y,vR.z)-vec3(.4681,1.0400,.1873),vec3(.507,-.481,.716)),gv=smoothstep(-.0405,-.0400,ga)*step(.36,ax),cf=1.-smoothstep(-.0120,-.0115,ga),sm=exp(-pow((ga+.0118)/.0013,2.));vec3 lt=mix(vec3(.098,.066,.040),vec3(.40,.30,.17),cf)*(.60+.6*n1+.45*n2)*(1.-.35*du)*(1.-.75*sm)*(1.-.45*exp(-pow((ga+.0400)/.0020,2.)));diffuseColor.rgb=mix(diffuseColor.rgb,lt,gv);gNl*=1.-gv;gH=mix(gH,n2*1.2-cr*.3*fa,gv);gDu=mix(gDu,.6,gv);}}`;
export const SKIN2='roughnessFactor=mix(mix(.46,.62,n3(vR*120.)),.30,gNl);roughnessFactor=mix(roughnessFactor,.85,gDu*.7);';
const SKN=`varying vec3 vR;float gH=0.,gNl=0.,gDu=0.;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function bodyMat(tx,o){const m=new (o.cloth?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({map:tx?.map||null,normalMap:tx?.n||null,color:o.color||0xffffff,roughness:o.rough,vertexColors:true,side:o.side||T.FrontSide,envMapIntensity:o.env??1});if(o.cloth){m.sheen=.35;m.sheenRoughness=.7;m.sheenColor=new T.Color(o.color).lerp(new T.Color(1,1,1),.35)}if(o.ns)m.normalScale.set(o.ns,o.ns);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTrans,uGl;'+(o.skin?SKN:''));
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(o.skin?'varying vec3 vR;uniform float uGl;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.skin?'vR=position;{float gx=dot(vec3(abs(position.x),position.y,position.z)-vec3(.4681,1.0400,.1873),vec3(.507,-.481,.716)),g=step(-.0405,gx)*step(.36,abs(position.x))*uGl;transformed+=objectNormal*g*(.0019+.0034*(1.-smoothstep(-.013,-.009,gx)));}':'')).replace('#include <shadowmap_vertex>','#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0\nvDirectionalShadowCoord[0].z-='+(o.skin?'.0011':'.0005')+';\n#endif');   // 影の絵は あらいので、自分の影の まだらを さける
   if(o.skin)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     {vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gH)*.00009,hy=dFdy(gH)*.00009;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal+gr);}`);
   if(o.fr)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','vec3 K=vColor.rgb;'+o.fr).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.fr2||''));
   if(o.skin)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',PH.replace('vec3(1.05,.86,.52) * ( bk * .62 + vl * .55 ) * uTrans','vec3(1.,.28,.14) * ( smoothstep(-.35,.25,dot(geometryNormal,directLight.direction))*(1.-smoothstep(-.05,.45,dot(geometryNormal,directLight.direction))) * .045 )'))};
  m.customProgramCacheKey=()=>'p'+o.key;return m}
