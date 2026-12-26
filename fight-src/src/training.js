/* トレーニング：相手の動き・ガード・反撃・記録と再生・フレーム表示・コンボ課題 */
import*as S from'./sim.js';import{cpu,newCpu}from'./cpu.js';import{LS}from'./audio.js';
const{L,R,U,D,P1,P2,P3,K1,K2,K3,SP,TH,IM,PA,AS,CH,isFree}=S;
export const OPT=[['act','相手の動き',['立つ','しゃがむ','ジャンプ','前に歩く','COMが動かす','2Pが動かす','技を くり返す']],['am','くり返す技',null],['guard','相手のガード',['しない','全部ガード','2発目から','ときどき']],['rev','起き上がり・ガード後の反撃',['しない','無敵の必殺技','弱攻撃','投げ','インパクト','まぜる（読めない）']],['tech','投げぬけ',['しない','ときどき','いつも']],['ct','当たり方',['ふつう','カウンター','スキに命中']],
 ['hp','体力',['へったまま','自動でもどる']],['dg','気力ゲージ',['ふつうに へる','へらない']],['sg','超必殺ゲージ',['ふつうに たまる','いつも満タン']],['frame','フレーム表示',['なし','あり']],['box','当たり判定の表示',['なし','あり']],['log','入力の表示',['なし','あり']],['slow','速さ',['ふつう','半分','4分の1']]];
const DEF={act:0,am:0,guard:0,rev:0,tech:0,ct:0,hp:1,dg:1,sg:1,frame:1,box:0,log:1,slow:0};export const tr={...DEF};try{Object.assign(tr,JSON.parse(LS.get('fg_tr')||'{}'))}catch(e){}
export const saveTr=()=>LS.set('fg_tr',JSON.stringify(tr));export const resetTr=()=>{Object.assign(tr,DEF);saveTr()};
export const applyTr=G=>{G.tc.hp=tr.hp;G.tc.dg=tr.dg;G.tc.sg=tr.sg;G.tc.ct=tr.ct;if(tr.sg===0&&G.sg[0]===S.SMAX&&!G.sg0){G.sg0=1}};
/* 「技を くり返す」：相手の 技を 1つ えらんで 何度も 出させる（守って 反撃する 練習）。名前は 相手の キャラの 物。入力は いつも クラシック */
const AM=['n','f','d','b','k','dm','dh','h','jh','s1','s3','im','th'];
export const amList=c=>AM.filter(k=>k==='th'||CH[c].mv[k]);
export const amName=(k,c)=>k==='th'?'投げ':CH[c].mv[k].n;
const dr={q:[],w:0,n:0,ld:0,s:0,j:0};
function repeat(G){const p=G.f[1],o=G.f[0],L_=amList(p.c),k=L_[tr.am%L_.length],B=1<<21,d=Math.abs(o.x-p.x),fw=o.x<p.x?L:R,fx=b=>{let r=b&~(F|B);if(b&F)r|=p.f>0?R:L;if(b&B)r|=p.f>0?L:R;return r};
  if(dr.q.length)return fx(dr.q.shift());
  if(dr.j&&(p.st==='jump'||p.st==='pre')){if(p.st==='jump'&&p.vy<-69){dr.j=0;return K3}return p.st==='pre'?fx(U|F):0}dr.j=0;
  // 自分も 相手も 落ち着いてから 次を 出す。遠ければ その技が とどく所まで 歩いて くる
  if(!isFree(p)||!isFree(o)&&o.st!=='jump'){dr.w=0;dr.n=0;return 0}if(dr.w<18){dr.w++;return 0}if(CH[p.c].mv[k]?.proj&&G.pr.some(q=>q.o===1))return 0;   // 前の 弾が 消えるまで まつ
 
  const M=CH[p.c].mv[k],far=k==='th'?720:k==='jh'?jumpGap(p.c)+60:M.proj?.stop?M.proj.v*M.proj.stop+500:M.proj||M.beam?2600:M.gr?Math.max(700,M.gr[0]-250):Math.max(850,(M.box?M.box[1]:900)+(M.mv?M.mv[2]*(M.mv[1]-M.mv[0])*.6:0)-150);
  // 近づいても へらない（体が ふれた・壁ぎわ）なら そこから 出す。歩いた 向きが 技の入力に まざらないよう、少し 手を はなしてから
  dr.s=Math.abs(d-dr.ld)<3?dr.s+1:0;dr.ld=d;if(!dr.n){if(d>far&&dr.s<4)return fw;if(k==='jh'&&d<far-260&&dr.s<4)return fw===L?R:L}if(dr.n++<15)return 0;dr.w=0;dr.n=0;dr.s=0;
  if(k==='jh'){dr.j=1;return fx(U|F)}
  dr.q=k==='im'||k==='th'?[k==='im'?IM:TH]:seqOf(k,0).slice();dr.q.push(0);return fx(dr.q.shift())}
