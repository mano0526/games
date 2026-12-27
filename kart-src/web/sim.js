// ターボカートGP：走りの計算だけ（画面・音・通信は 知らない。node で 試せる）
// もとは kart.html（2026-11 版）。コースの形・操作の手ざわりは そのまま 引きつぎ、12台・空中・水中・新しいアイテムを 足した
export const H={sfx(){},part(){},burst(){},kr(){},send(){},engineStart(){},music(){},mul(){},end(){},input:()=>({steer:0,accel:false,brake:false,drift:false,item:false,aimY:0,pressed:{}}),pid:''};
const sfx=(n,a,k)=>H.sfx(n,a,k),part=(...a)=>H.part(...a),burst=(...a)=>H.burst(...a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const approach=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
function angDiff(a,b){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;}
function makeRng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function hex(h){const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];}
function shade(c,f){return[Math.min(1,c[0]*f),Math.min(1,c[1]*f),Math.min(1,c[2]*f)];}
function mixc(a,b,t){return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}
const STEP=2,OFF=7,LAPS=3;
const CUPS=[{name:'ひまわりカップ',courses:[0,1,2,3]},{name:'いなずまカップ',courses:[4,5,6,7]}];
const THEME_JA={grass:'草原',desert:'砂漠',snow:'雪山',night:'夜の街',beach:'海辺',autumn:'紅葉',lava:'火山',space:'宇宙'};
const CHARS=[
  {name:'ハヤテ',id:'hayate',col:'#e5402a',acc2:'#ffffff',cls:1,st:{spd:3,acc:3,hnd:3,wgt:3},say:'まけずぎらいの 赤い風'},
  {name:'モモ',id:'momo',col:'#ff7fb5',acc2:'#fff3a8',cls:0,st:{spd:2,acc:4.5,hnd:4,wgt:1.5},say:'出足ばつぐん うさみみ娘'},
  {name:'ガンテツ',id:'gantetsu',col:'#b98a3a',acc2:'#e0b23a',cls:2,st:{spd:4.5,acc:2,hnd:2,wgt:5},say:'ぶつかり上等 角かぶと'},
  {name:'ルナ',id:'luna',col:'#7a4fd4',acc2:'#ffd84a',cls:1,st:{spd:3,acc:3.5,hnd:4,wgt:2.5},say:'月夜の みならい魔女'},
  {name:'ボルト',id:'bolt',col:'#f2c21b',acc2:'#1e1e1e',cls:2,st:{spd:4,acc:2.5,hnd:2.5,wgt:4},say:'計算ずみの さいたん路'},
  {name:'ミント',id:'mint',col:'#22b48f',acc2:'#ffffff',cls:0,st:{spd:2.5,acc:4,hnd:4.5,wgt:1.5},say:'カーブが だいすき 猫パーカー'},
  {name:'ザック',id:'zack',col:'#2459d6',acc2:'#e5402a',cls:2,st:{spd:4.5,acc:1.8,hnd:2.5,wgt:4.5},say:'海の男は まっすぐ走る'},
  {name:'ココ',id:'koko',col:'#ff8a1f',acc2:'#7a4a24',cls:1,st:{spd:3.5,acc:3,hnd:3,wgt:3},say:'はらぺこ くまさん帽子'},
  {name:'スズ',id:'suzu',col:'#d8443c',acc2:'#fff6e4',cls:0,st:{spd:3,acc:4,hnd:3.5,wgt:1.8},say:'きつね面の みこさん'},
  {name:'ポポ',id:'popo',col:'#58b8ee',acc2:'#ffffff',cls:0,st:{spd:2,acc:4.8,hnd:3.5,wgt:1.2},say:'ペンギンぼうしの ちびっこ'},
  {name:'リゼ',id:'rize',col:'#e9e4f4',acc2:'#3b62c8',cls:1,st:{spd:4,acc:2.5,hnd:3.5,wgt:3},say:'おしろの 見習い騎士'},
  {name:'ゴウ',id:'gou',col:'#3f9a48',acc2:'#ffcf5a',cls:2,st:{spd:5,acc:1.5,hnd:1.8,wgt:4.8},say:'きょうりゅうパーカーの 重戦車'},
];
// カート・タイヤ・グライダー：性能は キャラに 足し算。gl＝空を飛ぶ力 wat＝水の中
const KARTS=[
  {name:'レッドコメット',id:'comet',desc:'クセのない 基本の1台',d:{}},
  {name:'バブルポップ',id:'bubble',desc:'出足と ターボに 強い',d:{spd:-.6,acc:.7,mt:.8,wgt:-.5}},
  {name:'ビッグホーン',id:'horn',desc:'重くて 速い。曲がるのは 苦手',d:{spd:.6,acc:-.6,hnd:-.4,wgt:1}},
  {name:'ムーンライト',id:'moon',desc:'空中が とくい',d:{spd:-.2,hnd:.4,gl:1.2,wgt:-.3}},
  {name:'サンダーギア',id:'gear',desc:'最高速の のび',d:{spd:.8,acc:-.7,mt:-.5}},
  {name:'リーフィ',id:'leaf',desc:'よく曲がる・草地に 強い',d:{spd:-.5,hnd:.9,off:.9}},
  {name:'シーホーク',id:'hawk',desc:'水の中でも おそくならない',d:{acc:-.2,wat:2,wgt:.3}},
  {name:'ウッドベア',id:'wood',desc:'どんな道でも 走る',d:{spd:-.4,off:1.6,acc:.2}},
];
const TIRES=[
  {name:'スタンダード',id:'std',desc:'そのまま',d:{}},
  {name:'モンスター',id:'mon',desc:'悪路に強い・重い',d:{off:1.8,wgt:.5,hnd:-.3,spd:-.2}},
  {name:'スリック',id:'sli',desc:'最高速↑ 悪路は だめ',d:{spd:.6,off:-1.4,acc:-.3}},
  {name:'ローラー',id:'rol',desc:'加速とターボ↑ 最高速↓',d:{acc:.9,mt:1,spd:-.8,wgt:-.5}},
  {name:'スパイク',id:'spi',desc:'氷で すべりにくい',d:{ice:1,off:.4,spd:-.2}},
  {name:'ウッディ',id:'wdy',desc:'曲がりやすい',d:{hnd:.7,spd:-.3}},
];
const GLIDERS=[
  {name:'カイト',id:'kite',desc:'そのまま',d:{}},
  {name:'パラソル',id:'para',desc:'ふわふわ 長く飛ぶ',d:{gl:1.4,spd:-.2}},
  {name:'ウィング',id:'wing',desc:'速く するどく 降りる',d:{gl:-1,spd:.2}},
  {name:'ふうせん',id:'ball',desc:'軽くなる・加速↑',d:{gl:.8,acc:.3,wgt:-.4}},
];
// 組み合わせは 1つの数字で 持つ（保存・通信）：カート＋タイヤ×16＋グライダー×256
const packP=(b,t,g)=>(b|0)+(t|0)*16+(g|0)*256;
const unP=v=>[clamp(v&15,0,KARTS.length-1),clamp(v>>4&15,0,TIRES.length-1),clamp(v>>8&15,0,GLIDERS.length-1)];
function kartStats(ci,parts){const c=CHARS[ci].st,cls=CHARS[ci].cls,[b,t,g]=unP(parts||0);const o={spd:c.spd,acc:c.acc,hnd:c.hnd,wgt:c.wgt,off:[3.5,2.5,1.5][cls],mt:[3.8,3,2.2][cls],gl:3,wat:2.5,ice:0};
  for(const d of[KARTS[b].d,TIRES[t].d,GLIDERS[g].d])for(const k in d)o[k]+=d[k];for(const k in o)o[k]=k==='ice'?o[k]:clamp(o[k],.5,5.5);return o;}
