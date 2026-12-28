// 顔の 絵：2Dアニメ調。目・まゆ・口だけを 透明な 紙に かき、頭の 前に うつす。どの表情でも 目の場所・大きさ・ひとみは 同じ
const S=384;
export const EX={n:0,smile:1,joy:2,wow:3,scream:4,sad:5,wink:6,eat:7,half:8,shut:9,a:10,i:11,calm:12,go:13,star:14,shy:15};
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),rg=(c,a=1)=>`rgba(${c.map(v=>Math.round(v)).join(',')},${a})`,mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function drawFace(cv,o){ // o：eye 目の色, brow 髪の色, w 目の はば, h 高さ, tilt つり目, lash, skin
 cv.width=cv.height=S*4;const c=cv.getContext('2d');c.lineCap='round';c.lineJoin='round';for(let e=0;e<16;e++){c.save();c.translate((e%4)*S,Math.floor(e/4)*S);c.beginPath();c.rect(2,2,S-4,S-4);c.clip();face(c,o,e);c.restore()}return cv}
function taper(c,P,w0,wm,w1,col){ // 先の 細い 線（2次の 曲がりを つなぐ）
 const n=26,L=[],R=[];for(let i=0;i<=n;i++){const t=i/n,q=at(P,t),q2=at(P,Math.min(1,t+.02)),q1=at(P,Math.max(0,t-.02));let dx=q2[0]-q1[0],dy=q2[1]-q1[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=(t<.5?w0+(wm-w0)*Math.sin(t*Math.PI):w1+(wm-w1)*Math.sin(t*Math.PI))/2;L.push([q[0]-dy*w,q[1]+dx*w]);R.push([q[0]+dy*w,q[1]-dx*w])}c.fillStyle=col;c.beginPath();L.concat(R.reverse()).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()}
function at(P,t){if(P.length===3){const u=1-t;return[u*u*P[0][0]+2*u*t*P[1][0]+t*t*P[2][0],u*u*P[0][1]+2*u*t*P[1][1]+t*t*P[2][1]]}const u=1-t;return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])}
function face(c,o,e){const ex=Object.keys(EX)[e],K=hx(o.eye),B=mx(hx(o.brow),[40,24,30],.45),LN=rg(mx(hx(o.brow),[34,20,28],.72)),sk=[196,112,98];const cx=S/2,ey=S*(o.ey??.520),dx=S*.222,W=S*(o.w??.205),H=S*(o.h??.255);
 // ほお
 const bl={joy:.34,shy:.62,smile:.22,star:.36,wow:.16,eat:.3,wink:.26}[ex]??.12;for(const s of[-1,1]){const g=c.createRadialGradient(cx+s*dx*1.16,ey+H*.66,2,cx+s*dx*1.16,ey+H*.66,S*.085);g.addColorStop(0,`rgba(240,110,105,${bl})`);g.addColorStop(1,'rgba(240,110,105,0)');c.fillStyle=g;c.fillRect(0,0,S,S);if(ex==='shy'||ex==='joy')for(let i=-1;i<2;i++){c.strokeStyle='rgba(214,84,80,.55)';c.lineWidth=2.2;c.beginPath();c.moveTo(cx+s*dx*1.16+i*9+3,ey+H*.60);c.lineTo(cx+s*dx*1.16+i*9-3,ey+H*.70);c.stroke()}}
 for(const s of[-1,1]){c.save();c.translate(cx+s*dx,ey);c.scale(s,1);eye(c,ex==='wink'&&s>0?'joy':ex,W,H,K,LN,o,s);c.restore()}
 // まゆ：s＝外がわ
 const BR={n:[0,0,0],smile:[-4,-2,2],joy:[-10,-3,4],wow:[-15,-10,4],scream:[-12,14,3],sad:[-6,11,2],wink:[-6,-2,3],eat:[-5,0,3],half:[2,1,0],shut:[1,1,1],a:[-2,-1,1],i:[0,0,1],calm:[-3,2,2],go:[8,-9,0],star:[-14,-6,4],shy:[-3,8,1]}[ex];
 for(const s of[-1,1]){const k=ex==='wink'&&s>0?-5:0;const y=ey-H*.5-S*.062+BR[0]+k,x=cx+s*dx;const i=[x-s*W*.47,y+(o.bt??3)-BR[1]],m=[x+s*W*.10,y-9-BR[2]],q=[x+s*W*.60,y+5+BR[1]*.4];taper(c,[i,m,q],o.bw??6,(o.bw??6)+2.4,1.6,rg(B,.94))}
 // 鼻：小さな かげだけ
 c.fillStyle='rgba(200,112,96,.62)';c.beginPath();c.ellipse(cx+2.5,ey+H*.545,4.2,2.3,.25,0,7);c.fill();
 mouth(c,ex,cx,ey+H*.94+(o.my??0),o)}
