/* 勝敗を決める計算だけ。描画・音・時計・乱数は使わない（あとでオンラインにするとき 両方の端末で同じ結果にするため）。
   長さは 1/1000 m の整数、時間は 1/60 秒のコマ。状態 S は JSON にできる物だけで持つ。 */
export const L=1,R=2,U=4,D=8,P1=16,P2=32,P3=64,SP=128,TH=256,IM=512,PA=1024,AS=2048,K1=4096,K2=8192,K3=16384; // クラシック：P1〜3＝弱中強パンチ、K1〜3＝弱中強キック／モダン：P1〜3＝弱中強
export const OPEN=3800; // 開幕の間合い(mm)。2500→3000→3800（ユーザー指摘「もっと離していい」）。前ステップ1回では どの技も とどかず、ラッシュか とびこみで はじめて とどく
export const STAGES=7; // 舞台の数（stage.js の LK）
export const WALL=4600,ROUND=99*60,BAR=1000,DMAX=6000,SLV=10000,SMAX=30000;
const BODY=430,GRAV=12,HB=330; // からだの半分のはば／重力／やられ判定の半分のはば

/* su 当たり始め／ac 当たる時間／re スキ／oh 当てたあとの有利／ob ガードされたあとの有利／dmg／kb 押す強さ
   box 前x0,x1・高さy0,y1（x1 は 絵の 手足の先に合わせる。test/reach.cjs で確かめる）／mv 前に進む[から,まで,速さ]／inv 無敵[から,まで]
   kd ふっとばす[横,縦]／lv 'l'=しゃがみガードだけ 'o'=立ちガードだけ／c 必殺でキャンセル可／ch 弱の連打がつながる
   dive[横,縦] 空中から まっすぐ落ちる速さ／lr 着地のスキ／gr[間合い,持ち上げる高さ] つかみ技（ガードできない・投げぬけ できない）／ar[から,まで] 1発だけ がまんできる
   multi[回数,間]／jp うかせた後の 追いうちのしやすさ／pinv 飛び道具をくぐる[から,まで]／low 姿勢が低い／v 弱・強・強化のちがい */