const CC=[{name:'50cc',v:24,ai:0.86,drift:0.25},{name:'100cc',v:28.5,ai:0.93,drift:0.6},{name:'150cc',v:33,ai:0.985,drift:0.9},{name:'200cc',v:39,ai:1.0,drift:1},{name:'ミラー',v:33,ai:0.985,drift:0.9,mirror:true}];
function helix(cx,cz,r,a0,a1,h0,h1,n,wm,fl){const o=[];for(let i=0;i<n;i++){const t=i/(n-1);const a=a0+(a1-a0)*t;o.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,h0+(h1-h0)*t,wm||1,fl||'']);}return o;}
function lemn(a,b,n,H,t0){const o=[];for(let k=0;k<n;k++){const t=t0+k/n*Math.PI*2;o.push([a*Math.sin(t),b*Math.sin(t)*Math.cos(t),H*(1+Math.cos(t))/2,1,'']);}return o;}
const COURSES=[
  {name:'ひだまりサーキット',tag:'8の字・立体交差の橋',theme:'grass',w:11,song:0,support:'pillar',wall:'tire',
   pts:lemn(232,265,20,0,Math.PI-.45).map((p,k)=>{p[2]=[.3,0,0,1.5,5,4.5,6.5,7.5,11,12,12.5,13,13,9,7.5,6,4.5,4,2.5,.8][k];return p;}),
   boxes:[.14,.46,.83],pads:[[.4,0],[.57,0]],ramps:[.9],coins:[.08,.25,.4,.58,.74],arches:[],stands:[.02,.5]},
  {name:'サンドキャニオン',tag:'砂丘ジャンプ・高い岩壁の峡谷',theme:'desert',w:11,song:1,support:'solid',wall:'sand',off:10,
   pts:[[0,0,0,1,''],[110,0,0,1,''],[175,6,5,1.1,''],[225,26,0,1.1,''],[275,44,6,1.1,''],[330,70,0,1.1,''],[372,120,4,1,''],[380,185,0,.75,'c'],[330,235,0,.72,'c'],[265,240,0,.72,'c'],[220,295,0,.75,'c'],[150,310,0,.8,'c'],[95,260,0,1,''],[20,262,0,1,''],[-50,290,0,1.15,''],[-130,250,0,1.15,''],[-160,170,0,1,''],[-120,95,0,1,''],[-130,30,0,1,''],[-70,-8,0,1,'']],
   boxes:[.1,.42,.72],pads:[[.06,0],[.62,-.4],[.88,.3]],ramps:[.68],obs:[[.22,'hay',.7,5.2,0],[.79,'hay',.65,4.6,2]],coins:[.15,.36,.5,.8,.94],arches:[.45,.53],canyonArch:true},
  {name:'フロストピーク',tag:'山登り・頂上は滑る氷の道',theme:'snow',w:11,song:2,support:'solid',wall:'snow',
   pts:[[0,0,0,1,''],[110,0,0,1,''],[195,25,2,1,''],[215,90,5,1,''],[150,125,8,1,''],[80,140,10,1,''],[60,200,13,1,''],[130,240,16,1,''],[220,250,19,1,''],[270,310,22,1.1,'i'],[210,370,24,1.15,'i'],[100,375,24,1.15,'i'],[20,330,23,1.1,'i'],[-30,260,20,1,''],[-110,250,15,1,''],[-170,190,10,1,''],[-150,120,6,1,''],[-190,70,3,1,''],[-150,10,1,1,''],[-70,-10,0,1,'']],
   boxes:[.1,.46,.78],pads:[[.3,0],[.86,0]],ramps:[],obs:[[.24,'snowball',.7,4.8,0],[.53,'snowball',.6,5.4,1.5],[.92,'snowball',.7,4.4,3]],coins:[.06,.2,.36,.56,.74],arches:[]},
  {name:'ネオンキャッスル',tag:'らせん坂・壁のない高架',theme:'night',w:10.5,song:3,support:'pillar',wall:'neon',
   pts:[[0,0,0,1,''],[100,0,0,1,''],[165,6,1,1,'r'],...helix(232,72,62,-Math.PI/2,Math.PI*2.5,2,18,13,.95,'r'),[150,150,18,.9,'o'],[85,200,18,.9,'o'],[60,270,17,.9,'o'],[-20,305,16,.9,'o'],[-100,275,14,.9,'o'],[-125,195,11,1,'o'],[-170,125,7,1,'r'],[-140,50,3,1,''],[-70,0,0,1,'']],
   boxes:[.1,.4,.72],pads:[[.16,0],[.52,-.35],[.84,0]],ramps:[],obs:[[.62,'block',.5,4.6,0],[.90,'block',.6,4.2,2]],coins:[.05,.28,.46,.6,.92],arches:[.04,.08,.12,.9,.94]},
  {name:'サンセットビーチ',tag:'海沿い・桟橋・サンゴの 海の中',theme:'beach',sea:.1,w:11,song:5,support:'pillar',wall:'rope',
   pts:[[0,0,1,1,''],[120,-15,1,1,''],[210,10,1,1,'o'],[265,80,1,1.1,'o'],[240,160,1,1.1,'o'],[175,185,2,.62,'ok'],[110,215,3,.6,'ok'],[95,280,3,.6,'ok'],[40,330,1.2,1,''],[-40,322,-8,1.12,''],[-112,276,-9,1.12,''],[-122,196,-2,1.05,''],[-175,120,1,1,''],[-130,40,1,1,''],[-60,-5,1,1,'']],
   boxes:[.12,.44,.78],pads:[[.3,0],[.88,-.3]],ramps:[.22],coins:[.06,.26,.5,.62,.85],arches:[],obs:[[.62,'crab',.75,5,0],[.66,'crab',.75,5,3.14],[.95,'crab',.7,4.5,2]],lighthouse:.33},
  {name:'もみじ街道',tag:'細い山道・吊り橋・鳥居',theme:'autumn',w:10,song:6,support:'pillar',wall:'wood',
   pts:[[0,0,0,1,''],[80,0,0,1,''],[150,-30,2,1,''],[220,0,4,1,''],[240,70,6,.9,''],[195,125,8,.85,''],[225,195,10,.85,''],[170,255,10,.8,'rk'],[90,240,9,.8,'rk'],[40,185,7,.9,''],[-30,205,5,1,''],[-90,262,4,1,''],[-170,235,3,1,''],[-200,150,2,1,''],[-155,95,1,1,''],[-160,35,0,1,''],[-90,-10,0,1,'']],
   boxes:[.1,.38,.66],pads:[[.16,0],[.5,0],[.86,.3]],ramps:[.28],coins:[.05,.22,.42,.55,.92],arches:[],torii:[.6,.7],river:.47},
  {name:'マグマ火山',tag:'溶岩の上・火口へ登る',theme:'lava',w:11,song:7,support:'solid',wall:'rock',
   pts:[[0,0,3,1,''],[110,-10,3,1,''],[200,30,4,1,'o'],[230,110,7,1,'o'],[190,190,10,1,'o'],[100,230,13,1,'o'],[0,220,16,1,'o'],[-70,165,19,.9,'o'],[-40,95,21,.85,'o'],[40,100,21,.85,'o'],[70,40,17,1,''],[20,-60,12,1,''],[-80,-80,8,1,''],[-160,-30,5,1,''],[-150,50,3,1,''],[-80,40,3,1,''],[-60,5,3,1,'']],
   boxes:[.1,.42,.72],pads:[[.3,0],[.62,0],[.9,0]],ramps:[.47],coins:[.06,.2,.5,.66,.82],arches:[],obs:[[.18,'fire',.85,3.2,0],[.34,'fire',.85,2.8,1],[.78,'fire',.85,3.6,2]],volcano:true},
  {name:'ほしぞらステーション',tag:'月の上の 宇宙基地・切れ目ジャンプ',theme:'space',w:11,song:8,support:'float',wall:'none',
   pts:[[0,0,30,1,'o'],[100,10,30,1,'o'],[180,-30,32,.65,'o'],[270,0,34,1,'o'],[300,80,34,1.3,'o'],[255,150,32,1,'o'],[285,220,30,.7,'o'],[225,295,30,1,'o'],[125,290,31,1,'o'],[65,245,32,1.3,'o'],[-5,285,32,1,'o'],[-95,280,30,.7,'o'],[-155,210,30,1,'o'],[-130,140,31,1,'o'],[-170,70,30,1,'o'],[-110,10,30,1,'o']],
   boxes:[.12,.42,.74],pads:[[.06,0],[.5,0],[.82,0]],ramps:[.3,.66],gaps:[[.3,9]],glides:[[.66,24]],coins:[.18,.38,.56,.78,.92],arches:[.02,.98],obs:[[.12,'block',.6,4,0],[.46,'block',.55,3.5,1.6],[.88,'block',.6,4,3]]},
];
// コースは元の6割の大きさ（1周30〜35秒）。cut=分かれ道の近道（座標は縮小後）、springs=ジャンプ台
const COURSE_EXTRA=[
  {tag:'丘と石橋・空からお城へ',springs:[[.2,-.6]],glides:[[.6,24]],obs:[[.27,'hay',.7,5,0],[.34,'hay',.7,4.4,2]],cut:{a:.74,b:.94,kind:'pad',w:5.5,mid:[[86,0]],name:'お城の中を ぬける近道'}},
  {tag:'峡谷・谷をとび越える近道',springs:[[.08,.3]],cut:{a:.33,b:.585,kind:'jump',w:5,mid:[[150,112],[90,120]],name:'谷越えの近道'}},
  {tag:'頂上は滑る氷・空から すべり降りる',glides:[[.69,22]],springs:[[.065,0]],cut:{a:.41,b:.58,kind:'jump',w:4.8,open:true,mid:[],name:'尾根の近道'}},
  {tag:'らせん坂・柵のない細道',springs:[[.935,0]],cut:{a:.565,b:.75,kind:'pad',w:4.5,open:true,mid:[[0,135]],name:'ネオンの細道'}},
  {tag:'桟橋から 海の中へ・砂州の近道',springs:[[.58,0]],cut:{a:.07,b:.33,kind:'dirt',w:6,mid:[[100,45]],name:'砂州の近道'}},
  {tag:'細い山道・竹林の抜け道',springs:[[.065,0]],cut:{a:.745,b:.955,kind:'pad',w:5,mid:[[-70,55]],name:'竹林の抜け道'}},
  {tag:'火口・溶岩をとび越える近道',springs:[[.08,0]],cut:{a:.42,b:.55,kind:'jump',w:4.8,open:true,mid:[],name:'溶岩ジャンプ'}},
  {tag:'月の基地・割れ目を とび越える',springs:[[.62,0]],cut:{a:.395,b:.555,kind:'jump',w:4.5,open:true,mid:[[110,150]],name:'月面の近道'}},
];
COURSES.forEach((c,i)=>{c.sc=.6;c.ysc=.75;Object.assign(c,COURSE_EXTRA[i]);});
// ============ spline ============
function catmullN(pts,per){const out=[],n=pts.length;const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let i=0;i<n;i++){const P0=pts[(i-1+n)%n],P1=pts[i],P2=pts[(i+1)%n],P3=pts[(i+2)%n];
    const t0=0,t1=t0+Math.sqrt(d(P0,P1))+1e-4,t2=t1+Math.sqrt(d(P1,P2))+1e-4,t3=t2+Math.sqrt(d(P2,P3))+1e-4;
    for(let j=0;j<per;j++){const t=t1+(t2-t1)*j/per;const L=(a,b,ta,tb)=>{const u=(t-ta)/(tb-ta);return[0,1,2,3].map(k=>a[k]+(b[k]-a[k])*u);};
      const A1=L(P0,P1,t0,t1),A2=L(P1,P2,t1,t2),A3=L(P2,P3,t2,t3),B1=L(A1,A2,t0,t2),B2=L(A2,A3,t1,t3);const r=L(B1,B2,t1,t2);r.push(i);out.push(r);}}return out;}
function buildSamples(def,mirror){const sc=def.sc||1,ys=def.ysc||1;const pts=def.pts.map(p=>[(mirror?-p[0]:p[0])*sc,p[1]*sc,(p[2]||0)*ys,p[3]||1]);const dense=catmullN(pts,40),n=dense.length;const cum=[0];
  for(let i=1;i<=n;i++){const a=dense[i-1],b=dense[i%n];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  const total=cum[n],N=Math.round(total/STEP),P=[];let k=0;for(let i=0;i<N;i++){const s=i*total/N;while(cum[k+1]<s)k++;const a=dense[k],b=dense[(k+1)%n];const u=(s-cum[k])/((cum[k+1]-cum[k])||1);
    P.push({x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,wm:a[3]+(b[3]-a[3])*u,seg:a[4]});}
  const S=[];for(let i=0;i<N;i++){const a=P[(i-1+N)%N],b=P[(i+1)%N],p=P[i];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz);tx/=l;tz/=l;
    const fl=def.pts[p.seg][4]||'';const open=fl.includes('o');const w=def.w*p.wm;
    S.push({x:p.x,z:p.z,y:p.y,tx,tz,nx:-tz,nz:tx,yaw:Math.atan2(tx,tz),w,fl,open,off:open?3:(fl.includes('c')?2.5:(def.off||7)),ice:fl.includes('i'),water:fl.includes('s'),deep:fl.includes('u'),tun:fl.includes('t'),wood:fl.includes('k'),rail:fl.includes('r'),canyon:fl.includes('c'),gap:false,slope:0});}
  for(let i=0;i<N;i++)S[i].slope=(S[(i+1)%N].y-S[(i-1+N)%N].y)/(2*STEP);
  if(def.sea!=null)for(const q of S)if(q.y<def.sea-1){q.deep=true;q.open=false;q.off=def.off||7;}
  for(const[f,len]of(def.gaps||[])){const g0=Math.floor(f*N)+5;for(let j=0;j<len;j++)S[(g0+j)%N].gap=true;}
  for(const[f,len]of(def.glides||[])){const g0=Math.floor(f*N)+7;for(let j=0;j<len;j++){S[(g0+j)%N].gap=true;S[(g0+j)%N].fly=true;}}
  return S;}

// ============ shortcut branch (分かれ道) ============
const FORK=14;
function hermite(P,T,per){const out=[];for(let i=0;i<P.length-1;i++){const p0=P[i],p1=P[i+1],m0=T[i],m1=T[i+1];
    for(let j=0;j<per;j++){const t=j/per,t2=t*t,t3=t2*t;const a=2*t3-3*t2+1,b=t3-2*t2+t,c=-2*t3+3*t2,d=t3-t2;out.push([0,1].map(k=>a*p0[k]+b*m0[k]+c*p1[k]+d*m1[k]));}}
  out.push(P[P.length-1].slice());return out;}
