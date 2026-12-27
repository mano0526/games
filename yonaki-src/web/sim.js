// 店の きまり（画面も 音も 知らない。node で 動く）
import * as ABU from './abu.js';import * as RLE from './kimari.js';import * as AM from './aima.js';import * as MA from './machi.js';import * as DAI from './dai.js';import * as ICHI from './ichi.js';import * as DAN from './dan.js';import * as KON from './konomi.js';import * as DGU from './dogu.js';import * as YB from './yobi.js';import * as YK from './yoyaku.js';import * as BAN from './ban.js';import {EXTRA,plan,jstep,tstep,spray,toss,review} from './jiken.js';
import {bet,roll,stand} from './toba.js';
import * as OW from './own.js';import * as OMA from './oma.js';
export const FIRM=['バリカタ','かため','ふつう','やわめ'],FC=[6.5,10,14.5,20.5],FNB=27;   // ゆで時間（秒）
export const STR=['うすめ','ふつう','濃いめ'],SC=[.28,.55,.82];                          // たれの量（0〜1）
export const PX=60;/* 追加の 値段が 決まっていない具 */export const TOP={chashu:{n:'チャーシュー',c:70,u:'枚'},menma:{n:'メンマ',c:25,u:'食'},negi:{n:'ねぎ',c:12,u:'食',per:1},nori:{n:'のり',c:14,u:'枚'},naruto:{n:'なると',c:12,u:'枚'},egg:{n:'味玉',c:45,u:'個',ex:120},moyashi:{n:'もやし',c:16,u:'食',per:1},corn:{n:'コーン',c:20,u:'食',ex:80},kiku:{n:'きくらげ',c:22,u:'食'},beni:{n:'紅しょうが',c:10,u:'食'}};
export const PAN=['chashu','menma','negi','nori','naruto','egg','moyashi','corn','kiku','beni'];
export const MENU={shoyu:{n:'醤油',full:'醤油ラーメン',pot:0,base:['chashu','menma','naruto','negi','nori'],p:780},miso:{n:'味噌',full:'味噌ラーメン',pot:0,base:['moyashi','chashu','menma','negi'],p:850},shio:{n:'塩',full:'塩ラーメン',pot:0,base:['chashu','menma','negi','nori'],p:820},tonkotsu:{n:'豚骨',full:'豚骨ラーメン',pot:1,base:['chashu','kiku','negi','beni'],p:920}};
// ついでの品：丼と 同じように 板・手・配膳台を 通る。どんぶりの cid は 客の番号の マイナス
export const SIDE={don:{n:'チャーシュー丼',s:'ご飯',u:'杯',c:45,p:420,need:{chashu:2,negi:1}},beer:{n:'生ビール',s:'生ビール',u:'杯',c:170,p:480,night:1},gyoza:{n:'餃子',s:'餃子',u:'人前',c:95,p:380}};
export const GYN=['生','白い','パリッ','焼きすぎ','こげた'],GYT=[9,15,21,27],gyOf=t=>GYT.filter(v=>t>=v).length;   // 焼き時間（秒）
export const TYPES=['shoyu','miso','shio','tonkotsu','jika','jika2','jika3'];
// 自家の 一杯の 中身を 品書きに 写す（店の データ s.own が 元）
export const setOwn=s=>{for(const t of OW.JK){const o=OW.of(s,t)||OW.DEF();MENU[t]={n:OW.NAMES[o.n],full:OW.NAMES[o.n],pot:0,base:o.tp,p:o.p}}return s.own||OW.DEF()};setOwn({});
// 人：who＝姿、pat＝待てる秒、eat＝食べる秒、w＝何を大事にするか（麺・たれ・具・だし）
export const FOLK={
 tadokoro:{n:'田所さん',k:'常連',pat:120,eat:34,w:[1,1.2,.8,1],fix:{t:'shoyu',f:3,s:0,m:{negi:1}},v:'爺',tip:0},
 mori:{n:'森さん',k:'急ぎの会社員',pat:55,eat:15,w:[1,.8,.7,.8],rush:1,v:'男',tip:80,pf:[4,4,1,0]},
 kuga:{n:'久我さん',k:'味にうるさい人',pat:95,eat:30,w:[1.4,1.4,1,1.8],hard:1,rep:2.4,v:'渋',tip:200,pf:[2,5,3,0]},
 haruka:{n:'遥さん',k:'仕事帰り',pat:85,eat:27,w:[1,1,1.1,1],v:'女',tip:0,pf:[0,1,4,3]},
 kenta:{n:'健太くん',k:'大食いの学生',pat:80,eat:20,w:[1,1,1.3,.7],kae:.55,v:'若',tip:0,pf:[2,4,3,0]},
 gouda:{n:'郷田さん',k:'現場の職人',pat:70,eat:17,w:[1,1.4,1,.9],v:'太',tip:50,pf:[2,4,2,0],ps:[0,1,5]},
 mitsuko:{n:'光子さん',k:'近所の人',pat:115,eat:38,w:[1,1.2,.9,1.1],v:'婆',tip:0,pf:[0,0,3,5],ps:[5,3,0]},
 rin:{n:'凛さん',k:'写真を撮る人',pat:85,eat:26,w:[.8,.9,2,.9],rep:1.5,v:'娘',tip:0,pf:[1,2,4,1]},
 saeki:{n:'佐伯さん',k:'迷う人',pat:100,eat:28,w:[1,1,1,1],slow:1,v:'静',tip:0,pf:[1,3,4,1]}};
// 2人づれ：いっしょに 来て となりに すわる。2杯を そろえて 出すと 喜ぶ
export const DUO=[['haruka','rin'],['gouda','kenta'],['tadokoro','mitsuko'],['mori','saeki'],['kuga','tadokoro'],['mitsuko','haruka'],['gouda','mori'],['rin','saeki'],['kenta','haruka']],DUOT=14;
export {YK};
export const WHO=k=>FOLK[k]||EXTRA[k]||DAN.CREW[k]||DAN.TOWN[k];
export const UP={
 abu:{n:'あぶりの バーナー',d:'のせた チャーシューに 焼き目を つける。香ばしく 焼けると 満足 +6・心づけ、こがすと −8',p:12000,c:'設備'},
 jika:{n:'自家の 一杯',d:'スープの 素材から 自分で 決める 品書き。味見しながら 何度でも 直せる',p:6000,c:'品'},
 pot2:{n:'厚手の 寸胴',d:'だしが もっと 深くなる。あくも 少ない',p:9000,c:'設備'},zaru2:{n:'てぼを もう1つ',d:'3玉まで いっしょに ゆでられる',p:2500,c:'設備'},bw2:{n:'厚手の どんぶり',d:'冷めにくい 丼に 入れかえる。2枚 ふえる',p:7000,c:'設備'},miso:{n:'味噌ラーメン',d:'新しい品書き。こくが あって 少し高く 売れる',p:4000,c:'品'},
 don:{n:'チャーシュー丼',d:'ご飯に 具を のせる。ラーメンの ついでに 注文が入る',p:5000,c:'品'},beer:{n:'生ビール',d:'夜に 注文が入る。液7・泡3で ふちまで 注ぐ',p:8000,c:'品'},gyoza:{n:'餃子',d:'小さい鍋で 焼く。パリッとした時に 引きあげる',p:12000,c:'品'},
 egg:{n:'味玉',d:'追加で注文が入る。1杯 +120円',p:4500,c:'具',top:1},moni:{n:'ゆで時計',d:'注文の 硬さまで あと何秒かが 出る。なると 鈴が 鳴る',p:6000,c:'設備'},shio:{n:'塩ラーメン',d:'新しい品書き。だしの味が そのまま出る',p:9000,c:'品'},corn:{n:'コーン',d:'味噌に よく合う。1杯 +80円',p:3500,c:'具',top:1},
 win:{n:'窓ぎわの 席',d:'窓ぞいに 4席。厨房からは とどかないので、配膳台から 運ぶ',p:10000,c:'店'},tbl:{n:'大きな卓',d:'4人で かこむ 卓。3〜4人の 団体さんが 来る。どんぶり 3枚つき',p:24000,c:'店'},seat6:{n:'席を 1つ増やす',d:'6席になる',p:9000,c:'店'},pay:{n:'券売機を直す',d:'お金も券売機で受け取る。会計が いらなくなる',p:15000,c:'設備'},boil:{n:'ゆで釜の 残り3つ',d:'6玉まで いっしょに ゆでられる',p:12000,c:'設備'},wash:{n:'食器洗い機',d:'どんぶりを 流しに置くだけで 洗い終わる',p:16000,c:'設備'},
 tonkotsu:{n:'豚骨ラーメン',d:'もう1つの寸胴で炊く。強火で 長く',p:26000,c:'品',also:['kiku','beni']},seat7:{n:'席を もう1つ',d:'7席になる',p:18000,c:'店'},seat8:{n:'席を さらに1つ',d:'8席で 満席',p:30000,c:'店'},fridge:{n:'大きい冷蔵庫',d:'ねぎ・もやしが 次の日も使える',p:14000,c:'設備'},dashi:{n:'濃いだしの 作りおき',d:'水の代わりに だしを 足せる。味が 薄まりにくい',p:13000,c:'設備'},knife:{n:'よく切れる包丁',d:'具が きれいに切れる。具の点が 上がる',p:11000,c:'設備'},lamp:{n:'大きな赤ちょうちん',d:'表通りからも見える。客が 増える',p:20000,c:'店'},
 oku:{n:'奥の間',d:'左の 壁を ぬいて、となりの 物置を 客間に する。卓 2つ・8席。団体さんが 増える。どんぶり 6枚つき',p:90000,c:'店'}};
// 模様がえの 飾り。k：f 床／t 台や棚／w 壁。飾ると 居心地が よくなり、客が 少し 長く 待てる
export const DECO={cat:{f:'concrete_cat_statue',n:'石の猫',p:2200,k:'t'},duck:{f:'rubber_duck_toy',n:'ゴムの あひる',p:600,k:'t',s:.55},eleph:{f:'carved_wooden_elephant',n:'木彫りの 象',p:1500,k:'t',s:1.5},horse:{f:'horse_statue_01',n:'馬の 置物',p:2600,k:'t'},vase:{f:'ceramic_vase_01',n:'古い 壺',p:3200,k:'t',s:.8},katana:{f:'katana_stand_01',n:'刀かけ',p:6800,k:'t',s:1.5},lamp:{f:'vintage_oil_lamp',n:'石油ランプ',p:3800,k:'t',s:.5},boom:{f:'boombox',n:'ラジカセ',p:4800,k:'t',s:.8},
 dart:{f:'dartboard',n:'ダーツの 的',p:2400,k:'w'},buoy:{f:'lifebuoy',n:'浮き輪',p:1800,k:'w',s:.75},phone:{f:'vintage_telephone_wall_clock',n:'電話の 掛け時計',p:5200,k:'w'},
 plant:{f:'potted_plant_01',n:'大きい 葉の 鉢',p:3600,k:'f',s:.85,r:.6},pachira:{f:'pachira_aquatica_01',n:'パキラの 鉢',p:4200,k:'f',s:1.25,r:.45},barrel:{f:'wine_barrel_01',n:'酒の 樽',p:3000,k:'f',s:.8},shelf:{f:'wooden_bookshelf_worn',n:'古い 木の 棚',p:7500,k:'f',s:.62},clock:{f:'vintage_grandfather_clock_01',n:'柱時計',p:12000,k:'f',s:.85}};
