// 題名・したく・盤面の 札の 見た目（絵だけ。動きは party.html の 前のまま）
var UI3={t:0,par:null};
function uiPanel(c,x,y,w,h,r,a='rgba(38,28,66,.86)',b='rgba(26,18,48,.90)',ln='rgba(255,255,255,.85)',lw=3){c.save();c.shadowColor='rgba(12,6,30,.5)';c.shadowBlur=16;c.shadowOffsetY=6;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rr(c,x,y,w,h,r);c.fillStyle=g;c.fill();c.restore();if(ln){rr(c,x,y,w,h,r);c.lineWidth=lw;c.strokeStyle=ln;c.stroke()}}
function uiGold(c,x,y,w,h,r){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffe680');g.addColorStop(.5,'#ffcb33');g.addColorStop(1,'#f6a51c');c.save();c.shadowColor='rgba(12,6,30,.45)';c.shadowBlur=12;c.shadowOffsetY=5;rr(c,x,y,w,h,r);c.fillStyle=g;c.fill();c.restore();rr(c,x+4,y+3,w-8,h*.42,r*.8);c.fillStyle='rgba(255,255,255,.35)';c.fill();rr(c,x,y,w,h,r);c.lineWidth=3.5;c.strokeStyle='#fff';c.stroke()}
// ---- うしろの 景色：お城の 盤面を ゆっくり ながめる。行進する 仲間つき
function uiWorld(c,walk){if(!(window.G3&&G3.ok&&BD.v3&&G3.has(BD.id))){if(BD.id!=='castle'&&!G.players.length)try{setBoard(0)}catch(e){}else if(BD.v3&&window.G3&&G3.ok&&!UI3.ask){UI3.ask=1;G3.board(BD.id)}return false}
 const dt=clamp(NOW-V3.last,0,.1);V3.last=NOW;UI3.t+=dt;const N=BOARD.nodes.filter(n=>!n.branch).length;
 G3.nodes(BOARD.nodes.map(n=>({id:n.id,x:n.x,y:n.y,key:n.type==='shop'?'shop':n.type})),BD.id+'title',spaceTile);
 const ppl=walk?walk.map((ci,k)=>{const u=((UI3.t*1.15-k*1.25)%N+N)%N,a=Math.floor(u),f=u-a,p=NODE(a),q=NODE((a+1)%N),m=Math.min(1,f/.72),h0=G3.nh(p.id),h1=G3.nh(q.id);const hop=f<.72;return{id:CHARS[ci].id,x:lerp(p.x,q.x,m),y:lerp(p.y,q.y,m),g:lerp(h0,h1,m),h:lerp(h0,h1,m)+(hop?Math.sin(Math.PI*m)*26:0),alpha:1,anim:hop?'hop':'idle',k:m,face:'h',yaw:Math.atan2(q.x-p.x,q.y-p.y),s:1.5}}):[];
 const cx=BOARD.nodes.reduce((s,n)=>s+n.x,0)/BOARD.nodes.length,cy=BOARD.nodes.reduce((s,n)=>s+n.y,0)/BOARD.nodes.length,z=.70;
 const n=NODE(G.starNode>=0?G.starNode:(BOARD.nodes.length>20?20:0));
 G3.size(cv.width,cv.height);c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.restore();
 G3.frame({t:NOW,x:cx+Math.sin(UI3.t*.10)*150+(UI3.ox||0),y:cy+Math.cos(UI3.t*.08)*60,z:V3Z(z),sx:0,sy:0,people:ppl,parts:[],dice:[],arrows:[],flash:0,dim:0,star:{x:n.x,y:n.y,h:G3.nh(n.id)}},dt);return true}
function uiBack(c,th){if(!floor3(c,{x:160,y:150,w:960,h:500},th))mgBG(c,'#4fb7e8','#1f72ad')}
// ---- 題名の 文字：コロコロ島＝ころがる さいころに 1字ずつ
function uiLogo(c,x,y,k){c.save();c.translate(x,y);c.scale(k,k);const L=[...'コロコロ島'],col=['#ef4a3f','#2f86e8','#22b06a','#f08a12','#8a55d8'];
 L.forEach((ch,i)=>{const px=(i-2)*118,b=Math.abs(Math.sin(NOW*2.2+i*.7))*12,a=[-.10,.07,-.05,.09,-.06][i]+Math.sin(NOW*1.1+i)*.02;c.save();c.translate(px,-b);c.rotate(a);
  c.save();c.shadowColor='rgba(10,6,30,.5)';c.shadowBlur=18;c.shadowOffsetY=10;rr(c,-54,-50,108,112,24);c.fillStyle='#b9b2cc';c.fill();c.restore();
  const g=c.createLinearGradient(0,-54,0,50);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#efeaf8');rr(c,-54,-54,108,106,24);c.fillStyle=g;c.fill();c.lineWidth=4;c.strokeStyle='#fff';c.stroke();txt(c,ch,0,2,{s:78,f:FD,w:400,col:col[i]});c.restore()});
 const T=[...'パーティ'];T.forEach((ch,i)=>{const px=(i-1.5)*122+6,b=Math.sin(NOW*2.2+i*.8)*5,s=i===3?112:138;c.save();c.translate(px,146+b+(i===3?12:0));c.rotate([-.05,.02,-.02,.06][i]);
  c.font=`400 ${s}px ${FD}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.save();c.shadowColor='rgba(10,6,30,.55)';c.shadowBlur=16;c.shadowOffsetY=9;c.lineWidth=30;c.strokeStyle='#fff';c.strokeText(ch,0,0);c.restore();c.lineWidth=17;c.strokeStyle='#b3261e';c.strokeText(ch,0,0);const g=c.createLinearGradient(0,-s*.45,0,s*.45);g.addColorStop(0,'#fff3a0');g.addColorStop(.5,'#ffcf2e');g.addColorStop(1,'#ff9a1a');c.fillStyle=g;c.fillText(ch,0,0);c.restore()});c.restore()}
const TITLE_SUB={party:'すごろくで スターを あつめろ！',free:'すきな ミニゲームを えらんで あそぶ',cup:'先に きめた回数 かった人が ゆうしょう',surv:'1人用。まけるまで どこまで いける？',online:'はなれた 友だちと あそぶ',help:'あそびかた・マスの いみ',home:'ほかの ゲームへ',resume:'とちゅうの すごろくを つづける'};
TITLE.draw=function(c){UI3.ox=-170;const on=uiWorld(c,[0,10,3,13,6,1]);if(!on)uiBack(c,'park');
 {const g=c.createLinearGradient(700,0,1280,0);g.addColorStop(0,'rgba(20,12,44,0)');g.addColorStop(1,'rgba(20,12,44,.55)');c.fillStyle=g;c.fillRect(700,0,580,H);const q=c.createLinearGradient(0,470,0,H);q.addColorStop(0,'rgba(20,12,44,0)');q.addColorStop(1,'rgba(20,12,44,.55)');c.fillStyle=q;c.fillRect(0,470,W,H-470)}
 uiLogo(c,410,132,1);
 // 手前に ならぶ 顔ぶれ（14ひきが 5ひきずつ 入れかわる）
 {const T=NOW*.16,b=Math.floor(T),f=T-b;for(let k=0;k<5;k++){const ci=(b*5+k*3)%CHARS.length,x=120+k*146,e=f<.08?easeBack(f/.08):f>.95?1-(f-.95)/.05:1;c.save();shade(c,x,646,62*e,.55);drawChar(c,ci,x,586+(1-e)*160,66,{noShadow:true,alpha:clamp(e,0,1),mood:k===(Math.floor(NOW*.8)%5)?'happy':null,lx:.25,yaw:.2,jump:k===(Math.floor(NOW*.8)%5)?Math.abs(Math.sin(NOW*5))*14:0});c.restore()}}
 const o=this.opts(),n=o.length,bh=n>7?62:68,gap=9,y0=(H-n*(bh+gap)+gap)/2+4;this.rects=[];
 o.forEach(([k,s],i)=>{const sel=i===this.sel,x=850-(sel?22:0),w=390+(sel?22:0),y=y0+i*(bh+gap);this.rects.push([x,y,w,bh]);if(sel)uiGold(c,x,y,w,bh,20);else uiPanel(c,x,y,w,bh,20);
  let fs=s.length>11?20:27;c.font=`400 ${fs}px ${FD}`;const mw=c.measureText(s).width;if(mw>w-50)fs=Math.floor(fs*(w-50)/mw);txt(c,s,x+26,y+(sel?bh*.36:bh*.5),{s:fs,a:'left',f:FD,w:400,col:sel?C.ink:'#fff'});if(sel)txt(c,TITLE_SUB[k]||'',x+27,y+bh*.74,{s:15,a:'left',col:'#5b3a12'})});
 txt(c,'▲▼ えらぶ　　A / Space / Enter'+(COARSE?' / タップ':'')+'　けってい',410,672,{s:18,col:'#fff',st:C.ink,sw:5});txt(c,gpStatus(),410,699,{s:14,col:'#fff',st:C.ink,sw:4})};
// ---- したく
var UI_BTH={};function uiBoardPic(id){let i=UI_BTH[id];if(!i){i=UI_BTH[id]=new Image();i.src='party/m/b_'+id+'.webp?v='+MG_V;i.onload=()=>{i.ok=1}}return i.ok?i:null}
SETUP.draw=function(c){const MODE=this.mode,FREE=MODE==='free';UI3.ox=0;if(!(MODE==='party'&&uiWorld(c,null)))uiBack(c,{free:'beach',cup:'castle',surv:'volcano',party:'park'}[MODE]||'park');c.fillStyle='rgba(22,14,48,.46)';c.fillRect(0,0,W,H);
 const sl=this.slots,host=sl.findIndex(s=>s),allReady=host>=0&&sl.every(s=>!s||s.ready);const hd={free:'ミニゲーム',cup:'ミニゲーム大会',surv:'サバイバル',party:'パーティ'}[MODE]||'パーティ';
 txt(c,hd,48,42,{s:32,a:'left',f:FD,w:400,col:'#fff',st:C.ink,sw:8});const step=!allReady?(host<0?0:1):2;
 [['1','さんか'],['2','キャラを きめる'],['3','ルールを きめて スタート']].forEach(([n,s],i)=>{const x=262+[0,118,316][i],on=i===step;circ(c,x,42,17);c.fillStyle=on?C.gold:'rgba(255,255,255,.28)';c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();txt(c,n,x,43,{s:19,f:FD,w:400,col:on?C.ink:'#fff'});txt(c,s,x+26,43,{s:18,a:'left',col:on?'#ffe08a':'#fff',st:C.ink,sw:4})});
 if(this.warn>0)txt(c,'サバイバルは 1人で あそぶよ！',W/2,72,{s:20,col:'#ffb0a0',st:C.ink,sw:5});
 for(let i=0;i<4;i++){const x=48+i*300,y=78,w=284,h=276,s=sl[i];
  if(!s){uiPanel(c,x,y,w,h,24,'rgba(38,28,66,.55)','rgba(26,18,48,.62)','rgba(255,255,255,.35)');txt(c,(i+1)+'P',x+30,y+30,{s:22,f:FD,w:400,col:'rgba(255,255,255,.75)'});txt(c,'COM',x+w/2,y+104,{s:42,f:FD,w:400,col:'rgba(255,255,255,.32)'});const nx=sl.indexOf(null)===i,b=nx?Math.sin(NOW*4)*3:0;if(nx)uiGold(c,x+34,y+160+b,w-68,66,18);txt(c,nx?'ボタンを おして さんか':'あいている 席',x+w/2,y+(nx?181+b:190),{s:nx?17:18,col:nx?C.ink:'rgba(255,255,255,.7)'});if(nx)txt(c,'A / Space / Enter',x+w/2,y+207+b,{s:18,f:FD,w:400,col:C.red});continue}
  const ch=CHARS[s.ci];uiPanel(c,x,y,w,h,24,mixc(ch.col,'#ffffff',.30),mixc(ch.dark,'#201038',.18),s.ready?'#ffe066':'#fff',s.ready?5:3);
  c.save();rr(c,x,y,w,h,24);c.clip();glow(c,x+w/2,y+126,170,'255,255,255',.42);c.globalAlpha=.10;c.fillStyle='#fff';c.translate(x+w/2,y+126);c.rotate(NOW*.12);for(let k=0;k<10;k++){c.rotate(Math.PI/5);c.beginPath();c.moveTo(0,0);c.lineTo(260,-34);c.lineTo(260,34);c.fill()}c.restore();
  {const g=c.createLinearGradient(0,y+176,0,y+206);g.addColorStop(0,'#fffdf4');g.addColorStop(1,'#d9cfe6');c.fillStyle='rgba(20,10,40,.35)';ell(c,x+w/2,y+198,76,20);c.fill();c.fillStyle='#b8aecb';ell(c,x+w/2,y+190,68,19);c.fill();c.fillStyle=g;ell(c,x+w/2,y+183,68,19);c.fill()}
  drawChar(c,s.ci,x+w/2,y+116,72,{mood:s.ready?'happy':null,anim:s.ready?'win':undefined,noShadow:true,yaw:s.ready?0:Math.sin(NOW*.9)*.35});
  rr(c,x+14,y+14,58,30,15);c.fillStyle='rgba(38,28,66,.9)';c.fill();txt(c,(i+1)+'P',x+43,y+30,{s:19,f:FD,w:400,col:'#fff'});txt(c,DEVNAME[s.dev],x+w-18,y+30,{s:15,a:'right',col:'#fff',st:'rgba(38,28,66,.8)',sw:4});if(FREE&&this.wins[i])txt(c,`${this.wins[i]}勝`,x+w-18,y+58,{s:19,a:'right',f:FD,w:400,col:C.gold,st:C.ink,sw:5});
  txt(c,ch.name,x+w/2,y+222,{s:27,f:FD,w:400,col:'#fff',st:C.ink,sw:7});
  if(s.ready){uiGold(c,x+w/2-62,y+240,124,34,17);txt(c,'OK！',x+w/2,y+258,{s:20,f:FD,w:400})}
  else{for(const k of[-1,1]){const ax=x+w/2+k*(112+Math.sin(NOW*6)*3);c.fillStyle=C.gold;c.strokeStyle='#fff';c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(ax+k*13,y+120);c.lineTo(ax-k*8,y+102);c.lineTo(ax-k*8,y+138);c.closePath();c.stroke();c.fill()}
   const tk=this.taken(i),N=CHARS.length,sp=17.5;for(let k=0;k<N;k++){circ(c,x+w/2+(k-(N-1)/2)*sp,y+249,k===s.ci?7:4.5);c.fillStyle=k===s.ci?'#ffe066':tk.includes(k)?'rgba(20,10,40,.45)':'rgba(255,255,255,.8)';c.fill()}
   txt(c,`◀▶ えらぶ　${aLabel(s.dev)} けってい　${bLabel(s.dev)} ぬける`,x+w/2,y+267,{s:13,col:'#fff',st:'rgba(38,28,66,.8)',sw:4})}}
 // ルール
 const rows=this.rows(),n=rows.length,py=370,ph=284,L=n-1,px=FREE||MODE==='party'?414:200,pw=FREE||MODE==='party'?818:880;c.save();if(!allReady)c.globalAlpha=.42;
 if(MODE==='party'||FREE){uiPanel(c,48,py,350,ph,22);const key=FREE?MG_ORDER[this.fo.g%MG_ORDER.length]:null,b=BOARDS[this.opt.board%BOARDS.length];c.save();rr(c,58,py+10,330,186,14);c.clip();if(FREE)drawThumb(c,key,58,py+10,330,186,{r:12});else{const I=uiBoardPic(b.id);if(I)c.drawImage(I,58,py+10,330,186);else{c.fillStyle='#3b98cf';c.fillRect(58,py+10,330,186)}}c.restore();
  txt(c,FREE?MGS[key].name:b.name,223,py+218,{s:23,f:FD,w:400,col:'#ffe08a'});const sub=FREE?MGS[key].ctl:b.sub;c.font=`700 14px ${FB}`;const q=[];let l='';for(const t of(sub||'').split(/([ 　])/)){if(c.measureText(l+t).width>322){q.push(l);l=t.trim()}else l+=t}q.push(l);q.slice(0,2).forEach((t,k)=>txt(c,t,223,py+244+k*20,{s:14,col:'#fff'}))}
 uiPanel(c,px,py,pw,ph,22);const go=54,rh=Math.min(36,(ph-go-26)/L);rows.forEach((r,k)=>{const sel=allReady&&k===this.row;if(k===L){const y=py+ph-go-10;if(sel)uiGold(c,px+pw/2-190,y,380,go,27);else uiPanel(c,px+pw/2-190,y,380,go,27,'#ef5a48','#c93228');txt(c,r[0],px+pw/2,y+go/2+1,{s:27,f:FD,w:400,col:sel?C.red:'#fff'});return}
  const y=py+10+rh*k;if(sel){rr(c,px+12,y+1,pw-24,rh-2,11);c.fillStyle='#ffd84a';c.fill()}const cl=sel?C.ink:'#fff';txt(c,r[0],px+34,y+rh/2+1,{s:19,a:'left',col:cl});txt(c,r[1],px+pw-(r[2]?190:40),y+rh/2+1,{s:r[2]?20:17,a:r[2]?'center':'right',col:sel?'#8a2a10':'#ffe9a8'});if(r[2]){c.fillStyle=sel?C.red:'rgba(255,255,255,.75)';for(const q of[-1,1]){const ax=px+pw-190+q*156;c.beginPath();c.moveTo(ax+q*9,y+rh/2);c.lineTo(ax-q*5,y+rh/2-9);c.lineTo(ax-q*5,y+rh/2+9);c.fill()}}});c.restore();
 const hp=host>=0?sl[host]:null;if(MGPICK.open&&hp&&allReady){MGPICK.draw(c,hp.dev);return}
 txt(c,!hp?'まずは 1人 さんかしてね（あいた席には COMが 入ります）':!allReady?'全員が OK！に なると ルールを きめられます':`${host+1}P（${DEVNAME[hp.dev]}）：▲▼ えらぶ　◀▶ かえる　${aLabel(hp.dev)} けってい${FREE?'　（ミニゲームの行で けってい＝一覧）':''}`,W/2,679,{s:18,col:'#fff',st:C.ink,sw:5});txt(c,'Esc / START：タイトルへ もどる',W/2,704,{s:14,col:'#fff',st:C.ink,sw:4})};
// ---- 盤面の 札（顔は 札から とび出す）
function hudCards(c,pos){G.players.forEach((p,i)=>{const[x,y]=pos[i],ch=CHARS[p.ci],cur=G.cur===i;p.dc+=(p.coins-p.dc)*Math.min(1,DT*9);if(Math.abs(p.coins-p.dc)<.5)p.dc=p.coins;c.save();c.translate(x,y);if(cur)c.translate(0,Math.sin(NOW*5)*2);
 if(cur){c.save();c.shadowColor='#ffe066';c.shadowBlur=22;rr(c,-3,-3,236,98,24);c.fillStyle='#ffd84a';c.fill();c.restore()}
 uiPanel(c,0,0,230,92,20,'rgba(46,34,78,.94)','rgba(28,20,52,.96)',cur?'#ffe066':'#fff',cur?4:3);c.save();rr(c,1.5,1.5,227,89,19);c.clip();const g=c.createLinearGradient(0,0,86,92);g.addColorStop(0,mixc(ch.col,'#ffffff',.35));g.addColorStop(1,ch.dark);c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(86,0);c.lineTo(68,92);c.lineTo(0,92);c.fill();c.restore();
 drawChar(c,p.ci,38,46,31,{noShadow:true,mood:p.happy>0?'happy':p.sad>0?'sad':null,yaw:i%2?-.2:.2});
 const rk=p.rank;c.save();c.translate(10,10);c.fillStyle=rk===1?'#ffcf2e':rk===2?'#dfe4ee':rk===3?'#e0a26a':'#a79fba';circ(c,0,0,16);c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();txt(c,''+rk,0,1,{s:18,f:FD,w:400,col:C.ink});c.restore();
 txt(c,pname(p),94,19,{s:16,a:'left',col:'#fff'});rr(c,172,9,48,20,10);c.fillStyle=p.human?ch.col:'rgba(255,255,255,.18)';c.fill();txt(c,p.human?(i+1)+'P':'COM',196,20,{s:12.5,col:'#fff'});
 if(p.curse){rr(c,94,-12,62,20,10);c.fillStyle='#8a2f6b';c.fill();txt(c,'のろい',125,-2,{s:12,col:'#fff'})}
 if(!PR3(c,'star',0,99,48,11))drawStar(c,99,48,12,0,C.gold,2.5);txt(c,''+p.stars,117,49,{s:25,a:'left',f:FD,w:400,col:'#fff'});drawCoin(c,160,48,11,1);txt(c,''+Math.round(p.dc),176,49,{s:25,a:'left',f:FD,w:400,col:p.coinFlash>0?'#ff9a8a':'#ffe9a8'});
 for(let k=0;k<3;k++){rr(c,92+k*31,63,26,24,7);c.fillStyle='rgba(255,255,255,.12)';c.fill();if(p.items[k])drawItemIcon(c,p.items[k],105+k*31,75,25)}
 c.fillStyle=p.color==='blue'?C.blue:p.color==='red'?C.red:C.green;circ(c,208,75,8);c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.restore()})}
// 題名などの 漢字を 先に 読む（書体が 途中で かわって 見えないように）
try{document.fonts.load('400 40px "Dela Gothic One"','島大会一覧草原城雪山勝負人用対戦記録港海火宇宙位番決定順');document.fonts.load('800 20px "Zen Maru Gothic"','島大会一覧草原城雪山勝負人用対戦')}catch(e){}
