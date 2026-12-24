/* 勝敗を決める計算だけ。描画・音・時計・乱数は使わない（あとでオンラインにするとき 両方の端末で同じ結果にするため）。
   長さは 1/1000 m の整数、時間は 1/60 秒のコマ。状態 S は JSON にできる物だけで持つ。 */
export const L=1,R=2,U=4,D=8,P1=16,P2=32,P3=64,SP=128,TH=256,IM=512,PA=1024,AS=2048;
export const WALL=4300,ROUND=99*60,BAR=1000,DMAX=6000,SLV=10000,SMAX=30000;
const BODY=390,GRAV=17;

/* su 出るまで／ac 当たる時間／re スキ／oh 当てたあとの有利／ob ガードされたあとの有利／dmg／kb 押す強さ
   box 前x0,x1・高さy0,y1／mv 前に進む[から,まで,速さ]／inv 無敵[から,まで]／kd ふっとばす[横,縦]
   lv 'l'=しゃがみガードだけ 'o'=立ちガードだけ／c 必殺でキャンセルできる／ch 弱の連打がつながる／multi[回数,間] */
const COMMON={
 im:{n:'インパクト',su:26,ac:3,re:35,oh:0,ob:-3,dmg:800,kb:150,box:[200,1450,700,1750],mv:[8,26,42],kd:[120,170],big:1},
 rv:{n:'ガード反撃',su:18,ac:3,re:26,oh:0,ob:-6,dmg:500,kb:150,box:[100,1400,500,1700],mv:[4,18,35],inv:[0,21],kd:[130,170],big:1}};
