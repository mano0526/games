// 人の 顔と 胸まで。頭の形・目の 位置は 人ごとに 1つだけ 決め、表情は 目の開き・眉・口だけを かえる（いつも 同じ顔）。
// 座標：顔の まん中の 目の高さが (0,0)。右を 少し 向いた 斜め前。
import {Z,path,fill,ink,line,clip,ell,lg,rg,mix,al,lerp,clamp,ss,form,TAU} from './draw.js';
// 表情：o 目の開き、br 眉の 高さ、ba 眉の かたむき（＋＝怒り）、m 口、bl ほお、gx/gy 目線、cl 閉じ方（1 笑い 2 伏せ）、sw 汗、tr なみだ、sq 目を 細める
export const EX={
 n:{m:'n'},smile:{m:'s',br:2},happy:{cl:1,m:'S',br:6,bl:.6},laugh:{cl:1,m:'O',br:8,bl:.7},sad:{o:.72,br:2,ba:-.5,m:'f',gy:5},cry:{o:.66,br:3,ba:-.62,m:'w',gy:4,tr:1,bl:.4},angry:{o:.84,br:-13,ba:.55,m:'g',sk:1},mad:{o:1.02,br:-14,ba:.62,m:'A',sk:1},
 surp:{o:1.12,br:15,m:'o',ir:.86},shock:{o:1.16,br:17,ba:-.12,m:'O2',ir:.72,sw:1},think:{o:.8,br:6,ba:.14,m:'n2',gx:10,gy:-9},shy:{o:.85,br:3,ba:-.2,m:'w2',bl:1,gx:9,gy:5},flat:{o:.5,br:-3,m:'n2'},doubt:{o:.62,br:4,ba:.3,m:'n2',ob:1},close:{cl:2,m:'n'},pain:{cl:3,br:-6,ba:.1,m:'g'},smug:{o:.58,br:6,ba:.26,m:'k'},soft:{o:.84,br:3,ba:-.12,m:'s',bl:.25},talk:{m:'a'},sing:{cl:2,br:5,ba:-.1,m:'a',bl:.3},fear:{o:1.08,br:11,ba:-.52,m:'W',ir:.76,sw:1}};
const SK={b:'#ffe6d6',s:'#f3bca9',l:'#a8604f',bl:'#ff8d84'};
export const EYE={L:{x:-66,s:1},R:{x:74,s:.86}};
// ドット絵の 目：黒い たて長の 丸と、下の 色だけ。表情は 高さ・まぶた・眉で
function eyeP(c,D,E,side,t){const e=EYE[side],s=e.s,f=side==='L'?-1:1,I=D.eye,K='#140a20';c.save();c.translate(e.x+f*2,(I.y||0)+6);c.scale(s*f,1);let o=E.cl?0:(E.o??1)*(I.open??1);if(!E.cl)o*=E.bk??1;const W=30;
  if(E.cl||o<.15){const k=E.cl||2;if(k===1)ink(c,[[-W,12],[0,-14],[W,12]],13,K,1,1);else if(k===3){line(c,[[-W,-16,1],[W*.6,2,1],[-W,20,1]],12,K)}else ink(c,[[-W,4],[0,14],[W,4]],13,K,1,1);if(E.tr)tearP(c,W);c.restore();return}
  const wide=(E.o??1)>1.05,gx=(E.gx||0)*f*1.1,gy=(E.gy||0),rx=19*(I.iw||1),ry=33*Math.min(1,.35+o*.65);
  if(wide){ell(c,0,0,30,37,K);ell(c,0,0,23,30,'#ffffff');ell(c,gx,gy,9,13,K)}else{ell(c,gx,gy,rx,ry,K);c.save();c.beginPath();c.rect(-60,gy+ry*.12,120,60);c.clip();ell(c,gx,gy,rx-7,ry-7,I.c);c.restore();if(o>.6){c.fillStyle='#ffffff';c.fillRect(gx-f*7-5,gy-ry*.62,11,13)}
   if(o<.75)line(c,[[-W,-ry*.9,1],[W+2,-ry*.9,1]],11,K);else if(I.ll)line(c,[[W*.5,-ry*.8,1],[W+8,-ry*1.05,1]],10,K)}if(E.tr)tearP(c,W);c.restore()}
