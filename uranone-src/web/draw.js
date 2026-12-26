// 線と形の 道具。点の3つ目が 1 なら 角、ないと なめらか。
export const TAU=Math.PI*2, lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, ss=x=>{x=clamp(x);return x*x*(3-2*x)};
function seg(out,P,closed){ // なめらかな 点の列 → ベジエ
  const n=P.length;if(n===2){out.push([P[0],P[1],P[1],P[1]]);return}
  for(let i=0;i<n-1;i++){const a=P[i-1]||(closed?P[n-2]:P[i]),b=P[i],c=P[i+1],d=P[i+2]||(closed?P[1]:c),k=1/6;
    const L=Math.hypot(c[0]-b[0],c[1]-b[1]),t=(u,v)=>{let x=(v[0]-u[0])*k,y=(v[1]-u[1])*k,m=Math.hypot(x,y),M=L*.42;if(m>M){x*=M/m;y*=M/m}return[x,y]},p=t(a,c),q=t(b,d);
    out.push([b,[b[0]+p[0],b[1]+p[1]],[c[0]-q[0],c[1]-q[1]],c])}
}
export function bez(pts,closed=true){
  const o=[];let P=pts.slice();const k=P.findIndex(p=>p[2]);
  if(closed){if(k<0){P.push(P[0]);seg(o,P,true);return o}P=P.slice(k).concat(P.slice(0,k));P.push(P[0])}
  let s=0;for(let i=1;i<P.length;i++)if(P[i][2]||i===P.length-1){seg(o,P.slice(s,i+1),false);s=i}
  return o}
export function path(pts,closed=true){const b=bez(pts,closed),p=new Path2D();p.moveTo(b[0][0][0],b[0][0][1]);for(const s of b)p.bezierCurveTo(s[1][0],s[1][1],s[2][0],s[2][1],s[3][0],s[3][1]);if(closed)p.closePath();return p}
export function fill(c,pts,col){const p=pts instanceof Path2D?pts:path(pts);c.fillStyle=col;c.fill(p);return p}
function samp(pts,closed){const b=bez(pts,closed),o=[];for(const s of b){const L=Math.hypot(s[3][0]-s[0][0],s[3][1]-s[0][1]),n=Math.max(3,Math.min(22,L/7|0));for(let i=0;i<n;i++){const t=i/n,u=1-t;o.push([u*u*u*s[0][0]+3*u*u*t*s[1][0]+3*u*t*t*s[2][0]+t*t*t*s[3][0],u*u*u*s[0][1]+3*u*u*t*s[1][1]+3*u*t*t*s[2][1]+t*t*t*s[3][1]])}}o.push(b[b.length-1][3]);return o}
// 強弱のある 線。w＝太さ、a/b＝はじめと おわりの 細さ（0〜1）
export function ink(c,pts,w,col,a=.15,b=.15,closed=false){
  const q=samp(pts,closed),n=q.length,L=[],R=[];
  for(let i=0;i<n;i++){const p=q[Math.max(0,i-1)],r=q[Math.min(n-1,i+1)];let dx=r[0]-p[0],dy=r[1]-p[1],m=Math.hypot(dx,dy)||1;const t=i/(n-1),e=closed?1:lerp(lerp(a,1,ss(t*3)),b,ss((t-.55)/.45)),h=w*e/2;L.push([q[i][0]-dy/m*h,q[i][1]+dx/m*h]);R.push([q[i][0]+dy/m*h,q[i][1]-dx/m*h])}
  c.fillStyle=col;c.beginPath();c.moveTo(L[0][0],L[0][1]);for(const p of L)c.lineTo(p[0],p[1]);for(let i=n-1;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath();c.fill()}
export function line(c,pts,w,col,closed=false){c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke(path(pts,closed))}
export function clip(c,p,f){c.save();c.clip(p instanceof Path2D?p:path(p));f();c.restore()}
export function ell(c,x,y,rx,ry,col,rot=0){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU);if(col){c.fillStyle=col;c.fill()}}
export function lg(c,x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(Array.isArray(q)?q[0]:i/(s.length-1),Array.isArray(q)?q[1]:q));return g}
export function rg(c,x,y,r0,r1,...s){const g=c.createRadialGradient(x,y,r0,x,y,r1);s.forEach((q,i)=>g.addColorStop(Array.isArray(q)?q[0]:i/(s.length-1),Array.isArray(q)?q[1]:q));return g}
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), rgb=(a,o=1)=>`rgba(${a.map(v=>v|0).join()},${o})`;
export const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,'0')).join('')};
export const al=(h,o)=>rgb(hex(h),o);
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function form(c,pts,col,lc,w=3,sh){const p=path(pts);c.fillStyle=col;c.fill(p);if(sh)clip(c,p,()=>sh(p));if(lc){c.strokeStyle=lc;c.lineWidth=w;c.lineJoin='round';c.stroke(p)}return p}