export const CH=[
 {key:'hayato',name:'ハヤト',kind:'人間',hp:10000,walk:45,back:32,jx:60,desc:'飛び道具と対空技。間合いを取って戦う',
  mv:{...COMMON,
   l:{n:'ジャブ',su:4,ac:3,re:7,oh:4,ob:-1,dmg:300,kb:24,box:[200,960,1050,1600],c:1,ch:1},
   m:{n:'中段突き',su:7,ac:4,re:13,oh:5,ob:-1,dmg:600,kb:34,box:[200,1120,900,1550],c:1,mv:[2,7,22]},
   h:{n:'まわしげり',su:11,ac:4,re:19,oh:3,ob:-4,dmg:850,kb:52,box:[200,1300,900,1700],mv:[4,11,24],c:1,big:1},
   dl:{n:'下段こづき',su:5,ac:3,re:8,oh:3,ob:-2,dmg:250,kb:22,box:[200,950,0,500],lv:'l',c:1,ch:1},
   dm:{n:'下段げり',su:8,ac:3,re:17,oh:3,ob:-4,dmg:550,kb:30,box:[200,1230,0,450],lv:'l',c:1},
   dh:{n:'足ばらい',su:9,ac:3,re:24,oh:0,ob:-11,dmg:900,kb:50,box:[200,1330,0,450],lv:'l',kd:[25,130],big:1},
   jl:{n:'とびひざ',su:4,ac:18,re:0,oh:0,ob:0,dmg:300,kb:30,box:[-200,650,-100,900],lv:'o',air:1},
   jh:{n:'とびげり',su:8,ac:9,re:0,oh:0,ob:0,dmg:800,kb:45,box:[0,900,-200,900],lv:'o',air:1,big:1},
   n:{n:'気合い弾',cmd:'236',su:14,ac:1,re:32,oh:0,ob:0,dmg:700,sp:1,kb:60,proj:[72,24,18]},
   f:{n:'疾風突き',cmd:'214',su:14,ac:8,re:20,oh:0,ob:-8,dmg:1000,kb:90,sp:1,box:[200,1150,850,1500],mv:[7,22,120],kd:[85,190],big:1},
   d:{n:'昇り拳',cmd:'623',su:5,ac:12,re:36,oh:0,ob:-25,dmg:1200,kb:60,sp:1,box:[0,850,700,2300],inv:[0,8],mv:[3,9,45],kd:[45,310],lift:270,big:1},
   s1:{n:'大気合い砲',su:10,ac:30,re:36,oh:0,ob:-18,dmg:400,sp:1,sa:1,kb:30,box:[300,6500,800,1650],inv:[0,12],multi:[5,6],kd:[90,170],beam:1},
   s2:{n:'疾風連撃',su:9,ac:44,re:34,oh:0,ob:-20,dmg:430,sp:1,sa:2,kb:60,box:[150,1250,600,1800],inv:[0,14],mv:[4,50,62],multi:[7,6],kd:[60,260]},
   s3:{n:'奥義・天昇拳',su:7,ac:10,re:60,oh:0,ob:-40,dmg:4000,sp:1,sa:3,kb:80,box:[0,1250,300,2400],inv:[0,18],mv:[2,12,85],kd:[60,360],lift:300,big:1}}},
 {key:'tora',name:'ガオウ',kind:'動物（トラ）',hp:10000,walk:58,back:40,jx:76,desc:'足が速く、近づくと強い。飛び道具はない',
  mv:{...COMMON,
   l:{n:'ひっかき',su:4,ac:3,re:7,oh:5,ob:0,dmg:300,kb:20,box:[200,940,950,1600],c:1,ch:1},
   m:{n:'逆ひっかき',su:6,ac:4,re:12,oh:6,ob:1,dmg:600,kb:26,box:[200,1100,900,1600],c:1,mv:[1,6,48]},
   h:{n:'両づめ',su:10,ac:4,re:18,oh:4,ob:-3,dmg:900,kb:45,box:[200,1220,700,1800],mv:[2,10,45],c:1,big:1},
   dl:{n:'足づめ',su:4,ac:3,re:8,oh:4,ob:-1,dmg:250,kb:18,box:[200,900,0,500],lv:'l',c:1,ch:1},
   dm:{n:'地はい爪',su:7,ac:4,re:14,oh:4,ob:-2,dmg:550,kb:28,box:[200,1200,0,450],lv:'l',mv:[2,7,40],c:1},
   dh:{n:'すべり爪',su:11,ac:8,re:20,oh:0,ob:-12,dmg:900,kb:40,box:[200,1150,0,450],lv:'l',mv:[3,19,70],kd:[25,130],big:1},
   jl:{n:'空ひっかき',su:4,ac:18,re:0,oh:0,ob:0,dmg:300,kb:26,box:[-100,750,0,1000],lv:'o',air:1},
   jh:{n:'空両づめ',su:7,ac:9,re:0,oh:0,ob:0,dmg:800,kb:40,box:[0,950,-200,1100],lv:'o',air:1,big:1},
   n:{n:'みだれ爪',cmd:'236',su:10,ac:26,re:18,oh:2,ob:-5,dmg:230,kb:26,sp:1,box:[200,1150,700,1700],mv:[4,36,40],multi:[5,5],kd:[50,170]},
   f:{n:'とびかかり',cmd:'214',su:17,ac:14,re:14,oh:0,ob:-3,dmg:1100,kb:70,sp:1,box:[0,950,200,1500],mv:[8,31,130],kd:[80,200],lift:190,big:1},
   d:{n:'ほえ返し',cmd:'623',su:6,ac:6,re:36,oh:0,ob:-24,dmg:1200,kb:130,sp:1,box:[-700,1000,0,2300],inv:[0,9],kd:[110,240],big:1},
   s1:{n:'爪あらし',su:8,ac:32,re:30,oh:0,ob:-16,dmg:400,sp:1,sa:1,kb:30,box:[100,1300,400,1900],inv:[0,12],mv:[3,38,55],multi:[5,6],kd:[80,200]},
   s2:{n:'連続とびかかり',su:12,ac:40,re:30,oh:0,ob:-15,dmg:600,sp:1,sa:2,kb:50,box:[0,1200,0,2000],inv:[0,20],mv:[4,50,95],multi:[5,8],kd:[70,260]},
   s3:{n:'奥義・百獣咬み',su:8,ac:10,re:60,oh:0,ob:-40,dmg:4000,sp:1,sa:3,kb:80,box:[0,1400,0,2000],inv:[0,18],mv:[2,12,125],kd:[90,280],big:1}}}
];
export const THROW={su:5,ac:3,re:23,range:1020,dmg:1200};
const ROUTE={l:['l','l','n'],m:['m','dm','f'],h:['h','f','s1']};      // アシスト（おしながら連打）の れんぞく技

const nf=(c,x,f)=>({c,x,y:0,vx:0,vy:0,f,hp:CH[c].hp,dg:DMAX,bo:0,st:'idle',t:0,mv:'',n:0,conn:0,stun:0,jd:0,cmb:0,jug:0,
  buf:'',bk:0,bd:0,bt:0,prev:0,used:0,dealt:0,lh:-999,pw:100,od:0,arm:0,rb:0,rt:'',ri:0,rq:0,h:[],dt:0,dd:0});
export function newMatch(c0,c1,need=2,training=0){const S={fr:0,need,tr:training,win:[0,0],rd:0,ev:[],f:[],sg:[0,0]};S.cs=[c0,c1];round(S);return S}
function round(S){S.rd++;S.ph='intro';S.pt=0;S.stop=0;S.time=ROUND;S.last=-1;S.pr=[];S.f=[nf(S.cs[0],-1200,1),nf(S.cs[1],1200,-1)]}
const set=(p,st)=>{p.st=st;p.t=0};
const FREE={idle:1,walkF:1,walkB:1,crouch:1};
export const isFree=p=>!!FREE[p.st];
const ev=(S,k,o)=>S.ev.push({k,...o});
const pay=(S,i,n)=>{const p=S.f[i];if(S.tr)return;p.dg-=n;if(p.dg<=0){p.dg=0;if(!p.bo){p.bo=1;ev(S,'burn',{i,x:p.x,y:1200})}}};
const sgain=(S,i,n)=>{S.sg[i]=Math.min(SMAX,S.sg[i]+n)};
const can=(p,n)=>!p.bo&&p.dg>=n;
export const tot=(p)=>{const m=CH[p.c].mv[p.mv];return m.su+m.ac+m.re};