const im={n:'インパクト',su:26,ac:3,re:35,oh:0,ob:-3,dmg:800,kb:150,box:[100,1300,700,1750],mv:[8,26,42],kd:[120,170],big:1};
const rv={n:'ガード反撃',su:20,ac:3,re:26,oh:0,ob:-8,dmg:500,kb:170,box:[0,1300,500,1700],mv:[4,20,30],inv:[0,23],kd:[130,170],big:1};
export const CH=[
 {key:'hayato',name:'ハヤト',kind:'人間',hp:10000,walk:47,back:32,dash:1252,bdash:923,jx:50,desc:'飛び道具と対空技。間合いを取って戦う',
  mv:{im,rv,
   l:{n:'ジャブ',su:4,ac:3,re:7,oh:4,ob:-1,dmg:300,kb:30,box:[100,1090,1000,1600],c:1,ch:1},
   m:{n:'中段突き',su:6,ac:4,re:12,oh:6,ob:-1,dmg:600,kb:40,box:[100,1300,850,1500],c:1},
   h:{n:'まわしげり',su:10,ac:4,re:19,oh:3,ob:-3,dmg:800,kb:60,box:[100,1540,800,1800],c:1,big:1},
   dl:{n:'下段こづき',su:5,ac:2,re:9,oh:3,ob:-2,dmg:250,kb:30,box:[100,1090,0,600],lv:'l',c:1,ch:1},
   dm:{n:'下段げり',su:8,ac:3,re:19,oh:1,ob:-6,dmg:500,kb:40,box:[100,1410,0,450],lv:'l',c:1},
   dh:{n:'足ばらい',su:9,ac:3,re:24,oh:0,ob:-12,dmg:900,kb:50,box:[100,1520,0,450],lv:'l',kd:[25,120],big:1},
   fm:{n:'かかと落とし',su:21,ac:3,re:17,oh:3,ob:-3,dmg:600,kb:40,box:[100,1320,500,1900],lv:'o',mv:[4,20,20],big:1},
   hp:{n:'正拳突き',su:9,ac:4,re:18,oh:2,ob:-3,dmg:800,kb:55,box:[100,1380,900,1650],c:1,big:1},
   lk:{n:'小げり',su:5,ac:3,re:11,oh:2,ob:-3,dmg:300,kb:32,box:[100,1200,250,1000],c:1},
   mk:{n:'前げり',su:8,ac:4,re:17,oh:3,ob:-4,dmg:700,kb:50,box:[100,1460,700,1500]},
   clp:{n:'しゃがみ小突き',su:4,ac:2,re:9,oh:4,ob:-1,dmg:300,kb:30,box:[100,1080,400,1000],c:1,ch:1},
   cmp:{n:'しゃがみ中突き',su:6,ac:4,re:13,oh:5,ob:0,dmg:600,kb:40,box:[100,1230,400,1050],c:1},
   chp:{n:'しゃがみアッパー',su:8,ac:6,re:23,oh:1,ob:-10,dmg:800,kb:45,box:[0,910,700,2150],c:1,big:1},
   jp:{n:'とび小突き',su:4,ac:10,re:0,oh:0,ob:0,dmg:300,kb:28,box:[-50,760,200,1200],lv:'o',air:1},
   jmp:{n:'とび中突き',su:6,ac:6,re:0,oh:0,ob:0,dmg:700,kb:38,box:[0,820,200,1500],lv:'o',air:1},
   jhp:{n:'とび正拳',su:8,ac:7,re:0,oh:0,ob:0,dmg:800,kb:45,box:[0,860,-50,1100],lv:'o',air:1,big:1},
   jmk:{n:'とび中げり',su:7,ac:7,re:0,oh:0,ob:0,dmg:500,kb:32,box:[-420,790,-50,900],lv:'o',air:1},
   k:{n:'足刀げり',cmd:'236K',su:17,ac:4,re:22,oh:0,ob:-7,dmg:1000,kb:95,sp:1,box:[100,1420,800,1700],mv:[5,17,38],kd:[125,160],big:1,v:{l:{su:14,mv:[4,14,22],dmg:900,ob:-4},h:{su:23,mv:[7,23,60],dmg:1200,ob:-12},o:{su:17,mv:[5,17,60],dmg:900,ob:-4,kd:[60,260],jp:1}}},
   jl:{n:'とびひざ',su:4,ac:18,re:0,oh:0,ob:0,dmg:300,kb:30,box:[-100,620,0,900],lv:'o',air:1},
   jh:{n:'とびげり',su:8,ac:9,re:0,oh:0,ob:0,dmg:800,kb:45,box:[-50,900,-50,900],lv:'o',air:1,big:1},
   n:{n:'気合い弾',cmd:'236',su:14,ac:1,re:31,oh:0,ob:0,dmg:700,sp:1,kb:60,proj:{v:72,hs:31,bs:27},v:{l:{su:16,proj:{v:56,hs:31,bs:28}},h:{su:12,re:34,proj:{v:88,hs:32,bs:28}},o:{su:12,re:28,dmg:800,proj:{v:100,hs:40,bs:32,hp:2,kd:[70,170]}}}},
   f:{n:'疾風突き',cmd:'214',su:16,ac:6,re:19,oh:0,ob:-7,dmg:1000,kb:90,sp:1,box:[100,1230,700,1550],mv:[7,20,95],kd:[85,180],big:1,v:{l:{su:12,mv:[5,15,80],dmg:900,ob:-4},h:{su:21,mv:[8,26,115],dmg:1200,ob:-11},o:{su:14,mv:[5,18,125],dmg:1000,ob:-4,kd:[60,250],jp:1}}},
   d:{n:'昇り拳',cmd:'623',su:6,ac:10,re:38,oh:0,ob:-30,dmg:1200,kb:60,sp:1,box:[0,700,700,2500],mv:[3,9,45],kd:[45,280],lift:270,big:1,v:{l:{su:5,re:33,lift:230,dmg:1100,ob:-24},h:{su:7,re:44,lift:310,dmg:1400,ob:-36},o:{inv:[0,16],dmg:1600,lift:310,ob:-38}}},
   b:{n:'旋風脚',cmd:'214K',su:13,ac:24,re:17,oh:0,ob:-9,dmg:350,kb:50,sp:1,box:[0,1050,700,1600],mv:[8,37,78],lift:125,pinv:[8,34],multi:[3,8],kd:[60,190],big:1},
   s1:{n:'大気合い砲',su:8,ac:30,re:40,oh:0,ob:-22,dmg:400,sp:1,sa:1,kb:30,box:[300,7000,750,1650],inv:[0,9],multi:[5,6],kd:[90,170],beam:1},
   s2:{n:'疾風連撃',su:9,ac:44,re:36,oh:0,ob:-24,dmg:400,sp:1,sa:2,kb:60,box:[100,1200,600,1800],inv:[0,12],mv:[4,50,62],multi:[7,6],kd:[60,260],jp:1},
   s3:{n:'奥義・天昇拳',su:9,ac:10,re:60,oh:0,ob:-46,dmg:4000,sp:1,sa:3,kb:80,box:[0,900,300,2300],inv:[0,20],mv:[2,13,70],kd:[60,130],big:1,
    cs:{len:140,vic:[[0,900,0],[12,900,0],[24,860,0],[36,900,0],[62,840,0],[66,760,250],[86,620,2050]],me:[[0,0,0],[62,0,0],[66,60,120],[86,120,1550]],hit:[[0,12,1250,12],[13,10,1500,8],[26,14,1050,12],[63,20,1500,18],[86,0,2650,28]]}}}},
 {key:'tora',beast:1,name:'ガオウ',kind:'動物（トラ）',hp:9600,walk:50,back:34,dash:1450,bdash:1050,jx:60,desc:'足が速く、近づくと強い。飛び道具はない',
  mv:{im:{...im,box:[100,1380,700,1750]},rv:{...rv,box:[0,1380,500,1700]},
   l:{n:'ひっかき',su:4,ac:3,re:8,oh:4,ob:-1,dmg:300,kb:32,box:[100,1160,950,1600],c:1,ch:1},
   m:{n:'逆ひっかき',su:7,ac:4,re:13,oh:6,ob:1,dmg:650,kb:42,box:[100,1350,850,1650],c:1},
   h:{n:'両づめ',su:12,ac:4,re:20,oh:4,ob:-4,dmg:900,kb:60,box:[100,1450,500,1800],c:1,big:1},
   dl:{n:'足づめ',su:4,ac:3,re:9,oh:3,ob:-2,dmg:250,kb:30,box:[100,1090,0,700],lv:'l',c:1,ch:1},
   dm:{n:'地はい爪',su:9,ac:3,re:19,oh:1,ob:-5,dmg:550,kb:42,box:[100,1380,0,600],lv:'l',c:1},
   dh:{n:'すべり爪',su:11,ac:10,re:20,oh:0,ob:-14,dmg:900,kb:40,box:[100,1300,0,500],lv:'l',mv:[4,20,62],low:1,kd:[25,120],big:1},
   fm:{n:'おおかぶり',su:22,ac:3,re:18,oh:3,ob:-4,dmg:650,kb:40,box:[100,1370,400,1900],lv:'o',mv:[4,21,26],big:1},
   hp:{n:'なぎはらい爪',su:11,ac:4,re:19,oh:3,ob:-4,dmg:850,kb:60,box:[100,1430,800,1700],c:1,big:1},
   lk:{n:'ひざした蹴り',su:5,ac:3,re:11,oh:2,ob:-3,dmg:300,kb:34,box:[100,1240,250,1000],c:1},
   mk:{n:'つき蹴り',su:9,ac:4,re:18,oh:3,ob:-5,dmg:700,kb:55,box:[100,1480,700,1600]},
   clp:{n:'しゃがみ小爪',su:4,ac:3,re:9,oh:4,ob:-1,dmg:300,kb:30,box:[100,1100,400,1050],c:1,ch:1},
   cmp:{n:'しゃがみ中爪',su:7,ac:4,re:13,oh:5,ob:0,dmg:600,kb:42,box:[100,1270,400,1100],c:1},
   chp:{n:'はね上げ爪',su:10,ac:6,re:24,oh:1,ob:-11,dmg:900,kb:45,box:[0,940,700,2200],c:1,big:1},
   jp:{n:'空小爪',su:4,ac:10,re:0,oh:0,ob:0,dmg:300,kb:28,box:[-50,800,200,1200],lv:'o',air:1},
   jmp:{n:'空中爪',su:6,ac:7,re:0,oh:0,ob:0,dmg:650,kb:36,box:[-50,850,100,1300],lv:'o',air:1},
   jhp:{n:'空たたき爪',su:9,ac:7,re:0,oh:0,ob:0,dmg:850,kb:45,box:[0,940,-50,1100],lv:'o',air:1,big:1},
   jmk:{n:'空中げり',su:7,ac:7,re:0,oh:0,ob:0,dmg:500,kb:32,box:[-400,800,-50,900],lv:'o',air:1},
   k:{n:'大車輪げり',cmd:'236K',su:20,ac:8,re:20,oh:0,ob:-6,dmg:1100,kb:90,sp:1,box:[0,1340,300,1700],mv:[4,28,60],kd:[80,200],big:1,v:{l:{su:17,mv:[4,24,44],dmg:1000,ob:-8},h:{su:24,mv:[5,32,78],dmg:1250,ob:-5},o:{su:18,mv:[4,28,80],dmg:1100,ob:-3,kd:[50,260],jp:1}}},
   jl:{n:'空ひっかき',su:5,ac:18,re:0,oh:0,ob:0,dmg:300,kb:26,box:[-50,850,100,1100],lv:'o',air:1},
   jh:{n:'空両づめ',su:8,ac:8,re:0,oh:0,ob:0,dmg:800,kb:40,box:[0,980,-50,1100],lv:'o',air:1,big:1},
   n:{n:'みだれ爪',cmd:'236',su:12,ac:25,re:18,oh:0,ob:-6,dmg:240,kb:36,sp:1,box:[100,1210,700,1700],mv:[4,36,42],multi:[5,5],kd:[60,170],v:{l:{su:10,ac:15,multi:[3,5],mv:[3,24,36],dmg:300,ob:-4},h:{su:15,ac:35,multi:[7,5],mv:[5,48,46],dmg:210,ob:-9},o:{su:10,ac:35,multi:[7,5],mv:[3,44,52],dmg:220,ob:-4,kd:[50,240],jp:1}}},
   f:{n:'とびかかり',cmd:'214',su:18,ac:14,re:14,oh:0,ob:-4,dmg:1100,kb:80,sp:1,box:[0,1150,100,1500],mv:[8,31,105],pinv:[8,26],kd:[80,180],lift:150,big:1,v:{l:{su:16,mv:[7,28,75],dmg:1000,ob:-6},h:{su:21,mv:[9,35,130],dmg:1200,ob:-3},o:{su:16,mv:[6,30,135],dmg:1200,ob:2,kd:[50,250],jp:1}}},
   d:{n:'ほえ返し',cmd:'623',su:7,ac:6,re:38,oh:0,ob:-30,dmg:1200,kb:130,sp:1,box:[-500,900,0,2300],kd:[100,230],big:1,v:{l:{su:6,dmg:1100,ob:-26},h:{su:9,re:42,dmg:1400,ob:-34},o:{inv:[0,13],dmg:1600}}},
   b:{n:'くぐり爪',cmd:'214K',su:23,ac:6,re:18,oh:0,ob:-8,dmg:900,kb:70,sp:1,box:[100,1150,0,900],mv:[3,24,92],pinv:[2,24],low:1,lv:'l',kd:[40,150],big:1},
   s1:{n:'爪あらし',su:8,ac:32,re:34,oh:0,ob:-20,dmg:400,sp:1,sa:1,kb:30,box:[100,1230,400,1900],inv:[0,9],mv:[3,38,70],multi:[5,6],kd:[80,190]},
   s2:{n:'連続とびかかり',su:12,ac:40,re:32,oh:0,ob:-22,dmg:520,sp:1,sa:2,kb:50,box:[0,1230,0,2000],inv:[0,14],mv:[4,50,95],multi:[5,8],kd:[70,250],jp:1},
   s3:{n:'奥義・百獣咬み',su:9,ac:12,re:60,oh:0,ob:-46,dmg:4000,sp:1,sa:3,kb:80,box:[0,1250,0,2000],inv:[0,21],mv:[2,14,105],kd:[90,200],big:1,
    cs:{len:164,vic:[[0,850,0],[12,900,0],[96,900,0],[106,900,500],[112,1050,900]],me:[[0,0,0],[4,60,300],[9,250,500],[14,420,0],[94,420,0],[106,250,0]],hit:[[0,10,900,12],[14,8,350,9],[25,6,350,5],[33,6,350,5],[41,6,350,5],[48,6,350,5],[54,6,350,6],[78,18,400,18],[86,5,400,5],[93,5,400,5],[112,0,1700,24]]}}}},
 /* ツバキ：足が長くて速い、体力は いちばん低い。ひとりだけ 空中で必殺技（急降下げり a）が出せる */
 {key:'tsubaki',air:'a',name:'ツバキ',kind:'人間',hp:9600,walk:56,back:40,dash:1400,bdash:1120,jx:60,desc:'長い足技と 空中からの急降下。速いが 打たれ弱い',
  mv:{im,rv,
   l:{n:'つばめ打ち',su:4,ac:3,re:7,oh:4,ob:-1,dmg:270,kb:30,box:[100,1070,1000,1600],c:1,ch:1},
   m:{n:'前げり',su:7,ac:4,re:13,oh:6,ob:-1,dmg:680,kb:44,box:[100,1470,700,1500],c:1},
   h:{n:'横げり',su:12,ac:4,re:21,oh:3,ob:-4,dmg:850,kb:75,box:[100,1700,800,1700],c:1,big:1},
   hp:{n:'裏けん',su:9,ac:4,re:17,oh:3,ob:-3,dmg:750,kb:50,box:[100,1330,900,1650],c:1,big:1},
   lk:{n:'すねげり',su:4,ac:3,re:10,oh:3,ob:-2,dmg:280,kb:32,box:[100,1220,250,1000],c:1,ch:1},
   mk:{n:'つっかけげり',su:9,ac:4,re:18,oh:3,ob:-4,dmg:680,kb:58,box:[100,1600,700,1600]},
   dl:{n:'つま先げり',su:4,ac:2,re:9,oh:3,ob:-2,dmg:240,kb:30,box:[100,1160,0,600],lv:'l',c:1,ch:1},
   dm:{n:'下段のばし',su:8,ac:3,re:18,oh:2,ob:-5,dmg:500,kb:40,box:[100,1490,0,450],lv:'l',c:1},
   dh:{n:'すいめん払い',su:10,ac:3,re:25,oh:0,ob:-13,dmg:850,kb:50,box:[100,1620,0,450],lv:'l',kd:[25,120],big:1},
   fm:{n:'かかと落とし',su:20,ac:3,re:17,oh:3,ob:-3,dmg:600,kb:40,box:[100,1430,500,1950],lv:'o',mv:[4,19,26],big:1},
   clp:{n:'しゃがみ手刀',su:4,ac:2,re:9,oh:4,ob:-1,dmg:270,kb:30,box:[100,1060,400,1000],c:1,ch:1},
   cmp:{n:'しゃがみ掌底',su:6,ac:4,re:13,oh:5,ob:0,dmg:560,kb:40,box:[100,1210,400,1050],c:1},
   chp:{n:'つき上げ',su:9,ac:5,re:23,oh:1,ob:-10,dmg:750,kb:45,box:[0,890,700,2150],c:1,big:1},
   jp:{n:'空手刀',su:4,ac:10,re:0,oh:0,ob:0,dmg:270,kb:28,box:[-50,760,200,1200],lv:'o',air:1},
   jmp:{n:'空うら拳',su:6,ac:6,re:0,oh:0,ob:0,dmg:620,kb:38,box:[0,820,200,1500],lv:'o',air:1},
   jhp:{n:'空打ちおろし',su:8,ac:7,re:0,oh:0,ob:0,dmg:750,kb:45,box:[0,860,-50,1100],lv:'o',air:1,big:1},
   jmk:{n:'めくりげり',su:6,ac:8,re:0,oh:0,ob:0,dmg:500,kb:32,box:[-480,800,-50,900],lv:'o',air:1},
   jl:{n:'空ひざ',su:4,ac:18,re:0,oh:0,ob:0,dmg:270,kb:30,box:[-100,620,0,900],lv:'o',air:1},
   jh:{n:'とび横げり',su:8,ac:9,re:0,oh:0,ob:0,dmg:800,kb:45,box:[-50,1020,-50,900],lv:'o',air:1,big:1},
   a:{n:'急降下げり',cmd:'空中で 必殺',su:6,ac:40,re:0,oh:0,ob:0,dmg:850,kb:36,sp:1,air:1,dive:[92,-96],lr:9,box:[0,760,-100,800],v:{l:{dive:[62,-104],dmg:600},h:{dive:[118,-84],dmg:800,lr:12},o:{dive:[110,-110],dmg:900,lr:4}}},
   n:{n:'百れつ脚',cmd:'236',su:11,ac:24,re:18,oh:0,ob:-3,dmg:290,kb:34,sp:1,box:[100,1420,700,1700],mv:[4,34,34],multi:[5,5],kd:[75,170],v:{l:{su:9,ac:14,multi:[3,5],mv:[3,22,30],dmg:350,ob:-2},h:{su:14,ac:34,multi:[7,5],mv:[5,47,38],dmg:240,ob:-6},o:{su:9,ac:34,multi:[7,5],mv:[3,42,44],dmg:260,ob:-3,kd:[50,240],jp:1}}},
   f:{n:'飛燕ひざ',cmd:'214',su:16,ac:12,re:15,oh:0,ob:-3,dmg:1000,kb:80,sp:1,box:[0,950,300,1700],mv:[6,29,100],pinv:[7,27],lift:140,big:1,kd:[80,190],v:{l:{su:14,mv:[5,25,72],dmg:850,ob:-5},h:{su:20,mv:[7,33,124],dmg:1050,ob:-2},o:{su:15,mv:[5,29,128],dmg:1000,ob:2,kd:[50,250],jp:1}}},
   d:{n:'天舞脚',cmd:'623',su:6,ac:11,re:36,oh:0,ob:-29,dmg:1100,kb:60,sp:1,box:[0,900,600,2500],mv:[3,9,34],kd:[50,270],lift:250,big:1,v:{l:{su:5,re:31,lift:220,dmg:1000,ob:-23},h:{su:7,re:42,lift:290,dmg:1300,ob:-35},o:{inv:[0,15],dmg:1500,lift:300,ob:-37}}},
   b:{n:'すべりげり',cmd:'214K',su:15,ac:12,re:17,oh:0,ob:-8,dmg:850,kb:60,sp:1,box:[100,1080,0,450],mv:[4,26,70],low:1,lv:'l',pinv:[5,26],kd:[30,140],big:1},
   k:{n:'風車げり',cmd:'236K',su:18,ac:8,re:20,oh:0,ob:-6,dmg:1000,kb:90,sp:1,box:[0,1380,300,1700],mv:[4,26,56],kd:[90,200],big:1,v:{l:{su:15,mv:[4,22,40],dmg:900,ob:-8},h:{su:22,mv:[5,30,74],dmg:1150,ob:-4},o:{su:16,mv:[4,26,76],dmg:1000,ob:-3,kd:[50,260],jp:1}}},
   s1:{n:'千れつ脚',su:8,ac:36,re:36,oh:0,ob:-20,dmg:300,sp:1,sa:1,kb:30,box:[100,1440,500,1800],inv:[0,9],mv:[3,42,46],multi:[7,5],kd:[90,190]},
   s2:{n:'つむじ風',su:9,ac:40,re:34,oh:0,ob:-24,dmg:460,sp:1,sa:2,kb:50,box:[0,1380,200,1900],inv:[0,13],mv:[4,46,72],multi:[6,7],kd:[60,260],jp:1},
   s3:{n:'奥義・落花流水',su:9,ac:10,re:60,oh:0,ob:-46,dmg:3900,sp:1,sa:3,kb:80,box:[0,1450,300,2200],inv:[0,20],mv:[2,14,90],kd:[60,170],big:1,
    cs:{len:152,vic:[[0,1100,0],[20,1000,0],[34,1000,900],[46,1080,1300],[84,1080,1650],[100,950,1750],[107,1000,0]],me:[[0,0,0],[24,60,0],[44,120,1150],[84,220,1550],[96,240,1950],[102,260,1750],[110,300,900]],hit:[[0,10,1200,12],[20,12,900,12],[46,8,2150,6],[54,8,2230,6],[62,8,2320,6],[70,8,2400,6],[78,8,2480,8],[100,14,2650,18],[107,0,250,24]]}}}},
 /* ゴウザン：遅くて大きい。近づけば「つかみ技」（gr：[とどく間合い,持ち上げる高さ]）が ガードできない。強攻撃は 1発だけ がまんしながら出せる（ar） */
 {key:'kuma',beast:1,name:'ゴウザン',kind:'動物（クマ）',hp:10300,walk:37,back:26,dash:1020,bdash:820,jx:44,thr:1230,desc:'つかめば 大ダメージ。遅いが いちばん頑丈',
  mv:{im:{...im,box:[100,1500,700,1750],dmg:900},rv:{...rv,box:[0,1400,500,1700]},
   l:{n:'つっぱり',su:5,ac:3,re:8,oh:4,ob:-1,dmg:350,kb:34,box:[100,1170,950,1600],c:1,ch:1},
   m:{n:'熊手',su:8,ac:4,re:14,oh:6,ob:-1,dmg:750,kb:46,box:[100,1370,850,1650],c:1},
   h:{n:'大なぎ',su:16,ac:4,re:23,oh:5,ob:-4,dmg:1100,kb:80,box:[100,1580,500,1800],c:1,big:1,ar:[4,16]},
   hp:{n:'張り手',su:12,ac:4,re:20,oh:4,ob:-4,dmg:950,kb:80,box:[100,1450,800,1700],c:1,big:1},
   lk:{n:'けたぐり',su:6,ac:3,re:12,oh:2,ob:-3,dmg:350,kb:34,box:[100,1240,250,1000],c:1},
   mk:{n:'腹げり',su:11,ac:4,re:19,oh:3,ob:-5,dmg:800,kb:60,box:[100,1500,700,1600]},
   dl:{n:'足ふみ',su:5,ac:3,re:9,oh:3,ob:-2,dmg:300,kb:30,box:[100,1110,0,700],lv:'l',c:1,ch:1},
   dm:{n:'地はい熊手',su:10,ac:3,re:19,oh:1,ob:-5,dmg:650,kb:44,box:[100,1410,0,600],lv:'l',c:1},
   dh:{n:'足払い',su:12,ac:4,re:26,oh:0,ob:-14,dmg:1000,kb:50,box:[100,1550,0,500],lv:'l',kd:[25,120],big:1},
   fm:{n:'のしかかり',su:24,ac:3,re:18,oh:4,ob:-4,dmg:800,kb:40,box:[100,1420,400,1900],lv:'o',mv:[4,23,24],big:1,ar:[6,24]},
   clp:{n:'しゃがみ小熊手',su:5,ac:3,re:9,oh:4,ob:-1,dmg:340,kb:30,box:[100,1120,400,1050],c:1,ch:1},
   cmp:{n:'しゃがみ中熊手',su:8,ac:4,re:14,oh:5,ob:0,dmg:700,kb:42,box:[100,1290,400,1100],c:1},
   chp:{n:'かち上げ',su:10,ac:6,re:25,oh:1,ob:-11,dmg:1000,kb:45,box:[0,970,700,2250],c:1,big:1},
   jp:{n:'空小熊手',su:5,ac:10,re:0,oh:0,ob:0,dmg:330,kb:28,box:[-50,820,200,1200],lv:'o',air:1},
   jmp:{n:'空熊手',su:7,ac:7,re:0,oh:0,ob:0,dmg:700,kb:36,box:[-50,870,100,1300],lv:'o',air:1},
   jhp:{n:'空たたき',su:10,ac:7,re:0,oh:0,ob:0,dmg:950,kb:45,box:[0,960,-50,1100],lv:'o',air:1,big:1},
   jmk:{n:'空中げり',su:8,ac:7,re:0,oh:0,ob:0,dmg:550,kb:32,box:[-420,820,-50,900],lv:'o',air:1},
   jl:{n:'空ひっかき',su:6,ac:18,re:0,oh:0,ob:0,dmg:330,kb:26,box:[-50,870,100,1100],lv:'o',air:1},
   jh:{n:'ボディープレス',su:9,ac:16,re:0,oh:0,ob:0,dmg:950,kb:40,box:[-350,820,-100,900],lv:'o',air:1,big:1},
   n:{n:'大つっぱり',cmd:'236',su:14,ac:20,re:20,oh:0,ob:-7,dmg:270,kb:50,sp:1,box:[100,1230,700,1700],mv:[3,33,54],pinv:[5,37],multi:[4,5],kd:[110,150],v:{l:{su:12,ac:10,multi:[2,5],mv:[3,21,48],pinv:[4,25],dmg:400,ob:-5},h:{su:18,ac:30,multi:[6,5],mv:[4,47,60],pinv:[6,52],dmg:260,ob:-10},o:{su:12,ac:30,multi:[6,5],mv:[3,41,68],pinv:[2,46],dmg:270,ob:-3,kd:[60,240],jp:1}}},
   f:{n:'岩おとし',cmd:'214',su:7,ac:3,re:50,oh:0,ob:0,dmg:1800,kb:0,sp:1,gr:[1200,900],kd:[95,170],big:1,v:{l:{gr:[1320,700],dmg:1500},h:{gr:[1100,1100],dmg:2300},o:{gr:[1340,1100],dmg:2300}}},
   d:{n:'大かち上げ',cmd:'623',su:8,ac:8,re:36,oh:0,ob:-28,dmg:1400,kb:70,sp:1,box:[-100,950,500,2500],kd:[70,270],big:1,v:{l:{su:7,dmg:1250,ob:-24},h:{su:10,re:42,dmg:1650,ob:-34},o:{inv:[0,14],dmg:1800}}},
   b:{n:'地ならし',cmd:'214K',su:26,ac:5,re:22,oh:0,ob:-6,dmg:800,kb:70,sp:1,box:[0,2300,0,350],lv:'l',kd:[20,150],big:1},
   k:{n:'大車輪ラリアット',cmd:'236K',su:15,ac:24,re:22,oh:0,ob:-9,dmg:500,kb:60,sp:1,box:[-900,1080,900,1900],mv:[6,38,46],pinv:[4,38],multi:[3,8],kd:[110,190],big:1,v:{l:{su:12,ac:16,multi:[2,8],mv:[5,27,40],dmg:600,ob:-8},h:{su:18,ac:32,multi:[4,8],mv:[7,49,52],dmg:430,ob:-12},o:{su:12,ac:32,multi:[4,8],mv:[5,43,62],dmg:440,ob:-6,kd:[60,260],jp:1}}},
   s1:{n:'竜巻ラリアット',su:9,ac:40,re:36,oh:0,ob:-22,dmg:480,sp:1,sa:1,kb:40,box:[-900,1100,300,1900],inv:[0,10],mv:[4,46,62],multi:[5,8],kd:[90,190]},
   s2:{n:'大地割り',su:12,ac:18,re:44,oh:0,ob:-24,dmg:1000,sp:1,sa:2,kb:60,box:[0,3200,0,900],inv:[0,14],multi:[3,6],kd:[60,300],jp:1},
   s3:{n:'奥義・山くずし',su:7,ac:4,re:62,oh:0,ob:0,dmg:4200,sp:1,sa:3,kb:0,gr:[1420,1300],inv:[0,11],kd:[50,170],big:1,
    cs:{len:150,vic:[[0,800,0],[10,470,220],[46,470,220],[58,430,2080],[66,430,1930],[70,430,2620],[84,430,4030],[89,820,2900],[95,520,1450],[102,430,0]],me:[[0,0,0],[66,0,0],[84,80,1650],[92,200,1800],[102,300,250],[103,300,0]],hit:[[20,14,1100,12],[38,16,1100,16],[102,0,250,32]]}}}},
 /* ワダツ：遠くで戦う。水弾は 上（しゃがむと よけられる）と 下（しゃがみガードだけ・とべば よけられる）の2つ。しっぽが長い。近くの小技は 遅い */
 {key:'wani',beast:1,name:'ワダツ',kind:'動物（ワニ）',hp:10800,walk:43,back:41,dash:1080,bdash:1300,jx:46,desc:'上下の水弾と 長いしっぽで 近づかせない。近くは にがて',
  mv:{im:{...im,box:[100,1450,700,1750]},rv:{...rv,box:[0,1400,500,1700]},
   l:{n:'かきつめ',su:5,ac:3,re:9,oh:3,ob:-2,dmg:300,kb:36,box:[100,1150,950,1600],c:1,ch:1},
   m:{n:'つき爪',su:7,ac:4,re:15,oh:5,ob:-2,dmg:650,kb:55,box:[100,1400,850,1650],c:1},
   h:{n:'尾うち',su:13,ac:5,re:19,oh:4,ob:-3,dmg:900,kb:95,box:[100,1950,500,1500],c:1,big:1},
   hp:{n:'かみつき',su:11,ac:4,re:21,oh:4,ob:-5,dmg:950,kb:60,box:[100,1450,800,1750],c:1,big:1},
   lk:{n:'けたぐり',su:6,ac:3,re:12,oh:2,ob:-3,dmg:300,kb:36,box:[100,1230,250,1000],c:1},
   mk:{n:'つきとばし蹴り',su:10,ac:4,re:18,oh:3,ob:-4,dmg:700,kb:85,box:[100,1500,700,1600]},
   dl:{n:'足づめ',su:6,ac:3,re:9,oh:2,ob:-3,dmg:250,kb:32,box:[100,1110,0,650],lv:'l',c:1,ch:1},
   dm:{n:'低い爪',su:9,ac:3,re:19,oh:4,ob:-4,dmg:550,kb:48,box:[100,1420,0,600],lv:'l',c:1},
   dh:{n:'尾ばらい',su:12,ac:5,re:24,oh:0,ob:-11,dmg:900,kb:55,box:[100,1900,0,450],lv:'l',kd:[30,120],big:1},
   fm:{n:'おおいかぶさり',su:23,ac:3,re:18,oh:3,ob:-4,dmg:650,kb:40,box:[100,1380,400,1900],lv:'o',mv:[4,22,24],big:1},
   clp:{n:'しゃがみ小爪',su:5,ac:3,re:9,oh:3,ob:-2,dmg:300,kb:32,box:[100,1110,400,1050],c:1,ch:1},
   cmp:{n:'しゃがみ中爪',su:8,ac:4,re:14,oh:4,ob:-1,dmg:600,kb:46,box:[100,1290,400,1100],c:1},
   chp:{n:'あご上げ',su:9,ac:6,re:25,oh:1,ob:-11,dmg:900,kb:50,box:[0,1000,700,2250],c:1,big:1},
   jp:{n:'空小爪',su:5,ac:10,re:0,oh:0,ob:0,dmg:300,kb:28,box:[-50,800,200,1200],lv:'o',air:1},
   jmp:{n:'空中爪',su:7,ac:7,re:0,oh:0,ob:0,dmg:650,kb:36,box:[-50,860,100,1300],lv:'o',air:1},
   jhp:{n:'空たたき爪',su:10,ac:7,re:0,oh:0,ob:0,dmg:850,kb:45,box:[0,940,-50,1100],lv:'o',air:1,big:1},
   jmk:{n:'空中げり',su:8,ac:7,re:0,oh:0,ob:0,dmg:500,kb:32,box:[-420,820,-50,900],lv:'o',air:1},
   jl:{n:'空ひっかき',su:6,ac:18,re:0,oh:0,ob:0,dmg:300,kb:26,box:[-50,860,100,1100],lv:'o',air:1},
   jh:{n:'空両づめ',su:9,ac:8,re:0,oh:0,ob:0,dmg:850,kb:42,box:[0,980,-50,1100],lv:'o',air:1,big:1},
   n:{n:'水弾・上',cmd:'236',su:13,ac:1,re:27,oh:0,ob:0,dmg:750,sp:1,kb:70,proj:{v:78,y:1500,hs:31,bs:27},v:{l:{su:16,proj:{v:58,y:1500,hs:31,bs:28}},h:{su:12,re:33,proj:{v:98,y:1500,hs:32,bs:28}},o:{su:12,re:27,dmg:800,proj:{v:104,y:1500,hs:40,bs:32,hp:2,kd:[80,170]}}}},
   f:{n:'水弾・下',cmd:'214',su:14,ac:1,re:27,oh:0,ob:0,dmg:700,sp:1,kb:60,lv:'l',proj:{v:66,y:330,hs:31,bs:26},v:{l:{su:18,proj:{v:48,y:330,hs:31,bs:28}},h:{su:14,re:33,proj:{v:84,y:330,hs:32,bs:27}},o:{su:14,re:27,dmg:750,proj:{v:92,y:330,hs:40,bs:32,hp:2,kd:[50,190]}}}},
   d:{n:'しっぽ返し',cmd:'623',su:7,ac:8,re:36,oh:0,ob:-28,dmg:1150,kb:110,sp:1,box:[-300,1250,300,2500],kd:[110,240],big:1,v:{l:{su:6,dmg:1100,ob:-24},h:{su:10,re:42,dmg:1400,ob:-34},o:{inv:[0,14],dmg:1550}}},
   b:{n:'引き尾',cmd:'214K',su:18,ac:5,re:20,oh:0,ob:-4,dmg:800,kb:90,sp:1,box:[100,2050,0,600],mv:[3,15,-62],lv:'l',kd:[60,130],big:1},
   k:{n:'大尾車',cmd:'236K',su:17,ac:22,re:22,oh:0,ob:-8,dmg:480,kb:60,sp:1,box:[-800,1650,500,1500],mv:[6,36,40],multi:[2,11],kd:[120,180],big:1,v:{l:{su:14,ac:11,multi:[1,11],mv:[5,22,34],dmg:850,ob:-7},h:{su:19,ac:33,multi:[3,11],mv:[7,49,48],dmg:430,ob:-11},o:{su:14,ac:33,multi:[3,11],mv:[5,45,56],dmg:450,ob:-5,kd:[70,260],jp:1}}},
   s1:{n:'大水流',su:9,ac:30,re:40,oh:0,ob:-22,dmg:400,sp:1,sa:1,kb:34,box:[300,7000,700,1500],inv:[0,9],multi:[5,6],kd:[110,170],beam:1},
   s2:{n:'尾の大嵐',su:10,ac:44,re:34,oh:0,ob:-24,dmg:660,sp:1,sa:2,kb:55,box:[-900,1800,0,1700],inv:[0,13],mv:[4,50,56],multi:[4,11],kd:[80,250],jp:1},
   s3:{n:'奥義・死の大回転',su:8,ac:4,re:62,oh:0,ob:0,dmg:4000,sp:1,sa:3,kb:0,gr:[1480,240],rl:44,inv:[0,12],kd:[70,190],big:1}}},
 /* ゲンサイ：手も足も短く 歩くのも おそい。そのかわり 相手の 攻撃を 取って 投げ返す（ct[から,まで]：この間に うけた 打撃を 取る。
    cg[持ち上げる高さ]。強い攻撃を 取るほど 痛い。下段・投げ・飛び道具・超必殺は 取れない＝空ぶりは スキだらけ） */
 {key:'gensai',name:'ゲンサイ',kind:'人間',hp:10500,walk:44,back:35,dash:1180,bdash:960,jx:48,desc:'相手の攻撃を 取って 投げ返す。待つほど こわい 老師',
  mv:{im,rv,
   l:{n:'当て手',su:4,ac:3,re:8,oh:4,ob:-1,dmg:280,kb:28,box:[100,1040,950,1550],c:1,ch:1},
   m:{n:'掌底',su:7,ac:4,re:12,oh:6,ob:0,dmg:650,kb:42,box:[100,1330,850,1500],c:1},
   h:{n:'たたき掌',su:12,ac:4,re:20,oh:3,ob:-3,dmg:900,kb:66,box:[100,1420,700,1700],c:1,big:1},
   hp:{n:'追い突き',su:10,ac:4,re:18,oh:3,ob:-3,dmg:800,kb:55,box:[100,1400,900,1600],c:1,big:1},
   lk:{n:'けこみ',su:5,ac:3,re:11,oh:2,ob:-3,dmg:290,kb:32,box:[100,1190,250,1000],c:1},
   mk:{n:'前げり',su:9,ac:4,re:17,oh:3,ob:-4,dmg:700,kb:52,box:[100,1420,700,1500]},
   dl:{n:'足先とめ',su:5,ac:2,re:9,oh:3,ob:-2,dmg:240,kb:28,box:[100,1070,0,600],lv:'l',c:1,ch:1},
   dm:{n:'下段げり',su:8,ac:3,re:18,oh:2,ob:-5,dmg:520,kb:38,box:[100,1380,0,450],lv:'l',c:1},
   dh:{n:'かり足',su:10,ac:3,re:24,oh:0,ob:-12,dmg:880,kb:50,box:[100,1480,0,450],lv:'l',kd:[25,120],big:1},
   fm:{n:'打ちおろし手刀',su:21,ac:3,re:17,oh:3,ob:-3,dmg:620,kb:40,box:[100,1270,500,1900],lv:'o',mv:[4,20,24],big:1},
   clp:{n:'しゃがみ手刀',su:4,ac:2,re:9,oh:4,ob:-1,dmg:280,kb:28,box:[100,1050,400,1000],c:1,ch:1},
   cmp:{n:'しゃがみ掌',su:6,ac:4,re:13,oh:5,ob:0,dmg:590,kb:38,box:[100,1250,400,1050],c:1},
   chp:{n:'あご掌',su:9,ac:5,re:23,oh:1,ob:-10,dmg:800,kb:45,box:[0,890,700,2150],c:1,big:1},
   jp:{n:'空手刀',su:4,ac:10,re:0,oh:0,ob:0,dmg:280,kb:28,box:[-50,760,200,1200],lv:'o',air:1},
   jmp:{n:'空掌',su:6,ac:6,re:0,oh:0,ob:0,dmg:650,kb:38,box:[0,820,200,1500],lv:'o',air:1},
   jhp:{n:'空打ちおろし',su:9,ac:7,re:0,oh:0,ob:0,dmg:800,kb:45,box:[0,880,-50,1100],lv:'o',air:1,big:1},
   jmk:{n:'空げり',su:7,ac:7,re:0,oh:0,ob:0,dmg:500,kb:32,box:[-400,790,-50,900],lv:'o',air:1},
   jl:{n:'空ひざ',su:4,ac:18,re:0,oh:0,ob:0,dmg:290,kb:28,box:[-100,620,0,900],lv:'o',air:1},
   jh:{n:'とびげり',su:8,ac:9,re:0,oh:0,ob:0,dmg:800,kb:44,box:[-50,900,-50,900],lv:'o',air:1,big:1},
   b:{n:'柳返し',cmd:'214K',su:4,ac:20,re:24,oh:0,ob:0,dmg:1300,sp:1,kb:0,ct:[3,24],cg:900,kd:[75,70],big:1,v:{l:{su:3,ac:12,re:20,ct:[2,15],dmg:1050},h:{su:7,ac:30,re:28,ct:[6,37],dmg:1500},o:{su:2,ac:26,re:18,ct:[1,28],ctl:1,dmg:1700}}},
   n:{n:'寸勁',cmd:'236',su:15,ac:4,re:20,oh:0,ob:-6,dmg:1000,kb:95,sp:1,box:[100,1230,700,1550],mv:[4,18,78],pinv:[3,16],kd:[95,170],big:1,v:{l:{su:12,mv:[4,14,58],pinv:[3,13],dmg:900,ob:-4},h:{su:21,mv:[6,25,92],pinv:[4,22],dmg:1250,ob:-8},o:{su:14,mv:[4,17,104],pinv:[1,16],dmg:1000,ob:-3,kd:[55,250],jp:1}}},
   d:{n:'天のぼり掌',cmd:'623',su:6,ac:8,re:35,oh:0,ob:-28,dmg:1100,kb:100,sp:1,box:[-100,900,300,2500],kd:[80,240],big:1,v:{l:{su:5,dmg:1000,ob:-24},h:{su:8,re:41,dmg:1350,ob:-33},o:{inv:[0,13],dmg:1500}}},
   f:{n:'すり足くずし',cmd:'214',su:24,ac:4,re:18,oh:3,ob:-4,dmg:850,kb:50,sp:1,box:[100,1270,500,1900],mv:[4,22,70],lv:'o',kd:[40,150],big:1},
   k:{n:'柳あし',cmd:'236K',su:21,ac:5,re:20,oh:0,ob:-6,dmg:1000,kb:80,sp:1,box:[100,1420,700,1500],mv:[3,21,68],pinv:[3,22],kd:[90,170],big:1,v:{l:{su:17,mv:[3,17,54],pinv:[3,18],dmg:900,ob:-5},h:{su:26,mv:[3,26,80],pinv:[3,27],dmg:1200,ob:-8},o:{su:18,mv:[2,18,100],pinv:[1,20],dmg:1050,ob:-3,kd:[55,250],jp:1}}},
   s1:{n:'連ね掌',su:8,ac:32,re:34,oh:0,ob:-20,dmg:400,sp:1,sa:1,kb:30,box:[100,1260,500,1700],inv:[0,9],mv:[3,38,70],multi:[5,6],kd:[100,170]},
   s2:{n:'水鏡',su:16,ac:4,re:34,oh:0,ob:-20,dmg:2500,sp:1,sa:2,kb:120,box:[100,1420,500,1800],inv:[0,18],mv:[8,17,130],ct:[0,16],ctl:1,cg:1100,kd:[120,110],big:1},
   s3:{n:'奥義・流水無心',su:9,ac:10,re:60,oh:0,ob:-46,dmg:4000,sp:1,sa:3,kb:80,box:[0,1250,0,2000],inv:[0,19],mv:[2,14,100],kd:[190,110],big:1,
    cs:{len:172,vic:[[0,850,0],[14,760,0],[22,500,700],[30,-300,1000],[37,-820,0],[52,-820,0],[60,-300,900],[70,760,1000],[78,1180,0],[94,1180,0],[104,820,0],[132,760,0]],me:[[0,0,0],[4,40,0],[94,40,0]],hit:[[0,10,900,12],[37,20,300,16],[78,20,300,18],[132,0,1150,30]]}}}},
 /* コハク：いちばん 速くて いちばん 打たれ弱い。狐火を その場に 残し（proj の stop＝とまる コマ・life＝きえる コマ）、
    相手の 体を すりぬけて（thru[から,まで]）裏へ 回る。すりぬけ中も 打撃と 投げは くらう＝読まれると 痛い */
 {key:'kitsune',beast:1,alt:'k',name:'コハク',kind:'動物（キツネ）',hp:9400,walk:58,back:44,dash:1500,bdash:1250,jx:60,desc:'狐火を 置いて、体を すりぬけ 裏へ回る。いちばん 打たれ弱い',
  mv:{im,rv,
   l:{n:'はやて爪',su:4,ac:3,re:7,oh:4,ob:-1,dmg:260,kb:28,box:[100,1060,950,1600],c:1,ch:1},
   m:{n:'つっこみ爪',su:7,ac:4,re:13,oh:6,ob:0,dmg:660,kb:42,box:[100,1330,850,1650],c:1},
   h:{n:'尾まわし',su:12,ac:4,re:20,oh:4,ob:-4,dmg:880,kb:80,box:[100,1620,500,1500],c:1,big:1},
   hp:{n:'重ね爪',su:10,ac:4,re:18,oh:3,ob:-3,dmg:780,kb:52,box:[100,1360,800,1700],c:1,big:1},
   lk:{n:'小足かけ',su:4,ac:3,re:11,oh:2,ob:-3,dmg:270,kb:32,box:[100,1180,250,1000],c:1},
   mk:{n:'とび前げり',su:8,ac:4,re:16,oh:3,ob:-3,dmg:680,kb:58,box:[100,1480,700,1600]},
   dl:{n:'足もと爪',su:4,ac:2,re:9,oh:3,ob:-2,dmg:230,kb:28,box:[100,1070,0,600],lv:'l',c:1,ch:1},
   dm:{n:'低い爪',su:8,ac:3,re:18,oh:2,ob:-5,dmg:530,kb:40,box:[100,1390,0,550],lv:'l',c:1},
   dh:{n:'尾ばらい',su:10,ac:4,re:25,oh:0,ob:-13,dmg:820,kb:48,box:[100,1520,0,450],lv:'l',kd:[25,120],big:1},
   fm:{n:'跳ねかかと',su:20,ac:3,re:17,oh:3,ob:-3,dmg:640,kb:40,box:[100,1410,500,1950],lv:'o',mv:[4,19,26],big:1},
   clp:{n:'しゃがみ小爪',su:4,ac:2,re:9,oh:4,ob:-1,dmg:260,kb:28,box:[100,1050,400,1000],c:1,ch:1},
   cmp:{n:'しゃがみ中爪',su:6,ac:4,re:13,oh:5,ob:0,dmg:560,kb:38,box:[100,1230,400,1050],c:1},
   chp:{n:'はね上げ爪',su:9,ac:5,re:23,oh:1,ob:-10,dmg:760,kb:45,box:[0,890,700,2150],c:1,big:1},
   jp:{n:'空小爪',su:4,ac:10,re:0,oh:0,ob:0,dmg:260,kb:28,box:[-50,770,200,1200],lv:'o',air:1},
   jmp:{n:'空中爪',su:6,ac:6,re:0,oh:0,ob:0,dmg:600,kb:36,box:[0,830,150,1400],lv:'o',air:1},
   jhp:{n:'空たたき爪',su:8,ac:7,re:0,oh:0,ob:0,dmg:760,kb:45,box:[0,900,-50,1100],lv:'o',air:1,big:1},
   jmk:{n:'めくり尾',su:6,ac:8,re:0,oh:0,ob:0,dmg:480,kb:32,box:[-480,790,-50,900],lv:'o',air:1},
   jl:{n:'空ひっかき',su:4,ac:18,re:0,oh:0,ob:0,dmg:260,kb:26,box:[-50,820,100,1100],lv:'o',air:1},
   jh:{n:'空両づめ',su:8,ac:8,re:0,oh:0,ob:0,dmg:760,kb:42,box:[0,950,-50,1100],lv:'o',air:1,big:1},
   n:{n:'置き狐火',cmd:'236',su:13,ac:1,re:17,oh:0,ob:0,dmg:700,sp:1,kb:60,proj:{v:70,y:900,hs:30,bs:24,stop:20,life:155},v:{l:{su:12,proj:{v:40,y:900,hs:30,bs:24,stop:8,life:130}},h:{su:16,re:19,proj:{v:105,y:900,hs:30,bs:24,stop:22,life:150}},o:{su:11,re:15,dmg:560,proj:{v:70,y:900,hs:34,bs:26,hp:2,stop:14,life:190}}}},
   f:{n:'すりぬけ爪',cmd:'214',su:24,ac:4,re:16,oh:0,ob:-4,dmg:1000,kb:60,sp:1,box:[0,1250,300,1700],mv:[5,20,118],thru:[4,21],pinv:[4,21],kd:[60,170],big:1,v:{l:{n:'すりぬけ',su:20,ac:1,re:8,mv:[5,20,118],box:null,big:0,dmg:0},h:{su:29,mv:[6,24,136],thru:[5,25],pinv:[5,25],dmg:1150,ob:-7},o:{su:18,re:16,mv:[2,14,155],thru:[2,15],pinv:[1,15],dmg:900,ob:-2,kd:[50,250],jp:1}}},
   d:{n:'月輪げり',cmd:'623',su:6,ac:10,re:36,oh:0,ob:-28,dmg:1050,kb:60,sp:1,box:[-150,950,500,2500],mv:[3,8,24],kd:[50,260],lift:230,big:1,v:{l:{su:5,re:32,lift:200,dmg:950,ob:-23},h:{su:7,re:42,lift:275,dmg:1250,ob:-34},o:{inv:[0,14],dmg:1450,lift:285,ob:-36}}},
   b:{n:'すべり尾',cmd:'214K',su:16,ac:5,re:20,oh:0,ob:-8,dmg:800,kb:55,sp:1,box:[100,1580,0,450],mv:[4,18,74],low:1,lv:'l',pinv:[4,20],kd:[30,140],big:1},
   k:{n:'とんぼ返り',cmd:'236K',su:23,ac:5,re:17,oh:0,ob:-3,dmg:900,kb:55,sp:1,pinv:[3,22],box:[0,1380,300,1950],mv:[5,22,72],lv:'o',kd:[40,150],big:1,v:{l:{su:22,mv:[5,21,48],dmg:700,ob:-5},h:{su:29,mv:[5,28,82],dmg:950,ob:-4},o:{su:22,mv:[4,21,92],dmg:900,ob:1,kd:[50,250],jp:1}}},
   s1:{n:'爪つむじ',su:8,ac:32,re:34,oh:0,ob:-20,dmg:390,sp:1,sa:1,kb:30,box:[100,1290,400,1800],inv:[0,9],mv:[3,38,72],multi:[5,6],kd:[90,180]},
   s2:{n:'大狐火',su:12,ac:1,re:24,oh:0,ob:0,dmg:460,sp:1,sa:2,kb:26,inv:[0,13],proj:{v:36,y:950,hs:34,bs:24,hp:5,stop:44,life:260,big:1,kd:[60,220]},big:1},
   s3:{n:'奥義・狐の嫁入り',su:9,ac:10,re:60,oh:0,ob:-46,dmg:3900,sp:1,sa:3,kb:80,box:[0,1350,0,2000],inv:[0,20],mv:[2,14,105],kd:[70,170],big:1,
    cs:{len:158,far:1300,vic:[[0,900,0],[5,900,0],[12,-900,0],[17,-900,0],[24,900,0],[29,900,0],[36,-900,0],[41,-900,0],[48,900,0],[60,1200,1150],[118,1200,1300],[126,1200,1250]],me:[[0,0,0],[5,0,0],[12,1800,0],[17,1800,0],[24,0,0],[29,0,0],[36,1800,0],[41,1800,0],[48,0,0],[60,0,0],[126,0,0]],hit:[[0,10,1000,12],[9,8,1100,7],[21,8,1000,7],[33,8,1200,7],[45,12,1000,14],[126,0,2000,30]]}}}}
];
/* 特殊技：fh 前＋強・bh 後ろ＋強（どちらも 中段では ない。中段は 前＋中 の fm）。つなげ技：tc＝中が 当たるか 守られた時の もう一度 中、td＝そのあとの 強（いる キャラだけ）。
   前は 特殊技が fm の 1つずつしか なく、だれを 使っても 同じだった（2026-12-26 ユーザー指摘）。1人ずつ 役目を かえる：
   ハヤト＝ふみこんで つながる 突き／下がって かわす けり、ガオウ＝遠くから とびつく爪／弾を くぐる 低い爪、ツバキ＝いちばん 長い けり／真上を おとす ひざ、
   ゴウザン＝守らせて 有利な 頭つき（1発 がまん）／両手で 遠くへ つきとばす、ワダツ＝かみついて ふみこむ／しっぽで 上を はらう、ゲンサイ＝弾を くぐる すり足／打たれても 返す 掌、コハク＝2回 回る 尾／とびのいて 切る */
