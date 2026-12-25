/* 舞台：路地裏（夕ぐれ・夜の雨・雪の朝＝ LK の表）。Blender（Cycles）で 光と影を計算した絵を、簡単な形の壁・床に 映して使う（model/alley/ で作る）。
   絵は「空と太陽と街灯」「ネオン」「たき火・電球」に分けてあり、ちらつきと 火花の照り返しは ここで足す。
   写真素材：Poly Haven（CC0）。観客の体・服：MakeHuman（CC0）、動き：CMU */
import*as T from'three';import{HDRLoader}from'three/examples/jsm/loaders/HDRLoader.js';
import envB from'../assets/al_env.hdr';import back from'../assets/al_back.jpg';import backN from'../assets/al_back_neon.jpg';import backF from'../assets/al_back_fire.jpg';
import props from'../assets/al_props.webp';import propsN from'../assets/al_props_neon.jpg';import propsF from'../assets/al_props_fire.jpg';import maskB from'../assets/al_mask.jpg';import crowd from'../assets/al_crowd.webp';import CR from'../assets/al_crowd.json';
const TAN=.62,ASP=.476,SHY=.0766,CZ=9,CY=1.35;   // 絵を描いた カメラ（alley.py と同じ数）
const NO=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){return vn2(p)*.5+vn2(p*2.03+7.1)*.27+vn2(p*4.1+3.3)*.15+vn2(p*8.3)*.08;}\n`;
const COM=`uniform float uT,uK,uN,uF,uC,uD,uL,uW,uS;uniform vec3 uA,uH;uniform vec3 lp[2],lc[2];varying vec3 vW;
vec2 prj(vec3 p){float d=2.*${TAN.toFixed(3)}*(${CZ.toFixed(1)}-p.z);return vec2(.5+p.x/d,.5+((p.y-${CY})/d-${SHY})/${ASP});}
vec3 dec(vec3 c){return c*c*c*8.;}
// 時間帯：空の光（夕日）を 白黒によせて 色をかけなおす。uL＝いなずま
vec3 gr(vec3 s){float l=dot(s,vec3(.3,.59,.11));return mix(s,vec3(l),uD)*uA+vec3(.55,.66,1.)*l*uL;}
// 火花・ひらめきの 照り返し：焼いた色から 地の色を推しはかって 足す
vec3 spk(vec3 b,vec3 n){vec3 al=b/(dot(b,vec3(.33))+.16)*.30,s=vec3(0.);for(int i=0;i<2;i++){vec3 d=lp[i]-vW;float r=dot(d,d);s+=lc[i]*max(.12,dot(n,d)/sqrt(r+.01))/(r+.35);}return al*s;}\n`;
const VS='varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',END='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
export async function makeStage(sc,gl,lights=[],small=false,onBolt=null){
  const ld=new HDRLoader();ld.setDataType(T.HalfFloatType);const d=ld.parse(envB.buffer.slice(envB.byteOffset,envB.byteOffset+envB.byteLength)),env=new T.DataTexture(d.data,d.width,d.height,T.RGBAFormat,d.type);env.colorSpace=T.LinearSRGBColorSpace;env.minFilter=env.magFilter=T.LinearFilter;env.flipY=true;env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;sc.environment=env;sc.environmentIntensity=.80;sc.background=new T.Color(0x0a0808);
  const MX=Math.min(gl.capabilities.maxTextureSize,small?2048:4096);
  const img=async(u,type)=>{let b=await createImageBitmap(new Blob([u],{type}),{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'flipY'});if(b.width>MX)b=await createImageBitmap(b,{resizeWidth:MX,resizeHeight:Math.round(b.height*MX/b.width),premultiplyAlpha:'none'});const t=new T.Texture(b);t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
  const J='image/jpeg',WP='image/webp',[tB,tBN,tBF,tP,tPN,tPF,tM,tC]=await Promise.all([img(back,J),img(backN,J),img(backF,J),img(props,WP),img(propsN,J),img(propsF,J),img(maskB,J),img(crowd,WP)]);
  const U={uT:{value:0},uK:{value:1},uN:{value:1},uF:{value:1},uC:{value:0},uD:{value:0},uL:{value:0},uW:{value:0},uS:{value:0},uA:{value:new T.Vector3(1,1,1)},uH:{value:new T.Vector3(1,1,1)},lp:{value:[new T.Vector3(),new T.Vector3()]},lc:{value:[new T.Color(0),new T.Color(0)]},tR:{value:null},uR:{value:0}};
  const G=new T.Group();sc.add(G);const mat=(fs,u={},o={})=>new T.ShaderMaterial({uniforms:{...U,...u},vertexShader:VS,fragmentShader:NO+COM+'varying vec2 vU;\n'+fs+END,...o});
  const quad=(w,hh,x,y,z,m,ry=0,rx=0,ord=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,hh),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.renderOrder=ord;G.add(o);return o};
  // ── 壁・路地・空 ──
  const bk=n=>mat(`uniform sampler2D tB,tN,tF;void main(){vec2 u=prj(vW);vec3 s=gr(dec(texture2D(tB,u).rgb)),c=s+dec(texture2D(tN,u).rgb)*uN+dec(texture2D(tF,u).rgb)*uF;c+=spk(s,vec3(${n}));gl_FragColor=vec4(c*uK,1.);`,{tB:{value:tB},tN:{value:tBN},tF:{value:tBF}},{side:T.DoubleSide});
  const WZ=-4.5,wm=bk('0.,0.,1.');quad(14,9,-1.45-7,4.5,WZ,wm);quad(14,9,1.75+7,4.5,WZ,wm);const L=30;quad(L,9.5,-1.45,4.75,WZ-L/2,bk('1.,0.,0.'),Math.PI/2);quad(L,9.5,1.75,4.75,WZ-L/2,bk('-1.,0.,0.'),-Math.PI/2);quad(30,24,0,9,WZ-L,bk('0.,0.,1.'));
  // ── 床：ぬれた所には 人物が映りこむ ──
  const fm=mat(`uniform sampler2D tB,tN,tF,tM,tR;uniform float uR;uniform vec2 res;void main(){vec2 u=prj(vW.z>1.9?vec3(vW.x,0.,1.9-(vW.z-1.9)*.8):vW);vec3 s=gr(dec(texture2D(tB,u).rgb)),c=s+dec(texture2D(tN,u).rgb)*uN+dec(texture2D(tF,u).rgb)*uF;c+=spk(s,vec3(0.,1.,0.));float nr=1.-.8*smoothstep(1.6,4.6,vW.z);c*=nr;vec2 rp=vec2(0.);
    if(uW>0.){for(int k=0;k<2;k++){vec2 g=vW.xz*(k==0?2.1:3.3)+float(k)*5.3,i=floor(g);float sd=h21(i+float(k)*3.),T=uT*1.5+sd*7.;vec2 o=vec2(h21(i+floor(T)),h21(i.yx+floor(T)+4.))*.5+.25,d=fract(g)-o;float a=fract(T),r=length(d),w=sin((r-a*.42)*70.)*smoothstep(.06,.0,abs(r-a*.42))*(1.-a);rp+=d/(r+.01)*w;}c+=c*length(rp)*1.1*uW;}
    if(uS>0.){float sn=fbm(vW.xz*.9)+.35*fbm(vW.xz*4.),k=smoothstep(.34,.62,sn+.30*smoothstep(.9,2.4,abs(vW.z-.2)))*uS*.94;float l=dot(c,vec3(.3,.59,.11));c=mix(c,(l*.80+.045)*vec3(1.75,2.0,2.45)*(.85+.3*vn2(vW.xz*60.)),k);}
    if(uR>0.){vec2 m=texture2D(tM,u).rg;m.r=max(m.r,uW*.72);m.r*=1.-uS*.7;vec2 q=gl_FragCoord.xy/res;q.x=1.-q.x;vec2 w=vec2(vn2(vW.xz*9.+uT*.35)-.5,vn2(vW.xz*7.-uT*.3)-.5)*.010*(1.+2.*(1.-m.r))+rp*.010*uW;vec4 r=texture2D(tR,q+w);if(m.r<.9){r=r*.4;for(int i=0;i<4;i++)r+=.15*texture2D(tR,q+w+vec2(0.,float(i)*.011-.012)*(1.-m.r));}
      float f=mix(.10*m.g,.62,m.r);c=mix(c,c*(1.-.72*r.a)+r.rgb*.85,f*min(1.,r.a+.0));}
    gl_FragColor=vec4(c*uK,1.);`,{tB:{value:tB},tN:{value:tBN},tF:{value:tBF},tM:{value:tM},res:{value:new T.Vector2(1,1)}});
  const fl=quad(28,L+14,0,0,WZ-L+(L+14)/2,fm,0,-Math.PI/2);
  const sh=new T.Mesh(new T.PlaneGeometry(16,8),new T.ShadowMaterial({opacity:.62,color:0x050308}));sh.rotation.x=-Math.PI/2;sh.position.set(0,.004,0);sh.receiveShadow=true;sh.renderOrder=1;G.add(sh);
  // ── 小物（ドラム缶・屋台・洗濯物…）：風で ゆれる所は 絵を ずらす ──
  const pm=mat(`uniform sampler2D tP,tN,tF;float bx(float a,float b,float x){return smoothstep(a,a+.05,x)*smoothstep(b,b-.05,x);}void main(){vec2 u=prj(vW);vec3 p=vW;float w=sin(uT*1.3+p.x*1.7)+.5*sin(uT*2.9+p.x*4.1+p.y*2.);
    float cl=bx(-5.0,-1.3,p.x)*smoothstep(4.95,4.0,p.y)*step(3.55,p.y);u.x+=w*cl*.0024;u.y+=sin(uT*1.9+p.x*6.)*cl*.0010;
    float no=bx(2.95,5.45,p.x)*smoothstep(2.16,1.70,p.y)*step(1.56,p.y);u.x+=w*no*.0016;
    vec4 a=texture2D(tP,u);if(a.a<.004)discard;vec3 s=gr(dec(a.rgb)),c=s*a.a+dec(texture2D(tN,u).rgb)*uN+dec(texture2D(tF,u).rgb)*uF;c+=spk(s,vec3(0.,0.,1.))*a.a;gl_FragColor=vec4(c*uK,a.a);`,{tP:{value:tP},tN:{value:tPN},tF:{value:tPF}},{transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
  const X=2.72;quad(9.5+X,7,(X-9.5)/2,3.5,-3.62,pm,0,0,3);{const x=X*(CZ+3.0)/(CZ+3.62);quad(10-x,7,(10+x)/2,3.5,-3.0,pm,0,0,3)}
  // ── 観客：ふだんは ゆっくり、大技・決着で もりあがる ──
  const ppl=CR.p.map((p,i)=>{const z=p.z,D=2*TAN*(CZ-z),x0=(p.r[0]-.5)*D,x1=(p.r[2]-.5)*D,y=v=>((v-.5)*ASP+SHY)*D+CY,y0=y(p.r[1]),y1=y(p.r[3]),u={tC:{value:tC},a:{value:new T.Vector4()},b:{value:new T.Vector4()},m:{value:0}};
    const o=quad(x1-x0,y1-y0,(x0+x1)/2,(y0+y1)/2,z,mat(`uniform sampler2D tC;uniform vec4 a,b;uniform float m;void main(){vec4 A=texture2D(tC,a.xy+vU*a.zw),B=texture2D(tC,b.xy+vU*b.zw);float al=mix(A.a,B.a,m);if(al<.01)discard;vec3 s=gr(dec(A.rgb)*A.a*(1.-m)+dec(B.rgb)*B.a*m);/* 観客は 主役より 暗く、夕日の もやに とけた 人影にする */float lu=dot(s,vec3(.3,.59,.11));s=mix(vec3(lu),s,.72)*vec3(.58,.52,.53);vec3 hz=vec3(.016,.0085,.005)*uH*exp(-vW.x*vW.x*.10);gl_FragColor=vec4((s+hz*al+spk(s/al*2.,vec3(0.,0.,1.))*al)*uK,al);`,u,{transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),0,0,p.i===6?2:4);
    if(p.i<6||p.i>8)quad((x1-x0)*.95,.62,(x0+x1)/2,.012,z+.06,mat('void main(){vec2 d=(vU-.5)*2.;float a=smoothstep(1.,.1,length(d));gl_FragColor=vec4(0.,0.,0.,a*a*.62);',{},{transparent:true,depthWrite:false}),0,-Math.PI/2,1);
    const cell=k=>[p.f[k*2]/CR.w,1-(p.f[k*2+1]+p.h)/CR.h,p.w/CR.w,p.h/CR.h];return{o,u,cell,y:o.position.y,ph:i*1.37,ex:0,sit:p.i===7||p.i===8}});
  let cheerT=0;
  // ── 霞と 光のすじ、舞うほこり ──
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  quad(9,5.5,.15,2.55,-3.9,mat(`void main(){float y=vU.y,x=(vU.x-.5)*2.;float w=mix(.95,.30,y);float s=smoothstep(w,w*.25,abs(x+(1.-y)*.10));float n=.55+.45*fbm(vec2(x*6.-y*2.+uT*.03,uT*.05+y*.8));gl_FragColor=vec4(vec3(1.,.47,.20)*uH*s*n*.085*smoothstep(0.,.18,y)*smoothstep(1.,.5,y)*uK,1.);`,{},add),0,0,5);
  for(const[z,o,sp,w]of[[-4.1,.13,.06,18],[-2.0,.065,-.045,16],[1.9,.035,.08,14]])quad(w,2.6,0,1.3,z,mat(`void main(){vec2 p=vec2(vW.x*.42+uT*${sp},vW.y*.8-uT*.02+${z.toFixed(1)});float n=smoothstep(.36,.80,fbm(p+fbm(p*1.7+uT*.03)*.6));float e=smoothstep(0.,.10,vU.y)*pow(clamp(1.-vU.y,0.,1.),1.6)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x);vec3 c=mix(vec3(.26,.30,.42),vec3(1.05,.52,.27)*uH,exp(-vW.x*vW.x*.16));gl_FragColor=vec4(c*n*e*${o}*uK,1.);`,{},add),0,0,z>0?20:6);
  // ── 人物に当てる光（絵の光と 向きをそろえる） ──
  const key=new T.DirectionalLight(0xffdcb4,3.3);key.position.set(-3.4,6.4,4.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7.5,right:7.5,top:6,bottom:-4,near:.5,far:24});key.shadow.bias=-.0004;key.shadow.normalBias=.018;key.shadow.radius=5;sc.add(key);
  const rims=[[0xff8a3c,6.5,.8,2.8,-7],[0x46c4ff,1.6,-6,3.4,-3],[0xff3f7a,1.7,6,3.6,-3]].map(([c,p,x,y,z])=>{const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);sc.add(l);return[l,p]});
  const n=110,P=new Float32Array(n*3),S0=[];for(let i=0;i<n;i++)S0.push([Math.random()*16-8,Math.random()*4.2,Math.random()*5.6-3.4,Math.random()*9,.4+Math.random()]);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P,3));const cv=document.createElement('canvas');cv.width=cv.height=32;{const x=cv.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffe6c888');g.addColorStop(1,'#ffc89000');x.fillStyle=g;x.fillRect(0,0,32,32)}
  const ptm=new T.PointsMaterial({map:new T.CanvasTexture(cv),color:0xffc58c,size:.026,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55}),pt=new T.Points(pg,ptm);pt.frustumCulled=false;pt.renderOrder=7;G.add(pt);
  // ── 雨：奥から手前へ 4まいの すじ。 雪：大きめの つぶ ──
  const rain=[[-3.4,1.5,.30],[-1.2,1.0,.34],[1.6,.80,.22],[3.6,.60,.13]].map(([z,d,a],i)=>{const q=quad(18,9,0,4.2,z,mat(`void main(){vec2 p=vec2(vW.x+vW.y*.10,vW.y);float a=0.;for(int k=0;k<2;k++){vec2 g=vec2(p.x*${(26*d).toFixed(1)}+float(k)*3.7,p.y*${(.62*d).toFixed(2)}+uT*${(4.6+i*.9).toFixed(1)});float c=floor(g.x),s=h21(vec2(c,float(k)+${i}.));g.y+=s*17.;float r=h21(vec2(c,floor(g.y)+float(k)*9.)),fx=abs(fract(g.x)-.5);a+=step(.60,r)*smoothstep(${[.10,.09,.05,.035][i]},.0,fx)*smoothstep(0.,.12,fract(g.y))*smoothstep(.34,.12,fract(g.y));}
    vec3 c=mix(vec3(.42,.52,.78),vec3(.95,.55,.85),smoothstep(0.,5.,abs(vW.x))*.5)+vec3(1.)*uL*.5;gl_FragColor=vec4(c*a*${a}*uK,1.);`,{},add),0,0,z>0?21:7);q.visible=false;return q});
  const sn=520,SP=new Float32Array(sn*3),SS=[];for(let i=0;i<sn;i++)SS.push([Math.random()*18-9,Math.random()*6,Math.random()*8.5-3.6,Math.random()*9,.6+Math.random()*.7]);const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(SP,3));
  const snm=new T.PointsMaterial({map:ptm.map,color:0xdfe9ff,size:.105,transparent:true,depthWrite:false,opacity:.95}),snow=new T.Points(sg,snm);snow.frustumCulled=false;snow.renderOrder=7;snow.visible=false;G.add(snow);
  // ── 時間帯の表：空の色・ネオン・火・人物の光 ──
  const LK=[{A:[1,1,1],D:0,H:[1,1,1],n:1,f:1,W:0,S:0,key:[0xffdcb4,3.3],rim:[[0xff8a3c,6.5],[0x46c4ff,1.6],[0xff3f7a,1.7]],env:.80,et:null,dust:.55},
   {A:[.085,.12,.215],D:.80,H:[.16,.26,.62],n:2.1,f:1.5,W:1,S:0,key:[0xa8c2ff,1.55],rim:[[0x7f9cff,3.6],[0x28d8ff,3.6],[0xff3f96,4.4]],env:.62,et:[.34,.44,.80],dust:0},
   {A:[.60,.80,1.16],D:.86,H:[.42,.72,1.45],n:.55,f:1.1,W:0,S:1,key:[0xe6eeff,2.9],rim:[[0xcfe0ff,4.6],[0x9cc4ff,2.0],[0xffc7a0,1.6]],env:.95,et:[.66,.76,1.0],dust:0}];
  const envs=[env];const envOf=i=>{if(envs[i])return envs[i];const e=LK[i].et,f=new HDRLoader();f.setDataType(T.FloatType);const q=f.parse(envB.buffer.slice(envB.byteOffset,envB.byteOffset+envB.byteLength)),a=q.data;for(let k=0;k<a.length;k+=4){const l=a[k]*.3+a[k+1]*.59+a[k+2]*.11,m=.75;for(let j=0;j<3;j++)a[k+j]=T.DataUtils.toHalfFloat(Math.min(6e4,(a[k+j]*(1-m)+l*m)*e[j]))}const t=new T.DataTexture(Uint16Array.from(a),q.width,q.height,T.RGBAFormat,T.HalfFloatType);t.colorSpace=T.LinearSRGBColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.flipY=true;t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return envs[i]=t};
  let cur=0,bolt=0,boltN=9;const look=i=>{const q=LK[i]||LK[0];cur=LK[i]?i:0;U.uA.value.set(...q.A);U.uH.value.set(...q.H);U.uD.value=q.D;U.uW.value=q.W;U.uS.value=q.S;U.uL.value=0;key.color.set(q.key[0]);key.intensity=q.key[1];rims.forEach((r,k)=>{r[0].color.set(q.rim[k][0]);r[0].intensity=r[1]=q.rim[k][1]});sc.environment=envOf(cur);sc.environmentIntensity=q.env*(1-k0*.35);rain.forEach(m=>m.visible=!!q.W);snow.visible=!!q.S;pt.visible=!!q.dust;boltN=6};
  // ── 水たまりの映りこみ：人物だけを さかさのカメラで 半分の大きさに描く ──
  let rt=null,rc=null;const F=new T.Matrix4().makeScale(1,-1,1),FX=new T.Matrix4().makeScale(-1,1,1);   // 左右も返すと 面の裏表が そのまま使える
  const sz=new T.Vector2();
  function reflect(cam,skip){if(!rt){rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType});rc=cam.clone();rc.layers.set(0);U.tR.value=rt.texture;U.uR.value=1;fm.uniforms.tR=U.tR;fm.uniforms.uR=U.uR}gl.getDrawingBufferSize(sz);const w=sz.x>>1,hh=sz.y>>1;if(rt.width!==w||rt.height!==hh)rt.setSize(w,hh);fm.uniforms.res.value.copy(sz);
    cam.updateMatrixWorld();rc.projectionMatrix.copy(cam.projectionMatrix);rc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    // 床(y=0)で折り返した世界を 同じカメラで見る ＝ 見る行列に 上下反転をかける
    rc.matrixAutoUpdate=false;rc.matrixWorldAutoUpdate=false;rc.matrixWorldInverse.multiplyMatrices(cam.matrixWorldInverse,F).premultiply(FX);rc.matrixWorld.copy(rc.matrixWorldInverse).invert();
    const bg=sc.background,cc=gl.getClearColor(new T.Color()),ca=gl.getClearAlpha(),au=gl.shadowMap.autoUpdate,tm=gl.toneMapping;G.visible=false;sc.background=null;skip&&skip(false);gl.shadowMap.autoUpdate=false;gl.toneMapping=T.NoToneMapping;gl.setClearColor(0,0);gl.setRenderTarget(rt);gl.clear();gl.render(sc,rc);gl.setRenderTarget(null);gl.setClearColor(cc,ca);gl.toneMapping=tm;gl.shadowMap.autoUpdate=au;sc.background=bg;G.visible=true;skip&&skip(true)}
  let k0=0;const uv=(v,c)=>v.set(...c);
  return{G,look,get cur(){return cur},LK,reflect,noReflect(){U.uR.value=0},cheer(s=2){cheerT=Math.max(cheerT,s)},
    dark(k){if(Math.abs(k-k0)<.004)return;k0=k;U.uK.value=1-k*.86;ptm.opacity=.55*(1-k*.7);sc.environmentIntensity=LK[cur].env*(1-k*.35)},
    tick(t,dt=.016){U.uT.value=t;const fl_=Math.sin(t*31)*Math.sin(t*7.3)*Math.sin(t*1.9);U.uN.value=(.95+.05*Math.sin(t*2.1)-(fl_>.72?.45:0))*LK[cur].n;U.uF.value=LK[cur].f*(1+.16*Math.sin(t*11+Math.sin(t*5)*2)+.10*Math.sin(t*23.7));rims[2][0].intensity=rims[2][1]*U.uN.value/LK[cur].n;
      if(LK[cur].W){boltN-=dt;if(boltN<=0){boltN=9+Math.random()*12;bolt=1;onBolt&&onBolt()}bolt=Math.max(0,bolt-dt*2.2);U.uL.value=bolt>0?(bolt*bolt*(.55+.45*Math.sin(t*70)))*.30:0;key.intensity=LK[cur].key[1]*(1+U.uL.value*6)}
      if(LK[cur].S){for(let i=0;i<sn;i++){const s=SS[i];SP[i*3]=((s[0]+t*.35*s[4]+9)%18+18)%18-9+Math.sin(t*1.1+s[3])*.25;SP[i*3+1]=6-((s[1]+t*.85*s[4])%6);SP[i*3+2]=s[2]+Math.sin(t*.8+s[3])*.2}sg.attributes.position.needsUpdate=true}
      lights.forEach((l,i)=>{if(i>1)return;U.lp.value[i].copy(l.position);U.lc.value[i].copy(l.color).multiplyScalar(l.intensity)});
      cheerT=Math.max(0,cheerT-dt);for(const p of ppl){const on=cheerT>p.ph%.5&&!p.sit;p.ex+=((on?1:0)-p.ex)*Math.min(1,dt*9);const e=p.ex>.5;let f,m;if(e){f=(t*13+p.ph*5)%22;f=f>11?22-f:f}else{f=(t*1.5+p.ph*3)%22;f=f>11?22-f:f}const i=Math.min(11,Math.floor(f)),j=Math.min(11,i+1);m=e?0:Math.max(0,Math.min(1,(f-i-.40)/.20));m=m*m*(3-2*m);const q=e?12:0;uv(p.u.a.value,p.cell(q+i));uv(p.u.b.value,p.cell(q+j));p.u.m.value=m;p.o.position.y=p.y+(e?Math.abs(Math.sin(t*8+p.ph))*.05:0)}
      for(let i=0;i<n;i++){const s=S0[i];P[i*3]=((s[0]+t*.14*s[4]+8)%16+16)%16-8+Math.sin(t*.6+s[3])*.2;P[i*3+1]=(s[1]+t*.04*s[4])%4.2;P[i*3+2]=s[2]+Math.sin(t*.5+s[3])*.2}pg.attributes.position.needsUpdate=true}}}
