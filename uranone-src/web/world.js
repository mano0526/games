// 歩く 世界：部屋・人・当たり・光。部屋の 中身は rooms（ch1.js など）が 決める
import{has,foeSpr}from'./foespr.js';import{G,I,PW,PH,W,E,L,w,e,l,img,json,IMG,JS,wait,tween}from'./core.js';import{sfx}from'./snd.js';import{lerp,clamp,ss}from'./draw.js';
G.bossW=k=>k==='tokimori'&&R.tk?[R.tp,R.tm]:k==='muteki'&&R.mk?[R.mp,R.mm]:null;
G.calm=k=>R.act.some(a=>a.k===k&&a.calm&&a.vis);
export const R={id:'',def:null,j:null,act:[],th:[],party:[],cam:{x:0,y:0},pl:null,busy:0,trail:[],fx:[],camF:null,step:0,zoom:1};
const GAP=30; // 仲間との 間（21だと たてに ならぶと 体が かくれた）
export const ROOMS={};let HK=null;export const hook=f=>{HK=f};
// 主人公 3人（GPTの 絵 r/walk.png、gpt/aruki.py）：何人めか
const WK={naru:0,naru2:1,hibiki:2,hibiki2:3,shizu:4,uta:5,mom:6,baker:7,granny:8,sensei:9,kid:10,girl:11,gramps:12,dad:13,cop:14},WH={mom:64,baker:70,granny:54,kid:48,girl:48,gramps:58,dad:66,cop:66};// WH＝頭の 上の 印の 高さ
export class Actor{constructor(k,x,y,o={}){Object.assign(this,{k,x,y,dir:'d',mv:0,ph:0,sp:1.5,vis:1,a:1,z:0,solid:1,bl:Math.random()*4,...o});this.foe=!!JS['r/folk.json'].foe[k]||k==='shime'}
  draw(g,cx,cy,gl){if(!this.vis||this.a<=0)return;const A=JS['r/folk.json'],W_=WK[this.k],T=IMG[W_!=null?'r/walk.png':'r/folk.png'];let m=this.foe?A.foe[this.k]||[0,0,92,120]:W_!=null?[0,W_*240,64,80]:A.folk[this.k];if(!m)return;const X=Math.round(this.x-cx),Y=Math.round(this.y-cy-this.z);if(X<-60||X>PW+60||Y<-10||Y>PH+130)return;
    g.save();g.globalAlpha=this.a;if(!gl&&this.sh!==0){g.fillStyle='rgba(6,3,20,.34)';g.beginPath();g.ellipse(X,Math.round(this.y-cy)-1,this.foe?m[2]*.3:9,this.foe?5:3.4,0,0,7);g.fill()}
    if(this.foe&&has(this.k)&&!this.sil){g.translate(X,Y+1);if(this.jit)g.translate(Math.round(Math.random()*2-1),0);if(this.rot)g.translate(0,-20),g.rotate(this.rot),g.translate(0,20);if(this.dir!=='l')g.scale(-1,1);if(this.sc!=null)g.scale(this.sc,this.sc);if(this.sq)g.scale(1+this.sq*.2,1-this.sq*.2);foeSpr(g,this.k,this.calm?'nice':'n',G.t+this.bl,1,1);g.restore();if(this.em&&!gl)emote(g,X,Y-60,this.em,this.emt);return}
    let sx,sy,fl=false;if(this.foe){const kk=this.calm?this.k+'_':this.k;m=A.foe[kk]||m;const f=Math.floor(G.t*5+this.bl)%6;sx=m[0]+f*m[2];sy=m[1];fl=this.dir==='l'}else{const d=this.dir;fl=d==='l';const row=d==='d'?0:d==='u'?2:1;let f=8;if(this.mv)f=Math.floor(this.ph)%8;else if((G.t+this.bl)%3.6<.13)f=9;if(this.fr!=null)f=this.fr;if(W_!=null)f=f===9?3:f===8?0:[1,1,0,0,2,2,0,0][f];sx=m[0]+f*m[2];sy=m[1]+row*m[3]}
    g.translate(X,Y);if(this.jit)g.translate(Math.round(Math.random()*2-1),0);if(this.rot)g.translate(0,-20),g.rotate(this.rot),g.translate(0,20);if(fl)g.scale(-1,1);if(this.sc!=null)g.scale(this.sc,this.sc);if(this.sq)g.scale(1+this.sq*.2,1-this.sq*.2);const w_=m[2],h_=m[3],ox=w_/2,oy=this.foe?h_-4:W_!=null?74:67;
    if(this.sil){g.filter='brightness(0)'}g.drawImage(T,sx,sy,w_,h_,-ox,-oy,w_,h_);g.restore();
    if(this.em&&!gl)emote(g,X,Y-(this.foe?h_-8:WH[this.k]||62),this.em,this.emt)}}
