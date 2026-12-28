// 当たり：三角形の あつまり（動かない物は 1mの ますに 分ける。動く物は それぞれの 中の座標で 見る）。画面を 知らない
// 端末ごとに ずれないよう 四則と 平方根だけ
export const CELL=1.5;
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// 三角形 1こ＝ 9つの 数＋法線3＋材質1 ＝ 13
export const TS=13;
export function tri(a,b,c,m,o,i){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.sqrt(nx*nx+ny*ny+nz*nz);if(l<1e-9)return 0;o[i]=a[0];o[i+1]=a[1];o[i+2]=a[2];o[i+3]=b[0];o[i+4]=b[1];o[i+5]=b[2];o[i+6]=c[0];o[i+7]=c[1];o[i+8]=c[2];o[i+9]=nx/l;o[i+10]=ny/l;o[i+11]=nz/l;o[i+12]=m;return 1}
export class Soup{ // 三角形の あつまり＋ます
 constructor(cap=1024,cell=CELL){this.d=new Float64Array(cap*TS);this.n=0;this.H=new Map();this.cell=cell;this.st=new Int32Array(cap);this.sid=0}
 add(a,b,c,m=0){if((this.n+1)*TS>this.d.length){const e=new Float64Array(this.d.length*2);e.set(this.d);this.d=e;const s=new Int32Array(this.st.length*2);s.set(this.st);this.st=s}
  if(!tri(a,b,c,m,this.d,this.n*TS))return -1;const i=this.n++,C=this.cell,d=this.d,o=i*TS;
  const x0=Math.floor(Math.min(d[o],d[o+3],d[o+6])/C),x1=Math.floor(Math.max(d[o],d[o+3],d[o+6])/C),y0=Math.floor(Math.min(d[o+1],d[o+4],d[o+7])/C),y1=Math.floor(Math.max(d[o+1],d[o+4],d[o+7])/C),z0=Math.floor(Math.min(d[o+2],d[o+5],d[o+8])/C),z1=Math.floor(Math.max(d[o+2],d[o+5],d[o+8])/C);
  const cx=(d[o]+d[o+3]+d[o+6])/3,big=(x1-x0+1)*(y1-y0+1)*(z1-z0+1)>8;
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(big){// 面から 遠い ますは のぞく
     const px=(x+.5)*C-d[o],py=(y+.5)*C-d[o+1],pz=(z+.5)*C-d[o+2];const q=Math.abs(px*d[o+9]+py*d[o+10]+pz*d[o+11]);if(q>C*.87)continue}
    const k=key(x,y,z);let L=this.H.get(k);if(!L)this.H.set(k,L=[]);L.push(i)}return i}
 // 箱の 中の 三角形の 番号を out へ
 q(x0,y0,z0,x1,y1,z1,out){const C=this.cell,s=++this.sid;const a=Math.floor(x0/C),b=Math.floor(x1/C),c=Math.floor(y0/C),d=Math.floor(y1/C),e=Math.floor(z0/C),f=Math.floor(z1/C),D=this.d;
  for(let y=c;y<=d;y++)for(let z=e;z<=f;z++)for(let x=a;x<=b;x++){const L=this.H.get(key(x,y,z));if(L)for(const i of L){if(this.st[i]===s)continue;this.st[i]=s;const o=i*TS;
    if((D[o]<x0&&D[o+3]<x0&&D[o+6]<x0)||(D[o]>x1&&D[o+3]>x1&&D[o+6]>x1)||(D[o+1]<y0&&D[o+4]<y0&&D[o+7]<y0)||(D[o+1]>y1&&D[o+4]>y1&&D[o+7]>y1)||(D[o+2]<z0&&D[o+5]<z0&&D[o+8]<z0)||(D[o+2]>z1&&D[o+5]>z1&&D[o+8]>z1))continue;out.push(o)}}return out}
 // 線：当たった 割合（なければ 9）。N に 法線
 ray(ax,ay,az,bx,by,bz,N){const C=this.cell,D=this.d,s=++this.sid;let best=9;const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.sqrt(dx*dx+dy*dy+dz*dz);if(L<1e-9)return 9;
  let x=Math.floor(ax/C),y=Math.floor(ay/C),z=Math.floor(az/C);const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1;const tx=dx?C/Math.abs(dx):1e9,ty=dy?C/Math.abs(dy):1e9,tz=dz?C/Math.abs(dz):1e9;let mx=dx?((x+(dx>0?1:0))*C-ax)/dx:1e9,my=dy?((y+(dy>0?1:0))*C-ay)/dy:1e9,mz=dz?((z+(dz>0?1:0))*C-az)/dz:1e9;
  for(let g=0;g<400;g++){const Q=this.H.get(key(x,y,z));if(Q)for(const i of Q){if(this.st[i]===s)continue;this.st[i]=s;const t=rayT(D,i*TS,ax,ay,az,dx,dy,dz);if(t<best){best=t;if(N){N[0]=D[i*TS+9];N[1]=D[i*TS+10];N[2]=D[i*TS+11];N[3]=D[i*TS+12];if(N[0]*dx+N[1]*dy+N[2]*dz>0){N[0]=-N[0];N[1]=-N[1];N[2]=-N[2]}}}}
   const m=Math.min(mx,my,mz);if(best<=m||m>1)break;if(mx===m){x+=sx;mx+=tx}else if(my===m){y+=sy;my+=ty}else{z+=sz;mz+=tz}}return best}
}
export const key=(x,y,z)=>(x+512)*4194304+(z+512)*4096+(y+512);
export function rayT(D,o,ax,ay,az,dx,dy,dz){const nx=D[o+9],ny=D[o+10],nz=D[o+11],q=nx*dx+ny*dy+nz*dz;if(q>-1e-9&&q<1e-9)return 9;const t=(nx*(D[o]-ax)+ny*(D[o+1]-ay)+nz*(D[o+2]-az))/q;if(t<0||t>1)return 9;const px=ax+dx*t,py=ay+dy*t,pz=az+dz*t;return inTri(D,o,px,py,pz)?t:9}
function inTri(D,o,px,py,pz){const nx=D[o+9],ny=D[o+10],nz=D[o+11];for(let k=0;k<3;k++){const a=o+k*3,b=o+(k===2?0:k*3+3);const ex=D[b]-D[a],ey=D[b+1]-D[a+1],ez=D[b+2]-D[a+2],qx=px-D[a],qy=py-D[a+1],qz=pz-D[a+2];if((ey*qz-ez*qy)*nx+(ez*qx-ex*qz)*ny+(ex*qy-ey*qx)*nz<-1e-7)return false}return true}
// 点から 三角形の いちばん 近い所 → R[0..2]
export const R=new Float64Array(6);
export function near(D,o,px,py,pz){const ax=D[o],ay=D[o+1],az=D[o+2],ux=D[o+3]-ax,uy=D[o+4]-ay,uz=D[o+5]-az,vx=D[o+6]-ax,vy=D[o+7]-ay,vz=D[o+8]-az;const apx=px-ax,apy=py-ay,apz=pz-az;const d1=ux*apx+uy*apy+uz*apz,d2=vx*apx+vy*apy+vz*apz;const S=(a,b,c)=>{R[0]=a;R[1]=b;R[2]=c};if(d1<=0&&d2<=0)return S(ax,ay,az);const bpx=apx-ux,bpy=apy-uy,bpz=apz-uz,d3=ux*bpx+uy*bpy+uz*bpz,d4=vx*bpx+vy*bpy+vz*bpz;if(d3>=0&&d4<=d3)return S(D[o+3],D[o+4],D[o+5]);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const t=d1/(d1-d3);return S(ax+ux*t,ay+uy*t,az+uz*t)}const cpx=apx-vx,cpy=apy-vy,cpz=apz-vz,d5=ux*cpx+uy*cpy+uz*cpz,d6=vx*cpx+vy*cpy+vz*cpz;if(d6>=0&&d5<=d6)return S(D[o+6],D[o+7],D[o+8]);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const t=d2/(d2-d6);return S(ax+vx*t,ay+vy*t,az+vz*t)}const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const t=(d4-d3)/((d4-d3)+(d5-d6));return S(D[o+3]+(D[o+6]-D[o+3])*t,D[o+4]+(D[o+7]-D[o+4])*t,D[o+5]+(D[o+8]-D[o+5])*t)}const de=1/(va+vb+vc),s=vb*de,t=vc*de;S(ax+ux*s+vx*t,ay+uy*s+vy*t,az+uz*s+vz*t)}
// 立てた線（下 y0・上 y1、x,z）と 三角形の いちばん 近い所：R[0..2] 三角形の側、R[3] 線の側の y
export function capTri(D,o,x,y0,y1,z){const ny=D[o+10];let y=y0;if(ny>1e-6||ny<-1e-6){y=(D[o+9]*(D[o]-x)+D[o+11]*(D[o+2]-z))/ny+D[o+1]}else y=(y0+y1)/2;y=cl(y,y0,y1);near(D,o,x,y,z);let b=1e9,bx=0,by=0,bz=0,bs=0;
 for(let k=0;k<3;k++){const s=cl(R[1],y0,y1);near(D,o,x,s,z);const d=(R[0]-x)**2+(R[1]-s)**2+(R[2]-z)**2;if(d<b){b=d;bx=R[0];by=R[1];bz=R[2];bs=s}}
 for(const s of[y0,y1]){near(D,o,x,s,z);const d=(R[0]-x)**2+(R[1]-s)**2+(R[2]-z)**2;if(d<b){b=d;bx=R[0];by=R[1];bz=R[2];bs=s}}
 R[0]=bx;R[1]=by;R[2]=bz;R[3]=bs;return b}
