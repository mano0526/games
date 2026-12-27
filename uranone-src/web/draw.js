// 線と形の 道具。点の3つ目が 1 なら 角、ないと なめらか。
export const TAU=Math.PI*2, lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, ss=x=>{x=clamp(x);return x*x*(3-2*x)};
function seg(out,P,closed){ // なめらかな 点の列 → ベジエ
  const n=P.length;if(n===2){out.push([P[0],P[1],P[1],P[1]]);return}
  for(let i=0;i<n-1;i++){const a=P[i-1]||(closed?P[n-2]:P[i]),b=P[i],c=P[i+1],d=P[i+2]||(closed?P[1]:c),k=1/6;
    const L=Math.hypot(c[0]-b[0],c[1]-b[1]),t=(u,v)=>{let x=(v[0]-u[0])*k,y=(v[1]-u[1])*k,m=Math.hypot(x,y),M=L*.42;if(m>M){x*=M/m;y*=M/m}return[x,y]},p=t(a,c),q=t(b,d);
    out.push([b,[b[0]+p[0],b[1]+p[1]],[c[0]-q[0],c[1]-q[1]],c])}
}
// ---- ドット絵の 時（Z.on）：ぼかしと 細い線を なくし、輪郭を 太い 黒にする
export const Z={on:0};export const flat=v=>{Z.on=v};const px1=c=>{const m=c.getTransform();return Z.on/(Math.hypot(m.a,m.b)||1)};
const dkc={};const dark=q=>{if(typeof q!=='string'||q[0]!=='#')return q;return dkc[q]||(dkc[q]=mix(q,'#0b0614',.72))};
const thin=(c,w)=>w/px1(c);const alf=q=>typeof q==='string'&&q.startsWith('rgba')?+q.slice(q.lastIndexOf(',')+1,-1):1;
export function bez(pts,closed=true){
  const o=[];let P=pts.slice();const k=P.findIndex(p=>p[2]);
  if(closed){if(k<0){P.push(P[0]);seg(o,P,true);return o}P=P.slice(k).concat(P.slice(0,k));P.push(P[0])}
  let s=0;for(let i=1;i<P.length;i++)if(P[i][2]||i===P.length-1){seg(o,P.slice(s,i+1),false);s=i}
  return o}
export function path(pts,closed=true){const b=bez(pts,closed),p=new Path2D();p.moveTo(b[0][0][0],b[0][0][1]);for(const s of b)p.bezierCurveTo(s[1][0],s[1][1],s[2][0],s[2][1],s[3][0],s[3][1]);if(closed)p.closePath();return p}
export function fill(c,pts,col){const p=pts instanceof Path2D?pts:path(pts);c.fillStyle=col;c.fill(p);return p}
function samp(pts,closed){const b=bez(pts,closed),o=[];for(const s of b){const L=Math.hypot(s[3][0]-s[0][0],s[3][1]-s[0][1]),n=Math.max(3,Math.min(22,L/7|0));for(let i=0;i<n;i++){const t=i/n,u=1-t;o.push([u*u*u*s[0][0]+3*u*u*t*s[1][0]+3*u*t*t*s[2][0]+t*t*t*s[3][0],u*u*u*s[0][1]+3*u*u*t*s[1][1]+3*u*t*t*s[2][1]+t*t*t*s[3][1]])}}o.push(b[b.length-1][3]);return o}
// 強弱のある 線。w＝太さ、a/b＝はじめと おわりの 細さ（0〜1）
export function ink(c,pts,w,col,a=.15,b=.15,closed=false){if(Z.on){const k=thin(c,w);if(k<.42||alf(col)<.4)return;w=Math.max(w*1.15,px1(c)*1.15);a=Math.max(a,.6);b=Math.max(b,.6)}
  const q=samp(pts,closed),n=q.length,L=[],R=[];
  for(let i=0;i<n;i++){const p=q[Math.max(0,i-1)],r=q[Math.min(n-1,i+1)];let dx=r[0]-p[0],dy=r[1]-p[1],m=Math.hypot(dx,dy)||1;const t=i/(n-1),e=closed?1:lerp(lerp(a,1,ss(t*3)),b,ss((t-.55)/.45)),h=w*e/2;L.push([q[i][0]-dy/m*h,q[i][1]+dx/m*h]);R.push([q[i][0]+dy/m*h,q[i][1]-dx/m*h])}
  c.fillStyle=col;c.beginPath();c.moveTo(L[0][0],L[0][1]);for(const p of L)c.lineTo(p[0],p[1]);for(let i=n-1;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath();c.fill()}
export function line(c,pts,w,col,closed=false){if(Z.on){if(thin(c,w)<.4||alf(col)<.4)return;w=Math.max(w,px1(c)*1.1)}c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke(path(pts,closed))}
export function clip(c,p,f){c.save();c.clip(p instanceof Path2D?p:path(p));f();c.restore()}
export function ell(c,x,y,rx,ry,col,rot=0){if(Z.on&&(alf(col)<.55||Math.max(rx,ry)<px1(c)*.45))return;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU);if(col){c.fillStyle=col;c.fill()}}
export function lg(c,x0,y0,x1,y1,...s){if(Z.on){const q=s[s.length>>1];return Array.isArray(q)?q[1]:q}const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(Array.isArray(q)?q[0]:i/(s.length-1),Array.isArray(q)?q[1]:q));return g}
export function rg(c,x,y,r0,r1,...s){if(Z.on){const g=q=>Array.isArray(q)?q[1]:q;return alf(g(s[s.length-1]))<.5?'rgba(0,0,0,0)':g(s[s.length>>1])}const g=c.createRadialGradient(x,y,r0,x,y,r1);s.forEach((q,i)=>g.addColorStop(Array.isArray(q)?q[0]:i/(s.length-1),Array.isArray(q)?q[1]:q));return g}
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), rgb=(a,o=1)=>`rgba(${a.map(v=>v|0).join()},${o})`;
export const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,'0')).join('')};
export const al=(h,o)=>Z.on?(o<.45?'rgba(0,0,0,0)':h):rgb(hex(h),o);
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function form(c,pts,col,lc,w=3,sh){const p=path(pts);c.fillStyle=col;c.fill(p);if(sh)clip(c,p,()=>sh(p));if(lc){if(Z.on){lc=dark(lc);w=Math.max(w*1.1,px1(c)*1.25)}c.strokeStyle=lc;c.lineWidth=w;c.lineJoin='round';c.stroke(p)}return p}

