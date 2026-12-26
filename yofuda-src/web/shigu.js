// しぐさ：顔と 手の 動き。人の体（folk.js）が 読む。番号は 通信で 使うので ならびを 変えない（足すなら うしろ）
import {T} from './gfx.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),O=[.05,.05,.05,.07,.10],F=[.75,1,1,1,1];
// f(t, 体の大きさ)→{R:{p 手首の場所, fd 指の向き, pn 手のひらの向き, c 指の曲げ, pole ひじの向き},L:…}。前=+z・本人の 左=+x
const cl=x=>x<0?0:x>1?1:x;
const two=f=>t=>({L:f(1,t),R:f(-1,t)});
// なぐる：かまえ（引く）→ 当てる → 止める → もどす。g＝手（1 左・−1 右）、w 引いた所、h 当てる所、tw 腰の ひねり[引く,当てる]、k 長さの 倍率、t 0 まっすぐ 1 横から 2 下から
const ez=x=>{x=cl(x);return x*x*(3-2*x)},m3=(a,b,k)=>V(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);export const HIT=.19;
const PU=(g,w,h,tw,k=1,t=0)=>{const wa=u=>ez(u/(.10*k)),st=u=>cl((u-.10*k)/(HIT-.10*k)),bk=u=>ez((u-.30*k)/(.30*k)),gd=[g*.15,1.05,.24],go=[-g*.13,1.10,.22];return {
 tw:u=>(tw[0]*wa(u)*(1-st(u))+tw[1]*st(u)**.7)*(1-bk(u)),lu:u=>(-.25*wa(u)*(1-st(u))+st(u)**.7)*(1-bk(u)),
 f:u=>{const a=wa(u),s=st(u)**.7,b=bk(u);let p=s>0?m3(w,h,s):m3(gd,w,a);if(t===1)p.x+=g*.20*Math.sin(s*Math.PI)*(1-b);if(t===2)p.z+=.12*Math.sin(s*Math.PI)*(1-b);if(b>0)p.lerp(V(...gd),b);const q=s*(1-b),fw=t===0?V(-g*.10,.02,1):t===1?V(-g*.85*q,.05,1-.55*q):V(-g*.05,.55+.45*q,.8-.35*q),pn=t===0?V(-g*(1-q),-q,.05):t===1?V(-g*.2,-.35,-1):V(-g*.3,.35,-1),A={p,fd:fw,pn,c:FI,pole:t===1?V(g,.15,-.25):V(g*.7,-1,-.35)},B={p:V(...go),fd:V(g*.25,1,.30),pn:V(g*.7,0,-.6),c:FI,pole:V(-g*.6,-1,0)};return g>0?{L:A,R:B}:{R:A,L:B}}}},FI=[.62,1,1,1,1];