function tearP(c,W){form(c,[[-8,34,1],[10,34,1],[14,70],[2,84],[-12,70]],'#9fdcff','#2f62a8',4)}
function mouthP(c,E,tk){const K='#5a1a2c',R='#c23a4c';let m=E.m||'n';c.save();c.translate(16,92);c.scale(1.25,1.25);if(tk!=null&&!E.nt&&tk>.35&&'nsfgkn2w2'.includes(m))m='a';const O=(P,t)=>{form(c,P,R,K,6);if(t){c.fillStyle='#fff';c.fillRect(t[0],t[1],t[2],t[3])}};
  if(m==='n'||m==='n2')line(c,[[-13,0,1],[13,0,1]],9,K);else if(m==='s')line(c,[[-22,-5],[-8,5],[8,5],[22,-5]],9,K);else if(m==='k')line(c,[[-14,4,1],[8,4,1],[22,-8,1]],9,K);else if(m==='f')line(c,[[-18,7],[-6,-2],[6,-2],[18,7]],9,K);else if(m==='W'||m==='w2')line(c,[[-22,4,1],[-11,-5,1],[0,4,1],[11,-5,1],[22,4,1]],8,K);else if(m==='g'){O([[-22,-6,1],[22,-6,1],[22,14,1],[-22,14,1]]);c.fillStyle='#fff';c.fillRect(-18,-2,36,12)}else if(m==='A')O([[-24,-10,1],[24,-10,1],[20,26,1],[-20,26,1]],[-16,-6,32,9]);else if(m==='S'||m==='O')O(m==='S'?[[-26,-6,1],[26,-6,1],[14,17],[-14,17]]:[[-28,-10,1],[28,-10,1],[18,26],[-18,26]],m==='O'?[-20,-6,40,9]:0);else if(m==='w')O([[-22,14,1],[-12,-6],[12,-6],[22,14,1]]);else if(m==='o'||m==='O2')O(m==='o'?[[-9,0],[0,-10],[9,0],[0,12]]:[[-15,4],[0,-12],[15,4],[0,26]]);else O([[-13,-4,1],[13,-4,1],[9,14],[-9,14]]);if(E.fang&&'SOAas'.includes(m)){c.fillStyle='#fff';c.fillRect(8,-4,9,9)}c.restore()}