function emote(g,x,y,k,t0){const t=G.t-t0,b=Math.round(-Math.max(0,1-t*5)*6);g.save();g.translate(x,y+b);g.fillStyle='#140b28';g.fillRect(-9,-16,18,17);g.fillRect(-2,1,4,3);g.fillStyle='#fff';g.fillRect(-8,-15,16,15);g.fillRect(-1,0,2,2);g.fillStyle={'!':'#e2394a','?':'#3a6bd8','…':'#5a4a78','♪':'#e08a1a','♥':'#ff4d6a','z':'#5a78c8'}[k]||'#222';g.font='16px "DotGothic16"';g.textAlign='center';g.fillText(k,0,-1);g.restore()}
export const emo=(a,k,s=1)=>{a.em=k;a.emt=G.t;sfx(k==='!'?'warn':'tick',{v:.5});return wait(s).then(()=>{if(a.em===k)a.em=null})};
// 当たり：足もと 14×7
// 下から 近づける きょり DN＝相手の あごの 高さから（近すぎると ナルの 髪で 相手の 顔が 隠れる）
const DN={kid:36,girl:36,granny:33,gramps:29},dp=(a,y)=>a.h||(a.foe?8:y>a.y?DN[a.k]||28:20);const FW=7,FH=6;export function free(x,y,me){const ho=R.ho&&R.ho.some(q=>x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3]);if(!ho)for(const q of R.j.wall)if(x+FW>q[0]&&x-FW<q[0]+q[2]&&y>q[1]&&y-FH<q[1]+q[3])return false;for(const q of R.xw)if(x+FW>q[0]&&x-FW<q[0]+q[2]&&y>q[1]&&y-FH<q[1]+q[3])return false;if(me)for(const a of R.act)if(a!==me&&a.solid&&a.vis&&!a.fol&&Math.abs(a.x-x)<(a.w||13)&&Math.abs(a.y-y)<dp(a,y)&&!(Math.abs(a.x-me.x)<(a.w||13)&&Math.abs(a.y-me.y)<dp(a,me.y)))return false;return true}
export function move(a,dx,dy){let m=0;const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2)||1;for(let i=0;i<n;i++){const ax=dx/n,ay=dy/n;if(ax&&free(a.x+ax,a.y,a)){a.x+=ax;m=1}else if(ax&&!ay){for(const s of[-1,1])if(free(a.x+ax,a.y+s*5,a)&&free(a.x,a.y+s*1.2,a)){a.y+=s*Math.min(1.2,Math.abs(ax));m=1;break}}
    if(ay&&free(a.x,a.y+ay,a)){a.y+=ay;m=1}else if(ay&&!ax){for(const s of[-1,1])if(free(a.x+s*6,a.y+ay,a)&&free(a.x+s*1.2,a.y,a)){a.x+=s*Math.min(1.2,Math.abs(ay));m=1;break}}}return m}