Object.assign(DECO,{drf:{it:'drf',n:'ドリンクの 冷蔵庫',p:16000,k:'f',d:'客が 自分で 1本 220円 取っていく。足すのは 店の人',c:3},moni:{it:'moni',n:'注文の 大画面',p:9800,k:'w',d:'伝票と ゆで時間が 映る。順番が 見えて 客も 待てる',c:8},term:{it:'moni',n:'仕入れの 端末',p:26000,k:'w',d:'毎朝 足りない分を 自動で 仕入れる。量は 仕入れの 画面で',c:0}});
// 仕入れる 物と 目安の数
export const SLO=.45,BUYS=s=>['noodle',...s.tops,...Object.keys(SIDE).filter(k=>s.up[k]),'bone'],/* 仕入れの 目安。評判から 決まる 数と、最近 1日に 使った 数（uz）の 多い方 */TGT=(s,k)=>k==='bone'?1:Math.max(Math.ceil(SIDE[k]?4+s.rep*2:k==='noodle'?8+s.rep*8:6+s.rep*7),Math.min(120,Math.ceil((s.uz?.[k]||0)*1.12+1))),TMN=['切','少なめ','ふつう','多め'],TMK=[0,.7,1,1.4],hasTerm=s=>Array.isArray(s.deco?.term);
// 器：0〜3は はじめから ある。品ごとに えらべる。FAV＝客の 好きな 器（出すと 少し 喜ぶ）
export const UTU=[['昔ながらの 雷文',0],['朱に 金の線',0],['白磁に 波',0],['黒',0],['青磁の 貫入',24000],['天目',30000],['十草',18000],['藍の 市松',18000],['青海波',26000],['赤絵の 花',34000],['桜ちらし',38000],['金彩の 雲',120000]],UT0={shoyu:0,miso:2,shio:1,tonkotsu:3},FAV={tadokoro:5,kuga:4,mori:6,kenta:8,gouda:11,mitsuko:9,haruka:10,rin:7,saeki:4};
export const utuOf=(s,t)=>s.uw?.set?.[t]??(OW.isJ(t)?(OW.of(s,t)?.bw??1):UT0[t]??0),utuHas=(s,n)=>n<4||!!s.uw?.own?.includes(n);
export const cozy=s=>Math.min(20,(s.uw?.own?.length||0)+Object.entries(s.deco||{}).reduce((a,[k,v])=>a+(Array.isArray(v)?DECO[k]?.c??1.5:0),0));
export const DRN=24,DRC=90,DRP=220,drSlot=i=>i*7%DRN,drType=i=>drSlot(i)%6>>1;   // 冷蔵庫の 本数・仕入れ・売り値・i本目の 置き場と 種類
// 日ごとの ようす。前の晩の 帳簿で 知らせる（運だけに しない）。w＝出やすさ f＝客の数 pat＝待てる長さ
export const EV={
 none:{w:5,f:1,pat:1},
 rain:{n:'雨',d:'客は 少なめで、ゆっくり待ってくれる。味噌が よく出る',w:2.2,f:.74,pat:1.3,t:{miso:2.6}},
 cold:{n:'冷えこみ',d:'丼が 早く冷める。熱々と 濃いめが 喜ばれる',w:1.8,f:1,pat:1,cool:1.8,s:2.4},
 pay:{n:'給料日',d:'客が 多めで、具の追加も 増える',w:1.6,f:1.15,pat:1,ex:1.7},
 fest:{n:'夜市',d:'客が どっと来る。ただし 長くは 待てない',w:1.4,f:1.38,pat:.84},
 press:{n:'雑誌の取材',d:'評判が、上がるのも 下がるのも 2倍',w:1.2,f:1,pat:1,rep:2},
 cheap:{n:'市場の特売',d:'仕入れが 3割引き。ためこむなら この日',w:1.6,f:1,pat:1,cost:.7},
 shiai:{n:'野球の 試合帰り',d:'みんな 腹ぺこ。替え玉が 倍 出るので、麺を 多めに',w:1.5,f:1.05,pat:1,kae:2.2},
 shuu:{n:'週末の 夜',d:'ついでの 一品が よく出る。ビール・餃子・丼の 仕込みを 多めに',w:1.5,f:1.08,pat:1.05,side:1.9,on:s=>Object.keys(SIDE).some(k=>s.up[k])}};
export const evOf=s=>{if(s.day<3||MA.fest(s))return 'none';if(s.day===3)return 'rain';const R=R0((s.day*92821^s.seed)|0);R();const L=Object.keys(EV).filter(k=>!EV[k].on||EV[k].on(s));let q=0;for(const k of L)q+=EV[k].w;q*=R();for(const k of L){q-=EV[k].w;if(q<0)return k}return 'none'};
// 常連の ひとこと：満足して帰った 回数で すすむ
export const STA=[3,8,15],STORY={
 tadokoro:['先代の頃から、この席でね','先代は、湯切りの音が よかった','いい音に なったなあ、あんたの湯切り'],
 mori:['終電まで あと12分なんです','今度、昇進します。帰りは もっと遅くなりそうで','今夜は 終電、気にしません。ゆっくり食べます'],
 kuga:['この通りで 夜まで灯りがあるのは、ここだけだ','昔、自分でも 店をやっていた','…今度、だしの引き方を 教えてくれないか'],
 haruka:['残業のあと、ここの提灯を見ると ほっとします','資格の試験、受けることにしました','受かりました！ 最初に ここへ来たくて'],
 kenta:['部活のあとは、いくらでも 入ります！','次の試合、出られることに なりました！','負けました。でも、来年は 勝ちます！'],
 gouda:['この先の橋、うちが 直してんだ','橋、もうすぐ 仕上がるぜ','橋、開通だ！ 最初に渡って ここへ来た'],
 mitsuko:['主人がね、ここの味が 好きだったの','ひとりだと、夜が 長くてねえ','ここに来ると、にぎやかで いいわ'],
 rin:['湯気が きれいで、つい 撮っちゃいます','ここの写真、すごく 見られてます！','写真展に 出すんです。題は「夜鳴き軒」'],
 saeki:['いつも、決めるのに 時間がかかって','ここでは、迷うのも 楽しいです','今日は 迷いませんでした。ここにしよう、って']};
// 店の 目標：1つずつ。買い物に 鍵は かけない（めあてと ごほうびだけ）
const fans=(s,i)=>Object.keys(FOLK).filter(k=>(s.fan[k]||0)>=STA[i]).length;
export const GOAL=[
 {n:'会心の一杯を 出す',r:1000,f:(s,D)=>D.perfect>=1},
 {n:'評判を 2.5に する',r:1500,f:s=>s.rep>=2.5,v:s=>s.rep.toFixed(1)},
 {n:'1日で 15,000円 売り上げる',r:2000,f:(s,D)=>D.sales>=15000},
 {n:'お客さん 3人から 話を 聞く',r:2000,f:s=>fans(s,0)>=3,v:s=>fans(s,0)+'人'},
 {n:'品書きを 3つに する',r:2500,f:s=>s.menu.length>=3},
 {n:'会心の一杯を ぜんぶで 30杯',r:3000,f:s=>s.pfs>=30,v:s=>s.pfs+'杯'},
 {n:'1日で 25,000円 売り上げる',r:4000,f:(s,D)=>D.sales>=25000},
 {n:'席を 8つに する',r:5000,f:s=>!!s.up.seat8},
 {n:'15人以上 来た日に 満足度 75点',r:6000,f:(s,D)=>D.n>=15&&D.avg>=75},
 {n:'9人みんなを 常連に する',r:20000,f:s=>fans(s,2)>=9,v:s=>fans(s,2)+'人'},
 {n:'商店街に 灯を 1つ もどす',r:10000,f:s=>MA.list(s).length>=1},
 {n:'商店街の 灯を 5つに する',r:30000,f:s=>MA.list(s).length>=5,v:s=>MA.list(s).length+'つ'},
 {n:'夕凪まつりを 開く',r:100000,f:s=>MA.fest({...s,day:s.day}),v:s=>`灯 ${MA.list(s).length} / ${MA.N}`}];
// 店の 奥行き：客席 HD・厨房 KB だけ 前の版より 広い（blender/shop.py と 同じ数）
export const HD=1.70,KB=.80;
// 席：0〜7＝つけ台の 前（厨房から 手が とどく）、8〜11＝窓ぎわ（客席がわから しか 出せない）
export const SEATS=[1,2,3,4,5,0,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],SX=i=>i<8?-1.9+.62*i:i<12?-1.72+.62*(i-8):SEAT(i).x;
// 12〜15＝大きな卓（TB＝まん中）。左右から 2人ずつ 向かいあう。FW・RT＝その席の 前と 右
export const TON={on:0,oku:0},TB=[-1.05,2.50],TBO=[[-5.0,1.42],[-5.0,3.42]],OKZ=2.42,ZN=i=>i<8?0:i<12?1:i<16?2:i<20?3:4,NO=i=>i<12?i+1:i<16?'卓'+(i-11):'奥'+(i-15),OFF=(i,r,f)=>{const h=SEAT(i).h;return [-Math.cos(h)*r+Math.sin(h)*f,Math.sin(h)*r+Math.cos(h)*f]};
// 16〜23＝奥の間の 卓 2つ（TBO）。左の 壁の 口（z＝OKZ）を 通って 入る。奥がわの 席へは 卓の 間から まわる
const OSEAT=i=>{const [tx,tz]=TBO[i<20?0:1],k=(i-16)&3,q=k%2?1:-1,x=tx+q*.73,z=tz+(k<2?-.31:.31),A=[[1.35,1.66],[-2.1,1.62],[-2.75,OKZ],[-3.5,OKZ]],W=q>0?[[-3.86,z],[x+.28,z]]:[[tx+.9,OKZ],[-6.04,OKZ],[-6.04,z]];return {x,z,h:-q*Math.PI/2,bx:tx+q*.20,bz:z,ly:1.004,lx:tx+q*.14,lz:z+(k<2?-.24:.24),p:[...A,...W],q:[...W.slice().reverse(),...A.slice(1).reverse(),[1.2,1.66],[1.55,2.8]]}};
const TSEAT=i=>{if(i>15)return OSEAT(i);const k=i-12,q=k%2?1:-1,x=TB[0]+q*.73,z=TB[1]+(k<2?-.31:.31);return {x,z,h:-q*Math.PI/2,bx:TB[0]+q*.20,bz:z,ly:1.004,lx:TB[0]+q*.14,lz:z+(k<2?-.24:.24),p:q>0?[[1.4,2.75],[.15,z],[x+.28,z]]:[[1.35,1.66],[-2.1,1.62],[-2.32,z],[x-.28,z]],q:q>0?[[x+.28,z],[.2,z],[1.45,2.8]]:[[x-.28,z],[-2.32,z],[-2.1,1.62],[1.2,1.66],[1.55,2.8]]}};
export const SEAT=i=>{if(i>11)return TSEAT(i);const x=SX(i);return i<8?{x,z:1.0,h:Math.PI,bz:.47,ly:1.088,lx:x,lz:.02,p:x<1?[[1.95,2.6],[1.35,1.68],[x+.06,1.68],[x,1.30]]:[[1.95,2.6],[x+.06,1.86],[x,1.30]],q:x<1?[[x,1.40],[x+.1,1.68],[1.2,1.68],[1.55,2.8]]:[[x,1.40],[x+.1,1.95],[1.55,2.8]]}:{x,z:2.50+HD,h:0,bz:3.03+HD,ly:1.004,lx:x-.20,lz:3.06+HD,p:[[1.75,2.1+HD],[x+.06,2.05+HD],[x,2.24+HD]],q:[[x,2.10+HD],[x+.1,2.03+HD],[1.55,2.1+HD]]}};
// 人手（店主＋仲間＋アルバイト）で 客の数・窓ぎわの席が ふえる
export const CROWD=h=>h<=1?1:h<=2?1+.50*(h-1):h<=4?1.5+.36*(h-2):2.22+.26*(h-4);
export const ARB=[{id:'a1',n:'ミナさん',who:'ten_f',col:4,p:6000,wage:1500,d:'客席の係。注文をきき、配膳し、器を さげて 洗う'},{id:'a2',n:'ジュンくん',who:'ten_m',col:5,p:14000,wage:1800,d:'2人目の 係。洗いものと 掃除を さきに やる'}];
const R0=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const firmOf=t=>t<3?-1:t>=FNB?4:t<8.2?0:t<12.2?1:t<17.4?2:3;
export const strOf=a=>a<.12?-1:a<.41?0:a<.69?1:a<=.94?2:3;
const yen=x=>Math.round(x/10)*10;
// 開業：空の店に 道具を そろえる。k＝置く物、o＝[中古, 新品]。up＝新品を 買うと ついてくる 帳面の品（中古なら あとで 買いかえられる）
export const FUND=22000,GEAR=[
 {k:'pot0',n:'寸胴',o:[{n:'中古の 寸胴',p:3000,d:'安いが、だしは 深くなりきらない。あくも 出やすい'},{n:'厚手の 寸胴',p:8000,up:'pot2',d:'だしが 深くなる。あくも 少ない'}]},
 {k:'zaru',n:'てぼ（麺の ざる）',o:[{n:'てぼ 2つ',p:1000,d:'麺は 2玉ずつ'},{n:'てぼ 3つ',p:2500,up:'zaru2',d:'3玉まで いっしょに ゆでられる'}]},
 {k:'bw',n:'どんぶり',o:[{n:'古道具屋の どんぶり 8枚',p:2000,d:'うすくて 冷めやすい。洗いものに 追われる'},{n:'厚手の どんぶり 10枚',p:6000,up:'bw2',d:'最後まで 熱い'}]},
 {k:'jar',n:'たれの 壺',o:[{n:'醤油だけ',p:1500,d:'品書きは 1つ。具と たれを まちがえにくい'},{n:'醤油と 味噌',p:4000,up:'miso',d:'品書きが 2つ。味噌は 60円 高い'}]}];
