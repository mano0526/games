// 兵士と 他人の銃の 粗い形を 作る：頂点は 元のまま、三角の ならびだけを 減らす → teccho/lod.{json,bin.gz,bin}。 node lod.mjs 出力先 node_modules
// 兵士か 銃の 形（world.bin）を 変えたら 必ず やり直す
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {pathToFileURL} from 'url';
const [D,NM]=process.argv.slice(2);const {MeshoptEncoder:E,MeshoptDecoder:X,MeshoptSimplifier:Z}=await import(pathToFileURL(path.join(NM,'meshoptimizer/index.js')));await Promise.all([E.ready,X.ready,Z.ready]);
const W=JSON.parse(fs.readFileSync(D+'/world.json')),B=fs.readFileSync(D+'/world.bin');const J={},out=[];let off=0;
const dec=(m,k)=>{const [o,l,st,f]=m.a[k];const t=new Uint8Array(m.n*st);X.decodeGltfBuffer(t,m.n,st,B.subarray(o,o+l),'ATTRIBUTES',f);return t.buffer};
for(const m of W.mesh){const so=m.name==='soldier',n=m.i[2]/3;if(!so&&!(/^gun_/.test(m.name)&&n>700))continue;const id=new Uint8Array(m.i[2]*4);X.decodeGltfBuffer(id,m.i[2],4,B.subarray(m.i[0],m.i[0]+m.i[1]),'TRIANGLES','NONE');const I=new Uint32Array(id.buffer),P=new Float32Array(dec(m,'pos')),N=new Int16Array(dec(m,'nor')),pd=so?new Uint8Array(dec(m,'pd')):null;
 const c=so?7:3,A=new Float32Array(m.n*c);for(let i=0;i<m.n;i++){for(let k=0;k<3;k++)A[i*c+k]=N[i*4+k]/32767;if(so)for(let k=0;k<4;k++)A[i*c+3+k]=pd[i*4+k]/255}
 const wt=so?[.5,.5,.5,.8,.8,.8,.8]:[.4,.4,.4];J[m.name]=[];for(const q of so?[42000,12000]:[n*.12]){let [r,e]=Z.simplifyWithAttributes(I,P,3,A,c,wt,null,Math.round(q)*3,.05,[]);const [rs]=[r];const z=Z.getScale(P,3);const oi=new Uint32Array(rs);const b=Buffer.from(E.encodeIndexBuffer(new Uint8Array(oi.buffer),oi.length,4));J[m.name].push([off,b.length,oi.length]);out.push(b,Buffer.alloc((4-b.length%4)%4));off+=b.length+(4-b.length%4)%4;console.log(m.name,n,'→',oi.length/3,'ずれ',(e*z*1000).toFixed(1)+'mm')}}
const b=Buffer.concat(out);fs.writeFileSync(D+'/lod.bin',b);fs.writeFileSync(D+'/lod.bin.gz',zlib.gzipSync(b,{level:9}));fs.writeFileSync(D+'/lod.json',JSON.stringify(J));console.log((b.length/1e3|0)+'KB');
