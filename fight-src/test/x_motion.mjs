/* クラシックの コマンド技が、動けるように なる 0〜6コマ前に 入れ終えても 出るか（x_drop の コマンド版）：いろいろな 状態の「動けるように なる 0〜6コマ前」に 1コマだけ ボタンを 押す。 node test/x_motion.mjs */
const S=await import('../src/sim.js');let ng=0;const{L,R,U,D,P1,P2,P3,SP,TH,IM,PA}=S;
const base=(c,gap,md)=>{const G=S.newMatch(c,3,2,1,[md,1]);while(G.ph!=='fight')S.step(G,0,0);G.f[0].x=-gap/2;G.f[1].x=gap/2;G.f[0].dg=G.f[1].dg=6000;G.sg=[30000,0];return G};
// [名前, 間合い, 自分の入力(k), 相手の入力(k)]
const SC=[['弱の あと',2600,k=>k?0:P1],['中の あと',2600,k=>k?0:P2],['強の あと',2600,k=>k?0:P3],['しゃがみ中の あと',2600,k=>k<2?D|(k?0:P2):0],['必殺の あと',2600,k=>[D,D|R,R,R|P1][k]|0],['前ステップ',2600,k=>k===0||k===3?R:0],['後ろステップ',2600,k=>k===0||k===3?L:0],['とんで 着地',2600,k=>k<4?U:0],['前とびから 着地',4200,k=>k<4?U|R:0],['受け(パリィ)の あと',2600,k=>k<10?PA:0],['守った あと',900,k=>L,k=>k===2?P2:0],['しゃがんで守った あと',900,k=>L|D,k=>k===2?P2:0],['なぐられた あと',900,k=>0,k=>k===2?P2:0],['起き上がり',900,k=>0,k=>k===2?SP|D:0],['投げられた あと',700,k=>0,k=>k===2?TH:0]];
const F=1<<20,B=1<<21,BT={波動:[[D,D|F,F,F|P2],'n'],昇竜:[[F,D,D|F,D|F|P2],'d'],竜巻:[[D,D|B,B,B|P2],'f'],超必殺:[[D,D|F,F,D,D|F,F,F|P2],'s1']},rel=(v,f)=>v&~(F|B)|(v&F?f>0?R:L:0)|(v&B?f>0?L:R:0);
const act=p=>p.st==='atk'||p.st==='throw';let all=0;
for(const md of[0])for(const[n,gap,me,op]of SC){const bad={};for(let c=0;c<7;c++){
  // まず 何コマ目で 動けるかを 見る
  const run=(q,want,at)=>{const G=base(c,gap,md),p=G.f[0];let busy=0;for(let k=0;k<260;k++){const j=q?k-(at-q.length+1):-1;let a=j>=0?rel(q[j]|0,p.f):q&&j>=-3?0:me(k);S.step(G,a,op?op(k):0);const f=S.isFree(p);if(!q){if(!f)busy=1;else if(busy)return k}else if(k>=at&&p.st==='atk'&&(p.mv.split('_')[0]===want||p.mv.split('_')[0]==='a'&&want==='n'||want==='n'&&p.mv==='m'&&G.pr.some(q=>!q.o)))return 1}return q?0:-1};
  const t=run();if(t<12)continue;for(const b in BT)for(let e=0;e<=6;e++){all++;if(!run(...BT[b],t-e))(bad[b]=bad[b]||new Set).add(e+'('+c+')')}}
  const z=Object.entries(bad).map(([b,s])=>b+' '+[...s].join('・')+'コマ前');if(z.length)ng++;console.log(z.length?'NG ':'OK ',n,z.join('、'))}
console.log('調べた 組',all,'');process.exit(ng?1:0);
