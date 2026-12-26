// 顔の絵。どの表情も 同じ部品を 同じ場所に 描く（目の大きさ・間・色は 人ごとに 決まった数）
const LN='#3b2430',PI=Math.PI;
// 人ごと：iris[暗,中,明] tilt=つり(+)/たれ(-) w,h=目の大きさ brow=眉の色 lash=まつ毛 gap=間
export const FACE=[
 {iris:['#5a2f12','#a8621f','#ffc56a'],tilt:-.05,w:1.0,h:1.0,brow:'#6a3f28',lash:0},
 {iris:['#7a1f4a','#d9447c','#ffb4cc'],tilt:.06,w:1.04,h:1.04,brow:'#d9708f',lash:2},
 {iris:['#1f4a35','#3f9a5a','#c8f08a'],tilt:-.10,w:1.02,h:.93,brow:'#2f3a4d',lash:0,sleepy:.14},
 {iris:['#1c2f6a','#3a74d0','#9fe0ff'],tilt:.10,w:.98,h:.94,brow:'#7f9cc4',lash:0,sleepy:.06},
 {iris:['#3c2a6e','#7a5ad0','#d6b8ff'],tilt:-.04,w:1.05,h:1.03,brow:'#5a4a86',lash:1},
 {iris:['#5a3a0a','#c98a12','#ffe58a'],tilt:.13,w:1.02,h:.95,brow:'#c9702a',lash:2},
 {iris:['#5e1410','#d23a22','#ffae5a'],tilt:.11,w:.99,h:.94,brow:'#2a2030',lash:0,bw:1.5},
 {iris:['#0f4a56','#1fa0a0','#a6fbe0'],tilt:-.02,w:1.08,h:1.06,brow:'#c79a3a',lash:0}];
// 表情：o=上まぶた(1で 全開) lo=下まぶた by=眉の高さ ba=眉の角度(+で 怒り) m=口 p=ひとみの大きさ e=特別な目
export const EX={n:{o:1,by:0,ba:0,m:'smile'},blink:{o:0,by:0,ba:0,m:'smile'},happy:{e:'arc',by:8,ba:-.05,m:'open'},grin:{o:1,by:6,ba:.05,m:'grin'},angry:{o:.86,by:-9,ba:.30,m:'grit'},focus:{o:.88,by:-6,ba:.20,m:'line'},shock:{o:1.12,by:15,ba:-.10,m:'o',p:.62},sad:{o:.80,by:4,ba:-.30,m:'frown',tear:1},ko:{e:'x',by:2,ba:-.2,m:'wave'},wow:{o:1.1,by:13,ba:-.05,m:'open',star:1},smug:{o:.66,lo:.10,by:5,ba:.10,m:'smirk'},cry:{e:'arcd',by:4,ba:-.32,m:'cry',tear:2},wink:{o:1,wink:1,by:7,ba:0,m:'open'}};
export const EXK=Object.keys(EX);
export function drawFace(c,who,key,S=512){// c=2D S=大きさ
  const F=FACE[who],X=EX[key];c.save();c.clearRect(0,0,S,S);c.scale(S/512,S/512);c.lineCap='round';c.lineJoin='round';
  // ほお
  for(const s of[-1,1]){const g=c.createRadialGradient(256+s*138,374,2,256+s*138,374,40);g.addColorStop(0,'rgba(255,120,120,.42)');g.addColorStop(1,'rgba(255,120,120,0)');c.fillStyle=g;c.fillRect(256+s*138-44,330,88,88);
    if(X.m==='open'||X.star||X.m==='grin'){c.strokeStyle='rgba(226,90,90,.55)';c.lineWidth=3;for(const d of[-9,3]){c.beginPath();c.moveTo(256+s*138+d+5,366);c.lineTo(256+s*138+d-2,379);c.stroke()}}}
  for(const s of[-1,1])eye(c,F,X,s);
  // 鼻：小さな 影だけ
  c.fillStyle='rgba(214,120,96,.75)';c.beginPath();c.ellipse(258,366,4.2,2.6,.2,0,7);c.fill();
  mouth(c,X.m,256,408);
  if(X.tear)for(const s of X.tear>1?[-1,1]:[1]){c.fillStyle='rgba(150,215,255,.92)';c.strokeStyle='#5a9ad0';c.lineWidth=2.5;c.beginPath();const x=256+s*146,y=X.tear>1?392:378;c.moveTo(x,y-22);c.bezierCurveTo(x+15,y,x+11,y+17,x,y+17);c.bezierCurveTo(x-11,y+17,x-15,y,x,y-22);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(x-4,y+5,2.6,4.4,.3,0,7);c.fill()}
  c.restore()}