// 3倍で 描いて ますごとに 多数決＝にじみの ない、色数の 少ない ドット絵（細い 黒い線は 残りやすく してある）
const PAL={},DC={},SS=3;
export function pixel(id,w,h,draw,o={}){const W=w*SS,H=h*SS,q=DC[id+w+'x'+h]||(DC[id+w+'x'+h]=(()=>{const c=document.createElement('canvas'),b=document.createElement('canvas');c.width=w;c.height=h;b.width=W;b.height=H;return{c,o:c.getContext('2d'),g:b.getContext('2d',{willReadFrequently:true}),im:null}})()),g=q.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);g.save();g.scale(SS,SS);Z.on=SS;try{draw(g)}finally{Z.on=0;g.restore()}
  const d=new Uint32Array(g.getImageData(0,0,W,H).data.buffer),P=PAL[o.pal||id]||(PAL[o.pal||id]={L:[[14,8,24]],m:new Map}),n=o.n||15,rgb_=k=>[k&255,k>>8&255,k>>16&255];
  const N=new Map;let un=0;for(let i=0;i<d.length;i+=2){const k=d[i];if(k>>>24>200){const c=k&0xffffff;if(!P.m.has(c)){N.set(c,(N.get(c)||0)+1);un++}}}
  if(un&&P.L.length<n){for(const[k,c]of[...N].sort((x,y)=>y[1]-x[1])){if(P.L.length>=n||c<W*H*.0005)break;const v=rgb_(k);let b=1e9;for(const u of P.L)b=Math.min(b,Math.abs(u[0]-v[0])*.9+Math.abs(u[1]-v[1])*1.2+Math.abs(u[2]-v[2])*.7);if(b>32){P.L.push(v);P.m.clear()}}}
  const L=P.L,m=P.m;if(m.size>60000)m.clear();const wt=L.map(u=>u[0]+u[1]+u[2]<150?1.5:1),near=k=>{const v=rgb_(k);let b=1e9,r=0;for(let i=0;i<L.length;i++){const u=L[i],e=(u[0]-v[0])**2*.9+(u[1]-v[1])**2*1.3+(u[2]-v[2])**2*.7;if(e<b){b=e;r=i}}return r};
  const im=q.im||(q.im=q.o.createImageData(w,h)),r=new Uint32Array(im.data.buffer),ct=new Float32Array(L.length),px=L.map(u=>(255<<24|u[2]<<16|u[1]<<8|u[0])>>>0);r.fill(0);
  for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j++){let a=0,b=0,bi=-1;ct.fill(0);for(let s=0;s<SS;s++){let i=(y*SS+s)*W+x*SS;for(let t=0;t<SS;t++,i++){const k=d[i];if(k>>>24<128)continue;a++;const c=k&0xffffff;let z=m.get(c);if(z===undefined)m.set(c,z=near(c));ct[z]+=wt[z];if(ct[z]>b){b=ct[z];bi=z}}}if(a>=5)r[j]=px[bi]}
  if(o.ol){const s=new Uint8Array(w*h);for(let i=0;i<w*h;i++)s[i]=r[i]?1:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!s[i]&&(x&&s[i-1]||x<w-1&&s[i+1]||y&&s[i-w]||y<h-1&&s[i+w]))r[i]=o.oc||px[0]}}
  q.o.putImageData(im,0,0);return q.c}
