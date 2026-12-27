// 持ち物：アイテム／装備／大事なもの。えらぶと 使う・調べる・捨てる（大事なものは 捨てられない）
import{G,I}from'./core.js';import{sfx}from'./snd.js';import{txt,panel,cursor,bar,COL,wrap,note}from'./ui.js';import{ITEM,HERO,wear,gearT}from'./data.js';import{R}from'./world.js';
const INFO={cro:'三日月の 形。 バターの におい。\n袋に 『パンのミナト』の はんこ。',melon:'あみ目は 五線に ちょっと 似ている。\n半分こに しようと すると、 かならず 大小が できる。',ramune:'びんの 中で ビー玉が ころころ 鳴る。\n耳を すますと、 ドレミに 聞こえる。',candy:'のどが すうっと する。 声が よく 出る 気が する。',onigiri:'三角が すこし ゆがんでいる。 中身は うめぼし。\n海苔に 指の あとが ある。',senbei:'しけていて、 音が しない。 図書館で 食べるのに ちょうど よい。',tea:'だれかが いれて、 だれかが 忘れた お茶。\n茶柱が 立っている。 …まだ 待っている みたいに。',
 cocoa:'まっ黒。 でも におうと、 ちゃんと ココア。\n飲んだ あと、 舌が 黒くなる。',gomu:'どこまでも のびる もち。\nこすると 字が 消えるので、 本の そばでは 食べない こと。',ame2:'黒く ぬられた あめ。 なめて いると、 すこしずつ 字が 出てくる。\n『{gおつかれ さま}』',
 soup:'船の いちばん 下で 三年 煮こんだ スープ。\n具が なんなのかは、 聞かない ほうが いい。',kanpan:'缶に 『{g三人で わけること}』 と 書いてある。\nかむと 口の 水分が 三人ぶん なくなる。',soda:'ふたを あけると 「ぼーっ」 と 鳴る。\n近くで あけると、 船と まちがえられる。',
 hatoma:'はとが 三年 ためて いた 豆。\nぽりぽり 食べると、 首が 前に 出る。',castella:'五時に なったら 食べる つもりで、 切らずに 待って いた。\n待ちすぎて、 しっとり している。',zenmai:'うずまきの 形の キャラメル。\nなめると、 元気が きりきり まきなおる。',
 nodo:'楽屋の 人が 配る、 強い のどあめ。\nつつみ紙に 『落ちついて』。',bento:'三段の 重箱。 たまごやきが いちばん 先に なくなる。',hanataba:'リボンに 『{gさいごまで 聞いて くれた 人へ}』。'};
const GI={'赤い糸の リボン':'弦を まく 糸で あんだ リボン。 ハリガネの 手作り。 結び目が やけに 正確。','よれよれの 応援ハチマキ':'『がんばれ {g　　} ＆ ナル』。 ひとつ、 名前が 消えて いる。 字は ヒビキの 字。','上等な ねじ油':'一滴で ねじが なめらかに なる。 シズいわく 「よい 香り」。','白い 名札':'まだ なにも 書かれて いない 名札。 シズの 胸で、 すこし 光る。',
 '金の クリップ':'大事な ページを はさんで おく ための クリップ。','補修テープの たすき':'やぶれた 本を なおす テープ。 はがす時 すごい 音が するので、 ヒビキが 気に 入った。','小さな ルーペ':'小さい 字が よく 見える。 小さい うそも、 よく 見える。','締め切りの 万年筆':'シメキリが 最後まで はなさなかった ペン。 書きかけの 『おわり』の 字が ある。',
 '水夫の 笛':'吹くと カモメが いっせいに 整列する。','つな引きの 軍手':'手のひらに すべり止めの つぶ。 ヒビキの 力を 逃がさない。','小さな 羅針盤':'北では なく、 {g家の 方} を さす 羅針盤。','発表会の リボン':'お姉ちゃんと おそろいの リボン。 もう 片方は、 お姉ちゃんが 持っている。',
 '銀の 時計ぐさり':'時計は ついて いない。 くさり だけが、 だれかを 待って いる。','歯車の うでわ':'まわすと カチカチ 鳴る。 ヒビキは もう 五十回 まわした。','新しい ぜんまい':'シズ用の 新品。 いつもより 十五分 長く 動ける。','とまらない 懐中時計':'四時 五十九分を こえて、 ちゃんと 進んで いる。',
 '発表会の カフス':'そでを とめると、 背すじが のびる。','金の ピック':'太鼓に ピックは いらない。 でも ヒビキは 「かっこいい」 と 言う。','銀の 音叉':'鳴らすと、 いつでも 正しい ラ。 シズは すこし くやしそう。','アンコールの 花':'枯れない 花。 「{gまた 来ます}」 と 言えた 人への 花。'};
