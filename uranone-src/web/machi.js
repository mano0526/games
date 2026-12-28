// ただいま町：章を またいで そだつ 町。第2章から、休む 所の 近くの「ただいまの 戸」で 行ける。
// ゆるした 音が 住みつき、章が 進むと 建物が ふえる（絵の tag＝建つ 章）。店・けいこ場・工房・きっさ・音の館・合奏・頼みごと
import{G,wait}from'./core.js';import*as S from'./snd.js';import{sfx}from'./snd.js';import{R,ROOMS,thing,light,walk}from'./world.js';
import{say,ask,choose,note,COL}from'./ui.js';import{go,scene,fight,fade,shop,rhythmW,modal}from'./flow.js';import{player}from'./ongaku.js';
import{N,n_,h_,z_,give,fx,savePt,look,npc,dark}from'./ch1.js';import{HERO,FOE_D}from'./data.js';import{FOE2}from'./data2.js';import{FOE3}from'./data3.js';import{FOE4}from'./data4.js';import{FOE5}from'./data5.js';
const s=()=>G.s,f=()=>G.s.f,F={...FOE_D,...FOE2,...FOE3,...FOE4,...FOE5};
const heal=()=>{for(const k in s().hp)s().hp[k]=HERO[k].hp};
// ---------- 会話：'だれ.顔:ことば'（e＝その 住人 h＝ヒビキ z＝シズ n＝ナル -＝地の文）。1人に いくつか、話すたびに 進み、さいごの 物を くり返す
async function kaiwa(k,L){for(const q of L){const m=/^(\w|-)(?:\.(\w+))?:([\s\S]+)$/.exec(q),[,w,ex,t]=m;if(w==='-')await N(t);else await say(w==='e'?k:w==='h'?'hibiki2':w==='z'?'shizu':'naru2',ex||(w==='e'?'happy':'n'),t)}}
const TALK={
hazure:[['e:ナル！ 見て 見て、 この町、 {g手拍子が ずれてても} だれも おこらない！','h.laugh:いいじゃん！ わたしも よく はみ出すし！','z.flat:ヒビキさんは 音量の 方が はみ出して います。','h.mad:シズも 三拍子の 時 はみ出してた！','z.shy:…あれは、 船の せいです。'],['e:ボク、 半拍 早いでしょ。 だから {g合図の 係} に なったんだ。','n.soft:ぴったりの 係だね。','h.happy:はやい 人が いないと、 はじまらないもんね！']],
hokori:[['e:お店を はじめたの。 {gほこりの つかない 店} って 名前。','z.n:…あなたが 店番を すると、 つきます。','e:あ。','h.laugh:じゃあ 毎日 わたしが 大声で 吹きとばして あげる！','z.flat:商品も とびます。']],
kyufu:[['e:むにゃ…… ここ、 {gねむって いい} って 書いて ある……','h.soft:いいなあ。 わたしも 寝たい。','z.n:わたしが 拍を 数えます。 {g三つで} 起こします。','h.mad:みじかい！','n.flat:（シズの 三つは、 ほんとうに 三つだ）']],
gabyo:[['e:町の 門番に なった！ 不審者は {gとめる}！','h.smug:ガビョウだけに？','e:……。','z.flat:いま、 空気も とまりました。','h.shy:ごめんって。'],['e:けいこ場は いつでも 開いて おる。 {gてあわせ} は 気が ひきしまるぞ！','z.n:勝っても 負けても、 {gだれも 消えません}。 よい 決まり です。','h.happy:じゃあ 思いっきり 太鼓 たたいて いいんだ！']],
hebi:[['e:ぼく、 町の {gものほし ざお} に なったよ。 くねっと すると、 すぐ かわくんだ。','h.laugh:えっ、 自分から！？','e:たよりに されるの、 {gはじめて} なんだ。','n.soft:…それは、 うれしいね。','z.soft:わたしの 上着も、 おねがい できますか。']],
harigane:[['e:張りつめて ばかりでは 切れる。 この町では、 {gすこし たるむ} ことに した。','z.n:正しい 判断 です。 わたしも ねじを 少し 残して 寝ます。','h.surp:シズ、 ねじ 残せるの！？','z.shy:……{gいびき} に なるので、 言いません でした。'],['e:工房を あずかった。 装備を 持って こい。 {gきたえて} やる。','h.happy:まえに 戦った 人が 武器 なおして くれるの、 あつい！','e:…わしの 弦で ぬうのだ。 切れは せん。']],
ban:[['e:わすれられた 物は、 わすれられた だけ。 {gなくなった わけでは ない}。','n.soft:（…なんだか、 だいじな ことを 言われた 気が する）','h.think:じゃあ わたしの 去年の かさも？','e:三番だなの 奥。 ずっと あります。','h.shock:あるの！？']],
shiori:[['e:この町の {g日記} を つけて います。 きょうの ページは、 三人が 来た、 と。','h.shy:なんて 書いたの？ かっこよく 書いた？','e:「{g声が 先に 来た}」 と。','z.flat:正確です。','h.mad:もーー！']],
goji:[['e:看板 書いたの、 ぼく！ 『ただいま{r待}』 って！','n.flat:……。','z.n:『町』 です。','e:いいの！ {g待ってる} 町だから、 どっちも せいかい！','h.cry:……なにそれ、 いい話じゃん……。']],
shimi:[['e:ぼくの しみ、 よく見ると {gくじらの 形} なんだって。','h.happy:ほんとだ！ しっぽ ある！','z.think:わたしには 昨日の 汗の あとに 見えます。','n.soft:（くじらって 言って あげて）','z.n:……くじら です。 りっぱな。']],
oriru:[['e:ぼく、 {g零点の 答案} で できてるでしょ。 でも ここでは、 いちばん 高く とべるの。','n.soft:（わたしの 三年前の 答案も、 とんでる といいな）','h.happy:わたしの 答案 なんて、 編隊 くめるよ！','z.flat:じまんに なりません。']],
hanko:[['e:住民票に はんこを おす。 『{g在}』。 …いる、 という 意味だ。','h.surp:え、 わたしたちにも くれるの？','e:三人とも、 とっくに おして ある。','z.soft:…八件目。 {gうれしい です}。']],
kamome:[['e:この町の 住所、 できたよ！ 『{gピアノの 中　ただいま町}』！','h.think:それで とどくの？','e:とどけるのが ぼくの 仕事！ …三年 かかるけど！','z.n:つぎは {g三日} で おねがい します。']],
hasamin:[['e:食堂の 出店！ 切れる 物は なんでも 切るよ！ {g縁} いがいは！','h.laugh:うまい！','z.flat:料理の 話 ですか、 しゃれの 話 ですか。','e:両方！']],
douzo:[['e:こちら 町内 放送。 きょうの 天気は、 {gはれ}。 ピアノの 中なので。 どうぞ。','h.happy:こちら ヒビキ！ 聞こえてまーーす！！ どうぞ！！','e:…音量を {g半分} に。 どうぞ。','n.flat:（無線 いらない 距離だ）']],
terasuke:[['e:町の 街灯の 係に なりました。 …み、 見ないで くださいね。 {g照れて} 明るく なるので。','h.smug:じーーーっ。','e:ぴゃっ！！','-:町が、 昼間の ように 明るく なった。','z.n:便利 です。']],
mihari:[['e:点呼！ 町民、 {gきのうより 多い}！ …数え直すのが こんなに 楽しいとは。','z.n:数えるなら、 手伝います。 得意 です。','e:いち、 に…','z.n:さん、 し…','h.soft:（ふたりとも、 すっごい いい 顔 してる）']],
poppo:[['e:ぽっぽー！ 五時は まだだけど、 {gおやつの 時間} は あるよ！','h.happy:いちばん だいじな 時間！','z.n:一日に 四回 ありました。','e:多い 日は 五回！']],
kamiawa:[['e:ぼくら 歯車、 {gかみ合う 相手} が いないと まわれないんだ。','n.soft:（…なんか、 わかる）','h.smug:ナルには わたしが いるでしょ！','z.n:わたしも、 います。 歯車 では ありませんが。','n.shy:……うん。']],
sarasa:[['e:きっさを はじめましたの。 紅茶は {g三分}。 おしゃべりは、 {g時間を はかりません}。','z.soft:よい 店 です。','h.happy:わたし ココア！ 大きいの！','e:砂糖は 三つまで ですわよ。','h.sad:よまれてる……。']],
nejimaki:[['e:町ノ ネジ、 毎朝 マイテ イマス。 {gオハヨウ} ト 言イナガラ。','z.soft:…あなたの ねじは、 だれが？','e:{gミンナ} ガ、 順番ニ。','h.cry:うっ。 わたしも まく！ まかせて！','z.n:やさしく おねがい します。 本当に。']],
chotan:[['e:チョーシン「町の 会議を する！ {g一分で} 終わらせろ！」\nタンシン「お茶 のんでからに しよ〜」','h.laugh:何時間 やってるの？','e:チョーシン「きのうから だ！」','z.flat:議題は。','e:タンシン「{g会議を 早く 終わらせる 方法} だよ〜」']],
jusan:[['e:ここには {gない はずの 時間} も 住んで いいそうです。 ふしぎな 町だ。','z.n:十三時は、 午後 一時 とも 言います。 {gちゃんと あります}。','e:……そうか。 そう 数えれば よかったのか。']],
maigo:[['e:ぴん ぽん ぱん ぽーん。 この町に、 {g迷子は おりません}。 みなさま おうちに います。','h.soft:いい 放送だなあ。']],
pachi:[['e:ぱちぱち！ 町に 来た だけで {g拍手} だよ！','h.shy:えへへ。 …もう一回 入って きて いい？','z.flat:三回目 です。']],
kata:[['e:カタン！ 舞台の うらかた、 町でも うらかた。 {g看板 ぜんぶ} わたしが 立てた！','n.soft:ひとつも かたむいて ないね。','h.smug:ひとつ 字が ちがうけどね。']],
shi:[['e:…………しーっ。','h.soft:（しーっ）','z.n:（しーっ）','-:四人で しずかに した。 遠くの ピアノが、 よく 聞こえた。','h.laugh:……ぷはっ！ {g十秒 もった}！']],
shikibo:[['e:町の 楽団を 指揮して おる。 {g全員 ばらばら} だ。 …すばらしい！','z.n:ばらばら で、 よいのですか。','e:そろえる のは 簡単。 {gばらばらの まま 鳴らす} のが 音楽だ。','n.soft:（…五時の うたも、 そう だったのかな）']],
encore:[['e:「また 来ます」 と 言われたので、 {g待たずに} 引っこして きました。','h.laugh:早い 早い！']],
};
// ---------- 頼みごと：その章の あいだだけ。1 うけた／2 見つけた／3 わたした
export const REQ={
hazure:{ch:2,room:'e2',x:700,y:330,n:'木の カスタネット',c:'#d89a5a',q:['e.sad:あのね。 ボクの {g木の カスタネット}、 「　　」の 谷で 落としちゃった。','h.happy:まかせて！ 音の する 物 さがすの、 とくい！'],d:['e:これこれ！ カチッ。 …{g半拍 早い}！ ボクの 音だ！','z.soft:なおさずに おきましょう。 それで 正しい です。'],g:90},
goji:{ch:2,room:'e4',x:820,y:330,n:'赤えんぴつ',c:'#ff5a5a',q:['e.sad:ぼくの {g赤えんぴつ}、 検閲通りで とられちゃったの。 あれが ないと まるが 書けない！','n.n:さがして みるね。'],d:['e:わあ！ ありがと！ さっそく…… {gはなまる}！ 三人に！','h.laugh:やったー！ 三年ぶりの まる！','z.flat:それは 勉強を。'],g:110},
kamome:{ch:3,room:'s2',x:560,y:330,n:'ぬれた 手紙',c:'#a8d8ff',q:['e.sad:大変！ 電信通路で {g手紙を 一通} 落としちゃった！ 配達員 しっかく！','z.n:まだ 失格では ありません。 拾えば よいのです。'],d:['e:あった！ あて名は…… 『{gただいま町　みなさま}』！','-:中身は 一行。 『そちらは たのしそうですね』。','h.happy:へんじ 書こ！ 『{gおいでよ}』 って！'],g:150},
hasamin:{ch:3,room:'s1',x:980,y:330,n:'銀の おたま',c:'#e0e8ff',q:['e.sad:甲板で カモメに {gおたま} を とられた！ スープが よそえない！','h.shock:一大事じゃん！！'],d:['e:これで よそえる！ お礼に 大もり！','h.laugh:大もり！！','z.flat:目的が 入れかわって いませんか。'],g:140},
sarasa:{ch:4,room:'t2',x:760,y:330,n:'こぼれた 砂',c:'#ffd890',q:['e.sad:わたくし、 回廊で {g砂を ひとつまみ} こぼしましたの。 三分が {g二分 五十秒} に。','z.shock:それは 一大事です。','h.think:そこ、 シズが いちばん おどろくんだ。'],d:['e:ぴったり 三分。 …いいえ、 {gすこし 長く} いたしましょう。 この町では。','n.soft:（三分 十秒の 紅茶、 おいしそう）'],g:180},
nejimaki:{ch:4,room:'t1',x:820,y:340,n:'金の ねじ',c:'#ffcf5a',q:['e.sad:ワタシノ {g金ノ ネジ}、 歯車ノ 階ニ 落チマシタ。 朝ガ 言エマセン。','z.n:すぐ 行きましょう。 {gすぐ}。'],d:['e:カチ。 …オハヨウ！ {gオハヨウ}！','z.soft:おはよう ございます。 …よい 音 です。'],g:180},
mihari:{ch:5,room:'u1',x:640,y:330,n:'遠めがねの レンズ',c:'#c0f0ff',q:['e.sad:ひびきの ホールで {gレンズ} を 落とした。 町の はしが 見えん！','h.happy:まかせて！ 点呼までに もどる！'],d:['e:見える！ …町の はしから はしまで、 {gだれも 欠けて おらん}。','h.soft:よかったね、 おじさん。'],g:220},
};
// ---------- 2人との 話：ベンチ（章ごとに 1つずつ）
const HART={2:{h:['h.think:ねえ ナル。 わたしさ、 ほんとは {gおばけ、 こわい} の。','n.flat:知ってる。','h.shock:知ってたの！？','n.soft:ひざ、 ふるえてたから。','h.shy:……でも、 ナルの うしろなら 平気 なんだよね。 なんでだろ。','n.happy:わたしも、 うしろに 声が すると 平気。','h.happy:じゃあ {gずっと うるさく} してる！'],z:['z.n:質問が あります。 上の 世界の わたしは、 {g小さい} です。','n.n:うん。 てのひらくらい。','z.think:つくえの 上から、 毎日 あなたを 見て いました。 ずっと、 {g動けない} まま。','n.sad:…三年も、 ごめん。','z.soft:あやまる 所では ありません。 {gいま}、 となりを 歩いて います。 それで 計算は 合います。']},
3:{h:['h.sad:わたしの お父さん、 遠い 所で 働いてるの。 船の 仕事。','n.n:うん。','h.flat:帰って くる日、 いっつも {g大声で} 出むかえるんだ。 気づかないと いけないから。','n.soft:だから 声、 大きいんだ。','h.laugh:あはは！ それは {g生まれつき}！'],z:['z.sad:船では、 {g拍を まちがえました}。 三拍子に、 つられて。','n.soft:三拍子の シズ、 おどって いるみたい だったよ。','z.surp:おどって。','z.shy:………。 そう ですか。 では、 {gまちがい では ない} と 記録 しなおします。']},
4:{h:['h.think:時間 とまってた とき さ。 {gずーっと 夕方} だったでしょ。','h.soft:さいしょは 楽しかったの。 帰らなくて いいし。','h.sad:でも だれも {g「また あした」} って 言って くれないの。 あれ、 こわかった。','n.soft:ヒビキ。 また あした。','h.cry:……{gいま 言うの ずるい}！ また あした！！'],z:['z.think:この 塔は、 なつかしい においが します。 油と、 真ちゅう。','n.n:シズの 家みたいな もの？','z.n:いいえ。 わたしの 家は、 {g音楽室の 窓ぎわ} です。','z.soft:…いまは、 {gかばんの 中} も。 すこし ゆれますが。']},
5:{h:['h.soft:ここまで 来ちゃったね。 {gおばけピアノ} さがしに 来た だけ だったのに。','n.happy:見つかった でしょ。','h.laugh:うん。 おばけ じゃなくて {gともだち} が いっぱい 出てきた！','h.shy:…ナル。 さそって くれて… ちがう、 わたしが さそったんだ。 {gついて きて くれて} ありがと。'],z:['z.n:報告 です。 件数を 数えるのを、 {gやめました}。','n.surp:え。 八件目 までは 数えてたのに。','z.soft:うれしい ことが 多くて、 {g間に 合わない} のです。','n.happy:（シズが、 すこし 笑った）']}};
// ---------- 絵：戸・空き地・ベンチ
const r=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
function doorArt(x,y){fx(x,y,(g,cx,cy)=>{const X=x-cx,Y=y-cy;r(g,'rgba(10,4,30,.4)',X-19,Y-3,38,6);r(g,'#140b28',X-17,Y-51,34,51);r(g,'#8a4a2c',X-15,Y-49,30,49);r(g,'#c87840',X-15,Y-49,30,3);r(g,'#ffcf7a',X-11,Y-44,22,42);r(g,'#ffeebf',X-9,Y-42,18,38);r(g,'#d8683c',X-11,Y-44,8,42);r(g,'#f08c50',X-11,Y-44,2,42);r(g,'#ffe27a',X-6,Y-24,2,3);r(g,'#140b28',X-20,Y-64,40,13);r(g,'#fff6dc',X-19,Y-63,38,11);g.fillStyle='#8a3a2c';g.font='9px "DotGothic16"';g.textAlign='center';g.fillText('ただいま',X,Y-54);g.textAlign='left';light(x,y-24,70,'#ffcf8a',.8+Math.sin(G.t*2)*.08)})}
export function tobira(room,x,y){doorArt(x,y);thing(x-16,y-12,32,14,()=>enterMachi(room,x,y+14))}
async function enterMachi(room,x,y){const q=s();if(!f().mc1){f().mc1=1;await N('道の まん中に、 戸が 一つ。 『{gただいま}』 と 書いて ある。');await z_('surp','これは……。 {gゆるした 音} が あつまる 所への 戸です。 話には 聞いて いました。');await h_('happy','あけよ！ あけよ！')}const c=await ask('nar','n','『ただいま』の 戸。 …中から、 にぎやかな 声が する。',['{町} へ 行く','やめておく'].map(t=>t.replace(/[{}]/g,'')));if(c)return;q.mf={room,x,y};await go('machi',70,290,'r',{se:'door'})}
const LOT=[[646,92,3,'だれかの 家'],[766,128,3,'工房'],[926,144,4,'きっさ'],[1100,96,4,'だれかの 家'],[1226,154,5,'音の 館']];
// 住人の 立つ 所
const POS={gabyo:[600,238,'d'],hokori:[262,236,'d'],hazure:[850,350,'l'],kyufu:[420,372,'d'],hebi:[1180,352,'l'],harigane:[886,244,'d'],ban:[1330,372,'l'],shiori:[330,320,'r'],goji:[466,330,'r'],shimi:[1010,372,'l'],oriru:[560,300,'r'],hanko:[180,340,'r'],kamome:[1260,300,'l'],hasamin:[1090,250,'d'],douzo:[1210,244,'d'],terasuke:[1400,320,'l'],mihari:[1450,280,'l'],poppo:[960,300,'l'],kamiawa:[390,290,'r'],sarasa:[1000,240,'d'],nejimaki:[766,240,'d'],chotan:[1120,300,'l'],jusan:[1290,350,'l'],maigo:[1370,244,'d'],pachi:[640,372,'r'],kata:[240,384,'r'],shi:[730,384,'d'],shikibo:[870,300,'l'],encore:[1440,360,'l']};
const lives=k=>s().spk[k]||k==='ban'&&f().bansp||k==='maigo'&&f().mgsp||k==='jusan'&&f().jssp;
export const jin=()=>Object.keys(POS).filter(lives);
// ---------- 休む 所での 合いの手：住人の ことばの あとに ヒビキと シズ（ときどき ナル）が つづける。話すたびに かわる
const AI={market:{kyufu:[['h.happy:ここの 店、 {gなんでも ある} ね！','z.flat:なんでも ありますが、 {g片ほう} です。']],hokori:[['h.think:遠い 時に わたる……。 「せーの」 で いく？','z.n:わたしが 数えます。 「せーの」 は 合図の 長さが 人に よります。','h.mad:むずかしく しないで！'],['h.soft:ホコリィ、 ひとりで さみしく ない？','e:市が あるから。 …あと、 {gきみたちも 来たし}。']],gabyo:[['h.happy:けいれいっ！！','z.n:角度が 三度 高い です。','h.laugh:元気な ぶん！']]},
inn:{shiori:[['h.happy:子守唄なら まかせて！','z.flat:ヒビキさんの 子守唄で、 {g寝た人は いません}。','h.shy:…起きちゃう んだよね。 なんでか。'],['z.think:「つづきは また あした」。 …とじた ままより、 よい 言葉です。','h.soft:しおりって、 {g約束} みたいだね。']],hokori:[['h.happy:けしごむ堂の ココア、 {gあわが ひげに なる}！','z.surp:…ナルさんにも、 なって います。','n.shy:えっ。']],shimi:[['h.shock:三回も！？ だいじょうぶ だった？','e:シミだから。 {gもともと 黒い}！','z.flat:強い です。'],['z.n:あかりの 位置を おぼえます。 ひとつ、 ふたつ…','h.think:わたしは 走る 係！']],oriru:[['h.sad:泣いてから ぬるの……。 それ、 ぬる方も つらいよ。','z.n:では なぜ、 ぬるの でしょう。','n.n:（{g読まれたら こまる} のかな。 だれかが）'],['h.soft:会ったら、 {gわたしたちも 読む} って 言お。','z.soft:賛成 です。']]},
s3:{hasamin:[['h.cry:いい 人だ……！ おかわり！','z.flat:感動と おかわりが {g同時} でした。'],['z.think:お金を とらない 店の {g計算} は、 どう なって いるの でしょう。','h.happy:おいしいって 言われたら {gもうけ} なんだよ。','z.soft:…それは、 黒字 ですね。']],kamome:[['h.think:お父さんにも 手紙 出そうかな。','n.n:なんて 書くの？','h.shy:「{gはやく 帰れ}」。 …うそ。 「げんき？」 って。']],terasuke:[['h.smug:見ないよ〜。 見ない 見ない。','z.n:ヒビキさん、 {g指の すきま} が あいて います。'],['z.n:「チッ チッ」の あと。 …{g二拍 まって 三拍目} です。','h.happy:シズが いると 楽譜 もってる みたい！','z.shy:……ほめ言葉と して 受けとります。']],douzo:[['h.sad:「帰って おいで」が 聞こえない のかあ。 どうぞ。','z.n:聞こえない だけで、 {g言っては いる} のです。 どうぞ。','n.soft:（ふたりとも、 うつってる）'],['h.happy:じゃあ わたしが 大声で かわりに 言う！ どうぞ！！','z.flat:無線が こわれます。 どうぞ。']]},
t3:{poppo:[['h.happy:はとさん、 五時が 来たら なに するの？','e:えーと…… {g忘れちゃった}！ ぽっ！','z.n:では、 見に 来ます。 {g五時に}。']],sarasa:[['h.laugh:三分なら わたしも！ {g布団に 入って 三分}！','z.flat:あなたは {g九秒} です。 数えました。'],['z.think:やさしい 方が、 なぜ 時間を とめた のでしょう。','h.soft:…やさしい からじゃ ない？ {gだれかが 泣くの}、 見たく なくて。','n.sad:……うん。 そうかも。']],nejimaki:[['h.happy:トントン、 って たたけば いいんだね！','z.n:ナルさんの 耳が たより です。 わたしは {g拍}、 あなたは {g音}。','h.mad:わたしは！？','z.soft:{g勇気} です。','h.shy:……それ、 いい！']]},
u3:{poppo:[['h.shy:楽屋って どきどき するね。 {g手、 冷たい}。','z.n:にぎりますか。 わたしの 手は、 もっと 冷たい ですが。','h.laugh:あはは！ ほんとだ、 つめたっ！']],shikibo:[['h.soft:「てわたす」 かあ……。','z.think:最後の 音は、 {g終わりでは なく}、 つぎの人への 合図。','n.n:（……ウタは、 だれに わたしたかったん だろう）'],['h.happy:つぎの 演奏会、 {gわたし 太鼓ね}！','z.n:わたしは 拍を。','n.soft:じゃあ、 わたしは ピアノ。']]}};
function aizuchi(){G.aizu=async(a)=>{const L=AI[R.id]?.[a.k];if(!L||s().party.length<3||G.inB)return;const q=s().az??={},id=R.id+a.k,n=q[id]||0;q[id]=(n+1)%L.length;await kaiwa(a.k,L[n])}}
// 部屋を 足すのは 全部の 章を 読んだ あと（main.js が 1回 よぶ。先に やると まだ 無い 部屋に さわって 止まる）
export function tateru(){aizuchi();
ROOMS.machi={...dark,bgm:'machi',foot:()=>'stone',look:()=>({...dark.look?.(),amb:[.86,.8,.92],bloom:.9,fog:.12,v1:[.12,.05,.18],v2:[.8,.5,.62]}),next:[],in(q){R.lights=[];const C=q.ch,L=jin();S.stem(L.length>=6||C>2?1:0,.2);
  R.hide=o=>o[7]>C;const back=()=>{const m=q.mf||{room:'market',x:560,y:400};go(m.room,m.x,m.y,'d',{se:'door'})};thing(-12,200,20,150,back,{auto:1,re:1});doorArt(30,262);thing(14,250,32,14,back);savePt(150,300);
  for(const[x,w,c,n]of LOT)if(C<c){fx(x+w/2,214,(g,cx,cy)=>{const X=x-cx,Y=212-cy;for(const p of[4,w-6]){r(g,'#140b28',X+p-1,Y-23,5,24);r(g,'#c08a58',X+p,Y-22,3,22)}for(const h of[-18,-10])for(let i=5;i<w-6;i+=2)r(g,i%8<4?'#ffd15a':'#e2394a',X+i,Y+h+Math.sin((i-5)/(w-11)*3.14)*3,2,2);r(g,'#140b28',X+w/2-21,Y-34,42,17);r(g,'#fff6dc',X+w/2-20,Y-33,40,15);g.fillStyle='#3a2230';g.font='10px "DotGothic16"';g.textAlign='center';g.fillText('空き地',X+w/2,Y-22);g.textAlign='left'});look(x,212,w,10,`空き地。 『${n}　つくる よてい』\n…町の 人が ふえると、 建つらしい。`)}
  // ベンチ
  fx(560,356,(g,cx,cy)=>{const X=560-cx,Y=356-cy;r(g,'#140b28',X-27,Y-17,54,18);r(g,'#a86838',X-26,Y-16,52,5);r(g,'#c88450',X-26,Y-9,52,5);for(const p of[-23,20])r(g,'#50488a',X+p,Y-4,3,5)});thing(530,346,60,14,()=>bench());
  // 建物
  thing(196,212,126,12,()=>store(C));look(362,212,84,12,L.length?'だれかの 家。 中から {g笑い声} が する。':'まだ だれも 住んで いない 家。 …かぎは あいて いる。');thing(486,212,134,12,()=>keiko());if(C>=3){look(652,212,80,12,'家。 表札が いっぱい。 『{gはずれ 荘　空き部屋 なし}』');thing(772,212,116,12,()=>kobo())}if(C>=4){thing(932,212,130,12,()=>kissa());look(1106,212,84,12,'家。 郵便受けに 『{gおかえり}』の 札。')}if(C>=5)thing(1232,212,140,12,()=>yakata());
  thing(700,300,100,30,()=>gasso());
  for(const k of L){const[x,y,d]=POS[k];npc(k,x,y,d,()=>resident(k),{nof:1,calm:1})}
  if(!f().mc2){f().mc2=1;scene(async()=>{await wait(.6);await h_('shock','うわーーー！！ {g町} だ！！');const n=L.length;await N(n?`${n<4?'ちいさな':'にぎやかな'} 町。 『{gただいま町}』 と、 手書きの 看板。\n……ゆるした みんなが、 ここで くらして いる。`:'しずかな 町。 『{gただいま町}』 と、 手書きの 看板。\n家は あるのに、 {rだれも いない}。');await z_('soft',n?'あなたが {gゆるした} 音 たちの 町です。\nこれから 出会う 音も、 ゆるせば ここに 来ます。':'たおした 音は、 ここには 来られません。\n…これから ゆるす 音が、 {g最初の 住人} に なります。');await n_('soft','（また 来よう。 …『ただいま』 って 言いに）');note('ゆるした 相手が ふえると、 町が にぎやかに なる',{T:4})})}}};
for(const[k,q]of Object.entries(REQ))motsu(k,q);for(const[k,p]of Object.entries(DOOR))okuDoor(k,p)}
// ---------- 住人
async function resident(k){const q=s(),F_=f(),R_=REQ[k],v=F_['rq_'+k]||0;if(R_&&v<3){if(v===2){await kaiwa(k,R_.d);F_['rq_'+k]=3;q.gold+=R_.g;sfx('coin');note(`お礼に 音符玉を ${R_.g}こ もらった`);return}if(q.ch===R_.ch){if(!v){F_['rq_'+k]=1;await kaiwa(k,R_.q);note(`頼みごと：${R_.n}（${R_.w||ROOMN[R_.room]}）`,{T:4});return}}else if(v===1&&q.ch>R_.ch){F_['rq_'+k]=3;await say(k,'happy',`${R_.n}、 だれかが とどけて くれたの。 さがして くれて、 ありがと！`);return}}
  const L=TALK[k]||[['e:ただいま町へ ようこそ。']],n=q.mt?.[k]||0;await kaiwa(k,L[Math.min(n,L.length-1)]);(q.mt??={})[k]=Math.min(n+1,L.length-1);if(v===1)note(`頼まれ物：${R_.n}（${ROOMN[R_.room]}）`)}
