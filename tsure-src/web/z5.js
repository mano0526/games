// 5つ目：空の神殿（日ぐれ → 夜）。高さ 192〜240m
import {qy,qm,qa} from './level.js';
const D=Math.PI/180;
export function z5(M){const R=M.R,P=(t,r,y)=>M.at(t,r,y);M.zone.push({n:'星の神殿',y0:192,y1:240});
 const dec=(m,p,yaw,o={})=>M.put(m,p,yaw,{nc:1,...o});const th0=2866;
 // ---- まん中：雲の上に 立つ 大きな 柱の 神殿
 const ring=(y,n,r,o={})=>{for(let i=0;i<n;i++){const t=i*360/n+(o.a||0);if(o.skip?.includes(i))continue;M.put(o.br?.includes(i)?'mcB':'mcA',P(t,r,y),t,{s:o.s||1.25})}if(o.beam)for(let i=0;i<n;i++){const t=(i+.5)*360/n+(o.a||0);if(o.nob?.includes(i))continue;M.put('mbA',P(t,r*Math.cos(Math.PI/n),y+5*(o.s||1.25)+.7*(o.s||1.25)),t,{s:[2*r*Math.sin(Math.PI/n)/4.4,(o.s||1.25),(o.s||1.25)]})}};
 const disc=(y,s=1)=>{for(let i=0;i<4;i++){const t=i*90+45;M.put('mfD',P(t,3.4*s,y),t+(i%2?90:0)*0,{s:s*.92})}M.put('mfD',[0,y+.02,0],0,{s:s*.8})};
 for(const [y,s]of[[196,1],[208,.95],[220,.9]]){disc(y,s);ring(y,8,5.6*s,{beam:1,s:1.25*s,br:y===208?[2]:y===196?[5]:[],nob:y===208?[1,2]:y===196?[4,5]:[]})}
 for(const [y,m]of[[196.05,'sttA'],[208.05,'sttB'],[220.05,'sttA']])for(let i=0;i<3;i++)dec(m,P(i*120+20,2.6,y),i*120+20,{s:1.1});
 dec('isD',[0,195.2,0],0,{s:1.35});
 const cor=(th,r,y,m)=>{/* うき石の 下かざり */dec('isC',P(th,r,y-.55),th+R()*90,{s:m==='mfC'?.8:m==='mfB'?1.6:1.1})};
 const fl=(m,th,y,o={})=>{const r=o.r||13.6;if(o.nr){M.put(m,P(th,r,y),th,o)}else M.pf(m,th,r,y,0,o);return P(th,r,y)};
 const st=(th,y,o={})=>{const r=o.r||13.6;M.put('msA',P(th,r,y),th-90);M.node(P(th-4,r,y-1.35));M.node(P(th+4.2,r,y))};
 const shelf=(th,y,o={})=>{const r=o.r||13.8;fl('mfB',th,y,{r,nr:1,s:[1.15,1,1.15]});M.node(P(th-5,r,y));M.node(P(th+5,r,y));M.sh(th,r,y,o);dec('lpA',P(th-8,r+1.1,y),0);dec('lpA',P(th+8,r+1.1,y),0);M.lamp.push(P(th-8,r+1.1,y+1.5),P(th+8,r+1.1,y+1.5))};
 const catchL=(ths,y,slab,rs,ys,to,ex=[])=>{for(const t of ths)fl('mfD',t,y,{r:14.4,nr:1,s:.86});fl('mfB',slab+1,y,{r:rs+.9,nr:1});const n=rs+1.08;M.put('ntB',P(slab,n+.06,ys+.03),slab);M.back(to,[...ths.map(t=>P(t,14.8,y)).reverse(),...ex,P(slab,n+1.0,y),{p:P(slab,n+.62,y+.1),k:'climb'},P(slab,rs,ys)])};
 // ---- 入口：白い 階段
 st(2885,193.1);fl('mfA',2897,193.1);fl('mfC',2909,194.0);fl('mfA',2921,194.9);const n1=M.last;
 // ---- 金の 輪：まん中の 十字を 通って わたる
 const gring=(th,r,y,T,o={})=>{M.mv({k:'rot',piece:[{m:'rgA'}],p:P(th,r,y),q:qy(th),T,ph:o.ph||0,ring:1},0)};
 gring(2946,14.8,195.6,20);M.node(P(2934.5,14.8,195.65),{});M.node(P(2946,17.5,195.65),{});M.node(P(2957.5,14.8,195.65),{});fl('mfA',2970,196.4);const n2=M.last;catchL([2944,2967],189.5,2921,13.6,194.9,n1);
 st(2984,197.9);shelf(3003,197.9,{});const n3=M.last;
 {const a=P(2997,14.3,197.96),b=P(3010,13.2,197.96);M.plate.push({p:a,r:.75},{p:b,r:.75});const i=M.plate.length-2;M.node(P(3012,13.8,197.9),{pl:[i,i+1]});for(let j=0;j<4;j++){const e=P(3025+j*9.5,13.7,198.7+j*.9);M.mv({k:'gate',piece:[{m:'mfC'}],p:[e[0]*1.0,e[1]-6-j,e[2]],q:qy(3025+j*9.5),to:[0,6+j,0],T:.8+j*.3,T2:3,by:[i,i+1],need:2,lock:11,tag:j?'':'bridge'},{})}catchL([3034],192.6,3014,14.25,197.9,n3)}
 fl('mfA',3065,202.2);const n4=M.last;
 // ---- 鐘の ぶらんこ：大きな 鐘が ゆれる。となりの 台に とぶ
 const swing=(th,r,y,T,ph,amp=.42)=>{const a=th*D;M.mv({k:'osc',piece:[{m:'swA'}],p:P(th,r,y+4.2),q:qy(th),ax:[Math.sin(a),0,Math.cos(a)],amp,T,ph,off:-4.2},{});M.put('mbA',P(th,r+.1,y+5.1),th+90,{s:[1.3,.8,.8]})};
 swing(3087,13.8,202.8,4.6,0);swing(3109,13.8,203.5,4.6,.5);catchL([3088,3111],197.0,3065,13.6,202.2,n4);fl('mfA',3131,204.3);fl('mfC',3143,205.2);fl('mfA',3154,206.1);
 // ---- 高い 柱の 上を わたる
 const pil=(th,y,r=13.6,o={})=>{const p=P(th,r,y-5);M.put('mcA',p,th,{});M.node(P(th,r,y),o)};const n5=M.last;
 pil(3166,206.7);pil(3177,207.5);pil(3188,208.3);pil(3199,209.1);catchL([3176,3199],201.2,3154,13.6,206.1,n5);for(const t of[3166,3177,3188,3199])dec('isC',P(t,13.6,201.4+(t-3166)*.073),t,{s:1.0});
 shelf(3217,209.7,{});const n6=M.last;
 // ---- あみ と つるべ
 M.put('ntB',P(3226,13.0,214.9),3226);M.node(P(3223,13.65,209.8),{k:'climb'});M.route[M.route.length-1].p=P(3226,13.65,209.8);fl('mfB',3226,209.68,{r:14.3,nr:1});fl('mfA',3226,214.85,{r:11.95});
 {const i=M.mover.length,f=(th,to)=>M.mv({k:'bal',piece:[{m:'mfC',s:1.15}],p:P(th,15.2,210.6),q:qy(th),a:to>i?1:0,to,mx:2.0});f(3240,i+1);f(3252,i)}fl('mfC',3239,215.4,{r:12.2});fl('mfA',3256,215.8,{r:13.2});const n7=M.last;
 // ---- さかさに 回る 2つの 輪
 gring(3282,14.8,216.4,18);M.node(P(3270.5,14.8,216.45),{});M.node(P(3282,17.5,216.45),{});M.node(P(3293.5,14.8,216.45),{});fl('mfC',3305,217.2);catchL([3281,3304],210.4,3256,13.2,215.8,n7);fl('mfA',3317,218.1);const n8=M.last;
 // ---- 風の 階段（ふき上げ）
 {const p=P(3333,14.4,0);M.wind.push({a:[p[0]-1.7,216,p[2]-1.7],b:[p[0]+1.7,223.6,p[2]+1.7],d:[0,1,0],f:34,T:4,on:1,up:1});M.node(P(3333,14.4,220),{k:'lift'})}fl('mfB',3350,222.5,{r:14});catchL([3335,3357],212.7,3317,13.6,218.1,n8);
 shelf(3368,223.1,{});const n9=M.last;
 // ---- くずれる 石
 for(let i=0;i<4;i++)M.mv({k:'crumb',piece:[{m:'mfC',s:.95}],p:P(3385+i*11.5,13.6,223.8+i*.7),q:qy(3385+i*11.5),dl:66,back:220},{});fl('mfA',3431,226.6);catchL([3392,3415],217.8,3373,14.25,223.1,n9);const nA=M.last;
 fl('mfA',3444,228.4,{r:13.4});fl('mfC',3455,230.2,{r:13.2});fl('mfA',3467,232.0,{r:13.2});catchL([3450],222.9,3431,13.6,226.6,nA);
 // ---- さいごの 大階段と、星見の 台
 for(let i=0;i<4;i++)st(3482+i*9.2,233.5+i*1.5,{r:13.2-i*.9});M.node(P(3517,8.6,238.0));for(const [t,r]of[[45,4.4],[135,4.4],[225,4.4],[315,4.4]])M.put('mfD',P(t+3517-45,r,238),t+3517-45,{});M.put('mfD',[0,238.02,0],3517,{});M.put('mfB',P(3515,9.4,238),3515,{});
 ring(238,10,8.1,{s:1.0,a:3517+18,beam:1,nob:[9]});M.put('blA',[0,242.0,0],0,{s:1.35,nc:1});for(const a of[0,90])dec('mbA',[0,243.3,0],a,{s:[1.7,.6,.5]});for(let i=0;i<4;i++)M.put('mcA',P(i*90+45+3517,2.9,238),0,{s:.95});for(let i=0;i<4;i++)dec('mbA',P(i*90+3517,2.05,243.1),i*90+3517,{s:[1.05,.7,.7]});
 for(let i=0;i<6;i++){const p=P(i*60+3517+30,6.3,238);dec('lpA',p,0);M.lamp.push([p[0],p[1]+1.5,p[2]])}dec('sttA',P(3517+150,6.0,238),3517+150,{s:1.2});dec('sttA',P(3517-150,6.0,238),3517-150,{s:1.2});
 M.node(P(3517,5.4,238));M.node(P(3517,1.6,238));M.sh(3517,5.0,238,{});M.goal=[0,238,0];M.top=238;M.core.push({y0:220,y1:237.6,r0:1.2,r1:3.2});
 for(const y of[226,231.5])for(let i=0;i<4;i++)dec('isB',P(i*90+y*13,4.2,y),i*90,{s:1.5});dec('isD',[0,236.6,0],0,{s:1.75});
 M.bell(P(2946,14.8,197.0));M.bell([0,198.2,0]);M.bell(P(3188,13.6,210.1));M.bell(P(3252,15.2,214.8));M.bell(P(3282,14.8,217.8))
}
