// ロールバック：遅れ・ゆれ・とりこぼし・歩調のずれ がある通信で、2台の試合が 最後まで 同じになるか
import*as S from'../src/sim.js';import{RB,hashOf}from'../src/rollback.js';import{cpu,newCpu}from'../src/cpu.js';let bad=0;const ok=(v,t)=>{console.log(v?'OK':'NG',t);if(!v)bad++};
let q=11;const rnd=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function run(c,nm,{ow,jit=0,loss=0,rate=[1,1],start=0,delay=2,max=9}){const mk=()=>S.newMatch(c[0],c[1]),A=[new RB(mk(),0,delay,max),new RB(mk(),1,delay,max)],ai=[newCpu(2),newCpu(2)],net=[],ov=[0,0],ko=[0,0],acc=[0,0],hits=[0,0],stall=[0,0],over=[0,0];let t=0,mb=0;
  for(;t<60*400&&!(over[0]>90&&over[1]>90);t++){for(let k=net.length-1;k>=0;k--)if(net[k].t<=t){const m=net[k];net.splice(k,1);A[m.to].recv(m.p)}
    for(const i of[0,1]){if(i&&t<start)continue;acc[i]+=rate[i];while(acc[i]>=1){acc[i]--;const r=A[i];r.input(cpu(r.G,i,ai[i],rnd));if(!r.step())stall[i]++;for(const e of r.ev){if(e.k==='over')ov[i]++;if(e.k==='ko')ko[i]++;if(e.k==='hit')hits[i]++}if(ov[i])over[i]++;mb=Math.max(mb,r.back);
      if(rnd()>=loss)net.push({to:1-i,t:t+ow+rnd()*jit,p:JSON.parse(JSON.stringify(r.packet()))})}}}
  const n=Math.min(A[0].safe,A[1].safe),same=()=>{const g=[0,1].map(i=>{const G=S.newMatch(c[0],c[1]);for(let k=0;k<n;k++){const m=A[i].my[k],h=A[i].th[k];S.step(G,i?h:m,i?m:h)}return G});return hashOf(g[0])===hashOf(g[1])&&g[0].champ===A[0].G.champ&&g[1].champ===A[1].G.champ},tr=S.newMatch(c[0],c[1]);let th=0,tk=0;for(let k=0;k<n;k++){S.step(tr,A[0].my[k],A[0].th[k]);for(const e of tr.ev){if(e.k==='hit')th++;if(e.k==='ko')tk++}}
  ok(over[0]&&over[1],nm+'：試合が 最後まで終わる');ok(same(),nm+'：2台とも 同じ結果');ok(A[0].desync<0&&A[1].desync<0&&Object.keys(A[0].hs).length>10,nm+'：とちゅうの 照らし合わせも 一致');ok(ov[0]===1&&ov[1]===1&&ko[0]===tk&&ko[1]===tk,nm+'：決着の合図は 1回ずつ');
  ok(Math.abs(hits[0]-th)<=th*.35&&Math.abs(hits[1]-th)<=th*.35,`${nm}：当たりの合図 本当${th} → ${hits}`);ok(stall[0]+stall[1]<t*.2,`${nm}：止まった割合 ${(stall[0]/t*100).toFixed(1)}%・${(stall[1]/t*100).toFixed(1)}%  まきもどし 最大${mb}コマ ${A.map(a=>a.backN)}回`)}
run([0,1],'近い（片道20ミリ秒）',{ow:1,jit:.5});run([2,3],'ふつう（片道50・ゆれ・3%おちる）',{ow:3,jit:1.5,loss:.03});run([1,2],'遠い（片道100・5%おちる）',{ow:6,jit:2,loss:.05,delay:3});run([3,0],'画面の速さが 1%ちがう',{ow:3,jit:1,rate:[1,.99]});run([0,2],'2人目が 半秒おくれて はじまる',{ow:2,start:30});run([1,3],'中継（片道130・ゆれ大）',{ow:8,jit:5,delay:4,max:16});
// わざと ちがう計算をした時に 気づくか
{const a=new RB(S.newMatch(0,1),0),b=new RB(S.newMatch(0,1),1);for(let i=0;i<500;i++){if(i===200)b.G.f[0].hp-=1;a.input(i%50===9?S.P1:0);b.input(0);a.step();b.step();a.recv(b.packet());b.recv(a.packet())}ok(a.desync>0||b.desync>0,'ずれたら 気づく')}
process.exitCode=bad?1:0;
