// 未知の出来事。go(G,q) が 結果。if で えらべるかを決める
import {C} from './cards.js';import {EV2} from './events2.js';
const pc=(q,p)=>Math.max(1,Math.floor(q.mhp*p/100));
const rare=(G,q)=>{const id=G.pick('c',G.pool(q.ch,3,q));G.addDeck(q,id,0);return C[id].n};
/* 登り始めの 贈り物：左から 小さい・ふつう・大きいが代償つき。くじ r（0〜9999）の 桁で きまる */
const GF=[
 [{n:'路銀',tx:'金を 90 得る。',go(G,q){G.gold(q,90);return'「まずは これで 腹ごしらえを」'}},
  {n:'分け火',tx:'種火を いっぱいにする。',go(G,q){G.ember(q,9);return'籠の火が ごう、と 音をたてた。'}},
  {n:'あたたかい汁',tx:'最大体力 +8。',go(G,q){G.maxhp(q,8);return'腹の底から 力が わいてくる。'}}],
 [{n:'荷を軽く',tx:'デッキのカードを 1枚 消す。',go(G,q){q.ask.push({k:'rm',n:1,must:1});return'「いらぬ物は 火にあずけて 行きなされ」'}},
  {n:'手ほどき',tx:'カードを 2枚 強化する。',go(G,q){q.ask.push({k:'up',n:2,must:1});return'「こう 持つ。そう、それでよい」'}},
  {n:'薬袋',tx:'瓶を 持てるだけ もらう。',go(G,q){while(q.po.length<q.pm)q.po.push(G.potion());return'小瓶が 袋の中で からからと 鳴った。'}}],
 [{n:'血の契り',tx:'秘宝の遺物を 1つ得る。最大体力 -14。',go(G,q){G.maxhp(q,-14);G.addRelic(q,G.relic(q,3)||G.relic(q));return'「命と 引きかえの品じゃ。大事に しなされ」'}},
  {n:'重い餞別',tx:'切り札のカードを 2枚得る。呪い「重荷」を デッキに加える。',go(G,q){const a=rare(G,q),b=rare(G,q);G.addDeck(q,'omoni',0);return`「${a}」と「${b}」を 手に入れた。背中が ずしりと 重い。`}},
  {n:'身一つで行く',tx:'遺物を 2つ得る。金を すべて失い、体力が 半分になる。',go(G,q){G.gold(q,-q.gold);G.hpl(q,Math.ceil(q.hp/2));G.addRelic(q,G.relic(q));G.addRelic(q,G.relic(q));return'「そこまで するか。なら、これを 持って行け」'}}]];