function browP(c,D,E,side){const e=EYE[side],f=side==='L'?-1:1,y=-62-(E.br||0)*1.5+(E.ob&&side==='L'?12:0);c.save();c.translate(e.x+f*3,y);c.scale(f*e.s,1);c.rotate((E.ba||0)*-.85);line(c,[[-28,0,1],[30,0,1]],Math.max(10,(D.brow.w||8)*1.3),mix(D.brow.c,'#0b0614',.45));c.restore()}
function eye(c,D,E,side,t){if(Z.on)return eyeP(c,D,E,side,t);
  const e=EYE[side],s=e.s,f=side==='L'?-1:1,I=D.eye,lc=I.lash,tl=(I.tilt||0),W=43*(I.w||1),H=42*(I.h||1);
  c.save();c.translate(e.x,I.y||0);c.scale(s*f,1);              // ここから 外側＝+x
  let o=E.cl?0:(E.o??1)*(I.open??1);if(!E.cl)o*=E.bk??1;
  if(E.cl||o<.12){const k=E.cl||2;
    if(k===1)ink(c,[[-W,12],[-W*.5,-10],[2,-17],[W*.62,-7],[W+3,15]],8.5,lc,.25,.35);
    else if(k===3){ink(c,[[-W+2,-14],[W*.5,2,1],[-W+4,18]],8,lc,.3,.3)}
    else{ink(c,[[-W,8],[-W*.45,20],[6,24],[W*.66,17],[W+4,3]],8.5,lc,.25,.4);for(const q of[[W*.55,20,W*.72,30],[W*.85,12,W*1.1,21]])ink(c,[[q[0],q[1]],[q[2],q[3]]],4,lc,1,.1)}
    if(E.tr)tear(c,W,t);c.restore();return}
  const up=-H*o, ty=-tl*9;                                        // 上まぶたの 高さ
  const top=[[-W,6*o+4],[-W*.72,up*.66],[-W*.18,up*1.0],[W*.36,up*.97+ty*.5],[W*.82,up*.52+ty],[W+2,2+ty]];
  const lowY=H*.86*Math.min(1,.35+o*.65)-(E.sq||0)*12, low=[[W+2,2+ty],[W*.72,lowY*.78],[W*.1,lowY],[-W*.6,lowY*.72],[-W,6*o+4]];
  const wh=path([[...top[0],1],...top.slice(1,-1),[...top[5],1],...low.slice(1,-1)]);
  c.fillStyle='#fffdfb';c.fill(wh);
  clip(c,wh,()=>{
    const ir=E.ir||1,gx=((E.gx||0)*f+(side==='L'?-3:-1)),gy=(E.gy||0)+2,rx=29.5*ir*(I.iw||1),ry=37*ir;
    c.save();c.translate(gx-1,gy);
    ell(c,0,0,rx,ry,I.d);ell(c,0,1,rx-3.2,ry-3.5,lg(c,0,-ry,0,ry,I.d,[.42,I.c],[1,I.l]));
    ell(c,0,ry*.5,rx*.72,ry*.36,rg(c,0,ry*.62,1,rx*.8,al(I.g||'#ffffff',.75),al(I.g||'#ffffff',0)));
    ell(c,0,-1,rx*.42,ry*.45,I.p);
    if(I.ring){c.strokeStyle=al(I.g||'#fff',.5);c.lineWidth=2;c.beginPath();c.ellipse(0,0,rx*.66,ry*.68,0,.3,2.8);c.stroke()}
    c.restore();
    c.fillStyle=al(I.sh||'#8d86b8',.42);c.fill(path([[-W-6,-H*1.3,1],[W+8,-H*1.3,1],[W+4,4+ty,1],[W*.8,up*.52+ty+13],[W*.3,up*.97+14],[-W*.2,up+14],[-W*.74,up*.66+12],[-W,10,1]]));
  });
  { // 光（白い 点）は どちらの目も 左上
    const gx=((E.gx||0)*f-(side==='L'?3:1)),q=f;ell(c,gx-q*10,-13+(E.gy||0)*.6,8.2,10.5,'#fff',-.2*q);ell(c,gx+q*10,15+(E.gy||0)*.6,4.2,5,'rgba(255,255,255,.92)');if(E.shine)ell(c,gx+q*2,-24,3.2,3.2,'#fff')}
  ink(c,[[-W-1,8*o+4],[-W*.74,up*.66],[-W*.2,up*1.02],[W*.36,up*.99+ty*.5],[W*.84,up*.53+ty],[W+9,-3+ty*1.3]],10.5*(I.lw||1),lc,.28,.35);
  ink(c,[[W*.62,up*.74+ty*.8],[W*.96,up*.36+ty],[W+12,-10+ty*1.4]],7*(I.lw||1),lc,.3,.1);
  if(I.ll)for(const q of[[W*.72,up*.62+ty,W*1.14,up*.92+ty],[W*.94,up*.3+ty,W*1.4,up*.42+ty]])ink(c,[[q[0],q[1]],[q[2],q[3]]],5,lc,1,.05);
  ink(c,[[W*.76,lowY*.74],[W*.3,lowY+1],[-W*.25,lowY+.5]],3.2,al(lc,.72),.2,.1);
  ink(c,[[-W*.52,up*1.0-11],[W*.1,up*1.16-10],[W*.72,up*.8-9+ty]],2.6,al(SK.l,.6),.1,.1);
  if(E.tr)tear(c,W,t,lowY);
  c.restore()}
