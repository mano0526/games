import {CH,ENE,FRI} from './chara.js';
// 熟練・付属品・銃の色・勲章。付属品は どれも 良くなる所と 悪くなる所がある
export const ATT={
 su:['消音器','撃っても 敵に 場所が知れない。とどく距離は 短くなる',W=>({snd:W.snd*.22,qt:1,fall:[W.fall[0]*.72,W.fall[1]*.8,W.fall[2]*.9]})],
 ex:['拡張弾倉','弾が 1.5倍入る。リロードは 25% 遅い',W=>({mag:Math.round(W.mag*1.5),rel:W.rel*1.25,relE:W.relE?W.relE*1.25:undefined})],
 he:['重い銃身','遠くまで とどき、反動が 25% 小さい。のぞくのが 40% 遅い',W=>({fall:[W.fall[0]*1.35,W.fall[1]*1.3,Math.min(1,W.fall[2]*1.1)],rec:[W.rec[0]*.75,W.rec[1]*.75],adsT:W.adsT*1.4})],
 lt:['軽い部品','のぞくのが 30% 速く、足も少し速い。反動が 30% 大きい',W=>({adsT:W.adsT*.7,mv:W.mv*1.06,rec:[W.rec[0]*1.3,W.rec[1]*1.3]})]};
export const ANEED={su:5,ex:15,he:30,lt:50};
export const atts=w=>w==='sm'?['ex','he','lt']:['su','ex','he','lt'];
export const COL=[['黒',null,0],['砂',[.30,.225,.13],10],['森',[.075,.095,.05],25],['灰',[.27,.28,.28],45],['赤銅',[.33,.10,.045],70],['真鍮',[.62,.41,.12],110],['藍',[.045,.10,.24],0,12],['青磁',[.20,.40,.34],0,30],['茜',[.42,.04,.03],0,60],['白磁',[.70,.69,.64],0,100]];
// 色の 4つ目の数＝三番勝負の ★の数（あれば、倒した数の かわりに それで 手に入る）
export const cok=(i,n,st)=>COL[i][3]?st>=COL[i][3]:n>=COL[i][2];
export const unl=(n0,n1,w)=>[...atts(w).filter(a=>n0<ANEED[a]&&n1>=ANEED[a]).map(a=>ATT[a][0]),...COL.filter(c=>!c[3]&&c[2]>n0&&c[2]<=n1).map(c=>'色「'+c[0]+'」')];
export const nextU=(n,w)=>{const L=[...atts(w).map(a=>[ANEED[a],ATT[a][0]]),...COL.slice(1).filter(c=>!c[3]).map(c=>[c[2],'色「'+c[0]+'」'])].filter(q=>q[0]>n).sort((a,b)=>a[0]-b[0]);return L[0]};
export const MED={
 first:['初陣','はじめて 敵を倒す'],five:['五人抜き','やられずに 続けて5人 倒す'],ten:['十人抜き','やられずに 続けて10人 倒す'],head:['一点','1試合で 頭への命中で 5人 倒す'],nade2:['二枚抜き','手榴弾 1つで 2人 倒す'],back:['影','背後から なぐって 倒す'],far:['遠当て','35mより遠くの敵を 倒す'],rain:['時雨討ち','1回の時雨の間に 3人 倒す'],slide:['すべり撃ち','滑りこみながら 倒す'],air:['宙','跳びながら 倒す'],edge:['首の皮','体力10以下で 倒す'],blind:['目つぶし','目がくらんだ敵を 倒す'],mag:['一箱','リロードせずに 3人 倒す'],pist:['控えの意地','拳銃で 続けて3人 倒す'],boom:['火薬庫','ドラム缶の爆発で 倒す'],nodie:['無傷','3人以上倒し、1度もやられずに 勝つ'],reaper:['死神狩り','強さ「死神」に 勝つ'],arms:['渡りきり','渡り銃で 自分が さいごを決める'],wave5:['五波','十波の守りで 5波を しのぐ'],wave10:['十波','十波の守りを やりとげる'],solo:['ひとり十波','味方なしで 十波を やりとげる'],heavy:['重装崩し','重装兵を 倒す'],all:['七丁使い','7つの銃 すべてで 10人ずつ 倒す'],drill:['稽古あけ','練習場の 10こを ぜんぶやる'],
 plant:['仕掛け人','爆破で、自分が しかけた爆薬を 爆発させる'],def:['止め人','爆破で 爆薬を 止める'],close:['紙一重','残り3秒を 切ってから 爆薬を 止める'],ace:['総取り','爆破の 1回で 3人 倒す'],last:['殿','爆破で、味方が いなくなってから 勝つ'],tags:['札集め','1試合で 敵の認識票を 5枚 拾う'],deny:['持ち帰り','1試合で 味方の認識票を 3枚 拾う'],ten1:['十人抜き達成','十人抜きの 10人 全員に 勝つ'],ten2:['二十人抜き','十人抜きの 2周目も 全員に 勝つ'],faces:['顔なじみ','名前のある 相手 10人 全員を 1度は 倒す'],flag3:['旗持ち','旗取りで、1試合に 旗を 3つ 持ち帰る'],ffa1:['ひとり勝ち','3人以上の 乱戦で 1位に なる'],lv8:['八段','おまかせで、相手の強さを 8.0まで 上げる'],
 wet:['水際','ドックの 水の中にいる敵を 倒す']};