const UNQ=[
 {fh:{n:'踏みこみ突き',su:15,ac:4,re:18,oh:3,ob:-4,dmg:750,kb:50,box:[100,1420,850,1600],mv:[3,15,48],c:1,big:1},
  bh:{n:'引き足げり',su:17,ac:4,re:20,oh:3,ob:-4,dmg:900,kb:95,box:[100,1550,800,1700],mv:[2,11,-46],big:1},
  tc:{n:'逆突き',su:6,ac:3,re:19,oh:1,ob:-7,dmg:450,kb:34,box:[100,1380,850,1600],mv:[0,5,44]},
  td:{n:'突き上げ',su:8,ac:5,re:26,oh:0,ob:-13,dmg:650,kb:45,box:[0,1180,700,2100],mv:[0,7,52],kd:[60,230],big:1}},
 {fh:{n:'とびつき爪',su:19,ac:5,re:18,oh:3,ob:-5,dmg:850,kb:50,box:[100,1380,500,1800],mv:[4,18,86],c:1,big:1},
  bh:{n:'ふせ爪',su:12,ac:5,re:20,oh:1,ob:-7,dmg:650,kb:42,box:[100,1450,0,700],lv:'l',low:1,pinv:[4,17],mv:[4,12,36],c:1},
  tc:{n:'返し爪',su:6,ac:4,re:18,oh:1,ob:-7,dmg:380,kb:34,box:[100,1340,800,1700],mv:[0,5,48]},
  td:{n:'引きさき',su:9,ac:4,re:25,oh:0,ob:-12,dmg:600,kb:60,box:[100,1420,500,1900],mv:[0,8,60],kd:[120,140],big:1}},
 {fh:{n:'槍げり',su:16,ac:4,re:23,oh:2,ob:-6,dmg:800,kb:80,box:[100,1480,750,1500],mv:[4,15,58],big:1},
  bh:{n:'立ちひざ',su:7,ac:6,re:22,oh:1,ob:-9,dmg:650,kb:40,box:[-100,840,700,2300],kd:[45,200],big:1},
  tc:{n:'まわしげり',su:9,ac:4,re:19,oh:2,ob:-6,dmg:550,kb:60,box:[100,1470,800,1800],mv:[0,8,44],c:1,big:1}},
 {fh:{n:'頭つき',su:21,ac:4,re:17,oh:6,ob:2,dmg:900,kb:60,box:[0,1180,900,1900],mv:[4,20,40],ar:[5,20],big:1},
  bh:{n:'もろ手突き',su:18,ac:4,re:24,oh:0,ob:-8,dmg:800,kb:130,box:[100,1310,700,1650],kd:[175,120],big:1},
  tc:{n:'ひじ落とし',su:10,ac:4,re:25,oh:0,ob:-11,dmg:700,kb:50,box:[0,1300,400,1900],mv:[0,9,44],kd:[40,130],big:1}},
 {fh:{n:'とびこみ噛み',su:17,ac:4,re:20,oh:4,ob:-4,dmg:950,kb:50,box:[0,1500,700,1700],mv:[4,17,62],c:1,big:1},
  bh:{n:'はらい尾',su:11,ac:6,re:23,oh:0,ob:-10,dmg:950,kb:70,box:[-100,1450,900,2300],kd:[90,190],big:1},
  tc:{n:'押し尾',su:11,ac:4,re:18,oh:3,ob:-3,dmg:750,kb:150,box:[100,1620,500,1500],big:1}},
 {fh:{n:'すり足掌',su:18,ac:4,re:17,oh:4,ob:-3,dmg:750,kb:55,box:[100,1300,800,1600],mv:[3,17,58],pinv:[4,18],c:1,big:1},
  bh:{n:'受け掌',su:19,ac:4,re:21,oh:2,ob:-6,dmg:900,kb:90,box:[100,1380,800,1700],ar:[2,18],big:1},
  tc:{n:'重ね掌',su:7,ac:3,re:19,oh:2,ob:-6,dmg:500,kb:48,box:[100,1290,850,1600],mv:[0,6,40],c:1}},
 {fh:{n:'二まわり尾',su:14,ac:12,re:19,oh:0,ob:-6,dmg:420,kb:34,box:[100,1600,500,1500],mv:[4,22,36],multi:[2,6],big:1},
  bh:{n:'とびのき爪',su:14,ac:4,re:17,oh:2,ob:-3,dmg:600,kb:60,box:[100,1420,700,1700],mv:[1,11,-60]},
  tc:{n:'返し爪',su:5,ac:3,re:18,oh:1,ob:-6,dmg:350,kb:30,box:[100,1340,800,1700],mv:[0,4,50]},
  td:{n:'けり上げ',su:8,ac:5,re:25,oh:0,ob:-13,dmg:550,kb:40,box:[0,980,600,2200],mv:[0,7,58],kd:[70,220],big:1}}];
