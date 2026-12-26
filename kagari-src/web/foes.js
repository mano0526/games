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
};
// 出会い：序盤 e・以後 h・強敵 k・主 b
export const ENC=[
 {e:[['susu','susu','susu'],['rou'],['jou','susu'],['cho','koke'],['hebi']],
  h:[['rou','cho'],['jou','jou'],['koke','koke','cho'],['susu','susu','susu','susu'],['hebi','koke'],['cho','cho','susu'],['rou','jou']],
  k:[['kan'],['gar'],['shoku','shoku','shoku']],b:[['gousa']]},
];
