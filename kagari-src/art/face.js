// 顔。4人とも 同じ組み立て（斜め右むき）で、目の形・眉・輪郭だけを 人ごとに変える。表情が変わっても 輪郭と 目の位置は 動かない
import {shape,line,path,ell,mixh,al,samp} from './paint.js';
// 表情：u 上まぶたの下がり / d 下まぶたの上がり / b 眉[内の上下, 外の上下] / m 口 / px 視線
export const EX={n:{u:.1,d:.02,b:[0,0],m:'line'},fight:{u:.2,d:.08,b:[9,-3],m:'set'},atk:{u:.13,d:.08,b:[13,-5],m:'shout'},hurt:{u:.45,d:.35,b:[-6,8],m:'grit',c:1},smile:{u:.06,d:.10,b:[-3,-2],m:'smile'},joy:{u:1,d:0,b:[-6,-3],m:'open',arc:1},down:{u:1,d:0,b:[-5,6],m:'line'},blink:{u:1,d:0,b:[0,0],m:'line'},half:{u:.55,d:.03,b:[0,0],m:'line'},calm:{u:.25,d:.02,b:[-2,1],m:'smile'}};
export function face(g,o,ex='n'){const E=EX[ex]||EX.n,sk=o.skin||'#ffe3d0',ss=o.skinS||'#e8a596';
 const jw=o.jaw||0;
 shape(g,[[-80,-52],[-80,4],[-71,41-jw],[-46,71-jw*.5],[-10,91],[14,95],[33,87],[57,62-jw*.4],[72,36],[68,13],[71,-14],[70,-54],[40,-106],[-44,-106]],{c:sk,s:ss,d:9,hl:.35,soft:2,lc:mixh(ss,'#4a1830',.55),in(g){ // 前髪の落とす影
   g.save();g.filter='blur(3px)';g.fillStyle=al(ss,.62);g.fill(path([[-90,-120],[90,-120],[84,-22],[58,-10],[34,-20],[6,-8],[-22,-20],[-50,-4],[-72,-16],[-90,10]]));g.restore();
   // 頬
   const bl=(x,y,a,b)=>{const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,al('#ff7f6e',.42));r.addColorStop(1,al('#ff7f6e',0));g.save();g.translate(x,y);g.scale(a,b);g.fillStyle=r;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};bl(-42,48,25,12);bl(55,45,16,10);
   if(ex==='hurt'||ex==='atk')for(const x of[-46,-38,-30])line(g,[[x+5,46],[x,55]],1.6,al('#e0604e',.7));
  }});
 const near=[-23,18,o.ew||29,o.eh||30],far=[43,17,(o.ew||29)*.72,(o.eh||30)*.98];
 eye(g,near,o,E,1);eye(g,far,o,E,-1);
 // 眉
 const bc=o.brow||mixh(o.hair,'#000000',.15),bw=o.bw||6;const by=-22+(o.by||0);
 line(g,[[-2,by+3+E.b[0]],[-24,by-4+(E.b[0]+E.b[1])*.35],[-52,by+4+E.b[1]]],bw,bc,{a:.55,b:.08,pk:.3});line(g,[[30,by+3+E.b[0]],[46,by-3+(E.b[0]+E.b[1])*.35],[64,by+4+E.b[1]]],bw*.85,bc,{a:.55,b:.08,pk:.35});
 // 鼻は 小さな影だけ
 line(g,[[28,46],[31,49.5],[28,51.5]],2.1,mixh(ss,'#7a2a38',.45),{a:.1,b:.1});
 mouth(g,E.m,o)}
