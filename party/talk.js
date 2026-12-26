// キャラごとの ことばと、待っている間の ひとこと（十字の 上下左右／A）。
// w 勝ち・l 負け・s スター・h じゃまされた・g いいこと・b いやなこと・u よろこぶ・a おうえん・o びっくり・d しょんぼり・c 優勝・n 4位
var TALK={
 frog:{w:['いっちばーん！','ぴょんと 勝ったぜ！'],l:['つ、つぎは 勝つ！','くぅ〜 おしい！'],s:['スター とったどー！','キラッキラだぁ！'],h:['こらー！ まてー！','おれの なのに！'],g:['らっきー！'],b:['うげげ…'],u:'やったー！',a:'いけいけー！',o:'ええーっ！？',d:'とほほ…',c:'おれが 島いちばんだ！',n:'もう1回！ もう1回だ！'},
 rabbit:{w:['ふふっ 楽勝ね♪','みてた みてた？'],l:['いまの なしー！','ぷんぷん！'],s:['わたしに にあうでしょ？','スター かわいい〜♪'],h:['ひっどーい！','おぼえてなさいよ！'],g:['ツイてる♪'],b:['やだぁ…'],u:'きゃー♪',a:'がんばって♪',o:'うそでしょ！？',d:'しゅん…',c:'とうぜんの 結果よね♪',n:'こんなの 本気じゃないもん'},
 bear:{w:['おお 勝っちまった','はちみつで お祝いだ'],l:['んー まあ いいさ','ちょっと 眠くてな'],s:['こりゃ あったかいなあ','でっかい スターだ'],h:['おいおい そりゃないぞ','むむ… おこるぞ？'],g:['ありがたいねえ'],b:['まいったなあ'],u:'よしよし！',a:'ゆっくり いけよー',o:'なんと！',d:'はらへった…',c:'みんなの おかげだなあ',n:'楽しけりゃ いいのさ'},
 penguin:{w:['計算どおりです','作戦 成功！'],l:['計算が くるいました…','データ不足です'],s:['予定どおり 入手！','すばらしい 輝きです'],h:['それは 規則いはんです！','想定外です！'],g:['よい流れです'],b:['誤差の はんいです…'],u:'かんぺきです！',a:'冷静に いきましょう',o:'な、なんですと！',d:'けいさんミス…',c:'勝率100パーセントでした',n:'つぎの 作戦を ねります'},
 cat:{w:['にゃはは あたしの勝ち','よゆう よゆう〜'],l:['べつに 本気じゃないし','つまんにゃい'],s:['キラキラ だいすき','これ あたしのね'],h:['シャーッ！','ひっかくよ！？'],g:['にゃふふ'],b:['にゃんで〜'],u:'にゃっほー！',a:'がんばれば〜？',o:'にゃにっ！？',d:'ねる…',c:'一番は きもちいいにゃ',n:'きょうは 気分じゃないだけ'},
 sheep:{w:['あら… 勝てましたの','ふわっと 一番ですわ'],l:['まあ ざんねん','おほほ… くやしいですわ'],s:['まあ きれい…','毛に かざりますわ'],h:['ひどいですわ！','もこもこ おこります！'],g:['うれしいですわ'],b:['あらあら…'],u:'すてきですわ！',a:'おうえん していますわ',o:'まあっ！？',d:'めそめそ…',c:'夢みたいですわ',n:'おちゃに しましょう…'},
 fox:{w:['フッ きまったな','俺に ついてきな'],l:['チッ 油断した','借りは 返すぜ'],s:['ねらった獲物は のがさない','いただきだ！'],h:['やってくれるじゃねえか','後悔するぜ？'],g:['わるくない'],b:['やれやれ'],u:'フッ…！',a:'見せてみな',o:'なにっ！？',d:'カッコわる…',c:'ま、こんなもんさ',n:'…きょうは 風が わるい'},
 mouse:{w:['か、勝っちゃった！？','やったでチュ！'],l:['ふぇぇ…','やっぱり こわいでチュ'],s:['ぼ、ぼくの スター！','おもたいでチュ〜'],h:['いじめないで〜！','ひどいでチュ！'],g:['わわっ いいの？'],b:['ひえぇ…'],u:'わーい！',a:'ふぁいとでチュ！',o:'ひゃあっ！？',d:'うるうる…',c:'ゆ、ゆめじゃないでチュ？',n:'つぎは がんばるでチュ…'},
 panda:{w:['ハッ！ 一本！','これが 修行の 成果！'],l:['まだまだ 修行不足！','むねん…！'],s:['天が 味方した！','星よ わが手に！'],h:['ひきょうな！','いざ 尋常に 勝負！'],g:['よし！'],b:['心頭滅却…'],u:'アチョー！',a:'気合いだ！',o:'なんとっ！？',d:'おのれの 弱さよ…',c:'きわめたり！',n:'滝に うたれてくる'},
 seal:{w:['おいら 海のおとこ！','よーそろー！'],l:['しおが ひいたなあ','座礁しちまった'],s:['お宝 発見！','帆を あげろー！'],h:['海賊め〜！','ほうり出すぞ！'],g:['追い風だ！'],b:['しけてるなあ'],u:'ヨーソロー！',a:'面舵 いっぱーい！',o:'嵐だー！？',d:'ぶくぶく…',c:'七つの海で 一番だ！',n:'港に かえるか…'},
 hedge:{w:['トップ ゴール！','ぶっちぎりだ！'],l:['タイヤが すべった！','ピットイン…'],s:['エンジン 全開！','ポールポジション！'],h:['コースアウト させたな！','トゲが 立つぜ！'],g:['いい加速だ！'],b:['ブレーキ〜！'],u:'フルスロットル！',a:'アクセル ふめ！',o:'クラッシュ！？',d:'ガス欠…',c:'チェッカーフラッグ！',n:'マシンの 整備だ…'},
 dragon:{w:['ガオー！ ぼく つよい！','火 ふいちゃうぞ！'],l:['うわーん！','ぼく ちいさいもん…'],s:['たからもの だー！','ぼくの！ ぼくの！'],h:['かえしてよー！','ママに 言うもん！'],g:['えへへ〜'],b:['うえーん'],u:'ガオガオー！',a:'がんばれガオ！',o:'びっくりガオ！',d:'ぐすん…',c:'ぼく 王さまだー！',n:'もっと 大きくなるもん'},
 otter:{w:['コンコン♪ 勝ったよ〜','ぷかぷか 一番〜'],l:['まあ うかんでようか','ながされたぁ'],s:['貝より かたい！','おなかに のせとこ'],h:['ぼくの 貝が〜','なみだの 海〜'],g:['いい波〜'],b:['しずむ〜'],u:'ぷはー♪',a:'のんびり いこ〜',o:'なみ でかっ！？',d:'ぶくぶく…',c:'ぷかぷか してたら 一番〜',n:'おひるね しよ〜'},
 owl:{w:['ホッホッ 知恵の勝利じゃ','わしに かかれば この通り'],l:['ホ…？ 計算ちがいじゃ','歳には 勝てんのう'],s:['ほほう よい星じゃ','本で 読んだ通りじゃ'],h:['けしからん！','最近の 若い者は…'],g:['ホッホッ'],b:['ホ、ホゥ…'],u:'ホッホー！',a:'よく 考えるのじゃ',o:'ホホゥ！？',d:'しょぼしょぼ…',c:'長生きは するものじゃ',n:'講義は また 明日…'}};
