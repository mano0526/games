/* 花火あげ（アーケード 3人目の あとの 寄り道）：とんでくる 花火玉を なぐって 夜空へ 打ち上げる。
   対戦の動きを そのまま 使う（上から＝対空・ころがる＝下段・顔の高さ＝受け流しも できる）。対戦のルール（sim.js）には さわらない。
   ごほうび：打ち上げた割合だけ つぎの試合を 超必殺ゲージを もって はじめられる。しっぱいしても 損は しない */
import*as S from'./sim.js';
export const N=24;const Y=9000;   // 相手役は 画面の外（高い所）に おく。向きを 決めるためだけに いる
//    しゅるい：a 上から落ちる b ころがる c 顔の高さ d 大玉（3回）
const LIST='aabacbacabcacbabcacbcacd';
export function newBonus(c0,c1,md,seed){const G=S.newMatch(c0,c1,2,1,md);G.ph='fight';G.pt=0;G.tc.sg=0;G.sg=[0,0];G.f[0].x=0;for(const p of G.f){p.st='idle';p.t=0}G.f[1].y=Y;
  return{G,t:0,k:0,next:70,q:[],up:0,done:0,pts:0,run:0,best:0,s:seed|1,ev:[],end:0,tg:null,id:1}}
const rnd=(B,n)=>{B.s=Math.imul(B.s^B.s>>>15,0x2C1B3C6D)+0x6D2B79F5|0;return(B.s>>>8)%n};
export const gauge=B=>B.up>=N?30000:Math.floor(B.up/N*20000/1000)*1000;
const over=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];
function spawn(B){const p=B.G.f[0],k=LIST[B.k++],sd=rnd(B,2)?1:-1,q={k,id:B.id++,t:0,hp:k==='d'?3:1,aid:-1,r:k==='d'?430:280,x:0,y:0,vx:0,vy:0,g:0};
  if(k==='a'||k==='d'){const d=k==='d'?700:500+rnd(B,1300);let x=p.x+sd*d;if(Math.abs(x)>3700)x=p.x-sd*d;q.x=Math.trunc(Math.max(-3700,Math.min(3700,x)));q.y=4700;q.vy=k==='d'?-32:-38}
  else{q.x=-sd*5300;q.vx=sd*(k==='b'?56:72);q.y=k==='b'?0:850}
  B.q.push(q);B.ev.push({k:'in',q});B.next=k==='d'?1:Math.max(48,82-B.k*2)}
function up(B,q,pts,just){q.st='up';q.t=0;q.x0=q.x;q.y0=q.y;B.up++;B.done++;B.run++;B.best=Math.max(B.best,B.run);B.pts+=pts+(B.run>=5?1:0);B.ev.push({k:'up',q,just,x:q.x,y:q.y+q.r})}
function miss(B,q,why){q.st='no';B.done++;B.run=0;B.ev.push({k:'miss',q,why,x:q.x,y:q.y+q.r})}
export function step(B,a){const G=B.G,p=G.f[0],o=G.f[1],fz=G.stop>0;B.ev=[];
  // 相手役を ねらう玉の 方へ おく＝自分は いつも その玉の方を 向く
  if(!B.tg||B.tg.st){B.tg=B.q.filter(q=>!q.st).sort((m,n)=>Math.abs(m.x-p.x)-Math.abs(n.x-p.x))[0]||null}
  const dx=B.tg?B.tg.x-p.x:0;if(Math.abs(dx)>120||!dx)o.x=p.x+(dx?Math.sign(dx):p.f)*(Math.abs(p.x+(dx?Math.sign(dx):p.f)*900)>S.WALL?300:900);
  o.y=Y;o.vy=0;o.vx=0;o.st='idle';o.hp=S.CH[o.c].hp;G.sg=[0,0];S.step(G,a,0);o.y=Y;o.vy=0;if(p.hp<S.CH[p.c].hp)p.hp=S.CH[p.c].hp;if(fz)return B;
  B.t++;if(B.k<N&&--B.next<=0)spawn(B);
  const hb=S.boxes(G).filter(b=>b[0]>=1),bd=[p.x-330,p.x+330,p.y,p.y+(p.st==='crouch'?1100:1600)];
  for(const q of B.q){q.t++;if(q.st==='up'){if(q.t===34)B.ev.push({k:'hana',q,x:q.x,big:q.k==='d'});continue}if(q.st)continue;
    q.x+=q.vx;if(q.k==='a'||q.k==='d'){if(q.g){if(++q.g>75){miss(B,q,'wet');continue}}else{if(q.lift){q.vy-=3;if(q.vy<-32){q.vy=-32;q.lift=0}}q.y+=q.vy;if(q.y<=0){q.y=0;q.g=1;B.ev.push({k:'land',q,x:q.x})}}}
    else if(Math.abs(q.x)>5400&&q.t>30){miss(B,q,'out');continue}
    const Q=[q.x-q.r,q.x+q.r,q.y,q.y+q.r*2];
    const h=q.aid!==p.aid&&hb.find(b=>over(Q,[b[1],b[2],b[3],b[4]]));
    if(h){q.aid=p.aid;q.g=0;const m=p.st==='atk'?S.CH[p.c].mv[p.mv]:null,hv=m&&m.dmg>=700;G.stop=Math.max(G.stop,hv?9:6);
      if(--q.hp>0){q.vy=62;q.lift=1;q.y=Math.max(q.y,40);B.ev.push({k:'tap',q,x:q.x,y:q.y+q.r});continue}
      up(B,q,q.k==='d'?5:hv||p.y>0?2:1,0);continue}
    if(q.k!=='a'&&q.k!=='d'&&over(Q,bd)&&!/^(hit|down|fly|flip)$/.test(p.st)){if(p.st==='parry'){G.stop=10;up(B,q,3,1);continue}miss(B,q,'bump');if(p.st!=='block'&&p.y<=0){p.st='hit';p.t=0;p.mv='';p.stun=22;p.vx=Math.sign(q.vx)*14}}}
  B.q=B.q.filter(q=>q.st==='up'?q.t<60:!q.st);
  if(B.k>=N&&!B.q.length&&!B.end)B.end=1;if(B.end)B.end++;return B}
/* 見本の 遊び手（試験と、うまさの ちがいを 測るため）。sk 0〜1 */
export function bot(B,m,sk=1){const p=B.G.f[0],q=B.q.filter(q=>!q.st).sort((a,b)=>(Math.abs(a.x-p.x)+Math.max(0,a.y-1500))-(Math.abs(b.x-p.x)+Math.max(0,b.y-1500)))[0];if(m.w>0){m.w--;return m.a||0}m.a=0;if(!q)return 0;const d=(q.x-p.x)*p.f,F=p.f>0?S.R:S.L,Bk=p.f>0?S.L:S.R;
  if(m.go){m.go=0;return hit(q)}if(S.isFree(p)&&d<1050+Math.abs(q.vx)*7&&d>-300&&q.y<1500){m.w=(1-sk)*26*(.5+rnd(m,100)/100)|0;m.a=0;if(m.w){m.go=1;return 0}return hit(q)}return d>700?F:d<250&&q.vx===0?Bk:0}
const hit=q=>q.k==='b'?S.D|S.P2:S.P2;
