// ミニゲームの 絵（Blender で 描いた 遊び場と 小物）。作り方は party-src/blender/arena.py・props.py
// 読めない時は 何も しないで false を 返す（前からの 絵が 出る）
var MG_V=1;
var MG_I={};var MG_T=null;
function mgImg(n){let i=MG_I[n];if(!i){i=MG_I[n]=new Image();i.decoding='async';i.src='party/m/'+n+'.webp?v='+MG_V;i.onload=()=>{i.ok=1};i.onerror=()=>{i.bad=1}}return i.ok?i:null}
fetch('party/m/props.json?v='+MG_V).then(r=>r.json()).then(j=>{MG_T=j;mgImg('props')}).catch(()=>{});
// ---- やわらかい 影・光（1回だけ 作る）
var MG_S={};
function mgBlob(k,f){if(MG_S[k])return MG_S[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);f(g);x.fillStyle=g;x.fillRect(0,0,128,128);return MG_S[k]=c}
function shade(c,x,y,rx,a=.4,ry){const b=mgBlob('sh',g=>{g.addColorStop(0,'rgba(24,18,40,1)');g.addColorStop(.55,'rgba(24,18,40,.72)');g.addColorStop(1,'rgba(24,18,40,0)')});ry=ry||rx*.62;const o=c.globalAlpha;c.globalAlpha=o*a;c.drawImage(b,x-rx*1.25+rx*.12,y-ry*1.25-ry*.06,rx*2.5,ry*2.5);c.globalAlpha=o}
function glow(c,x,y,r,col,a=1,ry){const b=mgBlob('g'+col,g=>{g.addColorStop(0,'rgba('+col+',1)');g.addColorStop(.35,'rgba('+col+',.55)');g.addColorStop(1,'rgba('+col+',0)')});const o=c.globalAlpha,q=c.globalCompositeOperation;c.globalCompositeOperation='lighter';c.globalAlpha=o*Math.min(1,Math.max(0,a));ry=ry||r;c.drawImage(b,x-r,y-ry,r*2,ry*2);c.globalAlpha=o;c.globalCompositeOperation=q}
// 落ちてくる 所の しるし：k 0→1 で こく。外の輪が 中の輪へ ちぢむ（重なった時に 当たる）
function mark(c,x,y,r,k,col='255,70,56'){k=clamp(k,0,1);const ry=r*.62;c.save();c.fillStyle='rgba('+col+','+(.12+.26*k)+')';ell(c,x,y,r,ry);c.fill();c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.92)';ell(c,x,y,r,ry);c.stroke();c.lineWidth=2.5;c.strokeStyle='rgba('+col+',1)';ell(c,x,y,r-3,ry-3);c.stroke();const q=1+(1-k)*.9;c.globalAlpha=.25+.75*k;c.lineWidth=3;c.strokeStyle='rgba('+col+',1)';ell(c,x,y,r*q,ry*q);c.stroke();c.restore()}
// 小物：f＝何枚め、r＝半径（点）、o={rot,a,sx,sy}
function PR3(c,n,f,x,y,r,o){const I=MG_T&&mgImg('props'),t=I&&MG_T[n];if(!t)return false;const k=r/20,w=t.u*k,p=t.f[((f|0)%t.f.length+t.f.length)%t.f.length],cy=t.cy*k;
 if(o){c.save();if(o.a!=null)c.globalAlpha*=o.a;c.translate(x,y);if(o.rot)c.rotate(o.rot);if(o.sx||o.sy)c.scale(o.sx||1,o.sy||1);c.drawImage(I,p[0],p[1],t.w,t.w,-w/2,-w/2-cy,w,w);c.restore()}else c.drawImage(I,p[0],p[1],t.w,t.w,x-w/2,y-w/2-cy,w,w);return true}
