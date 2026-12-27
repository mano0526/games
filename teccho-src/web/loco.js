// 足どり：人の動きの記録（cyc.js）を 速さと 向きに 合わせて まぜる。画面を 知らない（node で 試せる）
import {CYN,CYH,CYD} from './cyc.js';
const W=37,raw=(()=>{const s=atob(CYD),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return new Int16Array(b.buffer)})();
const C={};CYH.forEach((h,i)=>{const d=new Float32Array(CYN*W);for(let k=0;k<d.length;k++)d[k]=raw[i*CYN*W+k]/10000;let my=0;for(let k=0;k<CYN;k++)my+=d[k*W+1]/CYN;/* 腰の 向きの くせ（記録の 人が ななめを 向いていた分）は 0に */C[h.n]={...h,sp:Math.hypot(...h.v),d,my}});
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wrap=a=>{while(a>Math.PI)a-=6.2831853;while(a<-Math.PI)a+=6.2831853;return a};
export const QO=[3,7,11,18,28]; // 四元数の 始まり：腰 胸 頭 左足 右足。ほか：腰の位置0 左足15 左ひざ22 右足25 右ひざ32 着いている35,36
// w=[名前,重み]… の 混ぜた 1こま
export function sample(ws,ph,o=new Float32Array(W)){o.fill(0);const f=((ph%1)+1)%1*CYN,i=f|0,j=(i+1)%CYN,u=f-i;let first=1;for(const [n,w] of ws){if(w<1e-3)continue;const d=C[n].d,a=i*W,b=j*W;const v=T_;for(let k=0;k<W;k++)v[k]=d[a+k]*(1-u)+d[b+k]*u;for(const q of QO){let s=1;if(!first&&o[q]*v[q]+o[q+1]*v[q+1]+o[q+2]*v[q+2]+o[q+3]*v[q+3]<0)s=-1;for(let k=0;k<4;k++)v[q+k]*=s}for(let k=0;k<W;k++)o[k]+=v[k]*w;first=0}for(const q of QO){const l=Math.hypot(o[q],o[q+1],o[q+2],o[q+3])||1;for(let k=0;k<4;k++)o[q+k]/=l}return o}
const T_=new Float32Array(W);
export class Loco{constructor(){this.ph=0;this.turn=0;this.back=0;this.o=new Float32Array(W);this.my=0;this.w=[]}
 // vf 前・vl 左（m/秒、ねらいの向きから）。cr しゃがみ 0〜1
 step(vf,vl,cr,dt){const sp=Math.hypot(vf,vl),th=Math.atan2(vl,vf),at=Math.abs(th);if(this.back?at<1.55:at>1.95)this.back=this.back?0:1;const base=this.back?wrap(th-Math.PI):th;const k=cl((sp-1.1)/1.6);
  // 腰を 進む方へ 回す：ゆっくりなら 横歩き、速ければ 腰を ひねって 走る
  const tw=(cl(base,-.9,.9)*k+Math.sin(2*base)*.45*(1-k));this.turn+=(tw-this.turn)*(1-Math.exp(-9*dt));
  const a=wrap(th-this.turn),A=Math.abs(a),q=A/(Math.PI/2);const ff=cl(1-q),fs=q<1?q:2-q,fb=cl(q-1),S=a>0?'L':'R';const w=[];const add=(n,x)=>{if(x>.001)w.push([n,x])};const st=1-cr;
  const r1=cl((sp-1.4)/1.5),r2=cl((sp-4.0)/1.6);add('wF',st*ff*(1-r1));add('jF',st*ff*r1*(1-r2));add('rF',st*ff*r1*r2);const b1=cl((sp-1.6)/1.2);add('wB',st*fb*(1-b1));add('jB',st*fb*b1);add('s'+S,st*fs);add('cF',cr*ff);add('cB',cr*fb);add('c'+S,cr*fs);
  let T=0,ux=0,uy=0,my=0,cs=0;for(const [n,x] of w){const c=C[n];T+=c.T*x;ux+=c.v[0]*x;uy+=c.v[1]*x;my+=c.my*x;cs+=c.sp*x}const r=sp/Math.max(.2,cs);const Tc=T/Math.pow(Math.max(.12,r),r>1?.55:.5);this.ph=(this.ph+dt/Tc)%1;const o=sample(w,this.ph,this.o);
  // 歩はばを 本当の 速さに 合わせる（足が すべらない）
  const c=Math.cos(this.turn),s=Math.sin(this.turn);const vx=vl*c-vf*s,vy=vf*c+vl*s;/* 腰の 向きから 見た 速さ */const U=Math.hypot(ux,uy)||1e-3,V=sp||1e-3;const k2=V*Tc/(U*T);const a0=ux/U,a1=uy/U,b0=vx/V,b1_=vy/V;
  for(const p of[15,25]){const x=o[p],z=o[p+2],al=(x*a0+z*a1)*k2,pe=x*a1-z*a0;o[p]=al*b0+pe*b1_;o[p+2]=al*b1_-pe*b0}
  this.w=w;this.my=my;this.Tc=Tc;this.sp=sp;return o}}
