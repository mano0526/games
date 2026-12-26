// 決着のもう一度：直前の 数秒の 控えと 操作を 持っておき、さいごの 一撃だけを 近くから ゆっくり 計算し直す（画面は 知らない）
import {Match} from './sim.js';
const lerp=(a,b,k)=>a+(b-a)*k;
export class Reel{
 constructor(run){this.run=run;this.n=0;this.S=[];this.I=[];this.h={};this.k=null;}
 // 試合を 1コマ 進める 直前と 直後に 呼ぶ
 before(M,inp){if(this.k?.fin)return;if(this.n%30===0){this.S.push({n:this.n,s:M.snap()});if(this.S.length>10)this.S.shift();}this.I.push(inp);if(this.I.length>330)this.I.shift();this.n++;}
 after(M){if(this.k?.fin)return;let q=0;for(const e of M.ev){if(e.k==='hit')this.h[e.o]={n:this.n-1,f:e.f,id:e.id,edge:e.edge,key:M.f[e.f].key};else if(e.k==='ko'){this.k={n:this.n-1,o:e.f,by:e.by};q=1;}else if(e.k==='over'&&q)this.k.fin=1;}}
 // オンライン：たしかに なった 控えと 操作（roll.js）から 作る
 static of(R){const q=new Reel({pl:R.pl,opt:R.o0}),a=Math.max(0,R.F-330);q.n=R.F;q.I=R.T.slice(a,R.F);q.S=[...R.S].filter(v=>v[0]%30===0&&v[0]<=R.kc).sort((x,y)=>x[0]-y[0]).map(([n,s])=>({n,s}));q.h=R.lh;q.k=R.lk;return q;}
 // 見せる物が なければ null（自分で 落ちた・当たってから 長く 粘った）
 cut(){const k=this.k,h=k?.fin&&this.h[k.o];if(!h||k.by!==h.f||k.n-h.n>120)return null;const from=h.n-34,s=[...this.S].reverse().find(q=>q.n<=from);if(!s)return null;return new Cut(this,s,h,k,from);}
}
export class Cut{
 constructor(R,s,h,k,from){this.R=R;this.h=h;this.k=k;const M=this.M=new Match(R.run.pl,{...R.run.opt});M.load(s.s);this.i=s.n;this.off=R.n-R.I.length;while(this.i<from)this.one();this.from=from;this.to=Math.min(k.n-1,h.n+78);this.a=1;this.t=0;this.c=null;this.keep();}
 one(){this.M.ev.length=0;this.M.step(this.R.I[this.i-this.off]);this.i++;}
 keep(){this.p=this.M.f.map(f=>({x:f.x,y:f.y,t:f.t,st:f.st}));this.q=this.p;}
 // 当たる 直前から ゆっくり、とんでいく所は だんだん もとの 速さへ
 get sp(){const d=this.i-this.h.n;return d<-9?1:d<1?.26:d<18?.42:Math.min(1,.42+(d-18)*.03);}
 // 1コマぶん。起きた事を 返す。おわりなら null
 step(){this.t++;this.back();this.a+=this.sp;const L=[];while(this.a>=1){if(this.i>=this.to)return null;this.a--;this.p=this.M.f.map(f=>({x:f.x,y:f.y,t:f.t,st:f.st}));this.one();L.push(...this.M.ev);this.M.ev.length=0;}this.mid();return L;}
 // 計算の コマの 間を なめらかに つなぐ（描く間だけ 場所を ずらし、次の 計算の 前に もどす）
 mid(){this.q=this.M.f.map((f,i)=>{const p=this.p[i],q={x:f.x,y:f.y,t:f.t,st:f.st};if(Math.abs(f.x-p.x)+Math.abs(f.y-p.y)<4){f.x=lerp(p.x,f.x,this.a);f.y=lerp(p.y,f.y,this.a);if(p.st===f.st&&f.t===p.t+1)f.t=p.t+this.a;}return q;});this.z=1;}
 back(){if(this.z){this.M.f.forEach((f,i)=>{f.x=this.q[i].x;f.y=this.q[i].y;f.t=this.q[i].t;});this.z=0;}}
 // カメラ：当たるまでは 2人の 間、そのあとは とばされた人を 追って ひく
 cam(tall){const f=this.M.f[this.h.f],o=this.M.f[this.k.o],d=this.i-this.h.n,k=Math.max(0,Math.min(1,(d-4)/26)),e=k*k*(3-2*k),mx=(f.x+o.x)/2,my=(f.y+o.y)/2+.95,w={x:lerp(mx,o.x*.8+f.x*.2,e),y:lerp(my,Math.max(-5,Math.min(13.5,o.y+1.1)),e),d:lerp(Math.max(7.6,Math.abs(f.x-o.x)*2.2+4)*(tall?1.5:1),tall?21:15,e)};const c=this.c||(this.c={...w}),q=this.t<2?1:.16+.26*e;for(const n in w)c[n]=lerp(c[n],w[n],q);return c;}
}
