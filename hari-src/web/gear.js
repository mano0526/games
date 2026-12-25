// 藁屋の 道具と からくり：フォーク・はかり・送り帯・つり手。寸法はメートル
import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function gearMats(X){const S=(o)=>new T.MeshStandardMaterial({envMapIntensity:.75,metalness:0,...o}),tx=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=T.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c};
  const iron=S({map:X.metal_c,normalMap:X.metal_n,roughness:.52,metalness:.85,color:0xb9b2aa,envMapIntensity:1.3});
  return{wood:S({map:X.beam_c,normalMap:X.beam_n,roughness:.78,color:0x9a8266}),plank:S({map:X.plank_c,normalMap:X.plank_n,roughness:.8,color:0xa8937a}),shaft:S({map:X.beam_c,normalMap:X.beam_n,roughness:.46,color:0xf0c890}),iron,tine:S({roughness:.34,metalness:1,color:0x8d8f92,envMapIntensity:1.5}),belt:S({map:tx(X.sack_c,1,1),normalMap:X.sack_n,roughness:.95,color:0xc7b08a,side:T.DoubleSide}),rope:S({map:X.cloth_c,normalMap:X.cloth_n,roughness:.95,color:0xc6a878}),red:S({color:0x8f2216,roughness:.5}),brass:S({color:0xb08a45,roughness:.34,metalness:1,envMapIntensity:1.4})}}
// 木のはこ：木目が いちばん長い向きに走る。角は 少し落とす
export function bx(m,w,h,d,p,r){const e=Math.min(w,h,d)*.10,g=new T.BoxGeometry(w,h,d,1,1,1),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,L=[w,h,d],ax=L.indexOf(Math.max(...L)),o=Math.random()*3;
  for(let i=0;i<P.count;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)],n=[Math.abs(N.getX(i)),Math.abs(N.getY(i)),Math.abs(N.getZ(i))],k=n.indexOf(Math.max(...n)),oth=[0,1,2].filter(a=>a!==k),l=oth.includes(ax)?ax:oth[0],s=oth.find(a=>a!==l);U.setXY(i,q[s]/1.0+o+k*.31,q[l]/2.0+o*.7)}
  const b=new T.Mesh(g,m);if(p)b.position.set(...p);if(r)b.rotation.set(...r);b.castShadow=b.receiveShadow=true;return b}
const cyl=(m,r1,r2,l,p,r,n=16)=>{const g=new T.CylinderGeometry(r1,r2,l,n),U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*r1*7,U.getY(i)*l/1.6);const o=new T.Mesh(g,m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=o.receiveShadow=true;return o};
const tub=(m,pts,r,n=24,s=8)=>{const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,s),m);o.castShadow=o.receiveShadow=true;return o};
// 先がとがる 歯
const tine=(m,pts,r)=>{const o=tub(m,pts,r,22,8),P=o.geometry.attributes.position,c=new T.CatmullRomCurve3(pts.map(p=>V(...p)));for(let i=0;i<=22;i++){const t=i/22,k=t<.62?1:1-.86*(t-.62)/.38,q=c.getPointAt(t);for(let j=0;j<=8;j++){const n=i*9+j;P.setXYZ(n,q.x+(P.getX(n)-q.x)*k,q.y+(P.getY(n)-q.y)*k,q.z+(P.getZ(n)-q.z)*k)}}o.geometry.computeVertexNormals();return o};
// フォーク：原点＝歯の まん中あたり。柄は ＋y
export function fork(l,M){const g=new T.Group,wd=l===2,n=[0,0,3,3,4,6][l],w=[0,0,.26,.20,.26,.42][l],m=wd?M.shaft:M.tine;const sh=[];for(let i=0;i<9;i++)sh.push([.004*Math.sin(i*.9),.20+i*.17,.006*Math.sin(i*.6)]);g.add(tub(M.shaft,sh,.0165,40,14));
  for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,x=u*w/2;g.add(tine(m,[[0,.24,0],[x*.55,.175,.006],[x*.97,.10,.018],[x*1.02,-.03,.030],[x,-.19,.012]],wd?.0125:.0062))}
  if(!wd){g.add(cyl(M.iron,.0205,.0235,.15,[0,.275,0]));g.add(cyl(M.iron,.024,.024,.012,[0,.345,0]))}else g.add(cyl(M.rope,.024,.026,.07,[0,.235,0]));
  if(l>=5)g.add(cyl(M.brass,.0215,.0215,.05,[0,1.50,0]));return g}
function dialTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#e9dfc6';x.fillRect(0,0,512,512);const g=x.createRadialGradient(256,256,90,256,256,256);g.addColorStop(0,'rgba(120,84,40,0)');g.addColorStop(1,'rgba(92,60,26,.55)');x.fillStyle=g;x.fillRect(0,0,512,512);x.strokeStyle='#2a1d12';x.translate(256,256);for(let i=0;i<=60;i++){const a=(-.75+1.5*i/60)*Math.PI-Math.PI/2,b=i%10===0;x.lineWidth=b?7:3;x.beginPath();x.moveTo(Math.cos(a)*(b?178:200),Math.sin(a)*(b?178:200));x.lineTo(Math.cos(a)*222,Math.sin(a)*222);x.stroke();if(b){x.fillStyle='#2a1d12';x.font='700 40px "Shippori Mincho",serif';x.textAlign='center';x.textBaseline='middle';x.fillText('〇一二三四五六'[i/10],Math.cos(a)*142,Math.sin(a)*142)}}x.font='800 46px "Shippori Mincho",serif';x.fillText('藁',0,96);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// 台ばかり
export function scale(M){const g=new T.Group;for(const z of[-.22,0,.22])g.add(bx(M.plank,.80,.035,.205,[0,.215,z]));for(const s of[-1,1]){g.add(bx(M.wood,.05,.08,.62,[s*.36,.158,0]));g.add(bx(M.iron,.84,.018,.018,[0,.238,s*.325]));for(const z of[-1,1]){const w=cyl(M.iron,.055,.055,.03,[s*.36,.056,z*.25],[0,0,Math.PI/2],24);g.add(w)}}
  g.add(bx(M.wood,.70,.05,.05,[0,.10,-.27]));g.add(bx(M.wood,.70,.05,.05,[0,.10,.27]));
  for(const x of[-.13,.13])g.add(bx(M.wood,.07,1.10,.07,[x,.66,-.40]));g.add(bx(M.wood,.42,.07,.09,[0,.14,-.40]));g.add(bx(M.plank,.44,.44,.09,[0,1.33,-.40]));
  const rim=new T.Mesh(new T.TorusGeometry(.185,.014,12,56),M.brass);rim.position.set(0,1.33,-.352);rim.castShadow=true;g.add(rim);const f=new T.Mesh(new T.CircleGeometry(.183,48),new T.MeshStandardMaterial({map:dialTex(),roughness:.6,envMapIntensity:.8}));f.position.set(0,1.33,-.3535);f.receiveShadow=true;g.add(f);
  const h=new T.Group;h.position.set(0,1.33,-.345);const a=bx(M.red,.010,.155,.004,[0,.062,0]);h.add(a);h.add(cyl(M.brass,.014,.014,.012,[0,0,0],[Math.PI/2,0,0]));h.rotation.z=.75*Math.PI;g.add(h);g.hand=h;
  // 銭ばこ
  const b=new T.Group;b.position.set(.56,0,-.36);for(const[x,z,w,d]of[[0,.13,.34,.02],[0,-.13,.34,.02],[.16,0,.02,.24],[-.16,0,.02,.24]])b.add(bx(M.plank,w,.26,d,[x,.55,z]));b.add(bx(M.plank,.34,.02,.28,[0,.43,0]));for(const x of[-.14,.14])for(const z of[-.1,.1])b.add(bx(M.wood,.035,.43,.035,[x,.215,z]));g.add(b);
  const cg=new T.CylinderGeometry(.0165,.0165,.004,18),ci=new T.InstancedMesh(cg,M.brass,90),m=new T.Matrix4;for(let i=0;i<90;i++){m.makeRotationFromEuler(new T.Euler((Math.random()-.5)*.8,0,(Math.random()-.5)*.8));m.setPosition(.56+(Math.random()-.5)*.26,.455+Math.floor(i/15)*.013+Math.random()*.006,-.36+(Math.random()-.5)*.20);ci.setMatrixAt(i,m)}ci.castShadow=ci.receiveShadow=true;ci.frustumCulled=false;ci.count=4;g.add(ci);g.coins=ci;return g}
