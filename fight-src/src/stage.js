/* 舞台：夕ぐれの海に うかぶ 板ばりの舞台。空と 光の反射は Poly Haven の「Venice Sunset」（CC0・Greg Zaal）。
   空の写真を そのまま「まわりの光」に使うので、肌・布・床が 同じ夕日に照らされて見える。 */
import*as T from'three';import{HDRLoader}from'three/examples/jsm/loaders/HDRLoader.js';
import sky from'../assets/sky.hdr';import wood from'../assets/wood.jpg';import woodHR from'../assets/wood_hr.jpg';
const NO=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n`;
export async function makeStage(sc,gl){
  const ld=new HDRLoader();ld.setDataType(T.HalfFloatType);const d=ld.parse(sky.buffer.slice(sky.byteOffset,sky.byteOffset+sky.byteLength)),env=new T.DataTexture(d.data,d.width,d.height,T.RGBAFormat,d.type);env.colorSpace=T.LinearSRGBColorSpace;env.minFilter=env.magFilter=T.LinearFilter;env.flipY=true;env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
  const RY=1.62;sc.background=env;sc.environment=env;sc.backgroundRotation.set(0,RY,0);sc.environmentRotation.set(0,RY,0);sc.backgroundIntensity=.24;sc.environmentIntensity=.55;
  const img=async(u,srgb,rx,ry)=>{const t=new T.Texture(await createImageBitmap(new Blob([u],{type:'image/jpeg'})));t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.generateMipmaps=true;t.needsUpdate=true;return t};
  const[wc,wh]=await Promise.all([img(wood,1,8,4),img(woodHR,0,8,4)]);
  // 床：ぬれたような つやの ある板
  const fl=new T.Mesh(new T.PlaneGeometry(16,8),new T.MeshPhysicalMaterial({map:wc,bumpMap:wh,bumpScale:2.2,roughnessMap:wh,roughness:1,color:0x776358,envMapIntensity:.55,specularIntensity:.45}));fl.rotation.x=-Math.PI/2;fl.position.z=1;fl.receiveShadow=true;sc.add(fl);
  const st=(c,r,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),lac=st(0x7c1a10,.34),dark=st(0x2b1a13,.6),brass=st(0xb08a3e,.3,1),pap=new T.MeshStandardMaterial({color:0xffe2b0,emissive:0xff9a3c,emissiveIntensity:1.5,roughness:.9});
  const add=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;sc.add(o);return o},cyl=(r,h,n=24)=>new T.CylinderGeometry(r,r,h,n),box=(w,h,q)=>new T.BoxGeometry(w,h,q);
  add(box(16,.5,.2),dark,0,-.27,-3.02);for(let x=-7;x<=7;x+=2)add(cyl(.14,1.8,12),dark,x,-1.2,-3);
  // らんかん（ぎぼし付き）
  for(let x=-7.5;x<=7.5;x+=2.5){add(cyl(.075,.92),lac,x,.46,-2.75);add(cyl(.085,.06),brass,x,.93,-2.75);const k=add(new T.SphereGeometry(.082,18,12),brass,x,1.02,-2.75);k.scale.y=.95;add(new T.ConeGeometry(.03,.09,14),brass,x,1.13,-2.75)}
  add(cyl(.045,15.4,14),lac,0,.80,-2.75,0,0,Math.PI/2);add(box(15.4,.05,.06),lac,0,.50,-2.75);add(box(15.4,.06,.08),lac,0,.16,-2.75);
  // 柱・つりどうろう
  const lamps=[];for(const g of[-1,1]){add(cyl(.2,6),lac,g*6.3,3,-2.6);add(cyl(.23,.3),brass,g*6.3,.15,-2.6);add(cyl(.215,.1),brass,g*6.3,4.4,-2.6);
    for(const x of[g*4.6,g*2.9]){const G=new T.Group();G.position.set(x,4.9,-2.6);sc.add(G);const a=(ge,m,y)=>{const o=new T.Mesh(ge,m);o.position.y=y;o.castShadow=true;G.add(o)};a(cyl(.01,1.3,6),dark,-.65);a(new T.ConeGeometry(.24,.13,6),brass,-1.34);a(cyl(.145,.3,6),pap,-1.55);a(cyl(.18,.03,6),brass,-1.71);for(let i=0;i<6;i++){const q=new T.Mesh(cyl(.011,.32,6),brass);q.position.set(Math.sin(i*Math.PI/3)*.148,-1.55,Math.cos(i*Math.PI/3)*.148);G.add(q)}lamps.push(G)}}
  add(box(16,.34,.26),lac,0,5.05,-2.6);add(box(16,.12,.4),dark,0,5.28,-2.6);
  // 海の中の 鳥居と 島（遠くほど かすむ）
  const hz=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).lerp(new T.Color(0xd99a68),k)}),tr=hz(0x5a130b,.10),B=(w,h,q,m,x,y,z,rz=0)=>{const o=new T.Mesh(box(w,h,q),m);o.position.set(x,y,z);o.rotation.z=rz;sc.add(o)};
  const tz=-34,tx=-4.6;for(const g of[-1,1]){const o=new T.Mesh(new T.CylinderGeometry(.42,.58,9.4,18),tr);o.position.set(tx+g*4,2.8,tz);o.rotation.z=g*.035;sc.add(o);for(const q of[-1,1]){const u=new T.Mesh(new T.CylinderGeometry(.2,.26,4.4,12),tr);u.position.set(tx+g*4,.4,tz+q*1.8);sc.add(u)}}
  B(12.6,.62,.9,tr,tx,7.7,tz);B(9.6,.5,.5,tr,tx,5.9,tz);B(.7,1.3,.5,tr,tx,6.8,tz);const top=hz(0x1c100e,.1);{const sh=new T.Shape();sh.moveTo(-7,1.0);sh.quadraticCurveTo(0,-.1,7,1.0);sh.lineTo(6.8,.45);sh.quadraticCurveTo(0,-.62,-6.8,.45);const g=new T.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:false,curveSegments:20});const o=new T.Mesh(g,top);o.position.set(tx,8.45,tz-.8);sc.add(o)}
  const isle=(z,w,hh,x,c,sd)=>{const n=90,p=[],ix=[];for(let i=0;i<=n;i++){const u=i/n,e=Math.sin(u*Math.PI)**.8;const y=e*hh*(.62+.25*Math.sin(u*7+sd)+.12*Math.sin(u*19+sd*2)+.05*Math.sin(u*53+sd)+.03*Math.sin(u*120));p.push(x+(u-.5)*w,-2,z,x+(u-.5)*w,Math.max(-1.6,y-1.3),z);if(i<n){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const o=new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));sc.add(o)};
  isle(-330,260,30,130,0x6d4f4c,1);isle(-240,150,17,-120,0x553c3e,4);isle(-190,70,9,78,0x3f2b30,2);
  // 海
  const wt={value:0},sea=new T.MeshStandardMaterial({color:0x16303a,roughness:.22,metalness:.0,transparent:true,envMapIntensity:.85});sea.onBeforeCompile=s=>{s.uniforms.uT=wt;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying vec3 vW;uniform float uT;\n'+NO+s.fragmentShader.replace('#include <normal_fragment_maps>',`{vec2 p=vW.xz;float ds=length(p);float a=1./(1.+ds*.018);vec2 e=vec2(.06+ds*.004,0.);
      #define HH(q) (vn2(q*vec2(.55,1.3)+uT*vec2(.35,.5))*.55+vn2(q*vec2(1.7,3.1)-uT*vec2(.6,-.4))*.28+vn2(q*vec2(5.,8.)+uT*vec2(.9,1.1))*.09)
      float h0=HH(p);vec3 nw=normalize(vec3((h0-HH(p+e.xy))/e.x*.16*a,1.,(h0-HH(p+e.yx))/e.x*.16*a));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`)
      .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=1.-smoothstep(120.,420.,length(vW.xz));')};
  const sm=new T.Mesh(new T.PlaneGeometry(900,440),sea);sm.rotation.x=-Math.PI/2;sm.position.set(0,-1.35,-223);sc.add(sm);
  // 光：前から主な光、夕日の ふち光、下からの 照り返し
  const key=new T.DirectionalLight(0xfff0dc,4.4);key.position.set(-3.6,6.2,5.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7.5,right:7.5,top:6,bottom:-4,near:.5,far:24});key.shadow.bias=-.0004;key.shadow.normalBias=.018;key.shadow.radius=4;sc.add(key);
  const rim=new T.DirectionalLight(0xffa660,5.2);rim.position.set(3.5,2.6,-7);sc.add(rim);const rim2=new T.DirectionalLight(0x8fb4ff,2.0);rim2.position.set(-6,3,-4);sc.add(rim2);
  // ただよう 光のつぶ
  const n=70,P=new Float32Array(n*3),S0=[];for(let i=0;i<n;i++){S0.push([Math.random()*16-8,Math.random()*4.4,Math.random()*5-3,Math.random()*9,.4+Math.random()])}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P,3));const c=document.createElement('canvas');c.width=c.height=32;{const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffd9a0aa');g.addColorStop(1,'#ffb06000');x.fillStyle=g;x.fillRect(0,0,32,32)}
  const pt=new T.Points(pg,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.05,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6}));pt.frustumCulled=false;sc.add(pt);
  // 超必殺のとき 背景だけを暗くする
  const ms=new Set();sc.traverse(o=>{if(o.isMesh&&o.material.color)ms.add(o.material)});const base=[...ms].map(m=>[m,m.color.clone(),m.envMapIntensity??1]);let k0=0;
  return{dark(k){if(Math.abs(k-k0)<.004)return;k0=k;const q=1-k*.88;sc.backgroundIntensity=.24*q;for(const[m,cc,e]of base){m.color.copy(cc).multiplyScalar(q);if('envMapIntensity'in m)m.envMapIntensity=e*q}},
    tick(t){wt.value=t;lamps.forEach((l,i)=>{l.rotation.z=Math.sin(t*.9+i*1.7)*.035;l.rotation.x=Math.sin(t*.7+i)*.025});pap.emissiveIntensity=(1.5+Math.sin(t*9)*.08+Math.sin(t*5.3)*.08)*(1-k0*.6);for(let i=0;i<n;i++){const s=S0[i];P[i*3]=((s[0]+t*.12*s[4]+8)%16+16)%16-8+Math.sin(t*.6+s[3])*.2;P[i*3+1]=(s[1]+t*.05*s[4])%4.4;P[i*3+2]=s[2]+Math.sin(t*.5+s[3])*.2}pg.attributes.position.needsUpdate=true}}}
