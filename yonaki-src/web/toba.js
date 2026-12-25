// 店じまいの あとの 一勝負：チンチロリン。決まりだけ（画面は tobav.js）
// 目：ピンゾロ 5倍／ゾロ目 3倍／四五六 2倍／同じ目2つ＋のこり＝その目／一二三 は 2倍ばらい／目なしは 3回まで ふれる
export const HANDS={pin:'ピンゾロ',zoro:'ゾロ目',sig:'シゴロ',me:'の目',nasi:'目なし',hif:'ヒフミ'};
export function hand(d){const [a,b,c]=[...d].sort();if(a===c)return a===1?{k:'pin',r:99,x:5,n:'ピンゾロ'}:{k:'zoro',r:20+a,x:3,n:`${a}ゾロ`};if(a===4&&b===5&&c===6)return {k:'sig',r:15,x:2,n:'シゴロ'};if(a===1&&b===2&&c===3)return {k:'hif',r:-9,x:2,n:'ヒフミ'};if(a===b||b===c){const m=a===b?c:a;return {k:'me',r:m,x:1,n:`${m}の目`}}return {k:'nasi',r:0,x:1,n:'目なし'}}
export function throws(R){const L=[];for(let i=0;i<3;i++){const d=[0,0,0].map(()=>1+(R()*6|0));L.push(d);if(hand(d).k!=='nasi')break}return L}
// もうけは かけ金の 倍数（−2〜＋5）。同じ目なら 親（相手）の勝ち
export function judge(A,B){const big=h=>/pin|zoro|sig/.test(h.k);if(B.r>A.r)return big(B)?B.x:A.k==='hif'?2:1;return -(big(A)?2:B.k==='hif'?2:1)}
const one=R=>[0,0,0].map(()=>1+(R()*6|0));
export const RIVAL=['gouda','kuga','tadokoro'];
// 3日目から 1日おき。かけ金は 所持金の 1/8 まで（2倍ばらいでも 1/4 で すむ）。1晩に 5番まで
export const on=s=>s.day>=3&&s.day%2===1;
export const cap=s=>Math.min(10000,Math.floor(Math.max(0,s.money)/8/100)*100);
export const MAXN=5;
// かける → 相手が ふる → 自分が ふる（目なしは 3回まで。目が 出ても、1度だけ「ふりなおし」が できる。前の目は すてる）
export function bet(S,m){const s=S.s;if(S.phase!=='close'||S.done||!on(s))return 'no';const t=S.tb??={n:0,sum:0};if(t.cur)return 'no';if(t.n>=MAXN)return 'done';if(!(m>=100)||m>cap(s)||m%100)return 'poor';const a=throws(S.R);t.n++;t.cur={m,a,A:hand(a[a.length-1]),b:[],re:0};return t.cur}
export function roll(S){const c=S.tb?.cur;if(!c)return 'no';const last=c.b.length&&hand(c.b[c.b.length-1]);if(last&&last.k!=='nasi'){if(c.re||last.k!=='me')return 'no';c.re=1}else if(c.b.length>=3)return 'no';const d=one(S.R);c.b.push(d);c.B=hand(d);c.end=c.B.k==='nasi'?c.b.length>=3||c.re===1:c.B.k!=='me'||c.re===1;return c}
export function stand(S){const c=S.tb?.cur;if(!c||!c.b.length||c.B.k==='nasi'&&!c.end)return 'no';const v=judge(c.A,c.B),w=v*c.m;S.s.money+=w;S.tb.sum+=w;S.day.bet=(S.day.bet||0)+w;S.tb.cur=null;return {v,win:w,n:S.tb.n}}
