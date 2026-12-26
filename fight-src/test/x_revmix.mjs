/* 練習場：起き上がりの「まぜる」が 5とおり 出るか・投げぬけの 設定が 効くか。 node test/x_revmix.mjs */
globalThis.localStorage={getItem:()=>null,setItem(){}};const S=await import('../src/sim.js'),T=await import('../src/training.js');let ng=0;const ok=(c,m)=>{console.log(c?'OK ':'NG ',m);if(!c)ng++};
const mk=gap=>{const G=S.newMatch(0,1,2,1,[1,1]);while(G.ph!=='fight')S.step(G,0,0);G.f[0].x=-gap/2;G.f[1].x=gap/2;return G};
T.tr.guard=0;T.tr.rev=5;const N={};for(let i=0;i<150;i++){const G=mk(1000),p=G.f[1];p.st='down';p.t=0;let r='';for(let k=0;k<110&&!r;k++){const a=p.st==='up'&&p.t===S.CH[0].mv.dm.su*0+22-S.CH[0].mv.dm.su?S.D|S.P2:0;S.step(G,a,T.dummy(G,0,1));if(p.st==='block')r='守';else if(p.st==='throw')r='投';else if(p.st==='atk')r=p.mv;else if(p.st==='hit')r='当たった'}N[r||'なし']=(N[r||'なし']||0)+1}
ok(['守','投','im','d','l'].every(k=>N[k]>8),'まぜる '+JSON.stringify(N));
for(const[v,lo,hi]of[[0,0,0],[1,20,40],[2,60,60]]){T.tr.rev=0;T.tr.tech=v;let n=0;for(let i=0;i<60;i++){const G=mk(800);for(let k=0;k<50;k++){S.step(G,k===0?S.TH:0,T.dummy(G,0,1));if(G.ev.some(e=>e.k==='tech')){n++;break}}}ok(n>=lo&&n<=hi,'投げぬけ '+['しない','ときどき','いつも'][v]+' '+n+'/60')}process.exit(ng?1:0);