function buildBranch(def,S,N,mirror){const c=def.cut;if(!c)return null;const ia=Math.floor(c.a*N),ib=Math.floor(c.b*N);const m=mirror?-1:1;
  const A=S[ia],B=S[ib];const P0=[[A.x,A.z],...(c.mid||[]).map(p=>[p[0]*m,p[1]]),[B.x,B.z]];const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const T0=P0.map((p,i)=>{if(i===0){const L=dist(P0[0],P0[1]);return[A.tx*L,A.tz*L];}if(i===P0.length-1){const L=dist(P0[i],P0[i-1]);return[B.tx*L,B.tz*L];}return[(P0[i+1][0]-P0[i-1][0])*.5,(P0[i+1][1]-P0[i-1][1])*.5];});
  const dense=hermite(P0,T0,40);const cum=[0];for(let i=1;i<dense.length;i++)cum.push(cum[i-1]+Math.hypot(dense[i][0]-dense[i-1][0],dense[i][1]-dense[i-1][1]));
  const L=cum[cum.length-1],BN=Math.max(2*FORK+10,Math.round(L/STEP));const P=[];let q=0;
  for(let i=0;i<BN;i++){const sd=i*L/(BN-1);while(q<cum.length-2&&cum[q+1]<sd)q++;const u=(sd-cum[q])/((cum[q+1]-cum[q])||1);P.push([lerp(dense[q][0],dense[q+1][0],u),lerp(dense[q][1],dense[q+1][1],u)]);}
  const span=((ib-ia)%N+N)%N;const w=c.w,off=c.open?2.2:2.6;const BS=[];
  for(let i=0;i<BN;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(BN-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const f=i/(BN-1);const e=f*f*(3-2*f);
    BS.push({x:P[i][0],z:P[i][1],y:lerp(A.y,B.y,e),tx,tz,nx:-tz,nz:tx,yaw:Math.atan2(tx,tz),w,off,open:!!c.open,gap:false,ice:false,water:false,wood:false,rail:false,canyon:false,fw:i<FORK||i>BN-1-FORK,slope:0,j:i});}
  for(let i=0;i<BN;i++)BS[i].slope=(BS[Math.min(BN-1,i+1)].y-BS[Math.max(0,i-1)].y)/(2*STEP);
  const br={def:c,kind:c.kind,name:c.name,S:BS,N:BN,ia,ib,span,w,off,open:!!c.open,ramps:[],pads:[],gapA:-1,rampI:-1,side:0};
  if(c.kind==='jump'){const r=Math.round(BN*.4);br.rampI=r;br.ramps.push({i:r,L:4,h:1.8});br.gapA=r+5;for(let j=r+5;j<r+11;j++)BS[j].gap=true;}
  if(c.kind==='pad'){br.pads.push({i:Math.round(BN*.3),o:0},{i:Math.round(BN*.62),o:0});}
  if(c.kind==='dirt')BS.forEach(s=>s.dirt=true);
  // which side of the main road the branch leaves on
  const sm=BS[FORK+2],s0=S[(ia+FORK)%N];br.side=Math.sign((sm.x-s0.x)*s0.nx+(sm.z-s0.z)*s0.nz)||1;
  // open the main wall on that side around both forks, and mark branch samples lying inside the main road
  const near=(i0,i1)=>{for(let o=i0;o<=i1;o++){const i=((o%N)+N)%N,s=S[i];let bd=1e9;for(let j=0;j<BN;j++){if(!BS[j].fw)continue;const d=Math.hypot(BS[j].x-s.x,BS[j].z-s.z);if(d<bd)bd=d;}
      if(bd<s.w+s.off+w+off+4){s.nw=br.side;s.fw=true;}}};
  near(ia-4,ia+FORK+8);near(ib-FORK-8,ib+4);
  for(const b of BS){let bd=1e18,bi=0;for(let o=-30;o<=span+30;o++){const i=((ia+o)%N+N)%N;const d=(S[i].x-b.x)**2+(S[i].z-b.z)**2;if(d<bd){bd=d;bi=i;}}const s=S[bi];b.mainLat=(b.x-s.x)*s.nx+(b.z-s.z)*s.nz;b.inMain=Math.abs(b.mainLat)<s.w-.5&&b.fw;const wt=clamp(1-(Math.abs(b.mainLat)-(s.w+s.off))/18,0,1);b.y=lerp(b.y,s.y,wt);}
  for(let i=0;i<BN;i++)BS[i].slope=(BS[Math.min(BN-1,i+1)].y-BS[Math.max(0,i-1)].y)/(2*STEP);
  return br;}
function bMap(br,j){return(br.ia+Math.round(j*br.span/(br.N-1)))%race.track.N;}
function bNearest(br,x,z,j0,j1){let best=1e18,bi=j0;for(let j=Math.max(0,j0);j<=Math.min(br.N-1,j1);j++){const s=br.S[j];const d=(s.x-x)**2+(s.z-z)**2;if(d<best){best=d;bi=j;}}return bi;}
function setIdx(k,i){const N=race.track.N;let delta=i-k.idx;if(delta<-N/2)delta+=N;if(delta>N/2)delta-=N;k.prog+=delta;k.idx=i;}
function mainLat(k){const S=race.track.S,N=race.track.N;let best=1e18,bi=k.idx;for(let o=-24;o<=24;o++){const i=((k.idx+o)%N+N)%N;const s=S[i];const d=(s.x-k.x)**2+(s.z-k.z)**2;if(d<best){best=d;bi=i;}}const s=S[bi];return{i:bi,d:(k.x-s.x)*s.nx+(k.z-s.z)*s.nz,s};}
function kartLocal(k){const tr=race.track,br=tr.br;if(!br||race.battle)return trackLocal(k);
  if(k.br){const j=bNearest(br,k.x,k.z,k.bi-10,k.bi+10);k.bi=j;setIdx(k,bMap(br,j));const s=br.S[j];const db=(k.x-s.x)*s.nx+(k.z-s.z)*s.nz;
    if(s.fw){const m=mainLat(k);if((Math.abs(m.d)<m.s.w-.5&&Math.abs(db)>br.w-.3)||j>=br.N-2||(j<=1&&Math.abs(m.d)<m.s.w+2)){k.br=null;setIdx(k,m.i);return m.d;}}
    return db;}
  const d=trackLocal(k);let rel=k.idx-br.ia;const N=tr.N;if(rel<-N/2)rel+=N;if(rel>N/2)rel-=N;
  if(rel>=-3&&rel<=FORK+6&&Math.abs(d)>tr.S[k.idx].w-.3&&Math.sign(d)===br.side){const j=bNearest(br,k.x,k.z,0,FORK+10);const s=br.S[j];const db=(k.x-s.x)*s.nx+(k.z-s.z)*s.nz;
    if(Math.abs(db)<br.w+br.off*.5&&Math.abs(db)<Math.abs(d)){k.br=br;k.bi=j;setIdx(k,bMap(br,j));if(k.human&&!(k.cutT>race.t)){k.cutT=race.t+5;k.msg=br.name+'！';k.msgT=1.2;}return db;}}
  return d;}
function kS(k){return k.br?k.br.S[k.bi]:race.track.S[k.idx];}
function bSurf(br,j,x,z){const s=br.S[j];const t=((x-s.x)*s.tx+(z-s.z)*s.tz)/STEP;const q=clamp(t>=0?j+1:j-1,0,br.N-1);return s.y+(br.S[q].y-s.y)*Math.min(1,Math.abs(t));}
function kSurf(k){return k.br?bSurf(k.br,k.bi,k.x,k.z):surfY(k.idx,k.x,k.z);}
// hazard / item inside the shortcut corridor (outside the main road)?
function inBranch(x,z,mainD,mainS){const br=race.track.br;if(!br||race.battle)return null;if(Math.abs(mainD)<mainS.w+mainS.off-.5&&!mainS.fw)return null;
  const j=bNearest(br,x,z,0,br.N-1);const s=br.S[j];const d=(x-s.x)*s.nx+(z-s.z)*s.nz;if(Math.abs(d)>s.w+s.off+.5)return null;if(Math.abs(mainD)<Math.abs(d))return null;return{j,s,d};}
function surfY(i,x,z){const S=race.track.S,N=race.track.N;const s=S[i];const t=((x-s.x)*s.tx+(z-s.z)*s.tz)/STEP;const j=t>=0?(i+1)%N:(i-1+N)%N;return s.y+(S[j].y-s.y)*Math.min(1,Math.abs(t));}
function circlePts(R,n){const o=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push([Math.cos(a)*R,Math.sin(a)*R,0,1,'']);}return o;}
function ringXY(r,n,a0){const o=[];for(let i=0;i<n;i++){const a=a0+i/n*Math.PI*2;o.push([Math.cos(a)*r,Math.sin(a)*r]);}return o;}
const ARENAS=[
  {name:'サンドコロシアム',tag:'柱4本の円形闘技場',theme:'desert',battle:true,R:24,w:28,off:.01,song:1,pts:circlePts(24,16),pads:[[.0625,1],[.3125,1],[.5625,1],[.8125,1]],springs:[[.125,.35],[.375,.35],[.625,.35],[.875,.35]],ramps:[],boxes:[],coins:[],arches:[],
   pillars:[[20,0,3],[-20,0,3],[0,20,3],[0,-20,3]],boxXY:ringXY(10,6,0).concat(ringXY(34,8,.39))},
  {name:'ネオンドーム',tag:'中央の塔と8本の柱',theme:'night',battle:true,R:28,w:32,off:.01,song:3,pts:circlePts(28,16),pads:[[0,-.72],[.25,-.72],[.5,-.72],[.75,-.72]],springs:[[.125,.85],[.375,.85],[.625,.85],[.875,.85]],ramps:[],boxes:[],coins:[],arches:[],
   pillars:[[0,0,6],...ringXY(27,8,.39).map(p=>[p[0],p[1],2.2])],boxXY:ringXY(15,8,0).concat(ringXY(42,10,.31))},
];
// ============ items ============
const ITEMS={dash:'はやキノコ',dash3:'トリプルはやキノコ',trap:'バナナの皮',trap3:'トリプルバナナ',ball:'まっすぐ甲羅',ball3:'トリプル甲羅',homing:'ねらい甲羅',homing3:'トリプルねらい甲羅',star:'無敵スター',thunder:'かみなり',missile:'トップハンター',coin:'コイン',rocket:'ロケット',bomb:'どっかんボム'};
// 1位との距離（m）で出るアイテムが変わる。下位ほど強い
const ITEM_TABLE=[
  {d:0,t:{trap:34,ball:26,coin:28,bomb:8,trap3:4}},
  {d:45,t:{trap:16,ball:20,homing:18,coin:8,dash:20,bomb:10,ball3:8}},
  {d:110,t:{homing:24,dash:20,dash3:20,ball3:10,homing3:8,star:7,missile:5,bomb:6}},
  {d:200,t:{dash3:28,star:20,homing3:14,missile:11,rocket:12,thunder:4,homing:8,bomb:3}},
  {d:1e9,t:{rocket:32,star:24,dash3:20,missile:10,thunder:8,homing3:6}},
];
const TRI={trap3:'trap',ball3:'ball',homing3:'homing'};
function pickW(t){let tot=0;for(const i in t)tot+=t[i];let r=Math.random()*tot;for(const i in t){r-=t[i];if(r<=0)return i;}for(const i in t)return i;}
function leaderProg(){let b=-1e9;for(const o of race.karts)if(!o.finished)b=Math.max(b,o.prog);return b===-1e9?0:b;}
function rollItem(k){if(race.battle)return pickW({trap:20,ball:26,homing:16,dash:14,star:8,bomb:12,ball3:4});
  if(race.karts.length===1)return'dash';
  const gap=Math.max(0,(leaderProg()-k.prog)*STEP);let row=ITEM_TABLE[0];
  if(k.rank>0){for(let i=1;i<ITEM_TABLE.length;i++){row=ITEM_TABLE[i];if(gap<=ITEM_TABLE[i].d)break;}if(k.rank===race.karts.length-1&&row===ITEM_TABLE[1])row=ITEM_TABLE[2];}
  const t=Object.assign({},row.t);if(race.t<12)delete t.rocket;if((race.thunderT||0)>race.t){delete t.thunder;}
  for(const o of race.karts)if(o!==k&&(o.item==='thunder'||o.nextItem==='thunder'&&o.roulT>0))delete t.thunder;
  const it=pickW(t);if(it==='thunder')race.thunderT=race.t+25;return it;}
let race=null;
const PTS=[15,12,10,9,8,7,6,5,4,3,2,1];
function newKart(i,charIdx,human,frame){frame=frame||0;const ch=CHARS[charIdx];const st=kartStats(charIdx,frame);
  return{i,charIdx,ch,human:human!=null,pi:human!=null?human:-1,x:0,z:0,y:0,vy:0,yaw:0,visYaw:0,camYaw:0,speed:0,steerSm:0,grounded:true,
    spd:0.914+0.028*st.spd,acc:8.5+st.acc*2.6,hnd:0.84+0.065*st.hnd,wgt:st.wgt,frame:frame||0,st:{off:st.off,mtMul:.84+.065*st.mt,offMul:.38+.05*st.off,gl:st.gl,wat:st.wat,ice:st.ice},
    drift:0,ddir:0,charge:0,mt:0,hop:false,boostT:0,boostPow:0,spinT:0,spinA:0,squashT:0,shrinkT:0,starT:0,vx:0,vz:0,
    coins:0,item:null,itemN:0,roulT:0,roulShow:'dash',holding:false,rampAir:false,trick:false,trickT:0,
    idx:0,prog:0,lap:0,lapMax:0,finished:false,ftime:0,lapStart:0,laps:[],slipT:0,wrongT:0,rank:0,padCd:0,offroad:false,
    startPress:null,respawnT:0,falling:false,fallT:0,burnT:0,auto:human==null,msgT:0,msg:'',hitT:0,br:null,bi:0,rocketT:0,dirt:false,gl:0,glT:0,sub:false,orb:null,orbA:0,item2:null,item2N:0,lookB:false,stat:{hit:0,mt:0,trick:0,item:0,top:0,used:0},
    ai:{lane:(Math.random()-.5)*.7,laneT:0,itemT:1+Math.random()*2,holdT:0,skill:.97+Math.random()*.03,driftHold:false,mistakeT:0,cutLap:-9,cut:false,wob:0,wobT:3}};}
function startRace(cfg){// cfg: {course, cc, players:[{dev,char}], mode, grid}
  const battle=cfg.mode==='battle';const def=battle?ARENAS[cfg.arena||0]:COURSES[cfg.course];
  const tr=buildTrack(battle?0:cfg.course,{def,noBoxes:cfg.mode==='ta',mirror:!!CC[cfg.cc].mirror&&!battle});
  const karts=[];const humans=cfg.players;const n=cfg.mode==='ta'?1:battle?(cfg.n||8):(cfg.n||12);
  let order=cfg.grid; // array of char indices in grid order (front to back), humans flagged
  if(!order){const used=new Set(humans.map(h=>h.char));const cpus=[];for(let c=0;c<CHARS.length;c++)if(!used.has(c))cpus.push(c);
    while(cpus.length+humans.length<n)cpus.push((Math.random()*CHARS.length)|0);cpus.sort(()=>Math.random()-.5);
    order=[...cpus.slice(0,n-humans.length).map(c=>({char:c,frame:packP(Math.random()*KARTS.length,Math.random()*TIRES.length,Math.random()*GLIDERS.length)})),...humans.map((h,pi)=>({char:h.char,pi,frame:h.frame||0}))];}
  order.forEach((o,gi)=>{const k=newKart(gi,o.char,o.pi,o.pi!=null&&humans[o.pi]?humans[o.pi].frame||0:o.frame);k.rid=o.rid;karts.push(k);});
  const S=tr.S,N=tr.N;karts.forEach((k,gi)=>{const back=6+gi*5.5;const si=(N-Math.round(back/STEP)+N)%N;const s=S[si];const lat=(gi%2?1:-1)*s.w*.38;
    k.x=s.x+s.nx*lat;k.z=s.z+s.nz*lat;k.y=s.y;k.camY=s.y;k.yaw=k.visYaw=k.camYaw=s.yaw;k.idx=si;k.prog=-(N-si);k.lap=0;k.lapMax=0;
    if(cfg.mode==='ta'){k.item='dash3';k.itemN=3;}
    if(battle){const Ro=def.R+def.w,a=gi/karts.length*Math.PI*2+.3;k.x=Math.cos(a)*Ro*.74;k.z=Math.sin(a)*Ro*.74;k.yaw=k.visYaw=k.camYaw=Math.atan2(-k.x,-k.z);k.y=0;k.balloons=3;k.hits=0;k.out=false;}});
  race={cpuLv:cfg.cpuLv!=null?cfg.cpuLv:1,cfg,track:tr,karts,humans:karts.filter(k=>k.human).sort((a,b)=>a.pi-b.pi),haz:[],parts:[],cd:4.0,t:0,phase:'count',endT:0,flash:0,cc:CC[cfg.cc],finalPlayed:false,lastBeep:5,
    order:karts.slice(),acc:0,rec:[],ghost:null,bestT:0,battle,timeLimit:180,outOrder:[],skids:[],introT:0,introLen:battle?3.6:5.6};
  if(cfg.noIntro){race.phase='count';}else race.phase='intro';
  if(battle)karts.forEach(k=>{k.idx=nearestIdx(k.x,k.z);});
  race.humans.forEach(h=>{const p=cfg.players[h.pi];h.assist=!!(p&&p.assist);});
  if(cfg.mode==='ta'){race.ghost=cfg.ghost||null;race.bestT=cfg.bestT||0;}
  race.humans.forEach(h=>h.device=cfg.players[h.pi].dev);
  H.engineStart(race);}

