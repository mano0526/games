/* 体のデータ（.bin）の 詰め方。形は 1点も 変えない（build.mjs が 毎回 元と 同じに もどるかを 確かめる）。
   となりの点との 差だけを、点ごとではなく 項目ごとに ならべる → 似た数が つづいて よく 縮む（6人で 6.9MB → 4.8MB） */
const cols=(H)=>{const C=[[2,3],[1,3],[1,3],[1,3],[1,4],[1,4]];if(H.uv)C.push([2,2]);return C};
const head=b=>{const h=new DataView(b.buffer,b.byteOffset,4).getUint32(0,true);return[4+h,JSON.parse(new TextDecoder().decode(b.subarray(4,4+h)))]};
const rd=(b,p,s)=>s===1?b[p]:s===2?b[p]|b[p+1]<<8:(b[p]|b[p+1]<<8|b[p+2]<<16|b[p+3]<<24)>>>0;
export function pack(b,size){const[h,H]=head(b),n=H.n;let o=h;const out=[b.subarray(0,h)],M=[];
  for(const[s,k]of cols(H)){const raw=b.subarray(o,o+n*k*s),d=new Uint8Array(raw.length),N=1<<8*s,half=N/2;for(let c=0;c<k;c++)for(let i=0,v=0;i<n;i++){const w=rd(raw,(i*k+c)*s,s);let e=(w-v+N)%N;e=e<half?e*2:(N-e)*2-1;v=w;for(let q=0;q<s;q++)d[(c*s+q)*n+i]=e>>8*q&255}
    const use=size(d)<size(raw);M.push(use?1:0);out.push(use?d:raw);o+=raw.length}
  const pad=(4-(o-h)%4)%4,t=H.t,is=n>65535?4:2;o+=pad;const T=new Uint8Array(t*9);let a0=0;for(let i=0;i<t;i++){const a=rd(b,o+i*3*is,is),x=rd(b,o+(i*3+1)*is,is),y=rd(b,o+(i*3+2)*is,is);[a-a0,x-a,y-a].forEach((e,c)=>{e=e<0?-e*2-1:e*2;for(let q=0;q<3;q++)T[(c*3+q)*t+i]=e>>8*q&255});a0=a}
  out.push(T);const L=out.reduce((q,x)=>q+x.length,M.length),r=new Uint8Array(L);r.set(M);let p=M.length;for(const x of out){r.set(x,p);p+=x.length}return r}
export function unpack(z){ // さいしょの 数バイトは 項目ごとの 印。項目の数は 6か7＝見出しの uv で 決まる
  for(const m of[6,7]){let H,h;try{[h,H]=head(z.subarray(m))}catch(e){continue}const C=cols(H);if(C.length!==m)continue;const n=H.n,t=H.t,is=n>65535?4:2,vb=n*C.reduce((q,c)=>q+c[0]*c[1],0),pad=(4-vb%4)%4,r=new Uint8Array(h+vb+pad+t*3*is);r.set(z.subarray(m,m+h));let p=m+h,o=h;
    C.forEach(([s,k],j)=>{const L=n*k*s;if(!z[j])r.set(z.subarray(p,p+L),o);else for(let c=0;c<k;c++)for(let i=0,v=0;i<n;i++){let e=z[p+c*s*n+i];if(s===2)e|=z[p+(c*s+1)*n+i]<<8;v+=e&1?-(e+1>>1):e>>1;const w=o+(i*k+c)*s;r[w]=v&255;if(s===2)r[w+1]=v>>8&255}p+=L;o+=L});
    o+=pad;const I=is===4?new Uint32Array(t*3):new Uint16Array(t*3),g=(c,i)=>{const e=z[p+c*3*t+i]|z[p+(c*3+1)*t+i]<<8|z[p+(c*3+2)*t+i]<<16;return e&1?-(e+1>>1):e>>1};for(let i=0,a=0;i<t;i++){a+=g(0,i);I[i*3]=a;I[i*3+1]=a+g(1,i);I[i*3+2]=a+g(2,i)}r.set(new Uint8Array(I.buffer),o);return r}
  throw Error('体のデータが 読めない')}
