/* COM。考えには乱数を使ってよい（COM を動かす端末だけが考えて、入力として渡す）。
   勝つためでなく 楽しませるため：弱いほど 見てから動くのが遅く、守りの間ちがいが多く、攻めの間を空ける。
   前は f・後ろは b で書いた「台本」を q に入れて 1コマずつ出す。 */
import{CH,L,R,U,D,P1,P2,P3,SP,TH,IM,PA,AS,SLV,SMAX,isFree}from'./sim.js';
const F=1<<20,B=1<<21; // 前・後ろ（向きが決まってから 左右にする）
export const newCpu=lv=>({lv,q:[],t:20,keep:0,seen:0,hot:0,air:0,mood:0,moodT:0,last:''});
export function cpu(S,i,m,rnd=Math.random){const p=S.f[i],o=S.f[1-i];if(S.ph!=='fight'){m.q=[];return 0}
  const fx=v=>{let r=v&~(F|B);if(v&F)r|=p.f>0?R:L;if(v&B)r|=p.f>0?L:R;return r},lv=m.lv,hit=x=>rnd()<x;
  if(S.stop>0&&!m.q.length)return fx(m.keep&(B|D));
  const run=(...a)=>{m.q=a.flatMap(z=>Array.isArray(z)?Array(z[1]).fill(z[0]):[z]);return fx(m.q.shift())};
  const mv=CH[p.c].mv,d=Math.abs(p.x-o.x),free=isFree(p),om=o.st==='atk'?CH[o.c].mv[o.mv]:null,z=!!mv.n.proj,gr=mv.f.gr,bars=p.bo?0:p.dg/1000;
  // 投げぬけ
  if(p.st==='thrown'&&p.t===4&&hit([.12,.35,.6][lv]))return TH;
  // 当たったのを見てから つなぐ
  if(p.st==='atk'&&p.conn===2&&p.t>=mv[p.mv].su&&!m.q.length){const id=p.aid;if(m.hot!==id){m.hot=id;const c=mv[p.mv];if(hit([.2,.6,.93][lv])){
      if((c.c||c.sp)&&!c.sa&&S.sg[i]>=SMAX&&hit(.7))return run(SP|P3|D);
      if(c.c){if(bars>=4.5&&lv&&hit(.35)&&p.mv!=='l')return run([PA|F,3],[0,9],0,P2,[0,10],P2);if(c.ch&&d<1150&&hit(.55))return run([0,3],P1);
        if(S.sg[i]>=SLV&&S.sg[i]<2*SLV&&hit(.3))return run(SP|P3);const k=gr||hit(.4)?0:F;return run(bars>3.5&&hit(.35)?AS|SP|k:SP|k)}}}}
  if(p.st==='atk'&&p.conn===1&&mv[p.mv].c&&m.hot!==p.aid){m.hot=p.aid;if(z&&hit(.25*lv))return run(SP)}
  if(p.st==='rush'){if(p.t>7&&(d<1700||p.t>20)&&!m.q.length)return run(hit(.55)?P2:hit(.5)?D|P2:hit(.5)?TH:P3);if(m.q.length)return fx(m.q.shift());return 0}
  if(p.st==='jump'){if(CH[p.c].air&&!m.air&&p.y>500&&d>700&&d<2300&&hit([.02,.05,.08][lv])){m.air=1;m.q=[];return SP}if(!m.air&&p.vy<-40&&d<1500){m.air=1;m.q=[];return P3}return m.q.length?fx(m.q.shift()):0}m.air=0;
  // 守り：相手の攻撃が見えてから（強さで 遅れと 正かく さが変わる）
  const shot=S.pr.find(s=>s.o!==i&&Math.abs(s.x-p.x)<1500&&Math.sign(p.x-s.x)===Math.sign(s.vx)),delay=[15,9,5][lv];
  const near=om&&om.box&&o.t<om.su+om.ac&&d<Math.min(om.box[1],3000)+(om.mv?om.mv[2]*12:0)+500,id=near?o.aid:shot?-shot.aid:0;
  if(id&&(free||p.st==='block')&&m.seen!==id&&(shot||o.t>=Math.min(delay,om.su-2))){m.seen=id;m.q=[];
    if(near&&o.mv==='im'&&bars>=1&&hit([.15,.5,.85][lv]))return run(IM);
    if(shot&&gr&&lv&&hit([0,.3,.5][lv]))return run(SP);   // つっぱりで 弾を はじきながら 前へ
    if(shot&&lv&&hit(.3))return z?run([U|F,4]):hit(.5)?run(SP|B):run([U|F,4]);
    if(hit([.4,.72,.92][lv])){const low=om&&om.lv==='l',ov=om&&om.lv==='o';let g=B;if(low){if(hit([.45,.75,.95][lv]))g|=D}else if(!ov||!hit([.4,.6,.85][lv]))g|=hit(.75)?D:0;
      if(lv&&bars>2.5&&hit(.14*lv))return run([PA,16]);m.keep=g;m.t=14+rnd()*10|0;return run([g,(om?Math.max(4,om.su+om.ac-o.t):18)+6])}}
  if(p.st==='block'){if(!m.q.length&&lv===2&&bars>3.5&&hit(.01))return IM|fx(F);return m.q.length?fx(m.q.shift()):fx(m.keep&(B|D)||(hit([.5,.8,.95][lv])?B|D:0))}
  // 対空・スキへの反撃
  if(free&&o.y>330&&(o.st==='jump'||om?.air)&&d<1300&&o.vy<40&&hit([.02,.09,.3][lv]))return run(SP|D);
  if(free&&om&&!om.air&&o.t>om.su+om.ac+2&&om.re-(o.t-om.su-om.ac)>6&&hit([.05,.18,.45][lv])){if(d<1450)return run(P2);if(d<2100)return run(gr?SP:SP|F)}
  if(m.q.length)return fx(m.q.shift());
  if(!free)return 0;
  // つかみ技の相手には 近くで じっとしない：とぶ・下がる・先になぐる
  const og=CH[o.c].mv.f.gr;if(og&&d<og[0]+260&&isFree(o)&&hit([.02,.05,.09][lv])){const r=rnd();return r<.30?run([U|B,4]):r<.42?run([U|F,4]):r<.58?run([B,2],0,0,[B,2]):r<.8?run(P1):run(D|P2)}
  // つかみ技の使い手：近づいたら つかむ。遠ければ とにかく つめる
  if(gr&&d<gr[0]-120&&o.y<=0&&(o.st==='idle'||o.st==='crouch'||o.st==='pg'||o.st==='parry'||/^walk/.test(o.st))&&hit([.008,.018,.028][lv]))return S.sg[i]>=SMAX&&hit(.5)?run(SP|P3|D):run(bars>3.5&&hit(.4)?AS|SP|F:SP|F);
  if(m.t-->0)return fx(m.keep);
  // 気分：攻める／待つ が 数秒ごとに入れかわる
  if(m.moodT--<=0){m.mood=rnd()<(z?.5:.75)?1:0;m.moodT=8+rnd()*10|0}
  const r=rnd(),wait=n=>{m.t=([20,8,3][lv])+rnd()*n|0},go=(k,n)=>{m.keep=k;wait(n);return fx(k)},down=o.st==='down'||o.st==='up';
  if(down&&d>1000)return go(F,8);
  if(d>2400){if(z&&r<(m.mood?.25:.5)){m.keep=0;wait(26);return SP}if(lv&&bars>4&&r>.93)return run([PA,3],PA|F,0);if(!z&&r>.88&&d<3400)return run(SP|F);if(r>.8)return run([U|F,4]);if(r>.72)return run([F,2],0,0,[F,2]);return m.mood||r<.45?go(F,16):go(r<.6?B:0,14)}
  if(d>1500){if(r<.36)return go(F,10);if(r<.52)return go(B,9);if(r<.62)return z?run(SP):run(SP|F);if(r<.72)return run([U|F,4]);if(lv&&bars>3&&r<.8)return run([PA,3],PA|F,0);if(r>.97&&bars>2)return run(IM);return go(0,8)}
  if(d>1150){if(r<.28)return go(F,6);if(r<.42)return go(B|(hit(.5)?D:0),12);if(r<.62)return run(D|P2);if(r<.76)return run(P3);if(r<.82)return run(F|P2);if(r<.88)return run(SP|F);return go(0,6)}
  m.keep=0;wait(12);if(o.st==='parry'||r<.14)return run([F,3],TH);if(r<.4)return run(P1);if(r<.55)return run(D|P1);if(r<.72)return run(P2);if(r<.78)return run(F|P2);if(r<.83)return run(D|P3);return go(B|D,14)}
