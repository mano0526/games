// 麻雀の 計算：あと何枚で テンパイか・待ち・役・符・点。画面も 進行も 知らない
// 種類 t：0〜8 萬子／9〜17 筒子／18〜26 索子／27〜30 東南西北／31 白 32 發 33 中。牌の番号 id 0〜135、t=id>>2、赤＝16・52・88
export const RED=id=>id===16||id===52||id===88;const KN='一二三四五六七八九';
export const tn=t=>t<27?KN[t%9]+'萬筒索'[t/9|0]:'東南西北白發中'[t-27];
export const yao=t=>t>26||t%9===0||t%9===8;const YAO=Array.from({length:34},(_,t)=>t).filter(yao);
export const cnt=L=>{const c=new Array(34).fill(0);for(const id of L)c[id>>2]++;return c};
export const nextT=t=>t<27?(t%9===8?t-8:t+1):t<31?(t===30?27:t+1):(t===33?31:t+1); // ドラ表示の 次
// ---- 1つの色で「面子 m こ＋雀頭 p こ」に あと何枚 いるか（全部の 組み方の いちばん 少ない 数）
const memo=new Map(),hmemo=new Map();
function suit(c,o){let key=0;for(let i=0;i<9;i++)key=key*5+c[o+i];let r=memo.get(key);if(r)return r;let S=new Int8Array(90).fill(99);S[0]=0;for(let i=0;i<9;i++){const N=new Int8Array(90).fill(99),h=c[o+i];for(let s=0;s<90;s++){const v=S[s];if(v>90)continue;const p=s%2,m=(s/2|0)%5,b=(s/10|0)%3,a=s/30|0;for(let r=0;r<=(i<7?2:0);r++)for(let t=0;t<2;t++){if(m+r+t>4)break;for(let q=0;q+p<2;q++){const u=a+b+r+3*t+2*q;if(u>4)break;const w=v+(u>h?u-h:0),k=((b*3+r)*5+m+r+t)*2+p+q;if(w<N[k])N[k]=w}}}S=N}r=S.slice(0,10);if(memo.size>60000)memo.clear();memo.set(key,r);return r}
function hon(c){let key=0;for(let i=27;i<34;i++)key=key*5+c[i];let r=hmemo.get(key);if(r)return r;r=new Int8Array(10).fill(99);r[0]=0;for(let i=27;i<34;i++){const N=r.slice();for(let m=0;m<5;m++)for(let p=0;p<2;p++){const v=r[m*2+p];if(v>90)continue;const h=c[i];if(m<4)N[m*2+2+p]=Math.min(N[m*2+2+p],v+Math.max(0,3-h));if(!p)N[m*2+1]=Math.min(N[m*2+1],v+Math.max(0,2-h))}r=N}hmemo.set(key,r);return r}
const mix=(A,B)=>{const N=new Int8Array(10).fill(99);for(let m=0;m<5;m++)for(let p=0;p<2;p++){const v=A[m*2+p];if(v>90)continue;for(let n=0;n+m<5;n++){const k=(m+n)*2+p,w=v+B[n*2];if(w<N[k])N[k]=w;if(!p){const x=v+B[n*2+1];if(x<N[k+1])N[k+1]=x}}}return N};
// 面子手だけ（k＝鳴いた 組の数）
export const shN=(c,k=0)=>mix(mix(suit(c,0),suit(c,9)),mix(suit(c,18),hon(c)))[(4-k)*2+1]-1;
// −1＝和了、0＝テンパイ、1＝あと1つ…
export function sh(c,k=0){let s=shN(c,k);if(k)return s;let p=0,n=0;for(let t=0;t<34;t++)if(c[t]){n++;if(c[t]>1)p++}s=Math.min(s,6-p+Math.max(0,7-n));let y=0,q=0;for(const t of YAO)if(c[t]){y++;if(c[t]>1)q=1}return Math.min(s,13-y-q)}
export function waits(c,k=0){if(sh(c,k)!==0)return [];const o=[];for(let t=0;t<34;t++){if(c[t]>3)continue;c[t]++;if(sh(c,k)<0)o.push(t);c[t]--}return o}
// ---- 和了の 形の 組み方 全部
function cuts(c,n){const out=[];const rec=(i,g)=>{while(i<34&&!c[i])i++;if(i>33){out.push(g);return}if(c[i]>2){c[i]-=3;rec(i,[...g,{k:'t',b:i}]);c[i]+=3}if(i<27&&i%9<7&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;rec(i,[...g,{k:'s',b:i}]);c[i]++;c[i+1]++;c[i+2]++}};const r=[];for(let t=0;t<34;t++)if(c[t]>1){c[t]-=2;out.length=0;rec(0,[]);for(const g of out)if(g.length===n)r.push([t,g.slice()]);c[t]+=2}return r}
const GRN=new Set([19,20,21,23,25,32]);
export const LIM=['','満貫','跳満','倍満','三倍満','役満'];
// 点：[親か, 親の 払い, 子の 払い]＝ツモ、[合計]＝ロン
export function points(han,fu,ym,oya,tsumo){let b=ym?8000*ym:han>=13?8000:han>=11?6000:han>=8?4000:han>=6?3000:Math.min(2000,fu*2**(han+2));const up=v=>Math.ceil(v/100)*100,l=ym||han>=13?5:han>=11?4:han>=8?3:han>=6?2:b>=2000?1:0;return {l,ron:up(b*(oya?6:4)),a:up(b*2),b:up(b)}}
// o：{c 手の中（和了牌こみ）, m 鳴き[{k:'chi'|'pon'|'kan'|'akan',b}], w 和了牌の種類, ts ツモ, ri 0/1/2, ip 一発, rin 嶺上, chk 槍槓, last 海底・河底, fst 天和・地和, sw 自風, rw 場風, dora, aka, ura}
export function agari(o){const {c,m,w,ts}=o,closed=m.every(x=>x.k==='akan'),n=4-m.length;const has=t=>c[t]>0||m.some(x=>x.k==='chi'?t>=x.b&&t<x.b+3:x.b===t);const all=f=>{for(let t=0;t<34;t++)if(has(t)&&!f(t))return false;return true};const suitOf=()=>{const s=new Set();let z=0;for(let t=0;t<34;t++)if(has(t)){if(t>26)z=1;else s.add(t/9|0)}return [s.size,z]};const [sn,hz]=suitOf();
 let best=null;const put=(yk,fu,ym)=>{const han=ym?0:yk.reduce((s,y)=>s+y[1],0);if(!ym&&!han)return;const L=yk.slice();let H=han;if(!ym){if(o.dora){L.push(['ドラ',o.dora]);H+=o.dora}if(o.aka){L.push(['赤ドラ',o.aka]);H+=o.aka}if(o.ura){L.push(['裏ドラ',o.ura]);H+=o.ura}}const p=points(H,fu,ym,o.sw===27,ts);const v=p.ron*1e4+H*200+fu;if(!best||v>best.v)best={v,han:H,fu,ym,yk:L,...p}};
 const base=[];if(o.ri)base.push(o.ri===2?['ダブル立直',2]:['立直',1]);if(o.ip)base.push(['一発',1]);if(closed&&ts)base.push(['門前清自摸和',1]);if(o.rin)base.push(['嶺上開花',1]);if(o.chk)base.push(['槍槓',1]);if(o.last&&!o.rin)base.push(ts?['海底摸月',1]:['河底撈魚',1]);
 const F=o.fst?[[o.sw===27?'天和':'地和',13]]:[];
 if(!m.length){let y=0,q=0;for(const t of YAO)if(c[t]){y++;if(c[t]===2)q=1}if(y===13&&q){put([...F,['国士無双',13]],30,1+F.length);return best}
  let p=0;for(let t=0;t<34;t++)if(c[t]===2)p++;if(p===7){if(all(t=>t>26))put([...F,['字一色',13]],25,1+F.length);else if(F.length)put(F,25,1);else{const y=[...base,['七対子',2]];if(all(t=>!yao(t)))y.push(['断幺九',1]);if(all(yao))y.push(['混老頭',2]);if(sn===1)y.push(hz?['混一色',3]:['清一色',6]);put(y,25,0)}}}
 const open=m.map(x=>({k:x.k==='chi'?'s':'t',b:x.b,o:x.k!=='akan',g:x.k==='kan'||x.k==='akan'}));
 for(const [pr,G]of cuts(c.slice(),n)){const at=[];if(pr===w)at.push(-1);G.forEach((g,i)=>{if((g.k==='t'?g.b===w:w>=g.b&&w<g.b+3)&&!at.some(j=>j>=0&&G[j].k===g.k&&G[j].b===g.b))at.push(i)});
  for(const a of at){const S=[...G.map((g,i)=>({...g,o:!ts&&i===a})),...open],T=S.filter(g=>g.k==='t'),Q=S.filter(g=>g.k==='s'),kan=S.filter(g=>g.g).length,ank=T.filter(g=>!g.o).length;const tr=t=>T.some(g=>g.b===t);
   // 役満
   const Y=F.slice();if(ank===4)Y.push(['四暗刻',13]);const dr=[31,32,33].filter(tr).length,wd=[27,28,29,30].filter(tr).length;if(dr===3)Y.push(['大三元',13]);if(wd===4)Y.push(['大四喜',13]);else if(wd===3&&pr>26&&pr<31)Y.push(['小四喜',13]);if(sn===0)Y.push(['字一色',13]);if(all(t=>GRN.has(t)))Y.push(['緑一色',13]);if(!hz&&all(yao))Y.push(['清老頭',13]);if(kan===4)Y.push(['四槓子',13]);if(closed&&!m.length&&sn===1&&!hz){const f=(w/9|0)*9;if([3,1,1,1,1,1,1,1,3].every((v,i)=>c[f+i]>=v))Y.push(['九蓮宝燈',13])}if(Y.length){put(Y,30,Y.length);continue}
   const y=base.slice(),yh=t=>t>30||t===o.sw||t===o.rw;const wa=a<0?'tan':G[a].k==='t'?'sha':w===G[a].b+1?'kan':w%9===2&&G[a].b%9===0||w%9===6&&G[a].b%9===6?'pen':'ryan';
   const pin=closed&&Q.length===4&&wa==='ryan'&&!yh(pr);if(pin)y.push(['平和',1]);if((closed||o.kui!==0)&&all(t=>!yao(t)))y.push(['断幺九',1]);
   if(tr(31))y.push(['白',1]);if(tr(32))y.push(['發',1]);if(tr(33))y.push(['中',1]);if(tr(o.rw))y.push(['場風 '+tn(o.rw),1]);if(tr(o.sw))y.push(['自風 '+tn(o.sw),1]);
   if(closed){const d={};for(const g of Q)d[g.b]=(d[g.b]||0)+1;const e=Object.values(d).reduce((s,v)=>s+(v>>1),0);if(e===2)y.push(['二盃口',3]);else if(e===1)y.push(['一盃口',1])}
   const q=b=>Q.some(g=>g.b===b);for(let b=0;b<7;b++)if(q(b)&&q(b+9)&&q(b+18)){y.push(['三色同順',closed?2:1]);break}for(let b=0;b<9;b++)if(tr(b)&&tr(b+9)&&tr(b+18)){y.push(['三色同刻',2]);break}for(const f of[0,9,18])if(q(f)&&q(f+3)&&q(f+6)){y.push(['一気通貫',closed?2:1]);break}
   if(T.length===4)y.push(['対々和',2]);if(ank===3)y.push(['三暗刻',2]);if(kan===3)y.push(['三槓子',2]);if(dr===2&&pr>30)y.push(['小三元',2]);
   const ch=yao(pr)&&S.every(g=>g.k==='t'?yao(g.b):g.b%9===0||g.b%9===6);if(all(yao))y.push(['混老頭',2]);else if(ch&&Q.length)y.push(hz?['混全帯幺九',closed?2:1]:['純全帯幺九',closed?3:2]);
   if(sn===1)y.push(hz?['混一色',closed?3:2]:['清一色',closed?6:5]);
   let fu=20;if(pin&&ts)fu=20;else{for(const g of T)fu+=(g.o?2:4)*(yao(g.b)?2:1)*(g.g?4:1);if(pr>30)fu+=2;else{if(pr===o.sw)fu+=2;if(pr===o.rw)fu+=2}if(wa==='tan'||wa==='kan'||wa==='pen')fu+=2;if(ts)fu+=2;if(closed&&!ts)fu+=10;if(fu===20)fu=30;fu=Math.ceil(fu/10)*10}
   put(y,fu,0)}}
 return best}
