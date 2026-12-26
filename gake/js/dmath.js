// どの端末でも 1ビットも ちがわない 三角関数など（四則と 平方根だけで 計算する。端末ごとの Math.sin は さいごの桁が ちがうことがある）
const P=Math.PI,P2=P/2,I2=2/P;
const ks=x=>{const z=x*x;return x*(1+z*(-1/6+z*(1/120+z*(-1/5040+z*(1/362880+z*(-1/39916800+z/6227020800))))));};
const kc=x=>{const z=x*x;return 1+z*(-1/2+z*(1/24+z*(-1/720+z*(1/40320+z*(-1/3628800+z*(1/479001600-z/87178291200))))));};
const q=(x,o)=>{const n=Math.round(x*I2),r=x-n*P2;switch((n+o)&3){case 0:return ks(r);case 1:return kc(r);case 2:return-ks(r);default:return-kc(r);}};
export const sin=x=>q(x,0),cos=x=>q(x,1),hypot=(a,b)=>Math.sqrt(a*a+b*b);
const at=x=>{let k=0;while(x>.12&&k<4){x=x/(1+Math.sqrt(1+x*x));k++;}const z=x*x;return x*(1+z*(-1/3+z*(1/5+z*(-1/7+z*(1/9+z*(-1/11+z/13))))))*(1<<k);};
export const atan2=(y,x)=>{if(!x&&!y)return 0;const a=Math.abs(x),b=Math.abs(y);let r=a>=b?at(b/a):P2-at(a/b);if(x<0)r=P-r;return y<0?-r:r;};
// 整数の べき乗
export const ipow=(a,n)=>{let r=1;for(let i=Math.round(n);i>0;i--)r*=a;return r;};
