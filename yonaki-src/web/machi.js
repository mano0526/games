// 商店街に 灯を もどす：閉まっている となり近所を、店の もうけで 1軒ずつ 開けてもらう。決まりだけ（絵は machiv.js）
// 1軒ごとに 効き目が ちがう。1度 開いたら ずっと 開いている。9つ そろうと、10日ごとに 夕凪まつり
export const FROM=7;
// p＝値段 E＝効き目 by＝店の人の ひとこと say＝客の うわさ
export const ST={
 chou:{n:'提灯の 列',p:45000,E:{f:1.06},d:'通りに 提灯が つく。客が 6% ふえる',by:'「電球を 替えるの、20年ぶりだよ」',say:['提灯、きれいだねえ','通りが 明るくなった']},
 hana:{n:'花の みつ',p:70000,E:{pat:1.1},d:'店先に 花が ならぶ。客が 1割 長く 待ってくれる',by:'「母の 店なんです。もう1度、水を 替えに 来ます」',say:['花の いい におい','花屋、開いたんだね']},
 niku:{n:'まつ田精肉店',p:90000,E:{chc:.4},d:'朝いちばんの 肉が とどく。チャーシューが 6割引き',by:'「あんたの チャーシュー、うちの 肉で 頼むよ」',say:['まつ田の コロッケ、食べた？','肉屋が 開くと ちがうねえ']},
 juku:{n:'そろばん塾',p:110000,E:{lun:1.35},d:'塾の 帰りに 寄る。昼の 客が 3割5分 ふえる',by:'「ご破算で 願いましては。また 子どもの声が します」',say:['塾の 子が 走ってたよ','昼も にぎやかに なったね']},
 denk:{n:'田中電器',p:130000,E:{cool:.6},d:'保温台を 直してくれる。丼が 4割 冷めにくい',by:'「うちの 保温台は、まだ 現役だ」',say:['電器屋の テレビ、なつかしいな','ネオンが ついてた']},
 toko:{n:'理容タカギ',p:160000,E:{gain:1.5},d:'さっぱりした 店主に。評判の 上がり方が 1.5倍',by:'「まず そこの あんた。座りな」',say:['大将、髪 切った？','床屋の くるくる、回ってたよ']},
 futon:{n:'ふとんの やまと',p:180000,E:{wk:.5},d:'手伝いの人が よく 眠れる。日給が 半分に',by:'「よく 寝た人が、よく 働くのよ」',say:['干した ふとんの におい','やまとの ふとん、いいよ']},
 yaku:{n:'入船薬局',p:200000,E:{lose:.55},d:'評判が 4割5分 下がりにくく なる',by:'「胃薬の 出番が ないのが、いちばん」',say:['薬局、遅くまで いるんだ','これで 夜中も 安心だ']},
 luna:{n:'喫茶 ルナ',p:240000,E:{full:1},d:'いっぱいの日は ルナで 待ってくれる。満席で 帰る客が、評判を 下げない',by:'「待ってる間、コーヒーを 1杯 どうぞ」',say:['ルナで 待ってたの','ルナの マスター、元気だった']},
 snack:{n:'スナック みどり',p:280000,E:{side:1.6},d:'夜の 2軒目が できる。ビールや 餃子の 注文が 1.6倍',by:'「うちの 前に、かるく 1杯 やってきな」',say:['このあと みどりに 行くんだ','ママの 歌が 聞こえたよ']}};
