/* はじめての人（反応なし・でたらめに 歩く 跳ぶ 押す）が「よわい」に どれくらい 勝てるか。むずかしさは 開発者の 感覚で 決めず ここで 測る。 node test/x_nov.mjs [試合数] */
const S=await import('../src/sim.js'),{cpu,newCpu}=await import('../src/cpu.js');
let s=11;const R=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// はじめての人：何も 見ずに 0.2〜0.6秒ごとに 何かする。後ろを入れる（＝守る）のは g の 割合
const nov=g=>{let n=0,a=0;return G=>{const p=G.f[0],f=p.f>0?S.R:S.L,b=p.f>0?S.L:S.R;if(--n<=0){n=12+R()*24|0;const r=R();if(r<g){a=b;n+=20}else{const q=(r-g)/(1-g);a=q<.38?f:q<.50?S.U|f:q<.66?S.P1:q<.78?S.P2:q<.88?S.P3:q<.95?S.SP:q<.97?S.TH:0}}const o=a;if(a&(S.P1|S.P2|S.P3|S.SP|S.TH)&&n%12)return 0;if(a&S.U&&p.st==='jump'&&p.vy<-60)return S.P3;return o}};
const n=+process.argv[2]||240;let ng=0;for(const[nm,g]of[['守らない人',0],['たまに守る人',.25]])for(const lv of[0,1]){let w=0,t=0,hp=0;for(let i=0;i<n;i++){const G=S.newMatch(i%6,(i*5+1+(i/6|0))%6,1,0,[1,1]),b=newCpu(lv),A=nov(g);let q=0;while(G.champ==null&&q++<9000)S.step(G,G.ph==='fight'?A(G):0,cpu(G,1,b,R));if(G.champ===0)w++;t+=q;hp+=G.f[1].hp/S.CH[G.f[1].c].hp}const q=Math.round(w/n*100),good=lv||q>=(g?32:55)&&q<=(g?62:85);if(!good)ng++;console.log(good?'OK ':'NG ',nm,['よわい','ふつう','つよい'][lv],'ラウンド勝率',(w/n*100|0)+'%','長さ',(t/n/60|0)+'秒','相手の残り',(hp/n*100|0)+'%')}
process.exit(ng?1:0);