const cn=a=>a.filter(k=>G.s.f[k]).length;
export function keys(){const f=G.s.f,s=G.s,o=[];const p=cn(['back','c2n','c3n','c4n','c5n']);if(p)o.push({n:p<5?'思い出した うた':'五時の うた',c:`${p} / 5`,d:'『五時の うた』の 弾き方。 おわりの 音は、 その 先に いる。',i:p<5?`五つの うち ${p}つ、 弾けるように なった。\nはじめから 順に 弾いて いけば、 なくなった {gおわりの 音} が 出て くる。`:'はじめから おわりまで、 ぜんぶ 弾ける。'});
  if(f.back&&!R.def?.dark)o.push({n:'古い メトロノーム',d:'闇の 世界を 出た シズの すがた。',i:'コチ、 コチ。 …「{gかばんの 中は ゆれます}」 と 言って いる 気が する。'});
  if(f.zukan&&!f.c2n)o.push({n:'ほしの 図鑑',d:'図書館の 本。 返す 日は 三年前。',i:'なんども ひらいた ページに、 くせが ついて いる。 『{gふゆの 星}』の ところ。'});
  if(f.hagaki&&!f.c2n)o.push({n:'古い はがき',d:'図書館からの 返却の おねがい。',i:'あて名が まっくろに ぬられて いる。 四文字ぶんの 長さ。'});
  let n=cn(['fork1','fork2','fork3']);if(n&&!f.banwin)o.push({n:'忘れられた 音叉',c:`${n} / 3`,d:'黒鍵の 庭に 落ちて いた 音叉。',i:n<3?'三本 そろうと、 どこかの 戸が ひらくと いう。':'三本 そろった。 『忘れもの市』の 塔の、 小さな 戸へ。'});
  n=cn(['ltA','ltB','ltC']);if(n)o.push({n:'手紙の きれはし',c:`${n} / 3`,d:'やぶれた 手紙。 やさしい 字。',i:[f.ltA&&'『ヒビキちゃんは 声が 大きいから、 きっと だいじょうぶ』',f.ltB&&'『メトロノームさんへ。 おやすみ なさい、 って ナルに 言って あげて』',f.ltC&&'もう 一まいは、 インクで にじんで いる。'].filter(Boolean).join('\n')});
  n=cn(['tkA','tkB','tkC']);if(n)o.push({n:'切符の 半券',c:`${n} / 3`,d:'ひばり丸の 帰りの 切符。',i:n<3?'もう 半分は、 船の どこかに ある。':'三枚 そろった。 船の どこかの {gスピーカー} が 鳴った。'});
  n=cn(['mnA','mnB','mnC']);if(n)o.push({n:'なくした 一分',c:`${n} / 3`,d:'小さな 砂時計の 形の、 一分。',i:n<3?'三つ あつめると、 三分 ぶんの 時間に なる。':'三分 そろった。 塔で {r十三回目} の 鐘が 鳴って いる。'});
  n=cn(['hkA','hkB','hkC']);if(n)o.push({n:'しまわれた はくしゅ',c:`${n} / 3`,d:'たたかれずに しまわれた 拍手。',i:n<3?'耳に あてると、 ぱちぱち 聞こえる。':'三つ そろった。 客席の おくで だれかが 待って いる。'});n=cn(['yose1','yose2','yose3','yose4']);if(n)o.push({n:'みんなの 寄せ書き',c:`${n} / 4`,d:`ゆるした みんなの ひとこと。 はじめの 余韻 ＋${n*4}`,i:[f.yose1&&'ハズレン 『ぼくの 音で 歌うね』',f.yose2&&'シオリン 『つづきの ページで 待って います』',f.yose3&&'ミハリ 『点呼 よし。 全員 いる』',f.yose4&&'サラサ 『こんどは 三分より 長く』'].filter(Boolean).join('\n')});return[...reqItem(),...o]}
