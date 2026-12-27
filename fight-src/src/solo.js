/* 1人用の のこり：色ちがい・サバイバル・きろく。
   サバイバルの考え：体力は もちこし。勝ち方が よいほど 多く 回復し、1人ごとに「強化」を3つから えらぶ。
   安全に回復するか、体力をけずって 力をとるか＝リスクとリターンを 毎回 自分で決める */
import{CH}from'./sim.js';import{LS}from'./audio.js';
const J=(k,d)=>{try{return JSON.parse(LS.get(k)||d)}catch(e){return JSON.parse(d)}};
/* ───── 色ちがい：元の色あい（N 灰・R 赤・Y 黄・G 緑・B 青、頭に f がつくと 毛）ごとに 染めかえる ───── */
export const COL=[
 [['いつもの色'],['墨',{N:'#2b2d34',R:'#e0a92a'}],['藍',{N:'#2b4f92',R:'#efe6d2'}],['緋',{N:'#a3211c',R:'#17130f'}],['影',{R:'#14151b',N:'#14151b',Y:'#6b0f1a',G:'#14151b',B:'#14151b'}],['金',{N:'#c08a1c',R:'#5a1512'}]],
 [['いつもの色'],['紅',{B:'#7d1d20'}],['白虎',{fR:'#ebe7de',fY:'#f6f3ec',B:'#2d3038'}],['青虎',{fR:'#3f6f94',fY:'#9fb9c8',B:'#c9a23a'}],['影',{fR:'#26242c',fY:'#6d6872',R:'#14151b',N:'#14151b',Y:'#6b0f1a',G:'#14151b',B:'#14151b'}],['金',{fR:'#d8a52a',fY:'#fff0b8',B:'#5a1512',R:'#5a1512'}]],
 [['いつもの色'],['白',{R:'#e9e4d8',N:'#26345c',Y:'#b52f2c'}],['紺',{R:'#25427f',N:'#d8d2c4',Y:'#e8e2d2'}],['黒',{R:'#1b1b20',N:'#6d1f4d',Y:'#c9a23a'}],['影',{R:'#14151b',N:'#14151b',Y:'#6b0f1a',G:'#14151b',B:'#14151b'}],['金',{R:'#c08a1c',N:'#5a1512',Y:'#f3e3b0'}]],
 [['いつもの色'],['紺',{G:'#24365f',Y:'#24365f',N:'#24365f'}],['白熊',{fR:'#e4e0d6',fY:'#f3f0e8',fN:'#8f8c86',G:'#7d1d20',Y:'#7d1d20',N:'#7d1d20'}],['黒熊',{fR:'#2a2724',fY:'#d9cfb8',G:'#5b5148',Y:'#5b5148',N:'#5b5148'}],['影',{fR:'#1d1b22',fY:'#4c4752',fN:'#1d1b22',R:'#14151b',N:'#14151b',Y:'#6b0f1a',G:'#14151b',B:'#14151b'}],['金',{fR:'#c9962a',fY:'#fbe9b0',fN:'#7a5512',G:'#5a1512',Y:'#5a1512',N:'#5a1512'}]],
 [['いつもの色'],['藍',{R:'#22407a',N:'#22407a'}],['白ワニ',{sG:'#d9d6c8',sY:'#efe9d8',sN:'#8d8a80',R:'#26345c',N:'#26345c'}],['赤ワニ',{sG:'#7a2418',sY:'#d8a860',sN:'#2c1210',R:'#1d1d22',N:'#1d1d22'}],['影',{sG:'#1d1b22',sY:'#4c4752',sN:'#14131a',R:'#14151b',N:'#14151b',Y:'#6b0f1a',G:'#14151b',B:'#14151b'}],['金',{sG:'#c08a1c',sY:'#ffeeb0',sN:'#5a3c08',R:'#5a1512',N:'#5a1512'}]],
 [['いつもの色'],['松葉',{Y:'#4a5a34',N:'#4a5a34',B:'#1c1f18'}],['藤',{Y:'#7d6a9a',N:'#7d6a9a',B:'#262033'}],['柿',{Y:'#a8532a',N:'#a8532a',B:'#241a14'}],['影',{R:'#14151b',N:'#14151b',Y:'#6b0f1a',G:'#14151b',B:'#14151b'}],['金',{Y:'#c08a1c',N:'#c08a1c',B:'#5a1512'}]],
 [['いつもの色'],['赤狐',{fN:'#b5501c',R:'#24365f',B:'#e9e2d0'}],['黒狐',{fN:'#2a2830',R:'#d8d2c4',B:'#7d1d20'}],['銀狐',{fN:'#7f8fa3',R:'#1d1d22',B:'#2c4a5e'}],['影',{fN:'#26242c',R:'#14151b',N:'#14151b',Y:'#6b0f1a',G:'#14151b',B:'#14151b'}],['金',{fN:'#d8a52a',R:'#5a1512',B:'#5a1512'}]]];
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
export function recolor(g,c,v){const P=COL[c][v]?.[1];if(!P)return g;const n=g.clone(),A=g.attributes.color,K=g.attributes.mt.array,a=new Float32Array(A.array),m=A.count,b=new Array(m),sum={};
  for(let i=0;i<m;i++){const k=K[i*3+2];if(k!==1&&k!==2&&k!==7)continue;const r=a[i*3],q=a[i*3+1],l=a[i*3+2],mx=Math.max(r,q,l),mn=Math.min(r,q,l),d=mx-mn;let h=0;if(d)h=mx===r?((q-l)/d*60+360)%360:mx===q?(l-r)/d*60+120:(r-q)/d*60+240;
    const t=(k===2?'f':k===7?'s':'')+(d/(mx+1e-6)<.45||mx<.01?'N':h<18||h>330?'R':h<70?'Y':h<170?'G':'B');if(!P[t])continue;b[i]=t;const s=sum[t]||(sum[t]=[0,0]);s[0]+=r*.3+q*.6+l*.1;s[1]++}
  const T={};for(const t in sum)T[t]=[lin(P[t]),sum[t][0]/sum[t][1]];
  for(let i=0;i<m;i++){const t=T[b[i]];if(!t)continue;const y=Math.min(2.2,(a[i*3]*.3+a[i*3+1]*.6+a[i*3+2]*.1)/t[1]);for(let z=0;z<3;z++)a[i*3+z]=Math.min(1,t[0][z]*(.35+.65*y))}
  n.setAttribute('color',new A.constructor(a,3));return n}
