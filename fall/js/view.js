// 対戦画面：配置・盤面・破片・光・ゆれ・人物。ルールは 知らない（できごと ev と 写し snap だけ 見る）
(function(root){'use strict';
const C=root.Core,{TW,TH,TV,PW,PHH,POFF,OJ,ROT,PK,OJ_LINE,clamp}=C,lerp=(a,b,t)=>a+(b-a)*t;
const CELL=192,PAD=8,SS=208,COLS=14;const reg=i=>[i%COLS*SS+PAD,Math.floor(i/COLS)*SS+PAD,CELL,CELL];
const RP=(v,m)=>{const r=reg((v-1)*16+m),e=5;/* つながる側は 絵の端を 少し 内から 取る（すき間の 線を 出さない） */if(m&8){r[0]+=e;r[2]-=e;}if(m&2)r[2]-=e;if(m&1){r[1]+=e;r[3]-=e;}if(m&4)r[3]-=e;return r;},ROJ=reg(80),RB=(k,v)=>reg(81+(k-1)*4+v),RSH=i=>reg(113+i);
const PCOLS=['#000','#ff4456','#36cf62','#3a93ff','#ffc62a','#b067ff','#aaa','#aaa','#aaa','#b8b4cc'],TCOL=['#000','#2fd0ee','#3b6cf0','#ff9330','#ffd02e','#4fd05c','#b25cf0','#f4485a','#a29eba'];
const PCOL=['#ff5a5f','#3f86ff','#36c275','#ffb52e'];
const ease=t=>1-Math.pow(1-t,3),back=t=>{const c=1.9;t-=1;return 1+(c+1)*t*t*t+c*t*t;};
const STAGES=[
 {k:'yuuhi',n:'夕やけ屋上ゆうえんち',amb:'spark',grade:{lift:[.022,.006,.03],gam:[1.02,.99,.99],gain:[1.04,.99,.95],sat:1.08,vig:.34}},
 {k:'suizo',n:'よるの水族館',amb:'bubble',grade:{lift:[0,.012,.035],gam:[.98,1,1.03],gain:[.96,1,1.05],sat:1.08,vig:.38}},
 {k:'yuki',n:'雪まちの 時計台',amb:'snow',grade:{lift:[.012,.014,.035],gam:[1,1,1.02],gain:[1,.99,1.03],sat:1.04,vig:.32}},
 {k:'minato',n:'あさの港まち',amb:'petal',grade:{lift:[.012,.012,.012],gam:[1.02,1.01,.99],gain:[1.03,1,.96],sat:1.08,vig:.26}},
 {k:'hoshi',n:'星空の 天文台',amb:'star',grade:{lift:[.016,.006,.04],gam:[.99,.98,1.03],gain:[1,.97,1.06],sat:1.1,vig:.4}}];
const YK=[[720,'crown'],[360,'moon'],[180,'star'],[30,'rock'],[6,'big'],[1,'small']];
// 吹き出しの 折り返し：「、」「！」の あとで 切る。長すぎる 切れはしだけ 途中で 切る
const BRK='だい|じょうぶ、 決めたの|？ あきらめちゃ、 いいん|ですか がんばり|ますね もっと|なのだ 答え|です 狂い|ましたか これ|くらい ひれ|ふし つながり|ます 終わっちゃ|いない はじめ|ましょう ここ|からっしょ まだ|続く こんな|ところ しかたない|わね うれしく|ない なんですか|これ 開か|ない くらい|やがれ おれの|勝ち ぜったい|負け わたしの|勝ち わたしの|本気 うちの|勝ち いい|だろう だあ|ああっ 勝っ|ちゃい'.split(' ').map(x=>x.split('|'));
function wrap(s,m){if(s.length<=m)return[s];const P=s.match(/[^、！？]+[、！？]*/g)||[s],out=[];let c='';for(let p of P){if(c&&(c+p).length>m){out.push(c);c='';}
    while(p.length>m){const h=p.length<=m*2?p.length/2:m-1;let b=1,bs=99;for(let k=1;k<=Math.min(m,p.length-1);k++){let q=Math.abs(k-h);if(p.length-k>m&&p.length<=m*2)q+=20;if(/[ぁぃぅぇぉっゃゅょー、！？んを]/.test(p[k]))q+=9;if(!(/[一-龠ァ-ヴ]/.test(p[k])&&/[ぁ-んー]/.test(p[k-1])))q+=2.6;if(/[一-龠ァ-ヴ]/.test(p[k])&&/[一-龠ァ-ヴ]/.test(p[k-1]))q+=4;for(const[a,z]of BRK)if(p.slice(0,k).endsWith(a)&&p.slice(k).startsWith(z))q-=6;if(q<bs){bs=q;b=k;}}out.push(p.slice(0,b));p=p.slice(b);}c+=p;}if(c)out.push(c);return out;}
class View{
  constructor(cv){this.R=new GLR(cv);this.img={};this.ps=[];this.P={};this.shots=[];this.pt=[];this.amb=[];this.pop=[];this.sh=0;this.zoom=0;this.flashA=0;this.stage=0;this.t=0;this.chT={};this.q=1;this.nParts=1;this.mkIcons();
    for(const n of['atlas','f0','f1','f2','f3','mid'])this.load(n,'fall/a/'+n+'.webp',n!=='x');}
  load(n,src,mip,cb){if(this.img[n])return;this.img[n]={w:0};const im=new Image();im.onload=()=>{this.R.flush();const cur=this.R.cur;this.img[n]=this.R.tex(im,mip);this.R.cur=cur;cb&&cb();};im.onerror=()=>{this.img[n]={w:0,bad:1};};im.src=src;}
  ready(){return this.img.atlas.w>0&&this.img.f0.w>0&&this.img.mid.w>0;}
  setStage(i){this.stage=((i%STAGES.length)+STAGES.length)%STAGES.length;const k='bg_'+STAGES[this.stage].k;for(const o in this.img)if(o.startsWith('bg_')&&o!==k&&this.img[o].t){this.R.flush();this.R.del(this.img[o]);delete this.img[o];}if(!this.img[k]){const c=paintStage(STAGES[this.stage].k,2048,1152);const cur=this.R.cur;this.R.flush();this.img[k]=this.R.tex(c,true);this.R.cur=cur;}this.R.grade=STAGES[this.stage].grade;this.amb=[];}
  mkIcons(){const R=this.R,mk=(f,n)=>R.tex(R.dot(f,n||128),true);const ln='#5a4630';
    this.ghost=mk((c,n)=>{c.strokeStyle='#fff';c.lineWidth=n*.075;c.beginPath();c.roundRect(n*.09,n*.09,n*.82,n*.82,n*.16);c.stroke();c.fillStyle='rgba(255,255,255,.12)';c.fill();});
    this.rr=mk((c,n)=>{c.fillStyle='#fff';c.beginPath();c.roundRect(2,2,n-4,n-4,n*.18);c.fill();},128);
    this.cross=mk((c,n)=>{c.strokeStyle='#fff';c.lineWidth=n*.12;c.lineCap='round';c.beginPath();c.moveTo(n*.26,n*.26);c.lineTo(n*.74,n*.74);c.moveTo(n*.74,n*.26);c.lineTo(n*.26,n*.74);c.stroke();});
    const star=(c,x,y,r,k)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*(k||.5):r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();};
    const paint=(c,n,a,b)=>{const g=c.createLinearGradient(0,n*.1,0,n*.9);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();c.lineWidth=n*.045;c.lineJoin='round';c.strokeStyle=ln;c.stroke();};
    this.star=mk((c,n)=>{star(c,n/2,n*.53,n*.43,.52);paint(c,n,'#ffe88a','#ffab2e');});this.star0=mk((c,n)=>{star(c,n/2,n*.53,n*.40,.52);c.fillStyle='rgba(40,30,70,.55)';c.fill();c.lineWidth=n*.05;c.strokeStyle='rgba(255,255,255,.45)';c.stroke();});
    this.yk={star:this.star,moon:mk((c,n)=>{c.beginPath();c.arc(n*.46,n*.5,n*.38,.6,5.4);c.quadraticCurveTo(n*.42,n*.45,n*.77,n*.71);c.closePath();paint(c,n,'#fff3b0','#f0b84a');}),
      crown:mk((c,n)=>{c.beginPath();c.moveTo(n*.1,n*.82);c.lineTo(n*.08,n*.28);c.lineTo(n*.3,n*.52);c.lineTo(n*.5,n*.16);c.lineTo(n*.7,n*.52);c.lineTo(n*.92,n*.28);c.lineTo(n*.9,n*.82);c.closePath();paint(c,n,'#ffe27a','#f09a2a');c.fillStyle='#e8434a';c.beginPath();c.arc(n*.5,n*.64,n*.07,0,7);c.fill();}),
      rock:mk((c,n)=>{c.beginPath();c.moveTo(n*.1,n*.84);c.lineTo(n*.16,n*.42);c.lineTo(n*.4,n*.14);c.lineTo(n*.74,n*.22);c.lineTo(n*.92,n*.56);c.lineTo(n*.88,n*.84);c.closePath();paint(c,n,'#f08a6a','#b8443a');c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(n*.24,n*.45);c.lineTo(n*.42,n*.22);c.lineTo(n*.56,n*.28);c.lineTo(n*.36,n*.52);c.fill();})};
    const it=(f)=>mk((c,n)=>{c.save();c.scale(n/100,n/100);f(c);c.restore();});const S=(c,p,a,w)=>{const q=new Path2D(p);if(a){c.fillStyle=a;c.fill(q);}c.lineWidth=w||5;c.lineJoin=c.lineCap='round';c.strokeStyle='#3a2a4a';c.stroke(q);};
    this.it={bomb:it(c=>{const p=new Path2D();p.arc(46,58,30,0,7);c.fillStyle='#4a4468';c.fill(p);c.lineWidth=5;c.strokeStyle='#2a2040';c.stroke(p);c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(36,46,8,5,-.6,0,7);c.fill();S(c,'M66 38L74 28Q80 20 88 24',null,5);c.fillStyle='#ffb52e';star(c,90,22,11,.5);c.fill();}),
      fog:it(c=>S(c,'M24 72C6 70 8 46 26 46C26 24 58 20 64 40C86 34 96 66 76 72Z','#dfe6ff')),heavy:it(c=>{S(c,'M36 34C30 12 70 12 64 34',null,7);S(c,'M28 36L72 36L88 84L12 84Z','#8a84a8');S(c,'M42 54L42 72L58 72',null,5);}),
      shield:it(c=>{S(c,'M50 10L86 22C88 58 72 80 50 92C28 80 12 58 14 22Z','#5ab4ff');S(c,'M50 24L50 78M28 44L72 44','#fff',6);}),broom:it(c=>{S(c,'M78 10L50 46',null,8);S(c,'M38 40L62 58L46 92L10 72Z','#ffc84a');S(c,'M28 72L36 58M38 80L46 64',null,4);}),
      magic:it(c=>{S(c,'M22 86L58 44',null,9);c.fillStyle='#ffe05a';star(c,66,34,26,.48);c.fill();c.lineWidth=5;c.strokeStyle='#3a2a4a';c.stroke();})};
    this.pt4=mk((c,n)=>{c.fillStyle='#fff';c.beginPath();c.ellipse(n/2,n/2,n*.42,n*.24,.5,0,7);c.fill();c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.ellipse(n*.56,n*.56,n*.3,n*.14,.5,0,7);c.fill();},64);
    this.bub=mk((c,n)=>{const g=c.createRadialGradient(n*.4,n*.36,0,n/2,n/2,n*.45);g.addColorStop(0,'rgba(255,255,255,.05)');g.addColorStop(.8,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,.7)');c.fillStyle=g;c.beginPath();c.arc(n/2,n/2,n*.45,0,7);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(n*.34,n*.3,n*.09,n*.05,-.7,0,7);c.fill();},96);}
  // ---------- 人物の絵 ----------
  ch(i,ex){const h=Math.min(1.25,this.chS||.8),key=i+'_'+ex;let e=this.chT[key];if(e&&Math.abs(e.s-h)<.12)return e;if(this.chBusy&&e)return e;if(this.chBusy)return this.chT[i+'_n']||null;this.chBusy=true;const c=document.createElement('canvas');c.width=Math.ceil(640*h);c.height=Math.ceil(770*h);const k=c.getContext('2d');k.translate(320*h,345*h);k.scale(h,h);drawChar2(k,i,ex);
    this.R.flush();const cur=this.R.cur;if(e)this.R.del(e.t);const t=this.R.tex(c,true);this.R.cur=cur;return this.chT[key]={t,s:h};}
  preload(list){this.pre=[];for(const i of list)for(const e of CHEX)this.pre.push([i,e]);}
  // ---------- 配置 ----------
  players(list){this.ps=list;const old=this.P;this.P={};for(const p of list)this.P[p.pid]=Object.assign({fx:0,fy:0,shX:0,shY:0,rot:0,wob:{},ex:'n',exT:0,bl:1+Math.random()*3,cut:0,jump:0,tray:0,red:0,vx:null,dead:0,num:0,flashRow:null,hit:0},old[p.pid]&&old[p.pid].keep?old[p.pid]:{});this.shots=[];this.pt=[];this.pop=[];this.preload([...new Set(list.map(p=>p.char))]);this.layout();}
  resize(w,h,dpr,touch){this.dpr=dpr;this.touch=touch;const lim=this.q===0?1100:this.q===1?1920:2560;let s=dpr;if(w*s>lim)s=lim/w;this.R.size(Math.max(2,Math.round(w*s)),Math.max(2,Math.round(h*s)));this.ppx=s;this.layout();}
  layout(){const W=this.R.W,H=this.R.H,n=this.ps.length;this.L=[];if(!n||!W)return;const land=W>H,tc=this.touch;const by=tc&&!land?224*this.ppx:0,sd=tc&&land?206*this.ppx:0;
    if(n===2&&(W-sd*2)/H>=1.3){const cu=Math.min(H/24.5,(W-sd*2)/31.8);const u=cu,cx=W/2,top=(H-23.8*u)/2+.05*u;this.wide=true;this.u=u;this.midX=cx-3.8*u;this.midY=top+2.4*u;
      this.ps.forEach((p,i)=>{const fx=i?cx+4.05*u:cx-4.05*u-11.6*u;this.L.push({p,u,fx,fy:top,bx:fx+.8*u,by:top+3.1*u,nx:i?cx+.25*u:cx-3.35*u,ny:this.midY+1.5*u,nw:3.1*u,side:i?1:-1,cx:i?Math.min(W-3.1*u,fx+11.6*u+3.05*u):Math.max(3.1*u,fx-3.05*u),cw:i?W-(fx+11.6*u):fx});});}
    else if(n===2&&tc&&!land&&this.ps.some(p=>p.me)){this.wide=false;const H0=H-by,top=30*this.ppx,m=this.ps.find(p=>p.me);const u=Math.min(W*.70/15.7,(H0-top)/24.3),v=Math.min((W-15.75*u-8*this.ppx)/11.7,u*.62);this.u=u;const x0=4*this.ppx;
      this.ps.forEach((p,i)=>{if(p===m)this.L.push({p,u,fx:x0,fy:top,bx:x0+.8*u,by:top+3.1*u,nx:x0+11.9*u,ny:top+3.1*u,nw:3.5*u,side:1,cx:0,cw:0});else{const fx=W-11.7*v-3*this.ppx,fy=top+58*this.ppx;this.L.push({p,u:v,fx,fy,bx:fx+.8*v,by:fy+3.1*v,nx:fx+.8*v,ny:fy+24.4*v,nw:10*v,side:1,cx:0,cw:0,mini:1});}});}
    else if(n>=3&&this.ps.filter(p=>p.me).length===1){// 3人から：自分の 盤面を 大きく、ほかは 右に 小さく（1つの 画面に 2人以上 いる時は みんな 同じ 大きさ）
      this.wide=false;const W0=W-sd*2,H0=H-by,px=this.ppx,top=(tc?24:30)*px,off=tc&&!land?56*px:0,m=this.ps.find(p=>p.me),et=this.ps.filter(p=>p!==m),k=et.length,u=Math.min((H0-top-4*px)/24,W0*(land?.54:.76)/15.7),g=10*px,rw=W0-15.7*u-g-8*px;this.u=u;
      let b=null;for(let c=1;c<=k;c++){const r=Math.ceil(k/c),v=Math.min(rw/(c*12.2),(H0-off)/(r*34.4),u*.8);if(!b||v>b.v)b={v,c,r};}const{v,c,r}=b,x0=sd+Math.max(4*px,(W0-15.7*u-g-c*12.2*v)/2),y0=top+(H0-top-24*u)*(land?.5:0);
      this.L.push({p:m,u,fx:x0,fy:y0,bx:x0+.8*u,by:y0+3.1*u,nx:x0+11.9*u,ny:y0+3.1*u,nw:3.5*u,side:1,cx:0,cw:0});const ex=x0+15.7*u+g,ey=off+Math.max(0,(H0-off-r*34.4*v)*(land?.5:0));
      et.forEach((p,i)=>{const fx=ex+(i%c)*12.2*v,fy=ey+Math.floor(i/c)*34.4*v+3*v;this.L.push({p,u:v,fx,fy,bx:fx+.8*v,by:fy+3.1*v,nx:fx+.8*v,ny:fy+24.4*v,nw:10*v,side:1,cx:0,cw:0,mini:1});});}
    else if(n===1){this.wide=false;const top=!land?(this.soloTop||0)*this.ppx:0,u=Math.min((W-sd*2)/16.1,(H-by-top)/25.2);this.u=u;const fx=(W-15.6*u)/2,fy=top+((H-by-top)-23.8*u)/2,cw=!tc&&fx>5.5*u?fx:0;this.L.push({p:this.ps[0],solo:1,u,fx,fy,bx:fx+.8*u,by:fy+3.1*u,nx:fx+11.9*u,ny:fy+3.1*u,nw:3.5*u,side:-1,cx:cw/2,cw});}
    else{this.wide=false;const W0=W-sd*2,H0=H-by;let b=null;for(const cols of[n,Math.ceil(n/2)]){const rows=Math.ceil(n/cols),u=Math.min(W0/(cols*15.7+.4),H0/(rows*25.2));if(!b||u>b.u)b={u,cols,rows};}const{u,cols,rows}=b;this.u=u;const gx=(W0-cols*15.6*u)/(cols+1),gy=(H0-rows*23.9*u)/(rows+1);
      this.ps.forEach((p,i)=>{const fx=sd+gx+(i%cols)*(15.6*u+gx),fy=gy+Math.floor(i/cols)*(23.9*u+gy);this.L.push({p,u,fx,fy,bx:fx+.8*u,by:fy+3.1*u,nx:fx+11.9*u,ny:fy+3.1*u,nw:3.5*u,side:1,cx:0,cw:0});});}
    this.chS=clamp(this.wide||this.L[0].cw?this.u*12.4/770:this.u*5/380,.25,1.25);}
  loc(pid){return this.L.find(l=>l.p.pid===pid);}
  cs(l,md){return md==='p'?l.u*10/6:l.u;}
  // ---------- できごと ----------
  shake(a){this.sh=Math.min(1,Math.max(this.sh,a));}
  say(pid,s,d){const S=this.P[pid];if(S)S.sayT={s,t:0,d:d||1.5};}
  face(pid,ex,t){const v=this.P[pid];if(v){v.ex=ex;v.exT=t;}}
  add(o){if(this.pt.length>1500)return;this.pt.push(o);}
  shard(l,x,y,cs,col,k,pw){const n=Math.max(1,Math.round((k==='t'?3:col===PCOLS[OJ]?2:6)*this.nParts));for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(2.5+Math.random()*7)*l.u*(pw||1);this.add({k:'s',r:(k==='t'?4:0)+Math.floor(Math.random()*4),x:x+Math.cos(a)*cs*.2,y:y+Math.sin(a)*cs*.2,vx:Math.cos(a)*s,vy:Math.sin(a)*s-l.u*5,g:l.u*34,w:cs*(.24+Math.random()*.30),a:Math.random()*6,va:(Math.random()-.5)*16,col,l:.55+Math.random()*.4,m:.95});}
    this.add({k:'g',x,y,w:cs*1.5,col,l:.26,m:.26,vx:0,vy:0,g:0});for(let i=0;i<2*this.nParts;i++){const a=Math.random()*6.28,s=l.u*(4+Math.random()*8);this.add({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:0,dr:4,w:cs*(.3+Math.random()*.4),col:'#fff6d8',l:.35+Math.random()*.3,m:.65,a:0,va:3});}}
  ev(pid,k,v){const l=this.loc(pid),S=this.P[pid];if(!l||!S)return;const u=l.u;
    if(k==='lock'){const md=l.md||'t',cs=this.cs(l,md);if(v.hard){S.fy+=u*(md==='t'?Math.min(.9,.35+v.hard*.035):.25);S.hit=.12;for(const c of v.cells){const W=md==='t'?TW:PW,x=l.bx+(c%W+.5)*cs,y=l.by+(Math.floor(c/W)-(md==='t'?TV:1)+1)*cs;for(let i=0;i<2;i++)this.add({k:'d',x:x+(Math.random()-.5)*cs,y,vx:(Math.random()-.5)*u*9,vy:-Math.random()*u*3,g:0,dr:5,w:cs*(.5+Math.random()*.5),col:'#ffffff',l:.28,m:.28});}}S.lk={cells:v.cells,t:.16,md};if(md==='p')for(const c of v.cells)S.wob[c]=.3;}
    else if(k==='land'){S.wob[v.i]=.34;}
    else if(k==='drop'){const cs=u;for(const[a,b]of ROT[v.k][v.r]){let tp=true;for(const[a2,b2]of ROT[v.k][v.r])if(a2===a&&b2<b)tp=false;if(!tp||v.d<2)continue;this.add({k:'t',x:l.bx+(v.x+a)*cs,y:l.by+(v.y+b-TV-v.d)*cs,h:v.d*cs,w:cs,col:TCOL[PK.indexOf(v.k)+1],l:.17,m:.17,vx:0,vy:0,g:0,clip:l});}}
    else if(k==='clear'){const cs=u;v.rows.forEach((y,ri)=>{const Y=l.by+(y-TV+.5)*cs;for(let x=0;x<TW;x++)if(v.g[ri][x]||1)this.shard(l,l.bx+(x+.5)*cs,Y,cs,TCOL[v.g[ri][x]]||'#fff','t',v.n===4?1.25:.8);this.add({k:'b',x:l.bx,y:Y-cs/2,w:cs*10,h:cs,l:.30,m:.30,vx:0,vy:0,g:0,col:'#fff8e0'});});
      const cy=l.by+(v.rows[0]-TV+v.rows.length/2)*cs;S.fy+=u*.12*v.n;if(v.name||v.combo>0){this.call(l,l.bx+5*u,clamp(cy-u*1.4,l.by+u*3,l.by+u*17),v.name||(v.combo+'コンボ'),v.big?2:v.n>=2?1:0,v.name&&v.combo>0?v.combo+'コンボ':v.b2b?'つづけて！':'');}
      if(v.big){this.shake(.45+(v.pc?.4:0));this.zoom=Math.max(this.zoom,.5);S.cut=1;this.face(pid,'z',1.7);this.ring(l.bx+5*u,cy,u*9,'#ffe9a0');}else this.face(pid,'c',.9);}
    else if(k==='chain'){const cs=this.cs(l,'p');let sx=0,sy=0;v.cells.forEach(c=>{sx+=c%PW+.5;sy+=Math.floor(c/PW)-.5;});sx=l.bx+sx/v.cells.length*cs;sy=l.by+sy/v.cells.length*cs;S.popAt=[sx,sy];if(v.n>=2){this.call(l,clamp(sx,l.bx+u*3.4,l.bx+u*6.6),clamp(sy-u*.8,l.by+u*2,l.by+u*18),v.n+'れんさ',v.n>=5?2:v.n>=3?1:0,v.n>=7?'すごすぎる！':v.n>=5?'すごい！':'');}
      if(v.n>=4)S.cut=1;this.face(pid,v.n>=4?'z':'c',1.4);}
    else if(k==='burst'){S.cnt=(S.cnt||0)+v.cells.length;const cs=this.cs(l,'p');v.cells.forEach((c,i)=>this.shard(l,l.bx+(c%PW+.5)*cs,l.by+(Math.floor(c/PW)-.5)*cs,cs,PCOLS[v.v[i]]||'#ccc','p',.8+v.n*.08));this.shake(Math.min(.8,.08+v.n*.09));this.zoom=Math.max(this.zoom,Math.min(.8,v.n*.1));S.fy+=u*Math.min(.5,.05*v.n);if(v.n>=3&&S.popAt)this.ring(S.popAt[0],S.popAt[1],u*(4+v.n),'#fff2c0');}
    else if(k==='allclear'){this.call(l,l.bx+5*u,l.by+9*u,'ぜんけし！',2,'つぎの 連鎖が 強くなる',{h:.8});this.face(pid,'c',2);this.shake(.4);}
    else if(k==='fell'){const m=new Array(TH).fill(0);let w=TH-1;for(let y=TH-1;y>=0;y--){if(v.rows.includes(y))continue;m[w]=w-y;w--;}S.fell={m,t:.15,d:.15};}
    else if(k==='margin')this.call(l,l.bx+5*u,l.by+4*u,'こうげき アップ！',1,'だんだん 強くなるよ',{stay:1,d:.85,col:'#ffd27a'});
    else if(k==='tspin')this.call(l,l.bx+5*u,l.by+9*u,'Tスピン',1);
    else if(k==='garb'){S.fy+=u*Math.min(1.3,.4+v.n*.03);this.shake(Math.min(.7,.15+v.n*.018));S.red=.5;this.face(pid,'s',1);S.rise=v.lines||0;if(!v.lines)for(let i=0;i<8;i++)this.add({k:'d',x:l.bx+Math.random()*10*u,y:l.by+(12+Math.random()*6)*u,vx:(Math.random()-.5)*u*4,vy:-u*2,g:0,dr:4,w:u*2,col:'#d8d4ee',l:.35,m:.35});}
    else if(k==='offset'){this.pop=this.pop.filter(p=>!p.off||p.l!==l);this.pop.push({l,off:1,lv:-1,x:l.bx+4.2*u,y:l.fy+1.75*u,s:'はねかえし '+v,sub:'',t:0,d:1,sz:u*1.2,col:'#bff0ff'});S.tray=.4;for(let i=0;i<10;i++)this.add({k:'p',x:l.bx+Math.random()*10*u,y:l.fy+1.6*u,vx:(Math.random()-.5)*u*10,vy:(Math.random()-.5)*u*6,g:0,dr:4,w:u*.9,col:'#9fe8ff',l:.45,m:.45,a:0,va:2});}
    else if(k==='warn'){S.tray=.6;S.red=Math.max(S.red,.35);if(v>=12)this.face(pid,'s',.9);}
    else if(k==='swap'){S.sw=.5;this.R.wh=.05;for(let i=0;i<24;i++)this.add({k:'p',x:l.bx+Math.random()*10*u,y:l.by+Math.random()*20*u,vx:0,vy:-u*4*Math.random(),g:0,dr:1,w:u*1.2,col:'#fff0b0',l:.5+Math.random()*.3,m:.8,a:0,va:3});S.vx=null;}
    else if(k==='score'){const q=this.pop.find(p=>p.l===l&&p.add&&p.t<.7);if(q){q.add+=v;q.s='+'+q.add;q.t=0;}else this.pop.push({l,add:v,x:l.bx+8*u,y:l.fy+1.95*u,t:0,d:.9,s:'+'+v,sz:u*.95,lv:-1,sub:'',col:'#ffe48a'});}
    else if(k==='crash'){this.call(l,l.bx+5*u,l.by+9*u,'つぶれた！',1,'得点が 1わり へった',{col:'#ffb0a0',stay:1,d:1.1});this.shake(.5);this.face(pid,'s',1.6);}
    else if(k==='getitem'){S.itb=.5;this.face(pid,'c',.8);}
    else if(k==='useitem'){this.call(l,l.bx+5*u,l.by+6*u,C.ITEMS[v].n+'！',1,'',{stay:1,d:.6});this.face(pid,'z',1);}
    else if(k==='hititem'){this.face(pid,'s',1.2);S.red=.5;this.call(l,l.bx+5*u,l.by+6*u,C.ITEMS[v].n+'！',0,'',{col:'#ffb0a0',stay:1,d:.7});}
    else if(k==='guard'){this.call(l,l.bx+5*u,l.by+4*u,'ガード！',1,'',{col:'#bfe6ff',stay:1,d:.6});this.ring(l.bx+5*u,l.by+3*u,u*7,'#8fd0ff');}
    else if(k==='ko'){S.dead=.001;this.shake(.9);this.zoom=1;this.R.wh=.18;const md=l.md,cs=this.cs(l,md),s=l.s;S.ko=[];if(s){const W=md==='t'?TW:PW;for(let i=0;i<s.f.length;i++){const c=parseInt(s.f[i],36);if(!c)continue;const y=Math.floor(i/W)-(md==='t'?TV:1);S.ko.push({r:md==='t'?RB(c,i%4):c===OJ?ROJ:RP(c,0),x:(i%W)*cs,y:y*cs,vx:(Math.random()-.5)*u*9,vy:-Math.random()*u*9-u*2,a:0,va:(Math.random()-.5)*7,d:(20*u-y*cs)*.012/u+Math.random()*.15});}}}
    else if(k==='win'){S.jump=1;this.confetti();}}
  confetti(){const W=this.R.W,H=this.R.H;for(let i=0;i<150*this.nParts;i++)this.add({k:'c',x:Math.random()*W,y:-Math.random()*H*.5,vx:(Math.random()-.5)*this.u*3,vy:this.u*(4+Math.random()*4),g:0,w:this.u*(.35+Math.random()*.3),col:['#ff5a6e','#ffd04a','#4fd08a','#4a9cff','#c07aff','#ffffff'][i%6],a:Math.random()*6,va:4+Math.random()*7,l:4+Math.random()*2,m:9});}
  ring(x,y,r,col){this.add({k:'r',x,y,w:r*2,col,l:.42,m:.42,vx:0,vy:0,g:0});}
  call(l,x,y,s,lv,sub,o){this.pop=this.pop.filter(p=>p.l!==l||p.lv<0||p.t>=p.h);this.pop.push(Object.assign({l,x,y,s,lv,sub:sub||'',t:0,h:lv===2?.52:.34,fly:.22,d:0,sz:l.u*(lv===2?2.35:lv===1?1.9:1.45),r:Math.random()<.5?1:-1},o||{}));const p=this.pop[this.pop.length-1];if(!p.d)p.d=p.h+p.fly;}
  // とんでいく先：まん中の「れんさ・コンボ」の 数（わくの 外）
  tcol(k){return TCOL[PK.indexOf(k)+1];}
  dest(l){const u=l.u;return this.wide?[l.nx+l.nw/2,this.midY+18.25*u]:l.mini?[l.nx+l.nw*.3,l.ny+l.nw*.3]:[l.nx+l.nw/2,l.ny+13.2*u];}
  // こうげき：消えた所 → 相手の 予告の台へ
  shot(from,to,n,at){const a=this.loc(from),b=this.loc(to);if(!a||!b)return;const s=this.P[from],p=at||s.popAt||[a.bx+5*a.u,a.by+12*a.u];const q=clamp(n/30,0,1);this.shots.push({x0:p[0],y0:p[1],x1:b.bx+5*b.u,y1:b.fy+1.6*b.u,t:0,d:.42,n,q,to,col:PCOL[a.p.ci],cv:(Math.random()-.5)*b.u*6});}
  // ---------- 1コマ ----------
  draw(dt,g){const R=this.R,u=this.u||20;this.t+=dt;const t=this.t;this.chBusy=false;if(this.pre&&this.pre.length&&!g.busy){const[i,e]=this.pre.shift();this.ch(i,e);this.chBusy=false;}
    this.sh*=Math.exp(-dt*7);this.zoom*=Math.exp(-dt*6);R.wh*=Math.exp(-dt*8);if(R.wh<.002)R.wh=0;
    R.begin();const s2=this.sh*this.sh*u*1.5*(this.noShake?.15:1),sx=(Math.sin(t*71)+Math.sin(t*113))*.5*s2,sy=(Math.cos(t*83)+Math.sin(t*127))*.5*s2;
    this.bg(sx,sy,dt,g);if(!this.ready()){R.end(t);return;}
    R.view(sx,sy,1+this.zoom*.012*(this.noShake?.2:1));
    if(this.L.length&&g.on){for(const l of this.L){l.s=g.view(l.p.pid)||l.s;if(l.s)l.md=l.s.md;}
      for(const l of this.L)if(l.cw)this.chara(l,dt,g);
      if(this.wide){R.spr(R.soft,this.midX-u*2,this.midY-u,u*11.6,u*24,{col:'#120a26',a:.5});for(const l of this.L)this.glass(l.nx-.05*u,l.ny-.05*u,3.2*u,11.2*u,.86);for(const l of this.L){this.glass(l.nx-.05*u,this.midY+13.25*u,3.2*u,2.8*u,.86);this.glass(l.nx-.05*u,this.midY+16.65*u,3.2*u,4.3*u,.86);}}
      for(const l of this.L)this.board(l,dt,g);if(g.after)g.after(this,this.L[0]);if(this.wide){R.spr(this.img.mid,this.midX,this.midY,7.6*u,21.4*u,{li:.9});this.head(g);}
      for(const l of this.L)this.info(l,dt,g);
      this.parts(dt);this.shoot(dt,g);this.pops(dt);this.over(g,dt);}
    else{R.view(0,0,1);if(g.scene)g.scene(this,R,dt);this.parts(dt);}
    R.view(0,0,1);R.end(t);}
  bg(sx,sy,dt,g){const R=this.R,W=R.W,H=R.H,st=STAGES[this.stage],im=this.img['bg_'+st.k];if(im&&im.w){const s=Math.max(W/im.w,H/im.h)*1.035,w=im.w*s,h=im.h*s;const dx=Math.sin(this.t*.13)*W*.008,dy=Math.cos(this.t*.17)*H*.006;R.spr(im,(W-w)/2+dx+sx*.4,(H-h)/2+dy+sy*.4,w,h,{br:g.on?.74:1,li:.55});}
    else{R.rect(0,0,W,H,'#3a4a86',1);R.spr(R.soft,-W*.2,H*.2,W*1.4,H*1.4,{col:'#c87aa0',a:.5});}
    const A=this.amb,kind=st.amb,u=H/24;if(A.length<34)A.push({x:Math.random()*W,y:Math.random()*H,z:.4+Math.random()*.9,a:Math.random()*6,s:Math.random()*6});
    for(const p of A){p.a+=dt;const z=p.z;if(kind==='bubble'){p.y-=dt*u*1.3*z;p.x+=Math.sin(p.a*1.3+p.s)*dt*u*.5;if(p.y<-u)p.y=H+u;R.spr(this.bub,p.x,p.y,u*z*.8,u*z*.8,{a:.5});}
      else if(kind==='snow'){p.y+=dt*u*1.5*z;p.x+=Math.sin(p.a+p.s)*dt*u*.7;if(p.y>H+u)p.y=-u;R.spr(R.soft,p.x,p.y,u*z*.5,u*z*.5,{a:.9,br:1.1});}
      else if(kind==='petal'){p.y+=dt*u*1.1*z;p.x-=dt*u*(1+Math.sin(p.a+p.s))*z;if(p.y>H+u||p.x<-u){p.y=-u;p.x=Math.random()*W*1.2;}R.spr(this.pt4,p.x,p.y,u*z*.55,u*z*.55,{rot:p.a*1.4+p.s,col:'#ffd0dc',a:.9});}
      else{const tw=.5+.5*Math.sin(p.a*2+p.s*3);if(kind==='spark')p.y-=dt*u*.4*z;if(p.y<-u)p.y=H+u;R.spr(kind==='star'?R.spark:R.soft,p.x,p.y,u*z*.7,u*z*.7,{a:tw*.8,add:1,col:kind==='star'?'#dfe8ff':'#ffcf80'});}}}
  glass(x,y,w,h,a){const R=this.R;R.rect(x,y,w,h,'#17132f',a);R.spr(R.trail,x,y,w,h,{col:'#3d3478',a:.55,li:.5});}
  chara(l,dt,g){const R=this.R,u=l.u,S=this.P[l.p.pid],p=l.p;const dead=g.dead[p.pid];S.exT-=dt;S.bl-=dt;if(S.bl<-.13)S.bl=1.6+Math.random()*3.4;const win=g.res&&g.res.w===p.pid;
    let ex=win?'w':dead?'l':S.exT>0?S.ex:S.danger>.5?'p':S.bl<0?'b':'n';const e=this.ch(p.char,ex)||this.ch(p.char,'n');if(!e)return;S.cut=Math.max(0,S.cut-dt*1.1);const c=S.cut>0?ease(Math.min(1,(1-S.cut)*6))*Math.min(1,S.cut*4):0;
    if(ex!==S.exP){S.exP=ex;S.bump=.22;}S.bump=Math.max(0,(S.bump||0)-dt);
    const sc=u*13.2/770*(1+c*.13),w=640*sc,h=770*sc;const br=Math.sin(this.t*2.1+p.ci*2)*.006;const j=win?Math.abs(Math.sin(this.t*6))*u*.7:0;const x=l.cx,y=R.H+u*.25-j+(dead?u*.6:0);
    R.spr(R.soft,x-u*4.4,y-h*.95,u*8.8,h*1.1,{col:PCOL[p.ci],a:.26+c*.3,add:.6});
    if(c>.01)for(let i=0;i<9;i++){const yy=y-h*(.12+i*.1+Math.sin(i*7+Math.floor(this.t*24))*.03);R.spr(R.white,x-l.cw*.55,yy,l.cw*1.1,u*(.05+.07*(i%3)),{a:.4*c,add:1,col:'#fff4d0'});}
    const sq=1+br+(S.bump>0?Math.sin(S.bump/.22*Math.PI)*.035:0);
    R.spr(e.t,x-w/2,y-h*sq,w/sq,h*sq,{ax:.5,ay:1,rot:ex==='s'?Math.sin(this.t*50)*.012:0,li:.35,br:dead?.62:1.0});
    // 名札
    const nw=Math.min(l.cw-u*.3,u*6.2),nx=clamp(x-nw/2,u*.15,R.W-nw-u*.15),ny=R.H-u*3.0;R.spr(this.rr,nx,ny,nw,u*2.6,{col:'#241a44',a:.84});R.spr(this.rr,nx,ny,u*.34,u*2.6,{col:PCOL[p.ci],a:1});
    R.text(p.name,nx+u*.7,ny+u*.78,u*.92,{al:'l',max:nw-u*1.0});R.text(p.sub||'',nx+u*.7,ny+u*1.88,u*.66,{al:'l',col:'#d8d0f2',max:nw-u*1.0});
    const sy=S.sayT;if(sy){sy.t+=dt;if(sy.t>sy.d)S.sayT=null;else{const q=back(Math.min(1,sy.t/.18))*Math.min(1,(sy.d-sy.t)*7),lim=l.cw-u*.3;if(!sy.L||sy.lim!==lim){sy.lim=lim;sy.f=sy.s.length>8?.74:.84;sy.L=wrap(sy.s,Math.max(4,Math.floor((lim-u*.7)/(u*sy.f))));}const n=sy.L.length,fs=u*sy.f,bw=Math.min(lim,u*1.1+fs*Math.max(2.6,...sy.L.map(a=>a.length)))*q,bh=(u*.75+fs*1.22*n)*q,bx=clamp(x-bw/2,u*.15,R.W-bw-u*.15),bot=y-h*.99+u*.6,by=Math.max(u*.2,bot-bh);R.spr(R.white,x-u*.35,by+bh-u*.45,u*.7,u*.7,{rot:.785,col:'#fffdf6'});R.spr(this.rr,bx,by,bw,bh,{col:'#fffdf6',a:.97});sy.L.forEach((a,k)=>R.text(a,bx+bw/2,by+bh/2+(k-(n-1)/2)*fs*1.22*q,fs,{col:'#3a2450',sc:Math.max(.05,q)}));}}}
  board(l,dt,g){const R=this.R,u=l.u,p=l.p,S=this.P[p.pid],s=l.s,md=l.md||p.md,cs=this.cs(l,md);
    // ばねで もどる ゆれ
    S.vy=(S.vy||0)+(-S.fy*420-(S.vy||0)*24)*dt;S.fy+=S.vy*dt;if(Math.abs(S.fy)<.02&&Math.abs(S.vy)<1)S.fy=0;S.hit=Math.max(0,S.hit-dt);S.red=Math.max(0,S.red-dt);S.tray=Math.max(0,S.tray-dt);S.sw=Math.max(0,(S.sw||0)-dt);
    const oy=clamp(S.fy,-u,u*1.3)*(this.noShake?.3:1),X=l.bx,Y=l.by+oy;l.oy=oy;const dead=g.dead[p.pid];
    R.spr(R.soft,l.fx-u*1.5,l.fy-u*.8,u*14.6,u*27,{col:'#120a26',a:.5});this.glass(X-.1*u,l.fy+oy+.75*u,10.2*u,1.75*u,.9);this.glass(X-.1*u,Y-.1*u,10.2*u,20.2*u,.86);
    // ます目
    const nx=md==='t'?10:6,ny=md==='t'?20:12;for(let y=0;y<ny;y++)for(let x=(y&1);x<nx;x+=2)R.rect(X+x*cs,Y+y*cs,cs,cs,'#8f86d8',.055);
    let danger=0;if(s){let h=0;const W=md==='t'?TW:PW,HH=md==='t'?TH:PHH;for(let y=0;y<HH&&!h;y++)for(let x=0;x<W;x++)if(s.f[y*W+x]!=='0'){h=(HH-y)/(md==='t'?20:12);break;}danger=clamp((h-.68)/.2,0,1);}S.danger=lerp(S.danger||0,dead||g.calm?0:danger,1-Math.exp(-dt*5));
    if(S.danger>.05){const pu=.5+.5*Math.sin(this.t*7);R.spr(R.trail,X,Y+20*u,10*u,-7*u,{col:'#ff3048',a:S.danger*(.22+pu*.2)});R.spr(R.trail,X,Y+13*u,10*u,7*u,{col:'#ff3048',a:S.danger*(.1+pu*.12)});}
    if(s){if(S.ko){for(const k of S.ko){k.d-=dt;if(k.d<0){k.vy+=u*46*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.a+=k.va*dt;}if(Y+k.y>R.H+u*2)continue;R.spr(this.img.atlas,X+k.x,Y+k.y,cs,cs,{u:k.r,rot:k.a,br:.8,li:.5});}}
      else if(md==='t')this.fieldT(l,s,X,Y,u,S,dt,g);else this.fieldP(l,s,X,Y,cs,S,dt,g);
      if(S.sw>0){const q=S.sw/.5;R.rect(X,Y,10*u,20*u,'#fff4d0',q*q*.9);}
      if(s.ef&&s.ef.includes('heavy')){for(let i=0;i<6;i++)R.spr(R.trail,X+((i*1.73+.4)%10)*u,Y+((this.t*30+i*7)%22-3)*u,u*.12,u*3,{col:'#ff9a7a',a:.5});}
      if(s.ef&&s.ef.includes('shield'))R.spr(this.rr,X-.2*u,Y-.2*u,10.4*u,20.4*u,{col:'#5ab4ff',a:.12+.05*Math.sin(this.t*5),add:1});}
    if(S.red>0)R.rect(X,Y,10*u,20*u,'#ff2038',S.red*.35);
    R.spr(this.img['f'+p.ci%4],l.fx,l.fy+oy*.9,11.6*u,23.8*u,{col:p.fr||'#ffffff',li:1,fl:S.hit>0?S.hit*.8:0});this.tray(l,s,X,l.fy+oy*.9,S,g);
    if(dead&&!(g.res&&g.res.w===p.pid)){R.rect(X,Y,10*u,20*u,'#0c0820',.45);if(!g.res)R.text('まけ',X+5*u,Y+9*u,u*2.4,{f:'d',col:'#ffd0d0',st:'#5a1a3a'});}
    if(g.res&&g.res.w===p.pid){const q=back(Math.min(1,g.res.t/.35));R.spr(R.soft,X-2*u,Y+2*u,14*u,13*u,{col:'#ffcf5a',a:.5,add:1});R.text('勝ち！',X+5*u,Y+8.2*u,u*3.1,{f:'d',col:'#fffbe0',c2:'#ffc23a',st:'#7a2c1a',sc:q});}
    if(g.res&&!g.res.w)R.text('ひきわけ',X+5*u,Y+8*u,u*2,{f:'d',st:'#3a2a5a'});}
  cell(r,x,y,cs,o){this.R.spr(this.img.atlas,x,y,cs,cs,Object.assign({u:r,li:.45},o||{}));}
  shd(x,y,cs){this.R.spr(this.R.soft,x-cs*.16,y-cs*.06,cs*1.5,cs*1.5,{col:'#080418',a:.55});}
  fieldT(l,s,X,Y,u,S,dt,g){const R=this.R,f=s.f,cl=s.cl||[];if(S.rise>0){S.rise*=Math.exp(-dt*16);if(S.rise<.02)S.rise=0;}const ry=(S.rise||0)*u;S.fall=S.fall||0;if(S.fell){S.fell.t-=dt;if(S.fell.t<=0)S.fell=null;}
    const off=y=>{if(!S.fell)return 0;const k=S.fell.t/S.fell.d;return-(S.fell.m[y]||0)*u*k*k;};
    for(let y=TV;y<TH;y++)for(let x=0;x<TW;x++)if(f[y*TW+x]!=='0'&&!cl.includes(y))this.shd(X+x*u,Y+(y-TV)*u+ry+off(y),u);
    for(let y=0;y<TH;y++){const inCl=cl.includes(y);for(let x=0;x<TW;x++){const k=parseInt(f[y*TW+x],36);if(!k)continue;const yy=Y+(y-TV)*u+ry+off(y);if(yy<Y-u*.05)continue;if(inCl)continue;let fl=0;if(S.lk&&S.lk.md==='t'&&S.lk.cells.includes(y*TW+x))fl=S.lk.t/.16*.75;this.cell(RB(k,(x*7+y*3)%4),X+x*u,yy,u,{fl});}}
    if(S.lk){S.lk.t-=dt;if(S.lk.t<=0)S.lk=null;}
    const fog=s.ef&&s.ef.includes('fog');
    if(s.c&&s.al){const[k,r,x,y]=s.c,id=PK.indexOf(k)+1;if(!fog&&!(g.noG&&g.noG())){let gy=y;const fit=yy=>ROT[k][r].every(([a,b])=>{const Yb=yy+b;return Yb<TH&&(Yb<0||f[Yb*TW+x+a]==='0');});while(fit(gy+1))gy++;for(const[a,b]of ROT[k][r])if(gy+b>=TV)R.spr(this.ghost,X+(x+a)*u,Y+(gy+b-TV)*u,u,u,{col:TCOL[id],a:.9,br:1.5});if(l.p.me&&!g.noPop){const w=.5+.5*Math.sin(this.t*10),cs_=ROT[k][r].map(([a,b])=>(gy+b)*TW+x+a);for(const yy of new Set(cs_.map(c=>Math.floor(c/TW)))){let q=yy>=TV;for(let c=0;c<TW&&q;c++)if(f[yy*TW+c]==='0'&&!cs_.includes(yy*TW+c))q=false;if(q)R.rect(X,Y+(yy-TV)*u,10*u,u,'#fff6c8',.13+.15*w);}}}
      const key=k+(s.n1||0);if(S.vx==null||S.vk!==k||Math.abs(S.vyy-y)>5||y<S.vyy-2){S.vx=x;S.vyy=y;S.vr=0;S.vk=k;S.rr=r;}if(S.rr!==r){let d=r-S.rr;if(d>2)d-=4;if(d<-2)d+=4;S.vr=-d*Math.PI/2;S.rr=r;}
      S.vx=lerp(S.vx,x,1-Math.exp(-dt*46));S.vyy=lerp(S.vyy,y,1-Math.exp(-dt*(g.live(l.p.pid)?48:16)));S.vr*=Math.exp(-dt*34);const n=k==='I'?4:k==='O'?2:3,ccx=X+(S.vx+n/2)*u,ccy=Y+(S.vyy-TV+n/2)*u,co=Math.cos(S.vr),si=Math.sin(S.vr);const lk=g.lock(l.p.pid);
      for(const[a,b]of ROT[k][r])this.shd(X+(S.vx+a)*u,Y+(S.vyy+b-TV)*u,u);
      for(const[a,b]of ROT[k][r]){const dx=(a+.5-n/2)*u,dy=(b+.5-n/2)*u,px=ccx+dx*co-dy*si,py=ccy+dx*si+dy*co;if(py<Y)continue;this.cell(RB(id,(a+b*2)%4),px-u/2,py-u/2,u,{rot:S.vr,br:1.12-lk*.3,fl:lk>0?.12*Math.sin(lk*20)**2:0});}}}
  fieldP(l,s,X,Y,cs,S,dt,g){const R=this.R,f=s.f,live=g.live(l.p.pid),off=live?live.off:null,pp=s.pp;const at=(x,y)=>x<0||x>=PW||y<1||y>=PHH?0:parseInt(f[y*PW+x],36);
    R.spr(this.cross,X+2.18*cs,Y+.18*cs,cs*.64,cs*.64,{col:'#ff6a7a',a:.35+.2*Math.sin(this.t*4)});
    const mv=i=>off&&off[i]>0;for(const k in S.wob){S.wob[k]-=dt;if(S.wob[k]<=0)delete S.wob[k];}
    const dr=[];for(let y=0;y<PHH;y++)for(let x=0;x<PW;x++){const i=y*PW+x,v=parseInt(f[i],36);if(!v)continue;const yy=Y+(y-1-(off?off[i]:0))*cs;if(yy<Y-cs*.3)continue;dr.push([x,y,i,v,yy]);this.shd(X+x*cs,yy,cs);}
    const t=live&&live.pop?1-live.pop.t/C.TUNE.pop:(S.popT=(pp?(S.popT||0)+dt/.44:0));
    for(const[x,y,i,v,yy]of dr){const inP=pp&&pp.includes(i);let m=0;const wb=S.wob[i];const free=q=>!mv(q)&&!(S.wob[q]>.2);
      if(v!==OJ&&y>0&&free(i)){if(at(x,y-1)===v&&free(i-PW))m|=1;if(at(x+1,y)===v&&free(i+1))m|=2;if(at(x,y+1)===v&&free(i+PW))m|=4;if(at(x-1,y)===v&&free(i-1))m|=8;}
      let sx=1,sy=1,fl=0,br=1,a=1;if(wb){const q=1-wb/.34,k=Math.sin(q*Math.PI*2.6)*(1-q)*.24;sy=1-k;sx=1+k*.7;}
      if(inP){fl=t<.7?(Math.sin(t*42)>0?.75:.05):.9;const e=t<.72?1+.07*Math.sin(t/.72*Math.PI):1.05-(t-.72)*2.2;sx=sy=Math.max(.1,e);br=1.5;if(t>.7)m=0;}
      const w=cs*sx,h=cs*sy;this.cell(v===OJ?ROJ:RP(v,m),X+x*cs+(cs-w)/2,yy+(inP?(cs-h)/2:cs-h),w,h===w?h:h,{fl,br,a,H:h});if(h!==w){const B=R.buf,n=(R.n-1)*48,y0=yy+(inP?(cs-h)/2:cs-h);B[n+1]=B[n+13]=y0;B[n+25]=B[n+37]=y0+h;}}
    if(s.c&&s.al){const[a,b,x,y,r]=s.c,fog=s.ef&&s.ef.includes('fog');if(live&&live.cur&&!fog)for(const[gx,gy,col]of C.pGhost(live))if(gy>=1)R.spr(this.img.atlas,X+(gx+.24)*cs,Y+(gy-1+.24)*cs,cs*.52,cs*.52,{u:RP(col,0),a:.42});
      // 消える 予告（自分の 盤面だけ。お題では 答えに なるので 出さない）
      if(live&&live.cur&&!fog&&l.p.me&&!g.noPop&&live.ph==='play'){const c=live.cur,key=[c.id,c.x,c.r,live.g.length].join();if(S.hk!==key){S.hk=key;S.hint=C.pHint(live);}const w=.5+.5*Math.sin(this.t*10);for(const[i,v]of S.hint){const gy=Math.floor(i/PW);if(gy<1)continue;const hx=X+(i%PW)*cs,hy=Y+(gy-1)*cs;R.glow(hx+cs/2,hy+cs/2,cs*.72,PCOLS[v],.22+.22*w,1.1);R.spr(R.ring,hx-cs*.06,hy-cs*.06,cs*1.12,cs*1.12,{col:'#ffffff',a:.45+.4*w});}}
      const acc=live&&live.cur?live.acc:0;const ty=y-1+Math.min(1,acc),ta=[-90,0,90,180][r]*Math.PI/180;const id=live&&live.cur?live.cur.id:0;if(S.vx==null||S.pid!==id||y<S.py-1){S.vx=x;S.va=ta;S.pid=id;S.vyy=ty;}S.py=y;let d=ta-S.va;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;if(live&&live.cur&&live.cur.rn!==S.rn){S.rn=live.cur.rn;}
      S.va+=d*(1-Math.exp(-dt*34));S.vx=lerp(S.vx,x,1-Math.exp(-dt*42));S.vyy=ty>S.vyy?lerp(S.vyy,ty,1-Math.exp(-dt*60)):lerp(S.vyy,ty,1-Math.exp(-dt*30));const px=X+S.vx*cs,py=Y+S.vyy*cs,qx=px+Math.cos(S.va)*cs,qy=py+Math.sin(S.va)*cs;
      const lk=g.lock(l.p.pid);this.shd(px,py,cs);if(qy>Y-cs)this.shd(qx,qy,cs);R.spr(R.ring,px-cs*.13,py-cs*.13,cs*1.26,cs*1.26,{a:.55+.25*Math.sin(this.t*9),add:.7});if(qy>Y-cs*.7)this.cell(RP(b,0),qx,qy,cs,{br:1.06-lk*.2});this.cell(RP(a,0),px,py,cs,{br:1.12-lk*.2});}}
  tray(l,s,X,fy,S,g){const R=this.R,u=l.u,n=s?s.pd||0:0,y=fy+1.6*u;if(S.tray>0)R.rect(X,fy+.8*u,10*u,1.6*u,'#ff5a4a',S.tray*.6);
    if(n>0){const ic=[];let r=n;for(const[v,k]of YK)while(r>=v&&ic.length<6){ic.push(k);r-=v;}const bob=n>=30?Math.sin(this.t*16)*u*.09:Math.sin(this.t*6)*u*.05,k=1+(S.tray>0?Math.sin(S.tray*20)*.12:0);let x=X+.3*u;for(const q of ic){const z=(q==='small'?.8:1.3)*u*k,cy=y+bob;if(q==='small'||q==='big')this.cell(ROJ,x,cy-z/2,z,{br:1.15});else R.spr(this.yk[q],x,cy-z/2,z,z,{br:1.1});x+=z*.98;}
      const col=n>=30?'#ff8a7a':n>=12?'#ffcf6a':'#ffffff';R.text(n,X+9.6*u,y,u*1.15,{al:'r',col,st:'#3a1030',f:'d'});}
    else if(s&&s.ac&&!g.calm)R.text('ぜんけしボーナス まち',X+5*u,y,u*.8,{col:'#ffe48a'});else if(g.mode==='score')R.text((s&&s.sc||0).toLocaleString(),X+.4*u,y,u*1.35,{al:'l',f:'d',col:'#fff3c0',max:5.6*u});
    else if(g.mode==='item'&&s&&s.it){const q=s.it[0]/100;R.spr(this.rr,X+.35*u,y-.2*u,5.6*u,.4*u,{col:'#4a4080',a:.9});if(q>0)R.spr(this.rr,X+.35*u,y-.2*u,5.6*u*Math.max(.07,q),.4*u,{col:'#ffcf4a',br:1.4});}
    if(g.mode==='item'&&s&&s.it&&n<=0)for(let i=0;i<2;i++){const x=X+(6.5+i*1.7)*u;R.spr(this.rr,x,y-.72*u,1.44*u,1.44*u,{col:i?'#3a3266':'#5a4c9a',a:.95});const k=s.it[1+i];if(k)R.spr(this.it[k],x+.12*u,y-.6*u,1.2*u,1.2*u,{br:1.05});}}
  mini(k,cx,cy,s,dim){const cs=ROT[k][0];let a=9,b=-9,c=9,d=-9;for(const[x,y]of cs){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);}const w=(b-a+1)*s,h=(d-c+1)*s;for(const[x,y]of cs)this.shd(cx-w/2+(x-a)*s,cy-h/2+(y-c)*s,s);for(const[x,y]of cs)this.cell(RB(PK.indexOf(k)+1,(x+y)%4),cx-w/2+(x-a)*s,cy-h/2+(y-c)*s,s,{br:dim?.4:1.05});}
  info(l,dt,g){const R=this.R,u=l.u,s=l.s,S=this.P[l.p.pid],p=l.p,cx=l.nx+l.nw/2,md=l.md||p.md;if(!s)return;let y0=l.ny;
    if(l.mini){const e=this.ch(p.char,g.dead[p.pid]?'l':g.res&&g.res.w===p.pid?'w':S.danger>.5?'p':'n'),z=l.nw*.62;if(e){R.spr(this.rr,l.nx,l.ny,z,z,{col:PCOL[p.ci],a:1});R.spr(e.t,l.nx+.3*u,l.ny+.3*u,z-.6*u,z-.6*u,{u:[120*e.s,200*e.s,400*e.s,400*e.s]});}R.text(p.name,l.nx+l.nw/2,l.fy-u*1.1,u*1.7,{st:'#2a1a40',max:l.nw});for(let i=0;i<g.target;i++){const q=u*1.9;R.spr(i<(g.wins[p.pid]||0)?this.star:this.star0,l.nx+l.nw*.68,l.ny+i*q,q,q);}return;}
    if(l.solo&&(md==='t'?!s.q:!+(s.q||'')[0]))return;if(!this.wide){this.glass(l.nx,l.ny-.2*u,l.nw,11.4*u,.8);if(!l.solo)this.glass(l.nx,l.ny+11.6*u,l.nw,2.9*u,.8);const e=l.solo?null:this.ch(p.char,g.dead[p.pid]?'l':g.res&&g.res.w===p.pid?'w':S.danger>.5?'p':'n');if(e){R.spr(this.rr,l.nx,l.ny+16.2*u,l.nw,l.nw,{col:PCOL[p.ci],a:1});const k=e.s;R.spr(e.t,l.nx+.1*u,l.ny+16.3*u,l.nw-.2*u,l.nw-.2*u,{u:[120*k,200*k,400*k,400*k]});}
      if(!l.solo)R.text(p.name,l.fx+.6*u,l.fy-.62*u,u*.95,{al:'l',st:'#2a1a40',max:u*10});for(let i=0;i<g.target;i++)R.spr(i<(g.wins[p.pid]||0)?this.star:this.star0,l.nx+i*.95*u*(g.target>3?.72:1),l.fy+1.4*u,u*(g.target>3?.8:1.05),u*(g.target>3?.8:1.05));}
    // 横長2人いがいの 時計（まん中の 柱が ないので、つぎの 上に）
    if(!this.wide&&!l.solo){const sw=g.mode==='swap'&&g.swapIn!=null,T=sw?g.swapIn:g.time,m=Math.max(0,Math.ceil(T)),hot=(g.mode==='score'||sw)&&T<=(sw?5:20);R.spr(this.rr,l.nx-.1*u,l.fy+.02*u,l.nw+.2*u,1.28*u,{col:'#241a44',a:.86});R.text(sw?'あと'+m:Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),cx,l.fy+.68*u,u*1.0,{f:'d',col:hot?(g.mode==='score'&&T<=5?'#ff7a6a':'#ffd84a'):'#fff',max:l.nw});}
    // つぎが 動いて 上がる
    const key=(s.q||'')[0]+(s.q||'')[1]+(s.q||'')[2]+md;if(S.nk!==key){if(S.nk&&S.nk.slice(-1)===md)S.nt=.16;S.nk=key;}S.nt=Math.max(0,(S.nt||0)-dt);const sl=ease(1-S.nt/.16);const fog=s.ef&&s.ef.includes('fog');
    R.text('つぎ',cx,y0+.55*u,u*.72,{col:'#cfc6f4'});
    if(fog)for(let i=0;i<3;i++)R.spr(this.it.fog,cx-1.3*u+Math.sin(this.t*2+i)*u*.2,y0+(2+i*3)*u,2.6*u,2.6*u,{});
    else if(md==='t'){const q=s.q||'';for(let i=0;i<Math.min(5,q.length);i++){const z=i===0?.72:.6;this.mini(q[i],cx,y0+(i===0?2.1:4.3+(i-1)*2.02)*u+(1-sl)*2*u,u*z);}}
    else{const q=s.q||'';for(let i=0;i<2;i++){const a=+q[i*2],b=+q[i*2+1];if(!a)continue;const z=(i?1.3:1.62)*u,yy=y0+(i?6.3:1.9)*u+(1-sl)*2.4*u;for(const[c,k]of[[b,0],[a,1]]){this.shd(cx-z/2,yy+k*z,z);this.cell(RP(c,0),cx-z/2,yy+k*z,z,{br:1.05});}}}
    if(l.solo)return;const hy=this.wide?this.midY+13.3*u:l.ny+11.7*u;const other=s.bf;
    if(other){R.text('うら',cx-.95*u,hy+.42*u,u*.55,{col:'#cfc6f4'});const W=md==='t'?PW:TW,HH=md==='t'?PHH:TH,z=2.2*u/HH,ox=cx-W*z/2+.35*u,oy=hy+.35*u;R.rect(ox,oy,W*z,HH*z,'#0c0820',.6);for(let i=0;i<other.length;i++){const c=parseInt(other[i],36);if(c)R.rect(ox+(i%W)*z,oy+Math.floor(i/W)*z,z*.92,z*.92,md==='t'?PCOLS[c]:TCOL[c],1,{br:1.2});}}
    else if(md==='t'){R.text('ホールド',cx,hy+.45*u,u*.6,{col:'#cfc6f4'});if(s.h)this.mini(s.h,cx,hy+1.6*u,u*.62,g.held(p.pid));}else{R.text('最大れんさ',cx,hy+.5*u,u*.53,{col:'#cfc6f4',max:2.9*u});R.text((s.mx||0),cx,hy+1.65*u,u*1.4,{f:'d',col:'#fff3c0'});}
    if(this.wide){const y=this.midY+16.7*u;const ch=s.ch||0,cb=s.cb||0,big=md==='p'?ch:cb;if(big!==S.big){S.big=big;S.bg=.2;}S.bg=Math.max(0,(S.bg||0)-dt);const k=1+S.bg*2.2;if(S.nm){S.nm.t-=dt;if(S.nm.t<=0)S.nm=null;}const nm=S.nm&&!/れんさ|コンボ/.test(S.nm.s)?S.nm.s:'';R.text(nm||(md==='p'?'れんさ':'コンボ'),cx,y+.55*u,u*(nm?.72:.62),{col:nm?'#ffd84a':'#cfc6f4',max:2.95*u});R.text(big,cx,y+1.55*u,u*1.5,{f:'d',col:big>=3?'#ffd84a':'#ffffff',sc:k});R.text(md==='p'?'けした':'ライン',cx-1.36*u,y+2.7*u,u*.48,{al:'l',col:'#cfc6f4'});R.text(md==='p'?S.cnt||0:s.ln||0,cx+1.36*u,y+2.7*u,u*.72,{al:'r',f:'d',max:1.2*u});
      if(s.ga){R.text('ため '+Math.round(s.ga/OJ_LINE)+'列',cx,y+3.65*u,u*.68,{col:'#ffd84a',sc:1+.06*Math.sin(this.t*14)});}else if(md==='t'){R.text('最大',cx-1.36*u,y+3.45*u,u*.48,{al:'l',col:'#cfc6f4'});R.text(s.mx||0,cx+1.36*u,y+3.45*u,u*.72,{al:'r',f:'d'});}
      // 勝ち数
      for(let i=0;i<g.target;i++){const z=u*(g.target>3?.8:1.15),x=cx+(i-(g.target-1)/2)*z*1.02;R.spr(i<(g.wins[p.pid]||0)?this.star:this.star0,x-z/2,this.midY+.18*u,z,z);}}
    else{R.text((md==='p'?S.cnt||0:s.ln||0)+(md==='p'?'こ':'列'),cx,l.ny+15.2*u,u*.75,{f:'d'});if(s.ga)R.text('ため'+Math.round(s.ga/4),cx,l.ny+20.1*u,u*.7,{col:'#ffd84a',st:'#3a1030'});}}
  head(g){const R=this.R,u=this.u,cx=this.midX+3.8*u,y=this.midY-1.2*u;const T=g.time;R.spr(this.rr,cx-2.7*u,y-.95*u,5.4*u,1.9*u,{col:'#241a44',a:.86});let col='#fff';if(g.mode==='score'&&T<=20)col=T<=5?'#ff7a6a':'#ffd84a';
    const m=Math.max(0,Math.ceil(T));R.text(g.mode==='swap'&&g.swapIn!=null?'いれかわりまで '+Math.ceil(g.swapIn):g.label,cx,y-.52*u,u*.58,{col:g.mode==='swap'&&g.swapIn<=5?'#ffd84a':'#cfc6f4',max:5*u});R.text(Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),cx,y+.3*u,u*1.12,{f:'d',col,sc:g.mode==='score'&&T<=10&&T>0?1+.12*(1-(T%1<.0?0:1-T%1)):1});}
  parts(dt){const R=this.R,u=this.u||20;for(const p of this.pt){p.l-=dt;if(p.dr){const k=Math.exp(-dt*p.dr);p.vx*=k;p.vy*=k;}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.va)p.a+=p.va*dt;if(p.l<=0)continue;const q=p.l/p.m;
      if(p.k==='s'){const v=Math.hypot(p.vx,p.vy),st=1+Math.min(1.1,v/(u*32)),an=Math.atan2(p.vy,p.vx);const w=p.w*Math.min(1,q*3);if(v>u*13){R.spr(R.soft,p.x-w*st*1.1,p.y-w*.45,w*st*2.2,w*.9,{rot:an,col:p.col,a:.35*q});}R.spr(this.img.atlas,p.x-w/2,p.y-w/2,w,w,{u:RSH(p.r),rot:p.a,col:p.col,br:1.9,a:Math.min(1,q*3)});}
      else if(p.k==='g')R.glow(p.x,p.y,p.w*(1.3-q*.4),p.col,q*.55,1.3);else if(p.k==='p')R.spr(R.spark,p.x-p.w*q/2,p.y-p.w*q/2,p.w*q,p.w*q,{rot:p.a,add:1,col:p.col,br:1.6,a:Math.min(1,q*2)});
      else if(p.k==='d')R.spr(R.soft,p.x-p.w*(1.4-q)/2,p.y-p.w*(1.4-q)/2,p.w*(1.4-q),p.w*(1.4-q),{a:q*.3,col:p.col});
      else if(p.k==='t'){const y=p.y;R.spr(R.trail,p.x+p.w*.06,y,p.w*.88,p.h+p.w*.4,{col:p.col,a:q*.7,add:.7,br:1.3});}
      else if(p.k==='b'){const e=1-q;R.rect(p.x-p.w*.03*e,p.y+p.h*e*.5,p.w*(1+.06*e),p.h*(1-e),p.col,q,{add:1,br:1.7});}
      else if(p.k==='r'){const e=ease(1-q),w=p.w*e;R.spr(R.ring,p.x-w/2,p.y-w/2,w,w,{add:1,col:p.col,a:q*.9,br:1.5});}
      else if(p.k==='c'){const w=p.w,h=w*.6*Math.abs(Math.cos(p.a*1.3))+w*.08;p.x+=Math.sin(p.a)*dt*u*2;R.rect(p.x,p.y,w,h,p.col,Math.min(1,p.l),{rot:p.a*.4});}}
    if(this.pt.length)this.pt=this.pt.filter(p=>p.l>0&&p.y<R.H+u*4);}
  shoot(dt,g){const R=this.R,u=this.u;for(const s of this.shots){s.t+=dt/s.d;const f=q=>{q=Math.min(1,q);const e=q*q*(3-2*q),mx=(s.x0+s.x1)/2+s.cv,my=Math.min(s.y0,s.y1)-u*3;return[(1-e)*(1-e)*s.x0+2*e*(1-e)*mx+e*e*s.x1,(1-e)*(1-e)*s.y0+2*e*(1-e)*my+e*e*s.y1];};const r=u*(.55+s.q*1.2);
      for(let i=9;i>=0;i--){const[x,y]=f(Math.max(0,s.t-i*.022));R.glow(x,y,r*(1.7-i*.13),i<2?'#fff6d8':s.col,.62-i*.05,1.6);}const[x,y]=f(s.t);for(let i=0;i<2;i++)this.add({k:'p',x,y,vx:(Math.random()-.5)*u*8,vy:(Math.random()-.5)*u*8,g:0,dr:3,w:r*(.8+Math.random()*.6),col:s.col,l:.35,m:.35,a:0,va:3});
      if(s.t>=1){const S=this.P[s.to],l=this.loc(s.to);this.ring(s.x1,s.y1,u*(5+s.q*7),s.col);R.wh=Math.max(R.wh,.02+s.q*.05);this.shake(.12+s.q*.45);if(S){S.tray=.6;S.fy+=u*(.15+s.q*.6);}g.arrive&&g.arrive(s);for(let i=0;i<14;i++){const a=Math.random()*6.28,v=u*(4+Math.random()*12);this.add({k:'p',x:s.x1,y:s.y1,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,g:0,dr:4,w:u*(.6+Math.random()),col:'#fff0c0',l:.4,m:.4,a:0,va:4});}}}
    this.shots=this.shots.filter(s=>s.t<1);}
  pops(dt){const R=this.R;for(const p of this.pop){p.t+=dt;const q=p.t/p.d,i=Math.min(1,p.t/.13);let x=p.x,y=p.y,sc=(p.lv===2?lerp(2.1,1,ease(i)):lerp(1.6,1,ease(i)))*(1+q*.05),a=Math.min(1,i*2),f=0;
      if(p.h!=null&&!p.stay){f=clamp((p.t-p.h)/p.fly,0,1);if(f>0){const e=f*f,[dx,dy]=this.dest(p.l);x=lerp(p.x,dx,e);y=lerp(p.y,dy,e)-Math.sin(f*Math.PI)*p.l.u*1.6;sc*=lerp(1,.34,e);if(f>.8)a=(1-f)/.2;if(f>=1&&!p.hit){p.hit=1;const S=this.P[p.l.p.pid];if(S){S.bg=.2;S.nm={s:p.s.replace(/[！!]/g,''),t:1.1};}R.glow(dx,dy,p.l.u*3,'#ffd880',.8,1.3);}}}
      else{a=q>.75?(1-q)/.25:a;y-=q*p.sz*.35;}
      const c=p.col||(p.lv===2?'#fffbe0':p.lv===1?'#fff6d0':'#ffffff');
      if(p.lv===2&&f<.3){R.glow(p.x,p.y,p.sz*2.6*(1+q*.4),'#ffb84a',a*.4*(1-f/.3));for(let k=0;k<10;k++){const an=k*.628+this.t*.5;R.spr(R.trail,p.x-p.sz*.16,p.y-p.sz*3,p.sz*.32,p.sz*3,{ax:.5,ay:1,rot:an,add:1,col:'#ffd880',a:a*.22*(1-q)*(1-f/.3)});}}
      if(f>0&&f<1)R.glow(x,y,p.l.u*1.6,'#ffd880',.45,1.3);
      R.text(p.s,x,y,p.sz,{f:'d',col:c,c2:p.col?p.col:p.lv===2?'#ff9a2e':p.lv===1?'#ffc84a':'#ffe9b0',st:p.lv===2?'#8a1f3a':'#4a2050',lw:.24,sc,a,rot:-.045,max:(p.l?p.l.u*10.6*Math.max(.34,sc):1e9)});if(p.sub&&f<=0)R.text(p.sub,x,y+p.sz*.86,p.sz*.5,{st:'#4a2050',a,sc:lerp(1.3,1,i),max:(p.l?p.l.u*9.6:1e9)});}
    this.pop=this.pop.filter(p=>p.t<p.d||p.h!=null&&!p.stay&&!p.hit);}
  over(g,dt){const R=this.R,W=R.W,H=R.H,u=this.u,cx=W/2,cy=H*.44;const el=g.el;
    if(el<0){const n=Math.ceil(-el),f=1-(-el-Math.floor(-el));const q=1-(((-el)%1)+1)%1;if(n<=3){const sc=lerp(1.9,1,ease(Math.min(1,q/.22)));R.glow(cx,cy,u*8,'#2a1850',.0);R.spr(R.ring,cx-u*(4+q*3),cy-u*(4+q*3),u*(8+q*6),u*(8+q*6),{a:(1-q)*.8,add:.6});R.text(n,cx,cy,u*7,{f:'d',col:'#fffbe0',c2:'#ffb52e',st:'#6a2050',sc,a:Math.min(1,(1-q)*4)});}
      else{const a=Math.min(1,(-el-3)*3);R.rect(0,cy-u*3.2,W,u*6.4,'#1c1238',.72*a);R.text(g.intro[0],cx,cy-u*.9,u*2.5,{f:'d',st:'#6a2050',c2:'#ffd86a',a});R.text(g.intro[1],cx,cy+u*1.5,u*1.05,{a,col:'#e8e0ff'});}}
    else if(el<.75){const q=el/.75;R.text('スタート！',cx,cy,u*4.6,{f:'d',col:'#fffbe0',c2:'#ff9a2e',st:'#8a1f3a',sc:lerp(1.7,1,ease(Math.min(1,q*4)))*(1+q*.12),a:Math.min(1,(1-q)*3),rot:-.04});if(q<.1)this.ring(cx,cy,u*16,'#ffe9a0');}
    if(g.note){R.text(g.note,cx,H*.1+u*2.2,u*1.3,{f:'d',col:'#ffe9a0',st:'#6a2050',a:g.noteA,sc:1});}}
  // 題名や えらぶ画面で 人物を 大きく 立たせる
  stand(i,ex,x,y,h,o){const e=this.ch(i,ex);if(!e)return;const sc=h/770;this.R.spr(e.t,x-320*sc,y-h,640*sc,h,Object.assign({li:.3},o||{}));}
}
root.View=View;root.STAGES=STAGES;root.PCOLR=PCOL;root.PCOLS=PCOLS;
})(window);
