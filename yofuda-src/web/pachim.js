// 待合の パチンコ：玉の 動きと 決まりだけ（画面なし）。長さは cm、盤の まん中が 原点、y が 上
// 隠れた くじは ない。玉の 強さと、羽根を 開く 時だけで きまる
export const R=19.2,BR=.55,GRV=520,PITCH=.6,PIN=.11,CMAX=5,WO=.24,WR=.8,HX=4.4,HY=7.4,WL=5.35,CY=-.6,CR=3.0,FLR=-5.6,REL=2.23,RI=17.75;
// 台の せいかく：tw 月の くぼみの 広さ（ラジアンの 半分）・per 月が 1回りする 秒・pay 羽根に 入った 1玉の もどり・max 大当たりの 回数・fl 1回ぶんの 羽根
export const TYPE=[{n:'おぼろ月',s:'月が 入りやすい。大当たりは 5回まで',tw:.20,tr:.36,per:3.6,pay:7,max:5,fl:6},{n:'あらくれ月',s:'月は きびしい。大当たりは 10回まで つづく',tw:.15,tr:.34,per:3.0,pay:8,max:10,fl:7}];
export const START=[[-9.4,-7.6],[9.4,-7.6],[0,-10.6]],SIDE=[[-14.6,-1.4],[14.6,-1.4]],MILL=[[-9.2,4.6],[9.2,4.6]],SPAY=1,TPAY=3,IPAY=2,RT=14;
// くぎ：左右 同じ
export const PINS=(()=>{const P=[],a=(x,y)=>{P.push([x,y]);if(Math.abs(x)>.01)P.push([-x,y])};
 for(const x of[1.05,3.0,4.9,6.8,8.7])a(x,14.6-x*x*.018);for(const x of[0,2.0,4.0,5.9,7.8,9.7])a(x,12.6-x*x*.016);
 a(11.3,12.3);a(12.9,10.6);a(14.3,8.8);a(11.0,9.4);a(12.6,7.4);
 for(const [x,y]of[[7.2,6.9],[11.3,5.6],[15.6,6.0],[13.6,4.2],[7.0,2.6],[8.4,1.6],[10.2,1.7],[11.9,1.9],[16.6,3.0]])a(x,y);
 for(const [x,y]of[[6.2,-.6],[7.9,-1.6],[9.6,-1.2],[11.4,-1.6],[12.9,-.3],[13.4,.4],[15.8,.4],[17.2,-.2]])a(x,y);
 for(const [x,y]of[[6.6,-3.6],[7.9,-4.9],[10.9,-4.9],[12.2,-3.8],[13.7,-4.6],[15.4,-4.8],[8.66,-6.3],[10.14,-6.3],[9.4,-4.5],[7.0,-6.0],[11.9,-6.2],[5.6,-7.2]])a(x,y);
 for(const [x,y]of[[.82,-9.3],[2.7,-8.6],[4.2,-8.4],[6.0,-9.8],[7.5,-10.6],[12.0,-9.2],[13.6,-8.2],[3.0,-11.6],[4.8,-12.2],[9.2,-11.8],[11.0,-11.4]])a(x,y);return P})();
