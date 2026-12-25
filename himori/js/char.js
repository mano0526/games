// 侍と敵：骨、歩きの混合（実写モーション）、手足のIK、布、倒れ方
import {FIT} from './trials.js';
import * as T from 'three';
import {mat as mat0,tex} from './gfx.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),QT=()=>new T.Quaternion();
const D=Math.SQRT1_2,A=.178;
// 姿勢の癖 [腰を落とす m, 前かがみ]：遠くの影だけでも だれか分かるように
const HAB={_:[0,0],bandit:[.05,.17],twin:[.09,.12],shinobi:[.17,.44],ronin:[.02,-.05],brute:[.05,.24],spear:[.08,.16],sohei:[.03,.02],tate:[.10,.18],archer:[.03,.04],hiya:[.03,.04],boss:[0,-.05]};
const JD=[['hips',null,0,.95,0],['spine','hips',0,1.06,-.012],['chest','spine',0,1.22,-.02],['neck','chest',0,1.475,-.03],['head','neck',0,1.565,-.012]];
for(const [s,x] of[['L',1],['R',-1]])JD.push(['clav'+s,'chest',x*.035,1.425,-.005],['arm'+s,'clav'+s,x*A,1.42,-.02],['fore'+s,'arm'+s,x*(A+.285*D),1.42-.285*D,-.02],['hand'+s,'fore'+s,x*(A+.54*D),1.42-.54*D,-.02],['thigh'+s,'hips',x*.095,.905,0],['shin'+s,'thigh'+s,x*.104,.495,.008],['foot'+s,'shin'+s,x*.108,.085,-.022],['toe'+s,'foot'+s,x*.112,.028,.105]);
JD.push(['kusF','hips',0,1,.13],['kusB','hips',0,1,-.14],['kusL','hips',.17,1,0],['kusR','hips',-.17,1,0],['sodeL','clavL',.20,1.46,-.02],['sodeR','clavR',-.20,1.46,-.02],['saya','hips',.17,.98,.08]);
export const BN=JD.map(j=>j[0]),BI={};BN.forEach((n,i)=>BI[n]=i);const PA=JD.map(j=>j[1]===null?-1:BI[j[1]]),RP=JD.map(j=>V(j[2],j[3],j[4])),RL=JD.map((j,i)=>PA[i]<0?RP[i].clone():RP[i].clone().sub(RP[PA[i]]));
let MO=null;export async function loadMotion(){MO=await fetch('himori/data/motion.json').then(r=>r.json());for(const k in MO){const c=MO[k];c.q={};for(const j in c.tr)if(j!=='_pos')c.q[BI[j]]=new Float32Array(c.tr[j]);c.p=new Float32Array(c.tr._pos)}}
const q1=QT(),q2=QT(),v1=V(),v2=V(),v3=V(),m1=new T.Matrix4();
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const angD=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
/** dir(向き) と ref(ひじ・ひざの向き) から回転の枠を作る */
function frame(d,r,out){const x=v1.copy(r).addScaledVector(d,-r.dot(d)).normalize(),z=v2.crossVectors(d,x);m1.makeBasis(d,x,z);return out.setFromRotationMatrix(m1)}
const seg={};for(const s of['L','R']){for(const [a,b,rf] of[['arm','fore',V(0,-.35,-1)],['fore','hand',V(0,-.35,-1)],['thigh','shin',V(0,0,1)],['shin','foot',V(0,0,1)]]){const d=RP[BI[b+s]].clone().sub(RP[BI[a+s]]);const l=d.length();d.normalize();seg[a+s]={l,i:frame(d,rf,QT()).clone().invert()}}}
// ---------- 素材 ----------
const mat=o=>mat0({snow:o.skin?0:.42,rim:1,...o}); // 人の上の雪は うすく
const PAL={ // 着物 / 袴 / 威し糸 / 紐 / 鎧の色
 hero:{men:0x4a4648,c1:0x343d4b,c2:0x33302d,lace:0x2b384e,cord:0x9c2018,lq:0x15161a,sash:0x5c1712,col:0xcfc6b0,sk:0xd0a07c},
 bandit:{c1:0x4a4336,c2:0x3a342a,lace:0x443322,cord:0x3a2a1c,lq:0x1c1714,sash:0x6b5a42,col:0x7c6e58,sk:0xa87a58},
 spear:{c1:0x3c4738,c2:0x2e2f2a,lace:0x5a3a22,cord:0x2e3b2c,lq:0x241c17,sash:0x4a4a3c,col:0x7d7562,sk:0xa87a58},
 archer:{c1:0x7d6a42,c2:0x453c30,lace:0x5a4a2a,cord:0x7a2a1a,lq:0x241c14,sash:0x2c3a30,col:0x9a8c6c,sk:0xa87a58},
 brute:{c1:0x55302a,c2:0x2b2622,lace:0x5b1e18,cord:0x6d5a3a,lq:0x20140f,sash:0x7c5c2c,col:0x6b5a48,sk:0x9c6c4c},
 boss:{men:0x9a2418,c1:0x2a1717,c2:0x1d1a1a,lace:0x7a130f,cord:0xb8933c,lq:0x2a0f0d,sash:0xb08a3a,col:0x2b2020,sk:0x9c7c66}};
PAL.ronin={c1:0x8a8460,c2:0x5a4436,lace:0x6a5a44,cord:0x8a8474,lq:0x1c1a18,sash:0x8a8068,col:0xb0a68e,sk:0xa87a58};PAL.shinobi={c1:0x1a1c22,c2:0x17181c,lace:0x22242a,cord:0x5a1a14,lq:0x101012,sash:0x5a1a14,col:0x202228,sk:0x9c7050};PAL.kage={c1:0xa39f98,c2:0x1a1a1e,lace:0x26262b,cord:0xb8b4ac,lq:0x0b0b0d,sash:0x2a2a30,col:0x18181b,sk:0x8d8a86};PAL.sohei={c1:0xa8a294,c2:0x2a2622,lace:0x3a3630,cord:0x8a6a2a,lq:0x191613,sash:0x6a4a1c,col:0xcac3b2,sk:0xa87a58};PAL.tate={c1:0x4a3a30,c2:0x2a2420,lace:0x6a3a1c,cord:0x8a6a3a,lq:0x2a1a12,sash:0x5a4426,col:0x8a7a62,sk:0xa07050};PAL.hiya={c1:0x7a3418,c2:0x2c221e,lace:0x5a2a18,cord:0xc08a3a,lq:0x1e1410,sash:0x2a1c18,col:0x9a7a5c,sk:0xa87a58};PAL.gouka={men:0x6a2a10,c1:0x191211,c2:0x120e0e,lace:0xa8380f,cord:0xe08a2a,lq:0x120c0b,sash:0x7a1c0c,col:0x1c1210,sk:0x6d4a3c};PAL.twin={c1:0x5e2230,c2:0x201c22,lace:0x5a2a34,cord:0xc9b27a,lq:0x17151a,sash:0x1c1a20,col:0xb8a890,sk:0xb08864};PAL.sendai={men:0x34312e,c1:0xbdb6a6,c2:0x8f897c,lace:0xb3aa95,cord:0xd8b45a,lq:0x2a2622,sash:0x7a1f16,col:0xe6dfce,sk:0x9c8a78};PAL.shiro={men:0xc4c4c0,c1:0xb6bcc4,c2:0x6d7480,lace:0x7f9ab8,cord:0xd6dbe2,lq:0x3a414c,sash:0x35506e,col:0xd8dde4,sk:0xa9b0b8};
FIT.forEach((f,i)=>{if(i)PAL['hero'+i]={...PAL.hero,...f.p}});
const BR={};for(const k in PAL){BR[k]={};for(const c in PAL[k]){const o=new T.Color(PAL[k][c]);const m=c==='sk'?1.25:c==='lq'?2.2:c==='col'?1.1:c==='lace'?1.35:1.8;o.multiplyScalar(m);if(c!=='sk'&&c!=='men'){const g=o.r*.3+o.g*.5+o.b*.2;o.lerp(new T.Color(g,g,g),c==='cord'?.1:.28)}BR[k][c]=o}}
const MC={};
function mats(kind,names){const p=BR[kind];const f=k=>{switch(k){
 case'cloth1':return mat({tex:'fabric',s:6,tint:p.c1,double:1,vary:.3,moss:0,wet:.75,fuzz:1,ns:.9});case'cloth2':return mat({tex:'fabric',s:5,tint:p.c2,double:1,vary:.35,wet:.75,fuzz:1,ns:.9});
 case'collar':return mat({tex:'fabric',s:7,tint:p.col,double:1,wet:.6,fuzz:1});case'sash':return mat({tex:'fabric',s:6,tint:p.sash,double:1,wet:.7,fuzz:1});case'wrap':return mat({tex:'fabric',s:5,tint:0x8a7f68,double:1,vary:.4,wet:.6,fuzz:1});case'tabi':return mat({tex:'fabric',s:6,tint:0x2d2c30,wet:1,double:1});
 case'lace':return mat({tex:'lace',s:1,mask:tex('lace_m.webp'),tint:0x57504a,tint2:p.lace,double:1,vary:.25,wet:.55,wear:0x8a7a62,wk:.35,ns:1.1});case'lacq':return mat({tex:'lacq',s:2.4,tint:p.lq,double:1,wear:0x8f7a60,wk:.9,vary:.3,wet:.7,env:1.25});
 case'cord':return mat({tex:'rope',s:9,tint:p.cord,color:0xffffff,vary:.2,wet:.6,map:tex('fabric_d.webp',1)});case'mail':return mat({tex:'metal',s:9,tint:0x4c4a48,metal:.75,rough:1.25,vary:.3});case'metal':return mat({tex:'metal',s:3,tint:0x9b958c,metal:.9,rough:1.1});case'gold':return mat({tex:'metal',s:4,tint:0xc99a4a,metal:.95,rough:1.0,wear:0xffd890,wk:.4});
 case'leather':return mat({tex:'lacq',s:3,tint:0x3a2618,rough:1.9,double:1,vary:.3});case'straw':return mat({tex:'straw',s:4,tint:0xcdb894,double:1,vary:.35,wet:.6});case'saya':return mat({color:0x0b0b0e,tex:'lacq',s:2,tint:0xffffff,rough:.8,wet:.4,env:1.4});case'horn':return mat({color:0x1a1512,wet:.4});
 case'skin':return mat({tex:'plaster',s:3,map:tex('plaster_d.webp',1),tint:p.sk,ns:.10,rough:.75,vary:.22,wet:.35,emissive:kind==='kage'?0:0x5a3620,ei:p.men?.65:.4});case'eye':return mat({color:0xe8e2d6,wet:.4});case'menpo':return mat({emissive:/boss|shiro|gouka/.test(kind)?p.men:0,ei:.10,tex:'metal',s:4,tint:p.men||p.lq,double:1,metal:.35,rough:1.75,wear:0x8a8178,wk:.4,vary:.35,env:.8});case'hair':return mat({color:0x0c0a09,vary:.3,wet:.45,double:1,env:.5});case'whair':return mat({color:0x8f8a80,vary:.4,wet:.5,double:1});case'bone':return mat({color:0xb8ab90,wet:.5});
 case'fur':return mat({tex:'thatch',s:3,tint:0x5a4230,double:1,vary:.6,wet:.5});case'tsuka':return mat({tex:'tsuka',s:7,mask:tex('tsuka_m.webp'),tint:0xffffff,tint2:kind==='boss'?0x5a1812:0x27304a,wet:.3});case'tsuba':return mat({tex:'metal',s:5,tint:0x4a423a,metal:.8,wear:0xb89a68,wk:.6});
 case'blade':return mat({tex:'blade',s:1,metal:1,vary:0,wet:0,ns:.15,env:1.5,skin:1,rough:.9});case'iron8':return mat({tex:'metal',s:2.5,tint:0x4a4642,metal:.75,rough:1.3,wear:0xa09a90,wk:.7});case'beam':return mat({tex:'beam',s:2,vary:.2});case'redhair':return mat({color:0x6c1410,double:1});case'endgrain':return mat({tex:'beam',s:2})}return mat({color:0x555555})};
 return names.map(k=>MC[kind+k]||(MC[kind+k]=f(k)))}
