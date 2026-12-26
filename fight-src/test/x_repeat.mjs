// 練習場「技を くり返す」：6人の 全部の技が、えらんだ とおりに 何度も 出て、立っているだけの人に とどくか
import*as S from'../src/sim.js';import*as TR from'../src/training.js';let bad=0,N=0;
for(let c=0;c<6;c++){const L=TR.amList(c);for(let j=0;j<L.length;j++)for(const side of[0,1]){N++;TR.tr.act=6;TR.tr.am=j;TR.meter.reset();const G=S.newMatch((c+1)%6,c,2,1,[1,0]);G.ph='fight';G.f.forEach(p=>S.set?S.set(p,'idle'):(p.st='idle',p.t=0));G.f[0].x=side?1500:-1500;G.f[1].x=side?-1500:1500;let out=0,hit=0,was=0,odd={};
 for(let i=0;i<1500;i++){S.step(G,0,TR.dummy(G,0,0));const p=G.f[1],now=p.st==='atk'?p.aid:p.st==='throw'?'t':0;if(now&&now!==was&&!(now==='t'&&p.gk)){const b=p.st==='throw'?(p.gk||'th'):S.CH[c].mv[p.mv].base;if(b===L[j])out++;else odd[b]=(odd[b]||0)+1}was=now;for(const e of G.ev)if(e.k==='hit'&&e.i===0)hit++}
 const o=Object.keys(odd);if(out<3||hit<2&&!S.CH[c].mv[L[j]]?.ct||o.length){bad=1;console.log('NG',S.CH[c].name,TR.amName(L[j],c),L[j],'出た',out,'当たり',hit,JSON.stringify(odd))}}}
console.log(bad?'':'OK '+N+' 組 ぜんぶ 出て とどく');process.exit(bad)
