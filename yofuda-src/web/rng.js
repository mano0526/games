// たねつきの 乱数（足し算・かけ算だけ＝どの端末でも 同じ）
export const rng=s=>{s=s>>>0||1;const f=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};f.int=n=>Math.floor(f()*n);f.pick=a=>a[f.int(a.length)];f.mix=a=>{for(let i=a.length-1;i>0;i--){const j=f.int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};return f};
export const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]>>>0;
