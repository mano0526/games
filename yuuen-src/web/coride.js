// コースターに 乗っている間の 遊び：手をはなすほど スリルが たまる。つかまる所で つかまっていないと こぼす
import {T,cl,damp,ss} from './gfx.js';import {$} from './ui.js';
export class CoRide{
 constructor(A,g){this.A=A;this.g=g;const c=A.R.coaster;if(!c)return;let b=0,m=0;for(let e=5;e<c.dur-10;e+=.1){const a=c.frame(c.s(e)).elements[13],d=c.frame(c.s(e+.6)).elements[13]-a;if(d<m){m=d;b=e}}this.snapE=Math.min(b,c.Z[0]?c.Z[0][0]-1.25:b)}
 // 部屋主が 出発を 決める
 host(dt){const A=this.A,c=A.R.coaster;if(!c||(A.room?.on&&!A.room.host))return;const t=this.g.t;if(c.t0<-1e8){c.t0=t-c.dur+40;return}if(c.on||c.e<0&&c.t0-t<9)return;const idle=c.e-c.dur;const ppl=[A.me.av,...[...A.peers.values()].map(p=>p.av)].filter(a=>a&&a.mode==='coaster').length;if(ppl&&!this.pp)this.pp=t;if(!ppl)this.pp=0;const go=ppl?t-this.pp>(A.peers.size?9:3.2)||this.now:idle>38;if(go&&idle>4){c.t0=t+(ppl?2.6:3);this.now=0;this.pp=0;A.au.say('pa','go',{v:.5,at:{x:-3,y:4,z:-36},ref:8});A.room?.ev?.('co',c.t0)}}
 begin(){this.su=this.d1=this.d2=0;this.v=0;this.pk=0;this.up=0;this.ut=0;this.zi=-1;this.miss=0;this.ok=0;this.sh=0;this.pic=null;this.gone=0;$('#thr').classList.remove('on')}
 hide(){$('#thr').classList.remove('on')}
 tick(dt,J){const A=this.A,c=A.R.coaster,ui=A.ui,av=A.me.av,e=c.e,on=c.on;const g=this.g;
  if(!on){if(this.gone){this.end();return}av.ex='smile';av.wind=0;if(e<0&&c.t0-c.t<3.2){ui.prompt([['','バーが おります','s']]);if(!this.bar){this.bar=1;A.au.play('bar');A.in.rumble(.5,.2,160)}}else{ui.prompt([['use',A.peers.size?'出発の 合図':'出発'],['back','おりる','s']]);if(J.d.use){this.now=1;if(A.room?.on&&!A.room.host)A.room.ev('cg',1);A.au.play('bell')}if(J.h.back&&J.d.back||J.d.menu){g.off()}}return}
  if(!this.gone){this.gone=1;this.bar=0;A.au.play('bell');A.me.fp.coaster??=1}
  const v=c.v(e),G=c.g(e),up=J.h.hand||J.h.fire;$('#thr').classList.add('on');av.wind=v*.035;
  // つかまる 所
  let z=null,zi=-1;for(let i=0;i<c.Z.length;i++){const q=c.Z[i];if(e>q[0]-1.3&&e<q[1]){z=q;zi=i}}const warn=z&&e<z[0],inz=z&&e>=z[0];
  if(warn&&this.zi!==zi){this.zi=zi;this.zs=0;ui.cap('つかまれ！','',1300,'r');A.au.play('warn')}
  if(up&&!this.up){A.au.play('hands');av.do('up',999);if(v>9&&!this.su){this.su=1;g.say(av,'up')}}if(!up&&this.up){av.acd=0;A.au.play('grab');A.in.rumble(.3,.3,60);if(warn&&z[0]-e<.75&&this.ut>.8){this.v+=9;this.ok++;ui.cap('ぎりぎり！','＋9',900);A.au.play('good')}}
  this.up=up;this.ut=up?this.ut+dt:0;const wild=cl((v-5)/18)+cl(Math.abs(G[1]-1)*.35);if(up&&!inz)this.v+=dt*(.25+wild*2.1);
  if(inz&&up&&!this.zs){this.zs=1;this.miss++;this.v*=.6;av.act='';av.face('scream',1.6);this.sh=1;A.au.play('miss');A.in.rumble(1,.8,420);g.say(av,'sway');ui.cap('ふられた！','スリルが こぼれた',1300,'r')}
  this.v=Math.min(this.v,100);this.sh=Math.max(0,this.sh-dt*2.2);if(this.sh>0){const c=A.G.cam;c.rotateZ(Math.sin(e*40)*.05*this.sh)}
  A.in.rumble(cl(v/40)*.25,cl(v/26)*.4*(1+Math.abs(G[0])*.3),60);av.ex=up?(v>12?'joy':'star'):v>14?'scream':v>7?'wow':'smile';const q=$('#thr');q.firstChild.style.height=this.v+'%';q.lastChild.textContent=Math.round(this.v);
  ui.prompt(e<16||(this.v<4&&v>6)?[['hand','長おしで 手を はなす'],['view','視点','s']]:null);
  if(e>=this.snapE-1.1&&!this.d1){this.d1=1;g.say(av,'s1')}if(e>c.Z[0]?.[1]+7&&v>15&&!this.d2){this.d2=1;g.say(av,'s2')}
  if(e>=this.snapE&&!this.pic){this.pic='…';this.snap()}
  // 風と 悲鳴は 音の側が 速さを 見る
 }
 // 落ちる 瞬間の 写真：列車の 前から
 snap(){const A=this.A,G=A.G,c=A.R.coaster,cam=G.cam,av=A.me.av;const k=av.seat>>2,m=c.cm[k];const h=av.p.bone('head',[0,.02,0]);const sv=[cam.position.clone(),cam.quaternion.clone(),cam.fov];const f=new T.Vector3().setFromMatrixColumn(m,2),r=new T.Vector3().setFromMatrixColumn(m,0),u=new T.Vector3().setFromMatrixColumn(m,1);const s=(av.seat&1)?-1:1;cam.position.copy(h).addScaledVector(f,av.seat&2?.98:1.35).addScaledVector(u,.30).addScaledVector(r,s*.22);cam.up.copy(u.lerp(new T.Vector3(0,1,0),.35));cam.lookAt(h.clone().addScaledVector(r,s*.24).addScaledVector(u,-.10));cam.fov=74;av.p.u.uNear.value=0;try{for(let i=0;i<4;i++){G.re=i?0:1;G.draw(.016)}const q=document.createElement('canvas');q.width=960;q.height=540;const x=q.getContext('2d'),w=G.cv.width,H=G.cv.height,a=Math.min(w/16,H/9);x.drawImage(G.cv,(w-a*16)/2,(H-a*9)/2,a*16,a*9,0,0,960,540);this.pic=q}catch(e){console.warn(e)}cam.position.copy(sv[0]);cam.quaternion.copy(sv[1]);cam.fov=sv[2];cam.up.set(0,1,0);G.re=1;const fd=$('#fd');fd.style.transitionDuration='0ms';fd.style.background='#fff';fd.style.opacity=.85;setTimeout(()=>{fd.style.transitionDuration='350ms';fd.style.opacity='';setTimeout(()=>fd.style.background='',380)},50);A.au.play('shutter')}
 end(){const A=this.A,g=this.g,v=Math.round(this.v);const nw=A.sv.best('coaster',v);const co=3+Math.floor(v/12);A.sv.n('coaster');A.sv.get(co);g.stamp('coaster','コースター');const pic=this.pic,ok=this.ok,ms=this.miss;g.off();const rk=v>=90?'宙の人':v>=70?'風の人':v>=45?'絶叫の人':v>=20?'はじめの一歩':'しっかり者';setTimeout(()=>{if(v>40)g.say(A.me.av,'rel',{t:.6});A.au.play(nw?'record':'result');A.ui.open(`<div class="pn" style="width:46rem"><h2>${rk}<small>${nw?'最高記録！':'最高 '+A.sv.d.rec.coaster}</small></h2><div class="rw" style="align-items:stretch;flex-wrap:nowrap"><div id="cp" style="flex:0 0 28rem;aspect-ratio:16/9;border:.7rem solid #fff;box-shadow:0 .2rem .8rem #0004;transform:rotate(-1.5deg)"></div><div style="padding-left:1rem;display:grid;align-content:center;gap:.5rem"><p>スリル</p><p style="font:4.4rem/1 D;color:var(--re)">${v}</p><p>ぎりぎり ${ok}回<br>ふられた ${ms}回</p><p><b>＋${co}枚</b></p></div></div><div class="ft"><button class="b" data-a="again">もう1回 乗る</button><button class="b m" data-a="x" data-f>とじる</button></div></div>`,{again:()=>{A.ui.clear();g.board('coaster',this.ls??0);this.now=1}},{c:''});if(pic&&pic.width){pic.style.cssText='width:100%;height:100%;display:block';$('#cp')?.append(pic);A.album?.add?.(pic,'コースター')}},A.test?250:620);this.ls=A.me.av.seat}
}