export const face=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;a.dir=Math.abs(dx)>Math.abs(dy)*1.1?(dx<0?'l':'r'):(dy<0?'u':'d')};
// 台本用：歩かせる（壁は 見ない）
export function walk(a,x,y,sp=1.5){return new Promise(r=>{a.path={x,y,sp,r}})}
export const at=async(L)=>Promise.all(L);
export function place(a,x,y,dir){a.x=x;a.y=y;if(dir)a.dir=dir}
const NT=D=>{const v=D?.night&&D.night();return v===true||v===1?'_n':v||''};
export async function load(id){const j=await json(`r/${id}.json`);const L_=[img(`r/${id}.png`)];const v=NT(ROOMS[id]);if(v)L_.push(img(`r/${id}${v}.png`),img(`r/${id}${v}_g.png`));if(j.obj.length)L_.push(img(`r/${id}_o.png`));if(j.glow)L_.push(img(`r/${id}_g.png`));await Promise.all(L_);return j}
export async function enter(id,x,y,dir,o={}){const D=ROOMS[id];G.ld=1;const j=await load(id);G.ld=0;R.id=id;R.def=D;R.j=j;R.act=[];R.th=[];R.xw=[];R.fx=[];R.trail=[];R.camF=null;R.ho=null;R.upd=null;R.over=null;R.under=null;R.glowf=null;R.hide=null;R.lights=[];R.enc=.8;const s=G.s;s.room=id;s.x=x;s.y=y;s.dir=dir;
  const ps=(D.party?D.party(s):s.party);R.party=ps.map((k,i)=>{const a=new Actor(skin(k),x,y,{dir,fol:i>0?i:0,id:k});R.act.push(a);return a});R.pl=R.party[0];const PL_=R.pl;R.after=o.after;if(D.in)D.in(s,o);if(HK)HK(id);{const p=PL_,V={l:[1,0],r:[-1,0],u:[0,1],d:[0,-1]}[dir]||[0,-1],cand=[V,[V[1],V[0]],[-V[1],-V[0]],[V[1]?1:0,V[0]?1:0]];const n=ps.length-1;if(n>0&&!o.land)for(const[a,b]of cand){let ok=1;for(let i=1;i<=n*GAP;i+=4)if(!free(p.x+a*i,p.y+b*i,p)){ok=0;break}if(!ok)continue;for(let i=1;i<=n*GAP+6;i+=3)R.trail.push([p.x+a*i,p.y+b*i,dir]);R.party.forEach((q,i)=>{if(i&&!q.path&&!q.free){q.x=p.x+a*i*GAP;q.y=p.y+b*i*GAP}});break}}
  R.cam.x=R.cam.y=1e9;camera(0,1);for(const n of D.next||[])load(n).catch(()=>{});if(D.bgm){const m=typeof D.bgm==='function'?D.bgm(s):D.bgm;if(m!=null){const S=await import('./snd.js');Array.isArray(m)?S.play(m[0],m[1]):S.play(m)}}const S=await import('./snd.js');S.amb(typeof D.amb==='function'?D.amb(s):D.amb||null)}
