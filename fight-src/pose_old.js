/* 姿勢。どの骨組みでも同じように動くように「手足の先の位置」で書く（骨の名前や向きに よらない）。
   技は「構え→一気に出す→行きすぎ→もどる」。前=f 上=u 左=s。手は 肩から 腕の長さを1、足と腰は 足もとの中心から 脚の長さを1 とする。
   右向きのとき 奥が左手（前に出す手）、手前が右手。左向きのときは 左右を入れかえる（いつも胸が画面を向く）。 */
import{CH,THROW}from'./sim.js';import{clip,CL}from'./clip.js';
// h 腰[前,上,横] hr 腰の向き[おじぎ,ひねり,かたむき] t 胸 hd 頭 l/r 手[f,u,s] a/b 前足/後ろ足[f,u,s] fa/fb 足首[おじぎ,向き] cl つかむ0〜1ぐー
const B={h:[0,-.12,0],hr:[.06,-.75,0],t:[.16,-.7,0],hd:[.06,-.12,0],l:[.64,.0,.02],r:[.40,.04,.14],a:[.34,0,.1],b:[-.36,.015,-.14],fa:[0,-.25],fb:[.22,-1.0],cl:1};
const P=o=>({...B,...o});
export const POSE={
 loPokeW:P({h:[-.1,-.5,0],t:[.35,-.5,0],l:[.4,-.2,0],r:[.36,.05,.16],b:[-.36,.04,-.16],fb:[.5,-.9]}),
 loKickW:P({h:[-.14,-.5,0],hr:[0,-.6,0],t:[.2,-.7,0],a:[.3,.16,.08],fa:[.3,-.2],b:[-.3,.04,-.12],fb:[.6,-.7],l:[.4,-.1,.1],r:[.1,-.5,-.1]}),
 axeW:P({h:[.0,.0,0],hr:[-.3,.2,.05],t:[-.25,-.2,0],hd:[.2,-.1,0],a:[.04,0,.06],fa:[0,.5],b:[.62,1.55,-.02],fb:[-.2,0],l:[.3,-.2,.35],r:[-.3,-.5,-.3]}),
 axe:P({h:[.14,-.12,0],hr:[.1,.2,0],t:[.3,.1,0],hd:[-.1,-.1,0],a:[.1,0,.06],fa:[.1,.4],b:[1.0,.62,-.02],fb:[-.35,0],l:[.35,-.3,.3],r:[-.35,-.55,-.2]}),
 spinK:P({h:[.0,.04,0],hr:[0,.9,.15],t:[-.05,.6,.1],hd:[.1,.1,0],a:[.02,.12,.04],fa:[.7,.6],b:[1.05,.88,.0],fb:[1.0,.3],l:[.1,-.1,.7],r:[-.4,-.1,-.6]}),
 airKW:P({h:[0,.05,0],hr:[.1,-.5,0],t:[.2,-.7,0],b:[.1,.6,-.1],fb:[1,-.3],a:[.1,.5,.12],fa:[.8,-.2],l:[.5,.1,.1],r:[.2,.1,.1]}),
 loClW:P({h:[-.06,-.5,0],hr:[.3,-.7,0],t:[.6,-1,0],r:[-.1,.3,-.4],l:[.5,-.4,.1],b:[-.44,.04,-.18],fb:[.5,-.9],cl:.35}),
 airCl:P({h:[0,.05,0],hr:[.3,-.1,0],t:[.7,.3,0],hd:[-.4,-.1,0],r:[.75,-.62,.2],l:[-.1,.1,.4],a:[.2,.5,.12],b:[-.3,.4,-.14],fa:[.9,0],fb:[1,-.3],cl:.35}),
 airBoth:P({h:[0,.05,0],hr:[.5,-.2,0],t:[1.0,-.2,0],hd:[-.6,-.1,0],l:[.75,-.6,-.05],r:[.75,-.62,.05],a:[.0,.55,.14],b:[-.4,.45,-.16],fa:[1,0],fb:[1,-.2],cl:.35}),
 airJab:P({h:[0,.05,0],hr:[.1,-.8,0],t:[.35,-1.0,0],l:[.95,-.25,-.05],r:[.35,.05,.2],a:[.2,.45,.12],b:[-.2,.35,-.14],fa:[.7,0],fb:[1,-.3]}),
 airPW:P({h:[0,.05,0],hr:[0,-.9,0],t:[.1,-1.2,0],r:[-.3,.3,-.3],l:[.6,.1,.1],a:[.25,.5,.12],b:[-.2,.4,-.14],fa:[.8,0],fb:[1,-.3]}),
 airP:P({h:[0,.05,0],hr:[.35,.2,0],t:[.75,.5,0],hd:[-.3,-.1,0],r:[.82,-.5,.15],l:[-.1,-.1,.45],a:[.15,.5,.12],b:[-.35,.42,-.14],fa:[.9,0],fb:[1.1,-.3]}),
 slideW:P({h:[-.12,-.5,0],hr:[.5,-.5,0],t:[.9,-.6,0],hd:[-.6,-.1,0],l:[.6,-.5,.1],r:[.2,-.7,-.2],a:[.4,0,.16],b:[-.5,.06,-.18],fb:[.8,-.6],cl:.35}),
 under:P({h:[.1,-.6,0],hr:[.7,-.1,0],t:[1.1,.2,0],hd:[-.9,-.1,0],r:[.95,-.2,.2],l:[.2,-.6,.3],a:[.6,0,.18],b:[-.7,.08,-.2],fb:[.9,-.5],cl:.35}),
 pounceW:P({h:[-.12,-.5,0],hr:[.6,-.4,0],t:[1.0,-.4,0],hd:[-.7,-.1,0],l:[.5,-.6,.1],r:[.45,-.6,-.1],a:[.3,0,.16],b:[-.5,.06,-.2],fb:[.9,-.6],cl:.35}),
 upA:P({h:[0,.06,0],hr:[.05,-.6,0],t:[.05,-.55,0],l:[.35,.35,.15],r:[.15,.3,-.05],a:[.1,.12,.1],b:[-.14,.0,-.12],fa:[.9,-.3],fb:[1.1,-.6]}),
 upB:P({h:[0,.02,0],t:[.2,-.55,0],l:[.55,.05,.25],r:[.3,-.1,-.15],a:[.22,.14,.1],b:[-.18,.05,-.12],fa:[.3,-.3],fb:[.6,-.6]}),
 hitM:P({h:[-.34,-.2,0],hr:[.3,-.6,0],t:[.72,-.6,0],hd:[.35,-.1,0],l:[.35,-.45,-.1],r:[.3,-.55,.15],a:[.3,0,.1],b:[-.46,.03,-.16],cl:.5}),
 hitT:P({h:[-.2,-.14,0],hr:[-.05,-1,0],t:[-.3,-1.25,-.18],hd:[-.35,-1.1,-.25],l:[.25,-.25,.5],r:[-.1,-.4,-.35],a:[.38,0,.12],b:[-.46,.02,-.18],cl:.35}),
 flyU:P({h:[-.05,-.1,0],hr:[-.55,-.4,0],t:[-.85,-.3,.1],hd:[-.9,.1,0],l:[.35,.1,.5],r:[.3,.2,-.4],a:[.55,.3,.14],b:[.2,.12,-.2],fa:[.6,0],fb:[.8,0],cl:.2}),
 sit:P({h:[-.02,-.8,0],hr:[-.5,-.3,0],t:[-.1,-.4,0],hd:[.2,-.1,0],l:[.4,-.3,.3],r:[-.35,-.75,-.3],a:[.6,.06,.12],b:[.3,.1,-.2],fa:[-.4,0],fb:[.1,-.5],cl:.3}),
 grab2:P({h:[-.02,-.26,0],hr:[.05,-.7,0],t:[.05,-.9,0],l:[.7,.12,.05],r:[.66,.05,-.05],a:[.46,0,.16],b:[-.44,0,-.18],cl:.6}),
 idle:B,
 tidle:P({h:[.02,-.24,0],hr:[.25,-.6,0],t:[.5,-.5,0],hd:[0,-.1,0],l:[.62,-.3,.1],r:[.5,-.4,-.22],a:[.42,0,.16],b:[-.44,0,-.2],cl:.35}),
 crouch:P({h:[-.08,-.5,0],t:[.3,-.6,0],l:[.52,.02,-.1],r:[.4,-.05,.2],a:[.34,0,.12],b:[-.36,.04,-.16],fb:[.5,-.9]}),
 guard:P({h:[-.08,-.14,0],t:[-.05,-.7,0],hd:[.2,-.2,0],l:[.42,.28,-.22],r:[.36,.2,.24],a:[.3,0,.1],b:[-.44,0,-.14]}),
 cguard:P({h:[-.12,-.52,0],t:[.18,-.7,0],hd:[.2,-.2,0],l:[.42,.3,-.2],r:[.36,.22,.22],b:[-.4,.04,-.16],fb:[.5,-.9]}),
 pre:P({h:[0,-.42,0],t:[.4,-.5,0],l:[-.3,-.6,.2],r:[-.4,-.6,-.2]}),
 up1:P({h:[0,.02,0],t:[.1,-.5,0],l:[.4,.3,.1],r:[.3,.1,-.1],a:[.24,.42,.1],b:[-.1,.2,-.12],fa:[.4,-.3],fb:[.7,-.6]}),
 land:P({h:[0,-.36,0],t:[.35,-.55,0],l:[.4,-.4,.2],r:[.2,-.5,-.2]}),
 parry:P({h:[.02,-.16,0],hr:[0,-.4,0],t:[.02,-.25,0],l:[.75,.22,.02],r:[.72,-.02,-.02],cl:0}),
 // パンチ
 jabW:P({h:[-.02,-.13,0],t:[.12,-.5,0],l:[.42,-.04,.0],r:[.38,.06,.16]}),
 jab:P({h:[.08,-.12,0],hr:[.1,-.95,0],t:[.16,-1.15,0],l:[1,.06,-.06],r:[.34,.08,.2],a:[.42,0,.1],b:[-.4,.01,-.14],fb:[.25,-.9]}),
 midW:P({h:[-.05,-.16,0],t:[.05,-1.15,0],r:[.0,-.25,-.1],l:[.6,.1,-.1]}),
 mid:P({h:[.16,-.22,0],hr:[.12,.25,0],t:[.25,.55,0],r:[1,-.14,.1],l:[.1,-.2,.2],a:[.5,0,.1],b:[-.46,.03,-.14],fb:[.6,-.35]}),
 rushP:P({h:[.24,-.3,0],hr:[.25,.2,0],t:[.5,.6,0],hd:[-.2,-.1,0],r:[1,.05,.1],l:[-.4,-.2,.4],a:[.62,0,.1],b:[-.66,.04,-.14],fb:[.7,-.4]}),
 rushW:P({h:[-.1,-.36,0],hr:[.1,-.9,0],t:[.2,-1.3,0],r:[-.35,-.25,-.25],l:[.7,.05,-.05]}),
 // けり（後ろ足）
 kickW:P({h:[.02,-.08,0],hr:[0,-.5,0],t:[.12,-.95,0],a:[.1,0,.06],fa:[0,.3],b:[.28,.62,-.32],fb:[.8,-.5],l:[.45,.15,.1],r:[.25,.05,.05]}),
 kick:P({h:[.06,.02,0],hr:[-.35,.75,.25],t:[-.6,.15,.25],hd:[.15,-.1,0],a:[.06,0,.06],fa:[0,1.0],b:[1.0,1.42,.02],fb:[.75,.2],l:[.3,.0,.4],r:[-.55,-.5,-.2]}),
 loPoke:P({h:[-.06,-.5,0],t:[.35,-1,0],l:[.85,-.5,-.05],r:[.36,.05,.2],b:[-.36,.04,-.16],fb:[.5,-.9]}),
 loKick:P({h:[-.2,-.52,0],hr:[-.1,-.5,0],t:[.1,-.6,0],a:[1.02,.06,.04],fa:[-.4,-.2],b:[-.24,.04,-.12],fb:[.6,-.7],l:[.3,0,.1],r:[-.2,-.7,-.2]}),
 swW:P({h:[-.05,-.52,0],hr:[.1,-1.2,0],t:[.4,-1.1,0],b:[-.5,.08,-.4],l:[.3,-.6,.2],r:[.2,-.6,-.2]}),
 sweep:P({h:[-.14,-.6,0],hr:[-.1,.7,.1],t:[.2,.4,0],a:[-.06,.02,.1],fa:[.5,.6],b:[1.08,.05,-.02],fb:[.6,.1],l:[-.2,-.6,.4],r:[-.4,-.75,-.2]}),
 knee:P({h:[.05,.05,0],t:[.25,-.4,0],l:[.4,.2,.1],r:[-.1,-.2,-.3],a:[.35,.55,.08],fa:[.8,-.2],b:[-.35,.2,-.1],fb:[1,-.5]}),
 airKick:P({h:[0,.05,0],hr:[-.1,-.1,0],t:[.1,-.4,0],b:[.95,.32,-.06],fb:[.5,-.1],a:[.0,.62,.12],fa:[.9,-.2],l:[.2,.2,.4],r:[-.5,-.1,-.3]}),
 // 気合い弾
 kiW:P({h:[-.16,-.32,0],hr:[.1,-1.1,0],t:[.2,-1.3,0],hd:[0,-.1,0],l:[-.1,-.5,-.5],r:[-.42,-.5,-.1],a:[.5,0,.12],b:[-.5,0,-.14],cl:0}),
 ki:P({h:[.2,-.32,0],hr:[.15,-.3,0],t:[.3,-.2,0],hd:[-.1,-.1,0],l:[.9,.02,-.12],r:[.9,-.08,.12],a:[.64,0,.12],b:[-.56,0,-.14],fb:[.5,-.7],cl:0}),
 // 昇り拳
 upW:P({h:[.04,-.52,0],hr:[.2,-.9,0],t:[.5,-1.1,.1],r:[.1,-.75,-.1],l:[.4,.1,.1]}),
 upper:P({h:[.1,.06,0],hr:[-.1,.4,0],t:[-.18,.6,0],hd:[-.3,-.1,0],r:[.28,.95,.05],l:[-.1,-.5,.3],a:[.32,.5,.1],fa:[.6,0],b:[-.16,.02,-.1],fb:[1,-.4]}),
 // 体当たり（インパクト）
 imW:P({h:[-.14,-.4,0],hr:[.2,-1.1,0],t:[.35,-1.4,0],hd:[-.1,-.1,0],r:[-.6,.15,-.3],l:[.6,.15,.0],a:[.5,0,.14],b:[-.55,0,-.2]}),
 im:P({h:[.3,-.3,0],hr:[.3,.4,0],t:[.5,.85,0],hd:[-.2,-.1,0],r:[1,.02,.2],l:[-.3,-.5,.4],a:[.72,0,.12],b:[-.72,.06,-.18],fb:[.8,-.4]}),
 // つめ
 clW:P({h:[-.04,-.22,0],hr:[.2,-.8,0],t:[.3,-1.2,0],r:[-.2,.7,-.35],l:[.6,-.2,.1],cl:.35}),
 cl:P({h:[.14,-.26,0],hr:[.3,-.1,0],t:[.55,.4,0],hd:[-.2,-.1,0],r:[.92,-.12,.25],l:[-.1,-.4,.35],a:[.54,0,.14],b:[-.5,.02,-.18],fb:[.5,-.6],cl:.35}),
 cl2W:P({h:[0,-.24,0],hr:[.2,-.3,0],t:[.4,.3,0],l:[-.1,.65,.4],r:[.5,-.3,-.1],cl:.35}),
 cl2:P({h:[.16,-.28,0],hr:[.3,-.8,0],t:[.55,-1.15,0],hd:[-.2,-.1,0],l:[.95,-.1,-.25],r:[-.1,-.4,-.35],a:[.56,0,.14],b:[-.5,.02,-.18],fb:[.5,-.8],cl:.35}),
 bothW:P({h:[-.06,-.16,0],hr:[0,-.4,0],t:[-.15,-.4,0],l:[.05,.9,.4],r:[-.05,.9,-.4],cl:.35}),
 both:P({h:[.18,-.34,0],hr:[.4,-.3,0],t:[.8,-.3,0],hd:[-.4,-.1,0],l:[.9,-.3,-.12],r:[.9,-.32,.12],a:[.6,0,.16],b:[-.56,.04,-.18],fb:[.6,-.7],cl:.35}),
 loCl:P({h:[.06,-.54,0],hr:[.4,-.2,0],t:[.85,.3,0],hd:[-.6,-.1,0],r:[.9,-.55,.2],l:[.1,-.75,.3],a:[.5,.0,.18],b:[-.6,.06,-.2],fb:[.7,-.6],cl:.35}),
 slide:P({h:[-.1,-.68,0],hr:[-.7,-.4,0],t:[-.4,-.5,0],hd:[.5,-.1,0],a:[.95,.05,.08],b:[.75,.14,-.12],fa:[-.4,-.1],fb:[-.3,-.2],l:[.2,-.2,.4],r:[-.3,-.75,-.2],cl:.35}),
 pounce:P({h:[.1,.0,0],hr:[.9,-.2,0],t:[1.15,-.15,0],hd:[-1,-.05,0],l:[.95,.05,.1],r:[.95,.0,-.1],a:[-.5,.5,.14],b:[-.8,.36,-.16],fa:[1,0],fb:[1.2,0],cl:.35}),
 roarW:P({h:[-.02,-.46,0],hr:[.3,-.5,0],t:[.8,-.5,0],hd:[.2,-.1,0],l:[.2,-.5,-.2],r:[.2,-.5,.2],cl:.9}),
 roar:P({h:[0,-.1,0],hr:[-.1,-.3,0],t:[-.4,-.35,0],hd:[-.35,-.1,0],l:[-.15,-.1,.95],r:[-.15,-.1,-.95],a:[.46,0,.24],b:[-.42,0,-.24],cl:.35}),
 // やられ
 hitH:P({h:[-.2,-.12,0],hr:[-.1,-.6,0],t:[-.5,-.35,.15],hd:[-.6,.3,.2],l:[.3,-.1,.45],r:[.2,-.3,-.4],a:[.4,0,.12],b:[-.46,0,-.18],cl:.3}),
 hitL:P({h:[-.26,-.22,0],hr:[.35,-.6,0],t:[.75,-.6,0],hd:[.5,-.1,0],l:[.3,-.55,-.2],r:[.25,-.55,.2],cl:.6}),
 fly:P({h:[0,-.3,0],hr:[-1.0,-.4,0],t:[-.95,-.3,.1],hd:[-.4,.1,0],l:[.3,.5,.5],r:[.2,.6,-.4],a:[.75,.62,.14],b:[.55,.35,-.2],fa:[.2,0],fb:[.4,0],cl:.2}),
 lie:P({h:[0,-.86,0],hr:[-1.52,-.2,0],t:[-1.5,-.15,0],hd:[-1.5,.1,0],l:[-.2,-.12,.75],r:[-.1,-.1,-.8],a:[.82,.1,.14],b:[.6,.05,-.22],fa:[-1,.4],fb:[-.2,-.5],cl:.2}),
 upk:P({h:[-.1,-.55,0],t:[.6,-.4,0],l:[.3,-.6,.2],r:[.1,-.7,-.2],b:[-.4,.08,-.16],fb:[.8,-.6]}),
 crum:P({h:[-.1,-.58,0],hr:[.3,-.5,0],t:[1.0,-.4,.1],hd:[.6,0,0],l:[.15,-.75,.1],r:[.1,-.8,-.1],a:[.24,.02,.14],b:[-.5,.1,-.16],fb:[1.2,-.4],cl:.2}),
 grab:P({h:[.14,-.18,0],hr:[.1,-.3,0],t:[.3,-.2,0],l:[.85,.02,.05],r:[.82,-.05,-.05],a:[.5,0,.14],cl:.3}),
 toss:P({h:[0,-.3,0],hr:[.1,.5,0],t:[.45,.9,0],l:[.6,-.4,.5],r:[.8,-.3,.3],a:[.5,0,.18],cl:.3}),
 held:P({h:[0,-.05,0],t:[-.25,-.2,0],hd:[-.3,.1,0],l:[.45,-.1,.2],r:[.4,-.1,-.2],a:[.12,.05,.1],b:[-.16,.05,-.12],cl:.2}),
 win:P({h:[0,-.02,0],hr:[0,-.35,0],t:[-.08,-.35,0],hd:[-.1,0,0],r:[.12,.98,-.12],l:[.12,-.5,.42],a:[.16,0,.14],b:[-.16,0,-.18],fb:[0,-.7]}),
 twin:P({h:[0,-.12,0],hr:[0,-.3,0],t:[-.35,-.3,0],hd:[-.45,0,0],l:[.1,.35,.9],r:[.1,.35,-.9],a:[.26,0,.26],b:[-.26,0,-.26],cl:.4})};
