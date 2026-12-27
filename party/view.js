'use strict';
/* 立体の盤面と 2D（文字・札）を つなぐ。party.html の 変数（G・BOARD・cam・CHARS など）を そのまま 見る。
   立体が 使えない時は なにもしない＝今までの 2D で 動く */
var V3={on:false,last:0,sm:0,hit:0,flash:0,yaw:{}};
function v3(){return !!(BD.v3&&window.G3&&G3.ok&&G3.has(BD.id))}
const V3Z=z=>z*(1+.38*clamp((z-.62)/.38,0,1));               // 近よった時は もう一歩 寄る
// 通行料の 札の 場所：入口の マスの まわりで、どの マスからも いちばん 遠い所（前は 札が マスを かくしていた）
let GL_=null;function gateLab(g){if(GL_&&GL_.b===BOARD)return GL_.p;let best=null,bs=-1;for(let a=0;a<24;a++)for(const d of[70,88,106]){const x=g.x+Math.cos(a/12*Math.PI)*d*1.15,y=g.y+Math.sin(a/12*Math.PI)*d*.8;let m=1e9;for(const n of BOARD.nodes)m=Math.min(m,Math.hypot(Math.max(0,Math.abs(n.x-x)-52),(n.y-y)*1.25));m=Math.min(m,46)-d*.06;if(m>bs){bs=m;best=[x,y]}}GL_={b:BOARD,p:best};return best}
function v3xy(x,y,h){return G3.proj(x,y,h===undefined?G3.hAt(x,y):h)}
// 文字や札を 盤面の 1点に 立てる
function v3at(c,x,y,h,fn,k=1){const[a,b]=v3xy(x,y,h);if(a<-200||a>W+200||b<-200||b>H+200)return;c.save();c.translate(a,b);const s=clamp(V3Z(cam.z)*k,.5,1.6);c.scale(s,s);fn(c);c.restore()}
function spaceTile(g,n,R){const t=n.key.split('|')[0];
 if(t==='star'){const q=g.createRadialGradient(0,-R*.2,4,0,0,R);q.addColorStop(0,'#fff6b8');q.addColorStop(.6,'#ffc62e');q.addColorStop(1,'#f09a10');g.fillStyle=q;circ(g,0,0,R);g.fill();g.lineWidth=R*.07;g.strokeStyle='#fff';circ(g,0,0,R*.80);g.stroke();return}
 const col=t==='shop'?['#ff9a3a','#d8651a']:(SPC[t]||SPC.blue);const q=g.createRadialGradient(-R*.25,-R*.35,R*.1,0,0,R*1.02);const[f,d]=col;q.addColorStop(0,mixc(f,'#ffffff',.42));q.addColorStop(.5,f);q.addColorStop(1,d);g.fillStyle=q;circ(g,0,0,R);g.fill();
 g.lineWidth=R*.075;g.strokeStyle='rgba(255,255,255,.92)';circ(g,0,0,R*.82);g.stroke();g.fillStyle='rgba(255,255,255,.16)';ell(g,0,-R*.36,R*.62,R*.34);g.fill();
 g.save();g.scale(R/19,R/19);
 if(t==='shop'){g.fillStyle='#fff';rr(g,-8.5,-3,17,12.5,2.5);g.fill();g.lineWidth=2.2;g.strokeStyle='#fff';g.beginPath();g.arc(0,-3,4.8,Math.PI,0);g.stroke();drawCoin(g,0,3.4,3.6)}
 else if(t==='cannon'){g.fillStyle='#fff';g.save();g.rotate(-.65);rr(g,-7,-4.2,18,8.4,2.6);g.fill();g.fillRect(9.4,-5.4,3,10.8);g.restore();circ(g,-3.5,5.4,5);g.fill();g.fillStyle=f;circ(g,-3.5,5.4,2);g.fill()}
 else spaceSymbol(g,0,0,t,f);g.restore()}