function talkLine(ci,k){const t=TALK[CHARS[ci].id];const v=t&&t[k];return Array.isArray(v)?v[Math.random()*v.length|0]:v||''}
function talkSay(p,k,dur=2){p.say={k,s:talkLine(p.ci,k),t:0,dur};if(!isFF())charVoice(p.ci)}
var EMO={up:['u','win','h'],left:['a','wave','h'],right:['o','shock','o'],down:['d','sad','s']};
// 盤面の間 毎コマ：ようすの 変わり目を 見て しゃべらせる・待っている人の ボタンに こたえる
function talkTick(dt){for(const p of G.players){const o=p.tk||(p.tk={st:p.stars,h:0,s:0});if(p.say){p.say.t+=dt;if(p.say.t>p.say.dur)p.say=null}p.emoT=Math.max(0,(p.emoT||0)-dt);
  const hy=p.happy||0,sd=p.sad||0;if(p.stars>o.st)talkSay(p,'s',2.4);else if(p.stars<o.st)talkSay(p,'h',2.4);else if(sd>o.s+.5){if(G.cur!==p.i)talkSay(p,'h');else if(Math.random()<.7)talkSay(p,'b',1.6)}else if(hy>o.h+.5&&!p.say&&Math.random()<(G.cur===p.i?.45:.3))talkSay(p,hy>1.6?'w':'g',1.6);o.st=p.stars;o.h=hy;o.s=sd;
  if(!p.human||G.orderUI||G.cur===p.i||(DLG&&(DLG.owner===p.i||DLG.owner<0))||G.overlay&&G.overlay.owner===p.i||G.cur<0)continue;
  if(p.emoT<=0){for(const k in EMO)if(Input.pressed(p.dev,k)){const[l,an,fa]=EMO[k];p.emo={an,fa,t:0};p.emoT=.75;talkSay(p,l,1.5)}if(!p.emo&&Input.pressed(p.dev,'a')){p.jumpT=.3;p.emoT=.35;sfx('hop')}}if(p.emo){p.emo.t+=dt;if(p.emo.t>1.4)p.emo=null}}}
