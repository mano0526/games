import {CH,ENE,FRI} from './chara.js';
import {ALL,isS} from './game.js';
// 熟練・付属品・銃の色・勲章。付属品は どれも 良くなる所と 悪くなる所がある
export const ATT={
 su:['消音器','撃っても 敵に 場所が知れない。とどく距離は 短くなる',W=>({snd:W.snd*.22,qt:1,fall:[W.fall[0]*.72,W.fall[1]*.8,W.fall[2]*.9]})],
 ex:['拡張弾倉','弾が 1.5倍入る。リロードは 25% 遅い',W=>({mag:Math.round(W.mag*1.5),rel:W.rel*1.25,relE:W.relE?W.relE*1.25:undefined})],
 he:['重い銃身','遠くまで とどき、反動が 25% 小さい。のぞくのが 40% 遅い',W=>({fall:[W.fall[0]*1.35,W.fall[1]*1.3,Math.min(1,W.fall[2]*1.1)],rec:[W.rec[0]*.75,W.rec[1]*.75],adsT:W.adsT*1.4})],
 lt:['軽い部品','のぞくのが 30% 速く、足も少し速い。反動が 30% 大きい',W=>({adsT:W.adsT*.7,mv:W.mv*1.06,rec:[W.rec[0]*1.3,W.rec[1]*1.3]})],
 zo:['拡大鏡','のぞくと 1.6倍 大きく見える。のぞくのが 30% 遅く、まわりが 見えにくい',W=>({adsF:Math.round(W.adsF*.62),adsT:W.adsT*1.3})]};