const gf=i=>{const p=(q,S)=>GF[i][Math.floor(S.eq.d[q.i].r/[1,10,100][i])%10%GF[i].length];return{n:(q,S)=>p(q,S).n,tx:(q,S)=>p(q,S).tx,go:(G,q)=>p(q,G.S).go(G,q)}};
export const EV={
 okuri:{n:'篝守',act:[-1],tx:'塔の入口で、篝を守る老人が 火の番をしている。\n「登りなさるか。ひとつだけ、持たせてやろう」',op:[gf(0),gf(1),gf(2)]},
 ido:{n:'声のする井戸',tx:'石の床に ぽっかりと 井戸が あいている。\n底から、あなたの名を呼ぶ声がする。知っている人の声だ。',op:[
  {n:'腕をさしいれる',tx:q=>`体力を ${pc(q,14)}失い、切り札のカードを 1枚得る。`,if:q=>q.hp>pc(q,14),go(G,q){G.hpl(q,pc(q,14));return`何かが 手首をつかみ、かわりに 冷たい札を にぎらせた。\n「${rare(G,q)}」を 手に入れた。`}},
  {n:'石を投げこむ',tx:'金を 35 得る。',go(G,q){G.gold(q,35);return'声は だまった。水音のあと、銭が ばらばらと はね返ってきた。'}},
  {n:'立ち去る',tx:'何も起きない。',go(){return'角を曲がるまで、声は ずっと 名を呼んでいた。'}}]},
 hibachi:{n:'消えない火鉢',tx:'だれもいない小部屋で、火鉢だけが 赤々と燃えている。\n灰の上に 指で書いた字。「いらぬ物を、くべよ」',op:[
  {n:'札をくべる',tx:'デッキのカードを 1枚 消す。',go(G,q){q.ask.push({k:'rm',n:1,must:1});return'札は 青い炎をあげ、灰も のこらなかった。肩が 少し軽い。'}},
  {n:'自分の血をくべる',tx:q=>`体力を ${pc(q,18)}失い、カードを 2枚 消す。`,if:q=>q.hp>pc(q,18),go(G,q){G.hpl(q,pc(q,18));q.ask.push({k:'rm',n:2,must:1});return'火は 満足したように 高く のびあがった。'}},
  {n:'火をもらう',tx:'種火 +3。',go(G,q){G.ember(q,3);return'篝の籠に 火をうつした。あたたかい。'}}]},
 menya:{n:'面売り',tx:'壁ぎわに 面が ずらりと かかっている。売り子の顔は 見えない。\n「おひとつ、いかが。お代は 品物で けっこう」',op:[
  {n:'面をかぶる',tx:'遺物を 1つ得る。呪い「重荷」を デッキに加える。',go(G,q){G.addRelic(q,G.relic(q));G.addDeck(q,'omoni',0);return'面は 肌に すいついて、しばらく はずれなかった。'}},
  {n:'遺物を さしだす',tx:'持っている遺物を 1つ失い、遺物を 2つ得る。',if:q=>q.rl.length>1,go(G,q){const i=G.ri('c',1,q.rl.length-1);q.rl.splice(i,1);G.addRelic(q,G.relic(q));G.addRelic(q,G.relic(q));return'「よい品だ」売り子は 初めて こちらを見た。顔は、なかった。'}},
  {n:'ことわる',tx:'何も起きない。',go(){return'ふりかえると、壁には 面のあとだけが のこっていた。'}}]},
 toishi:{n:'研ぎ師の亡霊',tx:'しゃり、しゃり、と 刃をとぐ音。\n半ば透けた老人が、手をとめずに言う。「かしてみな」',op:[
  {n:'まかせる',tx:'カードを 1枚 強化する。',go(G,q){q.ask.push({k:'up',n:1,must:1});return'仕上がりは 見事だった。老人は もう こちらを見ていない。'}},
  {n:'ぜんぶ まかせる',tx:'カードを 3枚 強化する。最大体力 -6。',go(G,q){G.maxhp(q,-6);q.ask.push({k:'up',n:3,must:1});return'「代わりに 少し、もらったよ」研ぎ石が 赤く ぬれていた。'}}]},
 kago:{n:'つり下げられた籠',tx:'天井から 鉄の籠が さがっている。中で 小さな影が ふるえている。\n鍵は 錆びついて、力ずくで ねじるしかない。',op:[
  {n:'こじあける',tx:q=>`体力を ${pc(q,10)}失う。お礼が もらえるかもしれない。`,if:q=>q.hp>pc(q,10),go(G,q){G.hpl(q,pc(q,10));if(G.rnd('c')<.7){G.addRelic(q,G.relic(q));return'影は 深く頭をさげ、だいじそうに かかえていた物を さしだした。'}G.addDeck(q,'kizu',0);return'影は 指にかみつき、闇のなかへ 逃げていった。'}},
  {n:'食べ物をわける',tx:'金を 40 はらい、体力を 25% 回復する。',if:q=>q.gold>=40,go(G,q){G.gold(q,-40);G.heal(q,q.mhp*.25);return'いっしょに食べた。それだけで、ずいぶん 気が楽になった。'}},
  {n:'見なかったことにする',tx:'何も起きない。',go(){return'籠の きしむ音が、しばらく 耳に のこった。'}}]},
 kagamiya:{n:'もう一人の自分',tx:'曇った大鏡のなかの自分が、こちらより 少し遅れて 動いている。\n目が合うと、にやりと笑って 札をさしだした。',op:[
  {n:'受けとる',tx:'デッキのカードを 1枚 写す（同じカードが ふえる）。',go(G,q){q.ask.push({k:'dup',n:1,must:1});return'鏡の自分は、同じ札を 2枚 持っていた。'}},
  {n:'鏡を割る',tx:'カードを 2枚 別のカードに 変える。',go(G,q){q.ask.push({k:'tf',n:2,must:1});return'かけらの 一つ一つに、ちがう自分が うつっていた。'}}]},
 bakuchi:{n:'骸の賭場',tx:'骸骨たちが 車座になって 丼に賽をふっている。\n「座りな。ここじゃ 命より 銭が重い」',op:[
  {n:'50 賭ける',tx:'半々で 金 130 になるか、失う。',if:q=>q.gold>=50,go(G,q){if(G.rnd('c')<.5){G.gold(q,80);return'「ちっ、持ってけ」骸骨が 歯を鳴らした。'}G.gold(q,-50);return'賽は 三つとも こちらを あざ笑う目を 出した。'}},
  {n:'体力を賭ける',tx:q=>`4割で 秘宝の遺物。はずれると 体力を ${pc(q,25)}失う。`,if:q=>q.hp>pc(q,25),go(G,q){if(G.rnd('c')<.4){G.addRelic(q,G.relic(q,3)||G.relic(q));return'場が しずまりかえる。いちばん奥の骸骨が、だまって 包みを ほうった。'}G.hpl(q,pc(q,25));return'冷たい指が 胸のなかを ひとなでして いった。'}},
  {n:'見物する',tx:'何も起きない。',go(){return'勝った者も 負けた者も、みな 同じ顔で 笑っていた。'}}]},
 mayoi:{n:'迷い子の灯',tx:'小さな提灯が ひとつ、廊下を ふらふらと すすんでいく。\nついていけば、どこかへ 出られそうだ。',op:[
  {n:'ついていく',tx:'並・上のカード 3枚から 1枚を 得る。',go(G,q){const L=G.cards(q,1,'e');G.addDeck(q,L[0].id,1);return`灯は 祠の前で 消えた。供え物のかげに 札が 1枚。\n強化ずみの「${C[L[0].id].n}」を 手に入れた。`}},
  {n:'灯を分けてもらう',tx:'種火 +2、体力を 8 回復する。',go(G,q){G.ember(q,2);G.heal(q,8);return'提灯は うれしそうに ゆれて、一回り 小さくなった。'}}]},
};
EV.mayoi.op[0].tx='強化ずみのカードを 1枚 得る。';

Object.assign(EV,EV2);