export const N=Object.keys(ST).length,list=s=>s.st||[],on=(s,k)=>list(s).includes(k),done=s=>list(s).length>=N;
// 夕凪まつり：そろった次の 朝が 1回目。そのあとは 10日ごと
export const fest=s=>done(s)&&(s.day===s.st0+1||s.day>s.st0&&(s.day-s.st0-1)%10===0);
export const FEST={n:'夕凪まつり',d:'商店街の みんなで 開く 夜。客が 5割 ふえて、財布の ひもも ゆるむ'};
export function env(s,E){const L=list(s);if(!L.length)return E;const o={...E};for(const k of L)for(const q in ST[k]?.E||{})o[q]=(o[q]??1)*ST[k].E[q];if(fest(s)){o.f*=1.5*(hbOn(s)?HB[s.hb.k].f:1);o.price=(o.price||1)*1.15;o.ex=(o.ex||1)*1.5}return o}
export function open(s,k){if(!Object.prototype.hasOwnProperty.call(ST,k)||on(s,k))return 'no';if(s.money<ST[k].p)return 'poor';s.money-=ST[k].p;s.st=[...list(s),k];if(done(s))s.st0=s.day;return 0}
// 客の うわさ：あいた店の 話を ときどき
export const talk=(s,r)=>{const L=list(s);if(!L.length)return '';const q=ST[L[Math.min(L.length-1,Math.floor(Math.sqrt(r)*L.length))]].say;return q[Math.floor(r*97)%q.length]};

// まつりの 花火：まつりまでに 出資する。大きいほど 高く、客も ふえる。よろこんだ客（JOY点以上）が need人に とどいた 時だけ、つぎの 大きさが 開く。
// s.hb＝{d どの日の まつり, k 大きさ, n よろこんだ客, top ここまで 開いた}
export const JOY=70;
export const HB=[
 {n:'五号玉',p:150000,f:1.04,need:14,d:'通りの 空に 八つ'},
 {n:'尺玉',p:250000,f:1.08,need:18,d:'屋根より 高く 大輪が 開く'},
 {n:'二尺玉',p:400000,f:1.12,need:22,d:'開いてから もう1度 色が 変わる'},
 {n:'三尺玉',p:600000,f:1.16,need:26,d:'空いちめん。となり町からも 見える'},
 {n:'夕凪の しだれ',p:900000,f:1.20,need:30,d:'金の 光が 長く 長く 落ちてくる'}];
// とどかなかった 時は、同じ 大きさの つぎの 人数が 3人ずつ へる（町の人が 手伝ってくれる）
export const needOf=(s,k)=>Math.max(6,HB[k].need-(k===(s.hb?.top||0)?3*(s.hb?.ms||0):0));
export const nextFest=(s,from=s.day)=>{if(!done(s))return 0;let d=from;while(!fest({...s,day:d}))d++;return d};
export const hbOn=s=>!!s.hb&&s.hb.d===s.day&&s.hb.k>=0&&fest(s);
export const hbTop=s=>Math.min(HB.length-1,s.hb?.top||0);
// 出資する。from＝きょうの 営業が すんでいれば あしたから 数える
export function fund(s,k,from){if(!done(s)||!Number.isInteger(k)||k<0||k>hbTop(s))return 'no';const d=nextFest(s,from);if(s.hb?.d===d&&s.hb.k>=0)return 'no';if(s.money<HB[k].p)return 'poor';s.money-=HB[k].p;s.hb={d,k,n:0,top:s.hb?.top||0,c:s.hb?.c||0,ms:s.hb?.ms||0,all:s.hb?.all||0};return 0}
export const joy=(s,v)=>{if(hbOn(s)&&v>=JOY)s.hb={...s.hb,n:s.hb.n+1}};
// 店が しまった時に 打ち上げる
export function fire(s){if(!hbOn(s)||s.hb.go)return null;const {k,n}=s.hb,top=s.hb.top||0,ok=n>=needOf(s,k)?1:0,up=ok&&k===top&&k<HB.length-1?1:0;s.hb={...s.hb,go:1,ok,c:(s.hb.c||0)+1,need:needOf(s,k),ms:k!==top?s.hb.ms||0:ok?0:(s.hb.ms||0)+1,top:Math.max(top,ok?Math.min(k+1,HB.length-1):0),all:s.hb.all||ok&&k===HB.length-1?1:0};return {q:k,n,ok,up}}