/* 2番目は さいしょから。3番目＝アーケードを そのキャラでクリア。4番目＝サバイバルで そのキャラで5人ぬき。5番目＝つづけずに クリアすると 出る「影」に勝つ */
export const HOWC=['','','アーケードを 最後まで クリア','サバイバルで 5人ぬき','アーケードで「影」をたおす','番付戦で 横綱に なる'],NC=6;
export const rec=()=>J('fg_rec','{}'),of=c=>({w:0,l:0,arc:0,sv:0,...rec()[c]});
export const add=(c,f)=>{const r=rec(),o={w:0,l:0,arc:0,sv:0,...r[c]};f(o);r[c]=o;LS.set('fg_rec',JSON.stringify(r))};
export const open=(c,v)=>v<2||v===2&&!!of(c).arc||v===3&&of(c).sv>=5||v===4&&!!of(c).kg||v===5&&J('fg_ban','{}')?.hr===9;
export const nextCol=(c,v)=>{do v=(v+1)%NC;while(!open(c,v));return v};
/* ───── サバイバル ───── */
export const BOON={
 heal:['回復','体力を 40% 回復',s=>{s.hp=Math.min(100,s.hp+40)}],
 sup:['気合い','超必殺ゲージを 2本 もらう',s=>{s.sg=Math.min(30000,s.sg+20000)}],
 atk:['力','あたえるダメージ ＋12%（ずっと）',s=>{s.atk+=12}],
 def:['がんじょう','うけるダメージ −10%（ずっと）',s=>{s.df=Math.max(40,s.df-10)}],
 risk:['背水','あたえるダメージ ＋35%（ずっと）。かわりに 体力が 半分になる',s=>{s.atk+=35;s.hp=Math.max(5,Math.ceil(s.hp/2))},1],
 hunt:['賞金首','次の相手が 強くなる。勝てば 体力を 60% 回復',s=>{s.hunt=1},1],
 dr:['追いはぎ','勝つたびの 回復が ＋8%（ずっと）',s=>{s.leech+=8}]};
