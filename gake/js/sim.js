// ガケップチ：ルールと動きの計算（画面とは切りはなしてある。node だけでも試せる）
// 単位は メートル・秒。1コマ＝1/60秒
import {sin,cos,atan2,hypot,ipow} from './dmath.js';
export const DT=1/60;
// ステージ：half＝はしまで、edge0＝ここから外が 崖ぎわ、pil＝足場の下の 柱の太さ、bell＝大鐘（たたくと 鳴らした人以外を 外へ おし出す）
export const STAGES=[{key:'bridge',name:'潮鳴りの石橋',desc:'広い・動くリフト',short:'石橋',half:11,pil:5.9,plats:[{x:-6.4,y:2.9,w:4.6},{x:1.9,y:5.4,w:4.4},{x:8.3,y:2.8,w:2.9,lift:1}],blast:{x:21,top:16.5,bot:-12},edge0:7.2},
 {key:'bell',name:'雪夜の鐘楼',desc:'せまい・大鐘が おし出す',short:'鐘楼',half:9.5,pil:5.9,plats:[{x:-6,y:2.9,w:3.8},{x:6,y:2.9,w:3.8}],blast:{x:19.5,top:16.5,bot:-12},edge0:5.9,bell:{x:0,y:6.05,r:.95,hh:.75,cd:540,v:27,push:13}},
 {key:'mesa',name:'朝焼けの一枚岩',desc:'平ら・台も仕掛けも なし',short:'一枚岩',half:9,pil:4.6,plats:[],blast:{x:19.5,top:16,bot:-12},edge0:5.4},
 {key:'gorge',name:'翠谷の風見台',desc:'崖の外を 風が 吹き上がる',short:'風見台',half:10,pil:5.2,plats:[{x:0,y:3.3,w:5}],blast:{x:20.5,top:16.5,bot:-12},edge0:6.2,wind:{x:10.3,w:3.7,top:5.2,per:840}},
 {key:'momiji',name:'紅葉の懸け舞台',desc:'両はしの床が 外れて 下がる',short:'懸け舞台',half:10.2,pil:5.4,plats:[{x:-4.7,y:2.9,w:3.4},{x:4.7,y:2.9,w:3.4},{x:0,y:5.7,w:3.6}],blast:{x:20.5,top:17,bot:-12},edge0:6.4,flap:7.2},
 {key:'forge',name:'地の底の大炉',desc:'はしの床から 溶けた鉄が 噴き上がる',short:'大炉',half:10,pil:5.2,plats:[{x:0,y:3.15,w:4.2,slide:4.5}],blast:{x:20.5,top:16.5,bot:-12},edge0:6.2,vent:{x:7.5,per:1080,top:5.2}},
 {key:'hana',name:'花明かりの水舞台',desc:'水が あふれると 外へ 流される',short:'水舞台',half:10.4,pil:5.6,plats:[{x:-2.7,y:3.1,w:2.8},{x:2.7,y:3.1,w:2.8}],blast:{x:20.5,top:16.5,bot:-12},edge0:6.4,flood:{per:1320}}];
