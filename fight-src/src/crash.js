/* 画面の はしの 積み荷：路地＝木箱、神社＝酒だる（こもだる）。壁に たたきつけられると ゆれ、壁ぎわの とどめで こわれて とび散る。
   見た目だけ（勝ち負けの計算には 入れない）。ラウンドの はじめに 元どおり */
import*as T from'three';
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t},R=Math.random;
const grain=(x,X,Y,W,H,b)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle=b;x.fillRect(X,Y,W,H);for(let i=0;i<70;i++){x.strokeStyle=`rgba(${R()<.6?'40,22,8':'225,190,140'},${.05+R()*.13})`;x.lineWidth=.6+R()*2;const y=Y+R()*H;x.beginPath();x.moveTo(X,y);x.bezierCurveTo(X+W*.3,y+R()*8-4,X+W*.6,y+R()*8-4,X+W,y+R()*6-3);x.stroke()}
  for(let i=0;i<5;i++){x.fillStyle=`rgba(20,12,6,${.05+R()*.12})`;x.beginPath();x.ellipse(X+R()*W,Y+R()*H,20+R()*60,6+R()*14,0,0,7);x.fill()}x.restore();x.fillStyle='rgba(12,7,3,.75)';x.fillRect(X,Y+H-3,W,3);x.fillStyle='rgba(255,225,180,.16)';x.fillRect(X,Y,W,2)};
