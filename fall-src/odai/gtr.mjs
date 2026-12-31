// まるの 定番の 折り返し（GTR）と クイックターン・13段目が 本物のルールで できるか
import{createRequire}from'module';const C=createRequire(import.meta.url)('../../fall/js/core.js');C.setRule({mode:'vs',time:0});C.H.send=()=>{};C.H.t=()=>0;let ch=[];C.H.ev=(o,k,v)=>{if(k==='chainend')ch.push(v.n);};
const o=C.newOwner('a','p',1,'vs'),f=o.f,st=i=>C.step(o,i,1/120),A=1,B=2,D=3,E=4;
// [軸,子,列,向き]（向き 0上 1右 2下 3左）
const P=[[B,B,0,1],[A,A,0,1],[D,B,2,0],[A,B,0,1],[A,E,0,0]];f.q=P.map(p=>[p[0],p[1]]).concat([[1,2],[3,4],[1,3]]);const sh=()=>{for(let y=7;y<13;y++)console.log([...f.g.slice(y*6,y*6+6)].map(v=>'.赤青緑黄'[v]||v).join(''));};
P.forEach((p,i)=>{st({});const c=f.cur;while(c.r!==p[3]){st({cw:true});st({});}let n=0;while(c.x!==p[2]&&n++<9){st({x:Math.sign(p[2]-c.x)});st({});}if(i===4){console.log('発火の前');sh();}n=0;while(f.cur===c&&n++<999)st({soft:true});n=0;while(f.ph!=='play'&&n++<999)st({});});console.log('れんさ',ch.join());
