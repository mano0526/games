// おまかせ：顔なじみが 気分だけ 言う（8日目から）。品・具・仕上げは 作る人が 決める。当たりは 3つ、はずれても 点は へらない。
// 決まりだけ（画面も 通信も 知らない）。注文 o.om＝気分、出したあと o.oh＝[品,具,仕上げ] の 当たり。o の もとの 品・硬さ・濃さは アルバイトが 作る時の 目安
// T＝合う品、k[1]・k[2]＝当たりの 見かた（x：n 具の数, tot 合計, kd 種類, f 硬さ, s 濃さ, hot 熱さ, w 待たせた割合, S）、no＝はずれた時の ひとこと、ok＝3つ 当たり
export const PT=[0,1,5,10],TIP=150,MAX=300,DAY=8,MET=3,RATE=.13;const COL=['naruto','egg','corn','beni'];const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export const MOOD={
 sap:{n:'さっぱりした 気分',T:['shio','shoyu'],f:2,s:0,k:[x=>x.n.chashu===0||x.n.negi>=2,x=>x.s===0],no:['もっと さっぱりした 品が よかったな','ねぎを 増やすか、肉を 抜いてほしかった','味は うすめが よかったな'],ok:'これこれ。すうっと 入っていく'},
 gat:{n:'がっつり 食べたい',T:['tonkotsu','miso'],f:1,s:2,k:[x=>x.n.chashu>=2,x=>x.s===2],no:['もっと こってりした 品が よかったな','肉が もう少し ほしかった','味は 濃いめが よかったな'],ok:'腹の 底から 満足だ'},
 hie:{n:'体が 冷えちゃって',T:['miso','tonkotsu'],f:2,s:1,k:[x=>x.n.negi>=2,x=>x.hot>=.8],no:['もっと 温まる 品が よかったな','ねぎが もっと あると 温まるんだけど','もっと 熱いのが よかったな'],ok:'ああ、手の 先まで 温まった'},
 iso:{n:'ちょっと 急いでて',f:0,s:1,k:[x=>x.tot>=2&&x.tot<=5,x=>x.w<=.45],no:['麺は かためが 早くて よかったな','具は 少なめで よかったのに','もう少し 早いと 助かったな'],ok:'早い！ 間に合いそうだ'},
 iwa:{n:'今日は お祝い',f:2,s:1,k:[x=>COL.some(k=>x.n[k]),x=>x.tot>=7],no:['具の 種類が もっと ほしかったな','色の ある 具が ほしかったな','もっと 山もりが よかったな'],ok:'わあ、ごちそうだ！'},
 kut:{n:'もう くたくた',T:['shoyu','tonkotsu'],f:3,s:1,k:[x=>x.S.s.tops.includes('egg')?x.n.egg>=1:x.n.chashu>=2,x=>x.f===3],no:['いつもの ほっとする 品が よかったな','元気の 出る 具が ほしかったな','麺は やわめが 楽なんだ'],ok:'しみるなあ。生き返った'}};
const first={iso:x=>x.f<=1,iwa:x=>x.kd>=Math.min(5,x.S.s.tops.length)};
// 注文を おまかせに する（ならなければ そのまま）
export function make(S,who,f,o){const s=S.s;if(s.day<DAY||(s.met[who]||0)<MET||f.fix||f.hard||who==='hyo'||S.E.nm||S.R()>=RATE*(S.E.nm?0:1))return o;const K=Object.keys(MOOD).filter(k=>(!MOOD[k].T||MOOD[k].T.some(t=>s.menu.includes(t)))&&(k!=='iwa'||COL.some(c=>s.tops.includes(c)))),k=K[S.R()*K.length|0],q=MOOD[k];if(!q)return o;const T=q.T?q.T.filter(t=>s.menu.includes(t)):[o.t];return {t:T[S.R()*T.length|0],f:q.f,s:q.s,m:{},ex:{},om:k}}
// 出された 一杯を 読む：当たりを 数え、注文を「その一杯」に 書きかえる（硬さ・濃さ・具は おまかせ なので、作った 通りが 正しい）
export function read(S,c,b,base,nf,sf){const q=MOOD[c.o.om],n={...b.tops};for(const k of['chashu','negi','egg'])n[k]??=0;const V=Object.values(n),x={S,n,tot:V.reduce((a,v)=>a+v,0),kd:V.filter(v=>v>0).length,f:nf,s:sf,hot:b.temp,w:c.wait/c.pat};
 const oh=[(q.T?/^jika/.test(b.type)||q.T.includes(b.type):first[c.o.om](x))?1:0,...q.k.map(f=>f(x)?1:0)];const m={},ex={};if(x.tot>1){for(const k of base){const v=(b.tops[k]||0)-1;if(v)m[k]=v}for(const k in b.tops)if(b.tops[k]&&!base.includes(k))ex[k]=b.tops[k]}
 c.o={...c.o,t:b.type,f:cl(nf,0,3),s:cl(sf,0,2),m,ex,usual:0,oh};return oh}
export const hits=o=>o.oh?o.oh[0]+o.oh[1]+o.oh[2]:0;
export const line=o=>{const q=MOOD[o.om],i=o.oh.indexOf(0);return i<0?q.ok:q.no[i]};