function mixc(a,b,t){const h=s=>s[0]==='r'?s.match(/[\d.]+/g).slice(0,3).map(Number):[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a.length===4&&a[0]==='#'?'#'+[...a.slice(1)].map(q=>q+q).join(''):a),y=h(b);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()})`}
function v3people(){const L=[];for(const p of G.players){const q={id:CHARS[p.ci].id,x:p.wx,y:p.wy,alpha:p.alpha,anim:'idle',face:'n',yaw:0,s:lerp(1.45,1.08,clamp((cam.z-.62)/.38,0,1))};const cur=G.cur===p.i;
  if(p.fly){const f=p.fly;q.x=f.x;q.y=f.y;q.g=G3.hAt(f.x,f.y);q.h=f.h;q.anim='float';q.yaw=f.yaw;q.face='o'}
  else if(p.hop){const t=clamp(p.hop.t,0,1),h0=G3.nh(p.hop.a),h1=G3.nh(p.hop.b);q.x=lerp(p.hop.fx,p.hop.tx,t);q.y=lerp(p.hop.fy2??p.hop.fy,p.hop.ty,t);q.g=lerp(h0,h1,t);q.h=q.g+Math.sin(Math.PI*t)*30;q.anim='hop';q.k=t;q.yaw=Math.atan2(p.hop.tx-p.hop.fx,p.hop.ty-p.hop.fy);q.face='n'}
  else{q.g=q.h=G3.nh(p.node);
   if(p.jumpT>0){q.h+=Math.sin(p.jumpT/.3*Math.PI)*30;q.anim='hit';q.k=1-p.jumpT/.3;q.face='a'}
   else if(G.starGet&&G.starGet.p===p){q.anim='hold';q.face='g'}
   else if(p.happy>0){q.anim=p.happy>1.6?'win':'happy';q.face=p.happy>1.6?'g':'h'}
   else if(p.sad>0){q.anim=p.sad>1.6?'cry':'sad';q.face=p.sad>1.6?'c':'s'}
   else if(p.emo){q.anim=p.emo.an;q.face=p.emo.fa}
   else if(G.villain){q.anim='shock';q.face='o'}
   else if(cur&&G.tmenu){/* 番が 来た：はじめは 手をふる → あとは きょろきょろ。「考える顔」は 小さいと 怒って 見えた */const m=G.tmenu;m.t0??=NOW;const t=NOW-m.t0;if(t<1.3){q.anim='wave';q.face='h'}else{q.hx=Math.sin(NOW*1.1)*.4;q.hy=-.08}}
   else if(cur&&(G.dice||G.customUI)){q.hy=-.30;q.face='g'}
   else if(cur&&G.junc){q.anim='think';q.face='u'}
   else{const k=(NOW*.21+p.i*.37)%1;if(!cur&&k<.10){q.anim='wave';q.face='h'}else q.hx=Math.sin(NOW*.7+p.i*2)*.3}}
  if(window.lowG_&&lowG_()&&!p.fly)q.h+=9+Math.sin(NOW*1.9+p.i*1.7)*6;if(p.fly&&p.fly.kind&&p.fly.on){q.h+=22;q.veh=1;q.anim='happy';q.face='h'}if(p.spin)q.yaw=NOW*18;if(p.fly&&p.fly.tum){q.face='c';q.anim='shock'}if(G.cartP===p){q.h=q.g+15;q.anim='happy';q.face='h';if(p.hop)p.cy=q.yaw;else q.yaw=p.cy??q.yaw;const T_=p.ct||(p.ct=[]);if(!T_.length||Math.hypot(T_[0][0]-q.x,T_[0][1]-q.y)>5)T_.unshift([q.x,q.y,q.g,q.yaw]);T_.length=Math.min(T_.length,60);p.ctail=T_}else if(p.ct){p.ct=null;p.ctail=null}
  L.push(q)}return L}
function v3fxGround(p){if(p.oy===undefined){p.ox=p.x;p.oy=p.y;p.h0=G3.hAt(p.x,p.y)}return p}
function drawBoard3(c){const dt=clamp(NOW-V3.last,0,.1);V3.last=NOW;const z=V3Z(cam.z);
 const key=[G.starFly?-1:G.starNode,G.flip,G.night,G.hapToChance,bridgeOff()].join();const nd=BOARD.nodes.filter(n=>!(n.branch&&bridgeOff())).map(n=>({id:n.id,x:n.x,y:n.y,key:n.id===G.starNode&&!G.starFly?'star':n.type==='shop'?'shop':effType(n)}));G3.nodes(nd,BD.id+key,spaceTile);
 const S={t:NOW,x:cam.x,y:cam.y,z,sx:0,sy:0,people:v3people(),parts:[],dice:[],arrows:[]};V3.S=S;
 if(G.shake>0){const a=Math.min(1,G.shake)*9;S.sx=(Math.sin(NOW*61)+Math.sin(NOW*37))*a*.5;S.sy=Math.sin(NOW*53)*a*.6}
 V3.flash=Math.max(0,V3.flash-dt*3.2);S.flash=V3.flash*.55;S.night=!!G.night;S.props=(G.props||[]).slice();for(const p of G.players)if(p.ctail){let d=0,k=0;const T_=p.ctail;for(let i=0;i<T_.length&&k<3;i++){if(i)d+=Math.hypot(T_[i][0]-T_[i-1][0],T_[i][1]-T_[i-1][1]);if(d>=k*62){S.props.push({k:'cart',c:k,x:T_[i][0],y:T_[i][1],h:T_[i][2],s:1,rx:0,ry:T_[i][3],rz:0});k++}}}S.wave=BD.id==='sea'?G.wave||0:0;if(BD.id==='sky'){const E=i=>{const n=NODE(i);return[n.x,n.y,G3.nh(i)]};S.brg=[E(BOARD.J),...BOARD.bids.map(E),E(BOARD.M)];S.brOn=!bridgeOff()}S.erupt=V3.er=Math.max(0,(V3.er||0)-dt*.5);S.dim=V3.dim=lerp(V3.dim||0,G.villain?1:0,Math.min(1,dt*5));
 if(G.starFly){const f=G.starFly;S.star={x:f.x,y:f.gy??f.y,h:(f.gh??60)+(f.up??0),fly:1}}else if(G.starNode>=0){const n=NODE(G.starNode);S.star={x:n.x,y:n.y,h:G3.nh(n.id)}}
 if(G.starGet){const g=G.starGet;g.t+=dt;const p=g.p,e=easeBack(Math.min(1,g.t*2.2));S.hold={x:p.wx,y:p.wy+2,h:G3.nh(p.node)+lerp(190,104,Math.min(1,g.t*2)),s:23*e,r:Math.max(0,1-g.t)*14+Math.sin(NOW*3)*.4};if(G.starNode===p.node&&!G.starFly)S.star=null}
 if(G.cur>=0&&!P(G.cur).fly){const p=P(G.cur);S.ring={x:p.wx,y:p.hop?S.people[p.i].y:p.wy,h:S.people[p.i].g,col:CHARS[p.ci].col}}
 const dp=G.dice?G.dice.p:G.customUI?G.customUI.p:null;if(dp){const h=G3.nh(dp.node)+122,B=G.dice?G.dice.blocks:[{v:G.customUI.v,still:1,pop:0}],n=B.length;B.forEach((b,k)=>{const old=b.done&&G.dice&&k!==G.dice.k&&!G.dice.total;S.dice.push({x:dp.wx+(k-(n-1)/2)*62,y:dp.wy,h:h+(b.done?10:Math.sin(NOW*4+k)*3),s:old?36:46,v:b.v,done:b.done,still:b.still,pop:b.pop,curse:dp.curse&&!b.done})})}
 if(G.junc){const n=NODE(G.junc.node);S.arrows=G.junc.opts.map((o,i)=>{const m=NODE(o);return{x:n.x,y:n.y,h:G3.nh(n.id),a:Math.atan2(m.y-n.y,m.x-n.x),sel:i===G.junc.sel}})}
 for(const p of FX.parts){if(!p.world)continue;v3fxGround(p);S.parts.push({x:p.x,y:p.oy+6,h:Math.max(p.h0-6,p.h0+34+(p.oy-p.y)*1.1),r:p.r*1.15*(p.sh==='s'?1.7:p.sh==='m'?1.6:1),rot:p.rot,k:p.sh==='s'?1:p.sh==='r'?2:p.sh==='m'?3:0,col:p.col,a:clamp(p.life*2,0,1)})}
 G3.size(cv.width,cv.height);c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.restore();G3.frame(S,dt);
 if(window.showVeil)showVeil(c);
 // ---- ここから 2D の 札
 {const n0=BOARD.nodes[0];if(!G.players.some(p=>p.alpha>.1&&Math.hypot(p.wx-n0.x,p.wy-n0.y)<130))v3at(c,n0.x-52,n0.y-14,G3.nh(0),c=>{c.lineWidth=3;c.strokeStyle='#5b3a22';c.beginPath();c.moveTo(-8,0);c.lineTo(-8,-62);c.stroke();rr(c,-10,-64,64,24,6);c.fillStyle=C.red;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();txt(c,'START',22,-51,{s:14,f:FD,w:400,col:'#fff'})},.9)}
 const gp=NODE(BOARD.bids[0]),[gx_,gy_]=gateLab(gp);v3at(c,gx_,gy_,G3.nh(gp.id)+4,c=>{const L_=BD.gateShort+' '+TOLL;c.font=`800 14px ${FB}`;const w_=Math.max(104,c.measureText(L_).width+50);rr(c,-w_/2,-15,w_,30,15);c.fillStyle='rgba(43,33,64,.88)';c.fill();c.lineWidth=2.5;c.strokeStyle='#ffe08a';c.stroke();drawCoin(c,-w_/2+18,0,8);txt(c,L_,10,1,{s:14,col:'#fff'})},.85);
 for(const k in G.traps||{}){const n=NODE(+k);v3at(c,n.x+20,n.y+6,G3.nh(n.id),c=>{c.fillStyle='#4a4f5c';c.beginPath();for(let j=0;j<16;j++){const a=j/16*Math.PI*2,r0=j%2?9:15;c.lineTo(Math.cos(a)*r0,Math.sin(a)*r0*.8)}c.closePath();c.fill();c.lineWidth=2;c.strokeStyle='#1d1a28';c.stroke();c.fillStyle=CHARS[P(G.traps[k]).ci].col;ell(c,0,0,6,5);c.fill()})}
 if(G.junc&&G.junc.info){const n=NODE(G.junc.node);G.junc.opts.forEach((o,i)=>{const inf=G.junc.info[i],m=NODE(o),a=Math.atan2(m.y-n.y,m.x-n.x),sel=i===G.junc.sel,toll=isToll(G.junc.node,o);if(!inf)return;const L=[inf.star<99?`★まで ${inf.star}`:'',...inf.seen,toll?`通行料 ${TOLL}コイン`:''].filter(Boolean);if(!L.length)return;const[x,y]=v3xy(n.x+Math.cos(a)*150,n.y+Math.sin(a)*165,G3.nh(n.id)+10),bw=136,bh=L.length*24+14;rr(c,x-bw/2,y-bh/2,bw,bh,12);c.fillStyle=sel?'#fff8dc':'rgba(255,255,255,.86)';c.fill();c.lineWidth=sel?4:2.5;c.strokeStyle=sel?C.gold:'rgba(43,33,64,.7)';c.stroke();L.forEach((l,k)=>txt(c,l,x,y-bh/2+20+k*24,{s:17,col:l==='わな'||l==='ピンチ'?C.redD:l.startsWith('★')?'#b26a00':C.ink}))})}
 if(!G.mapView||1)for(const p of G.players){if(p.alpha<.1||p.fly)continue;const q=S.people[p.i],cur=G.cur===p.i,busy=dp===p;if(busy)continue;const hh=q.h+(q.anim==='win'||q.anim==='hold'||q.anim==='happy'?104:92);const col=CHARS[p.ci].dark;
  if(p.human)v3at(c,q.x,q.y,hh,c=>{const me=SY.on&&isMine(p),t=pTag(p);let w=36;if(SY.on){c.font=`800 14px ${FB}`;w=Math.max(36,c.measureText(t).width+18)}rr(c,-w/2,-11,w,21,10.5);c.fillStyle=me?C.gold:col;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();txt(c,t,0,0,{s:14,col:me?C.ink:'#fff'})},SY.on?1.1:.95);
  if(cur&&!G.mapView&&!(G.stepsLeft>0))v3at(c,q.x,q.y,hh+(p.human?20:4),c=>{const b=-Math.abs(Math.sin(NOW*5))*10;c.fillStyle=CHARS[p.ci].col;c.strokeStyle='#fff';c.lineWidth=3;c.lineJoin='round';c.beginPath();c.moveTo(-13,b-17);c.lineTo(13,b-17);c.lineTo(0,b);c.closePath();c.stroke();c.fill()})}
 if(window.talkDraw)talkDraw(c,S);
 for(const f of FX.floats){if(!f.world)continue;if(f.oy===undefined){f.ox=f.x;f.oy=f.y;f.h0=G3.hAt(f.x,f.y+60)}const k=f.t/f.dur;const[x,y]=v3xy(f.x,f.y+60,f.h0+96);c.globalAlpha=k>.75?(1-k)/.25:1;const pop=k<.12?easeBack(k/.12):1;txt(c,f.text,x,y-easeOut(Math.min(1,k*1.6))*46,{s:f.size*1.15*pop,f:FD,w:400,col:f.col,st:C.ink,sw:8})}c.globalAlpha=1;
 if(G.aim)drawAim3(c);
 if(!G.mapView){drawHUD(c);v3dice(c);drawTurnMenu(c)}else if(!(SY.on&&ON.map)){rr(c,W/2-200,H-70,400,46,23);c.fillStyle=C.ink;c.fill();const p=G.cur>=0?P(G.cur):null;txt(c,`マップ　${p?aLabel(p.dev):'A'}：もどる`,W/2,H-47,{s:20,col:'#fff'});drawLegend(c)}
 if(G.orderUI)drawOrderUI(c);if(window.drawStarShow)drawStarShow(c);drawFx(c,false);drawOverlay(c);drawBanners(c);drawDialog(c)}
function v3dice(c){if(G.dice){const p=G.dice.p,[x,y]=v3xy(p.wx,p.wy,G3.nh(p.node)+122);const s=V3Z(cam.z);if(G.dice.total)txt(c,'合計 '+G.dice.total,x,y-62*s,{s:36,f:FD,w:400,col:C.gold,st:C.ink,sw:9});
  if(p.human&&isMine(p)&&!G.dice.blocks[G.dice.k].done)keyHint(c,x,y-56*s,`${aLabel(p.dev)}：たたく${G.dice.allowMenu&&G.dice.k===0?'　'+bLabel(p.dev)+'：もどる':''}`)}
 if(G.customUI){const p=G.customUI.p,[x,y]=v3xy(p.wx,p.wy,G3.nh(p.node)+122),s=V3Z(cam.z);c.fillStyle=C.gold;c.strokeStyle=C.ink;c.lineWidth=3;for(const k of[-1,1]){c.beginPath();c.moveTo(x+k*66*s,y);c.lineTo(x+k*46*s,y-15);c.lineTo(x+k*46*s,y+15);c.closePath();c.fill();c.stroke()}if(p.human&&isMine(p))keyHint(c,x,y-56*s,'◀▶でえらぶ　'+aLabel(p.dev)+'：けってい')}
 if(G.stepsLeft>0&&G.cur>=0&&!G.dice){const p=P(G.cur);if(p.fly)return;const q=p.hop?{x:lerp(p.hop.fx,p.hop.tx,clamp(p.hop.t,0,1)),y:p.hop.ty}:{x:p.wx,y:p.wy};const[x,y]=v3xy(q.x,q.y,G3.nh(p.node)+128);circ(c,x,y,27);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle=CHARS[p.ci].dark;c.stroke();txt(c,''+G.stepsLeft,x,y+2,{s:32,f:FD,w:400,col:C.ink})}}
function keyHint(c,x,y,s){c.font=`800 18px ${FB}`;const w=c.measureText(s).width+34;x=clamp(x,w/2+10,W-w/2-10);rr(c,x-w/2,y-18,w,36,18);c.fillStyle='rgba(43,33,64,.88)';c.fill();txt(c,s,x,y+1,{s:18,col:'#fff'})}
/* ---- たいほうマス：動く ねらいを 止めて とぶ（★の 1つ手前を ねらえるか） */
function drawAim3(c){const a=G.aim,n=NODE(a.L[Math.round(a.i)]);const[x,y]=v3xy(n.x,n.y,G3.nh(n.id)+2);const z=V3Z(cam.z),r=(a.lock?30:38+Math.sin(NOW*10)*4)*z;c.save();c.translate(x,y);c.scale(1,.77);c.rotate(NOW*2);for(const[w,col]of[[9,'#fff'],[5,a.lock?C.gold:C.red]]){c.lineWidth=w;c.strokeStyle=col;circ(c,0,0,r);c.stroke();for(let k=0;k<4;k++){c.beginPath();c.moveTo(Math.cos(k*Math.PI/2)*r*.6,Math.sin(k*Math.PI/2)*r*.6);c.lineTo(Math.cos(k*Math.PI/2)*r*1.35,Math.sin(k*Math.PI/2)*r*1.35);c.stroke()}}c.restore();
 const p=a.p;if(!a.lock&&p.human&&isMine(p))keyHint(c,W/2,H-150,`${aLabel(p.dev)}：うつ！　★の すぐ手前に おりると チャンス`)}
async function cannonEvent(p){sfx('fanfare');STATS.cannon=(STATS.cannon||0)+1;await say('たいほうマス！ ねらいを 止めて 好きな マスへ とんでいこう！',{owner:p.i});
 const N=BOARD.N,s=NODE(G.starNode);let c0=s?s.id:p.node+10;if(s&&s.branch)c0=BOARD.J;const L=[];for(let k=-9;k<=6;k++){const i=((c0+k)%N+N)%N;if(!isPass(NODE(i))||NODE(i).type==='start')if(i!==p.node&&i!==G.starNode)L.push(i)}
 const best=(()=>{let b=0,bd=1e9;L.forEach((id,k)=>{const d=stepsToStar(id);if(d<bd){bd=d;b=k}});return b})();let sx=0,sy=0;for(const i of L){sx+=NODE(i).x;sy+=NODE(i).y}await panTo(sx/L.length,sy/L.length,.74,.7);
 const a=G.aim={p,L,i:0,lock:false};let d=1,el=0;const sp=9.5,err=[3.2,1.7,.7][G.cpuLv]||1.5,goal=clamp(best+gauss()*err*.6,0,L.length-1),t0=rand(.8,2);let pv=0;
 await until(()=>{el+=DT;pv=a.i;a.i+=d*DT*sp;if(a.i>=L.length-1){a.i=L.length-1;d=-1}if(a.i<=0){a.i=0;d=1}if(Math.round(a.i)!==Math.round(pv))sfx('blip');if(p.human)return el>.3&&Input.pressed(p.dev,'a')||el>12;return el>t0&&Math.abs(a.i-goal)<.3});
 a.lock=true;sfx('ok');await wait(.45);const to=NODE(L[Math.round(a.i)]);followPlayer(p);await wait(.45);G.aim=null;const h0=v3()?G3.nh(p.node):0,h1=v3()?G3.nh(to.id):0,x0=p.wx,y0=p.wy,D=Math.hypot(to.x-x0,to.y-y0),T=clamp(D/760,.8,1.7);G.shake=.5;V3.flash=.7;sfx('boom');burst(x0,y0-20,34,['#fff','#ffd36b','#8d8fa0','#ff8a3c'],{world:true,max:340,up:140});
 const f=p.fly={x:x0,y:y0,h:h0,yaw:Math.atan2(to.x-x0,to.y-y0),t:0};await until(()=>{f.t=Math.min(1,f.t+DT/T);f.x=lerp(x0,to.x,f.t);f.y=lerp(y0,to.y,f.t);f.h=lerp(h0,h1,f.t)+Math.sin(Math.PI*f.t)*(120+D*.22);p.wx=f.x;p.wy=f.y;cam.tz=lerp(1,.72,Math.sin(Math.PI*f.t));if(Math.random()<.6)burst(f.x,f.y-(f.h-h0)*.9,1,['#fff','#ffe9a8'],{world:true,max:30,g:0});return f.t>=1});
 p.fly=null;p.node=to.id;p.wx=to.x;p.wy=to.y;followPlayer(p);G.shake=.35;sfx('hit');burst(to.x,to.y-10,20,['#fff','#e9d8a6'],{world:true,max:260,up:60});await wait(.35);const ds=stepsToStar(p.node);
 if(ds<=1){p.happy=1.6;sfx('star');await banner('ドンピシャ！',{col:C.goldD,dur:1.1});await say('スターの すぐ手前に ちゃくち！',{owner:p.i})}else await say(ds<99?`スターまで あと ${ds}マスの ところに ちゃくち！`:'ちゃくち せいこう！',{owner:p.i})}
async function kingEvent(p){sfx('fanfare');overview();await banner('王さまの おとおり！',{col:'#3a63b8',dur:1.3});const rk=ranking(),top=rk[0],low=rk[rk.length-1];if(top.i===low.i||top.rank===low.rank){await say('王さま「みな なかよく ならんでおるな！ ほうびに 5コインずつ じゃ」',{owner:p.i});for(const q of G.players)changeCoins(q,5);await wait(.6);followPlayer(p);return}
 const v=Math.min(10,P(top.i).coins);await say(`王さま「1位の ${pname(P(top.i))}よ、${pname(P(low.i))}に ${v}コイン わけてあげなさい」`,{owner:p.i});if(v>0){changeCoins(P(top.i),-v);P(top.i).sad=1.2;changeCoins(P(low.i),v);P(low.i).happy=1.5}await wait(.7);followPlayer(p)}
/* ---- 2D の 場面の キャラ（ミニゲーム・札・題名）も 立体の 絵に */
const MOOD3={happy:['happy','h'],sad:['sad','s'],dizzy:['dizzy','d'],win:['win','g'],cry:['cry','c'],angry:['angry','a'],shock:['shock','o'],think:['think','u']};
function drawChar3(c,ci,x,y,s,o){const G_=window.G3;if(!G_||!G_.ok)return false;const id=typeof ci==='string'?ci:CHARS[ci].id;const m=c.getTransform(),k=Math.hypot(m.a,m.b),cell=G_.CELL*s*1.93;let[an,fa]=MOOD3[o.mood]||['idle','n'];if(o.anim)an=o.anim;if(o.face)fa=o.face;const jump=o.jump||0,sp=o.sp||0;
 if(!o.mood&&!o.anim){if(jump>16)an='hop';else if(sp>150)an='run';else if(sp>30)an='walk'}
 let yaw=o.yaw;if(yaw===undefined){const lx=o.lx||0,ly=o.ly||0,q=Math.hypot(lx,ly);yaw=sp>30&&q>.08?Math.atan2(lx,ly):lx*.75}
 const r=G_.sprite(id,cell*k,{anim:an,face:fa,yaw,k:o.k??.5,t:o.t,talk:o.talk,hx:o.hx},c===ctx&&o.t===undefined);if(!r)return false;
 c.save();c.translate(x,y);if(o.alpha!==undefined)c.globalAlpha*=o.alpha;const fy=s*.98;
 if(!o.noShadow){c.fillStyle='rgba(25,15,45,.26)';ell(c,0,fy-s*.03,s*(.78-Math.min(.3,jump/200)),s*.22);c.fill()}
 c.translate(0,-(an==='hop'||an==='walk'||an==='run'?(jump>16?jump:0):jump));if(o.rot)c.rotate(o.rot);const sq=o.sq||0;if(sq){c.translate(0,fy);c.scale(1+sq*.14,1-sq*.14);c.translate(0,-fy)}
 const u=cell/G_.CELL;c.drawImage(G_.sheet(),r[0],r[1],r[2],r[2],-cell/2,fy-cell/2-.86*Math.cos(.30)*u+.02*u,cell,cell);c.restore();return true}
if(window.G3){G3.init(document.getElementById('gl'));G3.chars()}
