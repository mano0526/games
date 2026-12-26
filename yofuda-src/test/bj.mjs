// ブラックジャックの 決まり・枚数・強さ： node bj.mjs 試合数
import {Bj,hv,vs,total,bjAI,bustP,kidEV,oyaEV} from '../web/bj.js';import {Host} from '../web/host.js';import {rng} from '../web/rng.js';let ng=0,n=0;const ok=(c,m)=>{n++;if(!c){ng++;console.log('×',m)}};
const C=(...a)=>a.map((x,i)=>['2','3','4','5','6','7','8','9','10','J','Q','K','A'].indexOf(String(x))*4+i%4);
for(const [c,s,k]of[[C('A','K'),21,'nat'],[C(7,7,7),21,'sev'],[C(10,5,6),21,'n'],[C('A','A'),12,'n'],[C('A','A',9),21,'n'],[C('A',6,10),17,'n'],[C(10,6,6),22,'bust'],[C(2,3,4,5,6),20,'five'],[C(2,3,4,2,'K'),21,'five'],[C(9,9,9),27,'bust'],[C('A','A','A','A',10),14,'five'],[C('Q','J'),20,'n']])ok(hv(c).s===s&&hv(c).k===k,'手 '+c.map(x=>x>>2)+' '+JSON.stringify(hv(c)));
const h=(...a)=>hv(C(...a));for(const [a,b,w]of[[h(10,10,5),h(10,10,6),-1],[h(10,9),h(10,6,10),1],[h('A','K'),h(10,10),2],[h('A','K'),h('A','Q'),0],[h(10,5,6),h('A','K'),-2],[h(7,7,7),h('A','K'),3],[h(2,3,4,5,6),h(10,5,6),2],[h(10,8),h(2,3,4,5,6),-2],[h(10,8),h(9,9),0],[h('A','K'),h(10,6,10),2]])ok(vs(a,b)===w,`${a.name} 対 ${b.name} → ${vs(a,b)}（正 ${w}）`);
// こえる 見こみ：10+6 で 6以上を 引く確率を 数え上げと くらべる
{const c=C(10,6);let b=0,t=0;for(let x=0;x<52;x++)if(!c.includes(x)){t++;if(total([...c,x]).s>21)b++}ok(Math.abs(bustP(c,c)-b/t)<1e-9,'こえる 見こみ')}
// 見こみの 計算が 実際の ひきと 合うか（10+6・親10、止める）
ok(kidEV(C(10,10),C(6)[0],[...C(10,10),C(6)[0]]).stand>.6,'20で 止める');ok(kidEV(C(5,6),C(6)[0],[...C(5,6),C(6)[0]]).dbl>kidEV(C(5,6),C(6)[0],[...C(5,6),C(6)[0]]).hit,'11は 倍が 得');ok(oyaEV(C(10,5),[[20,1,10]],C(10,5)).hit>oyaEV(C(10,5),[[20,1,10]],C(10,5)).stand,'負けている 親は 引く');
const N=+process.argv[2]||600,R=rng(5),ch=['towa','jin','koharu','gou','mio','luka','shino','leo'],w=[0,0,0],sq=[0,0,0],K={},oy=[0,0];let T=0;
for(let g=0;g<N;g++){const lv=R.mix([0,1,2,0,1,2]),cs=R.mix(ch.slice()),np=g%3?6:2+g%5,G=new Bj(lv.slice(0,np).map((l,i)=>({id:i,ch:cs[i],cpu:1,lv:l,chips:1000})),{seed:g+1});let k=0;while(!G.over&&k++<9000){const q=G.waiting();if(q.length){const a=bjAI(G,q[0],R);K[a.t]=(K[a.t]||0)+1;const e=G.act(q[0],a);if(e){ok(0,e);break}}else G.step();
  for(const e of G.ev.splice(0)){if(e[0]==='bdeal')ok(e[2].at(-1)[1]===-1,'伏せ札が できごとに 出ている');if(e[0]==='pay'){T++;oy[0]+=e[1].net[G.oya];oy[1]++;for(const p of G.P)if(p.me)K[p.me.k]=(K[p.me.k]||0)+1;ok(e[1].net.reduce((a,b)=>a+b,0)===0,'精算が 0に ならない')}}
  if(!G.open)for(let i=0;i<np;i++){const v=G.view(i),o=v.P[G.oya];if(G.oya>=0&&i!==G.oya&&o?.cards.length>1&&(o.cards[1]!==-1||o.me))ok(0,'伏せ札が 見えている')}
  const used=G.P.flatMap(p=>p.cards);if(new Set(used).size!==used.length)ok(0,'同じ札が 2枚');if(G.P.reduce((s,p)=>s+p.chips,0)!==np*1000)ok(0,'チップの 合計')}ok(G.over,'終わらない');if(np===6)for(const p of G.P){w[p.lv]+=p.chips-1000;sq[p.lv]+=(p.chips-1000)**2}}
const M=Math.ceil(N*2/3)*2;console.log(N+'試合',T+'局',K,'親の 1局の 平均',(oy[0]/oy[1]).toFixed(1));console.log('6人の時の 平均の もうけ 弱・普・強',w.map(v=>(v/M).toFixed(0)).join(' / '),'ぶれ ±',Math.sqrt(sq[2]/M/M).toFixed(0));console.log(ng?`×${ng}/${n}`:`○ ${n}こ 全部 合格`);
