// 店を ひろげた時：前の広さの 記録の 飾りが、動いた 壁に ついて いくか。esbuild で まとめて node
import {fix,fresh,HD,KB,DECO} from '../web/sim.js';
let bad=0;const ok=(n,c,x)=>{console.log(c?'○':'×',n,c?'':JSON.stringify(x));if(!c)bad++};
const w=Object.keys(DECO).find(k=>DECO[k].k==='w'),f=Object.keys(DECO).find(k=>DECO[k].k==='f'),t=Object.keys(DECO).filter(k=>DECO[k].k==='t');
const mk=()=>({...fresh(),hd:undefined,kb:undefined,day:5,deco:{[w]:[-1.4,2.3,4.47,3.14],[f]:[-2.4,0,3.9,0],[t[0]]:[1,1.09,.02,0],[t[1]]:[2.4,1.5,-2.5,0],[t[2]]:[-5.4,1,3.4,0],[t[3]]:0}});
const s=fix(mk());const d=s.deco,dh=HD-1.2,dk=KB-.45,near=(a,b)=>Math.abs(a-b)<1e-6;
ok('前の壁の 物',near(d[w][2],4.47+dh),d[w]);ok('窓ぎわの 床の 物',near(d[f][2],3.9+dh),d[f]);ok('つけ台の 物は そのまま',d[t[0]][2]===.02);ok('厨房の 棚の 物',near(d[t[1]][2],-2.5-dk),d[t[1]]);ok('奥の間は そのまま',d[t[2]][2]===3.4);ok('しまってある 物',d[t[3]]===0);
const j=JSON.stringify(fix(s).deco);ok('2回めは 動かない',j===JSON.stringify(fix(JSON.parse(JSON.stringify(s))).deco)&&near(d[w][2],4.47+dh));
const n=fresh();ok('新しい店に 印が つく',n.hd===HD&&n.kb===KB);
console.log(bad?'× '+bad:'○ すべて よい');
