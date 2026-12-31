// 顔の 絵：目・眉・口だけを 線で 描く（肌は 立体の 方）。同じ 式から 全部の 表情を 作るので、顔は いつも 同じ
export const EX=['n','s','b','y','g','w','o','d'];// ふつう・にこ・まばたき・さけぶ・くいしばる・わらい目・びっくり・くらくら
const CEL=512;
// c：目の色 [こい,うすい]・線・眉・形の くせ
export const FACE={
 haru:{ir:['#7a2f14','#f2a14a'],ln:'#3a1a16',br:'#8a3d1c',w:.238,h:.285,t:.02,bh:.0,bt:.10},
 sou:{ir:['#123a52','#58b7c9'],ln:'#141b2c',br:'#1d2740',w:.228,h:.232,t:.055,bh:-.02,bt:.02},
 yuzu:{ir:['#4d5a1e','#bcd06a'],ln:'#4a3426',br:'#b08d55',w:.240,h:.250,t:-.03,bh:.03,bt:.16,lid:.16},
 gen:{ir:['#3a2a18','#a5793c'],ln:'#22160f',br:'#3a2416',w:.200,h:.196,t:.03,bh:-.03,bt:-.02,bw:1.7},
 ritsu:{ir:['#3a2a66','#a88be0'],ln:'#2a2438',br:'#6f6c86',w:.228,h:.240,t:.05,bh:.0,bt:.06},
 nana:{ir:['#12522e','#6bd48c'],ln:'#4a2412',br:'#a9552a',w:.250,h:.310,t:-.01,bh:.03,bt:.16}};
export function faceAtlas(k){const c=document.createElement('canvas');c.width=CEL*4;c.height=CEL*2;const g=c.getContext('2d');EX.forEach((e,i)=>{g.save();g.beginPath();g.rect((i%4)*CEL,(i>>2)*CEL,CEL,CEL);g.clip();g.translate((i%4+.5)*CEL,((i>>2)+.5)*CEL);g.scale(CEL/2,CEL/2);one(g,FACE[k],e);g.restore()});return c}
function one(g,F,e){const X=.385,Y=.125;for(const s of[-1,1]){g.save();g.translate(s*X,Y);g.scale(s,1);eye(g,F,e,s);g.restore()}
 for(const s of[-1,1]){g.save();g.scale(s,1);brow(g,F,e,X,Y);g.restore()}mouth(g,F,e);
 // ほほ：うすい 赤み
 if(e==='s'||e==='w'||e==='y'||e==='g')for(const s of[-1,1]){const r=g.createRadialGradient(s*.56,.40,0,s*.56,.40,.17);r.addColorStop(0,'rgba(240,110,90,.30)');r.addColorStop(1,'rgba(240,110,90,0)');g.fillStyle=r;g.fillRect(s*.56-.2,.2,.4,.4)}}
