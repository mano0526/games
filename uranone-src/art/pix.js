// ドット絵の 人。大きく 描いて（8倍）、ますごとの 多数決で 縮める＝にじまない。目は さいごに 1ドットずつ 置く。
import{FOE}from'../web/foes.js';
export const CW=48,CH=72,Q=8,FX=24,FY=67;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function vote(big,w,h,out,alpha=.5){ // big: ImageData (w*Q,h*Q)
  const d=big.data,W=w*Q,o=out.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=new Map();let n=0;for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const k=((y*Q+j)*W+x*Q+i)*4;if(d[k+3]<128)continue;n++;const c=(d[k]>>3)<<10|(d[k+1]>>3)<<5|d[k+2]>>3;const e=m.get(c);if(e){e[0]++;e[1]+=d[k];e[2]+=d[k+1];e[3]+=d[k+2]}else m.set(c,[1,d[k],d[k+1],d[k+2]])}
    if(n<Q*Q*alpha)continue;let b=null;for(const e of m.values())if(!b||e[0]>b[0])b=e;const q=(y*w+x)*4;o[q]=b[1]/b[0];o[q+1]=b[2]/b[0];o[q+2]=b[3]/b[0];o[q+3]=255}}
function outline(im,w,h,k=.1){const s=new Uint8ClampedArray(im.data),o=im.data,A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[(y*w+x)*4+3]>0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(A(x,y))continue;let r=0,g=0,b=0,n=0;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(A(x+i,y+j)){const q=((y+j)*w+x+i)*4;r+=s[q];g+=s[q+1];b+=s[q+2];n++}if(n){const q=(y*w+x)*4;o[q]=r/n*k*.85+10;o[q+1]=g/n*k*.75+6;o[q+2]=b/n*k+22;o[q+3]=255}}}
/* 設定：H 髪3色（明・中・暗）、st 髪型、T 上着2色、P 下2色、B くつ、k 大きさ */
const SK=['#ffe2cf','#eeb49c','#c77f6c'];
export const FOLK={
 naru:{H:['#5f6ea8','#39406b','#262b4e'],st:'short',T:['#f4ecd9','#cdbfb4'],P:['#4a5278','#343a5c'],B:'#7a4a3a',e:'#2f9f96',tie:'#c8564f',hp:1},
 naru2:{H:['#5f6ea8','#39406b','#262b4e'],st:'short',T:['#fbfaff','#bdbcdc'],P:['#3b4272','#272c52'],B:'#5b4a6e',e:'#2f9f96',cape:'#3fb3a2',ht:1,long:1},
 hibiki:{H:['#ffab66','#e2703f','#a84430'],st:'tail',T:['#a23542','#74222f'],sl:['#f6ead0','#cfb79c'],P:['#4b5a86','#35406a'],B:'#f1ece0',e:'#d88410',inn:'#fff8ee'},
 hibiki2:{H:['#ffab66','#e2703f','#a84430'],st:'tail',T:['#cf4450','#8c2536'],P:['#fff6e6','#d8c2b0'],B:'#7a3524',e:'#d88410',inn:'#fff3dc',gold:1,long:.5},
 shizu:{H:['#ffffff','#d6deea','#97a5c8'],st:'bob',T:['#4b4780','#2f2c57'],P:['#2f2c57','#211f42'],sock:'#f2f0ff',B:'#1f1d3d',e:'#8a63d2',inn:'#f6f4ff',bow:'#e0b552',key:1,long:1},
 mom:{H:['#8d7a96','#5d4a68','#3f3049'],st:'bun',T:['#e58f7c','#b8655c'],skirt:['#7c6a86','#594a66'],ap:'#fff6e4',P:['#eeb49c','#eeb49c'],B:'#7a4a3a',e:'#4d8a80',k:1.1},
 uta:{H:['#7f8fc8','#454f86','#2c3260'],st:'long',T:['#ffffff','#c9d2ec'],skirt:['#e9eefc','#b2bfe2'],P:SK,B:'#8aa0d0',e:'#2f9f96',k:1.1},
 baker:{H:['#b98a5a','#8a5f3a','#5e3d26'],st:'hat',T:['#ffffff','#ccd2e0'],P:['#6d7690','#4d556e'],B:'#4a3a3a',e:'#5a4634',ap:'#f2c078',k:1.16,wide:1},
 granny:{H:['#ffffff','#d5d3dc','#a5a2b4'],st:'bun',T:['#8a6aa0','#654a7c'],skirt:['#54486a','#3e3452'],ap:'#f4e7cf',P:SK,B:'#6a4a42',e:'#6a5a50',k:.94,gl:1},
 sensei:{H:['#c98a6a','#8d5442','#613528'],st:'long',T:['#5fa39a','#3f7c78'],skirt:['#48506e','#343a54'],P:SK,B:'#5a3a3a',e:'#a0603a',k:1.12,gl:1},
 kid:{H:['#7c6248','#54402f','#3a2b20'],st:'short',T:['#ffd257','#dc9c34'],P:['#5aa9c8','#3d7e9c'],B:'#d8434f',e:'#5a4634',k:.82},
 girl:{H:['#e8b978','#b98246','#855828'],st:'twin',T:['#f59ab0','#cc6c86'],skirt:['#ffe0e6','#e0b0bc'],P:SK,B:'#d8434f',e:'#7a5a2a',k:.82},
 gramps:{H:['#f2f2f2','#c8c8d0','#9696a4'],st:'cap',T:['#5b7c9c','#40597a'],P:['#6e6656','#50493e'],B:'#3a3030',e:'#5a5048',k:1.04,beard:1,capc:['#c2473f','#8c2f34']},
 dad:{H:['#7a86a8','#4c5676','#343b58'],st:'man',stub:1,T:['#3f5f8c','#2c4568'],P:['#5a5648','#403c32'],B:'#2a2430',e:'#c98f56',k:1.18,wide:1,hp:1,inn:'#e8ecf4'},
 cop:{H:['#54506a','#383450','#25223a'],st:'cap',T:['#4b68a0','#344c7c'],P:['#2f3a5c','#222a44'],B:'#1d1d2c',e:'#3a4a5a',k:1.14,capc:['#344c7c','#243660'],gold:1}};
