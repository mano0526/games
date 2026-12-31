// 骨組み。部品を 関節の角度で つないで描く（角度は度。0＝まっすぐ下、＋＝左＝後ろへ）
import {pt} from './pt.js';import {shape,line,path,rad,mixh,al} from './paint.js';
export const D={sn:[-62,-228],sf:[60,-224],hn:[-26,6],hf:[30,2],neck:[8,-262],head:[14,-352],ua:112,fa:112,th:262,sh:236};
export const HS=.9; // 頭の大きさ
const J=(g,x,y,a,f)=>{g.save();g.translate(x,y);g.rotate(rad(a));f();g.restore()};
// 部品ごとの 置き場所を 計算する（ゲーム側も 同じ式を使う）
export function rig(g,P,p,ex='n',o={}){const d={...D,...(P.D||{})};const R=(x,y,a,f)=>J(g,x,y,a,f);
 const arm=(s,far,mid)=>{const [x,y]=far?d.sf:d.sn;R(x,y,(far?p.ub:p.ua),()=>{R(0,d.ua,(far?p.fb:p.fa),()=>{pt(g,'fa'+far,g=>P.fa(g,far));const h0=(far?p.hsB:p.hs)||0,h=h0>=2.5?3:h0>=1?2:0;R(0,d.fa,(far?p.hb:p.ha)||0,()=>pt(g,'hand'+far+h,g=>P.hand(g,far,h)))});if(mid!==0)pt(g,'ua'+far,g=>P.ua(g,far))})};
 if(p.g2!=null&&P.wep){const a1=rad(p.ua),a2=rad(p.ua+p.fa),w=rad(p.wa||0);const gx=d.sn[0]-Math.sin(a1)*d.ua-Math.sin(a2)*(d.fa+22)-Math.sin(w)*p.g2,gy=d.sn[1]+Math.cos(a1)*d.ua+Math.cos(a2)*(d.fa+22)+Math.cos(w)*p.g2;const dx=gx-d.sf[0],dy=gy-d.sf[1],l1=d.ua,l2=d.fa+22,L=Math.min(l1+l2-1,Math.max(Math.abs(l1-l2)+1,Math.hypot(dx,dy)));const base=Math.atan2(-dx,dy),k=Math.acos((l1*l1+L*L-l2*l2)/(2*l1*L)),e=Math.acos((l1*l1+l2*l2-L*L)/(2*l1*l2));const sg=p.el||1;p={...p,ub:(base+sg*k)*180/Math.PI,fb:-sg*(Math.PI-e)*180/Math.PI}}
 const leg=far=>{const [x,y]=far?d.hf:d.hn;R(x,y,far?p.tf:p.tn,()=>{R(0,d.th,far?p.sf:p.sn,()=>{R(0,d.sh,-(far?p.tf+p.sf:p.tn+p.sn)+(far?p.ff||0:p.fn||0),()=>pt(g,'foot'+far,g=>P.foot(g,far)));pt(g,'shin'+far,g=>P.shin(g,far))});pt(g,'thigh'+far,g=>P.thigh(g,far))})};
 g.save();g.translate(...(p.hip||[0,0]));
 const body=f=>R(0,0,p.lean||0,f),head=f=>body(()=>R(d.neck[0],d.neck[1],p.head||0,()=>{g.scale(HS,HS);g.translate(d.head[0]-d.neck[0],d.head[1]-d.neck[1]);f()}));
 const wep=()=>{ // 手前の手が にぎる
  body(()=>{const a1=rad(p.ua),a2=rad(p.ua+p.fa);const x=d.sn[0]-Math.sin(a1)*d.ua-Math.sin(a2)*(d.fa+22),y=d.sn[1]+Math.cos(a1)*d.ua+Math.cos(a2)*(d.fa+22);R(x,y,p.wa||0,()=>{g.translate(0,p.w2||0);pt(g,'wep',P.wep)})})};
 head(()=>{P.tailB&&(g.save(),g.translate(-84,-70),pt(g,'tailB',P.tailB,{b:p.sw||0,ax:1}),g.restore());pt(g,'headB',P.headB,{b:(p.sw||0)*.5})});
 body(()=>P.coatB&&pt(g,'coatB',P.coatB,{b:(p.sw||0)*.8+(p.cw||0),y0:-20}));
 const two=p.g2!=null&&P.wep;const uaB=()=>body(()=>{R(d.sf[0],d.sf[1],p.ub,()=>pt(g,'ua1',g=>P.ua(g,1)))});if(two&&!P.uaFront)uaB();else body(()=>arm(0,1));if(P.wep2)body(()=>P.wep2(g,p,d));
 leg(1);leg(0);body(()=>{pt(g,'torso',P.torso);P.coatF&&pt(g,'coatF',P.coatF,{b:(p.sw||0)*.5+(p.cw||0)*.7,y0:-10})});
 if(P.wep&&!P.wepTop&&!o.nowep)wep();if(two)body(()=>arm(0,1,0));
 head(()=>{P.ear&&pt(g,'ear',P.ear);pt(g,'face_'+ex,g=>P.face(g,ex));pt(g,'hairF',P.hairF,{b:(p.sw||0)*.18,y0:-40});P.band&&pt(g,'band',P.band)});
 body(()=>arm(0,0));if(P.wepTop&&!o.nowep)wep();if(P.over)body(()=>P.over(g,p,d));
 g.restore()}
