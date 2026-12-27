// キャラ・カートの 形（.bin.gz）を 読み、骨・顔・塗りを 付ける
import{T,U,ATM,LAND,BASE,canvasTex,patch}from'./gfx.js';
const MC={};
export async function loadM(n){if(MC[n])return MC[n];return MC[n]=(async()=>{const r=await fetch(BASE+'m/'+n+'.bin.gz');if(!r.ok)throw new Error('形が ない '+n);const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),k=new DataView(buf).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,k))),o0=8+k,B=(e,A)=>new A(buf,o0+e[0],e[1]/A.BYTES_PER_ELEMENT);
  h.g={};for(const m of h.m){const P=B(m.p,Uint16Array),p=new Float32Array(m.n*3);for(let i=0;i<m.n;i++)for(let q=0;q<3;q++)p[i*3+q]=P[i*4+q]/65535*(m.hi[q]-m.lo[q])+m.lo[q];const mk=ix=>{const g=new T.BufferGeometry();g.setAttribute('position',A.p);g.setAttribute('normal',A.n);g.setAttribute('aC',A.c);g.setAttribute('aAO',A.a);if(A.u)g.setAttribute('uv',A.u);if(A.si){g.setAttribute('skinIndex',A.si);g.setAttribute('skinWeight',A.sw);}g.setIndex(new T.BufferAttribute(ix,1));return g;};
    const A={p:new T.BufferAttribute(p,3),n:new T.BufferAttribute(B(m.nr,Int8Array),4,true),c:new T.BufferAttribute(B(m.c,Uint8Array),4,true),a:new T.BufferAttribute(B(m.ao,Uint8Array),4,true)};if(m.uv)A.u=new T.BufferAttribute(B(m.uv,Float32Array),2);if(m.si){A.si=new T.Uint16BufferAttribute(new Uint16Array(B(m.si,Uint8Array)),4);A.sw=new T.BufferAttribute(B(m.sw,Uint8Array),4,true);}
    h.g[m.k]=m.i.map(e=>mk(B(e,m.w?Uint32Array:Uint16Array)));}return h;})();}
// 走る人の まわりの 光（1台ごとの 値）
export const lightU=()=>({kA:{value:new T.Vector3(.4,.45,.6)},kG:{value:new T.Vector3(.2,.22,.1)},kS:{value:1},kF:{value:new T.Vector4(1,1,1,0)},kC1:{value:new T.Color(1,0,0)},kC2:{value:new T.Color(1,1,1)},kE:{value:0},kFd:{value:0}});
const HEAD='uniform vec3 kA,kG;uniform float kS,kE,kFd;uniform vec4 kF;uniform vec3 kC1,kC2;varying vec4 vC;varying vec4 vAO;varying vec2 vUv0;';
const BK='{float up=wN.y*.5+.5;amb=mix(kG,kA,up)*mix(.42,1.,vAO.x);sunB=kS;}';
const FIN='{float ly=dot(outgoingLight,vec3(.3,.55,.15));outgoingLight=mix(outgoingLight,kF.rgb*(.22+ly*1.5),kF.a);}';
// キャラの 肌・布・髪： 2段の やわらかい 影＋ふちの 光。顔は 絵
export function charMat(u,face,env){const m=new T.MeshStandardMaterial({roughness:.75});return patch(m,{k:'char',u:Object.assign({tF:{value:face}},u),vp:'attribute vec4 aC,aAO;varying vec4 vC,vAO;varying vec2 vUv0;',v:'vC=aC;vAO=aAO;vUv0=uv;',fp:HEAD+'uniform sampler2D tF;',
 c:`{float fd_=max(kFd,uNF*(1.-smoothstep(1.5,3.4,camD)));if(fd_>0.&&fract(dot(floor(gl_FragCoord.xy),vec2(.7548,.5698)))<fd_)discard;}float mt=floor(vC.a*8.+.5);diffuseColor.rgb=vC.rgb;rgh=.8;if(mt<.5){vec4 f=texture2D(tF,vUv0);diffuseColor.rgb=mix(vC.rgb,f.rgb,f.a);rgh=.62;}`,bake:BK,
 e:`{vec3 V=normalize(cameraPosition-vWP);float nl=dot(wN,uSun);float s0=clamp(sunK,0.,1.);float mtt=mt;bool sk=mtt<2.5&&(mtt<.5||mtt>1.5);float wr=smoothstep(sk?-.12:-.02,sk?.30:.26,nl);vec3 sh=diffuseColor.rgb;vec3 shc=sk?vec3(.93,.62,.58):mix(vec3(.62,.60,.78),vec3(1.),.25);vec3 li=amb*1.02+uSunC*.205*(wr*s0);vec3 col=sh*li;col*=mix(shc,vec3(1.),clamp(wr*s0*.9+(mtt<.5?.62:mtt>2.5&&mtt<3.5?.5:.32),0.,1.));if(mtt<.5)col=max(col,sh*(amb+uSunC*.075*s0));
  if(mtt>2.5&&mtt<3.5){col=max(col,sh*(amb*.9+uSunC*.05*s0));vec3 H=normalize(V+uSun);float b=dot(normalize(wN+vec3(0.,.18*sin(vWP.x*60.)*0.,0.)),normalize(V+vec3(0.,.85,0.)));float r=smoothstep(.90,.935,b)*(1.-smoothstep(.965,.985,b));col+=(sh*.55+.10)*r*(amb.g+uSunC*.16*s0)*.75;}
  float fr=pow(1.-max(dot(wN,V),0.),3.2);col+=fr*(mix(uHor,uZen,.3)*.30+uSunC*.13*s0*smoothstep(-.4,.5,nl))*mix(vec3(1.),sh*2.2,.5)*vAO.x;
  if(mtt>4.5&&mtt<5.5){vec3 R=reflect(-V,wN);float q=smoothstep(-.1,.5,R.y);col=mix(col,sh*mix(kG*2.2,skyG(R)*1.25,q),.45)+uSunC*pow(max(dot(R,uSun),0.),40.)*.9*s0*sh;}
  if(mtt>5.5){vec3 R=reflect(-V,wN);col=mix(sh*(.25+amb),skyG(R),.16+.4*pow(1.-max(dot(wN,V),0.),3.))+uSunC*pow(max(dot(R,uSun),0.),90.)*1.2*s0;}
  outgoingLight=col;}`+FIN,a:'0.'});}
