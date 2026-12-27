// 役割戦の 人ごとの 体（もらった 立体を tripo/rig.py で 骨に つけた物）。無い人は 今までの 兵士＋服の色の まま
import * as T from 'three';import * as G from './glsl.js';
export const MDL=[];   // ある人の 名前（hero.js の k）。teccho/h/名前.* を 置いてから 足す
const Q=new Map();
async function get(g,k){const b=g.base+'h/'+k,[J,B,...I]=await Promise.all([fetch(b+'.json').then(r=>r.json()),fetch(b+'.bin').then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()}),...'cn'.split('').map(c=>new T.TextureLoader().loadAsync(`${b}_${c}.webp`))]);
 const o=new T.BufferGeometry(),n=J.n;let p=0;const A=(nm,C,c,use,N)=>{const a=new C(B,p,n*c);p+=a.byteLength;const at=c===4&&use===3?new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),3,0,true):new T.BufferAttribute(a,c,N);if(nm==='si')at.gpuType=T.IntType;o.setAttribute(nm,at)};
 A('pos',Int16Array,4,3);A('nor',Int16Array,4,3);A('uv',Uint16Array,2,2,true);A('si',Uint8Array,4,4,false);A('sw',Uint8Array,4,4,true);o.setIndex(new T.BufferAttribute(new (J.w===2?Uint16Array:Uint32Array)(B,p,J.f),1));o.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.6);
 for(const t of I){t.flipY=false;t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true}return {o,s:J.s,c:I[0],n:I[1]}}
// 体 b（rig.js の Body）を その人の 立体に かえる。読めなければ 何もしない
export function dress(g,b,k){if(!MDL.includes(k)||b.mdl===k)return;b.mdl=k;if(!Q.has(k))Q.set(k,get(g,k));Q.get(k).then(h=>{if(b.mdl!==k)return;const u={...b.ms[0].uniforms,tHc:{value:h.c},tHn:{value:h.n},uHs:{value:h.s}},d={...b.ms[0].defines,TXB:1};
  const M=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:G.VS_SKIN,fragmentShader:G.FS_SKIN,uniforms:u,defines:d,side:T.DoubleSide}),S=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:G.VS_SKIN,fragmentShader:G.FS_NUL,uniforms:{uB:u.uB,uVf:u.uVf,uHs:u.uHs},defines:{...b.ms[1].defines,TXB:1},side:T.DoubleSide});
  b.m.material=M;b.s.material=S;b.m.geometry=b.s.geometry=h.o;b.own=h.o},e=>console.warn('体',k,e))}
