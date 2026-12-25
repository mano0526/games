// 画面なしで 人のまねが 営業する。 node（esbuildで まとめてから） 日数 種 うまさ(0〜1)
import {Sim,fresh,FC,SC,MENU,UP,PAN} from '../web/sim.js';
const [days,seed,sk]=[+(process.argv[2]||6),+(process.argv[3]||1),+(process.argv[4]??.8)];let r=seed;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};const s=fresh();s.seed=seed*977;let mny=[];
for(let d=0;d<days;d++){const m=new Sim(s);const serve=(k)=>{m.open(k);let busy=0,T=0;const dt=.1;while(m.svc&&T<900){m.step(dt);T+=dt;m.ev.length=0;busy-=dt;if(busy>0)continue;const act=t=>{busy=t*(1.5-sk*.6)};
   // ゆで上がり（目当ての硬さ）を いちばんに
   let did=0;for(let i=0;i<6&&!did;i++){const h=m.holes[i];if(!h)continue;const kc=m.cs.find(c=>c.kaeo&&c.st==='wait');const b=m.nextNd();const c=b?m.cs.find(c=>c.id===b.cid):kc;if(!b&&!kc)continue;const want=c?FC[c.o.f]:FC[2];if(h.t>=want-.3+(rn()-.5)*(1-sk)*8){m.lift(i,.6+rn()*.4);act(1.6);did=1}}if(did)continue;
   const a=m.cs.find(c=>c.st==='ask');if(a){m.take(a);act(.7);continue}
   const w=m.cs.filter(c=>c.st==='wait').length,hs=m.holes.filter(Boolean).length,nn=m.bowls.filter(b=>b&&b.nd).length;if(hs<w-nn&&m.holes.slice(0,m.nhole()).some(x=>!x)&&s.stock.noodle>0){m.drop(m.holes.indexOf(null));act(.9);continue}
   const rd=m.bowls.find(b=>{if(!m.ready(b))return 0;const c=m.target(b);if(!c)return 0;const n=m.need(c.o);return Object.keys(n).every(k=>(b.tops[k]||0)>=n[k]||s.stock[k]<=0)});if(rd){m.serve(rd);act(1.1);continue}
   const tb=m.bowls.find(b=>b&&b.nd&&m.target(b));if(tb){const c=m.target(tb),n=m.need(c.o);const k=Object.keys(n).find(k=>(tb.tops[k]||0)<n[k]&&s.stock[k]>0);if(k){m.top(k,tb);act(.45);if(rn()>.93+sk*.07)tb.tops[k]--;continue}}
   const sb=m.bowls.find(b=>b&&b.amt>0&&b.soup<=0);if(sb){m.pourSoup(sb,MENU[sb.type].pot,1+(rn()-.5)*(1-sk)*.6);act(2.2);continue}
   const o=m.cs.filter(c=>c.st==='wait'&&!c.kaeo&&!m.bowls.some(b=>b&&b.cid===c.id)).sort((a,b)=>b.wait/b.pat-a.wait/a.pat)[0];if(o){const b=m.newBowl(o.o.t);if(b.type){b.cid=o.id;b.amt=SC[o.o.s]+(rn()-.5)*(1-sk)*.6;act(1.5);continue}}
   const mo=m.seats.find(x=>x.money);if(mo){m.collect(mo);act(.6);continue}const di=m.seats.find(x=>x.dish);if(di){m.clear(di);act(.9);continue}if(m.dirty>3&&w<2||m.clean()<2){if(m.wash1()){act(.6);continue}}
   const p=s.pots[0];if(p.sc>.5){m.skim(0);act(1);continue}}return T};
 if(s.day>1){for(const k of['noodle',...s.tops]){const want=k==='noodle'?Math.ceil(10+s.rep*8):Math.ceil(8+s.rep*7);if(s.stock[k]<want)m.buy(k,want-s.stock[k])}if(s.pots[0].bone<.6){m.buy('bone',1);m.bone(0)}if(s.pots[0].w<24)m.water(0,30-s.pots[0].w);if(s.menu.includes('tonkotsu')){m.s.pots[1].heat=3;if(s.pots[1].w<16)m.water(1,8);if(s.pots[1].bone<.6){m.buy('bone',1);m.bone(1)}}m.simmer(120);serve('lunch');for(const k of['noodle'])if(s.stock[k]<14)m.buy(k,14);if(s.pots[0].w<14)m.water(0,8);m.simmer(60)}
 const T=serve('night');while(m.spots.length)m.wipe(m.spots[0]);const D=m.endDay();const got=[];for(const k in UP)if(!s.up[k]&&s.money>UP[k].p+9000){const m2=new Sim(s);m2.upgrade(k);got.push(UP[k].n)}
 console.log(`日${s.day-1} 客${D.n} 帰${D.lost} 売${D.sales} 仕入${D.buy} 利${D.profit} 満足${D.avg.toFixed(0)} 会心${D.perfect} 評判${s.rep.toFixed(2)} 所持${s.money} だし${s.pots[0].q.toFixed(0)}/${s.pots[0].w.toFixed(0)}杯 夜${T.toFixed(0)}秒 ${got.join('・')}`)}