function nearestIdx(x,z){const S=race.track.S;let best=1e18,bi=0;for(let i=0;i<S.length;i++){const d=(S[i].x-x)**2+(S[i].z-z)**2;if(d<best){best=d;bi=i;}}return bi;}
function trackLocal(k){const S=race.track.S,N=race.track.N;let best=1e18,bi=k.idx;const RW=race.battle?(N>>1):24;for(let o=-RW;o<=RW;o++){const i=((k.idx+o)%N+N)%N;const s=S[i];const d=(s.x-k.x)**2+(s.z-k.z)**2;if(d<best){best=d;bi=i;}}
  let delta=bi-k.idx;if(delta<-N/2)delta+=N;if(delta>N/2)delta-=N;k.prog+=delta;k.idx=bi;const s=S[bi];return(k.x-s.x)*s.nx+(k.z-s.z)*s.nz;}

function boost(k,t,pow){k.boostT=Math.max(k.boostT,t);k.boostPow=Math.max(pow||1,k.boostT>0?k.boostPow:0);}
function hitKart(k,kind,src){if(k.remote||k.starT>0||k.out)return false;if(k.spinT>0&&kind!=='explode')return false;
  if(k.orb&&kind!=='explode'&&kind!=='thunder'&&kind!=='obs'){k.orb.n--;if(k.orb.n<=0)k.orb=null;burst(k.x,k.y+1,k.z,[1,1,1],10,6);if(k.human)sfx('guard',0,k);kRumble(k,.3,.5,120);return true;}
  if(k.holding&&kind!=='explode'&&kind!=='thunder'){if(k.human)sfx('guard',0,k);k.holding=false;k.item=null;k.itemN=0;burst(k.x,k.y+1,k.z,[1,1,1],10,6);kRumble(k,.3,.5,120);return true;}
  if(src&&src.owner&&src.owner!==k){src.owner.stat.hit++;if(src.owner.human&&!race.battle){src.owner.popT=.9;src.owner.popTxt='命中！';sfx('hitok',0,src.owner);}if(race.battle)src.owner.hits=(src.owner.hits||0)+1;}
  k.gl=0;k.spinT=kind==='explode'?1.7:kind==='squash'?1.1:1.2;k.speed*=kind==='squash'?.4:.25;k.drift=0;k.charge=0;k.boostT=0;k.trick=false;
  if(kind==='explode'){k.vy=9;k.grounded=false;}if(kind==='squash')k.squashT=1.4;
  const lose=Math.min(3,k.coins);k.coins-=lose;for(let i=0;i<lose;i++)part(k.x,k.y+1.5,k.z,(Math.random()-.5)*8,7+Math.random()*3,(Math.random()-.5)*8,1,[1,.82,.15],.5,1);
  k.hitT=.4;if(k.human)sfx(kind==='explode'?'explode':'hit');kRumble(k,kind==='explode'?1:.75,.6,kind==='explode'?500:320);
  if(race.battle)popBalloon(k);return true;}
function kRumble(k,s,w,ms){if(k.human&&k.device)H.kr(k.device,s,w,ms);}
function popBalloon(k){if(k.out||!(k.balloons>0))return;k.balloons--;const c=hex(k.ch.col);burst(k.x,k.y+3,k.z,c,16,8);sfx('pop');
  if(k.balloons<=0){k.out=true;k.outT=race.t;race.outOrder.push(k);k.item=null;k.itemN=0;k.holding=false;k.roulT=0;if(k.human){k.msg='脱落…';k.msgT=99;}
    for(const h of race.humans)if(h!==k&&!h.out){h.msg=k.ch.name+' 脱落！';h.msgT=1.6;}}}

// ============ particles ============

// ============ AI ============
function aheadS(k,la){const tr=race.track,N=tr.N,br=k.br;if(br){const j=k.bi+la;if(j<br.N)return br.S[Math.max(0,j)];return tr.S[(br.ib+(j-br.N)+N)%N];}return tr.S[(k.idx+la+N)%N];}
function forkRel(k){const br=race.track.br;if(!br||k.br)return null;const N=race.track.N;let rel=k.idx-br.ia;if(rel<-N/2)rel+=N;if(rel>N/2)rel-=N;return rel;}
function aiInput(k){const tr=race.track,S=tr.S,N=tr.N,a=k.ai,L=CPU_LV[race.cpuLv];const sp=Math.abs(k.speed);const inp={steer:0,accel:true,brake:false,drift:false,item:false,aimY:0,pressed:{}};
  a.laneT-=1/120;if(a.laneT<=0){a.laneT=1.5+Math.random()*3;a.lane=clamp(a.lane+(Math.random()-.5)*.6,-.55,.55);}
  const cur=kS(k);const ice=cur.ice||aheadS(k,12).ice;const la=k.br?Math.round((6+sp*.3)/STEP):Math.round((9+sp*.5)/STEP)+(ice?6:0);
  // shortcut decision (once per lap)
  const br=tr.br;const rel=forkRel(k);let t=aheadS(k,la),lane=lerp(a.lane*t.w*(t.open||t.canyon?.55:1),(t.rl||0)+a.lane*2.2,L.line)*(ice?.4:1);
  if(k.br)lane=a.lane*t.w*.25;
  if(br&&rel!==null){if(rel>-60&&rel<-8&&a.cutLap!==k.lapMax){a.cutLap=k.lapMax;let p=L.cut;if(br.kind==='dirt'){const it=k.item;p=(it==='dash'||it==='dash3'||it==='star'||it==='rocket'||k.rocketT>0)&&k.roulT<=0?Math.min(1,L.cut+.3):0;}a.cut=Math.random()<p;}
    if(a.cut&&a.cutLap===k.lapMax&&rel>=-la-2&&rel<=FORK+4){t=br.S[clamp(rel+la,0,br.N-1)];lane=0;}}
  const tx=t.x+t.nx*lane,tz=t.z+t.nz*lane;
  const want=Math.atan2(tx-k.x,tz-k.z);const diff=angDiff(k.yaw,want);inp.steer=clamp(-diff*2.6,-1,1);
  if(L.mist){a.wobT-=1/120;if(a.wobT<=0){a.wobT=2+Math.random()*5;a.wob=Math.random()<.5*L.mist?(Math.random()-.5)*1.2:0;}inp.steer=clamp(inp.steer+a.wob*.5,-1,1);}
  const far=aheadS(k,Math.round(26/STEP)+12);const curv=angDiff(cur.yaw,far.yaw);
  const cc=race.cc,dr=cc.drift*L.drift;
  if(k.drift===2){inp.drift=Math.abs(curv)>.18&&!(k.charge>2.6&&Math.abs(curv)<.4)&&Math.sign(-curv)===k.ddir;if(Math.abs(diff)>.9)inp.drift=false;}
  else if(k.grounded&&sp>15&&Math.abs(curv)>.5&&!cur.open&&!aheadS(k,8).open&&!k.br){if(Math.random()<dr*.06){inp.drift=true;inp.pressed.drift=true;}}
  if(k.rampAir&&!k.trick&&Math.random()<dr*.08)inp.pressed.drift=true;
  if(k.drift===1){inp.drift=true;inp.steer=-Math.sign(curv);}
  if(Math.abs(diff)>1.3&&sp>14)inp.brake=true;
  if(ice&&k.drift!==2){if(Math.abs(curv)>.35&&sp>race.cc.v*.78)inp.accel=false;if(Math.abs(diff)>.55&&sp>race.cc.v*.7)inp.brake=true;}
  {const ld=k.lastD||0,ow=cur.open||aheadS(k,6).open;if(ow&&!cur.fw&&Math.abs(ld)>cur.w*(k.br?.55:.7)){inp.steer=clamp(inp.steer-Math.sign(ld)*.7,-1,1);if(sp>race.cc.v*.75)inp.accel=false;if(k.drift===2&&Math.sign(-ld)!==k.ddir)inp.drift=false;}}
  // items
  if(k.orb){a.itemT-=1/120;if(a.itemT<=0){a.itemT=L.item*(.6+Math.random()*1.6);const f=findAhead(k,k.orb.ty==='trap'?0:55,.06),b=behind(k,16);if(f||b){inp.item=true;inp.pressed.item=true;inp.aimY=f&&k.orb.ty!=='trap'?0:1;}}}
  if(k.item&&k.roulT<=0){a.itemT-=1/120;
    if(k.holding){a.holdT-=1/120;inp.item=true;if(k.item==='bomb'){inp.item=false;inp.aimY=a.back?1:0;a.back=0;}else if(a.holdT<=0){inp.item=false;const ahead=findAhead(k,45,.25);if(k.item==='ball'&&ahead)inp.aimY=0;else inp.aimY=1;}}
    else if(a.itemT<=0){a.itemT=L.item*(.5+Math.random());const it=k.item;let use=false;
      if(it==='dash'||it==='dash3')use=Math.abs(curv)<.35||k.offroad||(k.br&&k.br.kind==='dirt');
      else if(it==='rocket')use=Math.abs(curv)<.6&&!k.br;
      else if(TRI[it])use=true;
      else if(it==='bomb'){const f=findAhead(k,40,.12);if(f){use=true;}else if(behind(k,22)){use=true;a.holdT=.12;a.back=1;}}
      else if(it==='trap'||it==='ball'){if(it==='ball'&&(findAhead(k,60,.35)||Math.random()<.35)){use=true;}else{use=true;a.holdT=.5+Math.random()*1.8;}}
      else if(it==='homing')use=k.rank>0||Math.random()<.3;
      else if(it==='star')use=k.rank>0||Math.random()<.25;
      else use=true;
      if(br&&rel!==null&&br.kind==='dirt'&&a.cut&&a.cutLap===k.lapMax&&rel>-40&&rel<FORK&&(it==='dash'||it==='dash3'))use=false; // keep it for the dirt
      if(use){inp.item=true;inp.pressed.item=true;if(a.holdT>0&&(it==='trap'||it==='ball'||it==='bomb'))k._willHold=true;}}}
  return inp;}
function behind(k,dist){const fx=Math.sin(k.yaw),fz=Math.cos(k.yaw);for(const o of race.karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z,d=Math.hypot(dx,dz);if(d<dist&&d>2&&(dx*fx+dz*fz)/d<-.8)return o;}return null;}
function rocketInput(k){const sp=Math.abs(k.speed);const t=aheadS(k,Math.round((10+sp*.45)/STEP));const want=Math.atan2(t.x-k.x,t.z-k.z);
  return{steer:clamp(-angDiff(k.yaw,want)*2.8,-1,1),accel:true,brake:false,drift:false,item:false,aimY:0,pressed:{}};}
function findAhead(k,dist,cone){const fx=Math.sin(k.yaw),fz=Math.cos(k.yaw);for(const o of race.karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z;const d=Math.hypot(dx,dz);if(d<dist&&d>2&&(dx*fx+dz*fz)/d>1-cone)return o;}return null;}

