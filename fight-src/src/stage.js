/* 舞台：夕方の神社の境内。影と光の差で 手前のキャラが浮くように、奥は 色をうすく・暗くする */
import*as T from'three';
export function makeStage(sc){sc.background=new T.Color(0xe9a36b);sc.fog=new T.Fog(0xd98f6a,16,52);
  const cv=(w,h,f,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}t.anisotropy=8;return t};
  let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const sky=new T.Mesh(new T.PlaneGeometry(150,50),new T.MeshBasicMaterial({fog:false,map:cv(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3d4a7c');g.addColorStop(.42,'#b8727f');g.addColorStop(.68,'#f0a868');g.addColorStop(1,'#ffd79a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff0c4';c.beginPath();c.arc(w*.565,h*.66,24,0,7);c.fill();
    for(let i=0;i<16;i++){c.fillStyle=`rgba(255,205,170,${.1+R()*.2})`;const x=R()*w,y=60+R()*220;for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+k*26-50,y+R()*8,34+R()*30,5+R()*5,0,0,7);c.fill()}}
    for(const[y,col,a]of[[.75,'#8f6076',40],[.82,'#6d4a63',28]]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=16)c.lineTo(x,h*y-Math.abs(Math.sin(x*.006+y*9))*a-Math.sin(x*.021)*8);c.lineTo(w,h);c.fill()}})}));sky.position.set(0,14,-46);sc.add(sky);
  const stone=cv(512,512,(c,w,h)=>{c.fillStyle='#6f6560';c.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=-1;x<4;x++){const l=52+R()*10;c.fillStyle=`hsl(${22+R()*14} ${9+R()*5}% ${l}%)`;const X=x*128+(y%2)*64;c.fillRect(X+3,y*128+3,122,122);for(let i=0;i<34;i++){c.fillStyle=`rgba(${R()<.5?'255,240,220':'40,25,25'},.07)`;c.fillRect(X+6+R()*110,y*128+6+R()*110,3+R()*9,2+R()*5)}}},10,5.4);
  const fl=new T.Mesh(new T.PlaneGeometry(26,14),new T.MeshLambertMaterial({map:stone}));fl.rotation.x=-Math.PI/2;fl.position.z=2.5;fl.receiveShadow=true;sc.add(fl);
  const gr=new T.Mesh(new T.PlaneGeometry(140,60),new T.MeshLambertMaterial({color:0x8a7358}));gr.rotation.x=-Math.PI/2;gr.position.set(0,-.03,-20);gr.receiveShadow=true;sc.add(gr);
  const L=c=>new T.MeshLambertMaterial({color:c}),box=(w,h,d,m,x,y,z,ry=0,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.castShadow=z>-9;o.receiveShadow=true;sc.add(o);return o};
  const red=L(0xb83f2e),dk=L(0x3b2c33),wood=L(0x7a4f38),st=L(0x9a8d84),wall=L(0xe8d6b8),roof=L(0x4a4456);
  // 鳥居
  for(const x of[-2.3,2.3]){const p=new T.Mesh(new T.CylinderGeometry(.2,.25,5,14),red);p.position.set(x,2.5,-8);p.castShadow=true;sc.add(p);box(.62,.4,.62,dk,x,.2,-8)}box(6.6,.36,.44,red,0,4.98,-8);box(7.4,.2,.56,dk,0,5.24,-8);box(5.4,.28,.3,red,0,4.1,-8);box(.5,.62,.14,dk,0,4.55,-7.86);
  // 社殿
  box(9.5,.6,6,st,0,.3,-18);box(8,3.3,4.4,wall,0,2.2,-18);for(let i=-4;i<=4;i+=2)box(.28,3.4,.28,wood,i,2.2,-15.7);box(3,2.4,.1,dk,0,1.8,-15.75);
  for(const g of[1,-1]){const r=box(11,.24,4.3,roof,0,4.9,-18+g*1.75);r.rotation.set(g*.55,0,0)}box(11.2,.4,.5,dk,0,6.05,-18);
  // 石灯ろう（あかりは ゆれる）
  const lamps=[];for(const[x,z]of[[-5.6,-4.7],[5.6,-4.7],[-4.2,-10.5],[4.2,-10.5]]){box(.7,.2,.7,st,x,.1,z);box(.24,1,.24,st,x,.7,z);box(.62,.12,.62,st,x,1.24,z);const l=box(.42,.4,.42,new T.MeshBasicMaterial({color:0xffcf73}),x,1.5,z);l.castShadow=false;lamps.push(l);const r=new T.Mesh(new T.ConeGeometry(.56,.34,4),st);r.position.set(x,1.88,z);r.rotation.y=.785;r.castShadow=true;sc.add(r)}
  // 木
  const leaf=[L(0xc9572e),L(0xa8432c),L(0xd98436),L(0x6f5a35)],tk=L(0x50382f);
  for(const[x,z,k]of[[-8.4,-6.5,1.25],[8.6,-7,1.3],[-11,-12,1.6],[11.5,-12.5,1.7],[-7.4,-15,1.5],[7.8,-16,1.4],[-15,-9,1.6],[15.5,-9,1.5],[-13,-19,2],[13.5,-20,2]]){const t=new T.Mesh(new T.CylinderGeometry(.13*k,.25*k,2.8*k,8),tk);t.position.set(x,1.4*k,z);t.castShadow=true;sc.add(t);for(let i=0;i<7;i++){const a=i*2.4,b=new T.Mesh(new T.IcosahedronGeometry((.75+R()*.4)*k,1),leaf[(i+Math.abs(x|0))%4]);b.position.set(x+Math.cos(a)*.95*k*(i?1:0),(2.9+R()*1.1)*k,z+Math.sin(a)*.8*k*(i?1:0));b.castShadow=z>-9;sc.add(b)}}
  // 柵
  for(let x=-13;x<=13;x+=1.3){if(Math.abs(x)<3)continue;box(.16,.95,.16,red,x,.47,-5.6);}for(const g of[-1,1])for(const y of[.45,.82])box(10.2,.09,.08,red,g*8.1,y,-5.6);
  // 落ち葉
  const n=46,lg=new T.PlaneGeometry(.1,.07),lv=new T.InstancedMesh(lg,new T.MeshBasicMaterial({color:0xd8622f,side:T.DoubleSide}),n),P=[...Array(n)].map(()=>[R()*22-11,R()*5,R()*-7+1,R()*6,.5+R()*.6]),o=new T.Object3D();lv.frustumCulled=false;sc.add(lv);
  sc.add(new T.HemisphereLight(0xffe2c4,0x6b5a72,1.7));const key=new T.DirectionalLight(0xfff0d8,2.6);key.position.set(-3.5,7,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-8,right:8,top:7,bottom:-4,near:.5,far:30});key.shadow.bias=-.0006;key.shadow.normalBias=.02;sc.add(key);
  const rim=new T.DirectionalLight(0xff9a56,1.8);rim.position.set(4,3.5,-7);sc.add(rim);
  // 超必殺のとき 背景だけを暗くする（キャラは そのまま）
  const ms=new Set();sc.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>ms.add(m))});const base=[...ms].map(m=>[m,m.color.clone()]);let dk0=0;
  return{dark(k){if(Math.abs(k-dk0)<.004)return;dk0=k;for(const[m,c]of base)m.color.copy(c).multiplyScalar(1-k*.72);sc.fog.color.set(0xd98f6a).multiplyScalar(1-k*.72)},tick(t,dt){P.forEach((p,i)=>{p[1]-=dt*p[4]*.6;p[0]+=dt*(.4+Math.sin(t+i)*.3);if(p[1]<.02){p[1]=4.5+Math.random();p[0]=Math.random()*24-13}o.position.set(p[0],p[1],p[2]);o.rotation.set(t*p[4]*2+i,t+i,p[3]);o.updateMatrix();lv.setMatrixAt(i,o.matrix)});lv.instanceMatrix.needsUpdate=true;if(!dk0)lamps.forEach((l,i)=>l.material.color.setHSL(.11,1,.68+Math.sin(t*7+i*2)*.04))}}}