// 炉の主が 待つ場所
export const BOSS_ST=STAGES.findIndex(s=>s.key==='forge');
// はね床：|x| が flap より外の床。hp＝留め具が もつ量、warn＝外れる前の 合図、dn＝下がっている間、up＝巻き上げ（コマ）。どれも 数字だけで 持つ
export const FL={hp:62,warn:56,dn:480,up:70};
// 谷風：右の崖の外 → 左 → 右 と かわるがわる 吹き上がる。時刻だけで 決まる（side 向き、k 強さ 0〜1、warn 吹く前の 合図 0〜1）
export const windAt=(S,t)=>{const h=S.wind.per/2,q=t%S.wind.per,side=q<h?1:-1,p=q%h;return{side,p,k:Math.max(0,Math.min(1,(p-90)/20,(330-p)/30)),warn:p<90?p/90:0};};
// 溶けた鉄：左の はし → 右の はし と かわるがわる 噴き上がる。時刻だけで 決まる（side 向き、warn 赤く光る合図 0〜1、k 噴いている強さ 0〜1）
// 合図の間、そこに立つ人の 攻撃は さらに VENT.hot 倍（いちばん 強い場所が、すぐ いちばん 危ない場所に なる）
export const VENT={on:270,warn:115,ac:44,hot:1.18,d:14};
export const ventAt=(S,t)=>{const h=S.vent.per/2,q=t%S.vent.per,side=q<h?-1:1,p=q%h,a=p-VENT.on,b=a-VENT.warn;return{side,p,warn:a>=0&&b<0?a/VENT.warn:0,k:b>=0&&b<VENT.ac?Math.min(1,(b+1)/4,(VENT.ac-b)/10):0,b};};
// あふれる水：時刻だけで 決まる（warn 来る前の 合図 0〜1、k 水の 深さ 0〜1）。床の人は 外へ 流される（ふちで 止まる）。崖ぎわの 水の中では 覚悟が たまる
export const FLD={on:720,warn:110,ac:360,flow:3.6,gain:.14};
export const floodAt=(S,t)=>{const p=t%S.flood.per,b=p-FLD.on-FLD.warn;return{p,b,warn:p>=FLD.on&&b<0?(p-FLD.on)/FLD.warn:0,k:b>=0&&b<FLD.ac?Math.min(1,(b+1)/26,(FLD.ac-b)/56):0};};
// 横へ 動く 吊り台（まん中からの ずれ）
export const slideX=(S,t)=>{const p=S.plats[0];return p&&p.slide?p.slide*sin(t*DT*.40):0;};
export const liftY=t=>3.45+1.35*sin(t*DT*.62);
// 攻撃の表：st 出るまで／ac 当たる間／rec すき、d ひび、a 角度（度）、b ふっとび土台、g ふっとび伸び
// hb=[前, 高さ, 半径]（複数可）、mv=[コマ,前,上] の勢い、anim=動きの名前
const M=(anim,st,ac,rec,d,a,b,g,hb,o={})=>({anim,st,ac,rec,d,a,b,g,hb:Array.isArray(hb[0])?hb:[hb],...o});
export const FIGHTERS={
 kurogane:{name:'クロガネ',kana:'炉の番人',col:'#e07a2c',weight:132,run:5.9,acc:42,air:5.0,airAcc:19,jump:13.4,djump:12.2,jumps:2,grav:38,fall:17.5,fast:25,h:2.02,w:.52,diff:'むずかしさ ★★',
  good:'一撃の重さ・ふっとびにくい',bad:'足がおそい',desc:'つよ攻撃は 打たれても止まらない。炉の熱で 金づちが赤くなる。',
  m:{n1:M('hsmall',9,4,14,8,42,5.5,4,[1.6,1.1,.75],{next:'n2',sv:[6,3.5]}),n2:M('hover',13,4,26,12,64,8,8,[[1.9,.75,.85],[1.1,1.3,.7,.85]]),
   s:M('hside',14,4,25,17,38,8.5,13,[[2.15,1.0,.75,1.15],[1.05,1.1,.65,.8]]),u:M('hup',12,8,25,13,84,9,11,[[.4,2.8,1.0],[1.3,2.0,.8],[-1.1,2.2,.85]]),dn:M('hhook',11,4,18,7,146,8,1,[[2.0,.45,.6],[1.1,.4,.55]]),
   na:M('spin',11,18,18,8,50,7.5,9,[[1.35,1.1,.8],[-1.35,1.1,.8]],{air:1,mh:[2,9,.6]}),fa:M('hover',17,4,22,17,-62,8,13,[[1.75,.8,.95],[.9,1.5,.7,.85]],{air:1,ang2:42}),ba:M('hbackair',13,5,20,15,142,9,14,[-1.95,1.2,.85],{air:1}),ua:M('hup',12,6,20,13,86,8,11,[.2,2.8,1.1],{air:1}),da:M('plunge',18,14,24,15,-88,8,10,[0,-.25,.95],{air:1,ang2:75,drop:-16,lq:2.5}),
   S:M('Hside',30,4,36,25,38,12,21,[[2.45,1.0,1.0,1.1],[1.2,1.1,.8,.8]],{armor:1,strong:1,ct:90,cm:.75}),U:M('Hup',25,9,34,20,88,12,18,[[1.6,1.7,.95],[.5,3.0,1.2]],{armor:1,strong:1,hb2:[4,[[.3,3.1,1.2],[-1.3,1.9,1.0]]]}),D:M('Hdown',26,5,36,18,40,11,17,[[1.9,.3,1.0],[-1.6,.3,.85]],{armor:1,strong:1,quake:1,wv:1}),
   N:M('Hover',44,5,40,33,46,15,24,[[2.0,.8,1.35]],{armor:1,strong:1,quake:1,name:'溶岩うち'}),F:M('charge',16,26,28,14,48,10,11,[1.0,1.0,.95],{mv:[14,13,0],armor:1,stp:1,name:'炉心突進',keep:1}),Up:M('hrise',8,24,20,12,80,10,9,[[.5,1.9,1.0]],{mv:[7,4,20.2],free:1,air:1,name:'火柱のぼり',fx:'fire'}),B:M('counter',6,26,24,0,40,9,10,[0,0,0],{counter:1,name:'受け炉'})}},
 shigure:{name:'シグレ',kana:'雨の剣士',col:'#5b86d8',weight:97,run:8.0,acc:62,air:6.3,airAcc:27,jump:13.8,djump:12.6,jumps:2,grav:36,fall:14.5,fast:22,h:1.8,w:.38,diff:'むずかしさ ★★★',
  good:'リーチ・切っ先が 大あたり',bad:'ふところに入られると弱い',desc:'刀の「先」で当てると 威力が1.4倍。間合いが命。',tip:1,
  m:{n1:M('bslash',6,3,12,5,50,4,3,[1.8,1.15,.6],{next:'n2'}),n2:M('bback',6,3,13,5,52,4,4,[1.85,1.1,.6],{next:'n3'}),n3:M('bthrust',9,4,22,8,40,7.5,11,[[2.2,1.15,.5],[1.2,1.15,.45]]),
   s:M('bslash',10,4,22,11,40,7,12,[[2.4,1.15,.6],[1.35,1.15,.55]],{sv:[8,-6.5]}),u:M('bup',8,6,19,9,86,8,9,[[.55,2.9,.75],[.3,2.0,.6],[.25,3.4,.6]]),dn:M('blow',8,6,19,8,70,6.5,6,[[1.7,.3,.55],[.8,.35,.45]],{sv:[6,9]}),
   na:M('bback',7,4,15,9,44,6.5,10,[[1.95,1.1,.65],[1.0,1.1,.55]],{air:1}),fa:M('bslash',10,9,17,9.5,44,7,12,[[2.0,1.3,.65],[1.1,1.6,.55]],{air:1,mh:[2,6,.5]}),ba:M('bbackair',11,4,17,12,140,8,13,[-2.1,1.15,.65],{air:1}),ua:M('bup',8,6,17,9,87,7.5,9,[[.35,2.8,.85],[.2,3.3,.6]],{air:1}),da:M('bover',12,7,22,12,-58,7,11,[[1.45,.15,.7],[.8,-.35,.6]],{air:1,ang2:52,sv:[8,3.5,4.5]}),
   S:M('Bside',19,4,31,17,38,10,19,[[2.75,1.1,.62],[1.5,1.1,.6,.68]],{strong:1}),U:M('Bup',13,5,31,13.5,89,10,17,[[.3,3.4,.8],[.7,2.0,.6,.8]],{strong:1}),D:M('Blowspin',14,9,29,14,30,9.5,15,[[2.1,.35,.6],[1.1,.35,.5]],{strong:1,hb2:[4,[[-2.1,.35,.6],[-1.1,.35,.5]]]}),
   N:M('iai',22,3,30,16,40,9,16,[[2.9,1.1,.75],[1.5,1.1,.7]],{name:'居合・遠雷',strong:1}),F:M('bdash',12,12,26,11,56,8,10,[1.5,1.1,.8],{mv:[11,21,0],name:'雨だれ走り',keep:1}),Up:M('brise',6,16,20,11,78,9,10,[[.6,1.7,1.0]],{mv:[5,4.6,18.6],free:1,air:1,name:'昇り燕'}),B:M('counter',4,24,24,0,40,9,12,[0,0,0],{counter:1,name:'柳の構え'})}},
 hibana:{name:'ヒバナ',kana:'花火師',col:'#e2453a',weight:93,run:7.1,acc:58,air:6.0,airAcc:26,jump:13.6,djump:12.8,jumps:2,grav:35,fall:14,fast:21.5,h:1.76,w:.38,diff:'むずかしさ ★★',
  good:'飛び道具・場所とり',bad:'近づかれると つらい',desc:'置いた花火玉を 撃って 大ばくはつ。自分も ふっとぶので注意。',
  m:{n1:M('spark',6,12,11,5,52,4,3,[[1.4,1.25,.55],[.7,1.25,.4]],{next:'n2',mh:[3,4,.45],fx:'fire'}),n2:M('highkick',7,3,14,5,55,4.5,4,[1.4,1.3,.6],{next:'n3'}),n3:M('blast',9,4,22,8,42,7.5,9,[[1.95,1.25,.8],[1.0,1.25,.5]],{fx:'fire'}),
   s:M('blast',12,4,22,9,40,7,10,[[2.2,1.25,.8],[1.1,1.25,.45,.5]],{fx:'fire'}),u:M('shootup',9,5,20,9.5,88,8.5,9,[[.35,2.9,.9],[.35,1.7,.55,.5]],{fx:'fire'}),dn:M('plant',8,14,18,8,80,6.5,6,[[1.45,.3,.6],[.7,.3,.45]],{mh:[3,5,.45],fx:'fire'}),
   na:M('burst',8,14,14,8,50,6.5,8,[[0,1.0,1.3]],{air:1,mh:[2,7,.6],fx:'fire'}),fa:M('blast',12,4,18,12,44,7.5,12,[[2.0,1.2,.8],[1.0,1.2,.5,.6]],{air:1,fx:'fire',sv:[12,-6,1.5]}),ba:M('bbackair',10,4,17,11.5,140,8,12,[[-1.95,1.15,.8],[-.9,1.15,.5,.6]],{air:1,fx:'fire',sv:[10,7.5,1.5]}),ua:M('shootup',10,5,18,9.5,86,8,9,[[.1,2.9,.9]],{air:1,fx:'fire',sv:[10,null,-7]}),da:M('shootdn',14,5,22,11,-80,7,9,[.1,-.55,.85],{air:1,ang2:70,fx:'fire',mv:[14,0,6]}),
   S:M('Blast',21,5,31,20,40,11,18,[[2.95,1.2,1.0],[1.3,1.2,.6,.5]],{strong:1,fx:'fire',sv:[21,-7]}),U:M('Shootup',16,21,24,17,88,10.5,17,[[.1,3.1,1.1],[.1,1.9,.7]],{strong:1,fx:'fire',mh:[5,4,.28]}),D:M('Plant',15,14,28,14.5,34,10,15,[[1.1,.45,.75],[-1.1,.45,.75]],{strong:1,fx:'fire',hb2:[7,[[2.25,.45,.75],[-2.25,.45,.75]]]}),
   N:M('shoot',13,1,20,7,45,6.2,6,[0,0,0],{shot:{k:'rocket',v:19,vy:1.2,life:62,r:.34},name:'ねずみ火矢'}),F:M('toss',12,1,22,14,60,9,13,[0,0,0],{shot:{k:'bomb',v:7.5,vy:7,life:170,r:1.7,g:26},name:'尺玉ころがし'}),F2:M('shoot',9,1,22,0,0,0,0,[0,0,0],{det:1,name:'早打ち'}),Up:M('rocket',10,18,18,9,82,8,8,[[0,.2,.8]],{mv:[9,3.0,19.6],free:1,air:1,name:'打ちあげ',fx:'fire'}),B:M('burst',11,4,40,10,60,9,9,[[0,.9,1.35]],{name:'煙玉',fx:'smoke',selfmv:[-9,5]})}},
 nagi:{name:'ナギ',kana:'風の拳士',col:'#2fb89a',weight:79,run:10.2,acc:84,air:7.4,airAcc:36,jump:14.2,djump:12.6,jumps:3,grav:33,fall:12.8,fast:21,h:1.77,w:.36,diff:'むずかしさ ★',
  good:'いちばん速い・3回とべる',bad:'かるくて すぐ とばされる',desc:'つないで なぐる。連打の数だけ 最後の一発が 重くなる。',combo:1,
  m:{n1:M('jab',3,3,7,2.4,60,3.4,2,[1.35,1.35,.5],{next:'n2',sv:[2,4]}),n2:M('cross',3,3,7,2.4,60,3.4,2,[1.4,1.35,.5],{next:'n4'}),n4:M('sidekick',4,3,8,2.6,60,3.4,2,[1.5,1.1,.5],{next:'n5'}),n5:M('jab',3,3,8,2.4,60,3.4,2,[1.4,1.35,.5],{next:'n3'}),n3:M('highkick',6,4,18,6,46,7,9,[1.55,1.4,.65]),
   s:M('sidekick',7,4,14,5,56,5,4,[1.75,1.15,.55],{next:'s2',sv:[4,7]}),s2:M('highkick',6,4,17,6,80,8,8,[1.5,1.5,.7]),u:M('upkick',6,7,14,7,86,7.5,7,[[.45,2.2,.8],[.7,1.3,.5]],{sv:[6,1.5,9.5]}),dn:M('sweep',5,8,14,6,75,6,5,[1.25,.25,.55],{sv:[4,10]}),
   na:M('flykick',5,20,10,8.5,50,6.5,8,[[1.15,.95,.6],[.3,.9,.6]],{air:1,late:[6,.6]}),fa:M('sidekick',7,16,13,9,44,6.5,10,[[1.45,1.1,.6],[.7,1.1,.5]],{air:1,mh:[4,4,.3]}),ba:M('backkick',7,5,13,10,140,7.5,11,[-1.7,1.1,.6],{air:1}),ua:M('upkick',6,6,13,7,87,7,8,[.2,2.65,.85],{air:1}),da:M('flykick',9,16,18,9,58,7,8,[[.85,.25,.65],[.2,.5,.5]],{air:1,sv:[8,9,-15],pogo:11}),
   S:M('Palm',12,4,22,7,44,6,3,[[1.85,1.2,.75]],{strong:1,fx:'wind',next:'S2',ct:40,cm:.4,sv:[8,6]}),S2:M('Highkick',9,4,30,12.5,38,9.5,17,[[1.9,1.4,.8],[1.0,1.3,.6]],{strong:1,fx:'wind',sv:[5,9]}),U:M('Upkick',11,19,24,14,88,9.5,16,[[.25,2.6,.95],[.4,1.4,.7]],{strong:1,fx:'wind',mh:[5,4,.28]}),D:M('Sweep',9,7,27,11,20,9,13,[[1.5,.3,.65],[-1.5,.3,.65]],{strong:1,fx:'wind',ct:40,cm:.4}),
   N:M('Palm',12,3,24,8,30,9,4,[[2.2,1.2,1.1]],{name:'突風掌',fx:'wind'}),F:M('flykick',8,16,20,10,46,7.5,10,[1.15,.9,.72],{mv:[7,18,2.5],name:'飛び燕脚',keep:1,stp:2/* 地面すれすれでも 崖ぎわで 止まる */}),Up:M('whirl',5,22,18,8,80,8,8,[[0,1.2,1.0]],{mv:[4,4.2,18.4],free:1,air:1,name:'つむじ舞',fx:'wind'}),B:M('axe',11,12,22,11,-70,7,10,[[.5,.2,.7]],{mv:[8,7,-17],air:1,ang2:65,hop:15,name:'落とし鷹'})}},
 misaki:{name:'ミサキ',kana:'銛の漁師',col:'#a77be0',weight:102,run:6.8,acc:52,air:5.8,airAcc:25,jump:13.6,djump:12.6,jumps:2,grav:36,fall:14.6,fast:22,h:1.74,w:.38,diff:'むずかしさ ★★',
  good:'いちばん長い間合い・引きよせ',bad:'ふところに 入られると 弱い',desc:'穂先で 突くと 強く、柄では 弱い。銛を投げて 引きよせ、もどるまでは 素手。',mori:1,
  m:{n1:M('bthrust',6,3,13,5,50,4,3,[[2.4,1.15,.45],[1.2,1.1,.45]],{next:'n2'}),n2:M('lunge',7,3,14,5,50,4,4,[[2.75,1.15,.45],[1.4,1.1,.45]],{next:'n3'}),n3:M('bslash',10,4,22,8,44,7.5,10,[2.2,1.1,.75]),
   s:M('lunge',12,4,20,11,34,7.5,12,[[3.15,1.1,.5],[1.8,1.1,.5]]),u:M('bup',9,6,19,8,87,8.5,8,[[.45,3.3,.7],[.2,2.3,.6]]),dn:M('blow',9,4,18,7,84,7.5,4,[[2.5,.3,.5],[1.3,.3,.45]]),
   na:M('spin',8,16,15,8.5,52,6.5,8,[[1.6,1.0,.7],[-1.6,1.0,.7]],{air:1,mh:[3,5,.4]}),fa:M('lunge',11,4,18,10,40,7,11,[[2.7,1.15,.45],[1.5,1.15,.45]],{air:1}),ba:M('bbackair',12,4,18,11,140,8,13,[[-2.55,1.15,.55],[-1.3,1.15,.45]],{air:1}),ua:M('bup',8,5,18,8,88,7.5,9,[[.2,3.5,.65],[.2,2.4,.55]],{air:1}),da:M('plunge',12,26,20,10,-80,6.5,10,[[0,-.75,.55],[0,-.1,.5]],{air:1,ang2:72}),
   S:M('Lunge',22,4,33,19,36,11,20,[[3.75,1.05,.6,1.1],[2.7,1.05,.5,.85],[1.6,1.05,.55,.6]],{strong:1,sv:[19,8]}),U:M('Bup',18,6,31,15,88,10,17,[[.3,4.2,.8],[.4,3.0,.65,.85],[.6,1.9,.6,.7]],{strong:1}),D:M('Lowhook',19,5,31,14,108,11.5,13,[[2.6,.35,.6],[1.5,.35,.5]],{strong:1}),
   N:M('cast',15,1,20,7,62,8,1,[0,0,0],{shot:{k:'mori',v:24,vy:.6,life:22,r:.32},name:'銛うち'}),F:M('vault',12,14,24,11,46,8,12,[[1.1,.7,.75],[2.0,.5,.55]],{mv:[9,12,11.5],air:1,name:'棹とび'}),Up:M('brise',6,16,20,10,80,8.5,10,[[.5,1.9,.95]],{mv:[5,7.2,17.2],free:1,air:1,name:'飛び魚'}),B:M('spin',8,10,27,9,62,9,9,[[1.7,.8,.85],[-1.7,.8,.85]],{name:'大渦'})}},
 // 傘の舞い手：とぶボタンを おしている間 傘で ゆっくり おりる（gl）／ひらいた傘（refl）は 飛び道具を はね返す／雨だめ（rn）で 次の「雨はなち」が 強くなる／下の 空中攻撃は 当たると はねる（pogo）
 amane:{name:'アマネ',kana:'傘の舞い手',col:'#e0709a',weight:86,run:7.3,acc:60,air:6.6,airAcc:30,jump:13.7,djump:12.5,jumps:2,grav:34,fall:13.2,fast:21,h:1.77,w:.37,diff:'むずかしさ ★★★',
  good:'空に 長くいる・飛び道具を 返す',bad:'一撃は 軽く、雨を ためる間が 危ない',desc:'空中で とぶを おし続けると 傘で ふわり。雨を ためるほど「雨はなち」が 重くなる。',glide:85,rainy:1,
  m:{n1:M('bslash',5,3,11,4,52,4,3,[1.75,1.15,.6],{next:'n2'}),n2:M('bback',5,3,12,4,52,4,3,[1.75,1.1,.6],{next:'n3'}),n3:M('kopen',8,5,20,7,30,8.5,8,[1.75,1.15,.9],{um:1,refl:1}),
   s:M('kdash',10,11,19,8,40,7,10,[[2.0,1.15,.65],[1.0,1.15,.5]],{um:1,refl:1,mh:[2,7,.5]}),u:M('kup',8,8,17,8,87,8.5,8,[[.1,2.8,.95],[.1,2.0,.6]],{um:1,refl:1}),dn:M('Blowspin',7,12,17,7.5,70,6.5,6,[[1.7,.35,.6],[-1.7,.35,.6]],{mh:[2,6,.6]}),
   na:M('kspin',6,20,13,8,52,6,8,[[1.05,1.1,.75],[-1.05,1.1,.75]],{air:1,um:1,refl:1,mh:[4,5,.3]}),fa:M('kpull',9,4,17,8,152,7.5,3,[[2.0,1.2,.65],[1.0,1.3,.5]],{air:1}),ba:M('bbackair',10,4,17,11,140,8,12,[-1.95,1.2,.7],{air:1}),ua:M('kup',7,9,15,8,87,7.5,8,[.05,2.95,.95],{air:1,um:1,refl:1}),da:M('plunge',9,14,18,8,70,7,6,[0,-.45,.7],{air:1,pogo:13.5}),
   S:M('Kthrust',16,13,27,17,38,10,18,[[2.55,1.15,.75],[1.4,1.15,.65]],{strong:1,um:1,refl:1,mh:[2,9,.35]}),U:M('Kup',14,21,22,15,88,10,16,[[.05,3.0,1.2],[.05,1.9,.7]],{strong:1,um:1,refl:1,mh:[4,6,.26]}),D:M('Blowspin',13,15,27,13.5,30,9.5,15,[[2.0,.35,.65],[-2.0,.35,.65],[1.0,.35,.5],[-1.0,.35,.5]],{strong:1,fx:'rain',mh:[3,6,.3]}),
   N:M('kopen',12,7,26,6,42,7,7,[[1.95,1.2,1.05]],{um:1,refl:1,name:'雨はなち',fx:'rain'}),F:M('kdash',11,14,24,9,56,8,9,[1.15,1.1,.85],{mv:[10,16.5,0],um:1,refl:1,name:'車傘',keep:1}),Up:M('krise',6,20,18,8,84,8.5,8,[[0,1.9,1.05]],{mv:[5,4.0,18.0],free:1,air:1,um:1,name:'花舞い',fx:'rain'}),B:M('kpray',30,1,12,0,0,0,0,[0,0,0],{rn:1,um:1,name:'雨だめ'})}},
 // 山の力士：四股（B）で ふんだ所に 土俵を きざむ。土俵の中では だれでも「崖ぎわの力」が つく（相手にも つくのが 危ない所）。横＋必殺は 守りごと つかむ
 iwao:{name:'イワオ',kana:'山の力士',col:'#a4b43c',weight:140,run:5.7,acc:44,air:4.7,airAcc:18,jump:13.0,djump:13.4,jumps:2,grav:39,fall:16.5,fast:26,h:2.0,w:.55,diff:'むずかしさ ★★',
  good:'つかみと 投げが いちばん強い・重い',bad:'腕が 短く、空と 崖の外が 苦手',desc:'四股で 土俵を きざむと、その中は どこでも「崖ぎわの力」。ただし 相手も 強くなる。',grip:1,
  m:{n1:M('tsuR',6,3,12,6,40,4.5,3,[1.45,1.2,.6],{next:'n2',sv:[4,6]}),n2:M('tsuL',6,3,13,6,40,4.5,3,[1.5,1.2,.6],{next:'n3',sv:[4,6]}),n3:M('moro',9,4,23,10,34,8.5,10,[1.6,1.15,.8],{sv:[6,8]}),
   s:M('harite',12,4,24,11,28,9,10,[[1.85,1.2,.65],[1.0,1.2,.55]],{armor:1,sv:[8,6]}),u:M('heave',10,6,21,11,86,9,9,[[.55,2.45,.95],[.9,1.5,.7]]),dn:M('shiko',13,4,22,10,84,6.5,6,[[1.25,.3,.75],[-1.25,.3,.75]]),
   na:M('hipbump',8,20,15,11,46,7,9,[[.3,1.0,1.05]],{air:1,late:[7,.65]}),fa:M('slam',15,4,15,15,-58,8,12,[[1.7,1.0,.85],[.8,1.4,.7]],{air:1,ang2:46}),ba:M('hipbump2',10,5,18,13,140,8.5,13,[-1.5,1.0,.85],{air:1}),ua:M('heave',10,6,18,11,87,8,10,[.2,2.75,1.0],{air:1}),da:M('seat',16,16,24,13,-88,8,11,[0,.0,.95],{air:1,ang2:74,drop:-17,lq:2.3}),
   S:M('Moro',24,5,33,20,36,11.5,20,[[2.05,1.15,.95],[1.0,1.1,.7]],{armor:1,strong:1,sv:[20,11],ct:75,cm:.6}),U:M('Heave',20,9,32,18,88,11,18,[[1.3,.8,.85],[-1.0,.8,.7]],{strong:1,hb2:[3,[[.4,2.7,1.25],[.7,1.5,.8]]]}),D:M('Shiko',21,4,34,9,86,7.5,2,[[1.9,.3,.95],[-1.9,.3,.95],[0,.3,.8]],{strong:1,quake:1,hs:26,once:1}),
   N:M('clap',9,3,30,5,78,3,1,[[1.4,1.35,.75]],{hs:20,hr:13,once:1/* すくむのは 1つの つながりで 1回だけ */,name:'猫だまし',fx:'clap'}),F:M('buchi',17,18,30,1,45,1,0,[[1.05,1.15,.6],[.4,1.1,.5]],{mv:[13,13.5,0],grab:1,armor:1,keep:1,stp:1,name:'ぶちかまし'}),Up:M('tenno',9,20,22,12,80,9.5,9,[[.35,1.8,1.0]],{mv:[8,5.6,23.6],free:1,air:1,name:'天つき'}),B:M('shiko',24,4,20,9,72,8.5,5,[[1.2,.35,.95],[-1.2,.35,.95]],{quake:1,dz:1,name:'四股・土俵きざみ'})}},
 // 拍子の獅子舞：足もとの輪が 閉じる「拍」に 合わせて 打つと のり（blv 0〜3）が 上がり、重く・すきが 小さく なる。はずすと 1つ 下がる
 tsuzumi:{name:'ツヅミ',kana:'拍子の獅子舞',col:'#e6cf9a',weight:98,run:7.4,acc:60,air:6.0,airAcc:28,jump:14.0,djump:12.9,jumps:2,grav:36,fall:14.6,fast:23,h:1.86,w:.40,diff:'むずかしさ ★★★',
  good:'拍に のり続けると すきが 消えて 重くなる',bad:'拍を はずすと 軽く、来る時も 読まれる',desc:'足もとの輪が 閉じる瞬間に 打つと「のり」が 上がる。「打ち鳴らし」で 一気に はなつ。',beat:1,
  m:{n1:M('dR',5,3,12,4,52,4,3,[1.6,1.15,.58],{next:'n2'}),n2:M('dL',5,3,12,4,52,4,3,[1.65,1.15,.58],{next:'n4'}),n4:M('dR',5,3,13,4,52,4,3,[1.65,1.15,.58],{next:'n3'}),n3:M('dW',8,4,20,8,42,7.5,10,[1.7,1.05,.8]),
   s:M('dsw',9,12,19,8.5,40,7,10,[[1.95,1.1,.65],[1.1,1.1,.5]],{mh:[2,8,.55]}),u:M('dup',8,5,18,8,86,8.5,8,[[.4,2.55,.85],[.85,1.5,.6]]),dn:M('dlow',7,4,16,7,82,7,5,[[1.75,.3,.6],[.9,.3,.45]]),
   na:M('dspin',7,14,13,8,50,6,8,[[1.2,1.1,.7],[-1.2,1.1,.7]],{air:1}),fa:M('dover',12,4,18,12,-56,7,11,[[1.65,.95,.8],[.8,1.4,.55]],{air:1,ang2:48}),ba:M('dback',9,4,17,10,140,8,12,[-1.8,1.15,.7],{air:1}),ua:M('dup',7,11,15,9,87,7.5,9,[.1,2.7,.85],{air:1,mh:[2,6,.5]}),da:M('dplunge',11,14,20,11,-86,7,10,[0,-.15,.7],{air:1,ang2:72,drop:-13,lq:2.0}),
   S:M('Dsw',17,20,28,19,40,10.5,18,[[2.2,1.15,.85],[1.1,1.1,.65]],{strong:1,fx:'drum',mh:[3,8,.24]}),U:M('Dup',16,6,30,15,88,10.5,17,[[.25,2.75,1.05],[.8,1.5,.65]],{strong:1}),D:M('Ddn',17,4,31,13.5,62,10.5,14,[[2.7,.2,.55,.85],[1.5,.25,.7],[-1.5,.25,.7],[-2.7,.2,.55,.85]],{strong:1,quake:1}),
   N:M('doon',13,5,25,8,58,7.5,9,[[1.0,1.1,1.1],[-1.0,1.1,1.0]],{name:'打ち鳴らし',fx:'drum'}),F:M('kamu',14,12,27,11,46,8.5,11,[[1.3,1.3,.68],[.5,1.1,.5]],{mv:[11,14.5,0],keep:1,name:'獅子がみ'}),Up:M('dmai',7,18,19,9,84,8.5,9,[[0,1.8,1.0]],{mv:[6,4.2,18.2],free:1,air:1,name:'獅子の舞い'}),B:M('dtap',4,1,11,0,0,0,0,[0,0,0],{tp:1,name:'合いの手'})}},
 // 灯籠守：灯籠を 1つ 置き、自分と 場所を 入れかえる（f.tn のこり・tx,ty 場所・tc 入れかえの 待ち・td 割られた後の 待ち）
 touma:{name:'トウマ',kana:'狐面の灯籠守',col:'#7fd0ff',weight:92,run:7.6,acc:58,air:6.3,airAcc:29,jump:14.2,djump:12.8,jumps:2,grav:35,fall:14.2,fast:23,h:1.84,w:.40,diff:'むずかしさ ★★★',tou:1,
  good:'置いた灯籠と 一瞬で 入れかわり、はさみうち',bad:'灯籠を 割られると しばらく 丸腰',desc:'下＋必殺で 灯籠を 置き、もう一度で 入れかわる。灯籠が 崖に 近いほど 火が 強い。',
  m:{n1:M('tjab',6,3,12,4,50,4,3,[1.75,1.15,.58],{next:'n2'}),n2:M('tswing',6,3,14,4.5,52,4.2,3,[1.8,1.1,.62],{next:'n3'}),n3:M('tthrust',8,4,20,8,42,7.5,10,[[2.1,1.1,.6],[1.1,1.1,.5]]),
   s:M('tswing2',10,13,17,10,40,7.5,11,[[2.1,1.1,.68],[1.1,1.1,.5]],{late:[5,.6],fl:1}),u:M('tup',9,14,16,8.5,86,8.5,8,[[.4,2.7,.8],[.9,1.6,.55]],{late:[6,.65],fl:1}),dn:M('tlow',8,18,14,7.5,72,6.5,6,[[1.8,.3,.6],[.9,.3,.5]],{late:[5,.65],fl:1}),
   na:M('tspin',7,18,13,8,50,6,8,[[1.3,1.1,.7],[-1.3,1.1,.7]],{air:1,late:[8,.65],fl:1}),fa:M('tover',12,4,19,11.5,-58,7,11,[[1.8,.95,.78],[.9,1.5,.55]],{air:1,ang2:46}),ba:M('tback',10,4,18,11,140,8.5,12,[-1.95,1.15,.7],{air:1}),ua:M('tup',8,12,15,9,87,7.5,9,[.15,2.85,.85],{air:1,late:[6,.65],fl:1}),da:M('tplunge',12,13,21,11,-86,7,10,[0,-.4,.7],{air:1,ang2:72,drop:-13}),
   S:M('Tswing',20,19,26,18,40,11,19,[[2.45,1.1,.85],[1.2,1.1,.65]],{strong:1,late:[5,.55],fl:1}),U:M('Tup',17,26,20,15.5,88,10.5,17,[[.3,3.0,1.0],[.6,1.7,.7]],{strong:1,late:[6,.55],fl:1}),D:M('Tlow',17,6,31,14,30,10,15,[[1.95,.35,.75],[-1.95,.35,.75]],{strong:1,tw:1.7,fx:'tou'}),
   N:M('tcast',13,1,24,6,46,6,5,[0,0,0],{shot:{k:'oni',v:9.5,vy:0,life:60,r:.5},name:'送り火'}),F:M('tdash',14,11,26,11,44,8.5,11,[[1.8,1.1,.65],[.8,1.05,.5]],{mv:[11,13,0],keep:1,name:'かがり突き',fx:'tou'}),Up:M('trise',7,17,20,9.5,82,9,9,[[.2,1.9,.95]],{mv:[6,3.8,17.9],free:1,air:1,name:'のぼり灯',fx:'tou'}),
   B:M('tput',9,1,13,0,0,0,0,[0,0,0],{tou:1,name:'灯籠おき'}),B2:M('tswap',7,4,15,8,60,7.5,8,[0,1.05,1.2],{swp:1,tw:1.2,name:'灯わたり'})}},
 // 鎖鎌：分銅で 相手と 自分を つなぐ（f.ln だれと -1なし・f.lt のこり）。つながると 鎖の 長さより はなれられない
 yosuga:{name:'ヨスガ',kana:'天蓋の縁結び',col:'#ff9a3c',weight:91,run:7.7,acc:60,air:6.2,airAcc:29,jump:14.0,djump:12.8,jumps:2,grav:35,fall:14.2,fast:23.5,h:1.86,w:.39,diff:'むずかしさ ★★',link:1,
  good:'鎖で つなぎ、引きよせて、断ち切る',bad:'つないだ相手に 打たれると 鎖が 切れる',desc:'必殺で 分銅を 投げて 相手と つながる。もう一度 必殺で 引きよせ、下＋必殺で 断ち切って ふっとばす。',
  m:{n1:M('kjab',5,3,11,4,50,4,3,[1.45,1.15,.58],{next:'n2'}),n2:M('kback',6,3,13,4.5,52,4.2,3,[1.5,1.1,.6],{next:'n3'}),n3:M('khook',8,4,19,7.5,42,7.5,10,[[1.75,1.1,.65],[.9,1.1,.5]]),
   s:M('Kswing',11,4,20,10,38,7.5,11,[[2.95,1.15,.55],[1.9,1.1,.45,.7],[1.0,1.1,.45,.6]],{ch:1}),u:M('Kup',9,6,19,8.5,87,8.5,8,[[.3,3.4,.6],[.45,2.3,.6],[.6,1.4,.5,.7]],{ch:2}),dn:M('Klow',9,5,18,6.5,152,9,1,[[2.45,.3,.5],[1.4,.3,.5]],{ch:1}),
   na:M('kwhirl',8,14,15,8,50,6.5,8,[[1.55,1.05,.6],[-1.55,1.05,.6],[.6,1.05,.5],[-.6,1.05,.5]],{air:1,mh:[2,7,.55],ch:3}),fa:M('kover',11,4,19,11,-58,7,11,[[1.65,.95,.78],[.8,1.4,.55]],{air:1,ang2:46}),ba:M('kbackair',10,4,19,10.5,140,8.5,12,[[-2.5,1.15,.55],[-1.4,1.15,.5,.8]],{air:1,ch:-1}),ua:M('Kup',8,6,18,9,87,7.5,9,[[.2,3.2,.65],[.2,2.2,.6]],{air:1,ch:2}),da:M('kplunge',12,13,21,10.5,-86,7,10,[0,-.35,.68],{air:1,ang2:72,drop:-13}),
   S:M('Kswing',22,4,33,19,40,11,20,[[3.6,1.1,.62,1.1],[2.5,1.1,.45,.7],[1.4,1.1,.5,.5]],{strong:1}),U:M('Kup',17,17,26,15,88,10.5,17,[[.3,3.4,.8],[.4,2.1,.7]],{strong:1,mh:[3,6,.28]}),D:M('kcut',13,4,33,17.5,34,11,18,[[1.35,.8,.75],[.5,.8,.6]],{strong:1}),
   N:M('kcast',14,5,24,4.5,58,3.2,2,[[4.0,1.15,.42],[3.1,1.15,.36],[2.2,1.15,.36],[1.3,1.15,.36]],{ln:1,hr:7,hs:11,name:'縁むすび'}),N2:M('kyank',9,3,14,5,20,2,1,[[0,0,0],[0,0,0]],{lk:1,hr:7,name:'たぐり寄せ'}),
   F:M('kdash',12,10,24,10.5,44,8.5,11,[[1.6,1.1,.65],[.7,1.05,.5]],{mv:[10,13.5,0],keep:1,name:'鎖すべり'}),Up:M('krise',8,16,20,9,82,9,8,[[.2,2.0,.9]],{mv:[7,3.7,17.6],free:1,air:1,name:'鎖のぼり'}),
   B:M('kwhirl',11,14,20,8.5,62,7.5,9,[[2.1,1.05,.6],[-2.1,1.05,.6],[1.0,1.05,.5],[-1.0,1.05,.5]],{name:'鎖の輪'}),B2:M('kcut',26,3,24,13,38,9.5,16,[[0,0,0],[0,0,0]],{strong:1,lk:2,name:'縁切り'})}}
};
// 鎖：つながっている コマ・ゆるむ 長さ・ちぎれる 長さ・崖に とどく 長さ
export const LN={life:240,len:4.7,max:9.5,hook:6.2};
// 拍：per コマごと。早い方へ a・遅い方へ b コマまでが「ぴったり」。時計 bc は 当たって止まっている間も 進む
export const BEAT={per:32,a:3,b:5};export const beatD=c=>{const q=c%BEAT.per;return q>BEAT.per/2?q-BEAT.per:q;};
// 土俵：半径と 続く長さ（コマ）。中にいる人の 崖ぎわの力は この値まで 上がる
export const DZ={r:2.4,t:600,e:.85};
// 灯籠：もつ長さ・入れかえた後の 待ち・割られた後の 待ち（コマ）・当たりの 大きさ・床からの 高さ
export const TOU={life:600,cd:75,dead:360,r:.42,y:1.0};
// 強さの調整：[ひび, ふっとび, 出の速さ, すき]
const TUNE={kurogane:[0.802,0.96,1.14,1.18],shigure:[1.406,1.23,0.85,0.85],hibana:[1.409,1.36,0.95,0.96],nagi:[0.813,1.17,0.97,0.97],misaki:[1.484,1.14,0.82,0.82],amane:[1.011,1.18,0.9,0.89],iwao:[0.811,1.07,1.0,1.04],tsuzumi:[1.007,1.18,0.9,0.91],touma:[1.127,1.18,0.9,0.89],yosuga:[1.213,1.16,0.92,0.92]};
for(const k in TUNE){const [d,g,st,rc]=TUNE[k];for(const n in FIGHTERS[k].m){const m=FIGHTERS[k].m[n];m.d=Math.round(m.d*d*10)/10;m.g*=g;m.st=Math.max(2,Math.round(m.st*st));m.rec=Math.round(m.rec*rc);if(m.mv)m.mv=[Math.max(1,Math.round(m.mv[0]*st)),m.mv[1],m.mv[2]];if(m.sv)m.sv=[Math.max(1,Math.min(m.st,Math.round(m.sv[0]*st))),m.sv[1],m.sv[2]];}}
// リーチ：いちばん先は 1.08倍＋0.15m（腕の 短い人ほど 割合が 大きい）、手前は すきまが あかない だけ。上へは 0.15m
const rch=H=>{const X=Math.max(...H.map(h=>h[0])),N=Math.min(...H.map(h=>h[0]));return H.map(h=>{if(!h[2])return h;const [x,y,r]=h,a=Math.abs(x),e=a>=.5&&(x===X||x===N);return[a<.5?x:x*1.08+Math.sign(x)*(e?.15:.06),y>1.6?y+.15:y,r*1.05,...h.slice(3)];});};
for(const k in FIGHTERS)for(const n in FIGHTERS[k].m){const m=FIGHTERS[k].m[n];if(m.shot||m.lk||m.ln||m.counter)continue;m.hb=rch(m.hb);if(m.hb2)m.hb2=[m.hb2[0],rch(m.hb2[1])];}
// つなぎ：連打は ひび0でも つながる長さの 硬直をもたせ、浮かせ技（上・下）には 追いかける余裕を 足す
for(const k in FIGHTERS){const m=FIGHTERS[k].m,w=200/(FIGHTERS.shigure.weight+100);for(const n in m)if(m[n].next){const q=m[m[n].next],p=m[n];p.hs=Math.max(0,Math.ceil(p.ac-(p.mh?p.mh[1]*(p.mh[0]-1):0)+q.st+5-(5+p.b*w*1.28)));}const h={kurogane:7,shigure:1,hibana:5,nagi:3,misaki:4,amane:4,iwao:3,tsuzumi:4,touma:4,yosuga:4}[k]||0;m.u.hs=h;m.dn.hs=h;m.na.hs=(h/2|0)+1;m.fa.hs=h/2|0;}
// 投げ：前 tf・後ろ tb・上 tu・下 td。闘士ごとに 得意な向きが ちがう
export const THROW={
 kurogane:{tf:[['tf',13,1,20,9,38,10,9],{}],tb:[['tb',20,1,22,13,42,11,14],{strong:1,name:'炉返し'}],tu:[['tu',14,1,20,9,85,9,8],{}],td:[['td',18,1,22,12,66,8,7],{quake:1}]},
 shigure:{tf:[['tf',10,1,17,7,36,9.5,8],{}],tb:[['tb',13,1,18,8,40,9.5,9],{}],tu:[['tu',11,1,17,7,87,9,7],{}],td:[['td',12,1,18,8,24,9,12],{name:'水切り'}]},
 hibana:{tf:[['tf',12,1,18,9,44,10,10],{fx:'fire'}],tb:[['tb',13,1,18,8,40,9.5,9],{}],tu:[['tu',14,1,20,11,88,11,13],{fx:'fire',strong:1,name:'打ち上げ投げ'}],td:[['td',12,1,18,8,68,7,6],{fx:'fire'}]},
 nagi:{tf:[['tf',7,1,14,5,34,11,5],{fx:'wind'}],tb:[['tb',9,1,15,6,38,10,8],{fx:'wind'}],tu:[['tu',8,1,12,5,87,8.5,4],{}],td:[['td',9,1,12,6,76,8,3],{name:'つむじ落とし'}]},
 misaki:{tf:[['tf',11,1,18,8,40,9.5,9],{}],tb:[['tb',16,1,20,10,42,11,12],{strong:1,name:'大波がえし'}],tu:[['tu',12,1,18,8,87,9.5,6],{}],td:[['td',13,1,17,8,72,7.5,4],{}]},
 amane:{tf:[['tf',9,1,16,6,34,10,7],{}],tb:[['tb',12,1,17,7,40,10,9],{}],tu:[['tu',12,1,18,9,88,10.5,11],{fx:'rain',strong:1,name:'花傘投げ'}],td:[['td',11,1,14,6,78,8,3],{}]},
 iwao:{tf:[['tf',12,1,18,11,36,10.5,10],{name:'上手投げ'}],tb:[['tb',17,1,20,14,42,11.5,14],{strong:1,name:'うっちゃり'}],tu:[['tu',13,1,18,9,87,9.5,8],{name:'つり上げ'}],td:[['td',15,1,15,10,72,8,3],{quake:1,name:'さば折り'}]},
 tsuzumi:{tf:[['tf',10,1,17,8,36,10,8],{}],tb:[['tb',13,1,18,9,40,10,11],{}],tu:[['tu',11,1,17,8,87,9,8],{fx:'drum'}],td:[['td',12,1,16,9,70,8,5],{fx:'drum',name:'地鳴らし'}]},
 touma:{tf:[['tf',10,1,17,7,36,9.5,9],{}],tb:[['tb',13,1,18,9,40,10.5,11],{}],tu:[['tu',12,1,18,8,87,9.5,8],{fx:'tou',name:'迎え火'}],td:[['td',12,1,15,7,74,8,4],{}]},
 yosuga:{tf:[['tf',10,1,17,7,36,9.5,9],{}],tb:[['tb',13,1,18,9,40,10.5,11],{}],tu:[['tu',12,1,18,8,87,9.5,8],{}],td:[['td',12,1,15,7,74,8,4],{}]}};
