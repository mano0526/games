// できごと → 台詞。だれが いつ しゃべるか（しゃべりすぎない）
import {LINES} from './lines.js';import {CH} from './char.js';
// [優先, その台詞の 休み秒, 出る 割合]
const R={go:[3,999,1],fell:[5,6,1],up:[2,16,.55],yank:[3,9,.6],dangle:[4,7,.9],hold:[3,9,.7],call:[6,1.2,1],bell:[4,2,1],gate:[4,8,1],far:[3,5,1],carry:[5,4,1],top:[9,0,1],idle:[1,40,1],thx:[4,10,.8],slip:[5,5,1],wind:[3,16,.8],ice:[3,30,.8]};
const EX={fell:'d',yank:'o',dangle:'y',hold:'g',up:'w',bell:'w',gate:'s',far:'s',call:'s',top:'w',thx:'w',slip:'y',wind:'g',ice:'o',go:'s',carry:'o'};
export class Talk{
 constructor(P,au,show){this.p=P;this.au=au;this.show=show;this.L={};this.busy=P.who.map(()=>0);this.pr=P.who.map(()=>0);this.q=[];this.t=0;this.still=0;this.shelf=0;this.all=0;this.n_={}}
 say(i,k,delay=0){const r=R[k];if(!r||i==null||i<0||i>=this.p.who.length)return 0;const id=i+k;if(this.t-(this.L[id]??-99)<r[1])return 0;if(this.busy[i]>this.t&&this.pr[i]>=r[0])return 0;if(r[0]<4&&this.all>this.t)return 0;if(Math.random()>r[2])return 0;this.L[id]=this.t;this.q.push([this.t+delay,i,k]);this.busy[i]=this.t+delay+.6;this.pr[i]=r[0];return 1}
 tick(dt){this.t+=dt;for(const e of this.q)if(e[0]<=this.t){e[3]=1;this.out(e[1],e[2])}this.q=this.q.filter(e=>!e[3]);const s=this.p.s,go=s.go;let mv=0;for(const p of s.P)if(p.sp>.6||p.st!=='air'||!p.gr)mv=1;this.still=mv||!go?0:this.still+dt;if(this.still>14){this.still=0;this.say(Math.random()*s.P.length|0,'idle')}
  // 棚に ついた
  const S=s.W.shelf;for(let j=this.shelf+1;j<S.length;j++)if(s.P.every(p=>p.gr&&p.y>S[j].p[1]-.5&&p.y<S[j].p[1]+2.5&&Math.hypot(p.x-S[j].p[0],p.z-S[j].p[2])<4.5)){this.shelf=j;this.say(Math.random()*s.P.length|0,'far',.6);this.onshelf?.(j)}
  for(const p of s.P){if(p.wnd&&!p.way&&!p.w0)this.say(p.i,'wind');p.w0=p.wnd;if(p.gr&&p.mat===4&&p.sp>2)this.say(p.i,'ice')}}
 out(i,k){const w=CH[this.p.who[i].ch].k,T=LINES[w][k];if(!T)return;const id=w+k;let j=Math.random()*T.length|0;if(T.length>1&&this.n_[id]===j)j=(j+1)%T.length;this.n_[id]=j;const l=Math.max(1.3,T[j].length*.13+.7);this.show(i,T[j],l,k);this.busy[i]=this.t+l*.8;if(R[k][0]<6)this.all=this.t+l*.6;const q=this.p.pos?.[i]||[0,0,0];this.au.say(w,k+j,{x:q[0],y:q[1]+1.4,z:q[2]});const a=this.p.A[i];if(EX[k])a.face(EX[k],l*.8);a.say=l*.8}
 on(e){const s=this.p.s,n=s.P.length,oth=i=>i<n-1&&(i===0||Math.random()<.5)?i+1:i-1;
  if(e.k==='fell')this.say(e.i,'fell',.35);else if(e.k==='yank')this.say(e.i,'yank');else if(e.k==='dangle'){this.say(e.i,'dangle');const h=[e.i-1,e.i+1].find(j=>s.P[j]&&(s.P[j].gr||s.P[j].st==='hang'));if(h!=null)this.say(h,'hold',1.1)}
  else if(e.k==='haul')this.say(e.i,'thx',.9);else if(e.k==='item')this.say(e.i,'bell',.3);else if(e.k==='gate'&&e.on)this.say(Math.random()*n|0,'gate',.4);else if(e.k==='carried1')this.say(e.i,'carry',.7);else if(e.k==='carried')this.say(Math.random()*n|0,'carry',.7);else if(e.k==='slip')this.say(e.i,'slip');else if(e.k==='call')this.say(e.i,'call');else if(e.k==='mant'&&s.P[e.i].stam<70)this.say(e.i,'up',.6);
  else if(e.k==='top')s.P.forEach((p,i)=>this.q.push([this.t+.8+i*2.1,i,'top']))}
}