function tear(c,W,t,ly=22){c.save();c.globalAlpha=.9;const g=lg(c,0,ly,0,ly+72,'rgba(214,240,255,.9)','rgba(150,205,255,.55)');fill(c,[[W*.2,ly-2,1],[W*.34,ly+22],[W*.36,ly+58],[W*.22,ly+68],[W*.08,ly+56],[W*.06,ly+20]],g);ell(c,W*.2,ly+54,2.5,5,'#fff');ell(c,-W*.35,ly-1,6,4,'rgba(230,246,255,.95)');c.restore()}
function brow(c,D,E,side){if(Z.on)return browP(c,D,E,side);const e=EYE[side],f=side==='L'?-1:1,B=D.brow,y=-(B.y||72)-(E.br||0)*1.15+(E.ob&&side==='L'?10:0);c.save();c.translate(e.x+f*3,y);c.scale(f*e.s,1);c.rotate((E.ba||0)*-1*.72+(B.t||0));ink(c,[[-33,7],[-14,-3],[10,-6],[37,4]],B.w||8,B.c,.5,.12);c.restore()}
function mouth(c,E,tk){if(Z.on)return mouthP(c,E,tk);
  const x=18,y=92,lc='#8a3b3a',dk='#7a2433',tg='#ef7f7c';c.save();c.translate(x,y);let m=E.m||'n';c.scale(1.22,1.2);
  if(tk!=null&&!E.nt){const k=tk;if(k>.12&&'nsfgkn2w2'.includes(m))m='~'}
  const open=(pts,teeth,tn)=>{const p=path(pts);c.fillStyle=dk;c.fill(p);clip(c,p,()=>{if(tn)ell(c,tn[0],tn[1],tn[2],tn[3],tg);if(teeth){c.fillStyle='#fff';c.fillRect(-40,teeth[0],80,teeth[1])}});c.strokeStyle=lc;c.lineWidth=3.4;c.lineJoin='round';c.stroke(p)};
  switch(m){
   case'n':ink(c,[[-14,0],[0,2.5],[15,-1]],4.2,lc,.3,.3);break;
   case'n2':ink(c,[[-11,1],[1,0],[13,1]],4.2,lc,.4,.4);break;
   case's':ink(c,[[-20,-4],[-8,5],[6,6],[21,-5]],4.4,lc,.35,.35);break;
   case'k':ink(c,[[-14,3],[4,4],[22,-9]],4.6,lc,.3,.5);break;
   case'S':open([[-25,-5,1],[0,0],[26,-7,1],[17,15],[1,21],[-16,14]],0,[1,20,14,9]);break;
   case'O':open([[-29,-8,1],[0,-3],[30,-10,1],[23,18],[2,30],[-20,18]],[-12,11],[2,28,18,12]);break;
   case'a':open([[-12,-2],[2,-6],[15,-2],[12,11],[1,15],[-10,10]],0,[1,14,9,6]);break;
   case'~':{const h=4+tk*15;open([[-13,-2],[1,-4],[15,-2],[11,h*.7],[1,h],[-10,h*.7]],0,[1,h+2,9,h*.45])}break;
   case'o':open([[-8,0],[1,-8],[10,0],[1,12]],0,0);break;
   case'O2':open([[-16,2],[1,-12],[18,2],[12,22],[1,27],[-11,22]],0,[1,27,12,8]);break;
   case'f':ink(c,[[-16,6],[0,-2],[17,5]],4.4,lc,.3,.3);break;
   case'w':open([[-22,14,1],[-13,-1],[1,-5],[15,-1],[24,14,1],[14,10],[1,13],[-11,10]],[-10,8],0);break;
   case'W':ink(c,[[-22,4],[-12,-4],[-3,5],[6,-4],[15,5],[23,-2]],4.2,lc,.5,.5);break;
   case'w2':ink(c,[[-14,1],[-6,5],[1,0],[8,5],[16,0]],4,lc,.4,.4);break;
   case'g':open([[-20,0,1],[1,-5],[21,-1,1],[17,12,1],[0,15],[-16,12,1]],[-8,30],0);line(c,[[-18,5],[19,4]],2,'#c9a6a6');break;
   case'A':open([[-24,-2,1],[1,-10],[26,-4,1],[21,22,1],[1,30],[-18,22,1]],[-14,11],[2,30,16,11]);break;
  }
  if(E.fang&&'SOAas'.includes(m)){const Y=m==='s'?1:-3;fill(c,[[9,Y,1],[19,Y-2,1],[15,Y+9,1]],'#fff')}
  c.restore()}