export const ANEED={su:5,ex:15,he:30,lt:50,zo:75};
const NA={sm:'su',sg:'zo',dm:'zo',sn:'zo',pi:'zo',db:'su ex zo',rv:'su ex zo'};   // 付けられない物（形が 合わない・もう 付いている）
export const atts=w=>Object.keys(ATT).filter(a=>!(NA[w]||'').split(' ').includes(a));
// 腕試し：その銃らしい 使い方を 3つずつ。できると 模様が 1つ 出る（強さは 変わらない）
export const PAT=[['なし',''],['潮縞','波の ひいた 砂のような 縞'],['青海波','重なる 波の 彫り'],['金継ぎ','割れ目を 金で つないだ 跡']];
const far=d=>[`${d}m以上 はなれて 倒す`,e=>e.d>=d],near=d=>[`${d}m以内で 倒す`,e=>e.d<=d],hd=['頭に 当てて 倒す',e=>e.head],one=['1発で 倒す',(e,c)=>c.one],mv_=['滑りこみか 跳びながら 倒す',(e,c,m)=>m.sl>0||m.air],row=n=>[`リロードせずに ${n}人 続けて 倒す`,(e,c)=>c.mag>0&&c.mag%n===0];
const T_=(n,[t,f])=>({n,t,f});
export const TASK={ar:[T_(12,far(20)),T_(10,hd),T_(3,row(3))],br:[T_(10,far(15)),T_(6,['ひと引き（3発）で 倒す',(e,c)=>c.one]),T_(12,hd)],sm:[T_(15,near(8)),T_(8,['敵の 背中から 撃ちはじめて 倒す',(e,c)=>c.bk]),T_(4,mv_)],sg:[T_(15,near(5)),T_(10,one),T_(4,mv_)],db:[T_(15,near(6)),T_(12,one),T_(4,['2発で 2人 倒す',(e,c)=>c.mag===2])],mg:[T_(12,['しゃがんで 倒す',(e,c,m)=>m.crouch]),T_(8,far(25)),T_(3,row(4))],dm:[T_(12,far(20)),T_(10,hd),T_(2,row(3))],sn:[T_(8,far(30)),T_(8,hd),T_(3,near(9))],pi:[T_(8,['持ちかえて 3秒以内に 倒す',(e,c)=>c.sw]),T_(6,hd),T_(2,row(3))],rv:[T_(6,hd),T_(8,far(10)),T_(2,row(3))]};
export const tdone=(S,w)=>TASK[w].filter((t,i)=>((S.ms||{})[w]||[])[i]>=t.n).length,ptok=(S,w,i)=>!i||((S.ms||{})[w]||[])[i-1]>=TASK[w][i-1].n;
export const COL=[['黒',null,0],['砂',[.30,.225,.13],10],['森',[.075,.095,.05],25],['灰',[.27,.28,.28],45],['赤銅',[.33,.10,.045],70],['真鍮',[.62,.41,.12],110],['藍',[.045,.10,.24],0,12],['青磁',[.20,.40,.34],0,30],['茜',[.42,.04,.03],0,60],['白磁',[.70,.69,.64],0,100]];
// 色の 4つ目の数＝三番勝負の ★の数（あれば、倒した数の かわりに それで 手に入る）
export const cok=(i,n,st)=>COL[i][3]?st>=COL[i][3]:n>=COL[i][2];
export const unl=(n0,n1,w)=>[...atts(w).filter(a=>n0<ANEED[a]&&n1>=ANEED[a]).map(a=>ATT[a][0]),...COL.filter(c=>!c[3]&&c[2]>n0&&c[2]<=n1).map(c=>'色「'+c[0]+'」')];
export const nextU=(n,w)=>{const L=[...atts(w).map(a=>[ANEED[a],ATT[a][0]]),...COL.slice(1).filter(c=>!c[3]).map(c=>[c[2],'色「'+c[0]+'」'])].filter(q=>q[0]>n).sort((a,b)=>a[0]-b[0]);return L[0]};
export const MED={
 first:['初陣','はじめて 敵を倒す'],five:['五人抜き','やられずに 続けて5人 倒す'],ten:['十人抜き','やられずに 続けて10人 倒す'],head:['一点','1試合で 頭への命中で 5人 倒す'],nade2:['二枚抜き','手榴弾 1つで 2人 倒す'],back:['影','背後から なぐって 倒す'],far:['遠当て','35mより遠くの敵を 倒す'],rain:['時雨討ち','1回の時雨の間に 3人 倒す'],slide:['すべり撃ち','滑りこみながら 倒す'],air:['宙','跳びながら 倒す'],edge:['首の皮','体力10以下で 倒す'],blind:['目つぶし','目がくらんだ敵を 倒す'],mag:['一箱','リロードせずに 3人 倒す'],pist:['控えの意地','拳銃で 続けて3人 倒す'],boom:['火薬庫','ドラム缶の爆発で 倒す'],nodie:['無傷','3人以上倒し、1度もやられずに 勝つ'],reaper:['死神狩り','強さ「死神」に 勝つ'],arms:['渡りきり','渡り銃で 自分が さいごを決める'],wave5:['五波','十波の守りで 5波を しのぐ'],wave10:['十波','十波の守りを やりとげる'],solo:['ひとり十波','味方なしで 十波を やりとげる'],heavy:['重装崩し','重装兵を 倒す'],all:['十丁使い','10の銃 すべてで 10人ずつ 倒す'],mast:['一丁を きわめる','どれか 1つの銃で 腕試しを 3つとも やりとげる'],mast5:['五丁を きわめる','5つの銃で 腕試しを 3つとも やりとげる'],drill:['稽古あけ','練習場の 10こを ぜんぶやる'],
 plant:['仕掛け人','爆破で、自分が しかけた爆薬を 爆発させる'],def:['止め人','爆破で 爆薬を 止める'],close:['紙一重','残り3秒を 切ってから 爆薬を 止める'],ace:['総取り','爆破の 1回で 3人 倒す'],last:['殿','爆破で、味方が いなくなってから 勝つ'],tags:['札集め','1試合で 敵の認識票を 5枚 拾う'],deny:['持ち帰り','1試合で 味方の認識票を 3枚 拾う'],ten1:['十人抜き達成','十人抜きの 10人 全員に 勝つ'],ten2:['二十人抜き','十人抜きの 2周目も 全員に 勝つ'],faces:['顔なじみ','名前のある 相手 10人 全員を 1度は 倒す'],flag3:['旗持ち','旗取りで、1試合に 旗を 3つ 持ち帰る'],ffa1:['ひとり勝ち','3人以上の 乱戦で 1位に なる'],lv8:['八段','おまかせで、相手の強さを 8.0まで 上げる'],
 wet:['水際','ドックの 水の中にいる敵を 倒す'],mort:['着弾','支援の 砲撃で 倒す'],lamp:['闇討ち','月夜の 戦場で、灯りが 5つ 消えた 試合に 勝つ']};
