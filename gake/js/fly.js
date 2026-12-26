// 沖とばしの とんでいく 場面：入り江の 絵の 奥へ 向かって、遠近で 小さくなりながら とぶ（計算は 時刻だけ。1コマ＝1/60秒）
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ss=t=>t*t*(3-2*t);
// 絵の中の 位置（0〜1）：水平線・目の高さ・手前の きょり・見通しの 線
const HZ=.582,VX=.606,D0=60,EY=14,pr=D=>D0/(D0+D);
export const MARK=[50,100,200,350,600,900];
export class Fly{
 constructor(o){Object.assign(this,o);/* n きょり／best 前の 最高／img 入り江／body 体の絵／side どちらの 崖から */this.t=0;this.T=Math.round(58+Math.min(70,Math.sqrt(o.n)*2.6));this.A=Math.min(o.n*.16+7,9.2/pr(o.n/2));/* 高すぎると 画面の 上へ 出てしまう */this.spl=0;this.z=1;this.cx=.5;this.cy=.5;this.end=this.T+88;}
 // q 0〜1 → 絵の中の 位置・大きさ
 at(q,h=1){const D=this.n*q,p=pr(D),H=4*this.A*q*(1-q)*h+(1-q)*6*h,sx=this.side>0?.86:.14;return{D,p,x:lerp(VX,sx,p),g:HZ+(1-HZ)*p,y:HZ+(1-HZ)*p-H/EY*(1-HZ)*p};}
 q(){return clamp(this.t/this.T,0,1);}
 get now(){return this.n*this.q();}
 // 1コマ。音の 名前を 返す
 step(){this.t++;const q=this.q();if(this.t===this.T)return'plunge';const a=this.n*clamp((this.t-1)/this.T,0,1),b=this.now;if(q<1)for(const m of MARK)if(a<m&&b>=m)return'mark';return this.t===this.T+26?(this.rec?'rec':'stop'):'';}
 draw(H,hw,hh,u,txt,fonts){const{MIN,GO}=fonts,I=this.img,q=this.q(),s=this.at(q),k=ss(clamp(this.t/this.T,0,1)),L=this.at(1),tall=hw<hh;
  // カメラ：体を 追いながら 寄る。落ちたら 落ちた所へ
  const z=lerp(1.06,2.5,k),S=Math.max(hw/I.width,hh/I.height)*z,W=I.width*S,Hh=I.height*S,tx=lerp(s.x,L.x,k*.5),ty=lerp(lerp(s.y,s.g,.36),L.g-.02,k*.6);this.cx=this.t<2?tx:lerp(this.cx,tx,.12);this.cy=this.t<2?ty:lerp(this.cy,ty,.12);const ox=clamp(hw*.5-this.cx*W,hw-W,0),oy=clamp(hh*.52-this.cy*Hh,hh-Hh,0),X=x=>ox+x*W,Y=y=>oy+y*Hh;
  H.drawImage(I,ox,oy,W,Hh);{const g=H.createLinearGradient(0,0,0,hh);g.addColorStop(0,'rgba(8,12,18,.34)');g.addColorStop(.3,'rgba(8,12,18,0)');g.addColorStop(.7,'rgba(8,12,18,0)');g.addColorStop(1,'rgba(8,12,18,.55)');H.fillStyle=g;H.fillRect(0,0,hw,hh);}
  const fs=Math.max(12,15*u),line=(D,col,s,w)=>{const p=pr(D),y=Y(HZ+(1-HZ)*p),x=X(lerp(VX,this.side>0?.86:.14,p)),r=(14+150*p)*u*Math.min(z,1.8)*.55,h=(7+70*p)*u*Math.min(z,1.8)*.62;
   // 浮きの 旗：遠いほど 小さい
   H.save();H.globalAlpha=.9;H.strokeStyle=col;H.lineWidth=Math.max(1.4,3*u*p+1);H.setLineDash([r*.10,r*.08]);H.beginPath();H.ellipse(x,y,r,r*.13,0,0,7);H.stroke();H.setLineDash([]);const px=x+(this.side>0?1:-1)*r*.92;H.beginPath();H.moveTo(px,y);H.lineTo(px,y-h);H.stroke();H.fillStyle=col;H.beginPath();H.moveTo(px,y-h);H.lineTo(px+(this.side>0?1:-1)*h*.55,y-h*.80);H.lineTo(px,y-h*.6);H.fill();H.restore();return{x:px+(this.side>0?1:-1)*(h*.62+4*u),y:y-h*.68,s,col,w};};
  const lab=[];for(const m of MARK)if(Math.abs(m-this.best)>m*.12)lab.push(line(m,'#e9e2d4',m+'m',0));if(this.best>0)lab.push(line(this.best,'#ffd46a','最高 '+this.best+'m',1));
  // 遠くで つまる字は 出さない（自分の 記録と 手前を 先に）
  const used=[];for(const l of lab.sort((a,b)=>b.w-a.w||b.y-a.y)){if(used.some(v=>Math.abs(v-l.y)<fs*1.25))continue;used.push(l.y);txt(l.s,l.x,l.y+fs*.3,fs,l.col,this.side>0?'left':'right',GO,800);}
  // 尾
  if(q<1){H.save();H.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const v=q-i*.011;if(v<=0)break;const a=this.at(v),r=(5+120*a.p)*u*(1-i/26)*.42*Math.min(z,2);const g=H.createRadialGradient(X(a.x),Y(a.y),0,X(a.x),Y(a.y),r);g.addColorStop(0,`rgba(255,196,110,${.34*(1-i/26)})`);g.addColorStop(1,'rgba(255,120,40,0)');H.fillStyle=g;H.fillRect(X(a.x)-r,Y(a.y)-r,2*r,2*r);}H.restore();
   // 水面の 影と 体（遠くでも 見えるよう 実物より 大きい）
   const h=Math.max(30*u,Hh*.34*s.p);H.fillStyle='rgba(4,8,12,.42)';H.beginPath();H.ellipse(X(s.x),Y(s.g),h*.30,h*.05,0,0,7);H.fill();H.save();H.translate(X(s.x),Y(s.y));H.rotate(-this.side*this.t*.21);H.drawImage(this.body,-h*.72,-h*.72,h*1.44,h*1.44);H.restore();}
  else this.splash(H,X(L.x),Y(L.g),this.t-this.T,(26+Hh*.20*L.p*1.0),u);
  // はじめの ひと光り
  if(this.t<8){H.globalAlpha=1-this.t/8;H.fillStyle='#fff3df';H.fillRect(0,0,hw,hh);H.globalAlpha=1;}
  // 数字：とんでいる間は 数え上がり、落ちたら 止めて ふくらむ
  const d=this.t-this.T,o=d>=0?Math.max(0,1-d/14):0,sz=(tall?92:104)*u*(1+.32*o*o),ny=hh*(tall?.115:.27),nx=tall?hw*.46:hw*(this.side>0?.25:.72);/* 体が とぶ側を あける */txt(this.now.toFixed(1),nx,ny,sz,d>=26&&this.rec?'#ffd46a':'#f6efe1','center',MIN,700,.09);H.font=`700 ${sz}px ${MIN}`;const w=H.measureText(this.now.toFixed(1)).width;txt('m',nx+w/2+sz*.10,ny,sz*.42,'#e9e2d4','left',MIN,700,.12);
  if(d>=26){const e=clamp((d-26)/9,0,1),b=1+.7*(1-e)**2;H.save();H.globalAlpha=e;H.translate(nx+sz*.15,ny+56*u);H.scale(b,b);txt(this.rec?(this.best>0?'記録更新！':'はじめての 記録！'):this.name,0,0,36*u,this.rec?'#ffd46a':'#f6efe1','center',MIN,700,.12);H.restore();}
 }
 // 水しぶき：もやの 柱・こまかい つぶ・輪
 splash(H,x,y,d,r,u){const R=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v);},e=1-Math.exp(-d/9);H.save();H.strokeStyle='#eef4f6';for(let i=0;i<3;i++){const t=d-i*10;if(t<0)continue;const a=clamp(1-t/80,0,1),w=r*(.4+t*.045);H.globalAlpha=a*.6;H.lineWidth=Math.max(1,2.4*u*a);H.beginPath();H.ellipse(x,y,w,w*.15,0,0,7);H.stroke();}
  H.beginPath();H.rect(0,0,1e5,y+r*.12);H.clip();for(let i=0;i<34;i++){const v=R(i+7),a=(R(i)-.5)*.9,t=d/34,h=r*3.0*(.15+v)*e-r*1.6*t*t,s=r*(.34+.40*R(i+20))*(.6+t*.9)*(1.1-v*.5),px=x+a*r*(.5+e*1.1)*(1.2-v*.6),py=y-h;if(h<-r*.3||t>2.2)continue;const g=H.createRadialGradient(px,py,0,px,py,s);g.addColorStop(0,`rgba(236,243,245,${.30*clamp(1.5-t*.8,0,1)})`);g.addColorStop(1,'rgba(214,228,234,0)');H.globalAlpha=1;H.fillStyle=g;H.fillRect(px-s,py-s*1.5,2*s,3*s);}
  for(let i=0;i<220;i++){const a=(R(i)-.5)*(R(i+300)<.35?2.1:1.0),v=.35+R(i+90)*1.0,t=d/30,px=x+Math.sin(a)*r*1.9*v*t,py=y-(r*4.2*v*Math.cos(a)*t-r*3.0*t*t);if(py>y||t>2.4)continue;const s=Math.max(.7,r*(.010+.028*R(i+40)**2));H.globalAlpha=clamp(1.2-t*.5,0,.95);H.fillStyle=i%4?'#f6fafb':'#c4d6de';const vy=(4.2*v*Math.cos(a)-6*t)*.06*r;H.beginPath();H.ellipse(px,py,s,s+Math.abs(vy)*.18,-a*.5,0,7);H.fill();}
  H.restore();}
}