const ROOMN={e2:'「　　」の 谷',e4:'検閲通り',s1:'船の 甲板',s2:'電信通路',t1:'歯車の 階',t2:'ふりこの 回廊',u1:'ひびきの ホール'};
export const reqItem=()=>Object.entries(REQ).filter(([k])=>f()['rq_'+k]===2).map(([k,q])=>({n:q.n,d:'頼まれ物。 {ただいま町}へ とどける。'.replace(/[{}]/g,''),i:`${ROOMN[q.room]}で 見つけた。 待って いる 人が いる。`}));
// 頼まれ物の 絵：名前どおりの 形（X＝まん中、Y＝足もと）
const K0='#140b28',bx=(g,c,X,Y,L)=>{for(const[x,y,w,h]of L)r(g,K0,X+x-1,Y+y-1,w+2,h+2);for(const[x,y,w,h,d]of L)r(g,d||c,X+x,Y+y,w,h)};
const MONO={hazure:(g,X,Y)=>bx(g,'#d89a5a',X,Y,[[-9,-9,8,8],[1,-11,8,8],[-8,-8,3,2,'#ffcf96'],[2,-10,3,2,'#ffcf96'],[-3,-13,6,2,'#e2394a'],[-6,-6,3,3,'#9a5c30'],[4,-8,3,3,'#9a5c30']]),
goji:(g,X,Y)=>bx(g,'#ff4a5a',X,Y,[[-9,-6,14,5],[-9,-5,14,1,'#ffa0a8'],[-11,-6,2,5,'#ffd0d8'],[5,-5,3,3,'#ffd8a0'],[8,-4,2,1,'#ff4a5a']]),
kamome:(g,X,Y)=>bx(g,'#e8f4ff',X,Y,[[-9,-12,18,11],[-8,-11,2,1,'#8aa8d8'],[-6,-10,2,1,'#8aa8d8'],[-4,-9,2,1,'#8aa8d8'],[-2,-8,4,1,'#8aa8d8'],[2,-9,2,1,'#8aa8d8'],[4,-10,2,1,'#8aa8d8'],[6,-11,2,1,'#8aa8d8'],[-1,-7,2,2,'#e2394a'],[4,-3,3,3,'#70c0ff']]),
hasamin:(g,X,Y)=>bx(g,'#c8d4f0',X,Y,[[-9,-8,9,6],[-8,-2,7,1],[-8,-7,7,2,'#6a7aa8'],[0,-10,3,3],[3,-13,3,3],[6,-16,3,3],[-8,-5,2,2,'#ffffff']]),
sarasa:(g,X,Y)=>bx(g,'#ffd890',X,Y,[[-9,-3,18,3],[-6,-6,12,3],[-3,-9,6,3],[-1,-11,2,2],[-3,-8,2,1,'#fff6d0'],[-6,-5,2,1,'#fff6d0'],[4,-2,2,1,'#c89040']]),
nejimaki:(g,X,Y)=>bx(g,'#ffcf5a',X,Y,[[-5,-15,10,4],[-3,-11,6,2],[-2,-9,4,8],[-1,-1,2,1],[-4,-14,3,1,'#fff2b0'],[-1,-15,2,2,'#7a4a10'],[-2,-7,4,1,'#a86a18'],[-2,-4,4,1,'#a86a18']]),
mihari:(g,X,Y)=>bx(g,'#c0f0ff',X,Y,[[-5,-13,10,12],[-7,-11,14,8],[-4,-11,8,8,'#7ac8f0'],[-3,-10,3,3,'#ffffff'],[2,-5,2,1,'#e0fcff']])};
// 頼まれ物を 部屋に 置く
function motsu(k,q){const o=ROOMS[q.room],i0=o.in;o.in=function(a,b){i0.call(this,a,b);if(f()['rq_'+k]!==1)return;const q_=fx(q.x,q.y,(g,cx,cy)=>{const X=q.x-cx,Y=q.y-cy+Math.round(Math.sin(G.t*3));MONO[k](g,X,Y);const t=G.t%1.6;if(t<.5)r(g,'#fff',X+5,Y-12-t*8,2,2);light(q.x,q.y-5,34,q.c,.7)});const th=thing(q.x-14,q.y-14,28,20,async()=>{f()['rq_'+k]=2;th.off=1;R.fx=R.fx.filter(z=>z!==q_);sfx('shine');await N(`{g${q.n}} を 見つけた。\\n『ただいまの 戸』から、 町へ とどけよう。`)})}}
// ---------- 店・けいこ場・工房・きっさ・音の館・合奏・ベンチ
async function store(C){if(lives('hokori'))await say('hokori','happy','いらっしゃい！ {gその章の 品} が そろってるよ。');else await N('無人の 店。 『{gお代は 箱へ}』。');await shop(['','','kesi','kamo','poppo','gakuya'][C]||'kesi')}
const BG={hazure:'battle',shiori:'battle2',kamome:'battle3',poppo:'battle4',pachi:'battle5'};
async function keiko(){const q=s(),L=Object.keys(F).filter(k=>F[k]?.k&&q.spk[F[k].k]&&['ban','jusan','maigo','encore'].indexOf(k)<0);if(!L.length){await N('けいこ場。 『{gてあわせ　ゆるした 相手と}』\n…相手が まだ いない。');return}
  if(lives('gabyo'))await say('gabyo','happy','てあわせ だな！ ここでは {gだれも 消えん}。 思いきり やれ！');const c=await ask('nar','n','大だいこの けいこ場。 どちらに する？',['ひとりと てあわせ','{g三れんせん}（ごほうび）'.replace(/\{g|\}/g,''),'やめておく']);if(c===2)return;let P;if(c===0){let p=0;for(;;){const a=L.slice(p,p+5),o=[...a.map(k=>F[k].n),...(L.length>5?['ほかの 相手']:[]),'やめる'],i=await choose(o,{x:760,y:200});if(i<a.length){P=[[F[a[i]]]];break}if(L.length>5&&i===a.length){p=p+5>=L.length?0:p+5;continue}return}}
  else{const m=[...L].sort(()=>Math.random()-.5);P=[[F[m[0]]],[F[m[1%m.length]]],[F[m[2%m.length]],F[m[3%m.length]]]]}
  const K={kill:q.kill,spare:q.spare,klk:{...q.klk},spk:{...q.spk},atk:q.atk};let ok=1;for(let i=0;i<P.length;i++){if(c)note(`三れんせん　${i+1} / 3`,{T:2});const r_=await fight(P[i],{id:'keiko',bgm:BG[P[i][0].k]||['battle','battle','battle2','battle3','battle4','battle5'][q.ch],noflee:0,ret:1});if(!r_){ok=0;break}}
  Object.assign(q,K);heal();S.play('machi',{sync:0,in:.6});if(!ok){await h_('think','つぎは {gかつ}！ …の まえに、 おやつ。');return}if(c){const g=50+q.ch*25;q.gold+=g;sfx('coin');note(`三れんせん 達成！　音符玉 ${g}こ`,{T:3.5});q.st.ren=(q.st.ren||0)+1;await h_('laugh','三れんしょう！！ {gいえーい}！');await z_('soft',q.st.ren>1?`通算 ${q.st.ren}回目の 達成 です。`:'呼吸が、 そろって きました。')}}