// 送り帯：z0（山がわ）から z1（戸口の外）へ
export function belt(M,x,z0,z1){const g=new T.Group,L=z1-z0,y0=.42,y1=.86,an=Math.atan2(y1-y0,L),l=Math.hypot(L,y1-y0),W=.52;const in_=new T.Group;in_.position.set(x,(y0+y1)/2,(z0+z1)/2);in_.rotation.x=-an;g.add(in_);
  for(const s of[-1,1])in_.add(bx(M.wood,.045,.15,l,[s*(W/2+.035),0,0]));for(const z of[-1,1]){in_.add(cyl(M.wood,.062,.062,W+.02,[0,0,z*(l/2-.08)],[0,0,Math.PI/2],20));in_.add(cyl(M.iron,.014,.014,W+.22,[0,0,z*(l/2-.08)],[0,0,Math.PI/2]))}
  for(let i=1;i<l/.55;i++)in_.add(cyl(M.wood,.026,.026,W+.02,[0,.030,-l/2+i*.55],[0,0,Math.PI/2],12));
  const bg=new T.PlaneGeometry(W-.02,l-.16,1,40);bg.rotateX(-Math.PI/2);const mt=M.belt;mt.map.repeat.set(1,l/.6);if(mt.normalMap===undefined)0;const t=new T.Mesh(bg,mt);t.position.y=.064;t.castShadow=t.receiveShadow=true;in_.add(t);const u=t.clone();u.position.y=-.062;in_.add(u);
  for(let i=0;i<l/.42;i++){const c=bx(M.wood,W-.05,.018,.028,[0,.073,0]);c.off=i*.42;(g.cl=g.cl||[]).push(c);in_.add(c)}
  for(let i=0;i<5;i++){const z=z0+.25+i*(L-.5)/4,y=y0+(y1-y0)*(z-z0)/L-.06;for(const s of[-1,1])g.add(bx(M.wood,.06,y,.06,[x+s*(W/2+.035),y/2,z]));g.add(bx(M.wood,W+.06,.05,.035,[x,y*.45,z]))}
  // はずみ車と うけ口
  const w=new T.Group;w.position.set(x+W/2+.11,y0+.02,z0+.12);const r=new T.Mesh(new T.TorusGeometry(.21,.016,10,44),M.iron);r.rotation.y=Math.PI/2;r.castShadow=true;w.add(r);for(let i=0;i<3;i++)w.add(bx(M.iron,.012,.40,.022,[0,0,0],[i*Math.PI/3,0,0]));w.add(cyl(M.wood,.014,.014,.11,[.055,.17,0],[0,0,Math.PI/2]));g.add(w);g.wheel=w;
  for(const s of[-1,1]){const b=bx(M.plank,.022,.36,.62,[x+s*(W/2+.12),y0+.24,z0+.20],[0,0,-s*.42]);g.add(b)}g.add(bx(M.plank,W+.36,.34,.022,[x,y0+.23,z0-.10],[-.42,0,0]));
  g.run=(p)=>{mt.map.offset.y=(p/.6)%1;for(const c of g.cl)c.position.z=-l/2+.08+((c.off+p)%(l-.16));w.rotation.x=p/.12};g.at=(q,o)=>{o.set(x,y0+(y1-y0)*q+.09,z0+.1+(L-.1)*q)};g.L=l;g.run(0);return g}
// つり手：原点＝歯の先の少し上。綱2本で 梁から下がる
export function claw(M){const g=new T.Group;g.add(cyl(M.wood,.085,.075,.15,[0,.42,0],null,20));for(const y of[.36,.48])g.add(cyl(M.iron,.090,.090,.022,[0,y,0],null,24));const e=new T.Mesh(new T.TorusGeometry(.035,.010,8,20),M.iron);e.position.y=.535;e.castShadow=true;g.add(e);g.ar=[];
  for(let i=0;i<5;i++){const p=new T.Group,q=new T.Group;p.rotation.y=i*Math.PI*.4;q.position.set(.07,.40,0);q.add(tine(M.tine,[[0,0,0],[.10,.02,0],[.20,-.08,0],[.215,-.24,0],[.13,-.40,0],[.03,-.45,0]],.0115));q.add(cyl(M.brass,.013,.013,.05,[0,0,0],[Math.PI/2,0,0]));p.add(q);g.add(p);g.ar.push(q)}
  g.open=k=>{for(const q of g.ar)q.rotation.z=k*.75};g.open(1);return g}
export const ropeMesh=M=>{const g=new T.CylinderGeometry(.008,.008,1,7);g.translate(0,.5,0);const o=new T.Mesh(g,M.rope);o.castShadow=true;o.frustumCulled=false;return o};
export const pulley=M=>{const g=new T.Group;g.add(cyl(M.wood,.075,.075,.04,null,[0,0,Math.PI/2],24));g.add(cyl(M.iron,.012,.012,.10,null,[0,0,Math.PI/2]));g.add(bx(M.iron,.10,.16,.02,[0,.07,0]));return g};