// アイテム：崖ぎわに 落ちやすい。hue は 光の色
// 変わり試合（opt.mod。0＝なし）。番号は 部屋と 記録で 使うので ならびを かえない
export const MODS=[{name:'なし',tip:'いつもの 試合'},{name:'一発勝負',tip:'ひび100から 始まる。かすっても とぶ'},{name:'ふわふわ',tip:'体が 軽い。高く とんで ゆっくり おちる'},{name:'覚悟あふれ',tip:'覚悟が どんどん たまる。奥義の うちあい'},{name:'花火まつり',tip:'花火玉が ふりつづける'},{name:'どこでも崖',tip:'どこに いても 崖ぎわの 力'},{name:'ひび うつし',tip:'当てると 自分の ひびが 半分 へる'}];
export const ITEMS={yu:{name:'薬湯',tip:'ひび −35'},ishi:{name:'崖石',tip:'10秒間 どこでも 崖ぎわの力'},hi:{name:'覚悟の灯',tip:'覚悟 +45'},tama:{name:'花火玉',tip:'たたくと とんで ばくはつ'}};
// 受け身：受付の コマ数・早すぎた時に 受けつけない コマ数・COMの つよさごとの 成功の 割合
export const UKE={win:14,cd:34,com:[0,0,.08,.25,.5,.7]};
const WAVE=M('boom',1,1,1,8,72,8.5,4,[0,0,0],{id:'wv'});
const GWV=M('boom',1,1,1,6,70,8,5,[0,0,0],{id:'gw'});/* クロガネの 地を はしる 火 */
const SHK=M('boom',1,1,1,6,80,7,3,[0,0,0],{id:'lq'});/* 重い 急降下の 着地の ゆれ */
// いまの 当たり：前 → 後ろ のように 途中で 変わる技は hb2=[何コマ目から, 当たり]
export const hbOf=(f,m)=>m.hb2&&f.t>=m.st+m.hb2[0]?m.hb2[1]:m.hb;
const TAMA=M('boom',1,1,1,17,48,11,16,[0,0,0],{strong:1,fx:'fire',id:'tama'});
for(const k in FIGHTERS){const f=FIGHTERS[k];f.key=k;f.m.kz=M('grab',7,3,27,1,45,1,0,[[1.3,1.15,.52],[.6,1.15,.45]],{grab:1});
 for(const [n,t] of Object.entries(THROW[k]))f.m[n]={...M(...t[0],[0,0,0]),thr:1,...t[1]};
 f.m.X={kurogane:M('Hover',34,8,46,42,42,19,25,[[1.6,.9,2.1]],{armor:1,strong:1,quake:1,super:1,name:'奥義・大鍛冶'}),shigure:M('iai',30,6,44,38,40,18,25,[[2.2,1.2,1.4],[4.6,1.2,1.2]],{strong:1,super:1,mv:[29,34,0],name:'奥義・驟雨一閃'}),hibana:M('Shootup',28,1,46,36,60,17,23,[0,0,0],{super:1,shot:{k:'shell',v:3,vy:19,life:64,r:3.6,g:20},name:'奥義・三尺玉'}),nagi:M('Palm',22,8,40,34,42,17,25,[[1.6,1.2,1.3],[3.4,1.3,1.4]],{strong:1,super:1,fx:'wind',name:'奥義・凪ぎ払い'}),misaki:M('Lunge',28,7,44,37,38,18,25,[[2.4,1.1,1.1],[4.6,1.1,1.1],[6.8,1.1,1.1]],{strong:1,super:1,name:'奥義・岬うがち'}),amane:M('kopen',30,10,46,36,46,17.5,25,[[1.6,1.3,1.4],[3.6,1.7,1.7],[5.4,2.3,1.7]],{strong:1,super:1,um:1,refl:1,fx:'rain',name:'奥義・千の雨'}),iwao:M('Shiko',36,8,46,38,58,18.5,25,[[0,.7,1.7],[2.6,.5,1.3],[-2.6,.5,1.3],[4.8,.45,1.2],[-4.8,.45,1.2]],{armor:1,strong:1,super:1,quake:1,dz:1,name:'奥義・山ゆるがし'}),tsuzumi:M('Doon',32,9,46,37,52,18,25,[[1.4,1.2,1.7],[-1.2,1.2,1.5],[3.4,1.3,1.3]],{strong:1,super:1,quake:1,fx:'drum',name:'奥義・千秋万雷'}),touma:M('Tfest',30,10,46,35,56,17.5,25,[[0,1.3,2.0],[0,2.7,1.5]],{strong:1,super:1,tw:2.5,fx:'tou',name:'奥義・千灯送り'}),yosuga:M('Kfest',30,10,46,35,46,18,25,[[1.7,1.1,1.1],[3.5,1.3,1.1],[5.2,1.5,1.0],[-1.7,1.2,1.1],[-3.4,1.4,1.0]],{strong:1,super:1,name:'奥義・腐れ縁'})}[k];if(f.grip)Object.assign(f.m.kz,{st:6,rec:29,hb:[[1.5,1.15,.6],[.6,1.15,.5]]});for(const n in f.m)f.m[n].id=n;}
