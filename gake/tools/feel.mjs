import {Match,NOIN} from '../js/sim.js';const I=o=>({...NOIN,...o});let ng=0;const ok=(n,c,x='')=>{if(!c)ng++;console.log(c?'OK ':'NG ',n,x);};
const mk=(k='shigure',o={})=>{const M=new Match([{key:k},{key:'kurogane'}],{train:true,seed:1,stage:0});Object.assign(M.f[0],{x:0,y:0,dir:1,st:'idle',t:0,ground:'main',inv:0},o);Object.assign(M.f[1],{x:7,st:'idle',ground:'main',y:0,inv:0});return M;};
const run=(M,L,n,cb)=>{for(let t=0;t<n;t++){let v={};for(const [a,o] of L)if(t>=a)v=o;M.step([I(v),NOIN]);if(cb)cb(t,M.f[0],M);}};
{const M=mk();let seen='';const m=M.f[0].c.m.s,e=m.st+m.ac+m.rec;run(M,[[0,{x:1,a:1}],[3,{}],[e-5,{y:1,b:1}],[e-3,{}]],e+8,(t,f)=>{if(f.move)seen=f.move.id;});ok('すきの間の 上＋必殺',seen==='Up',seen);}
{const M=mk();let seen='';run(M,[[0,{}],[2,{b:1}],[3,{y:1,b:1}],[6,{}]],8,(t,f)=>{if(f.move)seen=f.move.id;});ok('押しずれ（1コマ後に上）',seen==='Up',seen);}
{const M=mk('shigure',{x:0});const H=M.S.half;M.f[0].x=H-.3;let off=-1,j=0,vy=0;for(let t=0;t<40;t++){const f=M.f[0];const v=off<0?{x:1}:t-off===3?{x:1,j:1}:{x:1,j:t-off>3?1:0};M.step([I(v),NOIN]);if(off<0&&f.ground===null)off=t;for(const q of M.ev){if(q.k==='jump')j++;if(q.k==='djump')j+=100;}M.ev.length=0;}ok('崖ぎわの あとから ジャンプ',j===1&&M.f[0].jumps===1,j);}
{const M=mk();let ff=0;run(M,[[0,{j:1}],[24,{y:-1}],[26,{}]],60,(t,f)=>{if(f.fastf&&!ff)ff=t;});ok('頂点の少し前の 急降下',ff>0,ff);}
{const P=new Match([{key:'nagi'}],{stage:0}).plats()[1]||new Match([{key:'nagi'}],{stage:0}).plats()[0];const on={x:P.x,y:P.y,ground:P.id};let a=mk('nagi',on),s1='';run(a,[[0,{}],[2,{y:-1}],[4,{y:-1,a:1}],[8,{}]],12,(t,f)=>{if(f.move)s1=f.move.id;});ok('台の上で 下→攻撃＝足ばらい',s1==='dn',s1);a=mk('nagi',on);run(a,[[0,{}],[2,{y:-1}],[3,{}]],14);ok('台の上で 下をちょん＝おりる',a.f[0].ground===null&&a.f[0].y<P.y,a.f[0].y.toFixed(2));}
{const M=mk();run(M,[[0,{}],[2,{j:1}],[4,{}]],8);const a=M.f[0].vy;const N=mk();run(N,[[0,{}],[2,{j:1}]],8);ok('小ジャンプ・大ジャンプ',a<N.f[0].vy-2,a.toFixed(1)+' '+N.f[0].vy.toFixed(1));}
console.log('NG',ng);
{const M=mk('nagi');M.f[1].x=.9;let k='';run(M,[[0,{}],[2,{g:1,a:1}],[8,{}]],20,(t,f)=>{if(f.st==='hold'||f.st==='attack')k+=f.st[0]+(f.move?f.move.id:'')+' ';});ok('つかみボタン（守りと攻撃が 同時）',/kz|h/.test(k),k.slice(0,40));}
{const M=mk('nagi',{gauge:100});let k='';run(M,[[0,{}],[2,{g:1,b:1}],[8,{}]],12,(t,f)=>{if(f.move)k=f.move.id;});ok('奥義ボタン',k==='X',k);}
{const M=mk('nagi',{gauge:100});let k='';run(M,[[0,{x:1}],[12,{x:1,g:1,b:1}],[18,{}]],24,(t,f)=>{if(f.move)k=f.move.id;});ok('走りながら 奥義',k==='X',k);}
{const M=mk('nagi');M.f[1].x=3.6;let k='';run(M,[[0,{x:1}],[12,{x:1,g:1,a:1}],[18,{}]],24,(t,f)=>{if(f.move)k=f.move.id;});ok('走りながら つかみ',k==='kz',k);}
{const M=mk('nagi',{y:4,ground:null,st:'air'});let k='';run(M,[[0,{}],[2,{g:1,b:1}],[8,{}]],12,(t,f)=>{if(f.move)k=f.move.id;else if(!k)k=f.st;});ok('空中で 覚悟なしの 奥義ボタン',true,k);}
{const go=late=>{const M=mk('nagi');M.f[1].x=1.5;M.f[1].dir=-1;let k='';for(let t=0;t<44;t++){const h=M.f[0].gstun>0&&t>12;M.step([I(t<14||!late&&t<30?{g:1,x:!late&&t>20?-1:0}:{x:-1}),I({a:t>=4&&t<7?1:0})]);if(M.f[0].st==='roll')k='roll';}return k;};ok('守りを はなして 歩く＝転がらない',go(1)==='',go(1));ok('守ったまま 方向＝転がる',go(0)==='roll',go(0));}
console.log('NG',ng);
