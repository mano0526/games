// 鎖と 体の きほん：のび・引っぱられ・踏んばり・たぐり・とぶ高さ。node chain.mjs
import {World,Sim,K,B,HZ} from '../web/sim.js';import {box} from './prim.mjs';
const kit={g:box(20,2,20),s:box(4,1,4),w:box(4,3,4)};let ng=0;const T=(n,ok,s)=>{if(!ok)ng++;console.log(ok?'○':'×',n,s??'')};
const mk=(piece,o,sh)=>new Sim(new World({kit,piece,shelf:[sh||{p:[0,0,0],d:[1,0],yaw:0}],net:200}),o);const run=(s,n,f)=>{let mx=0;for(let i=0;i<n;i++){s.step(f?f(i,s):[]);for(let k=0;k<s.C.length;k++){let l=0,c=s.C[k].x,a=s.P[k],b=s.P[k+1],q=[a.x,a.y+K.hip,a.z];for(let i=0;i<=K.cn;i++){const r=i<K.cn?[c[i*3],c[i*3+1],c[i*3+2]]:[b.x,b.y+K.hip,b.z];l+=Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2]);q=r}mx=Math.max(mx,l/(s.o.len*s.rl[k]))}}return mx};
{const s=mk([{m:'g',p:[0,-1,0]}],{n:1});run(s,30);const y0=s.P[0].y;let h=0;run(s,60,i=>{h=Math.max(h,s.P[0].y);return [{x:0,z:0,b:B.jump}]});T('とぶ高さ',h-y0>1.2&&h-y0<1.6,(h-y0).toFixed(2)+'m');const z=s.P[0].z;run(s,60,()=>[{x:0,z:1,b:B.run}]);T('走る',Math.abs(s.P[0].z-z-5)<.7,(s.P[0].z-z).toFixed(2)+'m/秒');
 run(s,40);let a=0;const z0=s.P[0].z;run(s,90,i=>{if(!s.P[0].gr&&i>20)a++;return [{x:0,z:-1,b:B.run|(i>20&&i<60?1:0)}]});T('とんでいる 時間',1,a+'こま')}
// 1人が 台の外へ：立っている人は どうなるか
const cliff=(br,n=2,mv=0)=>{const s=mk([{m:'g',p:[0,-1,0]}],{n},{p:[n===3?7.4:8.2,0,0],d:[1,0],yaw:0});run(s,30);const mx=run(s,200,(i)=>s.P.map((p,k)=>k===n-1?{x:i<60?1:0,z:0,b:8}:{x:mv?-.2+.4*(i%2):0,z:0,b:br?B.grab:0}));return [s,mx]};
{const [s,m]=cliff(1);T('踏んばると 支えられる',s.P[0].gr&&s.P[0].x<9.9&&!s.P[1].gr,`残り x${s.P[0].x.toFixed(2)} 相手 y${s.P[1].y.toFixed(2)} 張り${s.P[0].ten.toFixed(2)}`);T('鎖の のび',m<1.03,m.toFixed(3));
 const y=s.P[1].y;run(s,150,()=>[{x:0,z:0,b:B.grab|B.pull},{x:0,z:0,b:0}]);T('たぐると 上がる',s.P[1].y-y>1.5,(s.P[1].y-y).toFixed(2)+'m rl'+s.rl[0].toFixed(2));const e=run(s,150,()=>[{x:0,z:0,b:B.grab|B.pull},{x:-1,z:0,b:2}]);T('ふちに つかまって もどる',s.P[1].gr,s.P[1].st+' y'+s.P[1].y.toFixed(2)+' のび'+e.toFixed(3))}
{const [s]=cliff(0,2,1);T('歩いている時に 落ちられると 引きずられる',s.falls>0||!s.P[0].gr||s.P[0].x>9.2,`x${s.P[0].x.toFixed(2)} y${s.P[0].y.toFixed(1)}`)}
{const [s,m]=cliff(1,3);T('3人なら もちこたえる',s.P[0].gr,s.P.map(p=>p.y.toFixed(1))+' のび'+m.toFixed(3))}
// 振り子
{const s=mk([{m:'g',p:[0,-1,0]}],{n:2},{p:[9.0,0,0],d:[.8,0],yaw:0});run(s,20);let a=[];const m=run(s,260,i=>{if(i>130)a.push(s.P[1].z);return [{x:0,z:0,b:B.grab},{x:i<50?1:0,z:i>80&&i<110?1:0,b:8}]});T('ふられる',Math.max(...a)-Math.min(...a)>.3,`はば${(Math.max(...a)-Math.min(...a)).toFixed(2)} のび${m.toFixed(3)}`)}
// ふち・よじのぼり
for(const h of[1.2,2.4,3.1,3.7]){const s=mk([{m:'g',p:[0,-1,0]},{m:'s',p:[0,h-.5,4]}],{n:1});run(s,20);run(s,170,i=>[{x:0,z:1,b:(i>18&&i<50?1:0)|(i>25?2:0)}]);T('段 '+h+'m',(h<3.3)===(s.P[0].y>h-.1),`y${s.P[0].y.toFixed(2)} ${s.P[0].st}`)}
// 落ちた時の すりぬけ
{let bad=0;for(let k=0;k<20;k++){const s=mk([{m:'g',p:[0,-1,0]}],{n:4},{p:[k%5-2,30+k,k%3],d:[1,0]});run(s,240);if(s.P.some(p=>p.y<-.2)||s.C.some(c=>{for(let i=0;i<K.cn;i++)if(c.x[i*3+1]<-.1)return 1}))bad++}T('高い所から すりぬけ',!bad,bad)}
{const s=mk([{m:'g',p:[0,-1,0]}],{n:4});const t=performance.now();run(s,600,i=>s.P.map((p,k)=>({x:Math.sin(i/30+k),z:Math.cos(i/25),b:8|(i%50<20)})));T('1こまの 計算',1,((performance.now()-t)/600).toFixed(3)+'ミリ秒')}
process.exit(ng?1:0);
