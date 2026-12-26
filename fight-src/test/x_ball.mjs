/* とび道具は 見てから とびこえられるか：弾が 出てから 何コマ おくれて とんでも よいか。 node test/x_ball.mjs */
import*as S from'../src/sim.js';let ng=0;const ok=(c,m)=>{console.log(c?'OK ':'NG ',m);if(!c)ng++};
const late=(me,foe,gap,dir,key=S.SP)=>{let n=0,run=0;for(let rt=0;rt<=60;rt++){const G=S.newMatch(me,foe,2,1,[1,1]);while(G.ph!=='fight')S.step(G,0,0);G.f[0].x=-gap/2;G.f[1].x=gap/2;let t0=-1,out=1;for(let k=0;k<130&&out;k++){if(G.pr[0]&&t0<0)t0=k;S.step(G,t0>=0&&k-t0>=rt&&k-t0<rt+5?S.U|dir:0,k===0?key:0);for(const e of G.ev)if(e.k==='hit'||e.k==='block')out=0}if(out)run=rt+1;n+=out}return[run,n]};
for(const f of[0,4])for(let c=0;c<7;c++){const[a]=late(c,f,4000,S.R),[,b]=late(c,f,3200,0),su=S.CH[f].mv.n.su,need=f?10:18;ok(a>=need&&b>=(f?6:14),`${S.CH[c].name} 対 ${S.CH[f].name}の弾：前とび 弾が出て ${a}コマまで（構えから ${a+su}）・その場とびの 受付 ${b}コマ`)}
{const G=S.newMatch(1,0,2,1,[1,1]);while(G.ph!=='fight')S.step(G,0,0);G.f[0].x=-1500;G.f[1].x=1500;let h=0;for(let k=0;k<90;k++){S.step(G,0,k===0?S.SP:0);if(G.ev.some(e=>e.k==='hit'))h=1}ok(h,'立ったままなら 当たる')}
process.exit(ng?1:0);