import{reqItem}from'./machi.js';
export const own=k=>{const s=G.s;if(s.gear[k]&&!(s.own?.[k]||[]).some(q=>q.n===s.gear[k].n))wear(k,s.gear[k]);return s.own?.[k]||[]};
const CT=['アイテム','装備','大事なもの'];
const list=c=>c===0?G.s.items.map(k=>({k,n:ITEM[k].n,d:ITEM[k].d,i:INFO[k]||'',T:ITEM[k]})):c===1?G.s.party.flatMap(h=>own(h).map(g=>({h,g,n:g.n,d:`${HERO[h].n}用　${gearT(g)}`,i:GI[g.n]||'',on:G.s.gear[h]?.n===g.n}))):keys();
const acts=q=>q.T?['使う','調べる','捨てる']:q.g?[q.on?'はずす':'付ける','調べる','捨てる']:['調べる'];
const mv=(i,n)=>{let j=i;if(I.n.d)j++;if(I.n.u)j--;j=(j+n)%n;if(j!==i)sfx('move');return j};
export function tick(m){const s=G.s,M=m.mo??={c:0,i:0,st:'l',a:0},L=list(M.c);M.i=Math.max(0,Math.min(M.i,L.length-1));const q=L[M.i],a=I.p.a,b=I.p.b;if(I.p.a||I.p.b)I.p.a=I.p.b=0;
  if(M.st==='l'){if(I.n.r||I.n.l){M.c=(M.c+(I.n.r?1:2))%3;M.i=0;sfx('page',{v:.5});return}if(b){sfx('back');m.in=0;return}if(!L.length)return;M.i=mv(M.i,L.length);if(a){M.st='a';M.a=0;sfx('ok')}return}
  if(!q){M.st='l';return}
  if(M.st==='a'){const A=acts(q);M.a=mv(M.a,A.length);if(b){M.st='l';sfx('back')}else if(a){const w=A[M.a];if(w==='調べる'){M.st='i';sfx('page')}else if(w==='捨てる'){M.st='d';M.y=1;sfx('ok')}else if(q.g){if(q.on){const g={...s.gear};delete g[q.h];s.gear=g;sfx('back');note(`${q.n}を はずした`)}else{wear(q.h,q.g);sfx('chest');note(`${HERO[q.h].n}は ${q.n}を 身につけた`)}M.st='l'}
      else if(!q.T.hp){sfx('no');note('余韻を ふやす 物は、 戦いの 中で 使う')}else if(q.T.t==='all'){use(M,s.party,q)}else{M.st='w';M.w=Math.max(0,s.party.indexOf(s.party.slice().sort((x,y)=>s.hp[x]/HERO[x].hp-s.hp[y]/HERO[y].hp)[0]));sfx('ok')}}return}
  if(M.st==='i'){if(a||b){M.st='a';sfx('back')}return}
  if(M.st==='d'){if(I.n.l||I.n.r||I.n.u||I.n.d){M.y=1-M.y;sfx('move')}if(b||a&&M.y){M.st='a';sfx('back')}else if(a){if(q.T)s.items.splice(M.i,1);else{s.own[q.h]=s.own[q.h].filter(g=>g.n!==q.n);if(q.on){const g={...s.gear};delete g[q.h];s.gear=g}}sfx('miss');note(`${q.n}を 捨てた`);M.st='l'}return}
  if(M.st==='w'){const n=s.party.length;if(I.n.r||I.n.d){M.w=(M.w+1)%n;sfx('move')}if(I.n.l||I.n.u){M.w=(M.w+n-1)%n;sfx('move')}if(b){M.st='a';sfx('back')}else if(a)use(M,[s.party[M.w]],q)}}
