// 2つ目：古い 塔の 廃墟と、回る 足場（昼）。高さ 45〜93m
import {qy} from './level.js';
const D=Math.PI/180;
export function z2(M){const R=M.R,P=(t,r,y)=>M.at(t,r,y);M.zone.push({n:'めぐりの廃墟',y0:45,y1:93});
 // ---- 塔の 壁：外の面が 半径 10。1段 5.2m、8枚で ひとまわり
 let k=0;const win=new Set(['4:0','4:5','5:0','1:3','7:2','8:6','2:6']);for(let j=0;j<9;j++)for(let i=0;i<8;i++){const y=47.3+j*5.2,m=j===8?(i%3?'twC':'twA'):win.has(j+':'+i)?'twB':(j*5+i*3)%11===4?'twC':'twA';M.put(m,P(i*45+(j%2)*22.5,10,y+2.6),i*45+(j%2)*22.5)}
 M.core.push({y0:44,y1:67.5,r0:9.3,r1:9.1},{y0:67,y1:79,r0:5.9,r1:5.9},{y0:78.5,y1:95,r0:9.1,r1:8.6});
 for(let i=0;i<9;i++)M.put(['cfB','cfC','cfA'][i%3],P(i*40+9,10.6,43.4+R()*1.4),i*40,{s:.95+R()*.2,core:1});
 // 足場：腕木で 壁から ささえる
 const arm=(th,r,y,w)=>{for(const x of w){const a=th*D;M.put('armA',[Math.sin(a)*(r+.35)+Math.cos(a)*x,y-.62,Math.cos(a)*(r+.35)-Math.sin(a)*x],th,{nc:1})}};
 const S={flA:[-.8,.8],flB:[-1.6,0,1.6],flC:[0],flD:[-2.8,-1,1,2.8]};
 const fl=(m,th,y,o={})=>{const r=o.r||12.8;if(!o.na)arm(th,r+(m==='flD'?1.6:m==='flB'?.35:.1),y,S[m]);if(o.nr)return M.put(m,P(th,r,y),th,o);return M.pf(m,th,r,y,0,o)};
 const shelf=(th,y,o={})=>{const r=o.r||13;fl('flB',th,y,{r,nr:1,...o});M.node(P(th-4,r,y));M.node(P(th+5,r,y));M.sh(th,r,y,o)};
 const st=(th,y,o={})=>{const r=o.r||12.8;M.put('stA',P(th,r,y),th-90);arm(th,r,y-1.3,[0]);if(!o.nr){M.node(P(th-4,r,y-1.35));M.node(P(th+4.2,r,y))}};
 // 受けとめる 床と、もどる あみ（床は 5m 下）。L＝その途中
 const catchL=(ths,y,slab,rs,ys,to,ex=[])=>{for(const t of ths)fl('flD',t,y,{r:13.7,nr:1,tint:.9});const n=rs+1.03;if(Math.abs(ths[0]-slab)>9)M.put('flB',P(slab+1,n+.55,y),slab+1);M.put('ntB',P(slab,n+.06,ys+.03),slab);const c=[...ths.map(t=>P(t,14.6,y)).reverse(),...ex,P(slab,n+1.1,y),{p:P(slab,n+.62,y+.1),k:'climb'},P(slab,rs,ys)];M.back(to,c)};
 // ---- 入口：石の門
 M.put('flB',P(521,13.9,44.75),521);M.put('flD',P(534,14.0,44.7),534);M.node(P(521,14.2,44.75));M.node(P(531,14.0,44.7));M.put('arA',P(532,14.1,48.35),532+90);M.put('clB',P(543,15.6,44.7),40);M.put('clA',P(523,15.4,44.75),10);arm(534,15.2,44.7,[-2.5,0,2.5]);arm(521,14.2,44.75,[-1.4,1.2]);M.node(P(541,13.6,44.7));
 fl('flA',553,45.7);fl('flC',566,46.7);fl('flA',579,47.6);const n1=M.last;
 // ---- 大きな 車輪（回る 円い 床）
 const wheel=(th,r,y,T,ph=0)=>{M.mv({k:'rot',piece:[{m:'whA'}],p:P(th,r,y),q:qy(th),T,ph},{});M.put('hub',P(th,r,y-1.55),0,{nc:1});for(const x of[-.28,.28]){const a=th*D;M.put('armA',[Math.sin(a)*(r+.6)+Math.cos(a)*x,y-3.3,Math.cos(a)*(r+.6)-Math.sin(a)*x],th,{nc:1,s:1.25})}};
 wheel(604,14.6,48.1,15);catchL([603,630],42.9+.0,579,12.8,47.6,n1);
 fl('flA',629,48.8);st(642.5,50.3);
 // ---- 棚1：2人の 踏み板で 橋が 上がる
 shelf(661,50.3,{});{const a=P(654,13.4,50.36),b=P(668,12.6,50.36);M.plate.push({p:a,r:.75},{p:b,r:.75});const i=M.plate.length-2;M.node(P(663,13,50.3),{pl:[i,i+1]});const e=P(688,12.9,50.35);M.mv({k:'gate',piece:[{m:'bmB',s:[1.06,1,1.1]}],p:[e[0],e[1]-3.6,e[2]],q:qy(688),to:[0,3.6,0],T:1.1,T2:2.4,by:[i,i+1],need:2,lock:9,tag:'bridge'},{})}
 {const n=M.last-1;catchL([690],45.4,672.5,13.05,50.3,n)}
 fl('flA',713,50.8);const n2=M.last;
 // ---- 回る 梁：先が 来たら とびのり、まん中を 通って、むこうへ
 const beam=(th,r,y,T,o={})=>{M.mv({k:'rot',piece:[{m:'bmA'},...(o.x?[{m:'bmA',oq:qy(90),o:[0,-.005,0]}]:[])],p:P(th,r,y),q:qy(th),T,ph:o.ph||0,arm:o.x?2:1},{});M.put('hub',P(th,r,y-.17),0,{nc:1});for(const x of[-.25,.25]){const a=th*D;M.put('armA',[Math.sin(a)*(r+.5)+Math.cos(a)*x,y-2.1,Math.cos(a)*(r+.5)-Math.sin(a)*x],th,{nc:1,s:1.2})}};
 beam(742,14.4,51.3,13);catchL([741,768],45.9,713,12.8,50.8,n2);
 fl('flA',771,52.1);fl('flC',784,53.0);fl('flA',797,53.9);const n3=M.last;
 // ---- シーソー
 {const th=820,a=th*D;M.mv({k:'see',piece:[{m:'bmB'}],p:P(th,12.9,54.3),q:qy(th),d:[Math.cos(a),-Math.sin(a)],mx:.34,sp:7},{});M.put('fcA',P(th,12.9,54.14),th,{});M.put('clB',P(th,12.9,50.75),0,{});arm(th,13.2,50.9,[-.3,.3])}
 catchL([819],49.0,797,12.8,53.9,n3);
 fl('flA',844,55.3);
 shelf(862,56.0,{});const n4=M.last;
 // ---- ゆれる 台
 const swing=(th,r,y,T,ph,amp=.40)=>{const a=th*D;M.mv({k:'osc',piece:[{m:'swA'}],p:P(th,r,y+4.2),q:qy(th),ax:[Math.sin(a),0,Math.cos(a)],amp,T,ph,off:-4.2},{dn:[0,-4.2,0]});for(const x of[-.0]){M.put('armA',P(th,r+.7,y+4.38),th,{nc:1,s:1.35})}};
 swing(886,13.5,56.7,4.4,0);swing(909,13.5,57.4,4.4,.5);catchL([887,914],51.1,869,13,56.0,n4);
 fl('flA',930,58.0);fl('flC',945,58.9);
 // ---- 棚3：あみを のぼる 道と、つるべの 近道
 shelf(961,59.7,{r:13.5});M.put('ntB',P(967,13.1,64.15),967);M.node(P(967,13.75,59.8),{k:'climb'});fl('flA',967,64.1,{r:12.05});const n5=M.last;
 {const i=M.mover.length,f=(th,to)=>M.mv({k:'bal',piece:[{m:'pkA',s:1.1}],p:P(th,15.0,60.4),q:qy(th),a:to>i?1:0,to,mx:2.0});f(978,i+1);f(990.5,i);M.put('armA',P(984,16.0,67.2),984,{nc:1,s:1.8})}
 fl('flC',980,64.7,{r:12.0});fl('flA',998,65.0,{r:12.6});const n6=M.last;
 // ---- さかさに 回る 2つの 車輪
 wheel(1022,14.8,65.5,-13);wheel(1048,14.8,66.1,11);catchL([1022,1049],60.0,998,12.6,65.0,n6,[P(1008,14.6,60)]);
 fl('flA',1073,66.8);const n7=M.last;
 // かくし部屋：窓から 塔の 中へ。中の あみは 上の 窓に つづく（近道）
 M.put('flA',P(1080,8.1,66.95),1080);M.put('flB',P(1062,7.7,66.6),1062);M.bell(P(1057,7.6,67.7));
 // ---- くずれる 石の 床
 for(let i=0;i<3;i++)M.mv({k:'crumb',piece:[{m:'flC'}],p:P(1086.5+i*12.5,12.8,67.6+i*.7),q:qy(1086.5+i*12.5),dl:84,back:220},{});catchL([1098],62.6,1073,12.8,66.8,n7);
 shelf(1128,69.8,{});
 // ---- 階段と 高い段
 st(1146,71.3);fl('flC',1154.5,71.3);st(1164,72.8);fl('flA',1174.5,72.8);const n8=M.last;fl('flA',1188,74.7,{r:12.6});fl('flC',1200,76.6,{r:12.6});fl('flA',1212.5,78.5,{r:12.6});catchL([1195],69.0,1174.5,12.8,72.8+.0,n8);
 shelf(1231,79.2,{});const n9=M.last;
 // ---- 石の 昇降台
 {const a=P(1253,13.2,79.5);M.mv({k:'mv',piece:[{m:'flA'}],p:a,q:qy(1254),to:[0,5.0,0],T:10,hold:.2},{});for(const x of[-1,1])M.put('armA',P(1254+x*7.5,13.6,84.6+4.0),1254,{nc:1,s:1.2})}
 catchL([1255],74.1,1238,13,79.2,n9);fl('flA',1267.5,85.0);const nA=M.last;
 // ---- 十字の 回る 梁
 beam(1299,14.5,85.5,17,{x:1});catchL([1298,1325],80.0,1267.5,12.8,85.0,nA);
 fl('flA',1328,86.2);const nB=M.last;swing(1352,13.5,86.8,4.0,.2,.44);catchL([1353],80.0,1328,12.8,86.2,nB);fl('flA',1375,87.4);st(1388.5,88.9);fl('flA',1400,88.9);fl('flA',1413,90.8,{r:12.5});
 // ---- 塔の てっぺん
 M.put('flD',P(1433,13.4,92.6),1433);arm(1433,15,92.6,[-2.8,-1,1,2.8]);M.sh(1433,13.4,92.6,{});M.node(P(1424,12.8,92.6));M.node(P(1440,13.2,92.6));M.put('clA',P(1424,15.2,92.6),0);M.put('clA',P(1433,15.6,92.6),0);M.put('clB',P(1442,15.2,92.6),0);M.top=92.6;
 // ---- 鈴
 M.bell(P(566,12.8,48.2));M.bell(P(742,14.4,53.0));M.bell(P(690,16.0,46.6));M.bell(P(990.5,15.0,64.6));M.bell(P(1299,14.5,87.2));
 // ---- 旗・草・つた
 const F=[[545,54],[600,55.5],[660,57.5],[735,58.5],[850,63],[955,69.5],[1015,72.5],[1140,77.5],[1235,86],[1290,91]];for(const [t,y]of F)M.put('fgA',P(t,10.45,y),t,{nc:1,s:1.15});
 for(let i=0;i<60;i++){const t=R()*360,y=47.5+R()*44;M.put(R()<.6?'vnA':'vnB',P(t,10.12,y),t,{nc:1,s:.9+R()*.7})}
}