CH.forEach((c,i)=>Object.assign(c.mv,UNQ[i]));
// 弱・強・強化の必殺を べつの技として ならべる（n_l・n_h・n_o など。「d＋l」と「dl」が ぶつからないように _ をはさむ）。base は 絵をえらぶ用
for(const c of CH)for(const k of Object.keys(c.mv)){const m=c.mv[k]={...c.mv[k],base:k};if(/^(d[lmh]|c[lmh]p)$/.test(k))m.cr=1;if(m.sp&&!m.sa)for(const s of['l','h','o']){if(c.mv[k+'_'+s])throw Error('技の名前が重なっています '+k+s);c.mv[k+'_'+s]={...m,...(m.v?.[s]||(s==='o'?{dmg:Math.floor(m.dmg*1.25)}:{}))};if(s==='o')c.mv[k+'_'+s].od=1}}
/* 奥義の連続演出（cs）：当たったら 2人とも この台本で動く。len＝終わり、vic/me＝[コマ, 前へ, 高さ]（相手は 自分からの きょり）、
   hit＝[コマ, ダメージの割合%, 火花の高さ, 止める長さ]。さいごの1発で のこり全部のダメージ＝とどめ */
export const csOf=p=>p.st==='throw'&&p.gk&&CH[p.c].mv[p.gk].cs||null;
const kf=(K,t,j)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];return b?a[j]+Math.trunc((b[j]-a[j])*(t-a[0])/(b[0]-a[0])):a[j]};
function lock(S,i,dmg){const p=S.f[i],o=S.f[1-i];p.gk=p.mv;p.cd=dmg;p.cu=0;p.conn=1;p.buf='';p.vx=p.vy=0;p.rb=0;p.cv=0;p.rt='';set(p,'throw');o.vx=o.vy=0;o.gk='';o.rb=0;o.cv=0;o.buf='';o.mv='cs'+p.c;o.f=-p.f;set(o,'thrown')}
function csHit(S,i,k){const p=S.f[i],o=S.f[1-i],g=CH[p.c].mv[p.gk],[t,pc,hy,stop]=g.cs.hit[k],end=k===g.cs.hit.length-1,d=end?p.cd-p.cu:Math.floor(p.cd*pc/100);p.cu+=d;
  o.hp=Math.max(end?0:1,o.hp-d);o.dealt+=d;o.cmb++;o.lh=S.fr;S.stop=stop;
  if(end){o.jug=9;launch(o,p.f*g.kd[0],g.kd[1])}
  ev(S,'hit',{i:1-i,x:o.x,y:hy,dmg:d,big:true,sp:true,cmb:o.cmb,ko:o.hp<=0,sa:end?3:0,cs:end?2:1,dir:p.f,base:g.base,aid:p.aid})}
