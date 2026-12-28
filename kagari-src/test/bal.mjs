// つりあいを測る。node bal.mjs キャラ[+キャラ] 回数 種のはじめ [acts=1 asc=0 pick=1 sloppy=.1 json=1]
import {run} from './think.mjs';import {C} from '../web/cards.js';
const [ch='igusa',n='40',s0='1',...r]=process.argv.slice(2);const O=Object.fromEntries(r.map(x=>x.split('=')));const L=[];const t0=Date.now();
for(let i=0;i<+n;i++)L.push(run({ch:ch.split('+'),seed:+s0+i,acts:+(O.acts||9),asc:+(O.asc||0),randomPick:+(O.pick||0),sloppy:+(O.sloppy||0),kube:O.kube==null?1:+O.kube,W:+(O.W||2),br:+(O.br||0),gift:+(O.gift||0)}));
const w=L.filter(l=>l.win).length;if(O.json){console.log(JSON.stringify(L.map(l=>({w:l.win,f:l.floor,p:l.picks,s:l.seen,F:l.fights,d:l.deck}))));process.exit()}
console.log(`${ch} 勝ち ${w}/${n}  平均の階 ${(L.reduce((a,l)=>a+l.floor,0)/n).toFixed(1)}  止まった ${L.filter(l=>l.stuck).length}  ${((Date.now()-t0)/1000).toFixed(0)}秒`);
const M={};for(const l of L)for(const f of l.fights){const k=f.a+f.k+' '+f.e;const m=M[k]=M[k]||{n:0,d:0,t:0,x:0};m.n++;m.d+=f.d;m.t+=f.t;m.x+=f.dead?1:0}
for(const k of Object.keys(M).sort())console.log(k.padEnd(34),String(M[k].n).padStart(4),'へった',(M[k].d/M[k].n).toFixed(1).padStart(6),'番',(M[k].t/M[k].n).toFixed(1),'倒れた',M[k].x);
if(+O.pick||O.cards){const A={};for(const l of L){for(const id of new Set(l.picks)){const a=A[id]=A[id]||{n:0,f:0,w:0};a.n++;a.f+=l.floor;a.w+=l.win}}const all=w/n;console.log('カード：えらんだ時の 勝つ率');console.log(Object.entries(A).sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n).map(([k,a])=>`${C[k].n} ${(a.w/a.n*100).toFixed(0)}%(${a.n})`).join('  '))}
