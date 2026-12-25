// 画面なしで 協力の 1日を 通す：部屋主＋参加者（遅れつき）。 引数：人数 日数 うまさ 遅れms アルバイト数
import {Sim,fresh,UP} from '../web/sim.js';import {Host,Client,pack} from '../web/coop.js';import {Bot} from '../web/staff.js';
const [N,days,sk,lag,npc,sd]=[2,2,.8,120,0,1].map((d,i)=>+(process.argv[i+2]??d));let r=sd*7919+3;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};globalThis.setTimeout=(f)=>f;
const s=fresh();s.seed=sd*977;const now={t:0},Q=[];const post=(f,ms)=>Q.push({t:now.t+ms/1e3+rn()*ms/3e3,f,o:Q.n=(Q.n||0)+1});let bytes=0,most=0,bad=0,badBy={};
s.arb=[];for(let i=0;i<npc;i++)s.arb.push('a'+(i+1));let S=new Sim(s);const H=new Host(S,(pid,m)=>{const j=JSON.stringify(m);bytes+=j.length;most=Math.max(most,j.length);post(()=>{const c=C.find(c=>c.me===pid);c.msg(JSON.parse(j))},lag/2)});
const C=[];const claim=new Map(),roles=N===1?['both']:N===2?['cook','hall']:N===3?['cook','cook','hall']:N===4?['cook','cook','hall','hall']:['cook','cook','cook','hall','hall','both'];
const B=[new Bot('me',roles[0],{sk,rn,claim,do:(n,a)=>H.S.op('me',n,a)})];
for(let i=1;i<N;i++){const me='PLAYER'+i,cs=new Sim({...fresh(),seed:9});cs.ev=[];const c=new Client(cs,me,m=>{const j=JSON.stringify(m);bytes+=j.length;post(()=>H.msg(me,JSON.parse(j)),lag/2)});C.push(c);H.join(me,{n:'友'+i,col:i,who:'ten_f'});B.push(new Bot(me,roles[i],{sk,rn,claim,do:(n,a)=>c.do(n,a)}))}
for(let i=0;i<npc;i++){const id='a'+(i+1);S.crew[id]={n:id,npc:1};B.push(new Bot(id,'hall',{sk:.55,sp:1.35,npc:1,rn,claim,do:(n,a)=>H.S.op(id,n,a)}))}
const dt=.05;function tick(){now.t+=dt;H.S.step(dt);B.forEach((b,i)=>b.step(i&&i<N?C[i-1].S:H.S,dt));H.grab();H.S.ev.length=0;H.tick(dt);for(const c of C){c.step(dt);for(const e of c.S.ev)if(e.k==='deny'){bad++;badBy[e.op+':'+e.why]=(badBy[e.op+':'+e.why]||0)+1}c.S.ev.length=0}Q.sort((a,b)=>a.t-b.t||a.o-b.o);while(Q.length&&Q[0].t<=now.t)Q.shift().f()}
const cmp=()=>{let w=[];for(const c of C){const a=pack(H.S),b=pack(c.S);for(const k in a)if(!['m','sv','p'].includes(k)&&JSON.stringify(a[k][0])!==JSON.stringify(b[k]?.[0]))w.push(k+' '+JSON.stringify(a[k][0]).slice(0,120)+' ≠ '+JSON.stringify(b[k]?.[0])?.slice(0,120));for(const k in b)if(!(k in a))w.push('余り '+k)}return w};
for(let d=0;d<days;d++){const s=H.S.s;const run=(k)=>{H.S.op('me','open');const b0=bytes;let t=0,peak=0;while(H.S.svc&&t<900){tick();t+=dt;peak=Math.max(peak,H.S.cs.length)}if(t>=900)console.log('終わらない',H.S.cs.map(c=>c.st+c.wait.toFixed()),H.S.svc?.t);return [t,peak,(bytes-b0)/t/Math.max(1,N-1)/1024]};
 if(s.day>1){const k=1+(N-1)*.5+npc*.25;for(const q of['noodle',...s.tops])if(s.stock[q]<(12+s.rep*8)*k)H.S.buy(q,Math.ceil((12+s.rep*8)*k-s.stock[q]));if(s.pots[0].bone<.7){H.S.buy('bone',1);H.S.bone(0)}H.S.water(0,30);H.S.simmer(180);run()}
 const [T,peak,kb]=run();let t=0;while((H.S.spots.length||H.S.dirty)&&t<200){tick();t+=dt}for(let i=0;i<20;i++)tick();const w=cmp();const D=H.S.day;H.S.op('me','end');
 console.log(`日${s.day-1} ${N}人+${npc} 客${D.n} 帰${D.lost} 満足${D.avg.toFixed(0)} 会心${D.perfect} 利${D.profit} 夜${T.toFixed(0)}秒 掃除${t.toFixed(0)}秒 最大${peak}人 ${kb.toFixed(1)}KB/秒 断られ${bad}`,JSON.stringify(badBy),w.length?'ずれ '+w.slice(0,4).join(' | '):'ずれなし');
 console.log('   ',B.map(b=>b.role+' 暇'+b.idle.toFixed(0)+' '+Object.entries(b.log).map(x=>x.join('')).join(' ')).join(' ／ '));B.forEach(b=>{b.log={}});
 const S2=new Sim(s);for(const b of B)if(b.npc)S2.crew[b.pid]=H.S.crew[b.pid];H.reset(S2)}
console.log('最大の1通',(most/1024).toFixed(1)+'KB');
