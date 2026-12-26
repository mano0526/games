// 麻雀（4人）。決まりだけ。25000点＝座った 枚数。点は その場で チップが 動く（100点＝u枚）
// 喰いタンあり・後づけあり・赤ドラ3枚・一発・裏ドラ・槓ドラ（すぐ めくる）・2人3人の ロンあり・九種九牌・四開槓・流し満貫。チップが 尽きたら そこで おわり
import {rng} from './rng.js';import {RED,cnt,sh,waits,agari,nextT,yao} from './mjcalc.js';
const PR={ron:3,pon:2,kan:2,chi:1,pass:0};
export class Mahjong{
 constructor(seats,o={}){this.o={ante:10,hands:4,...o};this.rnd=rng(o.seed??1);this.k='mahjong';this.u=Math.max(1,Math.round(this.o.ante*.4));this.hands=Math.min(8,Math.max(1,this.o.hands|0));this.P=seats.slice(0,4).map(s=>({...s,start:s.chips,h:[],d:-1,m:[],r:[],ri:0,ip:0,fz:0,fr:0,net:0,wt:[]}));this.o1=this.rnd.int(4);this.ky=0;this.hon=0;this.st=0;this.n=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false;this.oya=this.o1;this.dora=[];this.left=70}
 emit(...a){this.ev.push(a)}
 pt(i){return Math.round(this.P[i].chips/this.u)*100}
 get rw(){return 27+(this.ky/4|0)} wd(i){return 27+(i-this.oya+4)%4}
 mv(a,b,p){const v=Math.min(this.P[a].chips,Math.round(p/100)*this.u);this.P[a].chips-=v;this.P[a].net-=v;if(b>=0){this.P[b].chips+=v;this.P[b].net+=v}else this.st+=v;return v}
 step(){if(this.over)return;switch(this.ph){case 'wait':return this.deal();case 'draw':return this.draw();case 'auto':{const p=this.P[this.turn];return this.cut(this.turn,p.d,0)}case 'end':return this.next();case 'fin':this.over=true;this.ph='over';this.emit('over')}}
 deal(){this.n++;this.oya=(this.o1+this.ky)%4;const W=this.rnd.mix(Array.from({length:136},(_,i)=>i));this.W=W;this.wp=52;this.left=70;this.kn=0;this.res=null;this.dora=[W[130]];this.fst=1;this.cl=null;this.ks=[0,0,0,0];this.rin=0;
  this.P.forEach((p,i)=>{p.h=W.slice((i-this.oya+4)%4*13).slice(0,13).sort((a,b)=>a-b);p.d=-1;p.m=[];p.r=[];p.ri=p.ip=p.fz=p.fr=p.net=0;p.ban=[];p.sf=new Set();this.wt(i)});this.turn=this.oya;this.ph='draw';this.emit('mhand',this.n,this.oya,this.ky,this.hon)}
 wt(i){const p=this.P[i];p.wt=waits(cnt(p.h),p.m.length)}
 draw(rin){const i=this.turn,p=this.P[i];if(!p.ri)p.fz=0;if(rin)p.d=this.W[135-this.kn+1];else p.d=this.W[this.wp++];this.left--;this.rin=rin?1:0;p.ban=[];this.emit('mdraw',i,rin?1:0);this.ph='act';const o=this.opt(i);if(p.ri&&!o.tsumo&&!o.kan.length)this.ph='auto'}
 // 和了の 点（できなければ null）
 calc(i,id,x={}){const p=this.P[i],ts=x.ts?1:0,c=cnt(p.h);c[id>>2]++;if(sh(c,p.m.length)>=0)return null;const all=[...p.h,id,...p.m.flatMap(m=>m.ids)];const D=L=>L.reduce((s,d)=>s+all.filter(q=>q>>2===nextT(d>>2)).length,0);
  return agari({c,m:p.m.map(m=>({k:m.k,b:m.b})),w:id>>2,ts,ri:p.ri,ip:p.ip,rin:ts&&this.rin,chk:x.chk,last:this.left===0,fst:this.fst&&ts&&!p.r.length&&!p.m.length,sw:this.wd(i),rw:this.rw,dora:D(this.dora),aka:this.o.aka===0?0:all.filter(RED).length,kui:this.o.kui,ura:x.end&&p.ri?D(this.ura()):0})}
 ura(){return Array.from({length:this.kn+1},(_,k)=>this.W[131-k*2])}
 furi(i){const p=this.P[i];return !!(p.fz||p.fr||p.wt.some(t=>p.r.some(q=>q.id>>2===t)))}
 // いま できること
 opt(i){const p=this.P[i],o={tsumo:0,riichi:[],kan:[],kyu:0,ban:p.ban||[]};if(this.ph==='call')return this.cl.opt[i]||{};if(this.ph!=='act'||i!==this.turn)return o;const all=p.d>=0?[...p.h,p.d]:p.h.slice(),c=cnt(all),k=p.m.length;if(p.d>=0&&this.calc(i,p.d,{ts:1}))o.tsumo=1;
  if(p.d>=0&&this.left>0&&this.kn<4){for(let t=0;t<34;t++){if(c[t]===4&&(!p.ri||p.d>>2===t&&this.same(p,t)))o.kan.push(t);if(!p.ri&&c[t]&&p.m.some(m=>m.k==='pon'&&m.b===t))o.kan.push(t)}}
  if(p.d>=0&&!p.ri&&p.m.every(m=>m.k==='akan')&&this.left>=4&&p.chips>=10*this.u&&sh(c,k)<=0)for(const t of new Set(all.map(x=>x>>2))){c[t]--;if(sh(c,k)===0&&waits(c,k).length)o.riichi.push(t);c[t]++}
  if(this.fst&&p.d>=0&&!p.r.length&&c.filter((v,t)=>v&&yao(t)).length>=9)o.kyu=1;return o}
 // 立直の あとの 暗槓は 待ちが かわらない 時だけ
 same(p,t){const c=cnt(p.h);if(c[t]!==3)return false;c[t]=0;const w=waits(c,p.m.length+1);return w.join()===p.wt.join()&&!p.wt.includes(t)}
 waiting(){return this.ph==='act'?[this.turn]:this.ph==='call'?Object.keys(this.cl.opt).map(Number).filter(i=>!(i in this.cl.ans)):[]}
 act(i,a){const p=this.P[i];if(!p||!a||typeof a!=='object')return 'わからない 操作';if(!this.waiting().includes(i))return 'あなたの番では ない';const o=this.opt(i);
  if(this.ph==='call'){const t=a.t;if(typeof t!=='string'||!Object.hasOwn(PR,t))return 'わからない 操作';if(t!=='pass'&&!(t==='ron'?o.ron:t==='kan'?o.kan:o[t]?.length))return 'いまは できない';let x=null;if(t==='pon'||t==='chi'){const k=Number.isInteger(a.x)?a.x:0;x=o[t][k];if(!x)return '組が ちがう'}this.cl.ans[i]={t,x};return this.judge(),''}
  if(a.t==='tsumo'){if(!o.tsumo)return '和了の 形では ない';this.win([i],-1,p.d);return ''}
  if(a.t==='kyu'){if(!o.kyu)return 'いまは できない';this.abort('九種九牌',i);return ''}
  if(a.t==='kan'){const t=a.y;if(!o.kan.includes(t))return 'カンできない';this.kan(i,t);return ''}
  if(a.t==='cut'){const id=a.id;if(!Number.isInteger(id)||id!==p.d&&!p.h.includes(id))return 'その牌は ない';if(p.ri&&id!==p.d)return '立直の あとは 引いた牌だけ';if(p.ban?.includes(id>>2))return '喰いかえは できない';if(a.ri&&!o.riichi.includes(id>>2))return 'それを 切ると 立直できない';this.cut(i,id,a.ri?1:0);return ''}
  return 'わからない 操作'}
 cut(i,id,ri){const p=this.P[i],tg=id===p.d;if(!tg){p.h.splice(p.h.indexOf(id),1);if(p.d>=0)p.h.push(p.d);p.h.sort((a,b)=>a-b)}p.d=-1;p.ip=0;p.ban=[];p.r.push({id,g:tg?1:0,ri,by:-1});for(const q of this.P)q.sf.add(id>>2);if(!p.ri)p.sf=new Set(p.r.map(r=>r.id>>2));this.wt(i);this.rin=0;if(ri){p.ri=this.fst&&p.r.length===1?2:1;this.pr=i}else this.pr=-1;this.emit('cut',i,id,tg?1:0,ri);this.calls(i,id)}
 calls(f,id,chk){const t=id>>2,opt={};let any=0;for(let d=1;d<4;d++){const j=(f+d)%4,p=this.P[j],o={ron:0,pon:[],kan:0,chi:[]};if(p.wt.includes(t)){if(!this.furi(j)&&this.calc(j,id,{chk}))o.ron=1;else{p.fz=1;if(p.ri)p.fr=1}}
   if(!chk&&!p.ri&&this.left>0){const S=p.h.filter(x=>x>>2===t);if(S.length>1){o.pon.push(S.slice(0,2));if(S.length===3&&RED(S[0]))o.pon.push(S.slice(1));if(S.length===3&&this.kn<4)o.kan=1}
    if(d===1&&t<27){const v=t%9,g=x=>{const L=p.h.filter(q=>q>>2===x);const r=L.filter(RED),n=L.filter(q=>!RED(q));return [...(n.length?[n[0]]:[]),...(r.length?[r[0]]:[])]};for(const [a,b]of[[-2,-1],[-1,1],[1,2]]){if(v+a<0||v+b>8)continue;for(const x of g(t+a))for(const y of g(t+b))o.chi.push([x,y])}
     // 喰いかえしか できなくなる 組は のぞく
     o.chi=o.chi.filter(([x,y])=>{const B=this.kui(t,x>>2,y>>2);return p.h.some(q=>q!==x&&q!==y&&!B.includes(q>>2))})}if(o.pon.length&&!p.h.some(q=>q>>2!==t))o.pon=[]}
   if(o.ron||o.pon.length||o.kan||o.chi.length){opt[j]=o;any=1}}
  this.cl={f,id,opt,ans:{},chk:chk||0};if(any)this.ph='call';else this.pass()}
 kui(t,a,b){const B=[t],[x,y]=[Math.min(a,b),Math.max(a,b)];if(y===x+1){if(t===x-1&&y%9<8)B.push(y+1);if(t===y+1&&x%9>0)B.push(x-1)}return B}
 judge(){const c=this.cl,A=Object.entries(c.ans).map(([i,a])=>[+i,a]),W=this.waiting();const top=Math.max(0,...A.map(a=>PR[a[1].t])),rest=Math.max(0,...W.map(i=>{const o=c.opt[i];return o.ron?3:o.pon.length||o.kan?2:o.chi.length?1:0}));if(W.length&&!(top>rest))return;
  for(const [i,a]of A)if(c.opt[i].ron&&a.t!=='ron'){this.P[i].fz=1;if(this.P[i].ri)this.P[i].fr=1}
  if(top===3){const L=[1,2,3].map(d=>(c.f+d)%4).filter(i=>c.ans[i]?.t==='ron');this.win(L,c.f,c.id,c.chk);return}if(!top)return this.pass();const [i,a]=A.find(q=>PR[q[1].t]===top);this.call(i,a)}
 // だれも 鳴かない
 pass(){const c=this.cl;this.cl=null;if(c?.chk)return this.kan2(c.f);if(this.pr>=0)this.stick();if(this.kn===4&&!this.ks.includes(4))return this.abort('四開槓',-1);if(this.left<=0)return this.ryu();this.turn=(c.f+1)%4;if(this.turn===this.oya)this.fst=0;this.ph='draw'}
 stick(){const i=this.pr;this.pr=-1;const v=this.mv(i,-1,1000);this.P[i].ip=1;this.emit('stick',i,v)}
 call(i,a){const c=this.cl,p=this.P[i],f=this.P[c.f];if(this.pr>=0)this.stick();this.cl=null;this.fst=0;for(const q of this.P)q.ip=0;f.r[f.r.length-1].by=i;const t=c.id>>2,ids=a.t==='kan'?p.h.filter(x=>x>>2===t):a.x.slice();p.h=p.h.filter(x=>!ids.includes(x));const b=a.t==='chi'?Math.min(t,ids[0]>>2,ids[1]>>2):t;p.m.push({k:a.t,b,ids:[...ids,c.id],id:c.id,f:c.f});p.d=-1;p.fz=0;p.wt=[];this.turn=i;this.emit('naki',i,a.t,c.f,c.id,ids);if(a.t==='kan'){this.ks[i]++;return this.kan2(i)}p.ban=a.t==='chi'?this.kui(t,ids[0]>>2,ids[1]>>2):[t];this.ph='act'}
 kan(i,t){const p=this.P[i],all=[...p.h,p.d],m=p.m.find(m=>m.k==='pon'&&m.b===t);if(m){const id=all.find(x=>x>>2===t);p.h=all.filter(x=>x!==id).sort((a,b)=>a-b);p.d=-1;m.k='kan';m.ids.push(id);m.add=id;this.ks[i]++;this.wt(i);for(const q of this.P)q.ip=0;this.fst=0;this.emit('kan',i,'kakan',[id]);this.calls(i,id,1);return}
  const ids=all.filter(x=>x>>2===t);p.h=all.filter(x=>x>>2!==t).sort((a,b)=>a-b);p.d=-1;p.m.push({k:'akan',b:t,ids,f:i});this.ks[i]++;this.wt(i);for(const q of this.P)q.ip=0;this.fst=0;this.emit('kan',i,'akan',ids);this.kan2(i)}
 kan2(i){this.kn++;this.dora.push(this.W[130-this.kn*2]);this.turn=i;this.wt(i);this.emit('dora',this.dora[this.dora.length-1]);this.draw(1)}
 shown(){return this.P.map((p,i)=>p.wt.length?i:-1).filter(i=>i>=0)}
 abort(n,i){this.res={k:'abort',n,i,net:this.P.map(p=>p.net),ren:1,show:i>=0?[i]:[]};this.ph='end';this.turn=-1;this.emit('abort',n,i)}
 ryu(){const ng=this.P.map((p,i)=>i).filter(i=>this.P[i].r.every(q=>yao(q.id>>2)&&q.by<0)),T=this.shown();if(ng.length){for(const i of ng)for(let j=0;j<4;j++)if(j!==i)this.mv(j,i,i===this.oya||j===this.oya?4000:2000)}else if(T.length&&T.length<4){const N=[0,1,2,3].filter(i=>!T.includes(i));const a=3000/N.length/T.length;for(const x of N)for(const y of T)this.mv(x,y,a)}
  this.res={k:'ryu',ng,T,show:T,net:this.P.map(p=>p.net),ren:T.includes(this.oya)?1:0};this.ph='end';this.turn=-1;this.emit('ryu',this.res)}
 win(L,f,id,chk){const W=[];let hon=this.hon;const S0=this.st;for(const i of L){const s=this.calc(i,id,{ts:f<0,chk,end:1}),p=this.P[i],o=i===this.oya;const pay=[0,0,0,0];if(f<0)for(let j=0;j<4;j++){if(j!==i)pay[j]=this.mv(j,i,(o||j===this.oya?s.a:s.b)+hon*100)}else pay[f]=this.mv(f,i,s.ron+hon*300);let sk=0;if(i===L[0]&&this.st){sk=this.st;p.chips+=sk;p.net+=sk;this.st=0}W.push({i,f,id,s:{han:s.han,fu:s.fu,ym:s.ym,l:s.l,yk:s.yk},pay,got:pay.reduce((a,b)=>a+b,0)+sk,sk,hon,pts:f<0?(o?s.a*3:s.a+s.b*2):s.ron,ura:p.ri?this.ura():[]});hon=0}
  this.pr=-1;this.res={k:'win',W,show:L,net:this.P.map(p=>p.net),ren:L.includes(this.oya)?1:0};this.ph='end';this.turn=-1;this.emit('agari',this.res)}
 next(){const r=this.res,last=this.ky>=this.hands-1,bust=this.P.some(p=>p.chips<=0),top=this.rank()[0]===this.oya;if(bust||last&&(!r.ren||r.k!=='abort'&&top))return this.fin();if(r.ren)this.hon++;else{this.hon=r.k==='win'?0:this.hon+1;this.ky++}this.ph='wait';this.deal()}
 rank(){return [0,1,2,3].sort((a,b)=>this.P[b].chips-this.P[a].chips||(a-this.o1+4)%4-(b-this.o1+4)%4)}
 fin(){const R=this.rank();this.P.forEach(p=>p.net=0);const s=this.st;if(s){this.P[R[0]].chips+=s;this.st=0}this.ph='fin';this.turn=-1;this.emit('mfin',R,s)}
 view(i){const e=this.ph==='end'||this.ph==='fin'||this.ph==='over',sh_=e&&this.res?.show||[],w=this.waiting();const call=this.ph==='call';
  return {k:'mahjong',ph:call&&!w.includes(i)?'look':this.ph,hand:this.n,hands:this.hands,ky:this.ky,hon:this.hon,st:this.st,u:this.u,ante:this.o.ante,oya:this.oya,rw:this.rw,turn:this.turn,over:this.over,left:this.left,dora:this.dora.slice(),kn:this.kn||0,wait:call?w.filter(j=>j===i):w,cl:call&&w.includes(i)?{f:this.cl.f,id:this.cl.id,chk:this.cl.chk}:null,opt:w.includes(i)?this.opt(i):null,fu:this.furi(i),
   P:this.P.map((p,j)=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:0,out:false,fold:false,mode:'',pt:this.pt(j),wd:this.wd(j),n:p.h.length,has:p.d>=0?1:0,h:j===i||sh_.includes(j)?p.h.slice():null,d:j===i||sh_.includes(j)?p.d:-1,m:p.m.map(m=>({...m,ids:m.ids.slice()})),r:p.r.map(q=>({...q})),ri:p.ri,sf:p.sf?[...p.sf]:[],wt:j===i||sh_.includes(j)?p.wt.slice():null}))}}
}