const crateT=()=>cvs(256,256,(x,w,h)=>{x.fillStyle='#120b06';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)grain(x,0,i*64+3,w,57,['#7d5a34','#8a6439','#6f4e2c','#80592f'][i]);for(const X of[4,216])grain(x,X,0,36,h,'#94703f');x.fillStyle='#1a1410';for(const X of[22,234])for(let i=0;i<4;i++)for(const d of[18,44]){x.beginPath();x.arc(X,i*64+d,2.6,0,7);x.fill()}});
const plankT=()=>cvs(256,64,(x,w,h)=>grain(x,0,0,w,h,'#94693a'));
const taruT=()=>cvs(512,256,(x,w,h)=>{x.fillStyle='#d9cba4';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${R()<.5?'120,95,50':'250,240,205'},${.10+R()*.2})`;x.fillRect(R()*w,R()*h,1.2,8+R()*26)}
  x.strokeStyle='#8d6f3a';for(const y of[26,38,218,230]){x.lineWidth=6;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();x.strokeStyle='rgba(60,40,15,.5)';x.lineWidth=2;for(let i=0;i<w;i+=9){x.beginPath();x.moveTo(i,y+3);x.lineTo(i+5,y-3);x.stroke()}x.strokeStyle='#8d6f3a'}
  for(const X of[128,384]){x.fillStyle='#a81f18';x.beginPath();x.arc(X,128,56,0,7);x.fill();x.strokeStyle='#d8c79a';x.lineWidth=5;x.beginPath();x.arc(X,128,46,0,7);x.stroke();x.fillStyle='#f2e8cc';for(let k=0;k<3;k++){const a=k*2.094-1.57;x.save();x.translate(X+Math.cos(a)*19,128+Math.sin(a)*19);x.rotate(a+1.57);x.beginPath();x.moveTo(0,-17);x.quadraticCurveTo(17,2,0,17);x.quadraticCurveTo(-17,2,0,-17);x.fill();x.restore()}}});   // 紋は 三つ葉（字は 使わない）
const lidT=()=>cvs(128,128,(x,w,h)=>{for(let i=0;i<5;i++)grain(x,0,i*26,w,26,'#c9a873');x.strokeStyle='#7a5a2c';x.lineWidth=8;x.beginPath();x.arc(64,64,58,0,7);x.stroke()});
const NP=11;
export class Crash{
 constructor(sc){const g=this.g=new T.Group();sc.add(g);const M=(map,o={})=>new T.MeshStandardMaterial({map,roughness:.86,...o});this.set=[];
  const cr=M(crateT()),ta=M(taruT(),{roughness:.95}),li=M(lidT()),bx=new T.BoxGeometry(.56,.50,.56),cy=new T.CylinderGeometry(.27,.25,.50,28,1),pl=M(plankT());
  const sh=cvs(64,64,(x)=>{const q=x.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'rgba(0,0,0,.8)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}),sm=new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false});
  for(const k of[0,1]){const S={g:new T.Group(),side:[[],[]],sh:[]};g.add(S.g);for(const s of[-1,1]){const L=k?[[5.42,0,-.32],[6.00,0,-.10],[5.40,0,-.92],[5.98,0,-.72],[5.72,1,-.20],[5.70,1,-.80],[5.72,2,-.48]]:[[5.46,0,-.35],[6.08,0,-.15],[5.50,0,-1.0],[6.10,0,-.85],[5.74,1,-.30],[5.80,1,-.92]];
     for(const[x,l,z]of L){const m=k?new T.Mesh(cy,[ta,li,li]):new T.Mesh(bx,cr);m.castShadow=m.receiveShadow=true;const h={m,x:x*s,y:l*(k?.50:.505)+.25,z,r:(R()-.5)*(k?6:.35),l};S.g.add(m);S.side[(s+1)/2].push(h)}
     const q=new T.Mesh(new T.PlaneGeometry(2.1,2.0),sm);q.rotation.x=-Math.PI/2;q.position.set(5.76*s,.008,-.5);S.g.add(q);S.sh.push(q)}this.set.push(S)}
  this.n=7*NP;this.im=new T.InstancedMesh(new T.BoxGeometry(.52,.085,.022),pl,this.n);this.im.castShadow=true;this.im.frustumCulled=false;this.im.count=0;g.add(this.im);this.col=[[0xc89a66,0xa87a48,0xe0b684],[0xf0e2bc,0xd8c390,0xb98a55]];this.P=[];this.D=new T.Object3D();this.sw=[0,0];this.br=[0,0];this.k=0;this.reset()}
 look(shrine){this.k=shrine?1:0;this.set.forEach((s,i)=>s.g.visible=i===this.k)}
 reset(){this.br=[0,0];this.sw=[0,0];this.P.length=0;this.im.count=0;for(const S of this.set){S.side.forEach(a=>a.forEach(h=>{h.m.visible=true;h.m.position.set(h.x,h.y,h.z);h.m.rotation.set(0,h.r,0)}));S.sh.forEach(q=>q.visible=true)}}
 shake(x){this.sw[x>0?1:0]=1}
 /* こわす：dir＝とんで来た向き。返り値 true＝いま こわれた */
 smash(x,dir,pow=1){const i=x>0?1:0;if(this.br[i])return false;this.br[i]=1;const S=this.set[this.k],C=this.col[this.k];S.sh[i].visible=false;for(const h of S.side[i]){h.m.visible=false;for(let j=0;j<NP&&this.P.length<this.n;j++){const a=R()*6.283,f=(1.3-h.l*.18)*pow;this.P.push({x:h.x+(R()-.5)*.5,y:h.y+(R()-.5)*.45,z:h.z+(R()-.5)*.5,vx:dir*(R()*3.4-1.9)*f+Math.cos(a)*1.1,vy:(1.6+R()*4.6)*f,vz:(R()-.22)*2.8,a:R()*6,b:R()*6,c:R()*6,wa:(R()-.5)*22,wb:(R()-.5)*22,wc:(R()-.5)*22,s:.55+R()*.6,w:.7+R()*.9})}}
  this.P.forEach((p,j)=>this.im.setColorAt(j,new T.Color(C[j%3])));this.im.instanceColor.needsUpdate=true;this.im.count=this.P.length;this.live=1;this.put();return true}
 put(){const D=this.D;this.P.forEach((p,j)=>{D.position.set(p.x,p.y,p.z);D.rotation.set(p.a,p.b,p.c);D.scale.set(p.s,p.w,1);D.updateMatrix();this.im.setMatrixAt(j,D.matrix)});this.im.instanceMatrix.needsUpdate=true}
 tick(dt){for(let i=0;i<2;i++)if(this.sw[i]>0){this.sw[i]=Math.max(0,this.sw[i]-dt*2.6);const w=this.sw[i]**2;for(const h of this.set[this.k].side[i])h.m.rotation.z=Math.sin(this.sw[i]*34+h.x)*.10*w*(1+h.l)}
  if(!this.live)return;let mv=0;for(const p of this.P){if(p.d)continue;mv=1;p.vy-=11.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.wa*dt;p.b+=p.wb*dt;p.c+=p.wc*dt;if(p.y<.03&&p.vy<0){p.y=.03;p.vy*=-.32;p.vx*=.55;p.vz*=.55;p.wa*=.3;p.wb*=.5;p.wc*=.3;if(Math.abs(p.vy)<.5){p.d=1;p.y=.014+R()*.02;p.a=Math.PI/2+(R()-.5)*.14;p.c=(R()-.5)*.1;p.b=0;p.a+=0;p.c=R()*6.283}}}this.put();if(!mv)this.live=0}
}
