// 平らな場所を さがす： node flat.mjs 地形 x z 半径 広さ
import fs from 'fs';import zlib from 'zlib';const [,,n,X,Z,R,r]=process.argv;const A='/home/user/games/akane/';
const m=JSON.parse(fs.readFileSync(A+`geo/${n}.json`));let b=fs.readFileSync(A+`geo/${n}_h.bin`);if(b[0]===31)b=zlib.gunzipSync(b);const N=m.N,k=N*N,H=new Float32Array(k);for(let y=0;y<N;y++){let q=0;for(let x=0;x<N;x++){const i=y*N+x,z=b[i]|b[i+k]<<8;q+=(z>>>1)^-(z&1);H[i]=q+(y?H[i-N]:0)}}
const g=(x,z)=>H[Math.max(0,Math.min(N-1,Math.round((z/m.L+.5)*N)))*N+Math.max(0,Math.min(N-1,Math.round((x/m.L+.5)*N)))]/4;const L=[];
for(let x=-R;x<=+R;x+=80)for(let z=-R;z<=+R;z+=80){if(Math.hypot(x,z)>R)continue;const cx=+X+x,cz=+Z+z,h=g(cx,cz);let d=0,rim=0;for(let a=0;a<16;a++)for(const q of[.35,.7,1])d+=Math.abs(g(cx+Math.cos(a*.3927)*r*q,cz+Math.sin(a*.3927)*r*q)-h);for(let a=0;a<16;a++)rim=Math.max(rim,Math.max(...[2,3,4,6].map(q=>(g(cx+Math.cos(a*.3927)*r*q,cz+Math.sin(a*.3927)*r*q)-h)/(r*q))));L.push([(d/48).toFixed(1),cx,cz,h|0,rim.toFixed(2),Math.hypot(x,z)|0])}
L.sort((a,b)=>a[0]*(1+ +a[4])-b[0]*(1+ +b[4]));console.log(L.slice(0,14).map(l=>l.join(' ')).join('\n'))
