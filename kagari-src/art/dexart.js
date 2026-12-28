// 図鑑の 敵の絵。1ますに 1体（本物の形を そのまま 縮める）
const M=['foes1','foes1b','foes2','foes2b','foes3','foes3b','foes4','foesn'];const all=async()=>{const o={};for(const m of M)Object.assign(o,(await import('./'+m+'.js')).FOES);return o};
export async function jobs(){return Object.keys(await all()).map(id=>({id,out:'d/'+id+'.webp',q:.88}))}
export async function draw(j){const F=(await all())[j.id],R=1300,k=.3;const a=new OffscreenCanvas(R*2*k,R*2*k),g=a.getContext('2d',{willReadFrequently:true});g.scale(k,k);g.translate(R,R*1.6);F.f(g,{t:1,k:0,h:0,ch:0,fm:0,sl:0});const W=a.width,d=g.getImageData(0,0,W,W).data;let x0=W,y0=W,x1=0,y1=0;for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>150){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const c=new OffscreenCanvas(300,280),q=c.getContext('2d'),s=Math.min(286/(x1-x0),266/(y1-y0));q.imageSmoothingQuality='high';q.drawImage(a,x0,y0,x1-x0,y1-y0,150-(x1-x0)*s/2,273-(y1-y0)*s,(x1-x0)*s,(y1-y0)*s);return c}
