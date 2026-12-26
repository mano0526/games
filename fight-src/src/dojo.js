/* 入門道場：1つずつ じっさいに やってみて、できたら 合格。説明より先に 手を動かす。
   foe＝相手の入力、demo＝お手本の入力（試験でも使う）、on＝出来事で 1回できたか、tick＝毎コマ見て できたか */
import*as S from'./sim.js';import{demoer,seqOf}from'./training.js';import{LS}from'./audio.js';
const{L,R,U,D,P1,P2,P3,SP,TH,IM,PA,isFree}=S;export const F=1<<20,B=1<<21;
const fx=(v,p)=>{let r=v&~(F|B);if(v&F)r|=p.f>0?R:L;if(v&B)r|=p.f>0?L:R;return r};
/* n コマごとに v を出す相手（遠ければ 近づく） */
const every=(n,v,far=1050,hold=2)=>(G,T)=>{const p=G.f[1],d=Math.abs(p.x-G.f[0].x);if(T.fq>0){T.fq--;return v}if(!isFree(p)){T.ft=0;return 0}if(d>far)return F;if(++T.ft>=n){T.ft=0;T.fq=hold-1;return v}return 0};
const seq=(...a)=>(G,md,T)=>{if(T.dq===undefined){T.dq=[];T.dw=0}if(T.dq.length)return T.dq.shift();if(isFree(G.f[0])&&++T.dw>26){T.dw=0;T.dq=a.flatMap(z=>Array.isArray(z)?Array(z[1]).fill(z[0]):[z])}return 0};
const dm=(mv,how)=>(G,md,T)=>{if(!T.dm||T.dm.done&&isFree(G.f[0])&&isFree(G.f[1])){if(mv[0]==='dm'&&Math.abs(G.f[0].x-G.f[1].x)>1250)return F;T.dm=demoer({mv,how},md)}return T.dm.next(G)};
const hit=(e,f)=>e.k==='hit'&&e.i===1&&f(e);
export const LESSON=[
 {n:'近づく・はなれる',t:'相手の目の前まで 近づいて、そのあと はなれよう',c:()=>'→ で前　← で後ろ　→→ で前ステップ',b:[],need:2,gap:3000,tick:(G,T)=>{const d=Math.abs(G.f[0].x-G.f[1].x);if(T.k===0&&d<1000)return 1;if(T.k===1&&d>2300)return 1},demo:(G,md,T)=>T.k?B:F},
 {n:'3つの強さ',t:'弱は速い、強は痛い。3つとも 当てよう',c:()=>'弱・中・強',b:[P1,P2,P3],need:3,gap:950,on:(e,G,T)=>hit(e,e=>{const g=/^(l|lk|dl|clp)$/.test(e.base)?1:/^(m|mk|dm|cmp|fm|tc)$/.test(e.base)?2:/^(h|hp|dh|chp|fh|bh|td)$/.test(e.base)?4:0;if(!g||T.g&g)return 0;T.g|=g;return 1}),demo:(G,md,T)=>isFree(G.f[0])&&isFree(G.f[1])&&++T.w>14?(T.w=0,[P1,P2,P3][T.k]):0},
 {n:'ガード',t:'後ろを おしっぱなしで 攻撃を ふせげる',c:()=>'← を おしつづける',b:[],need:3,gap:950,foe:every(46,P2),on:e=>e.k==='block'&&e.i===0,demo:()=>B},
 {n:'しゃがみガード',t:'足ばらいは 立ったままでは ふせげない',c:()=>'↙ を おしつづける',b:[],need:3,gap:950,foe:every(56,D|P3),on:e=>e.k==='block'&&e.i===0,demo:()=>B|D},
 {n:'とびこみ',t:'前にとんで、落ちぎわに 強を当てよう',c:()=>'↗ で前ジャンプ　落ちながら 強',b:[P3],need:2,gap:2150,on:e=>hit(e,e=>/^j/.test(e.base)),demo:(G,md,T)=>{const p=G.f[0],d=Math.abs(p.x-G.f[1].x);if(p.st==='jump')return p.vy<-60&&!T.j?(T.j=1,P3):0;if(!isFree(p))return p.st==='pre'?U|F:0;T.j=0;return d<2050?B:d>2350?F:isFree(G.f[1])?U|F:0}},
 {n:'投げ',t:'ガードをかためた相手は 投げで くずす',c:()=>'近づいて 投げ',b:[TH],need:2,gap:1900,foe:()=>D,on:e=>e.k==='hit'&&e.thr&&e.i===1,demo:(G,md,T)=>{const p=G.f[0],o=G.f[1];if(!isFree(p))return 0;if(Math.abs(p.x-o.x)>1000)return F;return isFree(o)&&++T.w>8?(T.w=0,TH):0}},
 {n:'必殺技',t:'ボタンひとつ、またはコマンドで 必殺技が出る',c:md=>md?'必殺　（→必殺・↓必殺で べつの技）':'↓↘→ ＋ パンチ',b:md=>md?[SP]:[P2],need:2,gap:1900,on:e=>hit(e,e=>e.sp),demo:dm(['n'],[''])},
 {n:'とんできた相手を おとす',t:'上への必殺技は、とびこみに めっぽう強い',c:md=>md?'↓必殺':'→↓↘ ＋ パンチ',b:md=>md?[SP]:[P2],need:2,gap:2300,foe:(G,T)=>{const p=G.f[1],d=Math.abs(p.x-G.f[0].x);if(p.st==='pre')return U|F;if(p.st==='jump')return p.vy<-90?P3:0;if(!isFree(p))return T.ft=0;if(d<1900)return B;return d>2700?F:++T.ft>40?(T.ft=0,U|F):0},on:(e,G,T)=>hit(e,e=>e.sp&&(/^d/.test(e.base)&&!/^d[lmh]$/.test(e.base)||G.f[1].y>0)),
  demo:(G,md,T)=>{const p=G.f[0],o=G.f[1];if(T.dq?.length)return T.dq.shift();const lead=md?0:3,d=Math.abs(p.x-o.x);if(isFree(p)&&o.st==='jump'&&o.vy<-10-0&&d<1450+lead*50){T.dq=md?[]:[D,D|F|P2];return md?SP|D:F}return 0}},
 {n:'パリィ',t:'緑のゲージで 攻撃を受け流す。ぴったりだと 相手が止まる',c:()=>'攻撃に合わせて パリィを おしつづける',b:[PA],need:3,gap:950,foe:every(56,P2),on:e=>e.k==='parry'&&e.i===0,demo:G=>G.f[1].st==='atk'||G.f[0].st==='parry'&&G.f[0].t<14?PA:0},
 {n:'気力ラッシュ',t:'一気にすべりこんで なぐる。そのあとも 攻めつづけられる',c:()=>'パリィ中に →→　すべりながら 中',b:[PA,P2],need:2,gap:2700,on:(e,G)=>hit(e,()=>G.f[0].rb>0),demo:(G,md,T)=>{const p=G.f[0];if(T.dq?.length)return T.dq.shift();if(p.st==='rush')return p.t>10&&Math.abs(p.x-G.f[1].x)<1500?P2:0;if(!isFree(p)||!isFree(G.f[1]))return 0;if(Math.abs(p.x-G.f[1].x)<2300)return B;T.dq=[PA,PA,PA|F];return PA}},
 {n:'インパクト',t:'相手の攻撃を 体で受けとめながら なぐりかえす',c:()=>'相手がなぐってきたら インパクト',b:[IM],need:2,gap:1150,foe:every(64,P3,1150),on:(e,G,T)=>{if(e.k==='armor'&&e.i===0)T.ar=G.fr;return hit(e,e=>e.base==='im'&&T.ar&&G.fr-T.ar<90)},demo:(G,md,T)=>G.f[1].st==='atk'&&G.f[1].t>=2&&G.f[1].t<9&&isFree(G.f[0])?IM:0},
 {n:'つなげる',t:'技が当たった瞬間に 必殺技を出すと、連続で入る',c:md=>md?'↓中 が当たったら すぐ 必殺':'↓中キック が当たったら すぐ ↓↘→ ＋ パンチ',b:md=>md?[P2,SP]:[S.K2,P2],need:2,gap:950,on:e=>hit(e,e=>e.sp&&e.cmb>=2),demo:dm(['dm','n'],['','c'])},
 {n:'超必殺技',t:'下のゲージが 1本たまったら 使える。ここでは いつも満タン',c:md=>md?'必殺 と 強 を 同時':'↓↘→↓↘→ ＋ パンチ',b:md=>md?[SP,P3]:[P2],need:1,gap:1700,on:e=>hit(e,e=>e.sa),demo:dm(['s1'],[''])},
 {n:'息切れを ねらう',t:'灰色の相手は 息切れ中。壁ぎわで インパクトを当てると 気絶する',c:()=>'相手を壁に追いこんで インパクト',b:[IM],need:1,gap:1050,wall:1,foe:G=>{const p=G.f[1];p.bo=1;p.dg=Math.min(p.dg,2500);return B|D},tick:G=>G.f[1].st==='break',demo:seq([0,20],IM)},
 {n:'投げぬけ',t:'つかまれた瞬間に こちらも 投げを おすと ふりほどける',c:()=>'つかまれたら すぐ 投げ',b:[TH],need:2,gap:900,foe:every(80,TH,900),on:e=>e.k==='tech',demo:G=>G.f[0].st==='thrown'&&G.f[0].t===3?TH:0},
 {n:'スキに反撃',t:'大きな技は ふせがれると スキだらけ。ガードしてから なぐりかえそう',c:()=>'← で ガード → 相手が 着地する前に 中',b:[P2],need:2,gap:850,foe:every(80,SP|D,900),on:e=>hit(e,e=>e.pc),demo:G=>{const p=G.f[0],o=G.f[1],m=o.st==='atk'&&S.CH[o.c].mv[o.mv];if(m&&o.t>=m.su+m.ac&&isFree(p))return Math.abs(p.x-o.x)>1250?F:G.fr%3?0:P2;return B}},
 {n:'起き上がりを まもる',t:'たおされた後が いちばん ねらわれる。起きる前から ガードを おしておこう',c:()=>'たおれている間から ↙ を おしつづける',b:[],need:3,gap:1300,foe:(G,T)=>{const p=G.f[0],o=G.f[1],d=Math.abs(p.x-o.x);
   if(!T.oz){if(isFree(p)&&isFree(o)&&p.y===0&&++T.w>50){T.w=0;T.oz=1;p.st='fly';p.t=0;p.mv='';p.y=60;p.vy=170;p.vx=-p.f*26}return 0}   // ころばされた ところから はじめる
   if(p.st==='fly'||p.st==='down')return d>930?F:0;
   if(p.st==='up'){const lo=T.k&1,m=S.CH[o.c].mv[lo?'dh':'m'];if(T.oz===1&&p.t>=22-m.su-1){T.oz=2;T.wk=G.fr;return lo?D|P3:P2}return 0}
   if(G.fr-T.wk>40&&isFree(o)&&isFree(p))T.oz=0;return 0},on:(e,G,T)=>e.k==='block'&&e.i===0&&T.oz===2,demo:()=>B|D},
 {n:'当て身を くずす',t:'待つ構えを なぐると 投げ返される。投げか 足ばらいで くずそう',c:()=>'構えが 見えたら 近づいて 投げ（または ↓中キック）',b:[TH],need:2,gap:900,who:5,foe:(G,T)=>{const p=G.f[1],o=G.f[0],d=Math.abs(p.x-o.x);if(p.st==='atk'&&p.mv==='b')T.b=G.fr;if(!isFree(p)||o.st!=='idle'&&!isFree(o)){T.ft=0;return 0}if(d>980)return F;return++T.ft>=70?(T.ft=0,SP|B):0},
   on:(e,G,T)=>e.k==='hit'&&e.i===1&&G.fr-(T.b??-99)<30,demo:(G,md,T)=>{const p=G.f[0],o=G.f[1];return o.st==='atk'&&o.mv==='b'&&o.t>=8&&isFree(p)?Math.abs(p.x-o.x)>1000?F:G.fr&1?TH:0:0}},
 {n:'キャンセルラッシュ',t:'当てた技のスキを消して すべりこむ。大きく つながり、守られた時も 攻めつづけられる',c:md=>md?'↓中 が当たったら すぐ パリィ → すべりながら 中':'↓中キック が当たったら すぐ パリィ → すべりながら 中パンチ',b:md=>md?[P2,PA]:[S.K2,PA,P2],need:2,gap:950,on:(e,G,T)=>{if(e.k==='rush'&&e.i===0&&e.c)T.cr=G.fr;return hit(e,e=>e.cmb>=2&&G.fr-(T.cr??-99)<45&&(T.cr=-99,1))},demo:dm(['dm','m'],['','d'])},
 {n:'弾を とびこえる',t:'相手が構えたら よく見て、弾が 半分くらい来たところで とぼう',c:()=>'↗ で とびこえる（または ↑）',b:[],need:3,gap:3400,who:0,foe:(G,T)=>{const p=G.f[1],d=Math.abs(p.x-G.f[0].x);if(!isFree(p)||G.pr.length||!isFree(G.f[0])){T.ft=0;return 0}if(d<3000&&Math.abs(p.x)<S.WALL-100)return B;if(d>3900)return F;return++T.ft>=50?(T.ft=0,SP):0},
  tick:(G,T)=>{const p=G.f[0],q=G.pr.find(q=>q.o===1);if(p.st==='hit'||p.st==='block'||p.st==='fly'||p.st==='parry')T.ng=1;if(!q){const w=T.ov&&!T.ng;T.ov=T.ng=0;return w}if(p.y>0&&(q.x-p.x)*q.vx>0)T.ov=1;return 0},demo:(G,md,T)=>{const p=G.f[0],q=G.pr.find(q=>q.o===1);if(p.st==="pre")return U;if(!isFree(p))return 0;const d=q?Math.abs(q.x-p.x):0;return q&&(q.x-p.x)*q.vx<0&&d<1650?U:0}}
];
/* ── キャラの 手ほどき ── 「この技は どんな時に 使うか」。相手が その場面を 作るので、自分の 得意技で 答える。1人 3つ。me＝だれの 課題か。入門道場の うしろに 続く（保存は 番号なので ならび順を かえない） */
export const BASE=LESSON.length;
const dx=G=>Math.abs(G.f[0].x-G.f[1].x),mine=G=>G.pr.find(q=>q.o===0),his=G=>G.pr.find(q=>q.o===1),wallB=p=>Math.abs(p.x)>S.WALL-150;
/* 弾を うつ相手（弱い弾＝おそい）。m＝その間合いで うつ */
const shooter=(m,n=54)=>(G,T)=>{if(T.sq?.length)return T.sq.shift();const p=G.f[1],d=dx(G);if(!isFree(p)||his(G)||!isFree(G.f[0])){T.ft=0;return 0}if(d<m-120&&!wallB(p))return B;if(d>m+250)return F;if(++T.ft<n)return 0;T.ft=0;T.sq=[D|F,F|P1];return D};
/* 歩いて 近づき、なぐって、また はなれる 相手 */
const walker=(far=3000)=>(G,T)=>{const p=G.f[1],d=dx(G);if(!isFree(p))return 0;if(T.bk){if(d>far||wallB(p)){T.bk=0;return 0}return B}if(d<950){if(++T.ft>26){T.ft=0;T.bk=1;return P2}return 0}return F};
/* 弾を 見て とびこむ 相手 */
const hopper=(G,T)=>{const p=G.f[1],q=mine(G),d=dx(G);if(p.st==='pre')return U|F;if(p.st==='jump')return p.vy<-90?P3:0;if(!isFree(p))return 0;if(q&&Math.abs(q.x-p.x)<1900&&(p.x-q.x)*q.vx>0)return U|F;if(!q&&d<2250&&!wallB(p))return B;return d>2750?F:0};
/* 守る 相手：1回ごとに 立ち・しゃがみが かわる。どちらかは 目で 見える */
const wall2=(G,T)=>{const d=dx(G),a=G.f[0].st==='atk'||mine(G);if(T.k&1)return B|D;return a?B:d>1500?F:0};
const by=(...k)=>(e,G)=>e.k==='hit'&&e.i===1&&e.cmb===1&&k.includes(e.base),through=k=>(e,G,T)=>e.k==='hit'&&e.i===1&&e.cmb===1&&e.base===k&&G.fr-(T.pb??-99)<45,seeB=(G,T)=>{if(his(G))T.pb=G.fr;return 0};
const react=(k,ok)=>(G,md,T)=>{if(T.dq?.length)return T.dq.shift();const p=G.f[0],o=G.f[1];if(!isFree(p))return 0;const r=ok(G,dx(G),T,p,o);if(r!==true)return r||0;T.dq=seqOf(typeof k==='function'?k(T):k,md).slice();return T.dq.shift()};
const CT={n:['↓↘→ ＋ パンチ','必殺'],f:['↓↙← ＋ パンチ','→必殺'],d:['→↓↘ ＋ パンチ','↓必殺'],k:['↓↘→ ＋ キック','弱 と 強 を 同時'],b:['↓↙← ＋ キック','←必殺'],h:['強キック','強'],fm:['→ ＋ 中パンチ','→ ＋ 中'],a:['ジャンプ中に ↓↘→ ＋ パンチ','ジャンプ中に 必殺']};
const cm=k=>md=>CT[k][md?1:0],bt=k=>md=>md?k==='h'?[P3]:k==='k'?[P1,P3]:[SP]:/^[kb]$/.test(k)?[S.K2]:k==='h'?[S.K3]:[P2];
const pass=(me,n,t,k,m,at,c)=>({me,n,t,c:c||cm(k),b:bt(k),need:2,gap:m,who:0,foe:shooter(m),tick:seeB,on:through(k),demo:react(k,(G,d,T,p,o)=>{const q=his(G);return!!q&&Math.abs(q.x-p.x)<at})});
const mix=(me,t,lo,hi,near)=>({me,n:'立ちと しゃがみを 見分ける',t,c:md=>'立っていたら '+CT[lo][md?1:0]+'　しゃがんだら '+CT[hi][md?1:0],b:[],need:4,gap:1250,foe:wall2,on:(e,G)=>e.k==='hit'&&e.i===1&&e.cmb===1&&!e.thr,demo:react(T=>T.k&1?hi:lo,(G,d,T,p,o)=>!isFree(o)?0:d>near?F:++T.w>16?(T.w=0,true):0)});
const zone=(me,n,t,ks,need=3)=>({me,n,t,c:md=>ks.map(z=>CT[z][md?1:0]).join('　か　'),b:bt(ks[0]),need,gap:3000,foe:walker(),on:by(...ks),demo:react(T=>ks[T.k%ks.length],(G,d,T,p,o)=>d<1500?0:!mine(G)&&isFree(o)&&d<2900)});
const drop=(me,t,q='n')=>({me,n:'弾で とばせて おとす',t,c:md=>CT[q][md?1:0]+'　→　'+CT.d[md?1:0],b:[],need:2,gap:2500,foe:hopper,on:(e,G)=>e.k==='hit'&&e.i===1&&e.cmb===1&&e.base==='d'&&G.f[1].y>0,demo:react(T=>T.go,(G,d,T,p,o)=>{if(o.st==='jump'&&o.vy<-10&&d<1500){T.go='d';return true}if(isFree(o)&&!mine(G)&&d>2200&&++T.w>20){T.w=0;T.go=q;return true}return 0})});
LESSON.push(
 zone(0,'弾で 近づかせない','歩いて くる 相手を、遠くから 気合い弾で 止めよう',['n']),
 drop(0,'弾を いやがって とんできた ところを、昇り拳で おとす。ハヤトの いちばんの 形'),
 pass(0,'弾を こえて ける','旋風脚は 弾の 上を こえていく。うつのが 見えたら 出そう','b',2150,1500),
 pass(1,'弾の 上を とびかかる','弾を うった相手は スキだらけ。上から おそいかかろう','f',2300,1300),
 {me:1,n:'立って守る 相手の 足もとへ',t:'くぐり爪は 立ったままでは ふせげない。少し 遠くから すべりこもう',c:cm('b'),b:bt('b'),need:2,gap:2100,foe:G=>G.f[0].st==='atk'?B:dx(G)>2600?F:dx(G)<1500&&!wallB(G.f[1])?B:0,on:by('b'),demo:react('b',(G,d,T,p,o)=>isFree(o)&&d>1300&&d<2300&&++T.w>20?(T.w=0,true):d>=2300?F:0)},
 mix(1,'よく 見て、守れない方で くずそう。上下を まぜるほど 相手は まよう','b','fm',1250),
 {me:2,n:'空から 急降下',t:'前に とんで、いちばん 高い所の あとで 出すと、相手の 真上から ささる',c:cm('a'),b:md=>md?[SP]:[P2],need:2,gap:2300,on:by('a'),demo:(G,md,T)=>{const p=G.f[0];if(T.dq?.length)return T.dq.shift();if(p.st==='pre')return U|F;if(p.st==='jump'){if(!T.j&&p.vy<20){T.j=1;T.dq=seqOf('a',md).slice();return T.dq.shift()}return 0}if(!isFree(p))return 0;T.j=0;const d=dx(G);return d<1900?B:d>2700?F:isFree(G.f[1])?U|F:0}},
 pass(2,'弾の 下を すべる','すべりげりは 弾の 下を ぬけて、そのまま 足を すくう','b',2100,1300),
 {me:2,n:'とどく はしで ける',t:'長い足は 遠いほど 安全。相手の 手が とどく前に、先に けろう',c:cm('h'),b:bt('h'),need:3,gap:2400,foe:walker(2300),on:(e,G)=>by('h','k')(e,G)&&dx(G)>1050,demo:react('h',(G,d,T,p,o)=>isFree(o)&&!T.bk&&d<1750&&d>1250)},
 {me:3,n:'守る 相手を つかむ',t:'岩おとしは 守っていても つかめる。近づいたら 本番だ',c:cm('f'),b:bt('f'),need:2,gap:1700,foe:()=>B|D,on:(e,G)=>e.k==='hit'&&e.i===1&&e.thr&&e.base==='f',demo:react('f',(G,d,T,p,o)=>d>1100?F:isFree(o)&&++T.w>8?(T.w=0,true):0)},
 {me:3,n:'打たれながら なぐる',t:'大なぎは 1発 うけても 止まらない。相手の こぶしごと なぎはらえ',c:cm('h'),b:bt('h'),need:2,gap:1050,foe:every(64,P2,1100),on:(e,G,T)=>{if(e.k==='armor'&&e.i===0)T.ar=G.fr;return e.k==='hit'&&e.i===1&&/^(h|hp|fm)$/.test(e.base)&&G.fr-(T.ar??-99)<60},demo:react('h',(G,d,T,p,o)=>o.st==='atk'&&o.t<3)},
 pass(3,'弾ごと おしきる','大つっぱりは 弾を ものともせず 前へ 出る。うたせてから ふみこめ','n',1900,1100),
 zone(4,'上と下の 水弾','歩いて くる 相手を 止めよう。下の 水弾は しゃがまないと ふせげない',['n','f'],4),
 drop(4,'下の 水弾を こえて とんできたら、しっぽ返しで うちおとす','f'),
 {me:4,n:'下がりながら しっぽ',t:'くっつかれたら にがて。引き尾は 下がりながら 当たり、また 遠くへ もどれる',c:cm('b'),b:bt('b'),need:2,gap:1000,foe:every(70,P2,1000),on:by('b'),demo:react('b',(G,d,T,p,o)=>isFree(o)&&d<1200&&T.ft>6&&T.ft<30)},
 {me:5,n:'取って 投げ返す',t:'なぐられる 少し前に 構えるだけ。相手の 力が、そのまま 返る',c:cm('b'),b:bt('b'),need:2,gap:950,foe:every(74,P3,1000),on:e=>e.k==='ct'&&e.i===0,demo:react('b',(G,d,T,p,o)=>o.st==='atk'&&o.t<4)},
 {me:5,n:'手を出さない 相手を くずす',t:'構えを こわがって 守りだしたら、すり足くずし。しゃがんでいる 相手に 当たる',c:cm('f'),b:bt('f'),need:2,gap:1500,foe:()=>B|D,on:by('f'),demo:react('f',(G,d,T,p,o)=>d>1500?F:isFree(o)&&++T.w>16?(T.w=0,true):0)},
 pass(5,'弾を かわして 打つ','柳あしは 弾を すりぬけて とどく。あわてず 引きつけよう','k',1900,1000),
 {...zone(6,'狐火を 置いて まつ','先に 置いておけば、相手は かってに ふむ。歩いて くる 所へ 置こう',['n']),on:(e,G)=>e.i===1&&(e.k==='hit'&&e.base==='n'||e.k==='block')},
 pass(6,'すりぬけて 裏へ','すりぬけ爪は 弾も 相手の 体も ぬける。うつのが 見えたら 行こう','f',2000,1300,md=>md?'→必殺':'↓↙← ＋ 中パンチ'),
 mix(6,'よく 見て、守れない方で くずそう。狐火を 先に 置くと もっと 安全','b','k',1700));
