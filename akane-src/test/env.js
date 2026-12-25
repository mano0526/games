// 画面なしで 地形の高さを 読む
import fs from 'fs';import zlib from 'zlib';
const A=process.env.AK||'/home/user/games/akane/';export const GEO={bay:'hako',peaks:'teton',basin:'desert',canyon:'canyon',sora:'hako'};
export function env(n){const m=JSON.parse(fs.readFileSync(A+`geo/${n}.json`));let b=fs.readFileSync(A+`geo/${n}_h.bin`);if(b[0]===31)b=zlib.gunzipSync(b);const N=m.N,k=N*N,H=new Float32Array(k);for(let y=0;y<N;y++){let r=0;for(let x=0;x<N;x++){const i=y*N+x,z=b[i]|b[i+k]<<8;r+=(z>>>1)^-(z&1);H[i]=r+(y?H[i-N]:0)}}for(let i=0;i<k;i++)H[i]/=4;const M=2*N-2,f=i=>{i=Math.abs(i)%M;return i>=N?M-i:i};
 return{g(x,z){let u=(x/m.L+.5)*N-.5,v=(z/m.L+.5)*N-.5;const a=Math.floor(u),b=Math.floor(v);u-=a;v-=b;const p=f(a),q=f(a+1),r=f(b)*N,s=f(b+1)*N;const h=(H[r+p]*(1-u)+H[r+q]*u)*(1-v)+(H[s+p]*(1-u)+H[s+q]*u)*v;return m.sea&&h<0?0:h}}}