/* 向きの入力を 前=6 後=4 下=2 のテンキーで おぼえ、コマンドを読む */
const pad=(i,f)=>{const x=(i&R?1:0)-(i&L?1:0),y=(i&U?1:0)-(i&D?1:0);return 5+x*f+y*3};
function motion(h,fr){const has=(seq,win)=>{let k=seq.length-1,t=fr;for(let i=h.length-1;i>=0&&k>=0;i--){const s=h[i];if(fr-s[1]>win&&i<h.length-1)break;if(seq[k].includes(s[0])){k--}}return k<0};
  if(has([[6],[2,3],[3,6]],18)&&has([[6],[2],[3]],18))return'd';
  if(has([[2],[3],[6]],16))return'n';
  if(has([[2],[1],[4]],16))return'f';return''}

function start(S,i,mv,o={}){const p=S.f[i],m=CH[p.c].mv[mv];p.mv=mv;p.n=0;p.hitn=0;p.conn=0;p.arm=0;p.pw=o.pw||100;p.od=o.od||0;set(p,'atk');p.buf='';p.bt=0;if(!m.air)p.vx=0;
  if(!o.keep)p.rt='';
  if(m.sa){S.sg[i]-=S.tr?0:m.sa*SLV;S.stop=m.sa===3?46:32;ev(S,'super',{i,lv:m.sa,n:m.n,x:p.x,y:1200})}
  else ev(S,m.sp||mv==='im'||mv==='rv'?'sp':'sw',{i,mv,big:!!m.big,od:p.od,n:m.n})}

/* おぼえたボタンを 技にする。cancel＝当てた技のとちゅう */
function act(S,i,cancel){const p=S.f[i],b=p.buf,dir=p.bd,fwd=p.f>0?R:L,bk=p.f>0?L:R;if(!b)return false;
  if(b==='sa'){const lv=dir&D?3:dir&bk?2:1;if(S.sg[i]>=lv*SLV||S.tr){start(S,i,'s'+lv);return true}p.buf='sp'}
  if(p.buf==='sp'||p.buf==='od'||p.bk){const kind=p.bk||(dir&D?'d':dir&fwd||dir&bk?'f':'n');let od=p.buf==='od'||p.bod;
    if(od&&!can(p,1))od=0;if(od)pay(S,i,2*BAR);
    start(S,i,kind,{pw:(p.bk?100:80)+(od?25:0),od:od?1:0});return true}
  if(cancel)return false;
  if(b==='im'){if(can(p,BAR)){pay(S,i,BAR);start(S,i,'im');return true}p.buf='';return false}
  if(b==='th'){p.buf='';p.conn=0;p.vx=0;set(p,'throw');ev(S,'sw',{i});return true}
  if(b==='l'||b==='m'||b==='h'){if(p.bas){p.rt=b;p.ri=0;start(S,i,b,{keep:1})}else start(S,i,(dir&D?'d':'')+b);return true}
  return false}
function control(S,i,inp){const p=S.f[i],c=CH[p.c],fwd=p.f>0?R:L,bk=p.f>0?L:R;
  p.rb=0;if(act(S,i,false))return;
  if(inp&PA&&can(p,BAR/2)){pay(S,i,BAR/2);p.vx=0;p.ps=0;set(p,'parry');return}
  if(p.dd){const d=p.dd;p.dd=0;set(p,d>0?'dashF':'dashB');ev(S,'jump',{i,x:p.x});return}
  if(inp&U){p.jd=inp&fwd?1:inp&bk?-1:0;p.vx=0;set(p,'pre');return}
  const st=inp&D?'crouch':inp&fwd&&!(inp&bk)?'walkF':inp&bk&&!(inp&fwd)?'walkB':'idle';
  if(p.st!==st)set(p,st);
  p.vx=st==='walkF'?c.walk*p.f:st==='walkB'?-c.back*p.f:0}

const NOHURT={down:1,up:1,thrown:1,ko:1,tech:1,win:1};
function hurt(p){ // やられ判定 [x0,x1,y0,y1]
  if(NOHURT[p.st])return null;
  if(p.st==='fly')return p.jug<2?[p.x-420,p.x+420,p.y+100,p.y+1100]:null;
  if(p.st==='dashB'&&p.t<0)return null;
  if(p.st==='atk'){const m=CH[p.c].mv[p.mv];if(m.inv&&p.t>=m.inv[0]&&p.t<m.inv[1]||p.od&&p.mv==='d'&&p.t<12)return null;
    if(p.mv[0]==='d'&&p.mv.length===2)return[p.x-330,p.x+330,p.y,p.y+1100]}
  if(p.st==='crouch'||p.st==='block'&&p.lo)return[p.x-330,p.x+330,0,1050];
  return[p.x-300,p.x+300,p.y+(p.y>0?300:0),p.y+1650]}
