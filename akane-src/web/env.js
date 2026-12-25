// 場所ごとの 空・雲・光・色
export const ENV={
 bay:{geo:'hako',kind:[1,1,0,0],snow:[1e9,1,0,.15],sky:{az:262,el:5.5,mie:1.5,ms:1.15,cloud:[1500,2700,.44,.045],erode:.42,cirrus:.62,fog:[3.2e-5,1100,0],gnd:[.05,.06,.07],amb:1.1},grade:{exp:.50,sat:1.06,con:1.20,tint:[1.05,.965,1.0]}},
 peaks:{geo:'teton',kind:[1,1,.4,0],snow:[1120,260,1,.25],envY:2600,sky:{az:118,el:24,mie:.7,ms:1,cloud:[560,1080,.80,.05],erode:.34,cirrus:.28,fog:[1.7e-5,1500,0],gnd:[.45,.47,.50],amb:1},grade:{exp:.34,sat:1.12,con:1.26}},
 basin:{geo:'desert',kind:[0,1,0,1],snow:[1e9,1,0,.6],sky:{az:215,el:47,mie:2.2,ms:1,cloud:[3600,4700,.17,.035],erode:.34,cirrus:.45,fog:[2.0e-5,900,0],gnd:[.42,.33,.25],amb:1},dust:[.62,.55,.46],grade:{exp:.25,sat:1.10,con:1.28}},
 canyon:{geo:'canyon',kind:[.5,1,0,1],snow:[1e9,1,0,1],sky:{az:250,el:33,mie:1.4,ms:1,cloud:[2900,4300,.36,.045],erode:.34,cirrus:.3,fog:[2.2e-5,1000,0],gnd:[.26,.17,.12],amb:1},dust:[.42,.24,.15],grade:{exp:.31,sat:1.12,con:1.28}},
 // 夜明け前の 雲の海の上
 sora:{geo:'hako',kind:[1,1,0,0],snow:[1e9,1,0,.15],envY:2600,sky:{az:78,el:7.5,mie:1.1,ms:1.1,cloud:[1050,1950,.80,.05],erode:.36,cirrus:.75,fog:[2.0e-5,1300,0],gnd:[.30,.30,.36],amb:1.1},grade:{exp:.46,sat:1.02,con:1.10,tint:[1.05,.97,1.0]}}};
