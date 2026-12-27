/* 姿勢。どの骨組みでも同じように動くように「手足の先の位置」で書く（骨の名前や向きに よらない）。
   前=f 上=u 左=s。手は 肩から 腕の長さを1、足と腰は 足もとの中心から 脚の長さを1 とする。向きは 四元数。
   もとは ぜんぶ 本物の人の動きの記録（clip.js）。記録に そのままの形が ない技は、記録の「上半身」と「下半身」を 組み合わせる。
   右向きのとき 奥が左手（前に出す手）、手前が右手。左向きのときは 左右を入れかえる（いつも胸が画面を向く）。 */
import{CH,THROW,thT,csOf}from'./sim.js';import{clip,CL}from'./clip.js';
export const e2q=(e)=>{const c1=Math.cos(e[0]/2),s1=Math.sin(e[0]/2),c2=Math.cos(e[1]/2),s2=Math.sin(e[1]/2),c3=Math.cos((e[2]||0)/2),s3=Math.sin((e[2]||0)/2);return[s1*c2*c3+c1*s2*s3,c1*s2*c3-s1*c2*s3,c1*c2*s3-s1*s2*c3,c1*c2*c3+s1*s2*s3]};
const ROT={hr:1,t:1,hd:1,fa:1,fb:1,cL:1,cR:1},slerp=(a,b,k)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1;const o=a.map((v,i)=>v+(b[i]*s-v)*k),l=Math.hypot(...o)||1;return o.map(v=>v/l)};
const mixA=(a,b,k,n)=>ROT[n]&&(a.length===4||b.length===4)?slerp(a.length===4?a:e2q(a),b.length===4?b:e2q(b),k):a.map((v,i)=>v+((b[i]||0)-v)*k);
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={};for(const n in a)o[n]=Array.isArray(a[n])?mixA(a[n],b[n],k,n):a[n]+((b[n]??a[n])-a[n])*k;return o}
const cl=v=>v<0?0:v>1?1:v,out=v=>1-(1-v)**3,io=v=>v*v*(3-2*v);
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
/* 部品の組みかえ */
const LOW=['h','hr','a','b','ka','kb','fa','fb'],ARM=['l','r','el','er','cL','cR','cl'];
const join=(U,L)=>{const o={...U};for(const n of LOW)o[n]=L[n];return o},arms=(L,A)=>{const o={...L};for(const n of ARM)o[n]=A[n];return o};
const tilt=(q,x,y=0,z=0)=>{const r=e2q([x,y,z]);return{...q,t:qm(r,q.t),cL:qm(r,q.cL),cR:qm(r,q.cR)}},head=(q,x,y=0)=>({...q,hd:qm(e2q([x,y,0]),q.hd)});
const up=(q,y,x=0)=>({...q,h:[q.h[0]+x,q.h[1]+y,q.h[2]]}),shift=(q,x)=>({...q,h:[q.h[0]+x,q.h[1],q.h[2]],a:[q.a[0]+x,q.a[1],q.a[2]],b:[q.b[0]+x,q.b[1],q.b[2]]}),reach=(q,f,u)=>({...q,l:[q.l[0]+f,q.l[1]+u,q.l[2]],r:[q.r[0]+f,q.r[1]+u,q.r[2]]});
/* くり返し：[a,a+len] を つなぎ目なしで回す（終わりの x コマは 次の はじまりと まぜる） */
const loop=(n,a,len,u,x=5,c)=>{u-=Math.floor(u);const f=u*len;return f>len-x?mix(clip(n,a+f,c),clip(n,a+f-len,c),(f-len+x)/x):clip(n,a+f,c)};
/* すり足：進んだ きょり d(m) で 記録のコマを決めるので 足が すべらない。k は 歩はば */
const shuf=(id,d,k)=>{const L=loop('shuf',6,29,d/(1.62*k)),m=(v)=>[v[0]*k,v[1]*(.6+.4*k),v[2]*.8],o=join(id,{...L,h:[L.h[0]*k,Math.min(-.03,L.h[1]+(1-k)*.36),L.h[2]],a:m(L.a),b:m(L.b)});o.hr=slerp(id.hr,L.hr,.45);return o};
/* 技： [場面, はじめのコマ, おわりのコマ, 当たりの順(省くと 最初の当たりだけ), 組みかえ]
   組みかえ：low 下半身だけ別の記録 [場面,はじめ,当たり,おわり]（full なら 背中も）／pre 前ぶれに別の記録 [場面,はじめ,おわり,割合]／dn 前かがみ・手を下へ／w 構えから入るコマ数／cr しゃがんでから もどる／sp まわる */