const wallNear=(p,dir)=>dir>0?p.x>WALL-900:p.x<-WALL+900;

function applyHit(S,ai,di,m,opt){const a=S.f[ai],d=S.f[di],pj=!!opt.pj,dir=opt.dir||a.f,hx=opt.x,hy=opt.y,inp=d.prev;
  const rest=pj?m.hs:Math.max(1,tot(a)-a.t),last=!m.multi||a.n>=m.multi[0];
  let dmg=Math.floor(m.dmg*(opt.pw||a.pw)/100);const ig=m.sa?0:1;
  // インパクトの がまん（2発まで。超必殺には まける）
  if(d.st==='atk'&&d.mv==='im'&&d.arm<2&&d.t<29&&!m.sa){d.arm++;d.hp=Math.max(1,d.hp-Math.floor(dmg/2));if(!pj)a.conn=1;S.stop=8;ev(S,'armor',{i:di,x:hx,y:hy});return}
  // パリィ（はじめの2コマなら ジャスト）
  if(d.st==='parry'&&!(m.sa===3)){const just=d.t<=2;if(!pj)a.conn=1;d.dg=Math.min(DMAX,d.dg+(just?800:400));d.ps=1;
    if(just){d.hot=1;if(!pj&&a.y<=0){a.vx=0}set(d,'idle');S.stop=26}else{S.stop=7;d.vx=dir*Math.floor(m.kb*.5)}
    ev(S,'parry',{i:di,x:hx,y:hy,just});sgain(S,di,300);return}
  // ガード：相手と反対の向き。下段は しゃがみ、とび技は 立ちだけ
  const away=dir>0?R:L,free=FREE[d.st]||d.st==='block',high=m.lv==='o',low=m.lv==='l',cr=!!(inp&D);
  if(free&&d.y<=0&&inp&away&&!(low&&!cr)&&!(high&&cr)){
    if(!pj)a.conn=1;set(d,'block');d.lo=cr?1:0;d.f=-dir;d.stun=Math.max(6,rest+(m.air?8:pj?m.ob:(m.multi&&!last)?8-rest+6:m.ob+(a.rb||0))+(d.bo?4:0));
    d.vx=dir*Math.floor(m.kb*.9);S.stop=m.multi?4:m.big?10:7;
    if(d.bo){if(m.sp||a.mv==='im')d.hp=Math.max(0,d.hp-Math.floor(dmg/4))}else pay(S,di,m.sa?1200:Math.floor(dmg*.55));
    sgain(S,ai,ig*Math.floor(dmg*.5));
    if(a.mv==='im'&&!pj){d.vx=dir*170;if(wallNear(d,dir)){set(d,d.bo?'break':'splat');d.stun=d.bo?150:62;ev(S,'splat',{i:di,x:d.x,y:1100})}}
    ev(S,'block',{i:di,x:hx,y:hy,big:!!m.big});return}
  // 当たった
  if(!pj)a.conn=2;
  const HS={hit:1,fly:1,break:1,splat:1,crumple:1},was=!!HS[d.st];if(!was){d.cmb=0;d.dealt=0;d.jug=0}d.cmb++;
  const inAtk=d.st==='atk'||d.st==='throw'||d.st==='parry'||d.st==='rush',dm=d.st==='atk'?CH[d.c].mv[d.mv]:null;
  const pc=inAtk&&!was&&(d.st==='parry'||(dm?d.t>=dm.su+dm.ac:d.t>8)),cc=inAtk&&!was;
  let sc=d.cmb<=2?100:Math.max(m.sa?50:20,110-(d.cmb-1)*10);if(a.rb)sc=Math.floor(sc*.85);
  dmg=Math.max(1,Math.floor(dmg*sc*(cc?120:100)/10000));
  d.hp=Math.max(0,d.hp-dmg);d.dealt+=dmg;d.lh=S.fr;sgain(S,ai,ig*dmg);sgain(S,di,Math.floor(dmg*.6));
  if(pc&&!S.tr)d.dg=Math.max(0,d.dg-500);a.dg=a.bo?a.dg:Math.min(DMAX,a.dg+120);
  if(d.st==='fly')d.jug+=m.multi&&!last?0:1;
  d.f=-dir;S.stop=m.multi&&!last?5:m.sa?18:m.sp||m.big?12:m.dmg>=550?10:7;
  const air=d.y>0||d.st==='fly',adv=pj?m.oh:m.oh+(pc?4:cc?2:0)+(a.rb||0);
  if(d.hp<=0){d.vx=dir*75;d.vy=210;d.y=Math.max(d.y,1);set(d,'fly');S.stop=22}
  else if(!pj&&a.mv==='im'&&!air&&(a.arm||pc)){set(d,'crumple');d.stun=95;d.vx=0}
  else if(!pj&&a.mv==='im'&&!air&&wallNear(d,dir)){set(d,'splat');d.stun=70;d.vx=dir*170;ev(S,'splat',{i:di,x:d.x,y:1100})}
  else if(m.kd&&last||air&&!(m.multi&&!last)){const k=m.kd||[45,150];d.vx=dir*k[0];d.vy=k[1];d.y=Math.max(d.y,1);set(d,'fly')}
  else if(air){d.vy=60;d.vx=dir*30;set(d,'fly')}
  else{set(d,'hit');d.stun=m.multi&&!last?m.multi[1]+12:m.air?20:rest+adv;d.vx=dir*m.kb;d.lo=hy<550?1:0}
  ev(S,'hit',{i:di,x:hx,y:hy,dmg,big:!!m.big||m.sa&&last,sp:!!m.sp,cc,pc,cmb:d.cmb,ko:d.hp<=0,sa:m.sa||0})}

