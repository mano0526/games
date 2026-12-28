// geo.py の Pack を 読む
const T={f:Float32Array,H:Uint16Array,I:Uint32Array,B:Uint8Array,h:Int16Array};
export async function loadBin(u,on){let r=await fetch(u);if(!r.ok)throw Error('読めない '+u);let b=await r.arrayBuffer();if(u.includes('.gz')&&new Uint8Array(b,0,2)[0]===31)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return parseBin(b)}
export function parseBin(b){const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o={};for(const k in h){if(k==='_'){o._=h._;continue}o[k]={};for(const a in h[k]){const[t,s,c,w]=h[k][a];o[k][a]={a:new T[t](b,4+n+s,c),w}}}return o}