export class Feat{ // 進み具合を 見はる
 constructor(S,save,toast){this.S=S;this.save=save;this.toast=toast;S.mas=S.mas||{};S.md=S.md||{};S.at=S.at||{};S.col=S.col||{};this.reset()}
 reset(){this.c={head:0,rain:0,mag:0,pist:0,bt:-9,bn:0,tg:0,td:0,rk:0,by:0};this.got=[];this.gain={}}
 give(k){if(this.S.md[k])return;this.S.md[k]=1;this.save();this.got.push(MED[k][0]);this.toast('勲章',MED[k][0],MED[k][1])}
 ev(k,e,G){const me=G.me,c=this.c;if(!me)return;
  if(k==='kill'&&!G.range&&!G.wave&&e.by&&e.by!==e.e&&(e.by===me||e.e===me)){const o=e.by===me?e.e:e.by;if(o.cpu&&o.team!==me.team&&CH[o.name]){const r=(this.S.riv=this.S.riv||{})[o.name]||(this.S.riv[o.name]=[0,0]);r[e.by===me?0:1]++;if(e.by===me&&ENE.concat(FRI).every(n=>this.S.riv[n]&&this.S.riv[n][0]>0))this.give('faces');this.save()}}
  if(k==='over'&&G.flags&&me.cap>=3)this.give('flag3');
  if(k==='kill'){if(e.e===me){c.pist=0;c.mag=0;return}if(e.by!==me||e.e.team===0||G.range)return;this.give('first');if(me.streak>=5)this.give('five');if(me.streak>=10)this.give('ten');if(e.head&&++c.head>=5)this.give('head');if(e.boom==='f'){if(G.t-c.bt<.05)c.bn++;else c.bn=1;c.bt=G.t;if(c.bn>=2)this.give('nade2')}else if(e.boom==='m')this.give('mort');else if(e.boom)this.give('boom');if(e.melee&&e.back)this.give('back');if(G.siege&&++c.rk>=3)this.give('ace');if(G.tide>.1&&G.deep(e.e))this.give('wet');if(G.sqOn){if(++c.rain>=3)this.give('rain')}if(e.e.big)this.give('heavy');if(me.hp<=10&&me.alive)this.give('edge');if(e.e.blind>0)this.give('blind');
   if(!e.boom&&!e.melee){if(e.d>35)this.give('far');if(me.sl>0)this.give('slide');if(me.air)this.give('air');if(++c.mag>=3)this.give('mag');c.pist=e.w==='pi'?c.pist+1:0;if(c.pist>=3&&!G.arms)this.give('pist');const S=this.S,n=S.mas[e.w]||0;S.mas[e.w]=n+1;this.gain[e.w]=(this.gain[e.w]||0)+1;for(const u of unl(n,n+1,e.w)){this.got.push(G.WP[e.w].jp+'の '+u);this.toast('手に入れた',G.WP[e.w].jp+'の '+u,'「銃の手入れ」で 付けられる')}if(['ar','sm','sg','mg','dm','sn','pi'].every(w=>(S.mas[w]||0)>=10))this.give('all');this.save()}}
  else if(k==='round'){c.rk=0;c.by=0}else if(k==='plant'){c.by=e.m===me}else if(k==='blow'){if(c.by)this.give('plant')}else if(k==='defuse'){if(e.m===me){this.give('def');if(G.siege.fuse<=3)this.give('close')}}
  else if(k==='rend'){if(e.t===0&&me.alive&&!G.ffa&&G.o.n>1&&!G.men.some(m=>m!==me&&m.team===0&&m.alive))this.give('last')}else if(k==='tag'){if(e.m===me){if(e.ok&&++c.tg>=5)this.give('tags');if(!e.ok&&++c.td>=3)this.give('deny')}}
  else if(k==='lamp'){if(G.tod)c.lp=(c.lp||0)+1}else if(k==='reload'){if(e.m===me)c.mag=0}else if(k==='squall'){if(e.on)c.rain=0}else if(k==='clear'){if(e.n>=5&&!G.o.wv)this.give('wave5')}else if(k==='drill'){if(e.all)this.give('drill')}
  else if(k==='over'&&e.win===0){if(G.ffa&&G.men.length>=3)this.give('ffa1');if((c.lp||0)>=5)this.give('lamp');if(me.d===0&&me.k>=3&&!G.wave)this.give('nodie');if(G.o.lv===3&&!G.wave)this.give('reaper');if(G.arms&&me.lad>=10)this.give('arms');if(G.wave){this.give('wave10');if(G.o.n===1)this.give('solo')}}}
}