// ============ kart step ============
function stepKart(k,inp,dt){const tr=race.track;const racing=race.phase==='race';const sp=Math.abs(k.speed);
  // timers
  k.boostT=Math.max(0,k.boostT-dt);k.starT=Math.max(0,k.starT-dt);k.shrinkT=Math.max(0,k.shrinkT-dt);k.squashT=Math.max(0,k.squashT-dt);k.hitT=Math.max(0,k.hitT-dt);
  k.padCd=Math.max(0,k.padCd-dt);k.popT=Math.max(0,(k.popT||0)-dt);k.rankFx=Math.max(0,(k.rankFx||0)-dt);k.bumpCd=Math.max(0,(k.bumpCd||0)-dt);k.msgT=Math.max(0,k.msgT-dt);k.burnT=Math.max(0,k.burnT-dt);
  if(k.spinT>0){k.spinT-=dt;k.spinA+=dt*14;}else k.spinA=0;
  if(k.roulT>0){k.roulT-=dt;if(k.human&&Math.floor(k.roulT*12)!==Math.floor((k.roulT+dt)*12)){const ks=Object.keys(ITEMS);k.roulShow=ks[(Math.random()*ks.length)|0];sfx('tick');}
    if(k.roulT<=0){k.item=k.nextItem;k.itemN=k.item==='dash3'?3:1;k.stat.item++;if(k.human)sfx('got');}}
  if(k.out){k.speed=approach(k.speed,0,dt*25);k.spinA+=dt*2;const fx0=Math.sin(k.yaw),fz0=Math.cos(k.yaw);k.x+=fx0*k.speed*dt;k.z+=fz0*k.speed*dt;return;}
  if(k.respawnT>0){k.respawnT-=dt;k.speed=0;k.vx=k.vz=0;const s=kS(k);k.y=s.y+Math.max(0,k.respawnT)*3;k.grounded=k.respawnT<=0;k.vy=0;if(k.respawnT<=0)k.y=s.y;return;}
  const ctl=racing&&k.spinT<=0&&k.burnT<=0;
  // start phase
  if(!racing){if(race.phase==='count'){if(inp.accel&&k.startPress===null)k.startPress=race.cd;if(!inp.accel&&k.human)k.startPress=null;}
    k.speed=0;return;}
  // max speed
  if(k.rocketT>0){k.rocketT-=dt;k.starT=Math.max(k.starT,.06);k.boostT=Math.max(k.boostT,.08);if(Math.random()<.9)part(k.x-Math.sin(k.yaw)*2.2,k.y+.8,k.z-Math.cos(k.yaw)*2.2,(Math.random()-.5)*2,1,(Math.random()-.5)*2,.35,[1,.55+Math.random()*.3,.15],.55,0);}
  let maxS=race.cc.v*k.spd*(1+.0075*k.coins);if(!k.human||k.auto){maxS*=race.cc.ai*CPU_LV[race.cpuLv].pace*k.ai.skill*rubber(k);}
  if(k.shrinkT>0)maxS*=.7;if(k.starT>0)maxS*=1.14;if(k.boostT>0)maxS*=1+.32*k.boostPow;
  if(k.rocketT>0)maxS=race.cc.v*1.72;const offPen=k.offroad&&k.grounded&&k.boostT<=0&&k.starT<=0;if(offPen)maxS*=k.dirt?Math.min(1,k.st.offMul+.17):k.st.offMul;if((k.inWater||k.sub)&&k.boostT<=0&&k.starT<=0)maxS*=Math.min(1,(k.sub?.86:.8)+.035*k.st.wat);if(k.gl)maxS*=inp.brake?1.12:1.02;
  if(ctl&&(k.gl||inp.accel&&!inp.brake)){if(k.speed<maxS)k.speed=Math.min(maxS,k.speed+k.acc*dt*(k.speed<maxS*.4?1.5:1)*(k.speed<0?3:1));else k.speed=approach(k.speed,maxS,dt*(offPen?40:12));}
  else if(ctl&&inp.brake&&!k.gl){if(k.speed>0)k.speed=Math.max(0,k.speed-34*dt);else k.speed=Math.max(-maxS*.3,k.speed-12*dt);}
  else{k.speed=approach(k.speed,0,dt*(k.spinT>0?20:7));if(k.speed>maxS)k.speed=approach(k.speed,maxS,dt*20);}
  if(k.boostT>0&&k.speed<maxS*.97&&k.spinT<=0)k.speed=approach(k.speed,maxS,dt*90);
  // steering
  k.steerSm=approach(k.steerSm,ctl?inp.steer:0,dt*(k.onIce?2.6+2*k.st.ice:7));const turnF=clamp(sp/9,0,1)*(1-.22*clamp((sp-22)/22,0,1));const base=1.85*k.hnd;
  // drift
  if(ctl&&inp.pressed&&inp.pressed.drift&&k.grounded&&!k.rampAir&&sp>7&&k.drift===0){k.drift=1;k.ddir=0;k.vy=(k.vy||0)+4.4;k.grounded=false;k.hop=true;}
  if(k.drift===1&&Math.abs(inp.steer)>.25)k.ddir=Math.sign(inp.steer);
  if(k.drift===2){if(!inp.drift||sp<8||!ctl){if(k.mt>0&&ctl){k.stat.mt+=k.mt;boost(k,[0,.6,1.1,1.7][k.mt]*(k.st?k.st.mtMul:1),[0,1,1.04,1.1][k.mt]);if(k.human){sfx('boost');k.popT=.7;k.popTxt=['','ミニターボ！','スーパーミニターボ！','ウルトラミニターボ！'][k.mt];}kRumble(k,.2*k.mt,.5,90+k.mt*60);}k.drift=0;k.charge=0;k.mt=0;}
    else{k.charge+=dt*(.75+.8*Math.max(0,inp.steer*k.ddir));const lv=k.charge>3.2?3:k.charge>2.0?2:k.charge>.95?1:0;if(lv>k.mt){k.mt=lv;if(k.human)sfx('mt',lv);}
      const sc=[0,[.3,.6,1],[1,.55,.15],[.85,.35,1]][k.mt];if(sc&&Math.random()<.7)for(const sd of[-1,1])part(k.x-Math.sin(k.yaw)*1.2+Math.cos(k.yaw)*sd*.9,k.y+.3,k.z-Math.cos(k.yaw)*1.2-Math.sin(k.yaw)*sd*.9,(Math.random()-.5)*3,2+Math.random()*2,(Math.random()-.5)*3,.22,sc,.13,1);}}
  let turn;if(k.onIce&&k.drift!==2){/* ice: less grip */}if(k.drift===2){const s=clamp(inp.steer*k.ddir,-1,1);turn=k.ddir*lerp(k.assist?-.15:.38,1.42,(s+1)/2)*base*.9;}else turn=k.steerSm*base*turnF;
  if(k.onIce)turn*=.82+.08*k.st.ice;if(!k.grounded&&k.drift!==1)turn*=k.gl?.78:k.sub?.8:.45;if(k.sub)turn*=.94;if(k.spinT>0)turn=0;
  k.yaw-=turn*dt*(k.speed<0?-1:1);
  const vis=k.yaw+(k.drift===2?-k.ddir*.42:0);k.visYaw+=angDiff(k.visYaw,vis)*Math.min(1,dt*10);
  // move
  k.wheelA=(k.wheelA||0)+k.speed*dt/.45;
  const fx=Math.sin(k.yaw),fz=Math.cos(k.yaw);k.x+=(fx*k.speed+k.vx)*dt;k.z+=(fz*k.speed+k.vz)*dt;k.vx*=Math.pow(.02,dt);k.vz*=Math.pow(.02,dt);
  // vertical / surface
  const d=kartLocal(k);k.lastD=d;const br=k.br;const st=kS(k);const W=st.w;let surf=kSurf(k);const fwOpen=st.fw&&(br||st.nw===Math.sign(d));
  const voidHere=!(k.rocketT>0)&&((st.gap&&Math.abs(d)<W+st.off+2)||(st.open&&!fwOpen&&Math.abs(d)>W+st.off+.8));
  const RM=br?br.ramps:tr.ramps,ri=br?k.bi:k.idx;for(const r of RM){let rel=ri-r.i;if(!br&&rel<-tr.N/2)rel+=tr.N;if(rel>=0&&rel<r.L&&Math.abs(d)<W){surf+=r.h*(rel+1)/r.L;}
    if(rel===r.L-1&&Math.abs(d)<W&&k.grounded&&k.speed>10&&k.lastRamp!==race.t){k.lastRamp=race.t;k.vy=r.gl?9+k.speed*.1:7+k.speed*.16;k.grounded=false;k.rampAir=true;k.y=surf;if(r.gl){k.gl=1;k.glT=0;k.drift=0;k.charge=0;k.mt=0;boost(k,1,1.05);if(k.human)sfx('glide',0,k);}if(k.human)sfx('jump');}}
  const along=(fx*st.tx+fz*st.tz)*k.speed;
  if(k.grounded){if(voidHere){k.grounded=false;k.falling=true;}
    else{const nb=o=>br?br.S[clamp(k.bi+o,0,br.N-1)]:tr.S[(k.idx+o+tr.N)%tr.N];const crv=(nb(1).y-2*st.y+nb(-1).y)/(STEP*STEP);
      if(crv*along*along<-30&&Math.abs(along)>12){k.grounded=false;k.vy=st.slope*along;if(Math.abs(along)>18)k.rampAir=true;}else{k.y=surf;k.vy=st.slope*along;}}}
  if(!k.grounded){if(k.gl){k.glT+=dt;const sink=(inp.brake?-10:-4.4)*(1-.13*(k.st.gl-3));k.vy=approach(k.vy,sink,dt*(k.vy>0?20:26));}else k.vy-=(k.sub?11:26)*dt;k.y+=k.vy*dt;
    if((voidHere&&!(k.gl&&k.y>surf-1))||k.falling){k.fallT=(k.fallT||0)+dt;if(k.y<surf-1.5)k.gl=0;if(k.y<surf-1.5)k.falling=true;if(k.falling&&(k.y<surf-14||k.fallT>1.8)){respawn(k);return;}}
    if(!voidHere&&!k.falling&&k.y<=surf){k.y=surf;k.vy=st.slope*along;k.grounded=true;k.fallT=0;if(k.gl){k.gl=0;k.trick=true;k.landT=.4;if(k.human)sfx('land',0,k);}
      if(k.drift===1){if(inp.drift&&k.ddir!==0&&sp>9){k.drift=2;k.charge=0;k.mt=0;}else k.drift=0;}
      if(k.vy<-9||k.rampAir)kRumble(k,.45,.3,110);if(k.trick){boost(k,.75,1);if(k.human)sfx('boost');}k.trick=false;k.rampAir=false;burst(k.x,k.y+.2,k.z,[.85,.85,.85],5,3);}
    else if(!voidHere&&k.falling&&k.y>surf-1.2&&k.y<=surf){k.falling=false;k.y=surf;k.grounded=true;k.fallT=0;k.rampAir=false;}}
  else k.fallT=0;
  if(k.rampAir&&!k.trick&&inp.pressed&&inp.pressed.drift&&ctl){k.trick=true;k.trickT=0;k.stat.trick++;k.trickK=(Math.random()*4)|0;if(k.human)sfx('trick');}
  if(k.trick)k.trickT+=dt;
  // offroad & walls
  k.dirt=!!st.dirt&&Math.abs(d)<=W+.4;k.offroad=(Math.abs(d)>W+.4||k.dirt)&&!st.gap&&!(k.rocketT>0);k.onIce=st.ice&&!k.offroad;k.sub=!!st.deep;k.inWater=st.water&&!k.offroad;
  if(!st.open&&!st.gap&&!fwOpen){const lim=W+st.off-1.3;
  if(Math.abs(d)>lim){const s=st,sg=Math.sign(d);k.x-=s.nx*sg*(Math.abs(d)-lim);k.z-=s.nz*sg*(Math.abs(d)-lim);
    const out=(fx*s.nx+fz*s.nz)*sg;
    if(out>.42&&k.speed>11&&!(k.bumpCd>0)&&k.starT<=0){// hard hit: bounce off the wall (one-shot)
      const bv=k.speed*out*.55;k.vx-=s.nx*sg*bv;k.vz-=s.nz*sg*bv;k.speed*=1-.55*out;k.bumpCd=.45;k.hitT=Math.max(k.hitT,.18);
      k.yaw+=angDiff(k.yaw,s.yaw)*.55;if(k.drift===2&&out>.7){k.drift=0;k.charge=0;k.mt=0;}
      if(k.human)sfx('wall');kRumble(k,.6,.3,120);burst(k.x+s.nx*sg*1.2,k.y+1,k.z+s.nz*sg*1.2,[1,.9,.5],10,7);}
    else if(out>0.05){k.speed*=1-.55*out*Math.min(1,dt*30);k.vx-=s.nx*sg*5*out;k.vz-=s.nz*sg*5*out;if(out>.35&&k.speed>8&&!(k.bumpCd>0)){k.bumpCd=.4;if(k.human)sfx('bump');kRumble(k,.5,.2,90);burst(k.x+s.nx*sg,k.y+1,k.z+s.nz*sg,[1,.9,.5],4,4);}
      k.yaw+=angDiff(k.yaw,s.yaw)*Math.min(1,dt*3*out);}}}
  if(k.offroad&&k.grounded&&sp>6&&Math.random()<.35)part(k.x-fx*1.2,k.y+.3,k.z-fz*1.2,(Math.random()-.5)*2,1.5+Math.random(),(Math.random()-.5)*2,.45,'off',.3,.4);
  if(k.inWater&&k.grounded&&sp>6&&Math.random()<.6)part(k.x-fx*1.2+(Math.random()-.5)*2,k.y+.3,k.z-fz*1.2,(Math.random()-.5)*3,3+Math.random()*2,(Math.random()-.5)*3,.5,[.75,.9,1],.25,1);
  for(const p of tr.pillars){const dx=k.x-p.x,dz=k.z-p.z;const dd=Math.hypot(dx,dz);const mr=p.r+1.25;if(dd<mr&&dd>1e-3){const nx=dx/dd,nz=dz/dd;k.x=p.x+nx*mr;k.z=p.z+nz*mr;const into=-(fx*nx+fz*nz);
      if(into>0){k.speed*=1-.6*into;k.vx+=nx*5*into;k.vz+=nz*5*into;if(into>.4&&k.speed>6&&!(k.bumpCd>0)){k.bumpCd=.4;if(k.human)sfx('bump');kRumble(k,.5,.2,90);}}}}
  if(k.grounded&&!k.offroad&&(k.drift===2||(inp.brake&&sp>16)||(k.onIce&&Math.abs(k.steerSm)>.5&&sp>18)))addSkids(k);else k.skidP=null;
  // boost pads
  if(!br)for(const p of tr.springs){let rel=k.idx-p.i;if(rel<-tr.N/2)rel+=tr.N;if(rel>=-1&&rel<=4&&Math.abs(d-p.o)<3.4&&k.grounded&&k.padCd<=0&&k.speed>4){k.vy=k.sub?9:13.5;k.grounded=false;k.rampAir=true;k.padCd=.7;k.y+=.15;if(k.human)sfx('jump');kRumble(k,.3,.4,100);}}
  for(const p of(br?br.pads:tr.pads)){let rel=(br?k.bi:k.idx)-p.i;if(!br&&rel<-tr.N/2)rel+=tr.N;if(rel>=-1&&rel<=5&&Math.abs(d-p.o)<2.8&&k.grounded&&k.padCd<=0){boost(k,1.0,1.05);k.padCd=.5;if(k.human)sfx('boost');}}
  if(k.boostT>0&&Math.random()<.8){const c=k.boostPow>1?[1,.5,.2]:[1,.7,.2];for(const sd of[-.35,.35])part(k.x-fx*1.7+Math.cos(k.yaw)*sd,.55+k.y,k.z-fz*1.7-Math.sin(k.yaw)*sd,-fx*4,.5,-fz*4,.16,c,.32,0);}
  if(k.starT>0&&Math.random()<.35){const an=Math.random()*6.28;part(k.x+Math.cos(an)*1.4,.5+Math.random()*1.5+k.y,k.z+Math.sin(an)*1.4,Math.cos(an)*2,1.5,Math.sin(an)*2,.35,[[1,.3,.3],[1,1,.3],[.3,1,.5],[.3,.6,1]][(Math.random()*4)|0],.14,0);}
  // laps
  if(!race.battle){const lapNow=Math.floor(k.prog/tr.N)+1;if(lapNow>k.lapMax){k.lapMax=lapNow;if(lapNow>=2){k.laps.push(race.t-k.lapStart);k.lapStart=race.t;}else k.lapStart=race.t;
    k.lap=lapNow;if(lapNow>LAPS&&!k.finished){k.finished=true;k.ftime=race.t;k.auto=true;if(k.human){sfx('finish');}}
    else if(lapNow===LAPS&&k.human){k.msg='さいごの 1周！';k.msgT=2.2;sfx('final');if(!race.finalPlayed){race.finalPlayed=true;H.mul(1.12);}}
    else if(lapNow>=2&&k.human){k.msg=lapNow+'周め';k.msgT=1.6;sfx('lap');}}
  // wrong way
  const s=kS(k);if(k.speed>5&&fx*s.tx+fz*s.tz<-.3)k.wrongT+=dt;else k.wrongT=0;}
  // items use
  if(ctl)handleItem(k,inp);}
