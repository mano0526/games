/* ふりかえり：原因の数え方。COM同士の試合で 合計ダメージが 実際と合うか、場面ごとに 正しい原因になるか */
import{newMatch,step,CH,L,R,U,D,P1,P2,P3,SP,TH,IM,SMAX}from'../src/sim.js';import{cpu,newCpu}from'../src/cpu.js';import{newReview,see,verdict}from'../src/review.js';
let ng=0,n=0;const ok=(c,m,x='')=>{n++;if(!c){ng++;console.log('NG ',m,x)}};let s=5;const rnd=()=>{s=s*1103515245+12345&0x7fffffff;return s/0x7fffffff};
const seenF={};for(let a=0;a<CH.length;a++)for(let b=0;b<CH.length;b++)for(let k=0;k<3;k++){const S=newMatch(a,b),r=newReview(0),m=[newCpu(k),newCpu(3-k)];let real=0,i=0;for(;S.ph!=='over'&&i<30000;i++){const x=cpu(S,0,m[0],rnd);step(S,x,cpu(S,1,m[1],rnd));for(const e of S.ev)if(e.k==='hit'&&e.i===0)real+=e.dmg;see(r,S,x)}
 const sum=Object.values(r.dmg).reduce((p,q)=>p+q,0),v=verdict(r);ok(sum===real,'合計が合う '+CH[a].name+CH[b].name,sum+'/'+real);ok(!v.fix||v.fix.name&&v.fix.how&&v.fix.go>=0&&v.fix.go<18,'文がある',JSON.stringify(v));ok(v.good||v.fix,'何かは言う',JSON.stringify(r));if(v.fix)seenF[v.fix.k]=(seenF[v.fix.k]||0)+1}
console.log(' 出た助言',JSON.stringify(seenF));
const sc=(gap,f0,f1,N=160,c0=0,c1=0)=>{const S=newMatch(c0,c1,2,0);for(let i=0;i<70;i++)step(S,0,0);S.f[0].x=-gap/2;S.f[1].x=gap/2;S.sg=[SMAX,SMAX];const r=newReview(0);for(let i=0;i<N;i++){const a=f0(i,S)|0;step(S,a,f1(i,S)|0);see(r,S,a)}return r},one=v=>i=>i===0?v:0;
const is=(k,r)=>ok(r.dmg[k]>0,k+' と わかる',JSON.stringify(r.dmg));
is('throw',sc(850,one(0),one(TH)));is('jump',sc(1900,one(0),(i,S)=>i<4?U|L:S.f[1].vy<-60&&S.f[1].y>0&&i%2?P3:0));is('low',sc(1000,()=>L,(i)=>i===2?D|P3:0));is('im',sc(1100,one(0),one(IM)));is('shot',sc(2600,one(0),one(SP)));is('super',sc(1500,one(0),one(SP|P3)));is('mid',sc(800,one(0),one(P1)));is('grab',sc(900,one(0),one(SP|P3|D),200,0,3));
is('punish',sc(850,one(SP|D),(i,S)=>{const o=S.f[0];if(o.st==='atk'&&o.t>22&&o.y<=300&&i%2)return P2;return R}));
{const r=sc(850,(i,S)=>S.f[0].st==='thrown'&&S.f[0].t===3?TH:0,one(TH));ok(r.good.tech===1,'投げぬけを ほめる',JSON.stringify(r.good))}
console.log(`ふりかえり ${n}項目 失敗${ng}`);process.exit(ng?1:0)
