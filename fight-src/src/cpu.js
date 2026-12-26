/* COM。考えには乱数を使ってよい（COM を動かす端末だけが考えて、入力として渡す）。
   勝つためでなく 楽しませるため：弱いほど 見てから動くのが遅く、守りの間ちがいが多く、攻めの間を空ける。
   前は f・後ろは b で書いた「台本」を q に入れて 1コマずつ出す。 */
import{CH,L,R,U,D,P1,P2,P3,K1,K2,K3,SP,TH,IM,PA,AS,SLV,SMAX,WALL,isFree}from'./sim.js';
const AN=.16;const d0=(p,o)=>Math.abs(p.x-o.x);const HBR=600,F=1<<20,B=1<<21; // 前・後ろ（向きが決まってから 左右にする）
export const newCpu=lv=>({lv:Math.floor(lv),lf:lv%1?lv:null,rr:0,q:[],t:20,keep:0,seen:0,hot:0,air:0,pl:0,an:0,ah:0,mood:0,moodT:0,last:'',h:{jp:0,lo:0,hi:0,wa:0,wb:0,wj:0,thr:0,st:'',up:-1,sd:0}});
/* 達人だけ：相手の くせを おぼえる（古い くせは だんだん 忘れる）。
   jp とぶ・lo/hi しゃがみ/立ちで守る・起きあがりに wa なぐる/wb 守る/wj とぶ */
const add=(h,k,ks)=>{for(const q of ks)h[q]*=.86;h[k]+=1},W3=['wa','wb','wj'],rate=(h,k,ks)=>{let n=0;for(const q of ks)n+=h[q];return n<1.5?1/ks.length:h[k]/n};
function habit(h,o){const st=o.st;if(h.up>=0&&++h.up>0){const k=st==='atk'?'wa':st==='jump'?'wj':h.up>16?'wb':'';if(k){add(h,k,W3);h.up=-1}else if(st==='hit'||st==='air'||st==='thrown'){add(h,'wb',W3);h.up=-1}}
  if(st!==h.st){if((h.st==='up'||h.st==='down')&&st!=='up'&&st!=='down')h.up=0;if(st==='jump')h.jp=Math.min(6,h.jp+1);if(st==='block')add(h,o.lo?'lo':'hi',['lo','hi']);h.st=st}h.jp*=.9985}
