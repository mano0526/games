// 4つ目：風の 空中庭園（夕ぐれ）。高さ 142〜192m。岩柱は ここで 細くなり、浮いた 島を わたる
import {qy,qm,qa} from './level.js';
const D=Math.PI/180;
export function z4(M){const R=M.R,P=(t,r,y)=>M.at(t,r,y);M.zone.push({n:'風の空中庭園',y0:142,y1:192});
 const dec=(m,p,yaw,o={})=>M.put(m,p,yaw,{nc:1,...o});
 // ---- 岩柱の のこり：上へ ほそく なって 切れる。まわりに 大きな 島
 const C=['cfC','cfA','cfB','cfD'];let k=0;for(let y=144;y<166;y+=4.6){const rr=11.6-(y-144)*.30;for(let i=0;i<4;i++){const m=C[(k++)%4],s={cfB:.72,cfC:.8,cfA:1.0,cfD:1.05}[m]*(1+R()*.18),d={cfB:2.4,cfC:1.6,cfA:2.2,cfD:2.4}[m]*s,th=i*90+y*31+R()*16;M.put(m,P(th,Math.max(1.5,rr-d),y+R()),th+(R()-.5)*14,{s,tilt:[-6+R()*8,(R()-.5)*8],core:1})}}
 M.core.push({y0:145,y1:167,r0:10,r1:2.6});M.put('isD',[0,167.4,0],30,{s:.9});dec('trA',[.8,167.4,-.6],40,{s:1.25});
 for(let i=0;i<9;i++){const a=R()*360,r=1.5+R()*2;dec(['fwA','fwB','gsA','bsA','fwC'][i%5],P(a,r,167.4),R()*360)}
 // 草と 花を ちらす
 const G=['gsA','gsB','fwA','fwB','gsA','fwD','gsB','fwC'];const veg=(x,y,z,w,d,yaw,n,keep=.55)=>{for(let i=0;i<n;i++){let u,v,g=0;do{u=(R()-.5)*w*.86;v=(R()-.5)*d*.82;g++}while(g<9&&Math.abs(v)<keep*.5&&R()<.75);const a=yaw*D;dec(G[R()*G.length|0],[x+Math.cos(a)*u+Math.sin(a)*v,y,z-Math.sin(a)*u+Math.cos(a)*v],R()*360,{s:.6+R()*.45})}};
 const SZ={isA:[2.8,2.4],isB:[4.6,3.2],isC:[1.7,1.6],isD:[9.4,7.6]};
 const isl=(m,th,r,y,yaw=0,o={})=>{const s=o.s||1,p=P(th,r,y);if(o.nr)M.put(m,p,th+yaw,{s});else M.pf(m,th,r,y,yaw,{s,...o});veg(p[0],p[1],p[2],SZ[m][0]*s,SZ[m][1]*s,th+yaw,{isA:5,isB:9,isC:2,isD:20}[m]);return p};
 const shelf=(th,r,y,o={})=>{isl('isD',th,r,y,0,{nr:1,s:o.s||.72});M.node(P(th-8,r,y));M.node(P(th+8,r,y));M.sh(th,r,y,o);const t=o.t||'trC';if(t){const q=P(th+(o.dt||6),r+1.9,y);dec(t,q,R()*360,{s:.9+R()*.2})}};
 const catchL=(ths,y,slab,rs,ys,to,ex=[])=>{for(const t of ths){isl('isD',t,14.8,y,0,{nr:1,s:.92})}isl('isB',slab+1,rs+.9,y,0,{nr:1,s:.9});const n=rs+1.12;M.put('ntB',P(slab,n+.12,ys+.03),slab);M.back(to,[...ths.map(t=>P(t,14.8,y)).reverse(),...ex,P(slab,n+1.0,y),{p:P(slab,n+.68,y+.1),k:'climb'},P(slab,rs,ys)])};
 const wind=(t0,t1,y0,y1,d,f,T,on,ph=0)=>{const a=(t0+t1)/2,p=P(a,14.4,0),l=Math.abs(t1-t0)/2*D*14.4+1.6;const v=P(a+d,1,0);M.wind.push({a:[p[0]-l,y0,p[2]-l],b:[p[0]+l,y1,p[2]+l],d:[v[0],0,v[2]],f,T,on,ph})};
 // ---- 入口：雪が とけて 花が さく
 isl('isB',2214,13.8,141.9);isl('isA',2229,14.0,142.8,15);isl('isC',2241,14.1,143.6);isl('isA',2253,14.2,144.5,-20);const n1=M.last;
 // ---- ふき上げる 風：とびこむと 高く 上がる
 const up=(th,r,y,h,f)=>{const p=P(th,r,0);M.wind.push({a:[p[0]-1.7,y-2,p[2]-1.7],b:[p[0]+1.7,y+h,p[2]+1.7],d:[0,1,0],f,T:4,on:1,up:1});return p};
 up(2269,14.6,144.5,5.4,34);M.node(P(2269,14.6,146.5),{k:'lift'});isl('isB',2285,14.4,149.0);catchL([2272,2294],138.9+.2,2253,14.2,144.5,n1);const n2=M.last;
 // ---- 横風の 道：木の かげで 待つ
 isl('isA',2302,14.3,149.8);dec('trC',P(2302,15.6,149.8),0,{s:.8});isl('isC',2314,14.2,150.5);isl('isA',2326,14.3,151.2,30);isl('isC',2338,14.2,152.0);isl('isB',2352,14.3,152.8);wind(2306,2342,149,156,82,15,8,.36,0);catchL([2308,2332],144.0,2285,14.4,149.0,n2);
 // 風よけの 岩
 for(const t of[2304,2328])M.put('rkB',P(t,15.4,149.9+(t-2304)*.058),t,{s:.55,tilt:[90,0],mt:0});
 shelf(2374,14.4,153.4,{});const n3=M.last;{const a=P(2368,14.9,153.46),b=P(2381,13.7,153.46);M.plate.push({p:a,r:.75},{p:b,r:.75});const i=M.plate.length-2;M.node(P(2382,14.4,153.4),{pl:[i,i+1]});
  // 沈んでいる 花の 島が 3つ うき上がる
  for(let j=0;j<3;j++){const e=P(2397+j*11.5,14.3,154.1+j*.95);M.mv({k:'gate',piece:[{m:'isC',s:1.05},{m:j%2?'fwA':'fwB',o:[0,0,.35],s:.6}],p:[e[0],e[1]-7-j,e[2]],q:qy(2397+j*70),to:[0,7+j,0],T:.9+j*.4,T2:2.8,by:[i,i+1],need:2,lock:10,tag:j?'':'bridge'},{})}catchL([2400,2420],148.3,2384,16.2,153.4,n3)}
 isl('isA',2432,14.3,156.9);const n4=M.last;
 // ---- 風車：大きな 羽の あいだを、回る 台で
 const mill=(th,r,y)=>{const p=P(th,r,y);M.mv({k:'rot',ghost:1,piece:[{m:'wmA'}],p,q:qy(th),ax:[Math.sin(th*D),0,Math.cos(th*D)],T:9},0);dec('clA',P(th,r-1.5,y-4.3),0,{s:1.05})};
 M.mv({k:'rot',piece:[{m:'whA'}],p:P(2455,14.8,157.6),q:qy(2455),T:12},{});dec('hub',P(2455,14.8,156.05),0);M.put('rkE',P(2455,14.8,153.9),0,{s:.45,mt:0});mill(2455,10.4,162.5);catchL([2458],151.7,2432,14.3,156.9,n4);isl('isB',2478,14.4,158.5);const n5=M.last;
 // ---- 動く 島
 M.mv({k:'mv',piece:[{m:'isA'},{m:'gsB',o:[.6,0,.6],s:.7}],p:P(2494,14.6,159.2),q:qy(2494),to:[...(()=>{const a=P(2494,14.6,0),b=P(2506,14.6,0);return[b[0]-a[0],1.5,b[2]-a[2]]})()],T:8,hold:.2},{});isl('isA',2521,14.4,161.2);catchL([2500,2522],153.3+.1,2478,14.4,158.5,n5);
 shelf(2543,14.4,162.0,{t:'trB'});const n6=M.last;
 // ---- つるの あみ → 高い 島
 M.put('ntB',P(2553,13.2,167.5),2553);isl('isA',2553,12.0,167.4);M.route.splice(M.route.length-1,0,{p:P(2553,13.8,162.1),k:'climb'});dec('vnB',P(2553,13.3,167.3),2553);dec('vnA',P(2548,14.5,161.6),2548);
 isl('isC',2566,12.4,168.2);isl('isA',2579,13.0,169.0);const n7=M.last;
 // ---- ゆれる ぶらんこ（木の 台）と 横風
 const swing=(th,r,y,T,ph,amp=.42)=>{const a=th*D;M.mv({k:'osc',piece:[{m:'swA'}],p:P(th,r,y+4.2),q:qy(th),ax:[Math.sin(a),0,Math.cos(a)],amp,T,ph,off:-4.2},{});dec('armA',P(th,r+.7,y+4.38),th,{s:1.35})};
 swing(2601,14.0,169.6,4.4,0);swing(2623,14.2,170.3,4.4,.5);M.put('isB',P(2601,10.6,174.6),2601,{s:.8});M.put('isB',P(2623,10.8,175.3),2623,{s:.8});catchL([2604,2626],163.9,2579,13.0,169.0,n7);isl('isB',2645,14.2,171.2);const n8=M.last;
 // ---- ふき上げる 風を 2つ のりつぐ
 up(2661,14.6,171.3,5.2,34);M.node(P(2661,14.6,173.4),{k:'lift'});isl('isC',2676,14.4,175.4);up(2690,14.6,175.6,4.6,34);M.node(P(2690,14.6,177.5),{k:'lift'});isl('isB',2706,14.3,179.2);catchL([2664,2690],165.9+.2,2645,14.2,171.2,n8);
 shelf(2727,14.3,179.8,{t:'trA'});const n9=M.last;
 // ---- くずれる 花の 島
 for(let i=0;i<4;i++)M.mv({k:'crumb',piece:[{m:'isC',s:.95},{m:'gsB',o:[.35,0,.3],s:.6}],p:P(2746+i*11.5,14.2,180.4+i*.6),q:qy(2746+i*60),dl:70,back:220},{});isl('isA',2792,14.2,183.0);catchL([2754,2776],174.6,2735,16.2,179.8,n9);const nA=M.last;
 // ---- 高い段と 風。さいごに 門
 isl('isA',2804,13.9,184.8);isl('isC',2814,13.8,186.6);isl('isA',2825,14.0,188.3);wind(2796,2834,183,192,-84,13,9,.3,.2);M.mv({k:'mv',piece:[{m:'isA',s:.95}],p:P(2840.5,14.1,188.8),q:qy(2841),to:[.0,2.6,0],T:7,hold:.2},{});catchL([2812,2838],177.6,2792,14.2,183.0,nA);
 isl('isD',2866,13.6,191.6,0,{nr:1,s:.85});M.node(P(2855,13.9,191.6));M.node(P(2873,13.8,191.6));M.sh(2866,13.6,191.6,{});M.put('maA',P(2866,13.8,195.2),2866+90);dec('trA',P(2858,16.0,191.6),0,{s:.8});M.top=191.6;
 // ---- 遠くの 浮き島と 風車（見るだけ）
 for(const [t,r,y,m,s]of[[2230,34,150,'isD',1.3],[2330,42,162,'isD',1.6],[2440,36,158,'isB',1.6],[2520,46,172,'isD',1.8],[2620,34,168,'isD',1.2],[2700,44,186,'isD',1.7],[2790,36,178,'isB',1.8],[2860,48,196,'isD',1.6]]){const p=P(t,r,y);dec(m,p,t,{s});dec(['trA','trB','trC'][(t/10|0)%3],[p[0]+.6*s,p[1],p[2]+.4*s],t,{s:.9+s*.3});for(let i=0;i<5;i++)dec(['bsA','bsB','gsA'][i%3],[p[0]+(R()-.5)*5*s*(m==='isB'?.5:1),p[1],p[2]+(R()-.5)*4*s*(m==='isB'?.5:1)],R()*360,{s:1.2})}
 M.bell(P(2269,14.6,150.6));M.bell(P(2328,16.9,152.6));M.bell(P(2455,14.8,159.4));M.bell([0,169,3.0]);M.bell(P(2690,14.6,181.0))
}
