import * as R from '../web/rank.js';let ng=0;const ok=(n,c)=>{if(!c){ng++;console.log('×',n)}};const M=(k,un=2)=>({k,a:2,d:5,rv:1,un,hr:0});
let r=R.fresh();for(let i=0;i<400;i++)R.add(r,0,0,M(9),0,4);ok('弱いだけは 600まで',r.pt===600);for(let i=0;i<400;i++)R.add(r,0,1,M(9),0,4);ok('普通だけは 1200まで',r.pt===1200);for(let i=0;i<60;i++)R.add(r,0,2,M(9),0,4);ok('強いは 上へ',r.pt>1700);
r=R.fresh();r.pt=610;for(let i=0;i<50;i++)R.add(r,1,2,M(0,0),0,4);ok('大きな段から 落ちない',r.pt===600);r=R.fresh();r.pt=900;const a=R.add(r,1,1,M(14,4),0,4).d;r.pt=990;const b=R.add(r,1,1,M(0,0),0,4).d;ok('働くと 減りにくい '+a+' '+b,a>b);
for(const x of [null,5,{pt:'x',h:{kairi:{p:-3}},m:{'__proto__':1,3:{p:2}}},{pt:NaN}]){const q=R.fix(x);ok('こわれた記録',Number.isFinite(q.pt)&&R.badge(q.pt).length>50)}for(let p=0;p<2500;p+=50)ok('名',R.rk(p).n&&R.rk(p).p>=0);
// 何試合で 上がるか（勝率 55%）
r=R.fresh();let n=0,s=1;while(r.pt<1500&&n<999){s=s*16807%2147483647;R.add(r,s/2147483647<.55?0:1,2,M(7),0,4);n++}console.log(ng?'×':'○','鉄潮まで 強い相手に 勝率55%で',n,'試合')