function eye(c,F,X,s){// s=-1 画面の左
  c.save();c.translate(256+s*103,312);const m=s;c.scale(m,1);c.rotate(-F.tilt);// ここから 外がわ=+x
  const w=56*F.w,h=70*F.h;const by=-h-24-X.by;
  // 眉
  c.save();c.translate(2,by);c.rotate(-X.ba+F.tilt*.4);c.fillStyle=F.brow;const bw=(F.bw||1)*6.5;c.beginPath();c.moveTo(-34,5);c.bezierCurveTo(-14,-9-bw*.4,14,-13-bw*.4,40,2);c.bezierCurveTo(16,-7+bw*.6,-10,-3+bw*.8,-33,5+bw);c.closePath();c.fill();c.restore();
  if(X.e||X.wink&&s>0){const e=X.e||'arc';c.strokeStyle=LN;c.lineWidth=11;
    if(e==='arc'){tap(c,[[-w*.92,16],[-w*.45,-22],[w*.35,-24],[w*1.0,14]],11);if(F.lash)tap(c,[[w*.92,8],[w*1.16,-2],[w*1.26,-8]],7)}
    else if(e==='arcd'){tap(c,[[-w*.92,-6],[-w*.4,26],[w*.4,28],[w*1.0,-2]],11)}
    else{c.lineWidth=10;c.beginPath();c.moveTo(-34,-30);c.lineTo(20,2);c.lineTo(-34,32);c.stroke()}
    c.restore();return}
  const o=Math.max(0,X.o-(F.sleepy||0)*(X.o>.9&&X.o<=1?1:.3));
  if(o<.08){tap(c,[[-w*.95,20],[-w*.35,38],[w*.4,38],[w*1.04,16]],11);if(F.lash){tap(c,[[w*.9,22],[w*1.18,22],[w*1.30,14]],7)}c.restore();return}
  const top=-h*(o*1.72-.72),bot=h*(1-(X.lo||0)*2),mid=lerp(6,14,1-o);// 上まぶたの 高さ
  const shape=()=>{c.beginPath();c.moveTo(-w*.86,mid+4);c.bezierCurveTo(-w*.80,top*.72,-w*.38,top,w*.05,top);c.bezierCurveTo(w*.62,top,w*.98,top*.55,w*.98,mid);c.bezierCurveTo(w*.95,bot*.62,w*.52,bot*.99,w*.04,bot);c.bezierCurveTo(-w*.48,bot*.99,-w*.84,bot*.58,-w*.86,mid+4);c.closePath()};
  c.save();shape();c.clip();c.fillStyle='#fffdfd';c.fillRect(-90,-110,180,220);
  // ひとみ
  const p=X.p||1,ix=-4,iy=2,rx=w*.76*(p<1?.80:1),ry=h*.92*(p<1?.80:1);let g=c.createLinearGradient(0,iy-ry,0,iy+ry);g.addColorStop(0,F.iris[0]);g.addColorStop(.42,F.iris[1]);g.addColorStop(1,F.iris[2]);
  c.fillStyle=g;c.beginPath();c.ellipse(ix,iy,rx,ry,0,0,7);c.fill();c.strokeStyle=F.iris[0];c.lineWidth=6;c.beginPath();c.ellipse(ix,iy,rx-2,ry-2,0,0,7);c.stroke();
  // 下の 明るい所
  c.save();c.beginPath();c.ellipse(ix,iy,rx-7,ry-7,0,0,7);c.clip();c.globalAlpha=.55;c.fillStyle='#fff';c.beginPath();c.ellipse(ix,iy+ry*.92,rx*.72,ry*.36,0,0,7);c.fill();c.globalAlpha=1;
  c.fillStyle='#22121c';c.beginPath();c.ellipse(ix,iy-2,rx*.42*(p<1?.7:1),ry*.46*(p<1?.6:1),0,0,7);c.fill();c.fillStyle=F.iris[1];c.globalAlpha=.8;c.beginPath();c.ellipse(ix,iy+ry*.20,rx*.20,ry*.12,0,0,7);c.fill();c.globalAlpha=1;c.restore();
  // 上まぶたの 影
  g=c.createLinearGradient(0,top,0,top+h*.62);g.addColorStop(0,'rgba(52,28,66,.62)');g.addColorStop(1,'rgba(52,28,66,0)');c.fillStyle=g;c.fillRect(-90,-110,180,220);
  // きらめき（左右とも 同じ側＝光は 左上から）
  c.fillStyle='#fff';if(X.star){for(const[x,y,r]of[[-m*14,-20,23],[m*17,24,12]]){c.beginPath();for(let i=0;i<8;i++){const a=i/8*PI*2-PI/2,q=i%2?r*.36:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}}
  else{c.beginPath();c.ellipse(-m*15,-h*.36,14,18.5,m*.35,0,7);c.fill();c.beginPath();c.ellipse(m*15,h*.40,7.5,9,0,0,7);c.fill()}
  c.restore();
  // 上の まつ毛（太さが 変わる 1本の線）
  c.fillStyle=LN;c.beginPath();c.moveTo(-w*.96,mid+10);c.bezierCurveTo(-w*.90,top*.80,-w*.42,top-7,w*.05,top-7);c.bezierCurveTo(w*.66,top-7,w*1.05,top*.60,w*1.10,mid+2);c.bezierCurveTo(w*.98,top*.42,w*.60,top+8,w*.05,top+7);c.bezierCurveTo(-w*.40,top+7,-w*.78,top*.62,-w*.96,mid+10);c.closePath();c.fill();
  tap(c,[[w*.94,top*.42],[w*1.12,top*.30+2],[w*1.24,top*.32-3]],F.lash?10:8);if(F.lash>1)tap(c,[[w*.80,top*.70],[w*1.02,top*.62-4],[w*1.12,top*.70-6]],8);
  // 二重の線・下まつ毛
  c.strokeStyle='rgba(120,62,60,.75)';c.lineWidth=3;c.beginPath();c.moveTo(-w*.42,top-17);c.quadraticCurveTo(w*.18,top-25,w*.74,top*.80-10);c.stroke();
  c.strokeStyle='rgba(92,48,56,.85)';c.lineWidth=3.6;c.beginPath();c.moveTo(w*.80,bot*.58);c.quadraticCurveTo(w*.50,bot*.98,w*.0,bot+1);c.stroke();
  c.restore()}
const lerp=(a,b,t)=>a+(b-a)*t;
// 両はしが 細い線
function tap(c,p,w){const n=22,P=[];const b=(t)=>{if(p.length===3){const u=1-t;return[u*u*p[0][0]+2*u*t*p[1][0]+t*t*p[2][0],u*u*p[0][1]+2*u*t*p[1][1]+t*t*p[2][1]]}const u=1-t,q=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];return[0,1].map(k=>q.reduce((s,v,i)=>s+v*p[i][k],0))};
  for(let i=0;i<=n;i++)P.push(b(i/n));const L=[],R=[];for(let i=0;i<=n;i++){const a=P[Math.max(0,i-1)],d=P[Math.min(n,i+1)];let x=d[0]-a[0],y=d[1]-a[1];const l=Math.hypot(x,y)||1;const t=i/n,k=p.length===3?(1-t)*.5+.04:Math.pow(Math.sin(PI*Math.min(1,.10+t*.86)),.55)*.5;L.push([P[i][0]-y/l*w*k,P[i][1]+x/l*w*k]);R.unshift([P[i][0]+y/l*w*k,P[i][1]-x/l*w*k])}
  c.fillStyle=LN;c.beginPath();[...L,...R].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()}