let gr=0,ai=newCpu(1),gd={aid:0,on:0},was=0,revd=0;
/* 相手（2P）の入力を決める */
export function dummy(G,p2,lv){const p=G.f[1],o=G.f[0],away=o.x<p.x?R:L,toward=away===R?L:R;
  if(rec.mode==='play')return rec.next(p.f);if(rec.mode==='rec')return 0;
  if(tr.act===6)return repeat(G);if(tr.act===5)return p2;if(tr.act===4){ai.lv=lv;return cpu(G,1,ai)}
  if(p.st==='thrown'&&tr.tech){if(p.t===3&&(tr.tech===2||Math.random()<.5))return TH;return 0}
  let b=[0,D,U,Math.abs(o.x-p.x)>1000?toward:0][tr.act];
  if(p.st==='hit'||p.st==='fly')was=100;else if(was>0)was--;
  const m=o.st==='atk'?CH[o.c].mv[o.mv]:null,pr=G.pr.find(q=>q.o===0),id=pr?-pr.aid:o.aid;
  if(gd.aid!==id&&(m||pr)){gd={aid:id,on:Math.random()<.5}}
  if((m||pr)&&(tr.guard===1||tr.guard===2&&was>0||tr.guard===3&&gd.on))b=away|(m&&(m.lv==='o'||m.air)?0:m&&m.lv==='l'||tr.act===1||pr?D:0);
  else if(tr.guard===1&&p.st==='block')b=away|(p.lo?D:0);
  if(gr>0){gr--;if(m||pr)b=away|(m&&(m.lv==='o'||m.air)?0:D)}
  const near=p.st==='up'&&p.t>=17||(p.st==='block'||p.st==='hit')&&p.stun-p.t<=4;
  if(tr.rev&&near){if(!revd){revd=1;/* まぜる＝守る・4つの反撃の どれか（守る分は 起き上がりに 重ねた 攻撃を ふせぐ） */const r=tr.rev===5?Math.random()*5|0:tr.rev;gr=r?0:40;if(r)return[0,SP|D,P1,TH,IM][r]}}else if(isFree(p)||p.st==='atk')revd=0;
  return b}
/* 相手の動きの 記録と再生（向きが入れかわっても 正しく動くように、前・後ろで おぼえる） */
const flipLR=b=>b&~(L|R)|(b&L?R:0)|(b&R?L:0);
export const rec={mode:'',buf:[],i:0,f:1,toggleRec(){if(rec.mode==='rec'){rec.mode='';while(rec.buf.length&&!rec.buf[rec.buf.length-1])rec.buf.pop()}else{rec.mode='rec';rec.buf=[]}},togglePlay(){if(rec.mode==='play')rec.mode='';else if(rec.buf.length){rec.mode='play';rec.i=0}},
  push(b,f){if(rec.buf.length<900)rec.buf.push(f>0?b:flipLR(b));else rec.mode=''},next(f){if(rec.i===0)rec.f=f;if(rec.i>=rec.buf.length+30){rec.i=0;rec.f=f}const b=rec.buf[rec.i++]||0;return rec.f>0?b:flipLR(b)}};
/* フレーム表示：0 動ける 1 出始め 2 当たる 3 スキ 4 ガード・やられ 5 ダウン */
const cls=p=>{if(isFree(p)||p.st==='pre')return 0;if(p.st==='atk'){const m=CH[p.c].mv[p.mv];return p.t<m.su?1:p.t<m.su+m.ac?2:3}if(p.st==='throw')return p.t<S.THROW.su?1:p.t<S.THROW.su+S.THROW.ac?2:3;if(/^(hit|block|crumple|splat|break|thrown|tech)$/.test(p.st))return 4;if(/^(down|fly|up|flip)$/.test(p.st))return 5;if(/^(jump|dashF|dashB|rush|parry)$/.test(p.st))return 6;return 3};
export const meter={h:[[],[]],idle:99,free:[0,0],n:0,adv:null,mv:null,hist:[],
  tick(G,a){const c=G.f.map(cls);if(G.stop>0)return;const busy=c[0]||c[1];if(busy){if(this.idle>12){this.h=[[],[]];this.n=0}this.idle=0}else this.idle++;
    if(this.idle<2){for(let i=0;i<2;i++){this.h[i].push(c[i]);if(this.h[i].length>90)this.h[i].shift();if(c[i])this.free[i]=this.n}this.n++}
    if(this.idle===1)this.adv=(c[1]||this.free[1])-this.free[0];
    const p=G.f[0];if(p.st==='atk'&&p.t===1){const m=CH[p.c].mv[p.mv];this.mv=m}},
  input(b){const h=this.hist;if(h.length&&h[0][0]===b)h[0][1]=Math.min(99,h[0][1]+1);else{h.unshift([b,1]);if(h.length>15)h.pop()}},
  reset(){this.h=[[],[]];this.hist=[];this.adv=null;this.mv=null;this.idle=99;rec.mode='';was=0;dr.q=[];dr.w=dr.n=dr.j=dr.s=0}};
