// 麺箱：のこりの 麺玉が ならぶ（在庫が 見て わかる）。手前の 1列は 手もみした 玉
import {T} from './gfx.js';import {KB} from './geo.js';
export const BOX=[2.168,.972,-1.978-KB],MZ=.124;const NB=8,NF=4;
export const slot=(c,r)=>new T.Vector3(BOX[0]+(c-1.5)*.117,BOX[1],BOX[2]+(r-1)*.124);
// 同じ 玉を n こ ならべた 1つの形（描く回数は 1回。drawRange で 数を かえる）
// low=1：箱の 中の 玉。下を 向いた 面は 見えないので 入れない
function many(G,n,at,sc,low){const A=G.attributes,C=A.position.count,I=low?up(G):G.index,P=new Float32Array(C*n*3),N=new Float32Array(C*n*3),c4=new Uint8Array(C*n*4),U=new Uint16Array(C*n*2),ix=new Uint32Array(I.count*n);
 for(let k=0;k<n;k++){const [p,ry]=at(k),c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<C;i++){const o=k*C+i,x=(A.position.getX(i)-.009)*sc[0],y=A.position.getY(i)*sc[1],z=(A.position.getZ(i)+.006)*sc[0];P[o*3]=p.x+x*c+z*s;P[o*3+1]=p.y+y;P[o*3+2]=p.z-x*s+z*c;const a=A.normal.getX(i),b=A.normal.getZ(i);N[o*3]=a*c+b*s;N[o*3+1]=A.normal.getY(i);N[o*3+2]=-a*s+b*c;for(let j=0;j<4;j++)c4[o*4+j]=Math.min(255,A.color.getComponent(i,j)*(j<3?340:255)+.5)}for(let i=0;i<I.count;i++)ix[k*I.count+i]=I.getX(i)+k*C}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2,true));g.setAttribute('color',new T.BufferAttribute(c4,4,true));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();return [g,I.count]}
function up(G){const N=G.attributes.normal,I=G.index,L=[];for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(N.getY(a)+N.getY(b)+N.getY(c)>-.75)L.push(a,b,c)}return new T.BufferAttribute(new Uint32Array(L),1)}
export class MenBox{
 constructor(g){this.g=g;const q=g.it.nd_raw?.[0];if(!q)return;const mk=(n,at,sc)=>{const [G,k]=many(q.g,n,at,sc,1),m=new T.Mesh(G,g.mat('i_'+q.m,'dy','item'));m.k=k*2;m.visible=false;m.userData.cast=false;g.dy.add(m);return m};
  /* 1つの玉＝向きを 変えて 2まい 重ねる */const two=(f,h)=>j=>{const [p,r]=f(j>>1);if(j&1)p.y+=h;return [p,r+(j&1)*1.9]};
  this.b=mk(NB*2,two(k=>[slot(k%4,k>>2),k*1.7],.013),[.70,1.15]);this.f=mk(NF*2,two(k=>[slot(k,2),k*2.3+.6],.017),[.64,1.75]);
  // 手の中で もむ 1玉
  const [G]=many(q.g,2,j=>[new T.Vector3(0,j*.015-.02,0),j*1.9],[.70,1.3]);this.h=new T.Mesh(G,g.mat('i_'+q.m,'dy','item'));this.h.visible=false;g.dy.add(this.h)}
 tick(S){if(!this.b)return;const n=S.s.stock.noodle|0,m=Math.min(S.az.mm||0,n),r=Math.min(NB,n-m);for(const [o,c]of[[this.b,r],[this.f,m]]){o.visible=c>0;o.geometry.setDrawRange(0,o.k*c)}}
}