function talkBubble(c,x,y,s,col,k=1,up=1){c.font=`800 17px ${FB}`;const w=c.measureText(s).width+30,h=36;x=clamp(x,w/2+8,W-w/2-8);c.save();c.translate(x,y);c.scale(k,k);c.save();c.shadowColor='rgba(12,6,30,.4)';c.shadowBlur=8;c.shadowOffsetY=3;c.beginPath();c.roundRect(-w/2,-h,w,h,15);if(up){c.moveTo(-8,-1);c.lineTo(0,11);c.lineTo(9,-1)}c.fillStyle='#fff';c.fill();c.restore();c.beginPath();c.roundRect(-w/2,-h,w,h,15);c.lineWidth=2.5;c.strokeStyle=col;c.stroke();if(up){c.fillStyle='#fff';c.beginPath();c.moveTo(-7,-2.5);c.lineTo(0,10);c.lineTo(8,-2.5);c.fill();c.beginPath();c.moveTo(-8,-1);c.lineTo(0,11);c.lineTo(9,-1);c.stroke()}txt(c,s,0,-h/2+1,{s:17,col:C.ink});c.restore()}
// 吹き出しどうしが 重ならないように 上へ つむ
function talkDraw(c,S){const B=[];for(const p of G.players){if(!p.say||p.alpha<.1||G.overlay)continue;const q=S.people[p.i],[x,y0]=v3xy(q.x,q.y,q.h+(p.human?132:108));let y=Math.max(128,y0);c.font=`800 17px ${FB}`;const w=c.measureText(p.say.s).width+34;for(let t=0;t<4;t++)for(const b of B)if(Math.abs(b.x-x)<(b.w+w)/2&&Math.abs(b.y-y)<42)y=b.y-44;B.push({x,y,w});const t=p.say.t,k=t<.18?easeBack(t/.18):t>p.say.dur-.15?Math.max(.01,(p.say.dur-t)/.15):1;talkBubble(c,x,y,p.say.s,CHARS[p.ci].dark,k,y0>=128)}}
// COMの番は 人が 待っている時 早く すすむ（大きな 見せ場は そのまま）
function comRate(){if(!canFF()||G.starGet||G.starFly||G.villain||G.overlay)return 1;return G.tempo<1?1.9:1.4}