// カートの 塗り： 材質番号 1 塗り1・2 塗り2・3 黒い樹脂・4 金属・5 光る所・6 座席・7 タイヤ・0 そのままの色
export function kartMat(u,env){const m=new T.MeshPhysicalMaterial({roughness:.4,metalness:0,envMap:env,envMapIntensity:1,clearcoat:1,clearcoatRoughness:.04});return patch(m,{k:'kart',u,vp:'attribute vec4 aC,aAO;varying vec4 vC,vAO;varying vec2 vUv0;',v:'vC=aC;vAO=aAO;',fp:HEAD+'float ccK=1.;',
 c:`{float fd_=max(kFd,uNF*(1.-smoothstep(1.5,3.4,camD)));if(fd_>0.&&fract(dot(floor(gl_FragCoord.xy),vec2(.7548,.5698)))<fd_)discard;}float mt=floor(vC.a*8.+.5);vec3 k=vC.rgb;float cc=0.;if(mt<.5){rgh=.5;}else if(mt<1.5){k=kC1*vC.rgb;rgh=.36;cc=1.;}else if(mt<2.5){k=kC2*vC.rgb;rgh=.36;cc=1.;}else if(mt<3.5){rgh=.55;}else if(mt<4.5){rgh=.2;mtl=1.;}else if(mt<5.5){rgh=.25;emi+=vC.rgb*(.12+2.0*uNt+kE);}else if(mt<6.5){rgh=.75;}else{rgh=.86;}ccK=cc;diffuseColor.rgb=k;`,bake:BK,e:FIN,a:'0.'});}
