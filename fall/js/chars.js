// 10ぴきの 動物。頭の形は 1ぴきずつ べつ。目は 白目なしの 黒いつや目（白目に ひとみが 浮くと こわく見えるため）
// 顔は 低い位置に・少し横むき・線は 外がわを太く 右下を さらに太く。 (0,0)＝頭の まん中、足もと＝y 345
(function(root){'use strict';
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{const x=hx(a),y=hx(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const dk=(c,t)=>mix(c,'#4a2350',t),lt=(c,t)=>mix(c,'#fffaf0',t);const S=s=>new Path2D(s);
// 点を なめらかに つなぐ。3つ目が 1 なら とがった角
function curve(p,closed){const n=p.length,q=new Path2D(),g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];q.moveTo(p[0][0],p[0][1]);for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),k=.18;const t1=b[2]?[(c[0]-b[0])*.25,(c[1]-b[1])*.25]:[(c[0]-a[0])*k,(c[1]-a[1])*k],t2=c[2]?[(c[0]-b[0])*.25,(c[1]-b[1])*.25]:[(d[0]-b[0])*k,(d[1]-b[1])*k];q.bezierCurveTo(b[0]+t1[0],b[1]+t1[1],c[0]-t2[0],c[1]-t2[1],c[0],c[1]);}if(closed)q.closePath();return q;}
const sym=p=>{const m=p.slice(1,-1).reverse().map(([x,y,s])=>[-x,y,s]);return curve(p.concat(m),true);};
const el=(x,y,a,b,r)=>{const p=new Path2D();p.ellipse(x,y,a,b,r||0,0,7);return p;};
const LW=3.2;
// 形を ぬる：外の線（右下が 太い）→ 影の色 → ずらした 明るい色
function shape(c,p,col,ln,o){o=o||{};c.lineJoin=c.lineCap='round';c.strokeStyle=ln;const w=o.lw==null?LW:o.lw;if(w){c.lineWidth=w*2;c.stroke(p);c.save();c.translate(1.6,2.2);c.lineWidth=w*1.7;c.stroke(p);c.restore();}
  c.fillStyle=o.sh||dk(col,.17);c.fill(p);c.save();c.clip(p);c.translate(o.dx==null?-9:o.dx,o.dy==null?-11:o.dy);c.fillStyle=col;c.fill(p);c.restore();if(o.in){c.save();c.clip(p);o.in();c.restore();}}
// 手足：太い線で（先は まるい）。肩・こしの 方は 体に かくれる
function limb(c,pts,w,col,ln,tip){const p=curve(pts,false);c.lineCap=c.lineJoin='round';c.strokeStyle=ln;c.lineWidth=w+LW*2;c.stroke(p);c.save();c.translate(1.4,2);c.lineWidth=w+LW*1.7;c.stroke(p);c.restore();c.strokeStyle=dk(col,.17);c.lineWidth=w;c.stroke(p);c.strokeStyle=col;c.lineWidth=w*.72;c.save();c.translate(-w*.09,-w*.10);c.stroke(p);c.restore();
  if(tip){const a=pts[pts.length-2],b=pts[pts.length-1],an=Math.atan2(b[1]-a[1],b[0]-a[0]);c.save();c.translate(b[0],b[1]);c.rotate(an);c.strokeStyle=mix(ln,col,.15);c.lineWidth=2.6;c.beginPath();for(const s of[-1,1]){c.moveTo(w*.46,s*w*.15);c.lineTo(w*.24,s*w*.13);}c.stroke();c.restore();}}
// ---------- 10ぴき ----------
const C=[
 {name:'ポンタ',en:'たぬき',read:'のんびり、でも まけずぎらい',m:'#b98552',b:'#f7e3c0',d:'#6b4630',eye:'#3a2016',turn:12,tilt:-3,
  head:[[0,-116],[62,-108],[112,-62],[134,-6],[158,34,1],[130,42],[136,66,1],[96,84],[46,104],[0,108]],ear:'round',tail:'tanuki'},
 {name:'ミミ',en:'うさぎ',read:'おっとり。じつは いちばん 大きな連鎖を ねらう',m:'#fdf1ea',b:'#ffffff',d:'#f6a9b8',eye:'#5a1830',turn:-10,tilt:4,
  head:[[0,-108],[60,-100],[108,-58],[130,6],[128,58],[88,98],[40,112],[0,113]],ear:'rabbit',tail:'puff',girl:1},
 {name:'ケロ',en:'かえる',read:'げんき いっぱい。考えるより 先に 手が うごく',m:'#86cf52',b:'#f3f7cf',d:'#4f9a3c',eye:'#1c2a1c',turn:8,tilt:-2,
  head:[[0,-78],[40,-84],[92,-74],[142,-22],[158,30],[132,78],[70,104],[0,110]],ear:'frog',tail:''},
 {name:'ペン',en:'ペンギン',read:'れいせい。相手の 手を 見てから 返す',m:'#4a6299',b:'#ffffff',d:'#ffab3d',eye:'#16203c',turn:-12,tilt:2,
  head:[[0,-122],[64,-112],[112,-70],[134,-10],[130,46],[104,90],[50,112],[0,114]],ear:'crest',tail:''},
 {name:'モグ',en:'もぐら',read:'いつも ねむい。ほるのは だれよりも うまい',m:'#8f7fa8',b:'#e9dcec',d:'#ff9fae',eye:'#2a1c38',turn:10,tilt:-5,
  head:[[0,-104],[56,-98],[102,-62],[126,-8],[142,50],[112,94],[52,112],[0,114]],ear:'',tail:'',lid:.3},
 {name:'コン',en:'きつね',read:'いたずら好き。相手の こまる顔が 大好物',m:'#f2933f',b:'#fff6e6',d:'#6b3a2c',eye:'#3a1a10',turn:-14,tilt:6,
  head:[[0,-104],[58,-100],[106,-60],[130,-8],[170,40,1],[128,54],[126,78,1],[80,90],[34,112],[0,118]],ear:'fox',tail:'fox',slant:.12},
 {name:'ネネ',en:'ねこ',read:'つんと しているが、勝つと とても うれしそう',m:'#5b5274',b:'#f4eef6',d:'#ffc44d',eye:'#241a30',iris:'#ffcf52',turn:12,tilt:4,
  head:[[0,-100],[60,-98],[112,-62],[138,0],[146,36,1],[132,48],[130,72],[88,98],[40,108],[0,109]],ear:'cat',tail:'cat',slant:.13,girl:1},
 {name:'ガオ',en:'とら',read:'あつい男。ピンチほど 声が 大きくなる',m:'#ffbf47',b:'#fff7e4',d:'#5a3422',eye:'#3a1c10',turn:-8,tilt:-3,
  head:[[0,-114],[66,-108],[118,-66],[142,-6],[166,28,1],[140,44],[150,72,1],[102,94],[48,112],[0,115]],ear:'round',tail:'tiger',brow:1},
 {name:'メイ',en:'ひつじ',read:'やさしい お姉さん。気づくと 盤面が うまっている',m:'#fff6e2',b:'#f6d7bd',d:'#c99a6b',eye:'#3c2620',turn:10,tilt:-4,
  head:[[0,-70],[50,-70],[86,-40],[98,10],[88,64],[52,100],[0,110]],ear:'sheep',tail:'',girl:1},
 {name:'ロウ',en:'おおかみ',read:'口数は 少ない。一手も むだにしない',m:'#8696b3',b:'#f3f5fa',d:'#4c5877',eye:'#1a2438',turn:-13,tilt:3,
  head:[[0,-104],[56,-104],[104,-66],[128,-14],[174,20,1],[136,40],[156,70,1],[112,76],[92,98,1],[38,112],[0,118]],ear:'wolf',tail:'wolf',slant:.2,brow:1}];
C.forEach(ch=>{ch.ln=ch.line||dk(mix(ch.m,'#5a2f3a',.62),.30);});
// 毛の ふち（ぎざぎざの 帯）
function ruff(c,ch,col){const p=[];const n=7;for(let i=0;i<=n;i++){const t=i/n,a=Math.PI*(.06+.88*t),x=Math.cos(a)*92,y=98+Math.sin(a)*52;p.push([x,y,1]);if(i<n){const a2=Math.PI*(.06+.88*(t+.5/n));p.push([Math.cos(a2)*78,98+Math.sin(a2)*36]);}}p.push([-90,60],[90,60]);shape(c,curve(p,true),col,ch.ln,{dx:0,dy:-9});}
function tail(c,ch,ex){const up=ex==='w'||ex==='c'||ex==='z'?-34:ex==='l'?40:0;c.save();c.translate(58,268);c.rotate(up*Math.PI/180*.6);const ln=ch.ln;
  if(ch.tail==='fox'||ch.tail==='wolf'||ch.tail==='tanuki'){const p=curve([[0,20],[50,34],[104,6],[128,-52],[118,-112],[92,-150,1],[66,-96],[44,-50],[8,-28]],true);shape(c,p,ch.m,ln,{in(){const z=[[60,-96],[78,-82],[92,-98],[108,-80],[130,-92],[130,-170],[50,-170]].map((q,i)=>i<5?[q[0],q[1],1]:q);c.fillStyle=ch.tail==='fox'?ch.b:ch.d;c.fill(curve(z,true));if(ch.tail==='tanuki'){c.lineWidth=20;c.strokeStyle=ch.d;c.beginPath();c.moveTo(30,-60);c.quadraticCurveTo(90,-10,140,-40);c.stroke();}}});}
  if(ch.tail==='cat'||ch.tail==='tiger'){limb(c,[[-10,24],[52,36],[92,0],[86,-52],[108,-92]],24,ch.m,ln);if(ch.tail==='tiger'){c.strokeStyle=ch.d;c.lineWidth=11;c.lineCap='butt';for(const[a,b,x,y]of[[66,14,92,30],[78,-22,104,-14],[78,-58,102,-50]]){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();}c.lineCap='round';}}
  if(ch.tail==='puff')shape(c,el(38,20,34,32),'#ffffff',ln,{sh:'#eed6dc'});c.restore();}
function ears(c,ch,ex){const ln=ch.ln,dr=ex==='l'||ex==='p'?1:0,up=ex==='s'||ex==='w'?1:0;for(const s of[-1,1]){c.save();c.scale(s,1);const far=s*ch.turn<0?1:.93;
  if(ch.ear==='rabbit'){c.translate(46,-92);c.rotate((s>0?.10:.02)+dr*.95-up*.04);const bend=s>0&&!up;const o=bend?curve([[-26,20],[-32,-70],[-14,-138],[22,-168],[70,-150],[104,-104],[100,-84],[60,-104],[34,-104],[28,-60],[26,16]],true):curve([[-26,20],[-36,-80],[-22,-170],[2,-196],[26,-168],[34,-80],[24,16]],true);shape(c,o,ch.m,ln,{sh:'#efd5d2'});c.fillStyle=ch.d;c.fill(bend?curve([[-10,-4],[-16,-70],[2,-122],[10,-100],[10,-40],[8,-4]],true):curve([[-10,-4],[-17,-90],[-2,-166],[16,-90],[10,-4]],true));if(bend){c.strokeStyle=mix(ln,ch.m,.2);c.lineWidth=2.6;c.beginPath();c.moveTo(34,-104);c.quadraticCurveTo(14,-122,16,-140);c.stroke();}}
  else if(ch.ear==='fox'||ch.ear==='wolf'){c.translate(76,-70);c.rotate(.12+dr*.7-up*.06);c.scale(far,1);shape(c,curve([[-46,10],[-32,-56],[2,-120,1],[36,-64],[46,20]],true),ch.m,ln,{in(){c.fillStyle=ch.d;c.fill(curve([[-24,-74,1],[-6,-66],[8,-78,1],[24,-66],[44,-78,1],[10,-140],[-30,-130]],true));}});c.fillStyle=mix(ch.b,ch.m,.12);c.fill(curve([[-20,8],[-14,-40],[2,-78,1],[20,-40],[26,12]],true));c.strokeStyle=mix(ch.m,ch.b,.45);c.lineWidth=5;c.beginPath();c.moveTo(-14,10);c.lineTo(-4,-22);c.moveTo(2,10);c.lineTo(8,-16);c.stroke();}
  else if(ch.ear==='cat'){c.translate(78,-68);c.rotate(.16+dr*.6);c.scale(far,1);shape(c,curve([[-48,8],[-30,-48],[4,-96,1],[36,-46],[48,22]],true),ch.m,ln);c.fillStyle='#f4a9ba';c.fill(curve([[-20,4],[-10,-36],[4,-62,1],[20,-30],[26,10]],true));}
  else if(ch.ear==='round'){c.translate(90,-82);c.rotate(.3+dr*.5);shape(c,el(0,-8,38,40),ch.name==='ガオ'?ch.m:ch.d,ln);c.fillStyle=ch.name==='ガオ'?ch.b:ch.b;c.fill(el(-3,-4,20,22));}
  else if(ch.ear==='sheep'){c.translate(104,-6);c.rotate(.42+dr*.4);shape(c,curve([[-14,-18],[30,-22],[66,-2],[54,16],[14,20],[-14,14]],true),ch.b,ln);c.fillStyle='#f2a79c';c.fill(curve([[8,-6],[32,-8],[50,2],[32,10],[8,8]],true));}
  else if(ch.ear==='frog'){c.translate(74,-78);shape(c,el(0,0,46,46),ch.m,ln);}c.restore();}
  if(ch.ear==='crest')for(const[a,b]of[[-.5,34],[-.05,46],[.4,36]]){c.save();c.translate(0,-112);c.rotate(a);shape(c,curve([[-11,14],[-8,-b*.6],[3,-b,1],[11,14]],true),ch.m,ln);c.restore();}}
// ---------- 目 ----------
function eye(c,ch,s,ex){const f=ch.turn,near=s*f<0;let x=s*(ch.ex||60)+f*1.15,y=(ch.ey||20),k=near?1:.93;if(ch.ear==='frog'){x=s*72+f*.5;y=-80;}
  c.save();c.translate(x,y);c.scale(s*k,k);const ink=ch.eye,ln=ch.eye;c.lineCap=c.lineJoin='round';c.strokeStyle=ln;const dark=lum(ch.m)<.42&&ch.ear!=='frog'&&!ch.mask;
  if(ch.ear==='frog'){c.fillStyle='#fffdf4';c.fill(el(0,0,34,34));}
  if(ex==='w'){c.lineWidth=7.5;c.beginPath();c.moveTo(-17,7);c.quadraticCurveTo(0,-19,17,7);c.stroke();c.restore();return;}
  if(ex==='b'||ex==='l'){c.lineWidth=7;c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(0,ex==='l'?14:13,17,ex==='l'?4:0);c.stroke();if(ch.girl){c.lineWidth=4;c.beginPath();c.moveTo(16,1);c.lineTo(24,-1);c.stroke();}c.restore();return;}
  const big=ex==='s'?1.13:1,rx=(ch.ear==='frog'?26:21.5)*big,ry=(ch.ear==='frog'?28:27.5)*big;
  const sl=ex==='s'?0:(ex==='z'?ch.slant||0:0)+(ex==='z'?.34:0)-(ex==='p'?.42:0),ld=ex==='s'?0:(ch.lid||0)*(ex==='z'||ex==='c'?.55:1)+(ex==='z'?.18:0);
  const e=el(0,0,rx,ry);const top=-ry+ry*2*ld*.62+(sl>0?ry*Math.min(.2,sl*.7):0);const cut=new Path2D();cut.moveTo(-40,top+(-40)*-sl*.0+sl*-40*-0);// まぶたの線： 鼻の側が 下がる＝きりっ
  const yi=top+sl*22,yo=top-sl*22;const vis=new Path2D();vis.moveTo(-40,yi+sl*14);vis.lineTo(40,yo-sl*14);vis.lineTo(40,60);vis.lineTo(-40,60);vis.closePath();
  c.save();c.clip(vis);if(ch.iris){c.fillStyle=ch.iris;c.fill(el(0,0,rx+3,ry+1));c.lineWidth=5;c.stroke(el(0,0,rx+3,ry+1));c.fillStyle=ink;c.fill(el(0,1,rx*.74,ry*.84));}
  else{c.fillStyle=ink;c.fill(e);c.save();c.clip(e);c.fillStyle=mix(ink,mix(ch.m,'#ff9a6a',.35),.42);c.fill(el(0,ry*.86,rx*.82,ry*.48));c.restore();}
  c.restore();
  if(sl!==0||ld>0){c.lineWidth=6.5;c.beginPath();const w=rx+4;const at=q=>yi+(yo-yi)*(q+22)/44;c.moveTo(-w+3,at(-w)+1);c.quadraticCurveTo(0,at(0)-3,w,at(w));c.stroke();}
  if(ch.slant&&ex!=='z'&&ex!=='p'&&ex!=='s'&&!ch.girl){c.lineWidth=5;c.beginPath();c.moveTo(rx-4,-ry*.62);c.lineTo(rx+7,-ry*.86);c.stroke();}
  if(ch.girl){c.lineWidth=4.5;c.beginPath();c.moveTo(rx-2,-ry*.42);c.lineTo(rx+9,-ry*.66);c.moveTo(rx,-ry*.06);c.lineTo(rx+10,-ry*.18);c.stroke();}
  // つや：光は いつも 左上（左右で 向きを そろえる）
  c.fillStyle='#fff';const hy=Math.max(-ry*.38,top+9);c.fill(el(-6*s,hy,7.6*big,8.8*big));c.globalAlpha=.85;c.fill(el(7*s,ry*.42,3.8,3.8));c.restore();}
const lum=h=>{const[a,b,d]=hx(h);return(a*.3+b*.59+d*.11)/255;};
function brows(c,ch,ex){const f=ch.turn;const set={n:[0,0],b:[0,0],c:[-5,-.10],z:[7,.42],s:[-13,-.12],p:[-2,-.46],w:[-6,-.12],l:[2,-.42]}[ex]||[0,0];if(!ch.brow&&!['z','s','p','l'].includes(ex))return;if(ch.ear==='frog')return;const y=-24+set[0]-(ch.slant?4:0);for(const s of[-1,1]){c.save();c.translate(s*60+f*1.1,y);c.scale(s,1);c.rotate(-set[1]*1);c.fillStyle=ch.brow?ch.d:mix(ch.ln,ch.m,.1);const w=ch.brow?1.25:.85;c.fill(curve([[-17*w,3],[-6*w,-5*w],[9*w,-5*w],[18*w,1,1],[8*w,4*w],[-8*w,5*w]],true));c.restore();}}
// ---------- 口もと ----------
function mouth(c,ch,ex,mx,my,o){o=o||{};const ln=ch.ln,w=o.w||1;c.lineCap=c.lineJoin='round';c.strokeStyle=ln;c.lineWidth=4.2;const open=(a,h)=>{const p=new Path2D();p.moveTo(mx-a,my);p.quadraticCurveTo(mx-a*.5,my+7,mx,my+2);p.quadraticCurveTo(mx+a*.5,my+7,mx+a,my);p.bezierCurveTo(mx+a*.95,my+h*.9,mx+a*.4,my+h,mx,my+h);p.bezierCurveTo(mx-a*.4,my+h,mx-a*.95,my+h*.9,mx-a,my);p.closePath();c.fillStyle='#8a2b3c';c.fill(p);c.save();c.clip(p);c.fillStyle='#ff8f8f';c.fill(el(mx,my+h*.98,a*.72,h*.42));if(o.fang){c.fillStyle='#fff';c.fill(S(`M${mx+a*.42} ${my-2}l${a*.36} 0l${-a*.16} 13Z`));}c.restore();c.stroke(p);};
  if(ex==='w')return open(27*w,36);if(ex==='c')return open(20*w,24);
  if(ex==='s'){const p=el(mx,my+13,9*w,12);c.fillStyle='#8a2b3c';c.fill(p);c.stroke(p);return;}
  c.beginPath();if(ex==='p'){c.moveTo(mx-20*w,my+9);c.quadraticCurveTo(mx-13*w,my,mx-6*w,my+8);c.quadraticCurveTo(mx,my+14,mx+7*w,my+7);c.quadraticCurveTo(mx+13*w,my+1,mx+20*w,my+9);}
  else if(ex==='l'){c.moveTo(mx-15*w,my+13);c.quadraticCurveTo(mx,my-1,mx+15*w,my+13);}
  else if(ex==='z'){c.moveTo(mx-16*w,my+5);c.quadraticCurveTo(mx+4,my+15,mx+24*w,my-5);}
  else{c.moveTo(mx-19*w,my+1);c.quadraticCurveTo(mx-10*w,my+12,mx,my+1);c.quadraticCurveTo(mx+10*w,my+12,mx+19*w,my+1);}c.stroke();
  if(o.fang&&(ex==='z'||ex==='n')){c.fillStyle='#fff';const f=S(`M${mx+9*w} ${my+8}l11 -3l-3 12Z`);c.lineWidth=2.4;c.fill(f);c.stroke(f);}}
function nose(c,x,y,w,h,col){const p=curve([[x-w,y-h*.4],[x,y-h*.7],[x+w,y-h*.4],[x+w*.35,y+h*.6],[x,y+h*.8],[x-w*.35,y+h*.6]],true);c.fillStyle=col;c.fill(p);c.fillStyle='rgba(255,255,255,.55)';c.fill(el(x-w*.32,y-h*.32,w*.3,h*.18));}
function wool(c,ch,list,o){const u=new Path2D();const ln=ch.ln;c.lineWidth=LW*2;c.strokeStyle=ln;for(const[x,y,r]of list)c.stroke(el(x,y,r,r));c.save();c.translate(1.5,2);for(const[x,y,r]of list)c.stroke(el(x,y,r,r));c.restore();c.fillStyle='#ecd6bd';for(const[x,y,r]of list)c.fill(el(x,y,r,r));c.fillStyle=ch.m;for(const[x,y,r]of list)c.fill(el(x-r*.13,y-r*.16,r*.9,r*.9));c.strokeStyle='#dcc0a2';c.lineWidth=3;for(const[x,y,r,q]of list)if(q){c.beginPath();c.arc(x-r*.05,y,r*.5,q,q+3);c.stroke();}}
// ---------- 頭 ----------
function head(c,ch,ex){const ln=ch.ln,f=ch.turn,nm=ch.name;ears(c,ch,ex);
  if(nm==='メイ')wool(c,ch,[[-92,-34,46],[92,-34,46],[-104,26,40],[104,26,40],[-60,-84,50],[60,-84,50],[0,-100,54]]);
  const H=sym(ch.head);shape(c,H,nm==='メイ'?ch.b:ch.m,ln,{sh:nm==='ミミ'?'#efd5d2':nm==='メイ'?'#e6b99c':null,in(){
    if(nm==='ポンタ'){c.fillStyle=ch.b;c.fill(curve([[f,-34],[f+40,-52],[f+100,-46],[f+128,0],[150,60],[90,120],[-90,120],[-150,60],[f-128,0],[f-100,-46],[f-40,-52]],true));c.fillStyle=ch.m;c.fill(curve([[f-26,-130],[f+26,-130],[f+20,-20],[f+13,34],[f-13,34],[f-20,-20]],true));c.fillStyle=ch.d;for(const s of[-1,1])c.fill(curve([[f+s*28,14],[f+s*46,-20],[f+s*92,-16],[f+s*120,24],[f+s*136,58],[f+s*90,58],[f+s*46,46]],true));}
    if(nm==='コン'||nm==='ロウ'){c.fillStyle=ch.b;c.fill(curve([[f*1.6,30],[f+34,46],[f+64,40],[f+104,34],[190,20],[180,130],[-180,130],[-190,20],[f-104,34],[f-64,40],[f-34,46]],true));if(nm==='ロウ'){c.fillStyle=ch.d;c.fill(curve([[f-30,-120],[f,-96],[f+30,-120],[f+16,-50],[f,-14,1],[f-16,-50]],true));}}
    if(nm==='ネネ'){c.fillStyle=ch.b;c.fill(curve([[f*1.4,16],[f+30,44],[f+64,64],[f+40,124],[f-40,124],[f-64,64],[f-30,44]],true));}
    if(nm==='ガオ'){c.fillStyle=ch.b;c.fill(curve([[f,44],[f+44,40],[f+84,60],[150,70],[120,130],[-120,130],[-150,70],[f-84,60],[f-44,40]],true));for(const s of[-1,1])c.fill(el(f+s*60,-12,34,24));c.fillStyle=ch.d;c.fill(curve([[f-9,-130],[f+9,-130],[f+3,-62,1],[f-3,-62]],true));for(const s of[-1,1]){c.fill(curve([[f+s*30,-124],[f+s*46,-120],[f+s*30,-66,1],[f+s*24,-70]],true));c.fill(curve([[s*160,-22],[s*160,-2],[s*108,4,1],[s*108,0]],true));c.fill(curve([[s*170,48],[s*170,66],[s*112,50,1],[s*112,46]],true));}}
    if(nm==='ペン'){c.fillStyle=ch.b;c.fill(curve([[f*1.3,-22],[f+34,-54],[f+82,-44],[f+106,6],[f+92,70],[f+44,124],[f-44,124],[f-92,70],[f-106,6],[f-82,-44],[f-34,-54]],true));}
    if(nm==='モグ'){c.fillStyle=ch.b;c.fill(curve([[f,24],[f+44,34],[f+72,66],[f+50,124],[f-50,124],[f-72,66],[f-44,34]],true));}
    if(nm==='ケロ'){c.fillStyle=ch.b;c.fill(curve([[-190,46],[-90,40],[f,30],[90,40],[190,46],[150,140],[-150,140]],true));}}});
  if(nm==='ケロ'){c.fillStyle=ch.m;c.fill(el(-74,-70,43,40));c.fill(el(74,-70,43,40));}
  // ほほ
  const ck=c.createRadialGradient(0,0,0,0,0,1);ck.addColorStop(0,'rgba(255,120,110,.62)');ck.addColorStop(.55,'rgba(255,120,110,.40)');ck.addColorStop(1,'rgba(255,120,110,0)');c.save();c.clip(H);for(const s of[-1,1]){c.save();c.translate(s*(nm==='ケロ'?112:nm==='メイ'?66:96)+f*.9,nm==='ケロ'?42:56);c.scale(27,17);c.fillStyle=ck;c.fill(el(0,0,1,1));c.restore();}c.restore();
  if(nm==='メイ'){ch.ex=44;ch.ey=22;}for(const s of[-1,1])eye(c,ch,s,ex);if(nm!=='ケロ')brows(c,ch,ex);
  const nx=f*1.7,nk='#3f2630';
  if(nm==='ペン'){const op=ex==='c'||ex==='w'||ex==='s';if(op){shape(c,curve([[nx-18,46],[nx+18,46],[nx+12,68],[nx,76],[nx-12,68]],true),'#e8792f',ln,{lw:2.6});c.fillStyle='#8a2b3c';c.fill(curve([[nx-13,46],[nx+13,46],[nx+7,60],[nx-7,60]],true));}shape(c,curve([[nx-27,40],[nx-10,26],[nx+10,26],[nx+27,40],[nx+8,52],[nx,56],[nx-8,52]],true),ch.d,ln,{dx:-3,dy:-5,lw:2.8});}
  else if(nm==='モグ'){mouth(c,ch,ex,nx*.9,74,{w:.8});shape(c,el(nx*1.1,42,25,19),ch.d,ln,{sh:'#e5788c',dx:-4,dy:-5,lw:2.8});c.fillStyle='rgba(255,255,255,.75)';c.fill(el(nx*1.1-8,35,7,4));}
  else if(nm==='ケロ'){c.fillStyle=ch.ln;c.fill(el(f*1.5-7,8,2.6,3.6));c.fill(el(f*1.5+7,8,2.6,3.6));const y=40;if(ex==='c'||ex==='w'||ex==='s'||ex==='l'||ex==='p')mouth(c,ch,ex,f*1.4,y,{w:ex==='w'?1.7:1.5});else{c.lineWidth=4.4;c.strokeStyle=ln;c.lineCap='round';c.beginPath();c.moveTo(f-64,y-6);c.quadraticCurveTo(f*1.4,y+26,f+68,y-6);c.stroke();}}
  else if(nm==='ミミ'||nm==='メイ'){nose(c,nx,45,8.5,7,nm==='ミミ'?'#ee7f95':'#b8695a');mouth(c,ch,ex,nx,56,{w:.78});if(nm==='ミミ'&&(ex==='c'||ex==='w')){c.fillStyle='#fff';c.fill(S(`M${nx-6} 58h12v9q-6 3 -12 0Z`));}}
  else{const y=nm==='コン'||nm==='ロウ'?52:46;nose(c,nx*1.05,y,nm==='ガオ'?15:nm==='ネネ'?8.5:12.5,nm==='ネネ'?6.5:9.5,nm==='ガオ'?'#d9726a':nm==='ネネ'?'#ef8a9c':nk);mouth(c,ch,ex,nx,y+(nm==='ネネ'?10:14),{w:nm==='ネネ'?.85:1,fang:nm==='ガオ'||nm==='ネネ'||nm==='ロウ'});if(nm==='ネネ'||nm==='ガオ'){c.strokeStyle=nm==='ネネ'?'#cfc4dc':mix(ln,ch.m,.35);c.lineWidth=2.8;for(const s of[-1,1])for(const q of[0,1]){c.beginPath();c.moveTo(s*100+f,54+q*14);c.quadraticCurveTo(s*126+f,50+q*16,s*(150+q*-4)+f*.4,48+q*24);c.stroke();}}}
  if(nm==='メイ'){wool(c,ch,[[-52,-62,30,2.2],[52,-62,30,3.6],[-16,-58,32,2.8],[20,-66,32,3.2]]);for(const s of[-1,1]){c.save();c.translate(s*92,-66);c.scale(s,1);const h=curve([[-20,8],[-4,-26],[34,-34],[60,-8],[52,28],[26,34,1],[34,12],[26,-2],[8,2],[-2,22]],true);shape(c,h,ch.d,ln,{in(){c.strokeStyle=dk(ch.d,.28);c.lineWidth=3.4;for(const[a,b,x,y]of[[6,-28,12,4],[28,-36,24,0],[50,-26,34,4],[62,0,36,14]]){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();}}});c.restore();}}
  if(nm==='ポンタ'){c.save();c.translate(-10,-112);c.rotate(-.22);shape(c,curve([[0,8,1],[-32,-14],[-28,-50],[0,-78,1],[30,-50],[32,-14]],true),'#7fc45a','#3b6a34',{dx:-6,dy:-6});c.strokeStyle='#3b6a34';c.lineWidth=3;c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(-4,-24,0,-58);c.moveTo(-1,-18);c.lineTo(14,-32);c.moveTo(-1,-18);c.lineTo(-15,-30);c.stroke();c.restore();}
  if(nm==='ミミ'){c.save();c.translate(-60,-94);c.rotate(-.35);for(const s of[-1,1])shape(c,curve([[0,0],[s*18,-20],[s*42,-24],[s*44,18],[s*18,16]],true),'#ff8ea4',ln,{dx:-3,dy:-5,lw:2.8});shape(c,el(0,-1,10,11),'#ffb3c1',ln,{dx:-2,dy:-3,lw:2.6});c.restore();}
  if(nm==='モグ'){shape(c,curve([[-108,-52],[-98,-112],[-46,-150],[10,-154],[66,-140],[104,-100],[110,-52],[50,-68],[0,-72],[-50,-68]],true),'#f3c23c',ln,{});shape(c,curve([[-126,-50],[-60,-72],[0,-77],[60,-72],[126,-50],[118,-36],[60,-54],[0,-60],[-60,-54],[-118,-36]],true),'#e0a427',ln,{dx:0,dy:-6});shape(c,el(f*1.6,-108,25,24),'#8c8298',ln,{lw:2.8});c.fillStyle='#fff3b8';c.fill(el(f*1.6-1,-109,17,16));c.fillStyle='#fff';c.fill(el(f*1.6-6,-114,6,5));}
  if(nm==='ガオ'){c.save();c.clip(H);c.restore();const b=curve([[-141,-34],[-80,-62],[0,-72],[80,-62],[141,-34],[140,-58],[80,-88],[0,-98],[-80,-88],[-140,-58]],true);shape(c,b,'#e8503f',ln,{dx:-4,dy:-6});}
  if(ex==='s'||ex==='p'){c.save();c.translate(132,-70);shape(c,curve([[0,-24,1],[15,2],[10,18],[0,22],[-10,18],[-15,2]],true),'#a9e2fb','#4d8fb8',{lw:2.4,dx:-3,dy:-4});c.restore();}
  if(ex==='l'&&nm!=='ケロ')for(const s of[-1,1])shape(c,curve([[s*62+f-2,34,1],[s*62+f+9,52],[s*62+f,62],[s*62+f-10,52]],true),'#a9e2fb','#4d8fb8',{lw:2,dx:-2,dy:-3});}
// ---------- 体 ----------
const ARM={n:[[-64,150],[-92,186],[-88,226]],c:[[-64,146],[-104,164],[-128,136]],z:[[-64,148],[-110,176],[-78,204]],s:[[-70,150],[-126,140],[-160,96]],p:[[-60,150],[-84,184],[-46,196]],w:[[-70,150],[-138,96],[-168,20]],l:[[-64,156],[-88,200],[-82,252]]};ARM.b=ARM.n;
const ARM2={c:[[64,146],[96,182],[92,220]],z:[[64,146],[118,150],[142,112]]};
function body(c,ch,ex){const ln=ch.ln,nm=ch.name,col=nm==='メイ'?ch.m:ch.m,leg=nm==='ペン'?ch.d:nm==='メイ'?ch.b:['コン','ポンタ','ロウ'].includes(nm)?ch.d:ch.m;
  for(const s of[-1,1])shape(c,curve([[s*14,312],[s*20,294],[s*56,294],[s*76,318],[s*78,342],[s*46,348],[s*16,346]],true),leg,ln,{dx:-3,dy:-7});
  const B=sym([[0,70],[52,82],[80,140],[98,210],[96,276],[66,320],[0,330]]);
  if(nm==='メイ')wool(c,ch,[[-60,130,44],[60,130,44],[-78,196,48],[78,196,48],[-64,262,50],[64,262,50],[0,280,56],[0,200,84],[0,130,60],[-30,236,30,2.4],[34,200,30,3.4],[-24,170,28,2.8],[36,262,26,2.2]]);
  else shape(c,B,col,ln,{sh:nm==='ミミ'?'#efd5d2':null,in(){c.fillStyle=ch.b;if(nm!=='ミミ')c.fill(curve([[ch.turn*.5,120],[44+ch.turn*.5,136],[64+ch.turn*.4,210],[54+ch.turn*.4,286],[0,316],[-54+ch.turn*.4,286],[-64+ch.turn*.4,210],[-44+ch.turn*.5,136]],true));if(nm==='ガオ'){c.fillStyle=ch.d;for(const s of[-1,1])for(const y of[176,214,252])c.fill(curve([[s*110,y-8],[s*110,y+8],[s*66,y+2,1],[s*66,y-1]],true));}}});
  c.strokeStyle=mix(ln,leg,.15);c.lineWidth=2.8;for(const s of[-1,1])for(const q of[-1,1]){c.beginPath();c.moveTo(s*48+q*10,346);c.lineTo(s*48+q*9,335);c.stroke();}
  // 首もとの 小物（1ぴき 1つ）
  if(nm==='ペン'||nm==='ロウ'||nm==='ポンタ'){const k={ペン:'#ef5f62',ロウ:'#c9404a',ポンタ:'#3f9a76'}[nm];if(nm!=='ポンタ')shape(c,curve([[34,120],[66,118],[84,166],[76,212],[52,200,1],[40,208]],true),dk(k,.08),ln,{dx:-4,dy:-6});shape(c,curve([[-76,94],[-40,118],[0,126],[40,118],[76,94],[84,120],[46,146],[0,154],[-46,146],[-84,120]],true),k,ln,{dx:-3,dy:-8});if(nm==='ポンタ')shape(c,curve([[-34,140],[0,148],[34,140],[4,196,1],[-4,196]],true),k,ln,{dx:-3,dy:-6});}
  if(nm==='コン'||nm==='ネネ'){const k=nm==='コン'?'#d8434a':'#ff7fa0';shape(c,curve([[-72,98],[-36,118],[0,124],[36,118],[72,98],[76,112],[38,134],[0,140],[-38,134],[-76,112]],true),k,ln,{dx:0,dy:-5,lw:2.8});shape(c,el(4,146,17,17),'#ffd35a',ln,{dx:-4,dy:-5,lw:2.8});c.strokeStyle='#8a5a20';c.lineWidth=3;c.beginPath();c.moveTo(-11,146);c.lineTo(19,146);c.moveTo(4,147);c.lineTo(4,157);c.stroke();}
  if(nm==='ケロ'){shape(c,curve([[-74,96],[-38,120],[0,127],[38,120],[74,96],[88,128],[44,156],[0,160],[-44,156],[-88,128]],true),'#ffcf4a',ln,{dx:0,dy:-7});c.fillStyle='#fff';for(const[x,y]of[[-46,136],[-8,143],[34,138]])c.fill(el(x,y,5,5));}
  if(nm==='ミミ'){shape(c,curve([[-74,96],[-38,120],[0,127],[38,120],[74,96],[92,132],[60,164],[30,150],[0,172],[-30,150],[-60,164],[-92,132]],true),'#9cc6f0',ln,{dx:0,dy:-7});}
  if(nm==='メイ'){shape(c,el(6,140,15,15),'#ffd35a',ln,{dx:-4,dy:-5,lw:2.8});c.strokeStyle='#8a5a20';c.lineWidth=3;c.beginPath();c.moveTo(-7,140);c.lineTo(19,140);c.stroke();}
  if(nm==='モグ')for(const s of[-1,1]){limb(c,[[s*44,92],[s*52,140],[s*44,190]],15,'#5a86c4',ln);}
  if(ex!=='w'&&ex!=='s')arms(c,ch,ex);}
function arms(c,ch,ex,front){const ln=ch.ln,nm=ch.name,col=nm==='メイ'?ch.b:nm==='ペン'?ch.m:['コン','ロウ','ポンタ'].includes(nm)?ch.d:ch.m,L=ARM[ex]||ARM.n,R=ARM2[ex]||L.map(([x,y])=>[-x,y]);
  for(const p of[L,R]){if(nm==='ペン'){const[a,b,d]=p,s=Math.sign(b[0]);const dx=d[0]-a[0],dy=d[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*19,ny=dx/l*19;shape(c,curve([[a[0]-nx,a[1]-ny],[b[0]-nx*1.1,b[1]-ny*1.1],[d[0],d[1],1],[b[0]+nx*.9-dx*.1,b[1]+ny*.9-dy*.1],[a[0]+nx,a[1]+ny]],true),ch.m,ln,{dx:-4,dy:-6});}
    else limb(c,p,nm==='モグ'?38:32,col,ln,true);if(nm==='モグ'){const[,b,d]=p,an=Math.atan2(d[1]-b[1],d[0]-b[0]);c.save();c.translate(d[0],d[1]);c.rotate(an);for(const q of[-1,0,1])shape(c,curve([[10,q*12-6],[34,q*14,1],[10,q*12+6]],true),'#fff1d8',ln,{lw:2.2,dx:-2,dy:-2});c.restore();}}}
function draw(c,i,ex,o){const ch=C[i%C.length];ex=ex||'n';c.save();const hop=ex==='w'?-22:0;c.translate(0,hop);c.save();c.translate(0,345);c.scale(1.02,.80);c.translate(0,-345);tail(c,ch,ex);body(c,ch,ex);c.restore();
  const t=(ch.tilt+({c:-2,z:4,s:-3,p:4,w:-5,l:7}[ex]||0))*Math.PI/180,dy={l:20,p:8,s:-8,w:-4}[ex]||0;c.translate(0,146+dy);c.rotate(t);c.scale(1.14,1.14);c.translate(0,-98);head(c,ch,ex);c.restore();if(ex==='w'||ex==='s'){c.save();c.translate(0,hop+345);c.scale(1.02,.8);c.translate(0,-345);arms(c,ch,ex);c.restore();}}
root.CHARS=C;root.drawChar2=draw;root.CHEX=['n','b','c','z','s','p','w','l'];
})(window);
