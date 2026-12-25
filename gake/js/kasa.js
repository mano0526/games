// アマネの 蛇の目傘：紙・骨・受け骨を 開きぐあい q（0 とじる〜1 ひらく）から 毎回 形づくる。武器の入れ物（先が +Y）に つける
const N=24,R=6,L=.78,TOP=.945;
const PAL=[['#5a1230','#efe4d2','#b03a62'],['#152a5c','#e9ecec','#3f6fc0'],['#173a26','#eee9d2','#5a9a62'],['#33225a','#efe6ea','#8a6cc0'],['#7a5410','#fbf0cf','#d9a53a']];
const TX={};
function paper(d,T){if(TX[d])return TX[d];const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),[a,b,e]=PAL[d]||PAL[0],h=S/2;let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const disc=(q,k)=>{x.fillStyle=k;x.beginPath();x.arc(h,h,h*q,0,7);x.fill();};x.fillStyle=a;x.fillRect(0,0,S,S);disc(.80,b);disc(.52,a);disc(.20,e);disc(.10,a);
 // にじみ・紙の せんい・骨の のりしろ
 for(let i=0;i<420;i++){const t=r()*6.28,q=r()*h,w=6+r()*60,g=x.createRadialGradient(h+Math.cos(t)*q,h+Math.sin(t)*q,0,h+Math.cos(t)*q,h+Math.sin(t)*q,w);g.addColorStop(0,r()<.6?`rgba(20,8,10,${.03+r()*.07})`:`rgba(255,240,215,${.02+r()*.05})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,S,S);}
 x.lineWidth=1;for(let i=0;i<2600;i++){const X=r()*S,Y=r()*S,t=r()*6.28,l=6+r()*26;x.strokeStyle=r()<.5?`rgba(255,245,225,${r()*.14})`:`rgba(20,8,8,${r()*.12})`;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(t)*l*.5+r()*6,Y+Math.sin(t)*l*.5,X+Math.cos(t+.4)*l,Y+Math.sin(t+.4)*l);x.stroke();}
 for(let i=0;i<N;i++){const t=(i+.0)/N*Math.PI*2;x.strokeStyle='rgba(18,8,6,.42)';x.lineWidth=5;x.beginPath();x.moveTo(h+Math.cos(t)*h*.08,h+Math.sin(t)*h*.08);x.lineTo(h+Math.cos(t)*h,h+Math.sin(t)*h);x.stroke();x.strokeStyle='rgba(255,235,205,.10)';x.lineWidth=2;x.beginPath();x.moveTo(h+Math.cos(t+.012)*h*.1,h+Math.sin(t+.012)*h*.1);x.lineTo(h+Math.cos(t+.012)*h,h+Math.sin(t+.012)*h);x.stroke();}
 x.strokeStyle=e;x.lineWidth=11;x.beginPath();x.arc(h,h,h-7,0,7);x.stroke();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return TX[d]=t;}
const ease=t=>t*t*(3-2*t);
export class Kasa{
 constructor(w,d,T,toned){this.q=0;this.v=0;this.last=-1;this.rot=0;this.root=new T.Group();w.add(this.root);
  const M=N*2,g=this.g=new T.BufferGeometry(),n=(M+1)*(R+1);this.p=new Float32Array(n*3);const uv=new Float32Array(n*2),id=[];
  for(let i=0;i<=M;i++)for(let j=0;j<=R;j++){const k=i*(R+1)+j,t=i/M*Math.PI*2,q=.03+.97*j/R;uv[k*2]=.5+Math.cos(t)*q*.498;uv[k*2+1]=.5-Math.sin(t)*q*.498;if(i<M&&j<R)id.push(k,k+1,k+R+1,k+1,k+R+2,k+R+1);}
  g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(id);
  const m=this.m=new T.MeshStandardMaterial({map:paper(d,T),roughness:.52,metalness:0,side:T.DoubleSide});const lt=this.lt={value:0};
  // 紙は 光を 少し通す（うらからも 明るい）
  m.onBeforeCompile=s=>{s.uniforms.lt=lt;s.fragmentShader='uniform float lt;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.10+lt);');toned(s);};
  this.mesh=new T.Mesh(g,m);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;this.root.add(this.mesh);
  // 骨（親骨・受け骨）：細い 四角い棒
  const b=this.b=new T.BufferGeometry();this.bp=new Float32Array(N*2*8*3);const bi=[];for(let i=0;i<N*2;i++){const o=i*8;for(let k=0;k<4;k++){const a=o+k,c=o+(k+1)%4;bi.push(a,c,a+4,c,c+4,a+4);}}b.setAttribute('position',new T.BufferAttribute(this.bp,3));b.setIndex(bi);
  const bm=new T.MeshStandardMaterial({color:0x6a4322,roughness:.55,side:T.DoubleSide});bm.onBeforeCompile=s=>toned(s);this.bone=new T.Mesh(b,bm);this.bone.castShadow=true;this.bone.frustumCulled=false;this.root.add(this.bone);this.shape(0);}
 shape(q){if(Math.abs(q-this.last)<.002)return;this.last=q;const e=Math.max(0,q),th=.055+e*1.205,M=N*2,P=this.p,sn=Math.sin(th),cs=Math.cos(th),B=this.bp;
  for(let i=0;i<=M;i++){const t=i/M*Math.PI*2,mid=i%2,c=Math.cos(t),s=Math.sin(t);for(let j=0;j<=R;j++){const l=L*(.03+.97*j/R),k=(i*(R+1)+j)*3,bow=.045*e*Math.sin(j/R*Math.PI);
    // 骨と骨の間の紙：ひらくと ぴんと張り、とじると 内へ たたまれる
    let r=.020+l*sn+bow*.4,y=TOP-l*cs+bow;if(mid){r=r*(1-.018*e)-(1-e)*Math.min(r*.55,.028)*(j/R);y-=.012*e*(j/R);}P[k]=c*r;P[k+1]=y;P[k+2]=s*r;}}
  this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();
  const box=(o,x0,y0,z0,x1,y1,z1,w,t)=>{const tx=-Math.sin(t)*w,tz=Math.cos(t)*w;const S=(n,x,y,z)=>{const v=[[tx,0,tz],[0,-w*1.5,0],[-tx,0,-tz],[0,w*.4,0]];for(let k=0;k<4;k++){const h=(o+n*4+k)*3;B[h]=x+v[k][0];B[h+1]=y+v[k][1];B[h+2]=z+v[k][2];}};S(0,x0,y0,z0);S(1,x1,y1,z1);};
  const ry=TOP-.10-(1-e)*.40+e*-.14,hl=L*.52;for(let i=0;i<N;i++){const t=i/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),r1=.016+L*sn,y1=TOP-L*cs-.008,hr=.016+hl*sn,hy=TOP-hl*cs-.010;box(i*16,c*.018,TOP-.008,s*.018,c*r1,y1,s*r1,.0042,t);box(i*16+8,c*.022,ry,s*.022,c*hr,hy,s*hr,.0034,t);}
  this.b.attributes.position.needsUpdate=true;this.b.computeVertexNormals();}
 update(f,dt,mode){const m=f.st==='attack'&&f.move;const on=f.gli||mode==='win'||f.st==='taunt'||m&&m.um&&f.t>=m.st-5&&f.t<m.st+m.ac+Math.min(14,m.rec*.6)&&!(f.charging);const pray=m&&m.rn;const g=on||pray&&f.t>4?1:0;
  // 開くのは 一気に（少し 行きすぎて もどる）、とじるのは やや ゆっくり
  if(dt>0){if(g){this.v+=((1-this.q)*1500-this.v*46)*dt;this.q+=this.v*dt;}else{this.v=0;this.q+=(0-this.q)*(1-Math.exp(-dt*22));}this.q=Math.min(1.09,Math.max(0,this.q));
   const sp=m&&(m.id==='F'||m.id==='Up'||m.id==='na')?26:m&&(m.id==='N'||m.id==='X')?14:pray?5:f.gli?1.6:mode==='win'||f.st==='taunt'?2.2:0;this.rot+=sp*dt;}
  this.root.rotation.y=this.rot;this.shape(this.q);this.lt.value+=((f.rain||0)*.10+(m&&(m.id==='N'||m.id==='X')?.25:0)-this.lt.value)*Math.min(1,dt*9);}
}
