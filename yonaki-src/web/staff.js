// 自分で 考えて 動く 店員：アルバイトと、画面なしの 試験の 両方で 使う。手は ぜんぶ op を 通る
import {FC,SC,MENU,SEAT,SX} from './sim.js';import {route,atSeat,AT,PASS,clampPos} from './geo.js';
const SLOTX=i=>-.72+.27*i;
export class Bot{
 // role：hall 客席／cook 調理／both なんでも。o.do(名前,引数)、o.sk うまさ 0〜1、o.claim みんなで 使う「いま やる人」の 表
 constructor(pid,role,o){Object.assign(this,{pid,role,sk:.8,sp:1.75,rn:Math.random,claim:new Map()},o);this.p={x:role==='cook'?0:-2.3,z:role==='cook'?-1.1:1.7,yaw:role==='cook'?0:2.4};this.q=null;this.path=[];this.busy=0;this.act='';this.idle=0;this.log={}}
 free(k,t){const c=this.claim.get(k);return !c||c.p===this.pid||c.t<t}
 step(S,dt){this.t=(this.t||0)+dt;const p=this.p;this.v=0;const j=this.q;
  if(j){if(this.path.length){const [x,z]=this.path[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),st=this.sp*dt;if(d>.02)this.turn(Math.atan2(dx,dz),dt*9);if(d<=st+.02){p.x=x;p.z=z;this.path.shift()}else{p.x+=dx/d*st;p.z+=dz/d*st;this.v=this.sp}return}
   this.turn(Math.atan2(j.at[0]-p.x,j.at[2]-p.z),dt*10);this.tgt=j.at;this.act=j.k;if(!j.ok()){this.end();return}j.f&&j.f(dt);if((this.busy-=dt)<=0){if(j.go)j.go();this.log[j.k]=(this.log[j.k]||0)+1;this.end()}return}
  this.act='';this.tgt=null;if((this.think=(this.think||0)-dt)>0)return;this.think=.12;const L=this.jobs(S).filter(j=>this.free(j.key,this.t));if(!L.length){this.idle+=.12;if(this.role==='hall'&&!S.hand[this.pid]&&(p.z<0||p.x<-2.3)&&this.idle>1.2){this.path=route(p,{x:-1.9,z:1.75});this.q={k:'',at:[0,1,0],ok:()=>1};this.busy=.1}return}
  this.idle=0;let B=null,bs=1e9;for(const j of L){const d=Math.hypot(j.to.x-p.x,j.to.z-p.z);const s=j.pr*3+d;if(s<bs){bs=s;B=j}}this.q=B;this.path=route(p,B.to);if(Math.hypot(B.to.x-p.x,B.to.z-p.z)<.22&&this.path.length===1)this.path=[];this.busy=B.d*(1.5-this.sk*.6);this.claim.set(B.key,{p:this.pid,t:this.t+9});if(B.beg)B.beg()}
 end(){const j=this.q;if(j)this.claim.delete(j.key);this.q=null;this.act='';this.tgt=null}
 turn(a,k){let d=(a-this.p.yaw)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;this.p.yaw+=d*Math.min(1,k)}
 jobs(S){const L=[],D=(n,...a)=>this.do(n,a),h=S.hand[this.pid],hall=this.role!=='cook',cook=this.role!=='hall';const add=(k,key,pr,to,at,d,ok,go,x)=>L.push({k,key,pr,to,at,d,ok,go,...x});const seatAt=i=>{const q=SEAT(i);return [q.x,1.0,q.bz]};
  // 手に どんぶり：その客へ
  if(h&&h.b){const b=h.b,c=S.target(b);if(c&&c.seat)add('serve','c'+c.id,0,atSeat(c.seat.i,1),seatAt(c.seat.i),.7,()=>S.hand[this.pid]?.b===b&&c.st==='wait',()=>D('serve',b.id,c.id));else add('put','put',3,AT.pass(1),[PASS(0),1.09,.02],.4,()=>S.hand[this.pid]?.b===b,()=>D('put'));return L}
  if(h&&h.d){if(h.d<4)for(const x of S.seats)if(x.dish&&!x.c)add('pick','d'+x.i,1,atSeat(x.i,1),seatAt(x.i),.5,()=>!!x.dish,()=>D('pick',S.seats.indexOf(x)));add('ret','ret',2,AT.sink,[-1.63,.9,-1.95],.6,()=>1,()=>D('ret'));if(h.d>=4)return L.filter(j=>j.k==='ret');return L}
  for(const c of S.cs)if(c.st==='ask'&&c.t>(this.npc?1.3:.3)&&(hall||cook&&c.seat.i<8)){const w=c.seat.i>=8;add('take','c'+c.id,cook&&!hall?.3:.6,atSeat(c.seat.i,hall),[c.x,1.3,c.z],.8,()=>c.st==='ask',()=>D('take',c.id))}
  if(hall){for(const b of S.pass)if(b&&S.target(b))add('grab','b'+b.id,.2,AT.pass(1),[PASS(S.pass.indexOf(b)),1.1,.02],.45,()=>S.pass.includes(b),()=>D('grab',b.id));
   S.seats.forEach((x,i)=>{if(x.money&&!(x.c&&x.c.st==='pay'))add('collect','m'+x.i,1.2,atSeat(x.i,1),[SEAT(x.i).lx,SEAT(x.i).ly,SEAT(x.i).lz],.5,()=>x.money>0,()=>D('collect',i));if(x.dish&&!x.c)add('pick','d'+x.i,1.4,atSeat(x.i,1),seatAt(x.i),.5,()=>!!x.dish,()=>D('pick',i))});
   if(S.dirty>0&&(S.clean()<4||S.dirty>3||!S.svc))add('wash','wash',S.clean()<2?.4:2.4,AT.sink,[-1.63,.9,-1.95],1.1,()=>S.dirty>0,()=>D('wash'));
   if(S.phase==='close')for(const q of S.spots)add('wipe','s'+q.id,3,q.kit?{x:q.x,z:-1.14}:{x:q.x-.3,z:Math.max(1.5,q.z-.35)},[q.x,.02,q.z],.8,()=>S.spots.includes(q),()=>D('wipe',q.id))}
  if(cook)this.cook(S,add,D);return L}
 cook(S,add,D){const s=S.s,rn=this.rn,sk=this.sk,w=S.cs.filter(c=>c.st==='wait');const hx=i=>[-.72+(i%3-1)*.285,.95,i<3?-1.815:-2.055];
  for(let i=0;i<S.nhole();i++){const h=S.holes[i];if(!h)continue;const b=S.nextNd(),kc=w.find(c=>c.kaeo),c=b?S.cust(b.cid):kc;if(!b&&!kc)continue;const want=c?FC[c.o.f]:FC[2];if(h.t>=want-.9+(rn()-.5)*(1-sk)*6){add('lift','h'+i,-.6,AT.boil,hx(i),.9,()=>!!S.holes[i],()=>D('lift',i,.6+rn()*.4,b&&b.id));return}}
  const busy=S.holes.filter(Boolean).length,nn=S.bowls.filter(b=>b&&b.nd).length;const e=S.holes.findIndex((h,i)=>!h&&i<S.nhole()&&this.free('h'+i,this.t));if(busy<w.length-nn&&e>=0&&s.stock.noodle>0)add('drop','h'+e,.0,AT.boil,hx(e),.6,()=>!S.holes[e],()=>D('drop',e));
  for(const b of S.bowls)if(b){const x=SLOTX(b.i),at=[x,.9,-.405],to=AT.board(x);if(S.ready(b)){const c=S.target(b);if(!c){if(S.bowls.filter(Boolean).length>3&&(b.idle=(b.idle||0)+.12)>4)add('trash','b'+b.id,1,to,at,.5,()=>S.bowls.includes(b)&&!S.target(b),()=>D('trash',b.id));continue}const n=S.need(c.o),k=Object.keys(n).find(k=>(b.tops[k]||0)<n[k]&&s.stock[k]>0);if(k)add('top','b'+b.id,-.2,to,at,.42,()=>S.bowls.includes(b),()=>D('top',k,b.id,(b.tops[k]||0)+1));else if(c.seat.i>=8)add('pass','b'+b.id,-.3,this.role==='both'?to:AT.pass(0),[PASS(0),1.09,.02],.5,()=>S.bowls.includes(b)&&S.pass.includes(null),()=>this.role==='both'?D('grab',b.id):D('pass',b.id));else add('serve','b'+b.id,-.4,atSeat(c.seat.i,0),[c.x,1,.47],.7,()=>S.bowls.includes(b)&&c.st==='wait',()=>D('serve',b.id,c.id))}
   else if(b.amt>0&&b.soup<=0){const pot=MENU[b.type].pot;if(s.pots[pot].w>1)add('pour','b'+b.id,.2,to,at,1.7,()=>S.bowls.includes(b)&&b.soup<=0,()=>D('pour',b.id,pot,1+(rn()-.5)*(1-sk)*.6))}}
  for(let i=0;i<2;i++)if(s.pots[i].w<2.5&&(!i||s.menu.includes('tonkotsu')))add('water','p'+i,.1,AT.pot(i),[[.22,.86][i],.9,-1.93],1.6,()=>s.pots[i].w<3,()=>D('water',i));if(s.pots[0].sc>.5)add('skim','p0',2,AT.pot(0),[.22,.9,-1.93],.8,()=>s.pots[0].sc>.3,()=>D('skim',0));
  const o=w.filter(c=>!c.kaeo&&!S.allB().some(b=>b.cid===c.id)&&this.free('mk'+c.id,this.t)).sort((a,b)=>b.wait/b.pat-a.wait/a.pat)[0];if(o&&S.bowls.includes(null)&&S.clean()>0&&S.bowls.filter(b=>b&&!b.nd).length<3){const id=this.nid();add('tare','mk'+o.id,.4,AT.board(-1.3),[-1.4,1,-.24],1.2,()=>S.bowls.includes(null)&&S.clean()>0,()=>{const r=D('bowl',o.o.t,id);if(r&&r.type)D('amt',r.id,SC[o.o.s]+(rn()-.5)*(1-sk)*.5)})}
  if(this.role==='cook')for(const x of S.seats)if(x.i<8){if(x.money&&!(x.c&&x.c.st==='pay'))add('collect','m'+x.i,2.6,atSeat(x.i,0),[x.i,1,0],.6,()=>x.money>0,()=>D('collect',S.seats.indexOf(x)))}
  if(this.role==='cook'&&S.clean()<1&&S.dirty>0)add('wash','wash',.5,AT.sink,[-1.63,.9,-1.95],1,()=>S.dirty>0,()=>D('wash'))}
 nid(){return this.pid.slice(0,3)+'_'+(this.nn=(this.nn||0)+1)}
}