function use(M,P,q){const s=G.s;if(P.every(k=>s.hp[k]>=HERO[k].hp)){sfx('no');note('体力は もう いっぱい');return}s.items.splice(M.i,1);for(const k of P)s.hp[k]=Math.min(HERO[k].hp,s.hp[k]+q.T.hp);sfx('heal');note(`${P.length>1?'みんな':HERO[P[0]].n}の 体力が もどった`);M.st='l'}
export function draw(c,m){const s=G.s,M=m.mo??={c:0,i:0,st:'l',a:0},L=list(M.c),q=m.in?L[Math.min(M.i,L.length-1)]:null;
  CT.forEach((t,i)=>{const x=386+[0,170,290][i],on=M.c===i;if(on)panel(c,x-16,78,[140,98,170][i],44,{in:0,e:COL.gold,c0:'#2b2250'});txt(c,t,x,109,24,on?COL.gold:COL.dim)});txt(c,'◀ ▶ で かえる',1206,108,17,COL.dim,'right');
  if(!L.length)txt(c,['なにも 持っていない。','装備は まだ ない。 お店・宝箱・強い敵の ごほうびで 手に入る。','大事なものは まだ ない。'][M.c],390,176,22,COL.dim);
  const V=6,f=Math.max(0,Math.min(L.length-V,M.i-3));L.slice(f,f+V).forEach((r,j)=>{const i=f+j,y=170+j*42,on=q&&i===M.i;if(on)cursor(c,386,y-8);txt(c,r.n,414,y,24,on?COL.gold:'#fff');if(r.on)txt(c,'装備中',790,y,17,COL.teal,'right');if(r.c)txt(c,r.c,790,y,20,'#c3b6ff','right');if(r.g&&!r.on)txt(c,HERO[r.h].n,790,y,18,HERO[r.h].col,'right')});if(f>0)txt(c,'▲',600,142,15,COL.dim);if(f+V<L.length)txt(c,'▼',600,412,15,COL.dim);
  if(M.c===0)txt(c,`${s.items.length} / 12`,1206,146,19,COL.dim,'right');
  if(q){panel(c,364,424,842,190,{in:0,e:'#6f6790',c0:'#1c1638'});if(M.st==='i'){let y=462;for(const p of (q.i||q.d).replace(/\{[rgtvs]|\}/g,'').split('\n'))for(const t of wrap(c,p,790,23)){txt(c,t,388,y,23);y+=34}}
    else{txt(c,q.d,388,462,23,'#c3b6ff');if(M.c===0)s.party.forEach((k,i)=>{const x=388+i*272,on=M.st==='w'&&M.w===i;if(on)cursor(c,x-2,522);txt(c,HERO[k].n,x+24,530,23,on?COL.gold:HERO[k].col);txt(c,`${s.hp[k]} / ${HERO[k].hp}`,x+246,530,19,'#fff','right');bar(c,x+24,544,222,9,s.hp[k]/HERO[k].hp,'#7fe6a8')});if(M.st==='w')txt(c,'だれに 使う？',388,594,21,COL.gold);if(M.c===2)txt(c,'（大事なものは 捨てられない）',388,590,18,COL.dim)}
    if(M.st!=='l'){const A=acts(q);panel(c,850,160,250,A.length*46+30,{e:COL.gold});A.forEach((t,i)=>{const y=202+i*46,on=M.a===i;if(on)cursor(c,872,y-8);txt(c,t,900,y,25,on?COL.gold:t==='使う'&&!q.T.hp?COL.dim:'#fff')});if(M.st==='d'){panel(c,560,250,560,140,{e:COL.red});txt(c,`${q.n}を 捨てる？`,590,298,24);['捨てる','やめる'].forEach((t,i)=>{const x=620+i*190;if(M.y===i)cursor(c,x-28,342);txt(c,t,x,350,24,M.y===i?COL.gold:'#fff')})}}}}
