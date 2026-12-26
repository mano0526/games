// 競馬の 操作：ルーレットと 同じ しくみ（板の 上に すきとおった ボタン）。目の 名前と 倍率だけ ちがう
import {num} from './show.js';import {RouUI} from './rouui.js';import {KBOX} from './kstage.js';import {NAMES,LEG,PAIR,KEYS,kname,kcap} from './keiba.js';
const bg=i=>`<u class="hn h${i}">${i+1}</u>`,ox=o=>!o?'―':o>=20?String(Math.round(o)):o.toFixed(1);
const D={look:'kbb',BOX:KBOX,v:null,home:'w0',cap:(k,v)=>kcap(v.od[k],v.min),cls:()=>'',small:()=>1,off:k=>!D.v.od[k],
 NM:k=>k[0]==='q'?`${bg(+k[1])}${bg(+k[2])}が 1着と 2着`:`${bg(+k[1])}${NAMES[D.v.H[k[1]].n]}　${k[0]==='w'?'1着':'2着まで'}`,
 mul:k=>`${ox(D.v.od[k])}倍${k[0]==='w'?`　<small>${LEG[D.v.H[k[1]].l]}</small>`:''}`,lab:k=>`${kname(k)} ${ox(D.v.od[k])}倍`,
 SH:k=>k[0]==='w'?`${bg(+k[1])}<b>${ox(D.v.od[k])}</b><em>${LEG[D.v.H[k[1]].l].replace(' ','')}</em>`:k[0]==='p'?`<em>2着まで</em><b>${ox(D.v.od[k])}</b>`:`<span>${bg(+k[1])}${bg(+k[2])}</span><b>${ox(D.v.od[k])}</b>`,
 GA:k=>{if(k[0]==='q'){const j=KEYS.indexOf(k)-12;return `${3+(j/5|0)}/${1+j%5*6}/span 1/span 6`}return `${k[0]==='w'?1:2}/${1+k[1]*5}/span 1/span 5`}};
export class KbUI extends RouUI{
 constructor(A){super(A,D)}
 ask(v){super.ask(v)}
 no(t){super.no(t.replace(/<[^>]*>/g,''))}
}
export const kbTable=()=>`<table class="mini">${[['1着','えらんだ馬が 1番'],['2着まで','1番か 2番に 入る'],['2頭の組','えらんだ 2頭が 1番と 2番（順は どちらでも）'],['倍率','賭けた 時の 倍率の まま もらえる。当たりにくいほど 大きい'],['先に 出る','1周目が 速い。2周目に つかれやすい'],['あとから 来る','1周目は 遅い。2周目に のびやすい'],['もどる 平均','賭けた 分の 約 95%（1.1倍に ならない所と 150倍を こえる所は 締切）']].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
export {ox,bg};