// COMが 見る 間合い：立ち攻撃 rn・横攻撃 rs の とどく 長さ
for(const k in FIGHTERS){const f=FIGHTERS[k],q=Math.sqrt(f.h/1.8),L=m=>Math.max(...m.hb.map(b=>b[0]*q+b[2]))+(m.sv?m.sv[1]*Math.abs(m.sv[1])/72:0);f.rn=L(f.m.n1);f.rs=L(f.m.s);}
export const KEYS=Object.keys(FIGHTERS).filter(k=>!FIGHTERS[k].wip);
export const NOIN={x:0,y:0,a:0,b:0,j:0,g:0,s:0};// j：1＝ジャンプ、2＝小ジャンプ（ジャンプボタン 2つ・小ジャンプボタン）
// 小ジャンプ：高さ（速さの倍率）・同時押しで 出した時の 空中攻撃の 力
export const HOP={v:.72,atk:.88};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sgn=Math.sign,rad=d=>d*Math.PI/180;
const CAN=new Set(['n1','n2','n3','n4','n5','s','s2','u','dn','na','fa','ba','ua']);
const NOPUSH=new Set(['roll','out','hold','held','throw']);
export class Rng{constructor(s){this.s=s>>>0||1;}n(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}}
// 主（ぬし）：勝ち抜きの さいごの相手。鎧（pl 0〜100）が ある間は ひるまず、割ると しばらく ふらつく
const BS=1.5;
// 主退治：人数ごとの 鎧の かたさ・攻撃、強さ（1〜5）ごとの 攻撃
export const CO={pl:[1,1,1.65,2.6],atk:[1,1,1.08,1.22],lv:[0,.82,.89,.97,1,1]};
const BH_=h=>[h[0]*Math.sqrt(BS),h[1],h[2]*1.38,h[3]??1];
const boss=c=>({...c,h:c.h*BS,w:c.w*1.4,weight:185,run:4.4,air:4.2,m:Object.fromEntries(Object.entries(c.m).map(([k,m])=>[k,{...m,hb:Array.isArray(m.hb[0])?m.hb.map(BH_):m.hb,...(m.hb2?{hb2:[m.hb2[0],m.hb2[1].map(BH_)]}:{})}]))});
// 関所やぶりの 力（trek.js）。atk 攻撃・gain 覚悟・leech ひび吸い・edge 崖の血（spd・jmp・wt は f.c に 入る）
const NOPX=Object.freeze({});
const bossR=c=>({...c,run:6.2,m:Object.fromEntries(Object.entries(c.m).map(([k,m])=>[k,m.st>16?{...m,st:Math.round(m.st*.84)}:m]))});// 炉が あばれだした時
// 主の 性能は いつも 同じ物を わたす（COMが 技を「同じ物か」で くらべるため）
const BC={};export const bossC=f=>{const k=f.key+(f.rage?1:0);return BC[k]||(BC[k]=f.rage?bossR(bossC({key:f.key})):boss(FIGHTERS[f.key]));};
export class Match{
 // players:[{key,team?,cpu(0=人,1〜5),handi,col}]
 // opt:{stocks,time(秒,0=なし),hp(体力制の体力,0=なし),train,stage, sup 切り札, gim 仕掛け, edge 崖ぎわの力, items 0〜2, kb ふっとび, ff 仲間への攻撃}
 constructor(players,opt={}){this.opt={stocks:3,time:0,hp:0,train:false,stage:0,sup:1,gim:1,edge:1,items:0,kb:1,ff:0,mod:0,...opt};const md=this.mod=MODS[this.opt.mod]?this.opt.mod:0;if(md===3)this.opt.sup=1;if(md===5)this.opt.edge=1;if(md===4)this.opt.items=2;const cs=k=>md===2?{...FIGHTERS[k],grav:FIGHTERS[k].grav*.60,fall:FIGHTERS[k].fall*.62}:FIGHTERS[k],cp=(k,x)=>{const c=cs(k);if(!x)return c;const v=1+.07*(x.spd||0);return{...c,run:c.run*v,air:c.air*v,airAcc:c.airAcc*v,jumps:c.jumps+(x.jmp||0),weight:c.weight*(1+.09*(x.wt||0))};};this.cp=cp;/* 控えを 文字から もどす時の 性能 */this.cq=f=>{return f.boss?bossC(f):cp(f.key,f.px);};this.S=STAGES[this.opt.stage]||STAGES[0];this.items=[];this.itT=360;this.bell=this.S.bell&&this.opt.gim?{cd:120,w:null}:null;this.t=0;this.opt.seed=(opt.seed||Date.now())>>>0||1;this.rng=new Rng(this.opt.seed);this.crng=new Rng(this.opt.seed^0x5bd1e995);this.ev=[];this.shots=[];this.stop=0;this.over=false;this.lift=liftY(0);this.liftV=0;this.sl=0;this.vo=0;/* 噴き上がりの 時刻の ずらし（試練だけ） */
  const xs=this.opt.co?players.length===2?[-5,5]:[...[-6.6,-4,-1.4].slice(0,players.length-1),5.5]:[[0],[-5,5],[-6.5,0,6.5],[-7.5,-2.5,2.5,7.5]][players.length-1];
  this.fl=this.S.flap&&this.opt.gim?[{w:0,t:0},{w:0,t:0}]:null;this.f=players.map((p,i)=>({i,key:p.key,sq:p.sq||null,kt:-1,ktt:0,team:p.team??i,col:p.col||0,stone:0,hold:-1,heldBy:-1,ht:0,c:p.boss?bossC(p):cp(p.key,p.px),boss:p.boss?1:0,pl:p.boss?100:0,plT:0,rage:0,cpu:p.cpu||0,handi:p.handi||0,px:p.px||NOPX,x:xs[i],y:0,vx:0,vy:0,kx:0,ky:0,dir:this.opt.co?(p.boss?-1:1):xs[i]<=0?1:-1,st:'idle',t:0,ground:'main',jumps:0,hibi:Math.max(p.start||0,md===1&&!this.opt.hp?100:0),stocks:p.sq?p.sq.length:p.stocks||(this.opt.co>1&&p.boss?3:this.opt.stocks),kos:0,falls:0,dealt:0,cn:0,cl:[],cdm:0,cb:-1,gauge:0,guard:100,inv:0,move:null,hitSet:new Set(),chg:0,in:{...NOIN},pv:{...NOIN},buf:{},stun:0,combo:0,comboT:0,edge:0,lastBy:-1,lastT:0,ledgeCd:0,lgn:0,free:false,airdodge:false,drop:0,rank:0,ai:{},frz:0,flash:0,heat:0,chw:0,shp:0,hp1:0,blv:0,bok:0,bln:-9,tn:0,tx:0,ty:0,tc:0,td:0,ln:-1,lt:0,ly:0}));this.bc=0;}
 // まるごと 控える・もどす（練習の 位置セーブと、コンボさがしに 使う）。人の入れ物そのものは 変えない
 snap(){const c=f=>({...f,hitSet:new Set(f.hitSet),in:{...f.in},pv:{...f.pv},buf:{...f.buf},ai:{...f.ai},cl:[...(f.cl||[])],stale:[...(f.stale||[])]}),I=new Map(this.items.map(q=>[q,{...q}])),F=this.f.map(c);
  // COMが ねらっている道具は、控えの中の 同じ道具を さすように つなぎ直す
  for(const f of F)if(f.ai.it)f.ai.it=I.get(f.ai.it)||{...f.ai.it};return{t:this.t,bc:this.bc,sd:this.sd,time:this.opt.time,over:this.over,rs:this.rng.s,cs:this.crng.s,stop:this.stop,lift:this.lift,liftV:this.liftV,sl:this.sl,itT:this.itT,f:F,shots:this.shots.map(s=>({...s})),items:[...I.values()],fl:this.fl&&this.fl.map(q=>({...q})),bell:this.bell&&{cd:this.bell.cd,w:this.bell.w&&{...this.bell.w,hit:new Set(this.bell.w.hit)}}};}
 load(s){const K=this.f;this.f=s.f;this.items=s.items;const q=this.snap();this.f=K;this.items=q.items;this.sd=s.sd;this.opt.time=s.time;this.over=s.over;K.forEach((f,i)=>{for(const k in f)if(!(k in q.f[i]))delete f[k];Object.assign(f,q.f[i]);});this.t=s.t;this.bc=s.bc;this.rng.s=s.rs;this.crng.s=s.cs;this.stop=s.stop;this.lift=s.lift;this.liftV=s.liftV;this.sl=s.sl;this.itT=s.itT;this.shots=s.shots.map(v=>({...v}));this.bell=s.bell&&{cd:s.bell.cd,w:s.bell.w&&{...s.bell.w,hit:new Set(s.bell.w.hit)}};this.fl=s.fl&&s.fl.map(q=>({...q}));this.ev.length=0;}
 emit(k,o){if("k" in o)throw Error("emit: k は 種類の名前に使う");this.ev.push({k,...o});}
 // 土俵の中か（きざんだ人が 場外に なるか、時間が すぎると きえる）
 // 床の はし：はね床が 外れている側は 内がわに なる
 H(x){const q=this.fl&&this.fl[x>=0?1:0];return q&&q.t>=FL.warn?this.S.flap:this.S.half;}
 // COMから 見た はし：外れそうな 合図の間は もう 内がわだと 思って 逃げる
 Hc(x){const q=this.fl&&this.fl[x>=0?1:0];return q&&q.t>0?this.S.flap:this.S.half;}
 // はね床を 痛める（x の所に v）
 tap(x,v){const S=this.S;if(!this.fl||this.show||Math.abs(x)<S.flap-.1||Math.abs(x)>S.half+.4)return;const s=x>=0?1:0,q=this.fl[s];if(q.t>0)return;const a=Math.floor(q.w/FL.hp*3);q.w+=v;if(q.w>=FL.hp){q.w=FL.hp;q.t=1;this.emit('flwarn',{x:(s?1:-1)*(S.flap+1.5),y:0,s});}else if(Math.floor(q.w/FL.hp*3)>a)this.emit('flcreak',{x:(s?1:-1)*S.flap,y:0,s,n:a+1});}
 stepFl(){const S=this.S;this.fl.forEach((q,s)=>{if(!q.t)return;q.t++;const d=s?1:-1,x=d*(S.flap+1.5);if(q.t===FL.warn){this.emit('fldrop',{x,y:0,s});for(const f of this.f){if(f.dzt>0&&f.dzx*d>S.flap-1)f.dzt=0;if(f.st==='ledge'&&f.ldir===d){f.jumps=1;f.ledgeCd=12;this.set(f,'air');}}for(const i of this.items)if(i.on&&i.p==null&&i.x*d>S.flap){i.on=false;i.vy=0;i.y-=.05;}}
  else if(q.t===FL.warn+FL.dn)this.emit('flrise',{x,y:0,s});else if(q.t>=FL.warn+FL.dn+FL.up){q.t=0;q.w=0;this.emit('flset',{x,y:0,s});for(const f of this.f)if(f.st==='ledge'&&f.ldir===d){f.x=d*(S.flap-.1);f.y=0;f.ground='main';f.dir=-d;this.set(f,'idle');}else if(f.ground===null&&f.st!=='ledge'&&f.st!=='climb'&&f.x*d>S.flap&&f.x*d<S.half&&f.y<=0&&f.y>-1.1&&f.vy<=0)f.y=.02;/* 閉まる時に 沈みかけの人は 床の上へ */}});}
 inDz(x){for(const o of this.f)if(o.dzt>0&&Math.abs(x-o.dzx)<DZ.r)return true;return false;}
 alive(){return this.f.filter(f=>f.st!=='out');}
 foe(a,b){return a!==b&&(a.team!==b.team||!!this.opt.ff);}
 sides(){return new Set(this.alive().map(f=>f.team)).size;}
 step(inputs){this.ev.length=0;if(this.over)return;this.bc++;if(this.stop>0){this.stop--;for(const f of this.f)this.bufIn(f,inputs[f.i]||NOIN);return;}
  this.t++;for(const f of this.f)f.bt=(f.bt||0)+1;const ly=this.opt.gim?liftY(this.t):liftY(0);this.liftV=(ly-this.lift)/DT;this.lift=ly;if(this.S.plats[0]?.slide&&this.opt.gim)this.stepSlide();if(this.S.wind&&this.opt.gim){const w=windAt(this.S,this.t);if(w.p===0)this.emit('windw',{x:w.side*(this.S.wind.x+1.8),y:0,dir:w.side});else if(w.p===90)this.emit('wind',{x:w.side*(this.S.wind.x+1.8),y:0,dir:w.side});}
  for(const f of this.f)this.stepF(f,inputs[f.i]||NOIN);this.holds();this.hits();if(this.bell)this.stepBell();if(this.fl)this.stepFl();if(this.S.vent&&this.opt.gim)this.stepVent();if(this.S.flood&&this.opt.gim)this.stepFlood();this.stepShots();this.stepTou();this.stepLn();if(this.opt.items)this.stepItems();this.push();if(!this.opt.sup)for(const f of this.f)f.gauge=0;
  for(const f of this.f)this.blast(f);
  if(this.opt.time&&this.t>=this.opt.time*60&&!this.over)this.finish();}
 bufIn(f,n){const p=f.in;for(const k of'abjgs')if(n[k]&&!p[k]){f.buf[k]=7;if(k==='g'&&f.st==='hit'&&!(f.ukc>0)){f.uk=UKE.win;f.ukc=UKE.cd;}if(k!=='j'&&k!=='g'){f.bx=n.x;f.by=n.y;f.bt=0;if(f.c.beat){const d=beatD(this.bc),i=(this.bc-d)/BEAT.per,on=d>=-BEAT.a&&d<=BEAT.b;f.bok=!on?-1:f.bln===i?0:1;if(on)f.bln=i;}}}else if(k==='j'&&n.j===2&&p.j===1&&f.st==='air'&&f.t>8)f.buf.j=7;/* 1つを おしたまま もう1つ＝二段とび */else if(f.buf[k]>0&&this.stop<=0)f.buf[k]--;if(Math.abs(n.x)>.6&&Math.abs(p.x)<=.6)f.flick=6;else if(f.flick>0)f.flick--;f.dn1=n.y<-.6&&p.y>=-.6;f.dnb=f.dn1?9:Math.max(0,(f.dnb||0)-1);f.pv=p;f.in={...n};}
 take(f,k){if(f.buf[k]>0){f.buf[k]=0;return true;}return false;}
 set(f,st){if(st==='roll'||st==='spot'||st==='adodge')f.evn=(f.evn||0)+1;if(st==='guard'&&f.st!=='guard')this.emit('wup',{x:f.x,y:f.y+.95,f:f.i});if(st==='guard'&&f.st!=='guard')f.pOk=this.t-(f.lastG??-99)>24&&(!f.cpu||this.rng.n()<[0,.05,.12,.25,.4][f.cpu-1]);f.st=st;f.t=0;if(st!=='idle'&&st!=='run')f.dw=0;if(st!=='air')f.coy=0;if(st==='jsq')f.hp1=0;}
 plats(){return this.S.plats.map((p,i)=>({...p,x:p.slide?p.x+this.sl:p.x,y:p.lift?this.lift:p.y,id:i}));}
 // 吊り台が 動いた分だけ、のっている人と 物も いっしょに 動く
 stepSlide(){const x=slideX(this.S,this.t),d=x-this.sl;this.sl=x;for(const f of this.f)if(f.ground===0)f.x+=d;for(const q of this.items)if(q.on&&q.p===0)q.x+=d;}
 hot(f){const V=this.S.vent;if(!V||!this.opt.gim||!this.opt.edge||f.ground!=='main')return false;const w=ventAt(this.S,this.t+this.vo);return w.warn>0&&f.x*w.side>V.x;}
 stepVent(){const V=this.S.vent,w=ventAt(this.S,this.t+this.vo),x=w.side*(V.x+this.S.half)/2;if(w.p===VENT.on)this.emit('ventw',{x,y:0,dir:w.side});if(w.b===0)this.emit('vent',{x,y:0,dir:w.side});if(!w.k||this.show)return;
  for(const f of this.f){if(f.st==='out'||f.st==='respawn'||f.dead||f.inv>0||f.st==='ledge'||f.st==='climb'||f.x*w.side<V.x-.1||f.x*w.side>this.S.half+.5||f.y>V.top*w.k||f.y<-1.2||this.t-(f.vh??-999)<60)continue;this.ventHit(f,w.side);}}
 ventHit(f,s){f.vh=this.t;const at={x:f.x,y:f.y+1,f:f.i,dir:s};
  if(f.st==='guard'){f.guard-=32;f.gstun=12;this.emit('burn',{...at,g:1});if(f.guard<=0)this.guardBreak(f);return;}
  if(f.pl>0){const by=this.f[f.lastBy]&&this.foe(this.f[f.lastBy],f)?f.lastBy:this.f.find(o=>this.foe(o,f)&&o.st!=='out')?.i??f.i;f.pl-=26;f.plT=0;f.flash=8;this.stop=Math.max(this.stop,6);this.emit('burn',at);if(f.pl<=0){f.pl=0;f.move=null;f.charging=false;f.vx=0;f.stun=0;this.stop=22;this.set(f,f.ground===null?'air':'stun');this.emit('crack',{x:f.x,y:f.y+1.5,f:f.i,by});if(this.opt.co)this.comeback();}return;}
  if(f.hold>=0){const o=this.f[f.hold];f.hold=-1;if(o&&o.heldBy===f.i){o.heldBy=-1;if(o.st==='held')this.set(o,'idle');}}if(f.heldBy>=0){const o=this.f[f.heldBy];f.heldBy=-1;if(o&&o.hold===f.i){o.hold=-1;this.set(o,'idle');}}
  f.hibi=Math.min(999,f.hibi+VENT.d);const k=this.kbk({chg:0},f,{b:13,g:9},VENT.d),di=f.in,a=rad(83-clamp(di.x*s,-1,1)*14);f.uk=f.ukc=0;f.kx=cos(a)*k*s;f.ky=sin(a)*k;f.vx=f.vy=0;f.stun=Math.round(8+k*1.1);f.kpow=k;f.move=null;f.charging=false;f.free=false;f.fastf=false;f.flash=10;f.ground=null;f.y+=.03;f.dir=-s;f.cb=-1;f.jumps=Math.min(f.jumps||1,1);this.set(f,'hit');this.hpOut(f,null);this.stop=Math.max(this.stop,8);this.emit('burn',at);}
 // 水の 流れ：まん中では 弱く、ふちほど 強い
 stepFlood(){const w=floodAt(this.S,this.t);if(w.p===FLD.on)this.emit('floodw',{x:0,y:0});if(w.b===0)this.emit('flood',{x:0,y:0});if(!w.k||this.show)return;
  for(const f of this.f){if(f.dead||f.ground!=='main'||f.y>.05||['out','respawn','ledge','climb','held'].includes(f.st))continue;const s=sgn(f.x),a=Math.abs(f.x),H=this.H(s)-.3;if(s&&a<H)f.x=s*Math.min(H,a+FLD.flow*w.k*Math.min(1,.12+a/8)*DT);if(this.opt.sup&&f.edge>0&&f.gauge<100)f.gauge=Math.min(100,f.gauge+FLD.gain*f.edge*w.k);}}
 atkMul(f){return(this.hot(f)?VENT.hot:1)*(f.bare?.55:1)*(f.boss?.86*(this.opt.co?CO.atk[this.opt.co]*CO.lv[this.opt.bl||3]:1):1)*(1+.35*(f.stone>0?1:f.edge))*(1+f.handi*.15)*(1+.1*(f.px.atk||0));}
 // 拍に 合った 打ちこみ：bok 1＝ぴったり、-1＝はずれ、2＝向きの なおし（もう 数えない）
 onBeat(f,m){const k=f.bok;f.bok=0;if(k===1){f.blv=Math.min(3,f.blv+1);this.emit('beat',{f:f.i,x:f.x,y:f.y,n:f.blv});}else if(k===-1&&f.blv>0){f.blv--;this.emit('beatx',{f:f.i,x:f.x,y:f.y,n:f.blv});}
  if(k<=0&&m.id!=='N')return;const v=f.blv;if(!v)return;const nn=m.id==='N';f.move={...m,bt:v,d:m.d*(1+(nn?.30:.10)*v),b:m.b+(nn?.8:.25)*v,g:m.g*(1+(nn?.28:.07)*v),rec:Math.max(8,m.rec-(nn?0:2*v)),strong:m.strong||nn&&v>2?1:0,hb:nn?m.hb.map(h=>[h[0],h[1],h[2]+v*.17]):m.hb};if(nn)f.blv=0;}
 start(f,id){f.mn=(f.mn||0)+1;/* 技の 通し番号 */if(id==='F'&&f.ground===null)f.fu=f.fu?2:1;/* 横必殺が 空で 本来の 勢いを 出すのは 足を 着けるまでに 1回（くり返して 登りつづけられないように） */if(id==='F'&&f.key==='hibana'){if(this.shots.some(s=>s.own===f.i&&s.m.id==='F'&&!s.dead))id='F2';else if(f.fcd>this.t)id='N';/* つぎの玉を 用意している間は 火矢 */}/* 尺玉は 1つだけ。もう一度で その場で 爆ぜる */if(id==='B'&&f.c.tou&&f.tn>0&&!f.tc)id='B2';const lk=f.c.link&&f.ln>=0?this.f[f.ln]:null;if(lk&&(id==='N'||id==='B'))id+='2';let m=f.c.m[id];if(lk&&id==='F'){const dx=lk.x-f.x,dy=lk.y-f.y;f.dir=sgn(dx)||f.dir;m={...m,mv:[10,clamp(Math.abs(dx)*3.4,12,22),dy>1.2?Math.min(17,7+dy*3):0],st:Math.min(18,12+Math.max(0,Math.abs(dx)-2)*1.6|0)};}f.move=m;if(f.c.beat&&id!=='kz'&&!m.super&&!m.thr)this.onBeat(f,m);f.hitSet=new Set();f.chg=f.chw=0;f.charging=!!(m.strong&&!m.super&&'SUD'.includes(id));this.set(f,'attack');f.landed=false;f.conn=false;if(id==='N'&&f.c.rainy&&f.rain>0){const r=f.rain;f.rain=0;f.move={...m,d:m.d*(1+.85*r),b:m.b+r*1.1,g:m.g*(1+.42*r),rec:m.rec+r*3,rain:r,strong:r>2,hb:m.hb.map(h=>[h[0]+r*.22,h[1],h[2]+r*.16])};}{const n=this.aim(f);if(Math.abs(n.x)>.4&&(!m.air||m.mv)&&id!=='ba'&&!(lk&&id==='F'))f.dir=sgn(n.x);if(m.lk&&lk)f.dir=sgn(lk.x-f.x)||f.dir;}f.bt=0;if(m.super){f.gauge=0;this.emit('super',{f:f.i,x:f.x,y:f.y+1});this.stop=26;}if(m.hop&&f.ground!==null){f.ground=null;f.y+=.1;f.vy=m.hop;f.jumps=1;this.emit('jump',{f:f.i,x:f.x,y:f.y});}if(m.super)this.emit('name',{f:f.i,name:m.name});this.emit('swing',{f:f.i,m:id});}
 // ジャンプと 攻撃の 同時押し：いちばん早い 小ジャンプ攻撃（向きは 押した時の 向き）
 both(f){if(!(f.buf.j>0&&(f.buf.a>0||f.buf.s>0)&&f.ground!==null))return false;f.buf.j=0;f.move=null;f.charging=false;this.set(f,'jsq');f.hp1=1;return true;}
 // 先行入力：待っていた攻撃は、押した瞬間の向きで出す（その時 まんなかなら 今の向き）
 aim(f){const n=f.in;if(!((f.bt||0)>0&&Math.max(Math.abs(f.bx),Math.abs(f.by))>.4))return n;return{...n,x:f.bx,y:f.by};}
 tryAct(f,air){const n=this.aim(f),up=n.y>.5,dn=n.y<-.5,sd=Math.abs(n.x)>.4;
  if(n.g&&f.buf.b>0&&f.gauge>=100){this.take(f,'b');this.start(f,'X');return true;}
  if(!air&&n.g&&f.buf.a>0){this.take(f,'a');this.start(f,'kz');return true;}
  if(this.take(f,'b')){if(f.free&&air)return false;if(f.bare&&!up&&!dn&&!sd){this.emit('nomori',{f:f.i,x:f.x,y:f.y+1.4});return false;}this.start(f,up?'Up':dn?'B':sd?'F':'N');return true;}
  if(this.take(f,'s')){f.btn='s';if(air)this.start(f,up?'ua':dn?'da':sd?(sgn(n.x)===f.dir?'fa':'ba'):'na');else this.start(f,up?'U':dn?'D':'S');return true;}
  if(this.take(f,'a')){f.btn='a';if(air)this.start(f,up?'ua':dn?'da':sd?(sgn(n.x)===f.dir?'fa':'ba'):'na');else this.start(f,up?'u':dn?'dn':sd?'s':'n1');return true;}return false;}
 bossT(f){if(f.pl<=0){if(f.st!=='stun'&&f.st!=='hit'&&f.st!=='down')f.plT++;if(f.plT>420){f.pl=100;f.plT=0;this.emit('replate',{x:f.x,y:f.y+1.5,f:f.i});}}if(!f.rage&&f.hibi>=90&&f.st==='idle'){f.rage=1;f.c=bossC(f);this.emit('rage',{x:f.x,y:f.y+1.5,f:f.i});}}
 stepF(f,n){const c=f.c;this.bufIn(f,n);n=f.in;if(f.st==='out')return;f.t++;if(f.boss)this.bossT(f);if(f.inv>0)f.inv--;if(f.ledgeCd>0)f.ledgeCd--;if(f.flash>0)f.flash--;if(f.drop>0)f.drop--;if(f.stone>0)f.stone--;if(f.comboT>0&&--f.comboT===0)f.combo=0;if(f.st!=='guard'&&f.st!=='stun')f.guard=Math.min(100,f.guard+.18);
  const gr=f.ground!==null;if(gr||f.st==='hit'||f.st==='respawn')f.lgn=f.fu=f.svn=0;if(gr||f.st!=='attack')f.shp=0;if(f.st==='ledge')f.fu=0;const e=gr&&f.ground==='main'||f.st==='ledge'?clamp((Math.abs(f.x)-this.H(f.x)+this.S.half-this.S.edge0+1.7*(f.px.edge||0))/(this.S.half-this.S.edge0-.6),0,1):f.edge*.96;f.edge=this.mod===5?1:e<.02||!this.opt.edge?0:e;if(this.mod===3&&this.opt.sup&&f.gauge<100&&f.st!=='respawn')f.gauge=Math.min(100,f.gauge+.17);if(f.dzt>0)f.dzt--;if(f.ktt>0)f.ktt--;if(f.blv>0&&this.bc-f.bln*BEAT.per>BEAT.per*5){f.blv--;f.bln+=2;}if(gr&&f.ground==='main'&&f.edge<DZ.e&&this.inDz(f.x))f.edge=DZ.e;if(f.edge>.5&&gr&&f.gauge<100)f.gauge=Math.min(100,f.gauge+.045);
  const walk=(max,ac)=>{const t=n.x*max;f.vx+=clamp(t-f.vx,-ac*DT,ac*DT);};const fric=a=>{f.vx-=clamp(f.vx,-a*DT,a*DT);};let g=c.grav;
  switch(f.st){
  case'enter':case'respawn':f.vx=f.vy=0;f.ground=null;f.y=8.2-Math.min(1,f.t/40)*1.2;f.x+=((f.rx||0)-f.x)*.1;f.inv=100;if(f.t>40&&(f.t>170||Math.abs(n.x)>.5||n.y<-.5||f.buf.a||f.buf.j||f.buf.b||f.buf.s)){this.set(f,'air');f.inv=110;}return;
  case'idle':case'run':
   if(!gr){this.set(f,'air');f.jumps=Math.max(f.jumps,1);break;}
   f.jumps=0;f.free=false;f.airdodge=false;
   if(this.both(f)||this.tryAct(f,false))break;
   if(this.take(f,'j')){this.set(f,'jsq');break;}
   if((n.g||f.buf.g>0)&&f.guard>8){f.buf.g=0;this.set(f,'guard');break;}
   if(f.dn1&&f.ground!=='main'&&!(f.dw>0))f.dw=5;
   if(f.dw>0&&--f.dw===0&&f.ground!=='main'){f.dnb=0;f.drop=14;f.ground=null;f.vy=-3;this.set(f,'air');f.jumps=1;break;}
   if(Math.abs(n.x)>.2){f.dir=sgn(n.x);if(f.st!=='run'){this.set(f,'run');this.emit('dash',{f:f.i,x:f.x,y:f.y,dir:f.dir});}walk(c.run*(Math.abs(n.x)>.75?1:.5),sgn(f.vx)!==sgn(n.x)?c.acc*2:c.acc);}else{fric(55);if(f.st==='run')this.set(f,'idle');}break;
  case'jsq':{fric(20);const at=f.buf.a>0||f.buf.s>0;if(at||n.j===2)f.hp1=1;if(f.t>=(f.hp1?3:4)){const lo=f.hp1||!n.j;f.ground=null;f.vy=c.jump*(lo?HOP.v:1);f.jumps=1;f.vx=clamp(f.vx,-c.air*1.15,c.air*1.15);this.set(f,'air');this.emit('jump',{f:f.i,x:f.x,y:f.y,lo:lo?1:0});if(at){f.shp=1;f.y+=.02;this.tryAct(f,true);}}break;}
  case'air':
   if(this.tryAct(f,true))break;if(f.free&&false)break;
   if(f.coy>0&&--f.coy>=0&&f.vy<=0&&f.buf.j>0){f.buf.j=0;f.coy=0;f.vy=c.jump;f.jumps=1;f.t=0;this.emit('jump',{f:f.i,x:f.x,y:f.y});}
   if(f.jumps<c.jumps&&!f.free&&this.take(f,'j')){f.jumps++;f.shp=0;f.vy=c.djump;f.vx=n.x*c.air;if(Math.abs(n.x)>.3)f.dir=sgn(n.x);f.t=0;f.flip=(f.flip||0)+1;this.emit('djump',{f:f.i,x:f.x,y:f.y});}
   if(!f.airdodge&&!f.free&&this.take(f,'g')){f.airdodge=true;this.set(f,'adodge');f.inv=22;const l=hypot(n.x,n.y);f.vx=l>.3?n.x/l*11:0;f.vy=l>.3?n.y/l*11:1;this.emit('dodge',{f:f.i,x:f.x,y:f.y+1,dir:sgn(f.vx)*(Math.abs(f.vx)>2)});break;}
   this.airMove(f,n);break;
  case'adodge':g=f.t<16?0:g*.8;if(f.t<16){f.vx*=.92;f.vy*=.92;}if(f.t>34)this.set(f,'air');break;
  case'land':fric(48);if(f.t>=(f.lag||3))this.set(f,'idle');break;
  case'guard':f.lastG=this.t;fric(50);f.guard-=.32;if(f.guard<=0){this.guardBreak(f);break;}
   if(this.both(f))break;if(f.buf.a>0||f.buf.b>0||f.buf.s>0){if(this.tryAct(f,false))break;}
   if(this.take(f,'j')){this.set(f,'jsq');break;}
   if(f.flick>0&&Math.abs(n.x)>.6&&(n.g||f.t<=5)){/* 守りを はなした あとの 方向は「歩く」。転がりに しない */f.flick=0;f.rdir=sgn(n.x);this.set(f,'roll');f.inv=20;this.emit('dodge',{f:f.i,x:f.x,y:f.y+.6,dir:f.rdir});break;}
   if(n.y>.6&&f.pv.y<=.6&&!(f.gstun>0)){this.set(f,'taunt');f.vx=0;this.emit('taunt',{f:f.i,x:f.x,y:f.y+1.2,ok:0});break;}
   if(f.dn1){this.set(f,'spot');f.inv=20;this.emit('dodge',{f:f.i,x:f.x,y:f.y+.6});break;}
   if(!n.g&&f.t>5&&(f.gstun||0)<=0)this.set(f,'idle');if(f.gstun>0)f.gstun--;break;
  case'roll':{const v=f.t<22?12.5*(1-f.t/26):0;f.vx=f.rdir*v;if(Math.abs(f.x+f.vx*DT)>this.H(f.x)-.2&&f.ground==='main')f.vx=0;if(f.t>=30){f.dir=-f.rdir;this.set(f,'idle');}break;}
  // 挑発：すきだらけ。やりきると 覚悟が たまる（崖ぎわほど たくさん）
  case'taunt':fric(60);if(!gr){this.set(f,'air');break;}if(f.t===40){const g=6+24*f.edge;f.gauge=Math.min(100,f.gauge+g);f.guard=100;this.emit('taunt',{f:f.i,x:f.x,y:f.y+1.2,ok:1,edge:f.edge,g:this.opt.sup?Math.round(g):0});}if(f.t>=52)this.set(f,'idle');break;
  case'spot':fric(60);if(f.t>=27)this.set(f,'idle');break;
  case'stun':fric(40);if(f.t>150-f.hibi*.3){f.guard=60;this.set(f,'idle');}break;
  case'ledge':{f.vx=f.vy=0;f.x=f.ldir*(this.H(f.ldir)+.32);f.y=-1.62*f.c.h/1.8;if(f.t<8)return;if(this.take(f,'a')||this.take(f,'s')){f.x=f.ldir*(this.H(f.ldir)-.7);f.y=0;f.ground='main';f.dir=-f.ldir;f.inv=8;f.ledgeCd=30;this.start(f,'s');break;}
   if(this.take(f,'j')){f.ground=null;f.y=.1;f.vy=c.jump;f.vx=-f.ldir*4;f.jumps=1;f.ledgeCd=30;f.inv=8;this.set(f,'air');break;}if(this.take(f,'g')){f.x=f.ldir*(this.H(f.ldir)-.6);f.y=0;f.ground='main';f.rdir=-f.ldir;f.ledgeCd=30;f.inv=22;this.set(f,'roll');break;}
   if(n.y>.5||n.x*f.ldir<-.5){f.x=f.ldir*(this.H(f.ldir)-.5);f.y=0;f.ground='main';f.dir=-f.ldir;f.ledgeCd=30;f.inv=12;f.lag=14;this.set(f,'climb');break;}if(n.y<-.5||n.x*f.ldir>.5||f.t>240){f.ledgeCd=30;f.jumps=1;this.set(f,'air');}return;}
  case'climb':fric(80);if(f.t>=16)this.set(f,'idle');break;
  case'hold':{fric(60);const o=this.f[f.hold];if(!o||o.st!=='held'||o.heldBy!==f.i){f.hold=-1;this.set(f,'idle');break;}
   f.ht--;for(const k of'abjgs')if(this.take(o,k))f.ht-=7;if(f.hcd>0)f.hcd--;
   if(f.ht<=0||!gr){this.letGo(f,o);break;}if(f.t<5)break;
   let id='';if(Math.abs(n.x)>.5)id=sgn(n.x)===f.dir?'tf':'tb';else if(n.y>.5)id='tu';else if(n.y<-.5)id='td';else if(f.buc&&f.t>=38)id='tf';/* ぶちかましで つかんだら、何も しなくても 前へ 投げる */
   if(id){const m=c.m[id];f.move=m;f.hitSet=new Set();f.chg=0;this.set(f,'throw');if(m.name)this.emit('name',{f:f.i,name:m.name});this.emit('swing',{f:f.i,m:id});break;}
   if((this.take(f,'a')||this.take(f,'s'))&&!(f.hcd>0)){f.hcd=16;const d=1.6*this.atkMul(f);o.hibi+=d;f.dealt+=d;o.flash=8;f.ht-=5;this.stop=4;this.emit('pum',{x:(f.x+o.x)/2,y:f.y+1.2,f:f.i,o:o.i});this.hpOut(o,f);}break;}
  case'throw':{fric(50);const m=f.move;if(f.t===m.st){const o=this.f[f.hold];f.hold=-1;if(o&&o.st==='held'&&o.heldBy===f.i){o.heldBy=-1;const back=m.id==='tb',d=back?-f.dir:f.dir;if(back)f.dir=-f.dir;if(m.quake)this.emit('quake',{x:o.x,y:f.y,f:f.i,gr:true});if(m.fx)this.emit('burst',{f:f.i,fx:m.fx,x:o.x,y:o.y+1,r:.7,s:false});this.launch(f,o,m,m.d*this.atkMul(f),d,o.x,o.y+1);}}
   if(f.t>=m.st+m.rec){f.move=null;this.set(f,gr?'idle':'air');}break;}
  case'held':f.vx=f.vy=f.kx=f.ky=0;return;
  case'hit':{f.stun--;if(f.uk>0)f.uk--;if(f.ukc>0)f.ukc--;const sp=hypot(f.kx,f.ky),dec=16.5*DT;if(sp>0){const k=Math.max(0,sp-dec)/sp;f.kx*=k;f.ky*=k;}
   if(f.stun<=0){f.vx=f.kx*.55;f.vy=f.vy+f.ky*.55;f.kx=f.ky=0;this.set(f,gr?'idle':'air');if(!gr){f.jumps=Math.min(f.jumps,1);f.free=false;}}else if(sp>13&&this.t%2===0)this.emit('trail',{f:f.i,x:f.x,y:f.y+.9,v:sp});break;}
  case'down':fric(40);if(f.t>14&&(Math.abs(n.x)>.5)){f.rdir=sgn(n.x);this.set(f,'roll');f.inv=18;}else if(f.t>14&&(f.buf.a||f.buf.s)){f.buf.a=f.buf.s=0;f.inv=6;this.start(f,'dn');}else if(f.t>14&&(n.y>.5||f.buf.j)||f.t>80){this.set(f,'getup');f.inv=16;}break;
  case'getup':if(f.t>=18)this.set(f,'idle');break;
  case'attack':g=this.attack(f,n,g);break;}
  // 動かす
  if(f.st!=='hit'||true){if(f.ground===null&&g)f.vy=Math.max(f.vy-g*DT,f.fastf?-c.fast:-(f.st==='hit'?c.fall*1.1:c.fall)-(f.move&&f.st==='attack'&&f.move.drop?20:0));}
  // 谷風に のる：ふっとび中・つかまれ中は のらない。下を 入れていれば のらずに 落ちる
  if(this.S.wind&&this.opt.gim&&f.ground===null&&!['hit','held','hold','ledge','climb','out','respawn'].includes(f.st)&&n.y>-.6){const W=this.S.wind,w=windAt(this.S,this.t);if(w.k>0&&f.x*w.side>W.x-.2&&f.x*w.side<W.x+W.w&&f.y<W.top){if(!f.wd)this.emit('ride',{f:f.i,x:f.x,y:f.y});f.wd=12;f.fastf=false;f.vy=Math.min(8.5,f.vy+(g+34)*w.k*DT);}}
  if(f.wd>0)f.wd--;
  // 傘で ゆっくり おりる：とぶを おし続けている間（1回の空中で gl コマまで）
  if(c.glide){const on=f.st==='air'&&f.ground===null&&n.j&&f.vy<0&&!f.fastf&&(f.gl||0)<c.glide&&n.y>-.5;if(on){f.gl=(f.gl||0)+1;f.vy=Math.max(f.vy,-2.1);if(!f.gli)this.emit('umb',{f:f.i,x:f.x,y:f.y+2});}f.gli=on?1:0;}
  const oy=f.y,ox=f.x;f.x+=(f.vx+f.kx)*DT;f.y+=(f.vy+f.ky)*DT;
  // もどりの 手助け：崖の外から 低く もどる時、床の下へ もぐりこまず 崖の 真横で 止まる（つかみやすい）。下を 入れれば 今までどおり 下を くぐれる
  if(f.y<=-1.3-c.h&&f.st!=='hit'&&f.st!=='ledge'&&n.y>-.5){const W=this.H(ox)+c.w*.6,a=Math.abs(ox);if(a>=W-.02&&Math.abs(f.x)<W){f.x=sgn(ox)*W;if(sgn(f.vx)!==sgn(ox))f.vx=0;if(sgn(f.kx)!==sgn(ox))f.kx=0;}}
  this.collide(f,oy);}
 // つかんでいる間：相手は つかんだ人の手の先に いる
 letGo(f,o){f.hold=-1;f.move=null;this.set(f,'idle');f.kx=-f.dir*3;o.heldBy=-1;this.set(o,o.ground!==null?'idle':'air');o.vx=f.dir*6;o.inv=8;this.emit('rel',{x:(f.x+o.x)/2,y:f.y+1.2,f:o.i});}
 holds(){for(const f of this.f)if(f.hold>=0&&f.st!=='hold'&&f.st!=='throw')f.hold=-1;for(const o of this.f){if(o.st!=='held')continue;const f=this.f[o.heldBy];if(!f||f.hold!==o.i||(f.st!=='hold'&&f.st!=='throw')){o.heldBy=-1;const on=Math.abs(o.x)<=this.H(o.x)&&f&&f.ground!==null;o.ground=null;this.set(o,'air');if(on)o.y+=.02;o.jumps=1;continue;}
   let dx=.92,dy=0;o.tilt=0;if(f.st==='throw'){const m=f.move,q=clamp(f.t/m.st,0,1),e=q*q;if(m.id==='tf')dx=.92-.45*sin(q*Math.PI)+.25*e;else if(m.id==='tb'){const a=e*Math.PI*.93;o.tilt=f.dir*a*.86;dx=cos(a)*(1-.22*sin(a));dy=sin(a)*1.45;}else if(m.id==='tu'){dx=.92-.6*q;dy=-.25*sin(q*Math.PI)+1.35*e;}else{const u=q<.8?sin(q*1.25*Math.PI):0;dx=.9-.1*q-.48*u;dy=1.25*u;}/* 持ち上げた時は 手の真上へ */}
   o.x=f.x+f.dir*dx*Math.sqrt(f.c.h/1.8);o.y=f.y+dy;o.dir=-f.dir;o.ground=f.ground;}}
 hold(f,o){f.buc=f.move?.id==='F'?1:0;f.move=null;f.charging=false;f.hold=o.i;f.hcd=0;f.vx=0;f.ht=Math.min(120,(46+o.hibi*.45)*(f.c.grip?1.25:1));if(Math.abs(o.x-f.x)>.1)f.dir=sgn(o.x-f.x);this.set(f,'hold');o.move=null;o.charging=false;o.free=false;o.chg=0;o.buf={};o.vx=o.vy=0;o.heldBy=f.i;this.set(o,'held');this.stop=5;this.emit('grab',{x:(f.x+o.x)/2,y:f.y+1.2,f:f.i,o:o.i});}
 // 体力制：ひびが 体力に とどいたら 力つきる
 hpOut(o,f){if(!this.opt.hp||o.hibi<this.opt.hp||o.dead)return false;o.dead=1;o.deadT=0;o.lastBy=f?f.i:o.lastBy;o.lastT=this.t;if(o.st==='held'){o.heldBy=-1;o.stun=20;o.ground=null;o.y+=.02;o.ky=4;this.set(o,'hit');}return true;}
 airMove(f,n){const c=f.c,k=f.free?.55:1;const t=n.x*c.air*k;if(Math.abs(n.x)>.15)f.vx+=clamp(t-f.vx,-c.airAcc*DT,c.airAcc*DT);else f.vx-=clamp(f.vx,-6*DT,6*DT);if(f.vy<1&&f.dnb>0&&!f.fastf){f.dnb=0;f.fastf=true;f.vy=-c.fast;}
  if(f.vy<2&&f.ledgeCd<=0&&n.y>-.4){const s=sgn(f.x),d=Math.abs(f.x)-this.H(f.x);if(d>-.1&&d<.95&&f.y<-.35&&f.y>-2.5&&!this.f.some(o=>o!==f&&o.st==='ledge'&&o.ldir===s)){f.ldir=s;f.dir=-s;f.fastf=false;/* 足を 着けるか 打たれるまでは、2回目からの つかみに 無敵なし（崖の 往復で 逃げつづけられないように） */if(!f.lgn)f.inv=Math.max(f.inv,34);f.lgn=(f.lgn||0)+1;f.free=false;f.jumps=1;f.airdodge=false;f.ground=null;f.kx=f.ky=0;this.set(f,'ledge');this.emit('ledge',{f:f.i,x:s*this.H(s),y:0});}}}
 attack(f,n,g){const m=f.move,c=f.c;const gr=f.ground!==null;
  // 押しずれ：ボタンが 向きより 1〜2コマ 早かった時は、向きつきの技に 直す
  if(f.t<=2&&((m.id==='N'||m.id==='N2')&&n.b||m.id==='n1'&&n.a&&gr)&&!f.conn){const u=n.y>.5,d=n.y<-.5,q=Math.abs(n.x)>.4,id=m.id==='N'||m.id==='N2'?u?'Up':d?'B':q?'F':'':u?'u':d?'dn':q?'s':'';if(id&&!(f.bx===n.x&&f.by===n.y)){if(m.rain)f.rain=m.rain;if(m.bt){f.bok=2;if(m.id==='N')f.blv=m.bt;}this.start(f,id);return g;}}
  if(gr&&f.t<=3&&f.t<m.st&&f.buf.j>0&&f.btn&&/^(n1|s|u|dn|S|U|D)$/.test(m.id)&&!f.conn){f.buf[f.btn]=7;f.buf.j=7;if(m.bt)f.blv=m.bt;this.both(f);return g;}
  if(f.t===3&&m.name&&!m.super)this.emit('name',{f:f.i,name:m.name});
  if(f.charging){if(f.t>=Math.floor(m.st*.6)){const C=m.ct||60;if(n.s&&f.chw<60){f.t=Math.floor(m.st*.6);if(f.chg<C)f.chg++;else f.chw++;f.vx*=.8;if((f.chg+f.chw)%12===1)this.emit('charge',{f:f.i,x:f.x,y:f.y+1,v:f.chg/C});return g;}f.charging=false;}}
  if(gr)f.vx-=clamp(f.vx,-(m.keep&&f.t>=m.st&&f.t<m.st+m.ac?3:36)*DT,(m.keep&&f.t>=m.st&&f.t<m.st+m.ac?3:36)*DT);else if(!m.mv||f.t>m.mv[0]+14)this.airMove(f,n);
  if(m.mv&&f.t===m.mv[0]&&m.id==='F'&&f.fu===2){f.vx=f.dir*Math.min(4.5,m.mv[1]*.35);this.emit('spent',{f:f.i,x:f.x,y:f.y+.9});}
  else if(m.mv&&f.t===m.mv[0]){if(m.id==='F'&&m.mv[2]>5)f.fu=1;f.vx=f.dir*m.mv[1]+(m.free?n.x*2.2:0);if(m.mv[2]){f.vy=m.mv[2];f.ground=null;f.jumps=Math.max(1,f.jumps);f.fastf=false;}if(m.free)f.free=true;if(c.link&&m.id==='Up'&&!gr)this.hook(f);this.emit('launch',{f:f.i,x:f.x,y:f.y,fx:m.fx});}
  // ふみこみ・引き・反動
  if(m.sv&&f.t===m.sv[0]){if(m.sv[1]!==null)f.vx=f.dir*m.sv[1]*(gr&&m.sv[1]>0&&this.near(f)<1.05?.2:1);if(m.sv[2]!==undefined&&!(m.sv[2]>0&&!gr&&f.svn>1)){f.vy=m.sv[2];if(m.sv[2]>0){f.svn=gr?0:(f.svn||0)+1;if(gr){f.ground=null;f.jumps=Math.max(1,f.jumps);f.y+=.02;}f.fastf=false;}}}
  if(m.sv&&gr&&f.ground==='main'&&f.vx*f.x>0&&Math.abs(f.x+f.vx*DT)>this.H(f.x)-.25)f.vx=0;
  if(m.stp&&(gr?f.ground==='main':m.stp>1&&f.y>-.05&&f.y<1.2&&Math.abs(f.x)<this.H(f.x))&&f.vx*f.x>0&&Math.abs(f.x+f.vx*DT)>this.H(f.x)-.3)f.vx=0;/* 重い 突進は 崖ぎわで ふみとどまる */
  if(m.lk&&f.t===m.st)this.pull(f,m);
  if(m.drop&&f.t===m.st){f.vy=m.drop;}
  if(m.rn&&f.t===m.st){f.rain=Math.min(3,(f.rain||0)+1);this.emit('rain',{f:f.i,x:f.x,y:f.y+2.3,n:f.rain});}
  if(m.id==='F'&&f.fu!==2&&f.t<m.st+m.ac&&!gr){g*=.25;if(f.vy<0&&f.t<m.st)f.vy*=.7;}
  if(m.selfmv&&f.t===m.st){f.vx=-f.dir*-m.selfmv[0];if(!gr)f.vy=m.selfmv[1];}
  if(m.det&&f.t===m.st){for(const s of this.shots)if(s.own===f.i&&s.m.id==='F'&&!s.dead)s.life=0;this.emit('det',{f:f.i,x:f.x+f.dir*.7,y:f.y+1.4});}
  if(m.shot&&f.t===m.st){const s=m.shot,up=m.id==='X';this.shots.push({own:f.i,k:s.k,x:f.x+f.dir*(up?.2:.95),y:f.y+(up?2.2:1.25),vx:f.dir*s.v,vy:s.vy,g:s.g||0,r:s.r,life:s.life,m,mul:this.atkMul(f),dir:f.dir,t:0,id:this.t*4+f.i});if(s.k==='oni'&&f.tn>0){const d=sgn(f.x-f.tx)||-f.dir;this.shots.push({own:f.i,k:'oni',x:f.tx+d*.5,y:f.ty+TOU.y,vx:d*s.v,vy:0,g:0,r:s.r,life:s.life,m,mul:this.touMul(f),dir:d,t:0,id:this.t*4+f.i+.5,tl:1});this.emit('tshot',{f:f.i,x:f.tx,y:f.ty+TOU.y,dir:d});}if(s.k==='mori')f.bare=true;this.emit('shoot',{f:f.i,x:f.x+f.dir*.95,y:f.y+1.25,sk:s.k});}
  if(f.t===m.st&&m.quake){if(f.ground==='main')this.tap(f.x,20);this.emit('quake',{x:f.x+f.dir*1.5,y:f.y,f:f.i,gr});if(f.boss&&gr&&f.ground==='main')for(const q of[1,-1])this.shots.push({own:f.i,k:'wave',x:f.x+q*1.6,y:f.y+.35,vx:q*(f.rage?10.5:8.5),vy:0,g:0,r:.42,life:62,m:WAVE,mul:1,dir:q,t:0,id:this.t+q});}
  if(f.t===m.st&&m.wv&&gr&&!f.boss)for(const q of[1,-1])this.shots.push({own:f.i,k:'wave',x:f.x+q*2.3,y:f.y+.35,vx:q*9,vy:0,g:0,r:.4,life:22,m:GWV,mul:this.atkMul(f),dir:q,t:0,id:this.t*4+f.i+q*.25});
  if(f.t===m.st&&m.tou){if(f.td>0||f.tn>0&&f.tc>0)this.emit('tno',{f:f.i,x:f.x+f.dir*.6,y:f.y+1.1});else{f.tn=TOU.life;f.tc=12;f.tx=f.x+f.dir*.55;f.ty=f.y;if(gr&&Math.abs(f.tx)>this.H(f.tx)-.3&&Math.abs(f.x)<=this.H(f.x))f.tx=f.x;this.emit('tput',{f:f.i,x:f.tx,y:f.ty+TOU.y});}}
  if(f.t===m.st&&m.swp){if(f.tn>0){const x=f.x,y=f.y;f.x=f.tx;f.y=f.ty+.02;f.tx=x;f.ty=y;f.tc=TOU.cd;f.ground=null;f.vx=0;f.vy=2.5;f.kx=f.ky=0;f.fastf=false;f.jumps=Math.max(1,f.jumps);f.inv=Math.max(f.inv,6);f.dir=sgn(x-f.x)||f.dir;this.emit('tswap',{f:f.i,x:f.x,y:f.y+1,x2:x,y2:y+1});}else{f.move=null;this.set(f,gr?'idle':'air');return g;}}
  if(f.t===m.st&&m.dz&&gr&&f.ground==='main'){f.dzx=clamp(f.x,-this.H(-1)+1,this.H(1)-1);f.dzt=DZ.t;this.emit('dohyo',{x:f.dzx,y:0,f:f.i});}
  if(f.t===m.st&&m.fx&&m.hb[0][2])this.emit('burst',{f:f.i,fx:m.fx,x:f.x+f.dir*m.hb[0][0],y:f.y+m.hb[0][1],r:m.hb[0][2],s:!!m.strong});
  const end=m.st+m.ac+(m.hr&&f.conn?m.hr:m.rec);/* hr＝当てた時だけ 早く 動ける */
  // 当てた時だけ：弱い攻撃の終わりを ジャンプか 必殺で 打ち消せる（空ぶり・守られた時は できない）
  if(f.conn&&CAN.has(m.id)&&f.t>m.st){if(gr&&f.buf.j>0){f.buf.j=0;f.move=null;f.conn=false;if(Math.abs(n.x)>.4)f.vx=sgn(n.x)*c.run*.75;this.set(f,'jsq');this.emit('cancel',{f:f.i,x:f.x,y:f.y+.2});return g;}
   if(f.buf.b>0&&!n.g&&!(f.free&&!gr)){n=this.aim(f);f.buf.b=0;f.conn=false;this.emit('cancel',{f:f.i,x:f.x,y:f.y+1});this.start(f,n.y>.5?'Up':n.y<-.5?'B':Math.abs(n.x)>.4?'F':'N');return g;}
   if(!gr&&f.buf.j>0&&f.jumps<c.jumps&&!f.free){f.buf.j=0;f.move=null;f.conn=false;f.jumps++;f.vy=c.djump*.92;f.vx=n.x*c.air;f.flip=(f.flip||0)+1;this.set(f,'air');this.emit('cancel',{f:f.i,x:f.x,y:f.y+.6});this.emit('djump',{f:f.i,x:f.x,y:f.y});return g;}}
  if(m.next&&f.t>m.st+m.ac&&f.t<end-1&&(f.buf.a>0||m.strong&&f.buf.s>0)&&Math.abs(n.y)<.5){const hit=f.conn;f.buf.a=0;if(m.strong)f.buf.s=0;this.start(f,m.next);if(hit&&gr)f.vx=f.dir*clamp((this.near(f)-.9)*9,0,6.5);return g;}
  if(f.t>=end){f.move=null;this.set(f,gr?'idle':'air');}
  return g;}
 // 受け身：床や壁に たたきつけられる 直前に 守りを おすと 立て直す（早すぎる・連打は だめ）
 uke(f,wall){if(!(f.uk>0)||f.dead||f.st!=='hit')return false;const q=f.in.x;f.vx=f.vy=f.kx=f.ky=0;f.stun=0;f.uk=f.ukc=0;f.buf.g=0;if(wall){f.vx=sgn(f.x)*3.5;f.vy=8.5;f.jumps=1;f.free=false;f.airdodge=false;this.set(f,'air');f.inv=18;f.dir=-sgn(f.x);}else if(Math.abs(q)>.5){f.rdir=sgn(q);this.set(f,'roll');f.inv=18;}else{this.set(f,'getup');f.t=7;f.inv=14;}
  f.gauge=Math.min(100,f.gauge+4);this.emit('uke',{f:f.i,x:f.x,y:f.y,wall});return true;}
 // もうすぐ 床か 壁に ぶつかるか（COMと 練習場の 相手が 使う）
 ukeIn(f,s=.16){const vx=f.vx+f.kx,vy=f.vy+f.ky,H=this.H(f.x),a=Math.abs(f.x);if(f.y<-.02&&f.y>-1.3-f.c.h&&a>H&&sgn(vx)!==sgn(f.x)&&Math.abs(f.kx)>9)return(a-H-f.c.w*.6)/Math.abs(vx)<s;if(vy>-2)return false;if(a<=H&&f.y>=0&&f.y/-vy<s)return true;return this.plats().some(p=>Math.abs(f.x-p.x)<=p.w/2&&f.y>=p.y&&(f.y-p.y)/-vy<s);}
 collide(f,oy){const c=f.c,H=this.H(f.x);const was=f.ground;
  // 何かの はずみで 床の内がわへ 入ったら、下へ とばさずに 床の上へ もどす
  if(f.y<-.02&&f.y>-1.2&&oy<-.02&&oy>-1.2&&Math.abs(f.x)<H-1.05&&f.st!=='ledge'&&f.st!=='climb'){f.y=0;oy=0;}
  // 本体の横かべ・天井
  if(f.y<-.02&&f.y>-1.3-c.h&&Math.abs(f.x)<H+c.w*.6&&oy<-.02&&f.st!=='ledge'){if(Math.abs(f.x)>H-1){f.x=sgn(f.x)*(H+c.w*.6);if(sgn(f.kx)!==sgn(f.x)&&Math.abs(f.kx)>9){if(this.uke(f,1))return;f.kx*=-.7;this.emit('wall',{x:f.x,y:f.y+1});}else if(sgn(f.vx)!==sgn(f.x))f.vx=0;}else if(f.vy+f.ky>0){f.y=-1.3-c.h;f.vy=Math.min(0,f.vy);f.ky=0;}}
  else if(f.y<=-1.3-c.h&&Math.abs(f.x)<this.S.pil){f.x=sgn(f.x||1)*this.S.pil;f.vx=0;}
  let land=null,ly=0;const vy=f.vy+f.ky;
  if(vy<=.01||was!==null){if(Math.abs(f.x)<=H&&oy>=-.05&&f.y<=0){land='main';ly=0;}
   else for(const p of this.plats()){const top=p.y,prev=p.lift?top-this.liftV*DT:top;if(Math.abs(f.x-p.x)>p.w/2+.05||f.drop>0)continue;if(was===p.id||(oy>=prev-.06&&f.y<=top+.001)){if(f.in.y<-.6&&was!==p.id&&!f.fastf&&f.st==='air'&&f.in.y<-.9&&false)continue;land=p.id;ly=top;break;}}}
  if(land!==null){f.y=ly;
   if(was===null){const imp=-(f.vy+f.ky);f.fastf=false;f.free=false;f.airdodge=false;f.jumps=0;f.gl=0;
    if(f.st==='hit'&&(imp>9&&f.stun>6||f.kpow>=6.5&&(f.stun>8||imp>7))&&f.uk>0){f.ground=land;if(this.uke(f,0))return;f.ground=null;}
    if(f.st==='hit'&&imp>9&&f.stun>6){f.ky=-f.ky*.62;f.vy=Math.max(5,imp*.38);f.kx*=.8;if(land==='main')this.tap(f.x,14);this.emit('bounce',{x:f.x,y:ly,v:imp});return;}
    f.ground=land;f.vy=0;f.ky=0;this.emit('land',{f:f.i,x:f.x,y:ly,v:imp});
    if(f.st==='hit'){f.vx=f.kx*.5;f.kx=0;if(f.kpow<6.5&&f.stun>0&&!f.dead)f.vx=0;/* 弱い攻撃では 転ばず よろける */else if(f.stun>8||imp>7)this.set(f,'down');else this.set(f,'idle');}
    else if(f.st==='attack'){if(f.move.air&&!f.move.mv||f.move.free||f.move.id==='B'&&f.move.air){const m=f.move,lag=f.t>m.st+m.ac+m.rec*.7?4:Math.round(6+m.d*.55);f.lag=m.free?20:f.conn?Math.min(4,lag):lag;/* 出る前に 着地したら、地上の攻撃として 出しなおす */if(m.lq&&f.t>=m.st&&imp>8)this.shock(f,m.lq,land);if(!m.free&&!m.mv&&m.id!=='B'&&f.btn&&f.t<=Math.min(8,m.st)&&!f.hitSet.size){f.lag=2;f.buf[f.btn]=7;f.bt=0;}f.move=null;this.set(f,'land');}}
    else if(f.st==='air'||f.st==='adodge'){f.lag=f.st==='adodge'?10:3;this.set(f,'land');}}
   else{f.ground=land;f.vy=0;}}
  else if(was!==null){f.ground=null;if(f.st==='idle'||f.st==='run'||f.st==='guard'||f.st==='land'||f.st==='roll'||f.st==='spot'){this.set(f,'air');f.jumps=1;f.coy=7;}else if(f.st==='down'||f.st==='getup'||f.st==='climb')this.set(f,'air');}}
 hurt(f){const lo=f.st==='down'?.5:f.st==='guard'||f.in.y<-.5&&f.ground!==null?.86:1;return{x:f.x,y0:f.y+.18,y1:f.y+f.c.h*lo-.2,r:f.c.w};}
 // 鎖鎌：崖へ 鎖を かけて もどる（とどく時だけ）
 hook(f){const s=sgn(f.x),H=this.H(f.x),dx=Math.abs(f.x)-H,tx=.35,ty=-1.2;if(dx<.2||hypot(dx-tx,f.y-ty)>LN.hook||f.y>1.5)return;const T=.40;f.vx=-s*(dx-tx)/T;f.vy=Math.max(4,(ty-f.y)/T+.5*f.c.grav*T);f.dir=-s;this.emit('lhook',{f:f.i,x:s*H,y:-.15});}
 // つながった相手を 引く（1）・鎖ごと 断ち切る（2）
 pull(f,m){const o=f.ln>=0?this.f[f.ln]:null;if(!o||o.st==='out'||o.st==='respawn')return;const x=o.x,y=o.y+1.1,was=o.st;if(m.lk===2){this.emit('lcut',{f:f.i,o:o.i,x,y});this.land(f,o,m,x,y,1);this.unln(f,0);return;}
  this.emit('lpull',{f:f.i,o:o.i,x,y});this.land(f,o,m,x,y,1);const dx=f.x+f.dir*1.15-o.x;if(was!=='hit'&&o.st==='guard'){o.vx=clamp(dx*4,-11,11);return;}if(o.st!=='hit'||o.boss)return;if(o.cl.filter(q=>q==='N2').length>1){o.stun=Math.min(o.stun,8);o.kx*=.3;return;}/* 1つの コンボで 引けるのは 1回 */const D=Math.abs(dx),v=clamp(D*4.6,5,19);o.kx=sgn(dx)*v;o.ky=clamp((f.y-o.y)*4,-9,9)+(o.ground===null?1.5:3.2);o.ground=null;o.y+=.02;o.stun=Math.max(o.stun,Math.round(D/v*60)+Math.max(2,13-o.cn));o.ly=f.i+1;}
 unln(f,why){if(f.ln<0)return;const o=this.f[f.ln];f.ln=-1;f.lt=0;if(why)this.emit('lbreak',{f:f.i,o:o.i,x:(f.x+o.x)/2,y:(f.y+o.y)/2+1.1,x2:o.x,y2:o.y+1.1,why});}
 stepLn(){for(const f of this.f){if(f.ly>0){const q=this.f[f.ly-1];if(f.st!=='hit')f.ly=0;else if(Math.abs(f.x-q.x)<1.25||sgn(f.kx)!==sgn(q.x-f.x)){f.kx*=.25;f.ly=0;}}
  if(f.ln<0)continue;const o=this.f[f.ln];if(!f.c.link||['out','respawn','hit','held','stun'].includes(f.st)||o.st==='out'||o.st==='respawn'){this.unln(f,2);continue;}
  const dx=f.x-o.x,dy=f.y-o.y,L=hypot(dx,dy);if(--f.lt<=0||L>LN.max){this.unln(f,L>LN.max?2:1);continue;}
  const ov=L-LN.len;if(ov<=0||o.boss||o.st==='held'||o.st==='ledge'||f.st==='ledge')continue;
  // 長さを こえた分だけ 両方を 引きもどす。足を 着けている人・守っている人は ふんばる。急降下は 重い
  const an=q=>(q.c.weight+100)*(q.ground!==null?(q.st==='guard'?6:2.4):q.fastf?5.5:1),a=an(f),b=an(o),k=Math.min(.34,ov*.16),ux=dx/L,uy=dy/L;
  const mv=(q,s,w)=>{const m=k*w*s;q.x+=ux*m;if(q.ground===null){q.y+=uy*m;const v=(q.vx+q.kx)*ux*s+(q.vy+q.ky)*uy*s;if(v<0){q.kx*=.86;q.ky*=.86;q.vx*=.9;if(uy*s>.3&&q.vy<0)q.vy*=.8;}}};mv(o,1,a/(a+b));mv(f,-1,b/(a+b));}}
 // 灯籠の 火の強さ：灯籠が 崖に 近い（外なら いちばん）ほど 強い
 touMul(f){const e=this.mod===5||f.stone>0?1:this.opt.edge?clamp((Math.abs(f.tx)-this.H(f.tx)+this.S.half-this.S.edge0)/(this.S.half-this.S.edge0-.6),0,1):0;return this.atkMul({...f,stone:0,edge:e});}
 touOut(f,by){if(!f.tn)return;f.tn=0;f.tc=0;if(by){f.td=TOU.dead;f.gauge=Math.max(0,f.gauge-12);by.gauge=Math.min(100,by.gauge+10);this.stop=Math.max(this.stop,5);}this.emit(by?'tbreak':'toff',{f:f.i,x:f.tx,y:f.ty+TOU.y,by:by?by.i:-1});}
 stepTou(){for(const f of this.f){if(!f.c.tou)continue;if(f.td>0&&--f.td===0&&f.st!=='out')this.emit('trdy',{f:f.i,x:f.x,y:f.y+1});if(f.tc>0)f.tc--;if(f.tn>0&&(--f.tn===0||f.st==='out')){f.tn=1;this.touOut(f,null);}}}
 // 前に いる 相手までの きょり
 near(f){let d=9;for(const o of this.f)if(this.foe(f,o)&&o.st!=='out'&&o.st!=='respawn'&&(o.x-f.x)*f.dir>0&&Math.abs(o.y-f.y)<1.6)d=Math.min(d,Math.abs(o.x-f.x));return d;}
 // 重い 急降下の 着地：床が ゆれて、同じ床に 立っている人が 浮く
 shock(f,r,g){this.emit('quake',{x:f.x,y:f.y,f:f.i,gr:true});for(const o of this.f)if(this.foe(f,o)&&o.st!=='out'&&o.ground===g&&Math.abs(o.x-f.x)<r&&!f.hitSet.has(o.i))this.land(f,o,SHK,(f.x+o.x)/2,f.y+.3);}
 hits(){for(const f of this.f){if(f.st!=='attack')continue;const m=f.move;if(!m||m.counter||m.shot||m.lk||!m.d)continue;if(f.t<m.st||f.t>=m.st+m.ac)continue;const HB=hbOf(f,m);if(m.mh&&f.t>m.st&&(f.t-m.st)%m.mh[1]===0&&(f.t-m.st)/m.mh[1]<m.mh[0])for(const o of this.f)f.hitSet.delete(o.i);/* 多段 */
   for(const o of this.f)if(o.tn>0&&!m.grab&&this.foe(f,o)&&!this.show)for(const b of HB)if(hypot(f.x+f.dir*(f.bare?clamp(b[0],-1,1):b[0])*Math.sqrt(f.c.h/1.8)-o.tx,f.y+b[1]*(f.c.h/1.8)-o.ty-TOU.y)<b[2]+TOU.r){this.touOut(o,f);break;}
   if(m.tw&&f.tn>0)for(const o of this.f){if(!this.foe(f,o)||o.st==='out'||f.hitSet.has(o.i))continue;const h=this.hurt(o),y=f.ty+TOU.y;if(hypot(o.x-f.tx,clamp(y,h.y0,h.y1)-y)<m.tw+h.r)this.land(f,o,m,(o.x+f.tx)/2,(o.y+1+y)/2,.85,{mul:this.touMul(f),vx:o.x-f.tx||f.dir,dir:f.dir});}
   for(const o of this.f){if(!this.foe(f,o)||o.st==='out'||f.hitSet.has(o.i))continue;const h=this.hurt(o);
    for(let q=0;q<HB.length;q++){const b=HB[q],rx=f.bare&&!m.grab?clamp(b[0],-1,1):b[0],W=Math.sqrt(f.c.h/1.8),bx=f.x+f.dir*(HB.length===1&&Math.abs(rx)>.8?sgn(rx)*clamp((h.x-f.x)*f.dir*sgn(rx),.35,Math.abs(rx)*W):rx*W)/* 1つだけの 当たりは 手もとから 先まで */,by=f.y+b[1]*(f.c.h/1.8);const yy=clamp(by,h.y0,h.y1);if(hypot(bx-h.x,by-yy)<b[2]+h.r){const tip=f.c.tip&&b[0]>0&&Math.abs(o.x-f.x)>b[0]*.92&&q===0;const shaft=f.c.mori&&!f.bare&&!m.grab&&!m.super&&b[0]>=1.2&&b[3]===undefined&&Math.abs(o.x-f.x)<1.3;this.land(f,o,m,(bx+h.x)/2,(by+yy)/2,(tip?1.4:shaft?.72:1)*(b[3]??1)*(m.late&&f.t>=m.st+m.late[0]?m.late[1]:1));if(m.pogo&&f.ground===null&&(f.conn||o.st==='guard')&&f.st==='attack'){f.vy=m.pogo;f.vx*=.5;f.fastf=false;f.jumps=Math.min(f.jumps,1);f.move=null;this.set(f,'air');this.emit('pogo',{f:f.i,x:f.x,y:f.y});return;}break;}}}}}
 land(f,o,m,x,y,mul=1,src=null){if(this.show)return;f.hitSet.add(o.i);const am=src?src.mul:this.atkMul(f);const pre=!src&&!!m.mh&&f.t-m.st<m.mh[1]*(m.mh[0]-1);let d=m.d*mul*am*(1+f.chg/(m.ct||60)*(m.cm||.45))*(pre?m.mh[2]:1)*(f.shp&&m.air&&!src?HOP.atk:1);if(f.c.combo){if(m.strong||m.id==='n3')d*=1+Math.min(8,f.combo)*.07;}
  if(o.inv>0){if(['roll','spot','adodge'].includes(o.st)&&o.ev!==o.evn){o.ev=o.evn;o.gauge=Math.min(100,o.gauge+4);this.emit('evade',{x:o.x,y:o.y+1,f:o.i});}else if(!m.grab)this.emit('miss',{x,y});return;}
  if(o.pl>0){this.plate(f,o,m,d,x,y);return;}
  if(m.grab){if(o.ground===null||o.dead||['held','hold','throw','hit','ledge','down'].includes(o.st))return;this.hold(f,o);return;}
  if(o.st==='attack'&&o.move.counter&&o.t>=o.move.st&&o.t<o.move.st+o.move.ac){const cm={...o.move,d:Math.max(9,d*1.25),a:40,b:9,g:12,id:'cn'};this.emit('counter',{f:o.i,x:o.x,y:o.y+1});o.dir=sgn(f.x-o.x)||1;o.inv=20;o.t=o.move.st+o.move.ac;if(!src){this.land(o,f,cm,(f.x+o.x)/2,f.y+1,1);}return;}
  const dir=src?sgn(src.vx)||src.dir:m.id==='ba'?-f.dir:(Math.abs(o.x-f.x)>.5&&m.hb.length>1&&!m.shot?sgn(o.x-f.x):f.dir);
  if(o.st==='guard'&&o.t<=6&&o.pOk){this.parry(f,o,m,dir,x,y,src);return;}
  if(o.st==='guard'){const sh=m.shot&&!m.strong/* 飛び道具は 守れば 近づける */,gd=d*(m.strong?1.45/* 前は 2。2発で 割れて、押しつづけるだけで 勝てた */:sh?.6:1.15);o.guard-=gd;o.gstun=Math.min(12,Math.round(3+d*(sh?.3:.6)));o.vx=sh?dir*1.2:dir*(3+Math.min(3.6,d*.32));this.stop=Math.round(3+d*.2);this.emit('guard',{x,y,d,f:o.i});/* 守られた 突進は その場で 止まる（すりぬけて 安全な所まで 行けると、守った人が 打ち返せない） */if(m.mv&&m.id==='F'&&!m.shot)f.vx=-f.dir*2.4;if(o.cpu&&(o.ai.rd||o.ai.sv)&&o.ai.rtg===f.i&&o.ai.rn>1&&wkey(m)===o.ai.ri)this.emit('yomi',{f:o.i,o:f.i,x:o.x,y:o.y});if(o.guard<=0)this.guardBreak(o);return;}
  if(o.st==='attack'&&o.move.armor&&o.t<o.move.st+o.move.ac&&!m.super&&d<20){o.hibi+=d*.8;o.flash=8;f.dealt+=d*.8;this.stop=5;this.emit('armor',{x,y,f:o.i});return;}
  this.launch(f,o,m,d,dir,x,y,pre);}
 // 鎧に当たった：ひるまないが 削れる。崖ぎわ・つよ・奥義・つかみ ほど よく削れる
 plate(f,o,m,d,x,y){const q=(m.grab?15:d*(m.super?2.2:m.strong?1.25:1)*(1+f.edge*.6))*1.15/(CO.pl[this.opt.co|0]||1);o.pl-=q;o.plT=0;f.conn=true;if(m.grab)f.t=Math.max(f.t,m.st+m.ac);else{o.hibi=Math.min(999,o.hibi+d*.45);f.dealt+=d*.45;f.gauge=Math.min(100,f.gauge+d*.6);}o.flash=8;o.lastBy=f.i;o.lastT=this.t;this.stop=Math.max(this.stop,m.strong?9:5);
  if(o.pl<=0){o.pl=0;o.move=null;o.charging=false;o.vx=0;o.stun=0;this.stop=22;this.set(o,o.ground===null?'air':'stun');this.emit('crack',{x:o.x,y:o.y+1.5,f:o.i,by:f.i});if(this.opt.co)this.comeback();}else this.emit('armor',{x,y,f:o.i,pl:o.pl});}
 // 主退治：鎧を 割ると、たおれている仲間が 1人 もどる（さきに たおれた人から）
 comeback(){const L=this.f.filter(f=>f.st==='out'&&!f.boss).sort((a,b)=>b.rank-a.rank),f=L[0];if(!f)return;f.stocks=1;f.rank=0;f.inv=0;this.enter_(f,null);this.emit('comeback',{f:f.i,x:f.rx,y:f.y});}
 // 見切り：当たる直前に守ると はじき返す。崖ぎわで決めるほど 覚悟が たくさん たまる
 parry(f,o,m,dir,x,y,src){o.pOk=false;o.guard=Math.min(100,o.guard+25);o.gauge=Math.min(100,o.gauge+15*(1+o.edge));o.inv=12;o.dir=-dir;o.vx=0;this.set(o,'idle');
  if(!src){f.move=null;f.charging=false;f.free=false;f.vx=0;f.vy=0;f.kx=-dir*6;f.ky=0;f.stun=m.strong?40:27;f.flash=6;this.set(f,'hit');}this.stop=14;this.emit('parry',{x,y,f:o.i,o:f.i,edge:o.edge});}
 launch(f,o,m,d,dir,x,y,mhp=false){if(o.ground==='main')this.tap(o.x,d);
  // つながった数：くらって動けない間に 次を当てたら 1つのコンボ。同じ技のくり返し・長すぎる連続は 硬直が へる
  if(o.st==='hit'&&o.stun>0&&o.cb===f.team)o.cn++;else{o.cn=1;o.cdm=0;o.cl=[];}o.cb=f.team;const rep=o.cl.filter(q=>q===m.id).length;if(!mhp)o.cl.push(m.id);
  // 同じ技ばかり 当てていると 威力が 少しずつ 落ちる（直前の5回まで）
  const sl=f.stale||(f.stale=[]),st=1-.06*sl.filter(q=>q===m.id).length;d*=st*Math.max(.45,ipow(.90,Math.max(0,o.cn-3)))*(f.ktt>0&&f.kt===o.i?1.25:1);if(!mhp){sl.push(m.id);if(sl.length>5)sl.shift();}o.cdm+=d;f.conn=true;
  o.hibi=Math.min(999,o.hibi+d);{const q=(this.mod===6?.5:0)+.16*(f.px.leech||0);if(q&&!this.opt.hp)f.hibi=Math.max(0,f.hibi-d*q);}f.dealt+=d;f.gauge=Math.min(100,f.gauge+d*(.62+.6*f.edge)*(1+.4*(f.px.gain||0)));o.gauge=Math.min(100,o.gauge+d*.28);f.combo++;f.comboT=70;
  const k=mhp?3.2:this.kbk(f,o,m,d);
  let ang=m.a;if(ang<0&&(o.ground!==null))ang=m.ang2||60;let a=rad(ang);let vx=cos(a)*k*(m.id==='ba'?-dir*sgn(cos(rad(m.a)))*sgn(cos(a))*-1:dir),vy=sin(a)*k;if(m.id==='ba')vx=Math.abs(cos(a))*k*dir;
  // ずらし：とばされる向きを スティックで 少し変えられる
  const di=o.in;if(di.x||di.y){const A=atan2(vy,vx),want=atan2(di.y,di.x);let q=sin(want-A)*rad(15);const v=hypot(vx,vy);vx=cos(A+q)*v;vy=sin(A+q)*v;}
  /* 多段の 途中：つぎの 一発まで その場に とめる */if(mhp){vx=clamp(f.vx*.55+(f.x+(sgn(o.x-f.x)||f.dir)*Math.abs(m.hb[0][0]||.8)*.75-o.x)*3,-6,6);vy=o.ground!==null&&f.ground!==null?0:clamp(f.vy*.6+(f.y-o.y)*2.5+2.2,-6,7);}
  if(m.ln&&!o.boss){f.ln=o.i;f.lt=LN.life;this.emit('link',{f:f.i,o:o.i,x,y});}o.ly=0;o.uk=o.ukc=0;o.kx=vx;o.ky=vy;o.vx=0;o.vy=0;o.stun=mhp?m.mh[1]+9:Math.round((5+k*1.28+(m.once&&rep?0:m.hs||0))*(f.shp&&m.air&&!m.shot?.9:1)*ipow(.84,rep)*ipow(.91,Math.max(0,o.cn-5)));o.kpow=k;o.move=null;o.charging=false;o.free=false;o.fastf=false;o.flash=10;if(vy>1||k>9){o.ground=null;if(vy>0)o.y+=.03;}o.dir=-dir;this.set(o,'hit');o.lastBy=f.i;o.lastT=this.t;o.jumps=Math.min(o.jumps||1,1);const fin=this.hpOut(o,f);
  const big=fin||k>21&&!this.opt.train&&this.willKO(o);this.stop=mhp?Math.max(this.stop,3):Math.max(this.stop,Math.round(clamp(3+d*.5,4,15)*(m.strong?1.25:1)+(big?16:0)));
  this.emit('hit',{x,y,d,pow:k,ang:atan2(vy,vx),f:f.i,o:o.i,strong:!!m.strong||!!m.super,fx:m.fx,big,edge:f.edge,anim:m.anim,combo:f.combo,cn:o.cn,cdm:o.cdm,id:m.id,tip:f.c.tip&&d>m.d*this.atkMul(f)*1.3&&!m.shot});}
 kbk(f,o,m,d,h=o.hibi){return this.opt.kb*(o.stone>0?1.15:1)*(m.b+m.g*((this.opt.hp?Math.min(70,h*.5):h)*.010+Math.min(.12,d*.004)))*200/(o.c.weight+100)*(1+f.chg/(m.ct||60)*(m.cm||.45)*.49)*(1-o.handi*.07);}
 // とぶ道すじ：点の ならびと、場外に 出るか
 path(o,x,y,kx,ky,stun){const P=[[x,y]];let vy=0,ko=false;for(let i=0;i<stun+40;i++){const s=hypot(kx,ky),q=s>0?Math.max(0,s-16.5*DT)/s:0;kx*=q;ky*=q;if(i===stun){vy+=ky*.55;kx*=.55;ky=0;}vy=Math.max(vy-o.c.grav*DT,-o.c.fall);x+=kx*DT;y+=(ky+vy)*DT;if(i%3===0)P.push([x,y]);if(i<=stun&&(Math.abs(x)>this.S.blast.x||y>this.S.blast.top)){ko=true;break;}if(y<=0&&Math.abs(x)<this.H(x)&&i>3)break;if(y<this.S.blast.bot)break;}return{P,ko};}
 // この技・この場所で 場外になる ひび（0〜300。ならなければ 0）
 koAt(f,o,m,d,x,y,ang){for(let h=0;h<=300;h+=5){const k=this.kbk(f,o,m,d,h);if(this.path(o,x,y,cos(ang)*k,sin(ang)*k,Math.round(5+k*1.28+(m.hs||0))).ko)return h;}return 0;}
 willKO(o){let x=o.x,y=o.y,kx=o.kx,ky=o.ky,vy=0;for(let i=0;i<o.stun;i++){const s=hypot(kx,ky);if(s<=0)break;const q=Math.max(0,s-16.5*DT)/s;kx*=q;ky*=q;vy=Math.max(vy-o.c.grav*DT,-o.c.fall);x+=kx*DT;y+=(ky+vy)*DT;if(Math.abs(x)>this.S.blast.x||y>this.S.blast.top)return true;}return false;}
 guardBreak(f){f.guard=0;f.vx=0;this.set(f,'stun');this.emit('gbreak',{x:f.x,y:f.y+1,f:f.i});}
 // 大鐘：技・弾・ふっとんだ体が 当たると鳴る。音の波が 広がり、ふれた人を 外へ おし出す（ひびは ふえない）
 stepBell(){const B=this.S.bell,b=this.bell;if(b.cd>0&&--b.cd===0)this.emit('bellok',{x:B.x,y:B.y});
  const near=(x,y,r)=>hypot(x-B.x,y-clamp(y,B.y-B.hh,B.y+B.hh))<r+B.r;let by=-1,dir=1;
  for(const f of this.f){if(f.st==='attack'){const m=f.move;if(m&&m.d&&!m.counter&&!m.shot&&f.t>=m.st&&f.t<m.st+m.ac&&!f.hitSet.has('bell'))for(const h of m.hb)if(near(f.x+f.dir*h[0]*Math.sqrt(f.c.h/1.8),f.y+h[1]*(f.c.h/1.8),h[2])){f.hitSet.add('bell');if(b.cd)this.emit('bellno',{x:B.x,y:B.y,dir:sgn(B.x-f.x)||f.dir});else{by=f.i;dir=sgn(B.x-f.x)||f.dir;}break;}}
   else if(!b.cd&&f.st==='hit'&&f.lastBy>=0&&hypot(f.kx,f.ky)>12&&near(f.x,f.y+1,.4)){by=f.lastBy;dir=sgn(f.kx)||1;}}
  if(!b.cd)for(const s of this.shots)if(!s.dead&&near(s.x,s.y,.3)){by=s.own;dir=sgn(s.vx)||1;s.life=0;}
  if(by>=0){b.cd=B.cd;b.w={r:0,by,hit:new Set(this.f.filter(o=>o.i===by||!this.foe(this.f[by],o)).map(o=>o.i))};const f=this.f[by];f.gauge=Math.min(100,f.gauge+12);this.stop=Math.max(this.stop,9);this.emit('bell',{x:B.x,y:B.y,f:by,dir});}
  const w=b.w;if(!w)return;w.r+=B.v*DT;for(const o of this.f){if(w.hit.has(o.i)||o.st==='out'||o.st==='respawn')continue;if(hypot(o.x-B.x,o.y+1-B.y)>w.r)continue;w.hit.add(o.i);if(o.inv>0||o.st==='ledge')continue;
   const q=Math.abs(o.x)>.35?sgn(o.x):sgn(o.x-this.f[w.by].x)||(this.rng.n()<.5?-1:1),g=o.st==='guard';
   if(g){o.vx=q*B.push*.55;o.guard-=20;o.gstun=12;if(o.guard<=0)this.guardBreak(o);}else if(!(o.st==='attack'&&o.move&&o.move.armor)){o.move=null;o.charging=false;o.vx=0;o.vy=0;o.kx=q*B.push;o.ky=2.5;if(o.ground===null)o.ky=1;o.ground=null;o.y+=.03;o.stun=20;o.dir=-q;this.set(o,'hit');}
   o.lastBy=w.by;o.lastT=this.t;this.emit('bellhit',{x:o.x,y:o.y+1,f:o.i,dir:q,g});}
  if(w.r>26)b.w=null;}
 // 銛：まっすぐ飛び、刺さった相手を 手もとへ 引きよせて もどる。守られたり はずれたら、縄で ゆっくり もどる
 stepMori(s){const f=this.f[s.own],hx=f.x+f.dir*.4,hy=f.y+1.2;s.t++;if(f.st==='out'||f.st==='respawn'){s.dead=true;f.bare=false;return;}
  if(!s.back){s.life--;s.vy-=6*DT;s.x+=s.vx*DT;s.y+=s.vy*DT;for(const o of this.f){if(s.back||o.st==='out'||!this.foe(f,o))continue;const h=this.hurt(o);if(hypot(s.x-h.x,s.y-clamp(s.y,h.y0,h.y1))<s.r+h.r){s.back=1;const keep=f.hitSet,cn=o.hibi,st=o.st;f.hitSet=new Set();this.land(f,o,s.m,s.x,s.y,1,{...s});f.hitSet=keep;
     if(o.st==='hit'&&o.hibi>cn&&o.move===null){const d=f.x-o.x;s.hook=o.i;o.kx=clamp(d*2.9,-17,17);o.ky=5.2;o.dir=sgn(d)||1;o.stun=Math.max(o.stun,Math.round(24+Math.abs(d)*1.2));this.emit('hook',{x:s.x,y:s.y,f:f.i,o:o.i});}}}
   if(s.life<=0||s.y<.15&&Math.abs(s.x)<this.S.half||Math.abs(s.x)>this.S.half+7)s.back=1;}
  else{const dx=hx-s.x,dy=hy-s.y,l=hypot(dx,dy),o=s.hook!=null&&this.f[s.hook];if(o&&o.st==='hit'&&l>1){s.x=o.x;s.y=o.y+1;}else{s.hook=null;const v=Math.min(l,(s.miss??(s.miss=17))*DT);s.x+=dx/(l||1)*v;s.y+=dy/(l||1)*v;}if(l<.7||s.t>200){s.dead=true;f.bare=false;this.emit('catch',{f:f.i,x:hx,y:hy});}}}
 // ひらいた傘で 飛び道具を はね返す：持ち主が 入れかわり、返すたびに 少し強く。雨も 1つ たまる
 refl(s){if(s.k==='shell'||s.k==='wave'||s.rf>this.t-6)return false;const w=this.f[s.own];for(const o of this.f){if(o.st!=='attack'||!o.move.refl||!this.foe(w,o)&&o!==w||o===w&&s.k!=='bomb')continue;const m=o.move;if(o.t<m.st-3||o.t>=m.st+m.ac+3)continue;
   for(const b of m.hb){const x=o.x+o.dir*b[0]*.8,y=o.y+b[1];if(hypot(s.x-x,s.y-y)<b[2]+.45){s.rf=this.t;if(s.k==='mori'){s.back=1;s.rf=1e9;}else{const v=Math.min(24,Math.max(12,hypot(s.vx,s.vy)*1.15)),up=Math.abs(b[0])<.3;s.own=o.i;s.dir=o.dir;s.vx=up?s.vx*.4:o.dir*v;s.vy=up?14:s.k==='bomb'?5:1.2;s.life=Math.max(s.life,55);s.mul=Math.min(2,(s.mul||1)*1.2);}if(o.c.rainy)o.rain=Math.min(3,(o.rain||0)+1);o.gauge=Math.min(100,o.gauge+6);this.stop=Math.max(this.stop,6);this.emit('refl',{x:s.x,y:s.y,f:o.i,dir:o.dir});return false;}}}return false;}
 stepShots(){const S=this.shots;for(const f of this.f)if(f.bare&&!S.some(s=>s.k==='mori'&&s.own===f.i&&!s.dead))f.bare=false;for(const s of S){if(s.k==='mori'){if(!s.back)this.refl(s);this.stepMori(s);continue;}if(s.k==='wave'&&(s.life<=1||Math.abs(s.x)>this.H(s.x)-.1)){s.dead=true;continue;}this.refl(s);for(const o of this.f)if(o.tn>0&&s.k!=='shell'&&this.foe(this.f[s.own],o)&&hypot(s.x-o.tx,s.y-o.ty-TOU.y)<TOU.r+.35){this.touOut(o,this.f[s.own]);s.life=0;}s.t++;s.life--;s.vy-=s.g*DT;const oy=s.y;s.x+=s.vx*DT;s.y+=s.vy*DT;let boom=s.life<=0;
   if(s.k==='rocket'){s.vy+=(0-s.vy)*.04;}
   if(s.y<.22&&oy>=.0&&Math.abs(s.x)<this.S.half){if(s.k==='rocket')boom=true;else{s.y=.22;s.vy=Math.abs(s.vy)>2?-s.vy*.42:0;s.vx*=.93;}}
   for(const p of this.plats())if(s.g&&s.vy<0&&oy>=p.y+.1&&s.y<p.y+.2&&Math.abs(s.x-p.x)<p.w/2){s.y=p.y+.2;s.vy=Math.abs(s.vy)>2?-s.vy*.4:0;s.vx*=.92;}
   const f=this.f[s.own];for(const o of this.f){if(o.st==='out'||!this.foe(f,o))continue;const h=this.hurt(o);if(hypot(s.x-h.x,s.y-clamp(s.y,h.y0,h.y1))<.35+h.r&&s.k!=='shell'&&!(s.k==='bomb'&&s.m.id==='F'&&s.t<8)/* 投げて すぐは 爆ぜない */){boom=true;}}
   // 尺玉は 火や ほかの爆発で さそい爆発する
   if(s.k==='bomb'){for(const q of S)if(q!==s&&q.k==='rocket'&&!q.dead&&hypot(q.x-s.x,q.y-s.y)<.8){q.dead=true;boom=true;s.big=1;}for(const a of this.f){if(a.st==='attack'&&a.t>=a.move.st&&a.t<a.move.st+a.move.ac&&a.move.fx==='fire')for(const b of a.move.hb)if(hypot(a.x+a.dir*b[0]-s.x,a.y+b[1]-s.y)<b[2]+.3){boom=true;s.big=1;}}}
   if(s.y<this.S.blast.bot||Math.abs(s.x)>this.S.blast.x){s.dead=true;continue;}
   if(boom&&!s.dead){s.dead=true;const R=(s.k==='rocket'?.85:s.r)*(s.big?1.45:1);if(s.m.id==='F'&&s.k==='bomb')f.fcd=this.t+65;if(s.k!=='wave')this.emit('boom',{x:s.x,y:s.y,r:R,sk:s.k});const keep=f.hitSet;f.hitSet=new Set();for(const o of this.f){if(o.st==='out')continue;if(o.i===s.own?s.k!=='bomb':!this.foe(f,o))continue;const h=this.hurt(o);if(hypot(s.x-h.x,s.y-clamp(s.y,h.y0,h.y1))<R+h.r){const src={...s,vx:o.x-s.x||s.dir,mul:s.mul*(s.big?1.5:1)*(o.i===s.own?.55:1)};this.land(f,o,s.m,(o.x+s.x)/2,(o.y+1+s.y)/2,1,src);}}f.hitSet=keep;}}
  this.shots=S.filter(s=>!s.dead);}
 // アイテム
 stepItems(){if(!this.over&&--this.itT<=0){const hn=this.mod===4;this.itT=Math.round((hn?130:this.opt.items>1?480:840)*(.75+this.rng.n()*.5));if(this.items.length<(hn?6:this.opt.items>1?3:2)){const K=hn?['tama']:Object.keys(ITEMS).filter(k=>(k!=='hi'||this.opt.sup)&&(k!=='ishi'||this.opt.edge)),r=()=>this.rng.n();const H=this.S.half,E=this.S.edge0,it=K[Math.floor(r()*K.length)],sd=r()<.5?-1:1;const x=this.H(sd)<H?(r()-.5)*2*E:r()<.72?sd*(E+.3+r()*(H-E-1)):(r()-.5)*2*E;this.items.push({it,x,y:11.5,vy:0,on:false,t:0,id:this.t});this.emit('itemin',{it,x,y:11.5});}}
  for(const q of this.items){q.t++;if(!q.on){q.vy=Math.max(-5.2,q.vy-14*DT);const oy=q.y;q.y+=q.vy*DT;let g=null;for(const p of this.plats())if(Math.abs(q.x-p.x)<p.w/2&&oy>=p.y-.02&&q.y<=p.y)g=p;if(g){q.y=g.y;q.on=true;q.p=g.id;}else if(q.y<=0&&q.y>-.6&&Math.abs(q.x)<=this.H(q.x)){q.y=0;q.on=true;}}else if(q.p!=null){const p=this.plats()[q.p];q.y=p.y;}
   if(q.t>1020||q.y<this.S.blast.bot)q.dead=1;if(q.dead)continue;
   for(const f of this.f){if(q.dead||f.st==='out'||f.st==='respawn'||f.dead)continue;
    if(q.it==='tama'){if(f.st==='attack'&&f.move&&f.move.d&&!f.move.grab&&!f.move.shot&&f.t>=f.move.st&&f.t<f.move.st+f.move.ac)for(const b of f.move.hb)if(hypot(f.x+f.dir*b[0]-q.x,f.y+b[1]-q.y-.35)<b[2]+.45){q.dead=1;const d=Math.abs(q.x-f.x)>.3?sgn(q.x-f.x):f.dir,up=sin(rad(f.move.a))>.9;this.shots.push({own:f.i,k:'bomb',x:q.x,y:q.y+.5,vx:d*(up?3:15),vy:up?17:7,g:24,r:2.1,life:120,m:TAMA,mul:this.atkMul(f),dir:d,t:0,id:this.t*4+f.i});this.stop=Math.max(this.stop,6);this.emit('item',{it:q.it,f:f.i,x:q.x,y:q.y});break;}}
    else if(f.st!=='hit'&&f.st!=='held'&&Math.abs(f.x-q.x)<.75&&Math.abs(f.y+.6-q.y-.35)<1.15){q.dead=1;if(q.it==='yu')f.hibi=Math.max(0,f.hibi-35);if(q.it==='ishi')f.stone=600;if(q.it==='hi')f.gauge=Math.min(100,f.gauge+45);this.emit('item',{it:q.it,f:f.i,x:q.x,y:q.y});}}
   if(q.it==='tama'&&!q.dead)for(const s of this.shots)if(!q.dead&&!s.dead&&hypot(s.x-q.x,s.y-q.y-.35)<.7){q.dead=1;this.shots.push({own:s.own,k:'bomb',x:q.x,y:q.y+.5,vx:0,vy:0,g:0,r:2.1,life:1,m:TAMA,mul:s.mul,dir:sgn(s.vx)||1,t:0,id:this.t});}}
  this.items=this.items.filter(q=>!q.dead);}
 push(){for(let i=0;i<this.f.length;i++)for(let j=i+1;j<this.f.length;j++){const a=this.f[i],b=this.f[j];if(a.ground===null||b.ground===null||a.ground!==b.ground)continue;if(NOPUSH.has(a.st)||NOPUSH.has(b.st))continue;const d=b.x-a.x,m=(a.c.w+b.c.w)*.95;if(Math.abs(d)<m){const q=(m-Math.abs(d))*.14*(d>=0?1:-1);a.x-=q;b.x+=q;}}}
 blast(f){if(f.st==='out'||f.st==='respawn')return;const B=this.S.blast;if(f.dead)f.deadT++;const fin=f.dead&&(f.deadT>75||(f.st==='down'||f.st==='idle')&&f.deadT>14);if(!fin&&Math.abs(f.x)<B.x&&f.y>B.bot&&(f.y<B.top||f.st!=='hit'))return;
  const side=fin?'hp':f.y<=B.bot?'bot':f.y>=B.top?'top':f.x>0?'right':'left';const by=this.t-f.lastT<600&&f.lastBy>=0?this.f[f.lastBy]:null;this.emit('ko',{f:f.i,by:by?by.i:-1,x:clamp(f.x,-B.x,B.x),y:clamp(f.y,B.bot,B.top),side});
  for(const q of this.f)if(q.kt===f.i&&q.ktt>0){q.ktt=0;if(q===by&&q!==f){q.gauge=Math.min(100,q.gauge+30);this.emit('avenge',{f:q.i,x:q.x,y:q.y});}}
  f.falls++;f.dead=0;f.stone=0;f.dzt=0;f.hold=-1;if(by&&by!==f)by.kos++;f.hibi=this.mod===1&&!this.opt.hp?100:0;f.kx=f.ky=f.vx=f.vy=0;f.move=null;f.combo=0;f.lastBy=-1;f.guard=100;f.ground=null;f.edge=0;
  if(!this.opt.train&&!this.opt.time)f.stocks--;if(f.stocks<=0){f.rank=this.alive().length;this.set(f,'out');if(this.sides()<=1)this.finish();return;}
  this.enter_(f,by);}
 enter_(f,by){
  // 復活の場所：先に 待っている人が いれば となりへ（同じ所に 重ならない）
  f.rx=[0,-2.6,2.6,-5.2].find(x=>!this.f.some(o=>o!==f&&o.st==='respawn'&&Math.abs(o.x-x)<1.5))??0;f.x=f.rx;f.y=8.2;f.jumps=0;f.free=false;f.airdodge=false;f.fastf=false;f.gl=0;f.gli=0;f.bare=false;f.rain=0;f.blv=0;f.tn=f.tc=f.td=0;f.ln=-1;f.lt=f.ly=0;f.lgn=0;f.fu=0;f.fcd=0;if(f.sq&&!this.opt.train)this.relay(f,by);this.set(f,'respawn');f.inv=100;}
 // 三人衆：つぎの闘士に かわる。覚悟は そのまま 受けつぎ、とばした相手には 10秒 強い（かたき討ち）
 relay(f,by){const k=f.sq[Math.min(f.falls,f.sq.length-1)];f.key=k;f.c=this.cp(k,f.px===NOPX?0:f.px);f.stale=[];f.dzx=0;f.bok=0;if(by&&this.foe(by,f)&&by!==f&&by.st!=='out'){f.kt=by.i;f.ktt=770;}else{f.kt=-1;f.ktt=0;}this.emit('relay',{f:f.i,key:k,x:f.rx,y:f.y,kt:f.kt});}
 // 時間切れ：点＝場外にした数−落ちた数。1位が 同点なら サドンデス（1回とばされたら 終わり）
 score(t){return this.f.filter(f=>f.team===t).reduce((q,f)=>q+f.kos-f.falls,0);}
 finish(){if(this.opt.time&&!this.sd){const T=[...new Set(this.f.map(f=>f.team))],best=Math.max(...T.map(t=>this.score(t))),tie=T.filter(t=>this.score(t)===best);if(tie.length>1){this.sd=1;this.opt.time=0;this.shots=[];for(const f of this.f)f.bare=false;this.items=[];for(const f of this.f){f.tn=f.tc=f.td=0;f.ln=-1;f.lt=0;}const L=this.f.filter(f=>tie.includes(f.team)),O=this.f.filter(f=>!tie.includes(f.team)).sort((a,b)=>this.score(a.team)-this.score(b.team));O.forEach((f,i)=>{f.rank=this.f.length-i;f.stocks=0;this.set(f,'out');});
   L.forEach((f,i)=>{const x=L.length<2?0:-5+10*i/(L.length-1);Object.assign(f,{x,y:0,vx:0,vy:0,kx:0,ky:0,dir:x<=0?1:-1,ground:'main',hibi:this.opt.hp?this.opt.hp-1:130,stocks:1,move:null,charging:false,inv:60,guard:100,hold:-1,heldBy:-1,lastBy:-1,free:false,jumps:0,stun:0,dead:0});this.set(f,'idle');});this.emit('sudden',{x:0,y:2});return;}}
  this.over=true;const S={};for(const f of this.f){const a=S[f.team]||(S[f.team]={s:0,p:0,r:9});if(f.st!=='out')a.s+=100;a.s+=Math.max(0,f.stocks);a.p+=f.kos-f.falls;a.r=Math.min(a.r,f.rank||1);}
  const L=[...this.f];if(this.opt.time)L.sort((a,b)=>S[b.team].p-S[a.team].p||a.team-b.team||(b.kos-b.falls)-(a.kos-a.falls)||a.hibi-b.hibi);else L.sort((a,b)=>S[b.team].s-S[a.team].s||S[a.team].r-S[b.team].r||a.team-b.team||b.stocks-a.stocks||(a.rank||1)-(b.rank||1));L.forEach((f,i)=>f.rank=i+1);this.emit('over',{win:L[0].i});}
}
// ---- COM ----
const LV=[null,{re:50,atk:.06,ap:.6,gd:0,ju:.25,sm:.03},{re:34,atk:.14,ap:.55,gd:.06,ju:.4,sm:.08},{re:25,atk:.20,ap:.6,gd:.12,ju:.55,sm:.13},{re:16,atk:.35,ap:.68,gd:.28,ju:.75,sm:.22},{re:5,atk:.92,gd:.72,ju:1,sm:.38}];
const dir0=(T,f)=>sgn(T.x-f.x)||f.dir;
// いちばん弱いCOMは 技の出の早さだけで 差が つきやすいので、攻める回数を 闘士ごとに 直す
const LV1=Object.fromEntries(Object.entries({yosuga:0.88,nagi:0.91,tsuzumi:0.56,touma:0.82,kurogane:0.6,hibana:0.71,misaki:1.11,amane:0.7,iwao:0.65,shigure:1.08}).map(([k,v])=>[k,{...LV[1],atk:LV[1].atk*v}]));
const LV2=Object.fromEntries(Object.entries({yosuga:1.08,nagi:0.91,kurogane:0.78,hibana:0.79,misaki:1.13,shigure:1.2,amane:0.99,iwao:0.53,tsuzumi:0.85,touma:1.01}).map(([k,v])=>[k,{...LV[2],atk:LV[2].atk*v*.86}]));
const LV3=Object.fromEntries(Object.entries({nagi:0.88,yosuga:0.99,iwao:0.53,misaki:1.03,hibana:0.87,kurogane:1.01,amane:1.01,shigure:1.26,tsuzumi:0.9,touma:1.02}).map(([k,v])=>[k,{...LV[3],atk:LV[3].atk*v}]));
const LV4=Object.fromEntries(Object.entries({nagi:0.78,yosuga:1.01,iwao:0.46,misaki:1.24,hibana:0.84,kurogane:1.22,shigure:1.37,amane:0.99,tsuzumi:1.0,touma:1.19}).map(([k,v])=>[k,{...LV[4],atk:LV[4].atk*v}]));
const LV5=Object.fromEntries(Object.entries({yosuga:0.97,iwao:0.45,kurogane:1.24,hibana:1.26,shigure:1.04,nagi:0.48,misaki:2.2,amane:0.61,tsuzumi:0.85,touma:0.83}).map(([k,v])=>[k,{...LV[5],atk:LV[5].atk*v}]));
// 拍の 闘士：打つと 決めたら、強いほど 次の拍まで 待ってから 打つ
export function cpuInput(M,f){const o=think(M,f);if(!f.c.beat||f.st==='out')return o;const A=f.ai,P=A.oo||NOIN,D=beatD(M.bc+1);
 if(A.pk){if(D>=-1&&D<=3||--A.pn<=0||f.st==='hit'||f.st==='held'){if(f.st!=='hit'&&f.st!=='held'){o.a=o.s=o.b=0;o[A.pk]=1;o.x=A.px;o.y=A.py;}A.pk='';}else o.a=o.s=o.b=0;}
 else if(!o.g&&f.ground!==null&&f.st!=='ledge'&&f.st!=='hold'){const k=o.a&&!P.a?'a':o.s&&!P.s?'s':o.b&&!P.b?'b':'';if(k&&(D<-1||D>4)){const w=D<0?-D:BEAT.per-D;if(w<17&&M.crng.n()<[.15,.3,.5,.72,.88][clamp(f.cpu,1,5)-1]){A.pk=k;A.pn=w+2;A.px=o.x;A.py=o.y;o.a=o.s=o.b=0;}}}
 A.oo={...o};A.o=o;return o;}
