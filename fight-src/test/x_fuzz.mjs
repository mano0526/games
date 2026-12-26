/* でたらめ入力：全組み合わせ・両操作・お祭りで 固まり・場外・おかしな値・ぬけられない連続技を さがす。 node x_fuzz.mjs [種] [1組の試合数] */
import{newMatch,step,CH,WALL,DMAX,SMAX,L,R,U,D,P1,P2,P3,K1,K2,K3,SP,TH,IM,PA,AS}from'../src/sim.js';import{cpu,newCpu}from'../src/cpu.js';
let s=+process.argv[2]||1;const N=+process.argv[3]||6,rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=a=>a[rnd()*a.length|0];
const B0=[P1,P2,P3,K1,K2,K3,SP,TH,IM,PA,P1|P2,P2|P3,SP|P3,SP|AS,P3|K3,P2|K2],DIR=[0,L,R,D,U,L|D,R|D,L|U,R|U,L|R,U|D];
const mk=()=>{let q=[];return()=>{if(!q.length){const k=rnd();if(k<.18){const f=rnd()<.5?R:L,g=f===R?L:R,m=pick([[D,D|f,f],[f,D,D|f],[D,D|g,g],[D,D|f,f,D,D|f,f],[f,0,f]]);for(const v of m)q.push(v,v);q.push(q.pop()|pick(B0))}else{const d=pick(DIR),n=1+(rnd()*(rnd()<.3?30:7)|0);for(let i=0;i<n;i++)q.push(d);if(rnd()<.75)q[0]|=pick(B0);if(rnd()<.2)for(let i=0;i<n;i++)q[i]|=PA}}return q.shift()}};
const LONG={idle:1,walkF:1,walkB:1,crouch:1,pg:1,parry:1,win:1,down:1,ko:1,enter:1};let ng=0,tick=0,mx={c:0,t:0,d:0};const bad=new Map(),rep=(k,x)=>{ng++;if(!bad.has(k)){bad.set(k,x);console.log('NG ',k,x)}};
for(let a=0;a<CH.length;a++)for(let b=0;b<CH.length;b++)for(let n=0;n<N;n++){const fes=n%3===2?1+(rnd()*9999|0):0,S=newMatch(a,b,2,0,[n&1,n>>1&1],fes?{fes}:null),g=[mk(),mk()],ai=n%4===3?newCpu(3):null;const who=`${CH[a].name}×${CH[b].name} n${n}`;let run=0,last=[0,0],hold=[0,0],st=['',''];
 for(let i=0;i<9000&&S.ph!=='over';i++){tick++;const x=g[0](),y=ai?cpu(S,1,ai,rnd):g[1]();try{step(S,x,y)}catch(e){rep('止まった '+e.message,who+' '+i+' '+S.f.map(p=>p.st+p.mv)+e.stack.split('\n')[1]);break}
  S.f.forEach((p,j)=>{for(const k in p)if(typeof p[k]==='number'&&!Number.isInteger(p[k]))rep('整数でない '+k,who+' '+p.st+p.mv+p[k]);const o=S.f[1-j],cs=p.gk&&p.st==='throw'||p.st==='thrown';
   if(Math.abs(p.x)>WALL)rep('場外 '+p.st+p.mv,who+p.x);if(p.y<0||p.y>7500)rep('高さ '+p.st+p.mv,who+p.y);if(p.hp<0||p.hp>CH[p.c].hp)rep('体力',who+p.hp);if(p.dg<0||p.dg>DMAX)rep('気力',who+p.dg);if(S.sg[j]<0||S.sg[j]>SMAX)rep('超必ゲージ',who+S.sg[j]);
   if(p.st==='atk'&&!CH[p.c].mv[p.mv])rep('ない技 '+p.mv,who);const kz=p.st+p.aid;if(kz!==st[j]||S.stop){if(kz!==st[j]){st[j]=kz;hold[j]=0}}else if(!LONG[p.st]&&S.ph==='fight'&&++hold[j]>400)rep('固まった '+p.st+' '+p.mv,who+' t'+p.t+' y'+p.y);
   if(p.st==='thrown'&&o.st!=='throw'&&hold[j]>3)rep('つかむ人が いない',who+o.st);if(p.y>0&&/^(idle|walk|crouch|block)/.test(p.st))rep('空中で 地上の形 '+p.st,who+p.y);
   if(p.cmb>mx.c&&S.ph==='fight'){mx.c=p.cmb;mx.cw=who+' '+o.mv}if(p.dealt>mx.d){mx.d=p.dealt;mx.dw=who+' '+(S.rule||'')+' '+o.mv}
   const inC=/^(hit|fly|flip|crumple|splat|break|thrown)$/.test(p.st);last[j]=inC?last[j]+1:0;if(last[j]>mx.t){mx.t=last[j];mx.tw=who+' '+p.st+' '+o.mv+' cmb'+p.cmb}});
  const[p,o]=S.f;if(p.y<=0&&o.y<=0&&Math.abs(p.x-o.x)<500&&/^(idle|walk|crouch)/.test(p.st)&&/^(idle|walk|crouch)/.test(o.st)){if(++run>30)rep('重なったまま',who+' '+Math.abs(p.x-o.x))}else run=0}}
console.log(` ${tick}コマ 最長の連続${mx.c}（${mx.cw}） 最大${mx.d}（${mx.dw}） 動けない時間 最長${mx.t}（${mx.tw}）`);console.log('でたらめ入力 失敗',ng);process.exit(ng?1:0)
