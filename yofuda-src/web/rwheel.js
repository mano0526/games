// ルーレットの 盤と 布の 目。長さは m。まん中が 原点、上が y。決まりは 知らない
import {T} from './gfx.js';import {TY} from './table.js';import {WH,RED,SPOT} from './roul.js';import {rng} from './rng.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),W37=Math.PI*2/37;
// 回る物の 材質：色の a を 0 に＝前の コマと まぜない（まぜると 数字が 流れて 読めない）
export const DY=m=>{const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{o?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=0.;')};m.customProgramCacheKey=()=>'dyn';return m};
export const RO=.300,WZ=-.165,BR=.0078; // 盤の 半径・場所・玉の 半径
const RN0=.166,RN1=.199,RP=.127; // 数字の 輪・目の くぼみの 内がわ
// 高さ：外の 溝 → すべり台 → 数字の 輪 → 目
const HP=[[.127,.0125],[.130,.0070],[.163,.0070],[.166,.0135],[.199,.0195],[.203,.0215],[.262,.0420],[.272,.0475],[.279,.0560],[.300,.074]];
export const hgt=r=>{if(r<=HP[0][0])return HP[0][1];for(let i=1;i<HP.length;i++)if(r<=HP[i][0]){const [a,b]=HP[i-1],[c,d]=HP[i];return mix(b,d,(r-a)/(c-a))}return HP.at(-1)[1]};
const lathe=(p,n=128)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);
// 上から見た 絵を そのまま 貼る（木目が 放射状に のびない）
const flat=(g,s)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)*s,.5-p.getZ(i)*s);return g};
function ring(G){const N=2048,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),R=.205,k=N/2/R;x.translate(N/2,N/2);x.fillStyle='#17100c';x.fillRect(-N,-N,N*2,N*2);const im=G.tx.felt_d?.image;
 WH.forEach((n,i)=>{const a=i*W37,C=n===0?['#1c6b45','#124a30']:RED.has(n)?['#a3202a','#6f121b']:['#1b181b','#0d0c0e'];x.save();x.rotate(a);const seg=(r0,r1,f)=>{x.beginPath();x.arc(0,0,r1*k,-Math.PI/2-W37/2,-Math.PI/2+W37/2);x.arc(0,0,r0*k,-Math.PI/2+W37/2,-Math.PI/2-W37/2,true);x.closePath();x.fillStyle=f;x.fill()};let g=x.createRadialGradient(0,0,RN0*k,0,0,RN1*k);g.addColorStop(0,C[1]);g.addColorStop(.35,C[0]);g.addColorStop(1,C[0]);seg(RN0,RN1,g);g=x.createRadialGradient(0,0,RP*k,0,0,RN0*k);g.addColorStop(0,'#000');g.addColorStop(.25,C[1]);g.addColorStop(.8,C[1]);g.addColorStop(1,'#050404');seg(RP,RN0,g);
  x.fillStyle='#f3e7c8';x.font='800 158px "Shippori",serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(0,-(RN0+RN1)/2*k);x.scale(n>9?.78:.95,1);x.fillText(n,0,8);x.restore();x.restore()});
 for(let i=0;i<37;i++){x.save();x.rotate((i+.5)*W37);x.fillStyle='#caa052';x.fillRect(-2.6,-RN1*k,5.2,(RN1-RN0)*k);x.restore()}for(const [r,w]of[[RN0,7],[RN1,9]]){x.strokeStyle='#caa052';x.lineWidth=w;x.beginPath();x.arc(0,0,r*k,0,7);x.stroke()}
 for(let i=0;i<5000;i++){x.fillStyle=Math.random()<.5?'rgba(0,0,0,.06)':'rgba(255,240,210,.035)';const a=Math.random()*6.28,r=(RP+Math.random()*(RN1-RP))*k;x.fillRect(Math.cos(a)*r,Math.sin(a)*r,1+Math.random()*9,1.4)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return [t,1/(2*R)]}
export class Wheel{
 constructor(G,au){this.au=au;const g=this.o=new T.Group();g.position.set(0,TY,WZ);const add=(q,m,p=g,s=1)=>{const o=new T.Mesh(q,m);o.castShadow=!!s;o.receiveShadow=true;p.add(o);return o};
  const wd=(o={})=>{const m=G.std('wal',{roughness:.36,clearcoat:.85,clearcoatRoughness:.10,...o});return m},br=new T.MeshPhysicalMaterial({color:0xd0a052,metalness:1,roughness:.22,envMapIntensity:1.15}),st=new T.MeshPhysicalMaterial({color:0xd8d2c4,metalness:1,roughness:.18});
  // 外の うつわ：外がわ・ふち・溝・すべり台
  const side=lathe([[.270,.0004],[.289,.002],[.296,.010],[.293,.020],[.297,.030],[.3015,.046],[.3015,.062],[.298,.0705],[.292,.0745],[.286,.0735],[.2815,.0685]]);{const u=side.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*5,u.getY(i)*.5)}add(side,wd({color:new T.Color(.150,.090,.062)}));
  add(lathe([[.2822,.0690],[.2812,.0705],[.2796,.0698],[.2790,.0670]]),br);
  // 玉の 走る 溝と すべり台：こい 木に 塗り。色は 中心へ 向けて わずかに 沈む
  add(flat(lathe([[.2795,.0680],[.2790,.0580],[.2760,.0510],[.2710,.0472],[.2640,.0440],[.2620,.0420],[.2400,.0338],[.2200,.0268],[.2030,.0212],[.2015,.0190]]),2.6),wd({color:new T.Color(.125,.072,.050),roughness:.28}));
  add(lathe([[.2648,.0452],[.2634,.0457],[.2620,.0432]]),br,g,0);add(lathe([[.2042,.0226],[.2026,.0232],[.2012,.0214]]),br,g,0);
  // ひし形の 金具 8つ（たて・よこ こうご）
  {const q=new T.OctahedronGeometry(1,0);for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,m=add(q,br);const L=i&1;m.scale.set(L?.0050:.0115,.0048,L?.0115:.0050);m.position.set(Math.sin(a)*.233,.0325,Math.cos(a)*.233);m.rotation.order='YXZ';m.rotation.set(-.33,a,0)}}
  // 回る方
  const r=this.r=new T.Group();g.add(r);const b2=DY(br.clone()),[tx,s]=ring(G),pl=DY(new T.MeshPhysicalMaterial({map:tx,color:0xb8b8b8,roughness:.34,clearcoat:.9,clearcoatRoughness:.08,envMapIntensity:.9}));
  add(flat(lathe([[.2005,.0196],[.1990,.0195],[.1665,.0137],[.1655,.0125],[.1630,.0070],[.1300,.0070],[.1270,.0115],[.1266,.0125]],148),s),pl,r,0);
  // 目の しきり
  {const q=new T.BoxGeometry(.0014,.0088,.0372),im=new T.InstancedMesh(q,b2,37),M=new T.Matrix4(),Q=new T.Quaternion();for(let i=0;i<37;i++){const a=(i+.5)*W37;Q.setFromAxisAngle(V(0,1,0),-a+Math.PI);M.compose(V(Math.sin(a)*.1465,.0108,-Math.cos(a)*.1465),Q,V(1,1,1));im.setMatrixAt(i,M)}im.castShadow=im.receiveShadow=true;r.add(im)}
  add(lathe([[.1290,.0118],[.1280,.0136],[.1262,.0138],[.1250,.0126]]),br,r,0);
  // まん中の 円すい（木。放射の 目を さけて 上から 貼る）と 真ちゅうの 塔
  add(flat(lathe([[.1255,.0128],[.1000,.0190],[.0700,.0262],[.0420,.0330],[.0300,.0352]]),3.4),DY(wd({color:new T.Color(.170,.100,.070)})),r);for(const [a,b]of[[.1000,.0194],[.0560,.0299]])add(lathe([[a+.0010,b-.0004],[a,b+.0005],[a-.0010,b]]),br,r,0);
  add(lathe([[.0330,.0345],[.0335,.0372],[.0290,.0390],[.0180,.0405],[.0120,.0440],[.0092,.0500],[.0105,.0560],[.0150,.0600],[.0165,.0640],[.0150,.0680],[.0085,.0715],[.0060,.0760],[.0085,.0800],[.0100,.0840],[.0085,.0882],[.0030,.0905],[.0001,.0908]],56),br,r);
  for(let i=0;i<4;i++){const a=i*Math.PI/2,p=add(new T.CylinderGeometry(.0026,.0032,.040,16),br,r);p.rotation.set(0,0,Math.PI/2);p.position.set(Math.cos(a)*.031,.0640,Math.sin(a)*.031);p.rotation.set(0,-a,Math.PI/2,'YXZ');const b=add(new T.SphereGeometry(.0068,24,16),st,r);b.position.set(Math.cos(a)*.0525,.0640,Math.sin(a)*.0525)}
  // 月の目：1つの 目が 金に 光る
  const wed=(r0,r1,y)=>{const P=[],I=[],n=6;for(let i=0;i<=n;i++){const a=(i/n-.5)*W37*.94;for(const q of[r0,r1])P.push(Math.sin(a)*q,y(q),-Math.cos(a)*q);if(i<n)I.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);return q};
  this.mm=new T.MeshBasicMaterial({color:new T.Color(1.5,.95,.30),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});this.mo=new T.Group();for(const [a,b]of[[RP+.004,RN0-.003],[RN0,RN1]]){const o=new T.Mesh(wed(a,b,q=>hgt(q)+.0012),a>RN0-.001?this.mn_=this.mm.clone():this.mm);o.renderOrder=4;this.mo.add(o)}r.add(this.mo);
  this.b=add(new T.SphereGeometry(BR,40,28),DY(new T.MeshPhysicalMaterial({color:0xf4eee0,roughness:.16,clearcoat:1,clearcoatRoughness:.04})));this.b.visible=false;this.a=0;this.w=.35;this.st=0;this.mk=0}
 // 目 i の 盤の 中での 向き（奥 −z が 0、時計まわり）
 static ang(n){return WH.indexOf(n)*W37}
 moon(n){this.mn=n;if(n>=0)this.mo.rotation.y=-Wheel.ang(n)}
 // 玉の 動きを 決めておく：最後の 目から 逆算（同じ たね なら どの端末でも 同じ）
 plan(n,sd,a0){const R=rng(sd),w=1.05+R()*.25,T1=3.05+R()*.5,T2=T1+.62,kn=5+R.int(4),dl=kn*W37,w0=9.5+R()*1.4,we=2.3,hop=[[.30,.52,.030],[.24,.26,.019],[.17,.14,.010],[.12,.08,.0045]];const p=1.35,I=t=>we*(T2-t)+(w0-we)*T2/(p+1)*Math.pow(cl(1-t/T2),p+1),D=T2+hop.reduce((s,h)=>s+h[0],0);const rot=t=>a0+w*t,end=rot(T2)+Wheel.ang(n)+dl;
  return {D,T1,T2,rot,w,at:t=>{if(t<T2){let r=.2735,h=0;if(t>T1){const q=(t-T1)/(T2-T1),e=q*q*.75+q*.25;r=mix(.2735,.150,e);h=Math.abs(Math.sin(q*Math.PI*2.5))*.016*(1-q*.35)*(q>.12?1:q/.12)}return {f:end+I(t),r,y:hgt(r)+BR+h}}let u=t-T2,d=dl,k=0;for(const [s,f,h]of hop){if(u<s){const q=u/s;return {f:rot(t)+Wheel.ang(n)+d-dl*f*q,r:mix(.150,.146,cl((t-T2)/.8))+Math.sin(q*Math.PI)*.006*(k&1?-1:1),y:hgt(.146)+BR+Math.sin(q*Math.PI)*h}}u-=s;d-=dl*f;k++}return {f:rot(t)+Wheel.ang(n),r:.146,y:hgt(.146)+BR,end:1}},hit:[T1+.10,T1+.27,T1+.46,T2,T2+.30,T2+.54,T2+.71,D]}}
 set(q){this.b.position.set(Math.sin(q.f)*q.r,q.y,-Math.cos(q.f)*q.r);this.b.rotation.z=q.f*8}
 async spin(S,n,sd){const P=this.plan(n,sd,this.a),H=P.hit.slice();let i=0;this.on=1;this.b.visible=true;this.au?.play('grab');const roll=this.au?.roll?.();await S.anim(P.D,(_,__,t)=>{t=Math.min(t,P.D);this.a=P.rot(t);this.set(P.at(t));roll?.set(t<P.T1?cl(1-t/P.T1*.62):t<P.T2?.18:0,t);while(i<H.length&&H[i]<=t){this.au?.play(i<3?'rim':'dice',{v:i<3?.55:.95-(i-3)*.14,r:i<3?1.5:1.25});i++}},t=>t);roll?.stop();this.w=P.w;this.on=0;this.fix=Wheel.ang(n)}
 update(dt){if(!this.on){this.w+=(.35-this.w)*(1-Math.exp(-dt*.8));this.a+=this.w*dt;if(this.fix!==undefined&&this.b.visible)this.set({f:this.a+this.fix,r:.146,y:hgt(.146)+BR})}this.r.rotation.y=-this.a;this.st+=dt;this.mk+=((this.mn>=0?1:0)-this.mk)*(1-Math.exp(-dt*7));this.mm.opacity=this.mk*(.42+.20*Math.sin(this.st*5));this.mn_.opacity=this.mm.opacity*.28;this.mo.visible=this.mk>.01}
}
// ---- 布の 目。どの 賭け場所が どこか（まん中 x,z・はば w,h）
const X0=-.4,ZW=.054,CW=.0577,Z0=.158,RH=.0535,SH=.030,DH=.044,EH=.048;export const BOX={};
BOX.n0={x:X0+ZW/2,z:Z0+RH*1.5,w:ZW,h:RH*3};for(let n=1;n<37;n++)BOX['n'+n]={x:X0+ZW+((n-1)/3|0)*CW+CW/2,z:Z0+(2-(n-1)%3)*RH+RH/2,w:CW,h:RH};for(let k=0;k<12;k++)BOX['s'+k]={x:X0+ZW+k*CW+CW/2,z:Z0+RH*3+SH/2,w:CW,h:SH};for(let k=0;k<3;k++){BOX['c'+k]={x:X0+ZW+12*CW+ZW/2,z:Z0+(2-k)*RH+RH/2,w:ZW,h:RH};BOX['d'+k]={x:X0+ZW+(k*4+2)*CW,z:Z0+RH*3+SH+DH/2,w:CW*4,h:DH}}['low','evn','red','blk','odd','hgh'].forEach((k,i)=>BOX[k]={x:X0+ZW+(i*2+1)*CW,z:Z0+RH*3+SH+DH+EH/2,w:CW*2,h:EH});
export function cloth(line){const x0=X0-.012,z0=Z0-.012,w=ZW*2+CW*12+.024,h=RH*3+SH+DH+EH+.024,k=2560,c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);x.translate(-x0,-z0);x.textAlign='center';x.textBaseline='middle';const ink='#efe3c4',box=b=>{x.strokeRect(b.x-b.w/2,b.z-b.h/2,b.w,b.h)},txt=(t,b,s,f=ink,sx=1)=>{x.save();x.translate(b.x,b.z);x.scale(s*sx/100,s/100);x.fillStyle=f;x.font='800 100px "Shippori",serif';x.fillText(t,0,6);x.restore()};x.strokeStyle=line;x.lineWidth=.0011;
 for(const id in BOX){const b=BOX[id];if(id[0]==='n'){const n=+id.slice(1);x.fillStyle=n===0?'#17603d':RED.has(n)?'#9c1c27':'#141214';x.beginPath();x.roundRect(b.x-b.w/2+.0035,b.z-b.h/2+.0035,b.w-.007,b.h-.007,.006);x.fill();txt(n,b,n?.031:.036,'#f6ecd2',n>9?.86:1)}else if(id==='red'||id==='blk'){x.fillStyle=id==='red'?'#9c1c27':'#141214';x.beginPath();x.moveTo(b.x-.045,b.z);x.lineTo(b.x,b.z-.019);x.lineTo(b.x+.045,b.z);x.lineTo(b.x,b.z+.019);x.fill();x.stroke();txt(SPOT[id].n,b,.024)}else if(id[0]==='s'){x.fillStyle=line;x.globalAlpha=.9;for(const q of[-1,0,1]){x.beginPath();x.arc(b.x+q*.009,b.z,.0022,0,7);x.fill()}x.globalAlpha=1}else txt(id[0]==='c'?'3倍':SPOT[id].n,b,id[0]==='c'?.019:.0215);x.globalAlpha=.85;box(b);x.globalAlpha=1}
 // すり切れ
 x.globalCompositeOperation='destination-out';for(let i=0;i<2600;i++){x.globalAlpha=Math.random()*.16;x.fillRect(x0+Math.random()*w,z0+Math.random()*h,.0006+Math.random()*.004,.0005)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;const q=new T.PlaneGeometry(w,h);q.rotateX(-Math.PI/2);const m=new T.Mesh(q,new T.MeshPhysicalMaterial({map:t,transparent:true,roughness:.92,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,envMapIntensity:.6}));m.position.set(x0+w/2,TY+.0008,z0+h/2);m.receiveShadow=true;return m}