export class Feat{ // 進み具合を 見はる
 constructor(S,save,toast){this.S=S;this.save=save;this.toast=toast;S.mas=S.mas||{};S.md=S.md||{};S.at=S.at||{};S.col=S.col||{};S.ms=S.ms||{};S.pt=S.pt||{};this.reset()}
 reset(){this.c={head:0,rain:0,mag:0,pist:0,bt:-9,bn:0,tg:0,td:0,rk:0,by:0};this.got=[];this.gain={};this.tk={};this.ht=new Map();this.swA=-9}
 // 腕試しの 進み。その銃らしい 使い方で 倒した時だけ
 task(e,G,m){const L=TASK[e.w];if(!L)return;const v=e.e,q=this.ht.get(v)||[0];const c={mag:this.c.mag,one:q[0]===1&&(!v.assist||v.assist.size<=1),bk:!!q[2],sw:G.t-this.swA<3};const S=this.S,a=S.ms[e.w]||(S.ms[e.w]=[0,0,0]),n0=tdone(S,e.w);L.forEach((t,i)=>{if(a[i]>=t.n||!t.f(e,c,m))return;a[i]++;const g=this.tk[e.w]||(this.tk[e.w]=[0,0,0]);g[i]++;if(a[i]===t.n){const nm=G.WP[e.w].jp;this.got.push(nm+'の 模様「'+PAT[i+1][0]+'」');this.toast('腕試し できた',nm+'の 模様「'+PAT[i+1][0]+'」',t.t+' '+t.n+'回')}});if(tdone(S,e.w)===3&&n0<3){this.give('mast');if(Object.keys(TASK).filter(w=>tdone(S,w)===3).length>=5)this.give('mast5')}}
 give(k){if(this.S.md[k])return;this.S.md[k]=1;this.save();this.got.push(MED[k][0]);this.toast('勲章',MED[k][0],MED[k][1])}
 ev(k,e,G){const me=G.me,c=this.c;if(!me)return;
  if(k==='fire'&&e.m===me){for(const v of new Set(e.hits.map(h=>h.man).filter(Boolean))){const q=this.ht.get(v)||[0,-9];if(G.t-q[1]>12)q[0]=0;if(!q[0]){const bx=v.x-me.x,bz=v.z-me.z;q[2]=(-Math.sin(v.yaw)*bx-Math.cos(v.yaw)*bz)/(Math.hypot(bx,bz)||1)>.2}/* 三連銃は ひと引きを 1回と 数える */if(e.w!=='br'||G.t-q[1]>.2)q[0]++;q[1]=G.t;this.ht.set(v,q)}}else if(k==='spawn')this.ht.delete(e.m);else if(k==='switch'&&e.m===me)this.swA=G.t;
  if(k==='kill'&&!G.range&&!G.wave&&e.by&&e.by!==e.e&&(e.by===me||e.e===me)){const o=e.by===me?e.e:e.by;if(o.cpu&&o.team!==me.team&&CH[o.name]){const r=(this.S.riv=this.S.riv||{})[o.name]||(this.S.riv[o.name]=[0,0]);r[e.by===me?0:1]++;if(e.by===me&&ENE.concat(FRI).every(n=>this.S.riv[n]&&this.S.riv[n][0]>0))this.give('faces');this.save()}}
  if(k==='over'&&G.flags&&me.cap>=3)this.give('flag3');
  if(k==='kill'){if(e.e===me){c.pist=0;c.mag=0;return}if(e.by!==me||e.e.team===0||G.range)return;this.give('first');if(me.streak>=5)this.give('five');if(me.streak>=10)this.give('ten');if(e.head&&++c.head>=5)this.give('head');if(e.boom==='f'){if(G.t-c.bt<.05)c.bn++;else c.bn=1;c.bt=G.t;if(c.bn>=2)this.give('nade2')}else if(e.boom==='m')this.give('mort');else if(e.boom)this.give('boom');if(e.melee&&e.back)this.give('back');if(G.siege&&++c.rk>=3)this.give('ace');if(G.tide>.1&&G.deep(e.e))this.give('wet');if(G.sqOn){if(++c.rain>=3)this.give('rain')}if(e.e.big)this.give('heavy');if(me.hp<=10&&me.alive)this.give('edge');if(e.e.blind>0)this.give('blind');
   if(!e.boom&&!e.melee){if(e.d>35)this.give('far');if(me.sl>0)this.give('slide');if(me.air)this.give('air');if(++c.mag>=3)this.give('mag');this.task(e,G,me);c.pist=isS(e.w)?c.pist+1:0;if(c.pist>=3&&!G.arms)this.give('pist');const S=this.S,n=S.mas[e.w]||0;S.mas[e.w]=n+1;this.gain[e.w]=(this.gain[e.w]||0)+1;for(const u of unl(n,n+1,e.w)){this.got.push(G.WP[e.w].jp+'の '+u);this.toast('手に入れた',G.WP[e.w].jp+'の '+u,'「銃の手入れ」で 付けられる')}if(ALL.every(w=>(S.mas[w]||0)>=10))this.give('all');this.save()}}
  else if(k==='round'){c.rk=0;c.by=0}else if(k==='plant'){c.by=e.m===me}else if(k==='blow'){if(c.by)this.give('plant')}else if(k==='defuse'){if(e.m===me){this.give('def');if(G.siege.fuse<=3)this.give('close')}}
  else if(k==='rend'){if(e.t===0&&me.alive&&!G.ffa&&G.o.n>1&&!G.men.some(m=>m!==me&&m.team===0&&m.alive))this.give('last')}else if(k==='tag'){if(e.m===me){if(e.ok&&++c.tg>=5)this.give('tags');if(!e.ok&&++c.td>=3)this.give('deny')}}
  else if(k==='lamp'){if(G.tod)c.lp=(c.lp||0)+1}else if(k==='reload'){if(e.m===me)c.mag=0}else if(k==='squall'){if(e.on)c.rain=0}else if(k==='clear'){if(e.n>=5&&!G.o.wv)this.give('wave5')}else if(k==='drill'){if(e.all)this.give('drill')}
  else if(k==='over'&&e.win===0){if(G.ffa&&G.men.length>=3)this.give('ffa1');if((c.lp||0)>=5)this.give('lamp');if(me.d===0&&me.k>=3&&!G.wave)this.give('nodie');if(G.o.lv===3&&!G.wave)this.give('reaper');if(G.arms&&me.lad>=10)this.give('arms');if(G.wave){this.give('wave10');if(G.o.n===1)this.give('solo')}}}
}