function advance(S,i,inp){const p=S.f[i],o=S.f[1-i],c=CH[p.c],fwd=p.f>0?R:L;p.t++;
  switch(p.st){
   case'pre':if(p.t>=4){p.vy=323;p.vx=p.jd*c.jx*p.f;p.y=1;p.used=0;set(p,'jump');ev(S,'jump',{i,x:p.x})}break;
   case'jump':if(!p.used&&(p.buf==='l'||p.buf==='m'||p.buf==='h')&&!p.bk){p.used=1;start(S,i,p.buf==='l'?'jl':'jh')}else if(p.buf&&(p.bk||p.buf.length>1)&&p.y>300)p.buf='';break;
   case'dashF':p.vx=p.t<14?115*p.f:0;if(p.t>=19){p.vx=0;set(p,'idle')}break;
   case'dashB':p.vx=p.t<15?-85*p.f:0;if(p.t>=23){p.vx=0;set(p,'idle')}break;
   case'parry':p.vx=Math.trunc(p.vx*.8);if(p.t%2===0&&!p.ps)pay(S,i,12);
     if(p.dt&fwd&&p.t>1&&can(p,BAR)){pay(S,i,BAR);set(p,'rush');ev(S,'rush',{i,x:p.x})}
     else if(p.bo||p.t>=12&&!(inp&PA)){if(p.ps||p.bo||p.t>=100000){set(p,'idle')}else set(p,'recov')}
     if(p.t>30)p.ps=0;break;
   case'recov':p.vx=0;if(p.t>=16)set(p,'idle');break;
   case'rush':p.vx=125*p.f;p.rb=4;if(p.t>=4&&p.buf&&act(S,i,false)){if(p.st==='atk')p.rb=4;break}if(p.t>=24){p.vx=0;p.rb=0;set(p,'idle')}break;
   case'atk':{const m=c.mv[p.mv],T=m.su+m.ac+m.re;if(m.air)break;
     p.vx=m.mv&&p.t>=m.mv[0]&&p.t<m.mv[1]&&!(p.conn&&!m.multi)?m.mv[2]*p.f:p.y>0?Math.trunc(p.vx*.9):p.rb&&p.t<8?40*p.f:0;
     if(m.lift&&p.t===m.su){p.vy=m.lift;p.y=Math.max(p.y,1)}
     if(m.proj&&p.t===m.su&&!S.pr.some(q=>q.o===i))S.pr.push({o:i,x:p.x+p.f*650,y:1150,vx:(m.proj[0]+(p.od?26:0))*p.f,pw:p.pw,hp:p.od?2:1,cd:0,od:p.od,t:0});
     if(m.multi&&p.t>=m.su&&(p.t-m.su)%m.multi[1]===0&&p.n<m.multi[0]){p.n++;p.hitn=0}
     if(p.conn&&!m.sa&&p.t>=m.su&&p.mv!=='im'&&p.mv!=='rv'){
       if(p.rt&&p.buf===p.rt&&p.bas){const nx=ROUTE[p.rt][p.ri+1];if(nx&&!(c.mv[nx].sa&&S.sg[i]<SLV&&!S.tr)){p.ri++;const r=p.rt;start(S,i,nx,{pw:c.mv[nx].sp&&!c.mv[nx].sa?80:100,keep:1});p.rt=r;break}}
       if(p.buf==='sa'&&(m.c||m.sp)&&act(S,i,true))break;
       if(m.c&&(p.buf==='sp'||p.buf==='od'||p.bk&&p.buf)&&act(S,i,true))break;
       if(m.c&&p.rq>0&&can(p,BAR)){p.rq=0;pay(S,i,3*BAR);set(p,'rush');ev(S,'rush',{i,x:p.x});break}
       if(m.ch&&(p.buf==='l')&&!p.bas&&p.t>=m.su+2){start(S,i,p.bd&D?'dl':'l');break}}
     if(p.t>=T&&p.y<=0){p.vx=0;p.rb=0;set(p,'idle')}break}
   case'throw':if(p.t>=THROW.su+THROW.ac+THROW.re+(p.conn?14:0))set(p,'idle');
     if(p.conn&&p.t===28){const back=inp&(p.f>0?L:R);if(back){p.f=-p.f}const dm=Math.floor(THROW.dmg*(o.pt?170:100)/100);o.x=p.x+p.f*600;o.vx=p.f*85;o.vy=200;o.y=700;o.hp=Math.max(0,o.hp-dm);o.jug=9;o.dealt=dm;o.cmb=1;o.lh=S.fr;set(o,'fly');S.stop=12;sgain(S,i,1200);ev(S,'hit',{i:1-i,x:o.x,y:900,dmg:dm,big:true,thr:1,cmb:1,pc:!!o.pt,ko:o.hp<=0})}
     break;
   case'thrown':if(p.t<10&&p.buf==='th'&&!p.pt){p.buf='';for(const q of[p,o]){set(q,'tech');q.vx=-q.f*95;q.conn=0}ev(S,'tech',{x:(p.x+o.x)/2,y:1200})}
     else if(o.st!=='throw')set(p,'idle');else{p.x=o.x+o.f*620;p.vx=0}break;
   case'tech':p.vx=Math.trunc(p.vx*.88);if(p.t>=20){p.vx=0;set(p,'idle')}break;
   case'block':if(p.buf==='im'&&p.bd&fwd&&can(p,2*BAR)){pay(S,i,2*BAR);start(S,i,'rv');break}
   case'hit':case'break':case'splat':case'crumple':p.vx=Math.trunc(p.vx*.86);if(p.t>=p.stun){p.vx=0;set(p,'idle')}break;
   case'down':p.vx=Math.trunc(p.vx*.8);if(p.hp>0&&p.t>=24)set(p,'up');break;
   case'up':if(p.t>=22)set(p,'idle');break;
   case'land':if(p.t>=3)set(p,'idle');break;}
  if(!p.bo){if(p.dg<DMAX&&p.st!=='parry'&&p.st!=='block'&&p.st!=='rush')p.dg=Math.min(DMAX,p.dg+(p.st==='walkF'?7:5))}
  else{p.dg+=7;if(p.dg>=DMAX){p.dg=DMAX;p.bo=0;ev(S,'burnend',{i})}}
  if(FREE[p.st]){p.cmb=0;p.jug=0;
    if(o.st!=='thrown')p.f=o.x===p.x?p.f:o.x>p.x?1:-1;
    if(S.ph==='fight')control(S,i,inp);else{p.vx=0;if(p.st!=='idle')set(p,'idle')}}
  p.x+=p.vx;
  if(p.y>0||p.vy>0){p.y+=p.vy;p.vy-=GRAV;
    if(p.y<=0){p.y=0;p.vy=0;
      if(p.st==='fly'){set(p,'down');ev(S,'fall',{i,x:p.x})}
      else if(p.st==='jump'||p.st==='atk'&&CH[p.c].mv[p.mv].air){p.vx=0;set(p,'land');ev(S,'land',{i,x:p.x})}
      else if(p.st==='atk')ev(S,'land',{i,x:p.x})}}}

