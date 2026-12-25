// ガケップチ：体の動き。ポーズは「手・足の行き先」で書き、うで・足は IK で解く。布は その場で物理計算
import * as T from './three.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rad=Math.PI/180;
const ease=t=>t*t*(3-2*t),out=t=>1-(1-t)*(1-t)*(1-t),inn=t=>t*t*t;
// ---- ポーズ ----（前=+z、上=+y、左=+x。手は胸から、足は地面から。角度は度）
const ST={hip:[0,-.09,0],hr:[4,-24,0],sp:[10,12,0],hd:[2,10,0],L:[.10,.06,.40],R:[-.12,-.02,.27],le:[.6,-1,-.25],re:[-.6,-1,-.25],lf:[.13,.09,.24],rf:[-.15,.09,-.22],lp:0,rp:0,lk:[.15,0,1],rk:[-.25,0,1],w:[.05,.85,.5],wr:0};
const P=(o={},b=ST)=>({...b,...o});
const FR=new Set(['fist','gun','sumo']);// 手ぶらで うごく人
const STY={
 fist:P(),
 gun:P({L:[.16,-.06,.34],R:[-.10,.04,.36],hr:[2,-30,0],sp:[4,20,0]}),
 blade:P({hip:[0,-.12,0],hr:[4,-38,0],sp:[7,22,0],hd:[0,20,0],R:[-.10,-.22,.32],L:[.0,-.34,.24],lf:[.15,.09,.30],rf:[-.17,.09,-.30],w:[.10,.62,.78]}),
 hammer:P({hip:[0,-.13,0],hr:[6,-34,0],sp:[12,16,0],hd:[-4,18,0],R:[-.24,-.28,.22],L:[.12,-.16,.34],lf:[.20,.09,.26],rf:[-.22,.09,-.26],w:[.62,.62,-.30]}),
 spear:P({hip:[0,-.13,0],hr:[4,-46,0],sp:[8,16,0],hd:[0,30,0],R:[-.16,-.26,.12],L:[.06,-.06,.40],lf:[.15,.09,.32],rf:[-.18,.09,-.32],w:[.12,.24,.96],two:1}),
 kasa:P({hip:[0,-.08,0],hr:[2,-34,0],sp:[4,18,0],hd:[0,14,0],R:[-.10,-.12,.24],L:[.13,-.24,.26],lf:[.12,.09,.20],rf:[-.13,.09,-.20],w:[-.30,.66,-.69]}),
 sumo:P({hip:[0,-.24,0],hr:[8,-36,0],sp:[16,6,0],hd:[-6,24,0],L:[.24,-.06,.42],R:[-.24,-.12,.36],le:[1,-.5,-.2],re:[-1,-.5,-.2],lf:[.29,.09,.18],rf:[-.31,.09,-.16],lk:[.55,0,1],rk:[-.55,0,1]})};
