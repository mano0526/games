// 第二章の並び・試練・装い（遊びの中身の表。数字はここで調整する）
// 第二章「月夜の巻」：動きにだまされない（浪人）→ 後ろを取られる（忍び）→ 合わせ技 → もう一人の自分（影）
export const WAVES2=[[[['ronin',0,1]],[['ronin',-1.6,3],['bandit',1.6,4]]],
 [[['shinobi',0,2]],[['shinobi',-2,4],['spear',2,3]],[['shinobi',-2.4,5],['ronin',2,4]]],
 [[['brute',-2,3],['archer',2.5,7]],[['brute',-1.8,4],['ronin',2.2,4]]],
 [[['shinobi',-2,3],['shinobi',2,3]],[['ronin',-2,5],['spear',2,4],['archer',0,8]],[['shinobi',0,5,2.2,2]]],
 [[['kage',0,3]]]];
// 第三章「雪の朝」：二度来る薙ぎ（僧兵）→ 二つ続けて光る（双子）→ 合わせ技 → 吹雪の中、光だけを見る（白鬼）
export const WAVES3=[[[['sohei',0,1]],[['sohei',-1.7,3],['ronin',1.7,4]]],
 [[['twin',-1.3,1],['twin',1.3,1.4]],[['twin',-1.6,4],['twin',1.6,4],['archer',0,9]]],
 [[['brute',-2,3],['sohei',2,4]],[['shinobi',-2.4,5],['shinobi',2.4,5],['sohei',0,5]]],
 [[['twin',-1.6,2],['twin',1.6,2]],[['twin',-2,4],['twin',2,4],['sohei',0,6]],[['tate',1.4,4],['sohei',-1.8,4],['bandit',0,5,0,4]]],
 [[['shiro',0,3]]]];
// 終の巻「炎の夜」：正面から斬れない（盾持ち）→ 足場が燃える（火矢。火は敵も焼く）→ 合わせ技 → 三つの型を使う 業火
export const WAVES4=[[[['tate',0,1]],[['tate',-.6,3],['spear',.4,5]]],
 [[['hiya',0,5],['bandit',-1.6,1]],[['hiya',2,8],['tate',-1.8,3],['bandit',1.6,4]]],
 [[['tate',-1.6,2],['tate',1.6,2]],[['brute',0,4],['hiya',3,8]]],
 [[['twin',-1.6,2],['twin',1.6,2]],[['sohei',0,4],['tate',2,1,0,1],['bandit',-2,1,0,1]],[['shinobi',-2.4,5],['ronin',2.2,5],['hiya',0,8]]],
 [[['gouka',0,3]]]];
// 裏の巻：同じ場所、ちがう顔ぶれ。体力は 増やさない（数字で のばすと 同じ遊びが 長くなるだけ）。4つめの数＝大将の体力の倍率
export const URA=[
 [[[['shinobi',0,2]],[['ronin',-1.6,3],['shinobi',1.8,5]]],
  [[['tate',0,1],['archer',0,8]],[['sohei',-2,4],['bandit',0,3],['bandit',2.4,4]]],
  [[['twin',-1.4,2],['twin',1.4,2]],[['brute',-1.8,4],['shinobi',2.2,5]]],
  [[['hiya',-4,7],['hiya',4,7],['bandit',0,2]],[['shinobi',0,5,2.2,2]]],
  [[['kage',0,3,.55]],[['boss',0,4,.7]]]],
 [[[['twin',-1.3,1],['twin',1.3,1.4]],[['archer',-3,8],['archer',3,8],['ronin',0,3]]],
  [[['sohei',-2,2],['shinobi',2,3]],[['tate',0,3],['shinobi',-2.4,5],['shinobi',2.4,5]]],
  [[['brute',0,2],['brute',2.4,5]],[['twin',-1.8,4],['twin',1.8,4],['archer',0,9]]],
  [[['ronin',-2.2,2],['ronin',0,3],['ronin',2.2,2]],[['shinobi',-1.8,4],['sohei',1.6,4],['bandit',0,5,0,4]]],
  [[['kage',-1.8,3,.55],['kage',1.8,3.4,.55]]]],
 [[[['tate',-1.4,1],['spear',1.4,3]],[['brute',0,4],['archer',-3,8]]],
  [[['shinobi',-2,2],['ronin',2,2]],[['hiya',0,8],['sohei',-2,4],['bandit',2,3]]],
  [[['tate',-1.6,2],['tate',1.6,2]],[['twin',-1.6,4],['twin',1.6,4],['spear',0,6]]],
  [[['brute',-1.8,2],['shinobi',1.8,4]],[['twin',-1,4],['twin',1,4],['bandit',-2,1,0,1],['ronin',2,1,0,1]]],
  [[['shiro',0,3,.6]],[['gouka',0,4,.6]]]],
 [[[['shinobi',-1.8,2],['hiya',0,7]],[['sohei',-1.8,3],['tate',1.8,3]]],
  [[['brute',0,2],['hiya',3,8]],[['ronin',-2,4],['ronin',2,4],['hiya',0,8]]],
  [[['twin',-1.6,2],['twin',1.6,2]],[['brute',-1.8,4],['tate',1.8,4]]],
  [[['shinobi',-2.2,3],['shinobi',2.2,3],['tate',0,3]],[['hiya',0,8],['ronin',0,5,1.8,2]]],
  [[['boss',0,3,.35]],[['kage',0,4,.45]],[['shiro',0,4,.4]],[['gouka',0,4,.8]]]]];