// 頭の かたむき（表情ごと）
export const LEAN={happy:-.05,laugh:-.09,sad:.05,cry:.07,think:-.07,shy:.07,surp:-.03,shock:-.05,doubt:.06,smug:-.06,flat:.03,soft:.03,sing:-.08,close:.04,mad:.02};
export const HEAD=[[-158,-70],[-160,-10],[-150,46],[-118,96],[-62,134],[4,154],[34,150],[78,118],[116,74],[136,34],[134,0],[142,-46],[134,-110],[60,-190],[-60,-200],[-140,-140]];
// 頭ぜんぶ。D＝人の設定、x＝表情の名前か 設定、t＝秒、tk＝口の 動き（0〜1）
export function head(c,D,x='n',t=0,tk=null,o={}){
  const E={...(typeof x==='string'?EX[x]||EX.n:x)};if(D.fang)E.fang=1;
  const bp=(t*.27+(D.ph||0))%1;if(!E.cl&&!o.still)E.bk=bp>.975?Math.abs((bp-.9875)/.0125):(bp>.93&&bp<.945?Math.abs((bp-.9375)/.0075):1);
  D.back&&!o.noback&&D.back(c,t,E);
  if(!o.noneck){fill(c,[[-58,90,1],[-54,150],[-66,210,1],[70,210,1],[50,150],[52,90,1]],SK.b);clip(c,path([[-58,90,1],[-54,150],[-66,210,1],[70,210,1],[50,150],[52,90,1]]),()=>fill(c,[[-80,80,1],[90,80,1],[60,150],[20,178],[-30,168],[-70,130]],SK.s));line(c,[[-55,120],[-55,160],[-66,210]],3,SK.l);line(c,[[50,128],[51,165],[66,210]],3,SK.l)}
  D.body&&!o.nobody&&D.body(c,t,E);
  if(D.ear!==0){form(c,[[-152,-22],[-176,-26],[-186,4],[-172,38],[-150,44]],SK.b,SK.l,3,()=>ell(c,-164,12,9,20,SK.s));}
  const hp=form(c,HEAD,SK.b,SK.l,3.4,p=>{
    fill(c,[[-170,-220,1],[170,-220,1],[150,-60,1],[120,-46],[60,-52],[10,-40],[-60,-50],[-120,-34],[-146,20],[-170,60,1]],al(SK.s,.85));
    fill(c,[[-170,20,1],[-136,40],[-104,92],[-50,130],[10,146],[60,130],[30,170,1],[-170,170,1]],al(SK.s,.55));
    for(const q of['L','R']){const e=EYE[q];ell(c,e.x+(q==='L'?-10:8),50,34*e.s,15,rg(c,e.x+(q==='L'?-10:8),50,1,34,al(SK.bl,.26+.5*(E.bl||0)),al(SK.bl,0)))}
    if(Z.on&&E.bl>.3)for(const q of['L','R'])for(const i of[-1,1])line(c,[[EYE[q].x+i*11+6,46,1],[EYE[q].x+i*11-6,62,1]],9,'#ff7f86');if(E.bl>.5&&!Z.on)for(const q of['L','R'])for(let i=-1;i<2;i++)ink(c,[[EYE[q].x+(q==='L'?-10:8)+i*11+4,43],[EYE[q].x+(q==='L'?-10:8)+i*11-3,56]],2.8,al('#e0605e',.65),.3,.3);
    if(E.sk){c.fillStyle='rgba(70,40,110,.16)';c.fillRect(-180,-230,360,200)}
    if(D.old){for(const s of[-1,1])ink(c,[[18+s*40,72],[18+s*47,90],[18+s*42,108]],2.6,al(SK.l,.6),.1,.1);ink(c,[[-96,36],[-78,44],[-54,42]],2.4,al(SK.l,.5),.1,.1)}
  });
  if(!Z.on)ink(c,[[24,50],[29,57],[24,60]],3.2,al(SK.l,.85),.2,.4);          // 鼻は 小さな印だけ
  eye(c,D,E,'L',t);eye(c,D,E,'R',t);mouth(c,E,tk);
  D.skin&&D.skin(c,E);
  D.front&&D.front(c,t,E);
  brow(c,D,E,'L');brow(c,D,E,'R');
  D.top&&D.top(c,t,E);
  if(E.sw){c.save();fill(c,[[128,-108,1],[142,-76],[134,-60],[120,-66],[119,-82]],'rgba(170,220,255,.92)');line(c,[[128,-108,1],[142,-76],[134,-60],[120,-66],[119,-82]],2.4,'#5b8fc0',true);ell(c,126,-74,3,6,'#fff');c.restore()}
}
// 髪の 房：根もと2点と 先。はば方向に ふくらむ
export const lock=(x0,y0,x1,y1,tx,ty,b=0)=>[[x0,y0,1],[lerp(x0,tx,.5)+b,lerp(y0,ty,.55)],[tx,ty,1],[lerp(x1,tx,.42)+b,lerp(y1,ty,.5)],[x1,y1,1]];
export function hair(c,pts,H,sh,hi){const p=path(pts);c.fillStyle=H.b;c.fill(p);clip(c,p,()=>{sh&&sh();hi&&hi()});c.strokeStyle=H.l;c.lineWidth=Z.on?6:3.2;c.lineJoin='round';c.stroke(p);return p}

