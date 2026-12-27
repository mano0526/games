// COMが 人に できない速さで 動いていないか：大きく ふりかぶる技（出るまで 14コマ以上）を 見てから 守り・インパクトで 返すまでの コマ数
import*as S from'../src/sim.js';import{cpu,newCpu}from'../src/cpu.js';let bad=0;const ok=(v,t)=>{console.log(v?'OK':'NG',t);if(!v)bad++};
let q=3;const rnd=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
for(let lv=0;lv<4;lv++){let mn=99,back=0,n=0;for(let k=0;k<400;k++){const G=S.newMatch(k%7,(k/7|0)%7,1);while(G.ph!=='fight')S.step(G,0,0);const[p,o]=G.f;p.x=-600;o.x=600;p.st='atk';p.mv=k&1?'im':'rv';p.t=0;p.conn=0;p.aid=G.id++;const m=newCpu(lv);m.t=99;m.keep=0;const su=S.CH[p.c].mv[p.mv].su;let r=0;for(let i=1;i<=su&&!r;i++){const x=cpu(G,1,m,rnd);if(x&(S.IM|S.R)){r=p.t;if(x&S.IM&&k&1)back++}S.step(G,0,x)}if(r){n++;mn=Math.min(mn,r)}}
 ok(mn>=[18,16,13,11][lv],`強さ${lv}：いちばん 速い 反応 ${mn}コマ（400回中 ${n}回 反応・インパクト返し ${back}/200）`)}
process.exitCode=bad?1:0;