function eye(c,ex,W,H,K,LN,o,s){const tl=(o.tilt??0)*H;const w=W/2,h=H/2;
 // まぶたの 線（内 → 外）
 if(ex==='joy'||ex==='shut'||ex==='calm'||ex==='eat'){const u=ex==='joy'||ex==='eat'?-1:1,y=ex==='joy'||ex==='eat'?h*.34:h*.42;taper(c,[[-w*.95,y],[-w*.45,y+u*h*.62],[w*.45,y+u*h*.60],[w*1.06,y+(u<0?2:-6)+tl*.2]],4,10.5,4,LN);if(u>0){for(const[a,b]of[[.72,.20],[.98,.02]])taper(c,[[w*a,y+h*.10*(1-b)],[w*(a+.08),y+h*.14],[w*(a+.17),y+h*.12]],4,4,1,LN)}return}
 const op={half:.52,scream:1.03,wow:1.08,star:1.05,sad:.88,go:.86,shy:.86,smile:.94}[ex]??1,top=-h*op,bot=h*({smile:.86,go:.86,scream:.98,wow:1.02}[ex]??.92);
 const it=[-w*.98,h*.10],ot=[w*1.0,h*.02+tl*.3-(ex==='sad'||ex==='scream'?-h*.08:0)];
 const up=[it,[-w*.78,top*1.18],[w*.52,top*1.30+tl*.5],ot],lo=[ot,[w*.78,bot*1.20],[-w*.50,bot*1.24],it];
 const path=()=>{c.beginPath();c.moveTo(...up[0]);c.bezierCurveTo(...up[1],...up[2],...up[3]);c.bezierCurveTo(...lo[1],...lo[2],...lo[3]);c.closePath()};
 c.save();path();c.clip();let g=c.createLinearGradient(0,top,0,bot);g.addColorStop(0,'#cfc8d6');g.addColorStop(.34,'#f7f4f8');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillRect(-W,-H,W*2,H*2);
 // ひとみ
 const sm={scream:.70,wow:.80}[ex]??1,rx=W*.335*sm,ry=H*.455*sm,iy=h*.02+(ex==='half'?h*.12:0),ix=-W*.02;g=c.createLinearGradient(0,iy-ry,0,iy+ry);const dk=mx(K,[18,10,30],.70),md=K,lt=mx(K,[255,252,240],.52);g.addColorStop(0,rg(dk));g.addColorStop(.42,rg(mx(K,dk,.25)));g.addColorStop(.72,rg(md));g.addColorStop(1,rg(lt));c.fillStyle=g;c.beginPath();c.ellipse(ix,iy,rx,ry,0,0,7);c.fill();c.lineWidth=4.2;c.strokeStyle=rg(mx(K,[14,8,24],.78));c.stroke();
 c.fillStyle=rg(mx(K,[10,6,20],.86));c.beginPath();c.ellipse(ix,iy-ry*.04,rx*.46,ry*.44,0,0,7);c.fill();
 c.fillStyle=rg(mx(K,[255,255,245],.70),.85);c.beginPath();c.ellipse(ix,iy+ry*.66,rx*.52,ry*.17,0,0,7);c.fill();
 // 光：左右とも 同じ がわ（光の 来る方）
 c.scale(s,1);const hl=(x,y,a,b,k=1)=>{c.fillStyle=`rgba(255,255,255,${k})`;c.beginPath();c.ellipse(x,y,a,b,-.25,0,7);c.fill()};hl(-rx*.38+ix*s,iy-ry*.46,rx*.33,ry*.23);hl(rx*.40+ix*s,iy+ry*.34,rx*.15,ry*.10,.92);if(ex==='star'){for(const[x,y,r]of[[-.1,.05,.42],[.35,-.35,.2]]){c.fillStyle='#fffbe0';c.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,R=(i%2?.32:1)*r*rx*1.5;c.lineTo(x*rx+Math.sin(q)*R,iy+y*ry-Math.cos(q)*R)}c.fill()}}c.scale(s,1);
 // 上まぶたの かげ
 g=c.createLinearGradient(0,top*1.05,0,top*1.05+H*.24);g.addColorStop(0,'rgba(70,40,80,.52)');g.addColorStop(1,'rgba(70,40,80,0)');c.fillStyle=g;c.fillRect(-W,-H,W*2,H*2);c.restore();
 // まつげ：上は 太く、外で はねる
 const lw=o.lash??13;taper(c,[[it[0]-1,it[1]+3],[up[1][0],up[1][1]+1],[up[2][0],up[2][1]],[ot[0]+W*.05,ot[1]-1]],3.5,lw,lw*.55,LN);taper(c,[[w*.62,top*.66+tl*.4],[w*1.02,top*.30+tl*.3],[w*1.24,-h*.06+tl*.3]],3,lw*.62,1.4,LN);if((o.lash??13)>=12){taper(c,[[w*.90,-h*.18+tl*.3],[w*1.10,-h*.02+tl*.3],[w*1.27,h*.10+tl*.3]],3,5,1,LN)}
 // 下は 細く 外がわだけ
 taper(c,[[w*.92,h*.24+tl*.2],[w*.62,bot*1.04],[-w*.05,bot*1.05]],3.6,3.4,.6,LN);
 // ふたえ
 c.globalAlpha=.55;taper(c,[[-w*.62,top*1.02-3],[w*.05,top*1.26-6],[w*.80,top*.78-4+tl*.4]],1,2.6,1,LN);c.globalAlpha=1}
