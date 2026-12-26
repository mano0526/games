/* 本物の格闘家の動きの記録（CMU Motion Capture、model/mocap.py で切り出し）。clip(名前,コマ) → 姿勢 */
const K=[['h',3],['hr',4],['t',4],['hd',4],['l',3],['r',3],['el',3],['er',3],['cL',4],['cR',4],['a',3],['b',3],['ka',3],['kb',3],['fa',4],['fb',4]],N=55;
export const CL={};let D=null;
export function loadClips(u8){const b=u8.buffer.slice(u8.byteOffset,u8.byteOffset+u8.byteLength),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));D=new Int16Array(b,4+n);for(const[k,o,len,hit]of h)CL[k]={o,n:len,hit}}
const C1=2.8;
export function clip(name,f,cl=1){const c=CL[name];f=Math.max(0,Math.min(c.n-1.001,f));const i=Math.floor(f),u=f-i,p=(c.o+i)*N,q=c.n>1?p+N:p,o={cl};let j=0;for(const[k,n]of K){const a=new Array(n);let s=1;if(n===4){let d=0;for(let z=0;z<4;z++)d+=D[p+j+z]*D[q+j+z];if(d<0)s=-1}for(let z=0;z<n;z++)a[z]=(D[p+j+z]*(1-u)+D[q+j+z]*s*u)/8000;if(n===4){const l=Math.hypot(...a);for(let z=0;z<4;z++)a[z]/=l}o[k]=a;j+=n}return o}