/* いま えらべる 課題の はんい：手ほどきの 中なら その人の分、そうでなければ 入門の分 */
export const groupOf=i=>{const me=LESSON[i]?.me;if(me==null)return[0,BASE];const a=LESSON.findIndex(l=>l.me===me);let b=a;while(LESSON[b]?.me===me)b++;return[a,b]};export const ofChar=c=>LESSON.findIndex(l=>l.me===c);
export const dojo={on:0,i:0,k:0,clear:0,demo:0,T:{},get L(){return LESSON[dojo.i]},
 start(i){Object.assign(dojo,{on:1,i,clear:0,demo:0});dojo.reset()},reset(){dojo.T={k:0,ft:0,fq:0,w:0,g:0};dojo.k=0;dojo.clear=0},
 foe(G){const l=dojo.L;return l.foe?fx(l.foe(G,dojo.T),G.f[1]):0},input(G,md){return fx(dojo.L.demo(G,md,dojo.T)||0,G.f[0])},
 step(G){if(dojo.clear)return'';let ok=0;const l=dojo.L,T=dojo.T;if(l.on)for(const e of G.ev)if(l.on(e,G,T))ok++;if(l.tick&&l.tick(G,T))ok=1;if(!ok)return'';T.k=dojo.k=Math.min(l.need,dojo.k+ok);if(dojo.k<l.need)return'ok';dojo.clear=1;if(!dojo.demo)save(dojo.i);return'clear'}};
const save=i=>{const d=done();d[i]=1;LS.set('fg_dojo',JSON.stringify(d))};export const done=()=>JSON.parse(LS.get('fg_dojo')||'{}');