const G=2.2,GN=20,GRID=(()=>{const g=Array.from({length:GN*GN},()=>[]);PINS.forEach((p,i)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=Math.floor(p[0]/G)+10+a,y=Math.floor(p[1]/G)+10+b;if(x>=0&&y>=0&&x<GN&&y<GN)g[y*GN+x].push(p)}});return g})();
const ease=k=>k*k*(3-2*k);
export class Board{
 constructor(ty=0,rnd=Math.random){this.t=TYPE[ty];this.ty=ty;this.rnd=rnd;this.B=[];this.ev=[];this.c=0;this.w=0;this.wt=0;this.a=0;this.fire=0;this.pw=.5;this.cd=0;this.rd=0;this.rt=0;this.v=0;this.win=0;this.mill=[0,0];this.mv=[0,0];this.acc=0;this.T=0;this.got=0}
 // 玉を 1つ。強さ 0〜1
 shot(p=this.pw){const n=(this.rnd()+this.rnd()+this.rnd()-1.5)*2.0;this.B.push({q:3.93,s:158+72*p+n,x:0,y:0,vx:0,vy:0,m:1,t:0})}
 // 羽根を 開く
 open(){if(this.c<=0||this.wt>0)return 0;this.c--;this.wt=this.wo=this.rd?WR:WO;this.ev.push(['open']);return 1}
 get wing(){const t=this.wt;return t<=0?0:t>this.wo-.06?ease((this.wo-t)/.06):t<.07?ease(t/.07):1}
 step(dt){this.acc=Math.min(.12,this.acc+dt);const h=1/600;while(this.acc>=h){this.acc-=h;this.h(h)}}
 h(h){this.T+=h;this.a=(this.a+h*Math.PI*2/this.t.per)%(Math.PI*2);if(this.wt>0)this.wt=Math.max(0,this.wt-h);this.cd-=h;const w=this.rd?this.t.tr:this.t.tw;this.w+=(w-this.w)*Math.min(1,h*6);
  if(this.rd){this.rt-=h;// 大当たりの あいだ：時間内に もう1度 月へ 入れると つぎの 回へ
   if(this.v&&this.B.every(b=>b.m!==2)&&this.wt<=0){this.v=0;if(this.rd<this.t.max){this.rd++;this.rt=RT;this.c=Math.max(this.c,this.t.fl);this.ev.push(['round',this.rd])}else this.fin()}
   else if((this.rt<=0||this.c<=0&&this.wt<=0)&&!this.v&&this.B.every(b=>b.m!==2)&&this.wt<=0)this.fin()}
  const wg=this.wing,an=[Math.PI-.60+(-Math.PI+1.28)*wg,0];for(let i=0;i<2;i++){this.mill[i]+=this.mv[i]*h;this.mv[i]*=1-h*.8}
  for(const b of this.B){b.t+=h;if(b.m===1){b.s-=(GRV*-Math.cos(b.q)+b.s*.06)*h;b.q-=b.s/(R-BR)*h;b.x=(R-BR)*Math.cos(b.q);b.y=(R-BR)*Math.sin(b.q);if(b.q<REL){b.m=0;b.vx=b.s*Math.sin(b.q);b.vy=-b.s*Math.cos(b.q)}else if(b.s<0&&b.q>3.9){b.dead=1;this.ev.push(['back'])}continue}
   if(b.m===3){b.dead=(b.k-=h)<0;continue}
   b.vy-=GRV*h;b.x+=b.vx*h;b.y+=b.vy*h;
   // 外の 丸い 壁（左の 入口は 逆もどり しない）
   let d=Math.hypot(b.x,b.y);if(d>R-BR){const nx=b.x/d,ny=b.y/d,vn=b.vx*nx+b.vy*ny;b.x=nx*(R-BR);b.y=ny*(R-BR);if(vn>0){const e=vn>40?.35:0;b.vx-=nx*vn*(1+e);b.vy-=ny*vn*(1+e)}if(b.x>14.2&&b.y>9&&b.y<13&&b.vx*ny-b.vy*nx>30){b.vx=-b.vx*.35;b.vy=-b.vy*.35}}
   // 左の 通り道との しきり
   if(d>RI-BR&&b.x<0){const a=Math.atan2(b.y,b.x);if(a>2.29||a<-2.35){const nx=b.x/d,ny=b.y/d,vn=b.vx*nx+b.vy*ny;b.x=nx*(RI-BR);b.y=ny*(RI-BR);if(vn>0){b.vx-=nx*vn*1.35;b.vy-=ny*vn*1.35}}}
   if(b.y<-15.4){b.dead=1;this.ev.push(['out']);continue}
   if(b.m===2){this.inn(b);continue}
   for(const p of GRID[(Math.floor(b.y/G)+10)*GN+Math.floor(b.x/G)+10]||[])this.pin(b,p[0],p[1],PIN,.50);
   for(let i=0;i<2;i++){const [mx,my]=MILL[i],x=b.x-mx,y=b.y-my;if(x*x+y*y<2.4&&this.pin(b,mx,my,1.0,.35)){const L=Math.hypot(x,y),s=(b.vx*-y+b.vy*x)/L;this.mv[i]=s/1.1;b.vx+=(this.rnd()-.5)*24}}
   // 羽根：左右の 板。閉じると 屋根、開くと 受け口
   for(const s of[-1,1]){const t=an[0],ex=s*(HX+Math.cos(t)*WL),ey=HY+Math.sin(t)*WL;this.seg(b,s*HX,HY,ex,ey,.16,.30)}
   if(Math.abs(b.x)<HX&&b.y<HY+.2&&b.y>HY-3){b.m=2;this.pay(this.rd?this.t.pay:IPAY,'in',b);continue}
   // まん中の 箱の 外がわ
   if(b.y<HY&&b.y>FLR-.4){const w=HX+.35+BR;if(Math.abs(b.x)<w){const s=b.x<0?-1:1;b.x=s*w;if(b.vx*s<0)b.vx*=-.35}}else if(Math.abs(b.x)<HX+.35&&b.y<=FLR-.4&&b.y>FLR-.4-BR){b.y=FLR-.4-BR;if(b.vy>0)b.vy*=-.3}
   for(let i=0;i<3;i++){const p=START[i];if(Math.abs(b.x-p[0])<.46&&Math.abs(b.y-p[1])<.35&&b.vy<0){b.dead=1;if(this.c<(this.rd?9:CMAX))this.c++;this.pay(SPAY,'start',b);this.ev.at(-1).push(i);break}}
   for(let i=0;i<2;i++){const p=SIDE[i];if(!b.dead&&Math.abs(b.x-p[0])<.75&&Math.abs(b.y-p[1])<.35&&b.vy<0){b.dead=1;this.pay(TPAY,'side',b);break}}}
  const L=this.B;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.m===1||b.m===1||a.m===3||b.m===3||a.m!==b.m)continue;const x=b.x-a.x,y=b.y-a.y,q=x*x+y*y;if(q<4*BR*BR&&q>1e-6){const d=Math.sqrt(q),nx=x/d,ny=y/d,o=(2*BR-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const k=v*.8;a.vx+=nx*k;a.vy+=ny*k;b.vx-=nx*k;b.vy-=ny*k}}}
  for(const b of L)if(b.t>14)b.dead=1;if(L.some(b=>b.dead))this.B=L.filter(b=>!b.dead)}
 // 箱の 中：じょうご → 回る 月
 inn(b){for(const s of[-1,1])this.seg(b,s*HX,HY-.6,s*1.35,HY-2.7,.12,.28);const w=HX-BR;if(Math.abs(b.x)>w){const s=b.x<0?-1:1;b.x=s*w;if(b.vx*s>0)b.vx*=-.3}if(b.y<FLR+BR){b.dead=1;this.ev.push(['miss']);return}
  if(this.pin(b,0,CY,CR,.34)){const a=Math.atan2(b.y-CY,b.x);let d=Math.abs(a-this.a);d=Math.min(d,Math.PI*2-d);if(!b.n){b.n=this.T;this.ev.push(['tap',b.x,b.y])}if(d<this.w&&b.y>CY&&(this.rd||this.T-b.n<.12)){b.m=3;b.k=1.0;b.x=b.y=0;this.hit()}else{const ny=(b.y-CY)/CR,nx=b.x/CR,w=Math.PI*2/this.t.per*CR;b.vx+=-ny*w*.10;b.vy+=nx*w*.10;if(Math.abs(b.x)<.05)b.vx+=(this.rnd()-.5)*20}}}
 hit(){if(this.ghost)return;if(this.rd){if(this.v){return}this.v=1;this.ev.push(['v',this.rd]);return}this.rd=1;this.rt=RT;this.v=0;this.win=0;this.c=Math.max(this.c,this.t.fl);this.ev.push(['jack'])}
 fin(){this.ev.push(['end',this.rd,this.win]);this.rd=0;this.v=0;this.rt=0;this.c=Math.min(this.c,1)}
 pay(n,k,b){this.got+=n;if(this.rd)this.win+=n;this.ev.push([k,n,b.x,b.y])}
 pin(b,x,y,r,e){const dx=b.x-x,dy=b.y-y,q=dx*dx+dy*dy,m=r+BR;if(q>=m*m||q<1e-9)return 0;const d=Math.sqrt(q),nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;b.x=x+nx*m;b.y=y+ny*m;if(v<0){if(v<-40&&r<.5)this.ev.push(['pin',-v]);b.vx-=nx*v*(1+e);b.vy-=ny*v*(1+e);if(r<.5)b.vx+=(this.rnd()-.5)*9}return 1}
 seg(b,x0,y0,x1,y1,r,e){const ux=x1-x0,uy=y1-y0;let t=((b.x-x0)*ux+(b.y-y0)*uy)/(ux*ux+uy*uy);t=t<0?0:t>1?1:t;return this.pin(b,x0+ux*t,y0+uy*t,r+(r<.5?0:0),e)}
}
