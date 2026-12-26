// 巣とたまご：朝の小山の さいしょの出会い。軽いクリックで そっと取る／長おしで 掘ると 割れる。巣の下に 針が ある
import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R1=.030,HT=.041;
function shellTex(){const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');let s=11;const R=()=>(s=s*16807%2147483647)/2147483647;x.fillStyle='#c98f63';x.fillRect(0,0,256,256);const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(225,178,136,.55)');g.addColorStop(.5,'rgba(190,125,82,.10)');g.addColorStop(1,'rgba(150,88,54,.45)');x.fillStyle=g;x.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){const r=.4+R()*R()*2.6;x.fillStyle=R()<.72?`rgba(104,54,30,${.10+R()*.28})`:`rgba(246,214,184,${.12+R()*.22})`;x.beginPath();x.ellipse(R()*256,R()*256,r,r*(.7+R()*.6),R()*3,0,6.3);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t}
const prof=u=>{const a=u*Math.PI,y=-Math.cos(a);return[R1*Math.sin(a)*(1-.14*y),y*HT]};
function shell(u0,u1,jag){const n=26,m=30,P=[],U=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const k=i%m,z=jag*(((k*7919)%13)/13-.5+(k%2?.35:-.35)),u=u0+(u1-u0)*j/n+(u1<1&&j===n?z:0)+(u0>0&&j===0?z:0),[r,y]=prof(Math.min(1,Math.max(0,u))),a=i/m*6.2832;P.push(r*Math.cos(a),y,r*Math.sin(a));U.push(i/m,u)}
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*(m+1)+i,b=a+m+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
export function makeTama(X){const{G,scene,hay,hu,cam,snd,strawM}=X,M=new T.MeshStandardMaterial({map:shellTex(),roughness:.62,envMapIntensity:.8}),MI=new T.MeshStandardMaterial({map:M.map,color:0xf3e6d6,roughness:.7,side:T.DoubleSide,envMapIntensity:.8}),YM=new T.MeshStandardMaterial({color:0xf09a10,roughness:.08,envMapIntensity:1.3}),WM=new T.MeshStandardMaterial({color:0xfff6e2,roughness:.05,transparent:true,opacity:.34,depthWrite:false,envMapIntensity:1.6});
  const root=new T.Group;root.visible=false;scene.add(root);const eg=shell(0,1,0),lo=shell(0,.55,.05),hi=shell(.55,1,.05),dome=new T.SphereGeometry(1,24,14),L=[];
  // 巣：藁の束を 輪に ねかせる
  const NM=strawM.clone();NM.onBeforeCompile=strawM.onBeforeCompile;NM.customProgramCacheKey=strawM.customProgramCacheKey;NM.color.copy(strawM.color).multiply(new T.Color(.46,.36,.26));const nest=[];for(let i=0;i<16;i++){const m=new T.Mesh(hay.geos[1],NM);m.castShadow=m.receiveShadow=true;root.add(m);nest.push(m)}
  for(let i=0;i<3;i++){const g=new T.Group,o=new T.Mesh(eg,M),b=new T.Group,a=new T.Mesh(lo,MI),c=new T.Mesh(hi,MI),y=new T.Mesh(dome,YM),w=new T.Mesh(dome,WM);y.scale.set(.021,.011,.021);w.scale.set(.052,.006,.044);w.position.y=.002;y.position.y=.006;a.position.set(-.034,.018,.012);a.rotation.set(.5,0,1.1);c.position.set(.036,.016,-.018);c.rotation.set(2.3,.4,-.7);b.add(a,c,y,w);for(const q of[o,a,c,y])q.castShadow=q.receiveShadow=true;g.add(o,b);root.add(g);const t=i*2.094+.5;L.push({g,o,b,dx:Math.cos(t)*.038,dz:Math.sin(t)*.038,r:[1.35+.2*i,t*1.7,.25-i*.2],t:0,fly:null,sk:0})}
  const S={L,near:null,on:false,q:null,root};let D=null;
  S.begin=(d)=>{D=d;S.on=!!d;S.near=null;root.visible=S.on;if(!d)return;L.forEach((e,i)=>{e.s=d.s[i];e.fly=null;e.t=e.sk=0;e.g.visible=e.s===0;e.o.visible=e.s!==2;e.b.visible=e.s===2;e.g.scale.setScalar(1)});S.mark=null;S.live()||(S.on=root.visible=false);if(S.on)clr(true)};
  S.live=()=>D&&D.s.some(s=>s===0);
  const clr=f=>{hay.clear=(hay.clear||[]).filter(c=>c.it!==S);if(f){const l=Math.hypot(hu.pos.x-D.x,hu.pos.z-D.z)||1;hay.clear.push({x:D.x,z:D.z,it:S,dx:(hu.pos.x-D.x)/l,dz:(hu.pos.z-D.z)/l})}hay.touch(hay.region(D.x,D.z,.6))};
  S.stop=()=>{S.on=false;S.near=null;D=null;root.visible=false};
  const done=()=>{if(S.live())return;clr(false);X.done(D,D.s.every(s=>s===1))};
  S.take=()=>{const e=S.near;if(!e)return false;const i=L.indexOf(e);e.s=D.s[i]=1;e.fly={t:0,from:e.g.position.clone()};S.near=null;X.got(e,D.s.filter(s=>s===1).length);done();return true};
  // 大きく掘った：届いた たまごは 割れる
  S.hit=(x,z,r)=>{if(!S.on)return 0;let n=0;L.forEach((e,i)=>{if(e.s!==0||Math.hypot(e.g.position.x-x,e.g.position.z-z)>r*.95)return;e.s=D.s[i]=2;e.o.visible=false;e.b.visible=true;e.g.rotation.set(0,i*2,0);e.t=0;n++});if(n){X.broke(n);done()}return n};
  const c=V(),d=V();
  S.tick=dt=>{if(!S.on)return;S.near=null;let bd=1e9,any=false;const H=(x,z)=>hay.H(x,z,hay.h),h0=H(D.x,D.z),gx=(H(D.x+.08,D.z)-H(D.x-.08,D.z))/.16,gz=(H(D.x,D.z+.08)-H(D.x,D.z-.08))/.16,liv=S.live();
    nest.forEach((m,i)=>{const a=i/8*6.283+(i>7?.4:0),q=i>7?.155:.118,x=D.x+Math.cos(a)*q,z=D.z+Math.sin(a)*q;m.visible=liv;m.position.set(x,H(x,z)+.012,z);m.rotation.set(0,-a+Math.PI/2+.35*Math.sin(i*5),0);m.scale.set(.5,.6,.5)});
    for(const e of L){if(e.fly){any=true;const u=e.fly.t+=dt,k=Math.min(1,u/.5),q=1-Math.pow(1-k,2.4);c.copy(cam.position).addScaledVector(G.dir,.42);c.y-=.13;e.g.position.lerpVectors(e.fly.from,c,q);e.g.position.y+=Math.sin(k*3.14)*.08;e.g.rotation.y+=dt*3;if(u>.75){e.fly=null;e.g.visible=false}continue}
      if(e.s===1)continue;const x=D.x+e.dx*(e.s===2?1.6:1),z=D.z+e.dz*(e.s===2?1.6:1),y=H(x,z);if(e.s===2){any=true;e.t+=dt;if(e.t>7)e.sk+=dt*.02;e.g.visible=e.sk<.07;e.g.position.set(x,y+.012-e.sk,z);if(e.sk>=.07)any=any&&false;continue}
      any=true;const p=e.py==null?y:e.py+(y-e.py)*Math.min(1,dt*14);e.py=p;e.g.position.set(x,Math.max(.02,p+.022),z);e.g.rotation.set(e.r[0]+gz*.5,e.r[1],e.r[2]-gx*.5);
      d.subVectors(e.g.position,cam.position);const l=d.length();if(l<2.4&&!G.win){const a=d.dot(G.dir),off=Math.sqrt(Math.max(0,l*l-a*a));if(a>0&&off<.115&&off<bd&&(G.hit<0||G.hit>l-.2)){bd=off;S.near=e}}}
    if(!any&&!liv){S.on=false;root.visible=false}};
  return S}