const fixCC=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=ccK;').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nvec3 rR=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);float rdn=smoothstep(-.30,.12,rR.y);vec3 rGr=kG*.55;radiance=mix(radiance,vec3(dot(radiance,vec3(.3,.55,.15)))*vec3(.92,1.,1.1),.72*(1.-smoothstep(.0,.4,rR.y)));radiance=mix(rGr,radiance,rdn)*mix(.35,1.,vAO.x);clearcoatRadiance=mix(rGr*.6,clearcoatRadiance,rdn);clearcoatRadiance*=mix(.25,1.,vAO.x);');};return m;};
export const kartMatC=(u,env)=>fixCC(kartMat(u,env));
// 細い 輪かく線（うらの面を 少し ふくらませる）
export function lineMat(u,skin){const m=new T.ShaderMaterial({side:T.BackSide,uniforms:Object.assign({uLw:{value:.0011}},U,u),vertexShader:`#include <common>
#include <skinning_pars_vertex>
attribute vec4 aC;uniform float uLw;varying vec3 vWP;varying vec4 vC;void main(){vC=aC;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);float d=length(w.xyz-cameraPosition);float mt=floor(aC.a*8.+.5);w.xyz+=n*min(.012,(uLw*d*.62+.0014))*(mt<.5?.55:1.);vWP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vWP;varying vec4 vC;${ATM}uniform vec3 kA;uniform float kFd;uniform vec4 kF;void main(){if(kFd>.02||uNF*length(vWP-cameraPosition)<3.2*uNF&&uNF>.5)discard;float mt=floor(vC.a*8.+.5);vec3 c=vC.rgb*(mt<2.5&&(mt<.5||mt>1.5)?vec3(.42,.16,.13):vec3(.16,.13,.17))*(kA*1.3+.06);c=mix(c,kF.rgb,kF.a);gl_FragColor=vec4(fogIt(c,vWP,cameraPosition),0.);}`});return m;}
// ---- 2Dアニメ調の 顔： 表情の 絵を canvas に えがく
export const FACES={hayate:{iris:['#7a3312','#e0772a'],brow:'#43170a',bw:9,ba:.16,ey:0,eh:1.0,lash:'#2a0f0a',skin:'#ffcda9',mouth:'fang'},
 momo:{iris:['#a01c58','#ff7ba8'],brow:'#b24a62',bw:5,ba:-.10,ey:2,eh:1.10,lash:'#5c1830',skin:'#ffd9bf',mouth:'cat',cheek:1,girl:1},
 gantetsu:{iris:['#1d3c2a','#4f9a63'],brow:'#3a1a0a',bw:17,ba:.24,ey:4,eh:.74,ew:.86,lash:'#1c0f08',skin:'#cc8559',mouth:'none',cheek:0},
 luna:{iris:['#3a1b8c','#a48bff'],brow:'#8f8cb0',bw:5,ba:-.02,ey:3,eh:1.02,lash:'#2b1c52',skin:'#ffdcc2',mouth:'small',cheek:.6,girl:1,half:.12},
 bolt:{iris:['#0b4f6e','#35d3ee'],brow:'#141a30',bw:9,ba:.05,ey:-2,eh:.90,ew:.96,lash:'#0c1020',skin:'#ffcda9',mouth:'small',cheek:.3},
 mint:{iris:['#0e6b4c','#59d99a'],brow:'#b5651a',bw:6,ba:.06,ey:3,eh:1.08,lash:'#3a1c08',skin:'#ffcda9',mouth:'cat',cheek:1,girl:1},
 zack:{iris:['#173a78','#4c8fe0'],brow:'#8e93a3',bw:15,ba:.18,ey:2,eh:.76,ew:.90,lash:'#141420',skin:'#cc8559',mouth:'fang',cheek:0},
 koko:{iris:['#4a2410','#a8642c'],brow:'#2a1206',bw:9,ba:-.12,ey:4,eh:1.0,lash:'#1e0d05',skin:'#fab98c',mouth:'cat',cheek:1},
 suzu:{iris:['#8c1016','#f0584a'],brow:'#1a1018',bw:5,ba:.02,ey:2,eh:1.0,ew:1.02,lash:'#160b12',skin:'#ffdcc2',mouth:'small',cheek:.7,girl:1,half:.05},
 popo:{iris:['#1a3f86','#62b8f2'],brow:'#5a3a1e',bw:7,ba:-.16,ey:10,eh:1.06,ew:.98,gap:1.08,lash:'#24140a',skin:'#ffd9bf',mouth:'cat',cheek:1.2},
 rize:{iris:['#1b3aa0','#5c9bff'],brow:'#a8792a',bw:6,ba:.12,ey:0,eh:.98,lash:'#2a1c2c',skin:'#ffdcc2',mouth:'small',cheek:.4,girl:1},
 gou:{iris:['#5a3a08','#dca02c'],brow:'#1d1008',bw:18,ba:.22,ey:4,eh:.78,ew:.90,lash:'#160c06',skin:'#f3b184',mouth:'fang',cheek:.2}};
