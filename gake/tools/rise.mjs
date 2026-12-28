// 空中で 技を くり返して どこまで 上がれるか・何秒 落ちないか（全員・全部の必殺と空中技の組み合わせ）
import {Match,NOIN,KEYS} from '../js/sim.js';
for(const k of KEYS){const R=[];for(const pat of ['F','Up','N','B','F+j','F+N','F+B','F+a','N+j','B+j','a+j']){let top=0,last=0,t=0;const M=new Match([{key:k},{key:'shigure'}],{train:true,seed:1,stage:2});const f=M.f[0];f.x=-3;M.f[1].x=9;f.dir=1;let p=0;
 for(t=0;t<900;t++){const q={...NOIN};const D=f.x>5?-1:f.x<-5?1:f.dir;if(f.ground!==null&&t<20){q.j=1;}else if(f.ground!==null&&t>30){last=t;break;}
  const P=pat.split('+');const u=P[(p>>2)%P.length];const on=p%4<2;p++;if(t>16&&on){if(u==='F'){q.b=1;q.x=D;}if(u==='Up'){q.b=1;q.y=1;}if(u==='N')q.b=1;if(u==='B'){q.b=1;q.y=-1;}if(u==='j')q.j=1;if(u==='a')q.a=1;}
  M.f[1].x=9;M.step([q,NOIN]);top=Math.max(top,f.y);if(f.st==='out'||f.dead||f.falls){last=t;break;}}
 R.push(pat+':'+top.toFixed(1)+'m/'+(t/60).toFixed(1)+'s');}console.log(k.padEnd(9),R.join('  '));}