export const URT=[['裏　雨の村','影が 先に 来ていた'],['裏　月夜の竹林','足音が ふたつ'],['裏　雪の峠','雪の奥に 火が 見える'],['裏　炎の夜','みな、灯の番だった']],
 URM=['影は 村を 守っていた。','どちらが 影だったのか、だれも 知らない。','白い鬼は、火に 手を かざしていた。','四つの面を ならべて、灯を ひとつずつ 置いた。'];
// 試練：w 波, only 決まり(iai 見切りと居合だけ/par 弾きだけ), one 一太刀で決まる, hp 体力の倍率, time 名人の時間(秒)
export const TRI=[
 {k:'mikiri',n:'一閃',d:'居合の ほかでは 傷つかない相手',a:1,w:[[['bandit',0,3]],[['bandit',-1.8,4],['bandit',1.8,4]]],only:'iai',time:22},
 {k:'hajiki',n:'鉄の音',d:'弾いた時だけ 傷がつく。鞘には 納められない',a:0,w:[[['bandit',0,3]],[['bandit',-1.6,4],['bandit',1.6,4]]],only:'par',time:45,hp:.6},
 {k:'ya',n:'矢の雨',d:'弓が 三張り。光った瞬間に 射返すか、斬って詰める',a:4,w:[[['archer',-5,7],['archer',0,9],['archer',5,7]]],time:15},
 {k:'hito',n:'一太刀',d:'どちらも 一太刀で 決まる',a:3,w:[[['bandit',0,3]],[['spear',-1.8,4],['bandit',1.8,4]],[['bandit',-2.2,5],['ronin',0,5],['spear',2.2,5]]],one:1,time:18,after:3},
 {k:'jun',n:'十人斬り',d:'雑兵 十人。休みなし',a:4,w:[[['bandit',-2,3],['bandit',2,3]],[['bandit',-3,4],['bandit',0,5],['bandit',3,4]],[['bandit',-3,4],['bandit',0,5],['bandit',3,4],['bandit',1.5,7]],[['bandit',0,4]]],hp:.55,time:35,after:3},
 {k:'sakagura',n:'酒樽くずし',d:'刀は 通らない。樽を ころがして 倒せ',a:1,w:[[['bandit',0,3]],[['bandit',-1.8,4],['bandit',1.8,4]],[['spear',-2,5],['brute',1.5,5]]],only:'taru',tip:'sake',time:25,after:3},
 {k:'oni',n:'二匹の鬼',d:'金棒が 二本。赤い×の光は 受けられない',a:2,w:[[['brute',-2,3],['brute',2,4]]],time:22,after:6},
 {k:'madoi',n:'まどい',d:'振りかぶって 止まる剣。動きを見るな、光を見ろ',a:0,night:1,w:[[['ronin',0,3]],[['ronin',-2,4],['ronin',2,4]]],only:'iai',time:28,after:6},
 {k:'takedaoshi',n:'竹たおし',d:'刀は 通らない。竹を 斬って 下じきにしろ',a:1,night:1,w:[[['bandit',0,3]],[['bandit',-2,4],['bandit',2,4]],[['spear',-2.4,4],['ronin',2.4,4]]],only:'take',tip:'take',time:30,after:8},
 {k:'yami',n:'闇討ち',d:'消えたら 後ろ',a:3,night:1,w:[[['shinobi',0,3]],[['shinobi',-2.4,4],['shinobi',2.4,4]],[['shinobi',-2.4,4],['shinobi',2.4,4],['shinobi',0,6]]],time:36,after:10},
 {k:'menn',n:'鬼面 ふたたび',d:'鬼面の将と 居合だけで',a:4,w:[[['boss',0,3]]],only:'iai',hp:.7,time:30,after:14},
 {k:'tanizoko',n:'谷ぎわ',d:'刀は 通らない。左の谷へ 追いこんで、兜割りで 落とせ',a:1,snow:1,w:[[['bandit',-2,3]],[['bandit',-2.5,4],['spear',0,5]],[['bandit',-3,3],['ronin',-1,5],['bandit',1,4]]],only:'tani',tip:'tani',time:40,after:14},
 {k:'tamatsuki',n:'玉突き',d:'刀は 通らない。氷の上で 斬りとばし、仲間へ ぶつけろ',a:1,snow:1,w:[[['bandit',-1.6,2],['bandit',1.6,3]],[['bandit',-2.5,3],['spear',0,5],['bandit',2.5,3]],[['ronin',-2.6,2],['bandit',-1,5],['bandit',1.4,5],['spear',3,2]]],only:'kori',tip:'koma',time:24,after:16},
 {k:'kage',n:'影 ふたたび',d:'斬られたら 終わり。影は 居合でしか 斬れない',a:4,night:1,w:[[['kage',0,3]]],only:'iai',one:2,hp:.55,time:35,after:18},
 {k:'futago',n:'双つ影',d:'一人目を斬ったら すぐ納めて、二つめの光を 待つ',a:1,snow:1,w:[[['twin',-1.3,3],['twin',1.3,3.3]],[['twin',-1.6,4],['twin',1.6,4]]],only:'iai',time:26,after:15},
 {k:'fubuki',n:'吹雪',d:'姿が かすむ。光だけを 見ろ',a:4,snow:2,w:[[['ronin',0,3]],[['spear',-2,4],['bandit',2,4]],[['ronin',-2.4,4],['shinobi',2.4,5]]],time:32,after:20},
 {k:'sanki',n:'三鬼',d:'鬼面、影、白鬼。つづけて 三人',a:4,snow:1,w:[[['boss',0,3]],[['kage',0,4]],[['shiro',0,4]]],hp:.42,time:45,after:26},
 {k:'tatewari',n:'盾割り',d:'正面は 盾が 受ける。弾くか、鞘の一撃で 崩せ',a:2,fire:1,w:[[['tate',0,3]],[['tate',-1.8,4],['tate',1.8,4]]],time:28,after:18},
 {k:'hinoumi',n:'火の海',d:'火は だれでも 焼く。敵を 火の中へ',a:4,fire:1,w:[[['hiya',-4,7],['hiya',4,7],['bandit',0,3]],[['hiya',0,9],['tate',-2,4],['bandit',2,4],['bandit',0,5]]],time:36,after:24}];