function person(c,D,dir,f,mv){ // dir 0 下 1 横（右向き）2 上。f 0〜7、mv 歩いているか
  const k=D.k||1,P=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()},E=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()},R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const a=f/8*Math.PI*2,sw=mv?Math.sin(a):0,cb=mv?Math.abs(Math.cos(a)):0,bob=mv?-(Math.abs(Math.sin(a))>.5?0:1)-0:(f>=4?.6:0),lean=mv&&dir===1?1:0;
  c.save();c.translate(FX,FY);c.scale(k>1?1+(k-1)*.7:k+(1-k)*.4,k);const[H1,H2,H3]=D.H,[T1,T2]=D.T,[P1,P2]=D.P,sl=D.sl||D.T,ww=D.wide?1.4:0;
  const leg=(x,y,ph,far)=>{ // 足
    const lift=mv?Math.max(0,Math.cos(ph))*3:0,s=mv?Math.sin(ph):0;
    if(dir===1){const kx=x+s*3.2+(lift?1.2:0),fx=x+s*6-(lift?1.4:0),fy=-lift;P([[x-2.4,-15],[x+2.6,-15],[kx+2.4,-7.5],[fx+2.2,fy-2],[fx-2.2,fy-2],[kx-2.6,-7.5]],far?P2:P1);if(D.sock)P([[kx-2.4,-8],[kx+2.4,-8],[fx+2.1,fy-3],[fx-2.1,fy-3]],D.sock);P([[fx-2.6,fy-4],[fx+2.4,fy-4],[fx+4.4,fy-1],[fx+4.4,fy],[fx-2.6,fy]],D.B)}
    else{const yy=-lift*.9;P([[x-2.8,-15],[x+2.8,-15],[x+2.4,yy-2],[x-2.4,yy-2]],far?P2:P1);if(D.sock)R(x-2.4,yy-8,4.8,5,D.sock);R(x-3,yy-4,6,4,D.B)}};
  leg(dir===1?-.5:-3.4,0,a+Math.PI,dir===1);leg(dir===1?.5:3.4,0,a,false);
  c.translate(lean,bob);
  const arm=(x,s,far)=>{const col=far?sl[1]:sl[0];if(dir===1){const hx=x+s*5.2,hy=-16.6+Math.abs(s)*-1.2;P([[x-2.2,-27],[x+2.2,-27],[hx+2,hy],[hx-2,hy]],col);E(hx,hy+1.2,2,2,SK[0])}else{const hy=-16.4-Math.max(0,s)*2.4;P([[x-2,-27],[x+2,-27],[x+2.1+(x>0?.7:-.7),hy],[x-2.1+(x>0?.7:-.7),hy]],col);E(x+(x>0?.8:-.8),hy+1.2,1.9,1.9,SK[0])}};
  if(D.long&&dir!==2){const L=D.long*7;const s=sw*1.4;P([[-6.5,-17],[6.5,-17],[7.5-s,-9.5-7+L],[2,-12],[-2,-12],[-7.5-s,-9.5-7+L]],T2)}
  if(dir===1)arm(.6,-sw,true);
  // 髪の うしろ
  const hy=-38.5,bk=()=>{if(D.st==='long'){P([[-9.5,hy],[9.5,hy],[dir===1?5:9.8,-24],[dir===1?1:7,-20],[dir===1?-6:0,-21],[-7,-20],[-10,-24]],H3)}if(D.st==='bob'){P([[-10,hy],[10,hy],[dir===1?6:10.4,-28.6],[-10.6,-28.6]],H3)}if(D.st==='tail'){const s=sw*1.6;if(dir===1)P([[-7,hy-5],[-13,hy-6],[-17.5,hy+1-s],[-15.5,hy+3],[-17,hy+9-s],[-12,hy+7],[-9,hy+3]],H2);else{const z=dir===2?1:-1;P([[z*8,hy-6],[z*13,hy-6],[z*16,hy+1+s],[z*14.4,hy+3],[z*15.4,hy+9+s],[z*11.4,hy+6],[z*9.6,hy+1]],H2)}}if(D.st==='twin'){for(const z of dir===1?[-1]:[-1,1])P([[z*8,hy-1],[z*13,hy+1],[z*13.4,hy+9+sw*z],[z*10,hy+7]],H2)}if(D.st==='short'){P([[-9.6,hy],[9.6,hy],[dir===1?5:9,-30],[-9.6,-30]],H3)}};if(dir!==2)bk();
  // からだ
  const w=dir===1?5:6.6+ww;P([[-w+.6,-29],[w-.6,-29],[w+.4,-20],[w,-14],[-w,-14],[-w-.4,-20]],T1);P([[w*.25,-29],[w-.6,-29],[w+.4,-20],[w,-14],[w*.35,-14]],T2);
  if(D.skirt){P([[-w,-18],[w,-18],[w+2.6,-7.5],[-w-2.6,-7.5]],D.skirt[0]);P([[w*.3,-18],[w,-18],[w+2.6,-7.5],[w*.5,-7.5]],D.skirt[1])}
  if(D.long){P([[-w,-16],[w,-16],[w+1.4,-12.5+D.long*(dir===2?5:0)],[-w-1.4,-12.5+D.long*(dir===2?5:0)]],T1);if(dir===2)P([[0,-16],[w,-16],[w+1.4,-7.5],[.6,-9]],T2)}
  if(D.ap&&dir!==2){const x0=dir===1?0:-4.2;P([[x0,-26],[4.4,-26],[5.6,-10],[dir===1?1:-5.4,-10]],D.ap)}
  if(D.inn&&dir!==2)P(dir===1?[[2.5,-29],[5,-29],[5,-18],[3.2,-18]]:[[-2.8,-29],[2.8,-29],[1.6,D.gold?-15:-19],[-1.6,D.gold?-15:-19]],D.inn);
  if(D.gold&&dir!==2){for(const y of[-25,-21.4,-17.8])R(dir===1?1.6:-3,y,dir===1?3.6:6,1.2,'#f0c65a')}
  if(D.tie&&dir===0)R(-1,-26,2,6,D.tie);if(D.bow&&dir!==2)R(dir===1?2:-2.5,-28,dir===1?3:5,2.2,D.bow);
  if(D.cape){P([[-w-.6,-29],[w+.6,-29],[w+2,-22],[0,-20.6],[-w-2,-22]],'#ffffff');P([[-w-1.6,-23.4],[0,-22],[w+1.6,-23.4],[w+2,-21.8],[0,-20.2],[-w-2,-21.8]],D.cape)}if(D.ht&&dir!==2)E(dir===1?3:0,-26,1.7,1.7,'#ff5a66');
  if(D.gold)for(const x of dir===1?[-1]:[-w,w])R(x-2,-29.4,4,2.2,'#f0c65a');
  if(dir===1)arm(-.6,sw,false);else{arm(-w-1.2,-sw,false);arm(w+1.2,sw,true)}
  if(D.hp){P([[-7,-31],[7,-31],[5.4,-27.8],[-5.4,-27.8]],'#4a3f55');for(const x of dir===1?[1]:[-6.4,6.4])E(x,-29.6,2.1,2.8,'#ee6a5b')}
  // 頭
  const hx=dir===1?.9:0;P([[-2.2,-31],[2.2,-31],[2.2,-27.6],[-2.2,-27.6]],SK[1]);
  if(dir===2){bk();E(0,hy-1.4,10.4,10.8,H2);E(-2.4,hy-4.4,6.6,6,H1);P([[-10.2,hy],[10.2,hy],[8.6,hy+7.6],[4,hy+6],[0,hy+8],[-4,hy+6],[-8.6,hy+7.6]],H2);P([[1.5,hy+2],[10.2,hy-3],[8.6,hy+7.6],[4,hy+6]],H3);if(D.st==='long')P([[-9.4,hy],[9.4,hy],[9.8,-23],[5,-20.6],[0,-22],[-5,-20.6],[-9.8,-23]],H2)}
  else{P([[hx-8.6,hy-4],[hx+8.6,hy-4],[hx+8.8,hy+3],[hx+6.4,hy+7],[hx+1,hy+9],[hx-1.5,hy+9],[hx-6.6,hy+7],[hx-8.8,hy+3]],SK[0]);
    if(dir===0)P([[-8.8,hy-4],[8.8,hy-4],[8.8,hy-1.4],[-8.8,hy-1.4]],SK[1]);else P([[hx-6,hy-4],[hx+8.6,hy-4],[hx+8.6,hy-1.6],[hx-2,hy-1.4]],SK[1]);
    // 髪の 前
    E(hx*.4,hy-4.4,10.5,8.6,H2);P([[-7,hy-11.6],[2,hy-13],[6,hy-11],[4,hy-7.4],[-5,hy-7]],H1);
    const fr=D.st;
    if(dir===0){if(fr==='bob')P([[-10,hy-4],[10,hy-4],[9.6,hy-.6],[-9.6,hy-.6]],H2);else P([[-10.4,hy-5],[10.4,hy-5],[9.4,hy+1],[7,hy-2.4],[4.6,hy+.8],[2,hy-2.6],[-1.6,hy+1.2],[-4,hy-2.4],[-7,hy+1],[-9.6,hy-1]],H2);
      const sd=fr==='bob'||fr==='long'?8.6:fr==='bun'||fr==='cap'||fr==='hat'?2:fr==='man'?-1:5;P([[-10.6,hy-5],[-7.6,hy-3],[-8,hy+sd],[-10.2,hy+sd-1]],H2);P([[10.6,hy-5],[7.6,hy-3],[8,hy+sd],[10.2,hy+sd-1]],H3)}
    else{P([[-10,hy-5],[10.6,hy-5],[10.4,hy-.4],[8,hy-2.4],[5.6,hy+.8],[3.4,hy-2.4],[.6,hy+.6],[-1,hy+3.6],[-3.4,hy+(fr==='man'?3:7)],[-9.4,hy+(fr==='man'?3.4:fr==='bob'||fr==='long'?9:6.4)],[-10.6,hy]],H2);P([[-10.6,hy-2],[-6,hy+1],[-5,hy+(fr==='man'?2.4:6)],[-9.4,hy+(fr==='man'?3:6.4)]],H3)}
  }
  if(D.st==='bun'){E(dir===1?-7:0,hy-(dir===1?9:13.4),4.4,3.8,H2);E(dir===1?-8:-1,hy-(dir===1?10:14.4),2,1.6,H1)}
  if(D.st==='short'&&!D.wide){P([[-1,hy-12.4],[1.6,hy-16.6],[4.6,hy-16],[2.6,hy-12]],H2)}
  if(D.st==='tail'){if(dir!==2)E(dir===1?-7:-8.6,hy-7,2.6,2.8,'#4fb0a5');else E(8.6,hy-7,2.6,2.8,'#4fb0a5');P([[4,hy-12],[9,hy-15],[8,hy-11]],H2)}
  if(D.st==='hat'){P([[-9.4,hy-6],[9.4,hy-6],[9.6,hy-9],[-9.6,hy-9]],'#d5dbe8');E(-3,hy-13,6.4,5.4,'#fff');E(4,hy-13,6.4,5.4,'#e6eaf4');E(0,hy-16,6,4,'#fff')}
  if(D.st==='cap'){E(0,hy-7.6,10.6,6.6,D.capc[0]);P([[1,hy-14],[8,hy-12],[10.6,hy-6],[2,hy-6]],D.capc[1]);if(dir===0)P([[-9,hy-6],[9,hy-6],[7,hy-2.8],[-7,hy-2.8]],D.capc[1]);if(dir===1)P([[2,hy-6.4],[14,hy-4.4],[13,hy-2.8],[2,hy-3.4]],D.capc[1])}
  if(D.key){const x=dir===2?7.4:-7.4;R(x-1,hy-12.6,2,5,'#e0b552');R(x-3,hy-14.6,6,2.4,'#e0b552')}
  if(D.stub&&dir!==2)P(dir===0?[[-7.6,hy+4.4],[-4,hy+6.6],[4,hy+6.6],[7.6,hy+4.4],[4,hy+9],[-4,hy+9]]:[[-1,hy+5.6],[9,hy+5],[6.4,hy+9],[1,hy+9]],'#d8a894');
  if(D.beard&&dir!==2)P(dir===0?[[-7,hy+4],[7,hy+4],[4,hy+9.6],[0,hy+11],[-4,hy+9.6]]:[[2,hy+4],[9.4,hy+4],[7,hy+10],[2,hy+9]],H1);
  c.restore();return{k,bob:bob+0,hx,hy,lean}}
