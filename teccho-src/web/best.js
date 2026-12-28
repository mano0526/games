// この試合の 一番：ずっと 直前10秒を 書きとめておき、いちばん 良い撃破の 場面だけを 残す（画面なし）
const KEY=['x','y','z','vx','vy','vz','yaw','pitch','crouch','sprint','sl','mlT','gT','rl','rd','w','air','alive','adsK','li','cr','tlt'];
const NUM=8;// ここまでは 間を なめらかに つなぐ
export class Best{
 constructor(){this.reset()}
 reset(){this.F=[];this.E=[];this.P=null;this.clip=null;this.ks=new Map()}
 frame(G){const L=this.F;if(L.length&&G.t-L[L.length-1].t<1/50)return;L.push({t:G.t,tide:G.tide,sq:G.sq,m:G.men.map(m=>{const a=KEY.map(k=>m[k]);a.push(m.gh?m.gh.t:-1,m.vault?1:0,m.name);return a})});while(L.length&&L[0].t<G.t-10)L.shift();while(this.E.length&&this.E[0].t<G.t-10)this.E.shift();if(this.P&&G.t>=this.P.t1)this.cut()}
 cut(){const P=this.P;if(!P)return;this.P=null;const f=this.F.filter(q=>q.t>=P.t0&&q.t<=P.t1+.05);if(f.length<20)return;this.clip={...P,F:f,E:this.E.filter(q=>q.t>=P.t0&&q.t<=P.t1)}}
 ev(k,e,G){if(k==='fire')this.E.push({t:G.t,k,e:{m:e.m,o:e.o,hits:e.hits.map(h=>({p:h.p,dir:h.dir,d:h.d,man:h.man,w:h.w&&{n:h.w.n,k:h.w.k}}))}});else if(k==='pop')this.E.push({t:G.t,k,e:{...e,g:{...e.g}}});else if(k==='kill'){this.E.push({t:G.t,k,e:{...e}});const b=e.by;if(!b||b===e.e||b.team===e.e.team)return;const L=this.ks.get(b)||[];L.push({t:G.t,v:e.e,head:e.head?1:0,d:e.d||0,ml:e.melee?1:0,bk:e.back?1:0,boom:e.boom?1:0});while(L.length&&(L[0].t<G.t-6.5||L.length>1&&L[1].t-L[0].t>4.2))L.shift();this.ks.set(b,L);
   const n=L.length,s=[0,1,4,8,13,19][Math.min(5,n)]+L.reduce((a,q)=>a+q.head*1.2+q.ml*2+q.bk+Math.min(q.d,45)/18,0)+(b===G.me?4:b.team===0?.6:0)+(b.hp<25?1.2:0);
   if(this.P&&this.P.by===b&&this.P.s<=s||s>Math.max(this.P?this.P.s:0,this.clip?this.clip.s:0)){if(this.P&&this.P.by!==b)this.cut();this.P={by:b,name:b.name,s,n,ks:L.slice(),t0:L[0].t-1.9,t1:G.t+1.15}}}}
 // 再生の 前の 姿を とっておき、終わったら もどす（もどさないと、前の 命の 銃を 持ったまま 計算が つづいて 止まる）
 keep(G){return{tide:G.tide,sq:G.sq,m:G.men.map(m=>[m,KEY.map(k=>m[k]),m.gh,m.vault])}}
 back(G,s){G.tide=s.tide;G.sq=s.sq;for(const [m,v,gh,vt] of s.m){KEY.forEach((k,i)=>m[k]=v[i]);m.gh=gh;m.vault=vt}}
 // 時刻 t の 姿を 人に あてはめる
 put(c,t,men){const F=c.F;let i=c.i||0;while(i<F.length-2&&F[i+1].t<=t)i++;c.i=i;const a=F[i],b=F[i+1]||a,u=b.t>a.t?Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t))):0;a.m.forEach((p,j)=>{const m=men[j],q=b.m[j];if(!m)return;const far=Math.hypot(p[0]-q[0],p[2]-q[2])>1.5;KEY.forEach((k,n)=>{if(n<NUM&&!far){let d=q[n]-p[n];if(k==='yaw'){while(d>Math.PI)d-=6.2831853;while(d<-Math.PI)d+=6.2831853}m[k]=p[n]+d*u}else m[k]=p[n]});const g=p[KEY.length];m.gh=g>=0?{t:g,k:'f'}:null;m.vault=null;m.air=m.air||!!p[KEY.length+1]});return a}
}