/* わざの力：数字ではなく 戦い方が 変わる。1つずつしか 持てない。組み合わせて 自分の 型を 作る（背水＋逆境、見切り＋鉄の肌 など）。4人目からは 相手も 持って くる＝先に 見えるので それに 合わせて えらべる。しくみは sim.js の boon */
export const ART={
 fire:['炎','燃える技','必殺技が 当たると、相手の 体力が 4秒 へり続ける'],
 rage:['逆','逆境','体力が 30%より 少ない間、ダメージ 1.5倍'],
 first:['先','先手','試合で 最初の 1発が 2.5倍'],
 combo:['乱','乱打','連続技の 3発目から ダメージ 1.4倍'],
 skin:['鉄','鉄の肌','6秒 なぐられないと、次に うける1発が 3割に へる'],
 just:['見','見切り','ジャストパリィで 体力 6%と ゲージが もどる'],
 crush:['崩','くずし屋','ガードした 相手の 気力を 2倍 けずる'],
 deep:['底','底なし','気力の へりが 半分'],
 leech:['吸','吸血','あたえた ダメージの 7分の1 回復']};
export const card=k=>ART[k]?{n:ART[k][1],t:ART[k][2],g:ART[k][0]}:{n:BOON[k][0],t:BOON[k][1],rk:BOON[k][3]};
export const take=(s,k)=>{if(ART[k])s.art.push(k);else BOON[k][2](s)};
export const newRun=c=>({c,n:0,hp:100,sg:0,atk:100,df:100,hunt:0,leech:0,t:0,bag:[],log:null,cards:null,foe:-1,art:[],ea:[],nx:null});
export function foe(s){if(s.nx!=null){const q=s.nx;s.nx=null;return q}if(!s.bag.length){s.bag=CH.map((c,i)=>i);for(let i=s.bag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]]}if(s.bag[0]===s.foe)s.bag.push(s.bag.shift())}s.foe=s.bag.shift();return s.foe}
// 相手の強さ：1人目は 体力55%・よわい から。だんだん 体力→考え→力 の順に上がる
export const lvOf=s=>Math.min(3,(s.n<3?0:s.n<8?1:s.n<14?2:3)+(s.hunt?1:0));
export const opt=s=>({bn:[[...s.art],[...s.ea]],hp:[s.hp,Math.min(100,55+s.n*6+(s.hunt?25:0))],sg:[s.sg,Math.min(20000,s.n*1500)],atk:[s.atk,Math.min(140,80+s.n*4+(s.hunt?12:0))],df:[s.df,Math.max(60,100-Math.max(0,s.n-7)*4)]});
export function won(s,G){const p=G.f[0],mx=CH[p.c].hp,sec=Math.floor((99*60-G.time)/60),hp0=s.hp;s.n++;s.sg=G.sg[0];s.hp=Math.max(1,Math.ceil(p.hp*100/mx));const L=[['勝った',10+s.leech]];if(s.hp>=hp0)L.push(['無きず',20]);if(sec<=20)L.push(['20秒以内',10]);if(s.lastSa)L.push(['超必殺技で とどめ',10]);if(s.hunt)L.push(['賞金首',60]);s.hunt=0;
  const from=s.hp;s.hp=Math.min(100,s.hp+L.reduce((a,b)=>a+b[1],0));s.log={L,from,to:s.hp};const k=Object.keys(BOON),z=Object.keys(ART).filter(q=>!s.art.includes(q)),a=[];if(z.length)a.push(z[Math.random()*z.length|0]);while(a.length<3){const q=k[Math.random()*k.length|0];if(!a.includes(q)&&!(q==='heal'&&s.hp>=100))a.push(q)}s.cards=a;s.nx=foe(s);const E=Object.keys(ART).filter(q=>q!=='combo'&&q!=='just');s.ea=[];for(let i=0;i<(s.n<3?0:s.n<12?1:2);i++)s.ea.push(...E.splice(Math.random()*E.length|0,1))}