// 技 → [構え, 決め…]。技の名前は sim の base（弱・強・強化は同じ絵）
export const HA={jp:['up1','airJab'],jmp:['airPW','airP'],jhp:['airPW','airP'],l:['jabW','jab'],m:['midW','mid'],h:['kickW','kick'],dl:['loPokeW','loPoke'],dm:['loKickW','loKick'],dh:['swW','sweep'],fm:['axeW','axe'],jl:['up1','knee'],jh:['airKW','airKick'],
 n:['kiW','ki'],f:['rushW','rushP'],d:['upW','upper'],b:['kickW','spinK'],im:['imW','im'],rv:['imW','im'],s1:['kiW','ki'],s2:['rushW','rushP','mid','kick','jab'],s3:['upW','upper']};
export const TA={jp:['clW','airCl'],jmp:['cl2W','airCl'],jhp:['bothW','airBoth'],l:['clW','cl'],m:['cl2W','cl2'],h:['bothW','both'],dl:['loClW','loCl'],dm:['loClW','loCl'],dh:['slideW','slide'],fm:['bothW','both'],jl:['clW','airCl'],jh:['bothW','airBoth'],
 n:['clW','cl','cl2'],f:['pounceW','pounce'],d:['roarW','roar'],b:['slideW','under'],im:['imW','im'],rv:['imW','im'],s1:['clW','cl2','cl','both','cl2'],s2:['pounceW','pounce','cl2','cl','both'],s3:['pounceW','pounce','both']};
