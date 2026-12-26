// 遠い人の 細かい 髪：1本＝6段の 帯（12点・10三角）を、離れたら 段を 間引いて 4段か 3段で つなぐ。
// 点の データは 同じ物を 使い、つなぎ方だけ べつに 持つ（読みこむ物は ふえない）
import {BufferGeometry,BufferAttribute} from 'three';
const KEEP=[[0,2,3,5],[0,3,5]];
export function kami(g){if(g.userData.lo!==undefined)return g.userData.lo;const ix=g.index.array,n=g.attributes.position.count,uv=g.attributes.uv,u=new Int32Array(n).map((_,i)=>i),f=a=>{while(u[a]!==a)a=u[a]=u[u[a]];return a};
 for(let i=0;i<ix.length;i+=3){u[f(ix[i])]=f(ix[i+1]);u[f(ix[i+1])]=f(ix[i+2])}const C=new Map();for(let i=0;i<n;i++){const k=f(i);let a=C.get(k);a?a.push(i):C.set(k,[i])}
 const row=new Int8Array(n),side=new Int8Array(n);for(const a of C.values()){if(a.length!==12)return g.userData.lo=null;a.sort((p,q)=>uv.getY(p)-uv.getY(q));for(let r=0;r<6;r++){let p=a[r*2],q=a[r*2+1];if(uv.getX(p)>uv.getX(q))[p,q]=[q,p];a[r*2]=p;a[r*2+1]=q;row[p]=row[q]=r;side[p]=0;side[q]=1}}
 // 表の 向きを もとと そろえる
 const [a,b,c]=ix,s=(row[b]-row[a])*(side[c]-side[a])-(row[c]-row[a])*(side[b]-side[a])>0;
 return g.userData.lo=KEEP.map(K=>{const o=new Uint32Array(C.size*(K.length-1)*6);let i=0;for(const a of C.values())for(let k=1;k<K.length;k++){const p=a[K[k-1]*2],q=a[K[k-1]*2+1],r=a[K[k]*2],t=a[K[k]*2+1];if(s){o[i++]=p;o[i++]=r;o[i++]=q;o[i++]=q;o[i++]=r;o[i++]=t}else{o[i++]=p;o[i++]=q;o[i++]=r;o[i++]=q;o[i++]=t;o[i++]=r}}
  const l=new BufferGeometry();for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.morphAttributes=g.morphAttributes;l.morphTargetsRelative=g.morphTargetsRelative;l.setIndex(new BufferAttribute(o,1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;return l})}