function eyes(px,D,dir,g,f,mv,o={}){if(dir===2)return;const k=D.k||1,sx=k>1?1+(k-1)*.7:k+(1-k)*.4,X=v=>Math.round(FX+(v+g.lean)*sx),Y=v=>Math.round(FY+(v+g.bob)*k),dk='#2a2138',ey=D.e;
  const one=(x,y,w)=>{if(o.cl){for(let i=0;i<w;i++)px(x+i,y+2,dk);return}for(let i=0;i<w;i++){px(x+i,y,dk);px(x+i,y+1,i===0?dk:'#ffffff')}for(let i=0;i<w;i++){px(x+i,y+1,dk);px(x+i,y+2,ey);px(x+i,y+3,ey)}px(x,y+1,'#ffffff')};
  const y=Y(g.hy+.2);if(dir===0){one(X(-5.6),y,3);one(X(3.2),y,3);px(X(-7),y+5,'#ffb0a4');px(X(-6),y+5,'#ffb0a4');px(X(6),y+5,'#ffb0a4');px(X(5.2),y+5,'#ffb0a4');if(!D.beard)px(FX,y+6,'#b5605a')}else{one(X(4.6),y,3);px(X(4),y+5,'#ffb0a4');px(X(3),y+5,'#ffb0a4');if(!D.beard)px(X(7.4),y+6,'#b5605a')}
  if(D.gl){const L='#3a3040';if(dir===0){for(const x of[X(-6.4),X(2.4)]){for(let i=0;i<5;i++){px(x+i,y+4,L)}}for(let i=X(-2);i<=X(2);i++)px(i,y+1,L)}else{for(let i=0;i<5;i++)px(X(3.6)+i,y+4,L);for(let i=X(-3);i<X(4);i++)px(i,y+1,L)}}}
