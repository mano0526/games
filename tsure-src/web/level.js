// 山の 形：高さごとの 区画を ならべる。向き th は 度（0＝+z、90＝+x）、r＝まん中からの きょり、y＝のる面の 高さ
import {z1} from './z1.js';import {z2} from './z2.js';import {z3} from './z3.js';import {z4} from './z4.js';import {z5} from './z5.js';
const D=Math.PI/180;
export const qy=a=>[0,Math.sin(a*D/2),0,Math.cos(a*D/2)];
export const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
export const qa=(x,y,z,a)=>{const s=Math.sin(a*D/2);return [x*s,y*s,z*s,Math.cos(a*D/2)]};
export function rng(s){return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export class Make{
 constructor(kit){this.kit=kit;this.piece=[];this.mover=[];this.shelf=[];this.wind=[];this.hook=[];this.item=[];this.plate=[];this.route=[];this.deco=[];this.tris=[];this.zone=[];this.way=[];this.secret=[];this.alt=[];this.lamp=[];this.R=rng(7)}
 at(th,r,y){return [Math.sin(th*D)*r,y,Math.cos(th*D)*r]}
 // 置く。o：s 大きさ、yaw 足す むき、q まるごと、nc 当たりなし、tilt [x,z] 度
 put(m,p,yaw=0,o={}){let q=o.q||qy(yaw);if(o.tilt)q=qm(q,qm(qa(1,0,0,o.tilt[0]),qa(0,0,1,o.tilt[1])));const e={m,p:p.map(v=>+v.toFixed(4)),q:q.map(v=>+v.toFixed(6)),s:o.s||1,...(o.nc?{nc:1}:{}),...(o.core?{core:1}:{}),...(o.mt!=null?{mt:o.mt}:{}),...(o.solo?{solo:o.solo}:{}),...(o.tag?{tag:o.tag}:{}),...(o.tint?{tint:o.tint}:{})};(o.nc?this.deco:this.piece).push(e);return e}
 // 足場：道順にも 足す
 pf(m,th,r,y,yaw=0,o={}){const p=this.at(th,r,y);const e=this.put(m,p,th+yaw,o);if(!o.nr)this.node(p,o);return e}
 node(p,o={}){const n={p:[...p]};for(const k of['mv','k','see','pl','hd'])if(o[k]!=null)n[k]=o[k];if(o.dn){n.p[0]+=o.dn[0];n.p[1]+=o.dn[1];n.p[2]+=o.dn[2]}(o.way?this.way:this.route).push(n);return n}
 mv(o,node){const j=this.mover.length;this.mover.push({q:[0,0,0,1],...o});if(node)this.node(o.p,{mv:j,...node});return j}
 sh(th,r,y,o={}){const p=this.at(th,r,y),t=[Math.cos(th*D),-Math.sin(th*D)];this.shelf.push({p,d:t,yaw:(th+(o.face||90))/360});return p}
 get last(){return this.route.length-1}
 // 受けとめる 棚と、もどる道（あみ）。to＝もどる 道順の 番号
 back(to,L){this.alt.push({to,L:L.map(n=>Array.isArray(n)?{p:n}:n)})}
 bell(p){this.item.push({p})}
 graph(){const R=this.route.map((n,i)=>({...n,nx:i+1,pg:i}));R.forEach((n,i)=>{if(i===R.length-1)n.nx=-1});for(const a of this.alt)a.L.forEach((n,i)=>R.push({...n,alt:1,pg:a.to-.5,nx:i<a.L.length-1?R.length+1:a.to}));this.main=this.route.length;return R}
 done(solo){const f=e=>!e.solo||(e.solo>0)===!!solo;return {kit:this.kit,piece:this.piece.filter(f),mover:this.mover.filter(f),deco:this.deco,shelf:this.shelf,wind:this.wind,hook:this.hook,item:this.item,plate:this.plate,route:this.graph(),top:this.top,zone:this.zone,core:this.core,tris:this.tris,lamp:this.lamp,goal:this.goal,net:22}}
}
// うすい 板の 当たりは 下へ 厚く：鎖の つぶの 間を すりぬけないように
const THIN={bmA:0,bmB:0,whA:0,pkA:0,pkB:0,pkC:0,pkE:0,icD:0,rgA:0,swA:-4.2};
function thick(k0){const k={...k0};for(const n in THIN){if(!k[n]||k[n].tk)continue;const v=k[n].v.slice(),y0=THIN[n];for(let i=1;i<v.length;i+=3)if(v[i]<y0-.035)v[i]=Math.min(v[i],y0-.44);k[n]={...k[n],v,tk:1}}return k}
export function build(kit0,o={}){const kit=thick(kit0);const M=new Make(kit);const Z=[z1,z2,z3,z4,z5];for(const z of Z.slice(0,o.zones||9))z(M);clear(M);return M.done(o.solo)}

// 道を ふさぐ 崖は、ふさがなくなるまで 奥へ 押しこむ（または 下げる）
function clear(M){const S=[];const seg=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(d>9)return;const n=Math.ceil(d/.4)||1;for(let i=0;i<=n;i++){const t=i/n,y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);const y=a[1]+(b[1]-a[1])*t;S.push([a[0]+(b[0]-a[0])*t,Math.max(y0,y-.9)+.12,a[2]+(b[2]-a[2])*t,Math.min(y1,y+1.3)+2.35])}};for(let i=1;i<M.route.length;i++)seg(M.route[i-1].p,M.route[i].p);for(const w of M.way)seg(w.p,w.p);for(const a of M.alt)a.L.forEach((n,i)=>seg(n.p,i?a.L[i-1].p:n.p));
 // 回る物・ゆれる物が 通る 所も あける
 for(const m of M.mover){const y=m.p[1]+(m.off||0),R_=m.k==='rot'?(m.arm?3.75:2.8):0;if(R_)for(let r=0;r<=R_+.01;r+=.42)for(let a=0,n=Math.max(1,Math.ceil(r*6.3/.45));a<n;a++){const t=a/n*Math.PI*2;S.push([m.p[0]+Math.cos(t)*Math.min(r,R_),y-.75,m.p[2]+Math.sin(t)*Math.min(r,R_),y+2.3])}if(m.k==='osc'){const l=Math.hypot(m.p[0],m.p[2]),tx=m.p[2]/l,tz=-m.p[0]/l;for(let u=-3;u<=3;u+=.4)for(const v of[-.8,0,.8])S.push([m.p[0]+tx*u+m.p[0]/l*v,y-.3,m.p[2]+tz*u+m.p[2]/l*v,y+3])}}
 const G=new Map(),C=1;for(const s of S){const k=Math.floor(s[0]/C)+','+Math.floor(s[2]/C);(G.get(k)||G.set(k,[]).get(k)).push(s)}
 const hit=(x,y,z)=>{const a=Math.floor(x/C),b=Math.floor(z/C);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=G.get((a+i)+','+(b+j));if(L)for(const s of L)if(y>s[1]&&y<s[3]&&(x-s[0])**2+(z-s[2])**2<.62)return 1}return 0};
 for(const e of M.piece){if(!e.core)continue;const k=M.kit[e.m],v=k.v,W=[];const q=e.q,s=e.s;for(let i=0;i<v.length;i+=3){const x=v[i]*s,y=v[i+1]*s,z=v[i+2]*s,tx=2*(q[1]*z-q[2]*y),ty=2*(q[2]*x-q[0]*z),tz=2*(q[0]*y-q[1]*x);W.push([x+q[3]*tx+q[1]*tz-q[2]*ty,y+q[3]*ty+q[2]*tx-q[0]*tz,z+q[3]*tz+q[0]*ty-q[1]*tx])}
  const T=[];for(let i=0;i<k.f.length;i+=3){const a=W[k.f[i]],b=W[k.f[i+1]],c=W[k.f[i+2]];const n=Math.ceil(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2]))/.5);for(let u=0;u<=n;u++)for(let w=0;w<=n-u;w++){const p=u/n,r=w/n,t=1-p-r;T.push([a[0]*p+b[0]*r+c[0]*t,a[1]*p+b[1]*r+c[1]*t,a[2]*p+b[2]*r+c[2]*t])}}
  for(let g=0;g<22;g++){if(!T.some(t=>hit(t[0]+e.p[0],t[1]+e.p[1],t[2]+e.p[2])))break;const l=Math.hypot(e.p[0],e.p[2])||1;e.p[0]-=e.p[0]/l*.25;e.p[2]-=e.p[2]/l*.25;e.mvd=g+1}}}