const hitBox=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];
function collide(S){const hits=[];
  for(let i=0;i<2;i++){const p=S.f[i],o=S.f[1-i];
    if(p.st==='atk'){const m=CH[p.c].mv[p.mv];
      if(m.box&&p.t>=m.su&&p.t<m.su+m.ac&&!(m.multi?p.hitn:p.conn)){
        const b=m.box,x0=p.f>0?p.x+b[0]:p.x-b[1],x1=p.f>0?p.x+b[1]:p.x-b[0],H=[x0,x1,p.y+b[2],p.y+b[3]],h=hurt(o);
        if(h&&hitBox(H,h))hits.push([i,1-i,m,{x:Math.trunc((Math.max(x0,h[0])+Math.min(x1,h[1]))/2),y:Math.trunc((Math.max(H[2],h[2])+Math.min(H[3],h[3]))/2)}])}}
    else if(p.st==='throw'&&!p.conn&&p.t>=THROW.su&&p.t<THROW.su+THROW.ac){
      if(Math.abs(p.x-o.x)<=THROW.range&&o.y<=0&&(FREE[o.st]||o.st==='atk'||o.st==='parry'||o.st==='recov'||o.st==='rush'||o.st==='throw'&&!o.conn)&&hurt(o)){
        p.conn=1;o.vx=0;const tk=o.st==='throw';o.pt=o.st==='parry'?1:0;o.f=-p.f;set(o,'thrown');if(tk){o.buf='th';o.bk='';o.bt=9}ev(S,'grab',{i,x:o.x,y:1200})}}}
  for(const h of hits){if(h[2].multi)S.f[h[0]].hitn=1;applyHit(S,...h)}
  for(const q of S.pr){q.t++;q.x+=q.vx;if(q.cd>0)q.cd--;const o=S.f[1-q.o],h=hurt(o),m=CH[S.f[q.o].c].mv.n;
    if(h&&!q.cd&&hitBox([q.x-230,q.x+230,q.y-230,q.y+230],h)){q.hp--;q.cd=8;if(q.hp<=0)q.dead=1;
      applyHit(S,q.o,1-q.o,{...m,hs:q.hp>0?m.proj[1]+8:m.proj[1],ob:m.proj[2]-m.proj[1]},{x:q.x,y:q.y,dir:Math.sign(q.vx),pw:q.pw,pj:1})}
    if(Math.abs(q.x)>WALL+1500)q.dead=1}
  if(S.pr.length===2&&Math.abs(S.pr[0].x-S.pr[1].x)<400){const k=Math.min(S.pr[0].hp,S.pr[1].hp);S.pr.forEach(q=>{q.hp-=k;if(q.hp<=0)q.dead=1});ev(S,'block',{x:Math.trunc((S.pr[0].x+S.pr[1].x)/2),y:1150,big:true})}
  S.pr=S.pr.filter(q=>!q.dead);
  const[a,b]=S.f,solid=p=>p.st!=='down'&&p.st!=='fly'&&p.st!=='thrown'&&p.y<900;
  const push=w=>{if(!solid(a)||!solid(b))return;const dx=b.x-a.x,ov=BODY*2-Math.abs(dx);if(ov<=0)return;const s=dx>=0?1:-1;
    if(!w){const h=Math.ceil(ov/2);a.x-=s*h;b.x+=s*h}else if(Math.abs(a.x)===WALL)b.x+=s*ov;else a.x-=s*ov};
  // 壁ぎわで攻めているとき：押せないぶん 攻めた側が下がる
  for(let i=0;i<2;i++){const d=S.f[i],o=S.f[1-i];if((d.st==='hit'||d.st==='block')&&d.y<=0&&o.y<=0&&d.vx&&Math.abs(d.x)>=WALL-10&&Math.sign(d.vx)===Math.sign(d.x))o.x-=d.vx}
  push(0);for(const p of S.f)p.x=Math.max(-WALL,Math.min(WALL,p.x));push(1);
  const far=Math.abs(a.x-b.x)-6200;if(far>0)for(const p of S.f)p.x-=Math.sign(p.x-(p===a?b:a).x)*Math.ceil(far/2)}