function csStep(S,i){const p=S.f[i],o=S.f[1-i],g=CH[p.c].mv[p.gk],c=g.cs,H=c.hit,E=H[H.length-1][0],t=p.t;
  if(t<=E){if(o.st!=='thrown'){p.gk='';set(p,'idle');return}
    p.x+=p.f*(kf(c.me,t,1)-kf(c.me,t-1,1));p.y=kf(c.me,t,2);p.vy=0;p.vx=0;
    const lim=WALL-Math.trunc((c.far||0)*Math.min(t,12)/12),x=p.x+p.f*kf(c.vic,t,1),v=Math.max(-lim,Math.min(lim,x));p.x-=x-v;o.x=v;o.y=kf(c.vic,t,2);o.vx=o.vy=0;o.t=t;
    for(let k=0;k<H.length;k++)if(H[k][0]===t&&t)csHit(S,i,k)}
  if(t>=c.len&&p.y<=0){p.gk='';set(p,'idle')}}
export const THROW={su:5,ac:3,re:23,range:1130,dmg:1200};
/* つかみの進みぐあい。rl のある技（死の大回転）は 14コマ目で とまって rl コマ まわしてから 続きへ */
export const thT=p=>{const r=p.gk&&CH[p.c].mv[p.gk].rl||0,t=p.t;return t<15?t:t<15+r?14:t-r};
export const RUSH={flashP:8,flashC:9,hit:6,free:24,end:45};
export const rushV=t=>t<=8?35+10*t:t<=RUSH.free?105:Math.max(20,105-(t-RUSH.free)*4);
const SCALE=[100,100,80,70,60,50,40,30,20,10];
const ROUTE={l:['l','l','f_l'],m:['m','dm','f'],h:['h','f','s1']};      // アシスト（おしながら連打）の れんぞく技

const nf=(c,x,f)=>({c,x,y:0,vx:0,vy:0,f,hp:CH[c].hp,dg:DMAX,bo:0,st:'idle',t:0,mv:'',n:0,hitn:0,conn:0,stun:0,jd:0,cmb:0,jug:0,
  buf:'',bk:0,mz:-99,kp5:-99,bd:0,bt:0,bas:0,prev:0,used:0,dealt:0,lh:-999,pw:100,arm:0,rb:0,cv:0,rt:'',ri:0,rq:0,h:[],dt:0,dd:0,ps:0,pt:0,lo:0,aid:0,la:0,an:0,ex:100,ti:0,sl:1,lr:0,gk:'',cd:0,cu:0});
export const TC={hp:1,dg:1,sg:1,ct:0}; // 練習の設定：体力を もどす／気力へらない／超必殺ゲージ満タン／ct 0ふつう 1カウンター 2スキに命中
export function newMatch(c0,c1,need=2,training=0,md=[1,1],o=null){const S={fr:0,need,tr:training?1:0,tc:{...TC},md:[...md],win:[0,0],rd:0,ev:[],f:[],sg:[0,0],id:1};S.cs=[c0,c1];S.atk=[100,100];S.df=[100,100];if(o?.fes)S.fes=o.fes;if(o?.atk){S.atk=[...o.atk];S.df=[...o.df];S.sg=[...o.sg]}if(o?.bn)S.bn=o.bn.map(q=>{const r={};for(const k of q)r[k]=1;return r});round(S);if(o?.hp)S.f.forEach((p,i)=>p.hp=Math.max(1,Math.floor(CH[p.c].hp*o.hp[i]/100)));return S}
/* ───── お祭りルール：ラウンドごとに お題が変わる（種 S.fes と 何ラウンド目かで 決まる。同じ お題は つづかない） ───── */
export const RULES=[['bomb','花火玉','なぐって 相手へ とばせ！'],['wind','突風','風が かわるがわる 吹く'],['power','大一番','ダメージ 2.5倍'],['drive','気力 むげん','気力が へらない'],['super','超必 祭り','超必殺ゲージが どんどん たまる'],['moon','月の重力','高く とんで、長く うく'],['heal','吸血','あたえた ダメージの 半分 回復']];
export const ruleOf=(fes,rd)=>RULES[(fes+(rd-1)*(1+(fes>>3)%6))%7][0];
const rnd=(S,n)=>(Math.imul((S.fes^S.fr)+7,0x9E3779B1)>>>8)%n;
export const BOMB={r:1050,dmg:1100,fuse:240,gap:150};
function blast(S,I){const b=S.bm;S.bm=null;S.bt=BOMB.gap;ev(S,'boom',{x:b.x,y:b.y+250});for(let i=0;i<2;i++){const p=S.f[i],o=S.f[1-i];if(b.o===i||NOHURT[p.st]||Math.abs(p.x-b.x)>BOMB.r||p.y>1500)continue;
  const dir=p.x===b.x?-p.f:p.x>b.x?1:-1,aw=dir>0?R:L,x=p.x,y=1000+p.y;S.stop=14;
  if((FREE[p.st]||p.st==='block')&&p.y<=0&&I[i]&aw){set(p,'block');p.f=-dir;p.stun=24;p.vx=dir*90;pay(S,i,BAR);ev(S,'block',{i,x,y,big:true});continue}
  const dmg=Math.floor(BOMB.dmg*(b.o<0?70:100)/100);p.hp=Math.max(0,p.hp-dmg);p.dealt=dmg;p.cmb=1;p.jug=1;p.an=1;p.la=S.id++;p.ex=70;p.rs=0;p.lh=S.fr;p.f=-dir;if(o.st==='throw')set(o,'idle');launch(p,dir*75,190);
  ev(S,'hit',{i,x,y,dmg,big:true,sp:true,cmb:1,ko:p.hp<=0,dir,base:'bomb',sa:0,aid:p.la})}}
function fes(S,I){const r=S.rule,F=S.f;
  if(r==='super')for(let i=0;i<2;i++)sgain(S,i,45);
  else if(r==='drive')for(const p of F){if(!p.bo)p.dg=DMAX}
  else if(r==='wind'){const k=S.pt%420;if(k===60){S.wd=rnd(S,2)?1:-1;ev(S,'wind',{d:S.wd})}if(k===330)S.wd=0;if(S.wd)for(const p of F)if(p.st!=='thrown'&&p.st!=='throw'&&p.st!=='down')p.x=Math.max(-WALL,Math.min(WALL,p.x+S.wd*(p.y>0?34:p.st==='block'||p.st==='crouch'?8:17)))}
  else if(r==='bomb'){if(F.some(csOf))return;const b=S.bm;if(!b){if(--S.bt<=0)S.bm={x:(rnd(S,7)-3)*700,y:4400,vx:0,vy:0,t:0,o:-1,aid:0};return}
    b.t++;b.x+=b.vx;b.y+=b.vy;if(b.y>0||b.vy>0)b.vy-=6;if(b.y<=0){b.y=0;b.vy=b.vy<-40?Math.trunc(-b.vy*3/10):0;b.vx=Math.trunc(b.vx*8/10)}if(Math.abs(b.x)>WALL){b.x=Math.sign(b.x)*WALL;b.vx=-Math.trunc(b.vx/2)}
    for(let i=0;i<2;i++){const p=F[i];if(p.st==='atk'&&b.aid!==p.aid){const m=CH[p.c].mv[p.mv],q=m.box;if(q&&p.t>=m.su&&p.t<m.su+m.ac&&hitBox([p.f>0?p.x+q[0]:p.x-q[1],p.f>0?p.x+q[1]:p.x-q[0],p.y+q[2]-200,p.y+q[3]],[b.x-320,b.x+320,b.y,b.y+1500])){b.aid=p.aid;b.o=i;b.vx=p.f*(m.dmg>=700?120:m.dmg>=450?95:70);b.vy=m.dmg>=700?62:48;b.t=Math.min(b.t,BOMB.fuse-70);S.stop=Math.max(S.stop,7);ev(S,'punt',{i,x:b.x,y:b.y+250})}}}
    for(const q of S.pr)if(Math.abs(q.x-b.x)<450&&b.y<1500){b.o=q.o;b.vx=Math.sign(q.vx)*100;b.vy=50;q.dead=1;ev(S,'punt',{i:q.o,x:b.x,y:b.y+250})}
    if(b.o>=0){const p=F[1-b.o],h=hurt(p);if(h&&hitBox([b.x-280,b.x+280,b.y,b.y+560],h)){blast(S,I);return}}
    if(b.t>=BOMB.fuse)blast(S,I)}}
function round(S){S.rd++;S.rule=S.fes?ruleOf(S.fes,S.rd):'';S.bm=null;S.bt=60;S.wd=0;S.ph='intro';S.pt=0;S.stop=0;S.time=ROUND;S.last=-1;S.pr=[];S.f=[nf(S.cs[0],-OPEN/2,1),nf(S.cs[1],OPEN/2,-1)];if(S.rd===1&&!S.tr)for(const p of S.f)p.st='enter'}
const set=(p,st)=>{p.st=st;p.t=0};
const FREE={idle:1,walkF:1,walkB:1,crouch:1,pg:1};
export const isFree=p=>!!FREE[p.st];
const STUN={hit:1,fly:1,flip:0,break:1,splat:1,crumple:1};
const ev=(S,k,o)=>S.ev.push({k,...o});
const pay=(S,i,n)=>{const p=S.f[i];if(n>0&&(S.tr&&S.tc.dg||S.rule==='drive'))return;if(n>0&&S.bn?.[i].deep)n>>=1;p.dg-=n;if(p.dg<=0){p.dg=0;if(!p.bo){p.bo=1;ev(S,'burn',{i,x:p.x,y:1200})}}};
const sgain=(S,i,n)=>{S.sg[i]=Math.min(SMAX,S.sg[i]+n)};
const can=(p,n)=>!p.bo&&p.dg>=n;
export const tot=p=>{const m=CH[p.c].mv[p.mv];return m.su+m.ac+m.re};

/* 向きの入力を 前=6 後=4 下=2 のテンキーで おぼえ、コマンドを読む */
const pad=(i,f)=>{const x=(i&R?1:0)-(i&L?1:0),y=(i&U?1:0)-(i&D?1:0);return 5+x*f+y*3};
/* 時間は「その向きに 入れた 時」から 数える。ただし hold なら、はじめの 1つだけは「はなした 時」から（歩きながらの 昇竜・しゃがみからの 波動） */
function motion(h,fr,sa){/* sa＝クラシック。モダンでは 甘く しない（しゃがみから 歩いて なぐるだけで 波動が 出てしまう） */const has=(seq,win,hold)=>{let k=seq.length-1;for(let i=h.length-1;i>=0&&k>=0;i--){const t=hold&&!k&&i<h.length-1?h[i+1][1]:h[i][1];if(fr-t>win&&i<h.length-1)break;if(seq[k]===h[i][0])k--}return k<0};
  if(sa&&has([2,3,6,2,3,6],34,1))return'S1';if(sa&&has([2,1,4,2,1,4],34,1))return'S2';
  const q=has([2,3,6],16,sa);if(has([6,2,3],20)){/* 前へ 歩いて、手を はなして、2 3 6 → 昇竜でなく 波動。最後が 6 で、2の前に 7コマ いじょう 手を はなしていたら */
    let i=h.length-1;while(i>0&&h[i][0]!==2)i--;if(!(q&&h[h.length-1][0]===6&&i>0&&h[i-1][0]===5&&h[i][1]-h[i-1][1]>=7))return'd'}
  if(h.length&&h[h.length-1][0]===3&&has([6,2,3],20,sa))return'd';if(q)return'n';if(has([2,1,4],16,sa))return'f';return''}
// クラシックの ボタン→技
const STD={lp:'l',mp:'m',hp:'hp',lk:'lk',mk:'mk',hk:'h'},CRO={lp:'clp',mp:'cmp',hp:'chp',lk:'dl',mk:'dm',hk:'dh'},AIR={lp:'jp',mp:'jmp',hp:'jhp',lk:'jl',mk:'jmk',hk:'jh',l:'jl',m:'jh',h:'jh',sk:'jh'};

