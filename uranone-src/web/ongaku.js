// サウンドトラック：題名から 曲を えらんで 聴く
import{G,I,VW,VH}from'./core.js';import*as S from'./snd.js';import{sfx}from'./snd.js';import{txt,panel,cursor,key,COL,wrap}from'./ui.js';import SONG from'./songs.json';
const L=[['第1章　鳴らない 音楽室'],['title','五時の うた','題名の 曲。 さいごの 一音だけ、 鳴らない。'],['home','カレーの におい','ナルの 家。'],['town','坂の 商店街','灯坂町の 昼。'],['chime','五時の チャイム','夕方 五時に、 町じゅうに 流れる。'],['old','あした こわされる 建物','旧音楽棟。'],['dark','黒鍵の 庭','ピアノの 中の 世界。'],['battle','はずれた 音たち','第1章の 戦い。'],['market','忘れもの市','なくした 物が ならぶ 市場。'],['bond','三人の ベンチ','ひと休みの 時。'],['mid','442.6 ヘルツ','調律師 ハリガネとの 戦い。'],['boss1','閉ざす ふた','クロフタ との 戦い　その一。'],['boss2','あけるな','クロフタ との 戦い　その二。'],['boss3','ノックの 音','クロフタ との 戦い　その三。'],['hidden','閉館 中','かくれた 強敵 忘れもの番。'],['sad','ゆるんだ 弦','しずかな 場面。'],
['第2章　黒く ぬられた 図書館'],['lib','返す 本','灯坂 図書館。'],['ink','余白の 海','本の 中の 世界。'],['battle2','まちがい さがし','第2章の 戦い。'],['inn','しおりの 宿場','本の 町の 灯り。'],['machi','ただいま町','ゆるした みんなの 町。'],['raft','インクの 波','いかだで わたる。'],['stamp','延滞 総合窓口','ハンコ との 戦い。'],['black1','読むな','クロヌリ との 戦い　その一。'],['black2','ぬりつぶす','クロヌリ との 戦い　その二。'],['black3','ひとつだけ 消えない 字','クロヌリ との 戦い　その三。'],['limit','締め切り 五分前','かくれた 強敵 シメキリ。'],['sis','お姉ちゃん','たいせつな 場面。'],
['第3章　帰らずの 船'],['minato','灯坂 港','港の 朝。'],['ship','ひばり丸','船の 甲板。'],['battle3','荒れた 海','第3章の 戦い。'],['mess','ふなぞこ食堂','船の 食堂。'],['mihari','見はり番','ミハリ との 戦い。'],['horn1','出航','ムテキ船長 との 戦い　その一。'],['horn2','全速 前進','ムテキ船長 との 戦い　その二。'],['horn3','こっちだよ','ムテキ船長 との 戦い　その三。'],['maigo','迷子の お知らせ','かくれた 強敵。'],
['第4章　五時を とめた 塔'],['tomaru','四時 五十九分','とまった 町。'],['tower','歯車の 階','五拍子の 塔。'],['battle4','くるった ぜんまい','第4章の 戦い。'],['hato','はとの宿','塔の 中の 宿。'],['chotan','長針と 短針','チョーシン＆タンシン との 戦い。'],['bell1','鐘の 番人','トキモリ との 戦い　その一。'],['bell2','くり返す 一分','トキモリ との 戦い　その二。'],['bell3','五時に なる','トキモリ との 戦い　その三。'],['jusan','十三時','かくれた 強敵。'],
['第5章　さいごの 一音'],['oto','ひびきの ホール','電子ピアノの 中の 世界。'],['gakuya','楽屋','本番の まえ。'],['battle5','本番','第5章の 戦い。'],['tact','指揮者','シキボーン との 戦い。'],['last1','さいごの 相手　その一',''],['last2','さいごの 相手　その二',''],['last3','さいごの 相手　その三',''],['encore','アンコール','かくれた 強敵。'],['end','スタッフロール','章の おわり。'],['owari','さいごの 一音','さいごの 章の おわり。']];
const T=L.map((q,i)=>({i,h:q.length===1,n:q[0],t:q[1],d:q[2]})),song=T.filter(q=>!q.h);
export const TRACKS=song;
const mm=s=>`${s/60|0}:${String((s|0)%60).padStart(2,'0')}`;
export const player=bg=>({i:0,cur:0,on:1,rep:0,b:1,tm:0,lv:Array(16).fill(0),
 start(i){this.cur=i;this.on=1;this.tm=0;const q=song[i];S.S.name='';S.play(q.n,{sync:0,fade:.35,in:.15,b:this.b,re:1})},
 tick(){const n=song.length;if(!this.go){this.go=1;const c=song.findIndex(q=>q.n===S.S.name);if(c>=0){this.i=this.cur=c;this.tm=(S.beat()*S.spb())||0}else this.start(0)}
  let i=this.i;if(I.n.d)i=(i+1)%n;if(I.n.u)i=(i+n-1)%n;if(i!==this.i){this.i=i;sfx('move')}
  if(I.n.r||I.n.l){const M=SONG[song[this.cur].n];if(M.stems.length>1){this.b=this.b?0:1;S.stem(this.b,.6);sfx('move')}else{this.rep^=1;sfx('move')}}
  if(I.p.a){if(this.i===this.cur&&this.on){this.on=0;S.play(null,{fade:.3})}else this.start(this.i)}
  if(I.p.m){this.rep^=1;sfx('move');I.p.m=0}
  if(I.p.b){sfx('back');this.close();return}
  if(this.on){this.tm+=G.dt;const M=SONG[song[this.cur].n],end=M.loop?M.len*2:M.len+1;if(this.rep){if(!M.loop&&this.tm>end)this.start(this.cur);else if(M.loop)this.tm%=M.len}else if(this.tm>end){const f=this.i===this.cur;const k=(this.cur+1)%n;if(f)this.i=k;this.start(k)}}
  const bt=S.beat(),fr=((bt%1)+1)%1;for(let k=0;k<16;k++){const v=this.on?(.25+.75*Math.abs(Math.sin(k*1.7+Math.floor(bt*2)*2.3)))*(1-fr*.6)*(this.b||k<8?1:.4):0;this.lv[k]+=(v-this.lv[k])*Math.min(1,G.dt*14)}},
 draw(c){bg(c);c.fillStyle='rgba(8,4,24,.74)';c.fillRect(0,0,VW,VH);panel(c,40,40,640,600);txt(c,'サウンドトラック',72,88,28,COL.gold);txt(c,`${this.i+1} / ${song.length}`,650,88,20,COL.dim,'right');
  const p=song[this.i].i,s0=Math.max(0,Math.min(T.length-12,p-6));for(let k=0;k<12;k++){const q=T[s0+k];if(!q)break;const y=134+k*41;if(q.h){txt(c,q.n,72,y,21,'#c3b6ff');c.fillStyle='#4a3f86';c.fillRect(72,y+8,576,2);continue}const j=song.indexOf(q),on=j===this.i,pl=j===this.cur&&this.on;if(on)cursor(c,84,y-8);txt(c,q.t,110,y,25,on?COL.gold:pl?COL.teal:'#fff');if(pl)for(let b=0;b<3;b++){const h=5+this.lv[b*5]*14;c.fillStyle=COL.teal;c.fillRect(604+b*9,y-h+1,6,h)}else txt(c,mm(SONG[q.n].len),648,y,18,COL.dim,'right')}
  panel(c,710,40,530,600);const q=song[this.cur],M=SONG[q.n];txt(c,this.on?'♪ 流れて いる 曲':'とまって いる',742,92,20,COL.dim);wrap(c,q.t,460,36).forEach((l,i)=>txt(c,l,742,146+i*44,36,'#fff'));txt(c,q.d||'',742,206,21,'#c3b6ff');
  for(let k=0;k<16;k++)for(let r=0;r<10;r++){const on=this.lv[k]*10>r;c.fillStyle=on?(r>7?'#ff7a80':r>5?'#ffd87a':'#7fe6d2'):'#1c1638';c.fillRect(744+k*29,412-r*17,23,12)}
  const u=this.on?(M.loop?this.tm%M.len:Math.min(this.tm,M.len)):0;c.fillStyle='#2a2148';c.fillRect(742,446,464,8);c.fillStyle=COL.gold;c.fillRect(742,446,464*u/M.len,8);txt(c,mm(u),742,484,20,'#fff');txt(c,mm(M.len),1206,484,20,COL.dim,'right');
  txt(c,'メロディ',742,530,22,COL.dim);txt(c,M.stems.length>1?(this.b?'◀ あり ▶':'◀ なし（伴奏だけ） ▶'):'この曲は 切りかえ なし',890,530,22,M.stems.length>1?'#fff':'#6f6790');txt(c,'くり返し',742,570,22,COL.dim);txt(c,this.rep?'この曲を ずっと':'おわったら つぎの 曲へ',890,570,22,'#fff');txt(c,`速さ ${M.bpm}`,742,610,20,COL.dim);
  let x=60;for(const[k,t]of[['a','きく／とめる'],['m','くり返し'],['b','もどる']]){x+=key(c,k,x,676,24)+10;x+=txt(c,t,x,684,22,COL.dim)+34}}});