// CPUの強さ。ahead/behind=[この距離(m)から効き始め, 何mで最大, 最大で何割]
const CPU_LV=[
  {name:'よわい',pace:.86,drift:.45,item:2.4,cut:.15,mist:1,line:.15,ahead:[5,60,.35],behind:[80,150,.06]},
  {name:'ふつう',pace:.95,drift:.85,item:1.2,cut:.45,mist:.3,line:.6,ahead:[15,85,.25],behind:[45,120,.12]},
  {name:'つよい',pace:1.0,drift:1.15,item:.6,cut:.85,mist:0,line:1,ahead:[35,120,.2],behind:[25,100,.18]}];
function rubber(k){if(race.battle||race.hBest==null)return 1;const L=CPU_LV[race.cpuLv];
  const ga=(k.prog-race.hBest)*STEP;if(ga>0){const a=L.ahead;return 1-clamp((ga-a[0])/a[1],0,1)*a[2];}
  const gb=(race.hWorst-k.prog)*STEP;if(gb>0){const b=L.behind;return 1+clamp((gb-b[0])/b[1],0,1)*b[2];}return 1;}
function handleItem(k,inp){const pr=inp.pressed||{};
  if(k.orb){if(pr.item){throwItem(k,k.orb.ty,inp.aimY);k.orb.n--;if(k.orb.n<=0)k.orb=null;}return;}
  if(!k.item||k.roulT>0)return;const it=k.item;
  if(TRI[it]){if(pr.item){k.orb={ty:TRI[it],n:3};k.item=null;k.itemN=0;if(k.human)sfx('orb',0,k);}return;}
  if(k.holding){if(!inp.item){k.holding=false;throwItem(k,it,inp.aimY);consume(k);}return;}
  if(!pr.item)return;
  if(it==='trap'||it==='ball'||it==='homing'||it==='bomb'){if(k.human||k._willHold){k.holding=true;k._willHold=false;return;}throwItem(k,it,inp.aimY);consume(k);return;}
  useItem(k,it);consume(k);}
function consume(k){k.itemN--;if(k.itemN<=0){k.item=null;k.itemN=0;}}
function useItem(k,it){k.stat.used++;if(it==='dash'||it==='dash3'){boost(k,1.35,1.18);k.speed=Math.max(k.speed,race.cc.v*1.12);if(k.human)sfx('boost');}
  else if(it==='rocket'){k.rocketT=3.4;k.spinT=0;k.squashT=0;k.shrinkT=0;if(k.human){sfx('boost');k.popT=1;k.popTxt='ロケット！';}}
  else if(it==='star'){k.starT=7.5;boost(k,.5,1);if(k.human)sfx('star');}
  else if(it==='coin'){k.coins=Math.min(10,k.coins+2);if(k.human)sfx('coin');}
  else if(it==='thunder'){race.flash=.35;sfx('thunder');if(race.net)H.send({ty:'th',src:k.rid});for(const o of race.karts)if(o!==k&&!o.remote&&o.starT<=0){if(o.item&&o.roulT<=0){o.item=null;o.itemN=0;}o.holding=false;o.orb=null;hitKart(o,'thunder');o.shrinkT=5.5-o.rank*.2;}}
  else if(it==='missile'){const S=race.track.S;addHaz({type:'missile',x:k.x,z:k.z,y:k.y+4,vx:0,vz:0,vy:0,life:30,owner:k,age:0,idx:k.idx,target:null});if(k.human)sfx('throw');}}
function throwItem(k,it,aim){const fx=Math.sin(k.yaw),fz=Math.cos(k.yaw);const fwd=it==='trap'||(it==='bomb'&&aim>0)?aim<0:aim<=0;if(k.human)sfx('throw');
  if(it==='trap'){if(fwd)addHaz({type:'trap',x:k.x+fx*2.5,z:k.z+fz*2.5,y:k.y+1.5,vx:fx*(k.speed+14),vz:fz*(k.speed+14),vy:9,life:60,owner:k,age:0,idx:k.idx});
    else addHaz({type:'trap',x:k.x-fx*2.6,z:k.z-fz*2.6,y:k.y+.6,vx:0,vz:0,vy:0,life:60,owner:k,age:0,idx:k.idx});return;}
  if(it==='bomb'){const d=fwd?1:-1;addHaz({type:'bomb',x:k.x+fx*2.8*d,z:k.z+fz*2.8*d,y:k.y+1.6,vx:fwd?fx*(k.speed+17):-fx*3+fx*k.speed*.4,vz:fwd?fz*(k.speed+17):-fz*3+fz*k.speed*.4,vy:fwd?11:5,life:fwd?3.4:4.2,owner:k,age:0,idx:k.idx});return;}
  const v=it==='homing'?48:46;const dir=fwd?1:-1;const h={type:it,x:k.x+fx*2.6*dir,z:k.z+fz*2.6*dir,vx:fx*dir*(v+Math.max(0,k.speed)*(dir>0?1:0)),vz:fz*dir*(v+Math.max(0,k.speed)*(dir>0?1:0)),vy:0,y:k.y,life:it==='homing'?12:10,owner:k,age:0,idx:k.idx,target:null};
  if(it==='homing'&&fwd){h.target=race.battle?((nearestFoe(k)||{}).k||null):race.order[k.rank-1]||null;}addHaz(h);}

function stepHaz(dt){const tr=race.track,S=tr.S,N=tr.N;for(const h of race.haz){h.age+=dt;h.life-=dt;
    // track index
    let best=1e18,bi=h.idx;const RH=race.battle?(N>>1):14;for(let o=-RH;o<=RH;o++){const i=((h.idx+o)%N+N)%N;const d=(S[i].x-h.x)**2+(S[i].z-h.z)**2;if(d<best){best=d;bi=i;}}h.idx=bi;const s0=S[bi];const d0=(h.x-s0.x)*s0.nx+(h.z-s0.z)*s0.nz;const ib=inBranch(h.x,h.z,d0,s0);const s=ib?ib.s:s0;const d=ib?ib.d:d0;const noWall=s.open||(s.fw&&(ib||s.nw===Math.sign(d)));
    const sy=ib?s.y:s.y+(S[(bi+1)%N].y-s.y)*.5;const isVoid=s.gap||(s.open&&Math.abs(d)>s.w+s.off+.5);
    if(h.type!=='missile'&&isVoid&&h.y<=sy+.1){h.vy=(h.vy||0)-26*dt;h.y+=h.vy*dt;if(h.y<sy-10)h.life=0;}
    if(h.type==='trap'){if(h.y>sy||h.vy){h.vy-=26*dt;h.y+=h.vy*dt;h.x+=h.vx*dt;h.z+=h.vz*dt;if(h.y<=sy&&!isVoid){h.y=sy;h.vy=0;h.vx=0;h.vz=0;}}}
    else if(h.type==='bomb'){h.vy-=26*dt;h.y+=h.vy*dt;h.x+=h.vx*dt;h.z+=h.vz*dt;if(h.y<=sy&&!isVoid){h.y=sy;h.vy=Math.abs(h.vy)>5?-h.vy*.35:0;h.vx*=Math.pow(.05,dt*3);h.vz*=Math.pow(.05,dt*3);}
      const lim=s.w+s.off-.8;if(!noWall&&Math.abs(d)>lim){const sg=Math.sign(d);const vn=h.vx*s.nx+h.vz*s.nz;if(vn*sg>0){h.vx-=1.6*vn*s.nx;h.vz-=1.6*vn*s.nz;}h.x-=s.nx*sg*(Math.abs(d)-lim);h.z-=s.nz*sg*(Math.abs(d)-lim);}
      let boom=h.life<=0;if(h.age>.45&&!h.remote)for(const k of race.karts)if(!k.out&&!k.remote&&(k!==h.owner||h.age>1.2)&&(k.x-h.x)**2+(k.z-h.z)**2<7.5&&Math.abs(k.y-h.y)<2.5)boom=true;if(boom){h.life=0;if(race.net)H.send({ty:'hx',id:h.id,b:1});explode(h.x,h.z,h.owner,h.y,1);}}
    else if(h.type==='ball'){h.x+=h.vx*dt;h.z+=h.vz*dt;if(!isVoid)h.y=sy;const lim=s.w+s.off-.8;if(!noWall&&Math.abs(d)>lim){const sg=Math.sign(d);const vn=h.vx*s.nx+h.vz*s.nz;if(vn*sg>0){h.vx-=2*vn*s.nx;h.vz-=2*vn*s.nz;}h.x-=s.nx*sg*(Math.abs(d)-lim);h.z-=s.nz*sg*(Math.abs(d)-lim);}}
    else if(h.type==='homing'){let tx,tz;if(race.battle&&(!h.target||h.target.out)){const f=nearestFoe(h.owner);h.target=f?f.k:null;}const t=h.target;if(t&&!t.finished&&!t.out&&Math.hypot(t.x-h.x,t.z-h.z)<(race.battle?90:32)){tx=t.x;tz=t.z;}else{const a=S[(bi+7)%N];tx=a.x;tz=a.z;}
      if(!isVoid)h.y=sy;const sp=Math.hypot(h.vx,h.vz)||48;const ang=Math.atan2(tx-h.x,tz-h.z);const cur=Math.atan2(h.vx,h.vz);const na=cur+clamp(angDiff(cur,ang),-4*dt,4*dt);h.vx=Math.sin(na)*sp;h.vz=Math.cos(na)*sp;h.x+=h.vx*dt;h.z+=h.vz*dt;
      const lim=s.w+s.off-.8;if(!noWall&&Math.abs(d)>lim){const sg=Math.sign(d);h.x-=s.nx*sg*(Math.abs(d)-lim);h.z-=s.nz*sg*(Math.abs(d)-lim);}}
    else if(h.type==='missile'){const lead=race.order.find(k=>!k.finished)||race.order[0];h.target=lead;let gap=lead.idx-bi;if(gap<0)gap+=N;
      if(gap*STEP<34&&h.age>.6){const ang=Math.atan2(lead.x-h.x,lead.z-h.z);const sp=78;h.x+=Math.sin(ang)*sp*dt;h.z+=Math.cos(ang)*sp*dt;h.y=approach(h.y,lead.y+1,dt*12);
        if(Math.hypot(lead.x-h.x,lead.z-h.z)<2.5){h.life=0;explode(h.x,h.z,h.owner,h.y);}}
      else{const a=S[(bi+5)%N];const ang=Math.atan2(a.x-h.x,a.z-h.z);const sp=80;h.x+=Math.sin(ang)*sp*dt;h.z+=Math.cos(ang)*sp*dt;h.y=approach(h.y,s.y+6,dt*10);h.yaw=ang;}
      if(Math.random()<.5)part(h.x,h.y,h.z,0,.5,0,.3,[1,.6,.2],.35,0);}}
  for(const h of race.haz){if(h.type!=='ball'&&h.type!=='homing')continue;for(const p of tr.pillars){const dx=h.x-p.x,dz=h.z-p.z;const dd=Math.hypot(dx,dz);if(dd<p.r+.8&&dd>1e-3){const nx=dx/dd,nz=dz/dd;h.x=p.x+nx*(p.r+.8);h.z=p.z+nz*(p.r+.8);const vn=h.vx*nx+h.vz*nz;if(vn<0){h.vx-=2*vn*nx;h.vz-=2*vn*nz;}}}}
  // collisions
  for(const h of race.haz){if(h.life<=0)continue;for(const k of race.karts){if(h.type==='missile'||h.type==='bomb'||k.out||k.remote)continue;if(k===h.owner&&h.age<.5)continue;if(Math.abs(k.y-h.y)>2.2)continue;
      const r=k.shrinkT>0?1.3:1.9;if((k.x-h.x)**2+(k.z-h.z)**2<r*r){h.life=0;if(race.net&&h.id)H.send({ty:'hx',id:h.id});if(k.starT>0){burst(h.x,1,h.z,[1,1,1],8,6);continue;}hitKart(k,h.type,h);burst(h.x,h.y+1,h.z,h.type==='trap'?[.6,.6,.7]:h.type==='ball'?[.2,.8,.5]:[1,.3,.3],12,8);break;}}}
  for(let i=0;i<race.haz.length;i++)for(let j=i+1;j<race.haz.length;j++){const a=race.haz[i],b=race.haz[j];if(a.life<=0||b.life<=0||a.type==='missile'||b.type==='missile'||a.type==='bomb'||b.type==='bomb')continue;
    if((a.x-b.x)**2+(a.z-b.z)**2<2.4){a.life=b.life=0;burst(a.x,1,a.z,[1,1,1],10,6);}}
  // held items shield vs projectiles handled in hitKart
  race.haz=race.haz.filter(h=>h.life>0);}