export const kitted=s=>GEAR.every(g=>s.up[g.k]);
const ALLG=()=>({pot0:1,zaru:1,bw:1,jar:1,pot2:1,zaru2:1,bw2:1,miso:1});
// 前の版の 記録には 道具が ぜんぶ あることにする
export const fix=s=>{const D=s.deco||{};if(s.hd!==HD){/* 店を ひろげた分だけ 前と 奥の 壁の 物を ずらす */const dh=HD-(s.hd||1.2),dk=KB-(s.kb||.45);if(s.v&&(s.day>1||s.deco))for(const k in D){const q=D[k];if(!Array.isArray(q)||q[0]<-2.95)continue;const w=DECO[k]?.k==='w',bz=3.0+HD-dh,kz=-1.55-KB+dk;if(w?q[2]>bz+.1:q[2]>bz-.75)q[2]+=dh;else if(q[2]<(w?kz-.5:kz))q[2]-=dk}s.hd=HD;s.kb=KB}if(!s.kit){Object.assign(s.up,ALLG());s.kit={}}return s};
export const fresh0=()=>({...fresh(),up:{},kit:{},money:FUND,menu:['shoyu'],bowls:0});
export function fresh(){return {v:1,hd:HD,kb:KB,kit:{},day:1,money:12000,rep:1.4,menu:['shoyu','miso'],up:ALLG(),tops:['chashu','menma','negi','nori','naruto','moyashi'],stock:{noodle:16,chashu:20,menma:16,negi:18,nori:16,naruto:16,egg:0,moyashi:12,corn:0,kiku:0,beni:0,bone:1},pots:[{w:24,q:62,heat:1,sc:0,bone:.75},{w:0,q:0,heat:0,sc:0,bone:0}],met:{},hist:[],best:0,clean:88,bowls:10,seed:Date.now()%1e6|0,tut:0,prices:{}}}
export class Sim{
 constructor(s,o={}){this.s=s;setOwn(s);this.o=o;this.R=R0(s.seed+s.day*7919);this.ev=[];this.cs=[];this.bowls=[null,null,null,null,null];this.holes=[null,null,null,null,null,null];this.t=0;this.phase='prep';this.id=1;this.dirty=0;this.door=0;this.seats=SEATS.map(i=>({i,c:null,dish:null,mess:0,money:0}));this.day=this.newDay();this.combo=0;this.spots=[];this.az=AM.AZ();this.easy=s.day<=1?1.9:s.day===2?1.35:s.day===3?1.15:1;this.pass=[null,null,null];this.pan=null;this.fire=null;this.hand={};this.crew={me:{n:'',npc:0}};this.bid=1;this.by='';s.arb??=[];for(const a of ARB)if(s.arb.includes(a.id))this.crew[a.id]={n:a.n,npc:1,who:a.who,col:a.col};this.hour=17.5;this.svc=null;s.us??={};s.fan??={};s.goal??=0;s.pfs??=0;this.ek=evOf(s);ICHI.lay(s);YK.lay(s);this.env()}
 env(){this.E=MA.env(this.s,DAI.env(this.s,ICHI.env(this.s,BAN.env(this.s,EV[this.ek]))));/* ゆうべの 掃除 */const k=this.s.ck;if(k)this.E.pat*=k>0?1.06:.9;this.E.f*=RLE.num(this.s,'f');this.E.pat*=RLE.num(this.s,'p')}
 newDay(){return {m0:this.s.money,sales:0,tips:0,cost:0,buy:0,n:0,lost:0,best:0,sat:[],per:{},perfect:0,maxc:0,rep0:this.s.rep}}
 e(k,d={}){if('k' in d)throw Error('できごとの中身に k は使わない '+k);this.ev.push(this.by?{k,by:this.by,...d}:{k,...d})}
 // 人手の 数。アルバイトは 0.5人ぶん
 hc(){let n=0;for(const k in this.crew)n+=this.crew[k].npc?.5:1;return Math.max(1,n)}
 nbar(){return 5+(this.s.up.seat6?1:0)+(this.s.up.seat7?1:0)+(this.s.up.seat8?1:0)}
 nwin(){return this.s.up.win||this.hc()>=4?4:this.hc()>=2?2:0}
 nseat(){return this.nbar()+this.nwin()}
 seatsOn(){const a=this.nbar(),w=this.nwin();return this.seats.filter((x,k)=>k<8?k<a:k<12?k-8<w:k<16?this.s.up.tbl:this.s.up.oku&&!YK.hold(this))}
 free9(){return [...Object.keys(DAN.TOWN),...Object.keys(FOLK).filter(w=>w!=='kuga')]}
 nhole(){return this.s.up.boil||this.hc()>=3?6:this.s.up.zaru2?3:2}
 // どこかに ある どんぶり（板の上・配膳台・だれかの手）
 allB(){return [...this.bowls,...this.pass,...Object.values(this.hand).map(h=>h.b)].filter(Boolean)}
 findB(id){return this.allB().find(b=>b.id===id)||null}
 cust(id){return this.cs.find(c=>c.id===id)||null}
 takeOut(b){let i=this.bowls.indexOf(b);if(i>=0){this.bowls[i]=null;return 1}i=this.pass.indexOf(b);if(i>=0){this.pass[i]=null;return 1}for(const k in this.hand)if(this.hand[k].b===b){delete this.hand[k];return 1}return 0}
 // 営業の おわり：あまった 丼は 流しへ、釜と 焼き台は 空に（前は 夜の部まで 残って 板を ふさいでいた）
 tidy(){for(const b of this.allB()){this.takeOut(b);if(!SIDE[b.type])this.dirty++}this.sel=null;this.holes=this.holes.map(()=>null);this.pan=null}
 clean(){return Math.max(0,this.s.bowls-this.dirty-this.allB().filter(b=>!SIDE[b.type]).length-Object.values(this.hand).reduce((a,h)=>a+(h.d||0),0)-this.cs.filter(c=>c.bowl).length-this.seats.filter(x=>x.dish).length)}
 // ---- 営業
 open(k){if(this.svc)return;const s=this.s,first=s.day===1;const len=first?205:k==='lunch'?170:235;const f=(k==='lunch'?.75*(this.E.lun||1):this.E.ngt||1)*(s.up.lamp?1.22:1)*(s.up.oku?1.10:1)*this.E.f*(s.buzz>0?1.25:1)*CROWD(this.hc());let n=first?(this.hc()>1?6+Math.round(this.hc()):5):Math.round((4+s.rep*2.3)*f*(.92+this.R()*.16)*Math.min(1,.55+this.nseat()*.08));n=Math.min(n,64);const L=[];
  const pool=Object.keys(FOLK);let last=[];for(let i=0;i<n;i++){let who;if(first&&i<5)who=['tadokoro','haruka','mori','gouda','mitsuko'][i];else{const ok=(s.day>6&&this.R()<(s.up.oku?.24:.12)?Object.keys(DAN.TOWN):pool).filter(p=>!last.includes(p)&&(p!=='kuga'||s.rep>1.8||s.day>3));who=ok[this.R()*ok.length|0]}last.push(who);if(last.length>6)last.shift();const pp=(i+.15+this.R()*.7)/n,u=first?(this.hc()>1?2+i*(len-50)/n:[2,34,72,112,150][i]):(pp-(s.day>2?.072*Math.sin(pp*12.566):0))*(len-26)+(i?0:-2);L.push({who,at:i?Math.max(1,u):.4})}
  if(!first)L.sort((a,b)=>a.at-b.at);if(s.day>3)for(let i=1;i<L.length-1;i++)if(this.R()<.17){const P=DUO.filter(q=>q.includes(L[i].who)),q=P[this.R()*P.length|0];if(q){L[i+1].who=q[q[0]===L[i].who?1:0];L[i+1].at=L[i].at+.9;L[i].duo=1;L[i+1].duo=2;i++}}
  DAN.plan(this,L,k,len);this.day.sk={...s.stock};this.svc={k,len,t:0,list:L,n,closed:0,h0:k==='lunch'?11.5:18,h1:k==='lunch'?14:23};this.phase=k;plan(this,k,len);if(k==='night'&&s.buzz>0)s.buzz--;this.e('open',{svc:k})}
 makeOrder(who){const s=this.s,o=OMA.make(this,who,WHO(who),this.order0(who)),L=Object.keys(SIDE).filter(k=>s.up[k]&&!(SIDE[k].night&&this.phase!=='night')&&!(k==='beer'&&who==='kenta'));if(L.length&&this.R()<(.26+.09*L.length)*(this.E.side||1))o.sd=L[this.R()*L.length|0];return o}
 order0(who){const s=this.s,f=WHO(who),R=this.R,met=s.met[who]||0;const pick=(w)=>{let q=R()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){q-=w[i];if(q<0)return i}return w.length-1};
  if(f.fix&&s.menu.includes(f.fix.t))return {t:f.fix.t,f:f.fix.f,s:f.fix.s,m:{...f.fix.m},ex:{},usual:met>=2};
  const us=s.us[who];if(us&&met>=3&&s.menu.includes(us.t)&&R()<(this.E.nm||this.E.pf?.25:Object.keys(this.E.t||{}).some(k=>k!==us.t)?.22:.5))return {t:us.t,f:us.f,s:us.s,m:{...us.m},ex:{...us.ex},usual:1};
  const t=s.menu.length<2?s.menu[0]:s.day===1?(who==='haruka'?'miso':who==='gouda'?'miso':'shoyu'):s.menu[pick(s.menu.map(k=>OW.isJ(k)?OW.pull(OW.of(s,k),who)*OW.share(s):this.E.t?.[k]||1))];const o={t,f:pick(this.E.pf||f.pf||[1,3,4,1]),s:pick((f.ps||[1,4,2]).map((v,i)=>i===2?v*(this.E.s||1):v)),m:{},ex:{}};if(s.day===1){o.f=who==='mori'?1:who==='gouda'?1:2;o.s=who==='gouda'?2:who==='mitsuko'?0:1}
  if(s.day>1&&!this.E.nm){const L=(KON.KO[who]||[]).map(k=>KON.fit(k,MENU[t].base,s.tops)).filter(Boolean);if(L.length&&R()<.68){const q=L[R()*L.length|0];o.m=q.m;o.ex=q.ex;return o}}
  const base=MENU[t].base;const nm=s.day===1?(who==='gouda'?1:0):pick(this.E.nm?[1,3,5]:[5,4,s.day>3?2:0]);for(let i=0;i<nm;i++){const b=base[R()*base.length|0];if(o.m[b]===undefined)o.m[b]=(b!=='chashu'&&R()<.28)?-1:1}if(s.day===1&&who==='gouda')o.m={negi:1};
  for(const x of['egg','corn'])if(s.tops.includes(x)&&R()<(x==='egg'?.42:t==='miso'?.6:.08)*(this.E.ex||1))o.ex[x]=1;return o}
 tag(c){return c.o&&MENU[c.o.t]&&!(c.o.om&&!c.o.oh)?KON.tag(c.who,c.o,MENU[c.o.t].base,this.s.tops):null}
 need(o){const n={};for(const b of MENU[o.t].base)n[b]=1+(o.m[b]||0);for(const x in o.ex)n[x]=+o.ex[x]||1;for(const k in n)if(!n[k])delete n[k];return n}
 price(o){let p=this.s.prices[o.t]??MENU[o.t].p;if(o.om){let e=0;for(const x in o.ex)e+=(TOP[x].ex??PX)*(+o.ex[x]||1);if(o.m.chashu>0)e+=150*o.m.chashu;const k=this.E.price||1;p+=Math.min(OMA.MAX,e);return k===1?p:yen(p*k)}const pk=this.E.price||1;for(const x in o.ex)p+=(TOP[x].ex??PX)*(+o.ex[x]||1);if(o.m.chashu>0)p+=150*o.m.chashu;return pk===1?p:yen(p*pk)}
 spawn(who){const f=WHO(who),s=this.s;const side=this.R()<.5?-1:1;const c={id:this.id++,who,f,st:'come',t:0,x:side*7.5,z:5.0+HD+this.R()*.7,h:0,path:[],sp:f.rush?1.65:f.v==='爺'||f.v==='婆'?1.0:1.28,o:this.makeOrder(who),wait:0,seat:null,mood:1,fork:0};c.pat=f.pat*(1+cozy(s)/100)*this.easy*this.E.pat*((s.fan[who]||0)>=STA[2]?1.25:1);c.path=[[1.62,4.55+HD],[1.62,3.95+HD]];if(this.svc&&!this.svc.go1&&FOLK[who]){this.svc.go1=1;c.x=2.1;c.z=4.9+HD}   // 1人めは 戸の前で 待っていた（開けてから 15〜28秒 何もできなかった）
  this.cs.push(c);this.e('spawn',{c});return c}
 freeSeat(c){const ms=c?.mt&&this.cust(c.mt)?.seat;const L=this.seatsOn().filter(s=>!s.c&&!s.dish);if(!L.length)return null;const sc=s=>{let d=9;for(const c of this.cs)if(c.seat&&ZN(c.seat.i)===ZN(s.i))d=Math.min(d,Math.abs(c.seat.i-s.i));return Math.min(d,2.5)-(s.i<8?Math.abs(s.i-2.6)*.12:s.i<12?.55:s.i<16?20:16)+this.R()*.3-s.mess*.8+(c?.mt?(ms?(Math.abs(ms.i-s.i)===1&&ZN(ms.i)===ZN(s.i)?9:0):(L.some(q=>Math.abs(q.i-s.i)===1&&ZN(q.i)===ZN(s.i))?6:0)):0)};return L.sort((a,b)=>sc(b)-sc(a))[0]}
 step(dt){this.t+=dt;const s=this.s;const V=this.svc;TON.on=s.up.tbl?1:0;TON.oku=s.up.oku?1:0;DAN.tick(this);
  // 寸胴
  for(let i=0;i<2;i++)this.potStep(s.pots[i],i,dt);
  for(let i=0;i<6;i++){const h=this.holes[i];if(h){const a=firmOf(h.t);h.t+=dt;const b=firmOf(h.t);if(a!==b)this.e('firm',{i,f:b,want:h.want})}}
  if(this.pan){const a=gyOf(this.pan.t);this.pan.t+=dt;const b=gyOf(this.pan.t);if(a!==b)this.e('gy',{f:b})}
  for(const b of this.allB()){if(b.soup>0)b.temp=Math.max(.2,b.temp-dt*.0085*(b.hw?.45:1)*(this.E.cool||1)*(this.s.up.bw2?1:1.35));if(b.nd)b.nd.t+=dt*.30}
  if(V){V.t+=dt;this.hour=V.h0+(V.h1-V.h0)*cl(V.t/V.len);while(V.list.length&&V.list[0].at<=V.t){const q=V.list.shift();if(q.grp){DAN.come(this,q);continue}let w=q.who;if(q.duo===1&&this.cs.some(c=>c.who===w||c.who===V.list[0]?.who)){q.duo=0;if(V.list[0])V.list[0].duo=0}if(this.cs.some(c=>c.who===w)){const f=[...Object.keys(FOLK),...Object.keys(DAN.TOWN)].filter(k=>!this.cs.some(c=>c.who===k));if(!f.length){q.at=V.t+4;V.list.unshift(q);break}w=f[this.R()*f.length|0]}const nc=this.spawn(w);if(q.duo===1)this.dl=nc;else if(q.duo===2&&this.dl&&this.cs.includes(this.dl)){nc.mt=this.dl.id;this.dl.mt=nc.id;nc.x=this.dl.x-Math.sign(this.dl.x)*-.55;nc.z=this.dl.z+.1;nc.sp=this.dl.sp=Math.min(nc.sp,this.dl.sp);nc.pat=this.dl.pat=Math.max(nc.pat,this.dl.pat)*1.08}}
   if(s.stock.noodle<=0||V.sold)this.soldOut(V,dt);
   this.flow(V,dt);
   if(V.t>=V.len&&!V.closed){V.closed=1;this.e('last')}if(V.closed&&!V.list.length&&!this.cs.some(c=>!(c.st==='leave'&&c.z>4.0+HD))&&!this.seats.some(x=>x.money)){YK.close(this);{const D=this.day,q=this.s.stock;D.uk??={};for(const k in q)D.uk[k]=(D.uk[k]||0)+Math.max(0,(D.sk?.[k]||0)-(q[k]||0));D.sk=null}this.svc=null;this.tidy();this.phase=V.k==='lunch'?'break':'close';if(this.phase==='close')this.mkSpots();this.e('closed',{svc:V.k});if(this.phase==='close'){const h=MA.fire(this.s);if(h)this.e('hana',h)}}}
  AM.tick(this,dt);jstep(this,dt,HD);
  let near=0;for(const c of[...this.cs]){this.cstep(c,dt);if(Math.abs(c.x-1.62)<.8&&Math.abs(c.z-3.3-HD)<1.0&&c.st!=='line')near=1}
  const d0=this.door;this.door=cl(this.door+(near?1:-1)*dt*2.6);if(near&&d0===0)this.e('door',{o:1});if(!near&&d0===1)this.e('door',{o:0})}
 // 手が あいたら 流れを 早める：片づけも すんで 食べている人しか いない時は、次の人が 早めに 来る。もう だれも 来ないなら のれんを しまう
 flow(V,dt){const busy=this.cs.some(c=>!/^(eat|pay|leave)$/.test(c.st))||this.seats.some(x=>x.money||x.dish)||this.dirty>3||this.fire;V.q=busy?0:(V.q||0)+dt;if(V.q<3.5)return;
  const a=V.list[0];if(a){if(a.at>V.t+.5){a.at=V.t+.5;if(a.duo===1&&V.list[1]?.duo===2)V.list[1].at=a.at+.9}V.q=0}
  else if(!V.closed&&!(this.jk?.w&&!this.jk.on)){V.closed=1;this.e('last')}}
 potStep(p,i,dt){if(p.w<=0||!p.heat)return;const good=i?3:1;p.w=Math.max(0,p.w-dt*[0,.0035,.009,.020][p.heat]);const g=[0,.055,.085,.13][p.heat]*p.bone*(i&&p.heat<3?.45:1);const cap=i?100:Math.min(this.s.up.pot2?100:84,p.heat===3?78:p.heat===2?90:100);p.q+=p.q<cap?g*dt*(1.02-p.q/100):-dt*.10*(p.q>cap?1:0);p.sc=Math.min(1,p.sc+dt*[0,.0022,.004,.008][p.heat]*(i||this.s.up.pot2?1:1.6));if(p.w<2.2&&p.heat>1){p.q=Math.max(8,p.q-dt*1.2);if(!p.burn){p.burn=1;this.e('burn',{i})}}else if(p.w>3)p.burn=0;p.q=cl(p.q,0,100)}
 walk(c,dt){if(!c.path.length)return true;const [x,z]=c.path[0];const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);const st=c.sp*dt;
  // 前の人に ぶつからない
  for(const o of this.cs)if(o!==c&&o.st!=='wait'&&!o.sit){const ax=o.x-c.x,az=o.z-c.z,r=Math.hypot(ax,az);if(r<.62&&(ax*dx+az*dz)/(r*d+1e-6)>.6&&o.id<c.id){c.v=0;c.blk=(c.blk||0)+dt;if(c.blk<2.5)return false}}c.blk=0;c.v=c.sp;c.h=turn(c.h,Math.atan2(dx,dz),dt*7);if(d<=st+.02){c.x=x;c.z=z;c.path.shift();return !c.path.length}c.x+=dx/d*st;c.z+=dz/d*st;return false}
 go(c,st,p){c.st=st;c.t=0;c.path=p}
 cstep(c,dt){c.t+=dt;const V=this.svc,s=this.s;c.v=0;const waiting=c.st==='ask'||c.st==='wait';if(waiting){c.wait+=dt;if(RLE.stay(s)&&V&&V.t<V.len+120)/* いつまでも 終わらない店に しない */c.wait=Math.min(c.wait,c.pat*.86);const m=1-c.wait/c.pat;c.mood=m;if(c.wait>c.pat*.7&&!c.warn){c.warn=1;this.e('say',{c,kk:'late'})}if(m<=0){this.e('say',{c,kk:'angry'});this.lost(c);return}}
  switch(c.st){
   case'come':if(this.walk(c,dt)){const st=c.gp?c.seat:this.freeSeat(c);if(st&&(c.gp||!this.cs.some(o=>o.st==='line'&&o.id<c.id))){c.seat=st;st.c=c;this.go(c,'in',[[1.62,2.75+HD],[2.02,2.60+HD]]);this.e('enter',{c})}else if(this.cs.filter(o=>o.st==='line').length>=3){this.go(c,'gone',[[c.x>0?7.5:-7.5,5+HD]]);this.e('say',{c,kk:'full'});this.day.lf=(this.day.lf||0)+1;this.day.lost++;if(!this.E.full)this.rep(-.03)}else{c.st='line';c.t=0}}break;
   case'line':{const k=this.cs.filter(o=>o.st==='line'&&o.id<c.id).length;const tx=1.62-k*.62+.0,tz=4.05+HD+k*.05;if(Math.hypot(tx-c.x,tz-c.z)>.05){c.path=[[tx,tz]];this.walk(c,dt)}else c.h=turn(c.h,Math.PI,dt*5);if(!k){const st=this.freeSeat(c);if(st){c.seat=st;st.c=c;this.go(c,'in',[[1.62,2.75+HD],[2.02,2.60+HD]]);this.e('enter',{c});break}}if(c.t>50*this.easy*(RLE.stay(s)?4:RLE.num(s,'p'))){this.go(c,'gone',[[-7.5,5+HD]]);this.day.lf=(this.day.lf||0)+1;this.day.lost++;if(!this.E.full)this.rep(-.05);this.e('say',{c,kk:'full'})}}break;
   case'in':if(this.walk(c,dt)){c.st='ticket';c.t=0;this.e('ticket',{c})}break;
   case'ticket':c.h=turn(c.h,Math.PI/2,dt*7);if(c.t>(c.f.slow?4.2:c.f.rush?1.3:2.2)){const q=SEAT(c.seat.i);this.day.sales+=s.up.pay?this.price(c.o):0;if(s.up.pay){s.money+=this.price(c.o);this.e('coin',{v:this.price(c.o),auto:1})}const D=s.deco?.drf;if(Array.isArray(D)&&this.R()<(c.f.rush?.25:.5)){const [X,,Z,r]=D;c.nx=1;this.go(c,'todr',[[cl(X+Math.sin(r)*.66,-2.5,2.5),cl(Z+Math.cos(r)*.66,1.5,2.95+HD)]])}else this.go(c,'tosit',q.p)}break;
   case'todr':if(this.walk(c,dt)){c.st='dr';c.t=0;this.e('dropen',{c})}break;
   case'dr':{const D=s.deco?.drf;if(Array.isArray(D))c.h=turn(c.h,Math.atan2(D[0]-c.x,D[2]-c.z),dt*7);if(c.t>1.1&&c.nx){c.nx=0;if(s.dr>0){s.dr--;c.dk=1+drType(s.dr);c.pat*=1.15;s.money+=DRP;this.day.sales+=DRP;this.day.dr=(this.day.dr||0)+1;this.e('drink',{c})}else this.e('say',{c,kk:'nodr'})}if(c.t>1.9)this.go(c,'tosit',SEAT(c.seat.i).p)}break;
   case'tosit':if(this.walk(c,dt)){c.st='ask';c.t=0;c.sit=1;c.x=SEAT(c.seat.i).x;c.z=SEAT(c.seat.i).z;this.e('sit',{c});if(!c.f.x&&this.R()<.10){const w=MA.talk(s,this.R());if(w)this.e('say',{c,kk:'town',w})}}break;
   case'ask':case'wait':case'eat':case'pay':{if(c.st==='eat'&&V&&V.closed&&V.q>0)c.t+=dt*.9;   // さいごの 客は 少し いそいで 食べる
    const q=SEAT(c.seat.i);c.h=turn(c.h,q.h,dt*6);c.z=q.z}
    if(c.st==='eat'){c.ate=Math.max(c.ate||0,Math.min(1,c.t/c.eatT));if(c.t>=c.eatT&&!this.hold(c)&&!(c.o.sd&&!c.sdg&&c.t<c.eatT+14)){if(c.bowl&&c.f.kae&&(c.kae||0)<(c.f.km||1)&&c.res.s>=(c.f.km?48:62)&&this.R()<c.f.kae*(this.E.kae||1)&&s.stock.noodle>0&&(!V||V.t<V.len-15||c.f.km)){c.kae=(c.kae||0)+1;c.st='wait';c.wait=c.pat*.25;c.pat*=.9;c.kaeo=1;c.t=0;this.e('say',{c,kk:'kae'});this.e('kae',{c});break}if(c.who==='ooyama')review(this,c,c.res);this.finish(c)}}
    if(c.st==='pay'&&c.t>(c.payT||2.2)){c.sit=0;this.go(c,'leave',[...SEAT(c.seat.i).q,[1.62,3.0+HD],[1.62,4.2+HD],[(this.R()<.5?-1:1)*7.5,5.2+HD]]);c.seat.c=null;c.seat.dish=c.bowl?{left:1-(c.ate??0),b:c.bowl,sb:c.side||null}:null;c.side=null;c.seat.mess=Math.min(1,Math.max(0,c.seat.mess)+.5);c.bowl=null;c.seat=null;AM.spot(this);this.e('leave',{c})}break;
   case'leave':case'gone':if(this.walk(c,dt)){this.cs.splice(this.cs.indexOf(c),1);this.e('despawn',{c})}break;
   default:tstep(this,c,dt,HD)}}
 // つれが まだ 食べている間は 待っている（長くは 待たない）
 hold(c){if(c.gp)return c.t<c.eatT+(c.dq?24:c.yk?120:40)&&DAN.mem(this,c).some(m=>m!==c&&(m.st==='eat'&&m.t<m.eatT-.3||m.st==='ask'||m.st==='wait'));const m=c.mt&&this.cust(c.mt);return !!m&&(m.st==='ask'||m.st==='wait'||m.st==='eat'&&m.t<m.eatT-.3)&&c.t<c.eatT+22}
 // 麺の 売り切れ：もう作れない分の 客には 帰ってもらい、店を 早く しめる（前は 最後の客が 3分も 待ち続け、店主は 何もできなかった）
 soldOut(V,dt){const s=this.s,made=this.holes.filter(Boolean).length+this.allB().filter(b=>b.nd).length;
  if(!V.sold){V.sold=1;const n=V.list.reduce((a,q)=>a+(q.grp?q.n||3:1),0);V.list.length=0;V.closed=1;this.e('sold',{n})}
  for(const c of this.cs)if(c.st==='come'&&!c.gp||c.st==='line')this.go(c,'gone',[[c.x>0?7.5:-7.5,5+HD]]);
  const L=this.cs.filter(c=>c.st==='ask'||c.st==='wait').sort((a,b)=>a.id-b.id),has=c=>this.allB().some(b=>b.cid===c.id&&b.nd);let x=L.length-made-s.stock.noodle;
  for(const c of L.reverse()){if(x<=0){c.so=0;continue}if(has(c))continue;x--;if((c.so=(c.so||0)+dt)<3)continue;c.so=0;this.e('say',{c,kk:'sold'});if(c.kaeo){c.kaeo=0;c.st='eat';c.t=c.eatT;continue}if(s.up.pay){const p=Math.min(this.price(c.o),Math.max(0,s.money));s.money-=p;this.day.sales-=p}this.day.ls=(this.day.ls||0)+1;this.lost(c,.3)}}
 lost(c,k=1){if(c.who==='ooyama'&&c.res&&k===1)review(this,c,c.res);if(c.gp&&!c.dq)DAN.lose(this,c);const q=SEAT(c.seat.i).q;this.day.lost++;this.rep(-.10*k*(c.f.rep||1));if(k===1)this.combo=0;c.seat.c=null;if(c.bowl){c.seat.dish={left:.5,b:c.bowl,sb:c.side||null};c.bowl=null}c.side=null;c.seat=null;c.sit=0;c.mood=0;for(const b of this.allB())if(b.cid===c.id||b.cid===-c.id)b.cid=0;this.go(c,'leave',[...q,[1.62,3.0+HD],[1.62,4.2+HD],[7.5,5.2+HD]]);this.e('lost',{c})}
 rep(d){d*=(this.E.rep||1)*((d<0?this.E.lose:this.E.gain)||1);this.s.rep=cl(this.s.rep+d,d<0?Math.min(this.s.rep,Math.max(.2,(this.day.rep0??this.s.rep)-1.2)):.2,5)}// 1日で 下がるのは 1.2まで（立て直せるように）

 // ---- 店主の 手
 take(c){if(c.st!=='ask')return false;for(const q of c.gp?DAN.mem(this,c).filter(m=>m.st==='ask'):[c]){q.st='wait';q.seen=1;const om1=q.o.om&&!this.s.omk?1:0;if(om1)this.s.omk=1;this.e('order',{c:q,om1})}return true}
 drop(i){if(i>=this.nhole()||this.holes[i])return 'full';if(this.s.stock.noodle<=0)return 'none';this.s.stock.noodle--;this.holes[i]={t:0,want:null,mm:this.az.mm>0?(this.az.mm--,1):0};this.e('drop',{i});return 0}
 orderFor(type){return this.cs.filter(c=>c.st==='wait'&&!c.kaeo&&this.fits(c,type)&&!this.allB().some(b=>b.cid===c.id)).sort((a,b)=>(a.o.om?1:0)-(b.o.om?1:0)||(a.wait/a.pat>b.wait/b.pat?-1:1))[0]}
 fits(c,t){return c.o.t===t||!!c.o.om&&!!MENU[t]}
 newBowl(type,id){if(this.clean()<=0)return 'nobowl';const i=this.bowls.indexOf(null);if(i<0)return 'full';const c=this.orderFor(type);id=id||'b'+this.bid++;const b=this.reg?.get(id)||{};this.reg?.set(id,b);this.bowls[i]=Object.assign(b,{id,i,type,amt:0,soup:0,q:0,temp:1,nd:null,tops:{},cid:c?c.id:0,n:0,hw:this.az.nk>0?1:0});if(b.hw)this.az.nk--;this.e('bowl',{i});return this.bowls[i]}
 // ついでの品
 sideFor(t){return this.cs.filter(c=>c.o.sd===t&&!c.sdg&&(c.st==='wait'||c.st==='eat')&&!this.allB().some(b=>b.cid===-c.id)).sort((a,b)=>a.id-b.id)[0]}
 mkSide(type,id,o){const c=this.sideFor(type);id=id||'b'+this.bid++;const b=this.reg?.get(id)||{};this.reg?.set(id,b);return Object.assign(b,{id,i:-1,type,amt:0,soup:0,q:70,temp:1,nd:null,tops:{},cid:c?-c.id:0,n:0},o)}
 rice(id){if(!this.s.up.don)return 'lock';if(!(this.s.stock.don>0))return 'none';const i=this.bowls.indexOf(null);if(i<0)return 'full';this.s.stock.don--;const b=this.bowls[i]=this.mkSide('don',id,{i,amt:.5,soup:1,nd:{t:0,wet:0,f:2}});this.e('rice',{b});return b}
 beer(pid,id){if(!this.s.up.beer)return 'lock';if(this.hand[pid])return 'hand';if(!(this.s.stock.beer>0))return 'none';this.s.stock.beer--;const b=this.mkSide('beer',id);this.hand[pid]={b};this.e('beer',{b});return b}
 gyOn(){if(!this.s.up.gyoza)return 'lock';if(this.pan)return 'full';if(!(this.s.stock.gyoza>0))return 'none';this.s.stock.gyoza--;this.pan={t:0};this.e('gyon');return 0}
 gyUp(pid,id){if(!this.pan)return 'gone';if(this.hand[pid])return 'hand';const b=this.mkSide('gyoza',id,{amt:this.pan.t,temp:1});this.pan=null;this.hand[pid]={b};this.e('gyup',{b,f:gyOf(b.amt)});return b}
 needB(b){if(SIDE[b.type])return SIDE[b.type].need||{};const c=this.cs.find(c=>c.id===b.cid);return c&&!c.o.om?this.need(c.o):Object.fromEntries(MENU[b.type].base.map(x=>[x,1]))}
 sideV(b){if(b.type==='beer'){const t=b.amt+b.soup,f=b.soup/(t||1);return [cl(1.08-Math.abs(f-.3)*3.2-Math.max(0,.92-t)*2.4),t<.8?'ちょっと 少なくない？':f<.2?'泡が さびしいな':f>.42?'泡ばっかりだ':'この泡、わかってるねえ']}
  if(b.type==='gyoza'){const f=gyOf(b.amt);return [[.05,.55,1,.55,.08][f],['中が まだ 生だよ','もう少し 焼き色が ほしいな','パリッと いい音！','すこし 焼きすぎかな','こげてるよ…'][f]]}
  const n=SIDE.don.need;let v=1;for(const k in n)v-=Math.max(0,n[k]-(b.tops[k]||0))*.33;return [cl(v-(1-b.temp)*.3),v>=.9?'これこれ。汁と 合うんだ':'具が 足りないよ']}
 serveSide(b,c){c=c||this.target(b);if(!c||c.sdg||(c.st!=='wait'&&c.st!=='eat'))return 'nocust';if(c.o.sd!==b.type)return 'wrong';const [v,w]=this.sideV(b);const fr=this.bowls.includes(b)?0:this.pass.includes(b)?1:2;this.takeOut(b);if(this.sel===b)this.sel=null;c.side=b;c.sdg={v:Math.round(v*100)/100};if(c.st==='wait')c.wait=Math.max(0,c.wait-c.pat*.12);else c.eatT=Math.max(c.eatT,c.t+7);this.e('side',{c,b,v,line:w,fr});return 0}
 nextSoup(pot){/* 途中で 寸胴が 空に なった・早く はなした 丼（SLO より 少ない）は つぎ足せる。前は 少しでも 入ると つぎ足せず、出せも しない 丼が のこった */return this.bowls.filter(b=>b&&MENU[b.type]&&b.amt>0&&b.soup<SLO&&MENU[b.type].pot===pot).sort((a,b)=>b.soup-a.soup)[0]||null}
 nextNd(){return this.bowls.filter(b=>b&&b.soup>.2&&!b.nd).sort((a,b)=>a.temp-b.temp)[0]||null}
 pourSoup(b,pot,a){const p=this.s.pots[pot];a=Math.min(a,p.w);if(a<=0)return;const t=b.soup+a;b.q=(b.q*b.soup+p.q*(1-p.sc*.25)*a)/t;b.soup=t;b.temp=1;p.w-=a/(1+.24*(this.hc()-1));this.e('soup',{b})}
 lift(i,shake,to){const h=this.holes[i];if(!h)return null;const kc=this.cs.find(c=>c.kaeo&&c.st==='wait');const b=to&&this.bowls.includes(to)&&!to.nd&&to.soup>0?to:this.nextNd();if(!b&&!kc)return null;this.holes[i]=null;if(this.s.dg?.z==='fuka')h.t+=.8;const nd={t:h.t,wet:cl(1-shake),f:firmOf(h.t)};
  if(kc&&(!b||kc.wait/kc.pat>.7)){this.kaeServe(kc,nd);return {kae:kc}}b.nd=nd;if(h.mm)b.mm=1;this.e('noodle',{b});return {b}}
 kaeServe(c,nd){const d=Math.abs(nd.f-c.o.f);c.res.s=cl(c.res.s+(nd.f===4||nd.f<0?-14:d===0?8:d===1?0:-8),0,100);c.kaeo=0;if(nd.f!==4&&nd.f>=0&&d<2)c.kq=(c.kq||0)+1;c.st='eat';c.t=0;c.eatT=c.f.eat*.6;c.ate=0;const v=150;this.s.money+=v;this.day.sales+=v;this.e('kaeok',{c,nd,v})}
 topBowl(k){const L=this.bowls.filter(b=>b&&b.nd);const wants=b=>(this.needB(b)[k]||0)-(b.tops[k]||0);const S=this.sel&&L.includes(this.sel)?this.sel:null;return S&&(wants(S)>0||!L.some(b=>wants(b)>0))?S:L.sort((a,b)=>(wants(b)>0)-(wants(a)>0)||a.temp-b.temp)[0]||null}
 top(k,b){if(!this.s.tops.includes(k))return 'lock';if(this.s.stock[k]<=0)return 'none';b=b||this.topBowl(k);if(!b)return 'nobowl';if((b.tops[k]||0)>=(KON.TMAX[k]||3))return 'max';b.tops[k]=(b.tops[k]||0)+1;this.s.stock[k]--;this.e('top',{b,top:k,n:b.tops[k]});return b}
 ready(b){return b&&(b.type==='gyoza'||(b.type==='beer'?b.amt+b.soup>.5:b.nd&&b.soup>.2))}
 target(b){if(SIDE[b.type])return this.cs.find(c=>-c.id===b.cid&&!c.sdg&&(c.st==='wait'||c.st==='eat'))||this.sideFor(b.type)||null;let c=this.cs.find(c=>c.id===b.cid&&c.st==='wait'&&!c.kaeo);return c||this.orderFor(b.type)||null}
 trash(b){if(!this.takeOut(b))return;if(!SIDE[b.type])this.dirty++;this.combo=0;if(this.sel===b)this.sel=null;this.e('trash',{b})}
 // 味の 判定：どこが良くて どこが惜しいか を 言葉で返す
 judge(c,b){const w=c.f.w,o=c.o;const P=[];let s=0,W=0;const add=(k,v,wt,good,bad)=>{s+=v*wt;W+=wt;P.push({k,v,wt,t:v>=.9?good:bad})};const nf=firmOf(b.nd.t),d=nf-o.f;
  add('麺',nf===4?.0:nf<0?.05:d===0?1:Math.abs(d)===1?.55:.2,25*w[0],['この硬さ、ぴったりだ','麺が いい歯ごたえ'][this.R()*2|0],nf===4?'麺が のびてるよ…':nf<0?'麺に 芯が残ってる':d>0?'もう少し かためが よかったな':'もう少し やわらかいほうが 好みだ');
  const sf=strOf(b.amt),e=sf-o.s;let sv=sf<0?.1:sf===3?.1:e===0?1:Math.abs(e)===1?.5:.15;sv=Math.max(0,sv-Math.abs(b.soup-1)*.8-b.nd.wet*.22);add('たれ',sv,20*w[1],'スープの濃さが ちょうどいい',e>0||sf===3?'ちょっと しょっぱいかな':e<0||b.soup>1.12?'すこし 薄いかな':b.nd.wet>.5?'湯切りが あまくて 薄まってる':b.soup<.8?'スープが 少ないな':'味が ぼやけてる');
  const n=this.need(o);let miss=[],ext=[];for(const k in n)if((b.tops[k]||0)<n[k])miss.push(k);for(const k in b.tops)if(b.tops[k]>(n[k]||0))ext.push(k);let tv=1-miss.length*.34-ext.reduce((a,k)=>a+((o.m[k]===-1)?.5:.08),0)+(this.s.up.knife?.08:0);add('具',cl(tv),22*w[2],'具も きれいに のってる',miss.length?`${TOP[miss[0]].n}が 足りないよ`:ext.length&&o.m[ext[0]]===-1?`${TOP[ext[0]].n}は 抜いてって…`:'具の のせ方が ちょっとね');
  const q=b.q/100;if(OW.isJ(o.t)){const J=OW.of(this.s,o.t),T=OW.taste(J),z=cl(T.um*.62+T.ka*.42),h=OW.fit(J,c.who,T);add('だし',cl((q*1.18-.06)*.45+z*.62),25*w[3],['こんな味、よそじゃ 食べられない','この組み合わせ、よく 思いついたね'][this.R()*2|0],q<.45?'だしが まだ若いな':T.um<T.ka?'もう少し うま味が ほしい':'もう少し 香りが ほしい');add('このみ',h,16,'こくの 加減が ちょうど いい',T.ko>(OW.LIKE[c.who]??.5)?'わたしには こってり しすぎる':'もっと こってりが いいな')}
  else add('だし',cl(q*1.18-.06),25*w[3],['だしが 深いねえ','このスープ、よく煮こんである'][this.R()*2|0],q<.45?'だしが まだ若いな':'だしは もう一歩かな');add('熱さ',cl(b.temp*1.12),this.E.cool?16:8,'熱々で うまい','ちょっと ぬるくなってる');const wt=cl(1.25-c.wait/c.pat);add('早さ',wt,10*(c.f.rush?2.2:1),'早くて 助かるよ','けっこう 待ったな');
  s=s/W*100;s-=(1-cl(this.s.clean/70))*8+(c.seat.mess>.4?6:c.seat.mess<0?-3:0);if(c.f.hard)s=s-(100-s)*.35;s-=(100-s)*(this.E.strict||0);{const k=ICHI.now(this.s);if(k&&ICHI.fit(k,o))s+=ICHI.IT[k].sc}s+=(this.E.sc||0)+DGU.pts(this.s,b,!miss.length&&!ext.length);return {s:cl(s,0,100),P,nf,sf,miss,ext}}
 serve(b,c){if(!this.ready(b))return 'notyet';if(SIDE[b.type])return this.serveSide(b,c);c=c||this.target(b);if(!c||c.st!=='wait'||c.kaeo)return 'nocust';if(!this.fits(c,b.type))return 'wrong';if(c.o.om)OMA.read(this,c,b,MENU[b.type].base,firmOf(b.nd.t),strOf(b.amt));const om=c.o.om?OMA.hits(c.o):-1,r=this.judge(c,b);c.res=r;if(om>0)r.s=Math.min(100,r.s+OMA.PT[om]);if(this.az.kz>0&&b.tops.chashu>0){this.az.kz--;r.s=Math.min(100,r.s+AM.KPT);r.kz=1}if(b.mm)r.s=Math.min(100,r.s+AM.MPT);if(b.iki)r.s=Math.min(100,r.s+AM.IKP);if(b.ab){r.ab=ABU.deg(b.ab);if(r.ab===2&&ABU.likes(this.s,c))r.al=1;r.s=cl(r.s+ABU.PT[r.ab]+(r.al?ABU.LKPT:0),0,100)}if(b.hw&&b.temp>.75)r.s=Math.min(100,r.s+AM.NPT);{const k=this.tag(c);if(k&&!r.miss.length&&!r.ext.length){r.s=Math.min(100,r.s+3);c.tq=r.s>=72?k.thx:0;this.day.ko=(this.day.ko||0)+1}}if(FAV[c.who]===utuOf(this.s,b.type)){r.s=Math.min(100,r.s+4);if(!this.s.fv?.[c.who]){this.s.fv={...this.s.fv,[c.who]:1};c.fvn=1}}if(OW.isJ(b.type)){const J=OW.of(this.s,b.type),k=Math.min(OW.taste(J).c,Math.max(0,this.s.money));OW.learn(J,r.s);J.sold=(J.sold||0)+1;this.s.money-=k;this.day.buy+=k}r.hot=b.temp;if(c.f.hy&&c.who!=='ooyama')review(this,c,r);const fr=this.bowls.includes(b)?0:this.pass.includes(b)?1:2;this.takeOut(b);if(this.sel===b)this.sel=null;c.bowl=b;c.st='eat';c.t=0;c.ate=0;c.eatT=c.f.eat;const core=r.P.slice(0,3).every(p=>p.v>=.9);r.perfect=core&&r.s>=(c.f.hard?74:80)&&(om<0||om>1);if(om===3){this.day.om=(this.day.om||0)+1;this.rep(.04)}if(r.perfect){this.combo++;this.day.perfect++;this.day.maxc=Math.max(this.day.maxc,this.combo)}else if(r.s<60)this.combo=0;this.e('serve',{c,b,r,combo:this.combo,fr});c.sv=this.t;DAN.served(this,c);const m=c.mt&&!c.dq&&this.cust(c.mt);if(m&&m.sv!==undefined&&m.res){const ok=m.st==='eat'&&this.t-m.sv<=DUOT;c.dq=m.dq=ok?1:-1;for(const q of[c,m])q.res.s=cl(q.res.s+(ok?6:-5),0,100);this.day.duo=(this.day.duo||0)+(ok?1:0);if(ok)this.rep(.03);this.e('duo',{c,ok:ok?1:0,m:m.id})}return 0}
 finish(c){const r=c.res,s=this.s,sd=c.o.sd;if(sd)r.s=cl(r.s+(c.sdg?(c.sdg.v-.55)*12:-5),0,100);let p=s.up.pay?0:this.price(c.o);if(sd&&c.sdg){const q=SIDE[sd].p+(c.sdg.v>.85?60:0);if(s.up.pay){s.money+=q;this.day.sales+=q;this.e('coin',{v:q,auto:1})}else p+=q;this.day.per[sd]=(this.day.per[sd]||0)+1}const tip=yen((r.perfect?60+this.combo*20:r.s>85?30:0)+(r.s>80?c.f.tip:0)+(c.o.usual&&r.s>85?50:0)+(c.dq>0?100:0)+(c.o.om&&OMA.hits(c.o)===3?OMA.TIP:0)+(this.az.t>0&&r.s>=60?AM.TIP:0)+(r.ab===2?ABU.TIP*(r.al?3:1):0));const ik=ICHI.now(s),iu=ik&&r.s>=ICHI.GOOD&&ICHI.fit(ik,c.o)?ICHI.IT[ik].up:0;if(iu)s.ic={...s.ic,n:s.ic.n+1,y:s.ic.y+iu};c.st='pay';c.t=0;c.payT=2.6;if(iu)p+=iu;c.seat.money+=p+tip;c.pay={p,tip};if(!c.seat.money){}this.day.n++;this.day.sat.push(r.s);MA.joy(s,r.s);this.day.per[c.o.t]=(this.day.per[c.o.t]||0)+1;this.rep((r.s-58)/100*(r.s>58?.15*(1.06-s.rep/5):.20)*(c.f.rep||1));s.met[c.who]=(s.met[c.who]||0)+1;let tale=null;if(r.s>=72&&!c.f.x){const n=s.fan[c.who]=(s.fan[c.who]||0)+1,i=STA.indexOf(n);if(i>=0){tale=i;this.rep(.10)}if(r.s>=82&&!s.us[c.who]&&!c.f.fix&&s.day>1){s.us[c.who]={t:c.o.t,f:c.o.f,s:c.o.s,m:{...c.o.m},ex:{...c.o.ex}};if(tale===null)tale=-1}else if(r.s>=88&&!c.f.fix&&s.us[c.who]&&!c.o.usual&&c.o.t!==s.us[c.who].t&&this.R()<.45){s.us={...s.us,[c.who]:{t:c.o.t,f:c.o.f,s:c.o.s,m:{...c.o.m},ex:{...c.o.ex}}};if(tale===null)tale=-2}}const L=[...r.P].filter(p=>p.wt>0);const best=L.filter(p=>p.v>=.9).sort((a,b)=>b.wt-a.wt)[0],worst=L.sort((a,b)=>(a.v-1)*a.wt-(b.v-1)*b.wt)[0];this.e('done',{c,r,tale,line:c.o.om&&c.o.oh?OMA.line(c.o):c.fvn?'この 器、いいねえ':sd&&!c.sdg&&!(tale>=0&&tale!==null)?`${SIDE[sd].n}、まだだったんだけどな`:tale>=0&&tale!==null?STORY[c.who][tale]:r.ab===3?ABU.LINE[3]:r.al?ABU.LIKE[c.who]:r.ab===2&&(r.perfect||!c.tq&&this.R()<.6)?ABU.LINE[2][this.R()*2|0]:c.tq?c.tq:r.perfect?'会心':r.s>=72&&best?best.t:worst.v<.9?worst.t:best?best.t:'ごちそうさま',good:r.s>=72})}
 collect(st){if(!st.money)return 0;const v=st.money;st.money=0;this.s.money+=v;this.day.sales+=v;this.e('coin',{v,st});return v}
 clear(st){if(!st.dish)return false;st.dish=null;this.dirty++;st.mess=AM.ring(this);if(this.s.up.wash)this.dirty=Math.max(0,this.dirty-1);this.e('clear',{st});return true}
 wash1(){if(this.dirty<=0)return false;this.dirty--;this.e('washed');return true}
 // ---- 分担：配膳台を 通して わたす・客席がわで さげる
 toPass(b){if(!this.ready(b)||!this.bowls.includes(b))return 'notyet';const i=this.pass.indexOf(null);if(i<0)return 'full';this.takeOut(b);this.pass[i]=b;if(this.sel===b)this.sel=null;this.e('pass',{b,i});return 0}
 grab(pid,b){if(this.hand[pid])return 'hand';if(!this.takeOut(b))return 'gone';this.hand[pid]={b};if(this.sel===b)this.sel=null;this.e('grab',{b});return 0}
 put(pid){const h=this.hand[pid];if(!h||!h.b)return 'none';const i=this.pass.indexOf(null);if(i<0)return 'full';delete this.hand[pid];this.pass[i]=h.b;this.e('pass',{b:h.b,i});return 0}
 pick(pid,st){const h=this.hand[pid];if(!st.dish||h&&h.b)return 'hand';if(h&&h.d>=5)return 'max';const t=st.dish.b.type;st.dish=null;st.mess=AM.ring(this);(this.hand[pid]??={d:0,ty:[]}).d++;this.hand[pid].ty.push(t);this.e('pick',{st});return 0}
 ret(pid){const h=this.hand[pid];if(!h||!h.d)return 'none';this.dirty+=h.d;if(this.s.up.wash)this.dirty=Math.max(0,this.dirty-h.d);delete this.hand[pid];this.e('ret',{n:h.d});return 0}
 leaveCrew(pid){const h=this.hand[pid];if(h){delete this.hand[pid];if(h.d)this.dirty+=h.d;else if(h.b){const i=this.pass.indexOf(null);if(i>=0)this.pass[i]=h.b;else if(!SIDE[h.b.type])this.dirty++}}delete this.crew[pid]}
 // だれかの 手を 1つ：画面・通信・アルバイト・試験は ぜんぶ ここを 通る
 op(pid,n,a=[]){const f=has(OPS,n)&&OPS[n];if(!f||!sane(this,n,a))return 'bad';this.by=pid;let r;try{r=f(this,pid,...a)}finally{this.by=''}return r}
 // ---- 仕込み・仕入れ
 heat(i){const p=this.s.pots[i];p.heat=(p.heat+1)%4;this.e('heat',{i,h:p.heat})}
 skim(i){const p=this.s.pots[i];const v=p.sc;p.sc=Math.max(0,p.sc-.5);this.e('skim',{i,v});if(v>.25)AM.bump(this);return v}
 water(i,n=4){const p=this.s.pots[i];n=Math.min(n,30-p.w);if(n<=0)return 0;p.q=p.w>0?(this.s.up.dashi?(p.q*p.w+Math.max(58,p.q*.92)*n)/(p.w+n):p.q*p.w/(p.w+n*.8)):0;p.w+=n;this.e('water',{i});return n}
 bone(i){const p=this.s.pots[i];if(this.s.stock.bone<=0)return 'none';this.s.stock.bone--;p.bone=Math.min(1.25,p.bone+.9);this.e('bone',{i});return 0}
 cost(k){return Math.round((k==='noodle'?55:k==='bone'?1800:(SIDE[k]||TOP[k]).c*(k==='chashu'?this.E.chc||1:1))*(this.E.cost||1))}
 buy(k,n){if(!BUYS(this.s).includes(k))return 'lock';const m=this.phase==='break'?1.25:1;const c=Math.round(this.cost(k)*n*m);if(c>this.s.money)return 'poor';this.s.money-=c;this.day.buy+=c;this.s.stock[k]=(this.s.stock[k]||0)+n;this.e('buy',{item:k,n,c});return 0}
 hire(id){const a=ARB.find(a=>a.id===id),s=this.s;if(!a||s.arb.includes(id)||s.money<a.p)return 'poor';s.money-=a.p;this.day.cost+=a.p;s.arb.push(id);this.crew[id]={n:a.n,npc:1,who:a.who,col:a.col};this.e('hire',{id});return 0}
 // 開業の 道具。店を開けるまでは 何度でも 選びなおせる（代金は もどる）
 gear(k,i){const q=GEAR.find(g=>g.k===k),s=this.s,o=q&&q.o[i];if(!o||this.phase!=='prep'||s.day>1||s.kit.ok)return 'no';const was=s.kit[k],back=was==null?0:q.o[was].p;if(was===i)return 0;if(s.money+back<o.p)return 'poor';if(was!=null&&q.o[was].up)delete s.up[q.o[was].up];s.money+=back-o.p;this.day.cost+=o.p-back;s.kit[k]=i;s.up[k]=1;if(o.up)s.up[o.up]=1;if(k==='bw')s.bowls=i?10:8;if(k==='jar')s.menu=i?['shoyu','miso']:['shoyu'];this.e('gear',{g:k,i,all:kitted(s)});return 0}
 upgrade(k){const u=UP[k],s=this.s;if(s.up[k]||s.money<u.p)return false;s.money-=u.p;this.day.cost+=u.p;s.up[k]=1;if(k==='jika'){if(!s.own)s.own=OW.DEF();for(const t of OW.JK)if(OW.of(s,t)&&!s.menu.includes(t))/* 先代の 品も もどる */s.menu.push(t);setOwn(s)}if(MENU[k]&&!s.menu.includes(k))s.menu.push(k);if(k==='bw2')s.bowls+=2;if(k==='tbl'){s.bowls+=3;if(s.deco)for(const d in s.deco){const p=s.deco[d];if(DECO[d]?.k==='f'&&Array.isArray(p)&&p[0]<.5&&p[2]>1.4)s.deco={...s.deco,[d]:0}}}if(k==='oku'){s.bowls+=6;if(s.deco)for(const d in s.deco){const p=s.deco[d];if(Array.isArray(p)&&p[0]<-1.6&&p[2]>1.2&&p[2]<3.6)s.deco={...s.deco,[d]:0}}}if(SIDE[k])s.stock[k]=(s.stock[k]||0)+8;if(u.top)s.tops.push(k);for(const x of u.also||[])s.tops.push(x);if(u.top)s.stock[k]+=8;if(k==='tonkotsu'){s.pots[1]={w:20,q:38,heat:0,sc:.3,bone:1};s.stock.kiku+=8;s.stock.beni+=8}if(k==='seat6'||k==='seat7'||k==='seat8')s.bowls+=2;this.e('up',{up:k});return true}
 // 仕込みの 時間を まとめて 進める（朝・中休み・夜ふけ）
 simmer(sec){for(let i=0;i<2;i++)for(let t=0;t<sec;t+=1)this.potStep(this.s.pots[i],i,1)}
 mkSpots(){const n=Math.max(2,Math.min(8,3+Math.round(this.day.n*.2))-(this.day.wp||0));/* 営業中に ふいた分 へる */this.spots=[];for(let i=0;i<n;i++)this.spots.push({id:'s'+i,x:-2.2+this.R()*4.2,z:1.5+this.R()*((this.nwin()?.6:1.2)+HD),r:.10+this.R()*.10,a:1,k:i%3});for(let i=0;i<Math.min(2,1+n/6|0);i++)this.spots.push({id:'k'+i,x:-1.8+this.R()*3.4,z:-.80-this.R()*.75,r:.12,a:1,k:1,kit:1});if(this.s.up.oku)for(let i=0;i<2;i++)this.spots.push({id:'o'+i,x:-3.4-this.R()*.45,z:i?3.0+this.R()*.9:1.0+this.R()*.9,r:.10+this.R()*.10,a:1,k:i})}
 wipe(sp){sp.a=Math.max(0,sp.a-.5);if(sp.a<=0){this.spots.splice(this.spots.indexOf(sp),1);this.s.clean=Math.min(100,this.s.clean+(this.svc?2:5));if(this.svc){this.day.wp=(this.day.wp||0)+1;AM.bump(this)}this.e('wiped',{left:this.spots.length})}}
 endDay(){const s=this.s,D=this.day;{/* 1日に 使った 数：ふえた時は すぐ、へった時は ゆっくり。使い切った 日は 少し 多めに 見る */const z=s.uz={...s.uz};for(const k in D.uk){const u=D.uk[k]*(s.stock[k]<=0?1.2:1),w=z[k]||0;z[k]=+(u>w?u:w*.7+u*.3).toFixed(1)}}D.ic=ICHI.now(s)?{...s.ic}:null;const rent=2200+(this.nbar()-5)*250+(s.up.win?300:0)+(s.up.tbl?500:0)+(s.up.oku?1500:0)+BAN.rentUp(s),wage=ARB.filter(a=>s.arb.includes(a.id)).reduce((q,a)=>q+a.wage,0)*(this.E.wk||1),gas=600+s.pots.reduce((a,p)=>a+(p.heat?250:0),0);D.dt=this.spots.length;s.ck=D.dt?D.dt>3?-1:0:1;D.rent=rent;D.gas=gas;D.wage=wage;s.money-=rent+gas+wage;s.clean=cl(s.clean-this.spots.length*4-this.dirty*1.5-D.n*.6+4,20,100);D.avg=D.sat.length?D.sat.reduce((a,b)=>a+b,0)/D.sat.length:0;D.profit=D.sales+(D.tips||0)-D.buy-rent-gas-wage;D.bad={};if(!s.up.fridge)for(const k of['negi','moyashi']){const v=Math.floor(s.stock[k]*.5);if(v){s.stock[k]-=v;D.bad[k]=v}}
  s.pots.forEach((p,i)=>{if(p.w>0){const h=p.heat?1:0;p.w=Math.max(0,p.w-h*2.5);if(h)p.q=Math.min(100,p.q+(100-p.q)*.24*Math.min(1,p.bone));else p.q=Math.max(0,p.q-7);p.bone=Math.max(.15,p.bone-.38);p.sc=Math.min(1,p.sc+.35)}});this.dirty=0;this.fire=null;for(const x of this.seats){x.dish=null;x.mess=0;x.money=0}this.bowls.fill(null);this.pass.fill(null);this.pan=null;this.hand={};this.holes.fill(null);s.hist.push({d:s.day,sales:D.sales,profit:D.profit,n:D.n,avg:Math.round(D.avg),pf:D.perfect,mx:D.maxc,lost:D.lost,rep:+s.rep.toFixed(2)});if(s.hist.length>60)s.hist.shift();s.best=Math.max(s.best,D.sales);
  const mr=s.money;D.ban=BAN.close(s,D);s.pfs+=D.perfect;D.goals=[];while(GOAL[s.goal]&&GOAL[s.goal].f(s,D)){s.money+=GOAL[s.goal].r;D.goals.push(s.goal++)}
  let help=0;if(s.money<3000){help=6000-Math.min(3000,s.money);s.money+=help}D.help=help;/* 金庫の 足し算が いつも 合うように：もうけ・一勝負・ごほうび・のこりは 買い物など */D.rew=s.money-mr;D.m1=s.money;D.oth=D.m1-(D.m0??D.m1)-D.profit-(D.bet||0)-D.rew;s.day++;s.seed=(s.seed*31+7)%1e6|0;return D}
}
export const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*Math.min(1,k)};

