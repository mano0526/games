// 客の 道：1mの ますで、行き先ごとに「あと何歩」を 1回だけ 数える
const X0=-104,Z0=-34,NX=202,NZ=134;
export class Nav{
 constructor(A){this.A=A;const w=A.walk;const ok=this.ok=new Uint8Array(NX*NZ);const cs=new Float32Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i+.5,z=Z0+j+.5,m=A.W.mask(x,z);let o=m===0||m===3||m===4?1:0;if(o)for(const c of w.near(x,z)){if(c.y1<=.42||c.y0>1.6)continue;const ax=x-c.x,az=z-c.z;const d=c.t?Math.hypot(ax,az)-c.a:Math.hypot(Math.max(0,Math.abs(ax*c.c-az*c.s)-c.a),Math.max(0,Math.abs(ax*c.s+az*c.c)-c.b));if(d<.45){o=0;break}if(d<1.1)cs[j*NX+i]=1.2}ok[j*NX+i]=o}this.cs=cs;this.F=new Map}
 cell(x,z){const i=Math.floor(x-X0),j=Math.floor(z-Z0);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i}
 snap(x,z){let b=-1,d=1e9;for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){const c=this.cell(x+i,z+j);if(c>=0&&this.ok[c]){const q=i*i+j*j;if(q<d){d=q;b=c}}}return b}
 field(k,x,z){let f=this.F.get(k);if(f)return f;f=new Float32Array(NX*NZ).fill(1e9);const s=this.snap(x,z);this.F.set(k,f);if(s<0)return f;f[s]=0;const B=[[s]];for(let d=0;d<B.length;d++){const l=B[d];if(!l)continue;for(let q=0;q<l.length;q++){const c=l[q];if(Math.floor(f[c]*2)!==d)continue;const i=c%NX;for(const[a,b,w]of N8){if(i+a<0||i+a>=NX)continue;const n=c+a+b*NX;if(n<0||n>=NX*NZ||!this.ok[n])continue;if(a&&b&&(!this.ok[c+a]||!this.ok[c+b*NX]))continue;const v=f[c]+w+this.cs[n];if(v<f[n]-1e-4){f[n]=v;const e=Math.floor(v*2);(B[e]=B[e]||[]).push(n)}}}}return f}
 path(x,z,k,tx,tz){const f=this.field(k,tx,tz);let c=this.snap(x,z);if(c<0||f[c]>1e8)return null;const P=[[x,z]];let g=0;while(f[c]>0&&g++<600){const i=c%NX;let b=c,v=f[c];for(const[a,q]of N8){if(i+a<0||i+a>=NX)continue;const n=c+a+q*NX;if(n<0||n>=NX*NZ)continue;if(a&&q&&(!this.ok[c+a]||!this.ok[c+q*NX]))continue;if(f[n]<v){v=f[n];b=n}}if(b===c)break;c=b;P.push([X0+c%NX+.5,Z0+Math.floor(c/NX)+.5])}P.push([tx,tz]);
  // 見通せる所まで まっすぐに
  const o=[P[0]];let i=0;while(i<P.length-1){let j=Math.min(P.length-1,i+14);while(j>i+1&&!this.los(P[i],P[j]))j--;o.push(P[j]);i=j}return o}
 los(a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l*2);for(let i=1;i<n;i++){const c=this.cell(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);if(c<0||!this.ok[c]||this.cs[c]>0)return false}return true}
}
const N8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
