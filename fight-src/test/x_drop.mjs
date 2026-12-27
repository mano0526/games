/* 押したのに 技が 出ない 組み合わせを 数える：いろいろな 状態の「動けるように なる 0〜6コマ前」に 1コマだけ ボタンを 押す。 node test/x_drop.mjs */
const S=await import('../src/sim.js');let ng=0;const{L,R,U,D,P1,P2,P3,SP,TH,IM,PA}=S;
const base=(c,gap,md)=>{const G=S.newMatch(c,3,2,1,[md,1]);while(G.ph!=='fight')S.step(G,0,0);G.f[0].x=-gap/2;G.f[1].x=gap/2;G.f[0].dg=G.f[1].dg=6000;return G};
// [名前, 間合い, 自分の入力(k), 相手の入力(k)]
const SC=[['弱の あと',2600,k=>k?0:P1],['中の あと',2600,k=>k?0:P2],['強の あと',2600,k=>k?0:P3],['しゃがみ中の あと',2600,k=>k<2?D|(k?0:P2):0],['必殺の あと',2600,k=>k?0:SP|D],['前ステップ',2600,k=>k===0||k===3?R:0],['後ろステップ',2600,k=>k===0||k===3?L:0],['とんで 着地',2600,k=>k<4?U:0],['前とびから 着地',4200,k=>k<4?U|R:0],['受け(パリィ)の あと',2600,k=>k<10?PA:0],['守った あと',900,k=>L,k=>k===2?P2:0],['しゃがんで守った あと',900,k=>L|D,k=>k===2?P2:0],['なぐられた あと',900,k=>0,k=>k===2?P2:0],['起き上がり',900,k=>0,k=>k===2?SP|D:0],['投げられた あと',700,k=>0,k=>k===2?TH:0]];
const BT={弱:P1,中:P2,強:P3,必殺:SP,'下必殺':SP|D,投げ:TH,衝撃:IM};
const act=p=>p.st==='atk'||p.st==='throw';let all=0;
for(const md of[1])for(const[n,gap,me,op]of SC){const bad={};for(let c=0;c<7;c++){
  // まず 何コマ目で 動けるかを 見る
  const run=(press,at)=>{const G=base(c,gap,md),p=G.f[0];let busy=0,fr=-1,id=-1,got=0;for(let k=0;k<260;k++){let a=me(k);if(at>=0&&k>=at)a=k===at?press|(a&(L|D)&&0):0;S.step(G,a,op?op(k):0);const f=S.isFree(p);if(at<0){if(!f)busy=1;else if(busy){return k}}else if(k>=at&&(p.aid!==id&&id>=0&&act(p)||p.st==='throw'))return 1;if(k===at-1||at===0&&k===0)id=p.aid}return at<0?-1:0};
  const t=run(0,-1);if(t<8)continue;for(const b in BT)for(let e=0;e<=6;e++){all++;if(!run(BT[b],t-e)&&!(b==='投げ'&&e>4))(bad[b]=bad[b]||new Set).add(e)}}
  const z=Object.entries(bad).map(([b,s])=>b+' '+[...s].join('・')+'コマ前');if(z.length)ng++;console.log(z.length?'NG ':'OK ',n,z.join('、'))}
console.log('調べた 組',all,'（投げの 受付は わざと 5コマ＝投げぬけの ため）');process.exit(ng?1:0);