function eye(g,[x,y,w,h],o,E,sd){const lash=o.lash||'#2a1420',f=sd; // f=1 手前の目（外は左）
 const X=u=>x-u*w*f; // u=1 が 目じり
 const cl=E.u>=1;const tilt=o.tilt||0; // つり目 +
 if(cl){const dn=E.arc?-1:1;line(g,[[X(-1),y+6],[X(-.2),y+6+dn*9],[X(.6),y+6+dn*7],[X(1.12),y+4-tilt*4]],5.2,lash,{a:.2,b:.15,pk:.6});for(const u of[.75,1])line(g,[[X(u),y+6+dn*4],[X(u+.22),y+9+dn*3]],2.4,lash,{a:.7,b:.05});return}
 const top=y-h*(1-E.u*1.15),bot=y+h*(.86-E.d*1.2);
 const up=[[X(-.98),y-h*.05],[X(-.70),top+h*.26],[X(-.1),top],[X(.55),top+h*.12-tilt*3],[X(1),y-h*.10-tilt*7]];const lo=[[X(.82),y+h*.42-tilt*3],[X(.2),bot],[X(-.55),bot-2],[X(-.94),y+h*.40]];
 const P=path([...up.map((p,i)=>i===0||i===4?[...p,1]:p),...lo]);
 g.save();g.fillStyle='#fffaf6';g.fill(P);g.clip(P);
 // 白目の上の影
 g.save();g.filter='blur(1.6px)';g.fillStyle='rgba(150,110,150,.55)';g.fill(path([[X(-1.4),top-14],[X(1.4),top-14],[X(1.4),top+h*.36],[X(0),top+h*.26],[X(-1.4),top+h*.42]]));g.restore();
 // 虹彩
 const lk=o.look??.12;const ix=x+lk*w+(sd<0?-1:0),iy=y+h*(.02+E.u*.12),iw=w*(sd>0?.78:.84),ih=h*.86;const I=ell(ix,iy,iw,ih);const c=o.eye;const gr=g.createLinearGradient(0,iy-ih,0,iy+ih);gr.addColorStop(0,mixh(c[0],'#120818',.55));gr.addColorStop(.42,c[0]);gr.addColorStop(.78,c[1]);gr.addColorStop(1,mixh(c[1],'#ffffff',.35));g.fillStyle=gr;g.fill(I);
 g.save();g.clip(I);
 g.save();g.filter='blur(1.2px)';g.fillStyle=al(mixh(c[1],'#ffffff',.5),.85);g.fill(path([[ix-iw*.8,iy+ih*.35],[ix,iy+ih*.62],[ix+iw*.8,iy+ih*.35],[ix+iw*.5,iy+ih*.95],[ix-iw*.5,iy+ih*.95]]));g.restore();
 g.fillStyle=mixh(c[0],'#0c0410',.82);g.fill(ell(ix,iy-ih*.02,iw*.40,ih*.46));
 g.save();g.filter='blur(1.5px)';g.fillStyle='rgba(20,6,30,.55)';g.fillRect(ix-iw*1.4,iy-ih*1.2,iw*2.8,ih*.62);g.restore();g.restore();
 g.strokeStyle=mixh(c[0],'#160818',.7);g.lineWidth=2.2;g.stroke(I);
 g.fillStyle='#fff';g.fill(ell(ix+iw*.34,iy-ih*.40,iw*.27,ih*.20,-.3));g.globalAlpha=.9;g.fill(ell(ix-iw*.42,iy+ih*.42,iw*.13,ih*.09));g.globalAlpha=1;
 g.restore();
 // 上まつげ：太い帯＋目じりの はね
 const L=up;const th=o.lt||7;const a=samp(L,false,8);const n=a.length;g.fillStyle=lash;g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));const e=a[n-1];g.quadraticCurveTo(e[0]-f*5,e[1]-1,e[0]-f*11*(w/27),e[1]-7-tilt*4);for(let i=n-1;i>=0;i--){const u=i/(n-1);const t=th*(.12+1.0*Math.sin(Math.min(1,u*.9+.04)*Math.PI*.6));g.lineTo(a[i][0],a[i][1]-t)}g.closePath();g.fill();
 line(g,[[X(.78),top+h*.1-tilt*3],[X(1.0),top-h*.02-tilt*5]],2.6,lash,{a:.9,b:.05,pk:.1});
 // 下まつげ・二重
 line(g,[[X(.86),y+h*.44-tilt*3],[X(.5),bot-2.5],[X(-.2),bot]],2,al(lash,.6),{a:.3,b:.05,pk:.3});
 if(E.u<.4)line(g,[[X(-.55),top-2],[X(.1),top-9],[X(.85),top-1-tilt*4]],1.7,al(mixh('#c07068',lash,.25),.8),{a:.05,b:.05});}
function mouth(g,m,o){const c=mixh('#a04048','#4a1028',.4);const X=20,Y=70;
 if(m==='line')line(g,[[X-11,Y],[X,Y+1.5],[X+10,Y-.5]],2.4,c,{a:.2,b:.2});
 else if(m==='set')line(g,[[X-12,Y+2],[X,Y-1],[X+10,Y+1]],2.9,c,{a:.2,b:.2});
 else if(m==='smile')line(g,[[X-14,Y-3],[X-2,Y+3.5],[X+12,Y-4]],2.7,c,{a:.15,b:.15});
 else{const P={shout:[[X-15,Y-7],[X,Y-9],[X+13,Y-7],[X+10,Y+11],[X-3,Y+15],[X-13,Y+8]],grit:[[X-14,Y-4],[X,Y-6],[X+12,Y-3],[X+10,Y+6],[X-12,Y+7]],open:[[X-15,Y-5],[X,Y-3],[X+13,Y-6],[X+6,Y+11],[X-5,Y+12]]}[m];g.save();const p=path(P);g.fillStyle='#8a2436';g.fill(p);g.clip(p);if(m==='grit'){g.fillStyle='#fff6f0';g.fillRect(X-20,Y-10,40,20);line(g,[[X-14,Y+1],[X+12,Y+1]],1.4,al(c,.6))}else{g.fillStyle='#fff6f0';g.fillRect(X-20,Y-12,40,7);g.fillStyle='#e8707a';g.fill(ell(X-1,Y+13,10,7))}g.restore();line(g,P,2.4,c,{closed:true})}}
// 耳（手前）
export function ear(g,o){const sk=o.skin||'#ffe3d0',ss=o.skinS||'#e8a596';shape(g,[[-74,-6],[-88,-14],[-98,2],[-93,26],[-82,38],[-72,30]],{c:sk,s:ss,d:4,lc:mixh(ss,'#4a1830',.55),fd:[[[-90,-2],[-86,10],[-80,18]]]})}
