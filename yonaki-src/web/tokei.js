// ゆで時計（up.moni）：てぼ 6つぶんの「あと何秒」。7本の 棒で 数字を 作り、変わった時だけ 形を 作り直す
import {T} from './gfx.js';import {FC} from './sim.js';
const SG={0:119,1:36,2:93,3:109,4:46,5:107,6:123,7:37,8:127,9:111,'-':8,' ':0};       // 上・左上・右上・中・左下・右下・下（下の けたから）
const W=.009,H=.016,Q=[[-W,H*2,W,H*2],[-W,H,-W,H],[W,H,W,H],[-W,0,W,0],[-W,-H,-W,-H],[W,-H,W,-H],[-W,-H*2,W,-H*2]];
// てぼごとの めやす：長く ゆでている 玉から、麺を 待っている 順の 客へ あてる
export function want(S){const L=S.cs.filter(c=>c.st==='wait'&&(c.kaeo||!S.allB().some(b=>b.cid===c.id&&b.nd))).sort((a,b)=>a.id-b.id),o=[];S.holes.map((h,i)=>({h,i})).filter(q=>q.h).sort((a,b)=>b.h.t-a.h.t).forEach((q,k)=>o[q.i]=L[k]?L[k].o.f:2);return o}
export class Tokei{
 constructor(g){this.g=g;const P=g.part.up_moni||[],k=P.findIndex(m=>m.material?.defines&&m.geometry.index?.count===2376);if(k<0)return;const o=P[k];o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);this.z=b.max.z+.0004;this.x=(b.min.x+b.max.x)/2;this.y=(b.min.y+b.max.y)/2;this.A=o.geometry.attributes;const m=this.m=new T.Mesh(new T.BufferGeometry(),o.material);m.frustumCulled=false;m.visible=o.visible;o.visible=false;o.parent.add(m);P[k]=m;this.key='';this.t=0}
 tick(dt,S){if(!this.m||!this.m.visible)return;this.t+=dt;const w=want(S),n=S.nhole(),bl=this.t%.5<.3;const s=[];for(let i=0;i<6;i++){const h=S.holes[i];if(i>=n)s.push('  ');else if(!h)s.push('--');else{const r=Math.ceil(FC[w[i]]-h.t);s.push(r>0?String(Math.min(99,r)).padStart(2,'0'):bl?'00':'  ')}}const key=s.join('');if(key===this.key)return;this.key=key;this.draw(s)}
 draw(s){const p=[];s.forEach((q,i)=>[0,1].forEach(d=>{const x=this.x-.285+i*.108+d*.030,m=SG[q[d]]||0;Q.forEach((e,k)=>{if(!(m>>k&1))return;const v=k===1||k===2||k===4||k===5,x0=this.x*0+x+e[0]-(v?.0019:-.0008),x1=x+e[2]+(v?.0019:-.0008),y0=this.y+e[1]-(v?H*.84:.0019),y1=this.y+e[3]+(v?H*.84:.0019);p.push(x0,y0,x1,y0,x1,y1,x0,y0,x1,y1,x0,y1)})}));
  const n=p.length/2,g=new T.BufferGeometry(),P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=p[i*2];P[i*3+1]=p[i*2+1];P[i*3+2]=this.z}g.setAttribute('position',new T.BufferAttribute(P,3));const N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+2]=1;g.setAttribute('normal',new T.BufferAttribute(N,3));for(const k in this.A)if(!g.attributes[k]){const c=this.A[k].itemSize;g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*c),c))}this.m.geometry.dispose();this.m.geometry=g}
}
