// 店の きまり：数・待つ長さ・泥棒・火事が 本当に 効くか、へんな値を 断るか。 esbuildで まとめて node
import {Sim,fresh} from '../web/sim.js';import * as R from '../web/kimari.js';import {make} from '../web/dai.js';
let bad=0;const ok=(n,v,x='')=>{console.log(v?'○':'×',n,x);if(!v)bad++};
const S=(rl,d=9,sd=1)=>{const s=fresh();Object.assign(s,{day:d,rep:3,seed:sd*131,money:90000});if(rl)s.rl=rl;for(const k in s.stock)s.stock[k]=60;return new Sim(s)};
const n=f=>{let a=0;for(let i=1;i<40;i++){const m=S({f},9,i);m.open('night');a+=m.svc.list.length}return a/39};const N=[0,1,2,3].map(n);ok('客の数',N[0]<N[1]&&N[1]<N[2]&&N[2]<N[3],N.map(x=>x.toFixed(1)).join(' '));
const L=p=>{let a=0,t=0;for(let i=1;i<9;i++){const m=S({p},9,i);m.open('night');for(let k=0;k<6000&&m.svc;k++){m.step(.1);m.ev.length=0;for(const c of m.cs)if(c.st==='ask')m.take(c)}a+=m.day.lost-(m.day.lf||0);t+=m.svc?1:0}return [a,t]};const W=[0,1,2,3].map(L);ok('何も 出さなくても 店は 終わる（帰った 人・終わらない 数）',W.every(q=>q[1]===0)&&W[1][0]>0,JSON.stringify(W));
const J=rl=>{const c={};for(let i=1;i<200;i++){const m=S(rl,6+i%9,i);m.open('night');const w=m.jk?.w||'-';c[w]=(c[w]||0)+1}return c};const a=J(),b=J({d:0}),c=J({h:0}),d=J({d:0,h:0});ok('泥棒なし',a.doro&&!b.doro&&b.fire,JSON.stringify([a,b]));ok('火事なし',a.fire&&!c.fire&&c.doro,JSON.stringify(c));ok('どちらも なし',!d.doro&&!d.fire&&d.hyo,JSON.stringify(d));
{const m=S({p:0});m.open('night');let mx=0;while(m.svc&&m.svc.t<m.svc.len){m.step(.1);for(const c of m.cs)if(c.st==='ask')m.take(c)}ok('帰らない：営業中に 席を 立つ人が いない',(m.day.lost||0)-(m.day.lf||0)===0,m.day.lost+' 列 '+m.day.lf)}
{const m=S({h:0});m.open('night');for(let i=0;i<30;i++)m.step(.1);m.pan={t:50};for(let i=0;i<30;i++)m.step(.1);ok('こげた 餃子でも 燃えない',!m.fire)}
{const m=S();ok('変える',m.op('me','rule',['f',0])===0&&m.s.rl.f===0);for(const x of[['f',9],['f',-1],['f',1.5],['f','1'],['__proto__',1],['constructor',0],['zz',0],[],[null,null]])if(typeof m.op('me','rule',x)!=='string')ok('断る '+JSON.stringify(x),0);ok('へんな値を 断る',JSON.stringify(m.s.rl)==='{"f":0}');ok('友だちは 変えられない',typeof m.op('a','rule',['f',1])==='string');m.open('night');ok('営業中は 変えられない',typeof m.op('me','rule',['f',1])==='string')}
ok('こわれた 記録は ふつう',R.get({rl:{f:99}},'f')===2&&R.get({rl:'x'},'d')===1&&R.plain({}));
console.log(bad?'× '+bad:'○ ぜんぶ');process.exit(bad?1:0)