function explode(x,z,owner,y,small){y=y||0;sfx('explode',0,{x,y,z});H.boom&&H.boom(x,y,z);
  race.blast={x,z,y,t:.6};for(const k of race.karts)if(Math.hypot(k.x-x,k.z-z)<7&&Math.abs(k.y-y)<5)hitKart(k,'explode',{owner});}

function kartCollisions(){const K=race.karts;for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i],b=K[j];if(a.out||b.out)continue;if(Math.abs(a.y-b.y)>1.6)continue;
  const ra=a.shrinkT>0?.75:1.25,rb=b.shrinkT>0?.75:1.25;const dx=b.x-a.x,dz=b.z-a.z;const d=Math.hypot(dx,dz);const md=ra+rb;if(d>=md||d<1e-4)continue;
  const nx=dx/d,nz=dz/d,ov=md-d;const wa=a.shrinkT>0?.5:a.wgt,wb=b.shrinkT>0?.5:b.wgt;const ta=wb/(wa+wb),tb=wa/(wa+wb);
  a.x-=nx*ov*ta;a.z-=nz*ov*ta;b.x+=nx*ov*tb;b.z+=nz*ov*tb;const rel=Math.abs(a.speed-b.speed)*.2+3;a.vx-=nx*rel*ta*1.6;a.vz-=nz*rel*ta*1.6;b.vx+=nx*rel*tb*1.6;b.vz+=nz*rel*tb*1.6;
  if(a.starT>0&&b.starT<=0)hitKart(b,'star');else if(b.starT>0&&a.starT<=0)hitKart(a,'star');
  else if(a.shrinkT>0&&b.shrinkT<=0&&b.speed>6)hitKart(a,'squash');else if(b.shrinkT>0&&a.shrinkT<=0&&a.speed>6)hitKart(b,'squash');
  if((a.human||b.human)&&rel>4.5)sfx('bump');}}

function orbs(dt){for(const k of race.karts){if(!k.orb)continue;k.orbA+=dt*3.4;if(k.remote)continue;const n=k.orb.n;for(let i=0;i<n;i++){const a=k.orbA+i/n*Math.PI*2,ox=k.x+Math.cos(a)*2.7,oz=k.z+Math.sin(a)*2.7;
    for(const o of race.karts){if(o===k||o.out||Math.abs(o.y-k.y)>2)continue;if((o.x-ox)**2+(o.z-oz)**2<2.2&&!(o.spinT>0)){if(o.remote){if(race.net)H.send({ty:'hit',v:o.rid,kind:k.orb.ty});}else hitKart(o,k.orb.ty,{owner:k});k.orb.n--;if(k.orb.n<=0){k.orb=null;}break;}}if(!k.orb)break;}}}
function pickups(){const tr=race.track;for(const k of race.karts){if(k.out)continue;
  if(k.remote){for(const b of tr.boxes)if(b.t<=0&&(k.x-b.x)**2+(k.z-b.z)**2<5.3&&Math.abs(k.y-b.y)<3){b.t=1.6;burst(b.x,b.y+1.2,b.z,[1,1,1],12,7);}for(const c of tr.coins)if(c.t<=0&&(k.x-c.x)**2+(k.z-c.z)**2<3.6&&Math.abs(k.y-c.y)<3)c.t=9;continue;}
  for(const b of tr.boxes){if(b.t>0)continue;if((k.x-b.x)**2+(k.z-b.z)**2<5.3&&Math.abs(k.y-b.y)<3){b.t=1.6;burst(b.x,b.y+1.2,b.z,[1,1,1],12,7);
      if(!k.item&&k.roulT<=0&&!k.holding&&!k.orb){k.nextItem=rollItem(k);k.roulT=k.human?1.4:.8;if(k.human)sfx('box');}}}
  for(const c of tr.coins){if(c.t>0)continue;if((k.x-c.x)**2+(k.z-c.z)**2<3.6&&Math.abs(k.y-c.y)<3){c.t=9;k.coins=Math.min(10,k.coins+1);if(k.human)sfx('coin');burst(c.x,c.y+1,c.z,[1,.85,.2],6,4);}}}}

function slipstream(dt){for(const k of race.karts){if(k.speed<16||!k.grounded){k.slipT=0;continue;}const fx=Math.sin(k.yaw),fz=Math.cos(k.yaw);let on=false;
  for(const o of race.karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z;const d=Math.hypot(dx,dz);if(d>3&&d<24&&(dx*fx+dz*fz)/d>.975){on=true;break;}}
  if(on){k.slipT+=dt;if(Math.random()<.4)part(k.x+(Math.random()-.5)*3,k.y+1+Math.random(),k.z+(Math.random()-.5)*3,-fx*30,0,-fz*30,.15,[1,1,1],.12,0);
    if(k.slipT>1.5){boost(k,1.0,1.05);k.slipT=0;if(k.human)sfx('boost');}}else k.slipT=Math.max(0,k.slipT-dt*2);}}

function computeRanks(){if(race.battle){race.order=race.karts.slice().sort((a,b)=>{if(a.out!==b.out)return a.out?1:-1;if(!a.out)return b.balloons-a.balloons;return b.outT-a.outT;});race.order.forEach((k,i)=>k.rank=i);return;}
  race.order=race.karts.slice().sort((a,b)=>{if(a.finished&&b.finished)return a.ftime-b.ftime;if(a.finished)return-1;if(b.finished)return 1;return b.prog-a.prog;});
  race.order.forEach((k,i)=>{if(race.phase==='race'&&k.human&&!k.finished&&k.rank!==i&&k.rank!=null){if(!(k.rankCd>race.t)){sfx(i<k.rank?'rankUp':'rankDown');k.rankCd=race.t+.25;}k.rankFx=.35;}k.rank=i;});}

function stepRace(dt){race.flash=Math.max(0,race.flash-dt);if(race.blast){race.blast.t-=dt;if(race.blast.t<=0)race.blast=null;}
  const tr=race.track;for(const b of tr.boxes){b.t=Math.max(0,b.t-dt);b.ph+=dt;}for(const c of tr.coins)c.t=Math.max(0,c.t-dt);
  if(race.phase==='intro'){race.introT+=dt;if(race.introT>=race.introLen)race.phase='count';}
  else if(race.phase==='count'){const prev=race.cd;race.cd-=dt;const b=Math.ceil(race.cd);if(b<race.lastBeep&&b>=1&&b<=3){race.lastBeep=b;sfx('count',false);}
    if(race.cd<=0){race.phase='race';sfx('count',true);for(const k of race.karts){const p=k.human?k.startPress:(Math.random()<race.cc.drift*.55?1.8:Math.random()<.5?1.2:Math.random()<.08?2.3:null);
        if(p!==null&&p!==undefined&&(k.human?H.input(k).accel:true)){if(p>2.5){/* 始めから おしっぱなし： ふつうに 出る（損も 得も なし） */}else if(p>2.08){k.burnT=.9;if(k.human){sfx('burn');k.popT=1;k.popTxt='早すぎ！';}}else if(p>1.55){boost(k,1.4,1.12);if(k.human){sfx('boost');k.popT=1;k.popTxt='ロケットスタート！';}}else if(p>.9){boost(k,.6,1);if(k.human){sfx('boost');k.popT=.8;k.popTxt='スタートダッシュ';}}}}}}
  else race.t+=dt;
  {let hb=-1e9,hw=1e9;for(const k of race.karts)if((k.human||k.remote)&&!k.finished){hb=Math.max(hb,k.prog);hw=Math.min(hw,k.prog);}race.hBest=hb>-1e9?hb:null;race.hWorst=hw<1e9?hw:null;}
  for(const k of race.karts){if(k.remote)continue;let inp=k.auto?(race.battle?aiBattle(k):aiInput(k)):H.input(k);if(!k.auto&&k.assist)inp=applyAssist(k,inp);if(k.rocketT>0&&race.phase==='race')inp=rocketInput(k);stepKart(k,inp,dt);if(k.burnT>0&&Math.random()<.3)part(k.x-Math.sin(k.yaw)*1.6,k.y+.6,k.z-Math.cos(k.yaw)*1.6,(Math.random()-.5)*2,2.5,(Math.random()-.5)*2,.6,[.35,.35,.38],.4,0);}
  stepObs(dt);
  if(race.phase==='race'){kartCollisions();orbs(dt);pickups();slipstream(dt);stepHaz(dt);
    if(race.cfg.mode==='ta'){const k=race.karts[0];if(!k.finished)while(race.rec.length/4*.05<=race.t)race.rec.push(Math.round(k.x*10)/10,Math.round(k.y*10)/10,Math.round(k.z*10)/10,Math.round(k.visYaw*100)/100);}}
  computeRanks();
  if(race.battle){if(!race.net&&race.phase==='race'){const alive=race.karts.filter(k=>!k.out);if(alive.length<=1||race.t>=race.timeLimit||race.humans.every(h=>h.out)){race.endT+=dt;if(race.endT>3)H.end();}}}
  else if(!race.net&&race.phase==='race'&&race.humans.every(h=>h.finished)){race.endT+=dt;if(race.endT>4.5)H.end();}
  if(!race.net&&race.t>900)H.end();}

function stepObs(dt){const tr=race.track;const T=race.phase==='race'?race.t:0;for(const o of tr.obs){const s=tr.S[o.i];const ph=T*Math.PI*2/o.per+o.ph;const lat=Math.sin(ph)*o.amp*s.w;
    o.x=s.x+s.nx*lat;o.z=s.z+s.nz*lat;o.yaw=s.yaw;o.y=s.y+(o.type==='fire'?.8+6*Math.abs(Math.sin(ph*2)):0);o.spin=ph*3;
    if(race.phase!=='race')continue;const r={crab:1.9,block:2.5,fire:1.7,snowball:2.4,hay:2.2,cart:2.4,ice:2.2,ufo:2.4,car:2.6}[o.type];
    for(const k of race.karts){if(Math.abs(k.y-o.y)>(o.type==='fire'?1.6:2.5))continue;if((k.x-o.x)**2+(k.z-o.z)**2<r*r){if(hitKart(k,'obs')){const dx=k.x-o.x,dz=k.z-o.z,l=Math.hypot(dx,dz)||1;k.vx+=dx/l*6;k.vz+=dz/l*6;}}}}}

