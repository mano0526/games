/* モダンの 5つ目の必殺技（弱＋強 同時）：ぴったり・1〜3コマ ずれ・どちらが先でも 出る／おしっぱなしに 足した時は 出ない／投げ・インパクト・超と まちがえない／連続技・強化・空中。 node test/x_sk.mjs */
import{newMatch,step,CH,P1,P2,P3,SP,AS,U}from'../src/sim.js';let ng=0;const ok=(c,m,x='')=>{if(!c){ng++;console.log('NG',m,x)}};
const run=(c,q,o={})=>{const S=newMatch(c,1,2,0,[1,1]);while(S.ph!=='fight')step(S,0,0);S.f[0].x=-(o.gap||3000)/2;S.f[1].x=(o.gap||3000)/2;const L=[];let id=-1,ev=[];for(let i=0;i<(o.n||60);i++){step(S,q[i]||0,0);const p=S.f[0];if(p.st==='atk'&&p.aid!==id){id=p.aid;L.push(p.mv)}if(p.st==='throw'&&L.at(-1)!=='投')L.push('投');ev.push(...S.ev)}return{L,S,ev}};
for(let c=0;c<7;c++){const n=CH[c].name;ok(run(c,[P1|P3]).L.join()==='k',n+' ぴったり',run(c,[P1|P3]).L);
  for(const d of[1,2,3])for(const[a,b]of[[P1,P3],[P3,P1]]){const q=Array(d).fill(a).concat(Array(5).fill(a|b)),r=run(c,q).L;ok(r.at(-1)==='k'&&r.length<=2,`${n} ${d}コマ ずれ`,r)}
  const h=run(c,Array(30).fill(P3).concat(Array(5).fill(P3|P1)),{n:90}).L;ok(!h.includes('k'),n+' 強を おしっぱなしに 弱',h);
  ok(run(c,[P1|P2]).L[0]==='投',n+' 弱＋中は 投げ',run(c,[P1|P2]).L);ok(run(c,[P2|P3]).L[0]==='im',n+' 中＋強は インパクト');ok(run(c,[P1|P2|P3]).L[0]!=='k',n+' 3つは k では ない',run(c,[P1|P2|P3]).L);
  {const r=run(c,[AS|P1|P3]);ok(r.L[0]==='k_o'&&r.S.f[0].dg<5000,n+' アシストで 強化',r.L+' '+r.S.f[0].dg)}
  {const m=CH[c].mv.m,q=[P2];q[m.su+3]=P1|P3;q[m.su+4]=P1|P3;const r=run(c,q,{gap:1000});ok(r.L.join()==='m,k',n+' 中から つなぐ',r.L)}
  {const q=Array(4).fill(U);q[22]=P1|P3;const r=run(c,q);ok(r.L[0]==='jh',n+' 空中は とび強',r.L)}}
console.log('弱＋強 失敗',ng);process.exit(ng?1:0);
