// 戦いの 舞台：場所ごとの 床と 遠景（640×260 の ドット絵を 2倍で しく）
import{G,VW}from'./core.js';import{R}from'./world.js';
const P={ // 床2色・遠景・灯り・種類
 key:{f:['#2c2460','#171039'],b:'#1d1547',b2:'#120c30',l:'#8f7bff',e:'#ffd87a'},
 bridge:{f:['#27306e','#11163f'],b:'#1a2257',b2:'#0e1336',l:'#7fb0ff',e:'#ffc46a'},
 market:{f:['#46285c','#241237'],b:'#3a1f4e',b2:'#1f0f30',l:'#ff9fd0',e:'#ffd87a'},
 valley:{f:['#4a2c44','#23122a'],b:'#3f2340',b2:'#1f1024',l:'#ffb070',e:'#ffb84a'},
 tuner:{f:['#1d3a86','#0c1a4c'],b:'#17306f',b2:'#0a1640',l:'#8fc0ff',e:'#fff0c0'},
 throne:{f:['#6a1834','#2a0a1c'],b:'#4a1028',b2:'#260816',l:'#ff7a6a',e:'#ffb45a'},
 secret:{f:['#17505a','#08242e'],b:'#103c46',b2:'#071f28',l:'#6fe6d2',e:'#a8fff0'}};
const K={d1:'key',d2:'key',d3:'bridge',market:'market',valley:'valley',tuner:'tuner',ante:'throne',throne:'throne',secret:'secret'};
export const kindOf=()=>K[R.id]||'key';
const HZ=184,VY=128,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};let C={};
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
function build(k){const p=P[k],c=cv(640,260),g=c.getContext('2d');const R_=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},poly=(a,q)=>{g.fillStyle=q;g.beginPath();a.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.fill()};
  // 遠景
  if(k==='key'||k==='secret'){for(let s=0;s<2;s++)for(let i=0;i<22;i++){const x=s?i*30+hash(i)*8:i*30+14,h=(s?34:62)+hash(i+s*50)*(s?26:44)*(Math.abs(x-320)/320+.25);if(k==='key'){R_(x,HZ+4-h,s?26:22,h,s?p.b:p.b2);R_(x,HZ+4-h,s?26:22,2,p.l+'55');if(i%7!==2&&i%7!==6&&s)R_(x+20,HZ+4-h,13,h*.58,p.b2)}else{R_(x,HZ+4-h*1.5,27,h*1.5,s?p.b:p.b2);for(let y=0;y<h*1.5-6;y+=13){R_(x+2,HZ+4-h*1.5+y+10,23,1,p.l+'44');for(let j=0;j<4;j++){const z=3+hash(i*9+y+j)*7;R_(x+3+j*6,HZ+4-h*1.5+y+10-z,4,z,j%3?p.b2:p.f[0])}}}}}
  if(k==='bridge'){for(let i=0;i<5;i++){const x=40+i*136;poly([[x,HZ+6],[x+6,70],[x+24,70],[x+30,HZ+6]],p.b2);R_(x+1,64,28,7,p.b);R_(x+8,72,3,HZ-70,p.l+'33');R_(x+9,52,12,12,p.e+'cc');R_(x+12,46,6,8,'#fff3c0')}for(let j=0;j<5;j++)for(let x=0;x<640;x+=2)R_(x,118+j*8+Math.sin(x*.012+j*.2)*16,2,1,p.l+'50')}
  if(k==='market'){for(let i=0;i<6;i++){const x=-20+i*118,h=62+hash(i)*22;R_(x+8,HZ+4-h*.6,84,h*.6,p.b2);poly([[x,HZ+4-h*.55],[x+20,HZ+4-h],[x+80,HZ+4-h],[x+100,HZ+4-h*.55]],p.b);for(let j=0;j<5;j++)if(j%2)poly([[x+j*20,HZ+4-h*.55],[x+20+j*12,HZ+4-h],[x+32+j*12,HZ+4-h],[x+20+j*20,HZ+4-h*.55]],['#7a3a5e','#3a5f78','#7a5a2e'][i%3]);R_(x+16,HZ+4-h*.42,68,h*.24,'#ffcf7a22')}for(let r=0;r<2;r++)for(let i=0;i<33;i++){const x=i*20+r*9,y=(r?70:42)+Math.sin(i*.62+r)*12;R_(x,y-6,20,1,'#00000066');R_(x+6,y-5,6,8,['#ff8a8a','#ffd87a','#8fe6d2','#c0a0ff'][(i+r)%4]);R_(x+7,y-3,2,4,'#ffffffaa')}}
  if(k==='valley'){for(let i=0;i<12;i++){const x=i*58-10,h=40+hash(i+3)*50;poly([[x-20,HZ+5],[x+20,HZ+5-h],[x+60,HZ+5]],i%2?p.b2:p.b)}}
  if(k==='tuner'){for(let i=0;i<40;i++){const a=hash(i)*640,b=hash(i+99)*640;g.strokeStyle=p.l+(i%4?'22':'55');g.lineWidth=1;g.beginPath();g.moveTo(a,0);g.lineTo(b,HZ+4);g.stroke()}for(let i=0;i<9;i++){R_(i*76+14,0,22,46+hash(i)*30,p.b);for(let j=0;j<4;j++)R_(i*76+17+j*5,8,2,30+hash(i+j)*26,'#c08a4a')}R_(0,HZ-6,640,10,p.b2);R_(0,HZ-7,640,1,'#c08a4a')}
  if(k==='throne'){for(let i=0;i<34;i++){const x=i*19,h=96+Math.cos((i-16.5)/16.5*2.6)*-34;R_(x,HZ+4-h,18,h,i%2?'#5a2038':'#6c2a40');R_(x,HZ+4-h,1,h,'#00000055');if(i%7!==2&&i%7!==6)R_(x+12,HZ+4-h,11,h*.6,'#1a0712')}for(const x of[58,564]){R_(x,30,24,HZ-26,p.b2);R_(x-4,26,32,6,'#a8642e');R_(x-4,HZ-4,32,8,'#a8642e');R_(x+3,34,2,HZ-40,'#ff9a7a44')}}
  // 床：遠近の ます目
  for(let y=HZ;y<260;y++){const z=(260-VY)/(y-VY),d=Math.floor((k==='bridge'?5.2:3.4)*z*1.6),sh=(y-HZ)/(260-HZ);for(let x=0;x<640;x+=2){const u=(x-320)*z/ (k==='key'||k==='throne'?46:58),cx=Math.floor(u);let q;if(k==='key'){q=((cx%7+7)%7);const bl=(q===1||q===2||q===4||q===5||q===6)&&u-cx<.32&&d%5<3;q=bl?p.f[1]:p.f[0];if(u-cx<.035*z)q=p.f[1]}else if(k==='bridge'){q=d%2?p.f[0]:p.f[1];if(Math.abs(u-cx)<.05*z)q='#c08a4a'}else if(k==='throne'){q=Math.abs(u)<4.4?((cx+d)%6===0?'#8a2440':'#74203a'):(cx+d)%2?'#2e1030':'#200a24';if(Math.abs(Math.abs(u)-4.4)<.09*z)q='#c08a4a'}else q=((cx+d)%2+2)%2?p.f[0]:p.f[1];g.globalAlpha=Math.min(1,.55+sh*1.2);g.fillStyle=q;g.fillRect(x,y,2,1)}}g.globalAlpha=1;
  R_(0,HZ-1,640,1,p.l+'66');const G_=g.createLinearGradient(0,HZ-60,0,HZ+26);G_.addColorStop(0,p.l+'00');G_.addColorStop(.7,p.l+'30');G_.addColorStop(1,p.l+'00');g.fillStyle=G_;g.fillRect(0,HZ-60,640,86);
  const v=g.createLinearGradient(0,206,0,260);v.addColorStop(0,'rgba(6,3,20,0)');v.addColorStop(1,'rgba(6,3,20,.62)');g.fillStyle=v;g.fillRect(0,206,640,54);return c}