// 見慣れ：同じ技が 続くほど 読まれて 守られ、すきを 打たれる。ちがう技を はさめば わすれる（いちばん弱いCOMは 見慣れない）
const wkey=m=>m.shot||m.det?'飛':m.id==='s'?'n':m.id.replace(/\d$/,'');// 走り攻撃と 立ち攻撃は 同じ「よわ」
const WON=[0,.18,.72,.86,.96];
function think(M,f){const L=f.cpu===1?LV1[f.key]||LV[1]:f.cpu===2?LV2[f.key]||LV[2]:f.cpu===3?LV3[f.key]||LV[3]:f.cpu===4?LV4[f.key]||LV[4]:f.cpu===5?LV5[f.key]||LV[5]:LV[clamp(f.cpu,1,5)],A=f.ai,r=()=>M.crng.n(),o={...NOIN};if(f.st==='out')return o;
 A.t=(A.t||0)-1;A.hold=(A.hold||0)-1;const prev=A.o||NOIN;
 const off=Math.abs(f.x)>M.Hc(f.x)-.05&&f.ground===null;
 if(f.st==='ledge'){if(f.t>14+L.re&&!prev.j&&!prev.a){const q=r();if(q<.35)o.y=1;else if(q<.6)o.j=1;else if(q<.8)o.g=1;else o.a=1;}return A.o=o;}
 if(f.st==='down'){if(f.t>18+L.re*.5){let e=null,b=4.5;for(const q of M.f)if(M.foe(f,q)&&!q.dead&&Math.abs(q.y-f.y)<2&&Math.abs(q.x-f.x)<b){b=Math.abs(q.x-f.x);e=q;}
   /* 強いほど 起き方を えらぶ：すぐ そばに いれば その場で 起きて 守るか 打つ、少し はなれていれば 反対へ 転がる */
   if(e&&r()<[0,.15,.55,.75,.88][clamp(f.cpu,1,5)-1]){const q=r();if(b<1.9&&q<.25)o.a=1;else if(b<2.6||Math.abs(f.x)>M.Hc(f.x)-3){o.y=1;A.wk=1;}else o.x=-(sgn(e.x-f.x)||1);}else r()<.5?o.x=r()<.5?-1:1:o.y=1;}return A.o=o;}
  if(f.st==='getup'&&A.wk){A.wk=0;A.gd=20+Math.floor(r()*10);}
 if(f.st==='respawn'){if(f.t>60)o.x=r()<.5?-1:1;return A.o=o;}
 if(off&&f.st!=='hit'){const s=sgn(f.x);o.x=-s;if(f.st==='air'&&!f.free){const low=f.y<-1.2,d=Math.abs(f.x)-M.Hc(f.x);if(f.vy<1&&(low||d>5)){if(f.jumps<f.c.jumps&&!prev.j)o.j=1;else if(f.jumps>=f.c.jumps&&!prev.b&&(f.y<-2.3||d>4)){o.b=1;o.y=f.tn>0&&!f.tc&&Math.abs(f.tx)<M.Hc(f.tx)-.4&&f.ty>-.1?-1:1;}}else if(d>7&&!prev.b&&f.y>1&&r()<.05*L.atk)o.b=1;}if(f.c.glide&&f.st==='air'&&f.vy<0&&(f.free||f.jumps>=f.c.jumps)&&(f.gl||0)<f.c.glide&&f.y>-1.6&&!o.b)o.j=1;return A.o=o;}
 if(f.st==='hit'){o.x=-sgn(f.kx)*(f.cpu>2?1:0);o.y=f.cpu>3?1:0;if(!prev.g&&f.t>3&&A.ud!==f.lastT&&M.ukeIn(f)){A.ud=f.lastT;if(r()<UKE.com[clamp(f.cpu,1,5)])o.g=1;}return A.o=o;}
 if(f.st==='held'){if(M.t%2===0&&r()<.10+.10*f.cpu)o.j=1;return A.o=o;}
 if(f.st==='throw')return A.o=o;
 if(f.st==='hold'){const v=M.f[f.hold];if(f.t<8+L.re*.6||!v)return A.o=o;if(v.hibi<60&&f.cpu>1&&f.t<30&&!prev.a&&r()<.3){o.a=1;return A.o=o;}const s=sgn(f.x)||f.dir,q=r();if(f.key==='nagi'&&v.hibi<70&&q<.6)o.y=q<.4?1:-1;else if(f.key==='hibana'&&q<.55)o.y=1;else if(f.key==='misaki'&&v.hibi<80&&q<.5)o.y=q<.3?-1:1;else if(f.key==='iwao'&&v.hibi<70&&q<.5)o.y=-1;else if(q<.82)o.x=s;else if(q<.92)o.y=1;else o.y=-1;return A.o=o;}
 // 溶けた鉄の 合図：強いほど ぎりぎりまで ねばり、弱いほど 気づくのが おそい
 if(M.S.vent&&M.opt.gim&&f.ground==='main'){const w=ventAt(M.S,M.t+M.vo),c=clamp(f.cpu,1,5)-1;if(w.p===VENT.on)A.vn=r()<[.45,.2,.08,.03,0][c]?2:[.62,.52,.46,.46,.50][c]+r()*.12;if((w.warn>(A.vn??.4)||w.k>0&&A.vn<2)&&f.x*w.side>M.S.vent.x-.5&&f.st!=='attack'){o.x=-w.side;return A.o=o;}}
 let T=null,bd=1e9;for(const e of M.f){if(!M.foe(f,e)||e.dead||e.st==='out'||e.st==='respawn')continue;const d=Math.abs(e.x-f.x)+Math.abs(e.y-f.y)*1.3+(e.i===A.tg?-1.5:0);if(d<bd){bd=d;T=e;}}if(!T){if(f.ground==='main'&&f.gauge<100&&f.cpu>1&&M.opt.sup&&(A.tn||0)<M.t){o.g=1;if(f.st==='guard'&&f.t>3){o.y=1;A.tn=M.t+400;}}return A.o=o;}A.tg=T.i;
 if(f.charging&&A.chg>0){A.chg--;o.s=1;o.x=prev.x;o.y=prev.y;return A.o=o;}
 if(f.st==='attack'){if(f.conn&&A.cm!==f.mn&&(!f.move.mh||f.t>f.move.st+f.move.mh[1]*(f.move.mh[0]-1))){A.cm=f.mn;A.cw=!(f.move.next&&r()<.6)&&r()<L.atk*.75?(T.hibi<90&&(f.move.id==='u'||f.move.id==='dn'||r()<.45)?'j':'b'):'';}if(f.conn&&A.cw&&T.st==='hit'){if(A.cw==='j'&&f.jumps<f.c.jumps&&f.ground!==null&&!prev.j){o.j=1;o.x=dir0(T,f);return A.o=o;}if(A.cw==='b'&&f.ground!==null&&!prev.b){o.b=1;if(T.y>f.y+1.5)o.y=1;else if(f.key==='hibana'&&Math.abs(T.x-f.x)<2.2)o.y=-1;else if(r()<.5)o.x=dir0(T,f);A.cw='';return A.o=o;}}if(f.move.next&&f.t>f.move.st+f.move.ac&&f.hitSet.size&&!prev.a&&r()<.08+L.atk*.7)o.a=1;if(f.ground===null)o.x=sgn(T.x-f.x)*.6;return A.o=o;}
 const dx=T.x-f.x,dy=T.y-f.y,ad=Math.abs(dx),dir=sgn(dx)||1;const rc=f.bare?1.35:(f.c.rs+.25)*[.62,.7,.8,.88,.92][clamp(f.cpu,1,5)-1],sm=L.sm+(f.key==='kurogane'?[.22,.14,.05,0,0][f.cpu-1]||0:0);
 // 見慣れ：相手の 技の始まりを 数える
 if(T.st==='attack'&&T.move){if(!A.ron||T.t<A.rt){const k=wkey(T.move);if(k===A.ri&&A.rtg===T.i)A.rn=Math.min(6,(A.rn||0)+1);else if(k===A.r2&&A.rtg===T.i){/* 2つの技を かわりばんこに 出すだけの 人も 読む */A.r2=A.ri;A.ri=k;A.rn=Math.min(4,(A.rn||0)+.5);}else{A.rn=A.rtg===T.i?Math.max(0,(A.rn||0)-1.5):0;A.r2=A.rtg===T.i?A.ri:'';A.ri=k;A.rtg=T.i;}A.ron=1;A.rd=r()<clamp(((A.rn||0)-1)/2,0,1)*WON[clamp(f.cpu,1,5)-1]?1:0;}A.rt=T.t;}else A.ron=0;
 // 飛んでくる物：1つに つき 1回だけ 気づくか どうかを 決める。同じ技が 続くほど 気づく
 for(const s of M.shots){if(s.dead||s.back||s.k==='wave'||!M.foe(f,M.f[s.own]))continue;const sx=f.x-s.x;const bm=s.k==='bomb',cl=(s.vx-f.vx)*sgn(sx);if(bm?Math.abs(sx)>Math.max(0,cl)*.2+1.1:sx*s.vx<=0||Math.abs(sx)>cl*.20+.5)continue;if(Math.abs(s.y-f.y-.9)>1.5||f.st==='attack')continue;if(A.sid!==s.id){A.sid=s.id;const c=clamp(f.cpu,1,5)-1,k=A.rtg===s.own&&A.ri==='飛'?clamp(((A.rn||0)-1)/2,0,1):0;A.sv=k>0&&A.rd||r()<Math.max([0,.08,.28,.46,.62][c]+(bm&&c>1?.28:0)/* おそい玉は 見てから よけられる */,k*WON[c])?1:0;}if(A.sv){if(f.ground!==null){A.gd=Math.max(A.gd||0,bm?6:14);o.g=1;return A.o=o;}else if(!f.airdodge&&!prev.g){o.g=1;return A.o=o;}}}
 const rd=A.rd&&A.rtg===T.i,rm=T.st==='attack'&&T.move,left=rm?rm.st+rm.ac-T.t:0;
 if(rd&&f.ground!==null&&f.st!=='attack'){
  /* つかみばかりの 人には 守らない：出たら 跳んで はずし、近づく所を 先に 打つ */
  if((A.ri==='kz'||A.ri==='F'&&T.c.grip)&&ad<2.4&&Math.abs(dy)<1.4){A.gd=0;if(rm&&left>0&&!prev.j){o.j=1;return A.o=o;}if(ad<rc+.2&&!prev.a&&T.st!=='guard'){o.a=1;o.x=f.dir===dir?0:dir;return A.o=o;}}
  if(rm&&left>0&&!rm.thr&&rm.id!=='kz'&&Math.abs(dy)<3.2&&ad<Math.max(3.4,T.c.rs+.9)+(rm.mv?3:0)){const w=rm.st-T.t;if(f.guard<34&&w>2&&w<14){if(Math.abs(f.x-dir*2)<M.Hc(f.x)-.4)o.x=-dir;else if(!prev.j)o.j=1;return A.o=o;}if(w<=9||T.charging&&ad<2.6){o.g=1;A.gd=Math.min(16,Math.max(2,left+2));return A.o=o;}if(ad<3)o.x=0;}
  const open=rm?left<=0:T.free;/* 技の あとの すき・力つきて おりてくる所 */
  const lf=rm?rm.st+rm.ac+rm.rec-T.t:30;/* 間に合わない 反撃は しない：守ったまま 次を 待つ */if(open&&rm&&T.ground!==null&&f.cpu>2&&(ad<rc||rm.mv)&&lf<f.c.m.n1.st+(ad>1.3?5:0)){if(f.guard>30){o.g=1;A.gd=Math.max(A.gd||0,8);return A.o=o;}}
  if(open){A.gd=0;const up=T.ground===null&&dy>.9;/* 跳んで はなれていく 相手には、とどく所まで 追ってから 打つ */const fa=T.vx*dir>2&&T.ground===null&&!(rm&&rm.mv)?ad+T.vx*dir*.12:ad;if(fa<(up?1.3:rc)&&Math.abs(dy)<(up?2.7:1.5)){if(!prev.a&&!prev.s){const n=rm?rm.st+rm.ac+rm.rec-T.t:30;if(up){o.y=1;o.a=1;}else{o.x=dir;if(n>25&&(T.hibi>45||r()<.5)){o.s=1;A.chg=Math.min(10,n-25);}else{o.a=1;if(rm&&lf<f.c.m.s.st+1&&f.dir===dir)o.x=0;/* すきが 短い時は 早い 技で */}}}}else o.x=ad>.5&&f.st!=='guard'?dir:0;return A.o=o;}}
 // 爆ぜる 直前の 玉から 身を守る
 if(f.ground!==null&&f.st!=='attack'&&M.shots.some(s=>s.k==='bomb'&&!s.dead&&s.life<16&&hypot(s.x-f.x,s.y-f.y-.7)<2.6)&&r()<.03*f.cpu)A.gd=Math.max(A.gd||0,18);
 // 守り
 if(T.st==='attack'&&T.t<T.move.st+T.move.ac&&ad<Math.max(2.8,(T.c.rs||0)+.7)&&Math.abs(dy)<2.2&&f.ground!==null){if(A.gt!==M.t-1&&T.t===Math.min(T.move.st-1,Math.max(2,Math.round(L.re*.55))))A.gd=r()<L.gd?22:0;}
 if(A.gd>0){A.gd--;o.g=1;if(A.gd===8&&!rd&&r()<.4)/* 読めている時は 転がって にげず、すきを 待つ */o.x=r()<.6?-dir:dir;if(A.gd===2&&ad<1.6&&r()<L.gd)o.a=1;return A.o=o;}
 if(A.t<=0){A.t=Math.round(L.re*(.6+r()*.9));const q=r();A.pl=q<(L.ap||L.atk)?'go':q<(L.ap||L.atk)+.18?'wait':'back';if(f.key==='hibana'&&ad>5&&r()<[.24,.35,.48,.6,.75][clamp(f.cpu,1,5)-1])A.pl='shoot';if(f.key==='misaki'&&!f.bare&&ad>2.6&&ad<7.5&&r()<[.08,.14,.3,.48,.5][clamp(f.cpu,1,5)-1])A.pl='shoot';if(Math.abs(f.x)>M.Hc(f.x)-1.6&&A.pl==='back')A.pl='go';if(M.bell&&!M.bell.cd&&f.ground!==null&&Math.abs(f.x)<5.5&&ad>2.2&&r()<.30*L.atk){A.pl='bell';A.t=80;}if(M.items.length&&f.ground!==null&&ad>2&&r()<.55){let b=null,q=7+f.cpu;for(const i of M.items)if(i.y<8&&!(i.it==='yu'&&f.hibi<20)){const d=Math.abs(i.x-f.x)+Math.abs(i.y-f.y);if(d<q){q=d;b=i;}}if(b){A.pl='item';A.it=b;A.t=55;}}}
 if(A.pl==='item'){const q=A.it;if(!M.items.includes(q)||T.st==='attack'&&ad<2.2)A.pl='go';else{const bx=q.x-f.x;if(q.it==='tama'){if(Math.abs(bx)<1.1&&Math.abs(q.y-f.y)<1.2){if(!prev.a&&sgn(T.x-q.x)===sgn(bx||1)){o.a=1;o.x=sgn(bx)*.5;}else o.x=sgn(T.x-q.x)===-1?1:-1;return A.o=o;}}o.x=Math.abs(bx)>.35?sgn(bx):0;if(q.y>f.y+1.4&&Math.abs(bx)<2.2&&(f.ground!==null&&!prev.j||prev.j&&f.vy>2||f.vy<1&&f.jumps<f.c.jumps&&!prev.j))o.j=1;if(q.y<f.y-1&&f.ground!==null&&f.ground!=='main'&&Math.abs(bx)<1.5)o.y=prev.y<-.5?0:-1;if(f.ground==='main'&&Math.abs(f.x+sgn(o.x)*f.c.run*.16)>M.Hc(f.x)-.35&&sgn(o.x)===sgn(f.x))o.x=0;return A.o=o;}}
 if(A.pl==='bell'){const B=M.S.bell;if(M.bell.cd||T.st==='attack'&&ad<2.4)A.pl='go';else{const bx=B.x-f.x,up=B.y-B.hh-B.r-f.y;if(Math.abs(bx)>.7)o.x=sgn(bx);if(f.ground!==null){if(Math.abs(bx)<1.6&&!prev.j)o.j=1;}else{if(prev.j&&f.vy>2)o.j=1;if(up<3.0&&Math.abs(bx)<1.1&&!prev.a){o.a=1;o.y=1;o.x=0;}else if(f.vy<1&&up>3.0&&f.jumps<f.c.jumps&&!prev.j)o.j=1;}return A.o=o;}}
 // 傘の舞い手：遠い時に 雨をため、近づいたら 正面へ はなつ。飛んでくる物は 傘で 返す
 if(f.c.rainy&&f.st!=='attack'){const w=M.shots.find(s=>s.own!==f.i&&M.foe(f,M.f[s.own])&&Math.abs(s.x-f.x)<3.2&&(f.x-s.x)*s.vx>0&&Math.abs(s.y-f.y-1.1)<1.3);if(w&&f.ground!==null&&!prev.b&&r()<.02*f.cpu){if(f.dir!==(sgn(w.x-f.x)||1))o.x=sgn(w.x-f.x)*.5;else o.b=1;return A.o=o;}
  if(f.ground!==null&&(f.rain||0)<3&&ad>[7,6,5,4.6,4.4][f.cpu-1]&&!prev.b&&T.st!=='attack'&&r()<.05*L.atk){o.b=1;o.y=-1;return A.o=o;}
  if(f.ground!==null&&f.rain>0&&ad<2.1+.2*f.rain&&Math.abs(dy)<1.3&&!prev.b&&r()<.10*L.atk){if(f.dir!==dir)o.x=dir*.35;else o.b=1;return A.o=o;}}
 // 獅子舞：遠い時は 合いの手で のりを ためる。のっている時に 近づいたら 打ち鳴らす
 if(f.c.beat&&f.ground!==null&&f.st!=='attack'){if(f.blv<3&&ad>[6,5,4.4,3.8,3.4][f.cpu-1]&&!prev.b&&T.st!=='attack'&&r()<.07*L.atk){o.b=1;o.y=-1;return A.o=o;}if(f.blv>1&&ad<1.5+.17*f.blv&&Math.abs(dy)<1.3&&!prev.b&&r()<.05*L.atk){o.b=1;return A.o=o;}}
 // 灯籠守：遠い時に 灯籠を 置く。相手が 灯籠の そばに 来たら 入れかわって 打つ。はさんでいる時は 送り火
 if(f.c.tou&&f.ground!==null&&f.st!=='attack'&&!prev.b){if(!f.tn){if(!f.td&&ad>[5.5,4.6,3.8,3.2,2.8][f.cpu-1]&&T.st!=='attack'&&r()<.06*L.atk){o.b=1;o.y=-1;return A.o=o;}}else{const lx=T.x-f.tx,nr=Math.abs(lx)<1.8&&Math.abs(T.y-f.ty)<1.4;if(!f.tc&&nr&&ad>1.6&&T.st!=="guard"&&r()<.24*L.atk||!f.tc&&Math.abs(f.x)>M.S.edge0&&ad<1.6&&f.hibi>70&&Math.abs(f.tx)<Math.abs(f.x)-2&&r()<.05*L.atk){o.b=1;o.y=-1;return A.o=o;}if(ad>1.6&&(T.x-f.x)*(f.tx-T.x)>0&&Math.abs(dy)<1.2&&r()<.06*L.atk){if(f.dir!==dir)o.x=dir*.35;else o.b=1;return A.o=o;}}}
 // 鎖鎌：中くらいの 間合いで つなぐ → 引きよせる → 崖に 近い・ひびが 多い 相手は 断ち切る
 if(f.c.link&&f.ground!==null&&f.st!=='attack'&&!prev.b){if(f.ln<0){if(ad>1.8&&ad<4.5&&Math.abs(dy)<1&&T.st!=='attack'&&T.st!=='guard'&&r()<.09*L.atk){if(f.dir!==dir)o.x=dir*.35;else o.b=1;return A.o=o;}}else{const q=M.f[f.ln],qx=q.x-f.x;if((q.hibi>65||Math.abs(q.x)>M.S.edge0&&qx*q.x>0)&&q.st!=='guard'&&r()<.10*L.atk){o.b=1;o.y=-1;return A.o=o;}if(Math.abs(qx)>1.9&&r()<.13*L.atk){o.b=1;return A.o=o;}}}
 // 相手の 灯籠が 手の とどく所に あれば 割る
 if(f.ground!==null&&f.st!=='attack'&&!prev.a&&f.cpu>1){const w=M.f.find(e=>e.tn>0&&M.foe(f,e)&&Math.abs(e.tx-f.x)<1.7&&Math.abs(e.ty-f.y)<.9);if(w&&r()<.07*L.atk){o.a=1;o.x=(sgn(w.tx-f.x)||f.dir)*.6;return A.o=o;}}
 // 花火師：玉の そばに 相手が いて、自分は はなれていたら 早打ち
 if(f.key==='hibana'&&f.ground!==null&&f.st!=='attack'&&!prev.b){const w=M.shots.find(s=>s.own===f.i&&s.m.id==='F'&&!s.dead);if(w&&hypot(w.x-T.x,w.y-T.y-.7)<1.9&&hypot(w.x-f.x,w.y-f.y-.7)>2.2&&T.st!=='guard'&&r()<.16*L.atk){o.b=1;o.x=dir;return A.o=o;}}
 // 山の力士：間があれば 四股を ふみ、守っている相手や 近い相手は つかむ
 if(f.c.grip&&f.ground!==null&&f.st!=='attack'){if(f.ground==='main'&&!(f.dzt>90)&&ad>[6,5,4.4,4,3.8][f.cpu-1]&&f.edge<.5&&T.st!=='attack'&&!prev.b&&r()<.06*L.atk){o.b=1;o.y=-1;return A.o=o;}if(ad<1.5&&Math.abs(dy)<.8&&T.ground!==null&&!prev.a&&!prev.b&&r()<.05*L.atk){if(f.dir!==dir)o.x=dir*.35;else if(T.st!=='guard'&&r()<.45)o.b=1;else{o.g=1;o.a=1;}return A.o=o;}}
 const inR=ad<rc+(f.vx*dir>3?.6:0);
 // 間合い：振っている 最中の 相手へ 走りこまない。外で 待って、振り終わりに ふみこむ（1振りに 1回だけ くじ）
 if(rm&&f.ground!==null&&!rm.shot&&!rm.mv){if(T.t<(A.zt||0)||A.zi!==T.i)A.zs=r()<[0,.08,.45,.6,.75][clamp(f.cpu,1,5)-1]?1:0;A.zt=T.t;A.zi=T.i;if(A.zs&&left>0&&T.t>=L.re*.3&&ad>1.5&&ad<T.c.rs+1.7&&Math.abs(dy)<1.6){o.x=ad<T.c.rs+.8&&Math.abs(f.x-dir)<M.Hc(f.x)-.4?-dir:0;return A.o=o;}}else A.zt=99;
 if(A.pl==='shoot'&&f.ground!==null&&Math.abs(dy)<2){if(f.dir!==dir)o.x=dir*.5;else if(!prev.b){o.b=1;if(ad<8&&ad>3&&r()<(f.key==='hibana'?.6:.35))o.x=dir;A.pl='wait';}return A.o=o;}
 if(f.gauge>=100&&ad<3&&Math.abs(dy)<1.3&&f.ground!==null&&r()<.09*L.atk){o.g=1;o.b=1;o.x=dir*.5;return A.o=o;}
 if(f.ground!==null){
  if(inR&&Math.abs(dy)<1.4&&r()<L.atk*.5){const q=r();o.x=dir;if(T.ground!==null&&ad<1.35&&(T.st==='guard'&&q<.5+L.gd*.4||q<.05+.05*L.atk)){o.x=0;o.g=1;o.a=1;}else if((T.hibi>75||T.st==='stun')&&q<sm+.3||q<sm*.5){o.s=1;A.chg=T.st==='stun'?45:Math.floor(r()*18);if(dy>1)o.y=1;}else if(q<.55){o.a=1;if(ad<f.c.rn+.2&&r()<.55)o.x=f.dir===dir?0:dir;}else if(q<.68){o.a=1;o.x=0;o.y=-1;}else if(q<.78){o.a=1;o.x=0;o.y=1;}else if(q<.86){o.b=1;if(f.key==='hibana'){o.x=0;o.y=r()<.8?-1:1;}}else{o.j=1;if(r()<[.1,.3,.55,.7,.8][clamp(f.cpu,1,5)-1]){o.a=1;o.x=f.dir===dir?dir:0;}}}
  else if(dy>1.6&&ad<3.2&&r()<.12*L.ju){o.j=1;o.x=dir*.6;}
  else if(dy<-1.6&&f.ground!=='main'&&ad<3){o.y=prev.y<-.5?0:-1;}
  else if(A.pl==='back'){o.x=-dir*(ad<5?1:0);}else if(A.pl==='go'||ad>7){o.x=ad>rc*.7?dir:0;if(ad>4&&ad<8&&r()<.012*L.atk){o.b=1;}if(ad<4&&ad>2&&r()<.03*L.ju){o.j=1;if(ad<rc+1.6&&r()<[0,.2,.5,.65,.75][clamp(f.cpu,1,5)-1]){o.a=1;o.x=f.dir===dir?dir:0;}}}
  if(f.ground==='main'&&Math.abs(f.x+sgn(o.x)*f.c.run*.16)>M.Hc(f.x)-.5&&sgn(o.x)===sgn(f.x)&&!o.a&&!o.b&&!o.s)o.x=0;
 }else{o.x=ad>.5?dir:0;if(prev.j&&f.vy>3)o.j=1;/* 読めている 相手の 出がかりへ 空中から とびこまない：外へ おりる */if(A.rd&&A.rtg===T.i&&f.cpu>2&&T.ground!==null&&ad<3.2&&Math.abs(dy)<3&&(rm?left>0:T.st!=='hit'&&T.st!=='down'&&T.st!=='stun')&&Math.abs(f.x-dir*1.5)<M.Hc(f.x)-.3){o.x=-dir;return A.o=o;}if(Math.abs(f.x+f.vx*.4)>M.Hc(f.x))o.x=-sgn(f.x);if(ad<rc+.4&&Math.abs(dy)<2&&r()<L.atk*.22){o.a=1;if(dy>1.1)o.y=1,o.x=0;else if(dy<-1&&r()<.5&&Math.abs(f.x)<M.Hc(f.x)-1)o.y=-1,o.x=0;}else if(dy>2&&f.vy<0&&f.jumps<f.c.jumps&&!prev.j&&r()<.12*L.ju)o.j=1;else if(f.ground===null&&T.st==='attack'&&ad<2&&r()<L.gd*.05)o.g=1;}
 return A.o=o;}
