// 途中の状態を 文字にして もどしても、同じ試合に なるか（オンラインで 入り直す時の しくみ）：node resume.mjs 試合数 [種]
import {Match,cpuInput,KEYS,NOIN,Rng} from '../js/sim.js';import {enc,dec,hashM} from '../js/roll.js';
const N=+process.argv[2]||40,S0=+process.argv[3]||1;let cnt=0,bad=0;const W={};
for(let g=0;g<N;g++){const r=new Rng(S0*1000+g),R=n=>r.n()*n|0,n=2+R(3);const san=R(4)===0,pl=[...Array(n)].map(()=>({key:KEYS[R(KEYS.length)],cpu:1+R(5),handi:R(4),...(san?{sq:[0,1,2].map(()=>KEYS[R(KEYS.length)])}:{})}));if(san)for(const p of pl)p.key=p.sq[0];
 const co=process.env.CO&&!san;if(co){while(pl.length>3)pl.pop();pl.forEach(p=>p.team=0);pl.push({key:'kurogane',cpu:1+R(5),boss:1,team:1});}/* CO=1：主退治 */
 const o=()=>({...(co?{co:pl.length-1,bl:pl.at(-1).cpu,team:1}:{}),stocks:3,items:2,gim:1,sup:1,edge:1,seed:S0*77+g,stage:g%5,...(R(4)===0?{mod:R(6)}:{})}),op=o(),A=new Match(pl,{...op}),B=new Match(pl,{...op});let hum=R(2);
 const inp=(M,q)=>M.f.map((f,i)=>hum&&i===0?{...NOIN,x:q.n()*2-1,y:q.n()<.3?q.n()*2-1:0,a:q.n()<.1?1:0,b:q.n()<.1?1:0,j:q.n()<.05?1:0,g:q.n()<.05?1:0,s:0}:cpuInput(M,f));
 for(let k=0;k<12&&!A.over;k++){for(let i=0;i<200+R(300)&&!A.over;i++)A.step(inp(A,r));if(A.over)break;const s=dec(enc(A.snap()));for(const f of s.f)f.c=B.cq(f);const back=A.snap();B.load(s);const sd=R(1e9),q1=new Rng(sd),q2=new Rng(sd);cnt++;
  for(let i=0;i<240&&!A.over;i++){A.step(inp(A,q1));B.step(inp(B,q2));if(hashM(A.snap())!==hashM(B.snap())){bad++;const d=[];A.f.forEach((f,j)=>{for(const k in f){const a=f[k],b=B.f[j][k];if(typeof a!=='object'&&a!==b&&!(a==null&&b==null))d.push(j+f.key+'.'+k+' '+a+'/'+b);if(k==='move'&&a?.id!==b?.id)d.push(j+f.key+'.move '+a?.id+'/'+b?.id);}});if(A.crng.s!==B.crng.s)d.push('crng');if(A.rng.s!==B.rng.s)d.push('rng');console.log('NG 試合',g,'場所',g%5,'+'+i,d.slice(0,9).join(' '));for(const z of d)W[z.split(' ')[0].replace(/^\d\w*\./,'')]=1;break;}}
 }}
console.log('くらべた',cnt,'ちがい',bad);