export const skin=k=>{const d=(typeof R.def?.dark==='function'?R.def.dark(G.s):R.def?.dark);return d&&(k==='naru'||k==='hibiki')?k+'2':k};
export const who=k=>R.act.find(a=>a.id===k);
export function add(k,x,y,o={}){const a=new Actor(k,x,y,o);R.act.push(a);return a}
export const drop=a=>{const i=R.act.indexOf(a);if(i>=0)R.act.splice(i,1)};
export function thing(x,y,w_,h,f,o={}){const t={x,y,w:w_,h,f,...o};R.th.push(t);return t}
export const wall=(x,y,w_,h)=>{const q=[x,y,w_,h];R.xw.push(q);return q};export const unwall=q=>{const i=R.xw.indexOf(q);if(i>=0)R.xw.splice(i,1)};
export function camera(dt,snap){const j=R.j,t=R.camF||R.pl;let x=t.x-PW/2+(R.camF?0:0),y=t.y-PH/2-24;x=j.w<=PW?(j.w-PW)/2:clamp(x,0,j.w-PW);y=j.h<=PH?(j.h-PH)/2:clamp(y,0,j.h-PH);let lf=0;if(G.dlgOn){lf=clamp(Math.max(t.y,...R.party.map(a=>a.vis?a.y+(a.dy||0):0))-y-217,0,96);for(const a of R.act)if(a.foe&&a.vis){const h=(JS['r/folk.json'].foe[a.k]||[0,0,0,120])[3];if(h>90&&a.y>y&&a.y-h<y+lf+4)lf=Math.max(0,Math.min(lf,a.y-h-y-4))}R.lfT=G.t;R.lf0=lf;R.lfR=R.id}else if(G.lock&&R.lfR===R.id&&G.t-R.lfT<3)lf=R.lf0;/* 台詞の あいまに 上下しない */R.lift=(R.lift||0)+(lf-(R.lift||0))*(1-Math.exp(-dt*7));y+=R.lift;if(snap||R.cam.x>1e8){R.cam.x=x;R.cam.y=y}else{const k=R.camF?1-Math.exp(-dt*4.5):1-Math.exp(-dt*11);R.cam.x+=(x-R.cam.x)*k;R.cam.y+=(y-R.cam.y)*k;if(Math.abs(x-R.cam.x)<.5)R.cam.x=x;if(Math.abs(y-R.cam.y)<.5)R.cam.y=y}}
export const pan=(x,y,s=.9)=>{R.camF=R.camF||{x:R.pl.x,y:R.pl.y};const a={...R.camF};return tween(s,k=>{R.camF.x=lerp(a.x,x,k);R.camF.y=lerp(a.y,y,k)})};export const unpan=async(s=.6)=>{if(!R.camF)return;await pan(R.pl.x,R.pl.y,s);R.camF=null};
export let near=null;
function footstep(a){const f=typeof R.def.foot==='function'?R.def.foot(a):R.def.foot||'wood';sfx(`st_${f}${1+(R.step++%3)}`,{v:.34,jit:.08})}
export function update(dt,ctl){const p=R.pl,s=G.s;R.enc=Math.max(0,R.enc-dt);
  for(const a of R.act){if(a.path){const q=a.path,dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy),v=q.sp*60*dt;a.mv=1;if(!a.foe&&!a.lock)a.dir=Math.abs(dx)>Math.abs(dy)*1.05?(dx<0?'l':'r'):(dy<0?'u':'d');else if(a.foe&&Math.abs(dx)>1)a.dir=dx<0?'l':'r';if(d<=v){a.x=q.x;a.y=q.y;a.mv=0;a.path=null;q.r()}else{a.x+=dx/d*v;a.y+=dy/d*v;a.ph+=dt*q.sp*6}if(a===p){a.fs=(a.fs||0)+v;if(a.fs>21){a.fs=0;footstep(a)}}}}
  // 物の 中に 立っていたら いちばん 近い 歩ける所へ
  if(ctl&&!p.path&&!free(p.x,p.y,p)){o:for(let r=2;r<60;r+=2)for(let i=0;i<16;i++){const x=p.x+Math.cos(i*Math.PI/8)*r,y=p.y+Math.sin(i*Math.PI/8)*r;if(free(x,y,p)){p.x=x;p.y=y;break o}}}
  if(ctl&&!p.path){const run=(I.h.b?1:0)^(G.set.run?1:0),v=(run?3.5:2.3)*60*dt;const ix=I.x,iy=I.y;p.mv=0;if(ix||iy){const l=Math.hypot(ix,iy);if(Math.abs(ix)>Math.abs(iy)*1.02)p.dir=ix<0?'l':'r';else if(Math.abs(iy)>Math.abs(ix)*1.02)p.dir=iy<0?'u':'d';const ox=p.x,oy=p.y;if(move(p,ix*v,iy*v)){p.mv=1;const d=Math.hypot(p.x-ox,p.y-oy);p.ph+=d*.09;p.fs=(p.fs||0)+d;if(p.fs>(run?30:22)){p.fs=0;footstep(p)}if(d>.05){R.trail.unshift([p.x,p.y,p.dir]);if(R.trail.length>140)R.trail.pop();R.dist=(R.dist||0)+d}}}else p.ph=0;s.x=p.x;s.y=p.y;s.dir=p.dir}
  // ついてくる 仲間
  for(const a of R.party){if(!a.fol||a.path||a.free)continue;let d=0,want=a.fol*GAP,q=null,px=p.x,py=p.y;for(const t of R.trail){const L=Math.hypot(t[0]-px,t[1]-py);if(d+L>=want){const u=(want-d)/L,dx=px-t[0],dy=py-t[1];q=[px+(t[0]-px)*u,py+(t[1]-py)*u,L>8?(Math.abs(dx)>Math.abs(dy)?(dx<0?'l':'r'):dy<0?'u':'d'):t[2]];break}d+=L;px=t[0];py=t[1]}if(q){const m=Math.hypot(q[0]-a.x,q[1]-a.y);if(m>.4){a.mv=1;a.ph+=m*.105;a.x=q[0];a.y=q[1];a.dir=q[2]}else a.mv=0}else a.mv=0}
  if(R.upd)R.upd(dt,ctl);if(R.def.upd)R.def.upd(dt,ctl);
  for(const a of[...R.act])if(a.upd)a.upd(dt,ctl,a);
  // 調べる 物
  near=null;if(ctl){const d={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[p.dir],fx=p.x+d[0]*15,fy=p.y-3+d[1]*13;let bd=1e9;for(const t of R.th){if(t.off||t.auto)continue;const nx=clamp(fx,t.x,t.x+t.w),ny=clamp(fy,t.y,t.y+t.h),m=Math.hypot(fx-nx,fy-ny);if(m<9&&m<bd){bd=m;near=t}}for(const a of R.act)if(a.talk&&a.vis){const m=Math.hypot(a.x-fx,(a.y-fy))-(a.tr||(a.foe?0:6));if(m<17&&m<bd){bd=m;near=a}}
    for(const t of R.th)if(t.auto&&!t.off){const n=p.x>t.x&&p.x<t.x+t.w&&p.y>t.y&&p.y<t.y+t.h;if(!n)t.in=0;else if(ctl&&!t.in){t.in=1;if(!t.re)t.off=1;return t}}}
  return null}
