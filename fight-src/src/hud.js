/* 画面の部品：書体・墨の帯・ななめの板・矢印・顔の絵 */
import fD from'../assets/f_dela.woff2';import fZ from'../assets/f_zen.woff2';import fB from'../assets/f_brush.woff2';import fN from'../assets/f_num.woff2';import a0 from'../assets/face_0.webp';import a1 from'../assets/face_1.webp';import a2 from'../assets/face_2.webp';import a3 from'../assets/face_3.webp';import a4 from'../assets/face_4.webp';import a5 from'../assets/face_5.webp';import a6 from'../assets/face_6.webp';
const FB='"Hiragino Kaku Gothic ProN","Yu Gothic UI","Noto Sans JP",sans-serif';
export const fonts=()=>Promise.all([['Dela',fD],['Zen',fZ],['Fude',fB],['Num',fN]].map(async([n,b])=>{try{const f=new FontFace(n,b);await f.load();document.fonts.add(f)}catch(e){}}));
export const FT=(s,k)=>k==='n'?`${s}px Num,Dela,${FB}`:k==='b'?`${s}px Fude,"Yu Mincho",serif`:k==='d'?`${s}px Dela,${FB}`:`700 ${s}px Zen,${FB}`;
/* 顔：もとの2人は 撮っておいた絵、入れかえたモデルは その場で撮った絵 */
import stB from'../assets/st.webp';export const stUrl=URL.createObjectURL(new Blob([stB],{type:'image/webp'}));
const img=b=>{const i=new Image();i.src=URL.createObjectURL(new Blob([b],{type:'image/webp'}));return i};const base=[a0,a1,a2,a3,a4,a5,a6].map(img),own=[];
export const face=c=>own[c]||base[c],faceSrc=c=>own[c]?own[c].u:base[c].src;export const setFace=(c,cv)=>{own[c]=cv;if(cv)cv.u=cv.toDataURL('image/png')};
/* 筆の ひとはけ（1回だけ描いて 使い回す） */
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
const stroke=col=>{const c=document.createElement('canvas');c.width=1400;c.height=300;const x=c.getContext('2d');x.lineCap='round';let l=60,r=1330;for(let y=16;y<284;y+=1.5){const e=Math.abs(y-150)/134;l+=(rnd()-.5)*22;r+=(rnd()-.5)*30;l=Math.max(20+e*e*70,Math.min(150+e*60,l));r=Math.min(1385-e*e*110,Math.max(1130-e*90,r));x.strokeStyle=col;x.globalAlpha=.80+rnd()*.2;x.lineWidth=2.6;x.beginPath();x.moveTo(l,y+4);x.quadraticCurveTo(700,y-7,r,y+3);x.stroke()}
  x.globalCompositeOperation='destination-out';for(let i=0;i<150;i++){const y=14+rnd()*272,s=880+rnd()*430,L=70+rnd()*380;x.globalAlpha=.25+rnd()*.75;x.lineWidth=.8+rnd()*3.2;x.beginPath();x.moveTo(s,y);x.lineTo(s+L,y-2);x.stroke()}return c};
let inkC={};export const ink=(h,x,y,w,hh,col='#0c080b')=>h.drawImage(inkC[col]||(inkC[col]=stroke(col)),x,y,w,hh);
/* ななめの板。k＝上のへりの ずれ */
export const para=(h,x,y,w,hh,k)=>{h.beginPath();h.moveTo(x+k,y);h.lineTo(x+w+k,y);h.lineTo(x+w,y+hh);h.lineTo(x,y+hh);h.closePath()};
export const grad=(h,y,hh,c)=>{if(!Array.isArray(c))return c;const g=h.createLinearGradient(0,y,0,y+hh);c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q));return g};
/* 矢印は 端末で 絵文字に ならないように 自分で描く */
export const AW={'→':0,'↘':1,'↓':2,'↙':3,'←':4,'↖':5,'↑':6,'↗':7},AR=/[←→↑↓↖↗↘↙]/;
export const arrow=(h,ch,x,y,s)=>{h.save();h.translate(x,y);h.rotate(AW[ch]*Math.PI/4);const a=s*.42;h.beginPath();h.moveTo(a,0);h.lineTo(a*.05,-a*.82);h.lineTo(a*.05,-a*.30);h.lineTo(-a*.92,-a*.30);h.lineTo(-a*.92,a*.30);h.lineTo(a*.05,a*.30);h.lineTo(a*.05,a*.82);h.closePath();h.restore()};
export const cmdH=s=>s.replace(/＋/g,' + ').replace(/必殺|[弱中強]?[PK]|(?<!空)[弱中強]/g,'<u>$&</u>').replace(/[←→↑↓↖↗↘↙]/g,c=>`<i class="aw" style="transform:rotate(${AW[c]*45}deg)"></i>`);