// 操作の 入口：友だちの 端末から 来た値を ここで 全部 たしかめる（こわれた値で 店を こわさない）
const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,idq=v=>v==null||Number.isFinite(v)||typeof v==='string'&&v.length<40;
const TY={s:(S,v)=>int(v,0,S.seats.length-1),h:(S,v)=>int(v,0,5),p:(S,v)=>int(v,0,1),m:(S,v)=>has(MENU,v),k:(S,v)=>v==='noodle'||v==='bone'||has(TOP,v)||has(SIDE,v),u:(S,v)=>has(UP,v),d:(S,v)=>has(DECO,v),g:(S,v)=>DGU.isDg(v),t:(S,v)=>has(TOP,v),i:(S,v)=>idq(v),n:(S,v)=>Number.isFinite(v),N:(S,v)=>v==null||Number.isFinite(v),x:(S,v)=>typeof v==='string'&&v.length<200,o:(S,v)=>!!v&&typeof v==='object'&&!Array.isArray(v),a:()=>true};
const SIG={take:'i',collect:'s',clear:'s',pick:'s',drop:'h',bowl:'mi',amt:'in',abu:'in',pour:'ipn',rice:'i',beer:'i',gyup:'i',foam:'in',lift:'hni',top:'tiN',serve:'ii',pass:'i',grab:'i',trash:'i',dump:'h',wipe:'i',yobu:'',ocha:'i',fuku:'s',kiza:'',nuku:'',momi:'',heat:'p',skim:'p',water:'p',bone:'p',buy:'kn',up:'u',dogu:'g',hire:'x',spray:'n',toss:'i',gear:'xN',own:'o',ownup:'',dbuy:'d',deco:'da',tm:'n',art:'xa',ban:'x',ichi:'x',rule:'xn',yoya:'n',machi:'x',utu:'mn',hanabi:'n',sip:'x',bet:'n'};
const sane=(S,n,a)=>Array.isArray(a)&&[...(SIG[n]||'')].every((t,i)=>TY[t](S,a[i]));
const ok=v=>v?0:'gone';const B=(S,id)=>S.findB(id),C=(S,id)=>S.cust(id);
export const OPS={
 fuku:(S,p,i)=>AM.fuku(S,S.seats[i]),kiza:S=>AM.kiza(S),nuku:S=>AM.nuku(S),momi:S=>AM.momi(S),
 hanabi:(S,p,k)=>{if(S.svc)return 'no';const v=MA.fund(S.s,k,S.s.day+(S.phase==='close'?1:0));if(v)return v;S.day.cost+=MA.HB[k].p;S.env();S.e('hanabi',{q:k,d:S.s.hb.d-S.s.day});return 0},
 machi:(S,p,k)=>{if(S.svc)return 'no';const v=MA.open(S.s,k);if(v)return v;S.day.cost+=MA.ST[k].p;S.env();S.e('machi',{q:k,all:MA.done(S.s)?1:0});return 0},
 yoya:(S,p,v)=>{if(S.svc||S.phase!=='prep')return 'no';const r=YK.answer(S.s,v);if(!r)S.e('yk',{w:v?'ok':'no'});return r},
 // 店の きまり：部屋主だけ・営業の 合間だけ
 rule:(S,p,k,v)=>{if(p!=='me'||S.svc||!RLE.ok(k,v))return 'no';RLE.set(S.s,k,v);S.env();return 0},
 ichi:(S,p,k)=>{if(S.svc||S.phase!=='prep')return 'no';const v=ICHI.buy(S.s,k);if(typeof v==='string')return v;S.day.buy+=v;S.env();S.e('ichi',{q:k,v});return 0},
 take:(S,p,c)=>{const q=C(S,c);return q?ok(S.take(q)):'gone'},
 collect:(S,p,i)=>ok(S.collect(S.seats[i])),clear:(S,p,i)=>ok(S.clear(S.seats[i])),pick:(S,p,i)=>S.pick(p,S.seats[i]),ret:(S,p)=>S.ret(p),
 drop:(S,p,i)=>S.drop(i),bowl:(S,p,t,id)=>{if(!S.s.menu.includes(t))return 'no';const e=S.findB(id)||S.newBowl(t,id);if(e&&e.id)e.w=p;return e},
 abu:(S,p,b,v)=>ABU.burn(S,B(S,b),v),
 amt:(S,p,b,v)=>{const q=B(S,b);if(!q)return 'gone';if(q.soup>0)return 'late';q.amt=cl(+v||0,0,1.15);return 0},
 // スープは「ここまで 入れた」で 送る（同じ物が 2回 とどいても ふえない）
 pour:(S,p,b,pot,to)=>{const q=B(S,b);if(!q)return 'gone';const a=Math.min(1.3,+to||0)-q.soup;q.w=p;if(a>0){S.pourSoup(q,pot,a);q.pw=p;q.pt=S.t}return 0},
 rice:(S,p,id)=>{const e=S.findB(id)||S.rice(id);if(e&&e.id)e.w=p;return e},beer:(S,p,id)=>{const e=S.findB(id)||S.beer(p,id);if(e&&e.id)e.w=p;return e},gyup:(S,p,id)=>{const e=S.findB(id)||S.gyUp(p,id);if(e&&e.id)e.w=p;return e},gyon:S=>S.gyOn(),
 foam:(S,p,b,v)=>{const q=B(S,b);if(!q||q.type!=='beer')return 'gone';q.soup=cl(+v||0,0,1.25-q.amt);return 0},
 lift:(S,p,i,sh,b)=>{const r=S.lift(i,cl(+sh||0),b?B(S,b):null);if(r&&r.b)AM.iki(S,p,r.b);return r},
 top:(S,p,k,b,n)=>{const q=B(S,b);if(!q)return 'gone';q.w=p;if(n&&(q.tops[k]||0)>=n)return q;return S.top(k,q)},
 serve:(S,p,b,c)=>{const q=B(S,b),w=C(S,c);if(!q||!w)return 'gone';return S.serve(q,w)},
 pass:(S,p,b)=>{const q=B(S,b);if(q)q.w=p;return q?S.toPass(q):'gone'},grab:(S,p,b)=>{const q=B(S,b);if(q)q.w=p;return q?S.grab(p,q):'gone'},put:(S,p)=>S.put(p),
 /* ゆですぎた 麺を すてる（すてられないと 釜が ふさがる） */dump:(S,p,i)=>{if(!S.holes[i])return 'gone';S.holes[i]=null;S.e('dump',{i});return 0},
 trash:(S,p,b)=>{const q=B(S,b);if(!q)return 'gone';S.trash(q);return 0},wash:S=>ok(S.wash1()),wipe:(S,p,id)=>{const q=S.spots.find(x=>x.id===id);if(!q)return 'gone';S.wipe(q);return 0},
 heat:(S,p,i)=>{S.heat(i);return 0},skim:(S,p,i)=>{S.skim(i);return 0},water:(S,p,i)=>{S.water(i);return 0},bone:(S,p,i)=>S.bone(i),simmer:(S,p)=>{S.sm=(S.sm??3);if(S.sm<1||S.svc)return 'no';S.sm--;S.simmer(60);return 0},
 buy:(S,p,k,n)=>S.svc?'no':S.buy(k,Math.min(60,Math.max(1,n|0))),up:(S,p,k)=>ok(S.upgrade(k)),hire:(S,p,id)=>S.hire(id),
 spray:(S,p,a)=>spray(S,+a||0),toss:(S,p,id)=>toss(S,id),gear:(S,p,k,i)=>S.gear(k,i?1:0),open:S=>{if(S.svc||S.phase==='close')return 'no';if(!kitted(S.s))return 'gear';if(S.s.stock.noodle<=0&&S.s.money>=Math.ceil(S.cost('noodle')*10*(S.phase==='break'?1.25:1)))return 'nomen';S.s.kit.ok=1;if(BAN.due(S.s)&&S.phase==='prep'){BAN.pick(S.s,'');S.env()}S.open(S.phase==='break'?'night':S.s.day===1?'night':'lunch');return 0},
 own:(S,p,o)=>{const s=S.s;if(S.svc||!s.up.jika)return 'no';const sl=o.k??'jika',q=OW.isJ(sl)?OW.of(s,sl):null;if(!q||!s.menu.includes(sl))return 'no';if(OW.JK.some(t=>t!==sl&&OW.of(s,t)?.n===o.n))return 'same';if(!Array.isArray(o.b)||o.b.length!==3||new Set(o.b).size!==3||!o.b.every(k=>has(OW.ING,k))||!has(OW.TARE_,o.t)||!has(OW.OIL,o.o)||!Array.isArray(o.tp)||!o.tp.length||o.tp.length>5||!o.tp.every(k=>s.tops.includes(k))||!OW.PRICE.includes(o.p)||!OW.NAMES[o.n]||!(o.bw>=0&&o.bw<4))return 'no';const nw=[...o.b].sort().join()+o.t+o.o!==[...q.b].sort().join()+q.t+q.o;if(o.bw!==q.bw&&s.uw){s.uw={...s.uw,set:{...s.uw.set}};delete s.uw.set[sl]}Object.assign(q,{b:[...o.b],t:o.t,o:o.o,tp:[...o.tp],p:o.p,n:o.n,bw:o.bw,ok:1});if(nw)q.fame=q.fame*.7+.35*.3;setOwn(s);S.e('own');return 0},
 yobu:S=>YB.yobu(S),ocha:(S,p,c)=>YB.ocha(S,C(S,c)),
 dogu:(S,p,k)=>{if(S.svc)return 'no';const r=DGU.tap(S.s,k);if(typeof r==='string')return r;S.day.cost+=r;return 0},
 dbuy:(S,p,k)=>{const s=S.s,c=DECO[k];if(!c||s.deco?.[k]!==undefined)return 'no';if(s.money<c.p)return 'poor';s.money-=c.p;S.day.cost+=c.p;s.deco={...s.deco,[k]:0};S.e('deco',{dk:k});return 0},
 deco:(S,p,k,q)=>{const s=S.s;if(S.svc||!DECO[k]||s.deco?.[k]===undefined)return 'no';if(q&&!(Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&Math.abs(q[0])<3&&q[1]>-.1&&q[1]<2.7&&q[2]>-3.8&&q[2]<5.5))return 'no';s.deco={...s.deco,[k]:q?q.map(v=>Math.round(v*1000)/1000):0};S.e('deco',{dk:k,put:q?1:0});return 0},
 tm:(S,p,v)=>{if(!hasTerm(S.s)||!TMN[v])return 'no';S.s.tm=v;return 0},
 auto:S=>{const s=S.s,k=TMK[s.tm??2];if(!hasTerm(s)||!k||S.phase!=='prep'||S.svc||s.tmd===s.day)return 'no';s.tmd=s.day;let c=0,n=0,sh=0;for(const q of BUYS(s)){const w=Math.ceil(TGT(s,q)*(q==='bone'?1:k))-(s.stock[q]||=0);if(w>0){const m=s.money,h=Math.min(w,Math.floor(m/Math.max(1,S.cost(q))));if(h<w)sh=1;if(h>0&&S.buy(q,h)!=='poor'){c+=m-s.money;n++}}}S.e('auto',{c,n,sh});return 0},
 drfill:S=>{const s=S.s;if(!Array.isArray(s.deco?.drf)||(s.dr||0)>=DRN)return 'full';if(s.money<DRC)return 'poor';s.money-=DRC;S.day.buy+=DRC;s.dr=(s.dr||0)+1;S.e('drfill',{n:s.dr});return 0},
 art:(S,p,k,a)=>{const s=S.s;if(!['noren','poster0','poster1'].includes(k)||a!==null&&!(a&&a.g>=0&&a.g<8&&Array.isArray(a.L)&&a.L.length<=160&&a.L.every(q=>typeof q==='string'&&/^[ls][0-7][0-3][0-9a-z]*$/.test(q))&&a.L.join('').length<=16000))return 'no';s.art={...s.art};if(a)s.art[k]={g:a.g|0,L:[...a.L]};else delete s.art[k];S.e('art');return 0},
 ban:(S,p,k)=>{if(S.phase!=='prep'||S.svc||!BAN.due(S.s))return 'no';if(!BAN.pick(S.s,k))return 'no';S.env();S.e('ban',{q:k});return 0},
 utu:(S,p,t,n)=>{const s=S.s;if(S.svc||!UTU[n]||!s.menu.includes(t))return 'no';const u=s.uw||{own:[],set:{}},o=[...u.own];if(!utuHas(s,n)){if(s.money<UTU[n][1])return 'poor';s.money-=UTU[n][1];S.day.cost+=UTU[n][1];o.push(n)}s.uw={own:o,set:{...u.set,[t]:n}};S.e('utu',{t,n});return 0},
 // つぎの 品を ひらく
 ownup:S=>{const s=S.s,i=s.up.jika?OW.count(s):0,N=OW.NEXT[i],t=OW.JK[i];if(S.svc||!i||!N)return 'no';if((OW.of(s,OW.JK[i-1]).sold||0)<N.need)return 'yet';if(s.money<N.p)return 'poor';s.money-=N.p;S.day.cost+=N.p;s['own'+(i+1)]=OW.first(s,i);s.menu.push(t);setOwn(s);S.e('own');return 0},
 sip:(S,p,k)=>{const s=S.s,q=s.own;if(S.svc||!s.up.jika||typeof k!=='string'||k.length>60)return 'no';if(q.kn?.includes(k))return 0;if(s.money<300)return 'poor';s.money-=300;S.day.cost+=300;q.kn=[...(q.kn||[]),k].slice(-60);return 0},
 bet:(S,p,m)=>p==='me'?bet(S,m):'no',roll:(S,p)=>p==='me'?roll(S):'no',stand:(S,p)=>p==='me'?stand(S):'no',
 end:S=>{if(S.phase!=='close'||S.done)return 'no';if(S.tb&&S.tb.cur){while(!S.tb.cur.end&&(!S.tb.cur.b.length||S.tb.cur.B.k==='nasi'))roll(S);stand(S)}S.done=1;const D=S.endDay();S.e('ledger',{D});return 0},next:S=>{if(!S.done)return 'no';S.e('next');return 0}};
