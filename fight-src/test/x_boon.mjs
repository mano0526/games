// サバイバルの「わざの力」9つ：1つずつ 本当に 効くか・ほかの遊び方では 何も 変わらないか・リプレイで 同じになるか
const M=new Map();globalThis.localStorage={getItem:k=>M.get(k)??null,setItem:(k,v)=>M.set(k,String(v)),removeItem:k=>M.delete(k)};
const S=await import('../src/sim.js'),SO=await import('../src/solo.js'),RP=await import('../src/replay.js'),{cpu,newCpu}=await import('../src/cpu.js');let bad=0;const ok=(v,t)=>{console.log(v?'OK':'NG',t);if(!v)bad++};
const mk=(a=[],b=[],hp=[100,100])=>{const G=S.newMatch(0,1,1,0,[1,1],{hp,sg:[0,0],atk:[100,100],df:[100,100],bn:[a,b]});while(G.ph!=='fight')S.step(G,0,0);G.f[0].x=-350;G.f[1].x=350;return G};
const hit=(G,mv='h',gu=0)=>{const p=G.f[0],o=G.f[1],h=o.hp;p.x=-350;o.x=350;p.y=o.y=0;p.st='atk';p.mv=mv;p.t=0;p.conn=0;p.hitn=0;p.pw=100;p.aid=G.id++;const E=[];for(let i=0;i<70;i++){S.step(G,0,gu?S.R:0);E.push(...G.ev)}return{d:h-o.hp,E:E.filter(e=>e.k==='boon').map(e=>e.b)}};
const wait=(G,n)=>{for(let i=0;i<n;i++)S.step(G,0,0)};
const b0=hit(mk()).d;ok(b0>300,'もとの いたみ '+b0);
let G=mk(['first']);let a=hit(G),c;wait(G,120);c=hit(G);ok(a.d===Math.floor(b0*2.5)&&c.d===b0&&a.E[0]==='first','先手：最初だけ 2.5倍 '+a.d+' → '+c.d);
ok(hit(mk(['rage'],[],[29,100])).d===Math.floor(b0*1.5)&&hit(mk(['rage'],[],[50,100])).d===b0,'逆境：体力 30% より 下だけ');
G=mk([],['skin']);a=hit(G);wait(G,100);c=hit(G);wait(G,420);const d=hit(G);ok(a.d===Math.floor(b0*.3)&&c.d===b0&&d.d===a.d,'鉄の肌：1発だけ・6秒で もどる '+[a.d,c.d,d.d]);
G=mk(['leech'],[],[50,100]);const h0=G.f[0].hp;hit(G);ok(G.f[0].hp-h0===Math.floor(b0/7),'吸血 '+(G.f[0].hp-h0));
{const g0=mk(),g1=mk(['fire']);const x=hit(g0,'d_h').d,y=hit(g1,'d_h');const z=g1.f[1].hp;wait(g0,300);wait(g1,300);ok(x>0&&y.E.includes('fire')&&g0.f[1].hp-g1.f[1].hp===600,'燃える技：4秒で 600 '+(g0.f[1].hp-g1.f[1].hp));const g2=mk(['fire'],[],[100,1]);g2.f[1].hp=700;g2.f[1].bu=9999;wait(g2,900);ok(g2.f[1].hp===1&&g2.champ==null,'燃える技だけでは たおれない')}
{const A=mk(),B=mk(['crush']);hit(A,'h',1);hit(B,'h',1);ok(6000-B.f[1].dg>(6000-A.f[1].dg)*1.5&&A.f[1].dg<6000,'くずし屋 '+[A.f[1].dg,B.f[1].dg])}
{const A=mk(),B=mk([],['deep']);hit(A,'h',1);hit(B,'h',1);ok(B.f[1].dg>A.f[1].dg,'底なし '+[A.f[1].dg,B.f[1].dg])}
{const t=(b)=>{const G=mk(b);G.f[1].st='hit';G.f[1].stun=60;G.f[1].cmb=3;G.f[1].an=3;G.f[1].dealt=0;G.f[1].ex=100;return hit(G).d};const x=t([]),y=t(['combo']);ok(x>0&&y===Math.floor(x*1.4),'乱打 '+[x,y])}
{const G=mk([],['just'],[100,50]);const p=G.f[0],o=G.f[1];let hp=o.hp,done=0;p.st='atk';p.mv='h';p.t=0;p.conn=0;p.pw=100;p.aid=G.id++;const su=S.CH[0].mv.h.su;for(let i=0;i<60;i++){if(p.st==='atk'&&p.t===su-2&&!done){o.st='parry';o.t=0;done=1}S.step(G,0,S.PA);if(G.ev.some(e=>e.k==='boon'&&e.b==='just'))done=2}ok(done===2&&o.hp===hp+600&&G.sg[1]>=2000,'見切り '+[done,o.hp-hp,G.sg[1]])}
// 力なし＝何も 変わらない・でたらめな 組み合わせで リプレイが 同じ・値が こわれない
let q=11;const rnd=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},K=Object.keys(SO.ART);let same=1,nan=0,long=0;
for(let k=0;k<24;k++){const pick=()=>K.filter(()=>rnd()<.4),o={hp:[100,100],sg:[9000,9000],atk:[100,100],df:[100,100],bn:[pick(),pick()]},g=S.newMatch(k%6,(k*5+1)%6,1,0,[1,1],o),A=newCpu(2),B=newCpu(2);RP.recd.start(g,{o,m:6,at:0});let n=0;while(g.champ==null&&n++<20000){const x=cpu(g,0,A,rnd),y=cpu(g,1,B,rnd);RP.recd.push(g,x,y);S.step(g,x,y)}if(n>=20000)long++;const P=RP.player(RP.recd.end(g));while(!P.end&&P.G.champ==null){const[x,y]=P.next();S.step(P.G,x,y)}if(P.G.champ!==g.champ||P.G.f[0].hp!==g.f[0].hp||P.G.f[1].x!==g.f[1].x)same=0;for(const p of g.f)if(![p.hp,p.dg,p.x].every(Number.isInteger))nan++}
ok(same,'リプレイが 同じ');ok(!nan&&!long,'値の こわれ・終わらない なし '+[nan,long]);
{const s=SO.newRun(0);s.n=3;const g=mk();g.champ=0;SO.won(s,g);ok(s.nx!=null&&s.ea.length===1&&SO.foe(s)!=null&&s.nx===null&&s.cards.some(k=>SO.ART[k]),'次の相手と 相手の力が 先に 決まる '+s.ea);SO.take(s,'fire');SO.won(s,g);ok(!s.cards.includes('fire'),'同じ わざの力は 2度 出ない')}
process.exitCode=bad?1:0;
