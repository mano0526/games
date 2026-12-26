/* 番付戦：1人用を 長く 遊ぶための 段位。相手の COM は、自分の 番付に 合わせて なめらかに 強くなる。
   相手は 3人から 自分で えらぶ＝格上は もうけも 損も 大きい（リスクとリターン）。
   上がる時は「昇進の一番」1試合だけ。負けても すぐには 下がらない（1回 ふみとどまる）。負けた時に 相手が 弱くなるのは 点が へる ぶんだけで、画面には 書かない */
import{CH}from'./sim.js';import{LS}from'./audio.js';
export const RANK=['序ノ口','序二段','三段目','幕下','十両','前頭','小結','関脇','大関','横綱'],TOP=RANK.length-1;
export const KAKU=[['格下','おちついて 勝ちに いく',-.45,15,-15],['同格','いい 勝負に なりそう',0,35,-20],['格上','強い。勝てば 大きい',.45,60,-30],['昇進の一番','勝てば 番付が 上がる',.2,0,-35]];
const Z={r:0,p:0,w:0,l:0,k:0,hk:0,hr:0,y:0,g:0,last:-1,on:-1,cd:null};
const num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v|0)):d;
export function load(){let s;try{s=JSON.parse(LS.get('fg_ban')||'{}')||{}}catch(e){s={}}const o={...Z};o.r=num(s.r,0,TOP,0);o.p=num(s.p,0,1e6,0);for(const k of['w','l','k','hk','y'])o[k]=num(s[k],0,1e6,0);o.hr=num(s.hr,o.r,TOP,o.r);o.g=num(s.g,0,1,0);o.last=num(s.last,-1,CH.length-1,-1);
  o.cd=Array.isArray(s.cd)&&(s.cd.length===3||s.cd.length===1)&&s.cd.every(q=>Array.isArray(q)&&CH[q[0]]&&KAKU[q[1]])?s.cd.map(q=>[q[0]|0,q[1]|0,num(q[2],0,3,0)]):null;return o}
export const save=s=>LS.set('fg_ban',JSON.stringify({...s,on:-1,log:undefined}));
/* 強さ 0〜3（COMの 4段の 間も つなぐ）。3を こえた ぶんは 体力と 力に のせる */
const at=s=>s.r+Math.min(1,s.p/100);   // はじめは ゆっくり、上ほど 急に
export const power=(s,k)=>Math.max(0,(at(s)/9)**1.5*2.9+KAKU[k][2]*Math.min(1,.2+at(s)/4));
export const lvOf=(s,k)=>Math.min(3,power(s,k));
export const opt=(s,k)=>{const v=power(s,k),e=Math.max(0,Math.min(.8,v-3)),z=Math.max(0,1-at(s)/3.5-(k===2?.25:0));return{hp:[100,Math.round(100-z*45)],sg:[0,0],atk:[100,Math.round(100+e*20-z*30)],df:[100,Math.round(100-e*15)],n:2}};
/* 点：[勝った時, 負けた時]。はじめの 2つの 番付は 負けても へりが 半分 */
export const pts=(s,k)=>[KAKU[k][3],s.r<2?Math.ceil(KAKU[k][4]/2):KAKU[k][4]];
export const promo=s=>s.r<TOP&&s.p>=100;
/* 相手の 3枚（昇進の時は 1枚）。前の相手は 出さない。色も かえて 顔ぶれを ふやす */
export function deal(s,me,rnd=Math.random){const b=CH.map((c,i)=>i).filter(i=>i!==s.last);for(let i=b.length-1;i>0;i--){const j=rnd()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}
  const col=()=>rnd()*4|0;s.cd=promo(s)?[[b[0],3,col()]]:[0,1,2].map(k=>[b[k],k,col()]);save(s);return s.cd}
/* 1試合の あと。win＝勝ったか、clean＝1本も 落とさず。log に 画面へ 出す 中身 */
export function done(s,k,win,clean){const r0=s.r,p0=s.p,L=[];let up=0,keep=0;const o=s.cd?.find(q=>q[1]===k);if(o)s.last=o[0];
  if(win){s.w++;s.k++;s.hk=Math.max(s.hk,s.k);if(k===3){s.r++;s.p=20;s.g=0;up=1;s.hr=Math.max(s.hr,s.r)}else{L.push([KAKU[k][0]+'に 勝った',KAKU[k][3]]);if(clean)L.push(['1本も 落とさず',10]);if(s.k>2)L.push([s.k+'連勝',5]);s.p+=L.reduce((a,q)=>a+q[1],0);if(s.r<TOP)s.p=Math.min(100,s.p);else s.y++}}
  else{s.l++;s.k=0;const m=pts(s,k)[1];L.push([KAKU[k][0]+'に 負けた',m]);s.p+=m;if(s.p<0){if(s.r&&s.g){s.r--;s.p=60;s.g=0;up=-1}else{s.p=0;if(s.r){s.g=1;keep=1}}}}
  if(win&&s.p>=30)s.g=0;s.on=-1;s.cd=null;s.log={r0,p0,L,up,keep,win,k,yo:up===1&&s.r===TOP&&s.hr===TOP};save(s);return s.log}
