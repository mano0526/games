// 役割戦の 人ごとの 体（もらった 立体を tripo/rig.py で 骨に つけた物）。無い人は 今までの 兵士＋服の色の まま
import * as T from 'three';import * as G from './glsl.js';
export const MDL=['kairi'];   // ある人の 名前（hero.js の k）。teccho/h/名前.* を 置いてから 足す
const MV_='?v=1';   // 体の 形か 絵を 変えたら 上げる
const Q=new Map();
async function get(g,k){const b=g.base+'h/'+k,[J,B,...I]=await Promise.all([fetch(b+'.json'+MV_).then(r=>r.json()),fetch(b+'.bin'+MV_).then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()}),...'cn'.split('').map(c=>new T.TextureLoader().loadAsync(`${b}_${c}.webp${MV_}`))]);
 const o=new T.BufferGeometry(),n=J.n;let p=0;const A=(nm,C,c,use,N)=>{const a=new C(B,p,n*c);p+=a.byteLength;const at=c===4&&use===3?new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),3,0,true):new T.BufferAttribute(a,c,N);if(nm==='si')at.gpuType=T.IntType;o.setAttribute(nm,at)};
 A('pos',Int16Array,4,3);A('nor',Int16Array,4,3);A('uv',Uint16Array,2,2,true);A('si',Uint8Array,4,4,false);A('sw',Uint8Array,4,4,true);o.setIndex(new T.BufferAttribute(new (J.w===2?Uint16Array:Uint32Array)(B,p,J.f),1));o.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.6);
 for(const t of I){t.flipY=false;t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true}return {o,s:J.s,c:I[0],n:I[1]}}
// 体 b（rig.js の Body）を その人の 立体に かえる。読めなければ 何もしない
export function dress(g,b,k){if(!MDL.includes(k)||b.mdl===k)return;b.mdl=k;if(!Q.has(k))Q.set(k,get(g,k));Q.get(k).then(h=>{if(b.mdl!==k)return;const u={...b.ms[0].uniforms,tHc:{value:h.c},tHn:{value:h.n},uHs:{value:h.s}},d={...b.ms[0].defines,TXB:1};
  const M=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:G.VS_SKIN,fragmentShader:G.FS_SKIN,uniforms:u,defines:d,side:T.DoubleSide}),S=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:G.VS_SKIN,fragmentShader:G.FS_NUL,uniforms:{uB:u.uB,uVf:u.uVf,uHs:u.uHs},defines:{...b.ms[1].defines,TXB:1},side:T.DoubleSide});
  b.m.material=M;b.s.material=S;b.m.geometry=b.s.geometry=h.o;b.own=h.o},e=>console.warn('体',k,e))}

// 自分の 目線の 腕：同じ 立体から 肩より 先だけを 使う（骨は 兵士と 同じ）
function armGeo(h,g){if(h.arm)return h.arm;const ok=g.W.bones.map(b=>'aewhg'.includes(b[0][0])&&/^.[01]/.test(b[0])),o=h.o,S=o.attributes.si,W=o.attributes.sw,I=o.index.array,n=S.count,k=new Uint8Array(n);for(let i=0;i<n;i++){let w=0;for(let j=0;j<4;j++)if(ok[S.array[i*4+j]])w+=W.array[i*4+j];k[i]=w>150}const L=[];for(let i=0;i<I.length;i+=3)if(k[I[i]]&&k[I[i+1]]&&k[I[i+2]])L.push(I[i],I[i+1],I[i+2]);const a=new T.BufferGeometry();for(const q in o.attributes)a.setAttribute(q,o.attributes[q]);a.setIndex(new T.BufferAttribute(new I.constructor(L),1));a.boundingSphere=o.boundingSphere;return h.arm=a}
export function dressArms(g,v,k){if(!MDL.includes(k))k=null;if(v.mdl===k)return;v.mdl=k;const m=v.m,o=v.m0||(v.m0={g:m.geometry,m:m.material});m.geometry=o.g;m.material=o.m;if(!k)return;if(!Q.has(k))Q.set(k,get(g,k));Q.get(k).then(h=>{if(v.mdl!==k)return;const M=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:G.VS_SKIN,fragmentShader:G.FS_SKIN,uniforms:{...o.m.uniforms,tHc:{value:h.c},tHn:{value:h.n},uHs:{value:h.s}},defines:{...o.m.defines,TXB:1},side:T.DoubleSide});m.material=M;m.geometry=armGeo(h,g)},()=>{})}
