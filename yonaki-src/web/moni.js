// 注文の 大画面：伝票と ゆで時間を 映す。決まりは 知らない（sim を 読むだけ）
import {memo} from './ban.js';import {MOOD} from './oma.js';import {T} from './gfx.js';import {NO,BUYS,TGT,TMN,MENU,TOP,SIDE,FIRM,STR,FC,firmOf} from './sim.js';
const Wd=1024,Hd=576,G_='"Yg",sans-serif';
// 仕入れの 端末：同じ 画面の 小さい方。材質は 別に 持つ
export class Term{
 constructor(g){this.g=g;this.t=0;this.key=''}
 tick(dt,s){this.t-=dt;if(this.t>0||!this.M)return;this.t=.5;const L=BUYS(s).slice(0,12),key=JSON.stringify([L.map(k=>s.stock[k]),s.tm,s.rep.toFixed(1)]);if(key===this.key)return;this.key=key;if(!this.c){this.c=document.createElement('canvas');this.c.width=640;this.c.height=360;this.tx=Object.assign(new T.CanvasTexture(this.c),{colorSpace:T.SRGBColorSpace,flipY:false,anisotropy:8})}
  const x=this.c.getContext('2d'),t=(q,X,Y,z,c,a='left')=>{x.font=`700 ${z}px ${G_}`;x.fillStyle=c;x.textAlign=a;x.textBaseline='middle';x.fillText(q,X,Y)};x.fillStyle='#eef2ee';x.fillRect(0,0,640,360);x.fillStyle='#1f5b4a';x.fillRect(0,0,640,56);t('仕入れ',22,30,32,'#fff');t('自動 '+TMN[s.tm??2],618,30,28,(s.tm??2)?'#ffdf8a':'#a9c4b9','right');
  L.forEach((k,i)=>{const X=20+(i%2)*308,Y=78+(i>>1)*47,h=s.stock[k]||0,v=Math.min(1,h/TGT(s,k));t(k==='noodle'?'麺':k==='bone'?'ガラ':(SIDE[k]?SIDE[k].s:TOP[k].n),X,Y+8,23,'#22312b');x.fillStyle='#cfd9d2';x.fillRect(X+142,Y-3,96,20);x.fillStyle=v<.5?'#c8402c':'#3f9d5c';x.fillRect(X+142,Y-3,96*v,20);t(String(h),X+282,Y+8,24,'#22312b','right')});this.tx.needsUpdate=true;this.M.uniforms.tC.value=this.tx}
}
export class Moni{
 constructor(g){this.g=g;this.t=0;this.key=''}
 tick(dt,S){this.t-=dt;if(this.t>0)return;this.t=.25;const m=this.g.M;let M=null;for(const n in m)if((m[n].name==='i_moni_s'||n.startsWith('i_moni_s'))&&!n.endsWith('term'))M=m[n];if(!M||!M.uniforms.tC)return;if(!this.c){this.c=document.createElement('canvas');this.c.width=Wd;this.c.height=Hd;this.tx=Object.assign(new T.CanvasTexture(this.c),{colorSpace:T.SRGBColorSpace,flipY:false,anisotropy:8})}
  const L=S.cs.filter(c=>c.seat&&(c.st==='wait'||c.st==='ask')).sort((a,b)=>(a.st==='ask')-(b.st==='ask')||a.id-b.id).slice(0,8);const key=JSON.stringify([L.map(c=>[c.id,c.st,c.o,Math.ceil((1-c.wait/c.pat)*24),!!c.sdg,c.kaeo]),S.holes.map(h=>h&&[Math.floor(h.t*2),firmOf(h.t)]),S.phase,S.day?.n]);
  if(key!==this.key){this.key=key;this.draw(S,L);this.tx.needsUpdate=true}M.uniforms.tC.value=this.tx}
 draw(S,L){const x=this.c.getContext('2d');x.save();x.fillStyle='#0b1316';x.fillRect(0,0,Wd,Hd);const t=(s,X,Y,z,c='#fff',a='left',w=700)=>{x.font=`${w} ${z}px ${G_}`;x.fillStyle=c;x.textAlign=a;x.textBaseline='middle';x.fillText(s,X,Y,a==='left'&&X>20?208:undefined)};
  x.fillStyle='#17262b';x.fillRect(0,0,Wd,58);t('注文',24,30,34,'#ffcf7a');t(L.length?`${L.length}人 待ち`:S.svc?'待ちは ない':'支度中',Wd-24,30,30,'#dfe9ea','right');
  const n=L.length,cw=244,ch=n>4?196:404;L.forEach((c,i)=>{const X=16+(i%4)*(cw+6),Y=70+(i>3?ch+8:0),o=c.o,k=Math.max(0,1-c.wait/c.pat),big=n<=4;x.fillStyle=c.st==='ask'?'#22343a':'#f3ead6';x.fillRect(X,Y,cw,ch);x.fillStyle=k<.3?'#e2452f':k<.6?'#e6a52c':'#3f9d5c';x.fillRect(X,Y+ch-10,cw*k,10);
   x.fillStyle=i===0&&c.st!=='ask'?'#b3261e':'#1f1a17';x.fillRect(X,Y,50,50);t(String(NO(c.seat.i)),X+25,Y+27,c.seat.i>11?24:34,'#fff','center');if(c.st==='ask'){t('注文を',X+62,Y+27,28,'#fff');t('ききに いく',X+20,Y+84,30,'#ffcf7a');return}
   const q='#1f1a17',om=!c.kaeo&&o.om&&!o.oh,N=c.kaeo?'替え玉':om?'おまかせ':MENU[o.t].n;t(N,X+60,Y+28,N.length>5?26:36,q);let y=Y+76;if(!om&&memo(S.s)){t('覚えて 作る',X+20,y+6,28,'#5d5247');return}const row=(s,hot)=>{if(y>Y+ch-24)return;if(hot){x.fillStyle='#b3261e';x.fillRect(X+10,y-18,cw-20,36)}t(s,X+20,y+1,s.length>7?24:28,hot?'#fff':'#5d5247');y+=40};
   if(om){row(MOOD[o.om].n,1);if(o.sd&&!c.sdg)row('＋'+SIDE[o.sd].n,1);return}row('麺 '+FIRM[o.f],o.f!==2);if(!c.kaeo){row('味 '+STR[o.s],o.s!==1);const nd=S.need(o);for(const b of[...MENU[o.t].base,...Object.keys(o.ex)]){const v=nd[b]||0;if(v!==1||o.ex[b])row(TOP[b].n+(v===0?' ぬき':' '+v+'つ'),1)}if(o.sd&&!c.sdg)row('＋'+SIDE[o.sd].n,1)}});
  if(!n){t(S.svc?'いらっしゃいませ':'夜鳴き軒',Wd/2,250,92,'#ffcf7a','center')}
  // ゆで時間
  S.holes.slice(0,S.nhole()).forEach((h,i)=>{const w=(Wd-32)/S.nhole(),X=16+i*w,Y=490;x.fillStyle='#17262b';x.fillRect(X,Y,w-6,74);if(!h){t(String(i+1),X+w/2-3,Y+38,30,'#4d6066','center');return}const f=firmOf(h.t),C=f<0?'#7d9298':f===4?'#e2452f':'#ffcf7a';x.fillStyle=C;x.fillRect(X,Y+66,(w-6)*Math.min(1,h.t/FC[3]),8);t(f<0?'ゆで中':f===4?'のびた':FIRM[f],X+w/2-3,Y+34,30,C,'center')});x.restore()}
}