/* 勝ちぜりふ：[勝った人][相手]。同じ相手なら いつも同じ言葉（関係が 伝わるように） */
export const SAY=[
 ['自分に 勝つのが いちばん むずかしいな。','その牙、正面から 受けとめた。また やろう。','いい けりだ。目が 追いつくまで 時間が かかったよ。','岩を 押しているみたいだった。…腕が まだ しびれてる。','水の切れ目が 見えた。…服は びしょぬれだけどな。','力を ぬけ、か。…おかげで いちばん いい 突きが 出たよ。','後ろだと 思った 時には、もう 体が 向いてた。'],
 ['にげ回る 弾は きかねえ。ふみこんで 来い！','オレの なわばりに、オレは 2人も いらねえ！','速いな。だが つかまえたら こっちの もんだ。','でかい図体だ。たおした時の 音が 気に入ったぜ！','ぬれるのは きらいだ！ だから 1秒で 終わらせた！','じいさん、逃げねえのは 気に入った。長生き しろよ！','消えたり 出たり、めんどくせえ！ においで わかるんだよ！'],
 ['型が きれいすぎるの。次の手が 見えちゃうよ。','つめより 足の方が 長いって、知ってた？','まねっこ？ 本物は もっと 高く 上がるの。','つかまらなければ、こわくないんだな。','下も 上も、ぜんぶ とびこえちゃった。','取られる 前に、もう 後ろに いたの。気づいてた？','火は きれいだけど、足もとが お留守よ。'],
 ['まっすぐな拳は 好きだ。飯でも 食っていけ。','元気な ねこだ。のどが かわいたろう、水を 飲め。','ひらひら よく 飛ぶ。1回 つかめば 終わりだがな。','…山へ 帰ったら、すもうの 続きを しよう。','川の ぬしか。魚の とり方を 教えてくれんか。','わしが 投げられるとは。じいさま、弟子に してくれ。','すりぬける 前に だきとめた。わしの うでは 広いぞ。'],
 ['水の音を よく 聞いていたな。だが 波は 1つでは ない。','ねこは やはり 水が にがてか。','ひらひら とぶ鳥も、しっぽの 間合いからは のがれられぬ。','でかいな。だが 川では わしの 方が 重い。','同じ川に ぬしは 2ひき いらぬ。','水に さからわぬ 男よ。だが 流れの 主は わしだ。','狐の 火か。川の 前では、小さな 明かりよ。'],
 ['いい 拳だ。いい 拳ほど、よく 返る。','ほえる前に 足が 動いておるよ。子ねこの うちに 直しなさい。','速い 足は、取ってしまえば 軽いものだ。','重い 者ほど、自分の 重さで よく とぶ。','水の 流れは 好きでな。しっぽも よく 流れた。','…わしと やると、日が 暮れても 終わらんな。','目で 追うから 化かされる。足音は 1つしか なかったよ。'],
 ['まっすぐ すぎるよ。後ろも たまには 見てごらん。','鼻が きくのに、しっぽの 先しか つかめなかったね。','はやいね。でも 影は もっと はやいんだ。','大きい せなかは、かくれるのに ちょうど いい。','狐火は 水じゃ 消えないよ。ためして みる？','取られたのは 残り香。本物は こっち。','どっちが 本物かって？ 勝った方に 決まってる。']];