function mouth(c,k,x,y){c.save();c.translate(x,y);c.scale(1.28,1.28);c.strokeStyle='#7a2f34';c.lineWidth=5;const IN='#a8323c',TG='#ff8f8f';
  const open=(w,h,up)=>{c.beginPath();c.moveTo(-w,-h*.35);c.quadraticCurveTo(0,-h*.35+up,w,-h*.35);c.bezierCurveTo(w*.92,h*.75,-w*.92,h*.75,-w,-h*.35);c.closePath();c.fillStyle=IN;c.fill();c.save();c.clip();c.fillStyle=TG;c.beginPath();c.ellipse(0,h*.62,w*.62,h*.42,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(0,-h*.40+up*.5,w*.72,h*.20,0,0,7);c.fill();c.restore();c.lineWidth=4.5;c.stroke()};
  if(k==='smile'){c.beginPath();c.moveTo(-19,-3);c.quadraticCurveTo(0,12,19,-3);c.stroke()}
  else if(k==='open')open(27,38,5);else if(k==='grin'){c.beginPath();c.moveTo(-32,-8);c.quadraticCurveTo(0,2,32,-8);c.quadraticCurveTo(22,20,0,20);c.quadraticCurveTo(-22,20,-32,-8);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=4.5;c.stroke()}
  else if(k==='grit'){c.beginPath();c.moveTo(-23,8);c.quadraticCurveTo(0,-11,23,8);c.quadraticCurveTo(0,15,-23,8);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=4.5;c.stroke()}
  else if(k==='line'){c.beginPath();c.moveTo(-14,1);c.quadraticCurveTo(0,-3,14,1);c.stroke()}
  else if(k==='o'){c.beginPath();c.ellipse(0,4,11,15,0,0,7);c.fillStyle=IN;c.fill();c.lineWidth=4.5;c.stroke()}
  else if(k==='frown'){c.beginPath();c.moveTo(-17,7);c.quadraticCurveTo(0,-8,17,7);c.stroke()}
  else if(k==='wave'){c.beginPath();c.moveTo(-26,3);c.bezierCurveTo(-16,-9,-10,12,0,3);c.bezierCurveTo(10,-8,16,12,26,2);c.stroke()}
  else if(k==='smirk'){c.beginPath();c.moveTo(-17,4);c.quadraticCurveTo(6,9,21,-8);c.stroke()}
  else if(k==='cry'){c.beginPath();c.moveTo(-25,15);c.bezierCurveTo(-23,-19,23,-19,25,15);c.quadraticCurveTo(0,5,-25,15);c.closePath();c.fillStyle=IN;c.fill();c.lineWidth=4.5;c.stroke()}
  c.restore()}