export const SG=[
 {k:'wave',n:'手をふる',s:2.2,ex:'glad',f:t=>({R:{p:V(-.31,1.17,.24),fd:V(Math.sin(t*9)*.42,1,.12),pn:V(0,0,1),c:O,pole:V(-.8,-1,-.1)}})},
 {k:'clap',n:'拍手',s:2.2,ex:'glad',f:two((g,t)=>({p:V(g*(.034+.075*Math.abs(Math.sin(t*10))),.985,.37),fd:V(g*-.10,.80,.62),pn:V(-g,0,0),c:O,pole:V(g*.8,-.8,-.2)}))},
 {k:'good',n:'いいね',s:2,ex:'glad',f:()=>({R:{p:V(-.17,1.03,.40),fd:V(.35,.05,1),pn:V(1,0,-.3),c:[0,1,1,1,1],pole:V(-.7,-1,0)}})},
 {k:'point',n:'指さし',s:1.8,ex:'bold',f:t=>({R:{p:V(-.13,1.04+.02*Math.sin(t*7),.47),fd:V(.10,.05,1),pn:V(.2,-1,0),c:[.55,0,.95,1,1],pole:V(-.7,-1,0)}})},
 {k:'fist',n:'よし！',s:2,ex:'win',f:t=>({R:{p:V(-.20,1.10+Math.sin(t*9)*.025,.26),fd:V(.05,1,.15),pn:V(.7,0,-.6),c:F,pole:V(-.8,-1,0)}})},
 {k:'knock',n:'卓を たたく',s:1.5,ex:'grit',f:t=>({R:{p:V(-.17,.815+.075*Math.abs(Math.cos(t*8)),.43),fd:V(.1,-.12,1),pn:V(0,-1,0),c:[.6,.95,.95,.95,1],pole:V(-.8,-.4,-.3)}})},
 {k:'shrug',n:'肩を すくめる',s:2,ex:'lose',sh:1,f:two((g,t)=>({p:V(g*.37,1.00+.02*Math.sin(Math.min(t*4,1.57)),.24),fd:V(g*.75,.22,.55),pn:V(0,1,.15),c:[.05,.12,.16,.2,.25],pole:V(g*.6,-1,-.3)}))},
 {k:'give',n:'お手上げ',s:2.2,ex:'shock',f:two(g=>({p:V(g*.31,1.24,.16),fd:V(g*.12,1,0),pn:V(0,0,1),c:O,pole:V(g,-1,0)}))},
 {k:'chin',n:'考える',s:4,ex:'think',chin:1},
 {k:'bow',n:'おじぎ',s:1.8,ex:'calm',bow:1},
 {k:'f_win',n:'笑う',s:3,ex:'win',face:1},{k:'f_bold',n:'強気の 顔',s:4,ex:'bold',face:1,m:1},{k:'f_lose',n:'困った 顔',s:4,ex:'lose',face:1,m:-1},{k:'f_shock',n:'おどろく',s:2.4,ex:'shock',face:1},{k:'f_grit',n:'にらむ',s:3,ex:'grit',face:1},{k:'f_calm',n:'すまし顔',s:5,ex:'calm',face:1},
 {k:'peace',n:'ピース',s:2.6,ex:'win',sp:.17,f:()=>({R:{p:V(-.205,1.13,.27),fd:V(-.08,1,.10),pn:V(.12,0,1),c:[.95,0,0,1,1],pole:V(-.8,-1,-.1)}})},
 {k:'finger',n:'中指を 立てる',s:2.2,ex:'bold',f:()=>({R:{p:V(-.14,1.12,.36),fd:V(.02,1,.04),pn:V(.10,0,-1),c:[.9,1,0,1,1],pole:V(-.8,-1,0)}})},
 {k:'dance',n:'おどる',s:6,ex:'win',dn:1,f:two((g,t)=>{const a=Math.sin(t*6.6+(g>0?0:Math.PI));return {p:V(g*(.26+.05*a),1.12+.16*a,.24),fd:V(g*.2,1,.2),pn:V(-g*.4,0,.8),c:F.map(v=>v*.6),pole:V(g,-.8,0)}})},
 {k:'punch',n:'',s:.62,ex:'grit',hid:1,fast:1,pu:1,...PU(-1,[-.27,.98,.05],[.02,1.15,.58],[-.42,.62])},
 {k:'drink',n:'',s:2.4,ex:'calm',hid:1},
 {k:'throw',n:'',s:.55,ex:'grit',hid:1,fast:1,tw:t=>-.35+cl(t/.18)*.8,f:t=>{const e=cl(t/.18);return {R:{p:V(-.24+.12*e,1.22-.10*e,-.02+.52*e),fd:V(.1,.8-.9*e,.3+.7*e),pn:V(0,-.2,1),c:O,pole:V(-1,-.4,-.3)}}}},
 {k:'jab',n:'',s:.50,ex:'grit',hid:1,fast:1,pu:1,...PU(1,[.20,1.06,.12],[-.01,1.13,.52],[.18,-.42],.85)},
 {k:'hook',n:'',s:.64,ex:'grit',hid:1,fast:1,pu:1,...PU(1,[.40,1.02,.02],[-.04,1.12,.40],[.50,-.66],1,1)},
 {k:'upper',n:'',s:.74,ex:'grit',hid:1,fast:1,pu:1,...PU(-1,[-.24,.74,.06],[.03,1.20,.38],[-.45,.60],1.15,2)}];
// 連打の 順：左の 早い突き → 右の まっすぐ → 左の 横から → 右の 突き上げ（4回目で たおれる）
export const COMBO=['jab','punch','hook','upper'];
export const SI=Object.fromEntries(SG.map((g,i)=>[g.k,i]));