function read(S,i,inp){const p=S.f[i],e=inp&~p.prev;p.dt=e;p.prev=inp;p.dd=0;
  const d=pad(inp,p.f),h=p.h;if(!h.length||h[h.length-1][0]!==d){
    // 同じ向きを すばやく2回＝ダッシュ
    if((d===6||d===4)&&h.length>=2&&h[h.length-1][0]===5&&h[h.length-2][0]===d&&S.fr-h[h.length-2][1]<14)p.dd=d===6?1:-1;
    h.push([d,S.fr]);if(h.length>10)h.shift()}
  // 当たって止まっている間は 先行入力の時間を へらさない
  if(!S.stop){if(p.bt>0&&--p.bt===0)p.buf='';if(p.rq>0)p.rq--}
  if(inp&PA&&inp&(p.f>0?R:L)&&(e&PA||e&(p.f>0?R:L)))p.rq=8;
  if(S.ph!=='fight')return;
  const atk=e&(P1|P2|P3);let b='';
  if(e&IM||e&(P2|P3)&&(inp&P2)&&(inp&P3)&&!(inp&P1))b='im';
  else if(e&TH||atk&&(inp&P1)&&(inp&P2))b='th';
  else if(e&(SP|P3)&&inp&SP&&inp&P3)b='sa';
  else if(e&SP)b=inp&AS?'od':'sp';
  else if(atk)b=e&P3?'h':e&P2?'m':'l';
  if(b){p.buf=b;p.bd=inp&15;p.bt=8;p.bas=inp&AS?1:0;p.bk=b.length===1&&!p.bas?motion(h,S.fr):'';p.bod=0}}