const AIR=['jmpf',22,33,46];
export const CM=[{l:['jabB',8,40],m:['gyaku',5,31],hp:['crossA',2,42],h:['mawashi',6,62],lk:['lowk',6,46],mk:['mae',6,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  dl:['lk1',10,34],dm:['lk3',4,30],dh:['lk2',4,44],fh:['oi',6,50],bh:['yoko',14,68],tc:['crossB',14,42],td:['upper',12,34,,{top:1}],fm:['axe',4,44,,{w:8}],
  jp:['jabB',10,36,,{low:AIR,dn:.55}],jmp:['gyaku',6,28,,{low:AIR,dn:.6}],jhp:['crossB',4,36,,{low:AIR,dn:.85}],jl:['kneeU',14,40],
  jh:['jkick',4,30],jmk:['jkick',6,30],f:['oi',6,50],k:['yoko',10,68],im:['swing',4,47],rv:['swing',12,47],s2:['ren',2,182,[0,1,2,3,4,5,6]],
  n:['push',8,46,,{low:['oi',4,29,50]}],s1:['push',8,46,,{low:['oi',4,29,50],hold:1}],d:['upper',5,30,,{rise:1,top:1}],s3:['gyaku',5,31],b:['yoko',26,48,,{whirl:1}]},
 {l:['jabA',9,38],m:['crossC',5,42],hp:['swing',9,47],lk:['lowk',6,46],mk:['maeL',5,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  h:['chop1',8,32,,{low:['oi',4,29,50],rch:[.4,.12]}],dl:['lk1',10,34],dm:['swing',9,47,,{low:['low1',10,41,49],dn:.55,cr:1}],dh:['slid',0,34,,{cr:1}],fm:['chop',2,40,,{low:['lun',12,52,68],rch:[.35,-.1]}],
  jp:['jabA',10,36,,{low:AIR,dn:.6}],jl:['jabA',10,36,,{low:AIR,dn:.75}],jmp:['crossC',6,38,,{low:AIR,dn:.7}],jh:['chop',8,34,,{low:AIR,dn:.2,rch:[.4,0]}],jhp:['chop',8,34,,{low:AIR,dn:.35,rch:[.4,0]}],
  fh:['crossA',4,40,,{low:['dive',10,31,37],rch:[.25,.2]}],bh:['swing',16,47,,{low:['low1',10,41,49],dn:.95,cr:1}],tc:['swing',20,47],td:['chop',12,40,,{low:['lun',12,52,68],rch:[.35,-.1]}],
  jmk:['jkick',6,30],k:['capo2',9,58],im:['crossB',2,42],rv:['crossB',4,42],n:['ren2',4,60,[0,1,2]],s1:['ren2',4,60,[0,1,2]],
  f:['chop',10,36,,{low:['dive',10,31,37],full:1,cr:1,rch:[.55,.55]}],d:['roar',28,100,,{low:['shuf',0,0,0],yaw:-.95,rch:[.75,-.45,-.75]}],b:['swing',14,47,,{pre:['under',4,34,.72],low:['under',34,49,62],dn:.35,cr:1}],
  s2:['ren2',4,60,[0,1,2],{pre:['dive',12,33,.8]}],s3:['chop',10,36,,{low:['dive',10,31,37],full:1,cr:1,rch:[.55,.55]}]},
 /* ツバキ */
 {l:['jabA',9,38],m:['maeL',5,50],h:['yoko',10,68],hp:['crossC',5,42],lk:['lowk',6,46],mk:['mae',6,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  dl:['lk1',10,34],dm:['lk3',4,30],dh:['lk2',4,44],fm:['axe',4,44,,{w:8}],jp:['jabA',10,36,,{low:AIR,dn:.55}],jmp:['crossC',6,38,,{low:AIR,dn:.6}],jhp:['crossA',4,40,,{low:AIR,dn:.85}],jl:['kneeU',14,40],
  fh:['mae',6,50],bh:['kneeU',14,40],tc:['mawashi',24,62],
  jh:['jkick',4,30],jmk:['jkick',6,30],a:['jkick',6,30,,{hold:1,fold:1}],n:['yoko',10,68,[0,0,0,0,0,0,0]],f:['kneeU',10,44],d:['jkick',2,30,,{top2:1}],b:['slid',0,34,,{cr:1}],k:['capo2',9,58],
  im:['swing',4,47],rv:['swing',12,47],s1:['mae',6,50,[0,0,0,0,0,0,0]],s2:['capo2',9,58,[0,0,0,0,0,0],{whirl:1}],s3:['yoko',10,68]},
 /* ゴウザン */
 {l:['jabB',8,40],m:['crossC',5,42],h:['swing',4,47],hp:['push',8,46,,{low:['oi',4,29,50]}],lk:['lowk',6,46],mk:['maeL',5,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  dl:['lk1',10,34],dm:['swing',9,47,,{low:['low1',10,41,49],dn:.55,cr:1}],dh:['lk2',4,44],fm:['chop',2,40,,{low:['lun',12,52,68],rch:[.35,-.1]}],
  jp:['jabB',10,36,,{low:AIR,dn:.6}],jl:['jabB',10,36,,{low:AIR,dn:.75}],jmp:['crossC',6,38,,{low:AIR,dn:.7}],jhp:['chop',8,34,,{low:AIR,dn:.35,rch:[.4,0]}],jh:['chop',8,34,,{press:1}],jmk:['jkick',6,30],
  fh:['push',8,46,,{bite:1}],bh:['push',8,46,,{low:['axe',14,64,84]}],tc:['chop1',14,44],
  n:['push',8,46,[0,0,0,0,0,0],{low:['oi',4,29,50]}],f:['push',8,46],d:['upper',5,34,,{top:1}],b:['chop',2,40,,{low:['axe',4,30,44],rch:[.1,-.35],cr:1}],k:['swing',4,47,,{lar:1,hold:1}],im:['crossB',2,42],rv:['crossB',4,42],
  s1:['swing',4,47,,{lar:1,hold:1}],s2:['chop',2,40,,{low:['axe',4,30,44],rch:[.1,-.35],cr:1,hold:1}],s3:['push',8,46]},
 /* ワダツ：tail＝体を1回まわして しっぽで打つ [腰の沈み, しっぽの上げ下げ, ふみこみ]／bite＝口で かむ・水をはく */
 {l:['jabB',8,40],m:['crossC',5,42],h:['swing',4,47,,{tail:[.35,.10,.55,.40]}],hp:['push',8,46,,{bite:1}],lk:['lowk',6,46],mk:['maeL',5,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  dl:['lk1',10,34],dm:['swing',9,47,,{low:['low1',10,41,49],dn:.55,cr:1}],dh:['swing',4,47,,{tail:[1,-.34,.52,-.42],cr:1}],fm:['chop',2,40,,{low:['lun',12,52,68],rch:[.35,-.1]}],
  jp:['jabB',10,36,,{low:AIR,dn:.6}],jl:['jabB',10,36,,{low:AIR,dn:.75}],jmp:['crossC',6,38,,{low:AIR,dn:.7}],jh:['chop',8,34,,{low:AIR,dn:.2,rch:[.4,0]}],jhp:['chop',8,34,,{low:AIR,dn:.35,rch:[.4,0]}],jmk:['jkick',6,30],
  fh:['push',8,46,,{bite:1}],bh:['swing',4,47,,{tail:[.45,.80,.36,.31]}],tc:['swing',4,47,,{tail:[.40,.05,.35,.20]}],
  n:['push',8,46,,{spit:1}],f:['push',8,46,,{spit:2,cr:1}],s1:['push',8,46,,{spit:2,hold:1}],d:['swing',4,47,,{tail:[.55,.85,.36,.31]}],b:['swing',4,47,,{tail:[1,-.34,.66,-.42],cr:1}],k:['swing',4,47,,{tail:[.45,.05,.28,.34]}],
  im:['crossB',2,42],rv:['crossB',4,42],s2:['swing',4,47,,{tail:[.55,.0,.42,.20]}],s3:['push',8,46]},
 /* ゲンサイ：手のひらと 手刀。大ぶりは しない */
 {l:['jabA',8,40],m:['push',8,46],h:['chop1',8,44],hp:['oi',4,50],lk:['lowk',6,46],mk:['mae',6,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  dl:['lk1',10,34],dm:['lk3',4,40],dh:['lk2',4,44],fm:['chop',8,44],jp:['jabB',10,36,,{low:AIR,dn:.6}],jl:['under',10,34,,{low:AIR}],jmp:['crossC',6,38,,{low:AIR,dn:.7}],jhp:['chop',8,34,,{low:AIR,dn:.35,rch:[.4,0]}],jh:['jkick',6,30],jmk:['jkick',6,30],
  fh:['push',8,46,,{low:['lun',12,52,68]}],bh:['oi',10,50,,{pre:['par',10,40,.6]}],tc:['gyaku',14,31],
  n:['gyaku',5,50],d:['upper',5,34,,{top:1}],f:['chop',8,44],k:['mae',6,50],im:['crossB',2,42],rv:['crossB',4,42],
  s1:['ren',6,48,[0,1,0,1,0]],s2:['push',8,46],s3:['push',8,46]},
 /* コハク：som＝体ごとの 宙返り（1 前まわり・-1 後ろまわり）、slip＝低く すりぬけてから 打つ */
 {l:['jabA',9,38],m:['crossC',5,42],h:['swing',4,47,,{tail:[.35,.10,.30,.40]}],hp:['swing',9,47],lk:['lowk',6,46],mk:['mae',6,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  dl:['lk1',10,34],dm:['swing',9,47,,{low:['low1',10,41,49],dn:.55,cr:1}],dh:['swing',4,47,,{tail:[1,-.34,.30,-.42],cr:1}],fm:['axe',4,44,,{w:8}],
  jp:['jabA',10,36,,{low:AIR,dn:.6}],jl:['jabA',10,36,,{low:AIR,dn:.75}],jmp:['crossC',6,38,,{low:AIR,dn:.7}],jh:['chop',8,34,,{low:AIR,dn:.2,rch:[.4,0]}],jhp:['chop',8,34,,{low:AIR,dn:.35,rch:[.4,0]}],jmk:['jkick',6,30],
  fh:['swing',4,47,[0,0],{tail:[.35,.10,.30,.40]}],bh:['crossA',4,42,,{low:['hop',10,40,60]}],tc:['swing',20,47],td:['jkick',8,30,,{top2:1}],
  n:['push',8,46],f:['swing',9,47,,{slip:1}],d:['jkick',2,30,,{som:-1}],b:['swing',4,47,,{tail:[1,-.34,.45,-.42],cr:1}],k:['axe',4,44,,{som:1}],im:['crossB',2,42],rv:['crossB',4,42],
  s1:['ren2',4,60,[0,1,2]],s2:['push',8,46,,{low:['oi',4,29,50]}],s3:['chop',10,36,,{low:['dive',10,31,37],full:1,cr:1,rch:[.55,.55]}]}];
/* しっぽ技：[回る角度, しっぽを ぴんと のばす強さ0〜1, 上げ下げ, ふみこみ]。当たる瞬間に 半回転＝しっぽが 相手を向く */
export function tailPose(p){if(p.st!=='atk')return null;const m=CH[p.c].mv[p.mv],op=CM[p.c][m.base]?.[4];if(!op?.tail)return null;const t=p.t,su=m.su,N=m.multi?m.multi[0]:1,g=m.multi?m.multi[1]:0,hit=su+Math.min(1,m.ac-1),PI=Math.PI,w=Math.max(3,Math.round(su*.45)),lh=hit+(N-1)*g,L=16,H=PI+op.tail[3];
  const a=t<w?-.45*io(cl(t/w)):t<hit?-.45+(H+.45)*((t-w)/(hit-w))**1.7:t<lh?H+(t-hit)/g*2*PI:H+(N-1)*2*PI+(2*PI-H)*io(cl((t-lh)/L));
  return[a,t<w?.35*t/w:t<lh+3?Math.min(1,.35+(t-w)/4):1-io(cl((t-lh-3)/14)),op.tail[1],op.tail[2]*(t<hit?((t+1)/(hit+1))**2:t<lh+3?1:1-io(cl((t-lh-3)/16)))]}
/* 口の開き 0〜1 */
/* 死の大回転：3回転（だんだん速く） */
export const rollOf=p=>{const r=p.st==='throw'&&p.gk&&CH[p.c].mv[p.gk].rl;if(!r)return 0;const k=cl((p.t-11)/(r+4));return 6*Math.PI*k*k*(1.6-.6*k)};
export function jawOf(p,clock){const br=.05+.04*Math.sin(clock*3.2);if(p.st==='atk'){const m=CH[p.c].mv[p.mv],op=CM[p.c][m.base]?.[4],t=p.t,su=m.su,e=su+m.ac;if(op?.bite)return t<su-2?cl(t/(su-3)):t<su+1?Math.max(0,1-(t-su+3)/3):.02;if(op?.spit)return t<su-3?.12:t<(m.beam?e:su+7)?.85:Math.max(.05,.85-(t-(m.beam?e:su+7))/8);if(m.gr)return t<su?1:.5;return m.big||m.sa?.55:.2}
  if(p.st==='throw')return p.gk?(p.t<8?1:.10):.3;if(/^(hit|fly|crumple|splat|break|thrown)$/.test(p.st))return .5;if(p.st==='win')return p.t>14&&p.t<74?.95*Math.min(1,(p.t-14)/8,(74-p.t)/10):br;if(p.st==='enter')return p.t>18&&p.t<48?.9*Math.min(1,(p.t-18)/6,(48-p.t)/8):br;return p.bo?.35+.15*Math.sin(clock*5.2):br}
const BEAST=CH.map(c=>!!c.beast);
/* 近くで当てた時は、手足の先が 相手の体を つきぬけないように そのぶん ふみこみを へらす。p.rg＝相手との きょり(m) */
const near=(p,m,t,su,end,T)=>{if(!p.rg||!m.box||m.air||m.beam)return 0;const k=t<su?((t+1)/su)**2:t<end?1:Math.max(0,1-(t-end)/Math.max(1,T-end));return Math.max(0,Math.min(.34,(m.box[1]/1000-p.rg+.10)/.87))*k};
/* 記録の動きで 技を出す。sim の「当たり始め」と 記録の「当たった瞬間」を ぴったり合わせて、間を のびちぢみさせる */
function clipAtk(p,m,cm,id,tiger,fit,CR){const[n,a,b,,op={}]=cm,seq=cm[3]||[0],H=CL[n].hit.length?CL[n].hit:[34],t=p.t,su=m.su,end=su+m.ac,T=end+(m.re||12),g=m.multi?m.multi[1]:m.ac,cl0=tiger?.35:/^(lowk|mae|yoko|jkick|mawashi|lk|axe)/.test(n)?.8:n==='push'?0:1,N=m.multi&&!op.hold?m.multi[0]:1,ht=k=>H[seq[k%seq.length]],F=k=>fit?.[m.base+(k%seq.length)]||0;let f,s=0,q;
  // しっぽ：腰を落とし、前かがみで くるりと まわる（腕は 体に引きつける）
  if(op.tail){const[a,k,,s]=tailPose(p),y=join(tilt(mix(id,CR,op.tail[0]),.30),mix(id,CR,op.tail[0])),mv=v=>[v[0]+s*Math.cos(a),v[1],v[2]+s*Math.sin(a)],z={...y,h:mv(y.h),a:mv(y.a),b:mv(y.b),l:[.28,-.42,.34],r:[.10,-.50,-.36],cl:.5},e=Math.min(1,k*1.6);return{...mix(op.cr&&t>su?CR:id,z,Math.max(e,t<su?io(cl(t/5)):0)),sp:a}}
  // かみつき・水はき：両うでを 後ろに引いて、頭から つっこむ
  if(op.bite||op.spit){const L=f=>clip('lun',f,cl0),b=op.spit===2,w0=b?tilt(CR,-.10):(z=>({...z,l:[z.l[0]-.3,z.l[1]-.1,z.l[2]+.3],r:[z.r[0]-.4,z.r[1],z.r[2]-.3],hd:qm(e2q([-.35,0,0]),id.hd)}))(up(tilt(id,-.34),-.06,-.14)),o=op.spit?(b?tilt(CR,.42):join(tilt(id,.26),L(34))):join(tilt(id,.62),L(46)),x={...o,l:[-.34,-.44,.46],r:[-.44,-.40,-.46],el:[-.5,.2,.6],er:[-.5,.2,-.6],cl:.3,hd:qm(e2q([b?.42:op.bite?.16:.10,0,0]),id.hd)},s=op.bite?F(0):0,y=op.hold&&t<end?up(x,-.012*(t%4<2?1:0),-.015*Math.sin(t)):x;
    const u=cl((t+1)/(su*.55)),v=cl((t-su*.55)/(su*.45)),r=io(cl((t-end-5)/Math.max(6,m.re-8)));return t<su?mix(mix(id,w0,out(u)),shift(y,s),v*v):t<end+5?shift(y,s):mix(shift(y,s),id,r)}
  const C_=(n,f)=>clip(n,f,cl0);
  // G：記録の f コマ目（下半身を 別の記録に かえる・手を下げる などを すませた形）
  const G=(f)=>{let o=clip(n,f,cl0);if(op.low){const[ln,x,y,z]=op.low,h0=ht(0),L=clip(ln,f<=h0?x+(y-x)*cl((f-a)/(h0-a)):y+(z-y)*cl((f-h0)/(b-h0)),cl0);o=op.full?arms(L,o):join(o,L)}if(op.dn)o=reach(op.full?o:tilt(o,op.dn*.7),0,-op.dn*.55);if(op.rch){const h0=ht(0),k=f<h0?io(cl(1-(h0-f)/9)):1-io(cl((f-h0-2)/(b-h0)*1.2)),[x,y,z]=op.rch;o={...o,l:[o.l[0]+x*k,o.l[1]+y*k,o.l[2]],r:[o.r[0]+(z??x)*k,o.r[1]+y*k,o.r[2]]}}if(op.top){const k=io(cl(1-Math.abs(f-ht(0))/12)),n=o.l[1]>o.r[1]?'l':'r';o={...o,[n]:[o[n][0]-.35*k,o[n][1]+.45*k,o[n][2]]}}if(op.yaw)o=head(tilt(o,0,op.yaw),0,0);return o};
  const pr=op.pre?Math.max(1,Math.round(su*op.pre[3])):0;
  if(t<4&&m.sa&&!m.air){q=mix(CR,G(a),t<1?.35:cl(t/4)*.65+.35)}
  else if(t<pr){q=clip(op.pre[0],op.pre[1]+(op.pre[2]-op.pre[1])*(t+1)/pr,cl0)}
  if(q);else if(t<su){const u=(t-pr+1)/(su-pr);f=a+(ht(0)-a)*(u<1?u**1.12:1);s=F(0)*u*u;if(pr)q=mix(clip(op.pre[0],op.pre[2],cl0),G(f),io(cl(u*1.3)))}
  else if(op.hold){const k=t<end?(t-su)%6/6:1;f=ht(0);q=t<end?up(tilt(G(f),-.05*(1-k)),0,-.03*(1-k)):null;if(t>=end)f=ht(0)+(b-ht(0))*(t-end)/Math.max(1,T-end)}
  else if(t<end&&N>1){const k=Math.min(N-1,Math.floor((t-su)/g)),u=((t-su)%g+1)/g,k2=k+1;if(k2>=N){f=ht(k)+u*3;s=F(k)}else if(ht(k2)>ht(k)){f=ht(k)+(ht(k2)-ht(k))*u;s=F(k)+(F(k2)-F(k))*u}else{q=mix(G(ht(k)+3*u),G(ht(k2)-4*(1-u)),io(u));s=F(k)+(F(k2)-F(k))*u}}
  else if(t<end){f=ht(0)+(t-su)*Math.min(.5,5/m.ac);s=F(0)}
  else{const u=(t-end)/Math.max(1,T-end),f0=ht(N-1)+(N>1?3:Math.min(.5,5/m.ac)*m.ac);f=f0+(b-f0)*u;s=F(N-1)*(1-u)}
  s-=near(p,m,t,su,end,T);q=q||G(f);if(op.w&&t<op.w)q=mix(id,q,io((t+1)/op.w));if(s)q=up(shift(q,s),-Math.max(0,s)*.12);
  // ラリアット：両うでを 真横にのばして こまのように回る
  if(op.lar){const k=t<su?io(cl((t-2)/(su-3))):t<end?1:1-io(cl((t-end)/12)),y=join(tilt(id,.06),CR);q=mix(id,{...y,h:[y.h[0],y.h[1]+.05,y.h[2]],l:[.05,.10,1.02],r:[-.05,.10,-1.02],el:[0,-1,.2],er:[0,-1,-.2],cl:1,hd:id.hd},k);return{...q,sp:t>=su-7&&t<end+4?Math.max(0,t-su+7)/9*Math.PI*2*Math.min(1,1):0}}
  // 急降下げり：片足をのばし、もう片足は たたむ
  // ボディープレス：大の字で 腹から落ちる
  if(op.press){const a=tilt(CLJ(),-.18),y=tilt(clip('jmpf',30),.98),b={...y,l:[.10,.42,.88],r:[.10,.42,-.88],el:[0,.3,1],er:[0,.3,-1],a:[-.55,.62,.16],b:[-.50,.58,-.20],cl:.2,hd:id.hd};return t<5?mix(CLJ(),{...a,l:[-.1,.6,.6],r:[-.1,.6,-.6]},io(cl((t+1)/5))):t<end?mix({...a,l:[-.1,.6,.6],r:[-.1,.6,-.6]},b,io(cl((t-4)/6))):mix(b,CLJ(),io(cl((t-end)/12)))}
  // すりぬけ：低く のびて 走りぬけ、ふり向いて 打つ
  if(op.slip&&m.thru){const e=m.thru[1],L=C_('run',26+23*(((t-m.thru[0])/11+2)%2)),r0=tilt(CR,.62),r1={...r0,h:[r0.h[0]+.05,r0.h[1]-.06,r0.h[2]],a:[L.a[0]*1.2,L.a[1],L.a[2]*.7],b:[L.b[0]*1.2,L.b[1],L.b[2]*.7],ka:L.ka,kb:L.kb,fa:L.fa,fb:L.fb,l:[-.55,-.25,.42],r:[-.55,-.25,-.42],cl:.3,hd:id.hd};
    if(!m.box)return t<e?mix(CR,r1,io(cl((t+1)/5))):mix(r1,id,io(cl((t-e+1)/(T-e))));if(t<e)return mix(CR,r1,io(cl((t+1)/5)));if(t<su+2)q=mix(r1,q,io(cl((t-e+2)/4)))}
  // 前まわり・後ろまわり：体を 小さく たたみ、当たる時に 足を のばす
  if(op.som){const L=C_('jmpf',30),tk={...tilt(L,.5),h:[-.05,-.12,0],a:[.25,.66,.12],b:[.20,.60,-.12],ka:[1,.6,.1],kb:[1,.6,-.1],l:[.35,-.45,.2],r:[.35,-.45,-.2],cl:.4,hd:id.hd};
    if(op.som>0){const hop=.62*Math.sin(Math.PI*cl((t-2)/(su+1)));if(t<su-4)return up(mix(CR,tk,io(cl((t+1)/5))),hop);if(t<su+3)return up(mix(tk,q,io(cl((t-su+5)/5))),hop);return q}
    const k={...tilt(L,-.30),a:[.72,1.05,.05],b:[-.10,.40,-.10],ka:[1,.6,0],kb:[1,.4,-.1],l:[-.45,.10,.55],r:[-.45,.05,-.50],hd:id.hd};if(t<su-2)return mix(id,tilt(CR,-.10),io(cl((t+1)/3)));if(t<end)return mix(tilt(CR,-.10),k,io(cl((t-su+3)/3)));return p.y>0?mix(k,tk,io(cl((t-end)/6))):mix(CR,id,io(cl((t-end-m.re*.5)/(m.re*.5))))}
  if(op.fold){if(p.conn&&p.vy>-60)return mix(CLJ(),clip('jmpf',30),.5);const k=io(cl((t+1)/5));q=tilt(clip('jkick',H[0],.8),-.32);const y=Math.min(q.a[1],q.b[1]);q={...q,h:[q.h[0]-.10,q.h[1]-y*.6,q.h[2]],a:[.62,-.10,.05],b:[-.12,.38,-.10],ka:[.6,.4,0],kb:[1,.2,-.1]};return mix(CLJ(p),q,k)}
  if(op.whirl&&t>=su-4&&t<end+4){const k=Math.min(cl((t-su+5)/5),cl((end+4-t)/4)),y=clip('yoko',36.5,.8);q=mix(q,{...y,h:[y.h[0],y.h[1]+.02,0],a:[.02,.16,.05],b:[y.b[0]+F(0),.95,y.b[2]]},k)}
  if(op.whirl&&t>=end)q=mix(tilt(CR,.12),id,io(cl((t-end-8)/(m.re-12))));
  if(op.whirl)q={...q,sp:t>=su-6&&t<end+2?(t-su)/8*Math.PI*2:0};
  if(op.top2&&t>=su-3){const k=io(cl((t-su+4)/5)),L=clip('jmpf',30),y={...tilt(L,-.55),h:[L.h[0]-.12,L.h[1]-.02,L.h[2]],a:[.60,1.92,.04],b:[-.10,-.02+(p.y>0?.12:0),-.08],ka:[1,.9,0],kb:[1,.1,-.1],l:[-.35,-.45,.35],r:[.15,-.35,-.4]};if(t<end)return mix(q,y,k);return p.y>0?mix(y,clip('jmpf',p.vy>0?34:44,1),io(cl((t-end)/14))):mix(clip('jmpf',8),id,io(cl((t-(end+m.re*.7))/(m.re*.3))))}
  if(op.rise&&!tiger&&t>=su){const re=m.re,L=clip('jmpf',30);q=arms({...q,...Object.fromEntries(LOW.map(n=>[n,mixA(q[n],L[n],n==='h'?0:io(cl((t-su+1)/5))*.9,n)]))},q);
    if(t>=end)q=p.y>0?mix(q,clip('jmpf',p.vy>0?34:44,1),.85*cl((t-end)/16)):mix(clip('jmpf',8),id,io(cl((t-(end+re*.72))/(re*.28))));q={...q,sp:t>su?-Math.PI*2*io(cl((t-su-3)/26)):0};return q}
  if(m.air){const y=Math.min(q.a[1],q.b[1]);if(y>0)q={...q,h:[q.h[0],q.h[1]-y*.6,q.h[2]],a:[q.a[0],q.a[1]-y*.6,q.a[2]],b:[q.b[0],q.b[1]-y*.6,q.b[2]]};return t<end?q:mix(q,clip('jmpf',46),io(cl((t-end)/12)))}
  const base=m.cr?CR:id,u=(t-end)/Math.max(1,T-end);if(op.cr&&u>.1)return u<.6?mix(q,CR,io((u-.1)/.5)):mix(CR,base,io((u-.6)/.4));return u>.45?mix(q,base,io(cl((u-.45)/.55))):q}
/* ───── 奥義の連続演出（sim の cs）の 姿勢。t＝つかまえてからの コマ ───── */
const seg=(t,L)=>{let q=L[0][1](t);for(let i=1;i<L.length&&t>=L[i][0];i++)q=mix(t<L[i][0]+(L[i][2]||4)?q:q,L[i][1](t),io(cl((t-L[i][0]+1)/(L[i][2]||4))));return q};
const ph=(t,a,b)=>cl((t-a)/(b-a)),BITE=[14,25,33,41,48,54];
/* 体ごとの 回転（前後の宙返り）。腰の高さを 中心に まわす */
export const flipOf=(p,o)=>{if(p.st==='atk'){const m=CH[p.c].mv[p.mv],s=CM[p.c][m.base]?.[4]?.som;if(!s)return 0;return s>0?-2*Math.PI*io(ph(p.t,3,m.su+1)):2*Math.PI*io(ph(p.t,m.su-2,m.su+20))}if(p.c===6&&p.st==='enter')return 2*Math.PI*io(ph(p.t,6,30));if(csOf(p)&&p.c===2)return-2*Math.PI*io(ph(p.t,82,98));if(p.st==='thrown'&&p.mv==='cs2')return p.t<22?0:p.t<100?-1.1*io(ph(p.t,22,40))-.5*Math.PI*0:-1.1;if(p.st==='thrown'&&p.mv==='cs5')return p.t<15?0:p.t<37?2*Math.PI*io(ph(p.t,15,37)):p.t<53?0:p.t<78?-2*Math.PI*io(ph(p.t,53,78)):0;if(p.st==='thrown'&&p.ck>0)return-2*Math.PI*io(ph(p.ck,7,27));if(p.st==='thrown'&&p.mv==='cs1')return p.t>=96?.35*Math.sin((p.t-96)*.5):0;return 0};
/* 打つ手足（光の軌跡用）：[手足, はじめ, おわり] */
const CSL=[[['handR',5,17],['footL',18,30],['handR',60,92]],[['handR',8,18],['handL',19,28],['handR',28,36],['handL',36,44],['handR',43,51],['handL',49,58]],[['footR',12,26],['footR',42,82],['footR',95,106]],[],[],[['handR',129,140]],[['handR',5,13],['handL',17,25],['handR',29,37],['handL',41,49]]];
export const csLimb=p=>csOf(p)?CSL[p.c]?.find(z=>p.t>=z[1]&&p.t<=z[2])?.[0]:null;
function csPose(p,id,CR,C,clock){const t=p.t,len=csOf(p).len,back=t0=>()=>mix(CR,id,io(ph(t,t0,len-4))),air=()=>C('jmpf',p.vy>-60?33:44);
  if(p.c===0){const coil=()=>{const w=Math.sin(t*1.9)*.012*ph(t,40,60),q=tilt(CR,.22,.75);return{...q,h:[q.h[0]-.05,q.h[1]-.10+w,q.h[2]],l:[.42,-.10,.10],r:[-.30,-.72+w,-.30],er:[-.8,.1,-.5],cl:1,hd:qm(e2q([-.05,.1,0]),id.hd)}},
      rise=()=>{const u=C('upper',15.5),L=C('jmpf',30);return{...join(u,L),r:[.10,1.0,-.10],er:[.3,.2,-1],l:[-.25,-.55,.35],hd:qm(e2q([-.45,0,0]),id.hd),sp:t<66?0:-4*Math.PI*out(ph(t,66,90))}};
    return seg(t,[[0,()=>C('gyaku',16+t*.3)],[4,()=>C('crossA',t<13?4+12.5*ph(t,4,13)**1.3:16.5+(t-13)*.4),3],[17,()=>shift(C('kneeU',t<26?14+20*ph(t,17,26):34+(t-26)*.2),.12)],[35,coil,8],[62,()=>shift(C('upper',9+6.5*ph(t,62,65)),.10),2],[66,rise,3],[102,()=>p.y>0?air():CR,8],[p.y>0?999:112,back(114),4]])}
  if(p.c===1){const M=()=>{const q=tilt(CR,.62);return{...q,h:[-.10,-.44,0],a:[.42,-.02,.34],b:[-.42,.02,-.34],ka:[1,.2,.7],kb:[1,-.1,-.8],l:[.58,-.55,.28],r:[.58,-.55,-.28],cl:.25,hd:qm(e2q([.42,0,0]),id.hd)}},
      claw=()=>{let k=BITE.findIndex(z=>t<=z+3);if(k<0)k=5;const z=BITE[k],R=k%2===0,u=t<z?io(ph(t,z-7,z-2)):1,v=t<z-2?0:out(ph(t,z-2,z+1)),q=M(),s=R?-1:1,up_=[.05,.78,.42*s],dn=[.86,-.58,-.12*s],h=[0,1,2].map(i=>mixN(q[R?'r':'l'][i],mixN(up_[i],dn[i],v),u)),T=tilt(q,-.28*u*(1-v)+.10*v,(R?-1:1)*(-.55*u*(1-v)+.45*v));return{...T,[R?'r':'l']:h,hd:q.hd}},
      roar=()=>{const q=tilt(M(),-.95+.04*Math.sin(clock*30));return{...q,h:[-.12,-.34,0],l:[.10,.42,.95],r:[.10,.42,-.95],cl:.1,hd:qm(e2q([-.55,0,0]),id.hd)}},
      bite=()=>{const s=t<80?0:Math.sin((t-80)*.78),q=tilt(M(),.52,s*.30);return{...q,h:[.05,-.46,s*.06],l:[.62,-.66,.32],r:[.62,-.66,-.32],hd:qm(e2q([.75,s*.55,s*.25]),id.hd)}},
      lift=()=>{const k=io(ph(t,96,105)),q=tilt(id,.25-.45*k,-.55*k);return{...q,l:[.62,.10,.22],r:[.62,.10,-.22],hd:qm(e2q([.10,-.45*k,0]),id.hd)}},
      fling=()=>{const q=join(tilt(id,.62,.75),C('lun',44));return{...q,l:[.55,-.25,.55],r:[-.35,-.35,-.55],cl:.15,hd:qm(e2q([.15,.55,0]),id.hd)}};
    return seg(t,[[0,()=>C('dive',31+t*.4)],[4,()=>{const q=C('dive',18+12*ph(t,4,12));return{...q,l:[.55,.62,.30],r:[.55,.62,-.30],cl:.1}},4],[10,M,4],[13,claw,2],[57,roar,7],[72,bite,5],[96,lift,7],[107,fling,4],[128,back(130),8]])}
  if(p.c===2){const high=()=>{const L=C('jmpf',30);return{...tilt(L,-.62),h:[L.h[0]-.10,L.h[1]+.05,L.h[2]],b:[.62,1.95,-.04],a:[-.12,p.y>0?.10:-.02,.08],kb:[1,.9,0],ka:[1,.1,.1],l:[-.35,-.45,.35],r:[.10,-.35,-.40],hd:id.hd}},
      whirl=()=>{const y=clip('yoko',36.5,.8);return{...y,h:[y.h[0],y.h[1]+.02,0],a:[.05,.42,.10],ka:[1,.5,.2],b:[y.b[0]+.08,.95,y.b[2]],sp:2*Math.PI*(t-46)/8}},
      tuck=()=>{const L=C('jmpf',30);return{...tilt(L,.55),a:[.25,.72,.12],b:[.20,.66,-.12],ka:[1,.6,.1],kb:[1,.6,-.1],l:[.35,-.55,.2],r:[.35,-.55,-.2],cl:1,hd:id.hd}},
      heel=()=>{const v=io(ph(t,95,101)),L=C('jmpf',30);return{...tilt(L,-.25+.55*v),b:[.80-.05*v,1.85-1.75*v,-.04],a:[-.25,.42,.10],kb:[.4,1,0],ka:[1,.2,.1],l:[-.45,.10+.3*v,.55],r:[-.55,.05+.3*v,-.50],hd:qm(e2q([.35,0,0]),id.hd)}};
    return seg(t,[[0,()=>C('yoko',31.5+t*.2)],[5,()=>tilt(CR,.25,-.5),6],[14,high,5],[27,()=>CR,5],[33,()=>C('jmpf',14+14*ph(t,33,42)),4],[41,whirl,4],[82,tuck,4],[94,heel,4],[112,()=>p.y>0?air():CR,8],[p.y>0?999:124,back(126),4]])}
  if(p.c===5){const hold=()=>{const q=tilt(id,.05,.35);return{...q,l:[.55,.10,-.02],r:[.42,-.05,-.05],cl:.4}},
      arc=(a,b,s)=>()=>{const k=io(ph(t,a,b)),g=Math.PI*(s>0?k:1-k),q=join(tilt(id,.10,s*(.5-1.4*k)),mix(id,CR,.4+.4*k)),x=.55*Math.cos(g),y=.05+.80*Math.sin(g);return{...q,l:[x+.05,y,.10],r:[x-.05,y-.06,-.10],cl:.5,hd:qm(e2q([.1,0,0]),id.hd)}},
      calm=()=>{const u=ph(t,96,112),q=tilt(id,-.06*Math.sin(u*Math.PI));return{...q,l:[.30,-.35+.42*Math.sin(u*Math.PI),.34],r:[.30,-.35+.42*Math.sin(u*Math.PI),-.34],cl:.08,hd:qm(e2q([.10,0,0]),id.hd)}},
      rest=()=>{const w=Math.sin(t*2.1)*.006*ph(t,116,130),q=tilt(mix(id,CR,.45),.06,.30);return{...q,h:[q.h[0],q.h[1]+w,q.h[2]],r:[.40,-.02+w,-.02],er:[-.3,-.8,-.5],l:[-.10,-.34,.26],cl:.05,hd:id.hd}},
      blast=()=>{const q=join(tilt(id,.26,-.62),C('lun',46));return{...q,r:[.86,.02,-.02],er:[0,-.6,-.6],l:[-.38,-.30,.36],cl:0,hd:qm(e2q([.02,.35,0]),id.hd)}};
    return seg(t,[[0,()=>C('push',9+t*.4)],[4,hold,6],[15,arc(15,37,1),4],[38,()=>{const q=tilt(mix(id,CR,.7),.42,.9);return{...q,l:[-.42,-.52,.18],r:[-.40,-.55,-.10],cl:.4,hd:qm(e2q([.2,.4,0]),id.hd)}},4],[53,arc(53,78,-1),5],[79,()=>{const q=tilt(mix(id,CR,.6),.32);return{...q,l:[.52,-.50,.16],r:[.48,-.55,-.12],cl:.4,hd:qm(e2q([.2,0,0]),id.hd)}},4],[94,calm,8],[113,rest,7],[131,blast,1],[152,back(152),4]])}
  if(p.c===6){const run=()=>{const q=tilt(CR,.42),L=C('run',26+23*((t/9)%2));return{...q,a:[L.a[0]*1.15,L.a[1],L.a[2]*.7],b:[L.b[0]*1.15,L.b[1],L.b[2]*.7],ka:L.ka,kb:L.kb,fa:L.fa,fb:L.fb,l:[-.45,-.20,.40],r:[-.45,-.20,-.40],hd:id.hd}},
      cut=(z,R)=>()=>{const v=out(ph(t,z-4,z+2)),q=tilt(CR,.30,(R?-1:1)*(-.6+1.1*v)),h=[mixN(.05,.70,v),mixN(.62,-.42,v),(R?-1:1)*mixN(.45,-.30,v)];return{...q,[R?'r':'l']:h,[R?'l':'r']:[-.35,-.35,(R?1:-1)*.4],cl:.2,hd:id.hd}},
      call_=()=>{const w=Math.sin(t*.12)*.05,q=tilt(id,-.10,.35);return{...q,r:[.30,.62+w,-.10],er:[.1,-.5,-.9],l:[-.12,-.42,.34],cl:.1,hd:qm(e2q([-.22,0,0]),id.hd)}},
      snap=()=>{const v=out(ph(t,120,126)),q=tilt(mix(id,CR,.4*v),.20*v,.35-.7*v);return{...q,r:[.55,.62-1.0*v,-.10],er:[.1,-.6,-.8],l:[-.25,-.40,.36],cl:.1,hd:qm(e2q([.12,0,0]),id.hd)}},
      sp=t>=13&&t<25||t>=37&&t<48?Math.PI:0,q=seg(t,[[0,cut(0,1)],[3,run,3],[7,cut(9,0),2],[14,run,3],[18,cut(21,1),2],[26,run,3],[30,cut(33,0),2],[38,run,3],[42,cut(45,1),2],[50,()=>CR,6],[60,call_,10],[119,snap,3],[134,back(134),6]]);return sp?{...q,sp}:q}
  // ゴウザン
  const L44=C('lun',44),hug=k=>{const q=join(tilt(id,.16-.42*k),mix(id,CR,.35));return{...q,l:[.52,-.02+.05*k,-.10],r:[.52,-.18+.05*k,.08],el:[.3,-.2,1],er:[.3,-.2,-1],cl:.7,hd:qm(e2q([.12-.3*k,0,0]),id.hd)}},sq=()=>{const k=Math.max(ph(t,14,20)*(1-ph(t,24,32)),ph(t,32,38));return hug(k+.05*Math.sin(clock*40)*k)},
    over=()=>{const a0=up(tilt(id,-.16),.02);return{...a0,l:[.10,1.0,.30],r:[.10,1.0,-.30],el:[.2,-.3,1],er:[.2,-.3,-1],cl:.3,hd:qm(e2q([-.35,0,0]),id.hd)}},
    low=()=>join(over(),{...CR,h:[CR.h[0],CR.h[1]-.06,CR.h[2]]}),fly=()=>join(over(),C('jmpf',28)),
    press=()=>{const y=tilt(C('jmpf',30),1.02),f=ph(t,96,102);return{...y,h:[y.h[0]-.25,y.h[1]-.62*f,0],hr:e2q([1.15,0,0]),l:[.35,.25-.35*f,.92],r:[.35,.25-.35*f,-.92],el:[0,.3,1],er:[0,.3,-1],a:[-1.05,.95-.72*f,.30],b:[-1.05,.90-.72*f,-.30],ka:[.2,-1,.3],kb:[.2,-1,-.3],fa:e2q([1.5,0,0]),fb:e2q([1.5,0,0]),cl:.2,hd:id.hd}};
  return seg(t,[[0,()=>join(tilt(C('thr',34),.18),L44)],[2,()=>hug(0),8],[13,sq,3],[46,over,11],[57,low,6],[66,fly,4],[84,press,8],[118,()=>tilt(CR,.45),12],[130,back(130),6]])}
const mixN=(a,b,k)=>a+(b-a)*k;
/* 奥義を うけている人 */
function csVic(p,id,CR,C,LIE){const t=p.t,w=+p.mv[2],air=()=>mix(C('slip',13),up(tilt(C('slip',30),-.2),-.1),.75),reel=k=>up(join(tilt(C('cry',50+k*20),.10,.12*Math.sin(t*.35)),id),-.10,-.05);
  if(w===6)return vic6(t,id,C,LIE);
  if(w===0)return seg(t,[[0,()=>up(join(arms(tilt(C('fold',26),-.1),reach(C('cry',60),.1,-.25)),id),-.10,-.20)],[13,()=>up(join(head(tilt(C('slip',15),.1,-.8),-.1,-.8),id),-.05,-.12),2],[26,()=>up(join(arms(tilt(C('fold',30),.05),reach(C('cry',60),.15,-.2)),id),-.12,-.12),2],[40,()=>reel(1),12],[63,()=>tilt(C('slip',16),-.35),2],[70,air,8]]);
  if(w===1)return seg(t,[[0,()=>C('slip',14+30*ph(t,2,13))],[12,()=>{let j=0;for(const z of[...BITE,78,88])if(t>=z&&t<z+6)j=1-(t-z)/6;const q=LIE();return{...q,h:[q.h[0],q.h[1]+.05*j,q.h[2]],t:qm(e2q([-.30*j,(t%2?.12:-.12)*j,0]),q.t),l:[q.l[0]+.25*j,q.l[1]+.3*j,q.l[2]],r:[q.r[0]+.25*j,q.r[1]+.3*j,q.r[2]]}},3],[96,()=>tilt(C('slip',22),-.35),8]]);
  if(w===5){const fly=()=>mix(C('slip',13),up(tilt(C('slip',30),-.2),-.1),.8);return seg(t,[[0,()=>C('stum',6+t*.3)],[15,fly,6],[37,()=>LIE(),2],[53,fly,6],[78,()=>LIE(),2],[92,()=>up(C('stum',14+18*io(ph(t,92,108))),-.06),9],[108,()=>up(join(tilt(C('cry',56),.12,.10*Math.sin(t*.3)),id),-.10,-.05),8]])}
  if(w===2)return seg(t,[[0,()=>up(join(arms(tilt(C('fold',26),-.1),reach(C('cry',60),.1,-.25)),id),-.10,-.20)],[20,()=>tilt(C('slip',16),-.3),3],[30,()=>{const j=t>=46&&t<84?Math.abs(Math.sin((t-46)/8*Math.PI)):0,q=C('slip',26);return tilt(q,-.15+.45*j,.25*Math.sin(t*.8))},8],[100,()=>C('slip',48),2]]);
  return seg(t,[[0,()=>join(arms(C('slip',13),C('cry',40)),id)],[12,()=>{const k=Math.max(ph(t,14,20)*(1-ph(t,24,32)),ph(t,32,38)),q=tilt(C('slip',12),-.10-.55*k);return{...q,l:[-.15,-.35+.75*k,.55],r:[-.15,-.35+.75*k,-.55],hd:qm(e2q([-.4*k,0,0]),q.hd)}},6],[46,()=>LIE(),12]])}
/* 奥義・狐の嫁入り を うけている人：4回 きられて よろめき、狐火に もち上げられる */
const vic6=(t,id,C,LIE)=>{let j=0,s=1;for(const[i,z]of[0,9,21,33,45].entries())if(t>=z&&t<z+11){j=1-(t-z)/11;s=i%2?-1:1}const a=C('slip',12),b=up(join(tilt(C('cry',56),.14,.1*Math.sin(t*.4)),id),-.08,-.08);
  return seg(t,[[0,()=>mix(b,up(join(head(tilt(a,-.1*s,-.7*s*j),-.1,-.6*s*j),id),-.05,-.12),io(j))],[48,()=>{const w=Math.sin(t*.11)*.06,q=C('slip',26);return{...tilt(q,-.30+w,.2*Math.sin(t*.09)),l:[-.05,.10+w,.75],r:[-.05,.10-w,-.75],hd:qm(e2q([-.45,0,0]),q.hd)}},10]])};
/* ゲンサイ（合気の 老人）：背すじを のばし、手を ひらいて 前に 出す。力を ぬいた 立ち方 */
const old=(q,id)=>({...tilt(q,-.10),l:[.47,.10,.16],r:[.30,-.16,-.12],el:[.1,-.8,.5],er:[.1,-.8,-.5],cl:.12,hd:id.hd});
/* 取って 投げる（t＝THROW からの コマ）：手首を取る → 円を えがいて 送る → 残心 */
const yanagi=(t,id,CR,C)=>{const tk=()=>{const q=tilt(id,.02,.25);return{...q,l:[.52,.22,-.02],r:[.40,.05,-.04],cl:.35}},
    sw=()=>{const k=io(ph(t,8,26)),a=2.5-4.0*k,q=join(tilt(id,.05+.38*k,.45-.95*k),mix(id,CR,.75*k)),x=.18+.44*Math.cos(a-.9),y=.12+.58*Math.sin(a);return{...q,l:[x+.10,y,.08],r:[x,y-.10,-.10],cl:.45,hd:qm(e2q([.15*k,0,0]),id.hd)}},
    zs=()=>{const q=tilt(mix(id,CR,.35),.10,-.35);return{...q,l:[.55,-.28,.20],r:[.05,-.45,-.30],cl:.1,hd:qm(e2q([.22,0,0]),id.hd)}};
  return seg(t,[[0,tk,3],[8,sw,4],[28,zs,8],[44,()=>id,10]])};
/* 状態から いまの姿勢を決める。clock は 息づかい用、w は 歩いた きょり(m)、hk は くらった技の高さ（どれも見た目だけ） */
const CLJ=()=>clip('jmpf',33);
export function poseOf(p,clock,w=0,hk='h',fit){const tiger=BEAST[p.c],G1=tiger?.35:1,iN=tiger?'idleT':'idleH',c0=CL[iN],t=p.t,C=(n,f)=>clip(n,f,G1);
  const id0=clip(iN,(c0.n-1)*(.5-.5*Math.cos(clock*(tiger?1.9:2.7))),G1),s=Math.sin(clock*(tiger?3.2:2.7)),s2=Math.sin(clock*(tiger?3.2:2.7)-.9),br=(q,k=1)=>({...q,h:[q.h[0]+s2*.008*k,q.h[1]+s*.014*k,q.h[2]],l:[q.l[0]+s2*.012*k,q.l[1]-s*.03*k,q.l[2]],r:[q.r[0]-s2*.015*k,q.r[1]-s*.025*k,q.r[2]]});
  // 息切れ：手が下がり、前かがみで 肩で 大きく息をする
  const TI=q=>{const b=Math.sin(clock*5.2),z=reach(tilt(q,.30+.07*b),-.12,-.30-.03*b);return{...z,h:[z.h[0],z.h[1]-.045+.012*b,z.h[2]],hd:qm(e2q([.26+.08*b,0,0]),q.hd)}},id1=br(id0),id2=p.c===5?old(id1,id1):id1,id=p.bo&&p.hp>0&&/^(idle|walkF|walkB)$/.test(p.st)?TI(id2):id2,CR=br(tiger?tilt(C('crp',1),.2):C('crj',2),.7),GU=()=>br(p.lo?join(C('grd',118),CR):C('grd',82),.4);
  // くらった時の形：上段＝のけぞる、中段＝くの字、しゃがみ＝前へ くずれる
  const HIT=(k)=>{const e=out(cl((t+2)/7));if(p.lo||hk==='l'&&p.st==='hit')return up(join(tilt(C('cry',70),.15*e),p.lo?CR:id),-.06*e,-.1);if(k==='m')return up(join(arms(tilt(C('fold',26),-.1),reach(C('cry',60),.1,-.25)),id),-.14,-.24*e);
    const q=C('slip',11+6*e);return p.cmb%2?up(join(head(q,-.25*e),id),-.05,-.16*e):up(join(head(tilt(q,.1,-.7*e),-.1,-.8*e),id),-.05,-.14*e)};
  const LIE=()=>shift(C('lie',2),C('slip',62).h[0]-C('lie',2).h[0]);
  switch(p.st){
   case'walkF':return shuf(id,w,.72);case'walkB':return shuf(id,w,.6);
   case'dashF':{const q=join(tilt(id,.28),up(C('lun',14+36*io(cl(t/11))),-.08));return t<11?q:mix(q,id,io(cl((t-11)/8)))}
   /* ラッシュ：沈んで ためる → 大きく1歩 とびこむ → もう1歩。のびきった形を 長く見せる（小走りにしない）。顔は相手を見たまま */
   case'rush':{if(t<1)return up(tilt(mix(id,CR,.62),.34),-.02,-.10);const u=t<3?0:t<17?io(cl((t-9)/7)):1+io(cl((t-23)/7)),L=clip('run',26+23*(u%2),1),k=out(cl(t/4)),o={...id,hr:qm(e2q([.42,0,0]),L.hr),h:[L.h[0]+.10,L.h[1]-.17,L.h[2]],a:[L.a[0]*1.12,L.a[1],L.a[2]*.7],b:[L.b[0]*1.12,L.b[1],L.b[2]*.7],ka:L.ka,kb:L.kb,fa:L.fa,fb:L.fb,
      ...((T)=>({t:T.t,cL:T.cL,cR:T.cR}))(tilt(id,.70)),l:[.50,-.10,id.l[2]*.6],r:[-.62,-.46,id.r[2]-.12],er:[-.7,.35,-.3],hd:qm(e2q([.10,0,0]),id.hd)};return mix(up(tilt(CR,.3),-.05),o,k)}
   case'dashB':{const f=C('hop',12+34*cl(t/15)),y=.09*Math.sin(cl((t-2)/12)*Math.PI),q=join(tilt(id,-.12),{...f,h:[f.h[0],f.h[1]+y-.03,f.h[2]],a:[f.a[0],f.a[1]+y,f.a[2]],b:[f.b[0],f.b[1]+y,f.b[2]]});return t<14?q:mix(q,id,io(cl((t-14)/9)))}
   case'crouch':return mix(id,CR,out(cl(t/7)));
   case'pg':return mix(id,GU(),out(cl(t/4)));
   case'pre':return mix(id,C('jmpf',10),out(cl((t+1)/4)));
   case'jump':{const u=cl((152-p.vy)/304),k=.24*Math.sin(u*Math.PI),q=C('jmpf',21+26*u);return{...join(mix(q,id,.45),q),h:[q.h[0],q.h[1]-.1,q.h[2]],a:[q.a[0]+k*.7,q.a[1]+k*1.3-.1,q.a[2]],b:[q.b[0],q.b[1]+k*.7-.1,q.b[2]]}}
   case'land':return mix(C('jmpf',10),id,io(cl(t/9)));
   case'parry':return mix(id,C('par',4+6*cl(t/5)),out(cl((t+2)/4)));case'recov':return mix(C('par',10),id,io(cl(t/18)));
   case'block':{const k=1-out(cl(t/11)),q=GU();return up(reach(tilt(q,-.2*k),-.15*k,.03*k),-.06*k,-.13*k)}
   case'hit':{const q=HIT(hk);return mix(q,id,io(cl((t-p.stun*.4)/(p.stun*.6))))}
   case'flip':return mix(C('slip',36),C('jmpf',46),io(cl(t/16)));
   case'fly':if(p.mv==='cg')return LIE();if(p.mv[0]==='c'&&p.mv[1]==='s'){const w=+p.mv[2],q=C('slip',34+14*cl(t/20));return w>1?mix(w===3?LIE():C('slip',48),q,io(cl(t/8))):q}return p.vy>0?C('slip',14+18*cl(t/16)):C('slip',32+16*io(cl(-p.vy/210)));
   case'down':if(p.mv==='cg')return LIE();return t<9?C('slip',48+12*t/9):mix(C('slip',60),LIE(),io(cl((t-9)/9)));
   case'up':{const q=C('stum',4+32*cl((t-3)/13));return t<5?mix(LIE(),q,io(t/5)):t<14?q:mix(q,id,io((t-14)/8))}
   case'splat':return t<20?up(C('slip',17),.02,-.05):mix(C('slip',17),C('kneel',32),io(cl((t-20)/18)));
   case'break':{const u=.5-.5*Math.cos(clock*1.1),a=Math.sin(clock*2.6);return up(join(tilt(C('cry',50+80*u),0,a*.12,a*.1),id),-.08,a*.04)}
   case'crumple':return t<16?HIT('m'):mix(HIT('m'),C('kneel',88-52*cl((t-16)/26)),io(cl((t-16)/12)));
   case'thrown':if(p.mv[0]==='c'&&p.mv[1]==='s')return csVic(p,id,CR,C,LIE);if(p.ck>0)return p.ck<19?mix(C('stum',8),C('slip',20),io(cl(p.ck/12))):mix(C('slip',20),LIE(),io(cl((p.ck-19)/8)));if(p.y>60){const k=io(cl(p.y/700));return mix(C('slip',13),up(tilt(C('slip',30),-.2),-.1),k)}return mix(id,join(arms(C('slip',13),C('cry',40)),id),out(cl(t/5)));case'tech':return mix(tilt(up(C('grd',82),0,-.1),-.3),id,io(cl(t/20)));
   case'throw':if(csOf(p))return csPose(p,id,CR,C,clock);{const L=(f)=>C('lun',f),g=join(C('thr',34),L(44));
     // つかみ技：だき上げて 頭の上へ → たたきつける
     // 死の大回転：とびついて かみ、体を まっすぐに のばして 回る → たたきつける
     if(p.gk&&CH[p.c].mv[p.gk].cg)return yanagi(t-THROW.su,id,CR,C);
     if(p.gk&&CH[p.c].mv[p.gk].rl){const T=thT(p),pr=e2q([1.30,0,0]),w=Math.sin(clock*26)*.05,z={...tilt(id,1.18),h:[-.42,.16,0],hr:pr,a:[-1.38,1.02+w,.10],b:[-1.42,.92-w,-.10],fa:e2q([1.9,0,0]),fb:e2q([1.9,0,0]),ka:[.2,-1,.2],kb:[.2,-1,-.2],l:[-.55,-.30,.30],r:[-.55,-.30,-.30],cl:.5,hd:e2q([.05,0,0])},d0=join(tilt(id,.80),L(56)),d={...d0,l:[.1,-.6,.45],r:[.1,-.6,-.45],hd:e2q([.55,0,0]),cl:.4};
       return T<13?mix(g,z,io(cl((T-3)/9))):T<23?z:T<29?mix(z,d,((T-22)/6)**2):T<42?up(d,-.05):mix(up(d,-.05),id,io(cl((T-42)/14)))}
     if(p.gk){const b=join(tilt(C('thr',34),.10),CR),a0=up(tilt(id,-.22),.02),a={...a0,l:[.30,.92,.30],r:[.30,.92,-.30],el:[.2,-.3,1],er:[.2,-.3,-1],cl:.6},d0=join(tilt(id,.75),L(56)),d={...d0,l:[.78,-.55,.18],r:[.78,-.55,-.18],cl:.6};
       return t<9?mix(g,b,io(cl((t-4)/5))):t<18?mix(b,a,io((t-9)/9)):t<24?a:t<29?mix(a,d,((t-23)/5)**2):t<42?up(d,-.05):mix(up(d,-.05),id,io(cl((t-42)/14)))}if(p.conn)return t<14?mix(g,up(join(tilt(C('thr',30),-.2),L(50)),-.04,-.06),io(t/14)):t<30?join(tilt(C('swing',10+16*io(cl((t-12)/9))),.15),L(50+8*cl((t-14)/10))):mix(join(tilt(C('swing',26),.15),L(58)),id,io(cl((t-30)/15)));
     return t<THROW.su?mix(id,g,out((t+1)/THROW.su)):t<11?g:mix(g,id,io(cl((t-11)/18)))}
   // 登場（1回戦の はじめの 1.1秒）：キャラごとの 見せ場。最後は 必ず 構えに もどる
   case'talk':{   // 力をぬいて 立つ（結末の 場面）
     const q=tilt(id,-.12),g=p.c===5,f=(v,z)=>[v[0]*.34,v[1]*.3,v[2]*.55+z];return br({...q,h:[q.h[0]*.3,Math.max(q.h[1],-.02),q.h[2]],a:f(q.a,0),b:f(q.b,0),l:g?[-.28,-.46,.10]:[.06,-.72,p.c===3||p.c===4?.42:.16],r:g?[-.30,-.50,-.04]:[.02,-.74,p.c===3||p.c===4?-.42:-.16],el:g?[-.8,-.2,.9]:[-.95,-.1,.2],er:g?[-.8,-.2,-.9]:[-.95,-.1,-.2],cl:.35,hd:qm(e2q([.05*Math.sin(clock*1.3),0,0]),id.hd)},1.1)}
   case'enter':{const k0=io(cl(t/8)),k1=io(cl((62-t)/12)),k=k0*k1;
     if(p.c===0){const f=t<26?9+29*cl((t-4)/20):t<44?5+37*cl((t-26)/16):42;return mix(id,C(t<26?'jabA':'crossC',f),k)}
     if(p.c===1)return br(mix(id,join((r=>({...r,l:[r.l[0]+.7,r.l[1]-.4,r.l[2]],r:[r.r[0]-.7,r.r[1]-.4,r.r[2]]}))(tilt(C('roar',14+50*io(cl(t/34))+s*2),0,-.95)),clip('shuf',0)),k),1.3);
     if(p.c===2){const h=CL.yoko.hit[0]||36,f=t<14?10+(h-10)*io(cl(t/14)):t<36?h+(t-14)*.06:h+1.4+(68-h-1.4)*io(cl((t-36)/22));return mix(id,C('yoko',f),k)}
     if(p.c===4){const d=io(cl((t-8)/12)),z=up(tilt(id,.10-.42*d),.02*d);return br(mix(id,{...z,l:[.10,-.50,.62],r:[.05,-.50,-.62],cl:.2,hd:qm(e2q([-.30*d,0,0]),z.hd)},k),1.2)}
     if(p.c===5){const u=ph(t,8,46),a=Math.sin(u*Math.PI),q=tilt(id,.14*a);return br(mix(id,{...q,l:[.20,-.34+.30*a,.10],r:[.20,-.34+.30*a,-.08],cl:.05,hd:qm(e2q([.30*a,0,0]),id.hd)},k),1)}
     if(p.c===6){if(t<34){const k=ph(t,6,30),L=C('jmpf',30),y=.75*Math.sin(Math.PI*k),q={...tilt(L,.35),h:[-.05,-.12,0],a:[.25,.62,.12],b:[.20,.56,-.12],ka:[1,.6,.1],kb:[1,.6,-.1],l:[.35,-.45,.2],r:[.35,-.45,-.2],cl:.3,hd:id.hd};return up(mix(CR,q,Math.sin(Math.PI*k)),y)}
      const u=io(cl((t-34)/9)),q=tilt(mix(id,CR,.35),.05,.3);return mix(CR,mix({...q,l:[.62,.22,.10],r:[-.10,-.38,-.34],cl:.1,hd:id.hd},id,io(cl((t-50)/14))),u)}
     const d=t<26?io(cl(t/22)):1-out(cl((t-26)/5)),o=join(tilt(id,t<26?-.15*d:.14),C('lun',30)),a=.55+.75*d;return mix(id,up({...o,l:[.35,a-.35,.70-.15*d],r:[.35,a-.35,-.70+.15*d],cl:.1},t>=26?-.07*cl((44-t)/14):0),k)}
   case'win':if(p.c===6){const d=io(cl((t-4)/18)),n=Math.max(0,Math.sin((t-24)*.17))*cl((t-24)/8),q=tilt(mix(id,CR,.18),-.06,.18),z={...q,l:[.26,.50-.10*n,.24],el:[.1,-1,.35],r:[-.05,-.46,-.32],cl:.55+.4*n,hd:qm(e2q([.06*n,-.10,.16]),id.hd)};return br(mix(id,z,d),1.1)}   // まねき狐
     if(p.c===5){const d=io(cl((t-4)/20)),q=tilt(id,-.03*d);return br(mix(id,{...q,h:[id.h[0],id.h[1]+.02*d,id.h[2]],r:[.16,.02+.05*Math.sin(t*.09),.02],er:[0,-1,-.6],l:[-.27,-.47,.10],el:[-.8,-.2,.9],cl:.3,hd:qm(e2q([-.06*d,0,0]),id.hd)},d),1.2)}
     if(p.c===4){const d=io(cl((t-4)/16)),z=tilt(id,-.34*d);return br(mix(id,{...z,l:[-.05,-.30,.86],r:[-.05,-.30,-.86],cl:.15,hd:qm(e2q([-.34*d,0,0]),z.hd)},d),1.4)}
     if(p.c===3){const d=io(cl((t-4)/20)),q=tilt(id,-.12*d),y=.10*Math.abs(Math.sin(t*.16));return br(mix(id,{...q,l:[.10,1.0+y,.46],r:[.10,1.0+y,-.46]},d),1.3)}
     if(p.c===2){const h=CL.yoko.hit[0]||36,f=t<16?10+(h-10)*io(cl(t/16)):t<46?h+(t-16)*.04:h+1.2+(68-h-1.2)*io(cl((t-46)/24)),q=C('yoko',f),e=io(cl((t-62)/16)),z=tilt(id,-.10);return br(mix(mix(id,q,io(cl(t/8))),{...z,l:[.10,-.32,.34],r:[.10,-.32,-.34]},e),.6)}
     if(tiger)return br(mix(id,join((r=>({...r,l:[r.l[0]+.7,r.l[1]-.4,r.l[2]],r:[r.r[0]-.7,r.r[1]-.4,r.r[2]]}))(tilt(C('roar',10+62*io(cl(t/40))+s*2),0,-.95)),clip('shuf',0)),io(cl(t/18))),1.4);{const u=t<26?0:t<62?io((t-26)/36):t<92?1:t<128?1-io((t-92)/36):0;return br(mix(id,C('fold',2+36*u),io(cl(t/24))),.6)}
   case'atk':{const m=CH[p.c].mv[p.mv];
     if(m.ct&&!m.box){const e=m.ct[1],k=io(cl((t+1)/m.ct[0])),s=Math.sin(t*.20)*.05,q=tilt(mix(id,CR,.28),-.02,.30),z={...q,l:[.60,.24+s,.12],r:[.46,-.12-s,-.10],el:[.1,-.9,.3],er:[.1,-.9,-.4],cl:.02,hd:id.hd},w=join(tilt(id,.34,-.2),mix(id,CR,.4)),v={...w,l:[.42,-.35,.24],r:[.34,-.42,-.22],cl:.3};return t<=e?mix(id,z,k):t<e+12?mix(z,v,io(cl((t-e)/7))):mix(v,id,io(cl((t-e-12)/(m.su+m.ac+m.re-e-12))))}
     if(m.gr){const o=join(arms(tilt(id,.12),C('grd',60)),C('lun',30)),w={...o,l:[.55,.18,.62],r:[.55,.18,-.62],cl:.1},g=join(tilt(C('thr',34),.18),C('lun',48)),e=m.su+m.ac;return t<m.su?mix(id,w,out((t+1)/m.su)):t<e+4?mix(w,g,out((t-m.su+1)/3)):mix(g,id,io(cl((t-e-14)/(m.re-16))))}return clipAtk(p,m,CM[p.c][m.base],id,tiger,fit,CR)}
  }
  return id}
export const flip=q=>{const n=v=>[v[0],v[1],-v[2]],r=v=>v.length===4?[v[0],-v[1],-v[2],v[3]]:[v[0],-v[1],-(v[2]||0)];return{el:n(q.er),er:n(q.el),cL:r(q.cR),cR:r(q.cL),ka:n(q.kb),kb:n(q.ka),h:n(q.h),hr:r(q.hr),t:r(q.t),hd:r(q.hd),l:n(q.r),r:n(q.l),a:n(q.b),b:n(q.a),fa:r(q.fb),fb:r(q.fa),cl:q.cl,sp:-(q.sp||0)}};