const price=(g,C)=>[60,110,180][g.lv||0]*(1+C*.15)|0;
async function kobo(){const q=s();if(lives('harigane'))await say('harigane','happy','装備を {gきたえる} か。 一つに つき 三回までだ。');else await N('工房。 だれも いないが、 道具は そろって いる。\n装備を {gきたえられ} そうだ。');for(;;){const L=q.party.flatMap(k=>['gear','omo'].filter(c=>q[c]?.[k]).map(c=>[k,c]));if(!L.length){await N('だれも 装備を 付けて いない。');return}const o=L.map(([k,c])=>{const g=q[c][k],v=g.lv||0;return`${g.n}　${v>=3?'これ以上は 無理':`＋${v} → ＋${v+1}　${price(g,q.ch)}玉`}`}),i=await choose([...o,'やめる'],{x:540,y:160});if(i>=L.length)return;const[k,c]=L[i],g=q[c][k];if((g.lv||0)>=3){sfx('no');note('もう じゅうぶん 強い');continue}const p=price(g,q.ch);if(q.gold<p){sfx('no');note('音符玉が 足りない');continue}q.gold-=p;const n={...g,lv:(g.lv||0)+1};q[c]={...q[c],[k]:n};const W=c==='omo'?'omo':k;if(q.own?.[W])q.own[W]=q.own[W].map(a=>a.n===g.n?n:a);for(const z of[0,.22,.44]){sfx('stone',{v:.7});await wait(.22)}sfx('chest');note(`${g.n}が ＋${n.lv}に なった（攻撃 ＋1・守り ＋1）`,{T:3})}}
async function kissa(){if(lives('sarasa'))await say('sarasa','happy','三分 {gすこし}、 お待ち くださいませ。');await fade(1,.5);sfx('sleepz',{v:.4});heal();await wait(.7);await fade(0,.5);await N('あたたかい お茶。 みんなの 体力が もどった。');const T=[['h.happy:おかわり！','z.flat:まだ 一口目 です。'],['z.soft:この カップ、 {gわたしの 高さに} ちょうど よいです。','h.think:シズ専用に しちゃお。 名前 書いとこ。'],['h.soft:こういう 時間がさ、 いちばん 好きかも。','n.soft:……わたしも。']];const q=s();q.st.cha=(q.st.cha||0)+1;await kaiwa('sarasa',T[(q.st.cha-1)%3])}
async function yakata(){await N('音の 館。 大きな ちくおんきが、 {gいままでの 曲} を ぜんぶ おぼえて いる。');S.play(null,{fade:.4});await modal(player((c)=>{c.fillStyle='rgba(8,4,24,.92)';c.fillRect(0,0,1280,720)}));S.play('machi',{sync:0,in:.6})}
async function gasso(){const F_=f(),p=['back','c2n','c3n','c4n','c5n'].filter(k=>F_[k]).length;const c=await ask('nar','n','広場の 小さな ピアノ。 『{gだれでも どうぞ}』',['みんなで 弾く','やめておく']);if(c)return;const D=[];const L=R.act.filter(a=>a.calm);const o=fx(0,0,()=>{for(const[i,a]of L.entries())a.z=Math.abs(Math.sin(S.beat()*Math.PI+i))*5});await walk(R.pl,750,330,2.4);R.pl.dir='u';const K=[3,5,8,7,5,6,4,6,5,3,2],n=p>1?11:6;const r_=await rhythmW(n,K.slice(0,n),{bpm:104,title:'五時の うた　みんなで'});R.fx=R.fx.filter(q=>q!==o);for(const a of L)a.z=0;await wait(.4);if(p<5&&n===11){await wait(.8);await N('……さいごの 所で、 みんなの 手が {rぴたりと} とまった。\nおわりの 音が ない ので、 曲が {gおわれない}。');await h_('think','むずむず する〜！ {gあと 一個} なのに！')}else if(p<5)await h_('happy','ここまで 弾けるように なったんだ！ {gつづき} も 思い出そ！');else await N('さいごの 一音まで、 {gぜんぶ} 鳴った。\n町じゅうの 拍手が、 しばらく やまなかった。');
  heal();const k='gs'+s().ch;if(!F_[k]){F_[k]=1;const g=30+L.length*5;s().gold+=g;sfx('coin');note(`おひねり： 音符玉 ${g}こ（きいて いた ${L.length}人から）`,{T:3.5})}else note(r_>.7?'いい 演奏だった！ 体力が もどった':'体力が もどった')}
async function bench(){const q=s(),C=Math.min(5,q.ch),H=HART[C];const c=await ask('nar','n','広場の ベンチ。 だれと すわろう。',['ヒビキと','シズと','やめておく']);if(c===2)return;const k=c?'z':'h',id='ht'+C+k;await kaiwa(c?'shizu':'hibiki2',H[k]);if(!f()[id]){f()[id]=1;q.tp0=Math.min(60,(q.tp0||0)+3);sfx('shine');note(`${c?'シズ':'ヒビキ'}との きずなが ふかまった（はじめの 余韻 ＋3）`,{T:3.5})}}
// ---------- 戸を 置く（部屋の 中へ 足す）
const DOOR={e1:[320,262],inn:[660,336],s1:[330,262],s3:[560,330],t1:[250,250],t3:[640,318],u1:[300,262],u3:[710,322]};
function okuDoor(k,[x,y]){const o=ROOMS[k],i0=o.in;o.in=function(a,b){i0.call(this,a,b);if(a.party.length>2)tobira(k,x,y)}}