function start(S,i,mv,o={}){const p=S.f[i],op=S.f[1-i],m=CH[p.c].mv[mv];p.mv=mv;p.n=0;p.hitn=0;p.conn=0;p.arm=0;p.pw=o.pw||100;p.aid=S.id++;p.buf='';p.bt=0;
  if(p.st==='rush'&&!m.sp&&mv!=='im'){p.rb=4;p.cv=rushV(p.t)}else{p.rb=0;p.cv=0}   // ラッシュの勢いを のこしたまま なぐる。通常技だけ +4
  p.lr=0;if(m.dive){p.vx=m.dive[0]*p.f;p.vy=m.dive[1]}
  if(!m.air){p.vx=0;if(p.st!=='atk'||!p.y)p.f=op.x===p.x?p.f:op.x>p.x?1:-1}set(p,'atk');if(!o.keep)p.rt='';
  if(m.sa){if(!(S.tr&&S.tc.sg))S.sg[i]-=m.sa*SLV;S.stop=m.sa===3?46:32;ev(S,'super',{i,lv:m.sa,n:m.n,x:p.x,y:1200})}
  else if(mv==='im')S.stop=Math.max(S.stop,7);   // インパクト：出した瞬間に 7コマ止めて 合図を見せる
  if(!m.sa)ev(S,m.sp||mv==='im'||mv==='rv'?'sp':'sw',{i,mv:m.base,big:m.big||m.dmg>=500?1:0,od:m.od?1:0,n:m.n})}

/* おぼえたボタンを 技にする。cancel＝当てた技のとちゅう */
function act(S,i,cancel){const p=S.f[i],b=p.buf,dir=p.bd,fwd=p.f>0?R:L,bk=p.f>0?L:R;if(!b)return false;
  if(b==='sa'){const lv=p.sl;if(S.sg[i]>=lv*SLV||S.tr&&S.tc.sg){start(S,i,'s'+lv);return true}if(!S.md[i])p.bk={1:'n',2:'f',3:'k'}[lv];p.buf=S.md[i]?'sp':'h'}
  const sk=b==='sk';if(sk){p.buf=p.bas?'od':'sp';p.bk='k'}
  if(p.buf==='sp'||p.buf==='od'||p.bk){let k=p.bk||(dir&D?'d':dir&fwd?'f':dir&bk?'b':'n'),s=p.bk&&!sk?(p.buf[0]==='m'?'':p.buf[0]==='o'?'':p.buf[0]):'';
    const c=CH[p.c].mv[k];if(c.proj&&S.pr.some(q=>q.o===i)){   // 自分の 弾が まだ ある：コマンドなら ふつうの 攻撃が 出る（本家と 同じ）。ワンボタンなら「まだ」の 合図。だまって 消さない
      p.bk='';if(cancel){p.buf='';return false}const nb=S.md[i]?/^[lmh]$/.test(b)?(dir&D?'d':'')+b:'':(dir&D?CRO:STD)[STD[b]?b:'mp'];if(nb){start(S,i,nb);return true}p.buf='';ev(S,'no',{i,x:p.x+p.f*300,y:1150,w:0});return false}
    if(p.buf==='od'&&can(p,1)){pay(S,i,2*BAR);s='o'}else if(s==='od'||s==='sp')s='';
    start(S,i,s?k+'_'+s:k,{pw:p.bk&&!sk?100:80});return true}
  if(cancel)return false;
  if(b==='im'){if(can(p,BAR)){pay(S,i,BAR);start(S,i,'im');return true}p.buf='';if(!cancel)ev(S,'no',{i,x:p.x+p.f*300,y:1150,w:1});return false}
  if(b==='th'){p.buf='';p.conn=0;p.vx=0;set(p,'throw');ev(S,'sw',{i,mv:'th'});return true}
  if((b==='h'||b==='hp')&&!p.bas&&!(dir&D)&&p.st!=='rush'&&dir&(fwd|bk)){start(S,i,dir&fwd?'fh':'bh');return true}
  if(STD[b]){start(S,i,b==='mp'&&dir&fwd&&!(dir&D)&&p.st!=='rush'?'fm':(dir&D?CRO:STD)[b]);return true}
  if(b==='l'||b==='m'||b==='h'){if(p.bas){p.rt=b;p.ri=0;start(S,i,b,{keep:1})}else start(S,i,b==='m'&&dir&fwd&&!(dir&D)&&p.st!=='rush'?'fm':(dir&D?'d':'')+b);return true}
  return false}
/* 相手の攻撃が とどきそうなとき、後ろを入れていたら 下がらずに構える */
function threat(S,i){const p=S.f[i],o=S.f[1-i];if(S.pr.some(q=>q.o!==i&&Math.abs(q.x-p.x)<1100))return true;
  if(o.st!=='atk')return false;const m=CH[o.c].mv[o.mv];return m.box&&o.t<m.su+m.ac&&Math.abs(o.x-p.x)<Math.min(m.box[1],1500)+700}
function control(S,i,inp){const p=S.f[i],c=CH[p.c],fwd=p.f>0?R:L,bk=p.f>0?L:R;
  p.rb=0;p.cv=0;if(act(S,i,false))return;
  if(inp&PA&&can(p,BAR/2)){pay(S,i,BAR/2);p.vx=0;p.ps=0;set(p,'parry');return}
  if(p.dd){const d=p.dd;p.dd=0;set(p,d>0?'dashF':'dashB');ev(S,'dash',{i,x:p.x});return}
  if(inp&U){p.jd=inp&fwd?1:inp&bk?-1:0;p.vx=0;set(p,'pre');return}
  const back=inp&bk&&!(inp&fwd);let st=inp&D?'crouch':inp&fwd&&!(inp&bk)?'walkF':back?'walkB':'idle';
  if(back&&threat(S,i)){st='pg';p.lo=inp&D?1:0}
  if(p.st!==st)set(p,st);
  p.vx=st==='walkF'?c.walk*p.f:st==='walkB'?-c.back*p.f:0}

const NOHURT={down:1,up:1,thrown:1,ko:1,tech:1,win:1,flip:1};
function hurt(p,pj){ // やられ判定 [x0,x1,y0,y1]
  if(NOHURT[p.st]||p.st==='throw'&&p.gk)return null;
  if(p.st==='fly')return[p.x-420,p.x+420,p.y+50,p.y+1200];
  let top=1650;
  if(p.st==='atk'){const m=CH[p.c].mv[p.mv];if(m.inv&&p.t>=m.inv[0]&&p.t<m.inv[1]&&(pj||!m.ct))return null;if(pj===1&&m.pinv&&p.t>=m.pinv[0]&&p.t<m.pinv[1])return null;
    if(m.low)top=850;else if(m.cr)top=1100}
  if(p.st==='crouch'||(p.st==='block'||p.st==='pg'||p.st==='hit'&&!pj)&&p.lo)top=1100;   // のけぞり中は 高い弾でも 当たる（つながりが 切れないように）
  if(pj===1&&p.y>0)return[p.x-240,p.x+240,p.y+620,p.y+top];   // 弾は 体の芯だけ（足を ちぢめて とびこえる）。前は 足もとまで 当たり、見てから とんでも ほぼ 越えられなかった
  return[p.x-HB,p.x+HB,p.y+(p.y>0?350:0),p.y+top]}
/* 練習の表示用：いまの当たり判定・やられ判定 */
export function boxes(S){const o=[];for(let i=0;i<2;i++){const p=S.f[i],h=hurt(p);if(h)o.push([0,...h]);if(p.st==='atk'){const m=CH[p.c].mv[p.mv],b=m.box;if(b&&p.t>=m.su&&p.t<m.su+m.ac)o.push([1,p.f>0?p.x+b[0]:p.x-b[1],p.f>0?p.x+b[1]:p.x-b[0],p.y+b[2],p.y+b[3]])}if(p.st==='throw'&&p.t>=THROW.su&&p.t<THROW.su+THROW.ac)o.push([2,Math.min(p.x,p.x+p.f*(CH[p.c].thr||THROW.range)),Math.max(p.x,p.x+p.f*(CH[p.c].thr||THROW.range)),500,1400])}for(const q of S.pr)o.push([1,q.x-230,q.x+230,q.y-230,q.y+230]);return o}
const wallNear=(p,dir)=>dir>0?p.x>WALL-1100:p.x<-WALL+1100;
/* とぶ高さ 約1.4m（画面から はみ出さない高さ）。空中にいる時間は 約37コマ */
const JV=150,JG=8;
const launch=(p,vx,vy)=>{if(p.st!=='thrown'&&p.mv[0]==='c'&&p.mv[1]==='s')p.mv='';p.vx=vx;p.vy=Math.trunc(vy*7/10);p.y=Math.max(p.y,1);set(p,'fly')};

// お祭り：ダメージ2.5倍・吸血
/* サバイバルの「わざの力」（S.bn＝[1Pの力, 2Pの力]。ほかの遊び方には ない）。i＝なぐった人。光ったことが 分かるように できごと boon を 出す */
const low=p=>p.hp*10<=CH[p.c].hp*3;
function boon(S,i,d,sp){if(!S.bn)return d;const p=S.f[i],o=S.f[1-i],b=S.bn[i],e=S.bn[1-i],pop=(j,k)=>ev(S,'boon',{i:j,b:k,x:S.f[j].x,y:1200});
  if(b.first&&(p.fd==null||p.fd===o.la)){if(p.fd==null)pop(i,'first');p.fd=o.la||-1;d=d*5>>1}
  if(b.rage&&low(p))d=d*3>>1;if(b.combo&&o.cmb>=3)d=Math.floor(d*14/10);
  if(b.fire&&sp){if(!o.bu)pop(i,'fire');o.bu=240}
  if(e.skin&&o.sk>=360){pop(1-i,'skin');d=Math.floor(d*3/10)}o.sk=0;d=Math.max(1,d);
  if(b.leech&&p.hp>0)p.hp=Math.min(CH[p.c].hp,p.hp+Math.floor(d/7));return d}
function boons(S){for(let i=0;i<2;i++){const p=S.f[i],b=S.bn[i];if(b.skin){p.sk=(p.sk??360)+1;if(p.sk===360)ev(S,'boon',{i,b:'ready',x:p.x,y:1200})}if(p.bu>0&&p.hp>0){p.bu--;if(p.bu%8===0)p.hp=Math.max(1,p.hp-20)}if(b.rage&&!p.rg&&low(p)&&p.hp>0){p.rg=1;ev(S,'boon',{i,b:'rage',x:p.x,y:1200})}}}
const fest=(S,i,d,sp=0)=>{d=boon(S,i,d,sp);if(S.rule==='power')return Math.floor(d*5/2);if(S.rule==='heal'){const p=S.f[i];if(p.hp>0)p.hp=Math.min(CH[p.c].hp,p.hp+(d>>1))}return d};
function applyHit(S,ai,di,m,opt){const a=S.f[ai],d=S.f[di],pj=!!opt.pj,hx=opt.x,hy=opt.y,inp=d.prev;
  const dir=opt.dir||(d.x===a.x?a.f:d.x>a.x?1:-1),aid=opt.aid||a.aid,rb=pj?0:a.rb;
  const rest=pj?0:Math.max(1,tot(a)-a.t),last=!m.multi||a.n>=m.multi[0];
  let dmg=Math.floor(m.dmg*(opt.pw||a.pw)/100);const gn=m.sa?0:1;
  // インパクトの がまん（2発まで。超必殺には まける）
  if(d.st==='atk'&&d.mv==='im'&&d.arm<2&&d.t<29&&!m.sa){d.arm++;d.hp=Math.max(1,d.hp-Math.floor(dmg/2));if(!pj)a.conn=1;S.stop=10;ev(S,'armor',{i:di,x:hx,y:hy});return}
  // 強攻撃の がまん（1発だけ。強化必殺と 超必殺には まける）
  if(d.st==='atk'&&!d.arm&&!m.sa&&!m.od&&a.mv!=='im'){const dm=CH[d.c].mv[d.mv];if(dm.ar&&d.t>=dm.ar[0]&&d.t<dm.ar[1]){d.arm=1;d.hp=Math.max(1,d.hp-dmg);if(!pj)a.conn=1;S.stop=9;ev(S,'armor',{i:di,x:hx,y:hy});return}}
  // パリィ（はじめの2コマなら ジャスト）
  if(d.st==='parry'&&m.sa!==3){const just=d.t<=2;if(!pj)a.conn=1;d.dg=Math.min(DMAX,d.dg+(just?1000:500));d.ps=1;sgain(S,di,300);
    if(just){set(d,'idle');d.ex=50;d.exT=S.fr+110;if(!pj&&a.st==='atk'&&a.y<=0){a.t=Math.min(a.t,CH[a.c].mv[a.mv].su+m.ac);a.hitn=1;a.n=99}S.stop=30}else{S.stop=8;d.vx=dir*Math.floor(m.kb*.6)}
    if(just&&S.bn?.[di].just&&d.hp>0){d.hp=Math.min(CH[d.c].hp,d.hp+600);sgain(S,di,2000);ev(S,'boon',{i:di,b:'just',x:d.x,y:1200})}ev(S,'parry',{i:di,x:hx,y:hy,just});return}
  // 当て身：取って 投げ返す。うけた技が 強いほど 痛い（下段は ctl だけ）
  if(d.st==='atk'&&!pj&&d.y<=0){const g=CH[d.c].mv[d.mv];if(g.ct&&d.t>=g.ct[0]&&d.t<=g.ct[1]&&!m.sa&&(m.lv!=='l'||g.ctl)){
    d.pw=Math.trunc(d.pw*(g.dmg+Math.floor(m.dmg*(m.multi?m.multi[0]:1)*3/5))/g.dmg);d.gk=d.mv;d.f=-dir;set(d,'throw');d.t=THROW.su;d.conn=1;d.vx=0;a.vx=a.vy=0;a.y=0;a.mv='';a.gk='';a.buf='';a.rb=0;a.cv=0;a.rt='';a.pt=0;a.f=-d.f;a.cmb=0;a.dealt=0;set(a,'thrown');if(!g.sa)sgain(S,di,500);
    S.stop=g.sa?22:16;ev(S,'ct',{i:di,x:hx,y:hy,big:g.sa?1:0,n:g.n});return}}
  // ガード：相手と反対の向き。下段は しゃがみ、とび技・中段は 立ちだけ
  const away=dir>0?R:L,free=FREE[d.st]||d.st==='block',cr=!!(inp&D);
  if(free&&d.y<=0&&inp&away&&!(m.lv==='l'&&!cr)&&!(m.lv==='o'&&cr)){
    if(!pj)a.conn=1;set(d,'block');d.lo=cr?1:0;d.f=-dir;
    d.stun=(pj?m.proj.bs:m.air?14:m.multi&&!last?m.multi[1]+10:Math.max(4,rest+m.ob+rb))+(d.bo?4:0);
    d.vx=dir*Math.floor(m.kb*1.15);S.stop=m.multi?5:m.big||m.sp?11:m.dmg>=500?9:7;
    if(d.bo){if(m.sp||a.mv==='im')d.hp=Math.max(0,d.hp-Math.floor(dmg/4))}else pay(S,di,(S.bn?.[ai].crush?2:1)*(m.sa?Math.floor(2500*m.sa/(m.multi?m.multi[0]:1)):Math.floor(dmg*.6)));
    sgain(S,ai,gn*Math.floor(dmg*.5));
    if(a.mv==='im'&&!pj){d.vx=dir*170;if(wallNear(d,dir)){set(d,d.bo?'break':'splat');d.stun=d.bo?150:62;ev(S,'splat',{i:di,x:d.x,y:1100})}}
    ev(S,'block',{i:di,x:hx,y:hy,big:!!m.big});return}
  // 当たった
  if(!pj)a.conn=2;
  const was=!!STUN[d.st];if(!was){d.cmb=0;d.dealt=0;d.jug=0;d.an=0;d.la=0;d.rs=0;d.ex=S.fr<(a.exT||0)?50:100;a.exT=0}d.cmb++;
  if(d.la!==aid){d.an++;d.la=aid;if(d.an===1&&(/^(l|dl|lk|clp)$/.test(m.base)))d.an=2;if(rb&&a.rc&&was&&!d.rs){d.rs=1;d.ex=Math.floor(d.ex*.85)}}
  const at=d.st==='atk'||d.st==='throw'||d.st==='parry'||d.st==='recov'||d.st==='rush'||d.st==='dashF'||d.st==='dashB',dm=d.st==='atk'?CH[d.c].mv[d.mv]:null;
  const fc=S.tr&&di===1&&!was?S.tc.ct:0,pc=fc===2||at&&!was&&(dm?d.t>=dm.su+dm.ac:d.st!=='throw'||d.t>8),cc=fc>0||at&&!was;
  let sc=Math.floor(SCALE[Math.min(9,d.an-1)]*d.ex/100);if(m.sa)sc=Math.max(sc,20+m.sa*10);
  dmg=Math.max(1,Math.floor(Math.floor(dmg*sc*(cc?120:100)/10000)*S.atk[ai]*S.df[di]/10000));dmg=fest(S,ai,dmg,m.sp);
  if(m.cs&&!pj&&a.st==='atk'&&a.hp>0){d.lh=S.fr;sgain(S,di,Math.floor(dmg*.7));if(!S.tr)d.dg=Math.max(d.bo?0:1,d.dg-1500-(pc?500:0));d.cmb--;lock(S,ai,dmg);csHit(S,ai,0);return}   // 奥義：連続の演出へ
  d.hp=Math.max(0,d.hp-dmg);d.dealt+=dmg;d.lh=S.fr;sgain(S,ai,gn*dmg);sgain(S,di,Math.floor(dmg*.7));
  if(!S.tr){if(pc)d.dg=Math.max(d.bo?0:1,d.dg-500);if(m.sa)d.dg=Math.max(d.bo?0:1,d.dg-Math.floor(500*m.sa/(m.multi?m.multi[0]:1)))}if(!a.bo)a.dg=Math.min(DMAX,a.dg+Math.floor(dmg*.25));
  d.f=-dir;S.stop=(m.multi&&!last?6:m.sa?20:m.sp||m.big?13:m.dmg>=500?11:9)+(pc?3:0);
  const air=d.y>0||d.st==='fly',adv=m.oh+(pc?4:cc?2:0)+rb,kb=Math.floor(m.kb*(100+Math.min(12,d.cmb-1)*9)/100),K=pj?m.proj.kd:m.kd;
  if(d.hp<=0){launch(d,dir*70,200);S.stop=24}
  else if(!pj&&a.mv==='im'&&!air&&!was&&(a.arm||pc)){set(d,'crumple');d.stun=95;d.vx=0;d.ex=Math.floor(d.ex*.8)}
  else if(!pj&&a.mv==='im'&&!air&&!was&&wallNear(d,dir)){   // くずれ・壁はりつきは れんぞく技の最初だけ（無限ふせぎ）
   set(d,'splat');d.stun=70;d.vx=dir*170;d.ex=Math.floor(d.ex*.8);ev(S,'splat',{i:di,x:d.x,y:1100})}
  else if(was&&d.st==='fly'){if(!m.multi||a.n===1)d.jug++;const k=K&&last?K:[m.multi&&!last?22:55,m.multi&&!last?70:150];launch(d,dir*k[0],k[1])}
  else if(K&&last){d.jug=m.jp||rb?-1:0;launch(d,dir*K[0],K[1])}
  else if(air){if(m.sp||m.multi){launch(d,dir*30,90)}else{set(d,'flip');d.vx=dir*55;d.vy=106;d.y=Math.max(1,d.y)}}  // 空中で 通常技に当たると はじかれて 足から着地
  else{const keep=d.st==='crumple'||d.st==='splat';set(d,'hit');d.stun=pj?m.proj.hs:m.air?22:m.multi&&!last?m.multi[1]+14:rest+adv;if(keep)d.stun=Math.max(d.stun,rest+8);d.vx=dir*kb;d.lo=inp&D||hy<550?1:0}
  ev(S,'hit',{i:di,x:hx,y:hy,dmg,big:!!m.big||!!m.sa&&last,sp:!!m.sp,cc,pc,cmb:d.cmb,ko:d.hp<=0,sa:m.sa||0,dir,base:m.base,aid})}

