// 離れて 見る 麺と 具：同じ 点を 使い、つなぐ 面だけ 少なくする（近くで 見る 時は もとの まま）
import {BufferGeometry,BufferAttribute,Vector3} from 'three';import {MeshoptSimplifier as M} from 'meshoptimizer/simplifier';
// 材質 → [近い側の きょり m, のこす 割合, ずれの 上限 m]
export const GU={noodle:[1.5,.34,.0011],negi:[1.6,.38,.0007],beni:[1.6,.34,.0009],kiku:[1.6,.40,.0009],moyashi:[1.6,.34,.0010],corn:[1.6,.40,.0008],chashu:[2.0,.40,.0007],menma:[1.8,.45,.0007]};
const Q=[];let on=0;
export function gu(q){const d=GU[q.m];if(!d||!q.g.index||q.g.index.count<3000||!M.supported)return;Q.push([q,d])}
// 読みこみの さいごに まとめて 作る
export async function make(){const t0=performance.now();await M.ready;for(const [q,d]of Q.splice(0)){const p=q.g.attributes.position,P=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){P[i*3]=p.getX(i);P[i*3+1]=p.getY(i);P[i*3+2]=p.getZ(i)}
  const I=new Uint32Array(q.g.index.array),[R]=M.simplify(I,P,3,Math.floor(I.length*d[1]/3)*3,d[2],['ErrorAbsolute']);if(R.length>I.length*.85)continue;const l=new BufferGeometry();for(const k in q.g.attributes)l.setAttribute(k,q.g.attributes[k]);l.setIndex(new BufferAttribute(p.count<65536?new Uint16Array(R):R,1));q.g.computeBoundingSphere();l.boundingSphere=q.g.boundingSphere;q.lo=[l,d[0]]}make.ms=performance.now()-t0}
// 8コマに 1回、きょりで 入れかえる（境目で ちらつかないよう 15cm の 幅を もたせる）。f＝1 いつも もと／2 いつも 軽い
const V=new Vector3();
export function swap(root,cam,f){if(!f&&on++%8)return;const z=Math.tan(cam.fov*.00873)/.6;root.traverseVisible(m=>{const q=m.userData.q;if(!q?.lo)return;const lo=m.geometry===q.lo[0],s=V.copy(q.lo[0].boundingSphere.center).applyMatrix4(m.matrixWorld).distanceTo(cam.position)*z;m.geometry=f===1||!f&&s<q.lo[1]-(lo?.15:0)?q.g:q.lo[0]})}