// 立ち姿の いきづかいの くせ
const base=k=>({kurogane:STY.hammer,shigure:STY.blade,hibana:STY.gun,nagi:STY.fist,misaki:STY.spear,amane:STY.kasa,iwao:STY.sumo})[k];
// 攻撃：かまえ w → 当たる瞬間 h → ふりぬき f
function clips(sty){const B=STY[sty],p=o=>P(o,B);const lung={lf:[.12,.09,.58],rf:[-.15,.10,-.46],rp:28,hip:[0,-.20,.14]},airL={lf:[.12,.42,.18],rf:[-.13,.28,-.22],lp:30,rp:45};
 const C={
 jab:{w:p({L:[.12,.02,.22],R:[-.12,.0,.2],hr:[4,-30,0]}),h:p({hr:[6,-46,0],sp:[8,-10,0],L:[.0,.12,.66],R:[-.14,.05,.2],hip:[0,-.12,.08]}),f:p({hr:[6,-40,0],L:[.04,.1,.5]})},
 cross:{w:p({hr:[4,-46,0],R:[-.16,.02,.12],L:[.08,.1,.36]}),h:p({hr:[8,26,0],sp:[12,26,0],hd:[0,-26,0],R:[.02,.13,.68],L:[.16,.06,.2],hip:[0,-.14,.14],rf:[-.12,.12,-.24],rp:36}),f:p({hr:[8,18,0],sp:[10,18,0],R:[.02,.08,.55]})},
 upper:{w:p({hip:[0,-.26,0],hr:[14,-40,0],sp:[22,-10,0],R:[-.16,-.30,.14]}),h:p({hip:[0,.02,.05],hr:[-6,22,0],sp:[-14,22,0],hd:[-24,0,0],R:[.0,.56,.26],L:[.18,-.08,.16],rf:[-.12,.14,-.2],rp:40}),f:p({hip:[0,.0,0],hr:[-6,26,0],sp:[-16,20,0],R:[.06,.60,.10]})},
 highkick:{w:p({hip:[0,-.10,0],hr:[0,-20,0],rf:[-.12,.45,.10],rp:40,L:[.2,.05,.26]}),h:p({hip:[.04,-.02,.06],hr:[-10,64,-22],sp:[-6,-30,14],rf:[-.02,1.34,.82],rp:-10,rk:[-1,.3,.4],L:[.28,.0,.16],R:[-.30,-.12,-.12],lf:[.05,.09,-.02]}),f:p({hip:[.02,-.06,.04],hr:[-4,84,-14],rf:[.22,1.0,.62],rk:[-1,.3,.3],L:[.24,.02,.2],R:[-.3,-.1,-.1],lf:[.05,.09,.0]})},
 sidekick:{w:p({hip:[0,-.08,-.06],hr:[0,50,-10],rf:[-.05,.55,.22],rk:[-.6,.6,.6],lf:[.05,.09,-.04]}),h:p({hip:[0,-.02,.08],hr:[4,84,-30],sp:[0,-46,22],hd:[0,-30,0],rf:[.0,1.12,1.02],rp:-14,rk:[-1,.4,.2],lf:[.04,.09,-.05],L:[.2,.05,.28],R:[-.2,-.2,-.1]}),f:p({hip:[0,-.05,.04],hr:[2,70,-20],rf:[-.02,.75,.55],rk:[-1,.4,.3],lf:[.04,.09,-.04]})},
 sweep:{w:p({hip:[0,-.42,0],hr:[16,-40,0],sp:[24,0,0],rf:[-.32,.09,-.2]}),h:p({hip:[0,-.50,.02],hr:[8,60,-8],sp:[14,-20,0],rf:[.0,.12,.92],rp:-60,rk:[-.5,1,.2],L:[.24,-.30,.1],R:[-.26,-.36,-.18],lf:[.10,.09,-.05]}),f:p({hip:[0,-.44,0],hr:[8,96,0],rf:[.36,.12,.6],rk:[-.2,1,.3],lf:[.10,.09,-.05]})},
 knee:{w:p({hip:[0,0,0],hr:[8,-20,0],...airL}),h:p({hr:[-16,18,0],sp:[16,10,0],rf:[-.08,.52,.10],rk:[0,.5,1],rp:50,lf:[.1,.06,-.42],lp:60,L:[.2,-.1,.12],R:[-.2,.1,.32]}),f:p({hr:[-8,10,0],rf:[-.1,.4,.1],lf:[.1,.1,-.3],lp:40})},
 backkick:{w:p({hr:[20,20,0],sp:[16,0,0],...airL}),h:p({hr:[58,30,0],sp:[-10,-10,0],hd:[-20,40,0],rf:[-.05,.92,-1.0],rp:86,rk:[-.3,-1,.2],lf:[.1,.45,.1],L:[.2,-.2,.3],R:[-.2,-.2,.2]}),f:p({hr:[40,20,0],rf:[-.08,.6,-.7],rp:70,lf:[.1,.3,.1]})},
 upkick:{w:p({hip:[0,-.25,0],hr:[10,-20,0],rf:[-.12,.12,-.35],rp:40}),h:p({hip:[0,.0,-.05],hr:[-44,16,0],sp:[-12,0,0],hd:[24,0,0],rf:[-.02,1.95,.30],rp:-30,rk:[-.3,0,1],L:[.34,-.10,-.10],R:[-.34,-.12,-.08],lf:[.06,.09,-.02]}),f:p({hip:[0,-.02,-.05],hr:[-34,12,0],rf:[-.05,1.6,.5],lf:[.06,.09,-.02],L:[.3,0,0],R:[-.3,0,0]})},
 stomp:{w:p({hr:[-14,0,0],rf:[-.1,.72,.18],lf:[.1,.62,.12],rk:[-.3,.6,1],lk:[.3,.6,1],R:[-.3,.2,.1],L:[.3,.2,.1]}),h:p({hr:[2,0,0],rf:[-.05,-.14,.05],lf:[.08,.5,.08],rp:20,R:[-.4,.28,-.05],L:[.4,.28,-.05]}),f:p({hr:[4,0,0],rf:[-.05,-.1,.05],lf:[.08,.35,.05],R:[-.36,.2,0],L:[.36,.2,0]})},
 spin:{w:p({hip:[0,0,0],hr:[10,-60,0],...airL}),h:p({hip:[0,0,0],hr:[4,170,0],sp:[4,30,0],R:[-.42,.06,.34],L:[.46,.04,-.10],lf:[.18,.3,.36],rf:[-.18,.3,-.36],lp:20,rp:40,w:[-.55,.05,.85]}),f:p({hr:[4,330,0],sp:[4,24,0],R:[-.42,.02,.3],L:[.44,.02,-.1],...airL,w:[-.6,0,.8]}),spin:1},
 whirl:{w:p({hip:[0,-.3,0],hr:[10,-60,0]}),h:p({hip:[0,.0,0],hr:[0,420,0],R:[-.5,.3,0],L:[.5,.3,0],lf:[.28,.3,.1],rf:[-.1,.6,-.1],rk:[-1,.3,.5]}),f:p({hr:[0,1080,0],R:[-.3,.5,0],L:[.3,.5,0],lf:[.1,.2,.05],rf:[-.08,.35,-.05]}),spin:1},
 palm:{w:p({hip:[0,-.16,-.08],hr:[6,-56,0],R:[-.2,-.05,.02],L:[.0,.12,.42]}),h:p({...lung,hr:[8,30,0],sp:[14,22,0],hd:[-6,-26,0],R:[.02,.10,.68],L:[.24,-.12,-.05]}),f:p({...lung,hr:[8,24,0],sp:[12,18,0],R:[.02,.08,.6],L:[.24,-.1,0]})},
 flykick:{w:p({hip:[0,-.24,-.05],hr:[16,-10,0]}),h:p({hr:[-34,30,0],sp:[18,-14,0],hd:[14,0,0],rf:[-.03,.86,.96],rp:-20,rk:[-.4,.4,1],lf:[.1,.55,-.06],lk:[.2,.4,1],L:[.26,.0,.0],R:[-.3,.05,-.2]}),f:p({hr:[-20,20,0],rf:[-.05,.7,.7],lf:[.1,.4,-.1]})},
 axe:{w:p({hr:[-36,10,0],rf:[-.02,1.8,.35],rk:[-.2,0,1],lf:[.08,.2,-.1],L:[.32,.1,0],R:[-.32,.1,0]}),h:p({hr:[20,10,0],sp:[22,0,0],rf:[-.02,.02,.42],lf:[.1,.4,-.3],lp:50,L:[.36,.2,-.1],R:[-.36,.2,-.1]}),f:p({hr:[16,6,0],rf:[-.04,.1,.3],lf:[.1,.3,-.2],lp:40})},
 blast:{w:p({hr:[4,-50,0],R:[-.18,.02,.1],L:[.1,.1,.36]}),h:p({...lung,hr:[2,14,0],sp:[2,24,0],hd:[0,-20,0],R:[-.02,.10,.66],L:[-.02,-.02,.42]}),f:p({hr:[-6,6,0],sp:[-10,16,0],R:[-.08,.22,.42],L:[.08,.05,.34],hip:[0,-.12,-.06]})},
 shoot:{w:p({hr:[2,-34,0],sp:[2,20,0],R:[-.08,.08,.44],L:[-.06,-.02,.36]}),h:p({hr:[0,-20,0],sp:[-2,30,0],R:[-.06,.12,.60],L:[-.04,.0,.42]}),f:p({hr:[-4,-26,0],sp:[-8,26,0],R:[-.10,.22,.44],L:[-.04,.08,.34]})},
 shootup:{w:p({hip:[0,-.24,0],R:[-.16,-.05,.2]}),h:p({hr:[-6,0,0],sp:[-16,10,0],hd:[-34,0,0],R:[-.06,.64,.14],L:[-.02,.44,.18]}),f:p({hip:[0,-.18,0],sp:[-8,8,0],R:[-.08,.5,.12],L:[.04,.3,.2]})},
 shootdn:{w:p({hr:[10,0,0],R:[-.12,.2,.2],...airL}),h:p({hr:[24,0,0],sp:[34,0,0],hd:[20,0,0],R:[-.04,-.62,.22],L:[.06,-.46,.24],lf:[.2,.6,-.2],rf:[-.2,.55,-.25],lp:50,rp:50}),f:p({hr:[14,0,0],sp:[20,0,0],R:[-.06,-.4,.24],...airL})},
 plant:{w:p({hip:[0,-.2,0],R:[-.1,.3,.2]}),h:p({hip:[0,-.44,.02],hr:[24,0,0],sp:[38,0,0],hd:[-20,0,0],R:[-.04,-.52,.30],L:[.22,-.2,.12],lf:[.2,.09,.34],rf:[-.2,.09,-.3],rp:30}),f:p({hip:[0,-.36,0],sp:[30,0,0],R:[-.06,-.44,.28]})},
 toss:{w:p({hr:[4,-46,0],sp:[8,-10,0],L:[.24,-.34,-.2],hip:[0,-.18,0]}),h:p({hr:[6,10,0],L:[.06,.18,.60],hip:[0,-.12,.1]}),f:p({hr:[4,6,0],L:[.02,.34,.44]})},
 rocket:{w:p({hip:[0,-.34,0],hr:[18,0,0],R:[-.2,-.3,-.05],L:[.2,-.2,.05]}),h:p({hr:[-6,0,0],hd:[-20,0,0],R:[-.16,-.60,-.02],L:[.12,.62,.08],lf:[.08,.1,-.08],rf:[-.08,.22,-.1],lp:50,rp:50}),f:p({hr:[2,0,0],R:[-.2,-.5,.0],L:[.2,.3,.1],...airL})},
 burst:{w:p({hip:[0,-.3,0],hr:[16,0,0],R:[-.1,-.2,.2],L:[.1,-.2,.2]}),h:p({hip:[0,-.05,-.05],hr:[-14,0,0],sp:[-10,0,0],R:[-.5,.1,.1],L:[.5,.1,.1],lf:[.2,.2,.2],rf:[-.2,.2,-.1]}),f:p({hr:[-8,0,0],R:[-.4,0,.1],L:[.4,0,.1]})},
 shove:{w:p({hr:[4,-10,0],R:[-.16,.0,.14],L:[.16,.0,.14],hip:[0,-.18,-.08]}),h:p({...lung,hr:[12,-8,0],sp:[14,0,0],R:[-.12,.06,.60],L:[.12,.06,.62],w:[.7,.7,.1]}),f:p({...lung,R:[-.12,.04,.5],L:[.12,.04,.5]})},
 counter:{w:p({hip:[0,-.2,-.06],hr:[2,-60,0],R:[-.05,.02,.34],L:[.06,-.05,.36],w:[.9,.4,.2]}),h:p({hip:[0,-.22,-.06],hr:[2,-62,0],R:[-.02,.05,.36],L:[.08,-.02,.38],w:[.92,.36,.15]}),f:p({hip:[0,-.2,-.05],hr:[2,-58,0],R:[-.02,.05,.36],L:[.08,-.02,.38],w:[.92,.36,.15]})},
 // 刀・金づち
 bslash:{w:p({hr:[4,-60,0],sp:[4,-14,0],R:[.16,.18,.22],L:[.18,.06,.2],w:[.8,.5,-.3]}),h:p({...lung,hr:[6,4,0],sp:[8,10,0],hd:[0,-6,0],R:[-.06,.08,.60],L:[.26,-.1,.06],w:[.05,.05,1]}),f:p({hr:[8,30,0],sp:[12,20,0],R:[-.38,-.16,.38],L:[.22,-.1,.12],w:[-.75,-.35,.5]})},
 bback:{w:p({hr:[6,30,0],sp:[10,16,0],R:[-.40,-.1,.16],w:[-.9,-.3,-.1]}),h:p({hr:[4,-16,0],R:[-.02,.12,.60],L:[.2,-.08,.12],w:[0,.12,1],hip:[0,-.14,.12]}),f:p({hr:[2,-54,0],sp:[2,-10,0],R:[.24,.22,.34],w:[.8,.5,.35]})},
 bover:{w:p({hip:[0,-.04,-.05],hr:[-6,-20,0],sp:[-12,0,0],R:[-.10,.52,.0],L:[.02,.42,.02],w:[0,.5,-.85]}),h:p({...lung,hr:[14,0,0],sp:[20,4,0],R:[-.02,.04,.60],L:[.04,-.06,.48],w:[0,-.05,1]}),f:p({...lung,hr:[18,4,0],sp:[28,4,0],R:[-.02,-.26,.52],L:[.04,-.34,.42],w:[0,-.62,.78]})},
 bthrust:{w:p({hr:[2,-66,0],sp:[2,-10,0],R:[-.22,.06,-.02],L:[.02,.1,.4],w:[0,.04,1],hip:[0,-.18,-.12]}),h:p({...lung,hr:[8,34,0],sp:[8,30,0],hd:[0,-36,0],R:[.02,.12,.70],L:[.28,-.08,-.18],w:[0,.0,1]}),f:p({...lung,hr:[8,28,0],sp:[8,24,0],R:[.0,.1,.62],L:[.28,-.08,-.1],w:[0,.02,1]})},
 bup:{w:p({hip:[0,-.28,0],hr:[14,-20,0],sp:[20,0,0],R:[-.24,-.40,.16],w:[-.3,-.5,.8]}),h:p({hip:[0,0,0],hr:[-6,6,0],sp:[-12,8,0],hd:[-20,0,0],R:[-.04,.58,.22],L:[.2,.0,.16],w:[0,.92,.4]}),f:p({hip:[0,0,0],hr:[-8,6,0],sp:[-16,0,0],R:[-.02,.56,-.02],w:[.05,.45,-.9]})},
 blow:{w:p({hip:[0,-.34,0],hr:[14,-46,0],sp:[18,0,0],R:[.14,-.2,.2],w:[.9,-.1,.1]}),h:p({hip:[0,-.44,.1],hr:[14,6,0],sp:[24,10,0],R:[-.04,-.38,.52],L:[.26,-.1,.0],w:[0,-.22,1],lf:[.16,.09,.42],rf:[-.18,.09,-.34],rp:26}),f:p({hip:[0,-.40,.06],hr:[12,30,0],sp:[20,14,0],R:[-.38,-.34,.32],w:[-.8,-.2,.5]})},
 bbackair:{w:p({hr:[6,-30,0],R:[-.1,.1,.4],...airL}),h:p({hr:[6,120,0],sp:[6,36,0],hd:[0,30,0],R:[-.06,.08,.62],L:[.3,0,0],w:[.05,.05,1],...airL}),f:p({hr:[6,140,0],sp:[4,30,0],R:[-.3,-.05,.4],w:[-.8,-.1,.6],...airL})},
 plunge:{w:p({hr:[-10,0,0],R:[-.08,.48,.1],L:[.04,.4,.1],w:[0,.8,-.5],...airL}),h:p({hr:[18,0,0],sp:[24,0,0],hd:[16,0,0],R:[-.03,-.42,.30],L:[.05,-.3,.32],w:[0,-1,.08],lf:[.16,.55,-.25],rf:[-.16,.5,-.3],lp:60,rp:60}),f:p({hr:[16,0,0],sp:[20,0,0],R:[-.03,-.40,.28],L:[.05,-.28,.3],w:[0,-1,.1],lf:[.16,.4,-.2],rf:[-.16,.4,-.25]})},
 iai:{w:p({hip:[0,-.32,-.08],hr:[10,-76,0],sp:[16,-10,0],hd:[-6,60,0],R:[.22,-.30,.10],L:[.24,-.34,.04],w:[.35,-.15,-.9],lf:[.14,.09,.40],rf:[-.2,.09,-.40]}),h:p({...lung,hip:[0,-.32,.22],hr:[8,34,0],sp:[8,34,0],hd:[0,-40,0],R:[-.16,.10,.62],L:[.3,-.2,-.1],w:[-.18,.02,1]}),f:p({...lung,hip:[0,-.30,.2],hr:[8,48,0],sp:[8,34,0],hd:[0,-50,0],R:[-.52,.12,.24],L:[.3,-.2,-.1],w:[-.95,.1,.1]})},
 bdash:{w:p({hip:[0,-.26,-.1],hr:[18,-50,0],R:[.1,-.1,-.05],w:[.6,.1,-.8]}),h:p({hip:[0,-.24,.1],hr:[26,10,0],sp:[14,14,0],hd:[-20,-10,0],R:[-.10,.02,.62],w:[-.1,.0,1],lf:[.12,.09,.62],rf:[-.14,.2,-.6],rp:60}),f:p({hip:[0,-.22,.06],hr:[14,30,0],R:[-.44,.0,.28],w:[-.9,.1,.3],lf:[.12,.09,.5],rf:[-.14,.12,-.5],rp:40})}};
 // つかみ・投げ。刀と金づちの人は 左手でつかみ、右手の武器は 引いておく
 const hw=!FR.has(sty),G=(L,R,w)=>hw?{L,R:[-.30,-.20,.02],w:w||[-.35,.35,-.8]}:{L,R};
 C.grab={w:p({hip:[0,-.18,-.08],hr:[4,-24,0],...G([.26,.02,.12],[-.26,.02,.12])}),h:p({...lung,hr:[14,hw?-30:0,0],sp:[12,hw?-14:0,0],hd:[0,hw?30:0,0],...G([.06,.08,.68],[-.06,.08,.66])}),f:p({...lung,hr:[14,hw?-24:0,0],...G([.10,.02,.46],[-.10,.02,.46])})};
 C.hold={w:p({hip:[0,-.12,0],hr:[0,hw?-30:0,0],sp:[4,hw?-10:0,0],hd:[4,hw?26:0,0],...G([.08,.16,.60],[-.08,.14,.60])})};C.pum={w:p({...C.hold.w,hr:[18,0,0],sp:[16,0,0],hip:[0,-.10,.12],...G([.08,.12,.50],[-.08,.10,.50])})};
 C.tf={w:p({hip:[0,-.24,-.12],hr:[-6,hw?-50:-20,0],...G([.12,.10,.34],[-.10,.08,.34])}),h:p({...lung,hr:[16,hw?16:4,0],sp:[16,6,0],...G([.02,.14,.72],[-.08,.12,.72])}),f:p({...lung,hr:[14,hw?12:2,0],sp:[12,4,0],...G([.06,.04,.54],[-.10,.04,.54])})};
 C.tb={w:p({hip:[0,-.26,.02],hr:[16,-10,0],sp:[14,0,0],...G([.08,-.04,.46],[-.08,-.04,.46])}),h:p({hip:[0,-.10,.04],hr:[-34,0,0],sp:[-30,0,0],hd:[-40,0,0],...G([.12,.52,-.34],[-.12,.52,-.34]),lf:[.16,.09,.24],rf:[-.16,.09,.02]}),f:p({hip:[0,-.18,0],hr:[-16,20,0],sp:[-14,0,0],...G([.18,.30,-.30],[-.18,.30,-.30])})};
 C.tu={w:p({hip:[0,-.38,.02],hr:[20,0,0],sp:[16,0,0],...G([.10,-.26,.36],[-.10,-.26,.36])}),h:p({hip:[0,.03,0],hr:[-8,0,0],sp:[-14,0,0],hd:[-34,0,0],...G([.10,.66,.14],[-.10,.66,.14]),lp:26,rp:26}),f:p({hip:[0,-.06,0],sp:[-10,0,0],hd:[-26,0,0],...G([.14,.54,.08],[-.14,.54,.08])})};
 C.td={w:p({hip:[0,-.02,-.02],hr:[-8,0,0],sp:[-10,0,0],...G([.08,.58,.24],[-.08,.58,.24])}),h:p({hip:[0,-.44,.08],hr:[28,0,0],sp:[36,0,0],hd:[-14,0,0],...G([.08,-.42,.44],[-.08,-.42,.44]),lf:[.20,.09,.36],rf:[-.20,.09,-.30],rp:28}),f:p({hip:[0,-.36,.05],hr:[22,0,0],sp:[28,0,0],...G([.10,-.36,.40],[-.10,-.36,.40])})};
 C.brise={w:C.bup.w,h:{...C.bup.h,rf:[-.1,.4,-.1],lf:[.1,.12,-.1],lp:50,rp:50},f:{...C.bup.f,lf:[.1,.2,-.1],rf:[-.1,.35,-.1]}};
 const big=(c,k=1.16)=>{const g=q=>({...q,sp:q.sp.map(v=>v*k),hr:q.hr.map(v=>v*k),hip:[q.hip[0],q.hip[1]*1.25,q.hip[2]*1.4]});return{w:g(c.w),h:g(c.h),f:g(c.f)};};
 C.Palm=C.palm;C.Upkick=big(C.upkick,1.05);C.Sweep=C.sweep;C.Blast=big(C.blast);C.Shootup=big(C.shootup);C.Plant=C.plant;C.Bside=big(C.bslash);C.Bup=big(C.bup);C.Bdown=C.blow;
 // 金づち：両手でにぎり、頭の重さで体がふられる
 const two=c=>{const g=q=>({...q,two:1});return{w:g(c.w),h:g(c.h),f:g(c.f)};};
 C.hsmall=C.shove&&{w:p({hr:[4,-50,0],R:[-.2,-.1,.1],w:[.3,.8,-.4]}),h:p({hr:[8,8,0],sp:[10,14,0],R:[-.05,-.02,.46],L:[.2,-.1,.1],w:[.1,.35,.95],hip:[0,-.14,.1]}),f:p({hr:[8,16,0],R:[-.2,-.14,.38],w:[-.4,.1,.8]})};
 C.hback=two(C.bback);C.hside=two(C.bslash);C.hup=two(C.bup);C.hlow=two(C.blow);C.hover=two(C.bover);C.hbackair=two(C.bbackair);C.hrise=two(C.brise);C.Hside=two(big(C.bslash,1.2));C.Hup=two(big(C.bup));C.Hdown=two(big(C.bover,1.05));C.Hover=two(big(C.bover,1.2));
 C.charge={w:p({hip:[0,-.24,-.1],hr:[20,-40,0],sp:[16,0,0]}),h:p({hip:[0,-.2,.12],hr:[30,-58,0],sp:[16,-14,0],hd:[-24,50,0],L:[.10,.0,.34],R:[-.3,-.3,.05],w:[-.2,.6,-.75],lf:[.12,.09,.5],rf:[-.14,.2,-.5],rp:50}),f:p({hip:[0,-.16,.05],hr:[16,-40,0]})};
 // 銛：右手で 石づきがわを おし、左手は 前に そえる
 if(sty==='spear'){const fr=c=>{const g=q=>({...q,two:1});return{w:g(c.w),h:g(c.h),f:g(c.f)};};C.lunge=fr({w:p({hr:[4,-70,0],sp:[4,-12,0],hd:[0,50,0],hip:[0,-.24,-.16],R:[-.24,-.04,-.22],w:[0,.04,1],lf:[.14,.09,.36],rf:[-.18,.09,-.36]}),h:p({...lung,hr:[14,22,0],sp:[14,24,0],hd:[-6,-30,0],hip:[0,-.26,.22],R:[-.04,.04,.62],w:[0,.0,1],lf:[.12,.09,.66],rf:[-.15,.10,-.52]}),f:p({...lung,hr:[12,14,0],sp:[10,18,0],hip:[0,-.24,.16],R:[-.06,.02,.46],w:[0,.03,1]})});C.Lunge=big(C.lunge,1.12);for(const k of['w','h','f'])C.Lunge[k].two=1;
  C.cast={w:p({two:0,hr:[-10,-64,0],sp:[-8,-18,0],hd:[4,56,0],hip:[0,-.12,-.14],R:[-.26,.30,-.20],L:[.12,.16,.46],w:[0,.10,1],lf:[.12,.14,.40],rf:[-.18,.09,-.30]}),h:p({...lung,two:0,hr:[18,34,0],sp:[20,30,0],hd:[-10,-34,0],R:[.02,.20,.64],L:[.26,-.16,-.16],w:[0,.02,1]}),f:p({...lung,two:0,hr:[16,30,0],sp:[18,26,0],R:[.04,-.10,.56],L:[.24,-.14,-.10],w:[0,0,1]})};
  C.vault=fr({w:p({hr:[20,-20,0],sp:[18,0,0],R:[-.08,.06,.34],w:[0,-.8,.6],hip:[0,-.24,0]}),h:p({hr:[-24,16,0],sp:[26,6,0],R:[-.06,-.18,.46],w:[0,-.55,.83],lf:[.10,.44,.42],rf:[-.10,.34,.26],lp:-10,rp:-10}),f:p({hr:[8,8,0],sp:[16,6,0],R:[-.06,-.20,.42],w:[0,-.35,.93],...airL})});for(const k of['spin','bup','brise','blow','plunge','bthrust'])C[k]=fr(C[k]);}
 // 傘：ひらいて 前へ／上へ／まわりながら
 if(sty==='kasa'){const OP=(w,h,f)=>({w:p(w),h:p(h),f:p(f)});
  C.kopen=OP({hr:[4,-52,0],sp:[6,-10,0],hip:[0,-.20,-.12],R:[-.14,-.10,.08],L:[.04,-.02,.36],w:[.10,-.10,1]},{...lung,hr:[8,16,0],sp:[8,18,0],hd:[0,-20,0],R:[.0,.10,.64],L:[.10,-.04,.46],w:[0,.06,1]},{...lung,hr:[6,12,0],sp:[6,14,0],R:[-.02,.10,.56],L:[.12,-.04,.40],w:[.04,.12,1]});
  C.kup=OP({hip:[0,-.30,0],hr:[12,-16,0],sp:[18,0,0],R:[-.12,-.20,.22],w:[-.1,.5,.85]},{hip:[0,.03,0],hr:[-6,8,0],sp:[-12,6,0],hd:[-26,0,0],R:[-.14,.30,.42],L:[.24,.02,.14],w:[0,1,-.10],lp:22,rp:22},{hip:[0,0,0],hr:[-6,8,0],sp:[-8,4,0],hd:[-16,0,0],R:[-.14,.22,.40],L:[.26,-.06,.12],w:[-.06,1,-.16]});
  C.kspin={w:p({hip:[0,0,0],hr:[6,-60,0],...airL}),h:p({hip:[0,0,0],hr:[4,190,0],sp:[6,20,0],R:[-.40,.10,.34],L:[.44,.10,-.10],lf:[.16,.28,.34],rf:[-.16,.34,-.34],lp:24,rp:44,w:[-.50,.42,.76]}),f:p({hr:[4,340,0],sp:[4,16,0],R:[-.38,.10,.30],L:[.42,.08,-.1],...airL,w:[-.45,.55,.7]}),spin:1};
  C.kdash=OP({hip:[0,-.26,-.1],hr:[16,-46,0],R:[-.12,-.08,.10],w:[.1,.0,1]},{hip:[0,-.26,.12],hr:[28,6,0],sp:[16,10,0],hd:[-24,-8,0],R:[-.02,.04,.62],L:[.10,-.10,.44],w:[0,.04,1],lf:[.12,.09,.60],rf:[-.14,.2,-.6],rp:60},{hip:[0,-.20,.06],hr:[14,10,0],R:[-.10,.06,.44],w:[-.2,.4,.9],lf:[.12,.09,.5],rf:[-.14,.12,-.5],rp:40});
  C.krise={w:p({hip:[0,-.32,0],hr:[12,-40,0],sp:[14,0,0],R:[-.1,.0,.3],w:[0,.6,.8]}),h:p({hip:[0,0,0],hr:[0,380,0],R:[-.14,.28,.42],L:[.44,.18,.10],w:[0,1,-.16],lf:[.10,.12,.06],rf:[-.08,.42,-.10],lp:50,rp:64}),f:p({hr:[0,720,0],R:[-.14,.24,.42],L:[.40,.08,.12],w:[0,1,-.16],lf:[.1,.2,.05],rf:[-.08,.36,-.10],lp:50,rp:60}),spin:1};
  C.kpray=OP({hip:[0,-.10,0],hr:[0,-10,0],sp:[-4,0,0],hd:[-20,0,0],R:[-.14,.12,.42],L:[.20,.06,.36],le:[1,.1,-.2],w:[-.05,1,.05]},{hip:[0,-.04,0],hr:[-4,-4,0],sp:[-10,0,0],hd:[-32,0,0],R:[-.14,.26,.42],L:[.36,.16,.26],le:[1,.1,-.2],w:[0,1,-.12]},{hip:[0,-.08,0],hr:[0,-10,0],hd:[-14,0,0],R:[-.14,.14,.40],L:[.22,.02,.32],w:[-.04,1,-.12]});
  C.Kup=big(C.kup,1.1);C.Kthrust=big(C.bthrust,1.12);}
 // 力士：足を ひらいて 腰を 落とし、手のひらで 突く
 if(sty==='sumo'){const ty=q=>({...q,hr:q.hr?[q.hr[0],q.hr[1]-20,q.hr[2]]:undefined}),OP=(w,h,f)=>({w:p(ty(w)),h:p(ty(h)),f:p(ty(f))}),wide={lf:[.30,.09,.44],rf:[-.32,.10,-.34],rp:20,lk:[.5,0,1],rk:[-.6,0,1]};
  C.tsuR=OP({hr:[6,-40,0],R:[-.24,.02,.14],L:[.12,.08,.46],hip:[0,-.26,-.04]},{...wide,hr:[10,22,0],sp:[18,18,0],hd:[0,-18,0],R:[.02,.16,.70],L:[.24,-.02,.20],hip:[0,-.24,.12]},{...wide,hr:[8,14,0],R:[-.02,.12,.60],L:[.22,.0,.26],hip:[0,-.24,.08]});
  C.tsuL=OP({hr:[6,30,0],L:[.24,.02,.14],R:[-.10,.08,.46],hip:[0,-.26,.0]},{...wide,hr:[10,-44,0],sp:[18,-16,0],hd:[0,20,0],L:[-.02,.16,.70],R:[-.24,-.02,.20],hip:[0,-.24,.14]},{...wide,hr:[8,-36,0],L:[.02,.12,.60],R:[-.22,.0,.26],hip:[0,-.24,.10]});
  C.moro=OP({hr:[2,-6,0],sp:[4,0,0],R:[-.22,-.04,.16],L:[.22,-.04,.16],hip:[0,-.32,-.12]},{...wide,hr:[16,-4,0],sp:[18,0,0],hd:[-16,0,0],R:[-.13,.14,.68],L:[.13,.16,.68],hip:[0,-.20,.18]},{...wide,hr:[14,-4,0],sp:[14,0,0],R:[-.14,.10,.58],L:[.14,.12,.58],hip:[0,-.22,.12]});
  C.harite=OP({hr:[4,-62,0],sp:[6,-22,0],hd:[0,56,0],R:[-.46,.18,-.20],re:[-1,.1,-.4],L:[.10,.04,.46],hip:[0,-.24,-.10]},{...wide,hr:[8,44,0],sp:[12,34,0],hd:[0,-44,0],R:[.10,.18,.62],re:[-1,.1,0],L:[.30,-.16,-.08],hip:[0,-.24,.14]},{...wide,hr:[8,60,0],sp:[12,36,0],hd:[0,-54,0],R:[.34,.12,.44],re:[-1,.1,0],L:[.32,-.20,-.10],hip:[0,-.24,.12]});
  C.heave=OP({hip:[0,-.42,.02],hr:[18,-4,0],sp:[18,0,0],hd:[-20,0,0],R:[-.18,-.34,.34],L:[.18,-.34,.34]},{hip:[0,-.02,.06],hr:[-8,0,0],sp:[-14,0,0],hd:[-30,0,0],R:[-.15,.58,.34],L:[.15,.58,.34],lp:24,rp:24},{hip:[0,-.08,.02],hr:[-6,0,0],sp:[-10,0,0],hd:[-20,0,0],R:[-.26,.54,.12],L:[.26,.54,.12]});
  C.slam=OP({...airL,hr:[-14,0,0],sp:[-24,0,0],hd:[10,0,0],R:[-.18,.58,-.02],L:[.18,.58,-.02]},{hr:[28,0,0],sp:[34,0,0],hd:[-24,0,0],R:[-.12,-.10,.62],L:[.12,-.10,.62],lf:[.20,.44,-.24],rf:[-.20,.40,-.30],lp:56,rp:60},{hr:[24,0,0],sp:[28,0,0],R:[-.14,-.36,.44],L:[.14,-.36,.44],lf:[.20,.32,-.16],rf:[-.20,.28,-.2],lp:44,rp:48});
  C.hipbump=OP({...airL,hr:[14,40,0],sp:[18,0,0],R:[-.24,-.04,.36],L:[.24,-.04,.36]},{hip:[0,.02,-.22],hr:[52,24,0],sp:[-14,-10,0],hd:[-10,40,0],R:[-.34,.0,.38],L:[.34,.0,.38],lf:[.22,.46,.24],rf:[-.22,.42,.20],lp:-10,rp:-6},{hip:[0,.0,-.12],hr:[36,20,0],R:[-.32,-.10,.30],L:[.32,-.10,.30],lf:[.20,.34,.14],rf:[-.20,.30,.08]});
  C.seat=OP({hr:[-10,0,0],sp:[20,0,0],R:[-.42,.36,.10],L:[.42,.36,.10],lf:[.24,.62,.30],rf:[-.24,.62,.30],lk:[.6,.6,1],rk:[-.6,.6,1]},{hip:[0,-.12,-.06],hr:[-22,0,0],sp:[34,0,0],hd:[14,0,0],R:[-.50,.16,.14],L:[.50,.16,.14],lf:[.32,.34,.60],rf:[-.32,.34,.60],lp:-24,rp:-24,lk:[.6,.6,1],rk:[-.6,.6,1]},{hip:[0,-.10,-.04],hr:[-14,0,0],sp:[24,0,0],R:[-.44,.06,.16],L:[.44,.06,.16],lf:[.30,.26,.46],rf:[-.30,.26,.46]});
  // 四股：足を 高く 上げて、両手を ひざに → ふみおろす
  // こちらへ 体を 開いて、前の足を 横へ 高く
  C.shiko={w:p({hip:[.0,-.10,-.17],hr:[4,-78,26],sp:[10,0,12],hd:[-4,0,-22],lf:[-.10,1.12,.80],lp:0,lk:[-.5,.7,.5],rf:[-.02,.09,-.12],rk:[-.6,0,-.2],L:[-.26,-.10,.36],le:[-.3,.4,.8],R:[-.28,-.36,-.22],re:[-.2,.2,-1]}),h:p({hip:[0,-.46,0],hr:[18,-76,0],sp:[16,0,0],hd:[-22,0,0],lf:[-.02,.09,.50],rf:[-.02,.09,-.50],lk:[-.7,0,.9],rk:[-.7,0,-.9],L:[-.34,-.38,.34],R:[-.34,-.38,-.34],le:[-.1,.2,1],re:[-.1,.2,-1]}),f:p({hip:[0,-.42,0],hr:[14,-74,0],sp:[12,0,0],hd:[-16,0,0],lf:[-.02,.09,.48],rf:[-.02,.09,-.48],lk:[-.7,0,.9],rk:[-.7,0,-.9],L:[-.34,-.36,.32],R:[-.34,-.36,-.32],le:[-.1,.2,1],re:[-.1,.2,-1]})};C.Shiko=C.shiko;
  // 猫だまし：顔の前で 手を 打つ
  C.clap=OP({hr:[4,0,0],sp:[6,0,0],R:[-.56,.16,.30],L:[.56,.16,.30],le:[1,-.1,0],re:[-1,-.1,0],hip:[0,-.24,-.04]},{...wide,hr:[14,0,0],sp:[16,0,0],hd:[-14,0,0],R:[-.055,.22,.62],L:[.055,.22,.62],hip:[0,-.22,.14]},{...wide,hr:[10,0,0],R:[-.10,.18,.56],L:[.10,.18,.56],hip:[0,-.24,.10]});
  C.buchi=OP({hip:[0,-.50,-.10],hr:[34,0,0],sp:[20,0,0],hd:[-44,0,0],R:[-.22,-.50,.34],L:[.22,-.40,.20],lf:[.28,.09,.20],rf:[-.32,.12,-.40],rp:36},{hip:[0,-.32,.22],hr:[40,0,0],sp:[8,0,0],hd:[-36,0,0],R:[-.34,.02,.52],L:[.34,.02,.52],le:[1,.1,-.2],re:[-1,.1,-.2],lf:[.26,.10,.46],rf:[-.28,.18,-.56],rp:58},{hip:[0,-.24,.12],hr:[24,0,0],sp:[12,0,0],hd:[-20,0,0],R:[-.24,.0,.50],L:[.24,.0,.50],lf:[.28,.09,.40],rf:[-.30,.10,-.36],rp:24});
  C.tenno={w:p({hip:[0,-.50,0],hr:[20,0,0],sp:[18,0,0],R:[-.20,-.36,.30],L:[.20,-.36,.30]}),h:p({hip:[0,0,0],hr:[-6,0,0],sp:[-10,0,0],hd:[-34,0,0],R:[-.12,.62,.24],L:[.12,.62,.24],lf:[.16,.12,-.10],rf:[-.16,.24,-.16],lp:54,rp:60}),f:p({hr:[0,0,0],R:[-.24,.50,.16],L:[.24,.50,.16],...airL})};
  C.Moro=big(C.moro,1.15);C.Heave=big(C.heave);}
 return C;}