export function sheet(D){ // 横 9こま（0〜7 歩き、8 立ち、9 まばたき）× 3向き
  const N=10,cv=document.createElement('canvas');cv.width=CW*N;cv.height=CH*3;const g=cv.getContext('2d'),b=document.createElement('canvas');b.width=CW*Q;b.height=CH*Q;const c=b.getContext('2d',{willReadFrequently:true});
  for(let d=0;d<3;d++)for(let f=0;f<N;f++){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,b.width,b.height);c.scale(Q,Q);const mv=f<8,m=person(c,D,d,mv?f:0,mv);const o=new ImageData(CW,CH);vote(c.getImageData(0,0,b.width,b.height),CW,CH,o);
    const px=(x,y,h)=>{const q=(y*CW+x)*4,v=hex(h);o.data[q]=v[0];o.data[q+1]=v[1];o.data[q+2]=v[2];o.data[q+3]=255};eyes(px,D,d,m,f,mv,{cl:f===9});outline(o,CW,CH);g.putImageData(o,f*CW,d*CH)}
  return cv}
export function foe(k,sc,w,h,N=6,s={}){ // 敵・物：いつもの 大きい絵から
  const cv=document.createElement('canvas');cv.width=w*N;cv.height=h;const g=cv.getContext('2d'),b=document.createElement('canvas');b.width=w*Q;b.height=h*Q;const c=b.getContext('2d',{willReadFrequently:true});
  for(let f=0;f<N;f++){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,b.width,b.height);c.translate(w*Q/2,(h-4)*Q);c.scale(Q*sc,Q*sc);FOE[k](c,f/N*(Math.PI*2/3.3),{hurt:0,mood:0,atk:0,...s});const o=new ImageData(w,h);vote(c.getImageData(0,0,b.width,b.height),w,h,o,.55);g.putImageData(o,f*w,0)}
  return cv}