// 稽古場：倒れない。ひとりずつ 出てきて、離した時の 早い・遅いが 目盛りに出る（main.js の ui.tim）
// 百鬼の夜の道：五波ごとに えらぶ。nt=空（0雨 1月 2雪 3炎）、g=得る、l=失う。はじめの1つは いつも出る 安全な道
export const MICHI=[{k:'ame',n:'雨の道',g:'灯が 三つ ともり、傷が いえる',l:'なし',nt:0,rest:1},
 {k:'tsuki',n:'月の道',g:'すぐに 護り札を ひとつ',l:'敵が ひとり ふえる',nt:1,more:1.2,fuda:1},
 {k:'yuki',n:'雪の道',g:'倒すたびに 体力 ＋8',l:'吹雪で 姿が かすむ',nt:2,blz:1,eat:8},
 {k:'hi',n:'炎の道',g:'斬る傷 ＋45％・油樽が 二つ',l:'受ける傷 ＋30％',nt:3,tar:1,on:m=>{m.atk*=1.45;m.hurt*=1.3},off:m=>{m.atk/=1.45;m.hurt/=1.3}}];
export const DOJO={k:'dojo',n:'稽古場',dojo:1,a:1,w:[[['bandit',0,3]],[['spear',0,3]],[['ronin',0,3]],[['shinobi',0,3]],[['brute',0,3]]]};
// 灯の技：灯をひとつ使う。回復と同じ灯なので、攻めるか 守るかの えらび。at=[章,戦い] を終えると覚える
export const WAZA=[{k:'getsu',n:'月輪',s:'月',d:'まわりを ひとまわり 斬りはらう',at:[0,0]},{k:'ama',n:'雨貫き',s:'雨',d:'遠くまで 一直線に 突く',at:[0,2]},{k:'tomoshi',n:'灯の刃',s:'火',d:'十秒のあいだ 刀が燃え、受けの上からも 斬れる',at:[1,1]},{k:'shizu',n:'雪しずか',s:'静',d:'四秒のあいだ、まわりの時が ゆっくりになる',at:[2,1]},{k:'hiba',n:'火走り',s:'走',d:'地を走る火で 遠くの敵を 焼く。盾も 効かない',at:[3,1]}];
// 教え：地蔵で もらう「玉」で覚える。いつでも 返して えらび直せる（試練では働かない）
export const OSHI=[{k:'iki',n:'深い息',d:'息を整える時の 回復 ＋25％',c:1,f:m=>{m.heal*=1.25}},{k:'tai',n:'太い幹',d:'体力の上限 ＋15',c:1,f:m=>{m.mx+=15}},{k:'saya',n:'なめらかな鞘',d:'鞘の力が 3割 早く たまる',c:1,f:m=>{m.ch*=1.3}},{k:'ashi',n:'軽い足',d:'かわしが 長く 遠くなる',c:1,f:m=>{m.dod*=1.14}},{k:'tane',n:'灯だね',d:'戦いを 灯ふたつで 始める',c:1,f:m=>{m.ki0=2}},{k:'omo',n:'重い刃',d:'体崩し ＋35％',c:2,f:m=>{m.ps*=1.35}},{k:'zan',n:'残心',d:'とどめと 闇討ちで 体力 ＋12',c:2,f:m=>{m.zan=12}},{k:'hibi',n:'響き',d:'弾くと 灯が 半分 よけいに たまる',c:2,f:m=>{m.hibi=.5}}];
// 地蔵の声 [章][地蔵]：先に全部は言わない。灯守は 火を分ける役目、業火は 火をひとりで抱えた灯守の 果て。20こ そろうと つながる
export const KOE=[
 ['灯が 消えて、みな 山へ 逃げたよ','鬼の面は、もとは 祭の面だった','この村の火は、もらい火 ひとつから','灯守は ひとりで 泣いていたよ','面の下は、だれも 見ていない'],
 ['竹は 知っている。二人 通ったのに、足音は ひとつ','鳥居の 数だけ、灯守が いた','影は、消えた灯の かたち','おまえと 同じ 歩き方だった','池に うつる方が、ほんとうかもしれない'],
 ['寒いと、人は 火を 欲しがる','分けた火は 減らない。抱いた火だけが 熱くなる','白い鬼も、昔は こごえた子ども','ここで 手を 合わせた人は、みな 笑っていた','火を ぜんぶ 持って行った人がいる'],
 ['熱いね。でも、これも おなじ火だよ','あの人は、もう 消したくなかっただけ','抱えた火が、あの人を 食べた','斬るのは 人か、火か','おわったら、火を 分けてあげて']];
