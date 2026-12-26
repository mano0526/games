// 敵の表。mv の1つ＝{i:予告の種類, a:[ダメージ,回数], b:防御, s:[[状態,数]…]＝人へ, m:[[状態,数]…]＝自分へ, all:仲間へも, add:[カード,枚数,場所], sum:[敵…], h:回復}
// go: 'loop:a,b,c'（順番）か 'w:a50,b30,c20'（くじ。同じ手は2回まで）。first は 1手目
export const E={
 susu:{n:'煤ねずみ',hp:[12,16],mv:{a:{a:[5,1]},b:{a:[3,1],m:[['str',1]]},c:{b:5}},go:'w:a55,b30,c15',sz:.5},
 rou:{n:'蝋の囚人',hp:[43,49],mv:{a:{a:[12,1]},b:{a:[7,1],b:8},c:{s:[['weak',2]],add:['rou',1,'c']}},go:'loop:a,b,c,a',sz:1},
 jou:{n:'錠前虫',hp:[37,42],st:[['curl',9]],mv:{a:{a:[9,1]},b:{b:9,m:[['str',2]]},c:{a:[4,2]}},go:'w:a40,b25,c35',sz:.72},
 cho:{n:'目玉提灯',hp:[30,35],mv:{a:{a:[8,1]},b:{add:['yakedo',1,'c'],a:[4,1]},c:{s:[['vuln',2]]}},first:'c',go:'w:a45,b40,c15',sz:.62,fly:1},
 hebi:{n:'鎖蛇',hp:[48,54],mv:{o:{m:[['rit',3]]},a:{a:[7,1]},b:{a:[3,1],s:[['bind',1]]}},first:'o',go:'w:a65,b35',sz:.95},
 koke:{n:'苔むし石',hp:[27,31],mv:{a:{a:[7,1]},b:{b:8,all:1},c:{a:[4,1],s:[['frail',1]]}},go:'w:a40,b30,c30',sz:.6},
 kan:{n:'首なし看守',hp:[80,86],k:1,mv:{o:{m:[['angry',2]]},a:{a:[14,1]},b:{a:[6,2]},c:{a:[8,1],s:[['vuln',2]]}},first:'o',go:'loop:a,c,b',sz:1.25},
 gar:{n:'翼の石像',hp:[104,110],k:1,st:[['intan',2],['plate',7]],mv:{z:{zz:1},a:{a:[18,1]},b:{s:[['str',-1],['dex',-1]]}},wake:'a',go:'loop:a,a,b',sz:1.3},
 shoku:{n:'泣き燭台',hp:[36,40],k:1,st:[['art',1]],mv:{a:{a:[8,1]},b:{add:['yakedo',2,'c']}},go:'loop:a,b',sz:.8},
 gousa:{n:'千錠の獄卒 ゴウサ',hp:[220,220],k:2,mv:{c:{m:[['charge',1]],b:9,tx:'力をためている'},g:{a:[27,1]},v:{s:[['weak',2],['vuln',2]]},w:{a:[5,4]},d:{b:20,m:[['thorn',3]],tx:'錠をおろす'},t:{a:[10,2]}},first:'c',go:'loop:g,v,w',form:{need:35,plus:10,mv:'loop:d,t,t',sz:1},sz:1.75},
 // ---- 二ノ層「沈んだ書庫」 ----
 shimi:{n:'紙魚',hp:[24,29],mv:{a:{a:[7,1]},b:{a:[5,1],m:[['str',2]]},c:{a:[3,2],s:[['frail',1]]}},go:'w:a45,b30,c25',sz:.6},
 sumi:{n:'墨坊主',hp:[64,70],mv:{a:{a:[14,1]},b:{a:[7,1],add:['susu',2,'c']},c:{b:12,s:[['weak',2]]}},go:'loop:b,a,c,a',sz:1},
 hon:{n:'飛び本',hp:[42,48],mv:{a:{a:[4,3]},b:{a:[11,1],s:[['frail',2]]},c:{b:8,all:1,m:[['str',1]]}},go:'w:a45,b30,c25',sz:.9,fly:1},
 shisho:{n:'溺れ司書',hp:[60,66],mv:{o:{all:1,m:[['str',2]],tx:'仲間を ふるい立たせる'},a:{a:[11,1]},h:{h:14,all:1,b:6,tx:'傷ついた仲間を いやす'},b:{a:[8,1],s:[['poi',3]]}},first:'o',go:'w:a40,b35,h25',sz:1.05},
 tako:{n:'壺蛸',hp:[66,72],st:[['plate',4]],mv:{a:{a:[3,4]},b:{a:[9,1],s:[['bind',2]]},c:{a:[17,1]}},go:'loop:b,a,c',sz:1},
 fude:{n:'筆振り',hp:[56,62],mv:{a:{a:[8,2]},b:{b:10,s:[['vuln',2]]},c:{a:[14,1]}},first:'b',go:'w:a40,b20,c40',sz:1},
 maki:{n:'巻物蛇',hp:[148,156],k:1,mv:{o:{s:[['bind',2],['weak',2]],add:['susu',2,'c']},a:{a:[23,1]},b:{a:[6,3]},c:{b:14,m:[['str',3]]}},first:'o',go:'loop:a,b,c,o,a',sz:1.3},
 suzuri:{n:'硯の巨人',hp:[176,186],k:1,st:[['plate',10]],mv:{c:{m:[['charge',1]],b:10,tx:'力をためている'},a:{a:[34,1]},b:{a:[8,2],add:['susu',1,'h']},d:{s:[['vuln',2],['frail',2]]}},go:'loop:d,b,c,a',sz:1.35},
 kagami:{n:'映し身の鏡',hp:[112,120],k:1,st:[['thorn',3]],mv:{a:{a:[7,3]},b:{s:[['str',-1],['dex',-1]],m:[['str',2]],tx:'力を 映しとる'},c:{a:[18,1],b:12}},first:'b',go:'loop:a,c,a,b',sz:1.25},
 nagare:{n:'沈みの書守 ナガレ',hp:[290,290],k:2,mv:{w:{b:12,add:['susu',2,'c'],s:[['weak',2]],tx:'禁書を ひらく'},t:{a:[8,3]},p:{a:[14,1],s:[['frail',2],['bind',1]]},x:{b:20,m:[['str',2]],tx:'水かさが 増していく'},r:{a:[5,5]},q:{a:[25,1]},s:{a:[10,1],add:['susu',2,'p'],s:[['vuln',2]]}},first:'w',go:'loop:t,p,w',rage:{at:.5,mv:'x',go:'loop:r,s,q'},sz:1.8},
 // ---- 三ノ層「月の鐘楼」 ----
 fuku:{n:'からくり梟',hp:[70,76],mv:{a:{a:[6,3]},b:{s:[['bind',2]],b:10,tx:'時を 巻きもどす'},c:{a:[20,1]}},go:'loop:a,b,c',sz:.95,fly:1},
 kane:{n:'鐘坊主',hp:[96,104],st:[['plate',8]],mv:{o:{all:1,m:[['str',3]],tx:'鐘を 鳴らし 仲間を ふるい立たせる'},a:{a:[13,1],s:[['weak',1]]},b:{a:[24,1]}},first:'o',go:'loop:a,b,a,o',sz:1.05},
 ga:{n:'星喰い蛾',hp:[58,64],mv:{a:{a:[5,2],s:[['poi',3]]},b:{s:[['vuln',2],['frail',2]]},c:{a:[15,1],drain:1}},go:'w:a40,b20,c40',sz:1.05,fly:1},
 kage:{n:'影法師',hp:[84,92],mv:{a:{a:[17,1],s:[['frail',1]]},b:{m:[['ghost',1]],tx:'影に とけこむ',once:1},c:{a:[10,2]}},go:'loop:a,c,b,a',sz:1.05},
 usagi:{n:'月兎',hp:[62,68],mv:{a:{a:[8,1],grow:4},b:{a:[13,1],b:8},c:{m:[['str',3]]}},go:'loop:b,c,b,a',sz:.9},
 haguma:{n:'歯車蜘蛛',hp:[50,56],st:[['art',1]],mv:{a:{a:[4,4]},b:{a:[12,1],add:['kizu',1,'c']},c:{b:14,all:1}},go:'w:a45,b35,c20',sz:.85},
 tengu:{n:'鴉天狗',hp:[190,202],k:1,mv:{o:{m:[['art',2],['str',2]]},a:{a:[6,4]},b:{a:[24,1]},c:{s:[['bind',2],['vuln',2],['weak',2]],tx:'羽うちわの 大風'}},first:'o',go:'loop:a,c,b',sz:1.35},
 shiro:{n:'白狐の面',hp:[112,118],k:1,mv:{a:{a:[14,1],s:[['weak',1]]},b:{h:18,b:10,tx:'傷ついた仲間を いやす'},c:{a:[7,3]}},go:'loop:a,b,c',sz:1.05,pair:1},
 kuro:{n:'黒狐の面',hp:[112,118],k:1,mv:{a:{a:[20,1]},b:{all:1,m:[['str',2]]},c:{a:[8,2],s:[['vuln',1]]}},go:'loop:b,c,a',sz:1.05,pair:1},
 kihei:{n:'月面の騎士',hp:[215,227],k:1,st:[['art',2]],mv:{b:{b:22,m:[['thorn',4]]},a:{a:[30,1]},c:{a:[11,3]},d:{add:['kizu',2,'p'],s:[['frail',2]],b:12}},go:'loop:d,a,b,c',sz:1.35},
 oboro:{n:'月喰い オボロ',hp:[390,390],k:2,mv:{o:{s:[['vuln',2],['weak',2],['frail',2]],add:['yakedo',2,'c'],tx:'月のない夜を よぶ'},a:{a:[28,1]},b:{a:[6,4]},c:{b:24,m:[['str',2]]},x:{m:[['str',4],['art',2]],b:40,tx:'月を 喰らった'},p:{a:[9,4]},q:{m:[['charge',1]],b:20,tx:'大きく 息を 吸いこんだ'},r:{a:[42,1]}},first:'o',go:'loop:a,b,c,b',rage:{at:.5,mv:'x',go:'loop:p,q,r,o'},sz:2},
};
// 出会い：序盤 e・以後 h・強敵 k・主 b
export const ENC=[
 {e:[['susu','susu','susu'],['rou'],['jou','susu'],['cho','koke'],['hebi']],
  h:[['rou','cho'],['jou','jou'],['koke','koke','cho'],['susu','susu','susu','susu'],['hebi','koke'],['cho','cho','susu'],['rou','jou']],
  k:[['kan'],['gar'],['shoku','shoku','shoku']],b:[['gousa']]},
 {e:[['shimi','shimi','shimi'],['sumi'],['hon','hon'],['fude','shimi'],['tako']],
  h:[['shisho','sumi'],['fude','hon'],['tako','shimi','shimi'],['shisho','hon'],['fude','fude'],['shimi','shimi','shimi','shimi'],['tako','fude'],['sumi','hon']],
  k:[['maki'],['suzuri'],['kagami']],b:[['nagare']]},
 {e:[['fuku'],['haguma','haguma'],['kage'],['usagi','usagi'],['ga','haguma']],
  h:[['kane','fuku'],['kage','ga'],['usagi','usagi','haguma'],['kane','haguma'],['fuku','ga'],['kage','usagi'],['kane','ga'],['haguma','haguma','haguma']],
  k:[['tengu'],['shiro','kuro'],['kihei']],b:[['oboro']]},
];