export function stage(c,beat,boss){const k=kindOf(),p=P[k],q=C[k]||(C[k]=build(k));c.save();const a=c.globalAlpha;c.imageSmoothingEnabled=false;c.drawImage(q,0,-4,VW,520);
  // うごく 物
  if(k==='valley')for(const[x,s,o]of[[150,1.15,0],[640,.8,1],[1110,1.1,2]]){const y=374;c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#2a1530';c.beginPath();c.moveTo(-64,0);c.lineTo(-30,-190);c.lineTo(30,-190);c.lineTo(64,0);c.fill();c.fillStyle='#5a3450';c.beginPath();c.moveTo(-42,-22);c.lineTo(-18,-172);c.lineTo(18,-172);c.lineTo(42,-22);c.fill();c.rotate(Math.sin(beat*Math.PI/1+o)*.3);c.fillStyle='#e0a050';c.fillRect(-2,-176,4,160);c.fillStyle='#ffc46a';c.fillRect(-11,-150,22,24);c.restore()}
  const fl=(x,y,s)=>{const w=Math.sin(G.t*9+x)*.15+1;const g=c.createRadialGradient(x,y,2,x,y,90*s);g.addColorStop(0,p.e+'66');g.addColorStop(1,p.e+'00');c.fillStyle=g;c.globalAlpha=a*w*.8;c.fillRect(x-90*s,y-90*s,180*s,180*s);c.globalAlpha=a;c.fillStyle=p.e;c.beginPath();c.moveTo(x-6*s,y+5);c.quadraticCurveTo(x-6*s,y-6,x+Math.sin(G.t*7+x)*2,y-20*s*w);c.quadraticCurveTo(x+7*s,y-6,x+6*s,y+5);c.fill();c.fillStyle='#fff8dc';c.beginPath();c.ellipse(x,y+1,2.6*s,5*s,0,0,7);c.fill()};
  if(k==='throne'||k==='tuner')for(const x of[250,430,850,1030]){c.fillStyle='#8a5228';c.fillRect(x-3,300,6,82);c.fillRect(x-13,380,26,5);c.fillStyle='#f2e6cc';c.fillRect(x-5,276,10,26);fl(x,268,1)}
  // 拍で 光る 床の線
  c.globalAlpha=a*(.10+(G.beatK||0)*.34);c.strokeStyle=p.l;c.lineWidth=2;for(let i=0;i<4;i++){const y=(HZ+3+i*i*7+i*6)*2-4;c.beginPath();c.moveTo(0,y);c.lineTo(VW,y);c.stroke()}
  // ただよう 光
  for(let i=0;i<16;i++){const t=(G.t*(.03+hash(i)*.05)+hash(i+7))%1,x=(hash(i+30)*VW+Math.sin(G.t*.5+i)*30),y=500-t*460;c.globalAlpha=a*Math.sin(t*Math.PI)*.6;c.fillStyle=i%3?p.l:p.e;c.fillRect(x,y,i%4?3:5,i%4?3:5)}c.restore()}
