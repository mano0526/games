// 絵を描く道具。点の列から なめらかな形を作り、下地 → 影（やわらかい縁）→ 光 → 細い線 の順に置く
export const rad=d=>d*Math.PI/180;
export function hex(c){if(Array.isArray(c))return c;if(c[0]==='r')return c.match(/\d+/g).slice(0,3).map(Number);if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]}
export const mix=(a,b,t)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`};
export const mixh=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
export const al=(c,a)=>{c=hex(c);return`rgba(${c[0]},${c[1]},${c[2]},${a})`};
// 点 [x,y] は なめらか、[x,y,1] は かど
const TN={v:.34};export const setTen=v=>TN.v=v; // 小さいほど 角ばる
export function samp(p,closed=true,k=10){const n=p.length,out=[];const g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];const m=closed?n:n-1;for(let i=0;i<m;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);const t=TN.v;const d1=Math.hypot(c[0]-b[0],c[1]-b[1]);
  let m1=b[2]?[0,0]:[(c[0]-a[0])*t,(c[1]-a[1])*t],m2=c[2]?[0,0]:[(d[0]-b[0])*t,(d[1]-b[1])*t];const lim=v=>{const l=Math.hypot(...v),x=d1*1.1;return l>x?[v[0]*x/l,v[1]*x/l]:v};m1=lim(m1);m2=lim(m2);if(b[2]&&!c[2]){m1=[(c[0]-b[0])*.6,(c[1]-b[1])*.6]}if(c[2]&&!b[2]){m2=[(c[0]-b[0])*.6,(c[1]-b[1])*.6]}if(b[2]&&c[2]){m1=m2=[c[0]-b[0],c[1]-b[1]]}
  const s=Math.max(3,Math.min(k*3,Math.round(d1/6)+2));for(let j=0;j<s;j++){const u=j/s,u2=u*u,u3=u2*u;const h1=2*u3-3*u2+1,h2=u3-2*u2+u,h3=-2*u3+3*u2,h4=u3-u2;out.push([h1*b[0]+h2*m1[0]+h3*c[0]+h4*m2[0],h1*b[1]+h2*m1[1]+h3*c[1]+h4*m2[1]])}}
 if(!closed)out.push([p[n-1][0],p[n-1][1]]);return out}
export function path(pts,closed=true){const s=samp(pts,closed),P=new Path2D();s.forEach((q,i)=>i?P.lineTo(q[0],q[1]):P.moveTo(q[0],q[1]));if(closed)P.closePath();return P}
// 太さの変わる線。tp=両はしの細さ
export function line(g,pts,w,c,o={}){const s=samp(pts,!!o.closed,12);if(o.closed)s.push(s[0]);const n=s.length;let L=0;const d=[0];for(let i=1;i<n;i++){L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);d.push(L)}if(!L)return;const a=[],b=[];const t0=o.a??.15,t1=o.b??.15;for(let i=0;i<n;i++){const p=s[Math.max(0,i-1)],q=s[Math.min(n-1,i+1)];let nx=-(q[1]-p[1]),ny=q[0]-p[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const u=d[i]/L;let k;if(o.closed)k=.72+.42*Math.max(0,(nx*.5+ny*.85)*(o.flip?-1:1))+.10*Math.sin(u*21+1);else{const pk=o.pk??.5;k=u<pk?t0+(1-t0)*Math.pow(Math.sin(u/pk*Math.PI/2),.8):t1+(1-t1)*Math.pow(Math.sin((1-u)/(1-pk)*Math.PI/2),.8)}const r=w*k/2;a.push([s[i][0]+nx*r,s[i][1]+ny*r]);b.push([s[i][0]-nx*r,s[i][1]-ny*r])}
 g.fillStyle=c;g.beginPath();if(o.closed){a.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();b.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill('evenodd')}else{a.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));for(let i=b.length-1;i>=0;i--)g.lineTo(...b[i]);g.closePath();g.fill()}}
const LT={x:.55,y:-.83};export function setLight(x,y){LT.x=x;LT.y=y}
const lw0={v:4.6};export const LW=lw0;
// 1つの形。c 下地 / s 影の色 / d 影の深さ / hl 光の縁 / ln 線 / sh 手で置く影 [[点,濃さ,ぼけ]] / in 中に描く関数
// INK.v=0：舞台の人と敵（同じ色味の 細い線・布のような やわらかい陰）／1：カードの絵（黒い ベタ影・固い2段の色）
export const INK={v:0,bk:'#0b0910'};
const lum=c=>{c=hex(c);return(c[0]*.3+c[1]*.59+c[2]*.11)/255};
export const sat=(c,k)=>{c=hex(c);const l=c[0]*.3+c[1]*.59+c[2]*.11;return'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,l+(v-l)*k))).toString(16).padStart(2,'0')).join('')};
let GR=null;function grain(g){if(!GR){const c=new OffscreenCanvas(192,192),q=c.getContext('2d'),r=rng(7);for(let i=0;i<700;i++){const x=r()*192,y=r()*192,l=6+r()*22,k=r();q.strokeStyle=k<.5?`rgba(255,250,235,${.015+r()*.04})`:`rgba(6,4,16,${.02+r()*.05})`;q.lineWidth=.8+r()*1.3;for(const dx of[0,-192])for(const dy of[0,-192]){q.beginPath();q.moveTo(x+dx,y+dy);q.quadraticCurveTo(x+dx+2,y+dy+l*.5,x+dx-1+r()*2,y+dy+l);q.stroke()}}GR=c}return g.createPattern(GR,'repeat')}
export function shape(g,pts,o){const P=pts instanceof Path2D?pts:path(pts);const T=g.getTransform(),sc=Math.hypot(T.a,T.b);const ang=Math.atan2(T.b,T.a)*(T.a*T.d-T.b*T.c<0?-1:1);const fl=(T.a*T.d-T.b*T.c)<0?-1:1;let lx=LT.x*fl,ly=LT.y;{const c=Math.cos(-ang),s=Math.sin(-ang);[lx,ly]=[lx*c-ly*s,lx*s+ly*c]}
 const K=INK.v;const base=K?sat(o.c,1.12):sat(o.c,.86);const s0=o.s||mixh(o.c,'#1c1430',.5);const sd=K?mixh(s0,o.c,.22):mixh(sat(s0,.85),mixh(base,'#0c0c1a',.58),.5),dp=o.d??14;
 g.save();if(o.g){const q=g.createLinearGradient(...o.g[0]);o.g[1].forEach(([t,c])=>q.addColorStop(t,c));g.fillStyle=q}else g.fillStyle=base;g.fill(P);g.clip(P);
 const pt_=pts instanceof Path2D?null:samp(pts);let bb=o.bb;if(pt_){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of pt_){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}bb=[x0,y0,x1,y1]}
 const box=(f)=>{g.fillStyle=f;if(bb)g.fillRect(bb[0]-9,bb[1]-9,bb[2]-bb[0]+18,bb[3]-bb[1]+18);else g.fillRect(-900,-900,1800,1800)};
 const inv=(dx,dy,col,a)=>{g.save();g.globalAlpha=a;g.fillStyle=col;const Q=new Path2D();Q.rect(-4000,-4000,8000,8000);Q.addPath(P,new DOMMatrix([1,0,0,1,dx,dy]));g.fill(Q,'evenodd');g.restore()};
 if(K){ // 固い 2段：中の影 → 黒い ベタ。光は 細い 切れはし
  if(dp>1){inv(lx*dp*2.4,ly*dp*2.4,sd,1);if(dp>4){const k=dp*1.15;inv(lx*k,ly*k,INK.bk,.94)}}
  if(dp>9&&pt_&&o.br!==0){let h=0;for(const q of pt_)h=(h*31+Math.round(q[0]*3)*7+Math.round(q[1]*3))|0;const R=rng(h),n=pt_.length;let cw=0;for(let i=0;i<n;i++){const q=pt_[i],e=pt_[(i+1)%n];cw+=q[0]*e[1]-e[0]*q[1]}const sg=cw>0?1:-1;let L=0;for(let i=0;i<n;i++){const q=pt_[i],e=pt_[(i+1)%n],dx=e[0]-q[0],dy=e[1]-q[1],l=Math.hypot(dx,dy);L+=l;if(!l||L<dp*1.9)continue;L=-R()*dp*3.2;const nx=-dy/l*sg,ny=dx/l*sg,k=nx*lx+ny*ly;if(k<.35)continue;const D=dp*1.1*k,len=dp*(.7+R()*R()*2.6),w=dp*(.28+R()*.5),x=q[0]+nx*D*.8,y=q[1]+ny*D*.8;g.fillStyle=INK.bk;g.beginPath();g.moveTo(x-dx/l*w,y-dy/l*w);g.lineTo(x+nx*len*.8+lx*len*.35,y+ny*len*.8+ly*len*.35);g.lineTo(x+dx/l*w,y+dy/l*w);g.fill()}}
  if(o.hl!==0){const k=Math.max(1.6,Math.min(9,dp*.34));inv(-lx*k,-ly*k,o.hc||mixh(base,'#fff4d0',.62),Math.min(1,(o.hl??.6)*1.5))}}
 else if(dp){
  if(bb&&dp>4){const cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2,r=Math.abs(lx)*(bb[2]-bb[0])/2+Math.abs(ly)*(bb[3]-bb[1])/2;const G=g.createLinearGradient(cx+lx*r,cy+ly*r,cx-lx*r,cy-ly*r);G.addColorStop(0,al(mixh(base,'#fff0cc',.3),.4));G.addColorStop(.4,al(base,0));G.addColorStop(1,al(sd,.78));box(G)}
  g.save();g.filter=`blur(${Math.min(5,dp*.16)*sc}px)`;inv(lx*dp*1.7,ly*dp*1.7,sd,.62);g.restore();inv(lx*dp*.62,ly*dp*.62,mixh(sd,'#08070f',.3),.55);
  if(o.hl!==0){const k=Math.max(1,Math.min(3.4,dp*.13));inv(-lx*k,-ly*k,mixh(base,o.hc||'#fff0d0',.45),Math.min(.8,(o.hl??.5)*.9))}
  if(dp>5&&o.tx!==0){g.save();g.scale(1.25,1.25);box(grain(g));if(bb&&(bb[2]>800||bb[3]>800||bb[0]<-800))0;g.restore()}}
 for(const [p,a,b,c] of o.sh||[]){g.save();if(!K)g.filter=`blur(${Math.min(b??1.4,4)*sc}px)`;g.globalAlpha=K?.95:(a??.75)*.85;g.fillStyle=c||(K&&(a??.75)>.7?mixh(sd,INK.bk,.55):sd);g.fill(p instanceof Path2D?p:path(p));g.restore()}
 if(o.in)o.in(g);
 if(!K)for(const f of o.fd||[]){const w=(f.w||LW.v)*(f.k||1);line(g,f.map(q=>[q[0]+lx*-w*.9,q[1]]),w*3.2,al(sd,.55),{a:.1,b:.05,pk:.4});line(g,f.map(q=>[q[0]+lx*w*1.5,q[1]]),w*1.3,al(mixh(base,'#fff0d0',.35),.38),{a:.05,b:.05,pk:.45})}
 g.restore();
 if(o.ln!==0){const c=K?INK.bk:mixh(mixh(sd,base,.12),'#07060c',.55),W=(o.ln?o.ln*1.5:LW.v)*(K?1.15:.72);if(pts instanceof Path2D){g.strokeStyle=c;g.lineWidth=W*.8;g.stroke(P)}else if(o.open)line(g,pts,W,c,{a:.0,b:.0,pk:.5});else line(g,pts,W,c,{closed:true})}
 for(const f of o.fd||[])line(g,f,(f.w||LW.v)*(K?1.5:.72)*(f.k||1),K?INK.bk:(o.fc||mixh(sd,'#07060c',.45)),{a:.05,b:.05,pk:f.pk??.3})}
export const ell=(x,y,a,b,r=0)=>{const P=new Path2D();P.ellipse(x,y,a,b,r,0,7);return P};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 髪の1房：根元 a → 先 b、ふくらみ k、太さ w。S 字は k2
export function lock(a,b,w,k=0,k2=0,o={}){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;const P=(t,off)=>{const c=Math.sin(t*Math.PI)*k+Math.sin(t*Math.PI*2)*k2;return[a[0]+dx*t+nx*(c+off),a[1]+dy*t+ny*(c+off)]};const W=t=>w*(o.r??.8)*(1-t)+w*Math.sin(Math.min(1,t*1.15)*Math.PI)*.55;const L=[],R=[];for(const t of[0,.25,.5,.75,.9]){L.push(P(t,W(t)/2));R.push(P(t,-W(t)/2))}const tip=P(1,0);return[[...L[0],1],...L.slice(1),[...tip,1],...R.slice(1).reverse(),[...R[0],1]]}

// 髪の房を描く。根元の線は出さず、光は 房ごとの 短いすじ
export function tuft(g,H,a,b,w,k=0,k2=0,o={}){const p=lock(a,b,w,k,k2,o);const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;const at=(t,off)=>{const c=Math.sin(t*Math.PI)*k+Math.sin(t*Math.PI*2)*k2;return[a[0]+dx*t+nx*(c+off),a[1]+dy*t+ny*(c+off)]};
 shape(g,p,{c:H.c,s:H.s,hc:H.hc,d:o.d??5,hl:.45,ln:o.ln??2.1,open:1,lc:H.l||mixh(H.s,'#1a0c22',.35),in(g){if(o.root!==0){const G=g.createLinearGradient(...a,...at(.4,0));G.addColorStop(0,al(H.s,.55));G.addColorStop(1,al(H.s,0));g.fillStyle=G;g.fillRect(-500,-500,1000,1000)}
  const h=o.h??.36;if(h){g.fillStyle=al(H.hc,(o.ha??.5)*.6);const r=w*.17,q=o.hw??.17;for(const[u,v,z]of[[-.2,.6,1],[.04,.42,.72],[.3,.3,.5]]){const c0=at(h-q*z,w*u),c1=at(h+q*z*1.25,w*u),c2=at(h,w*u+r*v),c3=at(h,w*u-r*v);g.fill(path([[...c0,1],c2,[...c1,1],c3]))}}
  if(o.st!==0)line(g,[at(.1,w*.1),at(.5,w*.12),at(.86,0)],1.5,al(H.s,.55),{a:.05,b:.05})}})}