/* ── コンボ課題 ── 手順：[技, つなぎ方]  c＝当たった瞬間（キャンセル） l＝動けるようになってすぐ j＝とびこみ d＝ラッシュ */
const F=1<<20;
const CIN={fm:F|P2,fh:F|P3,bh:P3|1<<21,tc:P2,td:P3,a:[D,D|F,F|P2],l:P1,m:P2,hp:P3,lk:K1,mk:K2,h:K3,dl:D|K1,dm:D|K2,dh:D|K3,clp:D|P1,cmp:D|P2,chp:D|P3,jh:K3,jhp:P3,n:[D,D|F,F|P2],n_h:[D,D|F,F|P3],k:[D,D|F,F|K2],k_l:[D,D|F,F|K1],f:'B2',d:[F,D,D|F|P2],d_h:[F,D,D|F|P3],d_o:[F,D,D|F|P2|P3],f_o:'B3',b:'BK',s1:[D,D|F,F,D,D|F,F|P2],s3:[D,D|F,F,D,D|F,F|K2]};
const MIN={fm:F|P2,fh:F|P3,bh:P3|1<<21,tc:P2,td:P3,a:SP,k:P1|P3,l:P1,m:P2,h:P3,dl:D|P1,dm:D|P2,dh:D|P3,jh:P3,n:SP,f:SP|F,b:SP|1<<21,d:SP|D,f_o:AS|SP|F,d_o:AS|SP|D,s1:SP|P3,s3:SP|P3|D};
export const TRIAL=[
 [['はじめの一歩',['dm','n'],['','c']],['下段から昇り拳',['dl','dl','d'],['','c','c']],['中から昇り拳',['m','d'],['','c']],['とびこみ',['jh','m','d'],['j','l','c']],['キャンセルラッシュ',['dm','m','d'],['','d','c']],['強から超必殺',['h','s1'],['','c']],['キャンセルラッシュ2回',['m','m','m','d'],['','d','d','c']],['奥義で しめる',['jh','m','d','s3'],['j','l','c','c']]],
 [['はじめの一歩',['dm','n'],['','c']],['中から とびかかり',['m','f'],['','c']],['中から ほえ返し',['m','d'],['','c']],['とびこみ',['jh','m','d'],['j','l','c']],['キャンセルラッシュ',['dm','m','d'],['','d','c']],['強から超必殺',['h','s1'],['','c']],['キャンセルラッシュ2回',['m','m','m','d'],['','d','d','c']],['奥義で しめる',['jh','m','d','s3'],['j','l','c','c']]],
 [['はじめの一歩',['dm','n'],['','c']],['小さい足から',['dl','dl','n'],['','c','c']],['中から 天舞脚',['m','d'],['','c']],['とびこみ',['jh','m','n'],['j','l','c']],['キャンセルラッシュ',['dm','m','d'],['','d','c']],['強から超必殺',['h','s1'],['','c']],['キャンセルラッシュ2回',['m','m','m','d'],['','d','d','c']],['奥義で しめる',['jh','m','d','s3'],['j','l','c','c']]],
 [['はじめの一歩',['dm','n'],['','c']],['大なぎから つっぱり',['h','n'],['','c']],['中から かち上げ',['m','d'],['','c']],['とびこみ',['jh','m','n'],['j','l','c']],['キャンセルラッシュ',['dm','m','d'],['','d','c']],['強から超必殺',['h','s1'],['','c']],['キャンセルラッシュ2回',['m','m','m','d'],['','d','d','c']],['大技で しめる',['jh','m','s1'],['j','l','c']]],
 [['はじめの一歩',['dm','n'],['','c']],['中から 水弾・下',['m','f'],['','c']],['中から しっぽ返し',['m','d'],['','c']],['とびこみ',['jh','m','d'],['j','l','c']],['キャンセルラッシュ',['dm','m','d'],['','d','c']],['尾うちから超必殺',['h','s1'],['','c']],['キャンセルラッシュ2回',['m','m','m','d'],['','d','d','c']],['大技で しめる',['jh','m','s1'],['j','l','c']]],
 [['はじめの一歩',['dm','n'],['','c']],['小さい足から',['dl','dl','d'],['','c','c']],['中から 天のぼり掌',['m','d'],['','c']],['とびこみ',['jh','m','n'],['j','l','c']],['キャンセルラッシュ',['dm','m','d'],['','d','c']],['強から超必殺',['h','s1'],['','c']],['キャンセルラッシュ2回',['m','m','m','d'],['','d','d','c']],['奥義で しめる',['jh','m','d','s3'],['j','l','c','c']]],
 [['はじめの一歩',['dm','n'],['','c']],['小さい足から',['dl','dl','d'],['','c','c']],['中から すべり尾',['m','b'],['','c']],['とびこみ',['jh','m','d'],['j','l','c']],['キャンセルラッシュ',['dm','m','d'],['','d','c']],['強から超必殺',['h','s1'],['','c']],['キャンセルラッシュ2回',['m','m','m','d'],['','d','d','c']],['奥義で しめる',['jh','m','d','s3'],['j','l','c','c']]]];
