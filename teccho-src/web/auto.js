// 相手の強さ「おまかせ」：1試合ごとに 0（新兵）〜3（死神）の あいだで 少しずつ 動く。画面には 1.0〜10.0 で 出す
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
export const AUTO=4,num=v=>(1+cl(v,0,3)*3).toFixed(1),near=(v,L)=>L[Math.round(cl(v,0,3))].n;
// 勝ち負けと、倒した数・やられた数の 差で 決める。あと1歩の 負けでは ほとんど 下がらない
export function next(v,w,k,d){const r=cl((k-d)/Math.max(4,k+d),-1,1);return cl(v+(w===0?.16:w>0?-.16:0)+r*.3,0,3)}
// 敵 n人を 上と下の 段に ふり分ける（1.3 なら 3割が 2、のこりが 1）。1人の時は くじ
export function deal(v,n,r=Math.random){const a=Math.floor(cl(v,0,3)),f=cl(v,0,3)-a;return Array.from({length:n},(_,i)=>Math.min(3,a+(i+r()<f*n?1:0)))}
