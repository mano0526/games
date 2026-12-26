// カードの表。数字は [ふつう, 強化後]。fx は上から順に行う。説明文は fx から自動で作るので 中身と文が ずれない
// r: 0 初期 1 並 2 上 3 切り札 / t: a 攻撃 s 技 p 構え x 状態異常 c 呪い / tg: e 敵1体 all 敵全体 r 敵ランダム n 自分 f 味方1人
export const V=(x,up)=>Array.isArray(x)?x[up?1:0]:x;
export const ST={ // 状態。d:1 わるい t:1 ターンで減る
 str:{n:'力',tx:'攻撃のダメージが その数だけ ふえる。'},
 dex:{n:'堅さ',tx:'カードで得る 防御が その数だけ ふえる。'},
 heat:{n:'熱',tx:'攻撃のダメージが その数だけ ふえる。攻撃カードを使うたびに +1。ターンの終わりに 半分になる。'},
 vuln:{n:'ひび',d:1,t:1,tx:'受ける攻撃が 1.5倍になる。ターンごとに 1へる。'},
 weak:{n:'萎え',d:1,t:1,tx:'与える攻撃が 25%へる。ターンごとに 1へる。'},
 frail:{n:'もろさ',d:1,t:1,tx:'カードで得る防御が 25%へる。ターンごとに 1へる。'},
 poi:{n:'毒',d:1,tx:'自分の番の始めに その数だけ 体力を失い、1へる。防御では 防げない。'},
 thorn:{n:'返し',tx:'攻撃を受けるたびに 相手に その数の ダメージを返す。'},
 thornT:{n:'構え',tx:'次の自分の番まで、攻撃を受けるたびに その数の ダメージを返す。'},
 regen:{n:'再生',tx:'番の終わりに その数だけ 回復し、1へる。'},
 art:{n:'護符',tx:'わるい状態を その回数だけ はじく。'},
 rit:{n:'高ぶり',tx:'番の終わりに 力が その数だけ ふえる。'},
 plate:{n:'鎧',tx:'番の終わりに その数の 防御を得る。体力がへると 1へる。'},
 keep:{n:'据わり',tx:'防御が ターンをまたいでも 消えない。'},
 bind:{n:'鎖',d:1,tx:'次の番に 引く枚数が その数だけ へる。'},
 nodraw:{n:'息切れ',d:1,tx:'このターンは もうカードを引けない。'},
 strT:{n:'その場の力',tx:'このターンだけの力。'},
 strDn:{n:'ひるみ',d:1,tx:'この番だけ 力が下がっている。'},
 twice:{n:'重ね',tx:'次の攻撃カードが もう1回 発動する。'},
 eNext:{n:'余力',tx:'次の番に エネルギーが その数だけ ふえる。'},
 dNext:{n:'算段',tx:'次の番に その数だけ 多く引く。'},
 bNext:{n:'備え',tx:'次の番に その数の 防御を得る。'},
 pHeat:{n:'絶え間なし',tx:'番の始めに 熱を その数だけ 得る。'},
 pKeep:{n:'大纏',tx:'ターンの終わりに 熱が へらない。'},
 pExB:{n:'火の番',tx:'カードが廃棄されるたびに その数の 防御を得る。'},
 pExA:{n:'灰かぶり',tx:'カードが廃棄されるたびに 敵全体に その数の ダメージ。'},
 pSelf:{n:'血のたぎり',tx:'自分の番に 体力を失うたびに 力が その数だけ ふえる。'},
 ghost:{n:'おぼろ',t:1,tx:'受けるダメージが 1になる。ターンごとに 1へる。'},
 intan:{n:'眠り',tx:'眠っている。攻撃を受けると 起きる。'},
 split:{n:'分かれ身',tx:'体力が 半分以下になると 分かれる。'},
 angry:{n:'逆上',tx:'攻撃を受けるたびに 力が その数だけ ふえる。'},
 curl:{n:'丸まり',tx:'はじめて攻撃を受けた時に その数の 防御を得る。'},
 slow:{n:'蝋どめ',tx:'1ターンに使えるカードは この枚数まで。'},
 twiceS:{n:'影写し',tx:'次の技カードが もう1回 発動する。'},
 pVial:{n:'調合台',tx:'番の始めに ランダムな小瓶を その数だけ 手札に加える。'},
 pVialA:{n:'爆ぜる小瓶',tx:'小瓶を使うたびに 敵全体に その数の ダメージ。'},
 pPoi:{n:'瘴気',tx:'番の始めに 敵全体に 毒を その数だけ 付ける。'},
 pPoiB:{n:'毒の衣',tx:'毒を付けるたびに その数の 防御を得る。'},
 pCardA:{n:'千枚刃',tx:'カードを使うたびに ランダムな敵に その数の ダメージ。'},
 pCardB:{n:'残像',tx:'カードを使うたびに その数の 防御を得る。'},
 pRenE:{n:'大連',tx:'「連」のたびに エネルギーが その数だけ ふえる。'},
 pDraw:{n:'早繰り',tx:'番の始めに その数だけ 多く引く。'},
 pEn:{n:'灯の心得',tx:'番の始めに エネルギーが その数だけ ふえる。'},
 pCheapA:{n:'先駆け',tx:'番の最初の攻撃カードの コストが 1へる。'},
 pTh:{n:'茨の構え',tx:'番の始めに 返しを その数だけ 得る。'},
 pGrd:{n:'不動',tx:'攻撃を 防御で完全に受けとめるたびに 力が その数だけ ふえる。'},
 pBlkA:{n:'城壁',tx:'防御を得るたびに ランダムな敵に その数の ダメージ。'},
 pDisB:{n:'捨て身の札',tx:'カードを捨てるたびに その数の 防御を得る。'},
 pRet:{n:'影どめ',tx:'番の終わりに 手札を 捨てない。'},
 pKube:{n:'二つ篝',tx:'1ターンに くべられる回数が その数だけ ふえる。'},
 pHeatB:{n:'火照り',tx:'熱を得るたびに その数の 防御を得る。'},
};
export const KW={ex:['廃棄','使うと この戦闘の間は もどってこない。'],ret:['保留','ターンの終わりに 手札にのこる。'],inn:['初手','戦闘の始めに 必ず手札に来る。'],eth:['霧散','ターンの終わりに 手札にあると 廃棄される。'],kube:['くべる','種火を1つ使い、手札を1枚 篝に投げこむ。そのカードは廃棄され、エネルギー+1。1ターンに1回。'],un:['使用不可','手札から使えない。くべることは できる。'],ren:['連','このターンに 使ったカードの枚数が その数に とどいていると 効く（そのカードも数える）。']};
export const C={};
const add=(ch,list)=>{for(const [id,n,r,t,c,tg,fx,o] of list)C[id]={id,ch,n,r,t,c,tg,fx,...o}};
add('igusa',[
 ['ig_hit','鳶打ち',0,'a',1,'e',[['a',[6,9]]]],
 ['ig_grd','身構え',0,'s',1,'n',[['b',[5,8]]]],
 ['ig_tak','焚きつけ',0,'a',1,'e',[['a',[7,10]],['m','heat',[2,3]]]],
 ['ig_two','二段打ち',1,'a',1,'e',[['a',[4,5],2]]],
 ['ig_nagi','薙ぎ払い',1,'a',1,'all',[['a',[7,10]]]],
 ['ig_fumi','踏みこみ',1,'a',1,'e',[['a',[8,10]],['d',[1,2]]]],
 ['ig_hibana','火花',1,'a',0,'e',[['a',[4,7]]]],
 ['ig_kata','肩当て',1,'s',1,'n',[['b',[7,10]],['m','heat',1]]],
 ['ig_hounetsu','放熱',1,'s',1,'n',[['b',{k:'heat',m:[2,3],b:[5,6]}],['zero','heat']]],
 ['ig_kusabi','くさび',1,'a',2,'e',[['a',[13,17]],['s','vuln',[2,3]]]],
 ['ig_tobi','跳び口返し',1,'a',1,'e',[['b',[5,7]],['a',[5,7]]]],
 ['ig_aori','煽り',1,'s',0,'n',[['m','heat',[3,5]]]],
 ['ig_hasigo','梯子がけ',1,'s',1,'n',[['b',[6,9]],['d',1]]],
 ['ig_kasumi','かすみ手',1,'a',1,'e',[['a',[7,9]],['s','weak',[1,2]]]],
 ['ig_mizu','水かぶり',1,'s',2,'n',[['b',[14,19]]]],
 ['ig_matoi','纏い',2,'p',1,'n',[['m','str',[2,3]]]],
 ['ig_enshou','延焼',2,'a',2,'all',[['a',[9,12]],['if',{k:'heat',n:5},[['a',[9,12]]]]]],
 ['ig_kaji','火事場力',2,'a',1,'e',[['a',[10,13]],['if',{k:'half'},[['a',[10,13]]]]]],
 ['ig_taema','絶え間なし',2,'p',1,'n',[['m','pHeat',[2,3]]]],
 ['ig_mikezuri','身を削る',2,'s',0,'n',[['lose',3],['e',[2,3]]],{ex:1}],
 ['ig_mie','見得切り',2,'s',1,'all',[['s','vuln',[1,2]],['s','weak',[1,2]]],{ex:1}],
 ['ig_renda','乱れ打ち',2,'a',1,'e',[['a',[2,3],4]]],
 ['ig_kumi','組頭の号令',2,'s',1,'n',[['m','twice',1],['d',[1,2]]]],
 ['ig_keshi','消し口',2,'s',1,'n',[['x',1],['b',[9,13]]]],
 ['ig_hinoban','火の番',2,'p',1,'n',[['m','pExB',[3,4]]]],
 ['ig_oomatoi','大纏',3,'p',[3,2],'n',[['m','pKeep',1],['m','heat',3]]],
 ['ig_hakunetsu','白熱',3,'a',2,'e',[['a',{k:'heat',m:[3,4],b:12}],['zero','heat']]],
 ['ig_hibashira','火柱',3,'a',3,'all',[['a',[24,32]]]],
 ['ig_haikagura','灰神楽',3,'a',2,'e',[['xall'],['a',{k:'xn',m:[7,10],b:0}]],{ex:1}],
 ['ig_sougakari','総がかり',3,'a','X','all',[['ax',[7,10]]]],
]);
add('x',[
 ['omoni','重荷',9,'c',-1,'n',[],{un:1,tx:'呪い。手札を ふさぐ。'}],
 ['kizu','傷',9,'x',-1,'n',[],{un:1}],
 ['susu','煤',9,'x',-1,'n',[],{un:1,eth:1}],
 ['yakedo','火傷',9,'x',-1,'n',[],{un:1,end:['hurt',2]}],
 ['rou','蝋',9,'x',1,'n',[],{ex:1}],
]);
export const CH={
 igusa:{n:'イグサ',ro:'火消しの娘',hp:76,deck:['ig_hit','ig_hit','ig_hit','ig_hit','ig_hit','ig_grd','ig_grd','ig_grd','ig_grd','ig_tak'],relic:'hyoshigi',ty:'直接攻撃',tx:'攻撃するほど「熱」が たまり、次の一撃が 重くなる。',st:'heat'},
};
export const val=(x,up,env)=>{x=V(x,up);if(x&&typeof x==='object')return V(x.b||0,up)+V(x.m,up)*(env?env(x.k):0);return x};
export const cost=(d,up)=>V(d.c,up);
export const has=(d,up,k)=>!!V(d[k]||0,up);
// ---- 説明文 ----
const SRC={heat:'熱',blk:'防御',cnt:'このターンに使った枚数',exh:'廃棄した枚数',xn:'廃棄した枚数',hand:'手札の枚数',poi:'相手の毒',disc:'捨て札の枚数',deb:'相手のわるい状態の種類',thorn:'返し',kub:'この戦闘で くべた回数',lost:'この戦闘で失った体力',vial:'この戦闘で使った小瓶の数'};
const s=k=>`<i class="k" data-k="${k}">${ST[k].n}</i>`,w=k=>`<i class="k" data-k="${k}">${KW[k][0]}</i>`;
export const kwd=w,std=s;
const CO={heat:(n)=>`${s('heat')}が${n}以上`,half:()=>'体力が半分以下',ren:n=>`${w('ren')}${n}`,poi:()=>`相手が${s('poi')}`,vuln:()=>`相手に${s('vuln')}`,blk:n=>`防御が${n}以上`,atk:()=>'相手が 攻撃の予定',kill:()=>'これで倒した',noa:()=>'手札に攻撃カードがない',ally:()=>'味方がいる',weak:()=>`相手に${s('weak')}`,first:()=>'このターン最初のカード',deb:n=>`相手の わるい状態が${n}種類以上`};
export function text(id,up,o={}){const d=C[id],num=(x,f)=>{x=V(x,up);if(x&&typeof x==='object'){const m=V(x.m,up),b=V(x.b||0,up);const t=`${SRC[x.k]}×${m}${b?'+'+b:''}`;return o.env?`<b>${f?f(val(x,up,o.env)):val(x,up,o.env)}</b><small>（${t}）</small>`:`<b>${t}</b>`}const v=f?f(x):x;const c=v>x?'hi':v<x?'lo':'';return `<b class="${c}">${v}</b>`};
 const who=d.tg==='all'?'敵全体に ':d.tg==='r'?'ランダムな敵に ':'';
 const one=(f,g)=>{const [k,a,b,c]=f;switch(k){
  case'a':{const x=b?V(b,up):1;return `${who}${num(a,o.atk)}ダメージ${x>1?`を <b>${x}</b>回`:''}`}
  case'ax':return `${who}${num(a,o.atk)}ダメージを <b>X</b>回`;
  case'b':return `防御 ${num(a,o.blk)}`;case'ba':return `味方全員に 防御 ${num(a)}`;case'bf':return `味方1人に 防御 ${num(a)}`;
  case's':return `${d.tg==='all'?'敵全体に ':d.tg==='r'?'ランダムな敵に ':''}${s(a)} ${num(b)}`;case'sa':return `敵全体に ${s(a)} ${num(b)}`;
  case'm':return `${s(a)} ${num(b)}`;case'ma':return `味方全員に ${s(a)} ${num(b)}`;case'mf':return `味方1人に ${s(a)} ${num(b)}`;
  case'd':return `カードを ${num(a)}枚引く`;case'da':return `味方全員が ${num(a)}枚引く`;case'df':return `味方1人が ${num(a)}枚引く`;case'e':return `エネルギー+${num(a)}`;case'ef':return `味方1人に エネルギー+${num(a)}`;
  case'h':return `体力を ${num(a)}回復`;case'ha':return `味方全員の体力を ${num(a)}回復`;case'lose':return `体力を ${num(a)}失う`;
  case'x':return `手札を ${num(a)}枚 ${w('ex')}`;case'xall':return `手札をすべて ${w('ex')}`;case'xr':return `捨て札から ${num(a)}枚 ${w('ex')}`;case'dis':return `手札を ${num(a)}枚捨てる`;case'back':return `捨て札から ${num(a)}枚を 手札へ`;case'top':return `捨て札から ${num(a)}枚を 山札の上へ`;
  case'zero':return `${s(a)}を すべて失う`;case'dbl':return `${b==='t'?'相手の ':''}${s(a)}を ${V(c||2,up)}倍にする`;
  case'add':return `${{h:'手札',p:'山札',c:'捨て札'}[c]}に「${C[a].n}」を ${num(b)}枚加える`;
  case'if':return `${CO[a.k](V(a.n,up))}なら：${b.map(q=>one(q)).join('、')}`;
  case'emb':return `種火+${num(a)}`;case'cp':return `手札の1枚の 写しを 手札に加える`;case'free':return `手札の ${num(a)}枚を このターン コスト0にする`;
  case'boil':return `相手の${s('poi')}を すぐに ${num(a)}回 効かせる`;case'vial':return `ランダムな小瓶を ${num(a)}本 手札へ`;case'pull':return `山札から 攻撃カードを ${num(a)}枚 手札へ`;case'upr':return `手札の ${num(a)==='99'?'すべて':num(a)+'枚'}を この戦闘の間 強化`;
  case'gold':return `金を ${num(a)}得る`;case'cure':return `自分の わるい状態を すべて消す`;case'taunt':return `このターン 敵の攻撃を 味方のぶんも 自分が受ける`;case'tx':return a;default:return k}};
 const L=[];if(V(d.un||0,up))L.push(w('un'));const k1=[];if(has(d,up,'inn'))k1.push(w('inn'));if(has(d,up,'ret'))k1.push(w('ret'));if(has(d,up,'eth'))k1.push(w('eth'));if(k1.length)L.push(k1.join('・'));
 for(const f of d.fx)L.push(one(f)+'。');if(d.end)L.push(`ターンの終わりに 手札にあると ${d.end[1]}ダメージ。`);if(d.tx)L.push(d.tx);if(has(d,up,'ex')&&d.t!=='p')L.push(w('ex')+'。');return L.join('<br>')}
