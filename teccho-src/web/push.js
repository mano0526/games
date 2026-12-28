// 荷車（mode 'push'、役割戦だけ）：まん中の 荷車の そばに 立つ → 相手の 陣地へ 進む。両方の 組が いると 止まる。
// 奥まで 運べば 勝ち。時間が 切れたら、遠くまで 運んだ 組の 勝ち（負けている 組が 荷車に さわっている 間は つづく）
// 画面も 通信も 知らない。s＝まん中からの 道のり（＋ が 組1の 陣地の 方。部屋主の 組で 数える）
import {cl} from './phys.js';
// 道：まん中 → 組0の 陣地。左右は 同じ形なので 片方だけ 書く（test/cartway.mjs で 計算して、段と はばを 確かめた）
export const WAY={pier:[[0,0,7.2],[-1.7,0,8.3],[-5.7,0,5.3],[-6.7,0,5.3],[-13.2,0,6.8],[-14.2,0,3.3]],funa:[[0,0,-6.9],[-4.2,0,-6.7],[-18.2,0,-2.7]],slope:[[0,5.2,-5],[-1,5.2,-5],[-9,5.2,-3.5],[-19.5,5.2,-6],[-22.5,5.2,-7]]};
export const CT={r:3,v:[0,.92,1.25]/* 1人・2人で 押す 速さ m/秒（道の 半分が 18m の時。長い 道は 速く）*/,hx:.62,hy:.62,hz:.86,top:1.24,late:1.6,max:45};
export const pushOk=C=>!!WAY[C&&C.map];
export class Cart{
 constructor(G){this.G=G;const W=WAY[G.C.map];this.P=[...W.slice(1).reverse(),...W.slice(1).length?[W[0]]:[],...W.slice(1).map(p=>[-p[0],p[1],p[2]])];this.D=[0];for(let i=1;i<this.P.length;i++)this.D.push(this.D[i-1]+Math.hypot(this.P[i][0]-this.P[i-1][0],this.P[i][2]-this.P[i-1][2]));this.L=this.D[this.D.length-1]/2;
  this.s=0;this.best=[0,0];this.pu=-1;this.con=0;this.n=[0,0];this.ot=0;this.lt=0;this.v=0;this.f=1;this.tg=null;
  this.Z={n:'荷車',x:0,y:0,z:0,r:CT.r,own:-1,v:0,by:[0,0],con:0,cart:1};this.b={x:0,y:0,z:0,hx:CT.hx,hy:CT.hy,hz:CT.hz,c:1,s:0,ct:1,wl:{id:-1,k:'cart'}};this.rx=1e9;this.put()}
 // 道の上の 場所と 向き（曲がり角は 前後の 点で なめらかに）
 pt(s){const d=cl(s+this.L,0,this.L*2),D=this.D;let i=1;while(i<D.length-1&&D[i]<d)i++;const a=this.P[i-1],b=this.P[i],t=(d-D[i-1])/((D[i]-D[i-1])||1);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
 at(s){const p=this.pt(s),a=this.pt(s-.8),b=this.pt(s+.8);return {x:p[0],y:p[1],z:p[2],dx:b[0]-a[0],dz:b[2]-a[2]}}
 put(){const q=this.at(this.s),b=this.b,ph=this.G.ph,l=Math.hypot(q.dx,q.dz)||1;this.q=q;b.c=q.dz/l;b.s=q.dx/l;/* 箱の 奥が 進む 向き */b.x=q.x;b.z=q.z;b.y=q.y+CT.hy+.02;b.lo=q.y;b.hi=q.y+CT.top;Object.assign(this.Z,{x:q.x,y:q.y,z:q.z});
  if(Math.hypot(b.x-this.rx,b.z-this.rz)>.4||!ph.W||!ph.W.includes(b)){if(ph.W&&ph.W.includes(b))ph.unwall(b);ph.wall(b);this.rx=b.x;this.rz=b.z;if(this.G.sk)this.G.sk.nv()}}
 rm(){if(this.G.ph.W&&this.G.ph.W.includes(this.b))this.G.ph.unwall(this.b)}
 // 画面の 側の 数：自分の 組が どこまで（0〜1）。k 0＝自分の組
 far(k){return cl(this.best[this.f>0?k:1-k]/this.L,0,1)}
 pos(){return cl(this.s*this.f/this.L,-1,1)}
 near(m){return m.alive&&!m.dn&&Math.hypot(m.x-this.q.x,m.z-this.q.z)<CT.r&&Math.abs(m.y-this.q.y)<1.5}
 step(dt){const G=this.G,n=[0,0];for(const m of G.men)if(this.near(m)){n[m.team]++;m.cpT=(m.cpT||0)+dt;if(m.cpT>=5){m.cpT-=5;m.cap++;if(G.sk)G.sk.gain(m,3)}}this.n=n;const con=n[0]&&n[1]?1:0,pu=con||!n[0]&&!n[1]?-1:n[0]?0:1;
  if(pu!==this.pu){if(pu>=0)G.ev('cart',{q:'go',t:pu});this.pu=pu}if(con&&!this.con)G.ev('cart',{q:'con'});this.con=con;this.v=pu<0?0:(pu?-1:1)*CT.v[Math.min(2,n[pu])]*this.L/18;
  if(this.v){this.s=cl(this.s+this.v*dt,-this.L,this.L);this.put();const k=this.s>0?0:1,d=Math.abs(this.s),o=this.best[k];if(d>o){this.best[k]=d;if(o<this.L/2&&d>=this.L/2)G.ev('cart',{q:'half',t:k})}}
  this.Z.con=con;this.Z.by=n;G.sc[0]=Math.floor(this.best[0]);G.sc[1]=Math.floor(this.best[1]);if(Math.abs(this.s)>=this.L-.01)G.end(this.s>0?0:1)}
 lead(){const d=this.best[0]-this.best[1];return Math.abs(d)<.3?-1:d>0?0:1}
 // 時間切れ：負けている 組（同じなら どちらでも）が さわっていれば つづく
 late(dt){const G=this.G,w=this.lead(),on=w<0?this.n[0]+this.n[1]>0:this.n[1-w]>0;this.lt+=dt;if(!this.ot&&on){this.ot=1;G.ev('cart',{q:'ot'})}this.gone=on?0:(this.gone||0)+dt;if(!this.ot||this.gone>CT.late||this.lt>CT.max)G.end(w);else this.step(dt)}
 // 通信：部屋主の 値 → 参加者（f＝自分の 組が 裏なら −1）
 pack(){return [this.s,...this.best,this.pu,this.con,this.ot,this.v].map(v=>Math.round(v*100)/100)}
 sync(a,fl){if(!Array.isArray(a)||a.length<7||!a.every(Number.isFinite))return;this.f=fl?-1:1;const L=this.L;this.tg=cl(a[0],-L,L);this.best=[cl(a[1],0,L),cl(a[2],0,L)];this.pu=a[3]<0?-1:fl?1-a[3]:a[3];this.con=this.Z.con=a[4]?1:0;this.ot=a[5]?1:0;this.v=cl(a[6],-2,2)}
 stepC(dt){if(this.tg===null)return;this.tg=cl(this.tg+this.v*dt,-this.L,this.L);const d=this.tg-this.s;if(Math.abs(d)<.002)return;this.s=Math.abs(d)>3?this.tg:this.s+d*Math.min(1,dt*6);this.put()}
}
