// raw.bin → world.bin（meshopt で圧縮）。 node pack.mjs 作業場所 出力 node_modules
import zlib from 'zlib';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const [S,D,NM]=process.argv.slice(2);const {MeshoptEncoder:E}=await import(pathToFileURL(path.join(NM,'meshoptimizer/index.js')));await E.ready;
const raw=fs.readFileSync(S+'/raw.bin'),J=JSON.parse(fs.readFileSync(S+'/raw.json'));const pk=()=>{const out=[];let off=0;const f=b=>{const o=off;b=Buffer.from(b);const p=Buffer.alloc((4-b.length%4)%4);out.push(b,p);off+=b.length+p.length;return [o,b.length]};f.out=out;return f};const put=pk(),putN=pk();
const V={f3:[Float32Array,3],f2:[Float32Array,2],oct:[Float32Array,4],u8:[Uint8Array,4],u16:[Uint16Array,2]};
for(const m of J.mesh){const idx=new Uint32Array(raw.buffer.slice(raw.byteOffset+m.i[0],raw.byteOffset+m.i[0]+m.i[1]*4));const [rm,uq]=E.reorderMesh(idx,true,true);m.n0=m.n;
 for(const k in m.a){const [o,t]=m.a[k],[C,c]=V[t],n=m.n0;const src=new C(raw.buffer.slice(raw.byteOffset+o,raw.byteOffset+o+n*c*C.BYTES_PER_ELEMENT));const dst=new C(uq*c);for(let i=0;i<n;i++){const j=rm[i];if(j!==0xffffffff)for(let q=0;q<c;q++)dst[j*c+q]=src[i*c+q]}
  let e,st,f='NONE',ty;if(t==='oct'){e=E.encodeFilterOct(dst,uq,8,12);st=8;f='OCTAHEDRAL';ty='i16'}else if(t==='f3'||t==='f2'){e=E.encodeFilterExp(dst,uq,c*4,k==='pos'?19:18);st=c*4;f='EXPONENTIAL';ty=t}else{e=new Uint8Array(dst.buffer);st=c*C.BYTES_PER_ELEMENT;ty=t}
  m.a[k]=[...(k==='bkn'?putN:put)(E.encodeVertexBuffer(e,uq,st)),st,f,ty]}
 m.n=uq;m.i=[...put(E.encodeIndexBuffer(new Uint8Array(idx.buffer),idx.length,4)),idx.length];delete m.n0}
if(J.probe.o!==undefined){const [a,b,c]=J.probe.dim;J.probe.o=put(raw.subarray(J.probe.o,J.probe.o+a*b*c*8))}
const NMW=J.cfg&&['dock','hall'].includes(J.cfg.map)?J.cfg.map:'world';const NGT=NMW==='dock'?'dock_n':'night';if(J.night){const p=J.night.probe,[a,b,c]=p.dim;p.o=putN(raw.subarray(p.o,p.o+a*b*c*8));fs.writeFileSync(D+`/${NGT}.bin`,Buffer.concat(putN.out));fs.writeFileSync(D+`/${NGT}.bin.gz`,zlib.gzipSync(Buffer.concat(putN.out),{level:9}))}
fs.writeFileSync(D+`/${NMW}.bin`,Buffer.concat(put.out));fs.writeFileSync(D+`/${NMW}.bin.gz`,zlib.gzipSync(Buffer.concat(put.out),{level:9}));fs.writeFileSync(D+`/${NMW}.json`,JSON.stringify(J));console.log(NMW,(fs.statSync(D+`/${NMW}.bin`).size/1e6).toFixed(1),'MB',(fs.statSync(D+`/${NMW}.json`).size/1e3).toFixed(0),'KB');