/* 回転は 手書き[おじぎ,ひねり,かたむき] と 記録の四元数 が まざる。どちらかが四元数なら 四元数で まぜる */
export const e2q=(e)=>{const c1=Math.cos(e[0]/2),s1=Math.sin(e[0]/2),c2=Math.cos(e[1]/2),s2=Math.sin(e[1]/2),c3=Math.cos((e[2]||0)/2),s3=Math.sin((e[2]||0)/2);return[s1*c2*c3+c1*s2*s3,c1*s2*c3-s1*c2*s3,c1*c2*s3-s1*s2*c3,c1*c2*c3+s1*s2*s3]};
const ROT={hr:1,t:1,hd:1,fa:1,fb:1,cL:1,cR:1},slerp=(a,b,k)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1;const o=a.map((v,i)=>v+(b[i]*s-v)*k),l=Math.hypot(...o)||1;return o.map(v=>v/l)};
const yaw=q=>q.length===4?Math.atan2(2*(q[0]*q[2]+q[1]*q[3]),1-2*(q[0]*q[0]+q[1]*q[1])):q[1];
// 手書きの姿勢に ない項目（ひじ・ひざの向き、肩）を おぎなう
export function full(q){if(q.el)return q;const kn=(f,g)=>[1,.25,Math.sin(yaw(f))*.8+g*.12];return{...q,el:[-.35,-1,.75],er:[-.35,-1,-.75],cL:q.t,cR:q.t,ka:kn(q.fa,1),kb:kn(q.fb,-1)}}
/* 本物の動きを使う技： [場面, はじめのコマ, おわりのコマ, 当たりの順(省くと 最初の当たりだけ), {air,sp}]。ここに ない技は 手書きの姿勢 */
export const CM=[{l:['jabB',8,40],m:['gyaku',5,31],hp:['crossA',2,42],h:['mawashi',6,62],lk:['lowk',6,46],mk:['mae',6,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  jh:['jkick',4,30],jmk:['jkick',6,30],f:['oi',6,50],k:['yoko',10,68],im:['swing',4,47],rv:['swing',12,47],s2:['ren',2,182,[0,1,2,3,4,5,6]]},
 {l:['jabA',9,38],m:['crossC',5,42],hp:['swing',9,47],lk:['lowk',6,46],mk:['maeL',5,50],clp:['crj',7,31],cmp:['crp',5,31],chp:['upper',5,34],
  jmk:['jkick',6,30],k:['capo2',9,58],im:['crossB',2,42],rv:['crossB',4,42],n:['ren2',4,60,[0,1,2]],s1:['ren2',4,60,[0,1,2]]}];
const mixA=(a,b,k,n)=>ROT[n]&&(a.length===4||b.length===4)?slerp(a.length===4?a:e2q(a),b.length===4?b:e2q(b),k):a.map((v,i)=>v+((b[i]||0)-v)*k);
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;if(a.el||b.el){a=full(a);b=full(b)}const o={};for(const n in a)o[n]=Array.isArray(a[n])?mixA(a[n],b[n],k,n):a[n]+((b[n]??a[n])-a[n])*k;return o}
const cl=v=>v<0?0:v>1?1:v,out=v=>1-(1-v)**3,io=v=>v*v*(3-2*v),pl=(v,n)=>v**n;
/* 力の つたわる順：腰 → 胸 → 手足（ふり出し）。もどりは 手足 → 胸 → 腰 */
const WHIP={h:.55,hr:.6,t:.9,hd:.7,l:1.7,r:1.7,a:1.05,b:1.35,fa:1,fb:1.2},BACK={h:1.5,hr:1.35,t:1.15,hd:.9,l:.75,r:.75,a:1.2,b:.85,fa:1,fb:1};
function mixL(a,b,k,L){if(k<=0)return a;if(k>=1)return b;if(a.el||b.el){a=full(a);b=full(b)}const o={};for(const n in a){const q=pl(k,L[n]||1);o[n]=Array.isArray(a[n])?mixA(a[n],b[n],q,n):a[n]+((b[n]??a[n])-a[n])*q}return o}
const over=(a,b,k)=>{const o={...b};for(const n of['hr','t','h','l','r'])if(b[n].length===(a[n].length===4?4:3)||n==='h'||n==='l'||n==='r')o[n]=b[n].length===4?b[n]:b[n].map((v,i)=>v+(v-(a[n][i]||0))*k);return o};   // いきおいあまって 行きすぎる
/* 足が すべらない歩き：進んだ きょり d(m) で 足の位置を決める。うしろ足・前足が かわるがわる 地面をつかむ */
function step(id,d,Lc,lift){const g=(u)=>{u-=Math.floor(u);return u<.5?[1-u*4,0]:[-1+io((u-.5)*2)*2,Math.sin((u-.5)*2*Math.PI)]},A=Lc/4/.86,x=g(d/Lc),y=g(d/Lc+.5),c=Math.cos(d/Lc*4*Math.PI);
  const hy=yaw(id.hr),ty=yaw(id.t);const o={h:[id.h[0],id.h[1]+.012-c*.018,id.h[2]],hr:id.hr.length===4?slerp(id.hr,e2q([.05,hy+x[0]*.25,x[0]*.05]),.5):[id.hr[0],id.hr[1]+x[0]*.12,x[0]*.03],t:id.t.length===4?slerp(id.t,e2q([.1,ty-x[0]*.12,0]),.4):[id.t[0]+.04,id.t[1]-x[0]*.08,0],a:[id.a[0]*.5+.165+x[0]*A,x[1]*lift,id.a[2]],b:[id.b[0]*.5-.165+y[0]*A,y[1]*lift,id.b[2]],fa:[x[1]*.35,yaw(id.fa)],fb:[y[1]*.5,yaw(id.fb)+.2]};if(id.el){o.ka=[1,.25,Math.sin(o.fa[1])*.8+.12];o.kb=[1,.25,Math.sin(o.fb[1])*.8-.12];if(o.t.length===4){o.cL=o.cR=o.t}}return o}
