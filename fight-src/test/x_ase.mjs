/* COMの あせり：打たれると たまる・間を あけると しずまる・あせると 守りを まちがえやすい・達人は うごじにくい。 node test/x_ase.mjs */
import{newMatch,step,CH,isFree}from'../src/sim.js';import{cpu,newCpu}from'../src/cpu.js';let ng=0;const ok=(c,m,x='')=>{console.log(c?'OK':'NG',m,x);if(!c)ng++};let q=5;const rnd=()=>{q=q*1103515245+12345&0x7fffffff;return q/0x7fffffff};
{const S=newMatch(0,1,2,0,[1,1]),m=newCpu(1);for(let i=0;i<70;i++)step(S,0,0);for(let k=0;k<6;k++){S.f[1].st='hit';S.f[1].hp-=300;cpu(S,1,m,rnd)}const a=m.an;ok(a>.5,'6回 打たれると たまる',a.toFixed(2));S.f[0].st=S.f[1].st='idle';S.f[0].x=-2500;S.f[1].x=1500;for(let i=0;i<150;i++)cpu(S,1,m,rnd);ok(m.an<.05,'2.5秒 はなれると しずまる',m.an.toFixed(2))}
const g=(lv,an)=>{let b=0,n=600;for(let k=0;k<n;k++){const S=newMatch(k%6,(k/6|0)%6,1,0,[1,1]);while(S.ph!=='fight')step(S,0,0);const[p]=S.f;p.x=-500;S.f[1].x=500;p.st='atk';p.mv='m';p.t=0;p.conn=0;p.aid=S.id++;const m=newCpu(lv);m.t=99;m.an=an;let r=0;for(let i=0;i<22;i++){const x=cpu(S,1,m,rnd);step(S,0,x);if(S.f[1].st==='block')r=1}b+=r}return b/n*100};
for(const lv of[1,2,3]){const a=g(lv,0),b=g(lv,1);ok(b<a-(lv===3?2:6),`強さ${lv}：中段の 守り 落ち着き${a.toFixed(0)}% → あせり${b.toFixed(0)}%`)}
process.exit(ng?1:0);
