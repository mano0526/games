// オンラインの 試合の中身（画面も 通信も 知らない。node で 試せる）
// 各自の 端末が 同じ計算を する。送るのは 操作だけ。まだ 届かない人の操作は「前と同じ」と 予想して 先へ進み、ちがっていたら 控えから 計算し直す
import {Match,bossC,FIGHTERS,NOIN,cpuInput} from './sim.js';
export const BT='abjgs';
export const packI=v=>{let n=Math.round((v.x+1)*20)|Math.round((v.y+1)*20)<<6;for(let i=0;i<5;i++)if(v[BT[i]])n|=1<<12+i;if(v.j===2)n|=1<<17;return n;};
export const unpackI=n=>{const o={x:((n&63)-20)/20,y:((n>>6&63)-20)/20};for(let i=0;i<5;i++)o[BT[i]]=n>>12+i&1;if(o.j&&n>>17&1)o.j=2;return o;};
export const NO=packI(NOIN);
const okI=n=>Number.isInteger(n)&&n>=0&&n<1<<18&&(n&63)<=40&&(n>>6&63)<=40;
// 予想：向きと 押しっぱなしは つづく
const FN=['x','y','vx','vy','kx','ky','hibi','guard','gauge','t','stocks','stun','jumps','inv','dir'];
const F64=new Float64Array(1),U32=new Uint32Array(F64.buffer);
export function hashM(s){let h=2166136261;const u=v=>{h=Math.imul(h^v,16777619)>>>0;},n=v=>{F64[0]=+v||0;u(U32[0]);u(U32[1]);};n(s.t);n(s.rs);n(s.cs);n(s.stop);for(const f of s.f){for(const k of FN)n(f[k]);for(let i=0;i<f.st.length;i++)u(f.st.charCodeAt(i));}for(const q of s.shots){n(q.x);n(q.y);}for(const q of s.items){n(q.x);n(q.y);}return h;}
// 控えを 文字にする・もどす（技の表は 送らず、番号で つなぎ直す）
export const enc=s=>JSON.stringify(s,(k,v)=>v instanceof Set?{$s:[...v]}:k==='c'&&v&&v.m?undefined:v===Infinity?{$i:1}:v===undefined?undefined:v);
export function dec(t){const s=JSON.parse(t,(k,v)=>v&&v.$s?new Set(v.$s):v&&v.$i?Infinity:v);for(const f of s.f){f.c=f.boss?bossC(f):FIGHTERS[f.key];const o=f.move&&f.c.m[f.move.id];if(o&&JSON.stringify(o)===JSON.stringify(f.move))f.move=o;if(f.ai?.it&&s.items)f.ai.it=s.items.find(q=>JSON.stringify(q)===JSON.stringify(f.ai.it))||f.ai.it;}return s;}
export const EVH=new Set(['ko','over','sudden','relay','avenge','comeback']);// たしかに なってから 出す 出来事
export class Roll{
 // pl：席（cpu 0＝人）、me：自分の席、dl：操作を 何コマ 先に わりあてるか、mx：相手より 何コマ 先まで 予想で 進むか
 constructor(pl,opt,me,dl=2,mx=14){this.M=new Match(pl,opt);this.pl=pl;this.o0={...opt};this.lh={};this.lk=null;this.me=me;this.dl=dl;this.mx=mx;this.F=0;this.n=pl.length;this.I=pl.map(()=>[]);this.U=pl.map(()=>[]);this.S=new Map();this.E=new Map();this.X=new Map();
  this.ctl=pl.map(p=>[[0,p.cpu||0]]);this.c=pl.map((p,i)=>p.cpu?Infinity:dl-1);for(let i=0;i<this.n;i++)if(!pl[i].cpu)for(let f=0;f<dl;f++)this.I[i][f]=NO;this.bad=Infinity;this.H=new Map();this.hc=0;this.kc=0;this.rb=0;this.back=0;this.base=0;this.T=[];this.ko=[];this.end=0;}
 lv(i,f){const L=this.ctl[i];let v=L[0][1];for(const q of L)if(q[0]<=f)v=q[1];return v;}
 // 席 i の 操作が たしかに 分かっている さいごの コマ
 conf(i){let c=this.c[i];const L=this.ctl[i];for(let k=0;k<L.length;k++){const a=L[k][0],b=L[k+1]?L[k+1][0]-1:Infinity;if(L[k][1]&&c>=a-1)c=Math.max(c,b);}
  if(c!==this.c[i]&&c<Infinity){while(this.I[i][c+1]!=null)c++;this.c[i]=c;}return c;}
 get C(){let c=Infinity;for(let i=0;i<this.n;i++)c=Math.min(c,this.conf(i));return Math.min(c,this.F-1);}
 get lag(){let c=Infinity;for(let i=0;i<this.n;i++)if(i!==this.me)c=Math.min(c,this.conf(i));return this.F-1-c;}
 // 届いた 操作（a コマ目から）
 put(i,a,L){if(!(i>=0&&i<this.n)||i===this.me||!Array.isArray(L)||!Number.isInteger(a))return;let c=this.conf(i);if(c===Infinity)return;for(let k=0;k<L.length&&k<400;k++){const f=a+k,v=L[k];if(f<=c)continue;if(f>c+1||!okI(v)||f>this.F+600)break;this.I[i][f]=v;c=f;if(f<this.F&&this.U[i][f]!==v)this.bad=Math.min(this.bad,f);}this.c[i]=Math.max(this.c[i],c);this.conf(i);}
 // 席を COM に（lv）／人に（0）。f コマ目から
 seat(i,f,lv){this.ctl[i]=[...this.ctl[i].filter(q=>q[0]<f),[f,lv]];if(!lv){for(let k=f;k<f+this.dl;k++)this.I[i][k]=NO;}if(f<this.F)this.bad=Math.min(this.bad,f);this.conf(i);}
 sim(f){this.S.set(f,this.M.snap());/* 決着の もう一度に 使うので、30コマごとの 控えだけ 長く 持つ */{const d=f-this.mx-70;if(d%30)this.S.delete(d);this.S.delete(d-300);}const M=this.M,inp=[];for(let i=0;i<this.n;i++){const lv=this.lv(i,f),q=M.f[i];q.cpu=lv;if(lv)inp[i]=cpuInput(M,q);else{let v=this.I[i][f];if(v==null){const a=this.I[i][this.c[i]]??NO;v=a;}this.U[i][f]=v;inp[i]=unpackI(v);}}
  this.T[f]=inp;M.step(inp);const L=M.ev.map(e=>e.k==='hit'?{...e,by_:M.f[e.f].key}:{...e});this.E.set(f,L);this.E.delete(f-this.mx-70);return L;}
 key(e){return e.k+'|'+(e.f??'')+'|'+(e.o??'')+'|'+(e.m??e.name??e.it??e.side??'');}
 // 前に 出した 出来事と 同じ物は もう 出さない（3コマまでの ずれは 同じと 見る）
 fresh(f,L,out){for(const e of L){if(EVH.has(e.k))continue;const k=this.key(e),P=this.X.get(k)||[];if(P.some(g=>Math.abs(g[0]-f)<=3&&g[1]!==this.F0))continue;P.push([f,this.F0]);if(P.length>8)P.shift();this.X.set(k,P);out.push(e);}}
 // 1コマ 進める。進めない時（相手待ち）は null、進んだら この1コマに 出す 出来事
 tick(v){if(this.lag>=this.mx)return this.fix([])||null;const i=this.me,f=this.F+this.dl;if(i>=0&&this.conf(i)<Infinity){if(this.c[i]<f-1)for(let k=this.c[i]+1;k<f;k++)this.I[i][k]=NO;if(this.c[i]<f){this.I[i][f]=packI(v);this.c[i]=f;}}
  const out=[];this.fix(out);const L=this.sim(this.F);this.F0=this.F;this.fresh(this.F,L,out);this.F++;this.sure(out);return out;}
 // 予想が 外れた所から やり直す
 fix(out){if(this.bad>=this.F){this.bad=Infinity;return null;}const a=Math.max(this.bad,this.F-this.mx-60),s=this.S.get(a);this.bad=Infinity;if(!s)return null;this.rb++;this.back=Math.max(this.back,this.F-a);this.F0=-this.rb;this.M.load(s);for(let f=a;f<this.F;f++){const L=this.sim(f);if(f>=this.F-12)this.fresh(f,L,out);}this.sure(out);return out.length?out:null;}
 // たしかに なった コマ：さいごに 出す 出来事と、ずれを 見つけるための 数
 sure(out){const c=this.C;while(this.kc<=c){let q=0;for(const e of this.E.get(this.kc)||[]){if(EVH.has(e.k))out.push(e);if(e.k==='ko')this.ko.push([this.kc+1,e.f]);if(e.k==='over'&&!this.end)this.end=this.kc+1;if(this.lk?.fin)continue;if(e.k==='hit')this.lh[e.o]={n:this.kc,f:e.f,id:e.id,edge:e.edge,key:e.by_};else if(e.k==='ko'){this.lk={n:this.kc,o:e.f,by:e.by};q=1;}else if(e.k==='over'&&q)this.lk.fin=1;}this.kc++;}while(this.hc+60<=c){this.hc+=60;const s=this.S.get(this.hc);if(s){this.H.set(this.hc,hashM(s));this.H.delete(this.hc-900);}}}
 // 途中から 入る・ずれを 直す：たしかな 控えを 渡す
 give(){const c=this.C,f=Math.max(this.base,c);const s=this.S.get(f);return s&&{f,s:enc(s),ctl:this.ctl};}
 take(d,me=this.me){const own=this.I[this.me];this.S.clear();this.E.clear();{const s=dec(d.s);for(const f of s.f)f.c=this.M.cq(f);/* 変わり試合の 重さも 同じに */this.M.load(s);}this.F=this.base=d.f;this.kc=d.f;this.hc=Math.floor(d.f/60)*60;this.H.clear();this.ctl=d.ctl;this.bad=Infinity;this.me=me;this.c=this.pl.map((p,i)=>d.f-1);this.I=this.pl.map((p,i)=>i===me&&own?own:[]);/* 人に もどる席の はじめの dl コマは、部屋主（seat）と 同じく「操作なし」に そろえる */this.ctl.forEach((L,i)=>{for(const [a,lv]of L)if(!lv&&a+this.dl>d.f)for(let k=Math.max(a,d.f);k<a+this.dl;k++)if(a>0||this.I[i][k]==null)this.I[i][k]=NO;});if(me>=0){const I=this.I[me];let c=d.f-1;while(I[c+1]!=null)c++;this.c[me]=c;}for(let i=0;i<this.n;i++)this.conf(i);}
 // 席 i の a コマ目からの 操作
 cut(i,a,mx=90){const c=this.c[i];if(c===Infinity||a>c)return null;const L=this.I[i].slice(a,Math.min(c+1,a+mx));return L.some(v=>v==null)?null:L;}
}
// 試合の 通信の きまり：参加者⇔部屋主。['i', コマ, 分かっている所[席…], [[席,始め,[操作…]]…], 数のコマ, 数]
export class Play{
 // o：{pl,opt,me,dl,mx,seats:[席の人の 番号か null],host,send(だれ,文,速い),on(出来事)}
 constructor(o){Object.assign(this,o);this.R=new Roll(o.pl,o.opt,o.me,o.dl,o.mx);this.P=new Map();this.off=0;this.offN=0;this.des=0;this.stall=0;this.sn=0;if(o.host)o.seats.forEach((p,i)=>{if(p&&i!==o.me)this.P.set(p,{i,F:0,a:o.pl.map(()=>o.dl-1),rq:0});});else this.P.set('H',{i:-1,F:0,a:o.pl.map(()=>o.dl-1)});}
 // 速い方の 文を つくって 送る（1秒30回）
 beat(){const R=this.R;for(const [p,q] of this.P){if(q.out)continue;const B=[];for(let i=0;i<R.n;i++){if(this.host?i===q.i:i!==R.me)continue;const L=R.cut(i,Math.max(R.base,q.a[i]+1),this.cap||90);if(L)B.push([i,Math.max(R.base,q.a[i]+1),L]);}
  this.send(p,['i',R.F,R.pl.map((_,i)=>{const c=R.conf(i);return c===Infinity?1e9:c;}),B,this.host?R.hc:0,this.host?R.H.get(R.hc)||0:0],1);}}
 got(p,m,rtt=0){const R=this.R,q=this.P.get(p);if(!q||!Array.isArray(m))return;
  if(m[0]==='i'){if(!Array.isArray(m[2])||!Array.isArray(m[3]))return;q.F=m[1]|0;for(let i=0;i<R.n;i++){const a=m[2][i];if(typeof a==='number')q.a[i]=a;}
   for(const b of m[3])if(Array.isArray(b)&&(!this.host||b[0]===q.i))R.put(b[0],b[1],b[2]);
   // 部屋主との 進みの ちがい（＋＝自分が 先）
   if(!this.host){const d=R.F-(q.F+rtt/2*.06);this.off=this.offN++?this.off*.9+d*.1:d;if(m[4]&&m[5]){const h=R.H.get(m[4]);if(h&&h!==m[5]&&!this.ask){this.des++;this.ask=1;this.send('H',['r']);}}}}
  else if(m[0]==='r'&&this.host){const g=R.give();if(!g)return;q.a=R.pl.map(()=>g.f-1);this.send(p,['s',g.f,g.s,g.ctl.map(L=>L.map(a=>[...a])),q.i]);}
  else if(m[0]==='s'&&!this.host){R.take({f:m[1],s:m[2],ctl:m[3]},m[4]);this.ask=0;this.offN=0;}
  else if(m[0]==='d'&&!this.host){R.seat(m[1],m[2],m[3]);if(m[3]===0)this.on?.('back',m[1]);else this.on?.('drop',m[1]);}}
 // 部屋主：ぬけた人の 席は COM、もどったら 人
 drop(p,lv=3){const q=this.P.get(p);if(!q||q.out)return;q.out=1;const f=this.R.c[q.i]===Infinity?this.R.F:this.R.c[q.i]+1;this.R.seat(q.i,f,lv);this.send(null,['d',q.i,f,lv]);this.on?.('drop',q.i);}
 join(p){const q=this.P.get(p);if(!q)return false;const f=this.R.F+45+this.R.mx;q.out=0;this.R.seat(q.i,f,0);this.send(null,['d',q.i,f,0],0,p);this.on?.('back',q.i);return true;}
 // 進む 速さ：部屋主に 合わせる
 get rate(){if(this.host||!this.offN)return 1;const o=this.off;return o>6?.7:o>1.5?.95:o<-20?6:o<-6?1.5:o<-1.5?1.05:1;}
 step(v){const L=this.R.tick(v);if(L===null&&this.R.lag>=this.R.mx)this.stall++;else{if(this.offN)this.off+=0;this.stall=0;}return L;}
}
