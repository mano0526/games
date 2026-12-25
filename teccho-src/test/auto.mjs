// おまかせ：にせの 腕前の 人が 続けて 遊ぶと、どこに 落ちつくか
import {next,deal,num} from '../web/auto.js';let bad=0;const ck=(n,o,x)=>{console.log(o?'○':'×',n,x||'');if(!o)bad++};
for(const sk of [-.5,.4,1.5,2.4,3.5]){let v=.6,T=0,W=0;const N=400;for(let i=0;i<N;i++){const p=1/(1+Math.exp((v-sk)*1.6));let k=0,d=0;for(let j=0;j<16;j++)Math.random()<p?k++:d++;const w=k>d?0:k<d?1:-1;v=next(v,w,k,d);if(i>=40){T+=v;W+=w===0}}const m=T/(N-40);ck('腕前 '+sk+' → '+num(m),Math.abs(m-Math.min(3,Math.max(0,sk)))<.45,`勝ち ${(W/(N-40)*100).toFixed(0)}%`)}
for(const v of [0,.3,1.5,2.9,3]){let t=0;for(let i=0;i<4000;i++)t+=deal(v,3).reduce((a,b)=>a+b)/3;ck('ふり分け '+v,Math.abs(t/4000-v)<.04,(t/4000).toFixed(2))}process.exit(bad?1:0)