const rushStart=(S,i,c)=>{const p=S.f[i];pay(S,i,c?3*BAR:BAR);set(p,'rush');p.rc=c?1:0;p.vx=0;p.buf='';S.stop=c?RUSH.flashC:RUSH.flashP;ev(S,'rush',{i,x:p.x,c:c?1:0})};
function advance(S,i,inp){const p=S.f[i],o=S.f[1-i],c=CH[p.c],fwd=p.f>0?R:L;p.t++;
  switch(p.st){
   case'pre':if(p.t>=4){p.vy=JV;p.vx=(p.jd>0?c.jx:p.jd<0?-Math.floor(c.jx*.8):0)*p.f;p.y=1;p.used=0;set(p,'jump');ev(S,'jump',{i,x:p.x})}break;
   case'jump':if(c.mv.a&&!p.used&&p.y>380&&(p.buf==='sp'||p.buf==='od'||/[nk]/.test(p.bk)&&p.buf)){const o=p.buf==='od'&&can(p,1),s=o?'o':p.bk&&/^[lmh]/.test(p.buf)?p.buf[0]:'';if(o)pay(S,i,2*BAR);p.used=1;start(S,i,s&&s!=='m'?'a_'+s:'a',{pw:p.bk?100:80});break}
     // 着地の 直前に 押した物は すてない：当たる前に 着地して しまう 空中攻撃は 出さず、着地してから 地上の技で 出す（test/x_drop.mjs）
     if(!p.used&&AIR[p.buf]&&!(p.vy<0&&p.y+p.vy*c.mv[AIR[p.buf]].su<=0)){p.used=1;start(S,i,AIR[p.buf])}break;
   case'dashF':{const v=c.dash/15|0;p.vx=(p.t<=3?v>>1:p.t<=14?v+(v>>3):p.t<=17?v>>1:0)*p.f;if(p.t>=19){p.vx=0;set(p,'idle')}break}
   case'dashB':{const v=c.bdash/15|0;p.vx=-(p.t<=14?v+(v>>4):p.t<=17?v>>2:0)*p.f;if(p.t>=23){p.vx=0;set(p,'idle')}break}
   case'parry':p.vx=Math.trunc(p.vx*.8);if(p.t%2===0&&!p.ps)pay(S,i,10);
     if((p.dt&fwd||p.dd>0||inp&fwd&&p.t===3)&&p.t>1&&can(p,1)){rushStart(S,i,0);break}
     if(p.bo||p.t>=12&&!(inp&PA)){set(p,p.ps?'idle':'recov');p.vx=0}else if(p.t>40)p.ps=0;break;
   case'recov':p.vx=0;if(p.t>=20)set(p,'idle');break;
   case'rush':p.vx=(o.x-p.x)*p.f>820||(o.x-p.x)*p.f<0?rushV(p.t)*p.f:0;if(p.t>=RUSH.hit&&p.buf&&act(S,i,false))break;
     if(p.t>=RUSH.free&&(inp&(fwd===R?L:R)||inp&U)||p.t>=RUSH.end){p.vx=0;set(p,'idle')}break;
   case'atk':{const m=c.mv[p.mv],T=m.su+m.ac+m.re;if(m.dive){if(!p.conn){p.vx=m.dive[0]*p.f;p.vy=m.dive[1]}else if(!p.lr){p.lr=m.lr;p.vx=-30*p.f;p.vy=74}}   // 急降下：当たったら はね返る
     if(m.air)break;
     // 同時おしが 1〜2コマ ずれても 投げ・インパクト・パリィになる
     if(p.t<=3&&!p.conn&&!m.sp&&!m.sa&&p.mv!=='im'&&p.y<=0){if(p.buf==='th'||p.buf==='im'||p.buf==='sk'){p.st='idle';if(act(S,i,false))break;p.st='atk'}else if(inp&PA&&!p.rb&&can(p,BAR/2)){pay(S,i,BAR/2);p.vx=0;p.ps=0;set(p,'parry');break}}
     p.vx=m.mv&&p.t>=m.mv[0]&&p.t<m.mv[1]&&!(p.conn&&!m.multi)?m.mv[2]*p.f:p.y>0?Math.trunc(p.vx*.9):0;
     if(p.cv>0&&!p.conn){if((o.x-p.x)*p.f>1000||(o.x-p.x)*p.f<0)p.vx+=p.cv*p.f;p.cv=Math.trunc(p.cv*.9)}
     if(m.lift&&p.t===(m.multi?m.mv[0]:m.su)){p.vy=Math.trunc(m.lift*7/10);p.y=Math.max(p.y,1)}
     if(m.multi&&m.lift&&p.y>0&&p.t<m.su+m.ac&&p.vy<0)p.vy=GRAV;           // 回りつづける間は うかんだまま
     if(m.thru&&p.t===m.thru[1]){p.vx=0;if(o.x!==p.x)p.f=o.x>p.x?1:-1}   // すりぬけた後 ふり向く
     if(m.proj&&p.t===m.su){if(m.proj.stop)S.pr=S.pr.filter(q=>q.o!==i);S.pr.push({o:i,x:p.x+p.f*700,y:m.proj.y||1150,vx:m.proj.v*p.f,pw:p.pw,hp:m.proj.hp||1,cd:0,mv:p.mv,od:m.od?1:0,t:0,aid:p.aid})}
     if(m.multi&&p.t>=m.su&&(p.t-m.su)%m.multi[1]===0&&p.n<m.multi[0]){p.n++;p.hitn=0}
     if(p.conn&&!m.sa&&p.t>=m.su&&p.mv!=='im'&&p.mv!=='rv'){
       if(p.rt&&p.buf===p.rt&&p.bas){let nx=ROUTE[p.rt][p.ri+1];if(nx&&nx[0]==='f'&&(c.alt||c.mv.f.lv==='o'))nx=(c.alt||'n')+nx.slice(1);if(nx&&!(c.mv[nx].sa&&S.sg[i]<SLV&&!S.tr)){p.ri++;const r=p.rt;start(S,i,nx,{pw:c.mv[nx].sp&&!c.mv[nx].sa?80:100,keep:1});p.rt=r;break}}
       if(p.buf==='sa'&&(m.c||m.sp&&p.sl===3)&&act(S,i,true))break;       // 必殺からは 最大の超必殺だけ
       if(m.c&&(p.rq>0||p.dd>0)&&can(p,1)){p.rq=0;p.dd=0;rushStart(S,i,1);break}
       if(m.c&&(p.buf==='sp'||p.buf==='od'||p.buf==='sk'||p.bk&&p.buf)&&act(S,i,true))break;
       {const nx=!p.bas&&!p.bk&&p.t>=m.su+2&&(p.mv==='m'?(p.buf==='m'||p.buf==='mp')&&'tc':p.mv==='tc'&&c.mv.td&&(p.buf==='h'||p.buf==='hp')&&'td');if(nx){start(S,i,nx);break}}   // つなげ技：前や 後ろを 入れたままでも つづきが 先
       if(m.ch&&!p.bk&&p.t>=m.su+3&&(p.buf==='l'&&!p.bas||p.buf==='lp'||p.buf==='lk')){start(S,i,p.buf==='l'?(p.bd&D?'dl':'l'):(p.bd&D?CRO:STD)[p.buf]);break}}
     if(p.t>=T&&p.y<=0){p.vx=0;p.rb=0;p.cv=0;set(p,'idle')}break}
   case'throw':if(csOf(p)){csStep(S,i);break}
     if(thT(p)>=THROW.su+THROW.ac+THROW.re+(p.conn?14:0)){p.gk='';set(p,'idle')}
     if(p.conn&&thT(p)===28){const back=inp&(p.f>0?L:R);if(back)p.f=-p.f;const g=p.gk?c.mv[p.gk]:null,d0=Math.floor((g?g.dmg*p.pw:THROW.dmg*(o.pt?170:100))/100*S.atk[i]*S.df[1-i]/10000);const dm=fest(S,i,d0,!!g);o.x=p.x+p.f*(g?.cg?992:600);o.hp=Math.max(0,o.hp-dm);o.dealt=dm;o.cmb=1;o.jug=9;o.lh=S.fr;o.y=g?g.cg?1:160:500;launch(o,p.f*(g?g.kd[0]:80),g?g.kd[1]:190);if(g?.cg)o.mv='cg';S.stop=g?20:12;if(!g?.sa)sgain(S,i,g?.cg?900:2000);ev(S,'hit',{i:1-i,x:o.x,y:g?300:900,dmg:dm,big:true,thr:1,sp:g?1:0,sa:g?.sa||0,base:g?.base||'th',cmb:1,pc:!!o.pt,ko:o.hp<=0,dir:p.f})}
     break;
   case'thrown':if(csOf(o))break;if(p.t<10&&p.buf==='th'&&!p.pt&&!o.gk){p.buf='';for(const q of[p,o]){set(q,'tech');q.vx=-q.f*95;q.conn=0}ev(S,'tech',{x:Math.trunc((p.x+o.x)/2),y:1200})}
     else if(o.st!=='throw')set(p,'idle');else{p.x=o.x+o.f*640;p.vx=0;const cg=o.gk&&CH[o.c].mv[o.gk].cg||0,g=o.gk?CH[o.c].mv[o.gk].gr:null;if(cg){const k=Math.max(0,Math.min(22,thT(o)-6));p.y=Math.trunc(cg*k*(22-k)/121);p.vy=0;p.x=o.x+o.f*(640+k*16)}else if(g){const z=CH[o.c].mv[o.gk].rl,k=thT(o)-6,h=k<=0?0:k<13?Math.trunc(g[1]*k/13):k<18?g[1]:Math.trunc(g[1]*Math.max(0,22-k)/4);p.y=h;p.vy=0;p.x=o.x+o.f*(z?k<18?640+Math.min(8,Math.max(0,k))*18:784:k<13?640-20*Math.max(0,k):k<18?380:380+Math.min(4,k-17)*150)}}break;
   case'tech':p.vx=Math.trunc(p.vx*.88);if(p.t>=20){p.vx=0;set(p,'idle')}break;
   case'block':if(p.buf==='im'&&p.bd&fwd&&can(p,2*BAR)){pay(S,i,2*BAR);start(S,i,'rv');break}
   // falls through
   case'hit':case'break':case'splat':case'crumple':p.vx=Math.trunc(p.vx*.86);if(p.t>=p.stun){p.vx=0;set(p,'idle')}break;
   case'down':p.vx=Math.trunc(p.vx*.8);if(p.hp>0&&p.t>=24)set(p,'up');break;
   case'up':if(p.t>=22){set(p,'idle');p.ti=2}break;                       // 起き上がった直後2コマは 投げられない
   case'land':if(p.t>=(p.lr||3)){p.lr=0;set(p,'idle')}break;}
  if(p.ti>0&&FREE[p.st])p.ti--;
  if(!p.bo){if(p.dg<DMAX&&p.st!=='parry'&&p.st!=='block'&&p.st!=='rush'&&p.st!=='hit')p.dg=Math.min(DMAX,p.dg+(p.st==='walkF'?6:4))}
  else{p.dg+=5;if(p.dg>=DMAX){p.dg=DMAX;p.bo=0;ev(S,'burnend',{i})}}        // 息切れは 約20秒
  if(FREE[p.st]){p.cmb=0;p.jug=0;
    if(o.st!=='thrown')p.f=o.x===p.x?p.f:o.x>p.x?1:-1;
    if(S.ph==='fight')control(S,i,inp);else{p.vx=0;if(p.st!=='idle')set(p,'idle')}}
  p.x+=p.vx;if(thru(p))p.x=Math.max(2-WALL,Math.min(WALL-2,p.x));   // 壁に ぴったりの 相手の 裏へは 入れない
  if((p.y>0||p.vy>0)&&p.st!=='thrown'){p.y+=p.vy;const g=p.st==='jump'||p.st==='atk'&&CH[p.c].mv[p.mv].air?JG:GRAV;p.vy-=S.rule==='moon'?g*5>>3:g;
    if(p.y<=0){p.y=0;p.vy=0;
      if(p.st==='fly'){set(p,'down');ev(S,'fall',{i,x:p.x})}
      else if(p.st==='jump'||p.st==='flip'||p.st==='atk'&&c.mv[p.mv].air){p.vx=0;p.lr=p.st==='atk'&&c.mv[p.mv].lr||3;set(p,'land');ev(S,'land',{i,x:p.x})}
      else if(p.st==='atk')ev(S,'land',{i,x:p.x})}}}

