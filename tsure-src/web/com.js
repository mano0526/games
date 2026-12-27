// 仲間（COM）の 考え。道順（route）を たどる。画面を 知らない。強さ 0 弱い／1 普通／2 強い
import {K,B,HZ,windF,windNext} from './sim.js';import {rotV} from './phys.js';
const len=Math.hypot;
export const LV=[{wait:34,err:.34,brace:.55,hold:.7,miss:.16},{wait:14,err:.16,brace:.85,hold:.95,miss:.05},{wait:4,err:.05,brace:1,hold:1,miss:0}];
export class Com{
 constructor(sim,i,lv=1,seed=1){this.s=sim;this.i=i;this.L=LV[lv];this.lv=lv;this.n=0;this.w=0;this.rs=seed*7919+i*104729|1;this.stuck=0;this.jp=0;this.bd=0}
 r(){this.rs=Math.imul(this.rs^this.rs>>>15,2246822519)+0x9E3779B9|0;let t=this.rs^this.rs>>>13;return (t>>>0)/4294967296}
 // いちばん 近い 道順（高さが 近い物を 大事に）
 find(){const p=this.s.P[this.i],R=this.s.W.L.route;let b=0,s=1e9;const T=this.s.t;R.forEach((n,i)=>{if(this.ban&&this.ban[i]>T)return;const q=this.pos(n),d=len(q[0]-p.x,(q[1]-p.y)*2.2,q[2]-p.z);if(d<s){s=d;b=i}});/* もどり道の とちゅうなら、もう すぎた所へ もどらない */for(let k=0;k<6;k++){const n=R[b],m=R[n.nx];if(!n.alt||n.k||n.mv!=null||!m||m.mv!=null||Math.abs(m.p[1]-p.y)>1.1)break;const ax=m.p[0]-n.p[0],az=m.p[2]-n.p[2],L2=ax*ax+az*az||1,u=((p.x-n.p[0])*ax+(p.z-n.p[2])*az)/L2;if(u<.04)break;b=n.nx}return b}
 pos(n){if(n.mv!=null){const m=this.s.ms[n.mv],o=this.s.W.M[n.mv].off;if(o){const t=rotV(m.q,0,o,0,[0,0,0]);return [m.x+t[0],m.y+t[1],m.z+t[2]]}return [m.x,m.y,m.z]}return n.p}
 // 回る 梁：いま その むきに のびているか（0〜1）
 arm(j,ux,uz){const m=this.s.ms[j],M=this.s.W.M[j],t=rotV(m.q,1,0,0,[0,0,0]);const a=Math.abs(t[0]*ux+t[2]*uz);return M.arm===2?Math.max(a,Math.abs(t[2]*ux-t[0]*uz)):a}
 think(lead){const s=this.s,p=s.P[this.i],R=s.W.L.route,L=this.L;const o={x:0,z:0,b:0};if(p.stun||s.car){if(s.car||p.dn)this.n=-1;return o}
  // 落ちたら 道順を さがし直す
  if(p.gr&&(this.n<0||this.lost)){this.n=this.find();this.lost=0;this.w=L.wait*.5}if(this.n<0)return o;if(p.air>70&&p.st==='air')this.lost=1;if(p.gr&&this.n>=0&&R[this.n].mv==null&&(this.pos(R[this.n])[1]-p.y>3.6&&R[this.n].k!=='climb'||p.y-this.pos(R[this.n])[1]>3)){this.n=this.find()}
  const near=s.P.filter(q=>Math.abs(q.i-p.i)===1&&s.chained);const hang=near.find(q=>!q.gr&&q.st==='air'&&q.air>12&&q.y<p.y-.5&&(q.ten>.3||this.bd>0));
  // 仲間が ぶら下がった：踏んばって たぐる
  if(p.gr&&hang){if(this.bd===0)this.bd=this.r()<L.brace?1+(this.r()*L.wait|0):-60;if(this.bd>1){this.bd--;return o}if(this.bd===1){o.b=B.grab|B.pull;return o}this.bd++}else this.bd=0;
  // 自分が ぶら下がった：引いてくれる人の 方へ、ふちが あれば つかまる
  if(!p.gr&&p.st==='air'&&p.ten>.3&&p.air>14){const u=near.filter(q=>q.gr||q.st!=='air').sort((a,b)=>b.y-a.y)[0];this.lost=1;if(u){let dx=u.x-p.x,dz=u.z-p.z;/* 鎖が 引っかかっている ふちを さがし、まず そこへ */const c=s.C[Math.min(u.i,p.i)];if(c){const up=u.i>p.i;for(let k=0;k<K.cn;k++){const a=up?k:K.cn-1-k;if(c.g[a]){const ex=c.x[a*3]-p.x,ez=c.x[a*3+2]-p.z,e=len(ex,ez);if(e>.22&&c.x[a*3+1]>p.y+1){dx=ex;dz=ez}break}}}/* 上がらない 時は、大きく ゆれて ひっかかりから ぬける */if(p.y>(this.hy||-99)+.25||s.t-(this.ht||0)>1500){this.hy=p.y;this.ht=s.t}const st=s.t-this.ht;if(st>150){const k=(st-150)%260;if(k<170){const a=(((st-150)/260|0)*2.4+this.i*3.1),sw=k%84<42?1:-1;o.x=Math.cos(a)*sw;o.z=Math.sin(a)*sw;o.b=B.grab|(k>40?B.pull:0);return o}}const d=len(dx,dz)||1;o.x=dx/d;o.z=dz/d;o.b=B.grab|B.pull;return o}}else if(p.gr)this.hy=null;
  const n1=R[this.n]&&R[this.n].nx>=0?R[this.n].nx:this.n;if(p.st==='hook'){// ゆれを 大きくして、むこうへ とぶ
   const q=this.pos(R[n1]);const dx=q[0]-p.x,dz=q[2]-p.z,d=len(dx,dz)||1,v=(p.vx*dx+p.vz*dz)/d;const fw=v>-.2?1:-1;o.x=dx/d*fw;o.z=dz/d*fw;o.b=B.grab|B.run;if((v>3.0&&p.hold>20)||p.hold>200){o.b|=B.jump;this.n=R[this.n].nx;this.hk=30}return o}
  if(this.hk>0){this.hk--;const q=this.pos(R[this.n]);const d=len(q[0]-p.x,q[2]-p.z)||1;o.x=(q[0]-p.x)/d;o.z=(q[2]-p.z)/d;o.b=B.run|B.grab;return o}
  if(p.st==='hang'){o.x=-p.wx;o.z=-p.wz;o.b=B.grab|(p.hold>8+L.wait*.4&&p.hold%12<3?B.jump:0);return o}
  if(p.st==='mant'){o.x=-p.wx;o.z=-p.wz;return o}
  if(p.st==='climb'){o.x=-p.wx;o.z=-p.wz;o.b=B.grab;return o}
  // 下の 段に おりた 仲間が、鎖で 動けない：しばらく 待っても だめなら、こちらから おりる
  const lw=near.find(q=>q.gr&&q.y<p.y-1.8&&(q.ten>.15||len(q.x-p.x,q.y-p.y,q.z-p.z)>s.o.len*.86));this.dw=p.gr&&lw?(this.dw||0)+1:Math.max(0,(this.dw||0)-2);if(this.dw>280){this.jn=200}if(this.jn>0){this.jn--;const q=near.reduce((a,b)=>b.y<a.y?b:a,near[0]);if(q&&q.y<p.y-1){const e=len(q.x-p.x,q.z-p.z);const w=e<.5;o.x=w?p.x/(len(p.x,p.z)||1):(q.x-p.x)/e;o.z=w?p.z/(len(p.x,p.z)||1):(q.z-p.z)/e;o.b=0;this.lost=1;return o}this.jn=0;this.dw=0;this.lost=1;return o}
  let n=R[this.n],q=this.pos(n);let dx=q[0]-p.x,dz=q[2]-p.z,dy=q[1]-p.y,d=len(dx,dz);
  // もどる 向きで 鎖が 張りきった：前の 仲間は 待っているので、先の 目印へ
  if(p.gr&&d>.7&&n.nx>=0&&near.some(q=>q.gr&&len(q.x-p.x,q.y-p.y,q.z-p.z)>s.o.len*.84&&(q.x-p.x)*dx+(q.z-p.z)*dz<0&&(this.prog?.(q)??0)>n.pg)){if((this.bk=(this.bk||0)+1)>130){this.bk=0;this.n=n.nx;this.aim=null;return o}}else this.bk=Math.max(0,(this.bk||0)-1);
  // ついた？
  if(p.gr&&d<(n.pl?.5:.75)&&Math.abs(dy)<.8&&n.k!=='hook'&&n.k!=='climb'){const last=R[this.n].nx<0;
    if(n.pl){// 踏み板：番号ごとに わかれて のる
     const pl=s.W.L.plate[n.pl[this.i%n.pl.length]];const ax=pl.p[0]-p.x,az=pl.p[2]-p.z,e=len(ax,az);const op=s.ms.some((m,j)=>s.W.M[j].by?.includes(n.pl[0])&&m.s>20);if(op){this.pw=0;this.n=n.nx}else{if(e>.25){o.x=ax/e*.8;o.z=az/e*.8}return o}}
    // 道の 先へは、仲間が ついて来てから
    else if(!last){const cr=n.k==='slide'||n.mv!=null&&s.W.M[n.mv].k==='crumb'||p.gm>=0&&s.W.M[p.gm].ring;if(cr)this.w=0;const lag=!cr&&s.P.some(q=>q!==p&&(this.prog?.(q)<n.pg-1));if(lag&&!lead){o.b=0;this.w=Math.max(this.w,2)}
      if(this.w>0){this.w--;if(near.some(q=>!q.gr))o.b=B.grab;return o}this.n=n.nx;this.w=L.wait*(.5+this.r());this.aim=null}
    else return o;n=R[this.n];q=this.pos(n);dx=q[0]-p.x;dz=q[2]-p.z;dy=q[1]-p.y;d=len(dx,dz)}
  if(n.pl&&d<6){const pl=s.W.L.plate[n.pl[this.i%n.pl.length]];q=pl.p;dx=q[0]-p.x;dz=q[2]-p.z;dy=q[1]-p.y;d=len(dx,dz);const op=s.ms.some((m,j)=>s.W.M[j].by?.includes(n.pl[0])&&m.s>20);if(op)this.n=n.nx;if(d<.25)return o}
  // ねらいの ずれ
  if(!this.aim||this.an!==this.n){this.an=this.n;this.aim=[(this.r()-.5)*L.err*1.6,(this.r()-.5)*L.err*1.6];this.jm=this.r()<L.miss}
  dx+=this.aim[0]*Math.min(1,d);dz+=this.aim[1]*Math.min(1,d);d=len(dx,dz)||1;const ux=dx/d,uz=dz/d;o.x=ux;o.z=uz;o.b=B.run;
  // 回る 梁：先が こちらへ 来る 少し前に とびのる。おりる時は まん中で 待ってから 走る
  if(n.mv!=null&&s.W.M[n.mv].arm&&p.gm!==n.mv&&p.gr){const e=this.edge(p,ux,uz,.5);if(e){const g=this.arm(n.mv,ux,uz);if(g<.985){o.x=o.z=0;return o}o.b=B.run|B.jump;this.jp=20;return o}}
  if(p.gm>=0&&s.W.M[p.gm].arm&&n.mv!==p.gm&&p.gr){const m=s.ms[p.gm],cx=q[0]-m.x,cz=q[2]-m.z,cl=len(cx,cz)||1,g=this.arm(p.gm,cx/cl,cz/cl),a=(p.x-m.x)*cx/cl+(p.z-m.z)*cz/cl;const up=g>(this.pg||0);this.pg=g;if(a<1.2&&!(g>.86&&up||g>.95||this.gon&&g>.72)){this.gon=0;const ex=m.x-p.x,ez=m.z-p.z,e=len(ex,ez);if(e>.45){o.x=ex/e*.6;o.z=ez/e*.6;o.b=0}else o.x=o.z=0;return o}this.gon=1;/* 梁の 線に そって 進む */const t=rotV(m.q,1,0,0,[0,0,0]);let bx=t[0],bz=t[2];if(s.W.M[p.gm].arm===2&&Math.abs(bx*cx+bz*cz)<Math.abs(bz*cx-bx*cz)){const w=bx;bx=bz;bz=-w}const sg=bx*cx+bz*cz<0?-1:1;bx*=sg;bz*=sg;const lat=(p.x-m.x)*bz-(p.z-m.z)*bx;o.x=bx-bz*lat*1.2;o.z=bz+bx*lat*1.2;const l=len(o.x,o.z);o.x/=l;o.z/=l;o.b=B.run;if(this.edge(p,o.x,o.z,.4)){const dd=len(q[0]-p.x,q[2]-p.z)||1;o.x=(q[0]-p.x)/dd;o.z=(q[2]-p.z)/dd;o.b|=B.jump;this.jp=24}return o}
  // 風：ふいている間と 直前は、立ち止まって ふんばる
  if(p.gr&&s.W.wind.length)for(const w of s.W.wind){if(w.up)continue;const X=p.x+ux*2.5,Z=p.z+uz*2.5;if((p.x<w.a[0]||p.x>w.b[0]||p.z<w.a[2]||p.z>w.b[2])&&(X<w.a[0]||X>w.b[0]||Z<w.a[2]||Z>w.b[2])||p.y<w.a[1]||p.y>w.b[1])continue;const f=windF(w,s.t/HZ),nx=windNext(w,s.t/HZ);if(f>0||nx<(this.lv?.9:.25)){if(!(p.gm>=0&&s.W.M[p.gm].k==='crumb')){o.x=o.z=0;o.b=B.grab;return o}}}
  // 氷の すべり台：流れにのって、はしで とぶ
  // 動く床：来るまで ふちで 待つ
  if(n.mv!=null&&p.gm!==n.mv){const m=s.ms[n.mv],M=s.W.M[n.mv];if((M.k==='mv'||M.k==='osc')&&(d>(M.k==='osc'?3.3:3.6)||dy>1.15||dy<-1.6)&&p.gr){if(this.edge(p,ux,uz,.5)){o.x=o.z=0;if((this.mvw=(this.mvw||0)+1)%420===0)this.aim=null;return o}o.x*=.45;o.z*=.45}if(M.k==='crumb'&&m.s>(M.dl||46)+Math.max(0,s.P.length-2)*46-44&&p.gr&&this.edge(p,ux,uz,.6)){o.x=o.z=0;return o}if(M.k==='gate'&&m.a<.9&&p.gr&&this.edge(p,ux,uz,.6)){o.x=o.z=0;return o}}
  if(p.gm>=0&&(s.W.M[p.gm].k==='mv'||s.W.M[p.gm].k==='osc')&&n.mv!==p.gm&&p.gr&&(dy>1.1||d>(3.95))){const c=this.pos({mv:p.gm});o.x=(c[0]-p.x);o.z=(c[2]-p.z);const e=len(o.x,o.z);if(e<.3){o.x=o.z=0}else{o.x/=e;o.z/=e;o.b=0}return o}
  if(n.k==='lift'){// ふき上げる 風：とびこんで、高く なったら 次へ
   const m=R[n.nx],t=this.pos(m);const high=p.y>t[1]+.7;if(high){this.n=n.nx;this.lf=70}else{const e=p.gr&&this.edge(p,ux,uz,.45);if(e&&near.some(q=>!q.gr&&q.y<p.y-.5)){o.x=o.z=0;return o}if(!p.gr&&d<.8){o.x*=d;o.z*=d}if(e)o.b|=B.jump;o.b|=p.gr?0:B.jump;if(!p.gr&&!p.wnd&&p.y<q[1]-6)this.lost=1;return o}}
  if(this.lf>0&&!p.gr){this.lf--;o.b=B.run|(dy>.2?B.grab:0);return o}
  if(n.k==='climb'&&p.gr){// あみの うらに いる時は、よこから 前へ まわる
   const Rn=len(n.p[0],n.p[2]),rp=len(p.x,p.z),tx=n.p[2]/Rn,tz=-n.p[0]/Rn,of=(p.x-n.p[0])*tx+(p.z-n.p[2])*tz;if(rp<Rn-.42&&Math.abs(of)<2.6&&d<3.2){const sg=this.sd||(this.sd=of<0?-1:1);if(Math.abs(of)<1.5){o.x=tx*sg;o.z=tz*sg}else{o.x=n.p[0]/Rn;o.z=n.p[2]/Rn}o.b=B.run;if((this.bk=(this.bk||0)+1)>150){this.bk=0;this.sd=-sg}if(len(p.vx,p.vz)<.4&&s.t%40<4)o.b|=B.jump;return o}this.sd=0;this.bk=0}
  if(n.k==='climb'){o.b=B.run;if(d<.9){o.b|=B.grab;if(p.gr&&d<.35)o.b|=0}if(d<.45&&p.gr){/* あみの方（まん中）を むく */const r=len(p.x,p.z);o.x=-p.x/r;o.z=-p.z/r;o.b=B.grab|B.run}if(p.y>n.p[1]+2)this.n=n.nx;return o}
  if(n.k==='hook'){const h=s.W.hook[n.hd].p;const e=this.edge(p,ux,uz,.45);o.b=B.run|B.grab;if(p.gr){o.b=B.run;if(s.P.some(q=>q!==p&&q.st==='hook')||s.P.some(q=>q!==p&&!q.gr)){o.x=o.z=0;o.b=B.grab;return o}if(e){o.b|=B.jump;this.jp=16}}else if(this.jp-->0)o.b|=B.jump;if(p.y<n.p[1]-3)this.lost=1;return o}
  if(p.gr){this.jp=0;const e=this.edge(p,ux,uz,this.jm?.75:.38),wall=dy>.42&&d<1.9;const nd=n.mv!=null||d>.8||dy>.5;if(nd&&(e||wall)&&!(dy<-.6&&d<1.2)){
     // となりの 仲間が 空中なら 待つ（鎖が 引かれるので）
     if(near.some(q=>!q.gr&&q.st==='air'&&q.air>6)&&!(p.gm>=0&&s.W.M[p.gm].k==='crumb')){o.x=o.z=0;return o}
     // 鎖が 足りるか：となりが 遠いと とばない
     if(near.some(q=>len(q.x-(p.x+dx),q.y-(p.y+dy),q.z-(p.z+dz))>s.o.len*.97&&len(q.x-p.x,q.z-p.z)>1.2)&&this.far++<150){o.x*=0;o.z*=0;return o}
     this.far=0;o.b|=B.jump;this.jp=d>2.4||dy>.8?26:dy>.3?20:14}
     if(near.some(q=>len(q.x-p.x,q.y-p.y,q.z-p.z)>s.o.len*.9&&((q.x-p.x)*ux+(q.z-p.z)*uz)<0)&&(this.pl_=(this.pl_||0)+1)<260){o.x=o.z=0;o.b=0}else if(!near.some(q=>len(q.x-p.x,q.y-p.y,q.z-p.z)>s.o.len*.9))this.pl_=0}
  else{if(this.jp-->0)o.b|=B.jump;if(dy>.6||p.y<q[1]-.2)o.b|=B.grab;if(d<.4){o.x*=.2;o.z*=.2}if(p.y<q[1]-4)this.lost=1}
  // ずっと 先へ 行けない：風を よぶ
  if(this.n!==this.ln&&(this.mxn==null||R[this.n].pg>this.mxn)){this.mxn=R[this.n].pg;this.lt=s.t}this.ln=this.n;if(s.t-(this.lt||0)>60*22&&!s.quiet&&!this.human){o.b|=B.home;if(s.t-this.lt>60*22+100){this.lt=s.t;this.mxn=null}}
  // 仲間と 引っぱり合って 進まない：番号の 大きい方が ゆずって、そばへ よる
  const tg=near.find(q=>q.i<p.i&&q.gr&&p.gr&&Math.abs(q.y-p.y)<1.2&&len(q.x-p.x,q.z-p.z)>s.o.len*.72);this.tw=tg&&len(p.vx,p.vz)<.8?(this.tw||0)+1:Math.max(0,(this.tw||0)-1);if(this.tw>100){this.tw=0;this.yl=70}if(this.yl>0){this.yl--;const q=s.P[p.i-1];if(q&&p.gr&&len(q.x-p.x,q.z-p.z)>1&&!this.edge(p,(q.x-p.x)/len(q.x-p.x,q.z-p.z),(q.z-p.z)/len(q.x-p.x,q.z-p.z),.5)){const e=len(q.x-p.x,q.z-p.z);o.x=(q.x-p.x)/e;o.z=(q.z-p.z)/e;o.b=B.run;return o}this.yl=0;this.lost=1}
  // 目あてが とどかない 高さの まま：その 目あては しばらく やめて、ほかの 道を さがす
  if(p.gr&&dy>1.5&&n.k!=='climb'&&n.k!=='hook'&&n.k!=='lift'&&n.mv==null&&p.gm<0){if((this.no=(this.no||0)+1)>260){this.no=0;(this.ban=this.ban||{})[this.n]=s.t+1500;this.lost=1}}else if(dy<1)this.no=0;
  // 進まない時
  this.stuck=(len(p.vx,p.vz)<.4&&(o.x||o.z)&&p.gr)?this.stuck+1:0;if(this.stuck>50){o.b|=B.jump;if(this.stuck>75){this.stuck=0;this.lost=1}}
  return o}
 edge(p,ux,uz,d){const s=this.s,x=p.x+ux*d,z=p.z+uz*d;return s.ray(x,p.y+.5,z,x,p.y-.55,z)>1}
}
export function progress(sim,R){const c=new Com(sim,0);return p=>{let b=0,s=1e9;R.forEach((n,i)=>{const q=c.pos(n),d=len(q[0]-p.x,(q[1]-p.y)*2.2,q[2]-p.z);if(d<s){s=d;b=i}});return R[b].pg}}