function respawn(k){if(k.br){const br=k.br;let j=k.bi;if(br.S[j].gap||(br.gapA>0&&j>=br.gapA-1&&j<br.gapA+8))j=Math.max(FORK+1,br.rampI-8);else j=Math.max(0,j-3);k.bi=j;setIdx(k,bMap(br,j));const s=br.S[j];
    k.x=s.x;k.z=s.z;k.y=s.y+4;k.vy=0;k.vx=k.vz=0;k.yaw=k.visYaw=s.yaw;k.speed=0;k.falling=false;k.fallT=0;k.grounded=false;k.respawnT=1.3;k.drift=0;k.charge=0;k.mt=0;k.boostT=0;k.trick=false;k.rampAir=false;k.holding=false;k.gl=0;if(k.human)sfx('back');return;}
  const tr=race.track,N=tr.N;let i=k.idx;if(tr.S[i].gap){while(tr.S[i].gap)i=(i+1)%N;i=(i+2)%N;}else{i=(i-3+N)%N;let g=0;while((tr.S[i].gap||tr.S[i].open&&false)&&g++<40)i=(i-1+N)%N;}
  let delta=i-k.idx;if(delta<-N/2)delta+=N;if(delta>N/2)delta-=N;k.prog+=delta;k.idx=i;const s=tr.S[i];k.x=s.x;k.z=s.z;k.y=s.y+4;k.vy=0;k.vx=k.vz=0;k.yaw=k.visYaw=s.yaw;
  k.speed=0;k.falling=false;k.fallT=0;k.grounded=false;k.respawnT=1.3;k.drift=0;k.charge=0;k.mt=0;k.boostT=0;k.trick=false;k.rampAir=false;k.holding=false;k.gl=0;if(k.human)sfx('back');}

function steerTo(k,lane){const sp=Math.abs(k.speed);const la=Math.round((9+sp*.5)/STEP);const t=aheadS(k,la);const tx=t.x+t.nx*lane*t.w,tz=t.z+t.nz*lane*t.w;
  return clamp(-angDiff(k.yaw,Math.atan2(tx-k.x,tz-k.z))*2.6,-1,1);}
function applyAssist(k,inp){const o=Object.assign({},inp);o.accel=!inp.brake;if(race.battle||race.phase!=='race')return o;
  const st=kS(k);const edge=Math.abs(k.lastD||0)/st.w;const aim=steerTo(k,0);const ahead=aheadS(k,10);
  const fr=forkRel(k),br=race.track.br;if(fr!==null&&fr>-8&&fr<FORK+6&&Math.sign(inp.steer)===br.side&&Math.abs(inp.steer)>.3)return o;
  const danger=st.open||ahead.open||st.gap||ahead.gap;
  if(k.drift===1)return o;if(k.drift===2){o.steer=clamp(steerTo(k,clamp(inp.steer,-1,1)*.4)*1.7,-1,1);return o;}// ドリフト中も 道の 中に おさめる（おした 方へ すこし よる）
  if(edge>.6||(danger&&edge>.35))o.steer=clamp(inp.steer*.45+aim*.75,-1,1);else o.steer=clamp(inp.steer+aim*(Math.abs(inp.steer)<.15?.6:.15),-1,1);
  return o;}
function nearestFoe(k,cone){let best=null,bd=1e9;const fx=Math.sin(k.yaw),fz=Math.cos(k.yaw);for(const o of race.karts){if(o===k||o.out)continue;const dx=o.x-k.x,dz=o.z-k.z;const d=Math.hypot(dx,dz);
    if(cone!==undefined&&(dx*fx+dz*fz)/(d||1)<1-cone)continue;if(d<bd){bd=d;best=o;}}return best?{k:best,d:bd}:null;}
function aiBattle(k){const a=k.ai,tr=race.track,def=tr.def;const inp={steer:0,accel:true,brake:false,drift:false,item:false,aimY:0,pressed:{}};const sp=Math.abs(k.speed);
  if(k.out)return inp;a.rt=(a.rt||0)-1/120;
  if(a.rt<=0||!a.tgt||(a.tgt.k&&a.tgt.k.out)||(a.tgt.b&&a.tgt.b.t>0)){a.rt=1.5+Math.random()*2;a.tgt=null;
    if(!k.item&&k.roulT<=0){let bb=null,bd=1e9;for(const b of tr.boxes){if(b.t>0)continue;const d=Math.hypot(b.x-k.x,b.z-k.z)+Math.random()*12;if(d<bd){bd=d;bb=b;}}if(bb)a.tgt={b:bb};}
    if(!a.tgt){const f=nearestFoe(k);if(f)a.tgt={k:f.k};}}
  let tx=0,tz=0;if(a.tgt){const o=a.tgt.k||a.tgt.b;tx=o.x;tz=o.z;if(a.tgt.k){tx+=Math.sin(o.yaw)*Math.min(12,Math.hypot(o.x-k.x,o.z-k.z)*.3)*Math.abs(o.speed)/30;tz+=Math.cos(o.yaw)*Math.min(12,Math.hypot(o.x-k.x,o.z-k.z)*.3)*Math.abs(o.speed)/30;}}
  let want=Math.atan2(tx-k.x,tz-k.z);const Ro=def.R+def.w-1.3;const rr=Math.hypot(k.x,k.z);
  if(rr>Ro-9){const c=Math.atan2(-k.x,-k.z);want=want+angDiff(want,c)*clamp((rr-(Ro-9))/6,0,1);}
  let diff=angDiff(k.yaw,want);
  for(const p of tr.pillars){const dx=p.x-k.x,dz=p.z-k.z;const d=Math.hypot(dx,dz);if(d<p.r+10&&d>.1){const pa=angDiff(k.yaw,Math.atan2(dx,dz));if(Math.abs(pa)<.7)diff+=(pa>0?-1:1)*(1-d/(p.r+10))*1.6;}}
  inp.steer=clamp(-diff*2.4,-1,1);if(Math.abs(diff)>1.9&&sp>12)inp.brake=true;
  if(k.item&&k.roulT<=0){a.itemT-=1/120;if(a.itemT<=0){a.itemT=.4+Math.random()*.8;const it=k.item;let use=false;
      if(it==='ball'){const f=nearestFoe(k,.12);use=f&&f.d<38;}
      else if(it==='homing'){const f=nearestFoe(k);use=f&&f.d<55;}
      else if(it==='trap'){const fb=nearestFoe(k);if(fb&&fb.d<22){const dx=fb.k.x-k.x,dz=fb.k.z-k.z;if(dx*Math.sin(k.yaw)+dz*Math.cos(k.yaw)<0){use=true;inp.aimY=1;}}else if(Math.random()<.15){use=true;inp.aimY=1;}}
      else if(it==='star'){const f=nearestFoe(k);use=f&&f.d<26;}
      else if(it==='dash'||it==='dash3')use=Math.abs(diff)<.25&&a.tgt&&a.tgt.k;
      else use=true;
      if(use){inp.item=true;inp.pressed.item=true;}}}
  return inp;}
function addSkids(k){const yaw=k.visYaw,cx=Math.cos(yaw),sx=Math.sin(yaw);const tr=CHARS[k.charIdx].cls===2?1.05:.92;const sc=k.shrinkT>0?.55:1;
  const pts=[-1,1].map(sd=>[k.x+cx*sd*tr*sc-sx*.95*sc,k.y+.05,k.z-sx*sd*tr*sc-cx*.95*sc]);
  if(k.skidP){const d=Math.hypot(pts[0][0]-k.skidP[0][0],pts[0][2]-k.skidP[0][2]);if(d<1.1)return;if(d<5)for(let w=0;w<2;w++)race.skids.push({a:k.skidP[w],b:pts[w],t:race.t});
    if(race.skids.length>900)race.skids.splice(0,race.skids.length-900);}
  k.skidP=pts;}
// ============ コースの データ（形だけ。絵は world.js と Blender） ============
function buildTrack(ci,opts){const def=opts.def||COURSES[ci],S=buildSamples(def,opts.mirror),N=S.length;const R=makeRng(ci*977+5);const br=def.battle?null:buildBranch(def,S,N,opts.mirror);
  let minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9;for(const s of S){minX=Math.min(minX,s.x);maxX=Math.max(maxX,s.x);minZ=Math.min(minZ,s.z);maxZ=Math.max(maxZ,s.z);}
  const P=(i,d,dy)=>{const s=S[(i%N+N)%N];return[s.x+s.nx*d,s.y+(dy||0),s.z+s.nz*d];};const mi=opts.mirror?-1:1;
  const pads=def.pads.map(([f,lat])=>{const i=Math.floor(f*N);return{i,o:lat*S[i].w*.75*mi};});
  const ramps=def.ramps.filter(f=>!(def.glides||[]).some(g=>g[0]===f)).map(f=>({i:Math.floor(f*N),L:4,h:1.5}));for(const[f]of(def.glides||[]))ramps.push({i:Math.floor(f*N),L:7,h:3,gl:1});
  const springs=(def.springs||[]).map(([f,lat])=>{const i=Math.floor(f*N);return{i,o:lat*S[i].w*.6*mi};});
  const boxes=[];if(!opts.noBoxes)for(const f of def.boxes){const i=Math.floor(f*N);const s=S[i];for(const l of[-.75,-.45,-.15,.15,.45,.75]){const p=P(i,l*s.w);boxes.push({x:p[0],z:p[2],y:s.y,t:0,ph:R()*6});}}
  if(br&&!opts.noBoxes){const s=br.S[Math.min(br.N-FORK-2,Math.round(br.N*.72))];if(s&&!s.gap)boxes.push({x:s.x,z:s.z,y:s.y,t:0,ph:1});}
  const coins=[];for(const f of def.coins){const i=Math.floor(f*N);const lat=(R()*1.2-.6)*S[i].w;for(let k=0;k<5;k++){if(S[(i+k*3)%N].gap)continue;const p=P(i+k*3,lat);coins.push({x:p[0],z:p[2],y:p[1],t:0});}}
  if(br){const j0=FORK+3;for(let k=0;k<6;k++){const s=br.S[j0+k*3];if(s&&!s.gap)coins.push({x:s.x,z:s.z,y:s.y,t:0});}}
  const obs=(def.obs||[]).map(([f,type,amp,per,ph])=>({i:Math.floor(f*N),type,amp,per,ph,x:0,z:0,y:0,yaw:0}));
  if(def.boxXY)for(const[x,z]of def.boxXY)boxes.push({x,z,y:0,t:0,ph:R()*6});
  const pillars=(def.pillars||[]).map(([x,z,r])=>({x,z,r}));
  // CPU の 走行ライン：道はばの 中で いちばん なだらかな 線（隣どうしを 引っぱって ならす）
  if(!def.battle){const o=new Float32Array(N);for(let it=0;it<400;it++)for(let i=0;i<N;i++){const a=S[(i-2+N)%N],b=S[(i+2)%N],s=S[i],oa=o[(i-2+N)%N],ob=o[(i+2)%N];const mx=(a.x+a.nx*oa+b.x+b.nx*ob)/2,mz=(a.z+a.nz*oa+b.z+b.nz*ob)/2;
      o[i]=clamp((mx-s.x)*s.nx+(mz-s.z)*s.nz,-s.w*.68,s.w*.68);}for(let i=0;i<N;i++)S[i].rl=o[i];}
  return{ci,def,S,N,W:def.w,boxes,coins,pads,ramps,springs,br,obs,pillars,mirror:!!opts.mirror,bounds:{minX,maxX,minZ,maxZ},center:[(minX+maxX)/2,(minZ+maxZ)/2]};}
const setRace=r=>{race=r;};
export{race,setRace,STEP,OFF,LAPS,FORK,CUPS,CHARS,KARTS,TIRES,GLIDERS,packP,unP,kartStats,CC,CPU_LV,COURSES,ARENAS,ITEMS,ITEM_TABLE,TRI,PTS,THEME_JA,
  clamp,lerp,approach,angDiff,makeRng,hex,shade,mixc,buildTrack,buildSamples,startRace,stepRace,stepKart,kS,kSurf,surfY,hitKart,boost,explode,computeRanks,newKart,respawn,useItem,throwItem,addHaz,popBalloon,aheadS,fmtT};
function fmtT(t){if(t<0)t=0;const m=Math.floor(t/60),s=t%60;return m+"'"+(s<10?'0':'')+s.toFixed(2).replace('.','"');}
function addHaz(h){if(!h.id)h.id=H.pid+':'+(++H.hc);race.haz.push(h);if(race.net&&!h.remote)H.haz&&H.haz(h);return h;}
H.hc=0;