/* 近くで当てた時は、手足の先が 相手の体を つきぬけないように そのぶん ふみこみを へらす。p.rg＝相手との きょり(m) */
const near=(p,m,t,su,end,T)=>{if(!p.rg||!m.box||m.air||m.beam)return 0;const k=t<su?((t+1)/su)**2:t<end?1:Math.max(0,1-(t-end)/Math.max(1,T-end));return Math.max(0,Math.min(.34,(m.box[1]/1000-p.rg+.10)/.87))*k};
/* 記録の動きで 技を出す。sim の「当たり始め」と 記録の「当たった瞬間」を ぴったり合わせて、間を のびちぢみさせる */
function clipAtk(p,m,cm,id,tiger,fit){const[n,a,b,seq=[0],op={}]=cm,H=CL[n].hit,t=p.t,su=m.su,end=su+m.ac,T=end+(m.re||12),g=m.multi?m.multi[1]:m.ac,cl0=tiger?.35:/^(lowk|mae|yoko|jkick|mawashi)/.test(n)?.8:1,N=m.multi?m.multi[0]:1,ht=k=>H[seq[k%seq.length]],F=k=>fit?.[m.base+(k%seq.length)]||0;let f,s=0,q;
  if(t<4&&m.sa&&!m.air){q=mix(tiger?POSE.tcharge||POSE.crouch:POSE.crouch,clip(n,a,cl0),t<1?.35:cl(t/4)*.65+.35)}
  if(q);else if(t<su){const u=(t+1)/su;f=a+(ht(0)-a)*(u<1?u**1.12:1);s=F(0)*u*u}
  else if(t<end&&N>1){const k=Math.min(N-1,Math.floor((t-su)/g)),u=((t-su)%g+1)/g,k2=k+1;if(k2>=N){f=ht(k)+u*3;s=F(k)}else if(ht(k2)>ht(k)){f=ht(k)+(ht(k2)-ht(k))*u;s=F(k)+(F(k2)-F(k))*u}else{q=mix(clip(n,ht(k)+3*u,cl0),clip(n,ht(k2)-4*(1-u),cl0),io(u));s=F(k)+(F(k2)-F(k))*u}}
  else if(t<end){f=ht(0)+(t-su)*Math.min(.5,5/m.ac);s=F(0)}
  else{const u=(t-end)/Math.max(1,T-end),f0=ht(N-1)+(N>1?3:Math.min(.5,5/m.ac)*m.ac);f=f0+(b-f0)*u;s=F(N-1)*(1-u)}
  s-=near(p,m,t,su,end,T);q=q||clip(n,f,cl0);if(s)q={...q,h:[q.h[0]+s,q.h[1]-Math.max(0,s)*.12,q.h[2]],a:[q.a[0]+s,q.a[1],q.a[2]],b:[q.b[0]+s,q.b[1],q.b[2]]};
  if(m.air){const y=Math.min(q.a[1],q.b[1]);if(y>0)q={...q,h:[q.h[0],q.h[1]-y*.6,q.h[2]],a:[q.a[0],q.a[1]-y*.6,q.a[2]],b:[q.b[0],q.b[1]-y*.6,q.b[2]]};return t<end?q:mix(q,POSE.upB,io(cl((t-end)/12)))}
  const base=m.cr?(tiger?{...POSE.crouch,cl:.35}:POSE.crouch):id,u=(t-end)/Math.max(1,T-end);return u>.45?mix(q,base,io(cl((u-.45)/.55))):q}
