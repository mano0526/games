// 特殊技と つなげ技：全キャラ・両方の操作で、前＋強／後ろ＋強／中→中（→強）が ちゃんと 出て 当たるか。しゃがんで守れるか（中段は fm だけ）。終わらない連続に ならないか
globalThis.localStorage={getItem:()=>null,setItem(){}};const S=await import('../src/sim.js');const{R,L,D,P2,P3,CH}=S;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('NG ',m)}};
const run=(c,o,md,gap,A,B=()=>0,n=130)=>{const G=S.newMatch(c,o,2,1,[md,1]);for(let k=0;k<70;k++)S.step(G,0,0);G.f[0].x=-gap/2;G.f[1].x=gap/2;S.step(G,0,0);const seen=[],ev=[];let hp=G.f[1].hp;for(let k=0;k<n;k++){S.step(G,A(k,G),B(k,G));for(const e of G.ev)ev.push(e);const v=G.f[0].st==='atk'?G.f[0].mv:'';if(v&&seen.at(-1)!==v)seen.push(v)}return{G,seen,ev,dmg:ev.filter(e=>e.k==="hit"&&e.i===1).reduce((a,e)=>a+e.dmg,0),max:Math.max(0,...ev.filter(e=>e.k==='hit'&&e.i===1).map(e=>e.cmb))}};
const tap=(d,b)=>k=>k<2?d|b:0;
for(let c=0;c<CH.length;c++)for(const md of[0,1])for(let o=0;o<CH.length;o++){const N=CH[c].name+(md?'モダン':'クラシック')+'→'+CH[o].name;
 for(const[d,k]of[[R,'fh'],[L,'bh']]){const m=CH[c].mv[k],r=run(c,o,md,900,tap(d,P3));ok(r.seen[0]===k,N+' '+m.n+' が 出る '+r.seen);ok(r.dmg>0,N+' '+m.n+' が 当たる');
  const g=run(c,o,md,900,tap(d,P3),()=>R|D);ok(g.dmg===0||m.lv==='o',N+' '+m.n+' は しゃがんで 守れる '+g.dmg);const u=run(c,o,md,900,tap(d,P3),()=>R);ok((u.dmg>0)===(m.lv==='l'),N+' '+m.n+' 立って守る '+u.dmg)}
 {const r=run(c,o,md,900,(k,G)=>k<2?P2:G.f[0].st==='atk'&&G.f[0].conn&&k%3===0?(G.f[0].mv==='m'?P2:G.f[0].mv==='tc'?P3:0):0),w=CH[c].mv.td?['m','tc','td']:['m','tc'];ok(w.every((q,i)=>r.seen[i]===q),N+' つなげ技 '+r.seen);ok(r.max>=w.length,N+' ぜんぶ つながる '+r.max)}
 {const r=run(c,o,md,900,k=>k%7<2?P2:0,()=>0,600);ok(r.max<=7,N+' 中の 連打が 終わらない '+r.max);ok(run(c,o,md,900,k=>k<2?P2:0).seen.join()==='m',N+' 1回なら 1発だけ')}}
console.log('だめ '+bad);process.exit(bad?1:0);