// ---------- 描く
const spr={};export function blob(r,c){const k=r+c;if(spr[k])return spr[k];const o=document.createElement('canvas');o.width=o.height=r*2;const g=o.getContext('2d'),q=g.createRadialGradient(r,r,0,r,r,r);q.addColorStop(0,c);q.addColorStop(.25,c+'b0');q.addColorStop(.6,c+'38');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(0,0,r*2,r*2);return spr[k]=o}
export function light(x,y,r,c,i=1){const X=(x-R.dx)/2,Y=(y-R.dy)/2,q=r;if(X+q<0||Y+q<0||X-q>320||Y-q>180)return;l.globalAlpha=Math.min(1,i);l.drawImage(blob(64,c),X-q/1,Y-q*.8,q*2,q*1.6)}
export function draw(){const j=R.j,cx=Math.round(R.cam.x),cy=Math.round(R.cam.y);R.dx=cx;R.dy=cy;w.globalAlpha=1;w.clearRect(0,0,PW,PH);e.globalCompositeOperation='source-over';e.globalAlpha=1;e.fillStyle='#000';e.fillRect(0,0,PW,PH);l.globalCompositeOperation='source-over';l.globalAlpha=1;l.fillStyle='#000';l.fillRect(0,0,320,180);l.globalCompositeOperation='lighter';
  const id=R.id;const nt=NT(R.def);w.drawImage(IMG[`r/${id}${nt}.png`],-cx,-cy);if(R.under)R.under(w,cx,cy);const L_=[];const O=IMG[`r/${id}_o.png`];for(const o of j.obj)if(o[0]-cx<PW&&o[0]+o[2]-cx>0&&!(R.hide&&R.hide(o)))L_.push([o[6],o]);for(const a of R.act)L_.push([a.y+(a.dy||0)+(a===R.pl?.4:0),a]);for(const f of R.fx)if(f.y0!=null)L_.push([f.y0,f]);L_.sort((a,b)=>a[0]-b[0]);const p=R.pl;
  const G_=IMG[`r/${id}${nt}_g.png`];if(G_){e.drawImage(G_,-cx,-cy)}
  for(const[y,o]of L_){if(Array.isArray(o)){const X=o[0]-cx,Y=o[1]-cy;let a=1;if(p&&y>p.y&&p.x>o[0]-4&&p.x<o[0]+o[2]+4&&p.y-50>o[1]-30&&p.y-20<o[1]+o[3]&&o[3]>60&&o[2]<400)a=.55;w.globalAlpha=a;w.drawImage(O,o[4],o[5],o[2],o[3],X,Y,o[2],o[3]);w.globalAlpha=1}else if(o.draw){o.draw(w,cx,cy);if(!(o instanceof Actor))continue;}}
  if(R.over)R.over(w,cx,cy);for(const f of R.fx)if(f.y0==null&&f.draw)f.draw(w,cx,cy);
  for(const q of j.light)light(q[0],q[1],q[2],q[3],q[4]*(R.lk??1)*(q[5]?.82+.18*Math.sin(G.t*9+q[0])*Math.sin(G.t*5.3+q[1]):1));if(R.glowf)R.glowf(e,cx,cy);
  for(const q of R.lights||[])light(q[0],q[1],q[2],q[3],q[4]);if(R.def.pl&&p&&p.vis)light(p.x,p.y-20,R.def.pl[0],R.def.pl[1],R.def.pl[2])}