/* 特殊技と つなげ技の 課題（記録は 番号なので、うしろに 足す） */
TRIAL.forEach((L,c)=>{const M=CH[c].mv;L.push(['つなげ技',M.td?['m','tc','td']:M.tc.c?['m','tc','d']:['m','tc'],['','c','c']]);if(M.fh.c)L.push(['特殊技から',['fh',c===5?'n':c===1?'n':'d'],['','c']])});
export const jumpGap=c=>[2100,2700,2600,1950,2050,2000,2600][c]; // とびこみ課題の はじめの間合い
export const trials=c=>TRIAL[c].map(t=>({n:t[0],mv:t[3]||t[1].map(x=>x.split('_')[0]),how:t[2]}));
export const seqOf=(k,md)=>{let q=(md?MIN:CIN)[k];const B=1<<21;if(q==='B2')q=[D,D|B,B|P2];if(q==='B3')q=[D,D|B,B|P2|P3];if(q==='BK')q=[D,D|B,B|K2];return Array.isArray(q)?q:[q]};
/* お手本：手順どおりに 入力を作る（試験でも使う） */
export function demoer(t,md){let i=0,q=[],wait=0;const T={done:0,next(G){const p=G.f[0],B=1<<21,fx=b=>{let r=b&~(F|B);if(b&F)r|=p.f>0?R:L;if(b&B)r|=p.f>0?L:R;return r};if(q.length)return fx(q.shift());if(i>=t.mv.length){T.done=1;return 0}
   const h=t.how[i],k=t.mv[i],push=()=>{T.a=p.aid;q=seqOf(k,md).slice();i++;wait=0;const r=q.shift();return fx(r)};wait++;
   if(h==='j'){if(isFree(p)&&wait===1)return fx(U|F);if(p.st==='jump'&&p.vy<-69)return push();return p.st==='jump'?0:p.st==='pre'?fx(U|F):0}
   if(h==='c'){if(p.st==='atk'&&p.conn===2&&p.aid!==T.a)return push();return 0}
   if(h==='l'){if(isFree(p)||p.st==='land'&&p.t>=2)return push();return 0}
   if(h==='d'){if(p.st==='atk'&&p.conn===2&&!T.r&&p.aid!==T.a){T.r=1;return fx(PA|F)}if(p.st==='rush'&&p.t>=8){T.r=0;return push()}return p.st==='rush'?0:T.r?fx(PA|F):0}
   if(isFree(p))return push();return 0}};return T}
/* 課題の進み：当たった技が 手順どおりか */
export const trial={on:0,c:0,i:0,k:0,clear:0,demo:null,fail:0,get t(){return trials(trial.c)[trial.i]},start(c,i){Object.assign(trial,{on:1,c,i,k:0,clear:0,demo:null,fail:0,la:0})},stop(){trial.on=0;trial.demo=null},
  hit(G,e){if(!trial.on||e.i!==1||trial.clear)return;const a=G.f[0].st==='atk'?G.f[0].aid:0,b=e.base;if(e.cmb===1){trial.k=0;trial.la=0}if(e.aid&&e.aid===trial.la)return;trial.la=e.aid;if(b===trial.t.mv[trial.k]){trial.k++;if(trial.k===trial.t.mv.length){trial.clear=1;return'clear'}return'ok'}trial.k=b===trial.t.mv[0]?1:0},
  tick(G){if(trial.clear)trial.clear++;const d=G.f[1];if(!trial.clear&&trial.k&&isFree(d))trial.k=0}};