// 頭頂から 流れる 1本の 房。r 根もと・q 曲がり・t 先・w 太さ・k 光る 所（0〜1、0で なし）・s 影の がわ（1 右 -1 左）
export function flow(c,H,r,q,t,w,k=.42,s=1,o={}){
  const N=26,B=(u)=>{const v=1-u;return[v*v*r[0]+2*v*u*q[0]+u*u*t[0],v*v*r[1]+2*v*u*q[1]+u*u*t[1]]},W=u=>w*(o.r0??.42)*(1-u)**1.5+w*Math.sin(Math.PI*Math.min(1,u*.86+.06))**.72*(1-u**5);
  const L=[],R=[],M=[];for(let i=0;i<=N;i++){const u=i/N,p=B(u),a=B(Math.max(0,u-.02)),b=B(Math.min(1,u+.02));let dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;const h=W(u)/2;L.push([p[0]-dy/m*h,p[1]+dx/m*h]);R.push([p[0]+dy/m*h,p[1]-dx/m*h]);M.push([p,[-dy/m,dx/m],h])}
  const poly=(A,B2)=>{const p=new Path2D();A.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));for(let i=B2.length-1;i>=0;i--)p.lineTo(B2[i][0],B2[i][1]);p.closePath();return p};
  const body=poly(L,R);c.fillStyle=H.b;c.fill(body);
  c.save();c.clip(body);
  const D=(s>0?R:L),kz=Z.on?-.62:0,I=M.map(([p,n,h],i)=>[p[0]-n[0]*h*s*(.38+kz*-1*.55-.5*(i/N)),p[1]-n[1]*h*s*(.38+kz*-1*.55-.5*(i/N))]);if(!Z.on||w>50){c.fillStyle=al(H.s,.8);c.fill(poly(D,I))}
  if(!Z.on){const g=c.createLinearGradient(...B(.62),...t);g.addColorStop(0,al(H.s,0));g.addColorStop(1,al(H.s,.65));c.fillStyle=g;c.fill(body)}else k=0;
  if(k){const z=[],y=[],n0=Math.round((k-.07)*N),A=B(k);for(let j=-6;j<=6;j++){const i=Math.round(k*N),[p,n,h]=M[i],a=[M[i+1][0][0]-M[i-1][0][0],M[i+1][0][1]-M[i-1][0][1]],m=Math.hypot(...a),e=j/6,x=p[0]+n[0]*h*e,yy=p[1]+n[1]*h*e,d=w*.2*(1-e*e*.8)+2;const zz=(j&1?.72:1.12);z.push([x-a[0]/m*d*.55,yy-a[1]/m*d*.55]);y.push([x+a[0]/m*d*zz,yy+a[1]/m*d*zz])}c.fillStyle=al(H.h,o.ha??.92);c.fill(poly(z,y))}
  c.restore();
  const ed=(A,f0)=>ink(c,A.filter((_,i)=>i/N>=f0&&i%3===0||i===N),o.lw||3.4,H.l,.05,.35);if(Z.on){const u=Math.max(o.e0??0,.62);ed(L,u);ed(R,u)}else{ed(L,o.e0??.36);ed(R,o.e0??.36)}}
export function cap(c,H,pts){const p=path(pts);c.fillStyle=lg(c,0,-250,0,-30,mix(H.b,H.h,.12),H.b,H.s);c.fill(p);if(Z.on)return;c.strokeStyle=H.l;c.lineWidth=3.6;c.lineJoin='round';c.stroke(p)}