const EZ=globalThis.__ez||[.4,2,50,.5];   // 手を ゆるめる：はじめの量・リードの きき方・待つ コマ・手を 止める 割合
export function cpu(S,i,m,rnd=Math.random){if(m.lf!=null&&--m.rr<0){m.rr=45;m.lv=Math.min(3,Math.floor(m.lf)+(rnd()<m.lf%1?1:0))}   // 段の 間の 強さ：0.75秒ごとに どちらかの段で 考える
  const p=S.f[i],o=S.f[1-i];if(S.ph!=='fight'){m.q=[];return 0}
  const fx=v=>{let r=v&~(F|B);if(v&F)r|=p.f>0?R:L;if(v&B)r|=p.f>0?L:R;return r},lv=m.lv,hit=x=>rnd()<x;
  if(S.stop>0&&!m.q.length)return fx(m.keep&(B|D));
  const run=(...a)=>{m.q=a.flatMap(z=>Array.isArray(z)?Array(z[1]).fill(z[0]):[z]);return fx(m.q.shift())};
  const h=m.h;if(lv===3)habit(h,o,p);
  // 必殺の 弱・強：人と 同じ コマンド入力で うち分ける。kk＝5つ目の 必殺技（弱・中・強）
  const str=()=>lv<1||hit(.5)?0:hit(.5)?P1:P3,sp=k=>{const b=str();return!b?run(SP|({f:F,d:D,b:B}[k]||0)):k==='n'?run(D,D|F,F|b):k==='f'?run(D,D|B,B|b):k==='d'?run(F,0,D,D|F|b):run(SP|B)},kk=()=>run(SP|(hit(.4)?K2:hit(.5)?K1:K3));
  // あせり an（0〜1）：つづけて 打たれる・投げられると たまり、間が あくと しずまる。壁ぎわと 体力わずかは 底上げ。守りが おくれ、まちがえ、あわてて 手を出す（攻めきった 人への ごほうび）。達人ほど うごじない
  if((p.st==='hit'||p.st==='thrown'||p.st==='fly')&&(m.ah!==p.st+p.hp)){m.an=Math.min(1,m.an+AN);m.ah=p.st+p.hp}m.an=Math.max(0,m.an-(o.st==='hit'?.012:d0(p,o)>2200?.006:.0022));
  const an=Math.min(1,m.an+(p.hp<CH[p.c].hp*.22?.2:0)+(Math.abs(p.x)>WALL-500?.15:0))*[.7,.765,.742,.45][lv];
  // 「よわい」だけ：勝っているほど 手を ゆるめる ez（0〜1）。すぐ 次を 出さず、立ったまま ようすを 見て、守りも おくれる。画面には 出さない。
  // はじめての人の まね（test/nov.mjs）で 1ラウンド 1〜3割しか 勝てなかったため。負けている時は ふつうに もどるので、あっさり たおれる だけには ならない
  const ez=lv?0:Math.max(0,Math.min(1,EZ[0]+EZ[1]*(p.hp/CH[p.c].hp-o.hp/CH[o.c].hp)));
  const mv=CH[p.c].mv,d=Math.abs(p.x-o.x),free=isFree(p),om=o.st==='atk'?CH[o.c].mv[o.mv]:null,z=!!mv.n.proj,gr=mv.f.gr,ct=mv.b.ct,bars=p.bo?0:p.dg/1000;
  // 投げぬけ
  if(p.st==='thrown'&&p.t===4&&hit([.12,.269,.385,0.75][lv]))return TH;
  // 当たったのを見てから つなぐ
  if(p.st==='atk'&&p.conn===2&&p.t>=mv[p.mv].su&&!m.q.length){const id=p.aid;if(m.hot!==id){m.hot=id;const c=mv[p.mv];if(hit([.2,.46,.625,0.97][lv])){
      if(!m.pl){const a=rnd();m.pl=a<.42?1:a<.68?2:3}   // 超必殺：何本まで ためるかを 毎回 きめる（いつも 1本で 使うと 奥義も 2本めも 見られない）
      if((c.c||c.sp)&&!c.sa&&S.sg[i]>=SMAX&&(lv===3||hit(.7))){m.pl=0;return run(SP|P3|D)}
      // つなげ技：中が 当たったら 中（→強）。強いほど よく つなぐ
      if(p.mv==='m'&&hit(.38))return run(P2,0,0,0,0,0,0,mv.td?P3:0,0,0,mv.td?P3:0);
      if(c.c){if(bars>=4.5&&lv&&hit(.35)&&p.mv!=='l')return run([PA|F,3],[0,9],0,P2,[0,10],P2);if(c.ch&&d<1150&&hit(.55))return run([0,3],P1);
        if(m.pl<3&&S.sg[i]>=m.pl*SLV&&hit(.45)){const b=S.sg[i]>=2*SLV?B:0;m.pl=0;return run(SP|P3|b)}const od=bars>3.5&&hit(.35),k=gr||ct||hit(.4)?0:mv.f.thru&&!od?(d<1050?D:B):F;return run(od?AS|SP|k:SP|k)}}}}
  if(p.st==='atk'&&p.conn===1&&mv[p.mv].c&&m.hot!==p.aid){m.hot=p.aid;if(z&&hit(.25*Math.min(lv,2)))return run(SP)}
  if(p.st==='rush'){if(p.t>7&&(d<1700||p.t>20)&&!m.q.length)return run(hit(.55)?P2:hit(.5)?D|P2:hit(.5)?TH:P3);if(m.q.length)return fx(m.q.shift());return 0}
  if(p.st==='jump'){if(CH[p.c].air&&!m.air&&p.y>500&&d>700&&d<2300&&hit([.02,.04,.054,0.1][lv])){m.air=1;m.q=[];return SP}if(!m.air&&p.vy<-40&&d<1500){m.air=1;m.q=[];const a=rnd();return a<.55?P3:a<.72?K1:a<.88?K2:P2}return m.q.length?fx(m.q.shift()):0}m.air=0;
  // 守り：相手の攻撃が見えてから（強さで 遅れと 正かく さが変わる）
  const shot=S.pr.find(s=>s.o!==i&&(CH[S.f[s.o].c].mv[s.mv].proj.stop?Math.abs(s.x-p.x)<520:Math.abs(s.x-p.x)<1500&&Math.sign(p.x-s.x)===Math.sign(s.vx))),delay=(om&&om.su>=14&&!shot?[22,19,18,12][lv]:[15,12,10,4][lv])+(an*5|0);   // 大きく ふりかぶる技は 人が 見て 動ける 速さで（前は 4〜5コマ＝0.08秒で インパクトを 返していた）。速い技は「読み」の かわり
  const near=om&&om.box&&o.t<om.su+om.ac&&d<Math.min(om.box[1],3000)+(om.mv?om.mv[2]*12:0)+500,id=near?o.aid:shot?-shot.aid:0;
  if(id&&(free||p.st==='block')&&m.seen!==id&&(shot||o.t>=Math.min(delay,om.su-2))){m.seen=id;m.q=[];
    if(near&&o.mv==='im'&&bars>=1&&hit([.15,.378,.543,0.9][lv]))return run(IM);
    // 当て身：立ちの攻撃が とどく直前に 取る（強いほど よく取る。ただし 弱い段でも たまに 見せ場を つくる）
    if(ct&&near&&om&&!om.sa&&om.lv!=='l'&&om.su-o.t>1&&hit([.16,.264,.34,.60][lv]))return run(bars>3.5&&hit(.3)?AS|SP|B:SP|B);
    if(shot&&ct&&lv&&d<2300&&hit([0,.13,.225,.5][lv]))return run(SP);   // 弾は 寸勁の ふみこみで くぐる
    if(shot&&gr&&lv&&hit([0,.195,.302,0.6][lv]))return run(SP);   // つっぱりで 弾を はじきながら 前へ
    if(shot&&lv&&hit(.3))return z||ct?run([U|F,4]):hit(.5)?run(SP|B):run([U|F,4]);
    if(hit([.42,.621,.722,0.97][lv]*(1-an*.35)*(1-ez*.5))){const low=om&&om.lv==='l',ov=om&&om.lv==='o';let g=B;if(low){if(hit([.45,.645,.752,0.95][lv]))g|=D}else if(!ov||!hit([.4,.53,.642,0.9][lv]))g|=hit(.75)?D:0;
      if(lv&&bars>2.5&&hit(.14*Math.min(lv,2)))return run([PA,16]);m.keep=g;m.t=14+rnd()*10|0;return run([g,(om?Math.max(4,om.su+om.ac-o.t):18)+6])}}
  if(p.st==='block'){if(!m.q.length&&lv>=2&&bars>3.5&&hit(.01))return IM|fx(F);return m.q.length?fx(m.q.shift()):fx(m.keep&(B|D)||(hit([.5,.695,.784,0.96][lv])?B|D:0))}
  // 対空・スキへの反撃
  if(free&&o.y>330&&(o.st==='jump'||om?.air)&&d<1300&&o.vy<40&&hit([.02,.066,.148,.26][lv]+(lv===3?Math.min(.35,h.jp*.12):0)))return run(SP|D);
  if(free&&om&&!om.air&&o.t>om.su+om.ac+2&&om.re-(o.t-om.su-om.ac)>6&&hit([.05,.135,.245,0.8][lv])){if(lv===3&&S.sg[i]>=SMAX&&om.re-(o.t-om.su-om.ac)>mv.s3.su+3&&d<(mv.s3.gr?mv.s3.gr[0]:mv.s3.box[1]+HBR))return run(SP|P3|D);   // 達人：大きな スキには 奥義で おしおき
    if(d<1450)return run(P2);if(d<2100&&!mv.f.proj)return run(gr?SP:SP|F);if(d<1850&&mv.f.proj&&om.re-(o.t-om.su-om.ac)>10)return run(D|P3)}
  // お祭りの 花火玉：相手がわへ なぐりとばす。もうすぐ はれつするなら はなれる
  if(free&&S.bm&&S.bm.y<900){const b=S.bm,e=(b.x-p.x)*p.f,q=240-b.t;if(b.o===1-i&&b.vx&&Math.abs(b.x-p.x)<1500&&hit([.03,.076,.137,.3][lv]))return run([B,14]);if(q<60&&Math.abs(b.x-p.x)<1300&&hit(.2))return run([b.x>p.x===p.f>0?B:F,10]);if(e>150&&e<1000&&hit([.02,.04,.061,.14][lv]))return run(P2);if(e>=1000&&e<2600&&q>90&&hit([.01,.017,.025,.05][lv]))return run([F,12])}
  if(m.q.length)return fx(m.q.shift());
  if(!free)return 0;
  // 目の前に 残っている 狐火：歩いて 当たりに いかない。とびこす・消えるまで 待つ・守りながら すすむ
  const lf=S.pr.find(s=>s.o!==i&&CH[S.f[s.o].c].mv[s.mv].proj.stop&&(s.x-p.x)*p.f>0&&Math.abs(s.x-p.x)<1250);
  if(lf&&lv&&Math.abs(lf.x-p.x)<(d+300)&&m.t<=0&&hit([0,.5,.75,.95][lv])){const r=rnd();if(r<.32&&d>1300)return run([U|F,4]);if(r<.45&&ct)return run(SP);if(r<.75){m.keep=0;m.t=10+rnd()*14|0;return 0}m.t=12;m.keep=B;return fx(B)}
  // コハク：狐火を 置いて 前に 出る。火が 残っている間に すりぬけて はさむ
  if(mv.f.thru&&S.pr.some(s=>s.o===i)&&o.y<=0&&d<1700&&hit([.004,.010,.016,.03][lv])){const r=rnd();return r<.40?run(bars>3.5&&hit(.4)?AS|SP|F:SP|F):r<.58?run(D,D|B,B|P1):r<.8?run([F,8],TH):run(D|P2)}
  // つかみ技の相手には 近くで じっとしない：とぶ・下がる・先になぐる
  const og=CH[o.c].mv.f.gr;if(og&&d<og[0]+260&&isFree(o)&&hit([.02,.04,.057,0.1][lv])){const r=rnd();return r<.30?run([U|B,4]):r<.42?run([U|F,4]):r<.58?run([B,2],0,0,[B,2]):r<.8?run(P1):run(D|P2)}
  // つかみ技の使い手：近づいたら つかむ。遠ければ とにかく つめる
  if(gr&&d<gr[0]-120&&o.y<=0&&(o.st==='idle'||o.st==='crouch'||o.st==='pg'||o.st==='parry'||/^walk/.test(o.st))&&hit([.008,.014,.019,0.034][lv]))return S.sg[i]>=SMAX&&hit(.5)?run(SP|P3|D):run(bars>3.5&&hit(.4)?AS|SP|F:SP|F);
  if(an>.45&&d<1500&&hit((an-.4)*.07))return hit(.5)?run(P2):hit(.5)?run(P1):sp('d');   // あわてて 手を 出す（読めば 大きな スキ）
  if(m.t-->0)return fx(m.keep);
  // 気分：攻める／待つ が 数秒ごとに入れかわる
  if(m.moodT--<=0){m.mood=rnd()<(z?.5:.75)?1:0;m.moodT=8+rnd()*10|0}
  const r=rnd(),wait=n=>{m.t=([20,12,9,3][lv])+rnd()*n+ez*EZ[2]|0},go=(k,n)=>{m.keep=k;wait(n);return fx(k)},down=o.st==='down'||o.st==='up';
  if(ez&&hit(ez*EZ[3])){m.keep=0;wait(24);return 0}
  // 達人：起きあがりに くせを ねらう（守る人は 投げ、なぐる人は 守って反撃、とぶ人は 落とす）
  // コハク：ころばせた 相手の 足もとへ 狐火を 置く（起きあがりに 重なる）
  if(mv.f.thru&&o.st==='down'&&d<2000&&!S.pr.some(s=>s.o===i)&&hit([0,.05,.12,.5][lv]))return run(SP);
  if(lv===3&&down){if(d>820)return go(F,3);const k=o.aid*1e4+p.aid;if(o.st==='up'&&h.sd!==k){h.sd=k;const b=rate(h,'wb',W3),a=rate(h,'wa',W3);return r<b*.85?run([0,9],TH):r<b*.85+a*.8?run([B|D,24]):run([0,6],D|P2)}return 0}
  if(lv===3&&!mv.f.proj&&d<1250&&r<.12&&(o.st==='block'||o.st==='crouch'||o.st==='walkB')){const lo=rate(h,'lo',['lo','hi']);if(Math.abs(lo-.5)>.15&&hit(.75))return run(lo>.5?F|P2:D|P1)}   // しゃがんで守る人には 中段、立って守る人には 下段。守っている時だけ（いつでも出すと 中段が遅くて なぐり負ける。2026-12-25）
  // 遠くで戦う型（ワダツ）の達人：立って守る人・歩いてくる人には 下の弾、中くらいの間合いは しっぽ。（近くの くせ読みは 小技が遅くて 逆に負けるので しない。2026-12-25 に 700試合で確かめた）
  if(lv===3&&mv.f.proj&&!down){const lo=rate(h,'lo',['lo','hi']),jp=h.jp>1.5;if(d>2400&&r<.45){m.keep=0;wait(20);return run(hit(jp?.25:.35+.4*(1-lo))?SP|F:SP)}
    if(d>1450&&d<1950&&r<.30)return run(hit(.5)?D|P3:P3)}
  if(down&&d>1000)return go(F,8);
  if(d>2400){if(z&&r<(m.mood?.25:.5)){m.keep=0;wait(26);return mv.f.proj&&hit(.5)?sp('f'):sp('n')}if(lv&&bars>4&&r>.93)return run([PA,3],PA|F,0);if(!z&&r>.88&&d<3400)return run(SP|F);if(r>.8)return run([U|F,4]);if(r>.72)return run([F,2],0,0,[F,2]);return m.mood||r<.45?go(F,16):go(r<.6?B:0,14)}
  if(d>1500){if(r<.36)return go(F,10);if(r<.52)return go(B,9);if(r<.62)return mv.f.proj?(r<.55?run(SP|F):r<.59?run(P3):run(SP|B)):z||ct&&hit(.7)?sp('n'):sp(lv===3&&mv.f.thru?hit(.5)?'n':'b':!ct&&hit(.15)?'b':'f');if(r<.72)return run([U|F,4]);if(lv&&bars>3&&r<.8)return run([PA,3],PA|F,0);if(r>.97&&bars>2)return run(IM);return go(0,8)}
  if(d>1150){if(r<.28)return go(F,6);if(r<.42)return go(B|(hit(.5)?D:0),12);if(r<.56)return run(D|P2);if(r<.60)return run(K2);if(r<.66)return run(P3);if(r<.72)return run(F|P3);if(r<.77)return run(B|P3);if(r<.82)return run(F|P2);if(r<.88)return mv.f.proj||!ct&&hit(.35)?sp('b'):sp(ct&&hit(.7)||lv===3&&mv.f.thru&&hit(.75)?'n':'f');if(r<.94&&d<(mv.k.box?.[1]||1200)+HBR-250)return kk();return go(0,6)}
  m.keep=0;wait(12);if(o.st==='parry'||r<.14)return run([F,3],TH);if(r<.33)return run(P1);if(r<.4)return run(K1);if(r<.55)return run(D|P1);if(r<.66)return run(P2);if(r<.70)return run(K2);if(r<.73)return run(hit(.5)?F|P3:B|P3);if(r<.78)return run(F|P2);if(r<.83)return run(D|P3);return go(B|D,14)}
