// 第二章の並び・試練・装い（遊びの中身の表。数字はここで調整する）
// 第二章「月夜の巻」：動きにだまされない（浪人）→ 後ろを取られる（忍び）→ 合わせ技 → もう一人の自分（影）
export const WAVES2=[[[['ronin',0,1]],[['ronin',-1.6,3],['bandit',1.6,4]]],
 [[['shinobi',0,2]],[['shinobi',-2,4],['spear',2,3]],[['shinobi',-2.4,5],['ronin',2,4]]],
 [[['brute',-2,3],['archer',2.5,7]],[['brute',-1.8,4],['ronin',2.2,4]]],
 [[['shinobi',-2,3],['shinobi',2,3]],[['ronin',-2,5],['spear',2,4],['archer',0,8]],[['shinobi',-2.5,5],['ronin',0,5],['ronin',2.5,6]]],
 [[['kage',0,3]]]];
// 第三章「雪の朝」：二度来る薙ぎ（僧兵）→ 二つ続けて光る（双子）→ 合わせ技 → 吹雪の中、光だけを見る（白鬼）
export const WAVES3=[[[['sohei',0,1]],[['sohei',-1.7,3],['ronin',1.7,4]]],
 [[['twin',-1.3,1],['twin',1.3,1.4]],[['twin',-1.6,4],['twin',1.6,4],['archer',0,9]]],
 [[['brute',-2,3],['sohei',2,4]],[['shinobi',-2.4,5],['shinobi',2.4,5],['sohei',0,5]]],
 [[['twin',-1.6,2],['twin',1.6,2]],[['twin',-2,4],['twin',2,4],['sohei',0,6]],[['brute',-1.8,4],['brute',1.8,5]]],
 [[['shiro',0,3]]]];
// 終の巻「炎の夜」：正面から斬れない（盾持ち）→ 足場が燃える（火矢。火は敵も焼く）→ 合わせ技 → 三つの型を使う 業火
export const WAVES4=[[[['tate',0,1]],[['tate',-1.6,3],['bandit',1.6,4]]],
 [[['hiya',0,5],['bandit',-1.6,1]],[['hiya',2,8],['tate',-1.8,3],['bandit',1.6,4]]],
 [[['tate',-1.6,2],['tate',1.6,2]],[['brute',0,4],['hiya',3,8]]],
 [[['twin',-1.6,2],['twin',1.6,2]],[['sohei',-2,4],['tate',2,4],['hiya',0,8]],[['shinobi',-2.4,5],['ronin',2.2,5],['tate',0,5]]],
 [[['gouka',0,3]]]];
// 試練：w 波, only 決まり(iai 見切りと居合だけ/par 弾きだけ), one 一太刀で決まる, hp 体力の倍率, time 名人の時間(秒)
export const TRI=[
 {k:'mikiri',n:'一閃',d:'居合の ほかでは 傷つかない相手',a:1,w:[[['bandit',0,3]],[['bandit',-1.8,4],['bandit',1.8,4]]],only:'iai',time:22},
 {k:'hajiki',n:'鉄の音',d:'弾いた時だけ 傷がつく。鞘には 納められない',a:0,w:[[['bandit',0,3]],[['bandit',-1.6,4],['bandit',1.6,4]]],only:'par',time:45,hp:.6},
 {k:'ya',n:'矢の雨',d:'弓が 三張り。光った瞬間に 射返すか、斬って詰める',a:4,w:[[['archer',-5,7],['archer',0,9],['archer',5,7]]],time:15},
 {k:'hito',n:'一太刀',d:'どちらも 一太刀で 決まる',a:3,w:[[['bandit',0,3]],[['spear',-1.8,4],['bandit',1.8,4]],[['bandit',-2.2,5],['ronin',0,5],['spear',2.2,5]]],one:1,time:18,after:3},
 {k:'jun',n:'十人斬り',d:'雑兵 十人。休みなし',a:4,w:[[['bandit',-2,3],['bandit',2,3]],[['bandit',-3,4],['bandit',0,5],['bandit',3,4]],[['bandit',-3,4],['bandit',0,5],['bandit',3,4],['bandit',1.5,7]],[['bandit',0,4]]],hp:.55,time:35,after:3},
 {k:'oni',n:'二匹の鬼',d:'金棒が 二本。赤い光は 受けられない',a:2,w:[[['brute',-2,3],['brute',2,4]]],time:22,after:6},
 {k:'madoi',n:'まどい',d:'振りかぶって 止まる剣。動きを見るな、光を見ろ',a:0,night:1,w:[[['ronin',0,3]],[['ronin',-2,4],['ronin',2,4]]],only:'iai',time:28,after:6},
 {k:'yami',n:'闇討ち',d:'消えたら 後ろ',a:3,night:1,w:[[['shinobi',0,3]],[['shinobi',-2.4,4],['shinobi',2.4,4]],[['shinobi',-2.4,4],['shinobi',2.4,4],['shinobi',0,6]]],time:36,after:10},
 {k:'menn',n:'鬼面 ふたたび',d:'鬼面の将と 居合だけで',a:4,w:[[['boss',0,3]]],only:'iai',hp:.7,time:30,after:14},
 {k:'kage',n:'影 ふたたび',d:'斬られたら 終わり。影は 居合でしか 斬れない',a:4,night:1,w:[[['kage',0,3]]],only:'iai',one:2,hp:.55,time:35,after:18},
 {k:'futago',n:'双つ影',d:'一人目を斬ったら すぐ納めて、二つめの光を 待つ',a:1,snow:1,w:[[['twin',-1.3,3],['twin',1.3,3.3]],[['twin',-1.6,4],['twin',1.6,4]]],only:'iai',time:26,after:15},
 {k:'fubuki',n:'吹雪',d:'姿が かすむ。光だけを 見ろ',a:4,snow:2,w:[[['ronin',0,3]],[['spear',-2,4],['bandit',2,4]],[['ronin',-2.4,4],['shinobi',2.4,5]]],time:32,after:20},
 {k:'sanki',n:'三鬼',d:'鬼面、影、白鬼。つづけて 三人',a:4,snow:1,w:[[['boss',0,3]],[['kage',0,4]],[['shiro',0,4]]],hp:.42,time:45,after:26},
 {k:'tatewari',n:'盾割り',d:'正面は 盾が 受ける。弾くか、鞘の一撃で 崩せ',a:2,fire:1,w:[[['tate',0,3]],[['tate',-1.8,4],['tate',1.8,4]]],time:28,after:18},
 {k:'hinoumi',n:'火の海',d:'火は だれでも 焼く。敵を 火の中へ',a:4,fire:1,w:[[['hiya',-4,7],['hiya',4,7],['bandit',0,3]],[['hiya',0,9],['tate',-2,4],['bandit',2,4],['bandit',0,5]]],time:36,after:24}];