// 目：外がわが ＋x
function eye(g,F,e){const w=F.w,h0=F.h,L=F.ln;g.lineCap='round';g.lineJoin='round';const t=F.t;
 if(e==='b'){lash(g,L,w,[[-w*.92,.075],[-w*.3,.135],[w*.45,.13],[w*1.02,.045-t]],.030);return}
 if(e==='w'){lash(g,L,w,[[-w*.95,.095],[-w*.45,-.075],[w*.42,-.085],[w*1.0,.075]],.036);return}
 if(e==='d'){g.strokeStyle=L;g.lineWidth=.030;g.beginPath();for(let a=0;a<15;a+=.2){const r=.012+a*.0098;const x=Math.cos(a)*r,y=.03+Math.sin(a)*r;a?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();return}
 if(e==='g'){// ぎゅっと：＞ ＜ ではなく、力の 入った 半目
 }
 const op=e==='y'||e==='o'?1.14:e==='g'?.60:e==='s'?.94:1,lid=(F.lid||0)*(op>1?.2:1);const h=h0*op,top=-h*(1-lid*1.25),bot=h*.80;const ix=-w*.88,ox=w*.98;
 const shape=()=>{g.beginPath();g.moveTo(ix,.035);g.bezierCurveTo(-w*.72,top*.86,-w*.10,top*1.18,w*.38,top*1.02);g.bezierCurveTo(w*.76,top*.84,w*.98,-h*.30-t,ox,-.02-t);g.bezierCurveTo(w*.92,bot*.62,w*.50,bot*1.04,w*.02,bot*1.04);g.bezierCurveTo(-w*.45,bot*1.02,-w*.78,bot*.62,ix,.035);g.closePath()};
 g.save();shape();g.clip();g.fillStyle='#fdfbfa';g.fillRect(-1,-1,2,2);
 // ひとみ
 const k=e==='o'?.80:1,rx=w*.60*k,ry=h0*.90*k,cx=-w*.03,cy=.012+(e==='g'?.01:0);const gr=g.createLinearGradient(0,cy-ry,0,cy+ry);gr.addColorStop(0,F.ir[0]);gr.addColorStop(.42,F.ir[0]);gr.addColorStop(1,F.ir[1]);g.fillStyle=gr;el(g,cx,cy,rx,ry);g.lineWidth=.016;g.strokeStyle=L;g.beginPath();g.ellipse(cx,cy,rx-.006,ry-.006,0,0,7);g.stroke();
 g.fillStyle=L;el(g,cx,cy-.005,rx*.42,ry*.44);g.fillStyle=F.ir[1];g.globalAlpha=.85;g.beginPath();g.ellipse(cx,cy+ry*.50,rx*.56,ry*.26,0,0,7);g.fill();g.globalAlpha=1;
 // うわまぶたの 影
 g.fillStyle='rgba(60,40,90,.30)';g.beginPath();g.moveTo(-w*1.1,-1);g.lineTo(w*1.1,-1);g.lineTo(w*1.1,-h*.30-t);g.quadraticCurveTo(0,top*.62,-w*1.1,-h*.12);g.fill();
 g.fillStyle='#fff';el(g,cx-rx*.36,cy-ry*.42,rx*.32,ry*.23);el(g,cx+rx*.42,cy+ry*.36,rx*.14,ry*.10);g.restore();
 // うわまつげ（外が 太い）
 g.fillStyle=L;g.beginPath();g.moveTo(ix-.012,.045);g.bezierCurveTo(-w*.76,top*.88,-w*.12,top*1.24,w*.38,top*1.09);g.bezierCurveTo(w*.82,top*.92,w*1.06,-h*.36-t,w*1.20,-.075-t*1.3);g.bezierCurveTo(w*1.10,-.055-t,w*1.04,-.03-t,ox+.004,.015-t);g.bezierCurveTo(w*.92,-h*.22-t,w*.70,top*.66,w*.36,top*.84);g.bezierCurveTo(-w*.08,top*1.0,-w*.62,top*.70,ix-.012,.045);g.fill();
 // ふたえ
 g.strokeStyle=L;g.globalAlpha=.55;g.lineWidth=.011;g.beginPath();g.moveTo(-w*.42,top*1.16-.030);g.quadraticCurveTo(w*.25,top*1.24-.040,w*.78,top*.90-.030);g.stroke();g.globalAlpha=1;
 // したまつげ
 g.lineWidth=.013;g.beginPath();g.moveTo(-w*.20,bot*1.04);g.quadraticCurveTo(w*.52,bot*1.10,w*.90,bot*.40);g.stroke()}
const el=(g,x,y,a,b)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
function lash(g,L,w,P,th){g.fillStyle=L;const n=20,B=t=>{const u=1-t;return [0,1].map(d=>u*u*u*P[0][d]+3*u*u*t*P[1][d]+3*u*t*t*P[2][d]+t*t*t*P[3][d])};const a=[],b=[];for(let i=0;i<=n;i++){const t=i/n,p=B(t),q=B(Math.min(1,t+.01)),o=B(Math.max(0,t-.01));let x=-(q[1]-o[1]),y=q[0]-o[0];const l=Math.hypot(x,y)||1;const r=th*(.35+.75*Math.sin(Math.min(1,t*1.05)*2.6))*.5+.004;a.push([p[0]+x/l*r,p[1]+y/l*r]);b.push([p[0]-x/l*r,p[1]-y/l*r])}g.beginPath();a.concat(b.reverse()).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()}
function brow(g,F,e,X,Y){const d={n:[0,0],s:[-.02,.02],b:[0,0],y:[-.06,.09],g:[.055,-.13],w:[-.045,.05],o:[-.075,.05],d:[0,.10]}[e];const y=Y-F.h-.115-F.bh+d[0],t=(F.bt*.35)+d[1],w=.165;const m=F.bw||1;
 // t＋＝外が 下がる（こまり）、−＝内が 下がる（りきみ）
 lash(g,F.br,w,[[X-w,y-t*.5+.012],[X-w*.4,y-.032-t*.2],[X+w*.35,y-.030+t*.2],[X+w*1.08,y+.030+t*.6]],.034*m)}
function mouth(g,F,e){const y=.565,L=F.ln;g.strokeStyle=L;g.lineCap='round';g.lineJoin='round';g.lineWidth=.017;const op=(w,h,ty,sm)=>{g.beginPath();g.moveTo(-w,y-sm);g.quadraticCurveTo(0,y+sm*.4-.004,w,y-sm);g.bezierCurveTo(w*.98,y+h*.62,w*.52,y+h,0,y+h);g.bezierCurveTo(-w*.52,y+h,-w*.98,y+h*.62,-w,y-sm);g.closePath();g.save();g.clip();g.fillStyle='#7c2430';g.fillRect(-1,-1,2,2);g.fillStyle='#e87b78';el(g,0,y+h*1.02,w*.62,h*.46);if(ty){g.fillStyle='#fff';g.beginPath();g.moveTo(-w,y-sm-.03);g.lineTo(w,y-sm-.03);g.lineTo(w,y+h*.12);g.quadraticCurveTo(0,y+h*.26,-w,y+h*.12);g.fill()}g.restore();g.stroke()};
 if(e==='n'||e==='b'){g.beginPath();g.moveTo(-.062,y);g.quadraticCurveTo(0,y+.022,.062,y-.004);g.stroke()}
 else if(e==='s'){op(.105,.105,1,.022)}
 else if(e==='w'){op(.135,.150,1,.030)}
 else if(e==='y'){op(.120,.215,1,-.010)}
 else if(e==='o'){g.fillStyle='#7c2430';el(g,0,y+.030,.040,.052);g.beginPath();g.ellipse(0,y+.03,.040,.052,0,0,7);g.stroke()}
 else if(e==='d'){g.beginPath();g.moveTo(-.10,y+.01);for(let i=1;i<=8;i++)g.lineTo(-.10+i*.025,y+.01+(i&1?-.022:.012));g.stroke()}
 else if(e==='g'){// 歯を くいしばる
  g.beginPath();g.moveTo(-.115,y-.004);g.quadraticCurveTo(0,y-.022,.115,y-.004);g.quadraticCurveTo(.122,y+.055,.095,y+.066);g.quadraticCurveTo(0,y+.080,-.095,y+.066);g.quadraticCurveTo(-.122,y+.055,-.115,y-.004);g.closePath();g.fillStyle='#fff';g.fill();g.stroke();g.lineWidth=.008;g.beginPath();g.moveTo(-.108,y+.030);g.quadraticCurveTo(0,y+.028,.108,y+.030);for(const x of[-.05,0,.05]){g.moveTo(x,y-.012);g.lineTo(x,y+.070)}g.globalAlpha=.55;g.stroke();g.globalAlpha=1}}