export function part(o){R.fx.push({t:0,...o,draw(g,cx,cy){g.globalAlpha=Math.max(0,Math.min(1,(this.T-this.t)*3))*(this.a??1);g.fillStyle=this.c;const s=this.s||2;g.fillRect(Math.round(this.x-cx),Math.round(this.y-cy),s,s);g.globalAlpha=1;if(this.gl){e.globalAlpha=Math.max(0,1-this.t/this.T);e.fillStyle=this.c;e.fillRect(Math.round(this.x-cx),Math.round(this.y-cy),s,s);e.globalAlpha=1}}})}
export function fxTick(dt){for(let i=R.fx.length-1;i>=0;i--){const f=R.fx[i];f.t+=dt;if(f.vx!=null){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=(f.g||0)*dt}if(f.T&&f.t>=f.T)R.fx.splice(i,1)}}

// 帰り道の 光：上から まっすぐ さす（「上！ 光が 開いてる」の 場面）
export function hikari(x,y){const t0=G.t;R.fx.push({x,y,y0:y,t:0,draw:(g,cx,cy)=>{const k=Math.min(1,(G.t-t0)*1.6),w=Math.round((14+Math.sin(G.t*5)*2)*k),X=x-cx,Y=y-cy;for(const[c,q,a]of[[g,1.7,.22],[g,1,.5],[g,.5,.8],[e,1.4,.5]]){c.globalAlpha=a;c.fillStyle='#fff6d0';c.beginPath();c.moveTo(X-w*q*.6,0);c.lineTo(X+w*q*.6,0);c.lineTo(X+w*q,Y);c.lineTo(X-w*q,Y);c.fill();c.beginPath();c.ellipse(X,Y,w*q,w*q*.32,0,0,7);c.fill()}g.globalAlpha=e.globalAlpha=1}})}