function mouth(c,ex,x,y,o){const L='#8a3b36',In='#8f2f33',To='#e98a86',k=o.mw??1;const line=(P,w=4.4)=>taper(c,P.map(p=>[x+p[0]*k,y+p[1]]),1.6,w,1.6,L);
 const open=(w,h,up,te=1,tg=1)=>{c.save();c.beginPath();c.moveTo(x-w*k,y-up);c.quadraticCurveTo(x,y-up+ (up>0?up*.9:-4),x+w*k,y-up);c.bezierCurveTo(x+w*.86*k,y+h*.92,x+w*.4*k,y+h,x,y+h);c.bezierCurveTo(x-w*.4*k,y+h,x-w*.86*k,y+h*.92,x-w*k,y-up);c.closePath();c.fillStyle=In;c.fill();c.save();c.clip();if(te){c.fillStyle='#fffdf8';c.fillRect(x-w*k,y-up-6,w*2*k,h*.20+up*.6+7)}if(tg){c.fillStyle=To;c.beginPath();c.ellipse(x,y+h*1.02,w*.62*k,h*.42,0,0,7);c.fill()}c.restore();c.lineWidth=3.2;c.strokeStyle=L;c.stroke();c.restore()};
 switch(ex){case'n':line([[-13,0],[0,4],[13,0]]);break;case'smile':case'wink':line([[-21,-4],[0,11],[21,-4]],5);break;case'joy':open(27,33,5);break;case'star':open(23,28,4);break;case'wow':open(12,24,8,0);break;case'scream':open(25,46,14);break;case'sad':line([[-15,6],[0,-5],[15,6]]);break;case'eat':line([[-13,2],[-4,8],[0,2]]);line([[0,2],[5,8],[13,2]]);break;case'half':case'shut':line([[-11,0],[0,3],[11,0]]);break;case'a':open(17,26,3);break;case'i':open(15,12,3,1,0);break;case'calm':line([[-15,-2],[0,6],[15,-2]]);break;case'go':line([[-17,3],[2,-3],[17,-5]],5);break;case'shy':line([[-12,1],[-5,-4],[0,1]]);line([[0,1],[5,5],[12,0]]);break}}
