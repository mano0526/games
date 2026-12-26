// 敵の 道の表が 書き直す前と 同じ答えか・1回の 時間（前の nav.js を src/nav_old.js に 置いてから）
import { Sim } from './src/sim.js'; import { Chase as A } from './src/nav.js'; import { Chase as B } from './src/nav_old.js'; import fs from 'fs';
const L=JSON.parse(fs.readFileSync(new URL('./layout.json',import.meta.url))),S=new Sim(L,{diff:4,human:[]}),a=new A(S.W),b=new B(S.W);let bad=0,ta=0,tb=0;
for(let i=0;i<600;i++){const x=Math.random()*60-30,z=Math.random()*60-30,g=S.goal,w=[-1,.4,1.6][i%3],big=i&1;let q=performance.now();const f=a.get(i*8,x,z,big,i*9,w,i%7?g:null);ta+=performance.now()-q;q=performance.now();const h=b.get(i*8,x,z,big,i*9,w,g);tb+=performance.now()-q;if(i%7)for(let k=0;k<f.d.length;k++)if(f.d[k]!==h.d[k]){bad++;break}a.F.clear();b.F.clear()}
console.log('ちがう',bad,'いま',(ta/600).toFixed(2),'ms 前',(tb/600).toFixed(2),'ms');