/* 状態から いまの姿勢を決める。clock は 息づかい用、w は 歩いた きょり(m)、hk は くらった技の高さ（どれも見た目だけ） */
export function poseOf(p,clock,w=0,hk='h',fit){const tiger=p.c===1,c0=CL[tiger?'idleT':'idleH'],id0=c0?clip(tiger?'idleT':'idleH',(c0.n-1)*(.5-.5*Math.cos(clock*(tiger?1.9:2.7))),tiger?.35:1):tiger?POSE.tidle:POSE.idle,t=p.t;let q;
  const s=Math.sin(clock*(tiger?3.2:2.7)),s2=Math.sin(clock*(tiger?3.2:2.7)-.9),br={h:[id0.h[0]+s2*.008,id0.h[1]+s*.014,0],...(id0.el?{}:{t:[id0.t[0]-s*.03,id0.t[1]+s2*.02,0]}),l:[id0.l[0]+s2*.012,id0.l[1]-s*.03,id0.l[2]],r:[id0.r[0]-s2*.015,id0.r[1]-s*.025,id0.r[2]]},id={...id0,...br};
  switch(p.st){
   case'walkF':return{...id,...step(id,w,1.12,.13)};
   case'walkB':return{...id,...step(id,w,.86,.09)};
   case'dashF':q=P({...id,h:[.16,-.26,0],hr:[.35,-.5,0],t:[.55,-.5,0],hd:[-.3,-.1,0],a:[.62,.09,.1],b:[-.62,.05,-.14],fb:[1,-.5]});return t<11?mixL(id,q,out(cl(t/5)),WHIP):mix(q,{...id,h:[-.02,-.2,0]},io(cl((t-11)/8)));
   case'rush':{const g=step(id,w,1.9,.34);q={...id,...g,h:[.16,-.27,0],hr:[.5,-.45+yaw(g.hr)*.2,0],t:[.85,-.45,0],hd:[-.55,-.1,0],l:[.55,-.1,.1],r:[-.55,-.35,-.25],fb:[g.fb[0]+.6,-.35]};return mixL(P({...id,h:[-.06,-.38,0],t:[.5,-.8,0],r:[-.2,-.5,-.2]}),q,out(cl(t/6)),WHIP)}
   case'dashB':q=P({...id,h:[-.12,-.06,0],t:[-.06,-.55,0],hr:[0,-.75,0],a:[.55,.13,.1],b:[-.28,.07,-.14]});return t<4?mix(id,{...id,h:[.02,-.26,0]},out(t/4)):t<15?mix({...id,h:[.02,-.26,0]},q,Math.sin(cl((t-4)/11)*Math.PI)):mix({...id,h:[-.06,-.24,0]},id,io(cl((t-15)/8)));
   case'crouch':return mixL(id,tiger?{...POSE.crouch,cl:.35,l:[.6,-.2,.1],r:[.45,-.3,-.1],h:[-.08,-.5+s*.01,0]}:{...POSE.crouch,h:[-.08,-.5+s*.01,0]},out(cl(t/7)),WHIP);
   case'pg':return mix(id,p.lo?POSE.cguard:POSE.guard,out(cl(t/4)));
   case'pre':return mix(id,POSE.pre,out(cl(t/3)));
   case'jump':{const u=cl((152-p.vy)/304);return u<.5?mix(POSE.upA,POSE.up1,io(u*2)):mix(POSE.up1,POSE.upB,io(u*2-1))}
   case'land':return mix(POSE.land,id,io(cl(t/9)));
   case'parry':return mix(id,POSE.parry,out(cl((t+2)/4)));case'recov':return mix(POSE.parry,id,io(cl(t/18)));
   case'block':q=p.lo?POSE.cguard:POSE.guard;{const k=1-out(cl(t/11));return{...q,h:[q.h[0]-.13*k,q.h[1]-.06*k,0],t:[q.t[0]-.22*k,q.t[1]-.1*k,0],l:[q.l[0]-.16*k,q.l[1]+.03*k,q.l[2]],r:[q.r[0]-.14*k,q.r[1]+.03*k,q.r[2]]}}
   case'hit':q=p.lo||hk==='l'?POSE.hitL:hk==='m'?POSE.hitM:p.cmb%2?POSE.hitH:POSE.hitT;{const k=cl(t/Math.max(8,p.stun*.42)),a=over(id,q,.16*(1-k));return mixL(a,id,io(cl((t-p.stun*.4)/(p.stun*.6))),BACK)}
   case'flip':return mix(POSE.fly,POSE.upB,io(cl(t/16)));
   case'fly':{const k=cl(-p.vy/210);return p.vy>0?mix(POSE.flyU,POSE.fly,cl(t/10)):mix(POSE.fly,POSE.lie,io(k))}
   case'down':{const k=Math.max(0,1-t/9);return{...POSE.lie,h:[POSE.lie.h[0],POSE.lie.h[1]+Math.sin(k*Math.PI)*.05,0],a:[POSE.lie.a[0],POSE.lie.a[1]+k*.3,POSE.lie.a[2]],b:[POSE.lie.b[0],POSE.lie.b[1]+k*.18,POSE.lie.b[2]]}}
   case'up':return t<8?mix(POSE.lie,POSE.sit,io(t/8)):t<14?mix(POSE.sit,POSE.upk,io((t-8)/6)):mix(POSE.upk,id,io((t-14)/8));
   case'splat':return mix(POSE.hitT,POSE.crum,io(cl((t-24)/18)));
   case'break':{const a=Math.sin(clock*5),b=Math.sin(clock*7.3);return{...POSE.hitH,h:[a*.06,-.22+b*.02,b*.04],t:[.35+b*.08,-.5+a*.15,a*.14],hd:[.6,a*.4,b*.2],l:[.12,-.82,.2],r:[.1,-.85,-.15],cl:.2}}
   case'crumple':return t<20?over(id,POSE.hitM,.15*(1-t/20)):mix(POSE.hitM,POSE.crum,io(cl((t-20)/22)));
   case'thrown':return mix(id,POSE.held,out(cl(t/5)));case'tech':return mix({...POSE.guard,t:[-.35,-.6,0]},id,io(cl(t/20)));
   case'throw':if(p.conn)return t<14?mix(POSE.grab,POSE.grab2,io(t/14)):t<20?POSE.grab2:t<32?mixL(POSE.grab2,POSE.toss,out(cl((t-20)/7)),WHIP):mix(POSE.toss,id,io(cl((t-32)/13)));return t<THROW.su?mixL(id,POSE.grab,out((t+1)/THROW.su),WHIP):mix(POSE.grab,id,io(cl((t-11)/18)));
   case'win':return mix(id,tiger?{...POSE.twin,t:[POSE.twin.t[0]-s*.05,POSE.twin.t[1],0]}:{...POSE.win,r:[POSE.win.r[0],POSE.win.r[1]+s*.02,POSE.win.r[2]]},io(cl(t/22)));
   case'atk':{const m=CH[p.c].mv[p.mv],B0=m.base,cm=CM[p.c][B0];if(cm&&CL[cm[0]])return clipAtk(p,m,cm,id,tiger,fit);const K=(tiger?TA:HA)[B0],base=m.air?POSE.up1:m.cr?(tiger?{...POSE.crouch,cl:.35}:POSE.crouch):id,W=POSE[K[0]],su=m.su,end=su+m.ac,N=K.length-1;
     const lunge=(k,H)=>{const f=fit?.[B0+k]||0;return f?{...H,h:[H.h[0]+f,H.h[1]-Math.max(0,f)*.25,H.h[2]],...(!tiger&&/^(h|dh|fm|b|jh)$/.test(B0)?{b:[H.b[0]+f*1.15,H.b[1],H.b[2]]}:{}),a:m.air||B0==='d'||B0==='s3'||B0==='h'||B0==='b'?[H.a[0]+f,H.a[1],H.a[2]]:[H.a[0]+f*1.2,H.a[1],H.a[2]]}:H},hit=k=>lunge(k%N,POSE[K[1+k%N]]);
     const snap=Math.min(su-1,m.big||m.sp?4:3),hold=su-snap;                       // ためて → 一気に出す
     let P1;
     if(t<hold){const k=cl((t+1)/Math.max(1,hold*.75));P1=mixL(base,over(base,W,k>=1?.05*cl((t-hold*.75)/8):0),out(k),BACK)}
     else if(t<su)P1=mixL(W,hit(0),pl((t-hold+1)/(snap+1),1.3),WHIP);
     else if(m.multi&&N>1&&t<end){const g=m.multi[1],k=Math.floor((t-su)/g),u=((t-su)%g)/g;P1=k?mixL(over(hit(k),hit(k-1),.1),hit(k),out(cl((u*g+1)/Math.max(2,g-2))),WHIP):hit(0)}
     else{const L=hit(m.multi&&N>1?m.multi[0]-1:N>1&&t>=end?N-1:0),e=t-su;
      if(t<end)P1=over(W,L,.07*Math.sin(cl(e/5)*Math.PI/2));                          // 当たりの間も 少しずつ 押しこむ
      else{const re=m.re||10,u=t-end,F=over(W,L,.07);
       if(m.air)P1=mix(F,POSE.upB,io(cl(u/10)));
       else if((B0==='d'||B0==='s3')&&!tiger)P1=p.y>0?mix(F,p.vy>0?POSE.upper:POSE.up1,.8*cl(u/16)):mix(POSE.land,id,io(cl((t-(su+m.ac+re*.72))/(re*.28))));
       else{const h2=re*(m.big||m.sp?.22:.12);P1=u<h2?mix(F,L,u/h2):mixL(L,base,io(cl((u-h2)/(re-h2))),BACK)}}}
     {const s=B0==='d'||B0==='s3'||m.beam?0:near(p,m,t,su,end,end+(m.re||12));if(s)P1={...P1,h:[P1.h[0]-s,P1.h[1],P1.h[2]],a:[P1.a[0]-s,P1.a[1],P1.a[2]],b:[P1.b[0]-s,P1.b[1],P1.b[2]]}}
     if(B0==='b'&&!tiger){const e=t-su;if(CL.yoko&&t>=su-4&&t<end+4){const k=Math.min(cl((t-su+5)/5),cl((end+4-t)/4)),y=clip('yoko',36.5);P1=mix(P1,{...y,h:[y.h[0],y.h[1]+.02,0],a:[.02,.16,.05],fa:[.9,.6],b:[y.b[0]+(fit?.b0||0),.95,y.b[2]]},k)}P1={...P1,sp:t>=su-6&&t<end+2?e/8*Math.PI*2:0}}
     if((B0==='d'||B0==='s3')&&!tiger&&t>su)P1={...P1,sp:-Math.PI*2*io(cl((t-su-3)/26))};
     return P1}
  }
  return id}
export const flip=q=>{const n=v=>[v[0],v[1],-v[2]],r=v=>v.length===4?[v[0],-v[1],-v[2],v[3]]:[v[0],-v[1],-(v[2]||0)];return{...(q.el?{el:n(q.er),er:n(q.el),cL:r(q.cR),cR:r(q.cL),ka:n(q.kb),kb:n(q.ka)}:{}),h:n(q.h),hr:r(q.hr),t:r(q.t),hd:r(q.hd),l:n(q.r),r:n(q.l),a:n(q.b),b:n(q.a),fa:r(q.fb),fb:r(q.fa),cl:q.cl,sp:-(q.sp||0)}};