// 動く物：四元数と 位置。a＝世界→中
export const rotV=(q,x,y,z,o)=>{const tx=2*(q[1]*z-q[2]*y),ty=2*(q[2]*x-q[0]*z),tz=2*(q[0]*y-q[1]*x);o[0]=x+q[3]*tx+q[1]*tz-q[2]*ty;o[1]=y+q[3]*ty+q[2]*tx-q[0]*tz;o[2]=z+q[3]*tz+q[0]*ty-q[1]*tx;return o};
export const invV=(q,x,y,z,o)=>{Q_[0]=-q[0];Q_[1]=-q[1];Q_[2]=-q[2];Q_[3]=q[3];return rotV(Q_,x,y,z,o)};const Q_=[0,0,0,1];
// sin/cos：端末ごとに ずれないよう 自前（1周＝1）
export function sc(t){t-=Math.floor(t);let q=t*4,k=Math.floor(q+.5);q-=k;const x=q*1.5707963267948966,x2=x*x;const s=x*(1-x2/6*(1-x2/20*(1-x2/42*(1-x2/72)))),c=1-x2/2*(1-x2/12*(1-x2/30*(1-x2/56*(1-x2/90))));k&=3;return k===0?[s,c]:k===1?[c,-s]:k===2?[-s,-c]:[-c,s]}