const CLIPS={fist:clips('fist'),gun:clips('gun'),blade:clips('blade'),hammer:clips('hammer'),spear:clips('spear'),kasa:clips('kasa'),sumo:clips('sumo')};
const STK={kurogane:'hammer',shigure:'blade',hibana:'gun',nagi:'fist',misaki:'spear',amane:'kasa',iwao:'sumo'};
const NUM=['lp','rp','wr'],ARR=['hip','hr','sp','hd','L','R','le','re','lf','rf','lk','rk','w'];
function mix(a,b,t,o={}){for(const k of ARR){const x=a[k],y=b[k],r=o[k]||(o[k]=[0,0,0]);r[0]=lerp(x[0],y[0],t);r[1]=lerp(x[1],y[1],t);r[2]=lerp(x[2],y[2],t);}for(const k of NUM)o[k]=lerp(a[k]||0,b[k]||0,t);o.two=t<.5?a.two:b.two;return o;}
const copy=a=>mix(a,a,0);
const EU=new T.Euler(0,0,0,'YXZ');const qe=(r,q)=>q.setFromEuler(EU.set(r[0]*rad,r[1]*rad,r[2]*rad,'YXZ'));
export class Rig{
 constructor(root,key,weapon){this.key=key;this.sty=STK[key];this.B=base(key);this.root=root;this.b={};root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();root.traverse(o=>{if(o.isBone)this.b[o.name]=o;});
  this.r={};for(const n in this.b){const m=inv.clone().multiply(this.b[n].matrixWorld),p=V(),q=Q(),s=V();m.decompose(p,q,s);this.r[n]={p,q};}
  this.par=this.b.hips.parent;const pm=inv.clone().multiply(this.par.matrixWorld);this.parInv=Q();pm.decompose(V(),this.parInv,V());this.parInv.invert();this.parM=pm.clone().invert();
  const L=(a,b)=>this.r[a].p.distanceTo(this.r[b].p);this.la=L('armL','foreL');this.lb=L('foreL','handL');this.lt=L('thighL','shinL');this.ls=L('shinL','footL');this.w=weapon;this.cur=copy(this.B);this.w0=new Map();this.pos={};this.q={};for(const n in this.b){this.pos[n]=V();this.q[n]=Q();}this.hx=this.r.handR.p.clone().sub(this.r.foreR.p).normalize();this.hxL=this.r.handL.p.clone().sub(this.r.foreL.p).normalize();this.wq=Q();this.wp=V();this.look=0;}
 // 肩→ひじ→手首（または 腰→ひざ→足首）
 ik(A,B_,C_,S,Tg,pole,la,lb,restPole){const d=V().subVectors(Tg,S);let L=d.length();const m=(la+lb)*.998;if(L>m){d.multiplyScalar(m/L);L=m;}if(L<.05)L=.05;const dn=d.clone().normalize();const p=pole.clone().addScaledVector(dn,-pole.dot(dn));if(p.lengthSq()<1e-5)p.set(0,0,1).addScaledVector(dn,-dn.z);p.normalize();
  const c=clamp((la*la+L*L-lb*lb)/(2*la*L),-1,1),h=la*Math.sqrt(1-c*c);const E=S.clone().addScaledVector(dn,la*c).addScaledVector(p,h);const T2=S.clone().addScaledVector(dn,L);
  this.pos[A].copy(S);this.pos[B_].copy(E);this.pos[C_].copy(T2);this.align(A,this.r[A].p,this.r[B_].p,restPole,S,E,p);this.align(B_,this.r[B_].p,this.r[C_].p,restPole,E,T2,p);}
 basis(x,p){const X=x.clone().normalize(),Y=p.clone().addScaledVector(X,-p.dot(X)).normalize(),Z=V().crossVectors(X,Y);return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));}
 align(n,ra,rb,rp,a,b,p){const q0=this.basis(V().subVectors(rb,ra),rp),q1=this.basis(V().subVectors(b,a),p);this.q[n].copy(q1.multiply(q0.invert())).multiply(this.r[n].q);}
 solve(p){const r=this.r,Qh=qe(p.hr,Q()),Qs=Qh.clone().multiply(qe([p.sp[0]*.5,p.sp[1]*.45,p.sp[2]*.5],Q())),Qc=Qh.clone().multiply(qe(p.sp,Q()));
  const P0=(n,par,q)=>this.pos[n].copy(r[n].p).sub(r[par].p).applyQuaternion(q).add(this.pos[par]);
  this.pos.hips.copy(r.hips.p).add(V(...p.hip));this.q.hips.copy(Qh).multiply(r.hips.q);P0('spine','hips',Qh);this.q.spine.copy(Qs).multiply(r.spine.q);P0('chest','spine',Qs);this.q.chest.copy(Qc).multiply(r.chest.q);
  // 顔は 体のひねりを打ち消して 前を見る
  const yaw=(p.hr[1]+p.sp[1])*rad,back=((yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const hy=clamp(-back*.75,-1.1,1.1);const Qd=Qc.clone().multiply(qe([p.hd[0]-p.sp[0]*.5,hy/rad+this.look*.4,p.hd[2]],Q()));const Qn=Qc.clone().slerp(Qd,.4);P0('neck','chest',Qc);this.q.neck.copy(Qn).multiply(r.neck.q);P0('head','neck',Qn);this.q.head.copy(Qd).multiply(r.head.q);
  // うで：手の行き先は 腰の向きに対して（胸の位置から）
  const Qy=Q().setFromAxisAngle(V(0,1,0),p.spinArm||0);const cc=V().copy(r.neck.p).sub(r.chest.p).multiplyScalar(.62).applyQuaternion(Qc).add(this.pos.chest);
  const ang=p.hr[1];const turn=Math.abs(ang)>100?Q().setFromAxisAngle(V(0,1,0),(ang-Math.sign(ang)*0)*rad):Qy;
  const WD=V(...p.w).applyQuaternion(turn).normalize();const TR=V(...p.R).applyQuaternion(turn).add(cc),TL=V(...p.L).applyQuaternion(turn).add(cc);
  const S=n=>this.pos[n].copy(r[n].p).sub(r.chest.p).applyQuaternion(Qc).add(this.pos.chest).clone();const sR=S('armR'),sL=S('armL');const back0=V(0,0,-1);
  this.ik('armR','foreR','handR',sR,TR,V(...p.re).applyQuaternion(turn),this.la,this.lb,back0);
  const fd=V().subVectors(this.pos.handR,this.pos.foreR).normalize();
  if(this.w){const q1=this.basis(WD,Math.abs(fd.dot(WD))>.96?V(0,-1,.2):fd),q0=this.basis(V(0,0,1),this.hx);this.q.handR.copy(q1.clone().multiply(q0.invert())).multiply(r.handR.q);const dq=this.q.handR.clone().multiply(r.handR.q.clone().invert());
   const g=this.grip||(this.grip=this.gripOf());this.wp.copy(g).applyQuaternion(dq).add(this.pos.handR);this.wq.copy(this.basis(WD,Math.abs(fd.dot(WD))>.96?V(0,-1,.2):fd)).multiply(this.basis(V(0,1,0),V(0,0,1)).invert());
   if(p.two&&!this.bare)TL.copy(this.wp).addScaledVector(WD,this.sty==='spear'?.40:-.20).sub(V().copy(this.hxL).multiplyScalar(.04));}
  else this.q.handR.copy(this.q.foreR).multiply(r.foreR.q.clone().invert()).multiply(r.handR.q);
  this.ik('armL','foreL','handL',sL,TL,V(...p.le).applyQuaternion(turn),this.la,this.lb,back0);this.q.handL.copy(this.q.foreL).multiply(r.foreL.q.clone().invert()).multiply(r.handL.q);
  const Fy=Math.abs(ang)>100?turn:Q();const ft=(f,sh,th,t,k,pt)=>{const hp=this.pos[th].copy(r[th].p).sub(r.hips.p).applyQuaternion(Qh).add(this.pos.hips).clone();this.ik(th,sh,f,hp,V(t[0],t[1],t[2]).applyQuaternion(Fy),V(...k).applyQuaternion(Fy),this.lt,this.ls,V(0,0,1));this.q[f].copy(Fy).multiply(qe([pt||0,k[0]*28,0],Q())).multiply(r[f].q);};
  ft('footL','shinL','thighL',p.lf,p.lk,p.lp);ft('footR','shinR','thighR',p.rf,p.rk,p.rp);
  // 骨へ書きこむ（親から順に）
  const set=(n,pn)=>{const b=this.b[n];if(!pn){b.quaternion.copy(this.parInv).multiply(this.q[n]);b.position.copy(this.pos[n]).applyMatrix4(this.parM);}else{const pi=this.q[pn].clone().invert();b.quaternion.copy(pi).multiply(this.q[n]);b.position.copy(this.pos[n]).sub(this.pos[pn]).applyQuaternion(pi);}};
  set('hips');set('spine','hips');set('chest','spine');set('neck','chest');set('head','neck');for(const s of'LR'){set('arm'+s,'chest');set('fore'+s,'arm'+s);set('hand'+s,'fore'+s);set('thigh'+s,'hips');set('shin'+s,'thigh'+s);set('foot'+s,'shin'+s);}
  if(this.w){this.w.position.copy(this.wp);this.w.quaternion.copy(this.wq);}}
 gripOf(){ // 右手の にぎりの中心（骨の位置から）
  const hx=this.hx,hy=V(0,0,1),hz=V().crossVectors(hx,hy).multiplyScalar(1);const s=hz.y<0?-1:1;return V().addScaledVector(hx,.062).addScaledVector(hz,-.026*s);}
}
// ---- 状態から ポーズをつくる ----
const RUN={};
function runPose(B,ph,v,sty,o={}){const k=clamp(v/9,.25,1.15),st=.30+.34*k;const leg=q=>{q=((q%1)+1)%1;if(q<.42){const t=q/.42;return{z:lerp(st,-st,t),y:.09+(t>.7?(t-.7)*.35:0),p:t>.6?(t-.6)*110:-14*(1-t)};}const t=(q-.42)/.58;return{z:lerp(-st,st,ease(t)),y:.09+.10+Math.sin(t*Math.PI)*(.20+.36*k),p:lerp(70,-16,t)};};
 const l=leg(ph),r=leg(ph+.5),s=Math.sin(ph*2*Math.PI),c2=Math.cos(ph*4*Math.PI);const a=.34*k;const free=FR.has(sty);
 const p=P({hip:[0,-.10-.035*c2-.05*k,0],hr:[12+13*k,s*12,s*3],sp:[7+5*k,-s*20,0],hd:[-10*k,0,0],lf:[.085,l.y,l.z],rf:[-.085,r.y,r.z],lp:l.p,rp:r.p,lk:[.06,0,1],rk:[-.06,0,1],
  L:[.20,-.10+.12*Math.abs(s)-.02,.08-s*a*1.1],R:[-.20,-.10+.12*Math.abs(s),.08+s*a*1.1],le:[.5,-.5,-1],re:[-.5,-.5,-1]},B);
 if(sty==='blade'){p.R=[-.30,-.34,-.16+s*.06];p.w=[-.25,-.15,-.95];p.re=[-.7,-.3,-1];}if(sty==='spear'){p.two=0;p.R=[-.28,-.30,-.06+s*.05];p.w=[.10,.20,.97];p.re=[-.7,-.2,-1];}if(sty==='hammer'){p.R=[-.22,-.02,.16+s*.05];p.w=[-.15,.55,-.85];p.L=[.22,-.14,.12-s*.2];p.sp[0]+=5;}return p;}
export class Animator{
 constructor(rig){this.rig=rig;this.ph=0;this.cur=copy(rig.B);this.from=copy(rig.B);this.key='';this.bt=1;this.bl=.08;this.time=Math.random()*9;this.C=CLIPS[rig.sty];this.shake=0;this.yaw=0;this.sk=0;this.sv=0;this.pvy=0;this.air=false;}
 target(f,dt,mode){const B=this.rig.B,sty=this.rig.sty,t=this.time;const br=Math.sin(t*2.1),br2=Math.sin(t*1.05+.6);let p,key=f.st,bl=.09;
  const crouch=(k,o={})=>P({...B,hip:[0,B.hip[1]-k,0],sp:[B.sp[0]+k*46,B.sp[1],0],...o},B);
  switch(f.st){
  case'idle':if(Math.abs(f.vx)>1.6&&f.ground!==null&&mode!=='win'&&mode!=='sel'){p=this.brake(f,B,Math.abs(f.vx),f.vx*f.dir>0);key='brake';bl=.05;break;}
   p=P({hip:[br2*.012,B.hip[1]-.012*br,br2*.012],sp:[B.sp[0]+br*1.6,B.sp[1]+br2*2,0],L:[B.L[0],B.L[1]+.014*br,B.L[2]+.01*br2],R:[B.R[0],B.R[1]+.016*Math.sin(t*2.1-.5),B.R[2]]},B);bl=.12;if(f.in.y<-.5&&f.ground==='main'){p=crouch(.30);key='cr';}if(mode==='win'){key='win';p=this.win(t);bl=.3;}break;
  case'run':{const v=Math.abs(f.vx);if(f.vx*f.dir<-.8){p=this.brake(f,B,v,false);key='turn';bl=.05;break;}this.ph+=v*dt/(1.15+.21*v);p=runPose(B,this.ph,v,sty);
   // 走りだし：前へ たおれこむ
   const up=clamp(1-v/(f.c?f.c.run:8),0,1);if(up>.05)p={...p,hr:[p.hr[0]+26*up,p.hr[1],p.hr[2]],hip:[0,p.hip[1]-.07*up,.06*up]};bl=.08;break;}
  case'jsq':p=crouch(.24);bl=.05;break;
  case'respawn':case'enter':p=crouch(.10);break;
  case'air':case'adodge':{if(f.gli){const s=Math.sin(t*3.1);p=P({hip:[0,0,0],hr:[-4,-10+s*4,s*3],sp:[-2,4,0],hd:[8,0,0],R:[-.14,.20,.42],w:[s*.05,1,-.22],L:[.34,.02+s*.04,.12],le:[1,-.1,-.3],lf:[.09,.10+s*.02,.02],rf:[-.08,.26-s*.03,-.12],lp:52,rp:60},B);key='glide';bl=.09;break;}const u=clamp(f.vy/12,-1,1),lean=clamp(f.vx*f.dir/8,-1,1)*14;p=u>0?P({hip:[0,0,0],hr:[4+lean,-16,0],sp:[14-20*u,8,0],hd:[-14*u,0,0],lf:[.12,.52-.14*u,.30],rf:[-.12,.34-.32*u,-.10-.34*u],lp:6,rp:40+34*u,L:[.30,-.06+.40*u,.16+.06*u],R:FR.has(sty)?[-.30,-.10-.26*u,-.10]:[B.R[0]-.08,B.R[1]-.10*u,B.R[2]]},B):P({hip:[0,0,0],hr:[10+lean*.6,-16,0],sp:[14+8*u,8,0],hd:[14,0,0],lf:[.17,.52+.20*u,.30-.10*u],rf:[-.19,.34+.14*u,-.10+.26*u],lp:6+18*u,rp:40-6*u,L:[.40,-.06-.34*u,.10],R:FR.has(sty)?[-.40,-.10-.36*u,.02]:[B.R[0]-.12,B.R[1]-.24*u,B.R[2]-.06]},B);key=u>0?'up':'fl';bl=.12;if(f.tuck>.02){const q=f.tuck,k={hip:[0,0,0],hr:[p.hr[0],p.hr[1],0],sp:[48,0,0],hd:[34,0,0],lf:[.11,.58,.24],rf:[-.11,.54,.16],lp:20,rp:26,L:[.16,-.30,.34],R:FR.has(sty)?[-.16,-.30,.34]:[-.18,-.22,.24]};p=mix(p,P(k,p),q);key='tuck';bl=.04;}if(f.st==='adodge'){p=P({hr:[22,40,0],sp:[24,0,0],lf:[.1,.5,.1],rf:[-.1,.45,-.1],L:[.08,.05,.22],R:[-.08,.02,.22]},B);bl=.05;}break;}
  case'land':p=crouch(f.lag>8?.26:.08);bl=.03;break;
  case'guard':p=P({hip:[0,-.24,-.05],hr:[10,-36,0],sp:[20,10,0],hd:[8,0,0],L:[.04,.16,.27],R:[-.06,.14,.24],w:[.75,.62,.15],lf:[.16,.09,.22],rf:[-.18,.09,-.24]},B);bl=.05;break;
  case'roll':{const q=clamp(f.t/26,0,1);p=P({hip:[0,-.52+.18*Math.sin(q*Math.PI),0],hr:[360*q*(f.rdir===f.dir?1:-1),0,0],sp:[56,0,0],hd:[30,0,0],lf:[.1,.0,0],rf:[-.1,.0,0],L:[.08,-.2,.3],R:[-.08,-.2,.3],w:[-.2,.2,-1],roll:q},B);key='roll';bl=.05;break;}
  case'taunt':{const q=clamp(f.t/10,0,1),w=Math.sin(f.t*.42),e=f.t>40?1-clamp((f.t-40)/12,0,1):q;
   if(sty==='kasa')p=P({hip:[.02,-.03,0],hr:[0,-30*e+f.t*3*0,0],sp:[-4,14*e,6*e],hd:[2,18*e,-14*e],R:[-.10,.02,.18],w:[-.34,.80,-.5],L:[.10,.26*e,.26],le:[1,-.1,0],lf:[.10,.09,.08],rf:[-.08,.09,-.16],rp:24},B);
   else if(sty==='hammer')p=P({hip:[0,-.05,0],hr:[-6*e,-10,0],sp:[-16*e,0,0],hd:[-14*e,0,0],L:[.34,.40*e+.05*w,.10],R:[-.34,.44*e+.05*w,.10],w:[-.2,1,.1],lf:[.24,.09,.10],rf:[-.24,.09,-.06]},B);
   else if(sty==='blade')p=P({hip:[0,0,0],hr:[0,46*e,0],sp:[-6,16*e,0],hd:[-6,-52*e,0],L:[.12,-.34,.10],R:[-.30,.06,.42],w:[-.1+.5*w*(1-q),.25,1],lf:[.12,.09,.05],rf:[-.12,.09,-.08]},B);
   else if(sty==='gun')p=P({hip:[.03,-.02,0],hr:[0,-18*e,0],sp:[-10*e,0,6*e],hd:[16*e,-10,0],L:[.04,.34*e,.24],R:[-.30,-.34,.06],le:[1,.2,-.2],lf:[.16,.09,.12],rf:[-.12,.09,-.08]},B);
   else if(sty==='spear')p=P({two:0,hip:[0,-.02,0],hr:[-6*e,-20,0],sp:[-8*e,0,0],hd:[-10*e,10,0],R:[-.30,.36*e+.05*Math.abs(w),.12],w:[0,1,.05],L:[.30,-.34,.06],le:[1,.1,-.2],lf:[.16,.09,.12],rf:[-.16,.09,-.10]},B);
   else if(sty==='sumo'){const c=this.C.shiko;p=f.t<26?mix(B,c.w,ease(clamp(f.t/14,0,1))):f.t<30?mix(c.w,c.h,inn((f.t-26)/4)):mix(c.h,B,ease(clamp((f.t-42)/10,0,1)));}
   else p=P({hip:[0,-.10,0],hr:[4,-34*e,0],sp:[8,-10,0],hd:[-6,24*e,8*w*e],L:[.10,.10+.06*w,.50],R:[-.24,-.30,-.06],lf:[.16,.09,.26],rf:[-.16,.09,-.26]},B);bl=.08;break;}
  case'spot':p=P({hr:[-10,70,0],sp:[-14,0,0],L:[.1,.05,.2],R:[-.1,.05,.18]},B);bl=.05;break;
  case'stun':p=P({hip:[Math.sin(t*3)*.05,-.16,0],hr:[14,Math.sin(t*2.4)*14,Math.sin(t*3)*7],sp:[26+Math.sin(t*4)*5,0,Math.sin(t*3.2)*9],hd:[24,0,Math.sin(t*3)*14],L:[.2,-.42,.14],R:[-.22,-.42,.12],w:[-.2,-.7,.6]},B);bl=.2;break;
  case'ledge':p=P({hip:[0,-.05,-.04],hr:[4,0,0],sp:[-6,0,0],hd:[-26,0,0],L:[.18,.50,.24],R:[-.18,.50,.24],le:[1,0,-.4],re:[-1,0,-.4],lf:[.1,.12+.02*br,-.02],rf:[-.1,.03,-.08],lp:50,rp:60,w:[-.1,-.6,-.8]},B);bl=.06;break;
  case'climb':case'getup':p=crouch(.42-.3*clamp(f.t/18,0,1),{R:[-.16,-.4,.24],L:[.16,-.42,.28]});bl=.07;break;
  case'down':p=P({hip:[0,-.83,-.1],hr:[-86,8,0],sp:[-4,0,0],hd:[10,0,0],L:[.42,-.02,-.12],R:[-.42,-.02,-.10],lf:[.18,.10,.68],rf:[-.16,.10,.72],lp:-50,rp:-40,lk:[.2,1,.2],rk:[-.2,1,.2],w:[-.7,-.2,.6]},B);bl=.06;break;
  case'hit':{const s=Math.hypot(f.kx,f.ky);
    // 止まっている間：1コマ目から 痛そうに。横へ飛ぶ＝くの字、上へ飛ぶ＝のけぞる（bl=0 で すぐ切りかえる）
    if(f.hs&&s>9){const up=f.ky>Math.abs(f.kx)*1.25,z=clamp(s/30,.55,1);p=up?P({hip:[0,.05,-.04],hr:[-14*z,14,0],sp:[-36*z,10,0],hd:[-46*z,12,0],L:[.46,-.04,-.22],R:[-.44,.02,-.26],lf:[.15,.12,.14],rf:[-.16,.20,-.24],lp:46,rp:58,w:[-.6,.5,-.5]},B)
      :P({hip:[0,-.10,-.30*z],hr:[10*z,10,0],sp:[46*z,8,0],hd:[34*z,-8,0],L:[.24,.06,.60],R:[-.26,.02,.58],lf:[.17,.13,.30],rf:[-.17,.10,.20],lp:-18,rp:-12,w:[-.4,.3,.9]},B);key='ouch';bl=0;break;}
    if(s>12&&f.stun>5){const sp=t*9;p=P({hip:[0,0,0],hr:[-62+Math.sin(sp)*12,20,Math.cos(sp)*10],sp:[-26,Math.sin(sp)*14,0],hd:[-28,0,0],L:[.44,.22,.12+Math.sin(sp)*.1],R:[-.44,.26,.10],lf:[.18,.36,.34+Math.sin(sp)*.1],rf:[-.16,.22,.24-Math.sin(sp)*.1],lp:30,rp:40,w:[-.6,.6,-.4]},B);key='fly';bl=.05;}
    else{p=P({hip:[0,-.08,-.12],hr:[-16,18,6],sp:[f.kpow>7?-22:26,16,0],hd:[-30,20,0],L:[.36,.06,.16],R:[-.34,.0,.06],lf:[.14,.09,.16],rf:[-.16,.09,-.32],w:[-.5,.5,.3]},B);bl=0;}break;}
  case'hold':p=(f.hcd>8?this.C.pum:this.C.hold).w;key=f.hcd>8?'pum':'hold';bl=.05;break;
  case'held':{const w=Math.sin(t*22)*.5;p=P({hip:[0,-.02,-.05],hr:[-8+w*4,w*8,0],sp:[14,w*8,0],hd:[16+w*8,0,0],L:[.22,.18+w*.03,.30],R:[-.22,.16-w*.03,.30],lf:[.14,.12+Math.max(0,w)*.14,-.02+w*.1],rf:[-.14,.12+Math.max(0,-w)*.14,-.08-w*.1],lp:36,rp:40,w:[-.5,-.2,.7]},B);bl=.05;break;}
  case'throw':{const m=f.move;if(!m){p=B;break;}const c=this.C[m.anim],a=m.st*.45;key='t'+m.id;if(f.t<=a){p=c.w;bl=a*dt*.8;}else if(f.t<=m.st+2){p=mix(c.w,c.h,inn(clamp((f.t-a)/(m.st-a),0,1)));bl=0;}else{const q=clamp((f.t-m.st-2)/6,0,1);p=q<1?mix(c.h,c.f,out(q)):mix(c.f,B,ease(clamp((f.t-m.st-9)/Math.max(5,m.rec-9),0,1)));bl=0;}break;}
  case'attack':{const m=f.move,c=this.C[m.anim]||this.C.jab;const ws=m.st*.72;key='a'+m.id;if(f.t<=ws){const q=ease(clamp(f.t/ws,0,1));p=c.w;if(f.charging&&f.chg)p=P({hip:[c.w.hip[0]+Math.sin(t*70)*.006,c.w.hip[1]-.03,c.w.hip[2]-.03]},c.w);bl=ws*dt*.7;}
    else if(f.t<=m.st+Math.min(2,m.ac)){const q=inn(clamp((f.t-ws)/(m.st-ws+1),0,1));p=mix(c.w,c.h,q);bl=0;}
    else{const e=m.st+m.ac,q=clamp((f.t-m.st-2)/Math.max(3,m.ac+5),0,1);if(q<1){p=mix(c.h,c.f,out(q));}else{const z=clamp((f.t-e-5)/Math.max(6,m.rec-6),0,1);const F=c.spin?{...c.f,hr:[c.f.hr[0],c.f.hr[1]%360,0]}:c.f;const end=f.ground!==null?B:P({lf:[.13,.28,.12],rf:[-.14,.2,-.12],lp:20,rp:30,hip:[0,0,0]},B);if(c.spin&&F.hr[1]>180)F.hr[1]-=360;p=mix(F,end,ease(z));if(c.spin&&!this.unw){this.cur.hr[1]=this.cur.hr[1]%360;if(this.cur.hr[1]>180)this.cur.hr[1]-=360;this.unw=1;}}bl=0;}
    break;}
  default:p=B;}
  if(f.st!=='attack')this.unw=0;return{p,key,bl};}
 // ふみとどまる：足を前へ つっぱり、体は うしろへ。sk=true は 走ってきた向きのまま止まる
 brake(f,B,v,sk){const k=clamp(v/7,.3,1),s=sk?1:-1;return P({hip:[0,-.09-.15*k,-.12*k*s],hr:[-20*k*s+(sk?0:6),B.hr[1]+(sk?-14:16)*k,0],sp:[(sk?14:8)*k,B.sp[1],0],hd:[8*k,0,0],lf:[.16,.09+.03*k,sk?.30+.26*k:.18],rf:[-.18,.09,sk?-.10:-.30-.26*k],lp:sk?-20*k:0,rp:sk?0:24*k,L:[.34,-.02,sk?-.02:.26]},B);}
 // 着地のしずみこみ：操作は待たせず、見た目だけ ばねで もどる
 sink(f,dt,g){const on=f.ground!==null;if(on&&this.air&&this.pvy<-3){this.sv=clamp(-this.pvy/20,.15,1)*((f.c?.weight||0)>125?1.25:1)*3.1;}this.air=!on;if(!on){this.pvy=f.vy+(f.ky||0);this.sk=this.sv=0;return;}
  if(dt>0){this.sv+=(-this.sk*230-this.sv*21)*dt;this.sk+=this.sv*dt;}const s=this.sk;if(Math.abs(s)<.002||!/^(idle|run|land)$/.test(f.st))return;g.p={...g.p,hip:[g.p.hip[0],g.p.hip[1]-s,g.p.hip[2]],sp:[g.p.sp[0]+s*70,g.p.sp[1],g.p.sp[2]],hd:[g.p.hd[0]-s*40,g.p.hd[1],g.p.hd[2]]};}
 win(t){const k=this.rig.key,B=this.rig.B,s=Math.sin(t*2);return{kurogane:P({hip:[0,-.02,0],hr:[0,-14,0],sp:[-4,0,0],hd:[-6,0,0],R:[-.26,.30+s*.01,.10],w:[-.25,.9,.1],L:[.30,-.36,.10],lf:[.22,.09,.1],rf:[-.22,.09,-.08]},B),shigure:P({hip:[0,-.02,0],hr:[0,-30,0],sp:[0,0,0],hd:[4,0,0],R:[-.24,-.42,.14],w:[-.35,-.75,.55],L:[.10,-.12,.22],lf:[.1,.09,.06],rf:[-.1,.09,-.06]},B),hibana:P({hip:[0,-.03,0],hr:[0,-20,0],sp:[-6,0,0],R:[-.18,.50,.12],L:[.22,-.30,.10],lf:[.14,.09,.14],rf:[-.12,.09,-.08]},B),nagi:P({hip:[0,-.08+s*.01,0],hr:[4,0,0],sp:[14,0,0],hd:[10,0,0],R:[-.03,.02,.26],L:[.03,.02,.27],le:[1,-.2,0],re:[-1,-.2,0],lf:[.1,.09,.02],rf:[-.1,.09,.0]},B),misaki:P({two:0,hip:[0,-.02,0],hr:[0,-16,0],sp:[-4,0,0],hd:[-4,0,0],R:[-.30,.02+s*.008,.18],w:[-.04,1,.04],L:[.28,-.30,.10],le:[1,.1,-.3],lf:[.14,.09,.10],rf:[-.14,.09,-.06]},B),amane:P({hip:[.02,-.03,0],hr:[0,-24,0],sp:[-2,8,4],hd:[2,8,-8],R:[-.10,.0+s*.01,.20],w:[-.30,.80,-.52],L:[.12,.16+s*.01,.26],le:[1,-.1,0],lf:[.10,.09,.06],rf:[-.08,.09,-.14],rp:18},B),iwao:P({hip:[0,-.06+s*.004,0],hr:[0,0,0],sp:[-6,0,0],hd:[-2,0,0],L:[.46,.10+s*.008,.22],R:[-.46,.10+s*.008,.22],le:[1,-.2,-.1],re:[-1,-.2,-.1],lf:[.34,.09,.08],rf:[-.34,.09,.02],lk:[.5,0,1],rk:[-.5,0,1]},B)}[k];}
 update(f,dt,mode){this.time+=dt;const g=this.target(f,dt,mode);if(mode!=='win'&&mode!=='sel')this.sink(f,dt,g);if(g.key!==this.key){mix(this.cur,this.cur,0,this.from);this.key=g.key;this.bt=0;this.bl=g.bl;}
  this.bt+=dt;const k=this.bl>0?ease(clamp(this.bt/this.bl,0,1)):1;if(k>=1)mix(g.p,g.p,0,this.cur);else mix(this.from,g.p,k,this.cur);
  if(f.st==='roll'){this.cur.hr[0]=g.p.hr[0];const a=g.p.hr[0]*rad,h=this.cur.hip[1]+.985;for(const z of['lf','rf']){const L=[this.cur[z][0],-.42,.26];this.cur[z]=[L[0],h+L[1]*Math.cos(a)-L[2]*Math.sin(a)*1,L[1]*Math.sin(a)*1+L[2]*Math.cos(a)];this.cur[z][2]=-(-L[1]*Math.sin(a))*-1+L[2]*Math.cos(a);}this.cur.lp=this.cur.rp=a/rad;const HA=(v)=>{const y=v[1],z=v[2];return[v[0],y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];};this.cur.L=HA(g.p.L);this.cur.R=HA(g.p.R);this.cur.lk=HA([.1,.2,1]);this.cur.rk=HA([-.1,.2,1]);}
  this.rig.bare=!!f.bare;this.rig.solve(this.cur);}
}
// ---- 布 ----
export class Cloth{
 constructor(rig,def,tex,scene){this.rig=rig;this.d=def;const w=def.nx,h=def.ny,n=w*h;this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);this.first=true;const g=this.g=new T.BufferGeometry();this.pa=new T.BufferAttribute(new Float32Array(n*3),3);this.pa.setUsage(T.DynamicDrawUsage);g.setAttribute('position',this.pa);const uv=new Float32Array(n*2),id=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){uv[(j*w+i)*2]=i/(w-1)*(def.u||1);uv[(j*w+i)*2+1]=1-j/(h-1);}for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;id.push(a,a+w,a+1,a+1,a+w,a+w+1);}g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(id);
  this.mesh=new T.Mesh(g,def.mat);this.mesh.frustumCulled=false;this.mesh.castShadow=true;this.mesh.receiveShadow=true;scene.add(this.mesh);this.rx=def.w/(w-1);this.ry=def.len/(h-1);this.t=Math.random()*9;}
 anchor(i,M,out){const d=this.d,u=i/(d.nx-1)*2-1;const a=d.at(u);const n=a[0],b=this.rig.b[n];const r=this.rig.r[n];out.set(a[1],a[2],a[3]).sub(r.p).applyQuaternion(r.q.clone().invert());return b.localToWorld(out);}
 step(dt,wind,spheres,floor){const d=this.d,w=d.nx,h=d.ny,p=this.p,o=this.o,v=V();this.t+=dt;if(this.first){for(let i=0;i<w;i++){this.anchor(i,0,v);for(let j=0;j<h;j++){const k=(j*w+i)*3;p[k]=o[k]=v.x;p[k+1]=o[k+1]=v.y-this.ry*j;p[k+2]=o[k+2]=v.z-.02*j;}}this.first=false;}
  const pad=(d.pad||0)*this.rig.root.scale.x,g=-13*dt*dt,dr=.968;for(let j=1;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*3;const wk=d.wk||1,gx=wind.x*wk+Math.sin(this.t*2.3+j*.55+i*.4)*wind.g,gz=wind.z+Math.cos(this.t*1.9+j*.6-i*.7)*wind.g;for(let c=0;c<3;c++){const x=p[k+c];let vv=(x-o[k+c])*dr;vv=clamp(vv,-.32,.32);p[k+c]=x+vv+(c===1?g:(c===0?gx:gz)*dt*dt);o[k+c]=x;}}
  for(let i=0;i<w;i++){this.anchor(i,0,v);const k=i*3;p[k]=v.x;p[k+1]=v.y;p[k+2]=v.z;}
  const con=(a,b,L,s)=>{a*=3;b*=3;let x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];const l=Math.sqrt(x*x+y*y+z*z)||1e-6;const q=(l-L)/l*s;const ma=a<w*3?0:1,mb=b<w*3?0:1,m=ma+mb;if(!m)return;x*=q;y*=q;z*=q;p[a]+=x*ma/m;p[a+1]+=y*ma/m;p[a+2]+=z*ma/m;p[b]-=x*mb/m;p[b+1]-=y*mb/m;p[b+2]-=z*mb/m;};
  for(let it=0;it<5;it++){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*w+i;if(j<h-1)con(a,a+w,this.ry,1);if(i<w-1)con(a,a+1,this.rx*(1+(d.flare||0)*j/h),.8);if(i<w-1&&j<h-1){con(a,a+w+1,Math.hypot(this.rx*(1+(d.flare||0)*j/h),this.ry),.25);con(a+1,a+w,Math.hypot(this.rx*(1+(d.flare||0)*j/h),this.ry),.25);}if(j<h-2)con(a,a+2*w,this.ry*1.94,.12);}
   for(let q=w;q<w*h;q++){const k=q*3;for(const s of spheres){const x=p[k]-s.x,y=p[k+1]-s.y,z=p[k+2]-s.z,l2=x*x+y*y+z*z,R=s.r+pad;if(l2<R*R&&l2>1e-8){const l=Math.sqrt(l2),m=(R-l)/l;p[k]+=x*m;p[k+1]+=y*m;p[k+2]+=z*m;}}if(floor!==null&&p[k+1]<floor+.015){p[k+1]=floor+.015;o[k]=p[k]-(p[k]-o[k])*.5;}}}}
 commit(){this.pa.array.set(this.p);this.pa.needsUpdate=true;this.g.computeVertexNormals();}
 reset(){this.first=true;}
}
