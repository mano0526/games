// お客さんの 好み：人ごとに「合言葉」のような 頼み方を 1〜3つ 持つ。伝票に 札で 出る。覚えるほど 早く 作れる（決まりだけ。画面も 通信も 知らない）
// m＝具の ふやす数（-1＝抜き）、all＝もとの具 ぜんぶの 数、but＝all の 例外、ex＝足す具の 数。rq＝ことばに 出てくる具（無い品では この頼み方を しない）。say＝頼む時の ことば、thx＝その通りに 出せた時の ことば
export const TMAX={chashu:4,menma:3,negi:3,nori:3,naruto:2,egg:2,moyashi:3,corn:2,kiku:2,beni:2};
export const KO={
 mori:[{n:'のり ごはん風',m:{nori:2},say:'のり 3枚で。麺を 巻いて 食べるんです。',thx:'巻いて 3口。早くて うまい！'},{n:'具は 軽く',m:{menma:-1,naruto:-1,kiku:-1},say:'具は 軽くで。すぐ 出られるように。',thx:'さっと 食べられた。助かります！'}],
 kuga:[{n:'ねぎ だけ',all:-1,but:{negi:0},say:'具は いらん。ねぎだけで いい。',thx:'…ごまかしの ない 一杯だ。'},{n:'なると ぬき',m:{naruto:-1,beni:-1,moyashi:-1},say:'色物は のせないでくれ。',thx:'…これでいい。引き算が できている。'}],
 haruka:[{n:'味玉 2つ',ex:{egg:2},say:'味玉、ふたつ お願いします。自分への ごほうび。',thx:'味玉 ふたつ、しあわせ…。'},{n:'メンマ どっさり',m:{menma:2},say:'メンマ、多めが うれしいです。',thx:'この こりこりが 好きなんです。'}],
 kenta:[{n:'肉 山もり',m:{chashu:3,negi:-1},say:'肉、のるだけ！ ねぎは なしで！',thx:'肉の 山だ！ 最高っす！'},{n:'もやし 山もり',rq:['moyashi'],m:{moyashi:2,chashu:1},say:'もやし、山もりで お願いします！',thx:'これこれ！ 腹 いっぱい！'}],
 gouda:[{n:'ねぎ だく',m:{negi:2},say:'ねぎ、たっぷり たのむわ！',thx:'ねぎが 効いてらあ！'},{n:'ぜんぶ まし',all:1,say:'具は ぜんぶ 多めだ！',thx:'おう、どんぶりから あふれてら！'}],
 mitsuko:[{n:'お肉 ぬき',rq:['naruto'],m:{chashu:-1,naruto:1,nori:1,moyashi:1},say:'お肉は よしておくわ。なるとを ふたつね。',thx:'まあ、やさしい お味。'},{n:'ねぎ 多め',rq:['menma'],m:{negi:1,menma:-1},say:'メンマは 歯に つらくてね。ねぎを 多めに。',thx:'食べやすくて、ありがたいわ。'}],
 rin:[{n:'ぜんぶ のせ',rq:['egg'],all:1,but:{chashu:0,negi:0,moyashi:0},ex:{egg:1,corn:1},say:'ぜんぶ のせで！ 写真、撮りたくて。',thx:'かわいい！ これは 撮るしか ない！'},{n:'白い 一杯',rq:['egg'],m:{beni:-1,naruto:-1,nori:-1,negi:1},ex:{egg:1},say:'今日は 白で まとめたいんです。',thx:'すごい、絵みたい！'}],
 saeki:[{n:'まよって 全部 2つ',all:1,but:{negi:0,moyashi:0},say:'えっと、どれも 選べなくて…全部 ふたつずつ。',thx:'…全部にして よかった。'},{n:'まよって 引き算',rq:['nori','menma','egg'],m:{menma:-1,nori:-1,kiku:-1,naruto:-1},ex:{egg:1},say:'メンマは…なしで。のりも…やっぱり なしで。味玉は…ほしいです。',thx:'…これが 食べたかったんです。'}],
 okouchi:[{n:'社長の 肉まし',m:{chashu:2},say:'わしは 肉を 3枚だ。',thx:'これが 楽しみで 働いとる！'}],
 hamaguchi:[{n:'メンマ まし',rq:['menma','nori'],m:{menma:1,nori:1},say:'メンマと のり、多めで。',thx:'ちょうど 食べたかった 感じ。'}],
 jinnai:[{n:'ねぎ ぬき',m:{negi:-1,moyashi:1,chashu:1},say:'…ねぎ、抜きで。',thx:'…完璧っす。'}],
 misaki:[{n:'きいろい 一杯',rq:['egg','corn'],ex:{egg:1,corn:2},say:'味玉と コーン、多めで！',thx:'まんまる 黄色、かわいい！'}],
 tomoe:[{n:'花束 みたいに',m:{naruto:1,beni:1,nori:-1},ex:{corn:1},say:'お花みたいに、いろどり よく お願いします。',thx:'わあ、花が 咲いたみたい。'}],
 senba:[{n:'メンマ 3人前',rq:['menma'],m:{menma:2,negi:-1},say:'メンマ、3人前 のせておくれ。',thx:'こりゃ 電気が 走る うまさだ！'}],
 tokuda:[{n:'のり 3枚',rq:['nori'],m:{nori:2,naruto:-1},say:'のりを 3枚、きっちり たのむ。',thx:'のりの 角が そろってる。いい仕事だ。'},{n:'きくらげ まし',rq:['kiku'],m:{kiku:1,beni:-1},say:'きくらげ 多め、紅しょうがは なしだ。',thx:'さっぱりと 刈りこんだ 味だ。'}],
 nagi:[{n:'コーン だく',rq:['corn'],m:{moyashi:1},ex:{corn:2},say:'コーン、だくだくで お願い！',thx:'最後の 1粒まで すくったよ！'}],
 isao:[{n:'肉屋の 4枚',m:{chashu:3},say:'チャーシュー 4枚！ 肉は 見る目が あるぜ！',thx:'いい 肉だ。うちのより うめえかもな！'}],
 kiyo:[{n:'歯に やさしく',rq:['naruto'],m:{menma:-1,kiku:-1,nori:-1,naruto:1},say:'かたい物は 抜いて、なるとを ふたつね。',thx:'これなら、ぜんぶ 食べられるわ。'}],
 ryoko:[{n:'野菜 まし',m:{chashu:-1,moyashi:2,negi:1,menma:1},say:'お肉は 抜いて、野菜を 多めに。',thx:'体に いい 一杯です。'}],
 makoto:[{n:'ぴったり 2倍',all:1,say:'具は ぜんぶ 2倍で。割りきれるのが 好きでして。',thx:'計算どおり。答えは「うまい」です。'}]};
// その頼み方を、いまの 品と 店の 具に あてはめる。ふつうと 変わらないなら null
export function fit(k,base,tops){if((k.rq||[]).some(x=>!base.includes(x)&&!tops.includes(x)||(x!=='egg'&&x!=='corn'&&!base.includes(x))))return null;const m={},ex={};let d=0;for(const b of base){let v=k.all||0;if(k.but&&b in k.but)v=k.but[b];if(k.m&&b in k.m)v=k.m[b];v=Math.min(v,(TMAX[b]||3)-1);if(v){m[b]=v;d++}}for(const x in k.ex||{})if(tops.includes(x)&&!base.includes(x)){ex[x]=Math.min(k.ex[x],TMAX[x]||1);d++}return d?{m,ex}:null}
const eq=(a={},b={})=>{const K=Object.keys({...a,...b});return K.every(k=>(a[k]||0)===(b[k]||0))};
// 注文から 札を 当てる（注文には 書かない＝前の記録の「いつもの」にも 札が 出る）
export function tag(who,o,base,tops){for(const k of KO[who]||[]){const f=fit(k,base,tops);if(f&&eq(f.m,o.m)&&eq(f.ex,o.ex))return k}return null}