// 一句：巻ごとに 五・七・五を 3つずつ。どう組んでも 句になるように
export const KU=[
 [['雨あがり','灯の消えて','もみじ散る'],['軒に残った','だれも呼ばない','水たまり踏む'],['人の声','秋の風','わが名かな']],
 [['月ひとつ','竹の夜や','ほたる火や'],['影は二つに','水は黙って','足音ばかり'],['鞘の冷え','連れてゆく','鳴らぬ笛']],
 [['雪の道','白い息','滝こおる'],['返事のように','まだあたたかい','音をなくして'],['手のひらよ','遠い灯よ','夜が明ける']],
 [['火の粉舞う','燃える村','赤い空'],['母の名を呼ぶ','分ければ減らぬ','守れぬものを'],['灯をひとつ','朝を待つ','背に負うて']]];
export const MUS=['面の下には、だれも いなかった。','影は 笑って、鞘を 置いていった。','雪の下に、小さな 手ぶくろが ひとつ。','火は 分けられた。今夜は どの家にも、灯が ある。'];
// 誉れ：巻ごとに3つ。1度の通しの中で数える（k＝G.stat の名前、c＝数。r:1 は おえた時に しらべる）。その巻の場所の遊びを 1つは入れる
export const HOMARE=[
 [{n:'酒樽を 三人に 当てる',k:'rl',c:3},{n:'闇討ちを 決める',k:'am',c:1},{n:'見切り 八人',k:'mikiri',c:8}],
 [{n:'竹で 三人 よろけさせる',k:'bm',c:3},{n:'一騎討ち 二度 待ち切る',k:'duel',c:2},{n:'影に 斬り返されず おえる',k:'ct',c:0,r:1}],
 [{n:'谷へ 二人 落とす',k:'vl',c:2},{n:'弾き 六度',k:'par',c:6},{n:'傷 五つまでで おえる',k:'hit',c:5,r:1}],
 [{n:'油樽で 五度 焼く',k:'tk',c:5},{n:'とどめ 八度',k:'fin',c:8},{n:'倒れずに おえる',k:'dead',c:0,r:1}]];