// ---------- 刀の型（体の向きの座標：x 左, y 上, z 前。b=刃先の向き, e=刃の向き）----------
const K=(t,p,b,e,c=[0,0,0],h=[0,0,0],ez=0)=>({t,p:V(...p),q:sq(b,e),c,h,ez});
function sq(b,e){const z=V(...b).normalize(),y=V(...e).multiplyScalar(-1);y.addScaledVector(z,-y.dot(z)).normalize();const x=V().crossVectors(y,z);return QT().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
// ez: 0 なめらか / 1 はやく出る(斬る) / 2 ため
const CH=K(0,[-.02,1.02,.34],[.06,.42,.9],[0,-.9,.42],[-.12,.06,0],[0,-.06,0]);           // 正眼
const HASSO=K(0,[-.22,1.30,.12],[-.06,.97,-.22],[0,.2,1],[-.45,0,0],[0,-.06,-.03]);       // 八相
const WAKI=K(0,[-.24,.92,-.02],[-.25,-.35,-.9],[-.1,-.9,.3],[-.7,.12,0],[0,-.11,-.04]);    // 脇構え
const GD=K(0,[-.10,1.16,.33],[.86,.42,.12],[-.1,.25,1],[.1,.02,0],[0,-.09,-.02]);          // 受け
const JO=K(0,[0,1.62,.10],[0,.55,-.83],[0,.83,.55],[0,-.10,0],[0,-.04,0]);                 // 上段
const SAYA=K(0,[.17,1.0,.17],[.24,-.30,-.92],[0,-.95,.3],[.30,.10,0],[0,-.13,0]);
export const ST={chudan:CH,hasso:HASSO,waki:WAKI,guard:GD,jodan:JO,saya:SAYA,drop:K(0,[-.20,.80,.26],[-.30,-.55,.62],[0,-.7,-.6],[.15,.62,.06],[0,-.10,.02]),
 yari:K(0,[-.10,1.02,.02],[.10,.10,1],[0,-1,.1],[-.62,.04,0],[0,-.09,0]),yumi:K(0,[.16,1.06,.40],[.22,.95,.12],[0,-.1,1],[-.55,.06,0],[0,-.07,0]),club:K(0,[-.24,1.24,.10],[-.30,.80,-.45],[0,.4,.9],[-.35,.05,0],[0,-.08,0])};
const C=(o)=>o;
export const MV={ // 攻撃：w ため, a 当たる時間, r もどり, mv 踏みこみ(m), hit 間合い, arc 角度
 s1:C({w:.13,a:.10,r:.30,mv:1.0,hit:2.15,arc:1.25,k:[K(0,[-.17,1.46,.02],[-.35,.62,-.70],[-.1,.7,.7],[-.72,-.05,.05],[0,-.05,-.07],2),K(.55,[.02,1.24,.46],[-.05,.35,.93],[.62,-.75,.3],[.05,.10,0],[0,-.10,.10],1),K(1,[.26,.88,.28],[.72,-.45,.52],[.35,-.9,-.3],[.62,.22,-.05],[0,-.13,.15],1)]}),
 s2:C({w:.12,a:.10,r:.30,mv:.9,hit:2.15,arc:1.25,k:[K(0,[.27,.86,.16],[.60,-.48,-.62],[.4,-.6,.6],[.72,.18,-.05],[0,-.12,.02],2),K(.5,[.02,1.14,.48],[.15,.10,.98],[-.7,.70,.1],[0,.05,0],[0,-.09,.12],1),K(1,[-.28,1.44,.24],[-.62,.74,.22],[-.7,-.1,-.7],[-.70,-.05,.06],[0,-.04,.10],1)]}),
 s3:C({w:.16,a:.11,r:.36,mv:1.15,hit:2.3,arc:1.6,k:[K(0,[-.30,1.22,.02],[-.75,.12,-.64],[-.6,0,.8],[-.95,.02,0],[0,-.09,-.06],2),K(.5,[.0,1.16,.50],[-.12,.02,1],[1,-.05,.1],[0,.08,0],[0,-.14,.14],1),K(1,[.34,1.12,.20],[.88,.05,.10],[-.1,0,-1],[.92,.08,0],[0,-.12,.16],1)]}),
 s4:C({w:.26,a:.10,r:.52,mv:1.5,hit:2.4,arc:.9,heavy:1,k:[K(0,[-.02,1.70,-.04],[-.05,.18,-.98],[0,.98,.2],[-.12,-.24,0],[0,.02,-.10],2),K(.5,[-.01,1.36,.48],[0,.42,.91],[0,-.91,.42],[.0,.12,0],[0,-.12,.16],1),K(1,[0,.80,.36],[.02,-.42,.91],[0,-.91,-.42],[.05,.42,0],[0,-.24,.24],1)]}),
 iai:C({w:.05,a:.12,r:.46,mv:2.6,hit:2.6,arc:1.9,one:1,heavy:1,k:[K(0,[.15,1.02,.22],[.50,-.10,-.86],[.8,-.1,.5],[.45,.16,0],[0,-.16,0],2),K(.45,[-.06,1.16,.52],[.35,.05,.93],[-.95,.05,.3],[-.05,.14,0],[0,-.19,.18],1),K(1,[-.46,1.30,.26],[-.90,.22,-.12],[-.1,.1,-1],[-.85,.08,.05],[0,-.18,.24],1)]}),
 thrust:C({w:.55,a:.13,r:.62,mv:1.7,hit:3.0,arc:.32,k:[K(0,[-.20,1.10,-.32],[.10,.03,1],[0,-1,0],[-.95,.05,0],[0,-.12,-.13],2),K(1,[-.02,1.18,.50],[.02,.0,1],[0,-1,0],[-.15,.20,0],[0,-.17,.24],1)]}),
 sweep:C({w:.62,a:.17,r:.62,mv:.8,hit:2.9,arc:1.8,k:[K(0,[-.24,1.12,-.10],[-.88,.05,-.45],[-.5,0,.9],[-1.0,.05,0],[0,-.10,-.05],2),K(.5,[-.05,1.05,.24],[-.1,-.03,1],[1,0,.1],[-.3,.1,0],[0,-.14,.1],1),K(1,[.10,1.05,.10],[.88,-.05,.45],[.4,0,-.9],[.35,.1,0],[0,-.12,.1],1)]}),
 smash:C({w:.95,a:.13,r:1.05,mv:1.5,hit:2.5,arc:.75,heavy:1,red:1,k:[K(0,[-.03,1.68,-.10],[-.08,.10,-.98],[0,.98,.1],[-.15,-.32,0],[0,.03,-.14],2),K(.5,[0,1.36,.46],[0,.45,.9],[0,-.9,.45],[0,.12,0],[0,-.12,.15],1),K(1,[0,.74,.38],[0,-.55,.83],[0,-.83,-.55],[0,.55,0],[0,-.30,.24],1)]}),
 shoot:C({w:1.0,a:.10,r:.75,mv:0,hit:14,arc:.5,k:[K(0,[.10,1.47,.60],[-.05,1,.02],[0,0,1],[-1.12,0,0],[0,-.08,-.02],2),K(1,[.13,1.45,.60],[-.02,1,.22],[0,-.2,1],[-1.16,-.03,0],[0,-.08,-.03],1)]}),
 e1:C({w:.52,a:.12,r:.55,mv:1.35,hit:2.15,arc:.9,of:'s1'}),e2:C({w:.34,a:.12,r:.55,mv:1.0,hit:2.15,arc:.9,of:'s2'}),e3:C({w:.60,a:.13,r:.6,mv:1.2,hit:2.25,arc:1.4,of:'s3'}),e4:C({w:.74,a:.11,r:.8,mv:1.8,hit:2.35,arc:.6,of:'s4'}),
 n1:C({w:.56,a:.12,r:.62,mv:1.3,hit:2.2,arc:1.5,of:'s3'}),k1:C({w:.72,a:.12,r:.95,mv:3.4,hit:2.7,arc:1.7,one:1,heavy:1,of:'iai'}),
 b1:C({w:.46,a:.12,r:.34,mv:1.5,hit:2.65,arc:1.2,of:'s1'}),b2:C({w:.30,a:.12,r:.34,mv:1.2,hit:2.65,arc:1.2,of:'s2'}),b3:C({w:.72,a:.13,r:.7,mv:1.7,hit:2.8,arc:1.6,of:'s3'}),b4:C({w:1.05,a:.12,r:1.0,mv:2.4,hit:2.7,arc:.7,red:1,heavy:1,of:'s4'}),biai:C({w:.95,a:.12,r:1.05,mv:4.6,hit:2.9,arc:1.7,one:1,heavy:1,of:'iai'})};
// とどめの突き・灯の技（月輪／雨貫き／灯の刃）
MV.stab=C({w:.13,a:.07,r:1.1,mv:.3,hit:2,arc:.5,heavy:1,k:[K(0,[-.22,1.12,-.06],[.12,.0,1],[0,-1,0],[-.85,.05,0],[0,-.13,-.08],2),K(1,[-.02,1.20,.56],[.02,.05,1],[0,-1,0],[-.12,.20,0],[0,-.17,.26],1)]});
MV.getsu=C({w:.20,a:.30,r:.42,mv:.2,hit:3.0,arc:3.2,heavy:1,k:[K(0,[-.30,1.08,-.04],[-.88,.0,-.46],[-.5,0,.9],[-1.0,.10,0],[0,-.17,-.05],2),K(.35,[-.02,1.06,.50],[-.25,-.02,.96],[.96,0,.25],[-.1,.14,0],[0,-.20,.06],0),K(1,[.10,1.06,.48],[.35,.0,.93],[.93,0,-.35],[.35,.14,0],[0,-.20,.08],1)]});
MV.ama=C({w:.17,a:.17,r:.44,mv:5.4,hit:1.9,arc:.75,heavy:1,k:[K(0,[-.24,1.14,-.10],[.10,.0,1],[0,-1,0],[-.98,.10,0],[0,-.19,-.12],2),K(.3,[-.03,1.20,.56],[.02,.0,1],[0,-1,0],[-.20,.28,0],[0,-.20,.24],1),K(1,[-.02,1.20,.60],[.02,.0,1],[0,-1,0],[-.15,.30,0],[0,-.20,.26],1)]});
MV.tomoshi=C({w:.24,a:.20,r:.22,mv:0,hit:0,arc:0,k:[K(0,[.02,1.16,.36],[.92,.30,.10],[0,.2,1],[.1,.05,0],[0,-.08,0],2),K(1,[-.10,1.24,.36],[-.35,.86,.30],[-.2,-.2,1],[-.2,0,0],[0,-.05,0],0)]});
// 僧兵の返し薙ぎ・振りおろし、双子の踏みこみ、白鬼の吹雪の一刀
{const s=MV.sweep.k,o=(a,t,ez)=>({...a,t,ez});MV.sw2=C({w:.36,a:.17,r:.66,mv:.9,hit:2.9,arc:1.8,k:[o(s[2],0,2),o(s[1],.5,1),o(s[0],1,1)]})}
MV.y4=C({w:.92,a:.13,r:1.0,mv:1.6,hit:3.0,arc:.6,red:1,heavy:1,of:'smash'});MV.t1=C({w:.60,a:.12,r:.62,mv:2.4,hit:2.25,arc:.9,of:'s1'});MV.w1=C({w:.90,a:.13,r:1.0,mv:5.2,hit:2.9,arc:1.7,one:1,heavy:1,of:'iai'});MV.hibashiri=C({w:.74,a:.15,r:.80,mv:.9,hit:2.6,arc:.9,red:1,heavy:1,of:'b4'});MV.kabu=C({w:.44,a:.10,r:.56,mv:1.7,hit:2.45,arc:.85,heavy:1,of:'s4'});MV.hiba=C({w:.22,a:.15,r:.42,mv:.3,hit:2.5,arc:1.2,heavy:1,of:'s4'});MV.shizu=C({w:.24,a:.20,r:.22,mv:0,hit:0,arc:0,of:'tomoshi'});
// 大将の持ち技：鬼面の大車輪 wh（光が三度）／影のまね m1〜3・mk・mg・ma（侍と同じ形）／白鬼の長突き yt（遠くから届く）
MV.wh=C({w:.46,a:.24,r:1.05,mv:1.7,hit:2.9,arc:3.2,heavy:1,of:'getsu'});MV.yt=C({w:.88,a:.15,r:.95,mv:5.0,hit:2.5,arc:.6,heavy:1,of:'ama'});
// 先代の 連ね居合：鞘から 三度つづけて（弾くか 見切れば 止まる）
MV.tz=C({w:.54,a:.12,r:.60,mv:3.1,hit:2.6,arc:1.7,heavy:1,of:'iai'});
MV.m1=C({w:.40,a:.11,r:.40,mv:1.3,hit:2.15,arc:1.1,of:'s1'});MV.m2=C({w:.30,a:.11,r:.40,mv:1.1,hit:2.15,arc:1.1,of:'s2'});MV.m3=C({w:.44,a:.12,r:.62,mv:1.3,hit:2.3,arc:1.5,of:'s3'});MV.mk=C({w:.86,a:.11,r:.95,mv:2.1,hit:2.5,arc:.8,red:1,heavy:1,of:'s4'});MV.mg=C({w:.72,a:.26,r:1.0,mv:1.2,hit:2.8,arc:3.2,red:1,heavy:1,of:'getsu'});MV.ma=C({w:.76,a:.15,r:.95,mv:5.0,hit:2.3,arc:.6,heavy:1,of:'ama'});
for(const k in MV)if(MV[k].of)MV[k].k=MV[MV[k].of].k;
const GRIP={R:V(),L:V()},HQ={};for(const s of['L','R']){const x=s==='L'?1:-1;const d=V(x*D,-D,0),i=V(-x*D,-D,0);GRIP[s]=d.clone().multiplyScalar(.088).addScaledVector(i,.020);const z=V(0,0,1),y=d.clone().negate();m1.makeBasis(V().crossVectors(y,z),y,z);HQ[s]=QT().setFromRotationMatrix(m1).invert()}
const withCol=g=>{g.setAttribute('col',new T.BufferAttribute(new Float32Array(g.attributes.position.count*4).map((v,i)=>i%4===0?1:i%4===1?.3:i%4===2?.5:0),4));return g};
let AG=null;/** 矢：+Z が矢じり、原点が筈（はず） */
const SHM=new T.MeshBasicMaterial({side:T.DoubleSide});
// 影だけに使う粗い形：gr の升目ごとに点を1つへ寄せ、つぶれた三角を捨てる（点の表は元と共用）
function coarse(g,gr){const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);const ix=g.index;if(!gr||!ix){if(ix)o.setIndex(ix);return o}const p=g.attributes.position,n=p.count,rp=new Uint32Array(n),M=new Map();for(let i=0;i<n;i++){const k=(Math.round(p.getX(i)/gr)+512)*1048576+(Math.round(p.getY(i)/gr)+512)*1024+Math.round(p.getZ(i)/gr)+512;let r=M.get(k);if(r===undefined)M.set(k,r=i);rp[i]=r}const a=ix.array,L=[];for(let i=0;i<a.length;i+=3){const x=rp[a[i]],y=rp[a[i+1]],z=rp[a[i+2]];if(x!==y&&y!==z&&z!==x)L.push(x,y,z)}o.setIndex(L);return o}
export function arrowMesh(){if(!AG){const sh=new T.CylinderGeometry(.0042,.0042,.86,6);sh.rotateX(Math.PI/2);sh.translate(0,0,.43);const hd=new T.ConeGeometry(.010,.07,4);hd.rotateX(Math.PI/2);hd.translate(0,0,.89);const ft=new T.PlaneGeometry(.018,.13);ft.rotateX(Math.PI/2);ft.translate(.012,0,.10);AG=[[sh,mat({color:0x9a7d4e,wet:.4})],[hd,mat({tex:'metal',s:4,metal:.85,tint:0x8d8a86})]];const fm=mat({color:0xe6dfd0,double:1,wet:.3});for(let i=0;i<3;i++){const g=ft.clone();g.rotateZ(i*2.094);AG.push([g,fm])}for(const a of AG)if(!a[0].attributes.col)a[0].setAttribute('col',new T.BufferAttribute(new Float32Array(a[0].attributes.position.count*4).fill(.9).map((v,i)=>i%4===0?1:i%4===2?.5:i%4===3?0:.1),4))}const g=new T.Group();for(const [a,m] of AG){const e=new T.Mesh(a,m);e.castShadow=true;e.frustumCulled=false;g.add(e)}return g}
export class Char{
  constructor(kind,stage,opt={}){this.kind=kind;this.st=stage;this.scale=opt.scale||1;const pk=kind==='hero'&&opt.fit?'hero'+opt.fit:kind;this.fit=opt.fit||0;const g=stage.chars[{archer:'bandit',ronin:'bandit',shinobi:'bandit',kage:'hero',sendai:'hero',sohei:'spear',twin:'bandit',shiro:'boss',tate:'spear',hiya:'bandit',gouka:'boss'}[kind]||kind];this.root=new T.Group();stage.sc.add(this.root);
    this.b=BN.map((n,i)=>{const b=new T.Bone();b.position.copy(RL[i]);return b});PA.forEach((p,i)=>{if(p>=0)this.b[p].add(this.b[i])});this.root.add(this.b[0]);this.root.scale.setScalar(this.scale);
    const inv=RP.map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));this.sk=new T.Skeleton(this.b,inv);const m=this.mesh=new T.SkinnedMesh(g,mats(pk,g.userData.m));m.bind(this.sk,new T.Matrix4());m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;this.root.add(m);
    // 影は素材で分ける必要がないので、分けない1枚で描く（影を作る間だけ見える。stage.js）
    let sg=g.userData.sg;if(!sg){sg=g.userData.sg=coarse(g,.02)}const sm=new T.SkinnedMesh(sg,SHM);sm.bind(this.sk,new T.Matrix4());sm.frustumCulled=false;sm.castShadow=true;sm.visible=false;sm.name='影';this.root.add(sm);stage.shs.add(sm);this.shm=sm;sm.own=this;
    this.gq=BN.map(()=>QT());this.gp=BN.map(()=>V());this.lq=BN.map(()=>QT());
    this.pos=V();this.yaw=0;this.vel=V();this.ph=Math.random();this.ly=0;this.loco=0;this.t=Math.random()*9;this.lean=[0,0];this.pv=V();this.foot={L:this.mkF(1),R:this.mkF(-1)};this.stance='chudan';this.sw={p:CH.p.clone(),q:CH.q.clone(),c:[...CH.c],h:[...CH.h]};this.one=0;this.wep=opt.wep||'katana';
    const w=stage.weps[this.wep],wm=mats(pk,w.userData.m);this.sword=new T.Group();stage.sc.add(this.sword);this.blade=null;
    // 刃だけ別にして、鞘に入っている間は隠す
    w.userData.m.forEach((k,i)=>{const pc=w.userData.pc||(w.userData.pc=[]);let gg=pc[i];if(!gg){gg=pc[i]=w.clone();gg.userData={};gg.clearGroups();const G=w.groups[i];gg.setDrawRange(G.start,G.count)}const me=new T.Mesh(gg,wm[i]);me.castShadow=false;me.frustumCulled=true;me.receiveShadow=true;this.sword.add(me);if(k==='blade')this.blade=me});
    /* 刀の影も1枚で */const ws=this.wsh=new T.Mesh(w.userData.sg||(w.userData.sg=coarse(w,0)),SHM);ws.frustumCulled=false;ws.castShadow=true;ws.visible=false;ws.name='影';this.sword.add(ws);stage.shs.add(ws);
    const bow=this.bow=this.wep==='yumi';this.gripR=bow?0:this.wep==='yari'?-.42:this.wep==='kanabo'?-.10:-.050;this.gripL=bow?0:this.wep==='yari'?.12:this.wep==='kanabo'?-.30:-.185;this.off=bow?0:this.wep==='yari'?-.15:this.wep==='kanabo'?-.2:-.115;
    if(bow)this.mkBow();this.tip=bow?.25:this.wep==='yari'?1.62:this.wep==='kanabo'?1:this.wep==='nodachi'?1.02:.72;this.bs=bow?-.05:this.wep==='yari'?1.35:.12;
    if(kind==='tate')this.mkShield();this.drawn=1;this.look=null;this.lk=[0,0];this.rag=null;this.imp=V();this.impV=V();this.impR=this.impRV=0;this.sp={};for(const k of['kusF','kusB','kusL','kusR','sodeL','sodeR','saya'])this.sp[k]={p:null,v:V()};this.wp=V();this.wq=QT();this.first=1;this.carry=0;this.crouch=0;
    if(kind==='hero'||kind==='sendai'||kind==='boss'||kind==='kage'||kind==='shiro'||kind==='gouka')this.cape=new Cape(this,stage,kind)}
  // 手盾：左腕で前に立てる。shK 1=構える 0=わきへ開く（攻める時・崩れた時）
  mkShield(){const g=new T.Group(),W=mat({tex:'beam',s:1.1,tint:0x9a7d5c,wear:0xc0a27c,wk:.8,vary:.5,moss:.1,wet:.5}),Iz=mat({tex:'metal',s:2,tint:0x6a655e,metal:.85,rough:1.2,wear:0xb8b0a0,wk:.5});const bx=(w,h,d,x,y,z,m,rz=0)=>{const q=withCol(new T.BoxGeometry(w,h,d,1,1,1)),e=new T.Mesh(q,m);e.position.set(x,y,z);e.rotation.z=rz;e.castShadow=e.receiveShadow=true;e.frustumCulled=false;g.add(e)};
    const hs=[.98,1.03,1.0,1.04,.97];for(let i=0;i<5;i++)bx(.116,hs[i],.030,(i-2)*.120,(hs[i]-1)*.4,-Math.abs(i-2)*.014,W,(i%2?.006:-.005));for(const y of[-.34,.33])bx(.62,.055,.016,0,y,.022,Iz);bx(.11,.11,.05,0,0,.030,Iz,.785);bx(.05,.34,.04,.0,0,-.045,W);this.st.sc.add(g);this.shd=g;this.shK=1;this.shT=1}
  mkBow(){const m=mat({color:0xcfc4a8,wet:.3}),g=new T.CylinderGeometry(.0024,.0024,1,5);g.rotateX(Math.PI/2);g.setAttribute('col',new T.BufferAttribute(new Float32Array(g.attributes.position.count*4).map((v,i)=>i%4===0?1:0),4));this.str=[0,1].map(()=>{const e=new T.Mesh(g,m);e.frustumCulled=false;this.sword.add(e);return e});this.arw=arrowMesh();this.arw.visible=false;this.sword.add(this.arw);this.pull=0;
    // 箙（えびら）：腰の矢入れ
    const q=new T.Group(),bx=new T.Mesh(withCol(new T.CylinderGeometry(.052,.044,.34,10)),mat({tex:'lacq',s:2,tint:0x6a4028,wear:0xa08060,wk:.7}));q.add(bx);for(let i=0;i<7;i++){const a=arrowMesh();a.rotation.x=Math.PI/2;a.position.set(Math.cos(i*2.4)*.026,.58,Math.sin(i*2.4)*.026);a.rotation.z=(i-3)*.03;q.add(a)}q.position.set(-.13,.16,-.20);q.rotation.set(-.35,0,.42);q.traverse(e=>{e.castShadow=true;e.frustumCulled=false});this.b[BI.hips].add(q)}
  bowUp(dt){const a=this.at;let k=0;if(a&&a.n==='shoot'&&a.t<a.w)k=sm(.18,.82,a.t/a.w);this.pull=a&&a.t>=a.w?0:damp(this.pull,k,26,dt);const y=.17+.50*this.pull;const T0=[[.225,1.42],[.235,-.74]];this.nk=y;this.str.forEach((e,i)=>{const [ty,tz]=T0[i];e.position.set(0,(ty+y)/2,tz/2);e.scale.z=Math.hypot(ty-y,tz);e.rotation.set(-Math.atan2(ty-y,tz),0,0)});const v=!this.rag&&(k>.02||!!a&&a.t<a.w*.2&&a.n==='shoot');this.arw.visible=v;this.arw.position.set(-.014,y,.012);this.arw.rotation.set(Math.PI/2,0,0)}
  mkF(s){return{s,p:V(),y:0,on:0,t:1,f:V(),to:V(),fy:0,ty:0,d:.2}}
  play(n,sp=1){const m=MV[n];this.at={n,m,t:0,sp,w:m.w/sp,a:m.a/sp,r:m.r/sp,from:{p:this.sw.p.clone(),q:this.sw.q.clone(),c:[...this.sw.c],h:[...this.sw.h]},moved:0};this.forceStep=1;return this.at}
  get tot(){return this.at?this.at.w+this.at.a+this.at.r:0}
  // 受けられた刀は そこで止まって はね返る（体を 通りぬけない）
  blocked(){const a=this.at;if(!a||a.bk!==undefined||a.t<a.w||a.t>a.w+a.a||a.m.k.length<2)return;const u=(a.t-a.w)/a.a;a.bk=u*u*(3-2*u)*.35+u*.65;a.bt=a.t}
  bkU(a){const q=Math.min(1,(a.t-a.bt)/.11);return Math.max(0,a.bk-.42*(1-Math.pow(1-q,3)))}
  phase(){const a=this.at;if(!a)return'';return a.t<a.w?'w':a.t<a.w+a.a?'a':'r'}
  lerpK(o,a,b,k){o.p.lerpVectors(a.p,b.p,k);o.q.slerpQuaternions(a.q,b.q,k);for(let i=0;i<3;i++){o.c[i]=a.c[i]+(b.c[i]-a.c[i])*k;o.h[i]=a.h[i]+(b.h[i]-a.h[i])*k}}
  // dt: 秒。mv: このフレームの速度(world)。前もって pos/yaw/vel を決めておく
  update(dt,wd){if(this.rag){this.ragUp(dt,wd);return}
    this.t+=dt;const S=this.scale,v=this.vel,sp=v.length()/S;const fw=Math.sin(this.yaw)*v.x+Math.cos(this.yaw)*v.z,sd=Math.cos(this.yaw)*v.x-Math.sin(this.yaw)*v.z;
    const wl=this.at||this.noLoco?0:sm(.25,.9,sp);this.loco=damp(this.loco,wl,this.at?22:11,dt);
    let dirA=sp>.2?Math.atan2(sd,fw):this.ly*0,back=0;if(Math.abs(dirA)>1.75){back=1;dirA=dirA-Math.sign(dirA)*Math.PI}this.ly+=angD(this.ly,dirA)*(1-Math.exp(-10*dt));
    // ---- 歩き・走りの混合 ----
    const A=MO.walk,B=MO.jog,E=MO.run;let c0,c1,k;if(sp<B.speed){c0=A;c1=B;k=sm(A.speed*1.05,B.speed,sp)}else{c0=B;c1=E;k=Math.min(1,(sp-B.speed)/(E.speed-B.speed))}
    const cs=c0.speed+(c1.speed-c0.speed)*k,cd=c0.dur+(c1.dur-c0.dur)*k;const rate=Math.max(.35,Math.min(1.55,sp/cs))/cd;this.ph=(this.ph+(back?-1:1)*rate*dt+1)%1;
    const L=this.lq,W=this.loco;const smp=(c,i,out)=>{const a=c.q[i];if(!a)return null;const f=this.ph*c.n,n=f|0,m=(n+1)%c.n;q1.fromArray(a,n*4);q2.fromArray(a,m*4);return out.slerpQuaternions(q1,q2,f-n)};const ta=QT(),tb=QT();
    const pf=(c,o)=>{const f=this.ph*c.n,n=f|0,m=(n+1)%c.n;return c.p[n*3+o]*(1-f+n)+c.p[m*3+o]*(f-n)};const hx=pf(c0,0)*(1-k)+pf(c1,0)*k,hy=pf(c0,1)*(1-k)+pf(c1,1)*k;
    for(let i=0;i<22;i++){if(smp(c0,i,ta)&&smp(c1,i,tb))L[i].slerpQuaternions(ta,tb,k);else L[i].identity()}
    // ---- 刀の動き ----
    const s=this.sw,a=this.at;let stK=ST[this.stance];
    if(a){a.t+=dt;const m=a.m,ks=m.k;if(a.t<a.w){let u=a.t/a.w;u=1-Math.pow(1-u,2.6);this.lerpK(s,a.from,ks[0],u);const ex=Math.max(0,a.t/a.w-.6);s.h[2]-=ex*.05}else if(a.t<a.w+a.a){let u=(a.t-a.w)/a.a;u=u*u*(3-2*u)*.35+u*.65;if(a.bk!==undefined)u=this.bkU(a);let i=0;while(i<ks.length-2&&u>ks[i+1].t)i++;const p=ks[i],n=ks[i+1];this.lerpK(s,p,n,(u-p.t)/(n.t-p.t))}else if(a.bk!==undefined){const u=(a.t-a.w-a.a)/a.r,z=this.bkU(a);let i=0;while(i<ks.length-2&&z>ks[i+1].t)i++;this.lerpK(s,ks[i],ks[i+1],(z-ks[i].t)/(ks[i+1].t-ks[i].t));if(u>.12)this.lerpK(s,s,stK,sm(.12,1,u))}else{const u=(a.t-a.w-a.a)/a.r,e=ks[ks.length-1];const f=1-Math.pow(1-Math.min(1,u*2.2),3);this.lerpK(s,e,e,0);const ov={p:e.p.clone().add(V(0,-.02,-.03)),q:e.q,c:[e.c[0]*1.12,e.c[1]*1.05,e.c[2]],h:e.h};this.lerpK(s,e,ov,f);if(u>.42)this.lerpK(s,ov,stK,sm(.42,1,u))}
      this.one=damp(this.one,m.one?1:0,m.one?60:8,dt);if(a.t>=a.w+a.a+a.r)this.at=null}
    else{const r=this.stR||13;const u=1-Math.exp(-r*dt);this.lerpK(s,{p:s.p.clone(),q:s.q.clone(),c:[...s.c],h:[...s.h]},stK,u);this.one=damp(this.one,this.drawn?0:1,6,dt)}
    const br=Math.sin(this.t*1.7),wt=1-W;
    // 体のしなり（ばね）
    const ax=v1.copy(v).sub(this.pv).divideScalar(Math.max(dt,.004));this.pv.copy(v);const af=Math.sin(this.yaw)*ax.x+Math.cos(this.yaw)*ax.z,as=Math.cos(this.yaw)*ax.x-Math.sin(this.yaw)*ax.z;this.lean[0]=damp(this.lean[0],Math.max(-.22,Math.min(.24,af*.012+(sp>2.6?.10:0))),7,dt);this.lean[1]=damp(this.lean[1],Math.max(-.16,Math.min(.16,-as*.010)),7,dt);
    this.impV.addScaledVector(this.imp,-190*dt).multiplyScalar(Math.exp(-15*dt));this.imp.addScaledVector(this.impV,dt);this.impRV=(this.impRV-150*this.impR*dt)*Math.exp(-13*dt);this.impR+=this.impRV*dt;
    // ---- 腰・背骨 ----
    const hb=HAB[this.kind]||HAB._;this.hbk=damp(this.hbk??1,this.rel?.25:this.at?.45:1,10,dt);const hbL=hb[1]*this.hbk;
    const E1=(x,y,z,o)=>o.setFromEuler(new T.Euler(x,y,z,'YXZ'));const cw=1-this.carry;const chY=s.c[0]*cw,chX=s.c[1]*cw,chZ=s.c[2]*cw;
    const hipW=E1(.05+chX*.25+this.crouch*.25,chY*.34-.10*wt,0,QT());const hipL=E1(0,this.ly,0,QT()).multiply(L[0]);const hq=QT().slerpQuaternions(hipW,hipL,W);const Y=QT().setFromAxisAngle(V(0,1,0),this.yaw);
    const ln=E1(this.lean[0]*.5+this.imp.z*.35,0,this.lean[1]*.5-this.imp.x*.35,QT());const G=this.gq,P=this.gp;G[0].copy(Y).multiply(ln).multiply(hq);
    const gy=wd.height(this.pos.x,this.pos.z);this.rst=damp(this.rst||0,this.drawn<.1&&!this.at&&(this.kind==='hero'||this.rel)&&this.crouch<.12?1:0,5,dt);const u_=1-this.rst*.8;/* 納めて立つ時は 腰も まっすぐ */const hyN=.95-.012+s.h[1]*u_+.006*br-this.crouch*.16,hz=s.h[2]*wt*u_;const hip=V(hx*W+s.h[0]*wt*u_,hy*W+hyN*wt-(W*.02),hz);hip.y+=Math.min(0,s.h[1])*W*.35-Math.min(1,this.crouch)*.13*W/* 構えて歩く時も 腰を落とす */-hb[0]*(1-Math.min(1,this.crouch))*this.hbk;P[0].copy(hip).multiplyScalar(S).applyQuaternion(Y).add(this.pos);P[0].y=hip.y*S+this.gyS(gy,dt);
    // 背骨：刀のための向き + 歩きのゆれ(薄め) 
    const spG=QT(),chG=QT();const cr=Math.min(1,this.crouch)*W*.34;const up=E1(.03+cr+hbL+chX*.55+this.lean[0]*.8+.012*br+this.imp.z,chY*.72+this.impR,chZ*.5+this.lean[1]*.6-this.imp.x,QT());
    const bodyG=Y.clone().multiply(E1(this.lean[0]*.4+cr*.5+hbL*.5+chX*.35+.04,chY*.85,this.lean[1]*.4,QT()));const locS=G[0].clone().multiply(L[1]),locC=locS.clone().multiply(L[2]);
    const upW=W*(.35+.65*this.carry);spG.copy(bodyG).slerp(locS,upW);chG.copy(Y).multiply(up).slerp(locC,upW);G[1].copy(spG);G[2].copy(chG);
    for(const i of[1,2])this.fk(i);
    // 頭：相手を見る
    G[3].copy(chG);{let ty=0,tx=0;if(this.look){v3.copy(this.look).sub(P[2]);const yw=angD(this.yaw,Math.atan2(v3.x,v3.z));ty=Math.max(-1.1,Math.min(1.1,yw));tx=Math.max(-.4,Math.min(.4,-Math.atan2(v3.y-.42*S,Math.hypot(v3.x,v3.z))))}else ty=chY*.0;this.lk[0]=damp(this.lk[0],ty,9,dt);this.lk[1]=damp(this.lk[1],tx,9,dt);const h=Y.clone().multiply(E1(this.lk[1]+.02+chX*.2+this.imp.z*1.4,this.lk[0],-this.imp.x*1.2,QT()));G[3].slerp(h,.5);this.fk(3);G[4].copy(h).slerp(chG,.12);this.fk(4);P[4].addScaledVector(v3.set(0,1,0).applyQuaternion(G[3]),-.026*S)/* 首が 長く見えないように */}
    // ---- 足 ----
    this.feet(dt,wd,W,L,Y,sp,S);
    // ---- 腕 ----
    for(const q of['L','R']){const i=BI['clav'+q];G[i].copy(chG);this.fk(i)}
    const wB=V(0,0,0);const base=P[0].y-(.95+ (hip.y-.95))*S;const sy=(chG,0);
    // 刀の置き場所（体の座標→world）。腰の上下・前後にあわせる
    wB.copy(s.p);wB.y+=(hip.y-.93)*.75+.006*br;wB.z+=hz*.8;wB.addScaledVector(v2.set(this.imp.x,0,this.imp.z),.25);wB.multiplyScalar(S).applyQuaternion(Y).add(this.pos);wB.y+=this.gs-this.pos.y;
    const sg=Y.clone().multiply(s.q);
    if(this.carry>0){// 走るとき：刀は右手で下げて持つ
      const cq=G[0].clone().multiply(sq([-.30,-.42,-.86],[0,-.9,.42]));sg.slerp(cq,this.carry);}
    const sayaI=BI.saya;
    this.sgq=sg;this.sgp=wB;
    const locA=(s_,out)=>{// 歩きの腕（鎧のぶん少し開く）
      const x=s_==='L'?1:-1;let g=chG.clone();const i0=BI['clav'+s_];for(const n of['arm','fore','hand']){const i=BI[n+s_];g=(n==='arm'?G[i0].clone():g).multiply(L[i]);if(n==='arm')g.premultiply(QT().setFromAxisAngle(V(Math.sin(this.yaw),0,Math.cos(this.yaw)),x*.16));out[n]=g.clone()}return out};
    // 揺れもの（鞘・草摺・袖）は腕の前に、鞘だけ必要
    this.spring('saya',dt,hq);if(this.shd)this.shK=damp(this.shK,this.shT,13,dt);
    const inS=1-this.drawn;const mouth=RP[sayaI];
    if(inS>0){const sm_=this.sayaPose();sg.slerp(sm_.q,inS);wB.lerp(sm_.p,inS)}
    this.wq.copy(sg);
    const gp=(z)=>v3.set(0,0,z).multiplyScalar(S).applyQuaternion(sg).clone();
    const org=wB.clone().add(gp(-this.off).multiplyScalar(inS>0?1-inS:1));// org=鍔の位置
    if(inS>0)org.copy(wB);
    for(const s_ of['R','L']){const free=(s_==='L'?Math.max(this.one,this.carry):0),fr2=s_==='R'?this.carry*0+this.freeR*1||0:0;const ik=1-Math.max(free*(this.handL?0:1),fr2);const i=BI['arm'+s_],j=BI['fore'+s_],h=BI['hand'+s_];this.fk(i);
      const la=locA(s_,{});const hqG=sg.clone().multiply(HQ[s_]);
      let tq=hqG,tp;const x=s_==='L'?1:-1;
      if(s_==='R'&&this.carry>0){// 右手：歩きの腕の先に刀が付く
        const hpL=P[i].clone().add(v3.subVectors(RP[j],RP[i]).multiplyScalar(S).applyQuaternion(la.arm)).add(v1.subVectors(RP[h],RP[j]).multiplyScalar(S).applyQuaternion(la.fore).clone());hpL.addScaledVector(v3.set(Math.cos(this.yaw),0,-Math.sin(this.yaw)),-.07*S);
        tp=org.clone().add(gp(this.gripR)).sub(v3.copy(GRIP.R).multiplyScalar(S).applyQuaternion(tq));tp.lerp(hpL,this.carry)}
      else tp=org.clone().add(gp(s_==='R'?this.gripR:this.gripL)).sub(v3.copy(GRIP[s_]).multiplyScalar(S).applyQuaternion(tq));
      if(s_==='L'&&this.one>.01){// 左手は鞘（鯉口）をにぎる
        const sp_=this.sayaPose();const hs=sp_.q.clone().multiply(HQ.L);const t2=sp_.p.clone().add(v3.set(0,0,.09*S).applyQuaternion(sp_.q)).sub(v3.copy(GRIP.L).multiplyScalar(S).applyQuaternion(hs));const o=this.one*(1-this.carry);tp.lerp(t2,o);tq=hqG.clone().slerp(hs,o)}
      if(s_==='L'&&this.shd){const u=this.shK,q=sq([-.10+1.05*(1-u),.02+.10*(1-u),.99-.75*(1-u)],[.03,-1,.12*(1-u)]),W2=Y.clone().multiply(q);const c0=V(.10+.44*(1-u),1.06-.10*(1-u),.50-.38*(1-u)).multiplyScalar(S).applyQuaternion(Y).add(this.pos);c0.y+=this.gs-this.pos.y+(hip.y-.93)*.8*S;this.shd.position.copy(c0);this.shd.quaternion.copy(W2);this.shd.scale.setScalar(S);tp=c0.clone().add(v3.set(0,.0,-.085*S).applyQuaternion(W2));tq=W2.clone().multiply(QT().setFromEuler(new T.Euler(-1.2,0,-1.57)))}
      if(this.bow&&s_==='R'){const k=this.pull,rest=V(-.30,1.0,.16).multiplyScalar(S).applyQuaternion(Y).add(this.pos);rest.y+=this.gs-this.pos.y;tp=org.clone().add(V(-.02,(this.nk||.17)+.10,-.02).multiplyScalar(S).applyQuaternion(sg));tp.lerp(rest,1-sm(0,.12,k))}
      const pole=v3.set(x*.55,-.95,-.55).applyQuaternion(Y).clone();const k2=s_==='L'&&!this.shd?1-this.carry:1;
      this.ik('arm'+s_,'fore'+s_,'hand'+s_,tp,pole,S);G[h].copy(this.bow&&s_==='R'?G[j]:tq);
      if(k2<1){G[i].slerp(la.arm,1-k2);this.fk(j);G[j].slerp(la.fore,1-k2);this.fk(h);G[h].slerp(la.hand,1-k2)}
      if(s_==='R')this.gripFix=P[h].clone().add(v3.copy(GRIP.R).multiplyScalar(S).applyQuaternion(G[h]));else if(this.bow)this.gripFix=P[h].clone().add(v3.copy(GRIP.L).multiplyScalar(S).applyQuaternion(G[h]))}
    // 刀は右手に付ける
    if(inS>.5){this.wp.copy(org)}else this.wp.copy(this.gripFix).sub(gp(this.gripR));
    this.sword.position.copy(this.wp);this.sword.quaternion.copy(sg);this.sword.scale.setScalar(S);if(this.bow)this.bowUp(dt);if(this.blade)this.blade.visible=this.drawn>.5||this.wep!=='katana'&&this.wep!=='nodachi';
    for(const k of['kusF','kusB','kusL','kusR','sodeL','sodeR'])this.spring(k,dt);
    this.flush();if(this.cape)this.cape.update(dt,wd);this.first=0}
  gyS(g,dt){if(this.gs===undefined||this.first)this.gs=g;this.gs=damp(this.gs,g,16,dt);return this.gs}
  sayaPose(){const i=BI.saya,S=this.scale,q=this.gq[i].clone();const b=v3.set(.175,1.005,.135).sub(RP[i]).multiplyScalar(S).applyQuaternion(q).clone().add(this.gp[i]);return{p:b,q:q.multiply(sq([.24,-.30,-1],[0,.96,-.3]))}}
  fk(i){const p=PA[i];this.gp[i].copy(RL[i]).multiplyScalar(this.scale).applyQuaternion(this.gq[p]).add(this.gp[p])}
  ik(a,b,c,t,pole,S){const i=BI[a],j=BI[b],k=BI[c],P=this.gp,la=seg[a].l*S,lb=seg[b].l*S;const d=V().subVectors(t,P[i]);let L=d.length();const mx=(la+lb)*.998;if(L>mx)L=mx;d.normalize();const x=(la*la-lb*lb+L*L)/(2*L),h=Math.sqrt(Math.max(0,la*la-x*x));const pn=V().copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
    const e=P[j].copy(P[i]).addScaledVector(d,x).addScaledVector(pn,h);P[k].copy(P[i]).addScaledVector(d,L);const d1=V().subVectors(e,P[i]).normalize(),d2=V().subVectors(P[k],e).normalize();
    this.gq[i].copy(frame(d1,pn,q1)).multiply(seg[a].i);this.gq[j].copy(frame(d2,pn,q1)).multiply(seg[b].i)}
  feet(dt,wd,W,L,Y,sp,S){const G=this.gq,P=this.gp,moving=sp>.1;const steps=[];
    const ST_={L:[.125,-.21,.55],R:[-.105,.20,-.06]};if(this.stance==='yari'||this.stance==='waki'){ST_.L=[.12,.24,.10];ST_.R=[-.12,-.24,-.75]}if(this.drawn<.1&&!this.at&&(this.kind==='hero'||this.rel)&&this.crouch<.12){ST_.L=[.115,-.05,.30];ST_.R=[-.10,.07,-.10]/* 刀を納めて立つ時は 足を開かない */}else if(this.drawn<.5&&this.stance==='saya'){ST_.R=[-.10,.27,0];ST_.L=[.14,-.26,.6]}
    const lunge=this.at&&(this.at.m.k.length?this.at.t>this.at.w*.55:0)?.17*(this.at.m.heavy?1.4:1):0;
    for(const s of['L','R']){const f=this.foot[s],o=ST_[s],x=s==='L'?1:-1;let z=o[1];if(lunge)z+=(z>0?1:-.5)*lunge;const id=V(o[0],0,z).multiplyScalar(S).applyQuaternion(Y).add(this.pos).addScaledVector(this.vel,this.at?.10:.13);const iy=this.yaw+o[2];
      if(this.first){f.p.copy(id);f.y=iy;f.t=1}
      if(f.t<1){f.t=Math.min(1,f.t+dt/f.d);f.to.lerp(id,Math.min(1,dt*12)*(1-f.t));f.ty=iy;const u=f.t*f.t*(3-2*f.t);f.p.lerpVectors(f.f,f.to,u);f.y=f.fy+angD(f.fy,f.ty)*u;f.lift=Math.sin(f.t*Math.PI)*Math.min(.11,.03+.12*f.f.distanceTo(f.to));if(f.t>=1){f.lift=0;this.onStep&&W<.5&&this.onStep(f.p,.6)}}
      else{f.lift=0;const e=Math.hypot(f.p.x-id.x,f.p.z-id.z)/S,ey=Math.abs(angD(f.y,iy));steps.push([e+ey*.22,s,id,iy])}}
    steps.sort((a,b)=>b[0]-a[0]);const oth=x=>this.foot[x==='L'?'R':'L'];if(steps[0]&&W<.6){const [e,s,id,iy]=steps[0];if(e>(this.at?.12:.16)&&(oth(s).t>=(this.at||sp>2?.45:.8))){const f=this.foot[s];f.f.copy(f.p);f.fy=f.y;f.to.copy(id);f.ty=iy;f.t=0;f.d=Math.max(.10,Math.min(.26,.30-sp*.05-(this.at?.12:0)))}}
    // 歩きの足（FK で出す）
    const tg={};let drop=0;for(const s of['L','R']){const f=this.foot[s],x=s==='L'?1:-1,a=BI['thigh'+s],b=BI['shin'+s],c=BI['foot'+s],t=BI['toe'+s];this.fk(a);
      const g1=G[0].clone().multiply(L[a]),g2=g1.clone().multiply(L[b]),g3=g2.clone().multiply(L[c]);const lk=v1.subVectors(RP[b],RP[a]).multiplyScalar(S).applyQuaternion(g1).clone(),lf=v1.subVectors(RP[c],RP[b]).multiplyScalar(S).applyQuaternion(g2).clone();const mf=P[a].clone().add(lk).add(lf);
      const hG=this.gs;const fh=mf.y-hG-.085*S;const gx=wd.height(mf.x,mf.z);const mw=mf.clone();mw.y=gx+.085*S+Math.max(-.004,fh)+.0;
      const pp=f.p.clone();pp.y=wd.height(pp.x,pp.z)+(.085+(f.lift||0))*S;const pitch=f.t<1?Math.sin(f.t*Math.PI*1.0)*.55*(1-f.t):0;const pq=QT().setFromAxisAngle(V(0,1,0),f.y).multiply(QT().setFromAxisAngle(V(1,0,0),pitch));
      const tp=pp.lerp(mw,W),tq=pq.slerp(g3,W);if(W>.85){f.p.copy(mf);f.y=this.yaw;f.t=1;
        const dn=fh<.018;if(dn&&!f.dn&&this.onStep)this.onStep(mf,sp>2?1:.5);f.dn=dn}
      tg[s]={tp,tq};const mx=(seg['thigh'+s].l+seg['shin'+s].l)*S*.995;const d=v1.subVectors(tp,P[a]);const hz=Math.hypot(d.x,d.z);const need=Math.sqrt(Math.max(0,mx*mx-hz*hz));const ex=-d.y-need;if(ex>drop)drop=ex}
    if(drop>0){const d=Math.min(drop,.22*S);for(const i of[0,1,2,3,4])P[i].y-=d}
    for(const s of['L','R']){const x=s==='L'?1:-1;this.fk(BI['thigh'+s]);const {tp,tq}=tg[s];const fy=this.foot[s].y;const kd=V(Math.sin(fy)*(1-W),0,Math.cos(fy)*(1-W)).add(V(0,0,W).applyQuaternion(G[0])).addScaledVector(v1.set(Math.cos(this.yaw),0,-Math.sin(this.yaw)),x*.16).clone();this.ik('thigh'+s,'shin'+s,'foot'+s,tp,kd,S);G[BI['foot'+s]].copy(tq);const t=BI['toe'+s];this.fk(t);G[t].copy(tq).multiply(QT().slerpQuaternions(QT(),L[t],W))}}
  // 垂れている鎧のばね：先端の点を引っぱる
  spring(k,dt){const i=BI[k],p=PA[i],S=this.scale,G=this.gq,P=this.gp,s=this.sp[k];this.fk(i);const L=k==='saya'?.45:k.startsWith('sode')?.26:.24;const rest=k==='saya'?V(.10,-.13,-.42):k==='kusF'?V(0,-1,.12):k==='kusB'?V(0,-1,-.14):k==='kusL'?V(.16,-1,0):k==='kusR'?V(-.16,-1,0):V(k==='sodeL'?.42:-.42,-1,0);rest.normalize();
    const w=rest.clone().applyQuaternion(G[p]);if(k!=='saya'){// 重力で垂れる。もも・腕には押し出される
      w.lerp(V(0,-1,0),k.startsWith('sode')?.30:.35).normalize();if(k==='kusF'||k==='kusL'||k==='kusR')for(const q of['L','R']){const th=V(0,-1,.0).applyQuaternion(G[BI['thigh'+q]]);const o=rest.clone().setY(0).normalize().applyQuaternion(G[0]);const m=th.dot(o)-w.dot(o)+.10;if(m>0&&(k==='kusF'||k==='kus'+q))w.addScaledVector(o,m*.9)}
      if(k.startsWith('sode')){const ar=v1.subVectors(RP[BI['fore'+k[4]]],RP[BI['arm'+k[4]]]).normalize().applyQuaternion(G[BI['arm'+k[4]]]);const o=V(k==='sodeL'?1:-1,0,0).applyQuaternion(G[2]);const m=ar.dot(o)-w.dot(o)+.02;if(m>0)w.addScaledVector(o,m);const f=V(0,0,1).applyQuaternion(G[2]);w.addScaledVector(f,ar.dot(f)*.45)}w.normalize()}
    if(k==='saya'&&this.rag){// 倒れたら 鞘も 地面へ寝る（うつぶせで 真上に突っ立たないように）
      const u=sm(.45,1.05,this.rag.t),f=w.clone().setY(0);if(f.length()<.35)f.addScaledVector(V(1,0,0).applyQuaternion(G[0]).setY(0),.8).addScaledVector(V(0,1,0).applyQuaternion(G[0]).setY(0),-.5);f.normalize();f.y=-Math.min(.35,Math.max(0,(P[i].y-(this.gs??0)-.05)/(.72*S)));w.lerp(f.normalize(),u).normalize()}
    const t=w.multiplyScalar(L*S).add(P[i]);if(!s.p||this.first){s.p=t.clone();s.v.set(0,0,0)}const kf=k==='saya'?420:260,dm=k==='saya'?26:13;const n=2,h=Math.min(dt,.033)/n;for(let j=0;j<n;j++){s.v.addScaledVector(v1.subVectors(t,s.p),kf*h).multiplyScalar(Math.exp(-dm*h));s.p.addScaledVector(s.v,h)}
    const d=v1.subVectors(s.p,P[i]).normalize().clone(),r0=rest.clone().applyQuaternion(G[p]);G[i].copy(QT().setFromUnitVectors(r0,d)).multiply(G[p])}
  flush(){const r=this.root;r.position.set(0,0,0);r.quaternion.identity();const S=this.scale,G=this.gq,P=this.gp;for(let i=0;i<BN.length;i++){const b=this.b[i],p=PA[i];if(p<0){b.position.copy(P[0]).divideScalar(S);b.quaternion.copy(G[0])}else{b.quaternion.copy(q1.copy(G[p]).invert()).multiply(G[i]);
      if(this.rag)b.position.copy(RL[i])}}}
  bladePts(a,b){a.set(0,0,this.bs*this.scale).applyQuaternion(this.wq).add(this.wp);b.set(0,.02,this.tip*this.scale).applyQuaternion(this.wq).add(this.wp)}
  bone(n){return this.gp[BI[n]]}
  hitFx(dir,k=1,tw=0){// 体がのけぞる（world の向き→体の座標）。当たった その瞬間から 形が変わるように、はじめの分は すぐ足す（ヒットストップ中も 痛そうに見える）
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw);const x=dir.x*c-dir.z*s,z=dir.x*s+dir.z*c;this.impV.x+=x*5.5*k;this.impV.z+=z*5.5*k;if(k>=1){this.imp.x+=x*.10*k;this.imp.z+=z*.10*k;this.impR+=tw*.16*k;this.impRV+=tw*3.4*k}}
  // ---------- 倒れる（ベルレ法の点と棒）----------
  die(dir,pow=1){const S=this.scale,n=['hips','chest','head','armL','armR','foreL','foreR','handL','handR','thighL','thighR','shinL','shinR','footL','footR'];const P={};for(const k of n){const p=this.gp[BI[k]].clone();if(k==='head')p.add(V(0,.10*S,0).applyQuaternion(this.gq[BI.head]));P[k]={p,o:p.clone(),r:(k==='chest'?.13:k==='hips'?.12:k==='head'?.11:k.startsWith('thigh')?.10:.055)*S}}
    const C=[];const lk=(a,b,k=1)=>C.push([a,b,P[a].p.distanceTo(P[b].p),k]);[['hips','chest'],['chest','head'],['chest','armL'],['chest','armR'],['armL','armR'],['armL','foreL'],['armR','foreR'],['foreL','handL'],['foreR','handR'],['hips','thighL'],['hips','thighR'],['thighL','thighR'],['thighL','shinL'],['thighR','shinR'],['shinL','footL'],['shinR','footR'],['armL','hips'],['armR','hips'],['thighL','chest'],['thighR','chest'],['armL','head'],['armR','head'],['armL','thighR'],['armR','thighL']].forEach(a=>lk(...a));
    const lim=[['shinL','shinR',.12],['footL','footR',.14],['footL','thighL',.45],['footR','thighR',.45],['handL','armL',.22],['handR','armR',.22],['head','hips',.52],['shinL','chest',.42],['shinR','chest',.42]].map(a=>[a[0],a[1],a[2]*S]);
    this.rag={P,C,lim,t:0,ph:1/60,g0:this.gq.map(q=>q.clone()),dir:dir.clone(),kn:.42,pow,swV:V(dir.x*1.5+Math.random()-.5,2.2,dir.z*1.5+Math.random()-.5),swW:V(Math.random()*8-4,Math.random()*4,Math.random()*8-4),init:{}};
    const h=1/60;for(const k in P){const y=(P[k].p.y-this.gs)/1.7;P[k].o.addScaledVector(dir,-h*pow*(.35+1.5*y)).addScaledVector(this.vel,-h*.6);if(k==='armL'||k==='head')P[k].o.addScaledVector(V(Math.cos(this.yaw),0,-Math.sin(this.yaw)),-h*1.1*(Math.random()-.5))}
    const fr=(a,b,c)=>{const y=V().subVectors(P[b].p,P[a].p).normalize(),x=V().subVectors(P[c[0]].p,P[c[1]].p);x.addScaledVector(y,-x.dot(y)).normalize();return QT().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))};this.rfr=fr;this.rag.hR=fr('hips','chest',['thighL','thighR']).invert().multiply(this.gq[0]);this.rag.cR=fr('hips','chest',['armL','armR']).invert().multiply(this.gq[2]);this.at=null}
  ragUp(dt,wd){if(this.shd){const s=this.shv||(this.shv={t:0,p:this.shd.position.clone(),q:this.shd.quaternion.clone(),a:Math.random()*.6-.3});s.t+=dt;const u=Math.min(1,s.t/.55),k=u*u,b=s.t>.55?Math.max(0,.09*Math.sin(Math.min(1,(s.t-.55)/.25)*3.14)):0;const e=V(0,0,1).applyQuaternion(s.q);this.shd.position.copy(s.p).addScaledVector(e,.5*k);this.shd.position.y+=((this.gs??0)+.06-s.p.y)*k;this.shd.quaternion.copy(s.q).multiply(QT().setFromEuler(new T.Euler(1.53*k-b,0,s.a*k)))}const R=this.rag,P=R.P,S=this.scale;R.t+=dt;const n=Math.max(1,Math.round(Math.min(dt,.04)/.0084)),h=Math.min(dt,.04)/n;if(R.t<6&&dt>0)for(let s=0;s<n;s++){const kn=Math.max(0,1-R.t/R.kn);const hr=h/(R.ph||h);R.ph=h;
        for(const k in P){const a=P[k],vx=(a.p.x-a.o.x)*hr*.992,vy=(a.p.y-a.o.y)*hr*.995,vz=(a.p.z-a.o.z)*hr*.992;a.o.copy(a.p);const g=-11*(1-kn*.72),vm=(R.fly||R.t<.2?14:7.5)*h,vl=Math.hypot(vx,Math.max(0,vy),vz),q=vl>vm?vm/vl:1;a.p.x+=vx*q;a.p.y+=(vy>0?vy*q:vy)+g*h*h;a.p.z+=vz*q}
        for(let it=0;it<9;it++){for(const c of R.C){const a=P[c[0]].p,b=P[c[1]].p;v1.subVectors(b,a);const d=v1.length()||1e-4;v1.multiplyScalar((d-c[2])/d*.5);a.add(v1);b.sub(v1)}for(const c of R.lim){const a=P[c[0]].p,b=P[c[1]].p;v1.subVectors(b,a);const d=v1.length()||1e-4;if(d<c[2]){v1.multiplyScalar((d-c[2])/d*.5);a.add(v1);b.sub(v1)}}
          // ひざ・ひじが逆に曲がらないように
          for(const q of['L','R']){const t=P['thigh'+q].p,k=P['shin'+q].p,f=P['foot'+q].p;const fw=v2.set(0,0,1).applyQuaternion(this.gq[0]);v3.addVectors(t,f).multiplyScalar(.5);v1.subVectors(k,v3);const m=v1.dot(fw);if(m<.02*S){const u=(.02*S-m)*.6;k.addScaledVector(fw,u);P['shin'+q].o.addScaledVector(fw,u)/* 押し戻した分を 勢いに変えない（足が跳ねて 体ごと飛んでいく） */}}
          for(const k in P){const a=P[k],y=wd.height(a.p.x,a.p.z)+a.r*.82;if(a.p.y<y){a.p.y=y;a.o.x+=(a.p.x-a.o.x)*.35;a.o.z+=(a.p.z-a.o.z)*.35;if(!a.hit){a.hit=1;if((k==='chest'||k==='hips')&&!R.th){R.th=1;this.onFall&&this.onFall(a.p)}}}}}
        for(const k of['hips','chest'])wd.collide(P[k].p,.2)
        const h1=this.rfr('hips','chest',['thighL','thighR']).multiply(R.hR);this.gq[0].copy(h1)}
    const G=this.gq,g=this.gp;G[0].copy(this.rfr('hips','chest',['thighL','thighR']).multiply(R.hR));G[2].copy(this.rfr('hips','chest',['armL','armR']).multiply(R.cR));G[1].slerpQuaternions(G[0],G[2],.5);g[0].copy(P.hips.p);this.fk(1);this.fk(2);
    {const up=V().subVectors(P.head.p,P.chest.p).normalize(),cu=V(0,1,0).applyQuaternion(G[2]);const r=QT().setFromUnitVectors(cu,up);G[3].copy(G[2]).premultiply(QT().slerp(r,.5));this.fk(3);G[4].copy(G[2]).premultiply(r);this.fk(4)}
    for(const s of['L','R']){G[BI['clav'+s]].copy(G[2]);this.fk(BI['clav'+s]);for(const [a,b,c,pl] of[['arm','fore','hand',V(0,-.3,-1)],['thigh','shin','foot',V(0,0,1)]]){const i=BI[a+s],j=BI[b+s],k=BI[c+s];this.fk(i);const pd=V().subVectors(P[b+s].p,v1.addVectors(P[a+s].p,P[c+s].p).multiplyScalar(.5));pd.addScaledVector(pl.clone().applyQuaternion(G[a==='arm'?2:0]),.06*S);const d1=V().subVectors(P[b+s].p,P[a+s].p).normalize(),d2=V().subVectors(P[c+s].p,P[b+s].p).normalize();G[i].copy(frame(d1,pd,q1)).multiply(seg[a+s].i);this.fk(j);G[j].copy(frame(d2,pd,q1)).multiply(seg[b+s].i);this.fk(k);
        const pr=a==='arm'?R.g0[k].clone().premultiply(R.g0[j].clone().invert()):QT().setFromAxisAngle(V(1,0,0),.35);G[k].copy(G[j]).multiply(a==='arm'?pr:pr)}const t=BI['toe'+s];this.fk(t);G[t].copy(G[BI['foot'+s]])}
    for(const k of['kusF','kusB','kusL','kusR','sodeL','sodeR','saya'])this.spring(k,Math.min(dt,.03));this.flush();
    // 落とした刀
    if(R.t<3&&this.drawn){this.wp.addScaledVector(R.swV,dt);R.swV.y-=9.8*dt;const y=wd.height(this.wp.x,this.wp.z)+.03;if(this.wp.y<y){this.wp.y=y;if(R.swV.y<-.6)this.onClink&&this.onClink(this.wp);R.swV.y*=-.25;R.swV.x*=.5;R.swV.z*=.5;const f=V(0,0,1).applyQuaternion(this.wq);f.y=0;f.normalize();const t=QT().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,1,0),V().crossVectors(f,V(0,1,0)),f));this.wq.slerp(t,Math.min(1,dt*18));R.swW.multiplyScalar(.6)}else{const w=R.swW,l=w.length();if(l>.01)this.wq.premultiply(QT().setFromAxisAngle(v1.copy(w).divideScalar(l),l*dt))}this.sword.position.copy(this.wp);this.sword.quaternion.copy(this.wq);if(this.blade)this.blade.visible=true}
    if(this.cape)this.cape.update(dt,wd)}
  remove(){this.st.shs.delete(this.shm);this.st.shs.delete(this.wsh);this.st.sc.remove(this.root,this.sword);if(this.shd){this.st.sc.remove(this.shd);this.shd.traverse(m=>m.geometry&&m.geometry.dispose())}const own=o=>o.traverse(m=>{if(m.geometry&&/^(Cylinder|Plane|Sphere|Torus|Tube)/.test(m.geometry.type)&&!(AG&&AG.some(q=>q[0]===m.geometry)))m.geometry.dispose()});own(this.root);own(this.sword);if(this.cape){this.st.sc.remove(this.cape.m);this.cape.g.dispose()}this.sk.dispose()}
}
// ---------- 布（肩かけ）：格子の点を実際に引っぱり合わせる ----------
class Cape{
  constructor(ch,st,kind){this.ch=ch;const nx=this.nx=13,ny=this.ny=18;this.W=(kind==='boss'||kind==='shiro'||kind==='gouka')?.62:.50;this.H=(kind==='boss'||kind==='shiro'||kind==='gouka')?1.05:.80;const n=nx*ny;this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);const g=this.g=new T.BufferGeometry();
    this.fx=(nx-1)*3+1;this.fy=(ny-1)*3+1;const N=this.fx*this.fy;this.P=new Float32Array(N*3);g.setAttribute('position',new T.BufferAttribute(this.P,3));this.Nn=new Float32Array(N*3);g.setAttribute('normal',new T.BufferAttribute(this.Nn,3));const u=new Float32Array(N*2),c=new Uint8Array(N*4);for(let j=0;j<this.fy;j++)for(let i=0;i<this.fx;i++){const k=j*this.fx+i;u[k*2]=i/(this.fx-1)*this.W;u[k*2+1]=1-j/(this.fy-1)*this.H;const e=Math.max(Math.abs(i/(this.fx-1)-.5)*2,j/(this.fy-1));c[k*4]=225;c[k*4+1]=e>.94?200:0;c[k*4+2]=90;c[k*4+3]=j/(this.fy-1)*190}g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('col',new T.BufferAttribute(c,4,true));const ix=[];
    const rn=(i,j)=>{const s=Math.sin(i*12.9+j*78.2)*43758.5;return s-Math.floor(s)};const tear=i=>{const x=i/3;return .86+.10*Math.sin(x*1.7+1)+.05*Math.sin(x*4.1)-.16*Math.pow(rn(i>>1,3),3)};
    this.te=Array.from({length:this.fx},(_,i)=>Math.min(.995,tear(i)+.05+(rn(i,9)-.5)*.045));for(let j=0;j<this.fy-1;j++)for(let i=0;i<this.fx-1;i++){const a=j*this.fx+i;ix.push(a,a+this.fx,a+1,a+1,a+this.fx,a+this.fx+1)}g.setIndex(ix);
    const m=mat({tex:'fabric',s:5,tint:kind==='sendai'?0xcfc7b4:kind==='gouka'?0x1d1210:kind==='shiro'?0xb9c2cc:kind==='boss'?0x6e1810:kind==='kage'?0x2c2c31:(ch.fit&&FIT[ch.fit].cape)||0x857860,double:1,vary:.4,wet:.75,fuzz:1,wear:0x6a6458,wk:.4});this.m=new T.Mesh(g,m);this.m.frustumCulled=false;this.m.castShadow=this.m.receiveShadow=true;st.sc.add(this.m);this.t=Math.random()*9;this.init=0;this.kind=kind;
    // 留める点：左肩の前 → 背中 → 右の首もと
    this.an=[];for(let i=0;i<nx;i++){const u=i/(nx-1);const a=(kind==='boss'||kind==='shiro'||kind==='gouka')?-1.45+2.9*u:-.95+2.75*u;this.an.push(V(Math.sin(a)*((kind==='boss'||kind==='shiro'||kind==='gouka')?.165:.150),1.462-.020*Math.cos(a*1.1)-(Math.abs(a)>1?.02*(Math.abs(a)-1):0)-((kind==='boss'||kind==='shiro'||kind==='gouka')?.02:0),-Math.cos(a)*(.128+.020*Math.sin(i*1.75))-.045))}}
  update(dt,wd){const ch=this.ch,S=ch.scale,nx=this.nx,ny=this.ny,p=this.p,o=this.o,ci=BI.chest,Q=ch.gq[ci],C=ch.gp[ci];const a=this.an.map(v=>v.clone().sub(RP[ci]).multiplyScalar(S).applyQuaternion(Q).add(C));if(ch.rag)for(const v of a)v.y=Math.max(v.y,wd.height(v.x,v.z)+.02);const dx=this.W*S/(nx-1),dy=this.H*S/(ny-1);
    const dn=V(0,-1,-.05);if(!this.init||V(p[0],p[1],p[2]).distanceTo(a[0])>1.5){this.init=1;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=(j*nx+i)*3;const v=a[i].clone().addScaledVector(dn,j*dy);p[k]=o[k]=v.x;p[k+1]=o[k+1]=v.y;p[k+2]=o[k+2]=v.z}}
    if(this.C0){const m=.80;const ex=(C.x-this.C0.x)*m,ey=(C.y-this.C0.y)*m,ez=(C.z-this.C0.z)*m;for(let k=0;k<p.length;k+=3){p[k]+=ex;o[k]+=ex;p[k+1]+=ey;o[k+1]+=ey;p[k+2]+=ez;o[k+2]+=ez}this.C0.copy(C)}else this.C0=C.clone();
    this.t+=dt;const n=2,h=Math.max(.001,Math.min(dt,.034))/n;const cap=[];const add=(b1,b2,r,ox=0,oy=0,oz=0)=>{const A=ch.gp[BI[b1]].clone().add(V(ox,oy,oz).multiplyScalar(S).applyQuaternion(ch.gq[BI[b1]]));cap.push([A,b2?ch.gp[BI[b2]].clone():A,r*S])};add('hips','chest',.185,0,0,-.01);cap.push([ch.gp[BI.chest].clone(),ch.gp[BI.neck].clone().add(V(0,-.09*S,0)),.175*S]);add('hips',0,.235,0,-.10,.015);{const kb=ch.sp.kusB&&ch.sp.kusB.p,g=ch.gp[BI.kusB];if(kb&&g){const s1=V(.10*S,0,0).applyQuaternion(ch.gq[0]);for(const q of[-1,1])cap.push([g.clone().addScaledVector(s1,q),kb.clone().addScaledVector(s1,q),.075*S])}else{cap.push(cap[0],cap[0])}}/* 腰の鎧の草摺り。揺れに ついていく */add('armL','foreL',.092);add('armR','foreR',.092);add('thighL','shinL',.145);add('thighR','shinR',.145);
    const gx=Math.sin(this.t*.9)*.5+.8,wx=1.6*gx,wz=1.2*gx;const R=1/Math.max(h,1e-3);const kk=h/(this.ph||h);this.ph=h;if(dt>0)for(let s=0;s<n;s++){for(let j=1;j<ny;j++)for(let i=0;i<nx;i++){const k=(j*nx+i)*3;for(let q=0;q<3;q++){const x=p[k+q];let v=(x-o[k+q])*kk;const L=.16*S;v=Math.max(-L,Math.min(L,v))*.982;o[k+q]=x;p[k+q]=x+v}p[k+1]-=10.5*h*h;const f=Math.sin(this.t*5+j*.5+i*.8)*.8+Math.sin(this.t*8.3+i*1.7)*.4;p[k]+=(wx+f)*h*h*(j/ny);p[k+2]+=(wz+f*.8)*h*h*(j/ny)}
      for(let i=0;i<nx;i++){p[i*3]=a[i].x;p[i*3+1]=a[i].y;p[i*3+2]=a[i].z}
      const link=(A,B,L,w1,sf=1)=>{const x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],d=Math.sqrt(x*x+y*y+z*z)||1e-5;const c=(d-L)/d*(d<L?sf:1);/* sf：縮む向きは弱く（押し返しが強いと 風船のようにふくらむ） */const wa=A<nx*3?0:.5,wb=A<nx*3?1:.5;p[A]+=x*c*wa*w1;p[A+1]+=y*c*wa*w1;p[A+2]+=z*c*wa*w1;p[B]-=x*c*wb*w1;p[B+1]-=y*c*wb*w1;p[B+2]-=z*c*wb*w1};
      for(let it=0;it<7;it++){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=(j*nx+i)*3;if(i<nx-1&&j>0)link(k,k+3,dx*(1.12+j/ny*.40),1,.10);if(j<ny-1)link(k,k+nx*3,dy,1);if(j<ny-1&&i<nx-1&&j>0){link(k,k+nx*3+3,Math.hypot(dx*(1.12+j/ny*.40),dy),.22,.15);link(k+3,k+nx*3,Math.hypot(dx*(1.12+j/ny*.40),dy),.22,.15)}if(j<ny-2)link(k,k+nx*6,dy*2,.18)}
        if(it%2===0)for(let k=nx*3;k<p.length;k+=3){const rw=(k/3/nx)|0,rk=rw<5?.45+.11*rw:1;/* 肩に近い列は 押し出しを弱く（留めた根もとが 腕に押されて 何倍にも伸びる） */for(const c of cap){const rq=cap.indexOf(c)<5?1:rk;/* 胴は そのまま（鎧の紐が 布を突き破る）。腕だけ弱める */const A=c[0],B=c[1];const ex=B.x-A.x,ey=B.y-A.y,ez=B.z-A.z,l=ex*ex+ey*ey+ez*ez||1;let t=((p[k]-A.x)*ex+(p[k+1]-A.y)*ey+(p[k+2]-A.z)*ez)/l;t=Math.max(0,Math.min(1,t));const x=p[k]-A.x-ex*t,y=p[k+1]-A.y-ey*t,z=p[k+2]-A.z-ez*t,d=Math.sqrt(x*x+y*y+z*z);if(d<c[2]*rq&&d>1e-5){const m=(c[2]*rq-d)/d;p[k]+=x*m;p[k+1]+=y*m;p[k+2]+=z*m}}}}
      {const mx=dy*1.22,n3=nx*3;/* 上から順に 長さの上限を守らせる */for(let k=n3;k<p.length;k+=3){const u=k-n3,x=p[k]-p[u],y=p[k+1]-p[u+1],z=p[k+2]-p[u+2],d2=x*x+y*y+z*z;if(d2>mx*mx){const q=1-mx/Math.sqrt(d2);p[k]-=x*q;p[k+1]-=y*q;p[k+2]-=z*q}}}
      for(let k=nx*3;k<p.length;k+=3){const y=wd.height(p[k],p[k+2])+.015;const tp=a[(k/3)%nx].y+.03*S-((k/3/nx)|0)*.012;/* 上限は その列の留め点から（体が傾くと 片側だけ押し下げられて伸びる） */if(p[k+1]>tp){p[k+1]=tp;o[k+1]=tp}if(p[k+1]<y){p[k+1]=y;o[k]=p[k];o[k+2]=p[k+2]}}}
    // 3倍に細かくしてなめらかに
    const F=this.fx,H=this.fy,P=this.P;const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);const cl=(x,m)=>x<0?0:x>m?m:x;const tmp=this.tmp||(this.tmp=new Float32Array(F*ny*3));
    for(let j=0;j<ny;j++)for(let i=0;i<F;i++){const u=i/3,b=Math.min(nx-2,u|0),t=u-b;for(let q=0;q<3;q++)tmp[(j*F+i)*3+q]=cr(p[(j*nx+cl(b-1,nx-1))*3+q],p[(j*nx+b)*3+q],p[(j*nx+b+1)*3+q],p[(j*nx+cl(b+2,nx-1))*3+q],t)}
    for(let j=0;j<H;j++)for(let i=0;i<F;i++){const u=j/3*this.te[i],b=Math.min(ny-2,u|0),t=u-b;for(let q=0;q<3;q++)P[(j*F+i)*3+q]=cr(tmp[(cl(b-1,ny-1)*F+i)*3+q],tmp[(b*F+i)*3+q],tmp[((b+1)*F+i)*3+q],tmp[(cl(b+2,ny-1)*F+i)*3+q],t)}
    {// ひだ：首もとで寄せた布が、下へゆくほど広がって波うつ
      const cx=C.x,cz=C.z;for(let j=1;j<H;j++){const v=j/(H-1);for(let i=0;i<F;i++){const k=(j*F+i)*3,w=i/(F-1);const x=P[k]-cx,z=P[k+2]-cz,l=Math.sqrt(x*x+z*z)||1;const f=(Math.sin(w*27+v*1.6+Math.sin(w*9)*1.5)*.6+Math.sin(w*46+2+v*2.3)*.28+.5)*.024*S*Math.min(1,v*5)*(.55+.45*v);P[k]+=x/l*f;P[k+2]+=z/l*f}}}
    const N=this.Nn;for(let j=0;j<H;j++)for(let i=0;i<F;i++){const l=(j*F+cl(i-1,F-1))*3,r=(j*F+cl(i+1,F-1))*3,u=(cl(j-1,H-1)*F+i)*3,d=(cl(j+1,H-1)*F+i)*3;const ax=P[r]-P[l],ay=P[r+1]-P[l+1],az=P[r+2]-P[l+2],bx=P[d]-P[u],by=P[d+1]-P[u+1],bz=P[d+2]-P[u+2];const x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax,m=Math.sqrt(x*x+y*y+z*z)||1,k=(j*F+i)*3;N[k]=x/m;N[k+1]=y/m;N[k+2]=z/m}
    this.g.attributes.position.needsUpdate=true;this.g.attributes.normal.needsUpdate=true}
}
