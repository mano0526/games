/* 入門道場：1つずつ じっさいに やってみて、できたら 合格。説明より先に 手を動かす。
   foe＝相手の入力、demo＝お手本の入力（試験でも使う）、on＝出来事で 1回できたか、tick＝毎コマ見て できたか */
import*as S from'./sim.js';import{demoer}from'./training.js';import{LS}from'./audio.js';
const{L,R,U,D,P1,P2,P3,SP,TH,IM,PA,isFree}=S;export const F=1<<20,B=1<<21;
const fx=(v,p)=>{let r=v&~(F|B);if(v&F)r|=p.f>0?R:L;if(v&B)r|=p.f>0?L:R;return r};
/* n コマごとに v を出す相手（遠ければ 近づく） */
const every=(n,v,far=1050,hold=2)=>(G,T)=>{const p=G.f[1],d=Math.abs(p.x-G.f[0].x);if(T.fq>0){T.fq--;return v}if(!isFree(p)){T.ft=0;return 0}if(d>far)return F;if(++T.ft>=n){T.ft=0;T.fq=hold-1;return v}return 0};
const seq=(...a)=>(G,md,T)=>{if(T.dq===undefined){T.dq=[];T.dw=0}if(T.dq.length)return T.dq.shift();if(isFree(G.f[0])&&++T.dw>26){T.dw=0;T.dq=a.flatMap(z=>Array.isArray(z)?Array(z[1]).fill(z[0]):[z])}return 0};
const dm=(mv,how)=>(G,md,T)=>{if(!T.dm||T.dm.done&&isFree(G.f[0])&&isFree(G.f[1])){if(mv[0]==='dm'&&Math.abs(G.f[0].x-G.f[1].x)>1250)return F;T.dm=demoer({mv,how},md)}return T.dm.next(G)};
const hit=(e,f)=>e.k==='hit'&&e.i===1&&f(e);
export const LESSON=[
 {n:'近づく・はなれる',t:'相手の目の前まで 近づいて、そのあと はなれよう',c:()=>'→ で前　← で後ろ　→→ で前ステップ',b:[],need:2,gap:3000,tick:(G,T)=>{const d=Math.abs(G.f[0].x-G.f[1].x);if(T.k===0&&d<1000)return 1;if(T.k===1&&d>2300)return 1},demo:(G,md,T)=>T.k?B:F},
 {n:'3つの強さ',t:'弱は速い、強は痛い。3つとも 当てよう',c:()=>'弱・中・強',b:[P1,P2,P3],need:3,gap:950,on:(e,G,T)=>hit(e,e=>{const g=/^(l|lk|dl|clp)$/.test(e.base)?1:/^(m|mk|dm|cmp|fm)$/.test(e.base)?2:/^(h|hp|dh|chp)$/.test(e.base)?4:0;if(!g||T.g&g)return 0;T.g|=g;return 1}),demo:(G,md,T)=>isFree(G.f[0])&&isFree(G.f[1])&&++T.w>14?(T.w=0,[P1,P2,P3][T.k]):0},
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
 {n:'キャンセルラッシュ',t:'当てた技のスキを消して すべりこむ。また なぐれるので 大きく つながる',c:md=>md?'↓中 が当たったら すぐ パリィ → すべりながら 中':'↓中キック が当たったら すぐ パリィ → すべりながら 中パンチ',b:md=>md?[P2,PA]:[S.K2,PA,P2],need:2,gap:950,on:(e,G,T)=>{if(e.k==='rush'&&e.i===0&&e.c)T.cr=G.fr;return hit(e,e=>e.cmb>=2&&G.fr-(T.cr??-99)<45&&(T.cr=-99,1))},demo:dm(['dm','m'],['','d'])},
 {n:'弾を とびこえる',t:'相手が構えたら よく見て、弾が 半分くらい来たところで とぼう',c:()=>'↗ で とびこえる（または ↑）',b:[],need:3,gap:3400,who:0,foe:(G,T)=>{const p=G.f[1],d=Math.abs(p.x-G.f[0].x);if(!isFree(p)||G.pr.length||!isFree(G.f[0])){T.ft=0;return 0}if(d<3000&&Math.abs(p.x)<S.WALL-100)return B;if(d>3900)return F;return++T.ft>=50?(T.ft=0,SP):0},
  tick:(G,T)=>{const p=G.f[0],q=G.pr.find(q=>q.o===1);if(p.st==='hit'||p.st==='block'||p.st==='fly'||p.st==='parry')T.ng=1;if(!q){const w=T.ov&&!T.ng;T.ov=T.ng=0;return w}if(p.y>0&&(q.x-p.x)*q.vx>0)T.ov=1;return 0},demo:(G,md,T)=>{const p=G.f[0],q=G.pr.find(q=>q.o===1);if(p.st==="pre")return U;if(!isFree(p))return 0;const d=q?Math.abs(q.x-p.x):0;return q&&(q.x-p.x)*q.vx<0&&d<1650?U:0}}
];
export const dojo={on:0,i:0,k:0,clear:0,demo:0,T:{},get L(){return LESSON[dojo.i]},
 start(i){Object.assign(dojo,{on:1,i,clear:0,demo:0});dojo.reset()},reset(){dojo.T={k:0,ft:0,fq:0,w:0,g:0};dojo.k=0;dojo.clear=0},
 foe(G){const l=dojo.L;return l.foe?fx(l.foe(G,dojo.T),G.f[1]):0},input(G,md){return fx(dojo.L.demo(G,md,dojo.T)||0,G.f[0])},
 step(G){if(dojo.clear)return'';let ok=0;const l=dojo.L,T=dojo.T;if(l.on)for(const e of G.ev)if(l.on(e,G,T))ok++;if(l.tick&&l.tick(G,T))ok=1;if(!ok)return'';T.k=dojo.k=Math.min(l.need,dojo.k+ok);if(dojo.k<l.need)return'ok';dojo.clear=1;if(!dojo.demo)save(dojo.i);return'clear'}};
const save=i=>{const d=done();d[i]=1;LS.set('fg_dojo',JSON.stringify(d))};export const done=()=>JSON.parse(LS.get('fg_dojo')||'{}');