/* すりぬけ中か（体どうしが ぶつからない） */
const thru=p=>{if(p.st!=='atk')return false;const h=CH[p.c].mv[p.mv].thru;return!!h&&p.t>=h[0]&&p.t<h[1]};
/* その場に 残る弾：持ち主が やられたら 消える */
const OUT={hit:1,fly:1,down:1,thrown:1,splat:1,crumple:1,break:1};
const hitBox=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];
/* うかせた相手に まだ当てられるか。通常技は だめ（ラッシュや はね上げの後だけ）、必殺1回、強化2回、超必殺は いつでも */
const juggle=(a,d,m)=>d.st!=='fly'||m.sa||d.la===a.aid||d.jug<(m.od?2:m.sp?1:0)||(a.rb&&d.jug<1);
function collide(S,x0){const hits=[];
  for(let i=0;i<2;i++){const p=S.f[i],o=S.f[1-i];
    if(p.st==='atk'){const m=CH[p.c].mv[p.mv];
      if(m.box&&p.t>=m.su&&p.t<m.su+m.ac&&!(m.multi?p.hitn:p.conn)&&juggle(p,o,m)){
        const b=m.box,x0=p.f>0?p.x+b[0]:p.x-b[1],x1=p.f>0?p.x+b[1]:p.x-b[0],H=[x0,x1,p.y+b[2],p.y+b[3]],h=hurt(o);
        if(h&&hitBox(H,h))hits.push([i,1-i,m,{x:Math.trunc((Math.max(x0,h[0])+Math.min(x1,h[1]))/2),y:Math.trunc((Math.max(H[2],h[2])+Math.min(H[3],h[3]))/2)}])}}
    const G=p.st==='atk'&&CH[p.c].mv[p.mv].gr?CH[p.c].mv[p.mv]:null;
    if(G&&!p.conn?p.t>=G.su&&p.t<G.su+G.ac:p.st==='throw'&&!p.conn&&p.t>=THROW.su&&p.t<THROW.su+THROW.ac){
      if(Math.abs(p.x-o.x)<=(G?G.gr[0]:CH[p.c].thr||THROW.range)&&o.y<=0&&!o.ti&&(FREE[o.st]||o.st==='atk'||o.st==='parry'||o.st==='recov'||o.st==='rush'||o.st==='dashF'||o.st==='throw'&&!o.conn)&&hurt(o,2)){
        if(G?.cs){o.cmb=0;o.dealt=0;o.an=1;const dm=Math.floor(Math.floor(G.dmg*p.pw/100)*S.atk[i]*S.df[1-i]/10000);lock(S,i,fest(S,i,dm,1));ev(S,'grab',{i,x:o.x,y:1200});continue}
        p.gk=G?p.mv:'';if(G){set(p,'throw');p.t=THROW.su}p.conn=1;p.vx=0;o.vx=0;o.mv='';const tk=o.st==='throw';o.pt=o.st==='parry'||o.st==='recov'?1:0;o.f=-p.f;set(o,'thrown');if(tk&&!G){o.buf='th';o.bk='';o.bt=9}ev(S,'grab',{i,x:o.x,y:1200})}}}
  for(const h of hits){if(S.f[h[0]].st==='thrown')continue;if(h[2].multi)S.f[h[0]].hitn=1;applyHit(S,...h)}
  for(const q of S.pr){const w=S.f[q.o],m=CH[w.c].mv[q.mv],j=m.proj;q.t++;if(!j.stop||q.t<j.stop)q.x+=q.vx;if(j.stop&&(q.t>=j.life||OUT[w.st])){q.dead=1;ev(S,'fizz',{x:q.x,y:q.y});continue}if(q.cd>0)q.cd--;const o=S.f[1-q.o],h=hurt(o,1);
    if(h&&!q.cd&&(o.st!=='fly'||o.jug<1)&&hitBox([q.x-230,q.x+230,q.y-230,q.y+230],h)){q.hp--;q.cd=9;if(q.hp<=0)q.dead=1;
      applyHit(S,q.o,1-q.o,q.hp>0?{...m,proj:{...m.proj,kd:null}}:m,{x:q.x,y:q.y,dir:j.stop&&o.x!==w.x?Math.sign(o.x-w.x):Math.sign(q.vx),pw:q.pw,pj:1,aid:q.aid})}
    if(Math.abs(q.x)>WALL+1500)q.dead=1}
  if(S.pr.length===2&&Math.abs(S.pr[0].x-S.pr[1].x)<400&&Math.abs(S.pr[0].y-S.pr[1].y)<600){const k=Math.min(S.pr[0].hp,S.pr[1].hp);S.pr.forEach(q=>{q.hp-=k;if(q.hp<=0)q.dead=1});ev(S,'block',{x:Math.trunc((S.pr[0].x+S.pr[1].x)/2),y:Math.trunc((S.pr[0].y+S.pr[1].y)/2),big:true})}
  S.pr=S.pr.filter(q=>!q.dead);
  const[a,b]=S.f,solid=p=>p.st!=='down'&&p.st!=='fly'&&p.st!=='thrown'&&p.y<700&&!thru(p);
  const push=w=>{if(!solid(a)||!solid(b))return;const dx=b.x-a.x,ov=BODY*2-Math.abs(dx);if(ov<=0)return;const s=dx>0||dx===0&&a.f>0?1:-1;
    if(!w){const h=Math.ceil(ov/2);a.x-=s*h;b.x+=s*h}else if(Math.abs(a.x)===WALL)b.x+=s*ov;else a.x-=s*ov};
  // 壁ぎわで攻めているとき：押せないぶん 攻めた側が下がる
  for(let i=0;i<2;i++){const d=S.f[i],o=S.f[1-i];if((d.st==='hit'||d.st==='block')&&d.y<=0&&o.y<=0&&d.vx&&Math.abs(d.x)>=WALL&&Math.sign(d.vx)===Math.sign(d.x))o.x-=d.vx}
  push(0);for(const p of S.f)p.x=Math.max(-WALL,Math.min(WALL,p.x));push(1);
  // はなれすぎたら、はなれようとした人だけが 止まる（相手は 引きずられない）
  const far=Math.abs(a.x-b.x)-5400;if(far>0){const s=a.x>b.x?1:-1,ma=(a.x-x0[0])*s,mb=(b.x-x0[1])*-s;if(ma>0&&mb<=0)a.x-=s*far;else if(mb>0&&ma<=0)b.x+=s*far;else{a.x-=s*(far>>1);b.x+=s*(far-(far>>1))}}}

function read(S,i,inp){const p=S.f[i],e=inp&~p.prev,fw=p.f>0?R:L;p.dt=e;p.prev=inp;p.dd=0;
  const d=pad(inp,p.f),h=p.h;if(!h.length||h[h.length-1][0]!==d){
    if((d===6||d===4)&&h.length>=2&&h[h.length-1][0]===5&&h[h.length-2][0]===d&&S.fr-h[h.length-2][1]<14)p.dd=d===6?1:-1;   // 同じ向きを すばやく2回
    h.push([d,S.fr]);if(h.length>10)h.shift()}
  // 当たって止まっている間は 先行入力の時間を へらさない
  // ラッシュの出始めに押したボタンも すてない（出せるように なった瞬間に出す）
  if(!S.stop&&!(p.st==='rush'&&p.t<RUSH.hit)){if(p.bt>0&&--p.bt===0)p.buf='';if(p.rq>0)p.rq--}
  if(p.dd>0&&p.st==='atk'||inp&PA&&inp&fw&&e&(PA|fw)||e&PA&&p.st==='atk')p.rq=8;   // キャンセルラッシュ：前前／前＋パリィ／技の とちゅうの パリィだけ。当たっても ガードされても 出る。ふれる 少し前に おしても ふれた 瞬間に 出る
  if(S.ph!=='fight')return;
  let b='',bk='',sl=1;const dn=!!(inp&D),bw=inp&(p.f>0?L:R);
  if(S.md[i]){const atk=e&(P1|P2|P3);
    if(e&IM||e&(P2|P3)&&(inp&P2)&&(inp&P3)&&!(inp&P1))b='im';
    else if(e&TH||atk&&(inp&P1)&&(inp&P2))b='th';
    else if(e&(P1|P3)&&inp&P1&&inp&P3&&!(inp&SP)&&((e&P1)&&(e&P3)||S.fr-p.kp5<=3))b='sk';   // 弱＋強 同時：5つ目の 必殺技（アシストも おすと 強化）。おしっぱなしの 強に 弱を 足しただけでは 出ない
    else if(e&(SP|P3)&&inp&SP&&inp&P3){b='sa';sl=dn?3:bw?2:1}
    else if(e&(K1|K2|K3)){b=e&K3?'hk':e&K2?'mk':'lk';if(inp&SP)bk='k'}   // COM だけが 使う（モダンの 操作には 足の ボタンが ない）：足の 通常技と 5つ目の 必殺技（SP と いっしょ）
    else if(e&SP)b=inp&AS?'od':'sp';
    else if(atk){b=e&P3?'h':e&P2?'m':'l';if(!(inp&AS))bk=motion(h,S.fr)}
  }else{const P=e&(P1|P2|P3),K=e&(K1|K2|K3),two=v=>(v&-v)!==v;
    if(e&IM||(e&(P3|K3))&&(inp&P3)&&(inp&K3))b='im';
    else if(e&TH||(e&(P1|K1))&&(inp&P1)&&(inp&K1))b='th';
    else if(P||K){let m=motion(h,S.fr,1);if(m[0]==='S'&&!(p.st==='atk'&&p.conn)){const g=h.filter(q=>q[1]>p.mz);m=motion(g,S.fr,1)}   // 前の 必殺技で 使った 入力は、超必殺に 数えない（波動を 2回 つづけただけで 出ていた）。必殺→超必殺の つなぎは そのまま
      b=P?(P&P3?'hp':P&P2?'mp':'lp'):K&K3?'hk':K&K2?'mk':'lk';
      if(m==='S1'){b='sa';sl=P?1:3}else if(m==='S2'&&P){b='sa';sl=2}
      else{const q=m==='S2'?'f':m;bk=P?q:({n:'k',f:'b'})[q]||'';if(bk&&two(P?inp&(P1|P2|P3):inp&(K1|K2|K3)))b='od'}if(b==='sa'||bk)p.mz=S.fr}}
  if(S.md[i]&&e&(P1|P3))p.kp5=S.fr;
  if(b){p.buf=b;p.bd=inp&15;p.bt=b==='th'?5:8;p.bas=S.md[i]&&inp&AS?1:0;p.bk=bk;p.sl=sl}}

// 壁の外へは どんな時も 出さない（決着の後・押しあいの あとしまつ。2026-12-26 でたらめ入力で 見つけた）
const wall=S=>{for(const p of S.f)p.x=Math.max(-WALL,Math.min(WALL,p.x))};
export function step(S,in0,in1){S.fr++;S.ev=[];const I=[in0|0,in1|0];for(let i=0;i<2;i++)if(!S.md[i]&&(I[i]&P2)&&(I[i]&K2))I[i]|=PA;read(S,0,I[0]);read(S,1,I[1]);
  if(S.stop>0){S.stop--;return S}
  S.pt++;
  if(S.ph==='intro'){if(S.pt===1)ev(S,'ready',{rd:S.rd});if(S.pt>=66){S.ph='fight';S.pt=0;for(const p of S.f)if(p.st==='enter')set(p,'idle');ev(S,'go',{})}}
  else if(S.ph==='fight'){if(!S.tr&&!S.f.some(p=>p.st==='throw'&&p.gk))S.time--}
  else if(S.ph==='ko'){
    if(S.pt===110&&S.last>=0){const p=S.f[S.last];if(p.y<=0&&p.hp>0)set(p,'win')}
    if(S.pt>=200){if(S.win[0]>=S.need||S.win[1]>=S.need){S.ph='over';S.pt=0;S.champ=S.win[0]===S.win[1]?-1:S.win[0]>S.win[1]?0:1;ev(S,'over',{w:S.champ})}else round(S);return S}
    if(S.pt<66&&S.pt%3)return S}
  else if(S.ph==='over')return S;
  const x0=[S.f[0].x,S.f[1].x];advance(S,0,I[0]);if(S.stop>0&&S.f[0].st==='atk'&&CH[S.f[0].c].mv[S.f[0].mv].sa)return S;advance(S,1,I[1]);
  if(S.ph!=='fight'){const[a,b]=S.f;if(isFree(a)&&isFree(b)&&Math.abs(a.x-b.x)<BODY*2){const s=a.x>b.x||a.x===b.x&&a.f<0?1:-1;a.x+=s*30;b.x-=s*30}wall(S)}   // 時間切れで 重なったまま 立たせない
  if(S.ph==='fight'){if(!S.stop)collide(S,x0);if(S.rule)fes(S,I);if(S.bn)boons(S);wall(S);
    if(S.tr){if(S.tc.sg)S.sg=[SMAX,SMAX];for(const p of S.f)if(S.tc.hp&&S.fr-p.lh>60&&FREE[p.st]||p.hp<=0&&(p.st==='down'||FREE[p.st]))p.hp=CH[p.c].hp}
    else{const[a,b]=S.f,k=a.hp<=0||b.hp<=0;
     if(k||S.time<=0){const ra=a.hp*CH[b.c].hp,rb=b.hp*CH[a.c].hp;S.last=ra===rb?-1:ra>rb?0:1;
      if(S.last<0){S.win[0]++;S.win[1]++}else S.win[S.last]++;
      S.ph='ko';S.pt=0;S.pr=[];ev(S,'ko',{w:S.last,time:!k,perfect:S.last>=0&&S.f[S.last].hp===CH[S.f[S.last].c].hp})}}}
  return S}
