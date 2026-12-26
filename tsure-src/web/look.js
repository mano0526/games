// 高さごとの 空・太陽・霧・色あい。y＝その 見た目が いちばん 強く 出る 高さ。となり同士は なめらかに まざる
// az 太陽の 向き（度、0＝+z、90＝+x）、el 高さ、sun 色と強さ、amb 空の 明るさ、fog [こさ/m, 低い霧], gr 色あい [白の のばし, 黒の けずり, 濃さ], tint 影の 色・光の 色
export const LOOK=[
 {y:10,sky:'a',az:62,el:15,sun:[7.2,5.3,3.6],amb:1.0,fog:[.0026,.05],ex:.66,sat:1.10,sh:[-.010,.002,.016],hi:[1.04,1.0,.94],cl:-34,moss:.85,snow:0,st:0},
 {y:72,sky:'b',az:120,el:44,sun:[7.6,7.0,6.0],amb:1.0,fog:[.0020,.03],ex:.92,sat:1.04,sh:[-.006,.0,.012],hi:[1.02,1.0,.97],cl:-34,moss:1,snow:0,st:0},
 {y:120,sky:'c',az:205,el:30,sun:[6.6,6.5,6.6],amb:1.05,fog:[.0052,.08],ex:.90,sat:.94,sh:[-.012,.004,.022],hi:[.97,1.0,1.04],cl:-34,moss:0,snow:1,st:0},
 {y:168,sky:'d',az:285,el:9,sun:[9.2,4.3,1.7],amb:1.0,fog:[.0024,.04],ex:1.02,sat:1.14,sh:[.006,-.004,.022],hi:[1.07,.99,.90],cl:112,moss:.8,snow:.0,st:0},
 {y:212,sky:'e',az:300,el:20,sun:[1.0,.95,1.5],amb:.62,fog:[.0022,.03],ex:1.15,sat:1.10,sh:[-.004,-.004,.026],hi:[1.03,.98,1.0],cl:112,moss:.1,snow:0,st:.55},
 {y:238,sky:'f',az:330,el:34,sun:[1.15,1.35,1.9],amb:.42,fog:[.0018,.03],ex:1.25,sat:1.06,sh:[-.008,-.002,.026],hi:[1.0,1.0,1.02],cl:112,moss:0,snow:0,st:1}];
const D=Math.PI/180,mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
export const sunDir=l=>[Math.sin(l.az*D)*Math.cos(l.el*D),Math.sin(l.el*D),Math.cos(l.az*D)*Math.cos(l.el*D)];
export function lookAt(y){let i=0;while(i<LOOK.length-1&&y>LOOK[i+1].y)i++;const a=LOOK[i],b=LOOK[Math.min(i+1,LOOK.length-1)];let t=a===b?0:Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y)));/* 切りかわりは 境目の まわりに あつめる */t=Math.max(0,Math.min(1,(t-.22)/.56));t=t*t*(3-2*t);const o={a:a.sky,b:b.sky,t};for(const k of['el','sun','amb','fog','ex','sat','sh','hi','cl','moss','snow','st'])o[k]=mix(a[k],b[k],t);o.az=mix(a.az,b.az,t);if(a.cl!==b.cl)o.cl=t<.5?a.cl:b.cl;o.dir=sunDir(o);o.azA=a.az;o.azB=b.az;return o}