// 表情： 0 ふつう 1 うれしい 2 いたい 3 まばたき 4 気合い 5 しょんぼり
export function drawFace(c,F,ex,S=512){c.save();c.scale(S/512,S/512);const X=256,EY=296+(F.ey||0),dx=99*(F.gap||1),w=60*(F.ew||1),h0=75*(F.eh||1);c.lineCap='round';c.lineJoin='round';
  const ck=F.cheek==null?.7:F.cheek;if(ck>0)for(const s of[-1,1]){const g=c.createRadialGradient(X+s*138,EY+74,2,X+s*138,EY+74,42);const a=.34*ck*(ex===1?1.35:1);g.addColorStop(0,`rgba(255,105,95,${a})`);g.addColorStop(1,'rgba(255,105,95,0)');c.fillStyle=g;c.fillRect(X+s*138-50,EY+24,100,100);if(F.girl||ex===1){c.strokeStyle='rgba(228,86,84,.5)';c.lineWidth=2.6;for(let i=-1;i<2;i++){c.beginPath();c.moveTo(X+s*138+i*9+4,EY+68);c.lineTo(X+s*138+i*9-3,EY+79);c.stroke();}}}
  for(const s of[-1,1]){c.save();c.translate(X+s*dx,EY);c.scale(s,1);// s=1 で 外がわが ＋
    if(ex===3||ex===1){c.strokeStyle=F.lash;c.lineWidth=9;c.beginPath();if(ex===1){c.moveTo(-w*.82,14);c.quadraticCurveTo(0,-34,w*.92,12);}else{c.moveTo(-w*.86,8);c.quadraticCurveTo(0,28,w*.95,4);}c.stroke();if(F.girl){c.lineWidth=5;c.beginPath();c.moveTo(w*.86,ex===1?8:6);c.lineTo(w*1.16,ex===1?2:12);c.stroke();}}
    else if(ex===2){c.strokeStyle=F.lash;c.lineWidth=10;c.beginPath();c.moveTo(w*.8,-26);c.lineTo(-w*.55,0);c.lineTo(w*.8,26);c.stroke();}
    else{const cl=(F.half||0)+(ex===4?.13:ex===5?.16:0),h=h0,top=-h*(1-cl*1.35);const P=()=>{c.beginPath();c.moveTo(-w*.80,h*.10);c.bezierCurveTo(-w*.84,top*.78,-w*.36,top*1.05,w*.10,top*1.03);c.bezierCurveTo(w*.66,top*1.0,w*.98,top*.52,w*.93,-h*.02);c.bezierCurveTo(w*.90,h*.52,w*.55,h*.84,w*.02,h*.86);c.bezierCurveTo(-w*.48,h*.84,-w*.76,h*.55,-w*.80,h*.10);c.closePath();};
      c.save();P();c.fillStyle='#fffdf9';c.fill();c.clip();
      // ひとみ
      const ix=-w*.02,iy=ex===5?6:2,rx=w*.655,ry=h*.77;const g=c.createLinearGradient(0,iy-ry,0,iy+ry);g.addColorStop(0,F.iris[0]);g.addColorStop(.46,F.iris[0]);g.addColorStop(1,F.iris[1]);c.fillStyle=g;c.beginPath();c.ellipse(ix,iy,rx,ry,0,0,7);c.fill();c.lineWidth=4.5;c.strokeStyle=F.lash;c.globalAlpha=.8;c.stroke();c.globalAlpha=1;
      c.fillStyle=F.lash;c.beginPath();c.ellipse(ix,iy-2,rx*.44,ry*.47,0,0,7);c.fill();c.save();c.globalAlpha=.55;c.fillStyle='#fff';c.beginPath();c.ellipse(ix,iy+ry*.62,rx*.55,ry*.22,0,0,7);c.fill();c.restore();
      const g2=c.createLinearGradient(0,top,0,top+h*.62);g2.addColorStop(0,'rgba(60,28,60,.42)');g2.addColorStop(1,'rgba(60,28,60,0)');c.fillStyle=g2;c.fillRect(-w*1.2,top*1.2,w*2.4,h*.9);
      c.restore();
      // 光（左右とも 同じ がわ）
      c.save();c.scale(s,1);c.fillStyle='#fff';c.beginPath();c.ellipse(-w*.24,-h*.32,w*.215,h*.215,0,0,7);c.fill();c.beginPath();c.ellipse(w*.25,h*.36,w*.10,h*.095,0,0,7);c.fill();c.restore();
      // まぶたの 線（上は 太く）
      c.fillStyle=F.lash;c.beginPath();c.moveTo(-w*.90,h*.06);c.bezierCurveTo(-w*.86,top*.86,-w*.36,top*1.12,w*.10,top*1.11);c.bezierCurveTo(w*.70,top*1.09,w*1.04,top*.55,w*(F.girl?1.26:1.13),F.girl?-h*.16:-h*.02);c.bezierCurveTo(w*.98,-h*.30,w*.74,top*.76,w*.10,top*.86);c.bezierCurveTo(-w*.34,top*.88,-w*.66,top*.62,-w*.90,h*.06);c.fill();
      if(F.girl){c.lineWidth=5;c.strokeStyle=F.lash;c.beginPath();c.moveTo(w*.86,-h*.42);c.lineTo(w*1.20,-h*.52);c.stroke();}
      c.lineWidth=3.4;c.strokeStyle=F.lash;c.globalAlpha=.75;c.beginPath();c.moveTo(w*.74,h*.64);c.quadraticCurveTo(w*.42,h*.90,w*.0,h*.905);c.stroke();c.globalAlpha=.45;c.lineWidth=3;c.beginPath();c.moveTo(-w*.38,top*1.27);c.quadraticCurveTo(w*.2,top*1.42,w*.78,top*1.03);c.stroke();c.globalAlpha=1;}
    // まゆ
    const by=-h0*(1.33)-(ex===1?8:ex===5?2:ex===2?-10:ex===4?-9:0),an=(F.ba||0)+(ex===4?.26:ex===2?.22:ex===5?-.34:ex===1?-.06:0);c.save();c.translate(4,by);c.rotate(-an);c.fillStyle=F.brow;const b=F.bw;c.beginPath();c.moveTo(-w*.80,b*.35);c.quadraticCurveTo(0,-b*1.5,w*.92,b*.25);c.quadraticCurveTo(0,-b*.05,-w*.78,b*1.15);c.closePath();c.fill();c.restore();c.restore();}
  // 鼻と 口
  c.strokeStyle='rgba(196,92,66,.75)';c.lineWidth=4;c.beginPath();c.moveTo(X-1,EY+52);c.lineTo(X+6,EY+58);c.stroke();
  const my=EY+90;const mc='#8c2f2a';c.strokeStyle=mc;c.fillStyle='#a5312f';c.lineWidth=5;const open=(mw,mh,t)=>{c.beginPath();c.moveTo(X-mw,my-4);c.quadraticCurveTo(X,my+3,X+mw,my-4);c.quadraticCurveTo(X+mw*.82,my+mh,X,my+mh);c.quadraticCurveTo(X-mw*.82,my+mh,X-mw,my-4);c.closePath();c.fillStyle='#8e2430';c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(X-mw,my-8,mw*2,t);c.fillStyle='#ff8d84';c.beginPath();c.ellipse(X,my+mh*1.02,mw*.62,mh*.46,0,0,7);c.fill();c.restore();c.stroke();};
  if(F.mouth==='none'&&ex!==1&&ex!==2){/* ひげの 中 */}
  else if(ex===1)open(38,38,11);else if(ex===2){c.beginPath();c.moveTo(X-26,my+8);for(let i=0;i<4;i++)c.quadraticCurveTo(X-26+i*13+6.5,my+(i%2?20:-6),X-26+i*13+13,my+8);c.stroke();}else if(ex===4){if(F.girl||F.mouth==='small'){c.beginPath();c.moveTo(X-17,my+4);c.quadraticCurveTo(X,my-3,X+17,my+4);c.stroke();}else{open(25,20,9);}}
  else if(ex===5){c.beginPath();c.moveTo(X-18,my+10);c.quadraticCurveTo(X,my-6,X+18,my+10);c.stroke();}
  else if(F.mouth==='cat'){c.beginPath();c.moveTo(X-24,my-3);c.quadraticCurveTo(X-12,my+13,X,my+1);c.quadraticCurveTo(X+12,my+13,X+24,my-3);c.stroke();}
  else if(F.mouth==='small'){c.beginPath();c.moveTo(X-13,my+1);c.quadraticCurveTo(X,my+9,X+13,my+1);c.stroke();}
  else{c.beginPath();c.moveTo(X-25,my-3);c.quadraticCurveTo(X+2,my+15,X+27,my-7);c.stroke();c.fillStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(X+8,my+7);c.lineTo(X+13,my+18);c.lineTo(X+18,my+3);c.closePath();c.fill();c.stroke();}
  c.restore();}
const FT={};
export function faceTex(id){if(FT[id])return FT[id];const F=FACES[id]||FACES.hayate;return FT[id]=[0,1,2,3,4,5].map(e=>{const t=canvasTex(512,512,(c)=>drawFace(c,F,e,512));t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;});}