export function step(S,in0,in1){S.fr++;S.ev=[];const I=[in0|0,in1|0];read(S,0,I[0]);read(S,1,I[1]);
  if(S.stop>0){S.stop--;return S}
  S.pt++;
  if(S.ph==='intro'){if(S.pt===1)ev(S,'ready',{rd:S.rd});if(S.pt>=66){S.ph='fight';S.pt=0;ev(S,'go',{})}}
  else if(S.ph==='fight'){if(!S.tr)S.time--}
  else if(S.ph==='ko'){
    if(S.pt===110&&S.last>=0){const p=S.f[S.last];if(p.y<=0&&p.hp>0)set(p,'win')}
    if(S.pt>=200){if(S.win[0]>=S.need||S.win[1]>=S.need){S.ph='over';S.pt=0;S.champ=S.win[0]===S.win[1]?-1:S.win[0]>S.win[1]?0:1;ev(S,'over',{w:S.champ})}else round(S);return S}
    if(S.pt<66&&S.pt%3)return S}
  else if(S.ph==='over')return S;
  advance(S,0,I[0]);advance(S,1,I[1]);
  if(S.ph==='fight'){collide(S);
    if(S.tr){S.sg=[SMAX,SMAX];for(const p of S.f)if(S.fr-p.lh>60&&FREE[p.st]||p.hp<=0)p.hp=CH[p.c].hp}
    else{const[a,b]=S.f,k=a.hp<=0||b.hp<=0;
     if(k||S.time<=0){const ra=a.hp*CH[b.c].hp,rb=b.hp*CH[a.c].hp;S.last=ra===rb?-1:ra>rb?0:1;
      if(S.last<0){S.win[0]++;S.win[1]++}else S.win[S.last]++;
      S.ph='ko';S.pt=0;S.pr=[];ev(S,'ko',{w:S.last,time:!k,perfect:S.last>=0&&S.f[S.last].hp===CH[S.f[S.last].c].hp})}}}
  return S}

/* COM。考えには乱数を使ってよい（COM を動かす端末だけが考えて、入力として渡す） */
export function newCpu(lv){return{lv,t:0,keep:0,seen:-1,hot:0}}
export function cpu(S,i,m,rnd=Math.random){const p=S.f[i],o=S.f[1-i];if(S.ph!=='fight')return 0;
  const fwd=p.f>0?R:L,bk=p.f>0?L:R,d=Math.abs(p.x-o.x),lv=m.lv,q=[.25,.6,.88][lv],zoner=p.c===0,free=isFree(p);
  const om=o.st==='atk'?CH[o.c].mv[o.mv]:null,delay=[17,9,4][lv],id=S.fr-o.t;
  const near=om&&om.box&&o.t<om.su+om.ac&&d<om.box[1]+900,shot=S.pr.some(z=>z.o!==i&&Math.abs(z.x-p.x)<1300);
  if((near&&o.t>=Math.min(delay,om.su-1)||shot)&&(free||p.st==='block')&&m.seen!==(near?id:-7)){m.seen=near?id:-7;
    if(rnd()<q){const low=om&&om.lv==='l';m.keep=bk|(low&&rnd()<q||!om?.air&&rnd()<.6?D:0);m.t=18+rnd()*8|0;
      if(near&&o.mv==='im'&&p.dg>BAR&&!p.bo&&rnd()<q)return IM;
      if(rnd()<[0,.08,.18][lv]&&p.dg>2500){m.keep=PA;m.t=14}}}
  if(!shot&&!near)m.seen=m.seen===-7?-1:m.seen;
  if(p.st==='block'&&lv===2&&p.dg>4000&&!p.bo&&rnd()<.006)return IM|fwd;
  if(p.st==='atk'&&p.conn===2){if(m.hot!==p.mv){m.hot=p.mv;if(rnd()<[.2,.6,.92][lv]){
      if(S.sg[i]>=SMAX&&rnd()<.6)return SP|P3|D;const c=CH[p.c].mv[p.mv];if(c.ch&&rnd()<.5)return P1;if(c.c)return S.sg[i]>=SLV&&S.sg[i]<2*SLV&&rnd()<.25?SP|P3:SP|(rnd()<.8?fwd:0)|(p.dg>4500&&rnd()<.4?AS:0)}}}
  else m.hot=0;
  if(o.y>700&&o.st!=='fly'&&d<1350&&free&&rnd()<[.01,.05,.2][lv])return SP|D;
  if(om&&!om.air&&o.t>om.su+om.ac&&d<1400&&free&&rnd()<[.04,.15,.4][lv])return d<1000?P2:SP|fwd;
  if(m.t-->0)return m.keep;
  m.t=[26,15,8][lv]+rnd()*14|0;const r=rnd();
  if(p.st==='jump'||p.st==='pre'){m.t=2;return d<1500&&p.vy<0?P3:0}
  if(d>2100){m.keep=zoner?(r<.45?0:r<.78?fwd:bk):r<.72?fwd:r<.9?fwd|U:bk;
    if(zoner&&r<.38){m.t+=14;return SP}if(!zoner&&r>.66&&d<3200)return SP|fwd;if(r>.97&&p.dg>3000){m.t=4;m.keep=PA|fwd;return PA}}
  else if(d>1250){m.keep=r<.48?fwd:r<.66?bk:r<.76?fwd|U:0;if(r>.96&&p.dg>2500)return IM;if(r>.88)return SP|(zoner&&rnd()<.5?0:fwd);if(r>.76)return rnd()<.5?P2|D:P3}
  else{m.keep=r<.3?bk|(rnd()<.6?D:0):0;if(r>=.3){if(o.st==='parry'||r>.86)return TH;return r<.5?P1:r<.64?P1|D:r<.77?P2:r<.83?P2|D:P3}}
  return m.keep}
