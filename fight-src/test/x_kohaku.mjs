// コハク：すりぬけ（裏へ 回る・壁では 回れない・つかまる）と、その場に 残る 狐火
import*as S from'../src/sim.js';const{R,L,D,TH}=S;const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)process.exitCode=1};
const mk=(a,b,o=0)=>{const G=S.newMatch(6,o,2,0,[1,1]);while(G.ph!=='fight')S.step(G,0,0);G.f[0].x=a;G.f[1].x=b;G.f.forEach((p,i)=>p.f=i?(a>b?1:-1):(b>a?1:-1));return G},go=(G,mv)=>{const p=G.f[0];p.st='atk';p.mv=mv;p.t=0;p.aid=G.id++;p.conn=p.hitn=p.n=0;p.pw=100;p.vx=0},run=(G,n,i1=()=>0)=>{const E=[];for(let k=0;k<n;k++){S.step(G,0,i1(G,k));E.push(...G.ev)}return E};
for(const s of[1,-1])for(const v of['f','f_l','f_h','f_o'])for(const d of[900,1300]){const G=mk(-s*d/2,s*d/2),E=(go(G,v),run(G,v==='f_l'?26:34));ok((G.f[0].x-G.f[1].x)*s>0,`${v} 間合い${d} 向き${s}：裏へ 回る`);if(v==='f_l')ok(!E.some(e=>e.k==='hit'),'弱は なぐらない');else ok(E.some(e=>e.k==='hit'&&e.i===1),'ふり向いて 当たる')}
for(const s of[1,-1]){const G=mk(s*(S.WALL-900),s*S.WALL);go(G,'f');run(G,40);ok((G.f[1].x-G.f[0].x)*s>0&&Math.abs(G.f[0].x)<=S.WALL&&Math.abs(G.f[1].x)<=S.WALL,'壁ぎわ '+s+'：裏へは 回れない',G.f.map(p=>p.x)+'')}
{let g=0;const G=mk(-450,450);go(G,'f');const E=run(G,40,(G,k)=>{const q=G.f[1],away=G.f[0].x<q.x?R:L;return away});ok(E.some(e=>e.k==='block')&&!E.some(e=>e.k==='hit'),'裏に 回られても、ふり向いて 守れる')}
{const G=mk(-600,600);go(G,'f');const E=run(G,30,(G,k)=>k===3?TH:0);ok(E.some(e=>e.k==='grab'),'すりぬけの とちゅうで つかまる')}
{const G=mk(-2000,2600);go(G,'n');run(G,40);const x=G.pr[0]?.x;run(G,30);ok(x!=null&&G.pr[0]?.x===x,'狐火が その場に 残る',x);const E=run(G,120);ok(!G.pr.length&&E.some(e=>e.k==='fizz'),'時間で 消える')}
{const G=mk(-2000,2600);go(G,'n');run(G,45);const p=G.f[0];p.st='hit';p.t=0;p.stun=20;const E=run(G,2);ok(!G.pr.length,'持ち主が やられると 消える')}
{const G=mk(-2000,2600);go(G,'n');run(G,45);const a=G.pr[0].aid;go(G,'s2');run(G,40);ok(G.pr.length===1&&G.pr[0].aid!==a,'火は いつも 1つ')}
{const G=mk(-1200,2400);go(G,'n');run(G,45);const q=G.pr[0].x;G.f[0].x=1900;G.f[1].x=q+200;const E=run(G,3,G=>L);ok(E.some(e=>e.k==='block'),'火の守りは「コハクと 反対」＝1つの 向きで たりる')}
{const G=mk(-600,600);G.sg=[30000,0];go(G,'s3');const E=run(G,320),h=E.filter(e=>e.k==='hit');ok(h.length>=6&&h.at(-1).cs===2,'奥義が 最後まで',h.length);ok(S.CH[0].hp-G.f[1].hp>=3700,'奥義の ダメージ',S.CH[0].hp-G.f[1].hp)}
for(const s of[1,-1])for(const w of[1,-1]){const G=mk(s*w*S.WALL-s*(w>0?900:0),s*w*S.WALL+s*(w>0?0:900));go(G,'s3');let bad=0;for(let k=0;k<320;k++){S.step(G,0,0);for(const p of G.f)if(Math.abs(p.x)>S.WALL||!Number.isFinite(p.y))bad++}ok(!bad&&S.CH[0].hp-G.f[1].hp>=3700,`壁ぎわの 奥義 向き${s} 壁${w}`,bad)}
{const G=mk(-1300,1300,4);G.pr=[];go(G,'n');let hit=0;for(let k=0;k<30;k++)S.step(G,0,0);ok(G.pr.length===1,'火が 出る');const q=G.f[1];q.st='atk';q.mv='n';q.t=0;q.aid=G.id++;q.conn=0;q.pw=100;run(G,60);ok(!G.pr.some(z=>z.o===0),'相手の 弾で 消せる')}
