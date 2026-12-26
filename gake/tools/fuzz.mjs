import {Match,cpuInput,KEYS,STAGES,liftY} from '../js/sim.js';
const s0=+process.argv[2],end=Date.now()+(+process.env.SEC||45)*1e3;let g=0,fr=0;const bad={};const note=(k,x)=>{(bad[k]=bad[k]||{n:0,ex:x}).n++;};
let sd=s0*9973+1;const R=()=>(sd=(sd*48271)%2147483647)/2147483647;const pick=a=>a[R()*a.length|0];
while(Date.now()<end){g++;const n=1+(R()*4|0),boss=R()<.12;const pl=[...Array(Math.max(2,n))].map((_,i)=>({key:pick(KEYS),cpu:R()<.3?1+(R()*5|0):0,start:R()<.3?80:0,team:R()<.2?i%2:i,...(boss&&i===1?{boss:1,key:'kurogane'}:{})}));
 if(!boss&&R()<.3)for(const p of pl){const L=[...KEYS];p.sq=[0,0,0].map(()=>L.splice(R()*L.length|0,1)[0]);p.key=p.sq[0];}
 const opt={stocks:3,seed:s0*1e5+g,stage:R()*STAGES.length|0,items:R()*3|0,hp:R()<.15?120:0,time:R()<.3?60:0,kb:pick([1,1,.7,1.5]),ff:R()<.2?1:0,gim:R()<.8?1:0,sup:R()<.85?1:0};const M=new Match(pl,opt);const inp=pl.map(()=>({x:0,y:0,a:0,b:0,j:0,g:0,s:0}));const dur=pl.map(()=>({}));const id=`g${g} st${opt.stage} ${pl.map(p=>p.key).join()}`;
 const H={};try{for(let t=0;t<5400&&!M.over;t++){const I=M.f.map((f,i)=>{if(f.cpu)return cpuInput(M,f);const v=inp[i];if(R()<.09)v.x=pick([-1,-1,0,1,1,.5,-.5]);if(R()<.07)v.y=pick([0,0,1,-1]);for(const k of'abjgs')if(R()<(v[k]?.25:k==='g'?.02:.05))v[k]=v[k]?0:1;return{...v};});const sp0=M.stop;M.step(I);fr++;
  for(const f of M.f){(f.i in H?H[f.i]:H[f.i]=[]).push([t,f.st,f.move&&f.move.id,f.x.toFixed(2),f.y.toFixed(2),f.vy.toFixed(1),f.ky.toFixed(1),f.ground].join(' '));if(H[f.i].length>9)H[f.i].shift();for(const k of['x','y','vx','vy','kx','ky','hibi','gauge','guard','stun'])if(!Number.isFinite(f[k]))note('数字でない '+k,id+' '+f.st);
   if(f.st==='out')continue;const d=dur[f.i];if(d.st===f.st&&!(f.t<d.t))d.n++;else d.n=0;d.st=f.st;d.t=f.t;if(d.n>400&&!['idle','run','guard','respawn','air','ledge'].includes(f.st))note('とまった '+f.st,id+' '+f.key+' t'+M.t+' n'+(f.move&&f.move.id));
   if(f.st==='air'&&d.n>600)note('空中 10秒',id+' '+f.key+` x${f.x.toFixed(1)} y${f.y.toFixed(1)} vy${f.vy}`);
   if(f.y<-.3&&f.y>-1.1&&f.st!=='ledge'&&f.st!=='climb'&&Math.abs(f.x)<M.H(f.x)-.6)note('床の中 '+f.st,id+' '+f.key+' x'+f.x.toFixed(2)+' y'+f.y.toFixed(2)+' '+(f.move&&f.move.id)+' '+H[f.i].join(' | '));
   if(f.st==='attack'&&!f.move)note('技なしの攻撃',id);f.hz=f.hold>=0&&f.st!=='hold'&&f.st!=='throw'?(f.hz||0)+(sp0>0?0:1):0;if(f.hz>1&&sp0<=0)note('つかみ残り '+f.st,id+' '+f.key);
   if(f.gauge>100.01||f.gauge<0||f.guard>100.01)note('ゲージはみだし',id);if(f.free&&f.ground!==null&&['idle','run'].includes(f.st)&&f.t>2)note('地上で自由落下',id);if(f.bare&&!M.shots.some(s=>s.k==='mori'&&s.own===f.i))note('銛が もどらない',id);}
  if(M.shots.length>40)note('弾が多すぎ',id+M.shots.length);
  if(t%331===300){const ser=()=>JSON.stringify(M.snap(),(k,v)=>v instanceof Set?[...v]:v===undefined?'未':(k==='c'||k==='pl')?0:(k==='move'&&v)?v.id:v);
const S=M.snap(),Q=[];for(let q=0;q<60;q++)Q.push(M.f.map(()=>({x:pick([-1,1,0]),y:pick([-1,0,1]),a:R()<.2?1:0,b:R()<.1?1:0,j:R()<.1?1:0,g:R()<.1?1:0,s:0})));
const L=[ser()];let ov=false;for(const i of Q){M.step(i);L.push(ser());if(M.over){ov=true;break;}}
M.load(S);const df=(a,b,p,o)=>{if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k in{...a,...b})df(a[k],b[k],p+'.'+k,o);}else if(a!==b)o.push(p+':'+a+'→'+b);return o;};
for(let q=0;q<L.length;q++){const b=ser();if(b!==L[q]){const D=df(JSON.parse(L[q]),JSON.parse(b),'',[]);if(D.length){note('控えのずれ '+D[0].split(':')[0],id+' コマ'+q+' over'+ov+' '+D.slice(0,8).join(' ')+' 状態 '+S.f.map(f=>f.st+(f.move?'/'+f.move.id:'')));break;}}if(q<Q.length)M.step(Q[q]);}
if(M.over)break;}
  M.ev.length=0;}}catch(e){note('とまる：'+e.message,id+' '+e.stack.split('\n')[1]);}}
console.log(s0,'試合',g,'コマ',fr);for(const k in bad)console.log('  ',k,bad[k].n,bad[k].ex);