// にぎりこぶし。棒は 手首から 22 下を 横に通る
export function fist(g,o){const c=o.c,s=o.s,lc=mixh(s,'#4a1830',.6);
 shape(g,[[-15,-8],[-19,6],[-25,20],[-24,38],[-8,45],[14,43],[23,32],[22,14],[15,2],[14,-8]],{c,s,d:7,lc});
 // 指4本：棒の向こうから 手前へ まわる
 for(let i=0;i<4;i++){const x=-19+i*12.4;shape(g,[[x-6.2,20],[x-6.6,34],[x-3.6,43-Math.abs(i-1.3)*1.6],[x+3.6,43-Math.abs(i-1.3)*1.6],[x+6.4,34],[x+6,20],[x,16]],{c,s,d:4,lc,ln:1.9})}
 // 親指
 shape(g,[[17,2],[24,12],[20,23],[4,27],[-7,25],[-8,17],[4,16],[10,8]],{c,s,d:4,lc,ln:2})}
export function palm(g,o){const c=o.c,s=o.s,lc=mixh(s,'#4a1830',.6);const f=(x,y,l,w,a)=>{g.save();g.translate(x,y);g.rotate(rad(a));shape(g,[[-w/2,-4],[-w/2,l*.55],[-w*.36,l*.92],[0,l],[w*.36,l*.92],[w/2,l*.55],[w/2,-4]],{c,s,d:3.4,lc,ln:1.9});g.restore()};
 f(-15,30,30,10,12);f(-5,34,36,10.6,4);f(6,34,34,10.6,-4);f(16,29,27,9.6,-13);
 shape(g,[[-14,-8],[-17,8],[-22,26],[-18,40],[0,43],[18,38],[21,24],[16,6],[14,-8]],{c,s,d:6,lc});f(17,12,30,11.5,-48)}
// つまむ手（札・小瓶）
export function pinch(g,o,item){const c=o.c,s=o.s,lc=mixh(s,'#4a1830',.6);const f=(x,y,l,w,a)=>{g.save();g.translate(x,y);g.rotate(rad(a));shape(g,[[-w/2,-4],[-w/2,l*.55],[-w*.36,l*.92],[0,l],[w*.36,l*.92],[w/2,l*.55],[w/2,-4]],{c,s,d:3.4,lc,ln:1.9});g.restore()};
 f(6,34,32,10.6,6);f(15,29,27,9.6,2);item&&item();shape(g,[[-14,-8],[-17,8],[-21,24],[-16,38],[0,41],[17,36],[20,22],[16,6],[14,-8]],{c,s,d:6,lc});f(-12,32,32,10.4,-10);f(-17,14,34,11.5,-14)}
export function foot(g,o){shape(g,[[-22,-14],[-26,14],[-34,30],[-28,42],[20,44],[70,44],[82,34],[70,20],[40,10],[22,-12]],{c:o.c,s:o.s,d:8,hc:mixh(o.c,'#fff',.4),fd:[[[52,16],[58,28],[56,40]]]});shape(g,[[-32,38],[-30,49],[78,50],[84,38],[70,43],[-20,42]],{c:o.sole,s:'#6a5048',d:3,ln:2})}
