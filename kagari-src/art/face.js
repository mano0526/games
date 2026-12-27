// 顔。4人とも 同じ組み立て（斜め右むき）で、目の形・眉・輪郭だけを 人ごとに変える。表情が変わっても 輪郭と 目の位置は 動かない
import {shape,line,path,ell,mixh,al,samp} from './paint.js';
// 表情：u 上まぶたの下がり / d 下まぶたの上がり / b 眉[内の上下, 外の上下] / m 口 / px 視線
export const EX={n:{u:.1,d:.02,b:[0,0],m:'line'},fight:{u:.2,d:.08,b:[9,-3],m:'set'},atk:{u:.13,d:.08,b:[13,-5],m:'shout'},hurt:{u:.45,d:.35,b:[-6,8],m:'grit',c:1},smile:{u:.06,d:.10,b:[-3,-2],m:'smile'},joy:{u:1,d:0,b:[-6,-3],m:'open',arc:1},down:{u:1,d:0,b:[-5,6],m:'line'},blink:{u:1,d:0,b:[0,0],m:'line'},half:{u:.55,d:.03,b:[0,0],m:'line'},calm:{u:.25,d:.02,b:[-2,1],m:'smile'}};
export function face(g,o,ex='n'){const E=EX[ex]||EX.n,sk=o.skin,ss=o.skinS;const jw=o.jaw||0;
 shape(g,[[-80,-52],[-80,4],[-73,40-jw],[-46,70-jw*.5],[-6,97,1],[30,95,1],[56,64-jw*.4],[70,36],[67,13],[71,-14],[70,-54],[40,-106],[-44,-106]],{c:sk,s:ss,d:9,hl:.35,br:0,in(g){
   // 目もとに 固い影、頬の下にも 面を1つ
   g.fillStyle=al(ss,.82);g.fill(path([[-95,-120,1],[95,-120,1],[88,2,1],[60,8],[34,-2],[10,10],[-14,2],[-50,12],[-78,4],[-90,30,1]]));
   g.fillStyle=al(ss,.75);g.fill(path([[-84,20,1],[-60,34],[-38,62],[-8,74],[20,100,1],[-60,100,1]]));
   if(o.shade){g.fillStyle=al(o.shade,.86);g.fill(path([[-99,-120,1],[99,-120,1],[92,o.shy??40,1],[40,(o.shy??40)+7],[0,(o.shy??40)-2],[-50,(o.shy??40)+8],[-95,o.shy??40,1]]))}
   if(ex==='hurt'||ex==='atk')for(const x of[-46,-38,-30])line(g,[[x+5,46],[x,56]],2.2,al('#8a2a30',.7))}});
 eye(g,[-23,20,(o.ew||29)*.82],o,E,1);eye(g,[43,19,(o.ew||29)*.60],o,E,-1);
 const bc=o.brow||mixh(o.hair,'#0a0410',.45),bw=(o.bw||6)*1.35;const by=-6+(o.by||0);
 line(g,[[0,by+5+E.b[0]],[-24,by-4+(E.b[0]+E.b[1])*.35],[-54,by+1+E.b[1]]],bw,bc,{a:.8,b:.08,pk:.2});line(g,[[28,by+5+E.b[0]],[46,by-3+(E.b[0]+E.b[1])*.35],[65,by+1+E.b[1]]],bw*.85,bc,{a:.8,b:.08,pk:.25});
 // 鼻は 角ばった影ひとつ
 g.fillStyle=al(ss,.9);g.fill(path([[17,22,1],[34,46,1],[29,53,1],[16,49,1]]));line(g,[[33,44],[35,49],[27,53]],2.6,mixh(ss,'#1a0818',.55),{a:.2,b:.2});
 mouth(g,E.m,o)}
// 目：小さく するどい。まぶたの太い線と、光る 虹彩
export function eye(g,[x,y,w],o,E,f){const lash='#160a14',X=u=>x-u*w*f,t=(o.tilt||0)*3+2;if(E.u>=1){const d=E.arc?-1:1;line(g,[[X(-1),y+2],[X(0),y+2+d*7],[X(1.1),y-t]],6,lash,{a:.3,b:.2});return}
 const h=12*(1-E.u*.75),lo=9*(1-E.d*1.1);const P=path([[X(-1),y+4,1],[X(-.35),y-h],[X(.45),y-h*.9-t*.6],[X(1.08),y-t*1.3,1],[X(.5),y+lo*.8-t*.3],[X(-.4),y+lo]]);
 g.save();g.fillStyle=o.scl||'#e9ddc6';g.fill(P);g.clip(P);const ix=x+w*.14,r=w*.44;g.fillStyle=o.eye[0];g.fill(ell(ix,y-1,r,r*1.15));g.fillStyle=o.eye[1];g.fill(ell(ix+1,y+2,r*.7,r*.75));g.fillStyle='#0e0610';g.fill(ell(ix,y-1,r*.34,r*.6));g.fillStyle='rgba(18,6,20,.45)';g.fillRect(x-w*2,y-h-20,w*4,20+h*.55);g.fillStyle='#fff';g.fill(ell(ix+r*.4,y-r*.45,2.6,2.6));g.restore();
 line(g,[[X(-1.12),y+6],[X(-.35),y-h],[X(.45),y-h*.9-t*.6],[X(1.32),y-t*2.1]],7.5,lash,{a:.35,b:.1,pk:.62});line(g,[[X(1),y-t],[X(.4),y+lo*.85],[X(-.5),y+lo]],2.6,lash,{a:.3,b:.05})}
function mouth(g,m,o){const c='#2a0c18';const X=20,Y=72;
 if(m==='line')line(g,[[X-11,Y],[X,Y+1.5],[X+10,Y-.5]],3.6,c,{a:.2,b:.2});
 else if(m==='set')line(g,[[X-12,Y+2],[X,Y-1],[X+10,Y+1]],4.2,c,{a:.2,b:.2});
 else if(m==='smile')line(g,[[X-14,Y-3],[X-2,Y+3.5],[X+12,Y-4]],3.8,c,{a:.15,b:.15});
 else{const P={shout:[[X-15,Y-7],[X,Y-9],[X+13,Y-7],[X+10,Y+11],[X-3,Y+15],[X-13,Y+8]],grit:[[X-14,Y-4],[X,Y-6],[X+12,Y-3],[X+10,Y+6],[X-12,Y+7]],open:[[X-15,Y-5],[X,Y-3],[X+13,Y-6],[X+6,Y+11],[X-5,Y+12]]}[m];g.save();const p=path(P);g.fillStyle='#8a2436';g.fill(p);g.clip(p);if(m==='grit'){g.fillStyle='#fff6f0';g.fillRect(X-20,Y-10,40,20);line(g,[[X-14,Y+1],[X+12,Y+1]],1.4,al(c,.6))}else{g.fillStyle='#fff6f0';g.fillRect(X-20,Y-12,40,7);g.fillStyle='#e8707a';g.fill(ell(X-1,Y+13,10,7))}g.restore();line(g,P,2.4,c,{closed:true})}}
// 耳（手前）
export function ear(g,o){const sk=o.skin,ss=o.skinS;shape(g,[[-74,-6],[-88,-14],[-98,2],[-93,26],[-82,38],[-72,30]],{c:sk,s:ss,d:4,lc:mixh(ss,'#4a1830',.55),fd:[[[-90,-2],[-86,10],[-80,18]]]})}