// 稽古場：倒れない。ひとりずつ 出てきて、離した時の 早い・遅いが 目盛りに出る（main.js の ui.tim）
export const DOJO={k:'dojo',n:'稽古場',dojo:1,a:1,w:[[['bandit',0,3]],[['spear',0,3]],[['ronin',0,3]],[['shinobi',0,3]],[['brute',0,3]]]};
// 灯の技：灯をひとつ使う。回復と同じ灯なので、攻めるか 守るかの えらび。at=[章,戦い] を終えると覚える
export const WAZA=[{k:'getsu',n:'月輪',s:'月',d:'まわりを ひとまわり 斬りはらう',at:[0,0]},{k:'ama',n:'雨貫き',s:'雨',d:'遠くまで 一直線に 突く',at:[0,2]},{k:'tomoshi',n:'灯の刃',s:'火',d:'十秒のあいだ 刀が燃え、受けの上からも 斬れる',at:[1,1]},{k:'shizu',n:'雪しずか',s:'静',d:'四秒のあいだ、まわりの時が ゆっくりになる',at:[2,1]},{k:'hiba',n:'火走り',s:'走',d:'地を走る火で 遠くの敵を 焼く。盾も 効かない',at:[3,1]}];
// 教え：地蔵で もらう「玉」で覚える。いつでも 返して えらび直せる（試練では働かない）
export const OSHI=[{k:'iki',n:'深い息',d:'息を整える時の 回復 ＋25％',c:1,f:m=>{m.heal*=1.25}},{k:'tai',n:'太い幹',d:'体力の上限 ＋15',c:1,f:m=>{m.mx+=15}},{k:'saya',n:'なめらかな鞘',d:'鞘の力が 3割 早く たまる',c:1,f:m=>{m.ch*=1.3}},{k:'ashi',n:'軽い足',d:'かわしが 長く 遠くなる',c:1,f:m=>{m.dod*=1.14}},{k:'tane',n:'灯だね',d:'戦いを 灯ふたつで 始める',c:1,f:m=>{m.ki0=2}},{k:'omo',n:'重い刃',d:'体崩し ＋35％',c:2,f:m=>{m.ps*=1.35}},{k:'zan',n:'残心',d:'とどめと 闇討ちで 体力 ＋12',c:2,f:m=>{m.zan=12}},{k:'hibi',n:'響き',d:'弾くと 灯が 半分 よけいに たまる',c:2,f:m=>{m.hibi=.5}}];
// 装い（見た目だけ。強さは変わらない）。need＝集めた灯の数
export const FIT=[{n:'藍',need:0},
 {n:'朱',need:3,p:{c1:0x7a2a1e,c2:0x2b2826,lace:0x7d2a1c,cord:0xc9b27a,sash:0x26221f},cape:0xa89c80,tr:[1.2,.92,.75]},
 {n:'白雪',need:7,p:{c1:0xb4b0a6,c2:0x8b8a86,lace:0xa9a79f,cord:0x7f8fa8,lq:0x55565a,sash:0x5d6a80,col:0xe4e0d6},cape:0xc4c4c0,tr:[.9,1.05,1.2]},
 {n:'苔',need:12,p:{c1:0x434b30,c2:0x35301f,lace:0x3f4a2a,cord:0xb08a3a,sash:0x6a5426},cape:0x6f6a48,tr:[.9,1.1,.8]},
 {n:'墨',need:18,p:{c1:0x1c1c20,c2:0x141417,lace:0x232327,cord:0xa8a49a,lq:0x0c0c0e,sash:0x8c1f16,col:0x3a3836},cape:0x2a2a2e,tr:[1.25,.35,.25]},
 {n:'金の夜明け',need:26,p:{c1:0x6b5426,c2:0x2e2419,lace:0x8a6a26,cord:0xd8b45a,lq:0x3a2a14,sash:0x7a1f16,col:0xe6d8b0},cape:0xb8954a,tr:[1.35,1.05,.55]}];