// ---- 遊び場。絵の (160,150,960,500) を ar に 合わせる
function floor3(c,ar,th){const I=mgImg('a_'+th);if(!I)return false;const kx=ar.w/960,ky=ar.h/500,X=x=>ar.x+(x-160)*kx,Y=y=>ar.y+(y-150)*ky;c.drawImage(I,X(-200),Y(-260),1680*kx,1100*ky);const T=NOW;
 if(th==='volcano'){for(let i=0;i<7;i++){const a=.10+.10*Math.sin(T*1.3+i*2.1);glow(c,[60,250,620,1010,1230,1120,180][i],[230,70,60,70,330,690,690][i],190,'255,120,30',a)}
  for(let i=0;i<34;i++){const s=(i*97%61)/61,l=(T*(.10+s*.10)+i*.37)%1,x=(i*211%1280)+Math.sin(T*1.1+i)*26,y=740-l*760;glow(c,x,y,3.5+s*4,'255,150,50',(1-l)*1.2)}}
 else if(th==='ice'){for(let i=0;i<70;i++){const s=(i*37%53)/53,x=((i*173+T*(14+s*22)+Math.sin(T*.7+i)*18)%1340)-30,y=((i*97+T*(34+s*46))%780)-30;c.globalAlpha=.5+.5*s;c.fillStyle='#fff';circ(c,x,y,1.4+s*2.6);c.fill()}c.globalAlpha=1;for(let i=0;i<9;i++){const q=Math.max(0,Math.sin(T*1.8+i*2.3));glow(c,ar.x+(i*223+90)%ar.w,ar.y+(i*131+50)%ar.h,16*q+1,'255,255,255',q*.8)}}
 else if(th==='beach'){for(let i=0;i<26;i++){const x=(i*199)%1280,y=(i*137)%720;if(x>X(-20)&&x<X(1290)&&y>Y(-60)&&y<Y(460)||x>X(60)&&x<X(1220)&&y<Y(740))continue;const q=Math.max(0,Math.sin(T*2+i*1.9));glow(c,x,y,9,'255,255,255',q*.9,4)}}
 else if(th==='park'||th==='castle'||th==='farm'){const col=th==='park'?'#ffc6dc':'#fff6c8';for(let i=0;i<14;i++){const l=(T*.05+i*.173)%1,x=((i*233+l*420)%1360)-40,y=((i*149+l*300)%760)-20;c.save();c.translate(x,y);c.rotate(T*1.6+i);c.globalAlpha=Math.sin(l*Math.PI)*.85;c.fillStyle=col;ell(c,0,0,5,2.6+1.4*Math.sin(T*3+i));c.fill();c.restore()}}
 else if(th==='ruins'||th==='quarry'){for(let i=0;i<5;i++){const l=(T*.035+i*.2)%1,x=-300+l*1880,y=60+i*150;const o=c.globalAlpha;c.globalAlpha=o*.10*Math.sin(l*Math.PI);c.drawImage(mgBlob('du',g=>{g.addColorStop(0,'rgba(255,236,200,1)');g.addColorStop(1,'rgba(255,236,200,0)')}),x,y,520,150);c.globalAlpha=o}}
 return true}
// 遊び場の 絵が ぜんぶ 来たか（一覧の 小さい絵を 作る前に 待つ。10秒で あきらめる）
var MG_W=0;function mgReady(){MG_W=MG_W||NOW;const L=['props','a_beach','a_park','a_quarry','a_volcano','a_ice','a_farm','a_ruins','a_castle'].map(n=>{mgImg(n);return MG_I[n]});return L.every(i=>i.ok||i.bad)||NOW-MG_W>10}
// 横から見る 遊び場。gy＝地面の線が 画面の どこか（絵の中では 540）
function front3(c,n,gy=540){const I=mgImg('f_'+n);if(!I)return false;c.drawImage(I,-120,-150+gy-540,1520,1020);if(n==='meadow'){const T=NOW;for(let i=0;i<10;i++){const l=(T*.05+i*.173)%1,x=((i*233+l*420)%1360)-40,y=((i*149+l*300)%560)-20;c.save();c.translate(x,y);c.rotate(T*1.6+i);c.globalAlpha=Math.sin(l*Math.PI)*.85;c.fillStyle='#ffc6dc';ell(c,0,0,5,2.6+1.4*Math.sin(T*3+i));c.fill();c.restore()}}else if(n==='stage'){for(let i=0;i<13;i++){const q=.5+.5*Math.sin(NOW*3+i*1.7);glow(c,-100+i*120,gy+42,26,'255,200,110',.25+.4*q)}}return true}