// 装い（見た目だけ。強さは変わらない）。need＝集めた灯の数
export const FIT=[{n:'藍',need:0},
 {n:'朱',need:3,p:{c1:0x7a2a1e,c2:0x2b2826,lace:0x7d2a1c,cord:0xc9b27a,sash:0x26221f},cape:0xa89c80,tr:[1.2,.92,.75]},
 {n:'白雪',need:7,p:{c1:0xb4b0a6,c2:0x8b8a86,lace:0xa9a79f,cord:0x7f8fa8,lq:0x55565a,sash:0x5d6a80,col:0xe4e0d6},cape:0xc4c4c0,tr:[.9,1.05,1.2]},
 {n:'苔',need:12,p:{c1:0x434b30,c2:0x35301f,lace:0x3f4a2a,cord:0xb08a3a,sash:0x6a5426},cape:0x6f6a48,tr:[.9,1.1,.8]},
 {n:'墨',need:18,p:{c1:0x1c1c20,c2:0x141417,lace:0x232327,cord:0xa8a49a,lq:0x0c0c0e,sash:0x8c1f16,col:0x3a3836},cape:0x2a2a2e,tr:[1.25,.35,.25]},
 {n:'金の夜明け',need:26,p:{c1:0x6b5426,c2:0x2e2419,lace:0x8a6a26,cord:0xd8b45a,lq:0x3a2a14,sash:0x7a1f16,col:0xe6d8b0},cape:0xb8954a,tr:[1.35,1.05,.55]},
 // 「完」を見た人だけ
 {n:'先代の白',need:9999,p:{c1:0xbdb6a6,c2:0x8f897c,lace:0xb3aa95,cord:0xd8b45a,lq:0x2a2622,sash:0x7a1f16,col:0xe6dfce},cape:0xcfc7b4,tr:[1.3,1.15,.8]}];
// 今日の一本：日付から 顔ぶれ・空・護り札・場所が決まる（だれが遊んでも その日は同じ）。休んでも 何も減らない
export const DNM={bandit:'野盗',spear:'槍',archer:'弓',brute:'金棒',ronin:'浪人',shinobi:'忍び',sohei:'僧兵',twin:'双子',tate:'盾',hiya:'火矢'};
export function dayT(d=new Date()){const y=d.getFullYear(),m=d.getMonth()+1,dd=d.getDate(),day=y*10000+m*100+dd;let s=day*2654435761>>>0;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<4;i++)r();
 const sky=r()*4|0,C={bandit:1,spear:1.6,archer:1.7,ronin:1.8,shinobi:2.1,brute:3.2,sohei:2.6,tate:2,hiya:2},ks=Object.keys(C).filter(k=>k!=='hiya'||sky===3).filter(k=>k!=='bandit');const pick=[];while(pick.length<3){const k=ks[r()*ks.length|0];if(!pick.includes(k))pick.push(k)}
 const wave=(b,first)=>{const o=[];while(o.length<4){const c=[...pick,'bandit'].filter(k=>C[k]<=b&&(k==='bandit'||o.filter(q=>q===k).length<2));if(!c.length)break;const k=first&&!o.length&&C[first]<=b?first:c[r()*c.length|0];o.push(k);b-=C[k]}return o.map((k,i)=>[k,(i%2?1:-1)*(o.length>1?1.7+1.4*(i>>1):0),k==='archer'||k==='hiya'?8.5:4+(i>>1)*1.6])};
 const w=[wave(3.3,pick[0]),wave(4.8,pick[1]),wave(6.4,pick[2])];if(r()<.3)w[2]=[['twin',-1.6,4],['twin',1.6,4],[pick[0],0,pick[0]==='archer'||pick[0]==='hiya'?8.5:6]];
 return{k:'day',day,n:'今日の 一本',dt:`${m}月${dd}日`,a:[1,3,4][r()*3|0],w,fu:r(),time:32,sky,...[{},{night:1},{snow:r()<.4?2:1},{fire:1}][sky]}}
